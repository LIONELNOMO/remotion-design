# Streamgates · journal d’installation

Le 15 décembre 2026, le dossier de travail `C:\Users\user\Desktop\streamgates` était vide. J’ai choisi une installation locale pour conserver les réglages des autres projets. Pour transmettre le travail à une autre IA, lui donner [AGENTS.md](AGENTS.md).

## Voir le rendu

Double-cliquer sur [Studio.cmd](Studio.cmd) depuis l’Explorateur Windows. Dans Remotion Studio, sélectionner **main** (ou **Principal** si Edge traduit l’interface) et appuyer sur **Espace**. Les autres compositions `library-*` montrent les exemples Cinetic. Garder la fenêtre de commande ouverte pendant le travail.

Le serveur de la première séance a été vérifié sur [localhost:3001/main](http://localhost:3001/main). Lors d’une relance, suivre l’adresse affichée dans la fenêtre de commande si le port change. Pour quitter, utiliser Ctrl+C dans le terminal qui héberge le serveur.

J’ai remplacé le texte d’attente de Cinetic par une [démo Streamgates](studio/src/films/main/Film.tsx) de 5 secondes en 1920 × 1080, à 30 images/s, sans son. Le titre est modifiable dans Studio. Les portes sont calculées en SVG dans le code. Le [brief](studio/src/films/main/BRIEF.md), le [découpage](studio/src/films/main/BEATS.md) et les [crédits](studio/src/films/main/CREDITS.md) servent d’exemples pour les prochains projets.

## Outils retenus

J’ai retrouvé les cinq outils dans [la liste de motion design d’Artem Novitckii](https://novitckii.com/resources/claude-motion-designer/), dans le même ordre que dans la demande. Les trois premiers sont des skills et les deux derniers des bibliothèques Python.

| Outil | Usage | Emplacement |
| --- | --- | --- |
| [Cinetic](https://github.com/Leonxlnx/cinetic/tree/95252313ff821e8c450455e13bdf013acb557369/skills/cinetic) | Concevoir les plans et animer avec Remotion | [Skill et kit](.agents/skills/cinetic/SKILL.md) |
| [Reanimate](https://github.com/NiazMorshed2007/reanimate/tree/3f7a55a2986a84ca2173e86ee9127eefe31d046d/skills/reanimate) | Mesurer le mouvement dans une référence et comparer des images | [Skill et scripts](.agents/skills/reanimate/SKILL.md) |
| [Motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing/tree/8c8ec0f2a6f6c9a0da15cd24f7b1298ab298368c) | Travailler la direction artistique, les accélérations, les raccords et vérifier les exports | [Skill et scripts](.agents/skills/motionmaxxing/SKILL.md) |
| [librosa](https://github.com/librosa/librosa) | Extraire la pulsation et les attaques musicales | `.venv` |
| [WhisperX](https://github.com/m-bain/whisperX) | Transcrire une voix et dater les mots pour les sous-titres | `.venv` |

## Opérations

1. J’ai vérifié les outils présents sur Windows x64. Node.js 24.19.0, npm 11.17.0, Python 3.12.10, Git et Google Chrome étaient déjà disponibles. Le PC dispose d’un Intel Core i3 et d’une puce graphique Intel UHD. Le profil audio choisi est CPU, avec calcul en int8.
2. J’ai installé les trois skills avec l’installateur de Codex dans `.agents/skills/`. Les liens du tableau pointent vers les révisions GitHub exactes. Les licences et le fichier NOTICE de Motionmaxxing restent avec les sources.
3. J’ai créé `.venv` avec `python -m venv .venv` et lancé l’installation des bibliothèques audio depuis PyPI.
4. J’ai installé [FFmpeg 7.1.1 Shared](https://github.com/GyanD/codexffmpeg/releases/tag/7.1.1) et FFprobe dans `.tools`. L’empreinte SHA-256 de l’archive correspond au [manifeste Microsoft](https://github.com/microsoft/winget-pkgs/blob/master/manifests/g/Gyan/FFmpeg/Shared/7.1.1/Gyan.FFmpeg.Shared.installer.yaml). La version partagée fournit les DLL utiles à TorchCodec.
5. J’ai généré le projet [studio](studio/) avec le script `new-film.mjs` de Cinetic, puis repris son fichier `package-lock.json` pour fixer les versions.
6. J’ai installé Remotion et son CLI 4.0.545, React 19.3.1 et TypeScript 5.9.3 via `npm.cmd ci --prefix studio --no-fund --no-audit`. Les [skills Remotion](https://github.com/remotion-dev/skills) étaient déjà disponibles dans Codex.
7. J’ai installé Bun 1.4.5 dans `.tools` et les dépendances de Reanimate avec son fichier `bun.lock`, dont Playwright 1.64.1. J’ai raccourci sa description dans `SKILL.md` pour la détection par Codex. J’ai adapté `lib.ts` à `FFMPEG_PATH` et `capture.ts` et `sheet.ts` à `CHROME_PATH`. Conserver ces changements lors d’une mise à jour des skills.
8. J’ai ajouté [sg.mjs](sg.mjs) pour appliquer les chemins des outils à la commande en cours uniquement. Il utilise un seul processus de rendu Cinetic à la fois. Les dépendances du système et le PATH permanent restent inchangés.
9. Dans `motionmaxxing/scripts/look.py`, j’ai ajouté la police Windows Consolas pour les horodatages. J’ai testé cette adaptation sur une [planche de contrôle](.cache/test/look-win/sheet.jpg).

## Commandes utiles

Dans PowerShell, se placer dans `C:\Users\user\Desktop\streamgates`. L’activation manuelle de Python est facultative. Les exemples avec `musique.wav`, `voix.wav`, `reference.mp4` et `film.mp4` supposent d’indiquer les fichiers réels du projet.

| Action | Commande depuis la racine |
| --- | --- |
| Démarrer Remotion avec ouverture du navigateur | `node sg.mjs studio` |
| Vérifier le code TypeScript | `npm.cmd --prefix studio run check` |
| Parcourir les transitions Cinetic | `node sg.mjs cinetic library --category turn` |
| Examiner la composition principale sur une planche | `node sg.mjs cinetic sheet` |
| Analyser la musique | `node sg.mjs rythme musique.wav --fps 30` |
| Transcrire en français et aligner les mots | `node sg.mjs voix voix.wav` |
| Découper une référence en images | `node sg.mjs reanimate frames --in reference.mp4 --out .cache/ref-01 --fps 12` |
| Faire une planche à partir de ces images | `node sg.mjs reanimate sheet filmstrip --frames .cache/ref-01 --out .cache/planche-01` |
| Vérifier un MP4 livré | `node sg.mjs look film.mp4 --out studio/out/controle` |

**Important** — Reanimate supprime les PNG existants dans le dossier choisi pour l’extraction. Toujours donner une destination dédiée et vide.

Les instants de la musique sont écrits dans `studio/out/rythme/<nom>.json` avec les secondes et les numéros d’image. Adapter `--fps` à la composition. Les fichiers de transcription et sous-titres arrivent dans `studio/out/voix/`. Le profil CPU démarre avec `tiny` et le français. Ajouter `--model base` ou `--language en` si nécessaire. [WhisperX](https://github.com/m-bain/whisperX#usage) télécharge les modèles absents lors de la première transcription. Prévoir Internet et de l’espace pour le modèle vocal et l’alignement de chaque langue. La séparation des intervenants est facultative et désactivée par défaut.

## Contrôles effectués

- Codex a détecté les trois skills installés. La bibliothèque Cinetic renvoie le catalogue des transitions.
- La première compilation et le contrôle TypeScript du kit ont réussi. Après un essai sur le port 3000 inaccessible depuis Windows, j’ai arrêté ce serveur et ouvert le suivant dans Edge sur le port 3001. J’ai vérifié le chargement de la composition principale et de la chronologie.
- Après la création de la démo, `npm.cmd --prefix studio run check` s’est terminé sans erreur.
- J’ai calculé et examiné la [première image de la démo](studio/out/streamgates.png) avec Remotion.
- L’installation Python s’est terminée sans conflit selon `pip check`. Les [versions exactes](requirements-windows.txt) incluent librosa 1.0.1 et WhisperX 3.8.6. Le test `node sg.mjs rythme --test` mesure 120,19 BPM pour une pulsation de 120 BPM.
- WhisperX a décodé la piste de la mire. J’ai corrigé la recherche des DLL de FFmpeg et PyTorch avec [sitecustomize.py](scripts/windows/sitecustomize.py). TorchCodec, les modules de reconnaissance vocale et d’alignement se chargent. La première transcription complète reste à faire sur une voix avec téléchargement des modèles.
- Le dossier [references](references/) est prêt à recevoir la vidéo de référence. Conserver l’original intact et créer une composition distincte pour le test.
- FFmpeg a créé une mire locale de 2 secondes avec une piste AAC. Reanimate a extrait huit images à 4 images/s et créé une [planche de test](.cache/test/sheet/sheet-01.png) avec Chrome. Motionmaxxing a retrouvé 48 images à 24 images/s et détecté la piste audio. La mire sert uniquement au contrôle technique.
