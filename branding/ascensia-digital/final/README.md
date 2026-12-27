# Ascensia Digital — logo sans fond

Fichier : `ascensia-digital-logo-transparent-v1.png`.
Format : PNG RGBA, **2172 × 724 pixels**.
Direction choisie : symbole A bleu nuit et turquoise, nom Ascensia et descripteur DIGITAL.

## Utilisation
Le PNG conserve la transparence ; importer directement ce fichier dans le document, le site ou l'outil de création.
Le bleu nuit se lit particulièrement bien sur fond clair. Préserver les proportions lors du redimensionnement.

## Préparation
Édition de la planche approuvée avec l'outil de génération d'images intégré image_gen, option `transparent_background: true`.
La grande signature horizontale a été isolée, sans les trois panneaux de présentation.
Référence conservée dans `../design-demos/01-ascension-accompagnee.png`.
Prompt modifiable : `../PROMPT-FINAL-TRANSPARENT.md`.
Le livrable est une image raster ; ce dossier ne contient pas de tracé SVG.

## Vérification
- Image examinée visuellement : silhouette de la piste 01, texte Ascensia / DIGITAL, absence des panneaux inférieurs.
- Format 32 bits ARGB confirmé par lecture du fichier.
- 1 184 448 pixels entièrement transparents ; alpha nul aux quatre coins et dans les espaces intérieurs échantillonnés.
- Alpha des aplats majoritairement 252 à 254 sur 255 ; le fichier généré ne constitue pas un master vectoriel en aplats normalisés.
- Original de génération conservé ; les propositions initiales ne sont pas remplacées.

