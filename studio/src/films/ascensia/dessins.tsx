// Pièces en 2D : Mireille, son panier, les affiches, la publication, les portraits, le texte synchronisé et les volets.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Icon} from '../../kit/icons';
import {ease, expo} from '../../kit/motion';
import {C, TEXTE, TITRE} from './couleurs';
import {A_MARINE, A_TURQUOISE, VUE_A} from './logo';
import {GROUPES, type Cle} from './texte';

export const photo = (nom: string) => staticFile(`ascensia/film/${nom}`);

/** Progression 0 → 1 entre deux images. */
export const pr = (f: number, debut: number, duree: number, courbe: (t: number) => number = ease.expoOut) =>
  interpolate(f, [debut, debut + duree], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: courbe});
export const mel = (p: number, a: number, b: number) => a + (b - a) * p;

/* ---------- Texte synchronisé ---------- */
type Style = {couleur: string; accent: string; haut?: number; taille?: number; montrer?: number[]};

/** Les mots arrivent un à un, au moment où la voix les dit ; le groupe part avant le suivant. */
export const Paroles: React.FC<{cle: Cle; jusqua: number} & Style> = ({cle, jusqua, couleur, accent, haut = 250, taille = 128, montrer}) => {
  const f = useCurrentFrame();
  const liste = GROUPES[cle].filter((_, i) => !montrer || montrer.includes(i));
  return (
    <>
      {liste.map((g, i) => {
        const fin = i < liste.length - 1 ? liste[i + 1].debut - 2 : jusqua;
        if (f < g.debut - 2 || f >= fin) return null;
        const part = pr(f, fin - 5, 5, ease.in);
        // Jusqu’à 21 signes, le groupe tient sur une ligne : la taille s’ajuste.
        const signes = g.mots.reduce((a, m) => a + m.texte.length + 1, -1);
        const uneLigne = signes <= 21;
        return (
          <div
            key={g.debut}
            style={{
              position: 'absolute',
              left: 70,
              right: 70,
              top: haut,
              height: 300,
              display: 'flex',
              flexWrap: uneLigne ? 'nowrap' : 'wrap',
              alignContent: 'center',
              alignItems: uneLigne ? 'center' : undefined,
              justifyContent: 'center',
              columnGap: '0.24em',
              fontFamily: TITRE,
              fontSize: uneLigne ? Math.min(taille, 2150 / signes) : taille,
              whiteSpace: 'nowrap',
              lineHeight: 1.06,
              letterSpacing: '-0.012em',
              color: couleur,
              opacity: 1 - part,
              transform: `translateY(${-46 * part}px)`,
              filter: part > 0 ? `blur(${10 * part}px)` : undefined,
            }}
          >
            {g.mots.map((m, k) => {
              const p = pr(f, m.debut - 2, 13, expo(5));
              return (
                <span
                  key={k}
                  style={{
                    display: 'inline-block',
                    opacity: Math.min(1, p * 1.5),
                    transform: `translateY(${(1 - p) * 54}px) scale(${mel(p, 0.9, 1)})`,
                    filter: p < 0.97 ? `blur(${(1 - p) * 13}px)` : undefined,
                    color: m.fort ? accent : couleur,
                  }}
                >
                  {m.texte}
                </span>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

/* ---------- Volets ---------- */
/** Le geste du film : un bord qui monte en biais, comme le trait du « A ». Il découvre la scène suivante. */
export const Montee: React.FC<{p: number; children: React.ReactNode; trait?: string}> = ({p, children, trait = C.terre}) => {
  if (p <= 0) return null;
  if (p >= 1) return <>{children}</>;
  const pente = 520;
  const y = mel(p, 1920 + 160, -pente - 160);
  const bord = (d: number) => `polygon(0 ${y + pente + d}px, 1080px ${y + d}px, 1080px 1920px, 0 1920px)`;
  return (
    <>
      <AbsoluteFill style={{background: trait, clipPath: bord(-130)}} />
      <AbsoluteFill style={{clipPath: bord(0)}}>{children}</AbsoluteFill>
    </>
  );
};
export const Iris: React.FC<{p: number; x?: number; y?: number; children: React.ReactNode}> = ({p, x = 540, y = 960, children}) =>
  p <= 0 ? null : p >= 1 ? <>{children}</> : <AbsoluteFill style={{clipPath: `circle(${mel(p, 0, 1900)}px at ${x}px ${y}px)`}}>{children}</AbsoluteFill>;

/* ---------- Logo ---------- */
export const Signe: React.FC<{h: number; jambes?: string; trait?: string}> = ({h, jambes = C.brun, trait = C.terre}) => (
  <svg viewBox={VUE_A} style={{height: h, width: (h * 652) / 540, display: 'block'}}>
    <path d={A_MARINE} fill={jambes} fillRule="evenodd" />
    <path d={A_TURQUOISE} fill={trait} />
  </svg>
);
/** « Ascensia DIGITAL » en relief, tiré du logo 3D fourni et posé dans le repère du logo complet (le « A » 3D prend la place de gauche). */
export const NomLogo: React.FC<{largeur: number; p: number}> = ({largeur, p}) => {
  const u = largeur / 2000;
  return (
    <div style={{position: 'relative', width: largeur, height: 540 * u, clipPath: `inset(-10% ${(1 - p) * 68}% -10% 0)`}}>
      <Img src={photo('logo-mots.webp')} style={{position: 'absolute', left: (72 - 64) * u, top: (88 - 80) * u, width: 1983 * u, height: 1983 * u * (508 / 1900), maxWidth: 'none'}} />
    </div>
  );
};

/* ---------- Mireille ---------- */
// Trois poses de la même femme. tete : position de sa tête dans la largeur, pour changer de pose sans qu’elle bouge.
const POSES = {
  fiere: {src: 'mireille-fiere.webp', ratio: 977 / 1700, tete: 0.377},
  cahier: {src: 'mireille-cahier.webp', ratio: 1032 / 1700, tete: 0.465},
  telephone: {src: 'mireille-telephone.webp', ratio: 978 / 1700, tete: 0.426},
};
/** x : axe de la tête ; haut : sommet du foulard ; h : hauteur de l’image. */
export const Mireille: React.FC<{pose: keyof typeof POSES; x: number; haut: number; h: number; style?: React.CSSProperties}> = ({pose, x, haut, h, style}) => {
  const {src, ratio, tete} = POSES[pose];
  return <Img src={photo(src)} style={{position: 'absolute', left: x - tete * ratio * h, top: haut, width: ratio * h, height: h, maxWidth: 'none', ...style}} />;
};

/* ---------- Le panier garni : le produit de Mireille ---------- */
export const Panier: React.FC<{w: number; fantome?: number}> = ({w, fantome = 0}) => (
  <Img src={photo('panier.webp')} style={{width: w, height: w * 1.099, display: 'block', opacity: 1 - 0.84 * fantome, filter: fantome > 0 ? `grayscale(${fantome})` : undefined}} />
);

/* ---------- Affiches (4:5, dessinées en 480 × 600) ---------- */
/** Un cadrage serré dans un portrait : cx, cy = centre visé, z = zoom. */
const Cadrage: React.FC<{src: string; w: number; h: number; cx: number; cy: number; z: number}> = ({src, w, h, cx, cy, z}) => {
  const c = Math.max(w, h) * z;
  return <Img src={photo(src)} style={{position: 'absolute', width: c, height: c, maxWidth: 'none', left: Math.min(0, Math.max(w - c, w / 2 - cx * c)), top: Math.min(0, Math.max(h - c, h / 2 - cy * c))}} />;
};
export const NB_AFFICHES = 5;
export const Affiche: React.FC<{n: number; w: number}> = ({n, w}) => {
  const e = w / 480;
  const base: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: 480, height: 600, transform: `scale(${e})`, transformOrigin: '0 0', fontFamily: TITRE, overflow: 'hidden'};
  const titre = (couleur: string): React.CSSProperties => ({position: 'absolute', left: 34, right: 24, top: 32, fontSize: 74, lineHeight: 0.98, letterSpacing: '-0.015em', color: couleur});
  // Étiquette à droite de la deuxième ligne du titre, quand le produit occupe le bas.
  const cote: React.CSSProperties = {left: undefined, bottom: undefined, right: 22, top: 116, padding: '11px 20px'};
  const bas = (fond: string, couleur: string): React.CSSProperties => ({position: 'absolute', left: 34, bottom: 32, padding: '13px 24px', borderRadius: 40, background: fond, color: couleur, fontFamily: TEXTE, fontWeight: 700, fontSize: 25});
  return (
    <div style={{position: 'relative', width: w, height: w * 1.25, borderRadius: 34 * e, overflow: 'hidden', background: C.ombre}}>
      {n === 0 ? (
        <div style={{...base, background: '#f3b63f'}}>
          <div style={{position: 'absolute', left: 40, top: 160, width: 400, height: 400, borderRadius: 400, background: '#ffd98a'}} />
          <div style={titre('#4a1f10')}>
            Panier
            <br />
            garni
          </div>
          <div style={{position: 'absolute', left: 86, top: 192}}>
            <Panier w={326} />
          </div>
          <div style={bas('#b8322a', '#fff')}>Prêt à emporter</div>
        </div>
      ) : n === 1 ? (
        <div style={{...base, background: '#1f5a3f'}}>
          <div style={{position: 'absolute', left: 32, top: 200, width: 416, height: 400, borderRadius: '208px 208px 0 0', overflow: 'hidden', background: '#2f7a55'}}>
            <Cadrage src="portrait-2.webp" w={416} h={400} cx={0.5} cy={0.6} z={1.02} />
          </div>
          <div style={titre('#fdf3cf')}>
            Poisson
            <br />
            braisé
          </div>
          <div style={{...bas('#f2b233', '#1c3b2a'), ...cote}}>Midi et soir</div>
        </div>
      ) : n === 2 ? (
        <div style={{...base, background: '#7c2d1c'}}>
          <div style={{position: 'absolute', left: 0, top: 214, width: 480, height: 386, overflow: 'hidden'}}>
            <Cadrage src="portrait-4.webp" w={480} h={386} cx={0.55} cy={0.86} z={1.62} />
          </div>
          <div style={titre('#ffe6d2')}>
            Chaussures
            <br />
            en cuir
          </div>
          <div style={{...bas('#ffe6d2', '#5e1f12'), ...cote}}>Du 39 au 45</div>
        </div>
      ) : n === 3 ? (
        <Img src={photo('affiche-site-web.webp')} style={{width: w, height: w * 1.25, objectFit: 'cover', display: 'block'}} />
      ) : (
        <div style={{...base, background: '#f2c1c6'}}>
          <div style={{position: 'absolute', left: 70, top: 206, width: 340, height: 420, borderRadius: '170px 170px 0 0', overflow: 'hidden', background: '#e79aa5'}}>
            <Cadrage src="portrait-1.webp" w={340} h={420} cx={0.5} cy={0.5} z={1.02} />
          </div>
          <div style={titre('#6d1f2e')}>
            Couture
            <br />
            sur mesure
          </div>
          <div style={bas('#6d1f2e', '#fff')}>Tenues et retouches</div>
        </div>
      )}
    </div>
  );
};

/** La publication de Mireille. vues : ce qui s’affiche sous l’image ; fantome : le produit devient invisible. */
export const Publication: React.FC<{fantome: number; pouls: number}> = ({fantome, pouls}) => (
  <div style={{width: 680, borderRadius: 48, overflow: 'hidden', background: C.papier, fontFamily: TEXTE, color: C.brun, boxShadow: '0 60px 110px rgba(20,8,4,.5), 0 10px 26px rgba(20,8,4,.28)'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '28px 34px'}}>
      <div style={{width: 84, height: 84, borderRadius: 84, background: C.terre, overflow: 'hidden', position: 'relative'}}>
        <Mireille pose="fiere" x={42} haut={2} h={250} />
      </div>
      <div>
        <div style={{fontSize: 40, fontWeight: 700, lineHeight: 1.15}}>Ma boutique</div>
        <div style={{fontSize: 30, color: C.ecorce}}>il y a 3 jours</div>
      </div>
    </div>
    <div style={{height: 540, background: '#f3b63f', display: 'grid', placeItems: 'center', position: 'relative', overflow: 'hidden', filter: fantome > 0 ? `saturate(${1 - 0.75 * fantome})` : undefined}}>
      <div style={{position: 'absolute', width: 510, height: 510, borderRadius: 510, background: '#ffd98a'}} />
      <div style={{position: 'relative'}}>
        <Panier w={430} fantome={fantome} />
      </div>
    </div>
    <div style={{display: 'flex', justifyContent: 'space-between', padding: '30px 40px 34px', fontSize: 44, fontWeight: 700}}>
      {(
        [
          ['Heart', '0'],
          ['MessageCircle', '0'],
          ['Eye', '0 vue'],
        ] as const
      ).map(([i, t]) => (
        <span key={i} style={{display: 'inline-flex', alignItems: 'center', gap: 14, color: C.terreFonce, transform: `scale(${1 + 0.16 * pouls})`}}>
          <Icon name={i} size={52} stroke={2.4} />
          {t}
        </span>
      ))}
    </div>
  </div>
);

/* ---------- Les six entrepreneurs, chacun avec son métier en main ---------- */
export const NB_PORTRAITS = 6;
export const Portrait: React.FC<{n: number; d: number}> = ({n, d}) => (
  <div style={{position: 'relative', width: d, height: d, borderRadius: d * 0.24, overflow: 'hidden', boxShadow: `0 0 0 ${d * 0.04}px ${C.papier}, 0 24px 44px rgba(35,21,17,.35)`, background: C.sable}}>
    <Img src={photo(`portrait-${n + 1}.webp`)} style={{width: d, height: d, display: 'block'}} />
  </div>
);

/* ---------- Bulle de client ---------- */
export const Bulle: React.FC<{texte: string; p: number; fort?: boolean}> = ({texte, p, fort}) => (
  <div style={{width: 'max-content', transformOrigin: '80% 100%', transform: `translateY(${(1 - p) * 90}px) scale(${mel(p, 0.6, 1)})`, opacity: Math.min(1, p * 2), background: fort ? C.terreFonce : C.papier, color: fort ? C.papier : C.brun, borderRadius: '44px 44px 12px 44px', padding: '24px 34px', fontFamily: TEXTE, fontWeight: 700, fontSize: 42, whiteSpace: 'nowrap', boxShadow: '0 22px 46px rgba(35,21,17,.24)'}}>{texte}</div>
);

export const retour = Easing.bezier(0.34, 1.36, 0.64, 1);
