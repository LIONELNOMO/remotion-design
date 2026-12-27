// Film de présentation Ascensia Digital, vertical 1080 × 1920. Le texte à l’écran est celui de la voix, mot à mot.
// Tous les repères viennent de texte.ts. Le découpage est décrit dans BEATS.md.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, staticFile, useCurrentFrame} from 'remotion';
import {Brand, Icon} from '../../kit/icons';
import {ease, expo, logScale, settle} from '../../kit/motion';
import {C, chargerPolices, TEXTE, TITRE} from './couleurs';
import {Affiche, Bulle, Iris, mel, Mireille, Montee, NB_AFFICHES, NB_PORTRAITS, NomLogo, Paroles, photo, Portrait, pr, Publication, retour, Signe} from './dessins';
import {HE, LE, dessinerEcran, type Ecran} from './ecrans';
import {A_MARINE, A_TURQUOISE} from './logo';
import {A_FACE, etatFin, etatOuverture, LOGO_FIN, VueA, VueCahier, VueTelephone} from './mondes';
import {DUREE, im, PHRASES, quand, SC} from './texte';

export {DUREE};
const plein: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};

/* ---------- 1 · La promesse ---------- */
const Ouverture: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(75% 46% at 50% 60%, #ffffff 0%, ${C.papier} 45%, ${C.ombre} 100%)`}}>
      {f < SC.marche + 1 ? <VueA etat={etatOuverture(f)} /> : null}
      <Paroles cle="promesse" jusqua={SC.marche + 4} couleur={C.brun} accent={C.terreFonce} taille={140} />
    </AbsoluteFill>
  );
};

/* ---------- 2 · La boutique de Mireille : le produit est bon, personne ne le voit ---------- */
const DUREE_PORTE = 24;
const CARNET = {x: 390, y: 1448}; // le cahier dans les mains de Mireille, là où la caméra plonge
const plongee = (f: number) => {
  const p = pr(f, SC.cahier - 15, 26, ease.inOut);
  return {z: logScale(1, 4.6, p), x: mel(p, CARNET.x, 540), y: mel(p, CARNET.y, 960)};
};
const Boutique: React.FC = () => {
  const f = useCurrentFrame();
  const personne = quand('produit', 'personne');
  const t = f - SC.marche;
  const vide = pr(f, personne - 2, 26, ease.glide);
  const elle = settle(f, SC.marche + 8, 8);
  const carte = settle(f, quand('produit', 'bon') - 6, 7);
  const abattue = settle(f, personne - 1, 7);
  const change = pr(f, personne - 2, 5, ease.linear);
  const pouls = Math.max(0, Math.sin((f - personne) / 5.5)) * vide;
  // La caméra plonge dans le cahier qu’elle tient : la scène suivante s’ouvre là.
  const {z, x: versX, y: versY} = plongee(f);
  return (
    <AbsoluteFill style={{background: C.nuit}}>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${versX - CARNET.x * z}px, ${versY - CARNET.y * z}px) scale(${z})`}}>
        <Img src={photo('boutique.webp')} style={{...plein, transform: `scale(${1.12 + t * 0.0008})`, transformOrigin: '50% 40%', filter: `saturate(${mel(vide, 1.05, 0.3)}) brightness(${mel(vide, 0.96, 0.46)})`}} />
        <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.nuit}f2 0%, ${C.nuit}d8 24%, ${C.nuit}30 40%, ${C.nuit}00 60%, ${C.nuit}90 100%)`}} />
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - elle) * 1300 + abattue * 26}px)`, filter: `brightness(${mel(vide, 1.02, 0.86)})`}}>
          {change < 1 ? <Mireille pose="fiere" x={265} haut={640} h={1400} /> : null}
          {change > 0 ? <Mireille pose="cahier" x={265} haut={640} h={1400} style={{opacity: change}} /> : null}
        </div>
        <div style={{position: 'absolute', left: 540, top: 600, perspective: 1500}}>
          <div style={{width: 680, transformOrigin: '0 0', transform: 'scale(0.735)'}}>
            <div style={{transform: `translate(${(1 - carte) * 900}px, ${vide * 34}px) rotateY(${mel(carte, 60, -13) + 5 * Math.sin(t / 24)}deg) rotateX(${mel(carte, -12, 4) + 2 * Math.cos(t / 29)}deg) rotate(${2 + 3 * vide + 1.2 * Math.sin(t / 31)}deg)`}}>
              <Publication fantome={vide} pouls={pouls} />
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <Paroles cle="produit" jusqua={SC.cahier - 3} couleur={C.papier} accent={C.terreClaire} />
    </AbsoluteFill>
  );
};
/** Le « A » devient une porte : on passe à travers son trait pour entrer dans la boutique. */
const Porte: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const p = (f - SC.marche) / DUREE_PORTE;
  if (p <= 0) return null;
  if (p >= 1) return <>{children}</>;
  const e0 = (A_FACE.pxParUnite * 2) / 540;
  const y0 = 960 - A_FACE.y * (A_FACE.pxParUnite * 0.978);
  const q = ease.in(Math.min(1, p * 1.02));
  const e = logScale(e0, 62, q);
  const [cx, cy] = [522, 318]; // un point au milieu du trait
  const k = ease.inOut(Math.min(1, p * 1.1));
  const x = mel(k, 540 + (cx - 390) * e0, 540);
  const y = mel(k, y0 + (cy - 350) * e0, 960);
  const placer = (d: string) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${((a - cx) * e + x).toFixed(1)} ${((b - cy) * e + y).toFixed(1)}`);
  return (
    <>
      <AbsoluteFill style={{clipPath: `path(evenodd, "${placer(A_MARINE)} Z ${placer(A_TURQUOISE)} Z")`}}>
        {children}
        {/* Le volume 3D laisse la place à sa découpe : la couleur du logo s’efface sur la boutique. */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - pr(f, SC.marche, 9, ease.linear)}}>
          <path d={placer(A_MARINE)} fill={C.brun} fillRule="evenodd" />
          <path d={placer(A_TURQUOISE)} fill="#e0643f" />
        </svg>
      </AbsoluteFill>
    </>
  );
};

/* ---------- 3 · Le cahier du soir ---------- */
const Cahier: React.FC = () => {
  const f = useCurrentFrame();
  const entre = pr(f, SC.cahier - 1, 22, ease.expoOut);
  return (
    <AbsoluteFill style={{background: C.nuit}}>
      <AbsoluteFill style={{transform: `scale(${mel(entre, 0.72, 1)})`}}>
        <VueCahier />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.nuit}f5 0%, ${C.nuit}e8 23%, ${C.nuit}00 34%, ${C.nuit}00 88%, ${C.nuit}a0 100%)`}} />
      <Paroles cle="papier" jusqua={SC.tournant + 5} couleur={C.papier} accent={C.terreClaire} />
    </AbsoluteFill>
  );
};

/* ---------- 4 · Le tournant : elle nous écrit ---------- */
const Tournant: React.FC = () => {
  const f = useCurrentFrame();
  const p = settle(f, SC.tournant + 4, 6);
  const elle = settle(f, SC.tournant + 6, 8);
  return (
    <AbsoluteFill style={{background: `radial-gradient(70% 46% at 50% 66%, #d97a58 0%, ${C.terreFonce} 70%, #a34325 100%)`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 236, display: 'grid', placeItems: 'center', transform: `translateY(${(1 - p) * 160}px) scale(${mel(p, 0.6, 1)})`, opacity: Math.min(1, p * 2)}}>
        <Signe h={176} jambes={C.papier} trait={C.nuit} />
      </div>
      <Mireille pose="telephone" x={518} haut={748} h={1480} style={{transform: `translateY(${(1 - elle) * 1250}px) scale(${1 + (f - SC.tournant) * 0.0007})`, transformOrigin: '50% 100%'}} />
      <Paroles cle="tournant" jusqua={SC.boost + 8} couleur={C.papier} accent={C.papier} haut={428} taille={150} />
    </AbsoluteFill>
  );
};

/* ---------- 5 · Boost ---------- */
const RESEAUX: Array<[string, number, number]> = [
  ['tiktok', 150, 800],
  ['facebook', 930, 730],
  ['instagram', 118, 1270],
  ['whatsapp', 962, 1210],
];
const Boost: React.FC = () => {
  const f = useCurrentFrame();
  const t = f - SC.boost;
  const pubs = quand('boost', 'publicités');
  const clients = quand('boost', 'clients');
  // Le manège des affiches tourne, puis s’arrête sur celle du panier de Mireille.
  const pos = mel(pr(f, SC.boost - 4, pubs - SC.boost + 4, expo(3.4)), -3.4, 0);
  const pub = settle(f, pubs - 5, 6);
  const arrive = settle(f, clients - 4, 7);
  const sort = pr(f, SC.telephone - 10, 18, ease.in);
  const viennent = pr(f, clients - 6, 30, expo(4));
  const [cx, cy] = [mel(arrive, 540, 262), mel(arrive, 1000, 900)]; // centre de l’affiche
  return (
    <AbsoluteFill style={{background: `radial-gradient(80% 50% at 50% 56%, #ffffff 0%, ${C.papier} 50%, ${C.ombre} 100%)`}}>
      {/* La publicité part du produit vers les gens qui l’entourent. */}
      {[0, 1, 2, 3].map(i => {
        const q = (((f - pubs) / 62 + i / 4) % 1 + 1) % 1;
        return <div key={i} style={{position: 'absolute', left: cx, top: cy, width: 0, height: 0, opacity: pub * (1 - q) * 0.8}}><div style={{position: 'absolute', width: 500 + q * 1100, height: 500 + q * 1100, left: -(250 + q * 550), top: -(250 + q * 550), borderRadius: 2000, border: `6px solid ${C.terre}`}} /></div>;
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, height: 720, perspective: 1500, transformOrigin: '540px 360px', transform: `translate(${cx - 540}px, ${cy - 1000 - 1500 * sort}px) scale(${mel(arrive, 1, 0.76)})`}}>
        {Array.from({length: 9}, (_, i) => i - 4).map(i => {
          const d = i - pos;
          if (Math.abs(d) > 2.6) return null;
          const n = ((i % NB_AFFICHES) + NB_AFFICHES) % NB_AFFICHES;
          const a = Math.abs(d);
          const ecarte = pub * (i === 0 ? 0 : 1);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 540 - 265,
                top: 20,
                zIndex: 50 - Math.round(a * 10),
                opacity: Math.min(1, (2.6 - a) * 2) * (1 - ecarte),
                transform: `translateX(${Math.sign(d) * (Math.min(a, 1) * 420 + Math.max(0, a - 1) * 260 + ecarte * 500)}px) translateZ(${-a * 230}px) rotateY(${-Math.max(-1, Math.min(1, d)) * 42 + (i === 0 ? 5 * Math.sin(t / 22) * pub : 0)}deg)`,
                borderRadius: 40,
                boxShadow: '0 50px 90px rgba(56,37,31,.30), 0 8px 22px rgba(56,37,31,.18)',
              }}
            >
              <Affiche n={n} w={530} />
            </div>
          );
        })}
      </div>
      {RESEAUX.map(([nom, x, y], i) => {
        const p = pr(f, pubs - 2 + i * 4, 18, retour);
        const o = p * (1 - pr(f, clients - 8 + i * 2, 10, ease.in));
        return (
          <div key={nom} style={{position: 'absolute', left: x - 74, top: y - 74 + 9 * Math.sin(f / 14 + i * 2), width: 148, height: 148, borderRadius: 44, background: C.papier, display: 'grid', placeItems: 'center', boxShadow: '0 24px 50px rgba(56,37,31,.24)', opacity: Math.min(1, o * 2), transform: `scale(${mel(o, 0.3, 1)}) rotate(${mel(p, i % 2 ? 24 : -24, i % 2 ? 5 : -5)}deg)`}}>
            <Brand name={nom} size={88} />
          </div>
        );
      })}
      {/* Les clients arrivent, attirés par l’affiche. */}
      <Img src={photo('clients.webp')} style={{position: 'absolute', left: 60, top: 1920 - 782, width: 1020, height: 782, transform: `translate(${(1 - viennent) * 1100}px, ${900 * sort + 5 * Math.sin(f / 9) * (1 - viennent)}px)`}} />
      {(
        [
          ['Bonjour, c’est combien ?', 470, 650],
          ['Vous livrez en ville ?', 500, 800],
          ['J’en prends deux !', 590, 950],
        ] as const
      ).map(([texte, x, y], i) => (
        <div key={texte} style={{position: 'absolute', left: x, top: y - 1500 * sort}}>
          <Bulle texte={texte} p={pr(f, clients + 5 + i * 7, 18, retour)} fort={i === 2} />
        </div>
      ))}
      <Paroles cle="boost" jusqua={SC.telephone + 6} couleur={C.brun} accent={C.terreFonce} taille={140} />
    </AbsoluteFill>
  );
};

/* ---------- 6 et 7 · Le téléphone, puis l’escalier ---------- */
const Telephone: React.FC = () => {
  const f = useCurrentFrame();
  const entre = pr(f, SC.telephone - 6, 24, expo(5));
  const nuit = pr(f, im(PHRASES.besoin.debut) - 18, 22, ease.glide);
  const sombre = f >= im(PHRASES.besoin.debut) - 1;
  const fin = im(PHRASES.payer.fin) + 14;
  const [encre, accent] = sombre ? [C.papier, C.terreClaire] : [C.brun, C.terreFonce];
  const suite = ['besoin', 'decrire', 'concevoir', 'utiliser', 'former', 'payer'] as const;
  return (
    <AbsoluteFill style={{background: `radial-gradient(80% 50% at 50% 60%, #ffffff 0%, ${C.papier} 50%, ${C.ombre} 100%)`}}>
      <Iris p={nuit} y={1140}>
        <AbsoluteFill style={{background: `radial-gradient(85% 55% at 50% 58%, #6b4638 0%, ${C.brun} 55%, ${C.nuit} 100%)`}} />
      </Iris>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - entre) * 1500}px)`}}>
        <VueTelephone />
      </div>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.nuit}e6 0%, ${C.nuit}b8 21%, ${C.nuit}00 34%)`, opacity: settle(f, SC.escalier, 8) * (1 - pr(f, fin - 6, 12))}} />
      <Paroles cle="cahier" jusqua={im(PHRASES.besoin.debut) - 9} couleur={C.brun} accent={C.terreFonce} />
      {suite.map((c, i) => (
        <Paroles key={c} cle={c} jusqua={i < 5 ? im(PHRASES[suite[i + 1]].debut) - 1 : fin} couleur={encre} accent={accent} taille={c === 'decrire' ? 156 : 134} />
      ))}
    </AbsoluteFill>
  );
};

/* ---------- 8 · Masterclass : six entrepreneurs autour de la formatrice ---------- */
const PLACES = [-49, 2, 56, 124, 178, 229]; // angles, en degrés, autour de la formatrice
const Masterclass: React.FC = () => {
  const f = useCurrentFrame();
  const t = f - SC.masterclass;
  const acheteurs = quand('masterclass', 'acheteurs');
  const gratuite = quand('masterclass', 'première');
  const entre = settle(f, SC.masterclass + 1, 8);
  const rapproche = settle(f, acheteurs - 4, 8);
  const sort = pr(f, SC.academie - 16, 18, ease.in);
  const b = pr(f, gratuite + 2, 22, retour);
  return (
    <AbsoluteFill style={{isolation: 'isolate', background: `radial-gradient(80% 50% at 50% 54%, #cf6a49 0%, ${C.terreFonce} 62%, #9c3f22 100%)`}}>
      {/* La formatrice dépasse de sa carte : la carte ne coupe que le bas. */}
      <div style={{position: 'absolute', left: 290, top: 790, width: 500, height: 610, zIndex: 20, transform: `translateY(${(1 - entre) * 1400}px) scale(${1 + t * 0.0003})`, clipPath: 'inset(-300px 0 0 0 round 0 0 60px 60px)'}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 60, background: `linear-gradient(180deg, #ffe3d3 0%, ${C.terreClaire} 100%)`}} />
        <Img src={photo('conseillere.webp')} style={{position: 'absolute', left: -14, top: -176 + (1 - entre) * 120, width: 553, height: 1000, maxWidth: 'none'}} />
      </div>
      {/* « Trouver vos acheteurs » : la masterclass les relie entre eux. */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, zIndex: 5, opacity: rapproche * (1 - sort)}}>
        <ellipse cx={540} cy={1050} rx={mel(rapproche, 200, 406)} ry={mel(rapproche, 160, 330)} fill="none" stroke={C.papier} strokeWidth={7} strokeDasharray="18 20" strokeLinecap="round" strokeDashoffset={-f * 1.2} />
      </svg>
      {/* Chacun vient avec son métier. */}
      {Array.from({length: NB_PORTRAITS}, (_, i) => {
        const p = settle(f, SC.masterclass + 12 + i * 4, 7);
        // Ils arrivent en tournant, puis restent de part et d’autre d’elle : aucun visage ne passe derrière sa tête.
        const a = (PLACES[i] * Math.PI) / 180 + (1 - p) * 1.3 + 0.07 * Math.sin(t / 26);
        const prof = Math.sin(a);
        const rx = mel(p, 900, 418) - rapproche * 12;
        const x = 540 + Math.cos(a) * rx;
        const y = 1050 + prof * (345 - rapproche * 15) * p;
        const d = mel((prof + 1) / 2, 190, 262);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, zIndex: prof > 0.25 ? 30 : 10, opacity: Math.min(1, p * 2) * (1 - sort), transform: `scale(${1 - 0.4 * sort}) rotate(${4 * Math.sin(f / 24 + i * 2)}deg)`}}>
              <Portrait n={i} d={d} />
            </div>
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1560, display: 'grid', placeItems: 'center', zIndex: 40, opacity: Math.min(1, b * 2) * (1 - sort), transform: `translateY(${(1 - b) * 120}px) scale(${mel(b, 0.6, 1)}) rotate(-2.5deg)`}}>
        <div style={{background: C.papier, color: C.brun, borderRadius: 80, padding: '26px 54px', fontFamily: TEXTE, fontWeight: 700, fontSize: 54, boxShadow: '0 28px 60px rgba(35,21,17,.36)'}}>1<sup style={{fontSize: 34}}>re</sup> masterclass gratuite</div>
      </div>
      <Paroles cle="masterclass" jusqua={SC.academie - 6} couleur={C.papier} accent={C.nuit} />
    </AbsoluteFill>
  );
};

/* ---------- 9 · Académie : la formation, avec les outils au mur ---------- */
const Outil: React.FC<{nom: string; genre: 0 | 1 | 2; p: number}> = ({nom, genre, p}) => {
  const fond = [C.brun, C.terre, C.terreClaire][genre];
  const encre = genre === 2 ? C.nuit : C.papier;
  return (
    <div style={{width: 306, height: 292, borderRadius: 40, background: fond, color: encre, padding: '20px 22px', boxSizing: 'border-box', fontFamily: TITRE, position: 'relative', overflow: 'hidden', boxShadow: `0 12px 0 ${['#231511', '#a04527', '#cf7f5f'][genre]}, 0 36px 50px rgba(56,37,31,.28)`}}>
      <div style={{fontSize: 62, lineHeight: 1, paddingLeft: 6}}>{nom}</div>
      <div style={{position: 'absolute', left: 20, right: 20, bottom: 20, height: 166, borderRadius: 24, background: C.papier, padding: '16px 18px', boxSizing: 'border-box'}}>
        {genre === 0
          ? [0.62, 1, 0.92, 0.55].map((l, i) => <div key={i} style={{height: i ? 13 : 24, marginBottom: 17, borderRadius: 8, background: i ? '#cdbcb2' : C.brun, width: `${l * 100 * Math.min(1, Math.max(0, p * 4.4 - i * 0.8))}%`}} />)
          : genre === 1
            ? <div style={{display: 'flex', alignItems: 'flex-end', gap: 12, height: '100%', borderBottom: `5px solid ${C.brun}`, boxSizing: 'border-box'}}>{[0.35, 0.55, 0.48, 0.76, 1].map((h, i) => <div key={i} style={{flex: 1, borderRadius: '8px 8px 0 0', height: `${h * 100 * ease.out(Math.min(1, Math.max(0, p * 2.2 - i * 0.2)))}%`, background: i === 4 ? C.terre : C.sable}} />)}</div>
            : [['Recettes', '+'], ['Dépenses', '−'], ['Bénéfice', '=']].map(([l, s], i) => <div key={l} style={{display: 'flex', justifyContent: 'space-between', fontFamily: TEXTE, fontWeight: 700, fontSize: 32, lineHeight: 1.3, color: i === 2 ? C.terreFonce : C.brun, borderTop: i === 2 ? `4px solid ${C.brun}` : 'none', opacity: Math.min(1, Math.max(0, p * 4 - i))}}><span>{l}</span><span>{s}</span></div>)}
      </div>
    </div>
  );
};
const MUR_HAUT = 190; // la photo descend de 190 px ; son mur, retourné, prolonge le haut sans raccord visible
const Academie: React.FC = () => {
  const f = useCurrentFrame();
  const noms = [quand('academie', 'word'), quand('academie', 'excel'), quand('academie', 'sage')];
  const image: React.CSSProperties = {position: 'absolute', left: 0, width: 1080, height: 1920, display: 'block'};
  return (
    <AbsoluteFill style={{isolation: 'isolate', background: '#e5dcd1', overflow: 'hidden'}}>
      <AbsoluteFill style={{transformOrigin: '50% 72%', transform: `scale(${1.02 + (f - SC.academie) * 0.0004})`}}>
        <Img src={photo('formation.webp')} style={{...image, top: MUR_HAUT - 1920 + 1, transform: 'scaleY(-1)'}} />
        <Img src={photo('formation.webp')} style={{...image, top: MUR_HAUT}} />
      </AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, perspective: 1600, zIndex: 30}}>
        {(['Word', 'Excel', 'Sage'] as const).map((nom, i) => {
          const p = settle(f, quand('academie', 'temps') - 2 + i * 5, 8);
          const dit = settle(f, noms[i] - 4, 4) * (1 - 0.65 * settle(f, (noms[i + 1] ?? 1e6) - 4, 5));
          return (
            <div key={nom} style={{position: 'absolute', left: 387 + (i - 1) * 326, top: 556, opacity: Math.min(1, p * 3), transform: `translateY(${(1 - p) * 70 - dit * 10}px) translateZ(${dit * 70 - (1 - p) * 500}px) rotateY(${(i - 1) * -9}deg) rotateX(${mel(p, -62, 5 - dit * 4) + 1.5 * Math.sin(f / 20 + i)}deg)`}}>
              <Outil nom={nom} genre={i as 0 | 1 | 2} p={Math.max(0, (f - noms[i] + 6) / 30)} />
            </div>
          );
        })}
      </div>
      <Paroles cle="academie" jusqua={SC.mur + 4} couleur={C.brun} accent={C.terreFonce} />
    </AbsoluteFill>
  );
};

/* ---------- 10 · Le mur : tout Ascensia d’un coup ---------- */
const EcranFixe: React.FC<{ecran: Ecran; w: number}> = ({ecran, w}) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (g) dessinerEcran(g, ecran);
  });
  return <canvas ref={ref} width={LE} height={HE} style={{width: w, height: (w * HE) / LE, borderRadius: w * 0.1, display: 'block'}} />;
};
const LCOL = 340;
const Tuile: React.FC<{src: string; h: number; y?: string}> = ({src, h, y = '50%'}) => <Img src={photo(src)} style={{width: LCOL, height: h, objectFit: 'cover', objectPosition: `50% ${y}`, borderRadius: 34, display: 'block'}} />;
const Mur: React.FC = () => {
  const f = useCurrentFrame();
  const t = f - SC.mur;
  const e = logScale(1080 / LCOL, 1, pr(f, SC.mur, 34, ease.glide));
  const idee = quand('partenaire', 'l’idée');
  const ventes = quand('partenaire', 'ventes');
  const trace = pr(f, idee - 4, ventes - idee + 14, ease.glide);
  const voile = pr(f, SC.mur + 1, 18, ease.linear);
  const ombre = mel(pr(f, idee - 12, 26, ease.linear), 0.22, 0.6) * voile;
  const boutique: Ecran = {vue: 'boutique', onglet: 0, t: [1, 1, 1], vendu: 0};
  const argent: Ecran = {vue: 'boutique', onglet: 2, t: [1, 1, 1], vendu: 0};
  const HC = (LCOL * 1920) / 1080;
  const col = (x: number, sens: number, enfants: React.ReactNode, haut: number) => (
    <div style={{position: 'absolute', left: x, top: haut + sens * t * 1.5, width: LCOL, display: 'grid', gap: 26}}>{enfants}</div>
  );
  // Le trait monte de l’idée aux ventes, et les quatre pôles s’y accrochent.
  const pts: Array<[number, number]> = [[110, 1420], [330, 1250], [560, 1085], [780, 905], [985, 690]];
  const chemin = `M${pts.map(p => p.join(' ')).join(' L')}`;
  const fractions = pts.map((_, n) => pts.slice(1, n + 1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0));
  const long = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  fractions.forEach((v, i) => (fractions[i] = v / long));
  return (
    <AbsoluteFill style={{background: C.nuit}}>
      <AbsoluteFill style={{transformOrigin: `540px ${960}px`, transform: `scale(${e})`}}>
        {col(4, -1, <><Tuile src="portrait-1.webp" h={340} /><Affiche n={0} w={LCOL} /><EcranFixe ecran={argent} w={LCOL} /><Tuile src="portrait-5.webp" h={340} /><Affiche n={2} w={LCOL} /></>, -270)}
        <div style={{position: 'absolute', left: 370, top: 960 - HC / 2 - t * 0, width: LCOL, height: HC, overflow: 'hidden', borderRadius: 34 * (1 - Math.min(1, (e - 1) / 2))}}>
          <div style={{width: 1080, height: 1920, position: 'relative', transform: `scale(${LCOL / 1080})`, transformOrigin: '0 0'}}>
            <Academie />
          </div>
        </div>
        <div style={{position: 'absolute', left: 370, top: 960 - HC / 2 - 26 - 425 - 26 - 430, width: LCOL, display: 'grid', gap: 26}}><Tuile src="boutique.webp" h={430} y="35%" /><Affiche n={3} w={LCOL} /></div>
        <div style={{position: 'absolute', left: 370, top: 960 + HC / 2 + 26, width: LCOL, display: 'grid', gap: 26}}><Affiche n={1} w={LCOL} /><Tuile src="portrait-6.webp" h={340} /></div>
        {col(736, 1, <><Affiche n={4} w={LCOL} /><Tuile src="portrait-2.webp" h={340} /><EcranFixe ecran={boutique} w={LCOL} /><Tuile src="portrait-4.webp" h={340} /><Affiche n={0} w={LCOL} /></>, -420)}
      </AbsoluteFill>
      <AbsoluteFill style={{background: C.nuit, opacity: ombre}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.nuit} 0%, ${C.nuit}f0 25%, ${C.nuit}00 40%, ${C.nuit}00 78%, ${C.nuit}b0 100%)`, opacity: voile}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <path d={chemin} fill="none" stroke={C.terre} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={long} strokeDashoffset={long * (1 - trace)} opacity={trace > 0.002 ? 1 : 0} />
      </svg>
      {['Boost', 'Solutions', 'Masterclass', 'Académie'].map((n, i) => {
        const [x, y] = pts[i + 1];
        // Chaque pôle s’allume quand le trait l’atteint.
        const p = retour(Math.min(1, Math.max(0, (trace - fractions[i + 1] + 0.015) * 9)));
        const droite = i >= 2;
        return (
          <div key={n} style={{position: 'absolute', top: y - 44, ...(droite ? {right: 1080 - x - 44} : {left: x - 44}), display: 'flex', flexDirection: droite ? 'row-reverse' : 'row', alignItems: 'center', gap: 18, opacity: Math.min(1, p * 2), transform: `scale(${mel(p, 0.4, 1)})`, transformOrigin: droite ? '100% 50%' : '0% 50%'}}>
            <div style={{width: 88, height: 88, borderRadius: 88, background: C.papier, border: `14px solid ${C.terre}`, boxSizing: 'border-box'}} />
            <div style={{fontFamily: TITRE, fontSize: 66, color: C.papier, textShadow: `0 4px 26px ${C.nuit}`}}>{n}</div>
          </div>
        );
      })}
      <Paroles cle="partenaire" jusqua={SC.appel + 6} couleur={C.papier} accent={C.terreClaire} taille={140} />
    </AbsoluteFill>
  );
};

/* ---------- 11 · L’appel : la même boutique, pleine cette fois ---------- */
const Appel: React.FC = () => {
  const f = useCurrentFrame();
  const t = f - SC.appel;
  const elle = settle(f, SC.appel + 6, 8);
  const eux = pr(f, SC.appel + 16, 34, expo(4));
  const comptoir = pr(f, SC.appel + 2, 30, expo(5));
  return (
    <AbsoluteFill style={{background: C.nuit}}>
      <Img src={photo('boutique.webp')} style={{...plein, transform: `scale(${1.2 + t * 0.0004})`, transformOrigin: '50% 40%', filter: 'saturate(1.12) brightness(1.04)'}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.nuit}f2 0%, ${C.nuit}d4 22%, ${C.nuit}20 37%, ${C.nuit}00 60%)`}} />
      <Img src={photo('clients.webp')} style={{position: 'absolute', left: 372, top: 668, width: 800, height: 613, maxWidth: 'none', transform: `translateX(${(1 - eux) * 900}px)`}} />
      <Mireille pose="fiere" x={222} haut={612} h={1000} style={{transform: `translateY(${(1 - elle) * 1000}px)`}} />
      {/* Le comptoir monte en biais, comme le trait du « A » : il porte le numéro et le mail. */}
      <AbsoluteFill style={{background: C.terre, clipPath: `polygon(0 ${mel(comptoir, 1960, 1168)}px, 1080px ${mel(comptoir, 1960, 1062)}px, 1080px 1920px, 0 1920px)`}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.brun} 60%, ${C.nuit} 100%)`, clipPath: `polygon(0 ${mel(comptoir, 1990, 1190)}px, 1080px ${mel(comptoir, 1990, 1084)}px, 1080px 1920px, 0 1920px)`}} />
      <Paroles cle="appel" jusqua={SC.fin + 4} couleur={C.papier} accent={C.terreClaire} taille={140} montrer={[0, 2]} />
    </AbsoluteFill>
  );
};
/** Le numéro et le mail s’écrivent pendant que la voix les dicte, puis restent jusqu’à la fin. */
const Coordonnees: React.FC = () => {
  const f = useCurrentFrame();
  const chiffres = ['699', '598', '514'].map(m => quand('appel', m));
  const mail = quand('appel', 'direction');
  const p = pr(f, quand('appel', 'au') - 8, 26, retour);
  const m = pr(f, mail - 8, 24, retour);
  const fin = settle(f, SC.fin + 2, 8);
  const clair = fin > 0.5;
  const vibre = Math.sin((f - chiffres[0]) / 2.2) * 5 * (1 - pr(f, chiffres[0] - 6, 24));
  const adresse = 'direction@ascensia-digital.online';
  // L’adresse se tape sur toute la durée de sa lecture.
  const tape = Math.round(adresse.length * pr(f, mail - 2, im(PHRASES.appel.fin) - mail - 16, ease.linear));
  if (f < SC.appel + 6) return null;
  const bulle: React.CSSProperties = {display: 'flex', alignItems: 'center', boxShadow: '0 30px 64px rgba(35,21,17,.36)', boxSizing: 'border-box', width: 940, borderRadius: 100};
  return (
    <>
      <div style={{position: 'absolute', left: 70, top: 1224, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 160}px) scale(${mel(p, 0.6, 1)})`}}>
        <div style={{...bulle, gap: 30, height: 164, padding: '0 40px 0 18px', background: clair ? C.brun : C.terreFonce}}>
          <div style={{width: 128, height: 128, borderRadius: 128, background: C.papier, display: 'grid', placeItems: 'center', flexShrink: 0, transform: `rotate(${vibre}deg)`}}>
            <Brand name="whatsapp" size={90} />
          </div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 20, fontFamily: TITRE, fontSize: 94, lineHeight: 1, color: C.papier, whiteSpace: 'nowrap'}}>
            <span style={{fontSize: 62, color: clair ? C.terreClaire : '#ffd9c7'}}>+237</span>
            {['699', '598', '514'].map((n, i) => {
              const q = pr(f, chiffres[i] - 2, 14, expo(5));
              return <span key={n} style={{display: 'inline-block', opacity: Math.min(1, q * 1.6), transform: `translateY(${(1 - q) * 60}px)`, filter: q < 0.97 ? `blur(${(1 - q) * 10}px)` : undefined}}>{n}</span>;
            })}
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 70, top: 1416, opacity: Math.min(1, m * 2), transform: `translateY(${(1 - m) * 120}px) scale(${mel(m, 0.7, 1)})`}}>
        <div style={{...bulle, gap: 24, height: 122, padding: '0 34px 0 18px', background: C.papier, color: C.brun, fontFamily: TEXTE, fontWeight: 700, fontSize: 45, whiteSpace: 'nowrap'}}>
          <div style={{width: 86, height: 86, borderRadius: 86, background: C.terreFonce, color: C.papier, display: 'grid', placeItems: 'center', flexShrink: 0}}>
            <Icon name="Mail" size={46} stroke={2.3} />
          </div>
          <span>
            {adresse.slice(0, tape)}
            {tape < adresse.length && m > 0.6 ? <span style={{display: 'inline-block', width: 5, height: 46, marginLeft: 5, verticalAlign: -8, background: C.terre}} /> : null}
          </span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1576, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontFamily: TEXTE, fontWeight: 700, fontSize: 44, color: C.brun, opacity: pr(f, SC.fin + 30, 16)}}>
        <Icon name="Globe" size={44} stroke={2.2} />
        ascensia-digital.online
      </div>
    </>
  );
};

/* ---------- 12 · La signature ---------- */
const Fin: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(80% 50% at 50% 42%, #ffffff 0%, ${C.papier} 50%, ${C.ombre} 100%)`}}>
      <VueA etat={etatFin(f)} />
      <div style={{position: 'absolute', left: LOGO_FIN.gauche, top: LOGO_FIN.haut}}>
        <NomLogo largeur={LOGO_FIN.largeur} p={pr(f, quand('signature', 'ascensia') + 10, 28, ease.glide)} />
      </div>
      <Signature />
    </AbsoluteFill>
  );
};
const Signature: React.FC = () => {
  const f = useCurrentFrame();
  const mots: Array<[string, number, boolean]> = [
    ['Faites', quand('signature', 'faites'), false],
    ['monter', quand('signature', 'monter'), true],
    ['votre', quand('signature', 'votre'), false],
    ['business.', quand('signature', 'business'), false],
  ];
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: 704, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 30, fontFamily: TITRE, fontSize: 142, lineHeight: 1.08, color: C.brun}}>
      {mots.map(([m, d, fort]) => {
        const p = pr(f, d - 2, 16, expo(5));
        return <span key={m} style={{display: 'inline-block', color: fort ? C.terreFonce : C.brun, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * (fort ? 110 : 50)}px)`, filter: p < 0.97 ? `blur(${(1 - p) * 10}px)` : undefined}}>{m}</span>;
      })}
    </div>
  );
};

/* ---------- Le montage ---------- */
export const FilmAscensia: React.FC = () => {
  const f = useCurrentFrame();
  const [pret, setPret] = useState(false);
  const [attente] = useState(() => delayRender('Polices Ascensia'));
  useEffect(() => {
    chargerPolices().then(() => setPret(true));
  }, []);
  useEffect(() => {
    if (pret) continueRender(attente);
  }, [pret, attente]);
  if (!pret) return <AbsoluteFill style={{background: C.papier}} />;
  const entre = (a: number, b: number) => f >= a && f < b;
  const marcheFin = SC.cahier + 17;
  return (
    <AbsoluteFill style={{background: C.nuit}}>
      {entre(0, SC.marche + DUREE_PORTE) ? <Ouverture /> : null}
      {entre(SC.marche, marcheFin) ? (
        <Porte>
          <Boutique />
        </Porte>
      ) : null}
      {entre(SC.cahier - 1, SC.tournant + 22) ? (
        <Iris p={pr(f, SC.cahier - 1, 17, ease.in)} x={plongee(f).x} y={plongee(f).y}>
          <Cahier />
        </Iris>
      ) : null}
      {entre(SC.tournant, SC.boost + 24) ? (
        <Iris p={pr(f, SC.tournant, 20, ease.glide)} y={1150}>
          <Tournant />
        </Iris>
      ) : null}
      {entre(SC.boost, SC.telephone + 20) ? (
        <Montee p={pr(f, SC.boost, 24, ease.glide)} trait={C.brun}>
          <Boost />
        </Montee>
      ) : null}
      {entre(SC.telephone - 6, SC.masterclass + 26) ? <TelephoneEntree /> : null}
      {entre(SC.masterclass, SC.academie + 24) ? (
        <Iris p={pr(f, SC.masterclass, 24, ease.glide)} x={600} y={1330}>
          <Masterclass />
        </Iris>
      ) : null}
      {entre(SC.academie - 14, SC.mur) ? (
        <Montee p={pr(f, SC.academie - 14, 26, ease.glide)}>
          <Academie />
        </Montee>
      ) : null}
      {entre(SC.mur, SC.appel + 26) ? <Mur /> : null}
      {entre(SC.appel, SC.fin + 26) ? (
        <Montee p={pr(f, SC.appel, 26, ease.glide)}>
          <Appel />
        </Montee>
      ) : null}
      {f >= SC.fin ? (
        <Montee p={pr(f, SC.fin, 26, ease.glide)}>
          <Fin />
        </Montee>
      ) : null}
      <Coordonnees />
      <Audio src={staticFile('ascensia/son/voix.mp3')} />
    </AbsoluteFill>
  );
};
/** Le fond clair du téléphone est le même que celui de Boost : la scène se substitue sans coupe visible. */
const TelephoneEntree: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', inset: 0, opacity: pr(f, SC.telephone - 6, 12, ease.linear)}}><Telephone /></div>;
};
