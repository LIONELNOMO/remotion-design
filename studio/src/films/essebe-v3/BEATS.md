# Découpage · Essebe v3 (35 s, version finale)

Repères en images (30 i/s). Ils sont générés dans `reperes.json` par `scripts/essebe-v3-reperes.py` à partir de la transcription de la voix (WhisperX, modèle base, hors ligne). Les coupes tombent sur les mots.

La voix est posée en deux parties : de « Essebe » à « Venez découvrir Essebe » à partir de l'image 83 (2,77 s), puis l'appel final à partir de l'image 904 (30,13 s), une fois le sac posé.

| Images | Temps | Plan | Ce qu'on voit | Lumière et son | Sous-titre |
| --- | --- | --- | --- | --- | --- |
| 0–42 | 0,0–1,4 s | Colonne | E01, la caméra monte, la lumière se lève | Poussières dorées, deux éclats sur la bande d'or ; montée sonore | — |
| 42–75 | 1,4–2,5 s | Goutte | E02, E03a, E03b | Éclat sur la goutte ; « plic » à l'impact | — |
| 75–156 | 2,5–5,2 s | Onde → logo *(image d'affiche)* | E04, disque de laque, « essebe » | Rayons dorés autour du disque, éclats sur le bord ; impact grave et scintillement | — (voix : « Essebe. Advanced Cosmetics. ») |
| 156–229 | 5,2–7,6 s | Le vrai comptoir | Photo `stand-duo-face` | — | « Retrouvez-nous au stand Essebe. » |
| 229–312 | 7,6–10,4 s | Le sac se remplit | Vidéo 0,0–2,8 s | Ambiance du stand ; souffle à la plongée | « Nos conseillères vous accueillent / et composent votre sélection. » |
| 312–330 | 10,4–11,0 s | Matière du sac | E10b, le reflet découvre le sérum | Glissé brillant | (suite) |
| 318–491 | 10,6–16,4 s | La gamme | E05, E06, E09, E07, E08 | Éclats et reflets ; souffles sur les poussées | « Des sérums, / des crèmes et des masques, / des lotions, / des savons et des gommages. » |
| 491–698 | 16,4–23,3 s | Le rituel | E12, E13, E14, E15, E16 | Éclats sur la mousse, la goutte, la crème, l'épaule ; rayons et halo derrière le portrait ; scintillement | « Nettoyez, / appliquez votre sérum, / hydratez, / visage et corps, / pour une peau qui rayonne. » |
| 698–756 | 23,3–25,2 s | Le vrai stand | Vidéo 2,6–3,4 s, puis photo `stand-detail` | Reflet sur le travelling | « Toute la gamme vous attend au stand. » |
| 756–888 | 25,2–29,6 s | Remise et sourire | Vidéo 5,3–8,1 s, puis 10,0–11,6 s | Ambiance du stand | « Vous repartez avec vos soins, / et nos conseils. / Venez découvrir Essebe. » |
| 888–1050 | 29,6–35,0 s | Fin | E11, E10a, « essebe » sur le sac, appel WhatsApp et numéro 677 80 70 23 | Rayons derrière le sac, reflet, éclats ; le sac se pose (bruit sourd), puis l'accord final ; le numéro arrive pendant « WhatsApp » (image 934) avec un éclat et un tintement, et reste 3,9 s | — (l'image écrit l'appel) |

## Son

- **Voix :** ElevenLabs, Jessica (fichier de l'utilisateur).
- **Musique :** originale, synthétisée par `scripts/essebe-v3-audio.py` (100 BPM, ré majeur). Le premier temps tombe sur l'impact de la goutte. La rythmique entre avec la vidéo du stand, s'allège pendant le rituel et laisse l'accord final résonner.
- **Bruitages :** synthétisés et calés sur les repères. La musique baisse sous la voix. Le mix est à -14 LUFS, crête vraie -1,5 dBTP.

## À compléter

- Numéro WhatsApp : 677 80 70 23 (constante `NUMERO` dans `Film.tsx`), affiché sans indicatif pays.
- Logo vectoriel, si le client le fournit.
