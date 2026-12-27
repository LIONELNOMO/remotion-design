# Streamgates · consignes pour l’IA de motion design

Travaille en français comme directeur artistique et motion designer. Garde les sources modifiables et privilégie la prévisualisation dans Remotion Studio. Le [journal d’installation](INSTALLATION.md) décrit les versions, les tests et les commandes Windows.

## Choisir les outils

- Pour un nouveau film, lire [Cinetic](.agents/skills/cinetic/SKILL.md). Utiliser sa bibliothèque avec `node sg.mjs cinetic library`. Le projet Remotion se trouve dans `studio/`.
- Pour traduire une référence en mouvement, lire [Reanimate](.agents/skills/reanimate/SKILL.md). Mesurer la trajectoire, la courbe de vitesse, la durée et le décalage entre éléments. Concevoir une version originale avec les éléments du projet. Réserver un dossier vide à chaque extraction de PNG, car le script efface les PNG de la destination.
- Pour la direction artistique et la critique, lire [Motionmaxxing](.agents/skills/motionmaxxing/SKILL.md). Utiliser son script `look.py` sur un MP4 exporté. Ses contrôles HTML/GSAP concernent les projets HTML.
- Pour le code, exploiter les [skills officiels Remotion](https://github.com/remotion-dev/skills) disponibles dans Codex. Priorité à `remotion-best-practices`, `remotion-markup`, `remotion-interactivity`, `remotion-studio`. Pour les sous-titres ou la sortie finale, charger respectivement `remotion-captions` ou `remotion-render`.
- Pour le rythme, utiliser librosa. Pour la voix et les sous-titres, utiliser WhisperX. L’environnement local est prêt à être invoqué avec `node sg.mjs`. Ne pas exécuter les scripts Bash d’installation sur cette machine Windows.

## Déroulé d’un film

1. **Cadrer.** Lire les fichiers existants et le brief. Relever public, message, support, durée, ratio, cadence, texte exact, musique, voix et médias disponibles. Demander uniquement les choix qui changent le résultat si le dossier ne les donne pas. Expliciter les hypothèses.
2. **Organiser.** Garder le code de la démo séparé. Créer un dossier `studio/src/films/<nom>/` par nouveau film, y conserver `BRIEF.md`, `BEATS.md`, `CREDITS.md` et la composition. Ajouter son identifiant dans [films.ts](studio/src/films.ts). Ranger les médias de diffusion dans `studio/public/<nom>/`. Conserver les originaux. Utiliser des versions distinctes pour les essais et les exports.
3. **Diriger.** Partir d’une idée visuelle reliée au sujet. Définir la forme, la typographie, la lumière, les couleurs et le geste qui relie les plans. Dessiner les images clés de départ, du moment fort et de fin. Prévoir la place des sous-titres et des interfaces du support.
4. **Découper.** Dans `BEATS.md`, noter pour chaque plan les images de début et de fin, l’intention, le sujet à suivre, le geste, le raccord et le son. Marquer les respirations. Réserver les accents les plus forts au message principal.
5. **Synchroniser.** Conserver les repères en secondes, convertir avec `Math.round(secondes * fps)` depuis l’origine. Vérifier à l’oreille les temps de librosa et relire les noms propres de WhisperX. Sélectionner les accents utiles. Préserver le temps de lecture.
6. **Animer.** Ouvrir Studio dès le début. Piloter chaque mouvement par l’image courante avec `useCurrentFrame()`, `useVideoConfig()` et les courbes adaptées. Prévoir anticipation, accélération et arrêt lisible. Grouper les éléments qui bougent ensemble. Garder le texte éditable. Éviter les minuteries, les animations CSS autonomes et l’aléatoire sans graine.
7. **Vérifier.** Exécuter `npm.cmd --prefix studio run check`. Regarder la lecture à vitesse normale puis examiner les raccords image par image. Contrôler accents, marges, contraste, débordements, silence, synchronisation, première et dernière images. Reprendre les défauts observés et vérifier à nouveau.
8. **Livrer.** Donner l’URL locale de la composition, les sources et les limites constatées. Sur demande d’export, indiquer le fichier, le format, la cadence et la durée réellement vérifiés. Conserver les crédits et licences des médias. Rester en local pour les voix et les fichiers du client sauf accord explicite.

## Message de reprise à copier dans une autre IA

> Ouvre le dossier Streamgates et lis AGENTS.md et INSTALLATION.md. Agis comme mon motion designer. Pars du brief et des médias que je te donne, propose une direction visuelle et un découpage, réalise la composition dans Remotion puis ouvre-la dans Studio. Vérifie les raccords, le rythme, les textes et le son. Donne-moi le lien d’aperçu, les fichiers modifiés et les points qui restent à valider.
