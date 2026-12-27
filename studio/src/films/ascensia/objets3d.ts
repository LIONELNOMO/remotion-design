// Objets 3D du film Ascensia, construits en code avec three.js : le « A », le cahier, le téléphone, l’escalier.
// Les écrans, la page et les textes des marches sont des textures dessinées, donc modifiables ici ou dans ecrans.ts.
import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {C, TITRE} from './couleurs';
import {HE, HP, LE, LP} from './ecrans';
import {A_MARINE, A_TURQUOISE} from './logo';

export type Toile = {texture: THREE.CanvasTexture; peindre: (f: (g: CanvasRenderingContext2D) => void) => void};
export const toile = (w: number, h: number): Toile => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return {
    texture,
    peindre: f => {
      f(g);
      texture.needsUpdate = true;
    },
  };
};

const rectangle = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y).lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};

/** Plaque arrondie avec sa texture posée d’un bord à l’autre. */
const plaque = (w: number, h: number, r: number, map: THREE.Texture, eclairee = false) => {
  const geo = new THREE.ShapeGeometry(rectangle(w, h, r), 20);
  const pos = geo.getAttribute('position');
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = pos.getX(i) / w + 0.5;
    uv[i * 2 + 1] = pos.getY(i) / h + 0.5;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return new THREE.Mesh(geo, eclairee ? new THREE.MeshStandardMaterial({map, roughness: 0.9}) : new THREE.MeshBasicMaterial({map, toneMapped: false}));
};

const ombres = <T extends THREE.Object3D>(o: T) => {
  o.traverse(m => {
    m.castShadow = true;
    m.receiveShadow = true;
  });
  return o;
};

/** Le tracé du logo vient d’une image vectorisée : on le rééchantillonne pour que les flancs du volume soient lisses. */
const lisser = (s: THREE.Path) => {
  let pts = s.getSpacedPoints(Math.max(24, Math.round(s.getLength() / 7))).slice(0, -1);
  // Quatre passes de moyenne entre voisins : le grain de la vectorisation disparaît, la forme reste.
  for (let k = 0; k < 4; k++)
    pts = pts.map((p, i) => {
      const a = pts[(i + pts.length - 1) % pts.length];
      const b = pts[(i + 1) % pts.length];
      return new THREE.Vector2(p.x * 0.5 + (a.x + b.x) * 0.25, p.y * 0.5 + (a.y + b.y) * 0.25);
    });
  return pts;
};

/** Le « A » du logo en volume, haut de 2 unités, centré sur l’origine. Pièces nommées « jambes » et « trait ». */
export const faireA = (jambes = C.brun, trait = C.terre, epaisseur = 0.42) => {
  const g = new THREE.Group();
  const ech = 2 / 540;
  const partie = (d: string, couleur: string, nom: string) => {
    const {paths} = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${d}"/></svg>`);
    const formes = paths
      .flatMap(p => SVGLoader.createShapes(p))
      .map(s => {
        const n = new THREE.Shape(lisser(s));
        n.holes = s.holes.map(h => new THREE.Path(lisser(h)));
        return n;
      });
    const geo = new THREE.ExtrudeGeometry(formes, {depth: epaisseur / ech, bevelEnabled: true, bevelThickness: 7, bevelSize: 5, bevelOffset: -5, bevelSegments: 4});
    geo.translate(-(64 + 326), -(80 + 270), -epaisseur / ech / 2);
    geo.scale(ech, -ech, ech);
    // Le retournement vertical inverse les faces : on rétablit leur sens.
    const plat = geo.getIndex() ? geo.toNonIndexed() : geo;
    const p = plat.getAttribute('position');
    for (let i = 0; i < p.count; i += 3) {
      const a = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)] as const;
      p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2));
      p.setXYZ(i + 2, ...a);
    }
    const m = new THREE.Mesh(toCreasedNormals(plat, 0.3), new THREE.MeshPhysicalMaterial({color: couleur, ...(nom === 'jambes' ? {roughness: 0.55, clearcoat: 0.1, clearcoatRoughness: 0.5, specularIntensity: 0.45} : {roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35})}));
    m.name = nom;
    g.add(m);
  };
  partie(A_MARINE, jambes, 'jambes');
  partie(A_TURQUOISE, trait, 'trait');
  return ombres(g);
};

/** Téléphone sans marque : 1,5 × 3,1 unités, centré sur l’origine, écran vers la caméra. */
export const faireTelephone = () => {
  const g = new THREE.Group();
  const [w, h, p] = [1.5, 3.1, 0.17];
  const corps = new THREE.ExtrudeGeometry(rectangle(w - 0.06, h - 0.06, 0.23), {depth: p - 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 5, curveSegments: 20});
  corps.translate(0, 0, -(p - 0.06) / 2);
  const metal = new THREE.MeshPhysicalMaterial({color: '#7a5546', metalness: 0.75, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2});
  g.add(new THREE.Mesh(corps, metal));
  for (const [y, l] of [[0.7, 0.34], [0.25, 0.2]] as const) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.03, l, 0.06), metal);
    b.position.set(w / 2 + 0.008, y, 0);
    g.add(b);
  }
  // Dos : le logo.
  const dos = faireA(C.papier, C.terre, 0.02);
  dos.scale.setScalar(0.24);
  dos.rotation.y = Math.PI;
  dos.position.set(0, 0.2, -p / 2 - 0.004);
  g.add(dos);
  ombres(g);
  const ecran = toile(LE, HE);
  const dalle = plaque(w - 0.13, h - 0.13, 0.18, ecran.texture);
  dalle.position.z = p / 2 + 0.004;
  g.add(dalle);
  return {groupe: g, ecran};
};

/** Cahier à spirale : 2,4 × 3,3 unités, centré sur l’origine, page vers la caméra. */
export const faireCahier = () => {
  const g = new THREE.Group();
  const [w, h] = [2.4, 3.28];
  const page = toile(LP, HP);
  const bloc = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.16), new THREE.MeshStandardMaterial({color: '#efe3cd', roughness: 0.95}));
  g.add(bloc);
  const dos = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.05), new THREE.MeshPhysicalMaterial({color: C.terreFonce, roughness: 0.6, clearcoat: 0.2}));
  dos.position.z = -0.1;
  g.add(dos);
  const feuille = plaque(w, h, 0.02, page.texture, true);
  feuille.position.z = 0.082;
  g.add(feuille);
  const fil = new THREE.MeshPhysicalMaterial({color: '#cbbdb4', metalness: 0.9, roughness: 0.25});
  for (let i = 0; i < 17; i++) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 10, 28), fil);
    a.position.set(-w / 2 + 0.12 + (i * (w - 0.24)) / 16, h / 2, 0);
    a.rotation.y = Math.PI / 2;
    g.add(a);
  }
  ombres(g);
  return {groupe: g, page};
};

/** Petit ticket de caisse, légèrement bombé. */
export const faireTicket = (graine: number) => {
  const t = toile(300, 440);
  t.peindre(g => {
    g.fillStyle = '#fffaf0';
    g.fillRect(0, 0, 300, 440);
    g.fillStyle = 'rgba(56,37,31,.6)';
    for (let i = 0; i < 6; i++) {
      g.fillRect(30, 50 + i * 44, 90 + ((graine * 37 + i * 53) % 60), 13);
      g.fillRect(200, 50 + i * 44, 40 + ((graine * 17 + i * 31) % 30), 13);
    }
    g.fillStyle = C.terreFonce;
    g.fillRect(30, 340, 240, 7);
    g.fillRect(150, 372, 120, 24);
  });
  const geo = new THREE.PlaneGeometry(0.62, 0.9, 1, 12);
  const p = geo.getAttribute('position');
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getY(i) + 0.45) * 3) * 0.07);
  geo.computeVertexNormals();
  return ombres(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: t.texture, side: THREE.DoubleSide, roughness: 0.95, emissive: '#c98a5c', emissiveMap: t.texture, emissiveIntensity: 0.34})));
};

export const MARCHE = {haut: 0.86, profond: 0.95, n: 5};
const ETAPES = ['Vous décrivez', 'On conçoit', 'Vous utilisez', 'On vous forme', 'Vous payez'];

/** Escalier de face : une étape par contremarche. Chaque marche est un groupe, pour les faire monter une à une. */
export const faireEscalier = () => {
  const g = new THREE.Group();
  const marches = ETAPES.map((texte, i) => {
    const derniere = i === ETAPES.length - 1;
    const m = new THREE.Group();
    const profondeur = MARCHE.profond * (ETAPES.length - i) + 3;
    const mat = new THREE.MeshPhysicalMaterial({color: C.ligne, roughness: 0.6, clearcoat: 0.12});
    // Le dessus est plus clair que la face : on lit tout de suite un escalier.
    const dessus = new THREE.MeshPhysicalMaterial({color: C.ligne, roughness: 0.5, clearcoat: 0.2});
    const bloc = new THREE.Mesh(new THREE.BoxGeometry(14, MARCHE.haut, profondeur), [mat, mat, dessus, mat, mat, mat]);
    bloc.position.set(0, -MARCHE.haut / 2, MARCHE.profond / 2 - profondeur / 2);
    bloc.castShadow = bloc.receiveShadow = true;
    m.add(bloc);
    const t = toile(1400, 380);
    t.peindre(c => {
      c.clearRect(0, 0, 1400, 380);
      c.textBaseline = 'middle';
      c.font = `400 190px ${TITRE}`;
      c.fillStyle = derniere ? C.nuit : C.terreClaire;
      c.fillText(String(i + 1), 16, 196);
      c.fillStyle = C.papier;
      c.font = `400 172px ${TITRE}`;
      c.fillText(texte, 170, 200);
    });
    const etiquette = new THREE.MeshBasicMaterial({transparent: true, toneMapped: false, map: t.texture});
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.42, 0.657), etiquette);
    pl.position.set(-0.3, -MARCHE.haut / 2, MARCHE.profond / 2 + 0.006);
    m.add(pl);
    // Origine de la marche : le milieu de son dessus.
    m.position.set(0, MARCHE.haut * (i + 1), -MARCHE.profond * (i + 0.5));
    g.add(m);
    return {groupe: m, mat, dessus, etiquette, y: MARCHE.haut * (i + 1), eteinte: new THREE.Color('#543a30'), allumee: new THREE.Color(derniere ? C.terre : '#7a4f40'), dessusEteint: new THREE.Color('#7d5a4c'), dessusAllume: new THREE.Color(derniere ? '#f0a183' : '#c08e78')};
  });
  // Socle : le bas du cadre ne montre jamais le vide.
  const socle = new THREE.Mesh(new THREE.BoxGeometry(14, 8, 14), new THREE.MeshPhysicalMaterial({color: '#4a332a', roughness: 0.7}));
  socle.position.set(0, -4, MARCHE.profond * 1.2 - 7);
  socle.receiveShadow = true;
  g.add(socle);
  return {groupe: g, marches, socle};
};

/** Lumière principale avec ombre portée, à ajouter à un `softStudio` réglé sur key: 0. */
export const soleil = (scene: THREE.Scene, force = 2.2, position: [number, number, number] = [-4, 9, 7], couleur = '#fff1e0') => {
  const l = new THREE.DirectionalLight(couleur, force);
  l.position.set(...position);
  l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048);
  l.shadow.radius = 6;
  l.shadow.bias = -0.0006;
  l.shadow.normalBias = 0.02;
  Object.assign(l.shadow.camera, {left: -8, right: 8, top: 9, bottom: -8, near: 0.5, far: 40});
  scene.add(l, l.target);
  return l;
};
