# Voix de Jessica · nouveau texte

> **Enregistrée le 15 décembre 2026** : `Livraisons/nouveau netflix/audio pour netflix.mp3`, 30,3 s. La première phrase a été changée par le client et devient « Obtiens un compte à seulement deux mille francs CFA par mois pour Netflix ». La voix commence à 0,4 s dans le film. Les repères mesurés sont dans l’objet `T` de [Film.tsx](Film.tsx).

La voix actuelle (`references/Noel-Jessica.mp3`, identique au fichier ElevenLabs du dossier `Livraisons/nouveau netflix`) prononce « Netflix » à 14 s. Il faut donc enregistrer un nouveau texte.

## Réglages pour garder la même voix

Repris du nom du fichier d’origine : **Jessica – Playful, Bright, Warm**, stabilité 50, similarité 75, modèle v4.

## Texte à coller dans ElevenLabs

Les nombres sont écrits en lettres pour éviter une mauvaise lecture. Les points de suspension créent les pauses.

```
Netflix, à seulement deux mille francs CFA par mois !
C’est le cadeau de Noël… qu’on ouvre tous les soirs.
Ce soir, un film de Noël. Demain, ta série. Et pour le réveillon ?… Tout le monde sur le canapé !
En famille, entre amis ou en solo : tes films et tes séries préférés, quand tu veux.
Deux mille francs CFA par mois, c’est tout !
Écris-nous vite au six cent quatre-vingt-dix-neuf… cinq cent quatre-vingt-dix-huit… cinq cent quatorze.
Netflix : le cadeau qu’on ouvre tous les soirs. Joyeux Noël !
```

Environ 75 mots, soit 29 à 31 s avec les pauses.

Le numéro est découpé en trois groupes, comme à l’écran. Si tes clients le lisent autrement (par exemple « six-neuf-neuf, cinquante-neuf, quatre-vingt-cinq, quatorze »), il faut changer ici et dans l’affichage.

## Version courte de 6 s (si on fait un format court)

```
Netflix, deux mille francs CFA par mois ! Écris-nous au six cent quatre-vingt-dix-neuf… cinq cent quatre-vingt-dix-huit… cinq cent quatorze.
```

## Après l’enregistrement

Déposer le MP3 dans `references/` sans le renommer. Il sera transcrit avec WhisperX (`node sg.mjs voix`) et les repères de BEATS.md seront recalés sur les mots réels.
