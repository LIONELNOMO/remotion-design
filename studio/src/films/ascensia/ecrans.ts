// Les écrans du téléphone et la page du cahier, dessinés sur une toile à chaque image.
// L’application « Ma boutique » reprend celle du site : mêmes articles, mêmes montants, mention « Exemple ».
import {C, MAIN, TEXTE, TITRE} from './couleurs';
import {A_MARINE, A_TURQUOISE} from './logo';

export const LE = 900;
export const HE = 1900;
type G = CanvasRenderingContext2D;

const f = (n: number) => new Intl.NumberFormat('fr-FR').format(Math.round(n)).replace(/\u202f/g, '\u00a0');
const borne = (x: number) => Math.min(1, Math.max(0, x));
const doux = (x: number) => 1 - (1 - borne(x)) ** 3;

const boite = (g: G, x: number, y: number, w: number, h: number, r: number, c: string) => {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const mots = (g: G, t: string, x: number, y: number, police: string, c: string, a: CanvasTextAlign = 'left') => {
  g.font = police;
  g.fillStyle = c;
  g.textAlign = a;
  g.textBaseline = 'middle';
  g.fillText(t, x, y);
};
const couper = (g: G, t: string, largeur: number) => {
  const lignes: string[] = [];
  let l = '';
  for (const m of t.split(' ')) {
    const essai = l ? `${l} ${m}` : m;
    if (g.measureText(essai).width > largeur && l) {
      lignes.push(l);
      l = m;
    } else l = essai;
  }
  if (l) lignes.push(l);
  return lignes;
};
export const signe = (g: G, x: number, y: number, h: number, jambes: string, trait = C.terre) => {
  g.save();
  g.translate(x, y);
  g.scale(h / 540, h / 540);
  g.translate(-64, -80);
  g.fillStyle = jambes;
  g.fill(new Path2D(A_MARINE), 'evenodd');
  g.fillStyle = trait;
  g.fill(new Path2D(A_TURQUOISE));
  g.restore();
};

/* ---------- Ma boutique ---------- */
const PRODUITS: Array<[string, number, boolean]> = [
  ['Riz 25 kg', 4, true],
  ['Huile 1 L', 36, false],
  ['Savon', 18, false],
  ['Sucre 1 kg', 6, false],
  ['Lait 400 g', 27, false],
];
const VENTES: Array<[string, string, number]> = [
  ['11:27', 'Lait 400 g', 2600],
  ['09:15', 'Riz 25 kg', 19000],
  ['08:42', 'Huile 1 L', 1500],
];
const SEMAINE: Array<[string, number]> = [['L', 41000], ['M', 58000], ['M', 36500], ['J', 64000], ['V', 23100]];

const stock = (g: G, t: number, vendu: number) => {
  mots(g, 'Touchez pour vendre', 56, 420, `400 66px ${TITRE}`, C.brun);
  PRODUITS.forEach(([nom, reste, bas], i) => {
    const p = doux(t * 2.2 - i * 0.16);
    const y = 590 + i * 196 + (1 - p) * 90;
    g.globalAlpha = p;
    const n = i === 1 && vendu > 0.5 ? reste - 1 : reste;
    mots(g, nom, 56, y - 24, `600 52px ${TEXTE}`, C.brun);
    if (bas) {
      boite(g, 52, y + 14, 178, 52, 26, C.terreFonce);
      mots(g, `Reste ${n}`, 141, y + 41, `700 36px ${TEXTE}`, C.papier, 'center');
    } else mots(g, `Reste ${n}`, 56, y + 41, `500 38px ${TEXTE}`, C.ecorce);
    const appui = i === 1 ? Math.sin(borne(vendu * 2) * Math.PI) * 0.09 : 0;
    g.save();
    g.translate(726, y);
    g.scale(1 - appui, 1 - appui);
    boite(g, -118, -50, 236, 100, 50, C.brun);
    mots(g, 'Vendre', 0, 2, `700 44px ${TEXTE}`, C.papier, 'center');
    g.restore();
    g.fillStyle = 'rgba(56,37,31,.12)';
    g.fillRect(56, y + 97, 788, 3);
    g.globalAlpha = 1;
  });
  if (vendu > 0.5) {
    const p = doux((vendu - 0.5) * 4);
    boite(g, 56, 1520 + (1 - p) * 160, 788, 120, 44, C.terreFonce);
    mots(g, 'Huile 1 L vendue : + 1 500 F', 450, 1582 + (1 - p) * 160, `600 44px ${TEXTE}`, C.papier, 'center');
  }
};
const ventes = (g: G, t: number) => {
  const total = 23100;
  mots(g, 'Vendu aujourd’hui', 56, 410, `500 44px ${TEXTE}`, C.ecorce);
  mots(g, `${f(total * doux(t * 1.5))} F`, 56, 510, `400 116px ${TITRE}`, C.brun);
  VENTES.forEach(([h, nom, prix], i) => {
    const p = doux(t * 2 - i * 0.22);
    const y = 700 + i * 150 + (1 - p) * 70;
    g.globalAlpha = p;
    g.fillStyle = 'rgba(56,37,31,.12)';
    g.fillRect(56, y - 76, 788, 3);
    mots(g, h, 56, y, `500 44px ${TEXTE}`, C.ecorce);
    mots(g, nom, 214, y, `600 48px ${TEXTE}`, C.brun);
    mots(g, f(prix), 844, y, `700 50px ${TEXTE}`, C.brun, 'right');
    g.globalAlpha = 1;
  });
};
const argent = (g: G, t: number) => {
  mots(g, 'Bénéfice de la semaine', 56, 410, `500 44px ${TEXTE}`, C.ecorce);
  mots(g, `${f(34500 * doux(t * 1.4))} F`, 56, 510, `400 116px ${TITRE}`, C.brun);
  mots(g, 'Ventes par jour', 56, 700, `500 44px ${TEXTE}`, C.ecorce);
  SEMAINE.forEach(([j, v], i) => {
    const p = doux(t * 1.8 - i * 0.14);
    const h = (v / 64000) * 700 * p;
    const x = 56 + i * 162;
    boite(g, x, 1500 - h, 134, h, 24, i === 4 ? C.terre : '#c9b8b0');
    mots(g, j, x + 67, 1552, `${i === 4 ? 700 : 500} 40px ${TEXTE}`, i === 4 ? C.brun : C.ecorce, 'center');
  });
};
const ONGLETS: Array<[string, string]> = [
  ['Stock', 'M4 8l8-4 8 4-8 4-8-4zm0 0v8l8 4 8-4V8M12 12v8'],
  ['Ventes', 'M5 4h14v16l-3-2-2 2-2-2-2 2-2-2-3 2V4zM9 9h6M9 13h6'],
  ['Argent', 'M5 20V11M12 20V5M19 20v-6'],
];

/** onglet va de 0 à 2 ; une valeur entre deux glisse d’un onglet à l’autre. t : avancée de chaque onglet, 0 à 1. */
const boutique = (g: G, onglet: number, t: [number, number, number], vendu: number) => {
  g.fillStyle = C.papier;
  g.fillRect(0, 0, LE, HE);
  g.save();
  g.translate(-onglet * LE, 0);
  if (onglet < 1) stock(g, t[0], vendu);
  g.translate(LE, 0);
  if (onglet > 0 && onglet < 2) ventes(g, t[1]);
  g.translate(LE, 0);
  if (onglet > 1) argent(g, t[2]);
  g.restore();
  g.fillStyle = C.brun;
  g.fillRect(0, 0, LE, 300);
  signe(g, 56, 172, 66, C.papier);
  mots(g, 'Ma boutique', 158, 206, `700 50px ${TEXTE}`, C.papier);
  boite(g, 652, 172, 192, 66, 33, 'rgba(255,252,248,.16)');
  mots(g, 'Exemple', 748, 207, `500 36px ${TEXTE}`, C.papier, 'center');
  g.fillStyle = C.papier;
  g.fillRect(0, 1650, LE, 250);
  g.fillStyle = 'rgba(56,37,31,.14)';
  g.fillRect(0, 1650, LE, 3);
  boite(g, 78 + onglet * 290, 1676, 164, 92, 46, C.terreFonce);
  ONGLETS.forEach(([nom, d], i) => {
    const actif = Math.abs(onglet - i) < 0.5;
    g.save();
    g.translate(160 + i * 290 - 33, 1689);
    g.scale(2.75, 2.75);
    g.strokeStyle = actif ? C.papier : C.ecorce;
    g.lineWidth = 2;
    g.lineCap = g.lineJoin = 'round';
    g.stroke(new Path2D(d));
    g.restore();
    mots(g, nom, 160 + i * 290, 1806, `${actif ? 700 : 500} 38px ${TEXTE}`, actif ? C.brun : C.ecorce, 'center');
  });
};

/* ---------- Conversation ---------- */
export const DEMANDE = 'Bonjour Ascensia, je voudrais une application pour gérer les commandes de mon restaurant.';

/** frappe : part du message tapée ; envoi : 0 à 1 ; reponse : 0 à 1. */
const discussion = (g: G, frappe: number, envoi: number, reponse: number) => {
  g.fillStyle = '#efe6dd';
  g.fillRect(0, 0, LE, HE);
  g.fillStyle = C.papier;
  g.fillRect(0, 0, LE, 300);
  boite(g, 44, 150, 116, 116, 58, C.brun);
  signe(g, 66, 178, 60, C.papier);
  mots(g, 'Ascensia Digital', 190, 186, `700 50px ${TEXTE}`, C.brun);
  mots(g, '+237 699 598 514', 190, 242, `500 38px ${TEXTE}`, C.ecorce);
  boite(g, 330, 336, 240, 62, 31, C.papier);
  mots(g, 'Aujourd’hui', 450, 368, `500 34px ${TEXTE}`, C.ecorce, 'center');
  boite(g, 40, 430, 640, 190, 44, C.papier);
  mots(g, 'Bonjour ! De quoi', 82, 496, `500 52px ${TEXTE}`, C.brun);
  mots(g, 'avez-vous besoin ?', 82, 562, `500 52px ${TEXTE}`, C.brun);
  g.font = `500 52px ${TEXTE}`;
  const lignes = couper(g, DEMANDE, 600);
  const h = lignes.length * 70 + 96;
  const haut = 660;
  if (envoi > 0) {
    const p = doux(envoi);
    const y = haut + (1 - p) * 700;
    boite(g, 190, y, 670, h, 44, '#d9fdd3');
    lignes.forEach((l, i) => mots(g, l, 230, y + 62 + i * 70, `500 52px ${TEXTE}`, '#1c2b22'));
    mots(g, '08:42  ✓✓', 824, y + h - 36, `500 32px ${TEXTE}`, '#4a7a86', 'right');
  }
  if (reponse > 0) {
    const y = haut + h + 40;
    const p = doux(reponse * 3);
    g.globalAlpha = p;
    if (reponse < 0.45) {
      boite(g, 40, y, 210, 110, 44, C.papier);
      for (let i = 0; i < 3; i++) boite(g, 84 + i * 48, y + 44 - Math.sin(reponse * 26 - i) * 9, 26, 26, 13, C.ecorce);
    } else {
      const q = doux((reponse - 0.45) * 4);
      g.globalAlpha = q;
      boite(g, 40, y, 640, 190, 44, C.papier);
      mots(g, 'Bien reçu. On s’y met,', 82, y + 66, `500 52px ${TEXTE}`, C.brun);
      mots(g, 'on vous suit ici.', 82, y + 132, `500 52px ${TEXTE}`, C.brun);
    }
    g.globalAlpha = 1;
  }
  // La zone de saisie grandit avec le texte.
  const reste = envoi > 0 ? '' : DEMANDE.slice(0, Math.round(DEMANDE.length * borne(frappe)));
  g.font = `500 52px ${TEXTE}`;
  const saisie = reste ? couper(g, reste, 600) : [];
  const hs = Math.max(1, saisie.length) * 70 + 60;
  const ys = 1800 - hs;
  boite(g, 30, ys, 690, hs, 56, C.papier);
  if (saisie.length) {
    saisie.forEach((l, i) => mots(g, l, 76, ys + 66 + i * 70, `500 52px ${TEXTE}`, C.brun));
    const x = 76 + g.measureText(saisie[saisie.length - 1]).width + 8;
    g.fillStyle = C.terre;
    g.fillRect(x, ys + 36 + (saisie.length - 1) * 70, 5, 60);
  } else mots(g, 'Message', 76, ys + 66, `500 52px ${TEXTE}`, '#a08c82');
  const ap = envoi > 0 && envoi < 0.5 ? 0.88 : 1;
  g.save();
  g.translate(806, 1735);
  g.scale(ap, ap);
  boite(g, -65, -65, 130, 130, 65, '#1f9d55');
  g.translate(-34, -34);
  g.scale(2.85, 2.85);
  g.fillStyle = 'white';
  g.fill(new Path2D('M3 20.5V14l8-2-8-2V3.5L22 12z'));
  g.restore();
};

/* ---------- Les étapes de l’escalier : gros dessins, lisibles en petit ---------- */
const concevoir = (g: G, t: number) => {
  g.fillStyle = C.ombre;
  g.fillRect(0, 0, LE, HE);
  const blocs: Array<[number, number, number, number, string, number, number]> = [
    [0, 0, 900, 330, C.brun, 0, -500],
    [70, 430, 360, 360, C.terre, -700, 0],
    [470, 430, 360, 360, C.terreClaire, 700, 0],
    [70, 850, 760, 170, C.papier, -900, 0],
    [70, 1070, 760, 170, C.papier, 900, 0],
    [70, 1290, 760, 170, C.papier, -900, 0],
    [70, 1590, 760, 180, C.brun, 0, 600],
  ];
  blocs.forEach(([x, y, w, h, c, dx, dy], i) => {
    const p = doux(t * 2.4 - i * 0.2);
    boite(g, x + dx * (1 - p), y + dy * (1 - p), w, h, i ? 48 : 0, c);
  });
  const p = doux(t * 2.4 - 1.2);
  g.globalAlpha = p;
  signe(g, 64, 170, 100, C.papier);
  mots(g, 'Votre application', 200, 222, `700 64px ${TEXTE}`, C.papier);
  mots(g, 'Commander', 450, 1682, `700 76px ${TEXTE}`, C.papier, 'center');
  g.globalAlpha = 1;
};
const former = (g: G, t: number) => {
  g.fillStyle = C.papier;
  g.fillRect(0, 0, LE, HE);
  boite(g, 0, 0, LE, 860, 0, C.brun);
  const r = 190 + Math.sin(t * 9) * 8;
  g.fillStyle = C.terre;
  g.beginPath();
  g.arc(450, 500, r, 0, 7);
  g.fill();
  g.fillStyle = C.papier;
  g.fill(new Path2D('M395 400 L395 600 L560 500 Z'));
  boite(g, 80, 760, 740, 22, 11, 'rgba(255,252,248,.25)');
  boite(g, 80, 760, 740 * borne(t), 22, 11, C.terreClaire);
  ['Vendre', 'Compter', 'Suivre'].forEach((m, i) => {
    const y = 1050 + i * 250;
    const p = doux(t * 3 - 0.5 - i * 0.6);
    boite(g, 80, y - 65, 130, 130, 40, p > 0.02 ? C.terre : C.sable);
    if (p > 0.02) {
      g.strokeStyle = C.papier;
      g.lineWidth = 20;
      g.lineCap = g.lineJoin = 'round';
      g.setLineDash([130 * p, 200]);
      g.stroke(new Path2D(`M112 ${y} L138 ${y + 28} L182 ${y - 28}`));
      g.setLineDash([]);
    }
    mots(g, m, 262, y + 4, `700 92px ${TEXTE}`, C.brun);
  });
};
const payer = (g: G, t: number) => {
  g.fillStyle = C.papier;
  g.fillRect(0, 0, LE, HE);
  const p = doux(t * 2.5);
  g.fillStyle = C.terre;
  g.beginPath();
  g.arc(450, 740, 300 * p, 0, 7);
  g.fill();
  g.strokeStyle = C.papier;
  g.lineWidth = 60;
  g.lineCap = g.lineJoin = 'round';
  g.setLineDash([520 * doux(t * 3 - 0.6), 900]);
  g.stroke(new Path2D('M310 750 L415 855 L600 640'));
  g.setLineDash([]);
  mots(g, 'Seulement', 450, 1240, `400 120px ${TITRE}`, C.brun, 'center');
  mots(g, 'si l’outil', 450, 1375, `400 120px ${TITRE}`, C.brun, 'center');
  mots(g, 'vous sert', 450, 1510, `400 120px ${TITRE}`, C.terreFonce, 'center');
};

export type Ecran =
  | {vue: 'boutique'; onglet: number; t: [number, number, number]; vendu: number}
  | {vue: 'discussion'; frappe: number; envoi: number; reponse: number}
  | {vue: 'concevoir' | 'former' | 'payer'; t: number};

export const dessinerEcran = (g: G, e: Ecran) => {
  g.save();
  if (e.vue === 'boutique') boutique(g, e.onglet, e.t, e.vendu);
  else if (e.vue === 'discussion') discussion(g, e.frappe, e.envoi, e.reponse);
  else if (e.vue === 'concevoir') concevoir(g, e.t);
  else if (e.vue === 'former') former(g, e.t);
  else payer(g, e.t);
  boite(g, 320, 36, 260, 66, 33, '#120b09');
  g.restore();
};

/* ---------- Le cahier ---------- */
export const LP = 1200;
export const HP = 1640;
const LIGNES: Array<[string, string]> = [
  ['Riz  2 sacs', '38 000'],
  ['Huile  5', '7 500'],
  ['Savon  3', '1 800'],
  ['Sucre  4', '3 400'],
];

/** t : 0 à 1, la page se remplit puis les totaux sont raturés. */
export const dessinerPage = (g: G, t: number) => {
  g.fillStyle = '#fbf3e4';
  g.fillRect(0, 0, LP, HP);
  g.fillStyle = 'rgba(70,110,160,.28)';
  for (let y = 250; y < HP; y += 118) g.fillRect(0, y, LP, 3);
  g.fillStyle = 'rgba(199,92,60,.5)';
  g.fillRect(150, 0, 4, HP);
  const encre = '#25304f';
  const ecrire = (txt: string, x: number, y: number, d: number, fin: number, police: string, c: string, al: CanvasTextAlign = 'left') => {
    const p = borne((t - d) / (fin - d));
    if (p <= 0) return;
    g.font = police;
    const l = g.measureText(txt).width;
    const x0 = al === 'right' ? x - l : x;
    g.save();
    g.beginPath();
    g.rect(x0 - 20, y - 140, (l + 110) * p, 260);
    g.clip();
    mots(g, txt, x0, y, police, c);
    g.restore();
  };
  const rature = (x1: number, y1: number, x2: number, y2: number, d: number) => {
    const p = borne((t - d) / 0.05);
    if (p <= 0) return;
    g.strokeStyle = C.terreFonce;
    g.lineWidth = 13;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x1, y1);
    g.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 26, x1 + (x2 - x1) * p, y1 + (y2 - y1) * p);
    g.stroke();
  };
  const p = `600 104px ${MAIN}`;
  ecrire('Vendredi soir', 200, 196, 0, 0.08, `700 112px ${MAIN}`, encre);
  LIGNES.forEach(([a, b], i) => {
    ecrire(a, 200, 316 + i * 118, 0.08 + i * 0.09, 0.13 + i * 0.09, p, encre);
    ecrire(b, 1120, 316 + i * 118, 0.12 + i * 0.09, 0.17 + i * 0.09, p, encre, 'right');
  });
  ecrire('Total', 200, 800, 0.46, 0.5, `700 120px ${MAIN}`, encre);
  ecrire('50 700', 1120, 800, 0.49, 0.54, `700 120px ${MAIN}`, encre, 'right');
  ecrire('Caisse', 200, 915, 0.55, 0.59, `700 120px ${MAIN}`, encre);
  ecrire('44 200', 1120, 915, 0.58, 0.62, `700 120px ${MAIN}`, encre, 'right');
  rature(790, 820, 1140, 782, 0.66);
  rature(800, 782, 1140, 826, 0.7);
  rature(790, 933, 1140, 895, 0.73);
  ecrire('Il manque', 200, 1070, 0.76, 0.82, `700 150px ${MAIN}`, C.terreFonce);
  ecrire('6 500 ???', 1090, 1225, 0.82, 0.9, `700 215px ${MAIN}`, C.terreFonce, 'right');
};
