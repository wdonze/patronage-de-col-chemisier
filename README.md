# Patronage des cols

Formation et atelier en français : neuf modules pour comprendre et tracer un col à partir d'un patron de buste, puis une bibliothèque, un atelier paramétrique, l'export à taille réelle, le montage et les projets enregistrés.
Page statique, sans build : ouvrir `index.html` (three.js et les polices viennent d'un CDN).

- `js/geo.js` : géométrie à plat. Une couture est une courbure intégrée, sa longueur est donc exacte.
- `js/view3d.js` : buste, encolure et cols en volume.
- `js/cols.js` : une fonction par famille de col ; mêmes paramètres pour le tracé et la 3D.
- `js/traces.js` : tracés pas à pas. `js/fig.js` : dessin SVG coté.
- `js/modules.js` : textes, réglages, diagnostics, défis. `js/app.js` : état, cours, mesures.
- `js/pieces.js` : pièces (bords nommés, marges, crans, droit-fil), contrôles avant export, plan de coupe.
- `js/pdf.js` : PDF vectoriel A4, A3, A0 et SVG en millimètres.
- `js/modeles.js` : réglages, bornes, matières, modèles. `js/montage.js` : couture. `js/espaces.js` : bibliothèque, atelier, couture, projets.

- `js/feedback.js` : bouton de feedback. Notes dans la collection privée `feedback` de l'artifact (capacité `db`, lecture et écriture réservées au propriétaire), avec boîte d'envoi locale `cols-fb`.

État unique : `st.p[famille]` sert au tracé, au laboratoire, à l'atelier, aux pièces et aux exports.
La croisure place le bord du devant. La largeur de patte est une variable distincte, mesurée depuis ce bord.

## Tests

- `node tests/geometrie.js` : longueurs, marges, bornes, exports, plans de coupe.
- `node tests/feedback.js` : notes, liste commune, panne, export.
- `node tests/page.js` : parcours dans un navigateur (Playwright ; `THREE_JS=/chemin/three.min.js` hors ligne).

## Modèle

- Inclinaison d'une bande : sin(angle) = courbure de la couture à plat / courbure de l'encolure (cône développable).
- Col fermé d'une pièce : le pied se place là où le bord extérieur a la longueur du buste, `pied = largeur/2 × (1 − tan φ / tan ψ)`.
- Tombant sur pied, col ouvert, blazer, châle : surplus nécessaire au bord extérieur ≈ `0,8 × (tombant − pied) + 0,2 cm` par demi-col.
  Ces deux coefficients sont un calage empirique choisi pour retrouver des ordres de grandeur usuels, pas une loi.
- Tombé : chaque fil a une courbure maximale selon la matière et contourne le corps sans le suivre. Raideurs estimées, non mesurées.
- Mannequin : cou, épaules et poitrine réglables ; sans valeur, le cou est déduit de l'encolure.
- Non simulés : épaisseur du tissu en 3D, élasticité, poids, col déboutonné, cravate.
- Pas encore proposés : col cassé, fraise, lavallière, marin, amovible, asymétrique ; import d'encolure SVG/DXF ; export DXF.
- Une toile reste nécessaire.
