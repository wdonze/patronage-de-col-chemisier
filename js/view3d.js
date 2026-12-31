/* Volume. Le buste est une pile de sections ; les cols en partent selon la règle des cônes :
   sinus de l'inclinaison = courbure à plat de la couture / courbure de l'encolure. */
const v3 = {
  add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  mix: (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
};
/* y, demi-largeur, z devant, z dos, z du point le plus large, exposant */
const SECT = [
  [13, 5.1, 8.0, -1.9, 3.0, 2], [9, 5.1, 7.4, -2.4, 2.4, 2], [5.5, 5.2, 6.9, -3.0, 1.7, 2], [3, 5.5, 6.6, -3.7, 1.1, 2], [1.2, 6.2, 6.6, -4.4, .6, 2.05], [0, 7.2, 6.8, -5.0, .3, 2.1],
  [-1.5, 9.6, 7.2, -5.8, 0, 2.15], [-3, 12.6, 7.7, -6.6, -.2, 2.2], [-5, 16, 8.4, -7.6, -.3, 2.25], [-7.5, 18.4, 9.4, -8.5, -.2, 2.3], [-11, 19.3, 10.9, -9.1, 0, 2.3], [-16, 18.6, 12.7, -9.4, .2, 2.25],
  [-21, 17.4, 13.3, -9.1, .4, 2.2], [-27, 15.4, 11.4, -8.3, .6, 2.15], [-34, 13.4, 9.6, -7.2, .6, 2.1], [-42, 14.5, 9.8, -8, .6, 2.1]];
/* Corps sur mesure. m.neck : tour de cou à la base, m.neckTop : tour en haut, m.neckH : hauteur du cou,
   m.shW : largeur d'épaules, m.slope : pente d'épaule, m.bust : tour de poitrine. Sans valeur : déduit de l'encolure. */
const BODY0 = { neckTop: 36, neckH: 10, shW: 38, slope: 20, bust: 92 };
const _body = new Map(); let SEC, BKEY = '', YTOP = 13;
const perim = ([, a, zf, zb, zw]) => { const q = (x, y) => PI / 4 * (3 * (x + y) - Math.sqrt((3 * x + y) * (x + 3 * y))); return q(a, zf - zw) + q(a, zw - zb); };
function bodyOf(m) {
  const L = m.back + m.front, b = { ...BODY0, ...Object.fromEntries(Object.entries(m).filter(e => e[1])) };
  b.neck = m.neck || Math.max(18, 2 * L - 2.4); b.key = [L, m.back, b.neck, b.neckTop, b.neckH, b.shW, b.slope, b.bust].join('|'); return b;
}
function useBody(m) {
  const b = bodyOf(m); if (b.key === BKEY) return b; BKEY = b.key;
  if (!_body.has(b.key)) {
    const kN = b.neck / 39, kT = b.neckTop / 36, kH = b.neckH / 10, kS = b.shW / 38, kP = Math.tan(rad(b.slope)) / Math.tan(rad(20)), kB = b.bust / 92, share = (m.back / (m.back + m.front)) / (6.5 / 20.7);
    const rows = SECT.map(([y, a, zf, zb, zw, n]) => {
      const up = clamp((y - 1.2) / 8, 0, 1), k = y >= 1.2 ? lerp(kN, kT, up) : null, dn = clamp((1.2 - y) / 7, 0, 1), ks = y >= 1.2 ? k : lerp(kN, y > -14 ? kS : lerp(kS, kB, clamp((-14 - y) / 6, 0, 1)), dn), kd = y >= 1.2 ? k : lerp(kN, kB, dn);
      /* un dos d'encolure long demande un cou plus profond derrière, un devant long, devant */
      const e = clamp((y + 9) / 9, 0, 1), sb = lerp(1, Math.pow(share, 1.5), e), sf = lerp(1, Math.pow(share, -.45), e);
      return [y > 1.2 ? 1.2 + (y - 1.2) * kH : y > -7.6 ? 1.2 + (y - 1.2) * kP : y - 8.7 * (kP - 1) * clamp((42 + y) / 34, 0, 1), a * ks, zw + (zf - zw) * kd * sf, zw + (zb - zw) * kd * sb, zw, n];
    });
    const top = rows[0][0], bot = -42, N = 550, P = rows.slice().reverse(), fs = [1, 2, 3, 4, 5].map(j => herm(P.map(r => [r[0], r[j]]))), T = range(N, t => fs.map(f => f(lerp(bot, top, t))));
    _body.set(b.key, { top, SEC: y => { const q = clamp((y - bot) / (top - bot), 0, .99999) * N, i = Math.floor(q), a = T[i], c = T[i + 1], k = q - i; return [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k, a[2] + (c[2] - a[2]) * k, a[3] + (c[3] - a[3]) * k, a[4] + (c[4] - a[4]) * k]; } });
  }
  const B = _body.get(b.key); SEC = B.SEC; YTOP = B.top; return b;
}
/* th : 0 = milieu dos, PI = milieu devant */
function bodyPt(th, y) {
  const [a, zf, zb, zw, n] = SEC(y), c = Math.cos(th), s = Math.sin(th), e = 2 / n;
  const x = a * Math.pow(Math.abs(s), e) * Math.sign(s), u = Math.pow(Math.abs(c), e);
  return [x, y, c > 0 ? zw + (zb - zw) * u : zw + (zf - zw) * u];
}
function rho(p) { const [a, zf, zb, zw, n] = SEC(p[1]), b = p[2] > zw ? zf - zw : zw - zb; return Math.pow(Math.pow(Math.abs(p[0]) / a, n) + Math.pow(Math.abs(p[2] - zw) / b, n), 1 / n); }
function sdf(p) {
  const r = rho(p), h = .05, g = [(rho([p[0] + h, p[1], p[2]]) - r) / h, (rho([p[0], p[1] + h, p[2]]) - r) / h, (rho([p[0], p[1], p[2] + h]) - r) / h], l = Math.hypot(...g) || 1;
  return { d: (r - 1) / l, n: [g[0] / l, g[1] / l, g[2] / l] };
}
function push(p, off) { for (let i = 0; i < 3; i++) { const q = sdf(p); if (q.d >= off - .01) break; p = v3.add(p, q.n, off - q.d); } return p; }
function onBody(p, off) { for (let i = 0; i < 4; i++) { const q = sdf(p); p = v3.add(p, q.n, off - q.d); } return p; }
const frontZ = (x, y) => { const [a, zf, , zw, n] = SEC(y); return zw + (zf - zw) * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / a), n)), 1 / n); };

/* Avance un fil de tissu depuis p0 ; après contact il suit le corps. */
function march(p0, dirAt, n, dw, off, glue = true) {
  const out = [p0]; let p = p0, hit = false, d = null;
  for (let j = 0; j < n; j++) {
    const w = dirAt(j * dw, d); if (!hit || !d) d = w;
    let q = v3.add(p, d, dw); const b = sdf(q);
    if (b.d < off || (hit && glue)) { q = v3.add(q, b.n, off - b.d); const e = v3.norm(v3.sub(q, p)); q = v3.add(p, e, dw); d = e; if (j * dw > 1.0) hit = true; }
    out.push(q); p = q;
  }
  return out;
}
/* ---------- Encolure en volume ---------- */
const _ring = new Map();
function ring(m) {
  const bd = useBody(m), key = bd.key; if (_ring.has(key)) return _ring.get(key);
  const L = m.back + m.front, H = 150;
  const make = (sl, y0, H = 60) => range(H, t => { const th = t * PI; const g = z => y0 - .2 * z - sl * 2 * Math.log(1 + Math.exp((z - 1) / 2)); let lo = -30, hi = Math.min(9, YTOP); for (let i = 0; i < 26; i++) { const y = (lo + hi) / 2; y - g(bodyPt(th, y)[2]) > 0 ? hi = y : lo = y; } return bodyPt(th, (lo + hi) / 2); });
  const len = P => P.reduce((l, p, i) => i ? l + Math.hypot(...v3.sub(p, P[i - 1])) : 0, 0), sv = (f, a, b) => { for (let i = 0; i < 26; i++) { const x = (a + b) / 2; f(x) > 0 ? b = x : a = x; } return (a + b) / 2; };
  /* 1. profondeur devant ; 2. si trop longue, l'encolure descend sur les épaules ; 3. si trop courte, elle remonte sur le cou */
  let y0 = 1.7, sl = .4; const l0 = len(make(.02, y0)), l1 = len(make(1.1, y0));
  if (L < l0) { sl = .02; y0 = 9 - sv(v => len(make(sl, 9 - v)) - L, 0, 7.3); } else if (L > l1) { sl = 1.1; y0 = 1.7 - sv(v => len(make(sl, 1.7 - v)) - L, 0, 7); } else sl = sv(s => len(make(s, y0)) - L, .02, 1.1);
  const raw0 = make(sl, y0, H), raw = raw0.map(p => push(p, .15)), acc = [0];
  for (let i = 1; i < raw.length; i++) acc.push(acc[i - 1] + Math.hypot(...v3.sub(raw[i], raw[i - 1])));
  const tot = acc[H];
  const half = u => { const s = u / L * tot; let i = 1; while (i < H && acc[i] < s) i++; return v3.mix(raw[i - 1], raw[i], (s - acc[i - 1]) / (acc[i] - acc[i - 1])); };
  const N = u => { if (u < 0) { const p = half(-u); return [-p[0], p[1], p[2]]; } if (u > L) { const p = half(Math.max(0, 2 * L - u)); return [-p[0], p[1], p[2]]; } return half(u); };
  const cb = raw[0], cf = raw[H], ax = v3.norm([0, cf[2] - cb[2], cb[1] - cf[1]]);
  const up = v3.norm(v3.add([0, Math.cos(rad(16)), Math.sin(rad(16))], ax, .9));
  const fr = u => { const t = v3.norm(v3.sub(N(u + .35), N(u - .35))), o = v3.norm(v3.cross(t, up)); const O = o[0] * N(u)[0] + o[2] * (N(u)[2] - 1) < 0 ? o.map(x => -x) : o; return { t, o: O, up: v3.norm(v3.cross(O, t)[1] > 0 ? v3.cross(O, t) : v3.cross(t, O)) }; };
  const r = { L, N, fr, up, raw, m, len: tot, err: len(raw0) - L, body: bd, yB: th => { const q = clamp(th / PI, 0, 1) * H, i = Math.min(H - 1, Math.floor(q)); return lerp(raw[i][1], raw[i + 1][1], q - i); } };
  _ring.set(key, r); return r;
}
/* ---------- Table du tombant : pli puis chute ---------- */
const DW = .25;
/* Flexion et collision sont séparées. Le tissu a une courbure maximale (rad/cm) vers l'extérieur (ku) et vers le corps (kd).
   On cherche la plus petite ouverture x au pli pour que le tombant contourne le corps sans dépasser cette courbure. */
const TISSUS = {
  souple: { n: 'Souple (lin, viscose)', ku: .32, kd: .4, rho: .2, ep: .3, ret: 1.5 },
  semi: { n: 'Semi-rigide (popeline entoilée)', ku: .11, kd: .2, rho: .28, ep: .5, ret: 2.5 },
  rigide: { n: 'Rigide (col haut, cérémonie)', ku: .03, kd: .07, rho: .36, ep: .9, ret: 3.5 }
};
let MAT = { ...TISSUS.semi };
function fallTable(rows, wmax, off, rho0 = MAT.rho) { /* rows: {K, a, m, beta, droop} */
  const n = Math.ceil(wmax / DW) + 1, nr = Math.max(2, Math.ceil(PI * rho0 / DW)), V = (r, s) => { const c = Math.cos(s), d = Math.sin(s); return [r.a[0] * c + r.m[0] * d, r.a[1] * c + r.m[1] * d, r.a[2] * c + r.m[2] * d]; };
  const rest = r => { let s = PI - r.beta; if (r.droop) { const g = v3.norm(v3.mix(V(r, s), [0, -1, 0], r.droop)); s = Math.atan2(v3.dot(g, r.m), v3.dot(g, r.a)); if (s < 0) s += 2 * PI; } return Math.min(s, PI + .6); };
  const run = (r, x, strict) => {
    const out = [r.K], sT = r.s0 - x; let p = r.K, s = 0, hit = false;
    for (let j = 0; j < n; j++) {
      const roll = j < nr; let t = roll ? sT * Math.min(1, (j + .5) / nr) : hit ? s + MAT.kd * DW : Math.min(s + MAT.kd * DW, Math.max(s, r.s0));
      if (!roll && !hit) t = s; /* avant contact : le pli garde son angle */
      const b = sdf(p), na = v3.dot(b.n, r.a), nm = v3.dot(b.n, r.m), R = Math.hypot(na, nm) || 1, c = (off - b.d) / DW / R;
      if (j > 1 && c > -1) { const lim = c >= 1 ? Math.atan2(nm, na) : Math.atan2(nm, na) + Math.acos(c); if (t > lim) { t = lim; hit = !roll || hit; } }
      if (!roll && t < s - MAT.ku * DW) { if (strict) return null; t = s - MAT.ku * DW; }
      s = t; p = v3.add(p, V(r, s), DW); out.push(p);
    }
    return out;
  };
  rows.forEach(r => r.s0 = rest(r));
  const X = rows.map(r => { if (run(r, 0, true)) return 0; let lo = 0, hi = 1.9; for (let i = 0; i < 7; i++) { const x = (lo + hi) / 2; run(r, x, true) ? hi = x : lo = x; } return hi; });
  /* l'ouverture varie doucement d'un fil à l'autre, sans jamais passer sous le minimum trouvé */
  let Y = X.map((_, i) => Math.max(...X.slice(Math.max(0, i - 3), i + 4))); for (let it = 0; it < 16; it++) Y = Y.map((y, i) => (Y[Math.max(0, i - 1)] + 2 * y + Y[Math.min(Y.length - 1, i + 1)]) / 4); Y = Y.map((y, i) => Math.max(y, X[i]));
  let T = rows.map((r, i) => run(r, Y[i], false));
  for (let it = 0; it < 14; it++) T = T.map((r, i) => i && i < T.length - 1 ? r.map((p, j) => v3.mix(p, v3.mix(T[i - 1][j], T[i + 1][j], .5), .5 * Math.min(1, j / 5))) : r);
  return T;
}
function sample(T, i, w) { /* i réel, w en cm */
  i = clamp(i, 0, T.length - 1.0001); const a = Math.floor(i), q = clamp(w / DW, 0, T[0].length - 1.0001), b = Math.floor(q), u = i - a, v = q - b;
  return v3.mix(v3.mix(T[a][b], T[a + 1][b], u), v3.mix(T[a][b + 1], T[a + 1][b + 1], u), v);
}
const COL = { fall: 0x2c5cd6, inner: 0xa9c0f3, stand: 0x173a96, lapel: 0x5f8bee, bodice: 0xd6dce8, body: 0xcbb99c, line: 0x15161a, hot: 0xe0241b };

/* ---------- Description d'une scène -> listes de surfaces et de lignes ---------- */
function buildClosed(q) {
  /* q: m, stand:{h(u), k(u), ext}, S(u) hauteur du pli, v0(u) début du tombant, O(a)->[u,v], beta, rip */
  const R = ring(q.m), L = R.L, out = { surf: [], lines: {}, m: q.m, top: R.yB }, k0 = PI / L;
  const lean = u => { let s = 0; for (let j = -4; j <= 4; j++) s += q.k ? q.k(clamp(u + j * .45, 0, L)) : 0; return Math.asin(clamp(-s / 9 / k0, -.95, .95)); };
  const sdir = u => { const f = R.fr(u), a = lean(Math.min(u, L)); return { d: v3.add(f.up.map(x => x * Math.cos(a)), f.o, Math.sin(a)), f }; };
  const standPt = (u, v, x = 0) => { const { d, f } = sdir(u), b = v3.add(R.N(u), f.o, x), n = Math.max(1, Math.ceil(v / .5)); return march(b, () => d, n, v / n, .25 + x, true)[n]; };
  out.lines.encolure = range(70, t => R.N(t * L));
  out.profile = { stand: [], fall: [] };
  if (q.stand) {
    const e = q.stand.ext || 0;
    out.surf.push({ name: 'pied', c: 'stand', g: range(76, t => { const u = t * (L + e), hh = q.stand.h(Math.min(u, L)); const r = Math.min(e, hh * .8), d = u - (L + e - r); const h = e && d > 0 ? hh - r + Math.sqrt(Math.max(0, r * r - d * d)) : hh; return range(8, v => standPt(u, v * h, u > L ? .12 * sm(L, L + .6, u) : 0)); }), topOnly: true });
    out.lines.bordPied = range(76, t => standPt(t * L, q.stand.h(t * L)));
    out.profile.stand = range(10, v => standPt(0, v * q.stand.h(0)));
  }
  if (q.band) {
    out.surf.push({ name: 'bande', c: 'fall', g: range(90, t => { const u = t * L, { d } = sdir(u); return march(R.N(u), () => d, 16, q.band / 16, .25); }) });
    out.lines.bord = out.surf[0].g.map(r => r[16]); out.profile.fall = out.surf[0].g[0];
  }
  if (q.O) {
    const n = 84, rows = range(n, t => { const u = t * L, S = Math.max(.12, q.S(u)), { d, f } = sdir(u); const m = v3.norm(v3.add(f.o, d, -v3.dot(f.o, d))); return { K: standPt(u, S), a: d, m, beta: q.flare === undefined ? q.beta : clamp(lean(u) + q.flare, 0, 2.2), droop: q.flare === undefined ? 0 : .6, S }; });
    let wm = 0; range(30, a => { const [u, v] = q.O(a); wm = Math.max(wm, v - Math.max(.12, q.S(clamp(u, 0, L)))); });
    const T = fallTable(rows, wm + .5, .42, q.flare === undefined ? undefined : MAT.rho * .55);
    const pos = (u, v) => {
      const uc = clamp(u, 0, L), S = Math.max(.12, q.S(uc)); let p;
      if (v <= S) p = standPt(uc, v, .06); else p = sample(T, uc / L * n, v - S);
      if (u > L) p = v3.add(p, R.fr(L).t, u - L);
      if (q.rip && v > S) { const w = (v - S) / wm; p = v3.add(p, v3.add(R.fr(uc).o, R.up, .5), q.rip * (.6 + Math.sin(uc / L * PI * 7)) * Math.pow(w, 1.4)); p = push(p, .35); }
      if (p[0] < .07 && uc > L / 2) p = [.07, p[1], p[2]];
      return p;
    };
    const v0 = q.v0 || (() => 0), E = q.Lin || L;
    const g = range(90, a => { const [u1, v1] = q.O(a), u0 = a * L; return range(34, b => { const bb = b; return pos(lerp(u0, u1, bb), lerp(v0(u0), v1, bb)); }); });
    out.surf.push({ name: 'tombant', c: 'fall', g });
    out.lines.bord = g.map(r => r[34]).concat(g[90].slice().reverse());
    out.lines.cassure = range(n, t => { const u = t * L, S = Math.max(.12, q.S(u)); return sample(T, t * n, .45); });
    out.lines.pointe = g[90].slice(14).concat(g.slice(74).reverse().map(r => r[34]));
    out.tip = g[90][34];
    out.profile.fall = g[0];
  }
  if (q.btn) out.dots = q.btn.map(t => ({ p: standPt(L, t * q.stand.h(L), .2), r: .5 }));
  if (q.O && q.dot) { const g = out.surf.at(-1).g; out.dots.push({ p: v3.mix(g[86][31], g[90][31], .5), r: .42, two: 1 }); }
  if (q.O && q.barre) { const p = out.surf.at(-1).g[90][Math.round(34 * q.barre)]; out.barre = [p, [0, p[1] - .15, p[2] + .35], [-p[0], p[1], p[2]]]; }
  { const u = q.m.back, f = R.fr(u), N = R.N(u), pr = p => [v3.dot(v3.sub(p, N), f.o), p[1]]; let bt = 0, bd = 1e9; range(180, t => { const th = t * PI, d = Math.hypot(...v3.sub(bodyPt(th, N[1]), N)); if (d < bd) { bd = d; bt = th; } });
    out.coupeE = { body: range(60, t => pr(bodyPt(bt, lerp(Math.min(12, YTOP), -9, t)))), stand: q.stand ? range(10, v => pr(standPt(u, v * q.stand.h(u)))) : [], fall: q.O ? out.surf.at(-1).g[Math.round(u / L * 90)].map(pr) : q.band ? out.surf[0].g[Math.round(u / L * 90)].map(pr) : [], y: N[1] }; }
  out.shoulder = R.N(q.m.back); out.cf = R.N(L);
  return out;
}
/* Col ouvert. q: o (mkOpen), collar:{inner[],outer[]}, lapel:{inner[],outer[]} en [y,w], ride, beta */
function buildOpen(q) {
  const { o } = q, m = o.m, R = ring(m), out = { surf: [], lines: {}, m, profile: {} }, S = o.s + (q.ride || 0), cf = R.N(R.L);
  const nb = 26, nf = 70, K = [], fr = [];
  for (let i = 0; i <= nb; i++) { const u = i / nb * m.back, f = R.fr(u), d = v3.norm(v3.add(f.up, f.o, -.06)); K.push(push(v3.add(R.N(u), d, lerp(S, S * .92, i / nb)), .3)); fr.push({ a: d, m: f.o }); }
  const K0 = K[nb], yR = cf[1] - o.dep * .96, xR = -o.ext;
  for (let i = 1; i <= nf; i++) {
    const t = i / nf, x = lerp(K0[0], xR, t), y = lerp(K0[1], yR, t), zs = frontZ(x, y) + .3, z = lerp(K0[2] + t * 9, zs, sm(0, .3, t));
    K.push(push([x, y, z], .3)); fr.push(null);
  }
  for (let it = 0; it < 14; it++) for (let i = nb - 8; i < nb + 40; i++) K[i] = push(v3.mix(K[i], v3.mix(K[i - 1], K[i + 1], .5), .5), .3);
  const n = nb + nf, rows = K.map((p, i) => {
    const T = v3.norm(v3.sub(K[Math.min(n, i + 1)], K[Math.max(0, i - 1)])), b = sdf(p).n; let oo = v3.norm(v3.cross(b, T)); if (oo[0] < 0) oo = oo.map(x => -x);
    const k = sm(nb - 6, nb + 18, i), bk = fr[Math.min(i, nb)]; let a = v3.norm(v3.mix(bk.a, oo.map(x => -x), k)); a = v3.norm(v3.add(a, T, -v3.dot(a, T)));
    let mm = v3.cross(a, T); if (v3.dot(mm, v3.add(b, bk.m)) < 0) mm = mm.map(x => -x);
    return { K: p, a, m: mm, beta: lerp(q.beta || .1, .05, k) };
  });
  const all = q.collar.outer.concat(q.lapel ? q.lapel.outer : []), wm = Math.max(...all.map(p => p[1])) + 1;
  const idx = y => y >= o.yE ? (o.yCB - y) / (o.yCB - o.yE) * nb : nb + (o.yE - y) / o.yE * nf;
  const ride = q.ride || 0;
  const mk = (off) => {
    const T = fallTable(rows, wm, off);
    return ([y, w]) => { const i = idx(y); let p = sample(T, i, Math.max(0, w - ride * (1 - sm(nb, nb + 16, i)))); if (q.rip) p = v3.add(p, v3.add(R.up, R.fr(clamp(i / nb * m.back, 0, R.L)).o, .8), q.rip * Math.sin(i / nb * 5) * Math.pow(w / o.f, 1.4) * (1 - sm(nb - 2, nb + 10, i))); return p; };
  };
  const A = mk(.42), patch = (pc, P, N = 26) => pc.inner.map((a, i) => range(N, t => P([lerp(a[0], pc.outer[i][0], t), lerp(a[1], pc.outer[i][1], t)])));
  const B = mk(.62);
  const cg = patch(q.collar, A), cgT = patch(q.collar, B);
  out.surf.push({ name: 'tombant', c: 'fall', g: cg, gTop: cgT });
  if (q.lapel) out.surf.push({ name: 'revers', c: q.oneTone ? 'fall' : 'lapel', g: patch(q.lapel, A), gTop: patch(q.lapel, B) });
  /* pied : de l'encolure au pli */
  const ns = nb + 22;
  out.surf.push({ name: 'pied', c: 'stand', g: range(ns, t => { const i = t * ns, j = Math.round(i); const base = j <= nb ? R.N(j / nb * m.back) : v3.mix(R.N(m.back + (j - nb) * .5), onBody(K[j], .16), sm(nb, ns, j)); return range(6, v => push(v3.mix(base, K[j], v), .16)); }) });
  /* buste ouvert sous la cassure */
  const thK = []; for (let i = nb; i <= n; i++) { const p = K[i]; if (p[0] < 0) break; const [a, zf, , zw, e] = SEC(p[1]); thK.push([PI - Math.atan2(Math.pow(Math.min(1, p[0] / a), e / 2), Math.pow(Math.max(0, (p[2] - zw) / (zf - zw)), e / 2)), p[1]]); }
  const yX = thK[thK.length - 1][1]; thK.push([PI, yX]);
  out.top = th => { const y = R.yB(th); if (th < thK[0][0]) return y; for (let i = 1; i < thK.length; i++) if (th <= thK[i][0]) { const [a, b] = thK[i - 1], [c, d] = thK[i]; return Math.min(y, lerp(b, d, c > a ? (th - a) / (c - a) : 1)); } return yX; };
  out.lines.encolure = range(30, t => R.N(t * m.back));
  out.lines.cassure = K.map((p, i) => sample(rows.map(r => [r.K, r.K]), i, 0)).map((p, i) => v3.add(p, rows[i].m, .32));
  /* côté caché : le revers s'arrête au milieu devant, sous l'autre devant */
  const sl = (xR - K0[0]) / (yR - K0[1]), xT = y => clamp(-(K0[0] + sl * (y - K0[1])), 0, o.ext), y0C = K0[1] - K0[0] / sl;
  const hide = g => g.map(r => r.map(p => p[1] < y0C && p[0] < xT(p[1]) ? [xT(p[1]), p[1], p[2]] : p));
  if (q.lapel) out.surf[1].g = hide(out.surf[1].g); else out.surf[0].g = hide(out.surf[0].g);
  const cA = out.surf[0].g; out.linesA = { bord: cA.map(r => r[26]).concat(cA[cA.length - 1].slice().reverse()) };
  if (q.lapel) { const lg = out.surf[1].g; out.linesA.bordRevers = lg.map(r => r[26]); out.linesA.anglaise = lg[0]; }
  out.lines.bord = cgT.map(r => r[26]).concat(cgT[cgT.length - 1].slice().reverse());
  if (q.lapel) { const lg = out.surf[1].gTop; out.lines.bordRevers = lg.map(r => r[26]); out.lines.anglaise = lg[0]; out.lines.cran = range(8, t => cgT[cgT.length - 1][26 - Math.round(t * 26)]).concat(range(10, t => lg[Math.round(t * (q.lapel.nQ || 10))][26])); }
  out.tip = cgT[cgT.length - 1][26];
  out.profile = { stand: range(6, v => v3.mix(R.N(0), K[0], v)), fall: cg[0] };
  out.shoulder = R.N(m.back); out.cf = [0, yX, frontZ(0, yX)]; out.open = true; out.yR = yR;
  return out;
}
const buildScene = q => { useBody(q.o ? q.o.m : q.m); return q.o ? buildOpen(q) : buildClosed(q); };

/* ---------- Affichage (three.js, un seul contexte WebGL partagé) ---------- */
const Stage = (() => {
  let ren = null, ok = null;
  const init = () => { if (ok !== null) return ok; try { ren = new THREE.WebGLRenderer({ antialias: true, alpha: true }); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.outputEncoding = THREE.sRGBEncoding; ok = true; } catch (e) { ok = false; } return ok; };
  const geom = (g, flip) => {
    const R = g.length, C = g[0].length, pos = new Float32Array(R * C * 3), ix = [];
    g.forEach((r, i) => r.forEach((p, j) => pos.set(flip ? [-p[0], p[1], p[2]] : p, (i * C + j) * 3)));
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) { const a = i * C + j, b = a + C; flip ? ix.push(a, a + 1, b, b, a + 1, b + 1) : ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setIndex(ix); G.computeVertexNormals();
    /* endroit vers l'extérieur, sinon le biais d'ombre s'inverse */
    const nn = G.attributes.normal.array; let o = 0; for (let i = 0; i < nn.length; i += 3) o += nn[i] * pos[i] + nn[i + 2] * (pos[i + 2] - 1);
    if (o < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; G.setIndex(ix); G.computeVertexNormals(); }
    return G;
  };
  const mat = {};
  const M = (c, side, op = 1) => mat[c + side + '/' + op] || (mat[c + side + '/' + op] = new THREE.MeshStandardMaterial({ transparent: op < 1, opacity: op, depthWrite: op === 1, color: new THREE.Color(c).convertSRGBToLinear(), roughness: .85, metalness: 0, side }));
  const tube = (pts, r, c, flip) => { const P = pts.filter((p, i) => !i || Math.hypot(...v3.sub(p, pts[i - 1])) > .02).map(p => new THREE.Vector3(flip ? -p[0] : p[0], p[1], p[2])); if (P.length < 2) return null; const cv = new THREE.CatmullRomCurve3(P); return new THREE.Mesh(new THREE.TubeGeometry(cv, Math.min(160, P.length * 2), r, 6), M(c, THREE.FrontSide)); };
  const bouton = ({ p, r }) => { const n = sdf(p).n, b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .22, 20), M(0x15161a, THREE.FrontSide)), q = v3.add(p, n, .2); b.position.set(...q); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...n)); return b; };
  const bodies = new Map();
  class View {
    constructor(cv, o = {}) {
      this.cv = cv; Object.assign(this, { az: 25, el: 8, d: 62, ty: -3.5, hot: null, body: true }, o);
      this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(28, 1, 1, 300);
      this.scene.add(new THREE.HemisphereLight(0xffffff, 0xb9b2a6, .62));
      const l = new THREE.DirectionalLight(0xffffff, .62); l.position.set(-22, 38, 40); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -26, right: 26, top: 26, bottom: -30, near: 5, far: 110 }); l.shadow.bias = -.004; l.shadow.normalBias = .35; l.shadow.radius = 3; this.scene.add(l); this.light = l;
      const b = new THREE.DirectionalLight(0xffffff, .22); b.position.set(24, 14, -40); this.scene.add(b);
      this.grp = null; if (!o.still) this.bind();
    }
    set(q) {
      this.q = q; const s = this.data = buildScene(q);
      if (this.grp) { this.scene.remove(this.grp); this.grp.traverse(x => x.geometry && !x.geometry.keep && x.geometry.dispose()); }
      const g = this.grp = new THREE.Group(), put = (x, cast = true) => { if (!x) return; x.castShadow = cast; x.receiveShadow = true; g.add(x); return x; };
      if (this.body) {
        let bodyG = bodies.get(BKEY); if (!bodyG) { bodyG = geom(range(72, t => range(64, u => bodyPt(-t * 2 * PI, lerp(YTOP, -36, u))).concat([[0, -36, 0]])).map(r => [[0, YTOP + .6, 3]].concat(r))); bodyG.keep = true; if (bodies.size > 24) { bodies.forEach(g => g.dispose()); bodies.clear(); } bodies.set(BKEY, bodyG); }
        const op = this.xray ? .38 : 1; put(new THREE.Mesh(bodyG, M(COL.body, THREE.DoubleSide, op)));
        const bod = range(144, t => { let th = t * 2 * PI, h = th > PI ? 2 * PI - th : th; const y0 = s.top(h); return range(46, r => { const p = bodyPt(-th, lerp(y0, -35.5, Math.pow(r, 1.7))); return push(p, .15); }); });
        put(new THREE.Mesh(geom(bod), M(COL.bodice, THREE.DoubleSide, op)));
        const x = s.m.ext, y1 = s.open ? s.yR : s.cf[1] - .1, seam = [s.shoulder]; for (let i = 0; i < 46; i++) seam.push(onBody(v3.add(seam[i], [.27, 0, 0]), .22));
        [0, 1].forEach(f => put(tube(seam, .05, 0x9aa3b5, f), false));
        put(tube(range(40, t => { const y = lerp(y1, -35, t); return [x, y, frontZ(x, y) + .22]; }), .06, 0x6f7a90), false);
        /* couture de la patte : à une largeur de patte du bord, seulement sur un devant fermé */
        if (!s.open && s.m.patte) { const xs = x - s.m.patte; [xs].forEach(q => put(tube(range(40, t => { const y = lerp(s.top(PI - Math.min(.6, Math.abs(q) / 6)) - .3, -35, t); return [q, y, frontZ(q, y) + .2]; }), .045, 0x6f7a90), false)); }
        for (let i = 0; i < 4; i++) { const y = (s.open ? s.yR - .8 : s.cf[1] - 3) - i * 7.5; if (y < -34) break; const b = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .25, 24), M(0x15161a, THREE.FrontSide)), n = sdf([0, y, frontZ(0, y)]).n; b.position.set(0, y, frontZ(0, y) + .3); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...n)); put(b); }
      }
      const seul = this.only && s.surf.some(f => f.name === this.only);
      s.surf.filter(f => !seul || f.name === this.only || (this.only === 'tombant' && f.name === 'revers')).forEach(f => [0, 1].forEach(k => { const G = geom(k && f.gTop ? f.gTop : f.g, k), on = this.hot === f.name, c = on ? COL.hot : COL[f.c]; put(new THREE.Mesh(G, M(c, THREE.DoubleSide, this.xray && !on ? .55 : 1))); }));
      if (!seul || this.only === 'pied') (s.dots || []).filter(d => !d.two).forEach(d => put(bouton(d)));
      if (!seul || this.only === 'tombant') { (s.dots || []).filter(d => d.two).forEach(d => [d.p, [-d.p[0], d.p[1], d.p[2]]].forEach(p => put(bouton({ p, r: d.r })))); if (s.barre) put(tube(s.barre, .16, 0xb08d3c)); }
      const L = seul ? {} : s.lines, A = s.linesA || {}, dk = COL.line;
      const draw = (n, r, c) => { if (L[n]) [0, 1].forEach(k => put(tube(!k && A[n] || L[n], this.hot === n ? .17 : r, this.hot === n ? COL.hot : c, k), false)); };
      draw('bord', .055, dk); draw('bordRevers', .055, dk); draw('bordPied', .04, dk); draw('anglaise', .055, dk);
      ['encolure', 'cassure', 'pointe', 'cran'].forEach(n => this.hot === n && draw(n, .17, COL.hot));
      if (this.marks) this.marks.forEach(n => draw(n, .12, COL.hot));
      this.scene.add(g); this.draw(); return s;
    }
    draw() {
      if (!init()) { this.cv.dataset.fail = 1; return; }
      const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return;
      const k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k);
      if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; }
      const a = rad(this.az), e = rad(this.el), d = this.d * Math.max(1, 1.02 * h / w); this.cam.aspect = w / h;
      this.cam.position.set(Math.sin(a) * Math.cos(e) * d, this.ty + Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d + 1); this.cam.lookAt(0, this.ty, 1); this.cam.updateProjectionMatrix();
      const la = rad(clamp(this.az, -400, 400) - 32); this.light.position.set(Math.sin(la) * 46, 40, Math.cos(la) * 46);
      ren.setPixelRatio(1); ren.setSize(W, H, false); ren.render(this.scene, this.cam);
      const c = this.cv.getContext('2d'); c.clearRect(0, 0, W, H); c.drawImage(ren.domElement, 0, 0); this.onDraw && this.onDraw();
    }
    project(p) { const v = new THREE.Vector3(...p).project(this.cam); return [(v.x + 1) / 2 * this.cv.clientWidth, (1 - v.y) / 2 * this.cv.clientHeight]; }
    look(az, el) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.az = az; this.el = el; return this.draw(); }
      const a0 = ((this.az + 180) % 360 + 360) % 360 - 180, e0 = this.el; let da = az - a0; if (da > 180) da -= 360; if (da < -180) da += 360; const t0 = performance.now(), id = this.anim = {};
      const f = t => { if (this.anim !== id) return; const q = clamp((t - t0) / 420, 0, 1), k = 1 - Math.pow(1 - q, 3); this.az = a0 + da * k; this.el = lerp(e0, el, k); this.draw(); if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
    }
    bind() {
      let p = null, raf = 0; const c = this.cv, later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; this.draw(); }); };
      c.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; this.anim = null; c.setPointerCapture(e.pointerId); });
      c.addEventListener('pointermove', e => { if (!p) return; this.az -= (e.clientX - p[0]) * .5; this.el = clamp(this.el + (e.clientY - p[1]) * .35, -20, 75); p = [e.clientX, e.clientY]; later(); });
      ['pointerup', 'pointercancel'].forEach(n => c.addEventListener(n, () => p = null));
      c.addEventListener('keydown', e => { const k = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key]; if (k) { e.preventDefault(); this.az += k[0]; this.el = clamp(this.el + k[1], -20, 75); later(); } });
    }
  }
  return { View, init };
})();
