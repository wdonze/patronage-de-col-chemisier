/* node tests/geometrie.js : coutures, marges, bornes, exports. Sort en erreur si un contrôle échoue. */
global.require = require;
require('./charge.js')(`{
let n = 0, ko = 0; const ok = (t, c, d = '') => { n++; if (!c) { ko++; console.log('ÉCHEC', t, d); } }, prox = (t, a, b, e = .05) => ok(t, Math.abs(a - b) <= e, a + ' pour ' + b);
const base = { back: 6.5, front: 14.2, ext: 1.7, patte: 3.4 }, MESU = [base, { ...base, back: 8, front: 12.7 }, { back: 5, front: 10, ext: 1, patte: 2 }, { back: 9, front: 17, ext: 2.5, patte: 5 }, { ...base, slope: 12 }, { ...base, slope: 30, neckTop: 42, neckH: 7, shW: 46, bust: 115 }];
/* encolure et mannequin */
MESU.forEach(m => { const q = neckline(m), r = ring(m); prox('encolure dos', plen(q.back), m.back); prox('encolure devant', plen(q.front), m.front); prox('encolure 3D ' + m.back, r.len, m.back + m.front, .5); });
ok('répartition dos/devant visible en 3D', ring(MESU[0]).N(6.5)[2] !== ring(MESU[1]).N(8)[2]); ok('11 cm atteints en 3D', Math.abs(ring({ back: 4, front: 7, ext: 1 }).err) < .3);
/* solveur : une remontée impossible est signalée */
ok('résidu signalé', riseSeam([0, 0], 11, 8).err > .05); prox('résidu nul', riseSeam([0, 0], 20.7, 3).err, 0, .001);
ok('contrôle bloquant', !controls('pied', { back: 4, front: 7, ext: 1, patte: 2 }, { ...DEF.pied, rise: 8 }, {}).ok);
/* patte de boutonnage */
ok('patte trop étroite', !controls('chem', { ...base, patte: 1.6 }, DEF.chem, {}).ok); ok('patte décentrée signalée', controls('chem', { ...base, patte: 5 }, DEF.chem, {}).alerts.some(a => /Patte de 5/.test(a.t)));
{ const q = mkPieces('chem', { ...base, patte: 5 }, DEF.chem, {}).find(x => x.id === 'patte'); prox('patte : deux largeurs', q.len('bas'), 10); prox('patte : milieu devant', q.marks[1].p[0], 3.3); }
/* cassure haute : permise, signalée seulement si le revers passe dessous */
{ const h = q => controls('blazer', base, { ...DEF.blazer, dep: 3, ...q }, {}), a = c => c.alerts.some(a => /très haute/.test(a.t)); ok('cassure à 3 cm permise', h({}).ok && !a(h({}))); ok('revers trop bas signalé', a(h({ lapel: 13 }))); }
/* toutes les familles, tous les réglages à leurs bornes */
const tol = []; for (const m of [0, 2, 3, 5].map(i => MESU[i])) for (const f in DEF) for (const r of REG[f].filter(r => !r[7]).concat([[null]])) for (const v of r[0] ? [r[2], r[3]] : [0]) { const p = { ...DEF[f] }; if (r[0]) p[r[0]] = v; let c; try { c = controls(f, m, p, {}); buildScene(COLS[f](m, p).scene); TR[f](m, p); } catch (e) { ok(f + ' ' + r[0] + ' ' + v, false, e.message); continue; }
  c.rows.forEach(x => ok(f + ' ' + r[0] + ' ' + v + ' ' + x.n, x.lvl === 'ok', x.a + '/' + x.b)); if (!c.ok) tol.push([m.back, f, r[0], v].join(' ')); }
console.log('Réglages refusés à l’export, avec message :', tol.join(' | ') || 'aucun');
MODELES.flatMap(g => g[1]).forEach(x => ok('modèle ' + x.id, controls(x.f, base, pModele(base, x), {}).ok));
/* marges : la ligne de coupe reste à distance de la couture */
for (const f in DEF) mkPieces(f, base, DEF[f], {}).filter(q => !q.inter).forEach(q => q.edges.filter(e => e.sa > .5 && e.n !== 'raccord').forEach(e => { const p = at(e.pts, plen(e.pts) / 2).p; let d = 1e9; q.cut.forEach((a, i) => { const b = q.cut[(i + 1) % q.cut.length], l = dist(a, b) || 1, t = clamp(((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l / l, 0, 1); d = Math.min(d, dist(p, mix(a, b, t))); }); prox('marge ' + q.id + ' ' + e.n, d, e.sa, .06); }));
/* tissu : pas de cassure ni de pénétration */
for (const k in TISSUS) { MAT = { ...TISSUS[k] }; const g = buildScene(COLS.chem(base, DEF.chem).scene).surf[1].g; let w = 0, pen = 9; g.forEach(r => r.forEach((p, j) => { pen = Math.min(pen, sdf(p).d); if (j > 16 && j < 33) { const a = v3.norm(v3.sub(r[j], r[j - 1])), b = v3.norm(v3.sub(r[j + 1], r[j])); w = Math.max(w, deg(Math.acos(Math.min(1, v3.dot(a, b))))); } })); ok('cassure ' + k, w < 6, w); ok('pénétration ' + k, pen > .1, pen); } MAT = { ...TISSUS.semi };
/* PDF : dimensions physiques, pages, pièces entières */
for (const f in DEF) for (const F of ['A4', 'A3', 'A0']) { const P = mkPieces(f, base, DEF[f], {}), d = mkPdf(P, F, { title: 'T', date: '' }), [w, h] = PAGES[F], T = d.tiles; ok('pdf ' + F, d.data.startsWith('%PDF') && d.data.includes('MediaBox [0 0 ' + (w * PT).toFixed(3) + ' ' + (h * PT).toFixed(3)));
  const x = +d.data.match(/startxref\\n(\\d+)/)[1]; ok('xref', d.data.slice(x, x + 4) === 'xref'); [...d.data.matchAll(/\\/Length (\\d+) >>\\nstream\\n/g)].forEach(m => ok('longueur de flux', d.data.slice(m.index + m[0].length + +m[1], m.index + m[0].length + +m[1] + 10) === '\\nendstream'));
  T.out.forEach(q => q.cut.forEach(p => { if (!T.cells.some(c => p[0] >= c.B[0] - 1e-6 && p[0] <= c.B[2] + 1e-6 && p[1] >= c.B[1] - 1e-6 && p[1] <= c.B[3] + 1e-6)) ok('point hors page ' + f + F, false); })); T.out.forEach((q, i) => prox('échelle', plen(q.cut), plen(P.find(z => z.id === q.id).cut), 1e-6)); }
{ const s = mkSvg(mkPieces('chem', base, DEF.chem, {}), { title: 'T' }), a = s.match(/width="([\\d.]+)mm".*?viewBox="0 0 ([\\d.]+)/); prox('svg en mm', +a[1], +a[2] * 10, .01); }
/* plan de coupe et montage */
for (const f in DEF) { const P = mkPieces(f, base, DEF[f], { bal: 1 }); for (const l of [90, 140]) { const k = placement(P, l); ok('laize ' + f, !k.trop && k.w <= l - 2 + 1e-6); k.out.forEach((a, i) => { ok('droit-fil vertical', Math.abs(a.grain[0][0] - a.grain[1][0]) < 1e-6); k.out.slice(i + 1).forEach(b => ok('chevauchement ' + f, a.box[2] <= b.box[0] || b.box[2] <= a.box[0] || a.box[3] <= b.box[1] || b.box[3] <= a.box[1])); }); }
  MONTAGE[f]({ ...DEF[f], ext: 1.7, pw: 3.4, patte: 1 }).forEach(s => s.fig.concat(s.hl.map(h => h[0])).forEach(id => ok('montage ' + f + ' ' + id, P.some(q => q.id === id)))); MONTAGE[f]({ ...DEF[f], ext: 1.7, pw: 3.4 }).forEach(s => s.hl.filter(h => !(f === 'plat' && h[1] === 'devant')).forEach(h => ok('bord ' + f + ' ' + h, !!P.find(q => q.id === h[0]).edge(h[1])))); }
console.log(n + ' contrôles, ' + ko + ' échec(s)'); process.exitCode = ko ? 1 : 0;
}`, ['montage']);
