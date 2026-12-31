/* Contenu du cours. sl = curseur : [clé, libellé, min, max, pas, unité] */
const trop = (d, court, juste, long) => d < -.55 ? court : d > .75 ? long : juste;
const MODS = [
  { id: 'bases', nav: 'Bases', t: 'Les bases', trace: { f: 'bases', p: {} } },
  { id: 'courbures', nav: 'Courbures', t: 'Le laboratoire des courbures', fam: 'bande',
    lead: 'Prends une bande de papier. Un bord sera cousu à l’encolure, l’autre est libre. Change la longueur du bord libre et regarde la bande changer de forme.',
    idea: 'Si les deux bords ont la même longueur, la bande est droite et le col monte droit. Si l’un des deux est plus court, la bande se courbe à plat et devient un cône en volume.',
    lab: { p: { D: 0, h: 4 }, cam: [28, 12], sl: [['D', 'Longueur du bord libre par rapport à l’encolure', -4, 12, .5, 'cm+'], ['h', 'Hauteur de la bande', 2, 7, .5, 'cm']],
      pre: [['Droite', { D: 0, h: 4 }], ['Se resserre', { D: -1.5, h: 4 }], ['S’évase', { D: 5, h: 4 }], ['Presque à plat', { D: 12, h: 4.5 }]],
      say: (c, p) => Math.abs(p.D) < .3 ? 'Deux bords égaux : la bande est droite et forme un <b>cylindre</b>. Le col monte droit et laisse un peu d’air devant, car le cou, lui, s’affine.' : p.D < 0 ? `Le bord libre est plus court de ${cm(-p.D)} : la bande remonte vers le devant et forme un <b>cône qui se resserre</b>. Elle penche de ${Math.round(-c.lean)}° vers le cou${c.lean < -12 ? ', trop pour lui : en vrai, elle serrerait' : ''}.` : c.lean < 60 ? `Le bord libre est plus long de ${cm(p.D)} : le cône <b>s’ouvre</b>. La bande s’écarte du cou de ${Math.round(c.lean)}°.` : `Le bord libre est si long que la bande est <b>presque un disque</b> : elle se couche. C’est déjà un col plat.` } },
  { id: 'pied', nav: 'Pied', t: 'Le pied de col', fam: 'pied',
    lead: 'Une bande qui entoure le cou, seule (col officier ou Mao) ou comme base du col chemisier.',
    facts: [['Tenue', 'Monte et suit le cou'], ['Couture', 'Remonte vers le devant'], ['Bord libre', 'Plus court que l’encolure'], ['Hauteur courante', '2,5 à 4 cm']],
    idea: 'Le cou est plus étroit en haut qu’à sa base. En remontant le devant de la bande, tu raccourcis son bord supérieur : elle suit ce resserrement.',
    trace: { f: 'pied', p: { h: 3, rise: 1.5 } },
    lab: { p: { h: 3, rise: 1.5 }, cam: [30, 8], sl: [['rise', 'Remontée devant', 0, 6, .25, 'cm'], ['h', 'Hauteur du pied', 2, 6, .25, 'cm']],
      pre: [['Bande droite', { h: 3, rise: 0 }], ['Col officier', { h: 3, rise: 1.5 }], ['Très ajusté', { h: 3, rise: 4 }]],
      say: (c, p) => { const g = c.low - c.high; return (g < .15 ? 'Sans remontée, les deux bords sont égaux : le pied monte <b>droit</b> et bâille devant.' : p.rise <= 2.75 ? `Le bord supérieur perd ${cm(g)} : le pied <b>accompagne le cou</b> en gardant de l’aisance.` : `Le bord supérieur perd ${cm(g)} : le pied <b>se referme fort</b>. Vérifie que ton tour de cou passe encore à cette hauteur.`) + (p.h > 4.5 ? ' À cette hauteur, il touche le menton.' : ''); } },
    diag: [
      { t: 'Le haut du pied bâille devant', c: 'La bande est trop droite : son bord supérieur est aussi long que l’encolure, alors que le cou est plus mince à cette hauteur.', f: 'Augmente la remontée devant de 0,5 à 1 cm, ou pince le bord supérieur en deux ou trois points sans toucher à la couture d’encolure.', bad: { h: 3, rise: 0 }, good: { h: 3, rise: 1.5 } },
      { t: 'Le col serre et plisse à la base', c: 'La remontée est trop forte. Le bord supérieur est plus court que le cou, le pied redescend en faisant des plis.', f: 'Aplatis la courbe : baisse la remontée. Si l’encolure du buste est juste, creuse-la aussi de 0,5 cm devant et remesure.', bad: { h: 3, rise: 5 }, good: { h: 3, rise: 1.75 } },
      { t: 'Le pied touche le menton', c: 'La hauteur devant est trop grande. Le cou est plus court devant que derrière.', f: 'Garde la hauteur au milieu dos et baisse seulement la hauteur devant, en redessinant le bord supérieur depuis l’épaule.', bad: { h: 5.5, rise: 1.5 }, good: { h: 3, rise: 1.5 } }] },
  { id: 'rabattu', nav: 'Rabattu', t: 'Le col rabattu, du plus plat au plus montant', fam: 'plat',
    lead: 'Une seule pièce, cousue à l’encolure et retombant sur le buste : du col Claudine tout plat au col qui monte avant de retomber.',
    facts: [['Tenue', 'De posé à montant'], ['Couture', 'De la forme du buste à la droite'], ['Pied', 'Se forme tout seul'], ['Largeur courante', '5 à 9 cm']],
    idea: 'Plus la couture du col ressemble à l’encolure du buste, plus le col se pose à plat. Plus elle est droite, plus le bord extérieur est court, et plus le col monte avant de retomber.',
    trace: { f: 'plat', p: { w: 7, chev: 2 }, sl: [['chev', 'Chevauchement d’épaule', 0, 8, .5, 'cm'], ['w', 'Largeur du col', 4, 10, .5, 'cm']] },
    lab: { p: { red: 7, w: 7, bout: 1 }, cam: [28, 18], sl: [['red', 'Redressement de la couture', -15, 95, 1, '%'], ['w', 'Largeur du col', 4, 10, .5, 'cm']], tog: ['bout', 'Bout', [['Pointu', 0], ['Arrondi', 1]]],
      pre: [['Claudine plate', { red: 4, w: 7, bout: 1 }], ['Petit pied', { red: 30, w: 7, bout: 1 }], ['Montant', { red: 75, w: 7.5, bout: 0 }], ['Trop ouvert', { red: -14, w: 7, bout: 1 }]],
      say: (c, p) => p.red < 0 ? 'La couture est <b>plus courbe que l’encolure</b> : le bord extérieur est plus long que l’endroit où il se pose, il ondule. C’est le début d’un volant.' : `Bord extérieur : ${cm(c.high - c.low)} de plus que la couture. Il se stabilise donc avec un pied de <b>${cm(c.s)}</b> et un tombant de <b>${cm(c.f)}</b>. ` + (c.over < 9 ? `Au tracé, cela revient à un chevauchement d’épaule d’environ ${cm(c.over)}.` : c.f - c.s < 1 ? 'La couture est presque droite : pied et tombant sont presque égaux, la couture d’encolure va se voir.' : 'Trop redressé pour la méthode du chevauchement : trace directement une couture presque droite.') },
    diag: [
      { t: 'Le bord extérieur ondule', c: 'La couture du col est plus courbe que l’encolure du buste. Le bord extérieur a trop de longueur.', f: 'Augmente le chevauchement d’épaule de 1 à 2 cm. Sur un col déjà coupé, ferme des petites pinces depuis le bord extérieur vers la couture.', bad: { red: -15, w: 7, bout: 1 }, good: { red: 8, w: 7, bout: 1 } },
      { t: 'La couture d’encolure se voit au dos', c: 'La couture est trop droite. Le bord extérieur est trop court pour descendre, le pied et le tombant deviennent égaux.', f: 'Ouvre le bord extérieur : coupe depuis le bord jusqu’à la couture au niveau de l’épaule et écarte de 0,5 cm par coupe.', bad: { red: 95, w: 6.5, bout: 0 }, good: { red: 62, w: 7.5, bout: 0 } },
      { t: 'Le col plat se relève alors qu’il devait rester posé', c: 'Chevauchement d’épaule trop grand : la couture est plus droite que prévu, un pied s’est formé.', f: 'Réduis le chevauchement à 1 ou 2 cm. Garde ce minimum, car à zéro la couture remonte et se voit sous le bord.', bad: { red: 40, w: 7, bout: 1 }, good: { red: 7, w: 7, bout: 1 } }] },
  { id: 'chemisier', nav: 'Chemisier', t: 'Le col chemisier, tombant sur pied séparé', fam: 'chem',
    lead: 'Deux pièces, deux courbes inverses : un pied qui serre le cou, un tombant qui passe par-dessus et cache la couture.',
    facts: [['Tenue', 'Monte, puis retombe net'], ['Pied', 'Courbe vers le haut'], ['Tombant', 'Courbe vers le bas, plus forte'], ['Règle', 'Tombant = pied + 1 cm au moins']],
    idea: 'Le pied a un bord supérieur plus court, le tombant un bord extérieur plus long. Séparer les deux pièces permet de donner à chacune la courbure dont elle a besoin.',
    trace: { f: 'chem', p: { h: 3, f: 4.5, rise: 1.5, drop: 3, tip: 7.5, av: 1.5 } },
    lab: { p: { h: 3, f: 4.5, rise: 1.5, drop: 3, tip: 7.5, av: 1.5 }, cam: [28, 8], sl: [['drop', 'Descente du tombant', .5, 8, .25, 'cm'], ['rise', 'Remontée du pied', 0, 4, .25, 'cm'], ['h', 'Hauteur du pied', 2, 5, .25, 'cm'], ['f', 'Hauteur du tombant au dos', 3, 8, .25, 'cm'], ['tip', 'Longueur de pointe', 5, 11, .5, 'cm']],
      pre: [['Écart nul', { drop: 1.5, rise: 1.5, h: 3, f: 4.5 }], ['Écart juste', { drop: 3, rise: 1.5, h: 3, f: 4.5 }], ['Écart excessif', { drop: 7, rise: 1.5, h: 3, f: 4.5 }]],
      say: (c, p) => (p.f - p.h < .75 ? '<b>Le tombant est trop bas</b> : il doit dépasser le pied d’au moins 1 cm pour cacher la couture. ' : '') + `Écart de courbure : ${nb(p.drop)} − ${nb(p.rise)} = <b>${cm(c.ecart)}</b>. ` + trop(c.d, `Le bord extérieur est trop court de ${cm(-c.d)} : le tombant <b>colle au pied</b>, remonte au dos et tire sur les pointes.`, 'Le bord extérieur a la bonne longueur : le tombant <b>passe par-dessus le pied</b> et se pose sur le buste.', `Le bord extérieur a ${cm(c.d)} de trop : le tombant <b>s’écarte du pied</b> et flotte.`) },
    compare: true,
    diag: [
      { t: 'Le tombant colle et remonte au dos', c: 'Écart de courbure trop faible. Le bord extérieur est trop court pour faire le tour du pied, il grimpe.', f: 'Augmente la descente du tombant de 1 cm, ou coupe depuis le bord extérieur vers la couture et ouvre de 2 à 3 mm en trois endroits.', bad: { drop: 1, rise: 1.5, h: 3, f: 4.5 }, good: { drop: 3, rise: 1.5, h: 3, f: 4.5 } },
      { t: 'La couture du pied se voit sous le tombant', c: 'Le tombant n’est pas assez haut au milieu dos par rapport au pied.', f: 'Ajoute de la hauteur au tombant, ou baisse le pied : vise au moins 1 cm d’écart, 1,5 cm dans un tissu épais.', bad: { drop: 3, rise: 1.5, h: 4, f: 4 }, good: { drop: 3, rise: 1.5, h: 3, f: 4.5 } },
      { t: 'Les pointes rebiquent', c: 'Le dessus et le dessous ont la même taille, ou le bord extérieur est trop court et tire les pointes vers le haut.', f: 'Coupe le dessous 2 à 3 mm plus petit sur le bord et les pointes. Si la pointe se relève encore, augmente l’écart de courbure de 0,5 cm.', bad: { drop: .5, rise: 1.5, h: 3, f: 4.5, tip: 9.5 }, good: { drop: 3.25, rise: 1.5, h: 3, f: 4.5, tip: 7.5 } }] },
  { id: 'ouvert', nav: 'Ouvert', t: 'Le col ouvert, type chemise cubaine', fam: 'ouvert',
    lead: 'Un col d’une seule pièce, souple, qui s’ouvre sur la poitrine avec un petit revers formé par le devant.',
    facts: [['Tenue', 'Posé, décontracté'], ['Col', 'Une pièce, couture presque droite'], ['Revers', 'Fait partie du devant'], ['Pied', 'Bas, 2 à 3 cm, au dos seulement']],
    idea: 'Le devant se replie le long d’une ligne droite, la cassure : ce qui se trouve au-delà devient le revers. Derrière, le col reste un col rabattu ordinaire.',
    trace: { f: 'ouvert', p: { s: 2.5, f: 4.5, dep: 9, drop: 2.5, lapel: 5, tip: 7.5 } },
    lab: { p: { s: 2.5, f: 4.5, dep: 9, drop: 2.5, lapel: 5, tip: 7.5 }, cam: [18, 10], fig: true, sl: [['drop', 'Descente de la couture du col', 0, 7, .25, 'cm'], ['dep', 'Profondeur de la cassure', 4, 16, .5, 'cm'], ['s', 'Pied au dos', 1, 4, .25, 'cm'], ['f', 'Tombant au dos', 2.5, 7, .25, 'cm'], ['lapel', 'Largeur du revers', 3.5, 8, .25, 'cm']],
      pre: [['Trop droit', { drop: .25 }], ['Juste', { drop: 2.5, s: 2.5, f: 4.5 }], ['Trop courbe', { drop: 6.5 }], ['Décolleté', { dep: 14, lapel: 6.5 }]],
      say: (c, p) => (p.f - p.s < .75 ? '<b>Le tombant est trop bas</b> pour cacher la couture au dos. ' : '') + `La couture descend de ${cm(p.drop)}, le bord extérieur gagne ${cm(c.spread)}. ` + trop(c.d, `Il en faudrait ${cm(c.need)} : le col <b>remonte au dos</b> et découvre la couture.`, 'Le col <b>se pose</b> juste sous la couture.', `C’est ${cm(c.d)} de trop : le col <b>décolle du dos</b> et flotte.`) + ` La cassure à ${cm(p.dep)} règle l’ouverture, pas le tombé.` },
    diag: [
      { t: 'Le col remonte et la couture se voit au dos', c: 'La couture du col est trop droite, le bord extérieur trop court pour descendre.', f: 'Augmente la descente de 1 cm devant, à longueur de couture constante, ou ouvre le bord extérieur au niveau de l’épaule.', bad: { drop: 0 }, good: { drop: 2.5, s: 2.5, f: 4.5 } },
      { t: 'Le col flotte derrière le cou', c: 'La couture est trop courbe : le bord extérieur est plus long que l’endroit où il se pose.', f: 'Redresse la couture en réduisant la descente. Vérifie aussi que tu n’as pas étiré la couture au montage.', bad: { drop: 7 }, good: { drop: 2.5, s: 2.5, f: 4.5 } },
      { t: 'Le revers se referme tout seul', c: 'Le point de cassure est trop haut, ou le bouton est placé au-dessus de lui : le devant n’a pas la place de se replier.', f: 'Descends R et place le premier bouton au même niveau ou juste en dessous. Repasse la cassure sur les 2/3 du haut seulement.', bad: { dep: 4, lapel: 3.5 }, good: { dep: 9, lapel: 5 } }] },
  { id: 'blazer', nav: 'Blazer', t: 'Le col de blazer', fam: 'blazer',
    lead: 'Un revers coupé dans le devant, un col cousu par-dessus, et entre les deux un cran.',
    facts: [['Tenue', 'Roule, posé sur les épaules'], ['Revers', 'Devant replié sur la cassure'], ['Col', 'Incliné au dos'], ['Pied et tombant', 'Environ 2,5 et 4 cm']],
    idea: 'Sur le devant, tout est affaire de miroir autour de la cassure. Au dos, tout est affaire d’inclinaison : elle règle la longueur du bord extérieur.',
    trace: { f: 'blazer', p: { s: 2.5, f: 4, dep: 15, tilt: 20, lapel: 8.5, dx: 9.5, cran: 3.2 } },
    lab: { p: { s: 2.5, f: 4, dep: 15, tilt: 20, lapel: 8.5, dx: 9.5, cran: 3.2 }, cam: [22, 6], fig: true, sl: [['tilt', 'Inclinaison de la partie dos', 0, 45, 1, '°'], ['s', 'Pied au dos', 1.5, 4, .25, 'cm'], ['f', 'Tombant au dos', 2.5, 7, .25, 'cm'], ['dep', 'Profondeur de la cassure', 8, 22, .5, 'cm'], ['lapel', 'Largeur du revers', 6, 12, .25, 'cm']],
      pre: [['Trop droit', { tilt: 3 }], ['Juste', { tilt: 20, s: 2.5, f: 4 }], ['Trop incliné', { tilt: 42 }], ['Revers large et bas', { dep: 20, lapel: 11 }]],
      say: (c, p) => (p.f - p.s < .75 ? '<b>Le tombant est trop bas</b> : la couture va se voir au dos. ' : '') + `Incliné de ${nb(p.tilt)}°, le col gagne ${cm(c.spread)} de bord extérieur. ` + trop(c.d, `Il en faut ${cm(c.need)} : le bord est <b>trop court</b>. Le col remonte derrière et tire le revers.`, 'C’est la longueur qu’il faut pour <b>se poser sur les épaules</b>.', `C’est ${cm(c.d)} de trop : le col <b>s’ouvre et flotte</b> derrière.`) + ` Pour ce pied et ce tombant, vise environ ${Math.round(JUSTE.tilt(p.s, p.f))}°.` },
    diag: [
      { t: 'Le col remonte et le revers tire', c: 'Partie dos trop peu inclinée. Le bord extérieur est trop court, il cherche de la longueur en grimpant et en tirant sur l’épaule.', f: 'Augmente l’inclinaison de 5°. Sur une toile, fends le dessous depuis le bord au niveau de l’épaule : l’écart qui s’ouvre est la longueur manquante.', bad: { tilt: 2 }, good: { tilt: 20, s: 2.5, f: 4 } },
      { t: 'Le col bâille derrière', c: 'Trop d’inclinaison : le bord extérieur est trop long, le col s’éloigne du cou.', f: 'Réduis l’inclinaison, ou pince le bord extérieur au niveau de l’épaule et reporte cette pince à plat.', bad: { tilt: 44 }, good: { tilt: 20, s: 2.5, f: 4 } },
      { t: 'La couture d’encolure apparaît au dos', c: 'Pied et tombant presque égaux. L’épaisseur du tissu mange encore 2 à 3 mm au pli.', f: 'Augmente le tombant, puis réajuste l’inclinaison : un tombant plus haut descend plus bas et demande un bord plus long.', bad: { s: 3.75, f: 3.75, tilt: 20 }, good: { s: 2.5, f: 4, tilt: 20 } }] },
  { id: 'chale', nav: 'Châle', t: 'Le col châle', fam: 'chale',
    lead: 'Une seule ligne, du milieu dos jusqu’au bouton. Le même mécanisme que le blazer, sans anglaise ni cran.',
    facts: [['Partagé avec le blazer', 'Cassure, parallèle, inclinaison'], ['Ce qui change', 'Col et devant d’un seul tenant'], ['Milieu dos', 'Couture obligatoire'], ['Côté visible', 'La parementure']],
    idea: 'Le col châle est un blazer dont on n’a pas séparé le col et le revers. L’inclinaison au dos règle toujours le tombé ; la courbe du bord n’est que du style.',
    trace: { f: 'chale', p: { s: 2.5, f: 4, dep: 15, tilt: 20, W: 7.5 } },
    lab: { p: { s: 2.5, f: 4, dep: 15, tilt: 20, W: 7.5 }, cam: [22, 6], fig: true, sl: [['tilt', 'Inclinaison de la partie dos', 0, 45, 1, '°'], ['W', 'Largeur maximale', 4.5, 12, .25, 'cm'], ['dep', 'Profondeur de la cassure', 8, 22, .5, 'cm'], ['s', 'Pied au dos', 1.5, 4, .25, 'cm'], ['f', 'Tombant au dos', 2.5, 7, .25, 'cm']],
      pre: [['Trop droit', { tilt: 3 }], ['Juste', { tilt: 20, s: 2.5, f: 4 }], ['Étroit', { W: 5, tilt: 20 }], ['Ample', { W: 11, f: 6, s: 2.5, tilt: 29 }]],
      say: (c, p) => `Bord extérieur : ${cm(c.spread)} gagnés, ${cm(c.need)} nécessaires. ` + trop(c.d, 'Il est <b>trop court</b> : sans cran pour se détendre, le châle fait des plis en diagonale vers l’épaule.', 'Le châle <b>se pose</b> d’un seul mouvement.', 'Il est <b>trop long</b> : le châle s’écarte derrière le cou.') + ` Passer la largeur à ${cm(p.W)} change la silhouette, pas ce calcul.` },
    diag: [
      { t: 'Des plis partent de l’épaule vers la poitrine', c: 'Bord extérieur trop court, ou angle en E pas assez cranté : le tissu tire entre le cou et l’épaule.', f: 'Crante d’abord jusqu’à la couture en E. Si les plis restent, augmente l’inclinaison de 5°.', bad: { tilt: 2 }, good: { tilt: 20, s: 2.5, f: 4 } },
      { t: 'Le châle flotte derrière le cou', c: 'Trop d’inclinaison, donc trop de longueur au bord extérieur.', f: 'Réduis l’inclinaison. Refais aussi l’angle droit en M, car il se déplace avec elle.', bad: { tilt: 44 }, good: { tilt: 20, s: 2.5, f: 4 } },
      { t: 'Un bec se forme au milieu dos', c: 'Le bord extérieur n’arrive pas à angle droit sur la couture du milieu dos. Le miroir crée une pointe ou un creux.', f: 'Redresse les 2 derniers centimètres du bord pour retrouver 90° en M, puis contrôle en posant les deux moitiés côte à côte.', bec: true }] },
  { id: 'creer', nav: 'Créer', t: 'Créer ton propre col' }
];
/* ---------- Module 0 ---------- */
const VOC = {
  chem: { fam: 'chem', p: { h: 3, f: 4.5, rise: 1.5, drop: 3, tip: 7.5, av: 1.5 }, cam: [32, 14], t: [
    ['encolure', 'Encolure', 'La ligne du buste où le col est cousu. Sa longueur commande celle de la couture du col.', d => d.lines.encolure[69], [-84, 6]],
    ['pied', 'Pied', 'La partie qui monte contre le cou. Séparé (chemise) ou formé par le pli (Claudine, blazer).', d => d.surf[0].g[50][5], [-70, -86], 1],
    ['cassure', 'Cassure', 'Le pli où le col fait demi-tour : le pied s’arrête là, le tombant commence.', d => d.lines.cassure[26], [40, -54]],
    ['tombant', 'Tombant', 'La partie visible qui redescend. Au milieu dos, elle est plus haute que le pied pour cacher la couture.', d => d.surf[1].g[42][20], [56, -8]],
    ['pointe', 'Pointe', 'Le bout du tombant devant. Sa forme est surtout un choix de style.', d => d.tip, [72, 30]]] },
  blaz: { fam: 'blazer', p: { s: 2.5, f: 4, dep: 15, tilt: 20, lapel: 8.5, dx: 9.5, cran: 3.2 }, cam: [14, 6], t: [
    ['cassure', 'Ligne de cassure', 'La droite le long de laquelle le devant se replie. Elle part du point de cassure, près du premier bouton.', d => d.lines.cassure[62], [-74, 26]],
    ['revers', 'Revers', 'Le haut du devant, replié vers l’extérieur. On en voit la parementure.', d => d.surf[1].g[24][14], [66, 40]],
    ['anglaise', 'Anglaise', 'La couture qui relie le col au revers.', d => d.lines.anglaise[10], [-90, -26]],
    ['cran', 'Cran', 'L’angle ouvert entre le bout du col et la pointe du revers.', d => d.lines.cran[8], [54, -30]],
    ['tombant', 'Tombant du col', 'Même rôle que sur la chemise : il passe par-dessus le pied et se pose sur les épaules.', d => d.surf[0].g[30][16], [50, -46]]] }
};
const CARTE = [
  ['Fermé, il monte', [['Officier', 'Couture qui remonte devant', 'pied', { h: 3, rise: 1.5 }, 'pied', 24], ['Chemisier', 'Pied et tombant à courbes inverses', 'chem', { h: 3, f: 4.5, rise: 1.5, drop: 3, tip: 7.5, av: 1.5 }, 'chemisier', 24]]],
  ['Fermé, il retombe', [['Rabattu montant', 'Couture presque droite', 'plat', { red: 70, w: 7.5, bout: 0 }, 'rabattu', 24], ['Claudine', 'Couture copiée sur l’encolure', 'plat', { red: 7, w: 7, bout: 1 }, 'rabattu', 24]]],
  ['Ouvert, avec revers', [['Cubain', 'Col droit, petit revers', 'ouvert', { s: 2.5, f: 4.5, dep: 9, drop: 2.5, lapel: 5, tip: 7.5 }, 'ouvert', 12], ['Blazer', 'Col incliné, cran', 'blazer', { s: 2.5, f: 4, dep: 15, tilt: 20, lapel: 8.5, dx: 9.5, cran: 3.2 }, 'blazer', 12], ['Châle', 'Un seul bord, sans cran', 'chale', { s: 2.5, f: 4, dep: 15, tilt: 20, W: 7.5 }, 'chale', 12]]]
];
/* ---------- Module 8 ---------- */
const LECTURE = [
  ['La fermeture', 'Le col se ferme-t-il au ras du cou, ou le devant s’ouvre-t-il en V ? Un V signifie une cassure droite, donc un revers coupé dans le devant.'],
  ['Le cou', 'Le col touche-t-il le cou, monte-t-il droit, ou s’en écarte-t-il ? C’est la courbure de la couture d’encolure que tu lis ici.'],
  ['Le pied', 'De profil ou de dos, estime la hauteur entre la couture et le pli. Prends une référence dans l’image : un bouton de chemise mesure environ 1,1 cm.'],
  ['Le bord extérieur', 'Où se pose-t-il ? Juste sous la couture, au milieu de l’épaule, plus loin ? Plus il se pose loin, plus il est long, et plus la couture du col est courbe.'],
  ['Le style', 'Seulement maintenant, dessine les pointes, l’arrondi, le cran. Reporte-les en proportion du pied et du tombant.']
];
const ARBRE = {
  start: ['Le devant s’ouvre-t-il en V, avec un pli en diagonale ?', [['Oui, il y a un revers', 'rev'], ['Non, le col se ferme au cou', 'ferme']]],
  rev: ['Vois-tu une encoche entre le col et le revers ?', [['Oui', 'cran'], ['Non, un bord continu', 'R:chale']]],
  cran: ['Quel esprit, quelle profondeur ?', [['Souple, ouvert près du cou, petit revers', 'R:ouvert'], ['Structuré, cassure basse, vrai revers', 'R:blazer']]],
  ferme: ['Le col retombe-t-il sur lui-même ?', [['Non, il reste debout', 'debout'], ['Oui', 'tombe']]],
  debout: ['Comment se tient-il par rapport au cou ?', [['Il suit le cou', 'R:pied'], ['Il monte droit', 'R:droit'], ['Il s’en écarte', 'R:evase']]],
  tombe: ['Quelle hauteur de pied vois-tu au dos ?', [['Presque rien, il est posé', 'R:plat'], ['1 à 3 cm, rouleau doux', 'R:mont'], ['Un pied net, bien contre le cou', 'R:chem']]]
};
const RESULT = {
  chale: ['Col châle', 'chale', 'Cassure R–F, parallèle, inclinaison d’environ 20°, puis un seul bord. Couture au milieu dos.', {}],
  ouvert: ['Col ouvert, type cubain', 'ouvert', 'Cassure sur le devant, puis un col d’une pièce dont la couture descend de 2 à 3 cm.', {}],
  blazer: ['Col de blazer', 'blazer', 'Dessine le revers sur le buste, retourne-le en miroir, incline la partie dos d’environ 20°.', {}],
  pied: ['Pied de col seul', 'pied', 'Bande qui remonte de 1 à 2 cm devant.', { h: 3, rise: 1.5 }],
  droit: ['Bande droite', 'courbures', 'Deux bords égaux : un rectangle de la longueur de l’encolure.', { D: 0, h: 4 }],
  evase: ['Bande évasée', 'courbures', 'Bord libre plus long : ajoute 4 à 6 cm sur la demi-pièce et courbe la bande vers le bas.', { D: 5, h: 5 }],
  plat: ['Col plat', 'rabattu', 'Copie l’encolure du buste, chevauchement d’épaule de 1 à 3 cm.', { red: 7, w: 7, bout: 1 }],
  mont: ['Rabattu à pied intégré', 'rabattu', 'Une pièce, couture redressée. Pars du pied et de la largeur voulus, le calculateur ci-dessous donne le redressement.', { red: 60, w: 7, bout: 0 }],
  chem: ['Tombant sur pied séparé', 'chemisier', 'Pied qui remonte, tombant qui descend environ deux fois plus.', {}]
};
const DEFIS = [
  { t: 'Le col d’une robe d’écolière', x: 'Il se ferme au ras du cou, bouts arrondis. De profil, un petit rouleau d’un centimètre et demi environ au dos. Le bord se pose à mi-épaule.', fam: 'plat', mod: 'rabattu', p: { red: 27, w: 8, bout: 1 }, cam: [[24, 14], [150, 12]],
    q: [['Quelle famille ?', ['Rabattu d’une pièce', 'Tombant sur pied séparé', 'Bande évasée'], 0, 'Un rouleau doux et bas, sans pied net contre le cou : une seule pièce suffit.'],
      ['Quelle forme pour la couture ?', ['Droite', 'Un peu plus droite que l’encolure', 'Identique à l’encolure'], 1, 'Identique, le col serait totalement plat. Droite, il monterait à la moitié de sa largeur.'],
      ['Comment l’obtenir au tracé ?', ['Aucun chevauchement d’épaule', 'Chevauchement d’environ 8 cm', 'Remonter le devant de 2 cm'], 1, 'Un chevauchement de cet ordre donne un pied d’environ 1,5 à 2 cm. Remonter le devant ferait l’inverse : un bord libre plus court.']],
    sol: c => `Largeur 8 cm, chevauchement d’épaule ${cm(c.over)}. Le bord extérieur gagne ${cm(c.high - c.low)}, un pied de ${cm(c.s)} se forme et le tombant couvre ${cm(c.f)}. L’arrondi est libre.` },
  { t: 'La chemise des années 70', x: 'Pied net et haut, contre le cou. Grandes pointes qui descendent sur la poitrine. Le tombant s’écarte un peu du pied et se pose loin sur l’épaule.', fam: 'chem', mod: 'chemisier', p: { h: 3.5, f: 6, rise: 1.5, drop: 3.5, tip: 11, av: 3 }, cam: [[24, 8], [150, 8]],
    q: [['Pourquoi deux pièces ?', ['Pour l’économie de tissu', 'Le pied doit se resserrer et le tombant s’ouvrir', 'À cause des longues pointes'], 1, 'Un bord plus court et un bord plus long : une seule courbure ne peut pas faire les deux.'],
      ['Le tombant est haut de 6 cm pour un pied de 3,5. Que faut-il faire de sa courbe ?', ['Une descente plus forte que la remontée du pied', 'La même courbe que le pied', 'Une couture parfaitement droite'], 0, 'Le bord se pose 2,5 cm plus bas que la couture. Il lui faut de la longueur, donc un écart de courbure.'],
      ['Que changent les pointes de 11 cm au tombé du dos ?', ['Le col remonte', 'Presque rien', 'Le pied s’affaisse'], 1, 'Les pointes sont du style. Le tombé vient de la couture et de la longueur du bord entre le dos et l’épaule.']],
    sol: c => `Pied 3,5 cm avec remontée de 1,5 cm. Tombant 6 cm, descente ${cm(c.ecart + 1.5)}, soit un écart de ${cm(c.ecart)}. Bord nécessaire : ${cm(c.need)}, disponible : ${cm(c.spread)}. Pointe de 11 cm avancée de 3 cm.` },
  { t: 'La veste à revers en pointe', x: 'Cassure basse, revers large dont la pointe remonte vers l’épaule. Au dos, le col est haut et couvre bien la couture.', fam: 'blazer', mod: 'blazer', p: { s: 3, f: 5, dep: 19, tilt: 21, lapel: 10.5, dx: 10, cran: 3.6, peak: 3.2 }, cam: [[12, 6], [165, 8]],
    q: [['Par où commencer ?', ['Dessiner le col du dos', 'Placer le point de cassure et tracer la cassure', 'Copier l’encolure du buste'], 1, 'Tout se replie autour de la cassure : rien ne peut être placé avant elle.'],
      ['Comment passer de la photo au tracé du revers ?', ['En miroir par rapport à la cassure', 'En miroir par rapport au milieu devant', 'En le mesurant sur l’encolure'], 0, 'Tu dessines le revers porté sur le buste, puis tu le retournes autour de la cassure. La pointe montante suit toute seule.'],
      ['Tombant 5, pied 3. Que règle l’inclinaison du dos ?', ['La largeur du revers', 'La hauteur du cran', 'La longueur du bord extérieur'], 2, 'Le col descend 2 cm sous la couture : il faut un bord plus long, donc une inclinaison d’environ 21°.']],
    sol: c => `Pied 3 cm, tombant 5 cm, EF ${cm(2.4)}, cassure à 19 cm, inclinaison 21° (déplacement de ${cm(c.pivot)}). Revers de 10,5 cm dont la pointe dépasse la ligne d’anglaise de 3,2 cm : un pur choix de style.` }
];
