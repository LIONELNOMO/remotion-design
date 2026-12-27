// « Le cadeau qu'on ouvre tous les soirs » · spot de Noël, 1920 × 1080, 30 i/s, 32 s.
// Voix du client (studio/public/tous-les-soirs/audio.mp3) décalée de 0,4 s, mixée par scripts/tous-les-soirs-audio.mjs.
// Tous les repères sont dans T, en secondes du film. Les textes restent éditables ici.
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {at, clamp, ease, keys, live, logScale, mix, rand} from '../../kit/motion';
import {fonts} from '../../kit/fonts';

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
export const DUREE = f(32);

const C = {
  noir: '#0B0507',
  nuit: '#160509',
  bordeaux: '#5A0A14',
  rouge: '#E50914',
  or: '#D9A441',
  ivoire: '#F7EBDD',
};
const OR_DEGRADE = 'linear-gradient(90deg, #7a4e12 0%, #f3d27a 42%, #d9a441 62%, #7a4e12 100%)';
const src = (nom: string) => staticFile(`tous-les-soirs/${nom}.png`);

// Repères en secondes du film (voix + 0,4 s). Mots mesurés avec WhisperX et faster-whisper.
export const T = {
  presse: 0.33,
  irisDebut: 0.5,
  irisFin: 1.85,
  prix: 2.07,
  fcfa: 2.51,
  trou: 3.5,
  netflix: 3.83,
  versBoite: 4.45,
  ouvre: 6.18,
  tousLesSoirs: 6.6,
  eclat: 7.2,
  ceSoir: 7.64,
  filmDeNoel: 8.46,
  demain: 9.51,
  taSerie: 10.18,
  reveillon: 11.02,
  plongee: 11.35,
  salon: 11.95,
  canape: 12.24,
  rubanFamille: 13.7,
  famille: 13.97,
  amis: 14.79,
  solo: 15.37,
  rubanAffiches: 16.0,
  affiches: 16.33,
  quandTuVeux: 18.19,
  versPrix: 18.8,
  grandPrix: 19.08,
  grandFcfa: 19.55,
  cestTout: 20.7,
  versTelephone: 21.2,
  ecris: 21.5,
  n1: 22.32,
  n2: 23.82,
  n3: 25.08,
  message: 25.3,
  envoi: 25.85,
  versFin: 26.2,
  finNetflix: 26.54,
  slogan: 27.43,
  slogan2: 28.48,
  joyeux: 29.69,
};

// ---------- Outils ----------

/** Un texte qui arrive (monte et se précise) puis repart éventuellement vers le haut. */
const Texte: React.FC<{
  a: number; // seconde d'arrivée
  sort?: number; // seconde de sortie
  x: number;
  y: number;
  align?: 'left' | 'center';
  style: React.CSSProperties;
  children: React.ReactNode;
}> = ({a, sort, x, y, align = 'left', style, children}) => {
  const fr = useCurrentFrame();
  const debut = f(a);
  if (fr < debut) return null;
  const p = at(fr, debut, 13, ease.out);
  const q = sort === undefined ? 0 : at(fr, f(sort), 9, ease.in);
  if (q >= 1) return null;
  const dy = (1 - p) * 42 - q * 90;
  const flou = (1 - p) * 10 + q * 10;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        whiteSpace: 'nowrap',
        lineHeight: 1,
        opacity: clamp((fr - debut) / 3) * (1 - q),
        transform: `translate(${align === 'center' ? '-50%' : '0'}, calc(-50% + ${dy}px))`,
        filter: flou > 0.05 ? `blur(${flou}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Écriture manuscrite dorée qui se trace de gauche à droite. */
const Manuscrit: React.FC<{a: number; dur?: number; x: number; y: number; size: number; color?: string; align?: 'left' | 'center'; children: string}> = ({
  a, dur = 0.7, x, y, size, color = C.or, align = 'center', children,
}) => {
  const fr = useCurrentFrame();
  if (fr < f(a)) return null;
  const p = at(fr, f(a), f(dur), ease.inOut);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${align === 'center' ? '-50%' : '0'}, -50%)`,
        fontFamily: fonts.hand,
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.1,
        color,
        whiteSpace: 'nowrap',
        padding: '0 0.15em',
        clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)`,
        textShadow: `0 0 ${size * 0.25}px rgba(217,164,65,0.45)`,
      }}
    >
      {children}
    </div>
  );
};

/** NETFLIX en lettres lumineuses, qui arrivent l'une après l'autre. */
const MotNetflix: React.FC<{a: number; size: number; x: number; y: number; align?: 'left' | 'center'}> = ({a, size, x, y, align = 'center'}) => {
  const fr = useCurrentFrame();
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${align === 'center' ? '-50%' : '0'}, -50%)`,
        fontFamily: fonts.inter,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: '-0.02em',
        lineHeight: 1,
        color: C.rouge,
        whiteSpace: 'nowrap',
        textShadow: `0 0 ${size * 0.12}px rgba(229,9,20,0.75), 0 0 ${size * 0.4}px rgba(229,9,20,0.4)`,
      }}
    >
      {'NETFLIX'.split('').map((l, i) => {
        const s = f(a) + i * 1.5;
        const p = at(fr, s, 11, ease.out);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: clamp((fr - s) / 2),
              transform: `scale(${mix(p, 1.4, 1)})`,
              filter: p < 0.999 ? `blur(${(1 - p) * 12}px)` : undefined,
            }}
          >
            {l}
          </span>
        );
      })}
    </div>
  );
};

/** Velours bordeaux en fond, assombri. */
const Velours: React.FC<{lumiere?: number; seed?: number}> = ({lumiere = 0.5, seed = 3}) => {
  const fr = useCurrentFrame();
  const v = live(fr, {seed, drift: 10, push: 0.01});
  return (
    <AbsoluteFill style={{background: C.noir, overflow: 'hidden'}}>
      <Img
        src={src('B3-Velours-bordeaux')}
        style={{width: '100%', height: '100%', objectFit: 'cover', filter: `brightness(${lumiere})`, transform: `scale(1.12) ${v.transform}`}}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 60% at 50% 45%, rgba(255,170,90,0.10), rgba(0,0,0,0) 70%)'}} />
    </AbsoluteFill>
  );
};

/**
 * Ruban rouge et or qui balaie le cadre de droite à gauche. Il couvre tout le cadre à l'image `milieu`
 * (largeur 4 400 px, courbe glide) : c'est l'image où le plan change.
 */
const RUBAN_W = 4400;
const Ruban: React.FC<{milieu: number; demi: number}> = ({milieu, demi}) => {
  const fr = useCurrentFrame();
  const start = milieu - demi;
  const dur = demi * 2;
  if (fr < start || fr > start + dur) return null;
  const p = at(fr, start, dur, ease.glide);
  const x = mix(p, 1920 + 500, -RUBAN_W - 500);
  const bande = (w: number, fond: string) => <div style={{width: w, height: '100%', background: fond, flex: 'none'}} />;
  return (
    <div style={{position: 'absolute', left: x, top: -200, width: RUBAN_W, height: 1480, transform: 'skewX(-16deg)', display: 'flex'}}>
      {bande(300, C.bordeaux)}
      {bande(36, OR_DEGRADE)}
      {bande(RUBAN_W - 672, `linear-gradient(90deg, #b8060f, ${C.rouge} 20%, #ff2a33 50%, ${C.rouge} 80%, #b8060f)`)}
      {bande(36, OR_DEGRADE)}
      {bande(300, C.bordeaux)}
    </div>
  );
};

// Images où le ruban couvre le cadre et où le plan change.
const BASCULE = {
  famille: f(13.93),
  amis: f(14.79),
  solo: f(15.37),
  affiches: f(16.2),
};

/** Une ligne de mots qui arrivent chacun à leur tour, puis repartent ensemble. */
const Ligne: React.FC<{mots: {t: string; a: number; color?: string}[]; sort?: number; x: number; y: number; style: React.CSSProperties}> = ({mots, sort, x, y, style}) => {
  const fr = useCurrentFrame();
  if (fr < f(mots[0].a)) return null;
  const q = sort === undefined ? 0 : at(fr, f(sort), 9, ease.in);
  if (q >= 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translateY(calc(-50% - ${q * 90}px))`, opacity: 1 - q, filter: q > 0.01 ? `blur(${q * 10}px)` : undefined, display: 'flex', gap: '0.3em', whiteSpace: 'nowrap', lineHeight: 1, ...style}}>
      {mots.map((m) => {
        const d = f(m.a);
        if (fr < d) return null;
        const p = at(fr, d, 13, ease.out);
        return (
          <span key={m.t} style={{display: 'inline-block', color: m.color, opacity: clamp((fr - d) / 3), transform: `translateY(${(1 - p) * 42}px)`, filter: p < 0.999 ? `blur(${(1 - p) * 10}px)` : undefined}}>
            {m.t}
          </span>
        );
      })}
    </div>
  );
};

/** Nœud doré dessiné. */
const Noeud: React.FC<{w: number; id: string}> = ({w, id}) => (
  <svg width={w} height={w * 0.53} viewBox="0 0 300 160" style={{display: 'block', overflow: 'visible'}}>
    <defs>
      <linearGradient id={id} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#8a5a17" />
        <stop offset="0.45" stopColor="#f6dc8c" />
        <stop offset="0.7" stopColor="#d9a441" />
        <stop offset="1" stopColor="#6e440e" />
      </linearGradient>
    </defs>
    <path d="M150 122 C 120 142, 92 156, 74 166 L 104 166 C 122 156, 137 142, 150 128 Z" fill={`url(#${id})`} />
    <path d="M150 122 C 180 142, 208 156, 226 166 L 196 166 C 178 156, 163 142, 150 128 Z" fill={`url(#${id})`} />
    <path d="M150 118 C 96 40, 18 18, 22 84 C 26 132, 104 136, 150 118 Z" fill={`url(#${id})`} />
    <path d="M150 118 C 204 40, 282 18, 278 84 C 274 132, 196 136, 150 118 Z" fill={`url(#${id})`} />
    <path d="M150 118 C 112 70, 58 58, 58 88" stroke="rgba(80,45,8,0.45)" strokeWidth="5" fill="none" />
    <path d="M150 118 C 188 70, 242 58, 242 88" stroke="rgba(80,45,8,0.45)" strokeWidth="5" fill="none" />
    <ellipse cx="150" cy="117" rx="25" ry="21" fill={`url(#${id})`} stroke="rgba(80,45,8,0.5)" strokeWidth="3" />
  </svg>
);

/** Le paquet : papier cadeau rouge et or, ruban, couvercle et nœud. */
const Paquet: React.FC<{
  cx: number;
  haut: number; // haut de la face avant
  w: number;
  h: number;
  couvercleY: number;
  couvercleRot: number;
  noeud: number; // échelle du nœud
  lumiere: number; // 0..1 : lumière qui sort de la boîte
  id: string;
}> = ({cx, haut, w, h, couvercleY, couvercleRot, noeud, lumiere, id}) => {
  const fr = useCurrentFrame();
  const lw = w * 1.1;
  const lh = h * 0.3;
  const ruban = w * 0.13;
  const face = (
    <div style={{position: 'absolute', left: cx - w / 2, top: haut, width: w, height: h, overflow: 'hidden', borderRadius: 6, boxShadow: '0 40px 60px rgba(0,0,0,0.55)'}}>
      <Img src={src('B2-Papier-cadeau')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.35), rgba(255,255,255,0.06) 30%, rgba(0,0,0,0.38))'}} />
      <div style={{position: 'absolute', top: 0, bottom: 0, left: (w - ruban) / 2, width: ruban, background: OR_DEGRADE}} />
    </div>
  );
  const particules = lumiere > 0
    ? Array.from({length: 28}, (_, i) => {
        const d = rand(i + 11) * 0.7;
        const t = (fr - f(T.ouvre)) / FPS - d;
        if (t < 0) return null;
        const vie = 1.4 + rand(i + 40) * 0.8;
        const k = clamp(t / vie);
        const x = cx + (rand(i + 3) - 0.5) * w * 0.9 + Math.sin(t * 2 + i) * 18;
        const y = haut - k * (380 + rand(i + 9) * 420);
        const r = 3 + rand(i + 21) * 6;
        return (
          <div
            key={i}
            style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: '#ffe2a0', boxShadow: `0 0 ${r * 3}px ${r}px rgba(255,200,110,0.7)`, opacity: (1 - k) * lumiere}}
          />
        );
      })
    : null;
  return (
    <>
      <div style={{position: 'absolute', left: cx - w * 0.7, top: haut + h - 10, width: w * 1.4, height: 70, borderRadius: '50%', background: 'rgba(0,0,0,0.6)', filter: 'blur(22px)'}} />
      {face}
      {lumiere > 0 && (
        <div
          style={{
            position: 'absolute',
            left: cx - 650,
            top: haut - 900,
            width: 1300,
            height: 920,
            opacity: lumiere,
            background: 'radial-gradient(ellipse 34% 100% at 50% 100%, rgba(255,240,205,0.95), rgba(255,196,110,0.45) 45%, rgba(255,160,80,0) 75%)',
            mixBlendMode: 'screen',
          }}
        />
      )}
      {particules}
      <div style={{position: 'absolute', left: cx - lw / 2, top: haut - lh + 14, width: lw, height: lh, transform: `translateY(${couvercleY}px) rotate(${couvercleRot}deg)`}}>
        <div style={{position: 'absolute', left: (lw - w * 0.62) / 2, bottom: lh - 18, transform: `scale(${noeud})`, transformOrigin: '50% 90%'}}>
          <Noeud w={w * 0.62} id={id} />
        </div>
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 6, boxShadow: '0 16px 22px rgba(0,0,0,0.5)'}}>
          <Img src={src('B2-Papier-cadeau')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(1.12)'}} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.12), rgba(0,0,0,0.3))'}} />
          <div style={{position: 'absolute', top: 0, bottom: 0, left: (lw - ruban) / 2, width: ruban, background: OR_DEGRADE}} />
        </div>
      </div>
    </>
  );
};

// ---------- Plans ----------

// 1 · Le pouce appuie sur le bouton rouge, le point rouge grandit jusqu'à remplir le cadre.
const BOUTON = {x: 820, y: 400};
const Telecommande: React.FC = () => {
  const fr = useCurrentFrame();
  const k = 0.85;
  const zoom = logScale(1, 1.1, at(fr, 0, f(1.9), ease.inOut));
  const appui = keys(fr, [[f(T.presse) - 2, 0], [f(T.presse) + 2, 1], [f(T.presse) + 9, 0]], ease.out);
  const eclat = 0.55 + 0.45 * appui + 0.2 * at(fr, f(T.presse), 8);
  const r = fr < f(T.irisDebut) ? 0 : logScale(38, 2400, at(fr, f(T.irisDebut), f(T.irisFin - T.irisDebut), ease.in));
  return (
    <AbsoluteFill style={{background: C.noir, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at ${BOUTON.x}px ${BOUTON.y}px, rgba(120,20,20,0.35), rgba(0,0,0,0) 45%)`}} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${BOUTON.x}px ${BOUTON.y}px`}}>
        <Img
          src={src('A1-Pouce-telecommande')}
          style={{position: 'absolute', left: BOUTON.x - 377 * k, top: BOUTON.y - 227 * k, width: 1333 * k, height: 2000 * k, transform: `translate(${-3 * appui}px, ${5 * appui}px) scale(${1 - 0.006 * appui})`}}
        />
        <div
          style={{position: 'absolute', left: BOUTON.x - 150, top: BOUTON.y - 150, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,60,60,0.85), rgba(229,9,20,0.3) 35%, rgba(229,9,20,0) 70%)', mixBlendMode: 'screen', opacity: eclat}}
        />
      </div>
      {r > 0 && <div style={{position: 'absolute', left: BOUTON.x - r, top: BOUTON.y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: C.rouge}} />}
    </AbsoluteFill>
  );
};

// 2 · « 2 000 FCFA / mois » sur le rouge, le rouge s'ouvre sur NETFLIX.
const PrixRouge: React.FC = () => {
  const fr = useCurrentFrame();
  const trou = at(fr, f(T.trou), f(0.6), ease.inOut);
  const R = trou * 1350;
  const deplace = at(fr, f(T.trou), f(0.6), ease.inOut);
  const montee = at(fr, f(T.versBoite), 12, ease.inOut) * -1150;
  const prixP = at(fr, f(T.prix), 9, ease.out);
  const fcfaP = at(fr, f(T.fcfa), 12, ease.out);
  const v = live(fr, {seed: 5, drift: 4});
  const masque = `radial-gradient(circle at 960px 430px, transparent ${R}px, #000 ${R + 2}px)`;
  return (
    <AbsoluteFill style={{transform: `translateY(${montee}px)`}}>
      {fr >= f(T.trou) && <MotNetflix a={T.netflix} size={230} x={960} y={400} />}
      {trou < 1 && <AbsoluteFill style={{background: C.rouge, WebkitMaskImage: masque, maskImage: masque}} />}
      <div
        style={{
          position: 'absolute',
          left: 960,
          top: mix(deplace, 520, 690),
          transform: `translate(-50%, -50%) scale(${mix(deplace, 1, 0.42)}) ${v.transform}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          color: C.ivoire,
        }}
      >
        {fr >= f(T.prix) && (
          <div style={{fontWeight: 800, fontSize: 300, letterSpacing: '-0.035em', lineHeight: 0.95, transform: `scale(${mix(prixP, 1.3, 1)})`, filter: prixP < 0.999 ? `blur(${(1 - prixP) * 14}px)` : undefined, opacity: clamp((fr - f(T.prix)) / 2)}}>
            2 000
          </div>
        )}
        {fr >= f(T.fcfa) && (
          <div style={{fontWeight: 700, fontSize: 74, lineHeight: 1, padding: '14px 30px 16px', border: `5px solid ${C.ivoire}`, borderRadius: 16, opacity: clamp((fr - f(T.fcfa)) / 3), transform: `translateY(${(1 - fcfaP) * 40}px)`}}>
            FCFA / mois
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// 3 · Le paquet ; sur « ouvre », le couvercle s'envole et la lumière sort. « tous les soirs » s'écrit en or.
const Cadeau: React.FC = () => {
  const fr = useCurrentFrame();
  const entree = (1 - at(fr, f(T.versBoite), 12, ease.inOut)) * 1150;
  const v = live(fr, {seed: 8, drift: 6, push: 0.012, start: f(T.versBoite)});
  const envol = at(fr, f(T.ouvre) - 2, 14, ease.in);
  const lumiere = at(fr, f(T.ouvre), 10, ease.out);
  return (
    <AbsoluteFill style={{transform: `translateY(${entree}px)`}}>
      <div style={{position: 'absolute', inset: 0, transform: v.transform}}>
        <Paquet cx={960} haut={620} w={500} h={340} couvercleY={-envol * 1000} couvercleRot={-envol * 28} noeud={1} lumiere={lumiere} id="noeud-cadeau" />
      </div>
      <Manuscrit a={T.tousLesSoirs} x={960} y={250} size={170}>
        tous les soirs
      </Manuscrit>
    </AbsoluteFill>
  );
};

// La lumière de la boîte devient la lumière de l'écran.
const Eclat: React.FC = () => {
  const fr = useCurrentFrame();
  const o = keys(fr, [[f(T.eclat), 0], [f(7.58), 1], [f(7.95), 0]], ease.inOut);
  if (o <= 0) return null;
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #fff6e4, #ffd9a0 60%, #f0a868)', opacity: o}} />;
};

// 4 · Ce soir, demain, le réveillon : une affiche par soirée, un visage qui regarde.
const AFFICHE = {x: 340, y: 300, w: 440, h: 660};
const SOIREES = [
  {affiche: 'A3-6-Sous-les-guirlandes', visage: 'B1-1-Emerveillement', a: T.ceSoir},
  {affiche: 'A3-4-Heritages', visage: 'B1-2-Fou-rire', a: T.demain},
  {affiche: 'A3-1-Derniere-part', visage: null, a: T.reveillon},
];
const Soirees: React.FC = () => {
  const fr = useCurrentFrame();
  const plonge = at(fr, f(T.plongee), f(T.salon - T.plongee), ease.inOut);
  const v = live(fr, {seed: 12, drift: 5});
  return (
    <AbsoluteFill>
      <Velours lumiere={0.32} seed={12} />
      <div style={{position: 'absolute', inset: 0, transform: v.transform}}>
        {SOIREES.map((s, i) => {
          const debut = f(s.a) - 6;
          const suivant = SOIREES[i + 1];
          if (fr < debut) return null;
          const entre = at(fr, debut, 16, ease.out);
          const sortie = suivant ? at(fr, f(suivant.a) - 6, 14, ease.in) : 0;
          if (sortie >= 1) return null;
          const derniere = i === SOIREES.length - 1;
          const box = derniere
            ? {x: mix(plonge, AFFICHE.x, 0), y: mix(plonge, AFFICHE.y, 0), w: mix(plonge, AFFICHE.w, 1920), h: mix(plonge, AFFICHE.h, 1080)}
            : AFFICHE;
          const dx = (1 - entre) * 700 - sortie * 900;
          return (
            <div
              key={s.affiche}
              style={{
                position: 'absolute',
                left: box.x,
                top: box.y,
                width: box.w,
                height: box.h,
                borderRadius: derniere ? mix(plonge, 18, 0) : 18,
                overflow: 'hidden',
                transform: `translateX(${dx}px) rotate(${(1 - entre) * 4 - sortie * 4}deg)`,
                opacity: clamp((fr - debut) / 4),
                boxShadow: '0 40px 80px rgba(0,0,0,0.6), 0 0 0 2px rgba(217,164,65,0.35)',
              }}
            >
              <Img src={src(s.affiche)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </div>
          );
        })}
        {SOIREES.map((s, i) => {
          if (!s.visage) return null;
          const debut = f(s.a) + 3;
          const fin = f(SOIREES[i + 1].a) - 4;
          if (fr < debut) return null;
          const p = at(fr, debut, 16, ease.out);
          const q = at(fr, fin, 10, ease.in);
          if (q >= 1) return null;
          return (
            <Img
              key={s.visage}
              src={src(s.visage)}
              style={{position: 'absolute', left: 1130, top: 1080 - 860, width: 860 * (1122 / 1402), height: 860, transform: `translateY(${(1 - p) * 320 + q * 700}px)`}}
            />
          );
        })}
      </div>
      <Ligne mots={[{t: 'Ce soir,', a: T.ceSoir}, {t: 'un film de Noël', a: T.filmDeNoel, color: C.or}]} sort={T.demain - 0.25} x={340} y={160} style={{fontWeight: 600, fontSize: 96, letterSpacing: '-0.02em'}} />
      <Ligne mots={[{t: 'Demain,', a: T.demain}, {t: 'ta série', a: T.taSerie, color: C.or}]} sort={T.reveillon - 0.25} x={340} y={160} style={{fontWeight: 600, fontSize: 96, letterSpacing: '-0.02em'}} />
      <Ligne mots={[{t: 'Et pour le réveillon ?', a: T.reveillon}]} sort={T.plongee} x={340} y={160} style={{fontWeight: 600, fontSize: 96, letterSpacing: '-0.02em'}} />
    </AbsoluteFill>
  );
};

// 5 · La caméra recule : l'affiche est sur la télé du salon. L'homme au bonnet s'installe.
const TV = {x: 546, y: 137, w: 809, h: 444};
const Salon: React.FC = () => {
  const fr = useCurrentFrame();
  const p = at(fr, f(T.salon), f(1.0), ease.inOut);
  const s0 = 1080 / TV.h;
  const s = logScale(s0, 1, p) * (1 + 0.012 * Math.max(0, (fr - f(T.salon + 1)) / FPS));
  const cx = TV.x + TV.w / 2;
  const cy = TV.y + TV.h / 2;
  const mx = mix(p, 960, cx);
  const my = mix(p, 540, cy);
  const homme = at(fr, f(T.canape), 18, ease.out);
  const lueur = 0.5 + 0.5 * p;
  return (
    <AbsoluteFill style={{background: C.noir, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${mx - cx * s}px, ${my - cy * s}px) scale(${s})`}}>
        <Img src={src('A4-4-Salon')} style={{position: 'absolute', inset: 0, width: 1920, height: 1080}} />
        <div style={{position: 'absolute', left: TV.x, top: TV.y, width: TV.w, height: TV.h, overflow: 'hidden', background: '#000'}}>
          <Img src={src('A3-1-Derniere-part')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
        <div style={{position: 'absolute', left: cx - 900, top: cy - 520, width: 1800, height: 1300, background: 'radial-gradient(ellipse at 50% 35%, rgba(255,120,90,0.22), rgba(255,120,90,0) 60%)', mixBlendMode: 'screen', opacity: lueur}} />
      </div>
      {fr >= f(T.canape) && (
        <Img
          src={src('A5-3-Soiree-pop-corn')}
          style={{position: 'absolute', left: mix(homme, -1000, -40), top: 1080 - 720, width: 720 * (1749 / 1400), height: 720, transform: `rotate(${(1 - homme) * -3}deg)`}}
        />
      )}
    </AbsoluteFill>
  );
};

// 6 · En famille, entre amis, en solo.
const SCENES = [
  {img: 'A4-1-En-famille', bascule: BASCULE.famille, mot: 'En famille'},
  {img: 'A4-2-Entre-amis', bascule: BASCULE.amis, mot: 'Entre amis'},
  {img: 'A4-3-En-solo', bascule: BASCULE.solo, mot: 'En solo'},
];
const Ensemble: React.FC = () => {
  const fr = useCurrentFrame();
  let i = -1;
  SCENES.forEach((s, j) => {
    if (fr >= s.bascule) i = j;
  });
  if (i < 0) return null;
  const s = SCENES[i];
  const t = (fr - s.bascule) / FPS;
  const zoom = logScale(1.04, 1.12, clamp(t / 2.4));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.noir}}>
      <Img src={src(s.img)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(11,5,7,0.78) 0%, rgba(11,5,7,0) 42%)'}} />
      <Texte key={s.mot} a={(s.bascule + 2) / FPS} x={120} y={900} style={{fontWeight: 600, fontSize: 120, letterSpacing: '-0.02em', textShadow: '0 6px 40px rgba(0,0,0,0.6)'}}>
        {s.mot}
      </Texte>
    </AbsoluteFill>
  );
};

// 7 · Tes films et tes séries préférés… quand tu veux.
const RANGEE = ['A3-2-Sur-la-glace', 'A3-3-Nuit-de-pluie', 'A3-5-Savane', 'A3-6-Sous-les-guirlandes', 'A3-4-Heritages', 'A3-1-Derniere-part', 'A3-2-Sur-la-glace', 'A3-3-Nuit-de-pluie'];
const Affiches: React.FC = () => {
  const fr = useCurrentFrame();
  const defile = at(fr, BASCULE.affiches - 6, f(3.0), ease.glide) * -980;
  const recul = at(fr, f(T.quandTuVeux) - 6, 14, ease.inOut);
  const montee = at(fr, f(T.versPrix), 9, ease.inOut) * -1080;
  const ado = at(fr, f(T.quandTuVeux) - 4, 16, ease.out);
  return (
    <AbsoluteFill style={{transform: `translateY(${montee}px)`}}>
      <Velours lumiere={0.3} seed={21} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, filter: `brightness(${mix(recul, 1, 0.45)})`, transform: `scale(${mix(recul, 1, 0.94)})`}}>
        {RANGEE.map((nom, i) => {
          const d = BASCULE.affiches + i * 2;
          const p = at(fr, d, 16, ease.out);
          return (
            <div
              key={i}
              style={{position: 'absolute', left: 200 + i * 420 + defile, top: 360, width: 380, height: 570, borderRadius: 16, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.6)', transform: `translateY(${(1 - p) * 260}px)`, opacity: clamp((fr - d) / 3)}}
            >
              <Img src={src(nom)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </div>
          );
        })}
      </div>
      <Texte a={T.affiches} sort={T.quandTuVeux - 0.25} x={960} y={200} align="center" style={{fontWeight: 600, fontSize: 88, letterSpacing: '-0.02em'}}>
        Tes films et tes séries préférés
      </Texte>
      {fr >= f(T.quandTuVeux) - 4 && (
        <Img src={src('B1-3-Au-telephone')} style={{position: 'absolute', left: 1110, top: 1080 - 900, width: 900 * (1122 / 1402), height: 900, transform: `translateY(${(1 - ado) * 420}px)`}} />
      )}
      <Texte a={T.quandTuVeux} x={140} y={520} style={{fontWeight: 600, fontSize: 130, letterSpacing: '-0.025em'}}>
        Quand tu veux
      </Texte>
    </AbsoluteFill>
  );
};

// 8 · Moment fort : « 2 000 » géant, entouré d'or, pointé par la femme en velours rouge.
const BOUCLE = 'M 1080 300 C 980 190, 560 175, 300 235 C 120 278, 60 380, 120 500 C 190 640, 640 660, 900 610 C 1090 572, 1150 450, 1070 330 C 1040 290, 990 262, 930 248';
const GrandPrix: React.FC = () => {
  const fr = useCurrentFrame();
  const entree = (1 - at(fr, f(T.versPrix), 9, ease.inOut)) * 1080;
  const sortie = at(fr, f(T.versTelephone), 10, ease.inOut) * -1920;
  const prixP = at(fr, f(T.grandPrix), 9, ease.out);
  const femme = at(fr, f(T.grandPrix) - 3, 15, ease.out);
  const trace = at(fr, f(T.grandPrix + 0.2), f(0.75), ease.inOut);
  const v = live(fr, {seed: 31, drift: 4, push: 0.01, start: f(T.grandPrix)});
  const k = 1000 / 1402;
  return (
    <AbsoluteFill style={{background: C.ivoire, overflow: 'hidden', transform: `translate(${sortie}px, ${entree}px)`}}>
      <Img
        src={src('A5-4-Presentation-du-prix')}
        style={{position: 'absolute', left: 1500 - 623 * 2.6, top: 470 - 393 * 2.6, width: 1122 * 2.6, height: 1402 * 2.6, opacity: 0.11, filter: 'grayscale(1) contrast(1.2)', mixBlendMode: 'multiply', transform: `translateX(${(1 - femme) * 120}px)`}}
      />
      <div style={{position: 'absolute', inset: 0, transform: v.transform}}>
        {fr >= f(T.grandPrix) && (
          <div
            style={{position: 'absolute', left: 600, top: 440, transform: `translate(-50%, -50%) scale(${mix(prixP, 1.3, 1)})`, filter: prixP < 0.999 ? `blur(${(1 - prixP) * 14}px)` : undefined, opacity: clamp((fr - f(T.grandPrix)) / 2), fontWeight: 800, fontSize: 320, letterSpacing: '-0.04em', lineHeight: 1, color: C.rouge, whiteSpace: 'nowrap'}}
          >
            2 000
          </div>
        )}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <path d={BOUCLE} pathLength={1} fill="none" stroke={C.or} strokeWidth={12} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - trace} opacity={trace > 0 ? 1 : 0} />
        </svg>
        <Texte a={T.grandFcfa} x={600} y={720} align="center" style={{fontWeight: 700, fontSize: 92, color: C.bordeaux, letterSpacing: '-0.01em'}}>
          FCFA / mois
        </Texte>
        <Texte a={T.cestTout} x={600} y={850} align="center" style={{fontWeight: 600, fontSize: 70, color: C.rouge}}>
          c'est tout !
        </Texte>
      </div>
      <Img
        src={src('A5-4-Presentation-du-prix')}
        style={{position: 'absolute', left: 1090 + (1 - femme) * 480, top: 80, width: 1122 * k, height: 1402 * k, transform: `rotate(${(1 - femme) * 4}deg)`}}
      />
    </AbsoluteFill>
  );
};

// 9 · Le numéro, groupe par groupe, et le message envoyé depuis le téléphone.
const GROUPES = [
  {t: '699', a: T.n1},
  {t: '598', a: T.n2},
  {t: '514', a: T.n3},
];
const K_TEL = 0.7;
const TEL = {left: 980, top: -40};
const ECRAN = {x: TEL.left + 348 * K_TEL, y: TEL.top + 133 * K_TEL, w: 651 * K_TEL, h: 1268 * K_TEL};
const Telephone: React.FC = () => {
  const fr = useCurrentFrame();
  const entree = (1 - at(fr, f(T.versTelephone), 10, ease.inOut)) * 1920;
  const sortie = at(fr, f(T.versFin), 10, ease.inOut) * -1920;
  const v = live(fr, {seed: 41, drift: 5, push: 0.008, start: f(T.versTelephone)});
  const chiffres = GROUPES.map((g) => g.t).join('');
  const tapes = Math.max(0, ...GROUPES.map((g, i) => (fr >= f(g.a) ? i * 3 + Math.min(3, Math.floor((fr - f(g.a)) / 2) + 1) : 0)));
  const numeroTel = chiffres.slice(0, tapes).replace(/(\d{3})(?=\d)/g, '$1 ');
  const ecrit = fr >= f(T.message) && fr < f(T.envoi);
  const bulle = at(fr, f(T.envoi), 14, ease.out);
  return (
    <AbsoluteFill style={{transform: `translateX(${entree + sortie}px)`}}>
      <AbsoluteFill style={{background: C.bordeaux}}>
        <Velours lumiere={0.55} seed={41} />
      </AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, transform: v.transform}}>
        <Img src={src('A2-Main-smartphone')} style={{position: 'absolute', left: TEL.left, top: TEL.top, width: 1333 * K_TEL, height: 2000 * K_TEL}} />
        <div style={{position: 'absolute', left: ECRAN.x, top: ECRAN.y, width: ECRAN.w, height: ECRAN.h, borderRadius: 46, overflow: 'hidden', background: '#0f0d10', color: C.ivoire, fontFamily: fonts.inter}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 58, textAlign: 'center', fontSize: 30, fontWeight: 650}}>Nouveau message</div>
          <div style={{position: 'absolute', left: 28, right: 28, top: 130, height: 70, display: 'flex', alignItems: 'center', gap: 14, borderBottom: '2px solid rgba(247,235,221,0.12)'}}>
            <span style={{fontSize: 30, color: 'rgba(247,235,221,0.55)'}}>À :</span>
            <span style={{fontSize: 34, fontWeight: 650, letterSpacing: '0.01em', fontVariantNumeric: 'tabular-nums'}}>{numeroTel}</span>
            {fr >= f(T.n1) && fr < f(T.message) && <span style={{width: 3, height: 36, background: C.rouge, opacity: Math.floor(fr / 15) % 2 ? 1 : 0.2}} />}
          </div>
          {fr >= f(T.envoi) && (
            <div style={{position: 'absolute', right: 28, top: mix(bulle, 770, 300), display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, opacity: clamp((fr - f(T.envoi)) / 3)}}>
              <div style={{background: C.rouge, color: '#fff', fontSize: 32, fontWeight: 600, padding: '18px 24px', borderRadius: '28px 28px 8px 28px'}}>Je veux Netflix</div>
              <div style={{fontSize: 22, color: 'rgba(247,235,221,0.55)', opacity: at(fr, f(T.envoi) + 10, 8)}}>Envoyé</div>
            </div>
          )}
          <div style={{position: 'absolute', left: 22, right: 22, bottom: 34, height: 74, display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{flex: 1, height: 70, borderRadius: 35, background: 'rgba(247,235,221,0.08)', display: 'flex', alignItems: 'center', padding: '0 24px', fontSize: 28, color: ecrit ? C.ivoire : 'rgba(247,235,221,0.4)'}}>
              {ecrit ? 'Je veux Netflix' : 'Message'}
            </div>
            <div style={{width: 70, height: 70, borderRadius: 35, background: ecrit ? C.rouge : 'rgba(247,235,221,0.12)', display: 'grid', placeItems: 'center', transform: `scale(${1 - 0.12 * keys(fr, [[f(T.envoi) - 3, 0], [f(T.envoi), 1], [f(T.envoi) + 6, 0]], ease.out)})`}}>
              <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <Texte a={T.ecris} x={140} y={330} style={{fontWeight: 600, fontSize: 84, letterSpacing: '-0.02em'}}>
        Écris-nous vite au
      </Texte>
      <div style={{position: 'absolute', left: 140, top: 520, transform: 'translateY(-50%)', display: 'flex', gap: 34, fontWeight: 800, fontSize: 136, letterSpacing: '-0.02em', lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
        {GROUPES.map((g) => {
          if (fr < f(g.a)) return null;
          const p = at(fr, f(g.a), 12, ease.out);
          const dore = 1 - at(fr, f(g.a) + 8, 16, ease.inOut);
          return (
            <span key={g.t} style={{display: 'inline-block', opacity: clamp((fr - f(g.a)) / 3), transform: `translateY(${(1 - p) * 50}px)`, filter: p < 0.999 ? `blur(${(1 - p) * 10}px)` : undefined, color: dore > 0.5 ? C.or : C.ivoire}}>
              {g.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 10 · Fin : le paquet se referme ; NETFLIX, le prix et le numéro restent lisibles ensemble.
const Fin: React.FC = () => {
  const fr = useCurrentFrame();
  const entree = (1 - at(fr, f(T.versFin), 10, ease.inOut)) * 1920;
  const pose = at(fr, f(T.versFin) + 4, 16, ease.back);
  const noeud = at(fr, f(T.versFin) + 16, 12, ease.back);
  const v = live(fr, {seed: 51, drift: 5, push: 0.01, start: f(T.versFin)});
  return (
    <AbsoluteFill style={{transform: `translateX(${entree}px)`}}>
      <Velours lumiere={0.42} seed={51} />
      <div style={{position: 'absolute', inset: 0, transform: v.transform}}>
        <Paquet cx={500} haut={640} w={460} h={310} couvercleY={(1 - pose) * -760} couvercleRot={(1 - pose) * -14} noeud={Math.max(0.001, noeud)} lumiere={0} id="noeud-fin" />
        <MotNetflix a={T.finNetflix} size={160} x={960} y={190} align="left" />
        <Texte a={T.slogan} x={968} y={350} style={{fontWeight: 500, fontSize: 62, letterSpacing: '-0.01em'}}>
          Le cadeau qu'on ouvre
        </Texte>
        <Manuscrit a={T.slogan2} dur={0.6} x={958} y={440} size={112} align="left">
          tous les soirs
        </Manuscrit>
        <Texte a={T.finNetflix + 0.35} x={968} y={620} style={{fontWeight: 700, fontSize: 80, letterSpacing: '-0.02em'}}>
          <span style={{color: C.rouge}}>2 000</span> FCFA / mois
        </Texte>
        <Texte a={T.finNetflix + 0.6} x={968} y={750} style={{fontWeight: 800, fontSize: 100, letterSpacing: '-0.02em', color: C.or, fontVariantNumeric: 'tabular-nums'}}>
          699 598 514
        </Texte>
        <Manuscrit a={T.joyeux} dur={0.55} x={958} y={905} size={104} color={C.ivoire} align="left">
          Joyeux Noël !
        </Manuscrit>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Le film ----------
/** Affiche ses enfants de l'image `de` (incluse) à l'image `a` (exclue). */
const Entre: React.FC<{de: number; a: number; children: React.ReactNode}> = ({de, a, children}) => {
  const fr = useCurrentFrame();
  return fr >= de && fr < a ? <>{children}</> : null;
};

export const TousLesSoirs: React.FC = () => (
  <AbsoluteFill style={{background: C.noir, fontFamily: fonts.inter, color: C.ivoire, overflow: 'hidden'}}>
    <Entre de={0} a={f(1.84)}><Telecommande /></Entre>
    <Entre de={f(1.8)} a={f(7.95)}><Velours lumiere={0.42} seed={3} /></Entre>
    <Entre de={f(1.8)} a={f(4.9)}><PrixRouge /></Entre>
    <Entre de={f(4.4)} a={f(7.95)}><Cadeau /></Entre>
    <Entre de={f(7.58)} a={f(T.salon)}><Soirees /></Entre>
    <Eclat />
    <Entre de={f(T.salon)} a={BASCULE.famille}><Salon /></Entre>
    <Entre de={BASCULE.famille} a={BASCULE.affiches}><Ensemble /></Entre>
    <Entre de={BASCULE.affiches} a={f(T.versPrix + 0.35)}><Affiches /></Entre>
    <Ruban milieu={BASCULE.famille} demi={8} />
    <Ruban milieu={BASCULE.amis} demi={5} />
    <Ruban milieu={BASCULE.solo} demi={5} />
    <Ruban milieu={BASCULE.affiches} demi={8} />
    <Entre de={f(T.versPrix)} a={f(T.versTelephone + 0.4)}><GrandPrix /></Entre>
    <Entre de={f(T.versTelephone)} a={f(T.versFin + 0.4)}><Telephone /></Entre>
    <Entre de={f(T.versFin)} a={DUREE + 1}><Fin /></Entre>
    <Audio src={staticFile('tous-les-soirs/mix.wav')} />
  </AbsoluteFill>
);
