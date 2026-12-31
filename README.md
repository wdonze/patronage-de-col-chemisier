# Patronage des cols

Formation interactive en français : neuf modules pour comprendre et tracer un col à partir d'un patron de buste.
Page statique, sans build : ouvrir `index.html` (three.js et les polices viennent d'un CDN).

- `js/geo.js` : géométrie à plat. Une couture est une courbure intégrée, sa longueur est donc exacte.
- `js/view3d.js` : buste, encolure et cols en volume.
- `js/cols.js` : une fonction par famille de col ; mêmes paramètres pour le tracé et la 3D.
- `js/traces.js` : tracés pas à pas. `js/fig.js` : dessin SVG coté.
- `js/modules.js` : textes, réglages, diagnostics, défis. `js/app.js` : interface.

## Modèle

- Inclinaison d'une bande : sin(angle) = courbure de la couture à plat / courbure de l'encolure (cône développable).
- Col fermé d'une pièce : le pied se place là où le bord extérieur a la longueur du buste, `pied = largeur/2 × (1 − tan φ / tan ψ)`.
- Tombant sur pied, col ouvert, blazer, châle : surplus nécessaire au bord extérieur ≈ `0,8 × (tombant − pied) + 0,2 cm` par demi-col.
  Ces deux coefficients sont un calage empirique choisi pour retrouver des ordres de grandeur usuels, pas une loi.
- Non simulés : épaisseur, élasticité, poids. Une toile reste nécessaire.
