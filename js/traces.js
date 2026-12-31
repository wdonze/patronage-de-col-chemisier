/* Tracés pas à pas. Chaque étape : un titre, une action (fais), une raison (why). */
function Trace() {
  const T = { figs: [], steps: [] };
  T.fig = () => { const f = new Fig(); T.figs.push(f); T.cur = f; return f; };
  T.step = (t, fais, why) => { T.steps.push({ fig: T.figs.length - 1, t, fais, why }); T.cur.s = T.steps.length - 1; return T.cur; };
  return T;
}
/* Buste assemblé par l'épaule, vue naturelle (corps sous l'encolure) */
function bustPieces(m, om) {
  const n = neckline(m), J = n.join(om), sb = -n.sb, I = add(n.E, dir(sb), SHOULDER);
  const back = n.back.concat([I, [I[0] - 1.5, I[1] - 9], [0, -n.depth - 13]]);
  const e = p => J.rot(p), If = e(add(n.E, dir(n.sf), SHOULDER)), aF = PI / 2 - n.sb - n.sf - om, B = J.front.at(-1);
  const front = J.front.concat([add(B, dir(aF), 11), e([13, n.D + 9]), e([n.w + 10, 13]), If]);
  return { n, J, I, If, back, front, B, aF };
}
/* Col rabattu redressé : au-delà de 8 cm de chevauchement, on part d'une droite */
function platDroit(m, p, c) {
  const T = Trace(), f = T.fig(), { seam, F, L } = c, w = p.w, end = seam.at(-1), H = [0, w], dn = -end[1];
  T.step('La base', `Trace une horizontale <b>AB = ${cm(L)}</b> : demi-encolure dos plus demi-encolure devant.`, p.red < 0 ? 'La couture sera plus courbe que l’encolure : le bord aura trop de longueur et ondulera. C’est voulu pour un volant, un défaut pour un col.' : 'Pour cette hauteur de pied, le buste ne sert plus de guide : ses épaules se chevaucheraient de plus de 8 cm. On part donc de la droite, qui donne le col le plus montant, et on la courbe juste ce qu’il faut.');
  f.seg([0, 0], [L, 0]).pt('A', [0, 0], [-10, 6]).pt('B', [L, 0], [4, -12]).dim([0, 0], [L, 0], cm(L), 16);
  T.step('Le repère d’épaule', `Depuis A, marque <b>E</b> à <b>${cm(m.back)}</b>.`, 'Le cran E tombera sur la couture d’épaule au montage.'); f.pt('E', [m.back, 0], [0, -12]);
  T.step('La descente devant', `Sous B, descends de <b>${cm(dn)}</b>.`, `Descendre le devant allonge le bord extérieur. Ici il gagne ${cm(w * c.T)} : assez pour que le col retombe avec un pied de ${cm(c.s)}.`);
  f.seg([end[0], 0], end, 'cons').dim([end[0], 0], end, cm(dn), -16);
  T.step('La couture du col', `Pars de A à angle droit et rejoins <b>B’</b> en mesurant <b>${cm(L)}</b> sur la courbe.`, 'La longueur ne change jamais, seule la courbure change. Elle est plus forte devant, comme sur l’encolure.');
  f.line(seam, 'main').pt('B’', end, [10, 6]).sq([0, 0], 0);
  T.step('La largeur au dos', `En A, monte de <b>${cm(w)}</b>. Place <b>C</b>.`, 'Cette hauteur contient le pied et le tombant réunis.'); f.seg([0, 0], H, 'main').pt('C', H, [-10, 0]).dim([0, 0], H, cm(w), -26);
  T.step('Le bord extérieur', `Angle droit en C, puis reste à <b>${cm(w)}</b> de la couture avant de dessiner le bout.`, 'Entre le milieu dos et l’épaule, la largeur doit rester constante : c’est là que se décide le tombé. Devant, dessine ce que tu veux.');
  f.line(F.edge, 'main').seg(F.end, F.tip, 'main').sq(H, -PI / 2).dimc(F.edge, cm(plen(F.edge)), 16);
  T.step('La cassure attendue', `Marque la cassure à <b>${cm(c.s)}</b> au milieu dos. Il reste <b>${cm(c.f)}</b> de tombant.`, 'Estimation du modèle : elle suppose un tissu sans épaisseur. Vérifie-la sur une toile.'); f.line(c.fold, 'fold');
  T.step('La pièce', 'Pli au milieu dos, droit-fil parallèle, cran en E. Prépare un dessous légèrement plus petit sur les bords libres.', 'Le dessous réduit fait rouler la couture vers l’intérieur du col.'); f.fill(F.outline).seg([1.4, 1], [1.4, w - 1], 'grain');
  return T;
}
const TR = {
  bases(m) {
    const T = Trace(), f = T.fig(), b = bustPieces(m, 0), { n, J } = b;
    T.step('Pose le dos', 'Pose ton patron de dos, milieu dos vertical. Marque <b>A</b> au milieu dos sur l’encolure et <b>E</b> à la pointe encolure-épaule.', 'Tout col commence ici : le col est cousu sur cette ligne, donc c’est elle qui fixe la longueur de sa couture. Travaille sur la ligne de couture, sans les marges.');
    f.fill(b.back, 'bust').line(b.back.concat([b.back[0]]), 'body').txt([3.6, -9], 'Dos').pt('A', n.A, [-10, 0]).pt('E', n.E, [2, -12]);
    T.step('Colle le devant à l’épaule', 'Ferme les pinces et découpes qui touchent l’encolure, puis pose le devant contre le dos, <b>épaule contre épaule</b>, les deux points E confondus. Marque <b>B</b> au milieu devant.', 'Le col ne connaît pas la couture d’épaule : il voit une seule ligne continue de A à B. Il faut donc la regarder assemblée.');
    f.fill(b.front, 'bust').line(b.front.concat([b.front[0]]), 'body').txt(add(b.B, dir(b.aF - .7), 8), 'Devant').pt('B', b.B, [-10, -4]);
    T.step('Vérifie la fluidité en E', 'Regarde l’encolure au passage de l’épaule. Si elle fait un angle, redessine une courbe douce sur 2 à 3 cm de chaque côté.', 'Un angle à l’encolure devient un pli sur le col, car un bord cassé ne peut pas être cousu à un bord lisse de même longueur.');
    f.line(part(n.back.concat(J.front.slice(1)), 3.2, 10, 40), 'main');
    T.step('Contrôle les angles droits', 'En <b>A</b> et en <b>B</b>, l’encolure doit partir à 90° du milieu dos et du milieu devant sur au moins 1 cm.', 'Le patron se déplie en miroir. Sans angle droit, tu obtiens une pointe ou un creux au centre une fois la pièce dépliée.');
    f.sq(n.A, 0, -PI / 2).sq(b.B, b.aF, b.aF + PI / 2 - PI);
    T.step('Mesure le dos', `Pose le mètre <b>sur la tranche</b> et suis la courbe de A à E. Chez toi : <b>${cm(m.back)}</b>.`, 'À plat, le mètre coupe les virages et donne trop court. Sur la tranche, il épouse la courbe au millimètre.');
    f.dimc(n.back, cm(m.back), -16);
    T.step('Mesure le devant', `Continue de E à B : <b>${cm(m.front)}</b>. La demi-couture de col vaudra donc ${nb(m.back)} + ${nb(m.front)} = <b>${cm(m.back + m.front)}</b>.`, 'Note les deux valeurs séparément. Le repère d’épaule sur le col se place à la valeur du dos, et il sert à positionner le col au montage.');
    f.dimc(J.front, cm(m.front), 16);
    T.step('Trace la croisure', `Trace une parallèle au milieu devant, à <b>${cm(m.ext)}</b>. Elle n’entre <b>pas</b> dans la mesure d’encolure.`, 'Le col se ferme milieu devant sur milieu devant. Seul le pied de col se prolonge dans la croisure, pour porter le bouton.');
    const o = add(b.B, dir(b.aF + PI / 2), m.ext); f.seg(o, add(o, dir(b.aF), 11), 'main').dim(add(b.B, dir(b.aF), 7), add(o, dir(b.aF), 7), cm(m.ext), -14);
    const u = dir(b.aF + PI / 2), pw = m.patte || PATTE0, i = add(b.B, u, m.ext - pw), c2 = pw / 2 - m.ext, l = t => add(t, dir(b.aF), 11);
    T.step('La patte de boutonnage', `Depuis le bord de croisure, reviens vers l’intérieur de la largeur de patte : <b>${cm(pw)}</b>. Trace la couture de patte. ${Math.abs(c2) < .06 ? 'Elle est à la même distance du milieu devant que le bord : les boutons seront centrés.' : `Elle tombe à ${cm(Math.abs(pw - m.ext))} du milieu devant, et le bord à ${cm(m.ext)} : les boutons ne seront pas au centre de la patte.`}`, 'La croisure dit de combien les deux devants se superposent. La patte est la bande visible qui porte boutons et boutonnières. Les boutons restent toujours sur le milieu devant : pour les voir au centre de la patte, donne-lui le double de la distance milieu devant – bord.');
    f.fill([i, o, l(o), l(i)]).seg(i, l(i), 'main').dim(add(i, dir(b.aF), 9.6), add(o, dir(b.aF), 9.6), cm(pw), -14);
    return T;
  },
  pied(m, p) {
    const T = Trace(), f = T.fig(), c = COLS.pied(m, p), S = c.S, L = S.L, hf = S.hf, E = strip(S.pts, m.back, 0);
    T.step('La base', `Trace une horizontale <b>AB = ${cm(L)}</b> : ta demi-encolure dos (${nb(m.back)}) plus ta demi-encolure devant (${nb(m.front)}).`, 'La couture du pied et celle du buste sont cousues bord à bord, elles ont donc la même longueur. On travaille sur la moitié, car le col est symétrique.');
    f.seg([0, 0], [L, 0]).pt('A', [0, 0], [-10, 6]).pt('B', [L, 0], [4, 14]).dim([0, 0], [L, 0], cm(L), -20 * -1 * -1);
    f.it.at(-1).o = -22;
    T.step('Le repère d’épaule', `Depuis A, marque <b>E</b> à <b>${cm(m.back)}</b>.`, 'E tombera sur la couture d’épaule. Le dos du cou est presque cylindrique, le devant ne l’est pas : la courbe commencera donc plutôt après E.');
    f.pt('E', [m.back, 0], [0, -12]);
    T.step('Le milieu dos', `En A, monte à angle droit de la hauteur du pied : <b>AC = ${cm(p.h)}</b>.`, 'L’angle droit garantit un bord supérieur sans pointe quand tu déplies la pièce sur le pli du milieu dos.');
    f.seg([0, 0], [0, p.h], 'main').pt('C', [0, p.h], [-10, 0]).sq([0, 0], 0).dim([0, 0], [0, p.h], cm(p.h), -26);
    T.step('La remontée devant', `Au bout de la base, monte de <b>${cm(p.rise)}</b>.`, 'C’est la ligne qui décide de tout. En remontant le devant, tu raccourcis le bord supérieur : la bande devient un morceau de cône et se referme vers le cou.');
    f.seg([L, 0], S.B, 'cons').dim([S.B[0] + .4, 0], [S.B[0] + .4, S.B[1]], cm(p.rise), 18);
    T.step('La couture d’encolure', `Trace la courbe de A à <b>B’</b> : droite jusque vers E, puis montante. Reporte <b>${cm(L)}</b> en mesurant <b>sur la courbe</b>. B’ se place donc un peu avant la verticale de B.`, 'La courbe est concentrée devant, là où le cou part en avant. Sa longueur doit rester celle de l’encolure : on déplace le bout, on n’étire jamais la ligne.');
    f.line(S.pts, 'main').pt('B’', S.B, [10, 4]);
    T.step('La hauteur devant', `En B’, élève une <b>perpendiculaire à la courbe</b> de <b>${cm(hf)}</b>. Place <b>D</b>.`, 'Perpendiculaire à la courbe, pas à la feuille : sinon le bord du pied penche une fois fermé. Quelques millimètres de moins que le dos dégagent le menton.');
    f.seg(S.B, S.D, 'main').pt('D', S.D, [-6, -12]).sq(S.B, at(S.pts, L).a + PI / 2).dim(S.B, S.D, cm(hf), 14);
    T.step('Le bord supérieur', `Relie C à D : perpendiculaire en C, puis parallèle à la couture. Il mesure <b>${cm(S.topL)}</b>, soit <b>${cm(L - S.topL)} de moins</b> que l’encolure.`, 'Voilà le fil rouge : deux bords parallèles dont l’un est du côté creux de la courbe. Le côté creux est plus court, donc le haut du pied se resserre.');
    f.line(S.top, 'main').sq([0, p.h], -PI / 2).dimc(S.top, cm(S.topL), 16);
    T.step('La croisure', `Prolonge la couture de <b>${cm(m.ext)}</b> au-delà de B’ ${p.bout === 0 ? 'et garde l’angle du haut presque carré' : 'et arrondis l’angle du haut'}.${p.nb > 1 ? ` Répartis ${p.nb} boutons sur la hauteur, au milieu devant.` : ''}`, 'Le pied porte le bouton du col. Sa croisure prolonge exactement celle du devant, sinon un décroché apparaît au bord de la patte.');
    f.line(S.cap, 'main').line([S.B, S.cap.at(-1)], 'main').dim(S.B, S.cap.at(-1), cm(m.ext), -16);
    T.step('La pièce', 'Marque le <b>pli au milieu dos</b>, le droit-fil parallèle à AC, les crans en E et en B’. Ajoute 1 cm de marge. Coupe deux fois.', 'Le droit-fil au milieu dos donne la même tenue à gauche et à droite. Les crans sont tes seuls points d’accroche au montage : épaule sur E, milieu devant sur B’.');
    f.fill(S.outline).seg([1.6, .5], [1.6, p.h - .5], 'grain').txt([4.6, p.h * .5 - .15], 'Pli au dos', 's');
    return T;
  },
  plat(m, p) {
    const T = Trace(), f = T.fig(), c0 = COLS.plat(m, p), om = Math.max(0, neckline(m).Tb - c0.T), b = bustPieces(m, om), { n, J } = b, L = n.L, w = p.w, seam = J.seam, B = seam.at(-1), aB = at(seam, L).a, Tq = c0.T, s = c0.s;
    if (c0.over > 8 || p.red < 0) return platDroit(m, p, c0);
    const out = (t, v) => strip(seam, t, -v), edge = range(80, a => out(...c0.F.O(a)));
    T.step('Le dos', 'Pose le patron de dos, milieu dos vertical. Marque <b>A</b> au milieu dos et <b>E</b> à l’encolure-épaule.', 'Un col plat est une copie du haut du buste. Le meilleur outil pour le tracer est donc le buste lui-même.');
    f.fill(b.back, 'bust').line(b.back.concat([b.back[0]]), 'body').pt('A', n.A, [-10, 0]).pt('E', n.E, [-4, -12]).txt([2.6, -12.6], 'Dos');
    T.step('Le devant, avec chevauchement', `Pose le devant épaule contre épaule, E sur E. Puis fais-le pivoter autour de E pour que les bouts d’épaule se <b>chevauchent de ${cm(c0.over)}</b>.`, 'En pivotant, tu refermes l’encolure : sa courbe devient un peu moins prononcée et le futur bord extérieur raccourcit. Trop court pour rester à plat, il soulève le col, et un petit pied se forme. Il cache la couture.');
    f.fill(b.front, 'bust').line(b.front.concat([b.front[0]]), 'body').dim(b.I, b.If, cm(c0.over), 12).txt(add(b.B, dir(b.aF - .75), 13), 'Devant');
    T.step('La couture d’encolure', `Recopie l’encolure de A à <b>B</b> en adoucissant le passage de E. Contrôle : <b>${cm(L)}</b>.`, 'Couture du col et encolure du buste ont ici presque la même forme. C’est la définition d’un col plat : même forme, donc même plan.');
    f.line(seam, 'main').pt('B', B, [-10, -6]).sq(n.A, 0, -PI / 2).dimc(seam, cm(L), -16);
    T.step('La largeur au dos', `En A, descends à angle droit de la largeur du col : <b>AC = ${cm(w)}</b>.`, 'Cette largeur contient tout : le petit pied invisible et le tombant. L’angle droit évite une pointe au milieu dos.');
    f.seg(n.A, out(0, w), 'main').pt('C', out(0, w), [-10, 6]).dim(n.A, out(0, w), cm(w), 18);
    T.step('La même largeur partout', `Reporte <b>${cm(w)}</b> perpendiculairement à la couture, tous les 3 cm environ.`, 'Ces petites perpendiculaires s’écartent comme un éventail. L’éventail ouvert, c’est la longueur en plus du bord extérieur.');
    range(6, t => { const q = lerp(2.6, L - 3.4, t); f.seg(out(q, 0), out(q, w), 'cons'); });
    T.step('Le bord extérieur', `Relie ces repères, puis ${p.bout ? 'arrondis jusqu’à B' : 'dessine la pointe et rejoins B'}. Le bord parallèle mesure <b>${cm(L + w * Tq)}</b> pour ${cm(L)} de couture.`, 'La forme du bout, ronde ou pointue, est du pur style : le tombé ne change pas. En revanche, si tu raccourcis le bord au dos et à l’épaule, tu changes le tombé.');
    f.line(edge, 'main').pt('D', edge[p.bout ? 62 : 80], [10, 10]);
    T.step('La cassure attendue', `Avec ce chevauchement, un pied d’environ <b>${cm(s)}</b> se formera tout seul au milieu dos. Note la cassure en pointillé.`, `Le bord extérieur ne peut se poser que là où le buste a la même longueur que lui. Il remonte jusqu’à cet endroit, et le surplus de tissu devient le pied.`);
    f.line(range(50, t => out(t * L, s * Math.pow(Math.cos(PI / 2 * Math.pow(Math.min(t, .999), 2)), .8))), 'fold');
    const g = T.fig(), fl = q => [q[0], -q[1] - n.depth], sm2 = seam.map(fl), ed = edge.map(fl);
    T.step('La pièce, retournée', 'Relève le tracé et retourne-le : <b>couture en bas, bord extérieur en haut</b>. Pli au milieu dos, droit-fil parallèle, cran en E. Coupe le dessous 2 mm plus petit sur le bord extérieur.', 'C’est l’orientation de tous les tracés suivants. Compare-la avec le pied de col : la courbe est inversée. Le dessous plus petit fait rouler la couture vers l’intérieur.');
    g.fill(sm2.concat(ed.slice().reverse())).line(sm2, 'main').line(ed, 'main').seg(sm2[0], ed[0], 'main').pt('A', sm2[0], [-10, 6]).pt('C', ed[0], [-10, 0]).pt('E', fl(at(seam, m.back).p), [0, 16]).pt('B', sm2.at(-1), [-6, 14]).dimc(sm2, cm(L), -18).seg(add(sm2[0], [1.4, 1]), add(ed[0], [1.4, -1]), 'grain').dim(sm2[0], ed[0], cm(w), -28);
    return T;
  },
  chem(m, p) {
    const T = Trace(), f = T.fig(), c = COLS.chem(m, p), { S, Q, F, Lf, y0 } = c, G = [0, y0], H = [0, y0 + p.f], D = S.D, e = y0 - p.h, D2 = F.end;
    T.step('Le pied de col', `Trace le pied du module 2 : AC = ${cm(p.h)}, remontée ${cm(p.rise)}, croisure ${cm(m.ext)}.`, 'Le pied fait un seul travail : tenir contre le cou. Sa couture remonte, son bord supérieur est plus court.');
    f.fill(S.outline).line(S.base, 'main').line(S.top, 'main').line(S.cap, 'main').seg([0, 0], [0, p.h], 'main').pt('A', [0, 0], [-10, 6]).pt('C', [0, p.h], [-10, 6]).pt('D', D, [12, 8]).txt([9.6, 1.3], 'Pied', 's');
    T.step('La longueur à coudre', `Mesure le bord supérieur du pied de C à D, <b>sans la croisure</b> : <b>${cm(Lf)}</b>.`, 'Le tombant se coud sur ce bord, pas sur l’encolure. Il s’arrête au milieu devant pour que les deux pointes se rejoignent sans se chevaucher.');
    f.dimc(S.top, cm(Lf), -14);
    T.step('L’écart au milieu dos', `Prolonge le milieu dos au-dessus de C de <b>${cm(e)}</b>. Place <b>G</b>.`, `Cet écart additionne deux courbes : la remontée du pied et la descente du tombant (${cm(p.drop)}). Plus il est grand, plus le tombant s’ouvre par rapport au pied.`);
    f.seg([0, p.h], G, 'cons').pt('G', G, [-10, 0]).dim([0, p.h], G, cm(e), 18);
    T.step('La couture du tombant', `Pars de G à angle droit, reste presque droite jusqu’à l’épaule, puis <b>descends</b> vers le devant. Mesure <b>${cm(Lf)}</b> sur la courbe : tu arrives en <b>D’</b>, à hauteur de D.`, `Le pied monte, le tombant descend : courbes inverses. Et le tombant descend davantage (${nb(p.drop)} contre ${nb(p.rise)}), car il doit faire le tour du pied par l’extérieur.`);
    f.line(Q.pts, 'main').pt('D’', D2, [12, -4]).sq(G, 0);
    T.step('La hauteur du tombant', `En G, monte de <b>GH = ${cm(p.f)}</b>. Vérifie qu’il dépasse le pied (${cm(p.h)}) d’au moins 1 cm.`, 'Le tombant fait demi-tour au sommet du pied et redescend. À hauteur égale il s’arrêterait juste sur la couture d’encolure, et elle se verrait au moindre mouvement.');
    f.seg(G, H, 'main').pt('H', H, [-10, 0]).dim(G, H, cm(p.f), -30);
    T.step('La pointe', `En D’, élève une verticale, avance de <b>${cm(p.av)}</b> et trace le bord devant : <b>D’P = ${cm(p.tip)}</b>.`, 'Zone de liberté : longueur et angle de pointe ne changent presque pas le tombé. Vérifie seulement que les deux pointes te plaisent, col fermé.');
    f.seg(D2, [D2[0], F.coin[1]], 'cons').seg(D2, F.coin, p.rond ? 'cons' : 'main').pt('P', F.coin, [6, -8]).dim(D2, F.coin, cm(p.tip), 16);
    T.step('Le bord extérieur', `Relie H à P : angle droit en H, puis une ligne ${p.conv > .1 ? 'légèrement bombée' : p.conv < -.1 ? 'légèrement creuse' : 'douce'} vers la pointe.${p.rond ? ` Arrondis la pointe sur un rayon de <b>${cm(p.rond)}</b>.` : ''} À hauteur constante, ce bord est plus long que la couture du tombant de <b>${cm(p.f * -Q.T)}</b>.`, 'Le tombant est du côté bombé de la courbe, son bord extérieur est donc plus long. C’est ce surplus qui lui permet de passer par-dessus le pied sans le coller.');
    f.line(F.edge, 'main').sq(H, -PI / 2);
    T.step('Les pièces', 'Pli au milieu dos sur les deux pièces, crans en E et au milieu devant. Coupe le <b>dessous de col 2 à 3 mm plus petit</b> sur le bord extérieur et les pointes.', 'Au pli, le dessus fait le tour du dessous : il a besoin d’un trajet un peu plus long. Sans cela, les pointes rebiquent.');
    f.fill(F.outline).txt([9.6, y0 + p.f * .5 - .6], 'Tombant', 's');
    return T;
  },
  ouvert(m, p) {
    const n = neckline(m), T = Trace(), f = T.fig(), c = COLS.ouvert(m, p), { o, F, Q, L } = c, dy = 5, M = q => [q[0] - 17.5, q[1] + dy];
    const yb = o.R[1] - 5, body = [[0, yb], [-19, yb], [-17.6, -13], o.shoulder].concat(o.neck), Qp = o.pos(...c.Qp), lap = c.lap.map(q => o.pos(...q)), Bx = [m.ext, -o.n.D];
    T.step('Le devant et sa croisure', `Relève ton devant : <b>E</b> à l’encolure-épaule, <b>B</b> au milieu devant. Trace la croisure à <b>${cm(m.ext)}</b>.`, 'Ici le devant devient une partie du col : le revers est coupé dedans. On travaille donc sur le patron de buste, pas à côté.');
    f.fill(body, 'bust').line(body.concat([body[0]]), 'body').seg(Bx, [m.ext, yb], 'main').pt('E', o.E, [-8, -10]).pt('B', o.B, [-6, 16]).dim([0, yb + 2], [m.ext, yb + 2], cm(m.ext), -12);
    T.step('Le point de cassure', `Sur le bord de croisure, descends de <b>${cm(p.dep)}</b> sous l’encolure. Place <b>R</b>, au niveau du premier bouton.`, 'Le devant commence à se replier au-dessus du premier bouton fermé. R fixe la profondeur du décolleté.');
    f.pt('R', o.R, [10, 0]).dim(Bx, o.R, cm(p.dep), 14);
    T.step('La place du pied', `Prolonge l’épaule vers le cou de <b>EF = ${cm(.8 * p.s)}</b>, soit 0,8 fois le pied (${cm(p.s)}).`, 'Au pli, le col ne passe pas par E : il est écarté du buste par la hauteur de son pied. Comme le pied penche, on n’en compte que 80 %.');
    f.seg(o.E, o.F, 'main').pt('F', o.F, [6, -8]);
    T.step('La ligne de cassure', 'Relie <b>R à F</b>. C’est le pli du revers.', 'Un tissu ne se replie sans tirer que le long d’une droite. La cassure est donc toujours droite sur le devant.');
    f.line([o.R, add(o.F, o.c, 1)], 'fold');
    T.step('Le petit revers', `Prolonge l’encolure au-delà de B jusqu’à <b>Q</b>, à <b>${cm(p.lapel)}</b> de la cassure, puis redescends vers R.`, 'Replié autour de la cassure, ce triangle devient le revers visible. Son contour est un choix de style. Pour le juger, plie le papier.');
    f.fill([o.B].concat(lap, [o.B])).line([o.B, Qp], 'main').line(lap, 'main').pt('Q', Qp, [8, -6]);
    const G = M([0, 0]);
    T.step('La couture du col', `À côté, trace une ligne de <b>${cm(L)}</b> depuis <b>G</b>, à angle droit du milieu dos. Elle descend de <b>${cm(p.drop)}</b> au bout, en <b>B’</b>.`, `Le col est d’une seule pièce : pied et tombant ensemble. Cette petite descente allonge le bord extérieur de ${cm(c.spread)}, juste de quoi couvrir la couture au dos.`);
    const sm2 = Q.pts.map(M); f.line(sm2, 'main').pt('G', G, [-10, 6]).pt('B’', sm2.at(-1), [10, 6]).sq(G, 0).dimc(sm2, cm(L), -14).seg(G, [sm2.at(-1)[0], G[1]], 'cons').dim([sm2.at(-1)[0], G[1]], sm2.at(-1), cm(p.drop), -14 * -1);
    T.step('La hauteur au dos', `En G, monte de <b>${cm(c.w)}</b> : pied ${cm(p.s)} plus tombant ${cm(p.f)}. Place <b>H</b> et marque la cassure à ${cm(p.s)}.`, 'Même règle que pour la chemise : le tombant dépasse le pied d’au moins 1 cm pour cacher la couture.');
    const H = M([0, c.w]); f.seg(G, H, 'main').pt('H', H, [-10, 0]).dim(G, H, cm(c.w), -26).line(c.fold.map(M), 'fold');
    T.step('Pointe et bord extérieur', `Place la pointe <b>P</b> à <b>${cm(p.tip)}</b> de B’, puis relie H à P, angle droit en H.`, 'Le col et le revers forment ensemble une encoche ouverte. Son dessin est libre ; la couture GB’, elle, ne l’est pas.');
    f.line(F.edge.map(M), 'main').seg(sm2.at(-1), M(F.tip), 'main').pt('P', M(F.coin), [8, -6]).sq(H, -PI / 2);
    T.step('La pièce et la parementure', 'Pli au milieu dos, crans en E et en B. Coupe une <b>parementure</b> devant qui couvre le revers et rejoint l’épaule sur 4 cm.', 'Revers ouvert, on voit l’envers du devant : la parementure devient le côté visible. Coupe-la 2 mm plus grande autour du revers.');
    f.fill(F.outline.map(M)).line(bez(add(o.E, dir(n.sf), -4), [-9, -10], [-7, yb + 9], [-5, yb]), 'fold');
    return T;
  },
  blazer(m, p) {
    const n = neckline(m), T = Trace(), f = T.fig(), c = COLS.blazer(m, p), { o, k } = c, yb = o.R[1] - 5, hip = [-19, yb], worn = q => o.pos(q[0], -q[1]);
    const body = [[0, yb], hip, [-17.6, -13], o.shoulder].concat(o.neck), J = o.pos(...k.J), Qp = o.pos(...k.Q), P = o.pos(...k.P), G = o.pos(...k.G), X = o.pos(...k.X);
    const H0 = o.pos(o.yE + m.back, -o.dE), H = c.seam.at(-1), K = o.fp(o.yCB, 0), M = o.fp(o.yCB, p.f), aCB = at(o.fold, o.yCB).a;
    T.step('Le devant et sa croisure', `Relève ton devant : <b>E</b>, <b>B</b>, et la croisure à <b>${cm(m.ext)}</b>. Pour une veste, élargis d’abord l’encolure de 0,5 à 1 cm.`, 'Le revers est un morceau du devant replié. Le col s’y raccorde : tout se trace donc sur le même papier. L’élargissement loge la chemise et l’épaisseur du tissu.');
    f.fill(body, 'bust').line(body.concat([body[0]]), 'body').seg([m.ext, -o.n.D], [m.ext, yb], 'main').pt('E', o.E, [-8, -10]).pt('B', o.B, [-10, 10]).dim([0, yb + 1.5], [m.ext, yb + 1.5], cm(m.ext), -12);
    T.step('Le point de cassure', `Sur le bord de croisure, place <b>R</b> à <b>${cm(p.dep)}</b> sous l’encolure, 1 cm environ au-dessus du premier bouton.`, 'R est l’endroit où le bord cesse d’être à plat et commence à se replier. Plus il est bas, plus le revers est long.');
    f.pt('R', o.R, [10, 0]);
    T.step('La place du pied', `Prolonge l’épaule de <b>EF = ${cm(.8 * p.s)}</b>, soit 0,8 fois le pied (${cm(p.s)}).`, 'Le pli du col passe à côté du cou, pas sur la couture. F est ce point de passage, vu à plat.');
    f.seg(o.E, o.F, 'main').pt('F', o.F, [8, 6]);
    T.step('La ligne de cassure', 'Trace la droite <b>R–F</b> et prolonge-la vers le haut.', 'Le revers pivote autour de cette ligne comme une porte autour de ses gonds : elle est forcément droite.');
    f.line([o.R, o.pos(o.yE + m.back + 1.5, 0)], 'fold');
    T.step('Dessine le revers comme tu veux le voir', `Dessine <b>sur le buste</b> : l’anglaise, le cran, et un revers large de <b>${cm(p.lapel)}</b> mesuré perpendiculairement à la cassure.`, 'Le côté gauche de la cassure, c’est le veston porté. Dessiner ici, c’est dessiner sur la photo : aucune traduction à faire, juste tes proportions.');
    f.line([k.X, k.J, k.Q].map(worn), 'style').line(k.lap.map(worn), 'style').line([k.J, k.P].map(worn), 'style').line(k.outer.filter(q => q[0] < o.yE + 1).map(worn), 'style').dim(worn([k.Q[0], 0]), worn(k.Q), cm(p.lapel), 14);
    T.step('Retourne-le en miroir', 'Plie le papier sur la cassure et décalque. Tu obtiens <b>Q</b> (pointe du revers), <b>J</b> (fond du cran) et le bord du revers.', 'Ce qui est porté replié se coupe déplié. Le miroir par rapport à la cassure est la seule opération nécessaire.');
    f.line(c.lap, 'main').line([X, J, Qp], 'main').pt('Q', Qp, [8, -4]).pt('J', J, [4, 16]);
    T.step('L’encolure de la veste', `Trace par E une <b>parallèle à la cassure</b>, puis prolonge l’anglaise jusqu’à elle : <b>G</b>. La nouvelle encolure devant est E–G–J, soit <b>${cm(plen(c.seamF))}</b>.`, 'L’espace entre la parallèle et la cassure est la place du pied sur le devant. L’anglaise est la couture qui réunit le revers et le col.');
    f.line(c.seamF, 'main').pt('G', G, [-10, 8]);
    T.step('Reporte l’encolure dos', `Sur la parallèle, au-dessus de E, reporte ta demi-encolure dos : <b>EH = ${cm(m.back)}</b>.`, 'Le col continue derrière le cou jusqu’au milieu dos. Pour l’instant il monte tout droit : son bord extérieur est aussi court que sa couture.');
    f.seg(o.E, H0, 'cons').pt('H', H0, [10, 8]).dim(o.E, H0, cm(m.back), -14);
    T.step('Incline la partie dos', `Fais pivoter EH autour de E, vers l’épaule, de <b>${nb(p.tilt)}°</b> : H se déplace de <b>${cm(c.pivot)}</b> et devient <b>H’</b>.`, `C’est la ligne clé du blazer. En s’inclinant, le col ouvre son côté extérieur en éventail : le bord gagne ${cm(c.spread)}, la longueur qu’il faut pour descendre plus bas que la couture et se poser sur les épaules.`);
    f.line(c.seam, 'main').pt('H’', H, [-10, -6]).dim(H0, H, cm(c.pivot), 14);
    T.step('Le milieu dos du col', `En H’, trace une perpendiculaire vers la droite : <b>pied ${cm(p.s)}</b> jusqu’à K, puis <b>tombant ${cm(p.f)}</b> jusqu’à <b>M</b>.`, 'Le tombant dépasse le pied pour cacher la couture. K est sur la cassure, qui se poursuit en courbe douce jusqu’au revers.');
    f.line([H, K, M], 'main').pt('K', K, [2, -12]).pt('M', M, [10, 0]).sq(H, aCB - PI / 2, aCB - PI).line(o.foldTo(o.yE, o.yCB), 'fold');
    T.step('Bord extérieur et cran', `Trace le bord depuis M, à angle droit, jusqu’à <b>P</b>. Le côté du cran <b>JP = ${cm(p.cran)}</b>.`, 'La forme du cran est du style. La longueur du bord entre M et l’épaule, non : elle vient de l’inclinaison.');
    f.line(c.outer, 'main').line([J, P], 'main').pt('P', P, [8, 0]).sq(M, aCB + PI / 2, aCB + PI);
    T.step('Le dessous de col et la parementure', 'Relève le col H’–E–G–J–P–M : c’est le <b>dessous</b>, coupé en biais avec couture au milieu dos, 3 mm plus petit. Le dessus se coupe au pli. La <b>parementure</b> reprend le revers et rejoint l’épaule.', 'Le biais permet au dessous de tourner autour du cou sans plis. Plus petit, il tire les coutures vers l’intérieur et empêche les pointes de rebiquer.');
    f.fill(c.collarOutline).fill([X, J, Qp].concat(c.lap)).line(bez(add(o.E, dir(n.sf), -4), [-9.5, -12], [-8, yb + 10], [-6, yb]), 'fold').txt(o.fp(o.yE + 4, 1.4), 'Col', 's');
    return T;
  },
  chale(m, p) {
    const n = neckline(m), T = Trace(), f = T.fig(), c = COLS.chale(m, p), { o, k } = c, yb = o.R[1] - 5, worn = q => o.pos(q[0], -q[1]), body = [[0, yb], [-19, yb], [-17.6, -13], o.shoulder].concat(o.neck);
    const H0 = o.pos(o.yE + m.back, -o.dE), H = c.seam.at(-1), K = o.fp(o.yCB, 0), M = o.fp(o.yCB, p.f), aCB = at(o.fold, o.yCB).a;
    T.step('La même base que le blazer', `Croisure <b>${cm(m.ext)}</b>, point de cassure <b>R</b> à ${cm(p.dep)}, <b>EF = ${cm(.8 * p.s)}</b>, puis la cassure R–F.`, 'Le châle et le blazer se replient de la même façon, sur la même ligne. Ils ne diffèrent que par ce qu’on dessine autour.');
    f.fill(body, 'bust').line(body.concat([body[0]]), 'body').seg([m.ext, -o.n.D], [m.ext, yb], 'main').pt('E', o.E, [-8, -10]).pt('R', o.R, [10, 0]).pt('F', o.F, [8, 6]).seg(o.E, o.F, 'main').line([o.R, o.pos(o.yE + m.back + 1.5, 0)], 'fold');
    T.step('Reporte l’encolure dos', `Parallèle à la cassure par E, puis <b>EH = ${cm(m.back)}</b> vers le haut.`, 'Le col va faire le tour du cou par derrière. Il lui faut exactement la longueur de ton encolure dos.');
    f.seg(o.E, H0, 'cons').pt('H', H0, [10, 8]).dim(o.E, H0, cm(m.back), -14);
    T.step('Incline la partie dos', `Pivote autour de E de <b>${nb(p.tilt)}°</b>, soit <b>HH’ = ${cm(c.pivot)}</b>.`, 'Même raison que pour le blazer : l’inclinaison allonge le bord extérieur. Le châle n’a pas de cran pour se détendre, la justesse compte donc encore plus.');
    f.line(c.seam, 'main').pt('H’', H, [-10, -6]).dim(H0, H, cm(c.pivot), 14);
    T.step('Le milieu dos', `Perpendiculaire en H’ : pied <b>${cm(p.s)}</b> jusqu’à K, tombant <b>${cm(p.f)}</b> jusqu’à <b>M</b>.`, 'Cette ligne sera une vraie couture. Les deux moitiés du col se rejoignent ici, derrière le cou.');
    f.line([H, K, M], 'main').pt('K', K, [2, -12]).pt('M', M, [10, 0]).sq(H, aCB - PI / 2, aCB - PI).line(o.foldTo(o.yE, o.yCB), 'fold');
    T.step('Dessine le châle porté', `Sur le buste, dessine une seule courbe de l’épaule jusqu’à R. Largeur maximale : <b>${cm(p.W)}</b>, perpendiculaire à la cassure.`, 'Pas de cran, pas de pointe : toute l’élégance tient à cette courbe. Elle peut être étroite, ventrue ou presque droite sans rien changer au tombé.');
    f.line(k.outer.filter(q => q[0] < o.yE + 1).map(worn), 'style'); const yM = o.yE * .52; f.dim(worn([yM, 0]), worn([yM, p.W]), cm(p.W), 14);
    T.step('Le bord en une seule ligne', 'Reporte la courbe en miroir, puis relie-la d’un trait à <b>M</b>, avec un angle droit au milieu dos.', 'Un angle droit en M évite un bec derrière le cou, car la ligne se prolonge en miroir de l’autre côté de la couture.');
    f.line(c.outer, 'main').sq(M, aCB + PI / 2, aCB + PI);
    T.step('L’angle en E', 'Le devant et le col forment une seule pièce : épaule, puis E, puis H’. Renforce l’angle rentrant en <b>E</b> et cranteles marges jusqu’à lui.'.replace('cranteles', 'crante les'), 'En E, le tissu passe de la couture d’épaule à l’encolure dos. Sans cran, les marges tirent et un pli part vers la poitrine.');
    const piece = [[m.ext, yb], [-19, yb], [-17.6, -13], o.shoulder, o.E].concat(c.seam, [M], c.outer); f.fill(piece).line([o.shoulder, o.E], 'main');
    T.step('La parementure', 'Trace la <b>parementure</b> : elle reprend tout le bord, du milieu dos au bas, et descend à 6 ou 7 cm du bord. Coupe-la 3 mm plus grande autour du col.', 'Une fois replié, c’est elle qu’on voit. Elle remplace le dessus de col et le revers d’un seul tenant, sans anglaise visible : c’est la signature du châle.');
    f.line(bez(add(o.E, dir(n.sf), -4), [-9.5, -12], [-8, yb + 10], [-5.5, yb]), 'fold');
    T.step('La couture au milieu dos', 'Ajoute la marge en <b>H’M</b> et marque le droit-fil sur le devant, parallèle au milieu devant.', 'Impossible de couper le châle au pli : la pièce contient le devant entier, et le milieu dos du col n’est pas parallèle au milieu devant. La couture est donc obligatoire.');
    f.line([H, M], 'main').seg([-13, yb + 3], [-13, -14], 'grain').txt([-13, yb + 1.6], 'Droit-fil', 's');
    return T;
  }
};
