# Script de la voix · film de présentation Ascensia Digital

Version 3, écrite à partir de votre discours du 23 décembre 2026. **Voix générée le 23 décembre 2026**, avec Jessica.

Ordre du discours : la promesse, les deux inquiétudes du client, ce qu’on fait pour lui, l’engagement sur l’application, les autres services, puis l’appel.

| N° | Phrase dite par la voix | Partie |
| --- | --- | --- |
| 1 | Avec Ascensia Digital, vendez plus et gérez mieux votre business. | La promesse |
| 2 | Vous avez un bon produit, mais personne n’est au courant ? | Inquiétude 1 |
| 3 | Chaque soir, vous notez tout sur papier, et vous vous perdez dans les comptes ? | Inquiétude 2 |
| 4 | On est là pour ça. | Le tournant |
| 5 | On crée vos affiches, on gère vos publicités, et vos clients vous trouvent. | Boost |
| 6 | On remplace le cahier par un logiciel fait pour vous. Stock, ventes, bénéfices : tout est là. | Solutions |
| 7 | Il vous faut une application ? Décrivez-la. On s’engage à la concevoir. Vous l’utilisez d’abord. On forme votre personnel. Et vous payez seulement après. | L’engagement |
| 8 | Nos masterclass vous aident à trouver vos acheteurs. La première est gratuite. | Masterclass |
| 9 | Nos formations vous font gagner du temps, sur Word, Excel et Sage. | Académie |
| 10 | Un seul partenaire, de l’idée jusqu’aux ventes. | Le résultat |
| 11 | Contactez-nous au 699, 598, 514, ou par mail : direction, arobase, ascensia tiret digital, point online. | L’appel |
| 12 | Ascensia Digital. Faites monter votre business. | La signature |

## Ce qui a changé par rapport à votre texte

- **« Manque de visibilité » est fondu dans la phrase 2.** « Personne n’est au courant » dit déjà la même chose, avec les mots du client.
- **La phrase 4 est courte exprès.** Après deux inquiétudes, elle fait une vraie pause et marque le changement.
- **Les phrases 5 et 6 répondent aux inquiétudes dans le même ordre.** « Personne n’est au courant » trouve sa réponse dans « vos clients vous trouvent », et « papier » dans « on remplace le cahier ».
- **La phrase 7 reprend vos mots.** C’est le moment le plus fort du film.
- **« La première est gratuite »** vient de votre site.
- **La phrase 11 donne le numéro puis le mail.** L’écran affiche en entier « +237 699 598 514 » et « direction@ascensia-digital.online ». La voix ne dit pas « plus deux cent trente-sept », pour rester courte.

## À confirmer

- **L’adresse mail.** Vous avez écrit une fois « ascensia-digital.online » et une fois « ascensia-digital.online.net ». Le film utilise celle du site : direction@ascensia-digital.online.
- **Les affiches sont-elles offertes à tout le monde ?** Vous avez écrit « en offrant des flyers ». Le site dit « une affiche offerte aux premiers clients, contre un témoignage vidéo ». Le script dit donc seulement « on crée vos affiches ».

## Réglages et prises

- Jessica, stabilité 50, similarité 75, modèle `eleven_v4`, français. Une prise par phrase.
- Prises : `branding/ascensia-digital/voix/presentation/`. La phrase 10 utilise la prise `b`, la phrase 12 la prise `b`.
- Coût annoncé par ElevenLabs pour toutes les prises : 458 crédits.
- Montage : `node sg.mjs python studio/src/films/ascensia/assembler-voix.py`. Il écrit `studio/public/ascensia/son/voix.mp3` et `temps.ts`, que les images suivent mot à mot.
- Pour refaire une phrase : générer une nouvelle prise, relancer l’alignement, changer le nom de la prise dans `MONTAGE`.
