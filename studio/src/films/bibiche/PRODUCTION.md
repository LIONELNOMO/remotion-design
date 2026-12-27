# Bibiche Spicies · film publicitaire

## Version avec la voix de Jessica

[MP4 avec voix](../../../out/bibiche/voix/Bibiche-Spicies.mp4) · [Sous-titres synchronisés](../../../out/bibiche/voix/Bibiche-Spicies.srt)

La voix fournie commence après une amorce musicale de 0,5 seconde. Sa vitesse est inchangée. Le calage des 12 sous-titres reprend le texte entendu et les pauses mesurées avec FFmpeg. La marque apparaît à l’écran quand Jessica dit « Chez nous ». Après le dernier mot, la musique remonte et la commande reste affichée.

Les scènes démarrent aux images 0, 105, 194, 253, 330 et 412. La commande apparaît à l’image 490. Pour reproduire ce montage depuis la racine, lancer `node scripts/bibiche-mix.mjs` puis `node scripts/bibiche.mjs`. Le MP3 est conservé dans `references/Jessica.mp3`. Le sous-dossier `voix` contient les nouveaux exports. Les notes suivantes décrivent la première version.

## Version instrumentale initiale
[Film livré](../../../out/bibiche/Bibiche-Spicies-20s.mp4) · [Sous-titres](../../../out/bibiche/Bibiche-Spicies.srt) · [Planche](../../../out/bibiche/plans.jpg)

La référence horizontale a été échantillonnée à deux images par seconde avec Reanimate. Le film conserve l’idée de l’orbite d’ouverture. Les 17 visuels sont répartis sur trois planches transparentes dans studio/public/bibiche. Ils illustrent les produits et une proposition de mascotte. Les compositions et portions sont à confirmer auprès de la cliente. Aucun numéro, tarif ou lieu fourni. Commande par message.

Le fichier draw.ts pilote les mouvements, les couleurs, les textes et les repères de sous-titres. Remotion Studio permet de prévisualiser la composition Bibiche-Spicies. Les éléments dessinés sur le canevas se modifient dans le code. Le rendu local utilise le même dessin avec Canvas et FFmpeg.

Depuis la racine, relancer la musique avec `node scripts/bibiche-audio.mjs`, contrôler les images avec `node scripts/bibiche.mjs --test`, puis exporter une version de travail avec `node scripts/bibiche.mjs`. Cette commande réécrit le fichier de travail Bibiche-Spicies.mp4 et le SRT. Le fichier livré porte le suffixe -20s.

Le contrôle Motionmaxxing a confirmé la continuité de l’image et du son. La première version atteignait −0,7 dB en crête vraie. Après ajustement et réencodage de l’audio, la version livrée atteint −1,9 dB et −16,3 LUFS. FFprobe confirme 600 images à 30 i/s en 1920 × 1080, vidéo H.264 et audio AAC de 20 secondes.
