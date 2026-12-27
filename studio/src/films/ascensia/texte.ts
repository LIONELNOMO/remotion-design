// Le texte du film et ses temps. Tout le film lit ses repères ici : changer une phrase ou un temps recale les images.
//   « | » passe au groupe de mots suivant, « *mot* » met le mot dans la couleur d’accent.
// Les temps viennent de la vraie voix : temps.ts, écrit par assembler-voix.py.
import {DUREE_S, TEMPS} from './temps';

export const FPS = 30;

type Phrase = {debut: number; fin: number; texte: string; temps: number[]};

export const PHRASES = {
  promesse: {...TEMPS.promesse, texte: 'Avec *Ascensia* *Digital,* | vendez *plus* | et gérez *mieux* | votre business.'},
  produit: {...TEMPS.produit, texte: 'Vous avez | un *bon* *produit,* | mais *personne* | n’est au courant\u00a0?'},
  papier: {...TEMPS.papier, texte: 'Chaque soir, | vous notez tout | sur *papier,* | et vous vous *perdez* | dans les comptes\u00a0?'},
  tournant: {...TEMPS.tournant, texte: 'On est là pour ça.'},
  boost: {...TEMPS.boost, texte: 'On crée | vos *affiches,* | on gère | vos *publicités,* | et vos clients | vous *trouvent.*'},
  cahier: {...TEMPS.cahier, texte: 'On remplace le *cahier* | par un logiciel | *fait* *pour* *vous.* | *Stock,* | *ventes,* | *bénéfices\u00a0:* | tout est là.'},
  besoin: {...TEMPS.besoin, texte: 'Il vous faut | une *application\u00a0?*'},
  decrire: {...TEMPS.decrire, texte: '*Décrivez-la.*'},
  concevoir: {...TEMPS.concevoir, texte: 'On *s’engage* | à la concevoir.'},
  utiliser: {...TEMPS.utiliser, texte: 'Vous l’utilisez | *d’abord.*'},
  former: {...TEMPS.former, texte: 'On *forme* | votre personnel.'},
  payer: {...TEMPS.payer, texte: 'Et vous payez | seulement *après.*'},
  masterclass: {...TEMPS.masterclass, texte: 'Nos *masterclass* | vous aident à trouver | vos *acheteurs.* | La première | est *gratuite.*'},
  academie: {...TEMPS.academie, texte: 'Nos *formations* | vous font gagner | du *temps,* | sur *Word,* | *Excel* | et *Sage.*'},
  partenaire: {...TEMPS.partenaire, texte: 'Un seul *partenaire,* | de l’idée | jusqu’aux *ventes.*'},
  appel: {...TEMPS.appel, texte: 'Contactez-nous | au 699 598 514 | ou par *mail* | direction@ascensia-digital.online'},
  signature: {...TEMPS.signature, texte: 'Ascensia Digital. | Faites *monter* | votre business.'},
} satisfies Record<string, Phrase>;

export type Cle = keyof typeof PHRASES;
export const DUREE = Math.round(DUREE_S * FPS);
export const im = (secondes: number) => Math.round(secondes * FPS);

export type Mot = {texte: string; fort: boolean; debut: number};
export type Groupe = {mots: Mot[]; debut: number; fin: number};

const nu = (m: string) => m.replace(/\*/g, '');

const lire = (p: Phrase): Groupe[] => {
  const groupes = p.texte.split('|').map(g => g.trim().split(' '));
  const plats = groupes.flat();
  let k = 0;
  if (p.temps.length !== plats.length) throw new Error(`${plats.length} mots mais ${p.temps.length} temps : ${p.texte}`);
  const avecTemps = groupes.map(g =>
    g.map(m => ({texte: nu(m), fort: m.startsWith('*'), debut: im(p.temps[k++])})),
  );
  return avecTemps.map((mots, i) => ({mots, debut: mots[0].debut, fin: avecTemps[i + 1]?.[0].debut ?? im(p.fin)}));
};

export const GROUPES = Object.fromEntries(Object.entries(PHRASES).map(([k, p]) => [k, lire(p)])) as Record<Cle, Groupe[]>;

/** Image où la voix commence le mot `debutDuMot` dans une phrase. */
export const quand = (cle: Cle, debutDuMot: string) => {
  const m = GROUPES[cle].flatMap(g => g.mots).find(x => x.texte.toLowerCase().startsWith(debutDuMot.toLowerCase()));
  if (!m) throw new Error(`Mot « ${debutDuMot} » absent de la phrase « ${cle} »`);
  return m.debut;
};

/** Début de chaque scène, en images : un peu avant la phrase qu’elle porte. */
const avant = (cle: Cle, s = 0.25) => im(PHRASES[cle].debut - s);
export const SC = {
  ouverture: 0,
  marche: avant('produit', 0.75),
  cahier: avant('papier'),
  tournant: avant('tournant', 0.45),
  boost: avant('boost', 0.35),
  telephone: avant('cahier', 0.35),
  escalier: avant('decrire', 0.1),
  masterclass: avant('masterclass', 0.55),
  academie: avant('academie', 0.3),
  mur: avant('partenaire', 0.35),
  appel: avant('appel', 0.35),
  fin: avant('signature', 0.35),
};
