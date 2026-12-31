/* Réglages par famille, matières et bibliothèque de modèles. Un modèle = une famille + des paramètres. */
const DEF = {
  pied: { h: 3, rise: 1.5, dh: .5, bout: 1, nb: 1 },
  chem: { h: 3, f: 4.5, rise: 1.5, drop: 3, tip: 7.5, av: 1.5, dh: .5, bout: 1, nb: 1, conv: 0, rond: 0, acc: 0 },
  plat: { red: 7, w: 7, bout: 1, tip: 1.5 },
  ouvert: { s: 2.5, f: 4.5, dep: 9, drop: 2.5, lapel: 5, tip: 7.5 },
  blazer: { s: 2.5, f: 4, dep: 15, tilt: 20, lapel: 8.5, dx: 9.5, cran: 3.2, peak: 0 },
  chale: { s: 2.5, f: 4, dep: 15, tilt: 20, W: 7.5, yW: .52 }
};
const FAM = { pied: ['Pied de col', 'pied'], chem: ['Chemisier, tombant sur pied', 'chemisier'], plat: ['Rabattu d’une pièce', 'rabattu'], ouvert: ['Ouvert, type cubain', 'ouvert'], blazer: ['Blazer', 'blazer'], chale: ['Châle', 'chale'] };
/* clé, libellé, min, max, pas, unité, expert ?, options */
const REG = {
  pied: [['h', 'Hauteur du pied au dos', 1.5, 7, .1, 'cm'], ['rise', 'Remontée devant', 0, 6, .1, 'cm'], ['dh', 'Hauteur en moins devant', 0, 2, .1, 'cm', 1], ['nb', 'Nombre de boutons', 1, 3, 1, '', 1], ['bout', 'Bout de la croisure', 0, 0, 0, '', 1, [['Arrondi', 1], ['Carré', 0]]]],
  chem: [['h', 'Hauteur du pied au dos', 2, 5.5, .1, 'cm'], ['f', 'Hauteur du tombant au dos', 3, 9, .1, 'cm'], ['drop', 'Descente du tombant', 0, 8, .1, 'cm'], ['tip', 'Longueur de pointe', 4, 12, .1, 'cm'], ['av', 'Avancée de la pointe', -4, 5, .1, 'cm'], ['rise', 'Remontée du pied', 0, 4, .1, 'cm', 1], ['dh', 'Pied : hauteur en moins devant', 0, 2, .1, 'cm', 1], ['nb', 'Boutons sur le pied', 1, 3, 1, '', 1], ['rond', 'Rayon d’arrondi de la pointe', 0, 4, .1, 'cm', 1], ['conv', 'Bord creux ou bombé', -1, 1, .1, 'cm+', 1], ['bout', 'Bout du pied', 0, 0, 0, '', 1, [['Arrondi', 1], ['Carré', 0]]], ['acc', 'Pointes tenues par', 0, 0, 0, '', 1, [['Rien', 0], ['Boutons', 1], ['Languette', 2], ['Épingle', 3]]]],
  plat: [['w', 'Largeur du col', 4, 13, .1, 'cm'], ['red', 'Redressement de la couture', -15, 95, 1, '%'], ['bout', 'Bout', 0, 0, 0, '', 0, [['Arrondi', 1], ['Pointu', 0]]], ['tip', 'Pointe en plus de la largeur', 0, 4, .1, 'cm', 1]],
  ouvert: [['s', 'Pied au dos', 1, 4, .1, 'cm'], ['f', 'Tombant au dos', 2.5, 7, .1, 'cm'], ['drop', 'Descente de la couture', 0, 7, .1, 'cm'], ['dep', 'Profondeur de la cassure', 3, 16, .5, 'cm'], ['lapel', 'Largeur du revers', 3.5, 8, .1, 'cm', 1], ['tip', 'Longueur de pointe', 5, 11, .1, 'cm', 1]],
  blazer: [['s', 'Pied au dos', 1.5, 4, .1, 'cm'], ['f', 'Tombant au dos', 2.5, 7, .1, 'cm'], ['tilt', 'Inclinaison de la partie dos', 0, 45, 1, '°'], ['dep', 'Profondeur de la cassure', 3, 24, .5, 'cm'], ['lapel', 'Largeur du revers', 6, 13, .1, 'cm'], ['dx', 'Hauteur du cran sur la cassure', 5, 12, .1, 'cm', 1], ['cran', 'Côté du cran, col', 1.5, 5, .1, 'cm', 1], ['peak', 'Pointe du revers remontée de', 0, 5, .1, 'cm', 1]],
  chale: [['s', 'Pied au dos', 1.5, 4, .1, 'cm'], ['f', 'Tombant au dos', 2.5, 7, .1, 'cm'], ['tilt', 'Inclinaison de la partie dos', 0, 45, 1, '°'], ['dep', 'Profondeur de la cassure', 3, 24, .5, 'cm'], ['W', 'Largeur maximale', 4.5, 12, .1, 'cm'], ['yW', 'Hauteur du point le plus large', .3, .75, .01, 'part', 1]]
};
/* Nature du réglage, effet sur le volume, conséquence d'un mauvais choix */
const INFO = {
  h: ['Choix de style', 'Décide de la hauteur du col contre le cou.', 'Trop haut, il touche la mâchoire. Mesure la place disponible devant, tête droite.'],
  rise: ['Règle géométrique', 'Raccourcit le haut du pied, qui se referme vers le cou.', 'Trop faible, le pied bâille. Trop forte, il serre.'],
  dh: ['Valeur usuelle', 'Baisse le pied devant sans toucher au dos.', 'Sans cette baisse, un pied haut gêne sous le menton.'],
  nb: ['Construction', 'Répartit les boutons sur la hauteur, au milieu devant.', 'Un seul bouton sur un pied de plus de 4 cm laisse le haut s’ouvrir.'],
  bout: ['Choix de style', 'Change le contour du bout, pas le tombé.', 'Un angle carré demande un dégarnissage soigné.'],
  f: ['Règle géométrique', 'Le tombant doit dépasser le pied d’environ 1 cm pour cacher la couture.', 'Plus il est haut, plus son bord doit être long : reprends la descente ou l’inclinaison.'],
  drop: ['Règle géométrique, valeur estimée', 'Allonge le bord extérieur, qui peut passer par-dessus le pied.', 'Trop faible, le col colle et remonte. Trop forte, il flotte.'],
  tilt: ['Règle géométrique, valeur estimée', 'Allonge le bord extérieur du col au dos.', 'Trop faible, le col remonte et tire le revers. Trop forte, il bâille derrière.'],
  tip: ['Choix de style', 'Allonge la pointe, sans changer le tombé du dos.', 'Une pointe longue et souple s’enroule : entoile-la ou prévois une baleine.'],
  av: ['Choix de style', 'Rapproche les pointes, ou les écarte si la valeur est négative.', 'Très écartées, elles découvrent le pied sur les côtés.'],
  rond: ['Choix de style', 'Remplace la pointe par un arc.', 'Crante la marge dans l’arrondi, sinon il fait des facettes.'],
  conv: ['Choix de style', 'Creuse ou bombe le bord entre l’épaule et la pointe.', 'Un bord très creux raccourcit le tombant sur les côtés.'],
  acc: ['Construction', 'Tient les pointes en place.', 'La position se règle col porté et fermé, pas à plat.'],
  w: ['Choix de style', 'Pied et tombant réunis, au milieu dos.', 'Plus le col est large, plus une erreur de courbe se voit.'],
  red: ['Règle géométrique', 'Éloigne la couture de la forme de l’encolure : le bord raccourcit et un pied se forme.', 'En dessous de zéro, le bord ondule. Vers 95 %, la couture se voit au dos.'],
  s: ['Choix de style', 'Hauteur entre la couture et le pli, au dos.', 'Un pied égal au tombant laisse voir la couture.'],
  dep: ['Choix de style', 'Fixe la profondeur du V. Le premier bouton se place au même niveau ou juste dessous.', 'Moins de 6 cm environ donne un petit V fermé haut, façon manteau. Le revers a alors peu de place : réduis aussi sa largeur.'],
  lapel: ['Choix de style', 'Largeur mesurée perpendiculairement à la cassure.', 'Très large, le revers atteint l’emmanchure : vérifie sur ton devant.'],
  dx: ['Choix de style', 'Place l’anglaise plus haut ou plus bas.', 'Trop basse, elle alourdit le revers.'],
  cran: ['Choix de style', 'Longueur du bout de col visible au cran.', 'Trop long, il recouvre la pointe du revers.'],
  peak: ['Choix de style', 'Fait remonter la pointe du revers vers l’épaule.', 'Une pointe remontée très aiguë est difficile à retourner.'],
  W: ['Choix de style', 'Largeur du châle, sans effet sur le tombé.', 'Vérifie qu’il n’atteint pas l’emmanchure.'],
  yW: ['Choix de style', 'Monte ou descend le ventre du châle.', 'Trop bas, le bord forme un angle près du bouton.']
};
const AUTO = { chem: (m, p) => ({ drop: Math.round(JUSTE.drop(m, p.h, p.f, p.rise) * 10) / 10 }), ouvert: (m, p) => ({ drop: Math.round(JUSTE.dropO(m, p.s, p.f) * 10) / 10 }), blazer: (m, p) => ({ tilt: Math.round(JUSTE.tilt(p.s, p.f)) }), chale: (m, p) => ({ tilt: Math.round(JUSTE.tilt(p.s, p.f)) }) };
const MODELES = [
  ['Chemises', [
    { id: 'kent', n: 'Français, ou Kent', x: 'Pointes moyennes, assez rapprochées. Le classique.', f: 'chem', p: {} },
    { id: 'italien', n: 'Italien', x: 'Pointes écartées, place pour un nœud large.', f: 'chem', p: { tip: 7.5, av: -.8, h: 3.2, f: 4.7 } },
    { id: 'cutaway', n: 'Cutaway', x: 'Pointes très écartées, presque à l’horizontale.', f: 'chem', p: { tip: 7.5, av: -3.4, h: 3.3, f: 4.8 } },
    { id: 'button', n: 'Américain, button-down', x: 'Pointes boutonnées, bord un peu bombé pour le roulé.', f: 'chem', p: { tip: 8.5, av: 1.8, acc: 1, conv: .3 }, mat: 'souple' },
    { id: 'annees70', n: 'Années 70', x: 'Grandes pointes, tombant haut.', f: 'chem', p: { h: 3.5, f: 6, tip: 11, av: 3 } },
    { id: 'club', n: 'Club', x: 'Pointes courtes et arrondies.', f: 'chem', p: { tip: 6.5, av: 1, rond: 2.6 } },
    { id: 'tab', n: 'Tab', x: 'Une languette passe sous la cravate et relève le nœud.', f: 'chem', p: { tip: 7, av: 2, acc: 2 } },
    { id: 'epingle', n: 'À épingle', x: 'Deux œillets reçoivent une épingle sous le nœud.', f: 'chem', p: { tip: 7, av: 2, acc: 3 } },
    { id: 'double', n: 'Double bouton', x: 'Pied plus haut, deux boutons superposés.', f: 'chem', p: { h: 4.2, f: 5.5, tip: 8, av: -.5, nb: 2, dh: .7 }, mat: 'rigide' }]],
  ['Montants', [
    { id: 'mao', n: 'Mao, ou officier', x: 'Un pied seul, bas et ajusté.', f: 'pied', p: {} },
    { id: 'victorien', n: 'Victorien', x: 'Pied haut qui suit le cou, trois boutons.', f: 'pied', p: { h: 6, rise: 2.4, nb: 3, dh: 1 } },
    { id: 'cheminee', n: 'Cheminée', x: 'Haut, droit, avec de l’air autour du cou.', f: 'pied', p: { h: 6, rise: 0, dh: 0, nb: 2, bout: 0 }, mat: 'souple' },
    { id: 'haut-entier', n: 'Haut structuré, montant', x: 'D’inspiration Karl Lagerfeld : pied ferme et proche du cou, sans tombant.', f: 'pied', p: { h: 5, rise: 2, nb: 3, dh: .8, bout: 0 }, mat: 'rigide', haut: 1 },
    { id: 'haut-tombant', n: 'Haut structuré, à tombant', x: 'D’inspiration Karl Lagerfeld : pied haut, tombant rapporté, pointes marquées.', f: 'chem', p: { h: 4.8, f: 6.2, tip: 9, av: 1.5, nb: 2, dh: .8, rise: 1.8 }, mat: 'rigide', haut: 1 }]],
  ['Blouses et robes', [
    { id: 'claudine', n: 'Claudine', x: 'Plat, arrondi, un petit pied caché.', f: 'plat', p: {} },
    { id: 'berthe', n: 'Berthe', x: 'Plat et très large, il couvre l’épaule.', f: 'plat', p: { w: 12, red: 4 }, mat: 'souple' },
    { id: 'montant', n: 'Rabattu montant', x: 'Une seule pièce qui monte avant de retomber.', f: 'plat', p: { red: 70, w: 7.5, bout: 0 } },
    { id: 'cubain', n: 'Cubain', x: 'Ouvert et souple, petit revers.', f: 'ouvert', p: {}, mat: 'souple' }]],
  ['Vestes et manteaux', [
    { id: 'blazer', n: 'Blazer à cran', x: 'Revers classique, col incliné au dos.', f: 'blazer', p: {} },
    { id: 'pointe', n: 'Revers en pointe', x: 'La pointe du revers remonte vers l’épaule.', f: 'blazer', p: { lapel: 10, dx: 10, cran: 3.4, peak: 3.2, dep: 17 } },
    { id: 'ulster', n: 'Esprit Ulster', x: 'Cassure haute, col et revers larges de manteau.', f: 'blazer', p: { s: 3.5, f: 6.5, dep: 11, lapel: 11, dx: 9, cran: 4.5 }, mat: 'rigide' },
    { id: 'chale', n: 'Châle', x: 'Un seul bord du dos au bouton.', f: 'chale', p: {} },
    { id: 'chale-ample', n: 'Châle ample', x: 'Large et ventru, pour un manteau souple.', f: 'chale', p: { W: 11, f: 6, tilt: 29 } }]]
];
const modele = id => MODELES.flatMap(g => g[1]).find(x => x.id === id);
const pModele = (m, x) => { const p = { ...DEF[x.f], ...x.p }; return AUTO[x.f] && !('tilt' in x.p) && Object.keys(x.p).length ? { ...p, ...AUTO[x.f](m, p) } : p; };
