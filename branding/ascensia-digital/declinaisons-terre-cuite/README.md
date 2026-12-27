# Déclinaisons Ascensia Digital

Deux flyers et une carte recto verso reprennent les références fournies. Le logo choisi utilise les aplats cacao `#38251F` et terre cuite `#C75C3C`. Les textes, les pictogrammes et les formes sont éditables dans `index.html` et `styles.css`.

## Prévisualisation

Ouvrir `index.html?format=portrait`, `index.html?format=square`, `index.html?format=card` ou `index.html?format=contact` dans Chrome. Depuis le dossier, `node build.mjs preview` crée les aperçus dans `previews`. `node build.mjs final` produit les PNG haute définition et les PDF dans `exports`. Le script utilise Chrome, Playwright du projet et Python avec PyMuPDF.

Les PDF sont en RVB, sans fond perdu. Les formats de coupe choisis sont 210 × 280 mm, 210 × 210 mm et 90 × 50 mm. Pour une impression à bords perdus, demander à l’imprimeur ses spécifications et convertir selon son profil.

## Visuels et typographies

Le logo transparent provient de la palette sélectionnée. La conseillère est issue des visuels Ascensia précédents. Le portrait de l’entrepreneure a été adapté par l’outil de génération d’images intégré pour remplacer le pull turquoise par un pull terre cuite, en conservant le sujet et l’ordinateur. Le PNG détouré est conservé dans `assets`.

Consigne de génération intégrée, avec `entrepreneure.png` comme référence et fond transparent activé

> Edit the provided cutout photograph only. Preserve exactly this smiling African woman entrepreneur, her face, braided hair, jewelry, pose, laptop and desk, lighting, framing, and authentic photo quality. Change only the turquoise knitted sweater to a warm matte terracotta burnt clay color close to #C75C3C, natural realistic knit texture and shading. Keep the original transparent background, genuine alpha PNG. No text, no logo, no extra objects. Do not alter skin or laptop.

Outfit et Work Sans sont distribuées sous licence OFL. Les licences sont dans `assets`.
