# Crédits · spot « ChatGPT Pro »

## Voix
- Voix off fournie par le client, générée avec ElevenLabs (voix « Jessica – Playful, Bright, Warm »).
  Original : `Livraisons/chatgpt/ElevenLabs_2026-12-16T05_42_23_Jessica - Playful, Bright, Warm_pvc_s50_sim75_v4.mp3`.
  Copie de diffusion : `studio/public/chatgpt/voix.mp3`. Les conditions d’usage commercial dépendent de l’abonnement ElevenLabs du client.

## Images
- D1, P1-A/B, P2-A/B, P3-A/B, P4-A/B, O1, O2, O3 : images générées par le client d’après `ASSETS.md`.
  Deuxième série, nette, livrée le 16/12 (la première, floue, a été retirée par le client).
  Originaux intacts dans `Livraisons/chatgpt/Assets/Nouveaux/`.
- Copiées sans retouche dans `studio/public/chatgpt/` par `scripts/chatgpt-assets.py` ; seul D1 est ramené de 3840 × 2160 à 1920 × 1080 (il est flouté dans le film).
- A2 (main et smartphone) : reprise du spot « Tous les soirs », image fournie par le client.

## Musique et bruitages
- Musique (nappe étouffée, puis groove marimba à 120 BPM) et tous les bruitages synthétisés par `scripts/chatgpt-audio.mjs`. Aucun échantillon externe, aucune licence tierce.
- Mixage voix et musique (compression, ducking) par le même script, dans `studio/public/chatgpt/mix.wav`.

## Typographies
- Inter, Geist Mono, Caveat, chargées par `studio/src/kit/fonts.ts` (licence SIL Open Font License).

## Marque
- « ChatGPT » est écrit dans la typographie du spot : pas de logo OpenAI, pas de charte OpenAI. Le vendeur n’est pas présenté comme OpenAI.
  Il revend un accès à ChatGPT Pro : le client doit s’assurer que cette revente respecte les conditions d’utilisation d’OpenAI.
