/* node tests/feedback.js : bouton de feedback, avec et sans la base de l'artifact (simulée). */
const { chromium, devices } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }); let n = 0, ko = 0; const ok = (t, c, d = '') => { n++; if (!c) { ko++; console.log('ÉCHEC', t, d); } };
  const base = {}, url = h => 'file://' + path.join(__dirname, '..', 'index.html') + '#' + h;
  const ouvre = async (opt, h, db) => {
    const c = await b.newContext(opt), p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => ok('erreur de page', false, e.stack.slice(0, 300)));
    if (process.env.THREE_JS) await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(process.env.THREE_JS), contentType: 'text/javascript' })); await p.route('**/fonts.g*/**', r => r.abort());
    if (db) { await p.exposeFunction('_db', (o, k, v) => { if (db.panne) throw new Error('panne'); if (o === 'set') base[k] = v; if (o === 'del') delete base[k]; return base; });
      await p.addInitScript(() => { const L = []; const tell = async () => { const o = await _db('get'); L.forEach(f => f({ docs: Object.entries(o).map(([id, d]) => ({ id, data: () => Object.freeze(d) })), metadata: {} })); }; const w = async (...a) => { try { await _db(...a); } catch (e) { throw { code: 'unavailable' }; } tell(); }; window.claude = { use: async k => k === 'db' ? { collection: () => ({ doc: id => ({ set: v => w('set', id, v), delete: () => w('del', id) }), onSnapshot: f => { L.push(f); tell().catch(() => { }); } }) } : null }; }); }
    await p.goto(url(h), { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400); return p;
  };
  const note = async (p, t) => { if (!(await p.isVisible('#fb'))) await p.click('#fbBtn'); await p.click('[data-o=note]'); await p.fill('#fbTx', t); await p.click('#fbOk'); await p.waitForTimeout(150); }, vals = () => Object.values(base);
  const D = {}, ordi = await ouvre({ viewport: { width: 1280, height: 800 } }, 'blazer', D);
  await ordi.evaluate(() => document.querySelector('#trace').scrollIntoView()); await ordi.waitForTimeout(200); await ordi.click('#trace .next'); await note(ordi, 'Le <b>cran</b>\ndeuxième ligne');
  const f = vals()[0]; ok('note complète', f && f.mode === 'Ordinateur' && f.page === 'Apprendre, module 6 Blazer' && f.section === 'Le tracé pas à pas' && /^étape 2 sur/.test(f.etape) && f.largeur === 1280 && JSON.parse(f.reglages).col === 'blazer', JSON.stringify(f));
  ok('boîte d’envoi vidée', await ordi.evaluate(() => localStorage.getItem('cols-fb')) === '{}'); ok('message', /^Feedback enregistré\.$/.test(await ordi.textContent('#fbM')), await ordi.textContent('#fbM'));
  await ordi.click('#fbOk'); ok('vide refusé', vals().length === 1);
  /* la page retenue est celle du début de la saisie */
  await ordi.fill('#fbTx', 'commencé ici'); await ordi.evaluate(() => { location.hash = 'atelier'; }); await ordi.waitForTimeout(300); await ordi.click('#fbOk'); await ordi.waitForTimeout(150); ok('page de début de saisie', vals()[1].page.includes('Blazer')); await ordi.waitForTimeout(50); ok('page suivie ensuite', /Page : Atelier/.test(await ordi.textContent('#fbOu')));
  /* plein écran : bouton visible, Échap ne ferme que le panneau */
  await ordi.click('#fbX'); await ordi.evaluate(() => { location.hash = 'chemisier'; }); await ordi.waitForTimeout(300); await ordi.click('#trace .fs'); await note(ordi, 'plein'); ok('plein écran noté', vals()[2].plein && vals()[2].section === 'Le tracé pas à pas', JSON.stringify(vals()[2])); await ordi.focus('#fbTx'); await ordi.keyboard.press('Escape'); ok('Échap', !(await ordi.isVisible('#fb')) && await ordi.$('.full')); await ordi.keyboard.press('Escape');
  /* téléphone : même liste */
  const tel = await ouvre(devices['iPhone 13'], 'couture', D); await note(tel, 'depuis le téléphone'); ok('mobile reconnu', vals()[3].mode === 'Mobile' && vals()[3].page === 'Couture'); await tel.click('[data-o=liste]'); ok('liste commune', (await tel.$$('#fbI article')).length === 4 && /<b>cran<\/b>/.test(await tel.textContent('#fbI')));
  if (process.env.CAPTURE) await tel.screenshot({ path: process.env.CAPTURE + '-tel.png' });
  await tel.click('#fbX'); for (const h of ['chemisier', 'couture']) { await tel.evaluate(h => { location.hash = h; }, h); await tel.waitForTimeout(300); await tel.evaluate(() => { const e = document.querySelector('.tr svg.flat'); scrollTo(0, scrollY + e.getBoundingClientRect().top - 150); }); await tel.waitForTimeout(150); ok('ne couvre pas Suivant, ' + h, await tel.evaluate(() => { const a = document.querySelector('.tr .next').getBoundingClientRect(), b = document.querySelector('#fbBtn').getBoundingClientRect(); return a.right <= b.left || a.bottom <= b.top; })); }
  ok('débordement', await tel.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); if (process.env.CAPTURE) await tel.screenshot({ path: process.env.CAPTURE + '-tel2.png' });
  /* panne : rien n'est perdu, l'envoi reprend */
  D.panne = 1; await note(tel, 'hors ligne'); ok('gardé en panne', /ce navigateur seulement/.test(await tel.textContent('#fbM')) && vals().length === 4); D.panne = 0; await tel.reload(); await tel.waitForTimeout(500); ok('envoyé au retour', vals().length === 5);
  /* modifier, supprimer, annuler, exporter */
  await ordi.reload(); await ordi.waitForTimeout(500); await ordi.click('#fbBtn'); await ordi.click('[data-o=liste]'); if (process.env.CAPTURE) await ordi.screenshot({ path: process.env.CAPTURE + '-ordi.png' });
  await ordi.click('#fbI article:last-child button:first-child'); await ordi.fill('#fbTx', 'corrigé'); await ordi.selectOption('#fbMo', 'Autre'); await ordi.click('#fbOk'); await ordi.waitForTimeout(150); ok('modifié', base[f.id].texte === 'corrigé' && base[f.id].mode === 'Autre' && base[f.id].page === f.page);
  const [d] = await Promise.all([ordi.waitForEvent('download').catch(() => null), ordi.click('#fbD')]).catch(() => []); ok('sans permission de fichier, message', d || /pas disponible/.test(await ordi.textContent('#fbM')));
  await ordi.click('#fbV'); await ordi.waitForTimeout(300); ok('tout supprimé', vals().length === 0 && /Aucun/.test(await ordi.textContent('#fbI'))); await ordi.click('#fbU'); await ordi.waitForTimeout(300); ok('annulé', vals().length === 5);
  /* hors de l'artifact : local, fichier téléchargé */
  const seul = await ouvre({ viewport: { width: 800, height: 700 }, acceptDownloads: true }, 'projets'); await note(seul, 'local'); await seul.reload(); await seul.waitForTimeout(300); await seul.click('#fbBtn'); await seul.click('[data-o=liste]'); const [x] = await Promise.all([seul.waitForEvent('download'), seul.click('#fbD')]), s = fs.readFileSync(await x.path(), 'utf8'); ok('export local', /1 feedback,/.test(s) && /> local/.test(s) && /Page : Projets \(#projets\)/.test(s) && /Mode de visionnage : Ordinateur, 800 × 700/.test(s), s);
  await seul.click('#fbC'); await seul.waitForTimeout(200); ok('copie', /^Copié|bloquée/.test(await seul.textContent('#fbM')), await seul.textContent('#fbM'));
  console.log(n + ' contrôles, ' + ko + ' échec(s)'); await b.close(); process.exitCode = ko ? 1 : 0;
})().catch(e => { console.log(e.message.slice(0, 600)); process.exit(1); });
