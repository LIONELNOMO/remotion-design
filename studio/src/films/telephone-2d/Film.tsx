// « Le téléphone tombe et se casse » · essai 2D, 1280 × 720, 30 i/s, 6 s.
// Même plan que la version Blender (blender/essais/chute), en motion design 2D vu du dessus : le téléphone tombe vers
// le sol (il rapetisse, son ombre le rejoint), touche le sol par un coin, l'écran se fissure depuis ce coin, des éclats
// jaillissent, puis la caméra s'approche de l'écran cassé. Tous les repères sont dans T, en secondes.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {at, clamp, ease, logScale, mix} from '../../kit/motion';
import {fonts} from '../../kit/fonts';

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
export const DUREE = f(6);
const W = 1280;
const H = 720;

// Repères (secondes du film), calés sur la version 3D : premier choc à 1,4 s.
export const T = {choc: 1.4, rebond: 1.93, pose: 2.5, approche: 2.6, scintille: 4.1};
const FC = f(T.choc);
const FB = f(T.rebond);
const FP = f(T.pose);

// Textes de l'écran verrouillé, modifiables ici.
const HEURE = '10:24';
const DATE = 'Dimanche 20 décembre';

const C = {
  sol: '#16292F',
  cadre1: '#5A616B',
  cadre2: '#1E2227',
  bord: '#B4BBC5',
  verre: '#05070A',
  haut: '#5CE8C0',
  milieu: '#0E6B74',
  bas: '#06152A',
  fissure: 'rgba(236, 250, 255, 0.92)',
  menthe: '#5EF2C3',
};

// Téléphone (unités du dessin, centre au milieu) et dalle de l'écran.
const PW = 212;
const PH = 440;
const PR = 34;
const SW = PW - 20;
const SH = PH - 20;
const SR = 26;

// ---------- Outils ----------
const prng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const rot = (x: number, y: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return {x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a)};
};
/** Valeur de la dernière clé atteinte : pour les clignotements d'un écran abîmé (voulus par à-coups). */
const steps = (fr: number, kf: ReadonlyArray<readonly [number, number]>) => {
  let v = kf[0][1];
  for (const [k, val] of kf) if (fr >= k) v = val;
  return v;
};
type Pt = [number, number];
const path = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

// ---------- Mouvement du téléphone ----------
const H0 = 0.52; // hauteur de départ (fraction de la distance caméra-sol) : le téléphone paraît 2,1 fois plus grand
const P0 = {x: 590, y: 318};
const P1 = {x: 640, y: 372};
const PF = {x: 662, y: 386};
const ROT0 = -42;
const ROT1 = -10;
const ROTF = 5;

const pose = (fr: number) => {
  if (fr <= FC) {
    // Chute : déjà en mouvement à l'image 0, accélérée comme par la pesanteur.
    const u = clamp(fr / FC);
    const tau0 = 0.35 / 1.35;
    const tau = (u + 0.35) / 1.35;
    const h = (H0 * (1 - tau * tau)) / (1 - tau0 * tau0);
    return {x: mix(u, P0.x, P1.x), y: mix(u, P0.y, P1.y), r: mix(u, ROT0, ROT1), h};
  }
  let h = 0;
  if (fr < FB) h = 0.085 * Math.sin((Math.PI * (fr - FC)) / (FB - FC));
  else if (fr < FB + 9) h = 0.022 * Math.sin((Math.PI * (fr - FB)) / 9);
  const p = at(fr, FC, FP - FC + 12, ease.out);
  return {x: mix(p, P1.x, PF.x), y: mix(p, P1.y, PF.y), r: mix(p, ROT1, ROTF), h};
};
const scaleOf = (fr: number) => {
  const {h} = pose(fr);
  const squash = fr >= FC ? 1 - 0.04 * Math.exp(-(fr - FC) / 2.2) : 1;
  return squash / (1 - h);
};

// Coin qui touche le sol (bas gauche) en coordonnées de l'image, et direction des éclats.
const CORNER = rot(-PW / 2 + 6, PH / 2 - 6, ROT1);
const IMPACT = {x: P1.x + CORNER.x, y: P1.y + CORNER.y};
const OUT = Math.atan2(CORNER.y, CORNER.x);

// ---------- Fissures (dessinées une fois, depuis le coin bas gauche de l'écran) ----------
type Line = {pts: Pt[]; w: number; delay: number};
const CRACKS = (() => {
  const r = prng(11);
  const ox = -SW / 2 + 8;
  const oy = SH / 2 - 8;
  const base = Math.atan2(-oy, -ox);
  const diag = Math.hypot(SW, SH);
  const inside = (x: number, y: number) => Math.abs(x) < SW / 2 + 10 && Math.abs(y) < SH / 2 + 10;
  const rays: Line[] = [];
  const n = 13;
  for (let i = 0; i < n; i++) {
    let a = base + (i / (n - 1) - 0.5) * 2.3 + (r() - 0.5) * 0.12;
    const len = diag * (0.3 + r() * 0.8);
    let x = ox;
    let y = oy;
    let s = 0;
    const pts: Pt[] = [[x, y]];
    while (s < len) {
      const step = 9 + r() * 14;
      a += gauss(r) * 0.06 + (r() < 0.1 ? (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.3) : 0);
      x += Math.cos(a) * step;
      y += Math.sin(a) * step;
      s += step;
      pts.push([x, y]);
      if (!inside(x, y)) break;
    }
    rays.push({pts, w: 1.6, delay: Math.floor(r() * 3)});
  }
  const rings: Line[] = [];
  [18, 40, 72, 115, 170].forEach((R, k) => {
    let prev: Pt | null = null;
    for (const ray of rays) {
      let best = ray.pts[0];
      let bd = Infinity;
      for (const p of ray.pts) {
        const d = Math.abs(Math.hypot(p[0] - ox, p[1] - oy) - R);
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
      if (bd > 8) {
        prev = null;
        continue;
      }
      if (prev && r() < 0.8) {
        const mid: Pt = [(prev[0] + best[0]) / 2 + (r() - 0.5) * 6, (prev[1] + best[1]) / 2 + (r() - 0.5) * 6];
        rings.push({pts: [prev, mid, best], w: k < 2 ? 1.3 : 1.0, delay: 2 + k});
      }
      prev = best;
    }
  });
  const fines: Line[] = [];
  for (let i = 0; i < 26; i++) {
    const rr = Math.abs(gauss(r)) * 10;
    const a = r() * Math.PI * 2;
    const x = ox + Math.cos(a) * rr;
    const y = oy + Math.sin(a) * rr;
    const b = r() * Math.PI * 2;
    const l = 3 + r() * 7;
    fines.push({pts: [[x, y], [x + Math.cos(b) * l, y + Math.sin(b) * l]], w: 0.9, delay: 0});
  }
  return {lines: [...fines, ...rays, ...rings], ox, oy};
})();

// ---------- Éclats de verre ----------
const SHARDS = (() => {
  const r = prng(29);
  return Array.from({length: 18}, () => {
    const size = 5 + r() * 13;
    const pts: Pt[] = [0, 1, 2].map((k) => {
      const a = (k / 3) * Math.PI * 2 + r() * 1.2;
      const rr = size * (0.6 + r() * 0.5);
      return [Math.cos(a) * rr, Math.sin(a) * rr];
    });
    return {
      ang: OUT + (r() - 0.5) * 2.6,
      dist: 60 + r() * 220,
      pts,
      spin: (r() - 0.5) * 900,
      hop: 0.3 + r() * 0.9,
      dur: 12 + r() * 14,
      delay: Math.floor(r() * 2),
      lit: r() < 0.4,
    };
  });
})();

// Lignes de pixels morts (position en fraction de la largeur de l'écran).
const DEAD = [
  {u: 0.27, c: '#2EFF7A', w: 2.2},
  {u: 0.58, c: '#FF33D6', w: 1.6},
  {u: 0.61, c: '#FFFFFF', w: 1.2},
  {u: 0.8, c: '#4DA3FF', w: 2.6},
];

// ---------- Film ----------
export const Telephone2D: React.FC = () => {
  const fr = useCurrentFrame();
  const {x, y, r, h} = pose(fr);
  const s = scaleOf(fr);
  const blur = fr < FC ? clamp(Math.abs(scaleOf(fr) - scaleOf(fr - 1)) * 40, 0, 3) : 0;
  const after = fr >= FC;

  // Caméra : après la pose, elle s'approche de l'écran (zoom à vitesse constante en échelle log).
  const push = at(fr, f(T.approche), DUREE - f(T.approche), ease.glide);
  const k = logScale(1, 1.3, push);
  const camera = `translate(${mix(push, PF.x, W / 2)} ${mix(push, PF.y, H / 2)}) scale(${k}) translate(${-PF.x} ${-PF.y})`;

  // Écran abîmé : clignotements au choc puis une rechute plus tard.
  const noir = steps(fr, [
    [0, 0],
    [FC + 1, 0.85],
    [FC + 2, 0.15],
    [FC + 3, 1],
    [FC + 5, 0.25],
    [FC + 7, 0.6],
    [FC + 8, 0.1],
    [FC + 10, 0.12],
    [f(T.scintille), 0.7],
    [f(T.scintille) + 1, 0.15],
    [f(T.scintille) + 2, 0.5],
    [f(T.scintille) + 3, 0.12],
  ]);
  const lignes = steps(fr, [
    [0, 0],
    [FC + 2, 1],
    [FC + 3, 0.2],
    [FC + 5, 1],
    [FC + 7, 0.5],
    [FC + 9, 1],
  ]);
  const tache = at(fr, FC + 1, 4, ease.out);

  // Ombre sur le sol : décalée et floue quand le téléphone est haut, nette quand il touche.
  const ombre = {x: x + 300 * h, y: y + 200 * h, o: 0.85 - 0.3 * (h / H0), b: 4 + 26 * h};

  const ring = (delay: number, rMax: number) => {
    const p = at(fr, FC + delay, 16, ease.out);
    if (fr < FC + delay || p >= 1) return null;
    return (
      <circle cx={IMPACT.x} cy={IMPACT.y} r={mix(p, 8, rMax)} fill="none" stroke={C.menthe}
        strokeWidth={mix(p, 5, 0.5)} opacity={(1 - p) * 0.9} />
    );
  };

  return (
    <AbsoluteFill style={{backgroundColor: C.sol}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="cadre" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={C.cadre1} />
            <stop offset="1" stopColor={C.cadre2} />
          </linearGradient>
          <linearGradient id="bord" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={C.bord} stopOpacity={0.9} />
            <stop offset="0.5" stopColor={C.bord} stopOpacity={0.15} />
            <stop offset="1" stopColor={C.bord} stopOpacity={0.5} />
          </linearGradient>
          <linearGradient id="fond" x1="0" y1="0" x2="0.15" y2="1">
            <stop offset="0" stopColor={C.haut} />
            <stop offset="0.45" stopColor={C.milieu} />
            <stop offset="1" stopColor={C.bas} />
          </linearGradient>
          <linearGradient id="reflet" x1="0" y1="0" x2="1" y2="0.6">
            <stop offset="0" stopColor="#fff" stopOpacity={0.16} />
            <stop offset="0.45" stopColor="#fff" stopOpacity={0.04} />
            <stop offset="0.46" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <radialGradient id="tache">
            <stop offset="0" stopColor="#000" stopOpacity={0.95} />
            <stop offset="0.6" stopColor="#000" stopOpacity={0.7} />
            <stop offset="1" stopColor="#000" stopOpacity={0} />
          </radialGradient>
          <clipPath id="ecran">
            <rect x={-SW / 2} y={-SH / 2} width={SW} height={SH} rx={SR} />
          </clipPath>
          <filter id="flouOmbre" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={ombre.b} />
          </filter>
          <filter id="flouChute" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={blur} />
          </filter>
          <filter id="flouEclat" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation={2} />
          </filter>
        </defs>

        <g transform={camera}>
          {/* Ombre du téléphone */}
          <g transform={`translate(${ombre.x} ${ombre.y}) rotate(${r})`} opacity={ombre.o} filter="url(#flouOmbre)">
            <rect x={-PW / 2} y={-PH / 2} width={PW} height={PH} rx={PR} fill="#000" />
          </g>

          {/* Éclats : ombre puis verre */}
          {after &&
            SHARDS.map((e, i) => {
              const t = fr - FC - e.delay;
              if (t < 0) return null;
              const d = e.dist * (1 - Math.exp(-t / 7));
              const tt = clamp(t / e.dur);
              const z = e.hop * 4 * tt * (1 - tt);
              const px = IMPACT.x + Math.cos(e.ang) * d;
              const py = IMPACT.y + Math.sin(e.ang) * d;
              const turn = e.spin * (1 - Math.exp(-t / 10));
              const pts = e.pts.map((p) => p.join(',')).join(' ');
              return (
                <g key={i}>
                  <polygon points={pts} fill="#000" opacity={0.5} filter="url(#flouEclat)"
                    transform={`translate(${px + z * 30} ${py + z * 22}) rotate(${turn})`} />
                  <polygon points={pts} fill={e.lit ? 'rgba(94, 242, 195, 0.85)' : 'rgba(210, 240, 235, 0.35)'}
                    stroke="rgba(255, 255, 255, 0.85)" strokeWidth={0.8}
                    transform={`translate(${px} ${py}) rotate(${turn}) scale(${1 + z * 0.8})`} />
                </g>
              );
            })}

          {/* Téléphone */}
          <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} filter={blur > 0.2 ? 'url(#flouChute)' : undefined}>
            <rect x={-PW / 2 - 3} y={-PH / 2 + 92} width={6} height={44} rx={3} fill={C.cadre1} />
            <rect x={-PW / 2 - 3} y={-PH / 2 + 146} width={6} height={44} rx={3} fill={C.cadre1} />
            <rect x={PW / 2 - 3} y={-PH / 2 + 120} width={6} height={64} rx={3} fill={C.cadre1} />
            <rect x={-PW / 2} y={-PH / 2} width={PW} height={PH} rx={PR} fill="url(#cadre)" />
            <rect x={-PW / 2 + 0.75} y={-PH / 2 + 0.75} width={PW - 1.5} height={PH - 1.5} rx={PR - 1} fill="none"
              stroke="url(#bord)" strokeWidth={1.5} />
            <rect x={-PW / 2 + 4} y={-PH / 2 + 4} width={PW - 8} height={PH - 8} rx={PR - 4} fill={C.verre} />

            <g clipPath="url(#ecran)">
              <rect x={-SW / 2} y={-SH / 2} width={SW} height={SH} fill="url(#fond)" />
              <text x={0} y={-SH / 2 + 74} textAnchor="middle" fill="#fff" fontFamily={fonts.inter} fontSize={13}
                fontWeight={600}>
                {DATE}
              </text>
              <text x={0} y={-SH / 2 + 136} textAnchor="middle" fill="#fff" fontFamily={fonts.inter} fontSize={62}
                fontWeight={300} letterSpacing={-1}>
                {HEURE}
              </text>
              {DEAD.map((l, i) => (
                <rect key={i} x={-SW / 2 + l.u * SW - l.w / 2} y={-SH / 2} width={l.w} height={SH} fill={l.c}
                  opacity={lignes * (i === 2 ? 0.8 : 0.9)} />
              ))}
              {after && (
                <ellipse cx={CRACKS.ox + 4} cy={CRACKS.oy - 3} rx={34} ry={28} fill="url(#tache)" opacity={tache} />
              )}
              {after &&
                CRACKS.lines.map((l, i) => {
                  const p = at(fr, FC + l.delay, 6, ease.out);
                  if (p <= 0) return null;
                  const d = path(l.pts);
                  return (
                    <g key={i}>
                      <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none"
                        stroke="rgba(0, 0, 0, 0.45)" strokeWidth={l.w + 1.6} strokeLinecap="round" strokeLinejoin="round" />
                      <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none"
                        stroke={C.fissure} strokeWidth={l.w} strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  );
                })}
              <rect x={-SW / 2} y={-SH / 2} width={SW} height={SH} fill="#000" opacity={noir} />
              <rect x={-SW / 2} y={-SH / 2} width={SW} height={SH} fill="url(#reflet)" />
            </g>
            <rect x={-40} y={-SH / 2 + 12} width={80} height={24} rx={12} fill="#000" />
          </g>

          {/* Onde de choc au coin qui touche le sol */}
          {ring(0, 150)}
          {ring(3, 90)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
