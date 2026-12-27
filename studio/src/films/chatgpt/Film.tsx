// « Gratuit ou Pro : ça se voit » · spot ChatGPT Pro, 1920 × 1080, 30 i/s, 34,5 s.
// Voix du client (public/chatgpt/voix.mp3) décalée de 0,3 s, mixée avec la musique par scripts/chatgpt-audio.mjs.
// Images nettoyées par scripts/chatgpt-assets.py. Tous les repères sont dans T, en secondes du film. Textes éditables ici.
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {at, clamp, ease, keys, live, mix, rand} from '../../kit/motion';
import {fonts} from '../../kit/fonts';

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
export const DUREE = f(34.5);

const C = {
  nuit: '#0B1020',
  encre: '#141B2D',
  menthe: '#10A37F',
  mentheVive: '#5EF2C3',
  papier: '#FBFAF6',
  surligneur: '#FFD84D',
  ivoire: '#F7F4EE',
  rouge: '#D7261E',
  gris: '#2C2F36',
};
const GRIS = 'grayscale(1) brightness(0.8) contrast(0.9)';
const src = (nom: string) => staticFile(`chatgpt/${nom}.png`);

// Repères en secondes du film (voix + 0,3 s), mesurés sur les pauses de la voix et avec WhisperX.
export const T = {
  lignes: 0.55,
  chatgpt: 1.73,
  corrections: 3.0,
  mediocre: 4.21,
  balayage: 5.42,
  chatgptPro: 5.78,
  prix: 6.98,
  versExpose: 9.4,
  expose: 9.53,
  exposeOui: 10.53,
  excellent: 11.3,
  versRapport: 12.28,
  rapport: 12.41,
  rapportOui: 13.64,
  versCV: 15.4,
  cv: 15.52,
  cvOui: 16.43,
  appel: 16.9,
  versCommerce: 18.52,
  commerce: 18.65,
  commerceOui: 19.7,
  commandes: 20.1,
  versPrix: 21.33,
  prix2: 21.46,
  cestTout: 22.97,
  versTel: 23.75,
  ecris: 23.89,
  n1: 24.95,
  n2: 26.13,
  n3: 27.6,
  message: 27.9,
  envoi: 28.2,
  versFin: 28.85,
  finPro: 29.05,
  finPrix: 29.55,
  finNumero: 29.85,
  slogan: 30.33,
  pro: 32.05,
};

// ---------- Outils ----------

/** Affiche ses enfants de l'image `de` (incluse) à l'image `a` (exclue). */
const Entre: React.FC<{de: number; a: number; children: React.ReactNode}> = ({de, a, children}) => {
  const fr = useCurrentFrame();
  return fr >= de && fr < a ? <>{children}</> : null;
};

/** Un plan qui entre et sort en poussant le précédent (vers le haut ou vers la gauche). */
const Plan: React.FC<{entre?: number; sort?: number; sens: 'haut' | 'gauche'; sensSortie?: 'haut' | 'gauche'; children: React.ReactNode}> = ({
  entre, sort, sens, sensSortie, children,
}) => {
  const fr = useCurrentFrame();
  const pIn = entre === undefined ? 1 : at(fr, f(entre), 10, ease.inOut);
  const pOut = sort === undefined ? 0 : at(fr, f(sort), 10, ease.inOut);
  const so = sensSortie ?? sens;
  const x = (sens === 'gauche' ? (1 - pIn) * 1920 : 0) - (so === 'gauche' ? pOut * 1920 : 0);
  const y = (sens === 'haut' ? (1 - pIn) * 1080 : 0) - (so === 'haut' ? pOut * 1080 : 0);
  return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px)`, overflow: 'hidden'}}>{children}</AbsoluteFill>;
};

/** Position de la ligne menthe pendant un balayage. */
type Sens = 'gd' | 'dg';
const ligneX = (fr: number, debut: number, sens: Sens, dur = 14) => {
  const p = at(fr, f(debut), dur, ease.glide);
  return sens === 'gd' ? mix(p, -90, 2010) : mix(p, 2010, -90);
};
const coupeAvant = (X: number, sens: Sens) => {
  const x = clamp(X, 0, 1920);
  return sens === 'gd' ? `inset(0 0 0 ${x}px)` : `inset(0 ${1920 - x}px 0 0)`;
};
const coupeApres = (X: number, sens: Sens) => {
  const x = clamp(X, 0, 1920);
  return sens === 'gd' ? `inset(0 ${1920 - x}px 0 0)` : `inset(0 0 0 ${x}px)`;
};

/** La ligne menthe, comme un curseur géant, avec son halo. */
const LigneMenthe: React.FC<{X: number}> = ({X}) => {
  if (X < -60 || X > 1980) return null;
  return (
    <>
      <div style={{position: 'absolute', left: X - 140, top: 0, width: 280, height: 1080, background: 'radial-gradient(ellipse 50% 70% at 50% 50%, rgba(94,242,195,0.38), rgba(16,163,127,0) 70%)', mixBlendMode: 'screen'}} />
      <div style={{position: 'absolute', left: X - 4, top: 0, width: 8, height: 1080, background: C.mentheVive, boxShadow: `0 0 24px 6px rgba(94,242,195,0.9), 0 0 70px 18px rgba(16,163,127,0.6)`}} />
    </>
  );
};

/** Avant / après : la ligne menthe remplace `avant` (gris) par `apres`. `encre` reste en couleur du côté avant. */
const Balayage: React.FC<{debut: number; sens: Sens; gris?: boolean; avant: React.ReactNode; apres: React.ReactNode; encre?: React.ReactNode}> = ({
  debut, sens, gris = true, avant, apres, encre,
}) => {
  const fr = useCurrentFrame();
  const X = ligneX(fr, debut, sens);
  const fini = fr >= f(debut) + 14;
  const pasCommence = fr < f(debut);
  return (
    <AbsoluteFill>
      {!fini && <AbsoluteFill style={{clipPath: coupeAvant(X, sens), filter: gris ? GRIS : undefined}}>{avant}</AbsoluteFill>}
      {!fini && encre && <AbsoluteFill style={{clipPath: coupeAvant(X, sens)}}>{encre}</AbsoluteFill>}
      {!pasCommence && <AbsoluteFill style={{clipPath: coupeApres(X, sens)}}>{apres}</AbsoluteFill>}
      <LigneMenthe X={X} />
    </AbsoluteFill>
  );
};

/** Un personnage détouré (PNG 1600 × 2000), placé par ses yeux.
 *  Dans la pose : `oeil` = milieu des yeux et `visage` = largeur du visage, en pixels de l'image (mesurés sur la série du 16/12).
 *  À l'écran : le milieu des yeux tombe en (x, y) et le visage mesure `visage` px. L'avant et l'après se superposent ainsi. */
type Pose = {img: string; flip?: boolean; oeil: [number, number]; visage: number};
const Personne: React.FC<{pose: Pose; x: number; y: number; visage: number; style?: React.CSSProperties}> = ({pose, x, y, visage, style}) => {
  const e = visage / pose.visage;
  const ox = pose.flip ? 1600 - pose.oeil[0] : pose.oeil[0];
  return (
    <Img
      src={src(pose.img)}
      style={{position: 'absolute', left: x - ox * e, top: y - pose.oeil[1] * e, width: 1600 * e, height: 2000 * e, maxWidth: 'none', transform: pose.flip ? 'scaleX(-1)' : undefined, ...style}}
    />
  );
};

const POSES = {
  etudiantA: {img: 'P1-A-Etudiant-decu', oeil: [827, 460], visage: 517},
  etudiantB: {img: 'P1-B-Etudiant-fier', oeil: [823, 337], visage: 583},
  stagiaireA: {img: 'P2-A-Stagiaire-perplexe', oeil: [750, 477], visage: 433},
  stagiaireB: {img: 'P2-B-Stagiaire-fiere', oeil: [790, 330], visage: 445},
  emploiA: {img: 'P3-A-Emploi-attend', oeil: [810, 363], visage: 600},
  emploiB: {img: 'P3-B-Emploi-decroche', oeil: [687, 950], visage: 500},
  commerceA: {img: 'P4-A-Commercante-ennui', oeil: [683, 943], visage: 433},
  commerceB: {img: 'P4-B-Commercante-ravie', oeil: [750, 943], visage: 450},
} satisfies Record<string, Pose>;

/** Place des personnages dans les avant / après : à gauche ou à droite de l'image. */
type Place = {x: number; y: number; visage: number};
const PLACE: Record<'gauche' | 'droite', Place> = {
  gauche: {x: 430, y: 400, visage: 300},
  droite: {x: 1490, y: 400, visage: 300},
};
const DOC_DROITE = 1380;
const DOC_GAUCHE = 580;
const PAPIER_W = 480;
const PAPIER_H = Math.round(PAPIER_W * 1.414);
const PAPIER_TOP = 292;

/** Fonds. */
const FondChambre: React.FC<{couleur?: boolean}> = ({couleur}) => {
  const fr = useCurrentFrame();
  const v = live(fr, {seed: 4, drift: 6, push: 0.01});
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Img src={src('D1-Chambre-nuit')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(1.1) ${v.transform}`, filter: `blur(7px) brightness(${couleur ? 0.62 : 0.5})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(11,16,32,0.1), rgba(11,16,32,0.55))'}} />
    </AbsoluteFill>
  );
};
const FondGris: React.FC = () => <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 80% at 50% 40%, #454850, #1c1e22)'}} />;
const FondPro: React.FC<{cote?: 'gauche' | 'droite' | 'centre'; seed?: number}> = ({cote = 'centre', seed = 1}) => {
  const fr = useCurrentFrame();
  const v = live(fr, {seed, drift: 8});
  const gx = cote === 'gauche' ? '22%' : cote === 'droite' ? '78%' : '50%';
  return (
    <AbsoluteFill style={{background: C.nuit, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at ${gx} 60%, rgba(16,163,127,0.42), rgba(16,163,127,0) 45%)`, transform: v.transform}} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 80% 10%, rgba(94,242,195,0.12), rgba(0,0,0,0) 40%)'}} />
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(247,244,238,0.16) 1.5px, transparent 1.6px)', backgroundSize: '32px 32px', opacity: 0.5, transform: `translate(${v.x * 0.5}px, ${v.y * 0.5}px)`}} />
    </AbsoluteFill>
  );
};

/** Texte qui arrive (monte et se précise). */
const Texte: React.FC<{a: number; x: number; y: number; align?: 'left' | 'center'; style: React.CSSProperties; children: React.ReactNode}> = ({a, x, y, align = 'center', style, children}) => {
  const fr = useCurrentFrame();
  if (fr < f(a)) return null;
  const p = at(fr, f(a), 12, ease.out);
  return (
    <div style={{position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.05, opacity: clamp((fr - f(a)) / 3), transform: `translate(${align === 'center' ? '-50%' : '0'}, calc(-50% + ${(1 - p) * 36}px))`, filter: p < 0.999 ? `blur(${(1 - p) * 8}px)` : undefined, ...style}}>
      {children}
    </div>
  );
};

/** Texte tapé lettre par lettre, avec un curseur menthe qui clignote ensuite. */
const Tape: React.FC<{a: number; parties: {t: string; color?: string}[]; x: number; y: number; size: number; align?: 'left' | 'center'; curseur?: boolean; pas?: number}> = ({
  a, parties, x, y, size, align = 'center', curseur = true, pas = 1.65,
}) => {
  const fr = useCurrentFrame();
  if (fr < f(a)) return null;
  const total = parties.reduce((n, p) => n + p.t.length, 0);
  const n = Math.min(total, Math.floor((fr - f(a)) / pas) + 1);
  let reste = n;
  const visible = parties.map((p) => {
    const k = Math.max(0, Math.min(p.t.length, reste));
    reste -= k;
    return {...p, t: p.t.slice(0, k)};
  });
  const fini = n >= total;
  const allume = !fini || Math.floor((fr - f(a) - total * pas) / 15) % 2 === 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : '0'}, -50%)`, fontFamily: fonts.mono, fontWeight: 600, fontSize: size, letterSpacing: '-0.03em', whiteSpace: 'nowrap', lineHeight: 1, display: 'flex', alignItems: 'center'}}>
      {/* Le texte complet, invisible, garde la largeur finale : le mot ne glisse pas pendant la frappe. */}
      <span style={{visibility: 'hidden', whiteSpace: 'pre'}}>{parties.map((p) => p.t).join('')}</span>
      <span style={{position: 'absolute', left: 0, top: 0, display: 'flex', alignItems: 'center', height: '100%'}}>
        {visible.map((p, i) => (
          <span key={i} style={{color: p.color ?? C.ivoire, whiteSpace: 'pre'}}>{p.t}</span>
        ))}
        {curseur && <span style={{display: 'inline-block', width: size * 0.09, height: size * 0.95, marginLeft: size * 0.06, background: C.mentheVive, opacity: allume ? 1 : 0, boxShadow: '0 0 18px rgba(94,242,195,0.8)'}} />}
      </span>
    </div>
  );
};

/** Un trait de surligneur jaune qui passe derrière un texte. */
const Surligne: React.FC<{a: number; w: number; h: number; x: number; y: number; dur?: number}> = ({a, w, h, x, y, dur = 8}) => {
  const fr = useCurrentFrame();
  if (fr < f(a)) return null;
  const p = at(fr, f(a), dur, ease.out);
  return <div style={{position: 'absolute', left: x, top: y, width: w * p, height: h, background: C.surligneur, borderRadius: 6, transform: 'skewX(-8deg) rotate(-1.5deg)', opacity: 0.95}} />;
};

// ---------- Papier, feutre et documents ----------

/** Une feuille posée : fond papier + texture (O1 froissée ou O2 lisse) en multiplication. */
const Feuille: React.FC<{froissee?: boolean; children?: React.ReactNode}> = ({froissee, children}) => {
  const w = PAPIER_W;
  const h = PAPIER_H;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 4, background: froissee ? '#E8E4DA' : C.papier, boxShadow: '0 30px 60px rgba(0,0,0,0.45), 0 4px 10px rgba(0,0,0,0.25)'}}>
      <Img
        src={src(froissee ? 'O1-Feuille-froissee' : 'O2-Feuille-lisse')}
        style={{position: 'absolute', left: (-80 * w) / 1440, top: (-113 * h) / 2037, width: (1600 * w) / 1440, height: (2263 * h) / 2037, maxWidth: 'none', mixBlendMode: 'multiply', opacity: froissee ? 1 : 0.7}}
      />
      {children}
    </div>
  );
};

/** Place une feuille (et l'encre qui va dessus) au même endroit dans plusieurs calques. */
const SurFeuille: React.FC<{cx: number; rot: number; entree?: number; children: React.ReactNode}> = ({cx, rot, entree, children}) => {
  const fr = useCurrentFrame();
  const p = entree === undefined ? 1 : at(fr, f(entree), 16, ease.out);
  return (
    <div style={{position: 'absolute', left: cx - PAPIER_W / 2, top: PAPIER_TOP, width: PAPIER_W, height: PAPIER_H, transform: `translate(${(1 - p) * 420}px, ${(1 - p) * 60}px) rotate(${rot + (1 - p) * 10}deg)`, opacity: entree === undefined ? 1 : clamp((fr - f(entree)) / 3)}}>
      {children}
    </div>
  );
};

/** Brouillon : un bloc de lignes serrées, sans titres. `progression` 0..1 fait apparaître les lignes. */
const Brouillon: React.FC<{titre: string; progression?: number; seed?: number}> = ({titre, progression = 1, seed = 3}) => {
  const n = 24;
  const montrees = progression * n;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 34, fontFamily: 'Times New Roman, serif', fontSize: 24, color: '#5b5b5b', transform: 'rotate(-1.5deg)'}}>{titre}</div>
      {Array.from({length: n}, (_, i) => {
        if (i >= montrees) return null;
        const part = clamp(montrees - i);
        const w = (PAPIER_W - 80) * (0.62 + 0.36 * rand(seed + i * 3));
        return <div key={i} style={{position: 'absolute', left: 40 + rand(seed + i) * 8, top: 80 + i * 23, width: w * part, height: 6, borderRadius: 3, background: '#8d8d8d', transform: `rotate(${(rand(seed + i * 7) - 0.5) * 1.2}deg)`}} />;
      })}
    </>
  );
};
/** Ligne de texte simulée pour les documents propres. */
const Barre: React.FC<{x: number; y: number; w: number; h?: number; c?: string}> = ({x, y, w, h = 6, c = '#C4C8D0'}) => <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 3, background: c}} />;

/** Apparition rapide, élément par élément, d'un document qui s'organise. */
const useOrdre = (debut: number) => {
  const fr = useCurrentFrame();
  return (i: number) => {
    const d = f(debut) + 2 + i * 3;
    const p = at(fr, d, 10, ease.out);
    return {opacity: clamp((fr - d) / 3), transform: `translateY(${(1 - p) * 18}px)`};
  };
};

const ExposePropre: React.FC<{debut: number}> = ({debut}) => {
  const o = useOrdre(debut);
  const W = PAPIER_W - 80;
  const section = (i: number, y: number, titre: string, lignes: number[]) => (
    <div style={{position: 'absolute', left: 0, top: 0, ...o(i)}}>
      <div style={{position: 'absolute', left: 40, top: y, fontFamily: fonts.inter, fontWeight: 700, fontSize: 17, color: C.menthe, whiteSpace: 'nowrap'}}>{titre}</div>
      {lignes.map((k, j) => <Barre key={j} x={40} y={y + 30 + j * 17} w={W * k} />)}
    </div>
  );
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, right: 40, ...o(0)}}>
        <div style={{fontFamily: fonts.inter, fontWeight: 800, fontSize: 28, color: C.encre, lineHeight: 1.1, letterSpacing: '-0.02em'}}>L’eau potable au Cameroun</div>
        <div style={{fontFamily: fonts.inter, fontSize: 13, color: '#7a8090', marginTop: 8}}>Exposé de géographie · Junior K.</div>
        <div style={{height: 3, width: 70, background: C.menthe, marginTop: 14, borderRadius: 2}} />
      </div>
      {section(1, 150, 'I. Introduction', [0.95, 0.9, 0.62])}
      <div style={{position: 'absolute', left: 36, top: 283, width: W * 0.7, height: 14, background: 'rgba(255,216,77,0.75)', borderRadius: 3, ...o(2)}} />
      {section(2, 250, 'II. Les causes', [0.92, 0.7, 0.96, 0.5])}
      {section(3, 365, 'III. Les solutions', [0.97, 0.88, 0.6])}
      {section(4, 465, 'Conclusion', [0.9, 0.55])}
    </>
  );
};

const RapportPropre: React.FC<{debut: number}> = ({debut}) => {
  const o = useOrdre(debut);
  const W = PAPIER_W - 80;
  const sommaire = ['Présentation de l’entreprise', 'Missions réalisées', 'Résultats', 'Bilan du stage'];
  const barres = [0.45, 0.62, 0.55, 0.8, 0.95];
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, right: 40, ...o(0)}}>
        <div style={{fontFamily: fonts.inter, fontWeight: 800, fontSize: 28, color: C.encre, letterSpacing: '-0.02em'}}>Rapport de stage</div>
        <div style={{fontFamily: fonts.inter, fontSize: 13, color: '#7a8090', marginTop: 8}}>Grâce A. · Service comptabilité</div>
        <div style={{height: 3, width: 70, background: C.menthe, marginTop: 14, borderRadius: 2}} />
      </div>
      <div style={{position: 'absolute', left: 40, top: 140, width: W, ...o(1)}}>
        <div style={{fontFamily: fonts.inter, fontWeight: 700, fontSize: 16, color: C.menthe, marginBottom: 10}}>Sommaire</div>
        {sommaire.map((s, i) => (
          <div key={s} style={{display: 'flex', alignItems: 'baseline', gap: 6, fontFamily: fonts.inter, fontSize: 14, color: C.encre, marginBottom: 7}}>
            <span style={{whiteSpace: 'nowrap'}}>{i + 1}. {s}</span>
            <span style={{flex: 1, borderBottom: '2px dotted #b9bdc6', transform: 'translateY(-3px)'}} />
            <span>{3 + i * 4}</span>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 40, top: 320, width: W, height: 150, ...o(2)}}>
        <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: 2, background: '#c4c8d0'}} />
        {barres.map((b, i) => (
          <div key={i} style={{position: 'absolute', bottom: 2, left: 20 + i * 72, width: 44, height: 140 * b, background: i === 4 ? C.menthe : '#9fe3cd', borderRadius: '4px 4px 0 0'}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: 40, top: 500, width: W, ...o(3)}}>
        {[0, 1, 2, 3].map((r) => (
          <div key={r} style={{display: 'flex', gap: 10, marginBottom: 9}}>
            {[0.4, 0.3, 0.3].map((c, j) => <div key={j} style={{width: W * c - 7, height: r === 0 ? 10 : 7, background: r === 0 ? C.encre : '#d3d6dc', borderRadius: 3}} />)}
          </div>
        ))}
      </div>
      <Barre x={40} y={600} w={W * 0.85} />
      <Barre x={40} y={617} w={W * 0.6} />
    </>
  );
};

const CVPropre: React.FC<{debut: number}> = ({debut}) => {
  const o = useOrdre(debut);
  const W = PAPIER_W - 80;
  const section = (i: number, y: number, titre: string, lignes: number[]) => (
    <div style={{position: 'absolute', left: 0, top: 0, ...o(i)}}>
      <div style={{position: 'absolute', left: 40, top: y, fontFamily: fonts.inter, fontWeight: 700, fontSize: 16, color: C.menthe}}>{titre}</div>
      {lignes.map((k, j) => <Barre key={j} x={40} y={y + 28 + j * 17} w={W * k} />)}
    </div>
  );
  const competences = [0.9, 0.75, 0.6];
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 0, width: PAPIER_W, height: 150, background: C.encre, ...o(0)}}>
        <div style={{position: 'absolute', left: 34, top: 25, width: 100, height: 100, borderRadius: '50%', overflow: 'hidden', border: `3px solid ${C.menthe}`, backgroundImage: `url(${src('P3-B-Emploi-decroche')})`, backgroundSize: `${1600 * 0.17}px ${2000 * 0.17}px`, backgroundPosition: `${-(690 * 0.17 - 50)}px ${-(985 * 0.17 - 50)}px`}} />
        <div style={{position: 'absolute', left: 156, top: 42, fontFamily: fonts.inter, fontWeight: 800, fontSize: 28, color: C.ivoire, letterSpacing: '-0.02em'}}>Serge M.</div>
        <div style={{position: 'absolute', left: 156, top: 82, fontFamily: fonts.inter, fontWeight: 600, fontSize: 15, color: C.mentheVive}}>Comptable junior</div>
      </div>
      {section(1, 180, 'Expérience', [0.95, 0.8, 0.9, 0.55])}
      {section(2, 300, 'Formation', [0.9, 0.7])}
      <div style={{position: 'absolute', left: 0, top: 0, ...o(3)}}>
        <div style={{position: 'absolute', left: 40, top: 390, fontFamily: fonts.inter, fontWeight: 700, fontSize: 16, color: C.menthe}}>Compétences</div>
        {competences.map((c, j) => (
          <div key={j} style={{position: 'absolute', left: 40, top: 425 + j * 30}}>
            <Barre x={0} y={0} w={110} />
            <div style={{position: 'absolute', left: 140, top: -2, width: W - 140, height: 10, borderRadius: 5, background: '#e3e6ea'}}>
              <div style={{width: `${c * 100}%`, height: '100%', borderRadius: 5, background: C.menthe}} />
            </div>
          </div>
        ))}
      </div>
      {section(4, 530, 'Langues', [0.5, 0.42])}
    </>
  );
};

/** Écriture au feutre rouge, avec le feutre (O3) qui suit la pointe. */
const Feutre: React.FC<{a: number; dur?: number; x: number; y: number; w: number; size: number; rot?: number; texte: string; souligne?: boolean}> = ({
  a, dur = 0.65, x, y, w, size, rot = -6, texte, souligne,
}) => {
  const fr = useCurrentFrame();
  if (fr < f(a) - 8) return null;
  const p = at(fr, f(a), f(dur), ease.inOut);
  const entre = at(fr, f(a) - 8, 8, ease.out);
  const sort = at(fr, f(a + dur) + 2, 10, ease.in);
  const pointe = {x: p * w, y: size * 0.18 + Math.sin(p * 40) * 3};
  const hFeutre = 230;
  const kf = hFeutre / 1200;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%'}}>
      <div style={{position: 'absolute', left: 0, top: -size * 0.62, fontFamily: fonts.hand, fontWeight: 700, fontSize: size, color: C.rouge, whiteSpace: 'nowrap', lineHeight: 1.2, clipPath: `inset(-30% ${(1 - p) * 100}% -30% 0)`, width: w}}>
        {texte}
      </div>
      {souligne && <div style={{position: 'absolute', left: 0, top: size * 0.42, width: w * clamp((p - 0.6) / 0.4), height: 5, borderRadius: 3, background: C.rouge, transform: 'rotate(-1deg)'}} />}
      {sort < 1 && (
        <Img src={src('O3-Feutre-rouge')} style={{position: 'absolute', left: pointe.x - 50 * kf + (1 - entre) * 160 + sort * 220, top: pointe.y - 1148 * kf + (1 - entre) * 120 + sort * 160, width: 850 * kf, height: hFeutre, opacity: entre * (1 - sort), filter: 'drop-shadow(8px 16px 10px rgba(0,0,0,0.35))'}} />
      )}
    </div>
  );
};

/** Trait rouge qui souligne une faute. */
const Faute: React.FC<{a: number; x: number; y: number; w: number}> = ({a, x, y, w}) => {
  const fr = useCurrentFrame();
  if (fr < f(a)) return null;
  const p = at(fr, f(a), 7, ease.out);
  return (
    <svg width={w + 10} height={20} style={{position: 'absolute', left: x, top: y}}>
      <path d={`M 2 10 Q ${w * 0.25} 2 ${w * 0.5} 10 T ${w} 10`} pathLength={1} stroke={C.rouge} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - p} />
    </svg>
  );
};

/** Question et réponse au-dessus de la feuille. */
const Question: React.FC<{a: number; cx: number; texte: string}> = ({a, cx, texte}) => (
  <Texte a={a} x={cx} y={150} style={{fontFamily: fonts.inter, fontWeight: 700, fontSize: 74, letterSpacing: '-0.03em', color: C.ivoire}}>
    {texte}
  </Texte>
);
const Reponse: React.FC<{a: number; cx: number; texte: string}> = ({a, cx, texte}) => (
  <Texte a={a} x={cx} y={232} style={{fontFamily: fonts.inter, fontWeight: 600, fontSize: 46, letterSpacing: '-0.02em', color: C.mentheVive}}>
    {texte}
  </Texte>
);

/** Étiquette « Version gratuite ». */
const Etiquette: React.FC<{a: number; cx: number}> = ({a, cx}) => {
  const fr = useCurrentFrame();
  if (fr < f(a)) return null;
  const p = at(fr, f(a), 10, ease.back);
  return (
    <div style={{position: 'absolute', left: cx, top: 168, transform: `translate(-50%, -50%) scale(${mix(p, 0.7, 1)})`, opacity: clamp((fr - f(a)) / 3), padding: '14px 30px', borderRadius: 40, border: '3px solid rgba(247,244,238,0.6)', fontFamily: fonts.inter, fontWeight: 700, fontSize: 40, color: C.ivoire, letterSpacing: '0.02em', whiteSpace: 'nowrap'}}>
      ChatGPT · version gratuite
    </div>
  );
};

// ---------- Plans ----------

// 1 · La version gratuite : l'étudiant déçu, la copie brouillonne, « Peut mieux faire ».
const encreGratuit = (anime: boolean) => (
  <SurFeuille cx={DOC_DROITE} rot={-4} entree={anime ? 0.15 : undefined}>
    <Faute a={anime ? T.corrections : 0} x={60} y={208} w={180} />
    <Faute a={anime ? T.corrections + 0.35 : 0} x={150} y={392} w={210} />
    <Feutre a={anime ? T.mediocre : -2} x={96} y={600} w={370} size={64} texte="Peut mieux faire" />
  </SurFeuille>
);
const ScenePapierGratuit: React.FC<{anime: boolean}> = ({anime}) => {
  const fr = useCurrentFrame();
  const progression = anime ? at(fr, f(T.lignes), f(2.9), ease.linear) : 1;
  return (
    <SurFeuille cx={DOC_DROITE} rot={-4} entree={anime ? 0.15 : undefined}>
      <Feuille froissee>
        <Brouillon titre="exposé geographie" progression={progression} />
      </Feuille>
    </SurFeuille>
  );
};
const EtudiantGratuit: React.FC<{anime: boolean}> = ({anime}) => {
  const fr = useCurrentFrame();
  const p = anime ? at(fr, 0, 16, ease.out) : 1;
  const v = live(fr, {seed: 11, drift: 4, push: 0.012});
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - p) * -160}px) ${v.transform}`}}>
      <Personne pose={POSES.etudiantA} {...PLACE.gauche} />
    </div>
  );
};

// 2 · L'offre : « ChatGPT Pro », puis le prix.
const Offre: React.FC = () => {
  const fr = useCurrentFrame();
  const prixP = at(fr, f(T.prix), 9, ease.out);
  const v = live(fr, {seed: 21, drift: 4, push: 0.01, start: f(T.balayage)});
  return (
    <AbsoluteFill>
      <FondPro seed={21} />
      <div style={{position: 'absolute', inset: 0, transform: v.transform}}>
        <Tape a={T.chatgptPro} parties={[{t: 'ChatGPT'}, {t: ' Pro', color: C.mentheVive}]} x={960} y={330} size={150} />
        {fr >= f(T.prix) && (
          <>
            <Surligne a={T.prix + 0.12} x={960 - 330} y={600} w={660} h={95} />
            <div style={{position: 'absolute', left: 960, top: 600, transform: `translate(-50%, -50%) scale(${mix(prixP, 1.35, 1)})`, filter: prixP < 0.999 ? `blur(${(1 - prixP) * 12}px)` : undefined, opacity: clamp((fr - f(T.prix)) / 2), fontFamily: fonts.inter, fontWeight: 800, fontSize: 250, letterSpacing: '-0.04em', color: C.ivoire, lineHeight: 1, whiteSpace: 'nowrap', textShadow: '0 10px 40px rgba(0,0,0,0.35)'}}>
              2 000
            </div>
          </>
        )}
        <Texte a={T.prix + 0.35} x={960} y={790} style={{fontFamily: fonts.inter, fontWeight: 700, fontSize: 84, letterSpacing: '-0.02em', color: C.ivoire}}>
          FCFA <span style={{color: C.mentheVive}}>/ mois</span>
        </Texte>
      </div>
    </AbsoluteFill>
  );
};

// 3 à 6 · Les quatre avant / après.
type Cote = 'gauche' | 'droite';
const AvantApres: React.FC<{
  cote: Cote;
  oui: number;
  question: {a: number; t: string};
  reponse: string;
  fondAvant: React.ReactNode;
  fondApres: React.ReactNode;
  poseA: Pose;
  poseB: Pose;
  docAvant: React.ReactNode;
  docApres: React.ReactNode;
  encreAvant?: React.ReactNode;
  extraApres?: React.ReactNode;
  seed: number;
  debut: number;
  place?: Partial<Place>;
}> = ({cote, oui, question, reponse, fondAvant, fondApres, poseA, poseB, docAvant, docApres, encreAvant, extraApres, seed, debut, place}) => {
  const fr = useCurrentFrame();
  const v = live(fr, {seed, drift: 4, push: 0.012, start: f(debut)});
  const pos = {...PLACE[cote], ...place};
  const cx = cote === 'gauche' ? DOC_DROITE : DOC_GAUCHE;
  const sens: Sens = cote === 'gauche' ? 'gd' : 'dg';
  const rebond = at(fr, f(oui) + 6, 12, ease.back);
  return (
    <Balayage
      debut={oui}
      sens={sens}
      avant={
        <AbsoluteFill>
          {fondAvant}
          <div style={{position: 'absolute', inset: 0, transform: v.transform}}>
            <Personne pose={poseA} {...pos} />
            {docAvant}
            <Question a={question.a} cx={cx} texte={question.t} />
          </div>
        </AbsoluteFill>
      }
      encre={encreAvant && <div style={{position: 'absolute', inset: 0, transform: v.transform}}>{encreAvant}</div>}
      apres={
        <AbsoluteFill>
          {fondApres}
          <div style={{position: 'absolute', inset: 0, transform: v.transform}}>
            <div style={{position: 'absolute', inset: 0, transform: `scale(${mix(rebond, 0.985, 1)})`, transformOrigin: cote === 'gauche' ? '20% 100%' : '80% 100%'}}>
              <Personne pose={poseB} {...pos} />
            </div>
            {docApres}
            <Question a={question.a} cx={cx} texte={question.t} />
            <Reponse a={oui + 0.25} cx={cx} texte={reponse} />
            {extraApres}
          </div>
        </AbsoluteFill>
      }
    />
  );
};

const Expose: React.FC = () => (
  <AvantApres
    cote="gauche"
    oui={T.exposeOui}
    question={{a: T.expose, t: 'Ton exposé ?'}}
    reponse="Clair et bien construit."
    fondAvant={<FondChambre />}
    fondApres={<FondChambre couleur />}
    poseA={POSES.etudiantA}
    poseB={POSES.etudiantB}
    docAvant={<ScenePapierGratuit anime={false} />}
    encreAvant={encreGratuit(false)}
    docApres={
      <SurFeuille cx={DOC_DROITE} rot={1.5}>
        <Feuille>
          <ExposePropre debut={T.exposeOui} />
        </Feuille>
        <Feutre a={T.excellent} x={186} y={610} w={262} size={66} rot={-8} texte="Excellent !" souligne />
      </SurFeuille>
    }
    seed={31}
    debut={T.versExpose}
  />
);

const Rapport: React.FC = () => (
  <AvantApres
    cote="droite"
    oui={T.rapportOui}
    question={{a: T.rapport, t: 'Ton rapport de stage ?'}}
    reponse="Propre et professionnel."
    fondAvant={<FondGris />}
    fondApres={<FondPro cote="droite" seed={41} />}
    poseA={POSES.stagiaireA}
    poseB={POSES.stagiaireB}
    docAvant={
      <SurFeuille cx={DOC_GAUCHE} rot={3.5}>
        <Feuille froissee>
          <Brouillon titre="rapport de stage" seed={17} />
        </Feuille>
      </SurFeuille>
    }
    docApres={
      <SurFeuille cx={DOC_GAUCHE} rot={-1.5}>
        <Feuille>
          <RapportPropre debut={T.rapportOui} />
        </Feuille>
      </SurFeuille>
    }
    seed={41}
    debut={T.versRapport}
  />
);

/** La bulle « Appel entrant » qui vibre près de l'oreille du chercheur d'emploi. */
const Appel: React.FC = () => {
  const fr = useCurrentFrame();
  if (fr < f(T.appel)) return null;
  const p = at(fr, f(T.appel), 10, ease.back);
  const vibre = Math.sin((fr - f(T.appel)) * 2.2) * 3 * (1 - at(fr, f(T.appel) + 24, 10));
  const ondes = [0, 1, 2].map((i) => ((fr - f(T.appel)) / 22 + i / 3) % 1);
  return (
    <div style={{position: 'absolute', left: 520, top: 150, transform: `scale(${mix(p, 0.6, 1)}) translateX(${vibre}px)`, transformOrigin: '0 50%', opacity: clamp((fr - f(T.appel)) / 3)}}>
      {ondes.map((o, i) => (
        <div key={i} style={{position: 'absolute', left: 40 - 30 * o, top: 40 - 30 * o, width: 60 + 60 * o, height: 60 + 60 * o, borderRadius: '50%', border: `3px solid ${C.mentheVive}`, opacity: 1 - o}} />
      ))}
      <div style={{position: 'absolute', left: 0, top: 0, display: 'flex', alignItems: 'center', gap: 18, padding: '18px 30px 18px 18px', borderRadius: 70, background: 'rgba(247,244,238,0.96)', boxShadow: '0 20px 50px rgba(0,0,0,0.4)', whiteSpace: 'nowrap'}}>
        <div style={{width: 84, height: 84, borderRadius: '50%', background: C.menthe, display: 'grid', placeItems: 'center'}}>
          <svg width={44} height={44} viewBox="0 0 24 24" fill="#fff">
            <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
          </svg>
        </div>
        <div style={{fontFamily: fonts.inter}}>
          <div style={{fontWeight: 800, fontSize: 38, color: C.encre, letterSpacing: '-0.02em'}}>Appel entrant</div>
          <div style={{fontWeight: 500, fontSize: 26, color: '#5d6472'}}>Recruteur · Entretien</div>
        </div>
      </div>
    </div>
  );
};

const CV: React.FC = () => (
  <AvantApres
    cote="gauche"
    oui={T.cvOui}
    question={{a: T.cv, t: 'Ton CV ?'}}
    reponse="Il donne envie de t’appeler."
    fondAvant={<FondGris />}
    fondApres={<FondPro cote="gauche" seed={51} />}
    poseA={POSES.emploiA}
    poseB={POSES.emploiB}
    docAvant={
      <SurFeuille cx={DOC_DROITE} rot={-3}>
        <Feuille froissee>
          <Brouillon titre="curriculum vitae" seed={29} />
        </Feuille>
      </SurFeuille>
    }
    docApres={
      <SurFeuille cx={DOC_DROITE} rot={1}>
        <Feuille>
          <CVPropre debut={T.cvOui} />
        </Feuille>
      </SurFeuille>
    }
    extraApres={<Appel />}
    seed={51}
    debut={T.versCV}
    place={{y: 430, visage: 310}}
  />
);

/** La publicité de la commerçante : terne avant, soignée après, puis les commandes qui tombent. */
const PUB = {cx: DOC_GAUCHE, top: 320, w: 560, h: 620};
const PubAvant: React.FC = () => (
  <div style={{position: 'absolute', left: PUB.cx - PUB.w / 2, top: PUB.top, width: PUB.w, height: PUB.h, background: '#e9e9e9', borderRadius: 8, transform: 'rotate(3deg)', boxShadow: '0 24px 50px rgba(0,0,0,0.4)', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 150, top: 90, width: 260, height: 200, overflow: 'hidden', transform: 'rotate(-4deg)', filter: 'blur(2.5px)'}}>
      <div style={{width: '100%', height: '100%', backgroundImage: `url(${src('P4-A-Commercante-ennui')})`, backgroundSize: '1100px 1375px', backgroundPosition: '-708px -962px'}} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontFamily: 'Times New Roman, serif', fontSize: 38, color: '#444'}}>vente pagne</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', fontFamily: 'Times New Roman, serif', fontSize: 22, color: '#777'}}>prix bon , venez voir</div>
  </div>
);
const PubApres: React.FC = () => {
  const o = useOrdre(T.commerceOui);
  return (
    <div style={{position: 'absolute', left: PUB.cx - PUB.w / 2, top: PUB.top, width: PUB.w, height: PUB.h, borderRadius: 22, transform: 'rotate(-1.5deg)', boxShadow: '0 30px 70px rgba(0,0,0,0.5)', overflow: 'hidden', background: '#2a0f3a'}}>
      <div style={{position: 'absolute', inset: 0, backgroundImage: `url(${src('P4-A-Commercante-ennui')})`, backgroundSize: '2080px 2600px', backgroundPosition: '-1300px -1720px', ...o(0)}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(42,15,58,0) 25%, rgba(42,15,58,0.92) 62%)'}} />
      <div style={{position: 'absolute', left: 34, top: 30, padding: '10px 22px', borderRadius: 30, background: C.surligneur, fontFamily: fonts.inter, fontWeight: 800, fontSize: 30, color: C.encre, ...o(1)}}>−20 % cette semaine</div>
      <div style={{position: 'absolute', left: 34, top: 330, fontFamily: fonts.inter, fontWeight: 800, fontSize: 64, lineHeight: 0.98, letterSpacing: '-0.035em', color: '#fff', ...o(2)}}>
        Nouveaux
        <br />
        pagnes wax
      </div>
      <div style={{position: 'absolute', left: 34, top: 500, fontFamily: fonts.inter, fontWeight: 600, fontSize: 24, color: '#ffd9a8', ...o(3)}}>Livraison rapide</div>
      <div style={{position: 'absolute', left: 34, top: 548, padding: '12px 24px', borderRadius: 14, background: C.menthe, fontFamily: fonts.inter, fontWeight: 700, fontSize: 24, color: '#fff', ...o(4)}}>Commander par message</div>
    </div>
  );
};
const Commandes: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((i) => {
        const d = f(T.commandes + i * 0.35);
        if (fr < d) return null;
        const p = at(fr, d, 12, ease.back);
        return (
          <div key={i} style={{position: 'absolute', left: PUB.cx + 80, top: 300 + i * 96, transform: `translateX(${(1 - p) * 60}px) scale(${mix(p, 0.7, 1)})`, transformOrigin: '0 50%', opacity: clamp((fr - d) / 3), display: 'flex', alignItems: 'center', gap: 14, padding: '14px 24px 14px 14px', borderRadius: 40, background: 'rgba(247,244,238,0.97)', boxShadow: '0 14px 34px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>
            <div style={{width: 50, height: 50, borderRadius: '50%', background: C.menthe, display: 'grid', placeItems: 'center'}}>
              <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            </div>
            <span style={{fontFamily: fonts.inter, fontWeight: 700, fontSize: 30, color: C.encre}}>Nouvelle commande</span>
          </div>
        );
      })}
    </>
  );
};

const Commerce: React.FC = () => (
  <AvantApres
    cote="droite"
    oui={T.commerceOui}
    question={{a: T.commerce, t: 'Et ton commerce ?'}}
    reponse="Des pubs qui font vendre."
    fondAvant={<FondGris />}
    fondApres={<FondPro cote="droite" seed={61} />}
    poseA={POSES.commerceA}
    poseB={POSES.commerceB}
    docAvant={<PubAvant />}
    docApres={<PubApres />}
    extraApres={<Commandes />}
    seed={61}
    debut={T.versCommerce}
  />
);

// 7 · Moment fort : les quatre personnages contents, « 2 000 » en grand.
const RANG: {pose: Pose; x: number; a: number}[] = [
  // Dans l'ordre d'affichage (le suivant passe devant). x = milieu des yeux, a = décalage d'entrée.
  {pose: POSES.etudiantB, x: 250, a: 0},
  {pose: POSES.stagiaireB, x: 1190, a: 0.16},
  {pose: POSES.emploiB, x: 730, a: 0.08},
  {pose: POSES.commerceB, x: 1660, a: 0.24},
];
const GrandPrix: React.FC = () => {
  const fr = useCurrentFrame();
  const prixP = at(fr, f(T.prix2), 9, ease.out);
  const v = live(fr, {seed: 71, drift: 4, push: 0.01, start: f(T.versPrix)});
  return (
    <AbsoluteFill>
      <FondPro seed={71} />
      <div style={{position: 'absolute', inset: 0, transform: v.transform}}>
        {RANG.map((r) => {
          const d = f(T.versPrix + 0.2 + r.a);
          const p = at(fr, d, 16, ease.back);
          return <Personne key={r.pose.img} pose={r.pose} x={r.x} y={720 + (1 - p) * 420} visage={175} />;
        })}
        {fr >= f(T.prix2) && (
          <>
            <Surligne a={T.prix2 + 0.12} x={960 - 330} y={235} w={660} h={95} />
            <div style={{position: 'absolute', left: 960, top: 235, transform: `translate(-50%, -50%) scale(${mix(prixP, 1.35, 1)})`, filter: prixP < 0.999 ? `blur(${(1 - prixP) * 12}px)` : undefined, opacity: clamp((fr - f(T.prix2)) / 2), fontFamily: fonts.inter, fontWeight: 800, fontSize: 250, letterSpacing: '-0.04em', color: C.ivoire, lineHeight: 1, whiteSpace: 'nowrap'}}>
              2 000
            </div>
          </>
        )}
        <Texte a={T.prix2 + 0.35} x={960} y={420} style={{fontFamily: fonts.inter, fontWeight: 700, fontSize: 72, letterSpacing: '-0.02em', color: C.ivoire}}>
          FCFA / mois
          {fr >= f(T.cestTout) && <span style={{color: C.mentheVive, opacity: clamp((fr - f(T.cestTout)) / 4)}}> · c’est tout !</span>}
        </Texte>
      </div>
    </AbsoluteFill>
  );
};

// 8 · Le numéro, groupe par groupe, et le message envoyé.
const GROUPES = [
  {t: '699', a: T.n1},
  {t: '598', a: T.n2},
  {t: '514', a: T.n3},
];
const K_TEL = 0.7;
const TEL = {left: 1060, top: -40};
const ECRAN = {x: TEL.left + 348 * K_TEL, y: TEL.top + 133 * K_TEL, w: 651 * K_TEL, h: 1268 * K_TEL};
const Telephone: React.FC = () => {
  const fr = useCurrentFrame();
  const v = live(fr, {seed: 81, drift: 5, push: 0.008, start: f(T.versTel)});
  const chiffres = GROUPES.map((g) => g.t).join('');
  const tapes = Math.max(0, ...GROUPES.map((g, i) => (fr >= f(g.a) ? i * 3 + Math.min(3, Math.floor((fr - f(g.a)) / 2) + 1) : 0)));
  const numero = chiffres.slice(0, tapes).replace(/(\d{3})(?=\d)/g, '$1 ');
  const ecrit = fr >= f(T.message) && fr < f(T.envoi);
  const bulle = at(fr, f(T.envoi), 14, ease.out);
  return (
    <AbsoluteFill>
      <FondPro cote="droite" seed={81} />
      <div style={{position: 'absolute', inset: 0, transform: v.transform}}>
        <Img src={staticFile('chatgpt/A2-Main-smartphone.png')} style={{position: 'absolute', left: TEL.left, top: TEL.top, width: 1333 * K_TEL, height: 2000 * K_TEL}} />
        <div style={{position: 'absolute', left: ECRAN.x, top: ECRAN.y, width: ECRAN.w, height: ECRAN.h, borderRadius: 46, overflow: 'hidden', background: '#0f1218', color: C.ivoire, fontFamily: fonts.inter}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 58, textAlign: 'center', fontSize: 30, fontWeight: 650}}>Nouveau message</div>
          <div style={{position: 'absolute', left: 28, right: 28, top: 130, height: 70, display: 'flex', alignItems: 'center', gap: 14, borderBottom: '2px solid rgba(247,244,238,0.12)'}}>
            <span style={{fontSize: 30, color: 'rgba(247,244,238,0.55)'}}>À :</span>
            <span style={{fontSize: 34, fontWeight: 650, fontVariantNumeric: 'tabular-nums'}}>{numero}</span>
            {fr >= f(T.n1) && fr < f(T.message) && <span style={{width: 3, height: 36, background: C.mentheVive, opacity: Math.floor(fr / 15) % 2 ? 1 : 0.2}} />}
          </div>
          {fr >= f(T.envoi) && (
            <div style={{position: 'absolute', right: 28, top: mix(bulle, 770, 300), display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, opacity: clamp((fr - f(T.envoi)) / 3)}}>
              <div style={{background: C.menthe, color: '#fff', fontSize: 31, fontWeight: 600, padding: '18px 24px', borderRadius: '28px 28px 8px 28px'}}>Je veux ChatGPT Pro</div>
              <div style={{fontSize: 22, color: 'rgba(247,244,238,0.55)', opacity: at(fr, f(T.envoi) + 10, 8)}}>Envoyé</div>
            </div>
          )}
          <div style={{position: 'absolute', left: 22, right: 22, bottom: 34, height: 74, display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{flex: 1, height: 70, borderRadius: 35, background: 'rgba(247,244,238,0.08)', display: 'flex', alignItems: 'center', padding: '0 24px', fontSize: 27, color: ecrit ? C.ivoire : 'rgba(247,244,238,0.4)'}}>
              {ecrit ? 'Je veux ChatGPT Pro' : 'Message'}
            </div>
            <div style={{width: 70, height: 70, borderRadius: 35, background: ecrit ? C.menthe : 'rgba(247,244,238,0.12)', display: 'grid', placeItems: 'center', transform: `scale(${1 - 0.12 * keys(fr, [[f(T.envoi) - 3, 0], [f(T.envoi), 1], [f(T.envoi) + 6, 0]], ease.out)})`}}>
              <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
            </div>
          </div>
        </div>
      </div>
      <Texte a={T.ecris} x={150} y={340} align="left" style={{fontFamily: fonts.inter, fontWeight: 600, fontSize: 84, letterSpacing: '-0.02em', color: C.ivoire}}>
        Écris-nous vite au
      </Texte>
      <div style={{position: 'absolute', left: 150, top: 530, transform: 'translateY(-50%)', display: 'flex', gap: 36, fontFamily: fonts.inter, fontWeight: 800, fontSize: 140, letterSpacing: '-0.02em', lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
        {GROUPES.map((g) => {
          if (fr < f(g.a)) return null;
          const p = at(fr, f(g.a), 12, ease.out);
          const flash = 1 - at(fr, f(g.a) + 8, 16, ease.inOut);
          return (
            <span key={g.t} style={{display: 'inline-block', opacity: clamp((fr - f(g.a)) / 3), transform: `translateY(${(1 - p) * 50}px)`, filter: p < 0.999 ? `blur(${(1 - p) * 10}px)` : undefined, color: flash > 0.5 ? C.surligneur : C.ivoire}}>
              {g.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 9 · Fin : la feuille « Excellent ! », ChatGPT Pro, le prix, le numéro et la signature.
const Fin: React.FC = () => {
  const fr = useCurrentFrame();
  const v = live(fr, {seed: 91, drift: 4, push: 0.008, start: f(T.versFin)});
  const feuille = at(fr, f(T.versFin) + 4, 18, ease.out);
  const finCurseur = Math.floor((fr - f(T.pro)) / 15) % 2 === 0;
  return (
    <AbsoluteFill>
      <FondPro cote="gauche" seed={91} />
      <div style={{position: 'absolute', inset: 0, transform: v.transform}}>
        {/* La feuille de l'exposé (centrée à x 1380 dans SurFeuille) ramenée à gauche, vers x 470. */}
        <div style={{position: 'absolute', inset: 0, transform: `translate(${-910 - (1 - feuille) * 300}px, ${(1 - feuille) * 40}px) scale(0.92)`, transformOrigin: '1380px 640px', opacity: feuille}}>
          <SurFeuille cx={DOC_DROITE} rot={-3}>
            <Feuille>
              <ExposePropre debut={-10} />
            </Feuille>
            <Feutre a={-3} x={186} y={610} w={262} size={66} rot={-8} texte="Excellent !" souligne />
          </SurFeuille>
        </div>
        <Tape a={T.finPro} parties={[{t: 'ChatGPT'}, {t: ' Pro', color: C.mentheVive}]} x={800} y={200} size={104} align="left" curseur={false} />
        <Texte a={T.finPrix} x={800} y={365} align="left" style={{display: 'flex', alignItems: 'baseline', gap: 30, fontFamily: fonts.inter, fontWeight: 800, fontSize: 104, letterSpacing: '-0.03em', color: C.ivoire}}>
          <span style={{position: 'relative'}}>
            <span style={{position: 'absolute', left: -10, right: -10, top: '52%', height: '42%', transformOrigin: '0 50%', transform: `scaleX(${at(fr, f(T.finPrix + 0.1), 8, ease.out)}) skewX(-8deg) rotate(-1.5deg)`, background: C.surligneur, borderRadius: 6, opacity: 0.95}} />
            <span style={{position: 'relative'}}>2 000</span>
          </span>
          <span style={{fontSize: 64, fontWeight: 700}}>FCFA <span style={{color: C.mentheVive}}>/ mois</span></span>
        </Texte>
        <Texte a={T.finNumero} x={802} y={500} align="left" style={{fontFamily: fonts.inter, fontWeight: 600, fontSize: 42, color: C.mentheVive}}>
          Écris-nous
        </Texte>
        <Texte a={T.finNumero} x={800} y={600} align="left" style={{fontFamily: fonts.inter, fontWeight: 800, fontSize: 128, letterSpacing: '-0.02em', color: C.ivoire, fontVariantNumeric: 'tabular-nums'}}>
          699 598 514
        </Texte>
        <Texte a={T.slogan} x={800} y={815} align="left" style={{fontFamily: fonts.inter, fontWeight: 650, fontSize: 66, letterSpacing: '-0.025em', color: C.ivoire}}>
          Ton travail a enfin l’air{' '}
          <span style={{color: C.mentheVive}}>{'pro.'.slice(0, fr < f(T.pro) ? 0 : Math.floor((fr - f(T.pro)) / 2) + 1)}</span>
          <span style={{display: 'inline-block', width: 7, height: 60, marginLeft: 6, transform: 'translateY(9px)', background: C.mentheVive, boxShadow: '0 0 16px rgba(94,242,195,0.8)', opacity: fr < f(T.pro) ? (Math.floor(fr / 12) % 2 ? 1 : 0.15) : finCurseur ? 1 : 0}} />
        </Texte>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Le film ----------
const Ouverture: React.FC = () => (
  <Balayage
    debut={T.balayage}
    sens="gd"
    avant={
      <AbsoluteFill>
        <FondChambre />
        <EtudiantGratuit anime />
        <ScenePapierGratuit anime />
        <Etiquette a={T.chatgpt} cx={DOC_DROITE} />
      </AbsoluteFill>
    }
    encre={encreGratuit(true)}
    apres={<Offre />}
  />
);

export const ChatGPTPro: React.FC = () => (
  <AbsoluteFill style={{background: C.nuit, fontFamily: fonts.inter, color: C.ivoire, overflow: 'hidden'}}>
    <Entre de={0} a={f(T.versExpose) + 11}>
      <Plan sens="haut" sort={T.versExpose}><Ouverture /></Plan>
    </Entre>
    <Entre de={f(T.versExpose)} a={f(T.versRapport) + 11}>
      <Plan sens="haut" sensSortie="gauche" entre={T.versExpose} sort={T.versRapport}><Expose /></Plan>
    </Entre>
    <Entre de={f(T.versRapport)} a={f(T.versCV) + 11}>
      <Plan sens="gauche" entre={T.versRapport} sort={T.versCV}><Rapport /></Plan>
    </Entre>
    <Entre de={f(T.versCV)} a={f(T.versCommerce) + 11}>
      <Plan sens="gauche" entre={T.versCV} sort={T.versCommerce}><CV /></Plan>
    </Entre>
    <Entre de={f(T.versCommerce)} a={f(T.versPrix) + 11}>
      <Plan sens="gauche" entre={T.versCommerce} sort={T.versPrix}><Commerce /></Plan>
    </Entre>
    <Entre de={f(T.versPrix)} a={f(T.versTel) + 11}>
      <Plan sens="gauche" entre={T.versPrix} sort={T.versTel}><GrandPrix /></Plan>
    </Entre>
    <Entre de={f(T.versTel)} a={DUREE + 1}>
      <Plan sens="gauche" entre={T.versTel}>
        <Balayage debut={T.versFin} sens="gd" gris={false} avant={<Telephone />} apres={<Fin />} />
      </Plan>
    </Entre>
    <Audio src={staticFile('chatgpt/mix.wav')} />
  </AbsoluteFill>
);
