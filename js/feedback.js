/* Feedbacks notés en naviguant. Chaque note garde la page, l'endroit, l'appareil et les réglages du moment.
   Envoi vers la base privée de l'artifact quand elle existe ; sinon la note reste dans ce navigateur.
   Boîte d'envoi (localStorage) : { id: note à écrire, ou null pour une suppression }. */
const FB_KEY = 'cols-fb', FB_MODES = ['Mobile', 'Tablette', 'Ordinateur', 'Autre'];
function fbMode() {
  const u = navigator.userAgent, t = navigator.maxTouchPoints > 1;
  if (/iPhone|iPod|Android.*Mobile/i.test(u)) return 'Mobile';
  if (/iPad|Android|Tablet/i.test(u) || (/Macintosh/.test(u) && t)) return 'Tablette'; /* un iPad se présente comme un Mac */
  return /Windows|Macintosh|Linux|CrOS/.test(u) ? 'Ordinateur' : 'Autre';
}
const fbNav = () => { const u = navigator.userAgent; return /Edg/.test(u) ? 'Edge' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : 'navigateur inconnu'; };
const fbDate = d => new Date(d).toLocaleString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const fbOu = f => [f.page, f.section, f.etape].filter(Boolean).join(', ');
const fbVue = f => `${f.mode}, ${f.largeur} × ${f.hauteur}${f.plein ? ', plein écran' : ''}`;
function fbTexte(l) {
  return `# Feedbacks du site Patronage des cols\n\n${l.length} feedback${l.length > 1 ? 's' : ''}, du plus ancien au plus récent. Export du ${fbDate(Date.now())}.\n` + l.map((f, i) => `\n## ${i + 1}. ${f.page}\n\n${f.texte.split('\n').map(x => '> ' + x).join('\n')}\n\n- Page : ${f.page} (#${f.lien})\n${f.section ? `- Endroit : ${[f.section, f.etape].filter(Boolean).join(', ')}\n` : ''}- Mode de visionnage : ${fbVue(f)}, ${f.navigateur}, thème ${f.theme}\n- Date : ${fbDate(f.date)}\n- Réglages à ce moment : ${f.reglages}\n`).join('');
}
function Feedback({ $, $$, dl, ou }) {
  document.body.insertAdjacentHTML('beforeend', `<button type="button" id="fbBtn" aria-expanded="false" aria-controls="fb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v12H11l-5 4v-4H4z"/></svg><span>Feedback</span></button>
  <aside id="fb" role="dialog" aria-labelledby="fbT" hidden><div class="fbh"><h2 id="fbT">Feedback</h2><button type="button" id="fbX">Fermer</button></div>
  <div class="pre" id="fbTabs"><button type="button" data-o="note">Noter</button><button type="button" data-o="liste"></button></div>
  <form id="fbN"><label for="fbTx">Ta remarque</label><textarea id="fbTx" rows="4" maxlength="4000"></textarea><p class="small" id="fbOu"></p>
  <label for="fbMo">Mode de visionnage</label><select id="fbMo">${FB_MODES.map(m => `<option>${m}</option>`).join('')}</select><div class="btns"><button class="main" id="fbOk">Enregistrer</button><button type="button" id="fbNo" hidden>Annuler la modification</button></div></form>
  <div id="fbL"><div class="btns" id="fbE"><button type="button" class="main" id="fbC">Tout copier</button><button type="button" id="fbD">Télécharger</button><button type="button" id="fbV">Tout supprimer</button></div><div id="fbI"></div></div>
  <p id="fbM" role="status"></p><button type="button" id="fbU" hidden>Annuler la suppression</button></aside>`);
  const box = $('#fb'), tx = $('#fbTx'), mo = $('#fbMo');
  let mem = {}, srv = {}, col = null, ctx = null, edit = null, onglet = 'note', busy = false, undo = null, retry = 0;
  const lire = () => { try { mem = JSON.parse(localStorage.getItem(FB_KEY)) || {}; } catch (e) { } return mem; };
  const ecrire = o => { mem = o; try { localStorage.setItem(FB_KEY, JSON.stringify(o)); return true; } catch (e) { return false; } };
  const liste = () => Object.values({ ...srv, ...lire() }).filter(f => f && typeof f.texte === 'string').sort((a, b) => a.date - b.date);
  const dire = t => { $('#fbM').textContent = t; };
  /* une écriture à la fois ; ce qui n'est pas parti reste dans la boîte d'envoi */
  async function envoyer() {
    if (!col || busy) return false; busy = true; let ok = true;
    try { for (let k; (k = Object.keys(lire())[0]);) { const v = mem[k], s = JSON.stringify(v); await (v ? col.doc(k).set(v) : col.doc(k).delete()); if (v) srv[k] = v; else delete srv[k]; const o = lire(); if (JSON.stringify(o[k]) === s) { delete o[k]; ecrire(o); } } }
    catch (e) { ok = false; clearTimeout(retry); if (e && e.code !== 'invalid_argument') retry = setTimeout(envoyer, 30e3); }
    busy = false; dessine(); return ok;
  }
  async function poser(chg, fait) { const garde = ecrire({ ...lire(), ...chg }); dessine(); const ok = await envoyer(); dire(ok || (col && busy) ? fait : garde ? fait + ' Gardé dans ce navigateur seulement.' : 'Ce navigateur ne garde rien : copie tes feedbacks avant de fermer la page.'); }
  const contexte = () => { ctx = { ...ou(), largeur: innerWidth, hauteur: innerHeight, navigateur: fbNav(), theme: getComputedStyle(document.documentElement).colorScheme === 'dark' || (getComputedStyle(document.documentElement).colorScheme !== 'light' && matchMedia('(prefers-color-scheme:dark)').matches) ? 'sombre' : 'clair' }; montre(); };
  const montre = () => { const f = edit || ctx; $('#fbOu').textContent = f ? `Page : ${fbOu(f)}. Écran : ${f.largeur} × ${f.hauteur}.` : ''; };
  const suivre = () => { if (!box.hidden && !edit && !tx.value.trim()) contexte(); };
  function dessine() {
    const l = liste(); $('#fbTabs [data-o=liste]').textContent = `Mes feedbacks (${l.length})`; $('#fbBtn').setAttribute('aria-label', `Feedback, ${l.length} noté${l.length > 1 ? 's' : ''}`);
    $$('#fbTabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.o === onglet))); $('#fbN').hidden = onglet !== 'note'; $('#fbL').hidden = onglet !== 'liste'; $('#fbE').hidden = !l.length; $('#fbU').hidden = !undo;
    $('#fbNo').hidden = !edit; $('#fbOk').textContent = edit ? 'Enregistrer la modification' : 'Enregistrer';
    /* texte posé avec textContent : jamais lu comme du HTML */
    const mk = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; };
    $('#fbI').replaceChildren(...(l.length ? l.reverse().map(f => { const a = mk('article'), b = mk('div', '', 'btns'), m = mk('button', 'Modifier'), s = mk('button', 'Supprimer'); a.dataset.id = f.id; m.type = s.type = 'button'; m.onclick = () => { edit = f; tx.value = f.texte; mo.value = f.mode; onglet = 'note'; dire(''); montre(); dessine(); tx.focus(); }; s.onclick = () => retirer([f]); b.append(m, s); a.append(mk('p', f.texte, 'fbt'), mk('p', fbOu(f), 'small'), mk('p', `${fbVue(f)}. ${fbDate(f.date)}`, 'small'), b); return a; }) : [mk('p', 'Aucun feedback pour l’instant.')]));
  }
  const retirer = l => { undo = l; if (edit && l.some(f => f.id === edit.id)) { edit = null; tx.value = ''; } poser(Object.fromEntries(l.map(f => [f.id, null])), l.length > 1 ? `${l.length} feedbacks supprimés.` : 'Feedback supprimé.'); $('#fbU').focus(); };
  const ouvre = o => { box.hidden = !o; $('#fbBtn').hidden = o; $('#fbBtn').setAttribute('aria-expanded', String(o)); if (o) { undo = null; dire(''); if (!edit && !tx.value.trim()) { mo.value = fbMode(); contexte(); } dessine(); if (onglet === 'note') tx.focus({ preventScroll: true }); } else $('#fbBtn').focus(); };
  $('#fbBtn').onclick = () => ouvre(true); $('#fbX').onclick = () => ouvre(false);
  box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') ouvre(false); if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target === tx) $('#fbN').requestSubmit(); });
  $$('#fbTabs button').forEach(b => b.onclick = () => { onglet = b.dataset.o; dire(''); dessine(); });
  $('#fbN').onsubmit = e => {
    e.preventDefault(); const t = tx.value.trim(); if (!t) { dire('Écris ta remarque avant d’enregistrer.'); tx.focus(); return; }
    const f = edit ? { ...edit, texte: t, mode: mo.value } : { ...ctx, id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), date: Date.now(), texte: t, mode: mo.value };
    const m = !!edit; edit = null; undo = null; tx.value = ''; contexte(); if (m) onglet = 'liste'; poser({ [f.id]: f }, m ? 'Feedback modifié.' : 'Feedback enregistré.');
  };
  $('#fbNo').onclick = () => { edit = null; tx.value = ''; mo.value = fbMode(); contexte(); dessine(); };
  $('#fbU').onclick = () => { const l = undo; undo = null; poser(Object.fromEntries(l.map(f => [f.id, f])), 'Suppression annulée.'); };
  $('#fbV').onclick = () => retirer(liste());
  $('#fbC').onclick = async () => {
    const t = fbTexte(liste()); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.readOnly = true; box.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (x) { } a.remove(); $('#fbC').focus(); }
    dire(ok ? 'Copié. Colle le texte dans ta conversation avec Claude.' : 'La copie est bloquée ici. Utilise Télécharger.');
  };
  $('#fbD').onclick = async () => dire(await dl('feedbacks-patronage-des-cols.md', fbTexte(liste())));
  let tk = 0; addEventListener('scroll', () => { if (!box.hidden && document.activeElement !== tx) { clearTimeout(tk); tk = setTimeout(suivre, 150); } }, { passive: true });
  addEventListener('hashchange', () => setTimeout(suivre, 0)); addEventListener('online', envoyer); addEventListener('storage', e => { if (e.key === FB_KEY) dessine(); });
  if (window.visualViewport) visualViewport.addEventListener('resize', () => box.style.setProperty('--kb', Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px'));
  dessine();
  (async () => { try { const db = window.claude && window.claude.use && await window.claude.use('db'); if (!db) return; col = db.collection('feedback'); col.onSnapshot(s => { srv = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); dessine(); }, () => { }); envoyer(); } catch (e) { } })();
}
