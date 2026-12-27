# Un cadeau pour toi · Spot de Noël

[Voir le MP4](../../studio/out/noel/Noel-Netflix.mp4) · [Version sous-titrée](../../studio/out/noel/Noel-Netflix-Sous-titres.mp4) · [Sous-titres SRT](../../studio/out/noel/Noel-Netflix.fr.srt) · [Remotion Studio](http://localhost:3001/Noel-Netflix)

La voix de Jessica annonce **2 000 FCFA par mois**. La dernière scène invite à écrire au **699 598 514**. Ces informations proviennent du vendeur. La composition s’appelle `Noel-Netflix`. Les deux vidéos durent 32 secondes en 1920 × 1080, à 30 images par seconde.

## Direction artistique

Le ruban du paquet rouge entraîne les changements de décor. Les portraits passent de gauche à droite à mesure que la voix invite la personne qui offre un cadeau à en recevoir un à son tour. La télécommande allume le téléviseur, le pop-corn saute, puis les affiches tournent autour du mot Netflix. Une pellicule réunit les trois manières de passer la soirée. La boîte s’ouvre, laisse apparaître une carte et cède la place au numéro.

La première référence a inspiré la rotation des objets autour du texte. La seconde a inspiré les portraits détourés et les passages de ruban. Les images des spots de référence restent hors du montage.

## Matériel et montage

Les [24 visuels originaux](../../studio/public/noel/) sont répartis sur cinq planches PNG. Le code découpe les éléments au moment du rendu.

| Fichier | Contenu |
| --- | --- |
| noel.png | Cadeau sous le sapin en ouverture |
| objets.png | Neuf accessoires, dont la boîte et son couvercle séparés |
| portraits.png | Quatre portraits détourés |
| soirees.png | Salon, famille, amis et soirée en solo |
| cinema.png | Six affiches fictives créées pour illustrer l’ambiance cinéma |

Le [découpage](../../studio/src/films/noel/BEATS.md), le [brief](../../studio/src/films/noel/BRIEF.md) et les [crédits](../../studio/src/films/noel/CREDITS.md) accompagnent les sources. Les [images clés](../../studio/out/noel/Montage.jpg) et les [raccords](../../studio/out/noel/Raccords.jpg) permettent de revoir le montage sans lancer la vidéo.

La voix originale se trouve dans `references/Noel-Jessica.mp3`. Elle démarre à 0,35 s. La [musique et les bruitages](../../scripts/noel-audio.mjs) sont synthétisés localement. Le volume de la musique baisse sous les phrases. `noel.wav` contient l’habillage sonore et `mix.wav` contient le mixage stéréo avec la voix.

## Vérifications

Les deux MP4 contiennent 960 images H.264 et 32 secondes d’audio AAC. Le mixage stéréo du premier export mesure −14,3 LUFS intégrés, avec une crête vraie de −2,1 dB. La compilation TypeScript passe. Les images extraites de la version sous-titrée confirment que la ligne de texte reste sous le tarif et le contact.

Motionmaxxing signale une fin peu mobile de six secondes. Ce choix laisse le temps de recopier le numéro pendant les derniers mots de Jessica. « Écris-nous » devient « Joyeux Noël ! » et les décorations continuent à bouger. Le contrôle des raccords s’appuie sur les planches, car la détection automatique des coupes repère mal les passages de ruban.

## Reprendre le projet

Modifier les textes, les mouvements et la constante `contact` dans [draw.ts](../../studio/src/films/noel/draw.ts). La [composition Remotion](../../studio/src/films/noel/Film.tsx) et le [rendu local](../../scripts/noel.mjs) utilisent cette même fonction de dessin. L’export s’appuie sur Canvas et FFmpeg pour éviter de lancer plusieurs navigateurs sur ce poste. Remotion affiche la version sans sous-titres. Les 16 répliques sont éditables dans [captions.json](../../studio/src/films/noel/captions.json). Le [script de sous-titrage](../../scripts/noel-titres.mjs) crée le SRT et la copie avec texte incrusté.

Depuis le dossier Streamgates, rouvrir le serveur uniquement s’il est arrêté.

```powershell
node sg.mjs studio --no-open --force-new --port=3001
```

Dans une autre fenêtre PowerShell, les commandes suivantes régénèrent le son, les planches, la vidéo et sa version sous-titrée. Elles remplacent les exports correspondants. Les polices utilisées sur ce poste sont Georgia, Impact, Franklin Gothic Heavy et Segoe UI.

```powershell
New-Item -ItemType Directory -Force .cache/noel
node scripts/noel-audio.mjs
npm.cmd --prefix studio run check
node scripts/noel.mjs --test
node scripts/noel.mjs
node scripts/noel-titres.mjs
node sg.mjs look studio/out/noel/Noel-Netflix.mp4 --out .cache/noel/controle --frames 16 --expect 32 --expect-audio
```

Avant de modifier l’offre, mettre à jour les deux apparitions du tarif, la voix et les sous-titres. Les affiches servent d’illustrations et ne décrivent pas le catalogue Netflix.
