/* Géométrie à plat. Unité : le cm. x vers la droite, y vers le haut.
   Une couture est décrite par sa courbure k(s) puis intégrée : sa longueur est donc toujours exacte. */
const PI = Math.PI;
const rad = d => d * PI / 180, deg = r => r * 180 / PI;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const dir = a => [Math.cos(a), Math.sin(a)];
const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
const rotAbout = (p, c, a) => { const d = sub(p, c), k = Math.cos(a), s = Math.sin(a); return [c[0] + d[0] * k - d[1] * s, c[1] + d[0] * s + d[1] * k]; };
const plen = pts => pts.reduce((l, p, i) => i ? l + dist(p, pts[i - 1]) : 0, 0);
const range = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));

function bez(a, b, c, d, n = 60) {
  return range(n, t => { const u = 1 - t; return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]); });
}
/* Point et direction à l'abscisse s ; prolongement en ligne droite au-delà des bouts. */
function at(pts, s) {
  if (s <= 0) { const a = Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]); return { p: add(pts[0], dir(a), s), a }; }
  let l = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = dist(pts[i], pts[i - 1]);
    if (l + d >= s) return { p: mix(pts[i - 1], pts[i], (s - l) / d), a: Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) };
    l += d;
  }
  const n = pts.length - 1, a = Math.atan2(pts[n][1] - pts[n - 1][1], pts[n][0] - pts[n - 1][0]);
  return { p: add(pts[n], dir(a), s - l), a };
}
const part = (pts, s0, s1, n = 40) => range(n, t => at(pts, lerp(s0, s1, t)).p);
/* Courbe de longueur L et de courbure k(s). */
function clo(p0, a0, L, k, n = 200) {
  const h = L / n, p = [p0]; let a = a0;
  for (let i = 0; i < n; i++) { const am = a + k((i + .5) * h) * h / 2; p.push(add(p[i], dir(am), h)); a += k((i + .5) * h) * h; }
  return p;
}
/* Racine d'une fonction croissante. */
function solve(f, lo, hi) { for (let i = 0; i < 46; i++) { const m = (lo + hi) / 2; f(m) > 0 ? hi = m : lo = m; } return (lo + hi) / 2; }
/* Position à plat : t le long de la couture, w perpendiculairement (côté gauche de la marche = vers le haut). */
const strip = (pts, t, w) => { const q = at(pts, t); return add(q.p, dir(q.a + PI / 2), w); };
const offset = (pts, L, w, n = 60, t0 = 0) => range(n, x => strip(pts, lerp(t0, L, x), typeof w === 'function' ? w(lerp(t0, L, x)) : w));

/* ---------- Encolure du buste ---------- */
/* pente d'épaule : m.slope (dos), +4° devant ; 20° par défaut */
const SHOULDER = 12.5;
const _nk = new Map();
function neckline(m) {
  const SLOPE_B = rad(m.slope || 20), SLOPE_F = SLOPE_B + rad(4), key = [m.back, m.front, SLOPE_B].join('|');
  if (_nk.has(key)) return _nk.get(key);
  const depth = Math.min(2, m.back * .3);
  const backCurve = w => bez([0, -depth], [w * .62, -depth], add([w, 0], dir(PI / 2 - SLOPE_B), -depth * .62), [w, 0]);
  const w = solve(x => plen(backCurve(x)) - m.back, 1, 30), back = backCurve(w), E = [w, 0];
  /* Devant : dessiné tête en bas (corps vers le haut) pour s'assembler au dos par l'épaule. */
  const frontCurve = D => bez(E, add(E, dir(PI / 2 + SLOPE_F), D * .5), [w * .62, D], [0, D]);
  const D = solve(x => plen(frontCurve(x)) - m.front, .5, 60), front = frontCurve(D);
  const r = { w, depth, D, E, sb: SLOPE_B, sf: SLOPE_F, err: plen(back) + plen(front) - m.back - m.front, A: [0, -depth], back, front, L: m.back + m.front, Tb: PI - SLOPE_B - SLOPE_F };
  /* Assemblage avec un chevauchement d'épaule (angle om) */
  r.join = om => {
    const rot = p => rotAbout(p, E, -(SLOPE_B + SLOPE_F) - om);
    const f = front.map(rot), raw = back.concat(f.slice(1)), L = r.L;
    const N = 80, ang = range(N, t => { let s = 0, k = 0; const st = Math.min(.22, t * L / 6, (1 - t) * L / 6); for (let j = -6; j <= 6; j++) { const g = Math.exp(-j * j / 12); const q = at(raw, clamp(t * L + j * st, .01, L - .01)); let a = q.a; if (a < -1) a += 2 * PI; s += a * g; k += g; } return s / k; });
    ang[0] = 0; for (let it = 0; it < 30; it++) for (let i = 1; i < N; i++) ang[i] = (ang[i - 1] + 2 * ang[i] + ang[i + 1]) / 4;
    const k = s => { const i = clamp(Math.floor(s / L * N), 0, N - 1); return (ang[i + 1] - ang[i]) / (L / N); };
    return { rot, front: f, seam: clo(r.A, 0, L, k), k, T: ang[N] };
  };
  _nk.set(key, r); return r;
}
/* Répartition de la courbure d'un pied ou d'un tombant : droit au dos, courbe vers le devant. */
const profile = L => { const a = L * .12, b = L * .5, I = L - (a + b) / 2; return s => sm(a, b, s) / I; };
/* Couture qui monte (rise>0) ou descend (rise<0) de |rise| cm au bout. */
function riseSeam(p0, L, rise) {
  const g = profile(L), sg = Math.sign(rise) || 1;
  const T = Math.abs(rise) < .005 ? 0 : solve(T => clo([0, 0], 0, L, s => T * g(s), 120)[120][1] - Math.abs(rise), 0, 2.4);
  const k = s => sg * T * g(s);
  const pts = clo(p0, 0, L, k);
  /* err : écart entre la remontée demandée et la remontée obtenue (résidu du solveur) */
  return { pts, k, T: sg * T, err: Math.abs(rise) - Math.abs(pts.at(-1)[1] - p0[1]) };
}
/* ---------- Règles de tombé (modèle de cônes, voir README) ---------- */
/* Col d'une pièce fermé : hauteur de pied qui se forme seule. T = angle total de la couture (rad). */
function autoStand(w, T, Tb) {
  const f = x => Math.tan(Math.asin(clamp(x / PI, 0, .97)));
  return clamp(w / 2 * (1 - f(T) / f(Tb)), 0, w / 2);
}
const redForStand = (w, s, Tb) => solve(r => autoStand(w, Tb * (1 - r), Tb) - s, 0, 1);
/* Surplus de longueur que le bord extérieur doit avoir sur l'encolure pour se poser. */
const needSpread = (s, f) => .8 * Math.max(0, f - s) + .2;
const verdict = d => d < -.55 ? -1 : d > .75 ? 1 : 0;

/* ---------- Pied de col ---------- */
function mkStand(m, { h, rise, dh = .5, hf = Math.max(1, h - dh), bout = 1, ext = m.ext }) {
  const L = m.back + m.front, S = riseSeam([0, 0], L, rise);
  const H = t => lerp(h, hf, sm(L * .45, L, t));
  const top = offset(S.pts, L, H);
  const r = bout ? Math.min(ext, hf * .8) : .25, e0 = strip(S.pts, L, 0), e1 = strip(S.pts, L + ext, 0), e2 = strip(S.pts, L, hf);
  const cap = [e2].concat(bez(strip(S.pts, L + ext - r, hf), strip(S.pts, L + ext - r * .45, hf), strip(S.pts, L + ext, hf - r * .5), strip(S.pts, L + ext, hf - r - .001), 20), [e1]);
  return { ...S, base: S.pts.concat([e1]), L, H, h, hf, r, top, topL: plen(top), cap, B: e0, D: e2, ext, outline: S.pts.concat(cap.slice().reverse(), top.slice().reverse()) };
}
/* ---------- Tombant ou col d'une pièce, décrit sur sa couture ---------- */
/* av : avancée, wt : hauteur au bout, round : grand arrondi (Claudine), conv : bombé du bord, rond : rayon de pointe */
function mkFall(seam, L, f, { av = 0, wt = f, round = 0, conv = 0, rond = 0 } = {}) {
  let path;
  if (round) {
    const r = Math.min(round, f * 1.4);
    path = range(40, t => [t * (L - r), f]).concat(range(40, t => [L - r + r * Math.sin(t * PI / 2), Math.max(.02, f * Math.cos(t * PI / 2))]).slice(1));
  } else {
    path = range(90, a => [a * (L + av), f + (wt - f) * Math.pow(a, 2.4) + conv * 4 * a * a * (1 - a) * 1.7]);
    if (rond > .05) { /* congé de rayon « rond » entre le bord extérieur et le bord devant */
      const P = path.at(-1), end = [L, 0], l = plen(path), r = Math.min(rond * 1.4, dist(P, end) * .8, l * .3), a = at(path, l - r), b = mix(P, end, r / dist(P, end));
      path = part(path, 0, l - r, 70).concat(range(24, t => { const u = 1 - t; return [0, 1].map(i => u * u * a.p[i] + 2 * u * t * P[i] + t * t * b[i]); }).slice(1));
    }
  }
  const pl = plen(path), O = a => at(path, clamp(a, 0, .99999) * pl).p;
  const edge = path.map(([t, w]) => strip(seam, t, w)), endPt = at(seam, L).p;
  return { O, edge, edgeL: plen(edge), tip: edge.at(-1), coin: strip(seam, L + av, wt), end: endPt, outline: part(seam, 0, L, 80).concat(edge.slice().reverse()) };
}
/* ---------- Devant à revers ---------- */
/* CF sur x=0, corps à gauche, croisure à droite. Coordonnées de cassure : y depuis R, w vers la droite. */
function mkOpen(m, { s, f, dep, tilt, ext = m.ext }) {
  const n = neckline(m), E = [-n.w, 0], sh = dir(n.sf), q = .8 * s;
  const F = add(E, sh, q), B = [0, -n.D], R = [ext, -n.D - dep];
  const a = Math.atan2(F[1] - R[1], F[0] - R[0]), c = dir(a), nr = dir(a - PI / 2);
  const loc = p => { const d = sub(p, R); return [d[0] * c[0] + d[1] * c[1], d[0] * nr[0] + d[1] * nr[1]]; };
  const pos = (y, w) => add(add(R, c, y), nr, w);
  const [yE, wE] = loc(E), dE = -wE, yF = loc(F)[0];
  const S = (y, end) => lerp(dE, s, sm(yE, end, y));
  const kk = y => tilt * (sm(yE - .5, yE + 1.2, y) - sm(yE + 1.8, yE + 4, y)) / 2.55;
  const fold = clo(R, a, yE + m.back * 1.6 + 6, kk, 500);
  const fp = (y, w) => { const q = at(fold, y); return add(q.p, dir(q.a - PI / 2), w); };
  const seamTo = end => range(40, t => { const y = lerp(yE, end, t); return fp(y, -S(y, end)); });
  const yCB = solve(e => plen(seamTo(e)) - m.back, yE + .5, yE + m.back * 1.6 + 5);
  const neck = n.front.map(p => [-p[0], -p[1]]);
  const tip = add(E, sh, -SHOULDER);
  return { m, n, E, F, B, R, a, c, nr, loc, pos, yE, dE, yF, fold, fp, S: y => S(y, yCB), seamBack: seamTo(yCB), yCB, neck, shoulder: tip, s, f, ext, dep, tilt,
    foldTo: (y0, y1) => range(60, t => fp(lerp(y0, y1, t), 0)) };
}
/* Interpolation d'Hermite sur des couples [y, w] triés par y. */
function herm(P) {
  const n = P.length, d = P.map((_, i) => i && i < n - 1 ? (P[i + 1][1] - P[i - 1][1]) / (P[i + 1][0] - P[i - 1][0]) : 0);
  if (P[0].length > 2) d[0] = P[0][2]; if (P[n - 1].length > 2) d[n - 1] = P[n - 1][2];
  P.forEach((p, i) => { if (p.length > 2) d[i] = p[2]; });
  return x => { x = clamp(x, P[0][0], P[n - 1][0]); let i = 0; while (i < n - 2 && x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * d[i] + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * h * d[i + 1]; };
}
/* Revers cranté : tout est en coordonnées [y, w] de la cassure. */
function mkNotch(o, { dx, lapel, wJ = 4.3, gam = -8, cran = 3.2, peak = 0 }) {
  const yX = o.yE - dx, g = rad(gam), slope = Math.tan(g), X = [yX, 0], line = w => yX + slope * w;
  wJ = Math.min(wJ, lapel - 1.2);
  const J = [line(wJ), wJ], Q = [line(lapel) + peak, lapel + peak * .25], G = [line(-o.dE), -o.dE];
  const P = [J[0] + cran * Math.cos(rad(peak ? 8 : 22)), J[1] + cran * Math.sin(rad(peak ? 8 : 22))];
  const lap = bez(Q, [Q[0] * .72, Q[1] * .93], [Q[0] * .25, Q[1] * .42], [0, 0], 40);
  const hc = herm([[P[0], P[1]], [o.yE + 1, lerp(P[1], o.f, .72)], [o.yCB, o.f, 0]]);
  const outer = range(60, t => { const y = lerp(o.yCB, P[0], t); return [y, hc(y)]; });
  return { X, J, Q, G, P, lap, outer };
}
const mkShawl = (o, { W, yW = .52 }) => {
  const yM = o.yE * yW;
  const h = herm([[0, 0, W / yM * 1.5], [yM, W, 0], [o.yE + 1, lerp(o.f, W, .18)], [o.yCB, o.f, 0]]);
  return { outer: range(90, t => { const y = lerp(o.yCB, 0, t); return [y, h(y)]; }), h };
};
