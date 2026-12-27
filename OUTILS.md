# Streamgates · à quoi sert chaque outil

Ce fichier explique le rôle de chaque skill et de chaque outil du dossier pour fabriquer un spot. Les installations et les versions sont dans le [journal d’installation](INSTALLATION.md). La méthode de travail est décrite dans [AGENTS.md](AGENTS.md).

Un **skill** est un fichier de méthode que l’IA lit avant de travailler, par exemple pour savoir comment diriger un spot ou animer un logo. Un **outil** est un programme qui fabrique ou mesure quelque chose : une image, un son, un contrôle.

Les skills sont rangés dans [.claude/skills/](.claude/skills/). Claude Code les charge à l’ouverture d’une session. `cinetic`, `reanimate` et `motionmaxxing` sont des liens vers [.agents/skills/](.agents/skills/), le même dossier que Codex, pour n’avoir qu’une seule copie.

## Le parcours d’un spot

| Étape | Ce que je fais | Skills et outils |
| --- | --- | --- |
| 1. Cadrer | Lire le brief, choisir le format, l’accroche et l’appel à l’action | `short-form-video`, `ad-creative-video`, `video-director` |
| 2. Diriger | Définir l’idée visuelle, le langage de mouvement, les couleurs et la typographie | `cinetic`, `motion-art-direction`, `color-motion`, `motionmaxxing` |
| 3. Découper | Écrire `BEATS.md` : plans, secondes, raccords, sons | `video-director`, `beat-sync-editing`, `shot-composition` |
| 4. Animer | Construire la composition dans Remotion Studio | `remotion-best-practices`, `remotion-markup`, `kinetic-typography`, `logo-animation`, `animation-principles` |
| 5. 3D (si utile) | Fabriquer un objet ou un logo 3D dans Blender, l’exporter en images | `blender-*`, `node sg.mjs blender` |
| 6. Son | Bruitages, musique, voix, sous-titres | `earshot`, `real-sound`, `elevenlabs-*`, librosa, WhisperX, `caption-animation` |
| 7. Vérifier | Mesurer le rendu : lisibilité, accroche, coupes, volume sonore | `node sg.mjs qa`, `node sg.mjs look`, `node sg.mjs cinetic sheet` |
| 8. Livrer | Exporter le master HD et la version WhatsApp | `remotion-render`, FFmpeg |

## Skills de direction et de méthode

| Skill | À quoi il sert | Quand je l’utilise |
| --- | --- | --- |
| `cinetic` | La méthode d’un réalisateur pour Remotion : temps forts, un seul univers par film, transitions portées par un objet, texte traité comme un événement. Il fournit un kit de composants et une bibliothèque de 192 mouvements prêts à l’emploi. | Au début de chaque film, pour choisir les mouvements. `node sg.mjs cinetic library` montre le catalogue. |
| `motionmaxxing` | La direction artistique : trouver une idée propre à la marque, construire un décor, éviter le rendu « fait par une IA ». Son script `look.py` contrôle un MP4. Ses parties HTML et GSAP ne servent pas avec Remotion. | Pour l’idée de départ et la critique d’un export. |
| `video-director` | Une méthode en étapes avec un contrôle à chaque passage : traitement, chronologie en secondes, images-tests, construction, son, mesures, critique, livraison. Il fournit deux scripts de contrôle. | Pour structurer un film de bout en bout et vérifier le MP4 final. |
| `motion-art-direction` | Fixer un seul langage de mouvement pour tout le film : une courbe d’accélération, une durée de base, une famille de transitions, un rythme de décalage. Il hiérarchise aussi ce qui bouge et ce qui reste immobile. | Avant d’animer, pour que tous les plans semblent faits par la même main. |
| `animation-principles` | Les principes d’animation avec des valeurs précises : durées, courbes, rebond, poids, décalages. | Quand un mouvement paraît raide, mou ou mécanique. |
| `shot-composition` | La composition du cadre : grilles, zones de sécurité du 9:16, point focal, entrées et sorties, parallaxe et mouvements de caméra. | Pour placer le texte hors des zones couvertes par TikTok ou WhatsApp. |
| `color-motion` | Les palettes, les dégradés propres (OKLCH), les passages de couleur, l’étalonnage et la gestion des couleurs au rendu. | Pour décliner les couleurs d’une marque, par exemple le marine et le turquoise d’Ascensia. |
| `beat-sync-editing` | Le montage sur le rythme : couper sur les temps, raccords, accélérations, conversion en numéros d’image. | Quand la musique est choisie, avec les temps mesurés par librosa. |
| `reanimate` | Analyser une vidéo de référence : extraire les images, mesurer trajectoires, durées et courbes, comparer avec notre version. | Quand vous m’envoyez une pub à imiter dans l’esprit. |

## Skills de formats publicitaires

| Skill | À quoi il sert | Quand je l’utilise |
| --- | --- | --- |
| `short-form-video` | Les règles des vidéos verticales TikTok, Reels et statuts : accroche dans la première seconde, relance de l’attention toutes les 2 à 4 secondes, boucle, texte lisible sans le son. | Pour tous les spots verticaux. |
| `ad-creative-video` | Les publicités vidéo : structures d’accroche, cohérence entre accroche et appel à l’action, déclinaisons d’un même spot (titre, offre, format) pour les tester. | Pour un spot publicitaire et ses variantes. |
| `launch-video` | Le film de lancement : accroche, teasing, révélation, montage des atouts, carton final. | Pour présenter une marque ou un service nouveau. |
| `testimonial-video` | Les vidéos de témoignage : citation animée, mots clés mis en valeur, étoiles, bloc nom et métier. | Quand Ascensia aura de vrais témoignages de clients. |
| `countdown-video` | Les comptes à rebours précis à l’image : chiffres qui roulent ou basculent. | Pour une masterclass, une promotion ou un lancement daté. |

## Skills de texte, logo et fonds

| Skill | À quoi il sert | Quand je l’utilise |
| --- | --- | --- |
| `kinetic-typography` | La typographie animée : apparitions lettre par lettre, mot par mot ou ligne par ligne, graisse variable, texte sur un tracé, cartons de titre. | Pour les slogans et les prix. |
| `logo-animation` | L’animation de logo : une idée claire, la géométrie de la marque, un arrêt net. Il prévoit aussi une image finale fixe. | Pour l’ouverture et la signature, par exemple le « A » d’Ascensia qui monte. |
| `caption-animation` | Les sous-titres animés mot par mot à partir du minutage de WhisperX : mot actif surligné, placement dans la zone sûre du 9:16, fichier SRT en plus. | Dès qu’il y a une voix off. |
| `motion-background` | Les fonds vivants et discrets : dégradés en maille, aurores en shader, constellations de particules, boucles sans raccord visible. | Derrière un texte ou un écran de fin. |

## Skills officiels Remotion

Ils viennent de l’équipe Remotion. `remotion-best-practices` aiguille vers les autres.

| Skill | À quoi il sert |
| --- | --- |
| `remotion-best-practices` | Le point d’entrée : il oriente vers le bon skill Remotion selon la tâche. |
| `remotion-markup` | Les bonnes pratiques d’écriture : animations, transitions, effets (halo, rayons, fuites de lumière), polices, images, audio. |
| `remotion-interactivity` | Structurer le code pour que les calques, les temps et les styles soient modifiables dans Remotion Studio. |
| `remotion-studio` | Ouvrir et utiliser l’aperçu. |
| `remotion-render` | Exporter une vidéo, une image fixe ou une chronologie modifiable (OpenTimelineIO). |
| `remotion-captions` | Transcrire, afficher et animer des sous-titres. |
| `remotion-create` | Créer un nouveau projet Remotion (rarement utile ici, le projet existe). |
| `remotion-docs` | Chercher dans la documentation officielle. |
| `remotion-elements` | Installer des composants tout faits : titres, fonds, graphiques, styles de sous-titres. |
| `remotion-multimedia` | Lire, couper et convertir des fichiers vidéo et audio dans le navigateur (Mediabunny). |
| `remotion-maps` | Les cartes animées, par exemple pour montrer une ville ou un trajet. |
| `remotion-saas` | Faire une application qui génère des vidéos. Hors usage courant. |
| `remotion-license` | Les questions de licence de Remotion : gratuite pour un indépendant ou une entreprise de 3 personnes au plus, payante au-delà. |
| `remotion-upgrade` | Mettre Remotion à jour. Toujours tester avant, car le projet est fixé en 4.0.545. |

## Skills de son

| Skill | À quoi il sert | Ce qu’il faut savoir |
| --- | --- | --- |
| `earshot` | Fabriquer des bruitages sur le PC à partir d’une description : whoosh, clic, impact, scintillement, notification, ambiance. Le catalogue contient 922 sons, calculés à la demande. | Local et gratuit, sans clé. Le premier son d’une séance prend environ 2 minutes, les suivants sont rapides. Commande : `node sg.mjs son make "…" -o fichier.wav`. |
| `real-sound` | Composer une bande son avec de vrais enregistrements sous licence (Freesound, Mixkit…) : liste des sons à partir de l’image, montage de la musique sur les mesures, mixage, contrôle et crédits. | Il télécharge des sons sur Internet : vérifier chaque licence et la noter dans `CREDITS.md`. |
| `elevenlabs-text-to-speech` | Générer la voix off directement depuis le texte exact du spot, avec la voix Jessica. | Il faut une clé API ElevenLabs. Chaque génération consomme des crédits. |
| `elevenlabs-music` | Générer une musique ou un jingle sur mesure. | Clé API et crédits. Respecter les conditions d’usage commercial de votre abonnement. |
| `elevenlabs-sound-effects` | Générer un bruitage précis quand earshot n’a pas le bon. | Clé API et crédits. |
| `elevenlabs-setup-api-key` | Vérifier ou réparer la clé ElevenLabs sans l’afficher dans la conversation. | Sert uniquement si vous me donnez une clé. |

La clé ElevenLabs est enregistrée dans `.env` à la racine (à ne jamais mettre dans une livraison). La voix se génère avec `node sg.mjs parle --texte "…" --out voix.mp3`, réglée sur Jessica, stabilité 50, similarité 75. Chaque prise consomme des crédits.

## Skills Blender

Ils viennent de [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills), testés avec Blender 5.3.1, la version installée. Chaque skill apporte ses propres scripts, lancés par `node sg.mjs blender`.

| Skill | À quoi il sert |
| --- | --- |
| `blender-core` | Le point d’entrée : lancer Blender sans interface, inspecter une scène, choisir le bon outil. |
| `blender-scene-setup` | Organiser une scène : unités, noms, collections, fichiers manquants. |
| `blender-camera-framing` | Placer la caméra, garder de la place pour le texte, vérifier le cadrage sur toute l’animation, en portrait comme en paysage. |
| `blender-lighting-lookdev` | Éclairage studio, environnement HDRI, fond produit, présentation en rotation. |
| `blender-pbr-materials` | Matériaux réalistes : métal, verre, plastique, usure, étiquettes et autocollants. |
| `blender-animation` | Images clés, courbes, boucles, vérification des à-coups. |
| `blender-simulation` | Physique : chute, collision, tissu qui tombe sur un objet, fumée, liquide. |
| `blender-geometry-nodes` | Formes procédurales : escaliers, grilles, champs de particules, objets répétés. |
| `blender-stylized-npr` | Rendu façon dessin animé : aplats, contours encrés, Grease Pencil. |
| `blender-weather-fx` | Ciels (aube, coucher de soleil, nuit), brouillard, pluie, braises, éclairs. |
| `blender-compositing` | Finition dans Blender : fond, exposition, saturation, halo lumineux. |
| `blender-rendering` | Réglages de rendu Eevee ou Cycles, débruitage, couleurs, export d’images ou de MP4. |
| `blender-asset-qa` | Contrôler un objet 3D sous plusieurs angles avant de l’utiliser. |

## Outils du dossier

| Outil | À quoi il sert | Commande |
| --- | --- | --- |
| Remotion Studio | Construire et regarder les films image par image. | `node sg.mjs studio` ou [Studio.cmd](Studio.cmd) |
| `@remotion/transitions` | Enchaîner les plans : fondu, glissé, volet, et superposition au moment de la coupe. | Dans le code |
| `@remotion/effects` | Effets lumineux et visuels calculés par la carte graphique : halo (`glow`), rayons (`starburst`), reflet qui passe (`shine`), fuite de lumière (`lightLeak`), vignettage, flou, grain, aberration chromatique… | Dans le code |
| `@remotion/starburst` | Fond de rayons qui tournent, pour un moment fort ou une révélation de prix. | Dans le code |
| `@remotion/google-fonts` | Charger les polices Google sans fichier à gérer, par exemple Montserrat et DM Sans pour Ascensia. | Dans le code |
| `@remotion/lottie` | Insérer des animations Lottie (icônes animées, confettis…) téléchargées sur LottieFiles. | Dans le code |
| `@remotion/captions` | Découper une transcription en sous-titres façon TikTok. | Dans le code |
| `@remotion/sfx` | Quelques sons courts hébergés par Remotion : whoosh, fouet, clic, ding, déclencheur photo. Le reste est une collection de sons de mèmes. | Dans le code |
| `@remotion/three` | 3D en temps réel dans Remotion (objets simples, textes 3D) sans passer par Blender. | Dans le code |
| [Banc d’essai des effets](studio/src/films/library/ReelEffets.tsx) | Composition `library-effets` (9:16) aux couleurs d’Ascensia, pour régler halo, rayons et fuite de lumière avant un film. | Dans Studio |
| earshot | Fabriquer des bruitages sur le PC. | `node sg.mjs son make "a soft whoosh" -o whoosh.wav` |
| librosa | Mesurer le tempo et les temps forts d’une musique. | `node sg.mjs rythme musique.wav --fps 30` |
| WhisperX | Transcrire une voix et dater chaque mot pour les sous-titres. | `node sg.mjs voix voix.wav` |
| Contrôle video-director | Mesurer un MP4 : lisibilité sur téléphone, accroche des 3 premières secondes, coupes, images figées, volume sonore et crêtes. | `node sg.mjs qa film.mp4 --out studio/out/qa` |
| Contrôle motionmaxxing | Planche de contrôle d’un MP4 exporté. | `node sg.mjs look film.mp4 --out studio/out/controle` |
| Planche Cinetic | Planche d’images d’une composition. | `node sg.mjs cinetic sheet` |
| Reanimate | Découper une référence en images et faire une planche. | `node sg.mjs reanimate frames --in ref.mp4 --out .cache/ref-01 --fps 12` |
| Blender sans interface | Lancer les outils des skills Blender sur un fichier `.blend` ou une scène vide. | `node sg.mjs blender --list` |
| FFmpeg | Convertir, compresser et assembler image et son, notamment pour la version WhatsApp. | Appelé par les autres outils |

## Ce qu’on peut faire avec Blender

Blender sert à fabriquer **les plans 3D forts**, rendus en images avec fond transparent, puis posés dans Remotion. Remotion garde le texte, le rythme, les sous-titres et le montage, qui restent modifiables.

**Ce que ce PC permet.** La carte graphique est une Intel UHD. La première image d’un lancement prend environ 2 minutes, puis chaque image prend de 5 secondes pour un objet simple à une minute pour une scène complète en 1080p. Un plan de 3 secondes à 30 images/s représente 90 images, soit de 10 minutes à 1 h 30 de calcul. On réserve donc la 3D à des plans courts, en 720p si nécessaire. Je valide toujours quelques images fixes avant de lancer le plan complet.

Idées réalisables pour Ascensia Digital :

- **Logo 3D.** Le « A » en volume, jambe marine mate et trait turquoise brillant, qui monte et s’allume. Le reflet balaie la surface puis le logo se pose net. C’est le plan de signature.
- **L’escalier de l’ascension.** Des marches qui se construisent une par une (Geometry Nodes). Sur chaque marche, une icône des quatre pôles : affiche, logiciel, masterclass, formation. Ce plan illustre « Faites monter votre business ».
- **Objets du quotidien du commerçant.** Un téléphone avec WhatsApp ouvert, un cahier de comptes qui se ferme, un ordinateur dont l’écran reçoit le logiciel. L’écran est ajouté ensuite dans Remotion pour rester modifiable.
- **Graphique qui pousse.** Des barres ou une flèche turquoise en 3D qui montent, avec un éclairage studio.
- **Physique.** Des objets qui tombent et rebondissent, un tissu qui glisse pour révéler un produit, des confettis.
- **Style dessin animé.** Un rendu en aplats avec contours si l’on veut un ton plus jeune pour TikTok.

Pour un mouvement simple (texte 3D, carte qui pivote, icône en volume), `@remotion/three` reste plus rapide : la 3D se calcule dans Remotion, sans passer par Blender.

**Le pont en direct avec Blender.** Le serveur [MCP for Blender](https://github.com/ahujasid/blender-mcp) 2.6.7 est installé dans `.tools/blender-mcp`. Avec lui, je pourrais agir dans une fenêtre Blender ouverte : voir la scène, modifier un objet en direct, prendre une capture de la vue, importer des HDRI et textures gratuites de Poly Haven. Il reste à poser son module dans Blender et à le déclarer dans Claude Code, avec la télémétrie désactivée. Sans ce pont, je travaille avec des scripts lancés en arrière-plan, comme pour la chute du téléphone.

## Écartés pour l’instant

| Outil | Raison |
| --- | --- |
| HyperFrames (HeyGen), skills GSAP, huashu-motion | Ils produisent des vidéos en HTML et GSAP. Le projet est construit sur Remotion : deux moteurs donneraient deux façons de travailler. |
| take-one | Chaîne complète très récente qui s’appuie sur des scripts Bash. |
| Skill `after-effects` d’iart-ai | After Effects n’est pas installé. |
| Skill `remotion-video` d’iart-ai | Il double les skills officiels Remotion. |
| `@remotion/light-leaks` | Abandonné par Remotion au profit de `lightLeak()` dans `@remotion/effects`. |

## Sources

| Source | Révision | Licence |
| --- | --- | --- |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | 5aa7ec5 | Licence Remotion |
| [iart-ai/motion-design-skills](https://github.com/iart-ai/motion-design-skills) | 1af5229 | MIT |
| [iart-ai/ad-video-skills](https://github.com/iart-ai/ad-video-skills) | b4375b4 | MIT |
| [iart-ai/kinetic-typography-skills](https://github.com/iart-ai/kinetic-typography-skills) | d87bc83 | MIT |
| [iart-ai/tiktok-video-skills](https://github.com/iart-ai/tiktok-video-skills) | 51e1a78 | MIT |
| [win4r/video-director](https://github.com/win4r/video-director) | 4ea7a14 | voir `_licences` |
| [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) | 613c867 | MIT |
| [elevenlabs/skills](https://github.com/elevenlabs/skills) | 0b96c47 | MIT |
| [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills) | 164b01d | MIT |
| [ahujasid/blender-mcp](https://github.com/ahujasid/blender-mcp) | 2.6.7 (PyPI) | MIT et GPL v3 |

Les licences copiées sont dans [.claude/skills/_licences/](.claude/skills/_licences/). Les dépôts téléchargés pour la relecture sont dans `.cache/skills-src/` et peuvent être supprimés.

Les skills installés au niveau du compte, comme `animate`, `emil-design-eng` ou `impeccable`, servent aux interfaces web. Ils ne sont pas utiles pour les spots vidéo.
