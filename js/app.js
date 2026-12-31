{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'cols-v2';
/* mesures : clé, champ, vide permis */
const MES = [['back', 'mBack'], ['front', 'mFront'], ['cross', 'mCross'], ['patte', 'mPatte'], ['neck', 'mNeck', 1], ['neckTop', 'mTop', 1], ['neckH', 'mH', 1], ['shW', 'mSh', 1], ['slope', 'mSl', 1], ['bust', 'mBu', 1]];
/* état unique du projet : st.p[famille] sert au tracé, au laboratoire, à l'atelier, aux pièces et à l'export */
const st = { back: 6.5, front: 14.2, cross: 3.4, mode: 'total', patte: 3.4, neck: null, neckTop: null, neckH: null, shW: null, slope: null, bust: null, step: {}, bande: { D: 0, h: 4 }, p: JSON.parse(JSON.stringify(DEF)), fam: 'chem', nom: 'Mon col chemisier', notes: '', prod: { ...PROD0 }, mat: 'semi', projets: [], pid: null, expert: 0, mstep: 0 };
try { const old = JSON.parse(localStorage.getItem('cols-v1')), s = JSON.parse(localStorage.getItem(KEY)); if (s) { Object.assign(st, s, { prod: { ...PROD0, ...s.prod } }); st.p = Object.fromEntries(Object.keys(DEF).map(k => [k, { ...DEF[k], ...((s.p || {})[k] || {}) }])); } else if (old) { ['back', 'front', 'cross', 'mode'].forEach(k => { if (old[k]) st[k] = old[k]; }); } } catch (e) { }
const setMat = k => { MAT = { ...(TISSUS[k] || TISSUS.semi) }; }; setMat(st.mat);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
const M = () => ({ patte: st.patte, neck: st.neck, neckTop: st.neckTop, neckH: st.neckH, shW: st.shW, slope: st.slope, bust: st.bust, back: st.back, front: st.front, ext: st.mode === 'total' ? st.cross / 2 : st.cross });
const main = $('#main');
let views = [], flats = [], cur = null;
/* tout ce qui dépend de la taille se redessine ici */
const nbsp = new MutationObserver(() => { const w = document.createTreeWalker(main, 4); let n; while (n = w.nextNode()) if (/ [:;?!%]/.test(n.data)) n.data = n.data.replace(/ ([:;?!%])/g, '\u00a0$1'); }); nbsp.observe(main, { childList: true, subtree: true });
const redraw = () => { flats.forEach(f => f()); views.forEach(v => v.draw()); };
let raf = 0; const roMain = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(redraw); }); roMain.observe(main);

const viewHTML = (id, label, opt) => `<div class="view${opt ? ' vopt' : ''}" id="${id}"><canvas tabindex="0" role="img" aria-label="${label}. Glisser ou flèches du clavier pour tourner."></canvas><div class="cams"><button type="button" data-c="0,6">Face</button><button type="button" data-c="90,6">Profil</button><button type="button" data-c="180,10">Dos</button>${opt ? '<button type="button" data-c="20,68">Dessus</button>' : ''}</div>${opt ? `<div class="vo"><button type="button" data-x>Transparence</button><select aria-label="Parties affichées"><option value="">Tout le col</option><option value="pied">Pied seul</option><option value="tombant">Tombant seul</option></select><button type="button" data-z="-1" aria-label="Zoom avant">+</button><button type="button" data-z="1" aria-label="Zoom arrière">−</button></div>` : ''}</div>`;
/* plein écran : le même bloc, agrandi, avec ses cotes et ses boutons */
let plein = null; const fermer = () => { if (!plein) return; const [e, b] = plein; plein = null; e.classList.remove('full'); document.body.classList.remove('nofs'); b.textContent = 'Plein écran'; b.focus(); requestAnimationFrame(redraw); };
addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
const full = (el, host) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fs'; b.textContent = 'Plein écran'; b.onclick = () => { if (plein) return fermer(); plein = [el, b]; el.classList.add('full'); document.body.classList.add('nofs'); requestAnimationFrame(redraw); }; host.append(b); const x = document.createElement('button'); x.type = 'button'; x.className = 'fsx'; x.textContent = 'Revenir au cours'; x.onclick = fermer; el.prepend(x); };
function mkView(id, o) {
  const box = $('#' + id), v = new Stage.View($('canvas', box), o); views.push(v);
  $$('.cams button', box).forEach(b => b.onclick = () => v.look(...b.dataset.c.split(',').map(Number)));
  const vo = $('.vo', box); if (vo) { $('[data-x]', vo).onclick = e => { v.xray = !v.xray; e.target.setAttribute('aria-pressed', String(v.xray)); v.set(v.q); }; $('select', vo).onchange = e => { v.only = e.target.value; v.set(v.q); }; $$('[data-z]', vo).forEach(b => b.onclick = () => { v.d = clamp(v.d * (b.dataset.z > 0 ? 1.18 : .85), 22, 110); v.draw(); }); }
  if (!Stage.init()) box.insertAdjacentHTML('beforeend', '<p class="fail">La vue 3D demande WebGL, qui n’est pas disponible ici. Le tracé à plat et les explications restent utilisables.</p>');
  return v;
}
const calc = (fam, p) => COLS[fam](M(), p);
/* tracé à plat d'un labo */
function labFig(fam, c, p, ref) {
  const f = new Fig();
  if (fam === 'bande') { f.fill(c.outline); c.lines.forEach(l => f.line(l)); f.dimc(c.seam, cm(c.low), -16).dimc(c.top, cm(c.high), 16).txt(strip(c.seam, c.L * .3, c.h * .5 - .2), 'Bord cousu en bas', 's'); }
  else if (fam === 'pied') { f.fill(c.outline); c.lines.forEach(l => f.line(l)); f.dimc(c.S.pts, cm(c.low), -16).dimc(c.S.top, cm(c.high), 16).seg([0, 0], [c.S.B[0], 0]).pt('A', [0, 0], [-10, 6]).pt('C', [0, p.h], [-10, 0]).pt('D', c.S.D, [2, -12]); }
  else if (fam === 'plat') { f.line(clo([0, 0], 0, c.L, u => -c.n.join(0).k(u)), 'cons'); f.fill(c.outline); c.lines.forEach(l => f.line(l)); f.line(c.fold, 'fold').dimc(c.seam, cm(c.low), -16).pt('A', [0, 0], [-10, 6]).pt('C', [0, p.w], [-10, 0]); }
  else if (fam === 'chem') { f.fill(c.S.outline).fill(c.outline); c.lines.forEach(l => f.line(l)); f.pt('C', [0, p.h], [-10, 6]).pt('G', [0, c.y0], [-10, 0]).pt('D', c.S.D, [12, 6]).pt('P', c.F.tip, [6, -8]).dim([0, p.h], [0, c.y0], cm(c.y0 - p.h), 14).txt([9, c.y0 + p.f / 2 - .5], 'Tombant').txt([9, 1.2], 'Pied'); }
  else { const t = TR[fam](M(), p).figs[0]; f.it = t.it.filter(i => ['line', 'fill', 'sq'].includes(i.k) && i.c !== 'style' || (i.k === 'pt' && 'ERQPMJB’H’GH'.includes(i.n) && i.n !== 'B' && !(i.n === 'H' && fam !== 'ouvert') && !(i.n === 'G' && fam !== 'ouvert'))).map(i => ({ ...i, s: 0 })); }
  return f;
}
const LINES_EXTRA = { ouvert: 1, blazer: 1, chale: 1 };
function drawCoupe(svg, v, ou) {
  if (ou === 'epaule' && v.data && v.data.coupeE) { const W = svg.clientWidth, H = svg.clientHeight, C = v.data.coupeE; if (!W) return; const k = H / 11, x = r => W * .42 + r * k, y = h => H * .5 - (h - C.y - 1) * k, d = Q => 'M' + Q.map(q => x(q[0]).toFixed(1) + ' ' + y(q[1]).toFixed(1)).join('L'), w = Math.max(3, MAT.ep * k * .45).toFixed(1); svg.innerHTML = `<path class="bd" d="${d(C.body)}L0 ${H}L0 0Z"/>` + (C.stand.length ? `<path class="st" style="stroke-width:${w}" d="${d(C.stand)}"/>` : '') + (C.fall.length ? `<path class="fa" style="stroke-width:${w}" d="${d(C.fall)}"/>` : '') + '<text x="10" y="20">Coupe à l’épaule</text>'; return; }
  const W = svg.clientWidth, H = svg.clientHeight; if (!W || !v.data) return; const k = H / 9.5, x = z => W * .52 + (z + 5.2) * k, y = h => H * .56 - (h - 2.2) * k;
  const back = range(60, t => { const h = lerp(12, -8, t); return [SEC(h)[2], h]; }), P = v.data.profile, d = Q => 'M' + Q.map(q => x(q[0]).toFixed(1) + ' ' + y(q[1]).toFixed(1)).join('L');
  const y0 = v.data.lines.encolure[0], cl = back.filter(q => q[1] < y0[1]), z3 = a => a.map(p => [p[2], p[1]]);
  svg.innerHTML = `<path class="bd" d="${d(back)}L${W} ${H}L${W} 0Z"/><path class="cl" d="${d([[y0[2], y0[1]]].concat(cl.map(q => [q[0] - .25, q[1]])))}L${d(cl.slice().reverse()).slice(1)}Z"/>` + (P.stand.length ? `<path class="st" d="${d(z3(P.stand))}"/>` : '') + `<path class="fa" d="${P.fall.length ? d(z3(P.fall)) : ''}"/><text x="10" y="20">Coupe au milieu dos</text>` + `<text x="${W - 10}" y="${H - 10}" text-anchor="end">Cou et dos</text>`;
}
/* le tracé et le laboratoire lisent les mêmes paramètres : l'un prévient l'autre */
let sync = {}; const maj = from => Object.entries(sync).forEach(([k, f]) => k !== from && f());
/* ---------- Tracé pas à pas ---------- */
const KEYL = '<p class="key"><span style="color:var(--hot)"><i></i>nouvelle ligne</span><span><i style="border-color:var(--blue);border-top-style:dashed"></i>cassure ou pliure</span><span>Un carreau = 1 cm</span></p>';
function traceHTML(id, title, tr) {
  return `<section class="band" id="trace"><div><div class="tbar"><h2>${title}</h2></div>${tr.sl ? `<div class="sls" id="trs">${tr.sl.map(s => slHTML('t', s)).join('')}</div>` : ''}<div class="tr"><div><svg class="flat" role="img" aria-label="Tracé à plat de l’étape en cours"></svg>${KEYL}</div><div><div class="prog"></div><div aria-live="polite"><p class="num"></p><h3></h3><p class="fais"></p></div><details><summary>Pourquoi ?</summary><p></p></details><div class="btns nav2"><button type="button" class="prev">Précédent</button><button type="button" class="next main">Suivant</button></div></div></div></div></section>`;
}
function bindTrace(id, tr) {
  const box = $('#trace'), svg = $('svg', box), p = tr.f === 'bases' ? {} : st.p[tr.f]; let T;
  const go = n => { st.step[id] = clamp(n, 0, T.steps.length - 1); save(); paint(); };
  const paint = () => {
    const i = clamp(st.step[id] || 0, 0, T.steps.length - 1), s = T.steps[i];
    drawFig(svg, T.figs[s.fig], { step: i }); $('.num', box).textContent = `Étape ${i + 1} sur ${T.steps.length}`; $('h3', box).textContent = s.t; $('.fais', box).innerHTML = s.fais; $('details p', box).innerHTML = s.why;
    $('.prev', box).disabled = !i; $('.next', box).disabled = i === T.steps.length - 1; $$('.prog button', box).forEach((b, j) => { b.className = j === i ? 'cur' : j < i ? 'on' : ''; });
  };
  const build = () => { T = TR[tr.f](M(), p); };
  const prog = () => { $('.prog', box).innerHTML = T.steps.map((s, i) => `<button type="button" aria-label="Étape ${i + 1} : ${esc(s.t)}"></button>`).join('');
  $$('.prog button', box).forEach((b, i) => b.onclick = () => go(i)); };
  build(); prog(); full($('.tr', box), $('.tbar', box)); $('.prev', box).onclick = () => go((st.step[id] || 0) - 1); $('.next', box).onclick = () => go((st.step[id] || 0) + 1);
  const redo = () => { build(); prog(); paint(); }, shows = tr.sl ? tr.sl.map(s => bindSl('t', s, p, () => { save(); redo(); maj('trace'); })) : [];
  sync.trace = () => { shows.forEach(f => f()); redo(); };
  flats.push(paint); paint();
}
/* ---------- Curseurs ---------- */
const fmt = (v, u) => u === 'cm+' ? (v > 0 ? '+' : v < 0 ? '−' : '') + cm(Math.abs(v)) : u === 'cm' ? new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(v) + ' cm' : u === '°' ? v + '°' : String(v).replace('-', '−') + ' %';
const slHTML = (pre, [k, l, a, b, s]) => `<div class="sl"><label for="${pre}-${k}"><span>${l}</span><output id="${pre}-${k}-v"></output></label><input type="range" id="${pre}-${k}" min="${a}" max="${b}" step="${s}"></div>`;
function bindSl(pre, [k, , , , , u], p, cb) { const e = $(`#${pre}-${k}`), o = $(`#${pre}-${k}-v`), show = () => { e.value = p[k]; o.textContent = fmt(p[k], u); }; show(); e.oninput = () => { p[k] = +e.value; o.textContent = fmt(p[k], u); cb(k); }; return show; }
/* ---------- Laboratoire ---------- */
const labHTML = (m, L) => `<section class="band alt" id="labo"><div class="lab"><div><h2>Le laboratoire</h2><p>Le tracé et le volume bougent ensemble. Observe surtout la longueur du bord extérieur.</p></div>${m.fam !== 'bande' ? '<div class="essai"><p aria-live="polite"></p><button type="button" id="l-keep">Garder cet essai</button><button type="button" id="l-back">Revenir à mon col</button><button type="button" id="l-def">Valeurs du cours</button></div>' : ''}<div class="pre">${L.pre.map(p => `<button type="button">${p[0]}</button>`).join('')}</div><div class="sls">${L.sl.map(s => slHTML('l', s)).join('')}${L.tog ? `<div class="sl"><label><span>${L.tog[1]}</span></label><div class="pre tog">${L.tog[2].map(o => `<button type="button" data-v="${o[1]}">${o[0]}</button>`).join('')}</div></div>` : ''}</div><p class="say" aria-live="polite"></p><div class="duo eq"><svg class="flat" role="img" aria-label="Tracé à plat"></svg>${viewHTML('labv', 'Col porté en trois dimensions', 1)}</div><div class="under"><div class="bars"></div><div><svg class="coupe" role="img" aria-label="Coupe du col"></svg>${['bande', 'pied', 'chem', 'plat'].includes(m.fam) ? '<div class="pre cp"><button type="button" data-v="dos">Milieu dos</button><button type="button" data-v="epaule">Épaule</button></div>' : ''}</div></div><p class="small">Modèle géométrique : il tient compte d’une raideur de tissu choisie, pas du poids ni de l’élasticité. Les longueurs à plat sont exactes. Le tombé en 3D et les valeurs « nécessaires » sont des estimations, à valider sur une toile.</p></div></section>`;
function bindLab(m, L) {
  const box = $('#labo'), bande = m.fam === 'bande', mine = () => bande ? st.bande : st.p[m.fam], p = { ...L.p, ...mine() }, svg = $('svg.flat', box), cp = $('svg.coupe', box), v = mkView('labv', { az: L.cam[0], el: L.cam[1], d: 52, ty: ['ouvert', 'blazer', 'chale'].includes(m.fam) ? -6 : -1.5 }); let c, temp = false, ou = 'dos';
  /* cadre fixe : on voit la pièce se déformer, pas l'échelle changer */
  let bx = null; const frame = () => { const B = [L.p].concat(L.sl.flatMap(s => [s[2], s[3]].map(x => ({ ...L.p, [s[0]]: x })))).filter(q => m.fam !== 'bande' || q.D / q.h < 2.9); bx = unionBox(B.map(q => labFig(m.fam, calc(m.fam, q), q).box())); }; frame();
  const paint = () => { drawFig(svg, labFig(m.fam, c, p), { box: unionBox([bx, labFig(m.fam, c, p).box()]), hi: false, pad: 30 }); drawCoupe(cp, v, ou); $$('.cp button', box).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === ou))); };
  const run = () => {
    c = calc(m.fam, p); v.set(c.scene); paint(); $('.say', box).innerHTML = L.say(c, p); const mx = Math.max(c.low, c.high), g = c.high - c.low, dos = m.fam === 'blazer' || m.fam === 'chale';
    $('.bars', box).innerHTML = `<div class="bar"><span>${dos ? 'Cassure, de l’épaule au milieu dos' : 'Couture d’encolure'}</span><b>${cm(c.low)}</b><i style="width:${c.low / mx * 100}%"></i></div><div class="bar o"><span>${m.fam === 'pied' ? 'Bord supérieur' : m.fam === 'bande' ? 'Bord libre' : 'Bord extérieur, à hauteur constante'}</span><b>${cm(c.high)}</b><i style="width:${c.high / mx * 100}%"></i></div><p>Différence : ${g > .05 ? '+' : g < -.05 ? '−' : ''}${cm(Math.abs(g))} sur la moitié du col. C’est elle qui donne la forme.</p>`;
    $$('.tog button', box).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === p[L.tog[0]]))); if (!temp) { Object.assign(mine(), p); save(); }
    const es = $('.essai', box); if (es) { es.classList.toggle('on', temp); $('p', es).textContent = temp ? 'Essai en cours. Ton col n’a pas changé.' : 'Ces réglages sont ceux de ton col : le tracé et l’atelier les partagent.'; $('#l-keep').hidden = $('#l-back').hidden = !temp; $('#l-def').hidden = temp; }
  };
  let q = 0; const later = () => { if (!q) q = requestAnimationFrame(() => { q = 0; run(); }); };
  const lim = () => { if (m.fam === 'bande') p.D = clamp(p.D, -p.h, p.h * 2.9); };
  const shows = L.sl.map(s => bindSl('l', s, p, () => { lim(); shows.forEach(f => f()); later(); if (!temp) { Object.assign(mine(), p); maj('lab'); } })), set = (o, t = true) => { temp = t && !bande; Object.assign(p, o); lim(); shows.forEach(f => f()); run(); if (!temp) maj('lab'); };
  sync.lab = () => { if (!temp) { Object.assign(p, mine()); shows.forEach(f => f()); later(); } };
  if (!bande) { $('#l-keep').onclick = () => set({}, false); $('#l-back').onclick = () => set({ ...mine() }, false); $('#l-def').onclick = () => set({ ...DEF[m.fam] }, false); } $$('.cp button', box).forEach(b => b.onclick = () => { ou = b.dataset.v; paint(); });
  $$('.lab>.pre button', box).forEach((b, i) => b.onclick = () => set(L.pre[i][1])); $$('.tog button', box).forEach(b => b.onclick = () => set({ [L.tog[0]]: +b.dataset.v }, temp));
  run(); full($('.duo', box), $('h2', box) ? $('h2', box).parentNode : $('.pre', box)); flats.push(paint); return { set, v };
}
/* ---------- Diagnostic ---------- */
const diagHTML = m => `<section class="band" id="diag"><div><h2>Diagnostic</h2><p>En rouge pointillé, le tracé fautif. En trait plein, la correction.</p></div><div class="diag">${m.diag.map((d, i) => `<article><svg class="flat" role="img" aria-label="Tracé fautif et tracé corrigé superposés"></svg><h3>${d.t}</h3><p><b>Cause.</b> ${d.c}</p><p><b>Correction à plat.</b> ${d.f}</p>${d.bad ? `<div class="btns"><button type="button" data-i="${i}" data-w="bad">Voir le défaut</button><button type="button" data-i="${i}" data-w="good">Corriger</button></div>` : ''}</article>`).join('')}</div></section>`;
function bindDiag(m, lab) {
  $$('.diag article').forEach((a, i) => { const d = m.diag[i], svg = $('svg', a); const f = new Fig();
    if (d.bec) { const mk = (y, c) => { const h = range(30, t => [t * 9, y(t)]); f.line(h.slice().reverse().map(q => [-q[0], q[1]]).concat(h.slice(1)), c); }; mk(t => 6 - t * 1.6 - t * t * 1.2, 'badl'); mk(t => 5.6 - t * t * 2.4, 'main'); mk(t => 1 - t * t * 1.6, 'main'); f.seg([0, 1], [0, 6], 'fold').sq([0, 5.6], -PI / 2, 0).pt('M', [0, 5.6], [6, 18]).txt([0, .1], 'Couture milieu dos'); }
    else { const g = calc(m.fam, { ...m.lab.p, ...d.good }), b = calc(m.fam, { ...m.lab.p, ...d.bad }); if (m.fam === 'chem') { f.fill(g.S.outline).fill(g.outline); } else if (g.collarOutline) f.fill(g.collarOutline); else if (g.outline) f.fill(g.outline); g.lines.forEach(l => f.line(l)); b.lines.forEach(l => f.line(l, 'badl')); }
    const paint = () => drawFig(svg, f, { hi: false, pad: 18, small: true }); flats.push(paint); paint(); });
  $$('.diag button').forEach(b => b.onclick = () => { const d = m.diag[b.dataset.i], back = /dos|derrière|rebique|colle/.test(d.t); lab.set({ ...m.lab.p, ...d[b.dataset.w] }); $('#labo .say').scrollIntoView({ block: 'start', behavior: 'smooth' }); lab.v.look(back ? 155 : 28, 8); });
}
/* ---------- Comparaison pied séparé / intégré ---------- */
const cmpHTML = `<section class="band" id="cmp"><div class="lab"><div><h2>Pied séparé ou pied intégré ?</h2><p>Mêmes hauteurs au milieu dos, deux constructions. À gauche, deux pièces. À droite, un col rabattu d’une seule pièce dont le pied monte autant.</p></div><div class="sls">${slHTML('c', ['h', 'Hauteur du pied', 1.5, 4, .25])}${slHTML('c', ['f', 'Hauteur du tombant', 4, 7, .25])}</div><div class="duo eq"><div><h3>Deux pièces</h3>${viewHTML('cv1', 'Col à pied séparé')}<svg class="flat" id="cf1" style="height:230px;margin-top:12px" role="img" aria-label="Pièces à plat, pied séparé"></svg><p id="ct1" style="margin-top:12px"></p></div><div><h3>Une seule pièce</h3>${viewHTML('cv2', 'Col d’une pièce à pied intégré')}<svg class="flat" id="cf2" style="height:230px;margin-top:12px" role="img" aria-label="Pièce à plat, pied intégré"></svg><p id="ct2" style="margin-top:12px"></p></div></div><p><b>Passer de l’un à l’autre.</b> Coupe le col d’une pièce le long de sa cassure. Sur la partie pied, ferme de petites pinces depuis le bord supérieur : il raccourcit. Sur la partie tombant, ouvre de petites fentes depuis le bord extérieur : il s’allonge. Tu viens de retrouver les deux courbes inverses de la chemise.</p></div></section>`;
function bindCmp() {
  const p = { h: 3, f: 4.5 }, a = mkView('cv1', { az: 32, el: 12, d: 48, ty: -.5 }), b = mkView('cv2', { az: 32, el: 12, d: 48, ty: -.5 }); let c1, c2;
  const paint = () => { const q1 = { h: p.h, f: p.f }; const f1 = labFig('chem', c1, { ...q1 }), f2 = labFig('plat', c2, { w: p.h + p.f }); f2.it = f2.it.filter(i => i.c !== 'cons'); drawFig($('#cf1'), f1, { hi: false, small: true, pad: 24 }); drawFig($('#cf2'), f2, { hi: false, small: true, pad: 24 }); };
  const run = () => { p.f = Math.max(p.f, p.h + .5); const m = M(), rise = 1.5, drop = JUSTE.drop(m, p.h, p.f, rise), w = p.h + p.f; c1 = calc('chem', { h: p.h, f: p.f, rise, drop, tip: p.f + 3, av: 1.5 }); c2 = calc('plat', { w, red: JUSTE.red(m, w, p.h), bout: 0, tip: 1.5 }); a.set(c1.scene); b.set(c2.scene); paint();
    const cas = p.h * c2.T; $('#ct1').innerHTML = `À la cassure, le col mesure <b>${cm(c1.low - c1.S.topL)} de moins</b> que l’encolure : le pied se referme et tient contre le cou. Le tombant a sa propre courbe et tombe net.`; $('#ct2').innerHTML = `Une seule courbure pour tout le col. Elle doit allonger le bord extérieur, donc la cassure mesure <b>${cm(cas)} de plus</b> que l’encolure : le pied s’écarte du cou et le pli s’éteint vers le devant. Plus souple, plus rapide à coudre, moins net.`; };
  const s = [['h', '', 1.5, 4, .25, 'cm'], ['f', '', 4, 7, .25, 'cm']].map(x => bindSl('c', x, p, () => { run(); s.forEach(f => f()); })); run(); flats.push(paint);
}
/* ---------- Quiz du module 1 ---------- */
function bindQuiz() {
  const D = [-2.5, 0, 6], N = ['Le bord libre est plus court : la bande remonte et le volume se resserre.', 'Bords égaux : une bande droite donne un cylindre.', 'Le bord libre est plus long : la bande descend et le volume s’évase.']; let last = -1, n = 0;
  const v = mkView('qv', { az: 25, el: 10, d: 50, ty: 0 }), B = $$('.quiz button'), figs = D.map(d => { const c = calc('bande', { D: d, h: 4 }), f = new Fig(); f.fill(c.outline); c.lines.forEach(l => f.line(l)); return f; }), ord = [2, 0, 1];
  const paint = () => B.forEach((b, i) => drawFig($('svg', b), figs[ord[i]], { hi: false, small: true, pad: 12 }));
  const ask = () => { let k; do k = Math.floor(Math.random() * 3); while (k === last); last = k; v.set(calc('bande', { D: D[k], h: 4 }).scene); B.forEach(b => { b.className = ''; b.disabled = false; }); $('#qr').textContent = 'Choisis la bande à plat qui donne ce volume.'; $('#qn').hidden = true; };
  B.forEach((b, i) => b.onclick = () => { const ok = ord[i] === last; b.className = ok ? 'ok' : 'ko'; if (ok) { B.forEach(x => x.disabled = true); $('#qr').textContent = 'Oui. ' + N[last]; $('#qn').hidden = false; } else $('#qr').textContent = 'Pas celle-ci. ' + N[ord[i]] + ' Essaie encore.'; });
  $('#qn').onclick = ask; ask(); flats.push(paint); paint();
}
/* ---------- Pages ---------- */
const filHTML = t => `<section class="band fil"><div class="in"><h2>Le fil rouge</h2><p>${t}</p></div></section>`;
const nextHTML = i => `<section class="band alt"><div class="nextb">${i ? `<button type="button" data-go="${MODS[i - 1].id}">Précédent : ${MODS[i - 1].t.split(',')[0]}</button>` : '<span></span>'}${i < 8 ? `<button type="button" class="main" data-go="${MODS[i + 1].id}">Suivant : ${MODS[i + 1].t.split(',')[0]}</button>` : ''}</div></section>`;
const PAGE = {
  bases() {
    main.innerHTML = `<section class="band" style="padding-top:clamp(20px,3vw,36px)"><div class="duo">${viewHTML('voc', 'Col annoté')}<div><h1>Du tracé à plat au col porté</h1><p>À la fin, tu regarderas un col et tu sauras quelle courbe le produit. D’abord, les mots : touche une étiquette sur le col.</p><div class="pre" id="vt"><button type="button" data-k="chem">Chemise</button><button type="button" data-k="blaz">Blazer</button></div><p class="def" id="vd" aria-live="polite" style="margin-top:18px"></p></div></div></section>`
      + filHTML('Un col est une bande dont un bord est cousu à l’encolure. La différence de longueur entre ses deux bords décide de sa courbure à plat, et donc de sa forme en volume.')
      + `<section class="band"><div><h2>La carte des cols</h2><p>Trois familles selon la fermeture et la tenue. Chaque col est rendu avec tes mesures.</p></div><div class="map">${CARTE.map(g => `<div><h3>${g[0]}</h3><div class="row">${g[1].map(c => `<a class="card" href="#${c[4]}"><canvas role="img" aria-label="${c[0]}"></canvas><b>${c[0]}</b><span>${c[1]}</span></a>`).join('')}</div></div>`).join('')}</div></section>`
      + `<div class="alt" style="background:var(--tint)">${traceHTML('bases', 'Préparer et mesurer l’encolure', MODS[0].trace)}</div>`;
    let k = 'chem', hot = 'encolure'; const v = mkView('voc', { d: 46, ty: 0 }), box = $('#voc'); box.insertAdjacentHTML('beforeend', '<svg class="over" aria-hidden="true"></svg><div class="tags"></div>');
    const place = () => { if (!v.data) return; const W = box.clientWidth, H = $('canvas', box).clientHeight, sc = clamp(W / 560, .62, 1.15); let s = ''; VOC[k].t.forEach((t, i) => { const p = v.project(t[3](v.data).map((x, j) => j === 0 && t[5] ? -x : x)), b = $$('.tag', box)[i], w = b.offsetWidth / 2 + 6, x = clamp(p[0] + t[4][0] * sc, w, W - w), y = clamp(p[1] + t[4][1] * sc, 22, H - 74); b.style.left = x + 'px'; b.style.top = y + 'px'; s += `<line x1="${p[0]}" y1="${p[1]}" x2="${x}" y2="${y}"/><circle cx="${p[0]}" cy="${p[1]}" r="3.5"/>`; }); $('.over', box).innerHTML = s; };
    v.onDraw = place;
    const pick = h => { hot = h; v.hot = h; v.set(v.q || calc(VOC[k].fam, VOC[k].p).scene); const t = VOC[k].t.find(x => x[0] === h); $('#vd').innerHTML = `<b>${t[1]}.</b> ${t[2]}`; $$('.tag', box).forEach((b, i) => b.setAttribute('aria-pressed', String(VOC[k].t[i][0] === h))); };
    const show = n => { k = n; v.q = null; [v.az, v.el] = VOC[k].cam; v.ty = k === 'blaz' ? -5 : 0; v.d = k === 'blaz' ? 54 : 46; $$('#vt button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k))); $('.tags', box).innerHTML = VOC[k].t.map(t => `<button type="button" class="tag">${t[1]}</button>`).join(''); $$('.tag', box).forEach((b, i) => b.onclick = () => pick(VOC[k].t[i][0])); pick(VOC[k].t[k === 'chem' ? 0 : 1][0]); };
    $$('#vt button').forEach(b => b.onclick = () => show(b.dataset.k)); show('chem');
    const cards = CARTE.flatMap(g => g[1]); $$('.card canvas').forEach((cv, i) => { const c = cards[i], o = new Stage.View(cv, { still: true, az: c[5], el: 10, d: c[5] === 12 ? 62 : 50, ty: c[5] === 12 ? -7 : -1 }); o.set(calc(c[2], c[3]).scene); views.push(o); });
    bindTrace('bases', MODS[0].trace);
  },
  courbures(m) {
    main.innerHTML = `<section class="band" style="padding-bottom:0"><div><h1>${m.t}</h1><p>${m.lead}</p></div></section>` + labHTML(m, m.lab).replace('band alt', 'band').replace('<div><h2>Le laboratoire</h2><p>Le tracé et le volume bougent ensemble. Observe surtout la longueur du bord extérieur.</p></div>', '') + filHTML(m.idea)
      + `<section class="band alt"><div><h2>Pourquoi un arc devient un cône</h2><p>Découpe une part de tarte dans du papier, retire la pointe et referme-la : tu obtiens un abat-jour. Un arc à plat est toujours un cône en attente. Le petit bord devient le petit cercle, le grand bord devient le grand cercle.</p><p>Un col n’est rien d’autre. S’il est cousu par son grand bord, il se resserre en montant (pied de chemise). S’il est cousu par son petit bord, il s’évase (tombant, Claudine). Et si la bande a exactement la courbe de l’encolure du buste, elle se couche dans le même plan que lui.</p></div></section>`
      + `<section class="band" id="quiz"><div><h2>Du volume à la bande</h2><p id="qr" aria-live="polite"></p></div><div class="lab">${viewHTML('qv', 'Volume à reconnaître')}<div class="quiz">${'<button type="button" aria-label="Bande à plat"><svg aria-hidden="true"></svg></button>'.repeat(3)}</div><div><button type="button" id="qn" class="main" hidden>Un autre volume</button></div></div></section>`;
    bindLab(m, m.lab); bindQuiz();
  },
  creer() {
    main.innerHTML = `<section class="band"><div><h1>Créer ton propre col</h1><p>Tu sais maintenant lire la relation dans les deux sens. Voici l’ordre à suivre pour aller d’une photo ou d’un croquis au tracé.</p></div><ol class="read">${LECTURE.map(l => `<li><h3>${l[0]}</h3>${l[1]}</li>`).join('')}</ol></section>`
      + filHTML('Demande-toi où le bord extérieur se pose. Il a la longueur du buste à cet endroit. Compare-la à l’encolure : tu connais la courbure de la pièce.')
      + `<section class="band alt"><div><h2>L’arbre de décision</h2><p>Garde ta photo sous les yeux et réponds. Tu peux revenir sur chaque réponse.</p><div id="tree" style="margin-top:18px"></div></div></section>`
      + `<section class="band" id="calc"><div><h2>De la photo aux valeurs du tracé</h2><p>Entre le pied et le tombant estimés au milieu dos. Le modèle du cours en déduit les valeurs qui règlent le tombé.</p></div><div class="calc"><div><label for="kf">Famille</label><select id="kf"><option value="plat">Rabattu d’une pièce, fermé</option><option value="chem">Tombant sur pied séparé</option><option value="ouvert">Col ouvert</option><option value="blazer">Blazer ou châle</option></select>${slHTML('k', ['s', 'Pied au milieu dos', .5, 5, .25])}${slHTML('k', ['f', 'Tombant au milieu dos', 2, 10, .25])}</div><div><table><tbody id="kt"></tbody></table><p id="kn" style="margin-top:12px"></p></div></div></section>`
      + `<section class="band alt" id="defis"><div><h2>Trois défis corrigés</h2><p>Observe le col, tourne autour, réponds, puis compare avec le tracé.</p><div class="tabs">${DEFIS.map((d, i) => `<button type="button" data-d="${i}">${d.t}</button>`).join('')}</div></div><div id="defi"></div></section>`;
    /* arbre */
    let path = [['start', -1]]; const tree = () => {
      $('#tree').innerHTML = path.map(([n, a], i) => n[1] === ':' ? (r => `<div class="res"><h3>${r[0]}</h3><p>${r[2]}</p><button type="button" id="tr-open">Ouvrir le module</button></div>`)(RESULT[n.slice(2)]) : `<div class="node"><p>${ARBRE[n][0]}</p><div class="opts">${ARBRE[n][1].map((o, j) => `<button type="button" data-n="${i}" data-j="${j}" aria-pressed="${a === j}">${o[0]}</button>`).join('')}</div></div>`).join('');
      $$('#tree .opts button').forEach(b => b.onclick = () => { const i = +b.dataset.n, j = +b.dataset.j; path = path.slice(0, i + 1); path[i][1] = j; path.push([ARBRE[path[i][0]][1][j][1], -1]); tree(); });
      const o = $('#tr-open'); if (o) o.onclick = () => { const r = RESULT[path.at(-1)[0].slice(2)]; const f = MODS.find(x => x.id === r[1]).fam; Object.assign(f === 'bande' ? st.bande : st.p[f], r[3]); save(); location.hash = r[1]; };
    }; tree();
    /* calculateur */
    const kp = { s: 2.5, f: 4.5 }; const kc = () => {
      const fam = $('#kf').value, { s, f } = kp, m = M(), rows = [], add2 = (a, b) => rows.push([a, b]); let note = '';
      if (f - s < 1) note = 'Le tombant ne dépasse pas le pied de 1 cm : la couture risque de se voir au dos. ';
      if (fam === 'plat') { const w = s + f; if (s >= w / 2) { note += 'Impossible d’une seule pièce : une couture droite donne au plus un pied égal à la moitié de la largeur.'; } else { const r = JUSTE.red(m, w, s), c = calc('plat', { w, red: r }); add2('Largeur totale au milieu dos', cm(w)); add2('Redressement de la couture', Math.round(r) + ' %'); add2('Longueur en plus au bord extérieur', cm(c.high - c.low)); if (c.over <= 9) add2('Chevauchement d’épaule', cm(c.over)); note += c.over <= 9 ? 'Trace directement sur le buste assemblé.' : 'Au-delà de 8 à 9 cm de chevauchement, pars d’une couture droite et courbe-la jusqu’à obtenir cette longueur au bord extérieur.'; } }
      if (fam === 'chem') { const d = JUSTE.drop(m, s, f, 1.5); add2('Remontée du pied', cm(1.5)); add2('Descente du tombant', cm(d)); add2('Écart de courbure', cm(d - 1.5)); add2('Écart CG au milieu dos', cm(calc('chem', { h: s, f, rise: 1.5, drop: d }).y0 - s)); note += 'Si tu ajustes davantage le pied, augmente la descente d’autant.'; }
      if (fam === 'ouvert') { add2('Extension EF à l’épaule', cm(.8 * s)); add2('Largeur totale au milieu dos', cm(s + f)); add2('Descente de la couture', cm(JUSTE.dropO(m, s, f))); note += 'La profondeur de cassure et la forme du revers se lisent directement sur la photo.'; }
      if (fam === 'blazer') { const t = JUSTE.tilt(s, f); add2('Extension EF à l’épaule', cm(.8 * s)); add2('Inclinaison de la partie dos', Math.round(t) + '°'); add2('Déplacement de H à H’', cm(2 * m.back * Math.sin(rad(t) / 2))); add2('Longueur en plus au bord extérieur', cm(needSpread(s, f))); note += 'Dans un lainage épais, ajoute 2 à 3°.'; }
      $('#kt').innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join(''); $('#kn').textContent = note;
    };
    [['s', '', .5, 5, .25, 'cm'], ['f', '', 2, 10, .25, 'cm']].forEach(x => bindSl('k', x, kp, kc)); $('#kf').onchange = kc; kc();
    /* défis */
    const box = $('#defi'); let dv = [], df = null; const open = i => {
      const d = DEFIS[i], c = calc(d.fam, d.p), ans = d.q.map(() => false); views = views.filter(v => !dv.includes(v)); if (df) flats = flats.filter(f => f !== df); df = null;
      $$('.tabs button').forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      box.innerHTML = `<div class="defi"><div><div class="two">${viewHTML('d1', 'Col mystère de face')}${viewHTML('d2', 'Col mystère de dos')}</div><p style="margin-top:14px">${d.x}</p></div><div>${d.q.map((q, a) => `<div class="q"><p>${q[0]}</p><div class="opts">${q[1].map((o, b) => `<button type="button" data-a="${a}" data-b="${b}">${o}</button>`).join('')}</div><p class="ex" aria-live="polite"></p></div>`).join('')}<button type="button" class="main" id="dsol">Voir la correction</button></div></div><div id="dcor" hidden style="margin-top:28px"><h3>Correction</h3><p>${d.sol(c)}</p><svg class="flat" role="img" aria-label="Tracé corrigé" style="margin:14px 0"></svg><button type="button" id="dlab">Ouvrir ce col dans son laboratoire</button></div>`;
      $$('.view .cams', box).forEach(x => x.remove());
      dv = ['d1', 'd2'].map((id, j) => { const v = mkView(id, { az: d.cam[j][0], el: d.cam[j][1], d: d.fam === 'blazer' ? 62 : 50, ty: d.fam === 'blazer' ? -6 : -1 }); v.set(c.scene); return v; });
      $$('.q .opts button', box).forEach(b => b.onclick = () => { const a = +b.dataset.a, q = d.q[a], ok = +b.dataset.b === q[2]; b.className = ok ? 'ok' : 'ko'; const e = $$('.q .ex', box)[a]; e.textContent = ok ? 'Oui. ' + q[3] : 'Non. Regarde encore le col, puis réessaie.'; if (ok) $$('button', b.parentNode).forEach(x => x.disabled = true); });
      $('#dsol').onclick = () => { $('#dcor').hidden = false; const fig = labFig(d.fam, c, d.p); df = () => drawFig($('#dcor svg'), fig, { hi: false }); flats.push(df); df(); $('#dcor').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
      $('#dlab').onclick = () => { Object.assign(st.p[d.fam], d.p); save(); location.hash = d.mod; };
    };
    $$('.tabs button').forEach((b, i) => b.onclick = () => open(i)); open(0);
  }
};
function colPage(m) {
  const L = m.lab;
  main.innerHTML = `<section class="band" style="padding-top:clamp(20px,3vw,36px)"><div class="duo">${viewHTML('res', 'Le col terminé, porté')}<div><h1>${m.t}</h1><p>${m.lead}</p><dl class="facts">${m.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl></div></div>${tocHTML(m)}</section>` + filHTML(m.idea) + traceHTML(m.id, 'Le tracé pas à pas', m.trace) + labHTML(m, L) + (m.compare ? cmpHTML : '') + diagHTML(m);
  const o = ['ouvert', 'blazer', 'chale'].includes(m.fam), v = mkView('res', { az: L.cam[0], el: L.cam[1], d: o ? 56 : 46, ty: o ? -6 : -.5 }); v.set(calc(m.fam, { ...L.p }).scene); $$('.toc [data-t]').forEach(b => b.onclick = () => $('#' + b.dataset.t).scrollIntoView({ behavior: 'smooth', block: 'start' })); $('#versat').onclick = () => { if (st.fam !== m.fam) { st.fam = m.fam; st.pid = null; st.nom = FAM[m.fam][0]; } save(); location.hash = 'atelier'; };
  bindTrace(m.id, m.trace); const lab = bindLab(m, L); if (m.compare) bindCmp(); bindDiag(m, lab);
}
const tocHTML = m => `<nav class="toc" aria-label="Dans ce module">${[['trace', 'Tracé'], ['labo', 'Laboratoire'], ...(m.compare ? [['cmp', 'Comparaison']] : []), ['diag', 'Diagnostic']].map(x => `<button type="button" data-t="${x[0]}">${x[1]}</button>`).join('')}<button type="button" class="main" id="versat">Ouvrir dans l’atelier</button></nav>`;
/* téléchargement : par Claude dans l'artifact, par le navigateur ailleurs */
async function dl(filename, data) {
  if (window.claude && window.claude.use) { try { const d = await window.claude.use('downloads'); if (!d) return 'L’enregistrement de fichiers n’est pas disponible dans cette vue. Ouvre la page dans claude.ai avec ton compte.'; await d.save({ filename, data }); return `${filename} est prêt.`; } catch (e) { return e && e.code === 'declined' ? 'Enregistrement annulé.' : e && e.code === 'rate_limited' ? 'Une demande est déjà ouverte. Attends un instant, puis réessaie.' : 'Le fichier n’a pas pu être enregistré ici. Essaie depuis un navigateur sur ordinateur.'; } }
  const u = URL.createObjectURL(new Blob([data])), a = document.createElement('a'); a.href = u; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5e3); return `${filename} est téléchargé.`;
}
const mesOf = s => Object.fromEntries(MES.map(m => [m[0], s[m[0]]]).concat([['mode', s.mode]]));
const mesClean = o => { const r = {}; MES.forEach(([k, i, opt]) => { const e = $('#' + i), v = o[k]; r[k] = Number.isFinite(v) ? clamp(v, +e.min, +e.max) : opt ? null : st[k]; }); r.mode = o.mode === 'bord' ? 'bord' : 'total'; return r; };
const ESP = [['apprendre', 'Apprendre'], ['biblio', 'Cols'], ['atelier', 'Atelier'], ['couture', 'Couture'], ['projets', 'Projets']];
function show() {
  fermer(); const id = location.hash.slice(1); views = []; flats = []; sync = {};
  const e = ['biblio', 'atelier', 'couture', 'projets'].includes(id) ? id : 'apprendre'; $$('#esp a').forEach(a => a.dataset.e === e ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); $('#nav').hidden = e !== 'apprendre'; hh();
  if (e !== 'apprendre') { esp[e](); return; }
  const i = Math.max(0, MODS.findIndex(m => m.id === id)), m = MODS[i]; cur = m; $('#esp a').hash = '#' + m.id;
  $$('#nav a').forEach((a, j) => j === i ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  (PAGE[m.id] || colPage)(m); main.insertAdjacentHTML('beforeend', nextHTML(i)); $$('[data-go]').forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
}
const hh = () => document.documentElement.style.setProperty('--hh', $('header').offsetHeight + 'px'); addEventListener('resize', hh);
/* ---------- En-tête et mesures ---------- */
$('#esp').innerHTML = ESP.map(e => `<a href="#${e[0] === 'apprendre' ? 'bases' : e[0]}" data-e="${e[0]}">${e[1]}</a>`).join('');
$('#nav').innerHTML = MODS.map((m, i) => `<a href="#${m.id}" aria-label="Module ${i} : ${m.t}"><b>${i}</b>${m.nav}</a>`).join('');
const head = () => { MES.forEach(([k, i]) => { $('#' + i).value = st[k] ?? ''; }); $('#mMode').value = st.mode; $('#mesBtn').textContent = `Mes mesures : dos ${nb(st.back)}, devant ${nb(st.front)}, croisure ${nb(st.cross)}, patte ${nb(st.patte)}`; $('#mNote').innerHTML = `Demi-couture de col : <b>${cm(st.back + st.front)}</b>. Le bord du devant est tracé à <b>${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(M().ext)} cm</b> du milieu devant, la couture de patte à <b>${cm(Math.abs(st.patte - M().ext))}</b> de l’autre côté. ${Math.abs(st.patte - 2 * M().ext) > .1 ? `Les boutons ne sont pas centrés sur la patte : ils le seraient avec ${cm(2 * M().ext)}.` : 'Les boutons sont centrés sur la patte.'} Tous les tracés et volumes se recalculent.`; };
$('#mesBtn').onclick = () => { const h = $('#mes').hidden = !$('#mes').hidden; $('#mesBtn').setAttribute('aria-expanded', String(!h)); if (!h) $('#mes').scrollIntoView({ block: 'center' }); };
$('#mes').onsubmit = e => e.preventDefault();
MES.forEach(([k, i, opt]) => { const e = $('#' + i); e.onchange = () => { const v = parseFloat(e.value), w = Number.isFinite(v) ? clamp(v, +e.min, +e.max) : opt ? null : st[k]; st[k] = w; save(); head(); show(); $('#mAl').textContent = Number.isFinite(v) && w !== v ? `${nb(v)} est hors des limites : la valeur est ramenée à ${nb(w)}.` : ''; }; });
$('#mAuto').onclick = () => { MES.forEach(m => { if (m[2]) st[m[0]] = null; }); save(); head(); show(); };
$('#mMode').onchange = e => { st.mode = e.target.value; save(); head(); show(); };
addEventListener('hashchange', () => { show(); scrollTo(0, 0); });
const esp = Espaces({ $, $$, st, save, M, main, viewHTML, mkView, labFig, full, dl, head, show, setMat, mesOf, mesClean, addFlat: f => flats.push(f), addView: v => views.push(v) });
head(); show();
/* où se trouve le lecteur : page, titre à l'écran, étape du tracé, réglages */
Feedback({ $, $$, dl, ou() {
  const id = location.hash.slice(1), e = ESP.find(x => x[0] === id && id !== 'apprendre'), i = Math.max(0, MODS.findIndex(m => m.id === id)), fs = $('.full');
  const t = fs ? [...$$('h1,h2', main)].filter(h => h.compareDocumentPosition(fs) & 4).at(-1) : $$('h1,h2', main).filter(h => h.offsetParent && h.getBoundingClientRect().top < innerHeight * .45).at(-1) || $('h1', main);
  const z = t && (t.closest('.stepb') || t.closest('.band')), et = z && z.textContent.match(/Étape \d+ sur \d+/), fam = e ? st.fam : MODS[i].fam;
  return { page: e ? e[1] : `Apprendre, module ${i} ${MODS[i].nav}`, lien: e ? id : MODS[i].id, section: t ? t.textContent.trim() : '', etape: et ? et[0].toLowerCase() : '', plein: !!fs, reglages: JSON.stringify({ mesures: mesOf(st), col: fam, ...(st.p[fam] || st.bande), matiere: st.mat }) };
} });
}
