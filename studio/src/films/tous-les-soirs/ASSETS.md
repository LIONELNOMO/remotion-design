# Assets · ce qu’on a et ce qu’il faut créer

## Inventaire (dossier `Livraisons/nouveau netflix/Assets/Visuels`)

| Groupe | Fichiers | Taille | Usage dans le nouveau spot |
| --- | --- | --- | --- |
| Accessoires (9) | Cadeau, Couvercle, Boîte ouverte, Télécommande, Pop-corn, Canapé, Sapin, Boule, Étoile | ≈ 400 px | Ouverture, fermeture, salon, décor du prix |
| Affiches (6) | Cadeaux, Course de nuit, Espace, Hibou, Reine, Romance | 418 × 627 | Calendrier, rangées de films |
| Personnages (4) | Offrir, Recevoir, Soirée pop-corn, Présentation du prix | ≈ 630 px | Salon (homme au bonnet), moment fort (femme qui pointe) |
| Scènes (4) | En famille, Entre amis, En solo, Salon | 836 × 470 | Plan 6, salon du plan 5 |
| Plein cadre (1) | Cadeau sous le sapin | 1672 × 941 | Fond possible de la fin |

Voix : `Voix-Jessica.mp3` (ancien texte). Le MP3 ElevenLabs à la racine du dossier est le même fichier. Musique et bruitages : ceux du premier spot, synthétisés localement.

### Deux défauts à corriger

1. **Résolution trop basse.** Une scène de 836 px affichée en plein écran 1920 px est agrandie 2,3 fois et devient floue. Un portrait de 630 px ne tient pas un premier plan comme dans la réf. 1.
2. **Bords des détourages.** Les planches montrent un liseré rouge ou orangé autour des cheveux et des objets. Il disparaît sur fond bordeaux mais se verra sur les fonds ivoire du prix.

## À créer : priorité 1 (le concept en a besoin)

| # | Asset | Format | Plan |
| --- | --- | --- | --- |
| A1 | Pouce qui appuie sur le bouton rouge de la télécommande, gros plan | PNG transparent, 2000 px | 1 |
| A2 | Main qui tient un smartphone, écran noir face caméra | PNG transparent, 2000 px | 8 |
| A3 | 6 affiches fictives de plus, **sans texte** | 1000 × 1500 | 4, 6 |
| A4 | Les 4 scènes en HD (même cadrage) | 1920 × 1080 minimum | 5, 6 |
| A5 | Les 4 portraits en HD, bords propres | 1400 px de haut minimum, PNG transparent | 5, 7 |

## À créer : priorité 2 (rend le film plus parlant)

| # | Asset | Format | Plan |
| --- | --- | --- | --- |
| B1 | Trois visages éclairés par l’écran : enfant émerveillé, grand-mère qui rit, ado au lit avec son téléphone | PNG transparent, 1400 px | 6 (plans de réaction) |
| B2 | Papier cadeau rouge et or raccordable | 2048 × 2048 | Portes du calendrier |
| B3 | Velours bordeaux raccordable | 2048 × 2048 | Fonds |

## Ce que je fabrique en code (rien à générer)

Interface de choix de film originale (recherche, rangées, bouton Lecture), calendrier des soirées et ses portes, bandes de ruban courbes, tracés dorés à la main, bulle de discussion et pictogrammes, étincelles, bokeh et lumière d’écran. Tout reste éditable dans Remotion.

## Son à trouver

| # | Élément | Source conseillée |
| --- | --- | --- |
| S1 | Nouvelle voix | ElevenLabs, voir [VOIX.md](VOIX.md) |
| S2 | Musique Afro-Noël entraînante, 100 à 110 BPM, grelots, fin franche, 30 s | Morceau sous licence ou génération avec droits commerciaux |
| S3 | Bruitages : clic de télécommande, papier, couvercle, whooshes, pop-corn, carillon, frappe, envoi de message, grelot | Banque libre de droits (CC0), crédits notés dans CREDITS.md |

## Prompts de génération

Ajouter à chaque prompt : *même style que les visuels existants : photo publicitaire chaleureuse, lumière dorée de soirée, rouge velours et or, peau bien rendue, haute définition, aucun texte, aucun logo.*

**A1 · Pouce sur la télécommande**
> Gros plan macro d’une main à la peau noire qui tient une télécommande de télévision noire mate. Le pouce appuie sur un bouton d’alimentation rouge rond et lumineux. Le reste de la main est dans la pénombre, seul le bouton rouge brille. Vue légèrement de dessus, profondeur de champ courte. PNG sur fond transparent, bords nets sans halo.

**A2 · Main et téléphone**
> Main féminine à la peau noire, ongles soignés, bracelet doré fin, qui tient un smartphone noir moderne en position verticale, écran face à la caméra, entièrement noir uni et sans reflet pour une incrustation. Cadrage du poignet au téléphone, lumière chaude venant de la gauche. PNG sur fond transparent, bords nets sans halo.

**A3 · Affiches fictives (une génération par affiche, format 2:3)**
> 1. Comédie familiale de Noël : une famille africaine en pyjamas assortis qui se dispute joyeusement la dernière part de gâteau, salon décoré.
> 2. Film d’animation pour enfants : un petit renard roux avec une écharpe qui glisse sur un lac gelé, style 3D doux.
> 3. Thriller : un homme en manteau sous la pluie dans une grande ville africaine la nuit, néons, ambiance tendue.
> 4. Série dramatique : trois générations de femmes d’une même famille, portrait de groupe solennel, lumière de bougie.
> 5. Documentaire nature : un éléphant dans la savane au coucher du soleil, poussière dorée.
> 6. Comédie romantique de Noël : un couple qui rit sous des guirlandes lumineuses, flocons.
>
> Pour chacune : affiche de film verticale, composition centrale, espace libre en haut et en bas pour un titre ajouté plus tard, **aucun texte ni lettre**.

**A4 · Scènes en HD**
> Recréer chaque scène existante à 1920 × 1080 minimum, même cadrage et mêmes personnes : (1) famille sur le canapé avec pop-corn, (2) trois amis qui rient, (3) femme seule au pull ivoire avec pop-corn, (4) salon décoré avec grand écran éteint au centre. Pour le salon, l’écran doit rester noir uni et bien rectangulaire.

**A5 · Portraits en HD**
> Recréer les quatre personnages existants (femme qui offre un cadeau, femme qui serre son cadeau, homme au bonnet de Noël avec pop-corn, femme en velours rouge qui pointe du doigt) en plan taille, 1400 px de haut minimum, PNG sur fond transparent, détourage propre des cheveux sans liseré coloré.

**B1 · Visages éclairés par l’écran**
> Portrait en plan poitrine d’un enfant africain de 7 ans, bouche ouverte d’émerveillement, regard vers la caméra hors champ. Son visage est éclairé de face par la lumière bleutée et rouge d’un écran, le reste dans la pénombre chaude. PNG sur fond transparent.
> Même consigne : grand-mère africaine en foulard qui rit aux éclats ; adolescente allongée sur son lit qui sourit à son téléphone.

**B2 · Papier cadeau**
> Texture de papier cadeau rouge velours avec motif fin d’étoiles dorées, vue à plat, éclairage uniforme, motif raccordable sans couture, 2048 × 2048.

**B3 · Velours**
> Texture de velours bordeaux profond avec plis doux, éclairage uniforme, raccordable sans couture, 2048 × 2048.

Déposer les fichiers dans `Livraisons/nouveau netflix/Assets/Nouveaux/`. Ils seront copiés dans `studio/public/tous-les-soirs/` pour le montage.
