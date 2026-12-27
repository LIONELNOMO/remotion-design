# Ascensia Digital — pack UHD

## Fichiers à utiliser

Dans `exports/` :
- `flyer-01-geometrique-UHD.png` : vertical, 2880 × 3840 px.
- `flyer-02-accompagnement-UHD.png` : carré, 3840 × 3840 px.
- `flyer-03-solutions-UHD.png` : carré, 3840 × 3840 px.
- `carte-visite-recto-UHD.png` et `carte-visite-verso-UHD.png` : 3840 × 2347 px chacun.
- `ascensia-digital-3-flyers.pdf` : les trois flyers, avec texte vectoriel.
- `ascensia-digital-carte-90x55mm.pdf` : deux faces, pages au format 90 × 55 mm.
- `apercu-collection.png` : vue d'ensemble de la collection, pas un fichier à imprimer.

Les PDF sont en RVB et au format fini, sans fond perdu ni repères de coupe. Pour un tirage professionnel, l'imprimeur devra appliquer ses paramètres de couleur et de fond perdu.

## Modifications demandées

Le site **ascencia-digital.online** apparaît sur les trois flyers et les deux faces de la carte, exactement avec le c donné par le client. L'e-mail conserve son orthographe avec s : **direction@ascensia-digital.online**.

Les trois flyers mentionnent les **formations TIC sur mesure, pour vous et vos employés**. La carte indique les formations TIC en entreprise et pour les équipes.

Téléphone : +237 699 598 514. Localisation : Yaoundé, Cameroun.

## Sources modifiables

Ouvrir un fichier dans `sources/` pour voir la composition HTML autonome. Les photos et les polices y sont intégrées : aucune connexion n'est nécessaire. Les textes, couleurs, formes et positions restent modifiables en HTML/CSS. Les portraits originaux et le logo sont également conservés séparément dans `assets/`.

`design.mjs` contient les textes et les mises en page centralisés. Pour régénérer dans le projet Streamgates :

```powershell
node branding/ascensia-digital/campaign-uhd/render.mjs preview
node branding/ascensia-digital/campaign-uhd/render.mjs final
python branding/ascensia-digital/campaign-uhd/print-pdf.py
node branding/ascensia-digital/campaign-uhd/gallery.mjs
```

La génération réutilise Playwright installé dans le projet et Chrome local. `print-pdf.py` utilise PyMuPDF. Les cinq HTML autonomes se consultent indépendamment de ces outils.

## Assets et résolution

Les trois personnages sont des illustrations photographiques générées pour cette campagne, pas des portraits de vrais employés ou clients. Les prompts sont conservés dans `ASSET-PROMPTS.md`.

Les dimensions UHD indiquent la taille réelle des compositions exportées. Les textes et formes sont calculés à cette résolution ; les photos et le logo restent des images raster mises à l'échelle depuis leurs originaux.

Les polices Outfit et Work Sans et leurs licences OFL sont incluses. Voir `CREDITS.md` pour les sources et outils.
