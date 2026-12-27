// Les trois mondes en 3D : le « A » (ouverture et fin), le cahier du soir, puis le téléphone et l’escalier.
import React from 'react';
import {getRemotionEnvironment, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {GLView, softStudio} from '../../kit/gl';
import {chain, ease, expo, settle} from '../../kit/motion';
import {C} from './couleurs';
import {mel, pr} from './dessins';
import {dessinerEcran, dessinerPage, type Ecran} from './ecrans';
import {faireA, faireCahier, faireEscalier, faireTelephone, faireTicket, MARCHE, soleil} from './objets3d';
import {im, PHRASES, quand, SC} from './texte';

// Aperçu plus léger dans Studio, pleine finesse au rendu.
const finesse = () => (getRemotionEnvironment().isRendering ? 1.25 : 0.6);

const camera = (r: THREE.WebGLRenderer, w: number, h: number, oeil: [number, number, number], cible: [number, number, number]) => {
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.NeutralToneMapping;
  r.toneMappingExposure = 1;
  const cam = new THREE.PerspectiveCamera(30, w / h, 0.1, 100);
  cam.position.set(...oeil);
  cam.lookAt(...cible);
  return cam;
};

/* ---------- Le « A » ---------- */
const BARRES = [-1.95, -1.76, -1.55, -1.32, -1.06]; // hauteur du sommet de chaque barre
const BAS_BARRES = -3.2;
const TEINTES = ['#ecc9b6', '#e6ab8d', '#dd8a68', '#d2704c', '#c75c3c'];
const mondeA = (r: THREE.WebGLRenderer) => {
  const scene = new THREE.Scene();
  softStudio(r, scene, {intensity: 0.62, key: 0, toneMapping: 'neutral'});
  soleil(scene, 1.7);
  const a = faireA();
  scene.add(a);
  const barres = BARRES.map((_, i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1, 0.45), new THREE.MeshPhysicalMaterial({color: TEINTES[i], roughness: 0.6, clearcoat: 0.15}));
    b.castShadow = b.receiveShadow = true;
    scene.add(b);
    return b;
  });
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({opacity: 0.2, color: C.brun}));
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  scene.add(sol);
  return {scene, a, barres, sol, jambes: a.getObjectByName('jambes') as THREE.Object3D, trait: a.getObjectByName('trait') as THREE.Object3D};
};
type EtatA = {x: number; ry: number; rx: number; y: number; s: number; trait: number; jambes: number; barres: number[]; sol: number};

export const VueA: React.FC<{etat: EtatA}> = ({etat}) => (
  <GLView
    id="ascensia-a"
    build={mondeA}
    ss={finesse()}
    width={1080}
    height={1920}
    state={etat}
    draw={(m, e, r, w, h) => {
      m.a.position.set(e.x, e.y, 0);
      m.a.scale.setScalar(e.s);
      m.a.rotation.set(e.rx, e.ry, 0);
      // Le trait arrive en montant le long de sa propre pente.
      m.trait.position.set(0.75 * e.trait, -2.2 * e.trait, 0.5 * e.trait);
      m.trait.visible = e.trait < 0.995;
      m.jambes.position.y = -0.35 * e.jambes;
      m.sol.position.y = e.y - e.s * 1.0;
      m.sol.visible = e.sol > 0.01;
      (m.sol.material as THREE.ShadowMaterial).opacity = 0.2 * e.sol;
      m.barres.forEach((b, i) => {
        const v = Math.max(0.001, e.barres[i] - BAS_BARRES);
        b.visible = v > 0.01;
        b.scale.y = v;
        b.position.set(-1.02 + i * 0.51, BAS_BARRES + v / 2, 0.95);
      });
      r.render(m.scene, camera(r, w, h, [0, 0, 9.6], [0, 0, 0]));
    }}
  />
);
/** Hauteur du « A » à l’écran quand il est de face, en pixels, et position de son centre. */
export const A_FACE = {y: 0.1, pxParUnite: 1920 / (2 * Math.tan((15 * Math.PI) / 180) * (9.6 - 0.21))};

export const etatOuverture = (f: number): EtatA => {
  const plus = quand('promesse', 'plus');
  const mieux = quand('promesse', 'mieux');
  const face = settle(f, SC.marche - 26, 6);
  const desordre = [-1.42, -1.95, -1.16, -1.8, -1.55];
  return {
    x: 0,
    ry: mel(face, -0.95 + 0.55 * pr(f, -14, 60, expo(4)) + 0.0016 * f, 0),
    rx: mel(face, 0.05, 0),
    // Les ventes montent, et elles portent le « A ».
    y: mel(settle(f, plus - 3, 7), -0.3, A_FACE.y),
    s: 1,
    trait: 1 - pr(f, -5, 24, expo(5)),
    jambes: 1 - pr(f, -12, 24),
    // Vendre plus : les ventes montent. Gérer mieux : le désordre se range.
    barres: BARRES.map((v, i) => mel(settle(f, plus - 3 + i * 2, 5) * (1 - pr(f, SC.marche - 10 + i * 0.5, 8, ease.in)), BAS_BARRES, mel(settle(f, mieux - 3 + i, 3), desordre[i], v))),
    sol: 1 - settle(f, plus - 6, 4),
  };
};
/** Place du logo complet dans l’image de fin, en pixels. */
export const LOGO_FIN = {gauche: 70, haut: 350, largeur: 940};
export const etatFin = (f: number): EtatA => {
  const d = SC.fin + 6;
  const monter = quand('signature', 'monter');
  // D’abord au centre, puis à sa place dans le logo : LOGO_FIN donne la même mise en place aux lettres.
  const place = pr(f, quand('signature', 'ascensia') + 2, 26, ease.glide);
  const px = 1920 / (2 * Math.tan((15 * Math.PI) / 180) * 9.6);
  const e = LOGO_FIN.largeur / 2000;
  return {
    x: mel(place, 0, (LOGO_FIN.gauche + (390 - 64) * e - 540) / px),
    ry: mel(settle(f, d, 9), -1.7, mel(place, -0.4, 0.06)) + 0.07 * Math.sin((f - d) / 34) * place,
    rx: 0.02,
    y: mel(place, 0.95, (960 - LOGO_FIN.haut - (350 - 80) * e) / px) + 0.05 * Math.sin(settle(f, monter, 5) * Math.PI),
    s: mel(place, 0.8, (540 * e) / (2 * px) / 1.015),
    trait: 1 - pr(f, d + 6, 26, expo(5)),
    jambes: 1 - pr(f, d - 4, 26),
    barres: BARRES.map(() => BAS_BARRES),
    sol: 0,
  };
};

/* ---------- Le cahier du soir ---------- */
const NB_TICKETS = 9;
const mondeCahier = (r: THREE.WebGLRenderer) => {
  const scene = new THREE.Scene();
  softStudio(r, scene, {intensity: 0.16, key: 0, toneMapping: 'neutral'});
  scene.add(new THREE.HemisphereLight('#ffc796', '#8a4a2c', 0.75));
  const lampe = new THREE.SpotLight('#ffd3a1', 190, 0, 0.8, 0.9, 2);
  lampe.position.set(-3.2, 4.4, 7);
  lampe.castShadow = true;
  lampe.shadow.mapSize.set(2048, 2048);
  lampe.shadow.radius = 7;
  lampe.shadow.bias = -0.0004;
  lampe.shadow.normalBias = 0.02;
  scene.add(lampe, lampe.target);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({color: '#6d4331', roughness: 0.85}));
  table.position.z = -0.14;
  table.receiveShadow = true;
  scene.add(table);
  const {groupe, page} = faireCahier();
  scene.add(groupe);
  const tickets = Array.from({length: NB_TICKETS}, (_, i) => {
    const t = faireTicket(i + 1);
    scene.add(t);
    return t;
  });
  return {scene, groupe, page, tickets};
};
type EtatCahier = {t: number; perdu: number; f: number};

export const VueCahier: React.FC = () => {
  const f = useCurrentFrame();
  const perdez = quand('papier', 'perdez');
  const etat: EtatCahier = {
    t: Math.min(1, Math.max(0, (f - SC.cahier - 4) / (SC.tournant - SC.cahier - 16))),
    perdu: pr(f, perdez - 6, SC.tournant - perdez + 10, ease.glide),
    f: f - SC.cahier,
  };
  return (
    <GLView
      id="ascensia-cahier"
      build={mondeCahier}
      ss={finesse()}
      width={1080}
      height={1920}
      state={etat}
      draw={(m, e, r, w, h) => {
        m.page.peindre(g => dessinerPage(g, e.t));
        m.groupe.rotation.z = 0.07 - 0.05 * e.perdu;
        m.tickets.forEach((t, i) => {
          const a = (i / NB_TICKETS) * Math.PI * 2 + 0.4;
          const p = settle(e.f, 38 + i * 8, 7);
          const vole = settle(e.f, 96 + i * 2, 14);
          const rayon = 1.85 + (i % 3) * 0.3 - vole * 0.35;
          const tour = a + vole * 1.5;
          t.position.set(Math.cos(tour) * (rayon * 0.86 + (1 - p) * 4), Math.sin(tour) * (rayon * 1.25 + (1 - p) * 4) - 0.1, mel(p, 1.6, 0.02 + (i % 3) * 0.02) + vole * (0.4 + (i % 4) * 0.22));
          t.rotation.set(vole * Math.sin(i) * 0.9 + (1 - p), vole * Math.cos(i * 2) * 0.9, a * 1.7 + vole * 2 + (1 - p) * 2);
        });
        // La caméra se rapproche du manque et perd l’équilibre avec elle.
        const cam = camera(r, w, h, [mel(e.perdu, 0.5, 0.2), mel(e.perdu, -3.6, -2.4) + e.f * 0.002, mel(e.perdu, 9.5, 8.2)], [mel(e.perdu, 0, 0.1), mel(e.perdu, 0.62, 0.74), 0]);
        cam.rotateZ(mel(e.perdu, 0.02, -0.13));
        r.render(m.scene, cam);
      }}
    />
  );
};

/* ---------- Le téléphone, puis l’escalier ---------- */
const mondeTelephone = (r: THREE.WebGLRenderer) => {
  const scene = new THREE.Scene();
  softStudio(r, scene, {intensity: 0.55, key: 0, toneMapping: 'neutral'});
  soleil(scene, 1.5);
  const tel = faireTelephone();
  const cahier = faireCahier();
  cahier.page.peindre(g => dessinerPage(g, 1));
  const esc = faireEscalier();
  scene.add(tel.groupe, cahier.groupe, esc.groupe);
  return {scene, tel, cahier, esc};
};
type EtatTelephone = {ecran: Ecran; cahier: number; ry: number; rx: number; rz: number; y: number; esc: number; montees: number[]; bal: number; f: number; plonge: number};

export const REPERES = [PHRASES.decrire, PHRASES.concevoir, PHRASES.utiliser, PHRASES.former, PHRASES.payer].map(p => im(p.debut));

export const VueTelephone: React.FC = () => {
  const f = useCurrentFrame();
  const remplace = quand('cahier', 'remplace');
  const [st, ve, be, tout] = [quand('cahier', 'stock'), quand('cahier', 'ventes'), quand('cahier', 'bénéfices'), quand('cahier', 'tout')];
  const besoin = im(PHRASES.besoin.debut);
  const [e1, e2, e3, e4, e5] = REPERES;

  let ecran: Ecran;
  // Il fait un tour complet : l’écran change pendant qu’on voit son dos, avec le logo.
  const spin = pr(f, besoin - 16, 34, ease.glide);
  if (spin < 0.5)
    ecran = {
      vue: 'boutique',
      onglet: settle(f, ve - 5, 3.5) + settle(f, be - 5, 3.5),
      t: [Math.max(0, (f - remplace - 16) / 40), Math.max(0, (f - ve) / 34), Math.max(0, (f - be) / 34)],
      vendu: Math.max(0, (f - st) / 26),
    };
  else if (f < e2 - 3) ecran = {vue: 'discussion', frappe: (f - besoin - 6) / (e1 - besoin - 10), envoi: Math.max(0, (f - e1 - 3) / 14), reponse: Math.max(0, (f - e1 - 16) / 40)};
  else if (f < e3 - 3) ecran = {vue: 'concevoir', t: (f - e2 + 3) / 44};
  else if (f < e4 - 3) ecran = {vue: 'boutique', onglet: 0, t: [(f - e3 + 12) / 30, 0, 0], vendu: Math.max(0, (f - e3 - 10) / 26)};
  else if (f < e5 - 3) ecran = {vue: 'former', t: (f - e4 + 3) / 46};
  else ecran = {vue: 'payer', t: (f - e5 + 3) / 40};

  // Le cahier pivote jusqu’à la tranche ; c’est le téléphone qui finit le tour.
  const tour = pr(f, remplace - 6, 40, ease.glide);
  const etat: EtatTelephone = {
    ecran,
    cahier: tour,
    ry: chain(f, [
      [tout - 4, 0],
      [tout + 14, 0.3],
      [besoin, 0.3],
      [besoin + 16, -0.1],
    ]) + 0.05 * Math.sin(f / 21) + (spin % 1) * Math.PI * 2, // tour fini = retour à zéro, sinon il se dévide dans l’escalier
    rx: -0.05 + 0.03 * Math.sin(f / 27),
    rz: 0.045 * Math.cos(f / 33),
    y: 0.05 * Math.sin(f / 19),
    esc: settle(f, e1 - 9, 8),
    montees: [e2, e3, e4, e5].map(e => pr(f, e - 9, 17, ease.glide)),
    bal: Math.sin(f / 38),
    f,
    plonge: pr(f, SC.masterclass - 14, 30, ease.in),
  };
  return (
    <GLView
      id="ascensia-telephone"
      build={mondeTelephone}
      ss={finesse()}
      width={1080}
      height={1920}
      state={etat}
      draw={(m, e, r, w, h) => {
        m.tel.ecran.peindre(g => dessinerEcran(g, e.ecran));
        const tel = m.tel.groupe;
        const angle = mel(e.cahier, -0.42, Math.PI);
        const cote = angle > Math.PI / 2;
        m.cahier.groupe.visible = !cote;
        m.cahier.groupe.position.set(0, -0.56, 0);
        m.cahier.groupe.rotation.set(-0.08, angle, 0.05 * (1 - e.cahier));
        m.cahier.groupe.scale.setScalar(0.88);
        tel.visible = cote;
        // Téléphone en vedette, puis posé sur la première marche ; il en monte une à chaque étape.
        const rang = e.montees.reduce((a, b) => a + b, 0);
        const saut = e.montees.reduce((a, p) => a + Math.sin(Math.PI * p) * 0.3, 0);
        const s = mel(e.esc, 1, 0.56);
        const yMarche = MARCHE.haut * (rang + 1) + 1.55 * 0.56 + saut;
        const zMarche = -MARCHE.profond * (rang + 0.5);
        tel.scale.setScalar(s);
        tel.position.set(mel(e.esc, 0, 1.12), mel(e.esc, -0.42 + e.y, yMarche), mel(e.esc, 0, zMarche));
        tel.rotation.set(mel(e.esc, e.rx, 0), angle - Math.PI + mel(e.esc, e.ry - 0.24, -0.3 + saut * 0.5), mel(e.esc, e.rz, 0));
        m.esc.groupe.visible = e.esc > 0.001;
        // L’escalier monte sous le téléphone, jamais devant lui.
        m.esc.socle.position.y = -4 - (1 - settle(e.f, REPERES[0] - 7, 8)) * 6;
        m.esc.marches.forEach((k, i) => {
          const monte = settle(e.f, REPERES[0] - 7 + i * 3, 8);
          k.groupe.position.y = k.y - (1 - monte) * (6 + i * 1.2);
          const allume = i === 0 ? e.esc : e.montees[i - 1];
          k.mat.color.copy(k.eteinte).lerp(k.allumee, allume);
          k.dessus.color.copy(k.dessusEteint).lerp(k.dessusAllume, allume);
          // Les marches lointaines restent muettes : leur nom passerait sous le texte.
          k.etiquette.opacity = mel(allume, 0.3, 1) * Math.min(1, Math.max(0, rang + 3 - i));
        });
        const yc = MARCHE.haut * (rang + 1);
        const oeilE: [number, number, number] = [-0.1 + 0.55 * e.bal, yc + 3.5, zMarche + 11.5];
        const cibleE: [number, number, number] = [-0.06, yc + 0.6, zMarche];
        const m3 = (a: [number, number, number], b: [number, number, number], p: number) => a.map((v, i) => mel(p, v, b[i])) as [number, number, number];
        let oeil = m3([0, 0.1, 9.1], oeilE, e.esc);
        let cible = m3([0, 0, 0], cibleE, e.esc);
        // Fin : on entre dans la marche terre cuite.
        const but: [number, number, number] = [1.0, MARCHE.haut * 4.5, -MARCHE.profond * 4];
        cible = m3(cible, but, Math.min(1, e.plonge * 1.6));
        oeil = m3(oeil, [but[0], but[1], but[2] + 1.0], e.plonge);
        r.render(m.scene, camera(r, w, h, oeil, cible));
      }}
    />
  );
};
