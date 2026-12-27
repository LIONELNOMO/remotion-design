// YAYAKEE : film complet, 6 min 01, 1920×1080, 24 images par seconde.
// Les plans (caméra 3D dans le relief des images) viennent de scripts/yayakee/plans.py, la bande-son de scripts/yayakee/mixage.py.
// Ici : le montage, les fondus, le titre, les sous-titres et le carton de fin. Tous les textes restent modifiables.
import React from 'react';
import {AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import M from './montage.json';

export const FPS = 24;
export const DUREE = Math.round(M.duree * FPS);
const im = (s: number) => Math.round(s * FPS);
const OR = '#f2c879';
const CREME = '#fbf3e4';

const police = delayRender('polices du film');
Promise.all(
  [
    ['Yaya Sans', 'DMSans-Medium.ttf', 'normal'],
    ['Yaya Titre', 'PlayfairDisplay-Medium.ttf', 'normal'],
    ['Yaya Titre', 'PlayfairDisplay-Italic-Regular.ttf', 'italic'],
  ].map(([nom, f, style]) => new FontFace(nom, `url(${staticFile('yayakee/polices/' + f)})`, {style}).load().then((x) => (document.fonts as unknown as {add: (p: FontFace) => void}).add(x))),
)
  .then(() => continueRender(police))
  .catch((e) => {
    throw e;
  });

const borne = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const doux = Easing.bezier(0.22, 0.61, 0.24, 1);

const Plan: React.FC<{id: string; fondu: number}> = ({id, fondu}) => {
  const f = useCurrentFrame();
  const o = fondu ? interpolate(f, [0, im(fondu)], [0, 1], {...borne, easing: Easing.inOut(Easing.sin)}) : 1;
  return (
    <AbsoluteFill style={{opacity: o}}>
      <OffthreadVideo src={staticFile(`yayakee/plans/${id}.mp4`)} muted style={{width: '100%', height: '100%'}} />
    </AbsoluteFill>
  );
};

/** Les lettres sortent une à une de la lumière, puis s’y dissolvent. */
const Lettres: React.FC<{texte: string; taille: number; espace: number; duree: number; pas?: number}> = ({texte, taille, espace, duree, pas = 3}) => {
  const f = useCurrentFrame();
  const sortie = interpolate(f, [duree - 22, duree - 2], [0, 1], {...borne, easing: Easing.in(Easing.quad)});
  const suivi = interpolate(f, [0, duree], [0, 0.05], borne);
  return (
    <div style={{display: 'flex', justifyContent: 'center', fontFamily: 'Yaya Titre', fontSize: taille, color: CREME, lineHeight: 1.1, whiteSpace: 'pre'}}>
      {[...texte].map((l, i) => {
        const k = interpolate(f, [i * pas, i * pas + 26], [0, 1], {...borne, easing: doux});
        const flou = (1 - k) * 18 + sortie * 14;
        return (
          <span
            key={i}
            style={{
              opacity: k * (1 - sortie),
              filter: flou > 0.2 ? `blur(${flou}px)` : undefined,
              transform: `translateY(${(1 - k) * 14}px)`,
              margin: `0 ${espace / 2 + suivi}em`,
              textShadow: `0 0 ${18 + (1 - k) * 40}px rgba(242,200,121,${0.35 + 0.5 * (1 - k)}), 0 2px 24px rgba(0,0,0,.55)`,
            }}
          >
            {l}
          </span>
        );
      })}
    </div>
  );
};

const Ligne: React.FC<{texte: string; duree: number; taille?: number; italique?: boolean; couleur?: string}> = ({texte, duree, taille = 46, italique, couleur = OR}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 26, duree - 22, duree - 2], [0, 1, 1, 0], borne);
  const y = interpolate(f, [0, 34], [12, 0], {...borne, easing: doux});
  return (
    <div style={{textAlign: 'center', fontFamily: italique ? 'Yaya Titre' : 'Yaya Sans', fontStyle: italique ? 'italic' : 'normal', fontSize: taille, color: couleur, opacity: o, transform: `translateY(${y}px)`, textShadow: '0 2px 20px rgba(0,0,0,.7)'}}>
      {texte}
    </div>
  );
};

const Titre: React.FC<{duree: number}> = ({duree}) => (
  // sous la fenêtre allumée : la façade sombre garde le mot lisible
  <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 62}}>
    <Lettres texte="YAYAKEE" taille={176} espace={0.12} duree={duree} pas={4} />
  </AbsoluteFill>
);

const CartonFin: React.FC = () => {
  const a = im(6.4); // YAYAKEE, l’hymne du trône
  const b = im(6.7); // Aya’a Sangria, à bientôt
  return (
    <>
      <Sequence from={im(1.2)} durationInFrames={a} layout="none">
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', gap: 26}}>
          <Lettres texte="YAYAKEE" taille={190} espace={0.12} duree={a} pas={4} />
          <Sequence from={im(1.5)} durationInFrames={a - im(1.5)} layout="none">
            <Ligne texte="L’hymne du trône" duree={a - im(1.5)} taille={62} italique />
          </Sequence>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={im(7.4)} durationInFrames={b} layout="none">
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', gap: 34}}>
          <Lettres texte="AYA’A SANGRIA" taille={118} espace={0.08} duree={b} pas={2} />
          <Sequence from={im(1.4)} durationInFrames={b - im(1.4)} layout="none">
            <Ligne texte="À bientôt pour le prochain épisode." duree={b - im(1.4)} taille={50} italique />
          </Sequence>
        </AbsoluteFill>
      </Sequence>
    </>
  );
};

/** Coupe un long sous-titre en deux lignes, de préférence après une ponctuation, jamais dans un mot composé. */
const couper = (t: string): string[] => {
  if (t.length <= 60) return [t];
  let mieux = Infinity;
  let ou = -1;
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== ' ') continue;
    const avant = t.slice(0, i);
    const petit = (avant.match(/[^ ]*$/)?.[0] ?? '').replace(/^.*’/, '').length <= 5;
    const note = Math.abs(i - t.length / 2) / t.length + (/[.,;:!?…]$/.test(avant) ? -0.2 : petit ? 0.08 : 0);
    if (Math.max(i, t.length - i) <= 60 && note < mieux) [mieux, ou] = [note, i];
  }
  return ou < 0 ? [t] : [t.slice(0, ou), t.slice(ou + 1)];
};

const SousTitre: React.FC<{texte: string; duree: number; roi: boolean}> = ({texte, duree, roi}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 4, duree - 4, duree], [0, 1, 1, 0], borne);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 78}}>
      <div
        style={{
          textAlign: 'center',
          whiteSpace: 'nowrap',
          fontFamily: roi ? 'Yaya Titre' : 'Yaya Sans',
          fontStyle: roi ? 'italic' : 'normal',
          fontSize: roi ? 54 : 45,
          lineHeight: 1.28,
          color: roi ? '#ffe9bd' : '#ffffff',
          opacity: o,
          textShadow: '0 0 3px rgba(0,0,0,.85), 0 2px 6px rgba(0,0,0,.8), 0 2px 26px rgba(0,0,0,.75)',
        }}
      >
        {couper(texte).map((l, k) => (
          <div key={k}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** textesSeuls : titres et sous-titres sur fond transparent, pour l’export rapide (scripts/yayakee/assembler.py). */
export const FilmYayakee: React.FC<{textesSeuls?: boolean}> = ({textesSeuls}) => {
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: textesSeuls ? undefined : '#000'}}>
      {!textesSeuls && M.plans.map((p) => (
        <Sequence key={p.id} name={`Plan ${p.id}`} from={im(p.debut)} durationInFrames={im(p.fin) - im(p.debut)}>
          <Plan id={p.id} fondu={p.fondu} />
        </Sequence>
      ))}
      <Sequence name="Titre" from={im(11.1)} durationInFrames={im(4.6)}>
        <Titre duree={im(4.6)} />
      </Sequence>
      <Sequence name="Carton de fin" from={im(346.6)} durationInFrames={durationInFrames - im(346.6)}>
        <CartonFin />
      </Sequence>
      {M.sousTitres.map((s, i) => {
        const d = Math.max(8, im(s.fin) - im(s.debut));
        return (
          <Sequence key={i} name={s.texte.slice(0, 40)} from={im(s.debut)} durationInFrames={d}>
            <SousTitre texte={s.texte} duree={d} roi={s.qui === 'roi'} />
          </Sequence>
        );
      })}
      {textesSeuls ? null : <Audio src={staticFile('yayakee/bande-son.wav')} />}
    </AbsoluteFill>
  );
};
