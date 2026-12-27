// Essebe v3 · « Le sac rose ». 1080 × 1920, 30 i/s, 35 s. Voix Jessica, musique et bruitages originaux, sous-titres.
// Chaque mouvement est une fonction de l'image courante. Plans, mots et sous-titres viennent de reperes.json
// (généré par scripts/essebe-v3-reperes.py depuis la transcription de la voix) ; le son est mixé par essebe-v3-audio.py.
import React, {useId} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Grain, Words, at, ease, fonts, live, logScale, mix, mixColor, rand} from '../../kit';
import R from './reperes.json';

const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const src = (n: string) => staticFile('essebe-v3/' + n);

// Tons du stand.
const ivoire = '#F3ECE2';
const or = '#C2A06A';
const encre = '#2E1C19';
const rose = '#9A4961';
const GRADE = 'saturate(1.05) contrast(1.04) sepia(0.07) brightness(1.03)';

type Span = readonly [number, number];
export const T = R.T as unknown as Record<keyof typeof R.T, Span>;
export const DUREE = R.duree;

/** Progression qui garde une vitesse résiduelle jusqu'au bout du plan (aucun arrêt mort pendant une tenue). */
const flot = (f: number, a: number, d: number) => {
  const u = Math.min(1, Math.max(0, (f - a) / d));
  return 0.5 * u + 0.5 * ease.out(u);
};

// ---------------------------------------------------------------- Outils de cadrage

type Cadre = {k: number; cx: number; cy: number; rot?: number};
/** Position à l'écran d'un point (px, py) de l'image cadrée par c (sans rotation). */
const ecran = (c: Cadre, px: number, py: number) => ({x: 540 + c.k * (px - c.cx), y: 960 + c.k * (py - c.cy)});

/** Une image placée par son point (cx, cy) au centre de l'écran, à l'échelle k. */
const Plate: React.FC<{file: string; w: number; h: number; c: Cadre; style?: React.CSSProperties}> = ({file, w, h, c, style}) => (
  <Img src={src(file)} style={{
    position: 'absolute', left: 0, top: 0, width: w, height: h, maxWidth: 'none', transformOrigin: '0 0',
    transform: `translate(540px, 960px) rotate(${c.rot ?? 0}deg) scale(${c.k}) translate(${-c.cx}px, ${-c.cy}px)`, ...style,
  }} />
);

/** Un extrait de la vidéo du stand (retraitée), monté à partir de l'image `from` du film. */
const Rush: React.FC<{from: number; dur: number; startFrom: number; transform: string; origin?: string}> = ({
  from, dur, startFrom, transform, origin = '50% 50%',
}) => (
  <Sequence from={from} durationInFrames={dur} layout="none">
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#2a1a16'}}>
      <OffthreadVideo src={src('stand.mp4')} startFrom={startFrom} muted style={{
        width: '100%', height: '100%', objectFit: 'cover', transform, transformOrigin: origin, filter: GRADE,
      }} />
    </AbsoluteFill>
  </Sequence>
);

// ---------------------------------------------------------------- Lumière : rayons, éclats, reflets, halo

/** Rayons de lumière qui tournent lentement autour d'un point (fondu d'entrée et de sortie, mode écran). */
const Rayons: React.FC<{f: number; x: number; y: number; a: number; b: number; force?: number; r?: number; teinte?: string}> = ({
  f, x, y, a, b, force = 0.55, r = 1100, teinte = '255,224,168',
}) => {
  if (f < a || f >= b) return null;
  const env = at(f, a, 14, ease.out) * (1 - at(f, b - 12, 12, ease.inOut));
  const rot = (f - a) * 0.22;
  const masque = 'radial-gradient(circle, rgba(0,0,0,.95) 4%, rgba(0,0,0,.55) 26%, rgba(0,0,0,0) 62%)';
  const couche = (deg: number, pas: number, larg: number, op: number) => <div style={{
    position: 'absolute', inset: 0, borderRadius: '50%', opacity: op,
    background: `repeating-conic-gradient(from ${deg}deg, rgba(${teinte},0) 0deg, rgba(${teinte},.9) ${larg / 2}deg, rgba(${teinte},0) ${larg}deg, rgba(${teinte},0) ${pas}deg)`,
  }} />;
  return <div style={{
    position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, pointerEvents: 'none',
    WebkitMaskImage: masque, maskImage: masque, mixBlendMode: 'screen', opacity: env * force, filter: 'blur(3px)',
  }}>
    {couche(rot, 17, 5, 0.8)}
    {couche(-rot * 0.7 + 9, 29, 9, 0.55)}
  </div>;
};

/** Un éclat : étoile à quatre branches qui s'allume, tourne et s'éteint (mode écran). */
const Eclat: React.FC<{f: number; x: number; y: number; at: number; taille?: number; dur?: number}> = ({
  f, x, y, at: t0, taille = 70, dur = 16,
}) => {
  const id = useId().replace(/:/g, '');
  const p = (f - t0) / dur;
  if (p < 0 || p > 1) return null;
  const v = Math.sin(Math.PI * p);
  return <svg viewBox="-1 -1 2 2" style={{
    position: 'absolute', left: x - taille, top: y - taille, width: 2 * taille, height: 2 * taille, overflow: 'visible',
    mixBlendMode: 'screen', opacity: Math.min(1, v * 1.3), transform: `rotate(${p * 50}deg) scale(${0.35 + 0.65 * v})`,
    pointerEvents: 'none',
  }}>
    <defs>
      <radialGradient id={'h' + id}>
        <stop offset="0" stopColor="#FFF6E0" stopOpacity=".95" />
        <stop offset=".35" stopColor="#FFD38A" stopOpacity=".35" />
        <stop offset="1" stopColor="#FFB36B" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle r=".55" fill={`url(#h${id})`} />
    <path d="M0,-1 L.05,-.05 L1,0 L.05,.05 L0,1 L-.05,.05 L-1,0 L-.05,-.05Z" fill="#FFFBF2" />
    <path d="M0,-1 L.05,-.05 L1,0 L.05,.05 L0,1 L-.05,.05 L-1,0 L-.05,-.05Z" fill="#FFF1D6" transform="rotate(45) scale(.45)" />
  </svg>;
};

/** Un reflet de lumière qui traverse l'image en diagonale. */
const Reflet: React.FC<{f: number; at: number; dur?: number; force?: number; angle?: number}> = ({f, at: t0, dur = 18, force = 0.4, angle = 115}) => {
  const q = (f - t0) / dur;
  if (q < 0 || q > 1) return null;
  const x = mix(ease.inOut(q), -40, 140);
  return <AbsoluteFill style={{
    mixBlendMode: 'screen', opacity: force, pointerEvents: 'none',
    background: `linear-gradient(${angle}deg, rgba(255,240,215,0) ${x - 16}%, rgba(255,240,215,.85) ${x}%, rgba(255,240,215,0) ${x + 16}%)`,
  }} />;
};

/** Un halo chaud qui respire autour d'un point. */
const Halo: React.FC<{f: number; x: number; y: number; a: number; b: number; r?: number; force?: number}> = ({f, x, y, a, b, r = 520, force = 0.5}) => {
  if (f < a || f >= b) return null;
  const env = at(f, a, 16, ease.out) * (1 - at(f, b - 10, 10, ease.inOut));
  const souffle = 0.85 + 0.15 * Math.sin((f - a) / 7);
  return <AbsoluteFill style={{
    mixBlendMode: 'screen', opacity: env * force * souffle, pointerEvents: 'none',
    background: `radial-gradient(circle ${r}px at ${x}px ${y}px, rgba(255,205,150,.9), rgba(255,170,110,.25) 45%, rgba(255,160,100,0) 70%)`,
  }} />;
};

/** Poussières dorées dans la lumière (déterministes). */
const Poussieres: React.FC<{f: number; n?: number; seed?: number; opacity?: number}> = ({f, n = 26, seed = 3, opacity = 1}) => {
  const t = f / FPS;
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: n}, (_, i) => {
      const r = (k: number) => rand(seed * 101 + i * 13 + k * 7);
      const size = 2 + r(5) * 5;
      const x = r(1) * 1080 + Math.sin(t * 0.6 + r(2) * 6) * 18;
      const y = (((r(4) * 2100 - t * (22 + r(3) * 50)) % 2100) + 2100) % 2100 - 90;
      const a = (0.25 + 0.55 * r(6)) * (0.6 + 0.4 * Math.sin(t * 1.3 + r(7) * 6)) * opacity;
      return <div key={i} style={{
        position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%',
        background: '#FFDDA8', opacity: a, filter: `blur(${size > 5 ? 1.4 : 0.6}px)`, boxShadow: '0 0 10px #FFB36B',
      }} />;
    })}
  </AbsoluteFill>;
};

/** Les textures s'enchaînent par une poussée verticale continue (la caméra descend le long de la gamme). */
const Pousse: React.FC<{f: number; a: number; b: number; entre?: boolean; sort?: boolean; children: React.ReactNode}> = ({
  f, a, b, entre, sort, children,
}) => {
  const lo = entre ? a - 5 : a;
  const hi = sort ? b + 5 : b;
  if (f < lo || f >= hi) return null;
  const y = (g: number) => {
    const pin = entre ? at(g, a - 5, 10, ease.inOut) : 1;
    const pout = sort ? at(g, b - 5, 10, ease.inOut) : 0;
    return 1920 * (1 - pin) - 1920 * pout;
  };
  const v = Math.abs(y(f) - y(f - 1));
  return <AbsoluteFill style={{transform: `translateY(${y(f)}px)`, filter: v > 1 ? `blur(${Math.min(7, v / 45)}px)` : undefined}}>
    {children}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- Ouverture

const Colonne: React.FC<{f: number}> = ({f}) => {
  // La caméra monte le long de la colonne ; la lumière monte avec elle depuis le pied.
  const p = at(f, -12, 62, ease.glide);
  const top = mix(p, -499, -60);
  const c = {k: 1.12, cx: 690, cy: (960 - top) / 1.12};
  const lum = mix(at(f, 0, 42, ease.out), 16, 74);
  const bande = ecran(c, 690, 1433);
  return <AbsoluteFill style={{backgroundColor: '#1c100d'}}>
    <Plate file="E01-Colonne-lumiere.jpg" w={1440} h={2160} c={c} />
    <AbsoluteFill style={{
      background: `linear-gradient(to top, rgba(26,14,12,0) 0%, rgba(26,14,12,0) ${lum}%, rgba(26,14,12,.9) ${lum + 32}%)`,
    }} />
    <Poussieres f={f} seed={3} />
    <Eclat f={f} x={bande.x + 250} y={bande.y} at={14} taille={80} />
    <Eclat f={f} x={bande.x - 220} y={bande.y + 4} at={26} taille={56} />
  </AbsoluteFill>;
};

const Goutte: React.FC<{f: number}> = ({f}) => {
  const [a] = T.goutte;
  const cam = at(f, a + 6, 27, ease.in);
  const camY = -180 * cam;
  const entree = at(f, a, 12, ease.expoOut);
  const topPip = -256 - 850 * (1 - entree) + camY;
  const col = topPip + 950;
  const forme = at(f, a + 5, 11, ease.out);
  const chute = at(f, a + 20, 13, ease.in);
  const tremble = f >= a + 16 && f < a + 20 ? 1 + 0.04 * Math.sin((f - a - 16) * 2.4) : 1;
  return <AbsoluteFill style={{backgroundColor: '#2a1712'}}>
    <Plate file="E02-Plateau-ivoire.jpg" w={1440} h={2160} c={{k: 0.98, cx: 720, cy: (960 - camY) / 0.98}} />
    <Poussieres f={f} seed={5} opacity={0.6} />
    <Img src={src('E03a-Pipette.png')} style={{
      position: 'absolute', left: 0, top: topPip, width: 1080, height: 1620, maxWidth: 'none',
      clipPath: `inset(0 0 ${1620 - 950}px 0)`,
    }} />
    {f >= a + 5 && <Img src={src('E03b-Goutte.png')} style={{
      position: 'absolute', left: 310, top: col - 164, width: 461, height: 461, maxWidth: 'none',
      transformOrigin: '230px 162px',
      transform: `translateY(${760 * chute}px) scale(${mix(forme, 0.45, 1) * (1 - 0.08 * chute)}, ${mix(forme, 0.45, 1) * tremble * (1 + 0.28 * chute)})`,
    }} />}
    <Eclat f={f} x={556} y={col + 40} at={a + 13} taille={60} dur={12} />
  </AbsoluteFill>;
};

const Onde: React.FC<{f: number}> = ({f}) => {
  const [a, b] = T.onde;
  const zoom = logScale(0.95, 1.3, at(f, a, b - a, ease.out));
  // Les ondes partent du centre et s'effacent ; la dernière s'arrête et devient le disque du logo.
  const ondes = [0, 1, 2].map((k) => {
    const st = a + k * 5;
    const q = at(f, st, 44, ease.expoOut);
    return {r: mix(q, 40, 560 + k * 150), o: f >= st ? (1 - q) * 0.85 : 0};
  });
  const Rd = 300;
  const anneau = at(f, a + 2, 16, ease.out);
  const plein = at(f, a + 8, 14, ease.out);
  const inner = mix(plein, Rd, 0);
  const lv = live(f, {start: a + 24, seed: 4, drift: 3, push: 0.012});
  return <AbsoluteFill style={{backgroundColor: '#8a5a1c'}}>
    <Plate file="E04-Onde-doree.jpg" w={2160} h={2160} c={{k: zoom, cx: 1080, cy: 1070}} />
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      {ondes.map((o, i) => <circle key={i} cx={540} cy={960} r={o.r} fill="none" stroke="#FFF1D6" strokeWidth={3} opacity={o.o} />)}
    </svg>
    <Rayons f={f} x={540} y={960} a={a + 8} b={b + 1} force={0.6} r={1150} />
    <AbsoluteFill style={{transform: lv.transform, transformOrigin: '540px 960px'}}>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <defs>
          <radialGradient id="laque" cx={520} cy={920} r={Rd * 1.05} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FCF8F2" />
            <stop offset=".75" stopColor={ivoire} />
            <stop offset="1" stopColor="#E6D8C6" />
          </radialGradient>
        </defs>
        <g style={{filter: plein > 0 ? `drop-shadow(0 22px 40px rgba(70,35,10,${(0.4 * plein).toFixed(3)}))` : undefined}}>
          {plein > 0 && <circle cx={540} cy={960} r={(Rd + inner) / 2} fill="none" stroke="url(#laque)" strokeWidth={Rd - inner} />}
          {f >= a + 2 && <circle cx={540} cy={960} r={mix(anneau, 46, Rd)} fill="none"
            stroke={mixColor('#FFF4DE', or, plein)} strokeWidth={mix(plein, 4, 5)} />}
        </g>
      </svg>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 868, textAlign: 'center'}}>
        <Words text="essebe" by="char" arrive="blur" start={89} gap={2} dur={12} style={{
          fontFamily: fonts.inter, fontWeight: 200, fontSize: 132, lineHeight: 1, color: '#5B4A44', letterSpacing: '0.005em',
        }} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1022, textAlign: 'center'}}>
        <Words text="ADVANCED COSMETICS" by="word" arrive="blur" start={116} gap={6} dur={14} style={{
          fontFamily: fonts.inter, fontWeight: 500, fontSize: 21, lineHeight: 1, color: '#9C8B7F', letterSpacing: '0.36em',
        }} />
      </div>
      <Eclat f={f} x={772} y={768} at={a + 22} taille={74} />
      <Eclat f={f} x={262} y={1040} at={a + 34} taille={52} />
      <Eclat f={f} x={350} y={748} at={a + 52} taille={62} />
    </AbsoluteFill>
    <Eclat f={f} x={540} y={960} at={a} taille={170} dur={14} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- Le stand

const Comptoir: React.FC<{f: number}> = ({f}) => {
  // On part du logo peint sur le comptoir, on recule et on monte jusqu'aux deux visages.
  const [a, b] = T.comptoir;
  const p = at(f, a, b - a + 24, ease.soft);
  const lv = live(f, {start: a + 30, seed: 8, drift: 5, push: 0.025});
  return <AbsoluteFill style={{transform: lv.transform}}>
    <Plate file="stand-duo-face.jpg" w={1438} h={2558} c={{k: logScale(1.7, 0.92, p), cx: mix(p, 420, 720), cy: mix(p, 1645, 1250)}} style={{filter: GRADE}} />
  </AbsoluteFill>;
};

const Remplir: React.FC<{f: number}> = ({f}) => {
  const [a, b] = T.remplir;
  const base = 1.06 + 0.04 * at(f, a, 60, ease.out);
  const plonge = logScale(1, 3.4, at(f, b - 14, 14, ease.in));
  return <Rush from={a} dur={b - a} startFrom={0} transform={`scale(${base * plonge})`} origin="840px 1140px" />;
};

// ---------------------------------------------------------------- La gamme

const Serum: React.FC<{f: number}> = ({f}) => {
  const [a, b] = T.serum;
  const c = {k: logScale(0.92, 1.12, flot(f, a, b - a + 10)), cx: 720, cy: 1080};
  const smear = ecran(c, 560, 640);
  return <AbsoluteFill style={{backgroundColor: '#f2cbd0'}}>
    <Plate file="E05-Texture-serum.jpg" w={1440} h={2160} c={c} />
    <Eclat f={f} x={smear.x} y={smear.y} at={a + 14} taille={84} />
    <Eclat f={f} x={ecran(c, 1180, 360).x} y={ecran(c, 1180, 360).y} at={a + 26} taille={50} />
  </AbsoluteFill>;
};

const Creme: React.FC<{f: number}> = ({f}) => {
  const [a, b] = T.creme;
  const p = flot(f, a - 5, b - a + 10);
  return <AbsoluteFill style={{backgroundColor: '#f0c6cb'}}>
    <Plate file="E06-Texture-creme.jpg" w={1440} h={2160} c={{k: logScale(1.14, 1.08, p), cx: 720, cy: 1080, rot: mix(p, -6, 1)}} />
    <Reflet f={f} at={a + 2} dur={20} force={0.35} />
    <Eclat f={f} x={610} y={780} at={a + 14} taille={64} />
  </AbsoluteFill>;
};

const Lotion: React.FC<{f: number}> = ({f}) => {
  const [a, b] = T.lotion;
  const c = {k: 1.0, cx: 720, cy: mix(flot(f, a - 5, b - a + 10), 960, 1190)};
  const pt = ecran(c, 470, 1100);
  return <AbsoluteFill style={{backgroundColor: '#f6e3dc'}}>
    <Plate file="E09-Ruban-tonique.jpg" w={1440} h={2160} c={c} />
    <Eclat f={f} x={pt.x} y={pt.y} at={a + 6} taille={70} />
  </AbsoluteFill>;
};

const Gommage: React.FC<{f: number}> = ({f}) => {
  const [a, b] = T.gommage;
  return <AbsoluteFill style={{backgroundColor: '#3a1d0c'}}>
    <Plate file="E07-Texture-gommage.jpg" w={1440} h={2160} c={{k: logScale(0.95, 1.08, flot(f, a - 5, b - a + 10)), cx: 720, cy: 1060}} />
    <Eclat f={f} x={520} y={760} at={a + 2} taille={50} dur={12} />
    <Eclat f={f} x={720} y={640} at={a + 9} taille={64} dur={12} />
    <Eclat f={f} x={360} y={930} at={a + 15} taille={42} dur={12} />
  </AbsoluteFill>;
};

const Mousse: React.FC<{f: number}> = ({f}) => {
  const [a, b] = T.mousse;
  return <AbsoluteFill style={{backgroundColor: '#efe6da'}}>
    <Plate file="E08-Mousse-savon.jpg" w={1440} h={2160} c={{k: 0.98, cx: mix(flot(f, a - 5, b - a + 10), 690, 760), cy: 1080}} />
    <Eclat f={f} x={300} y={520} at={a + 6} taille={46} dur={14} />
  </AbsoluteFill>;
};

const Sac: React.FC<{f: number}> = ({f}) => {
  // Le plastique rose remplit l'écran ; un reflet le traverse et découvre la texture du sérum.
  const [a] = T.sac;
  const z = logScale(1.9, 1.0, at(f, a, 24, ease.expoOut));
  const q = at(f, a + 6, 14, ease.inOut);
  const xb = mix(q, -500, 2300);
  return <AbsoluteFill style={{backgroundColor: '#f4a3b4'}}>
    <Plate file="E10b-Matiere-sac.jpg" w={1440} h={2160} c={{k: z, cx: 720, cy: 1080}} />
    {f >= a + 6 && <AbsoluteFill style={{clipPath: `polygon(0 0, ${xb}px 0, ${xb - 900}px 1920px, 0 1920px)`}}>
      <Serum f={f} />
    </AbsoluteFill>}
    {f >= a + 6 && <div style={{
      position: 'absolute', left: xb - 900, top: -100, width: 900, height: 2120,
      background: 'linear-gradient(115deg, rgba(255,255,255,0) 38%, rgba(255,255,255,.8) 50%, rgba(255,255,255,0) 62%)',
      mixBlendMode: 'screen', transform: 'translateX(450px)',
    }} />}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- Le rituel

const Nettoyage: React.FC<{f: number}> = ({f}) => {
  // On part de la mousse sur la joue et on recule jusqu'au visage.
  const [a, b] = T.nettoyage;
  const p = at(f, a, b - a + 12, ease.soft);
  const c = {k: logScale(1.9, 1.05, p), cx: mix(p, 972, 720), cy: mix(p, 864, 930)};
  const joue = ecran(c, 470, 900);
  return <AbsoluteFill style={{backgroundColor: '#e9d3c9'}}>
    <Plate file="E12-Rituel-nettoyage.jpg" w={1440} h={2160} c={c} />
    <Eclat f={f} x={joue.x} y={joue.y} at={a + 16} taille={54} />
  </AbsoluteFill>;
};

const SerumPeau: React.FC<{f: number}> = ({f}) => {
  // La pipette de l'ouverture revient : la goutte dorée brille sur la pommette.
  const [a, b] = T.serumPeau;
  const p = flot(f, a, b - a);
  const c = {k: logScale(1.0, 1.12, p), cx: mix(p, 740, 770), cy: mix(p, 980, 880)};
  const pointe = ecran(c, 774, 828);
  const goutte = ecran(c, 702, 972);
  return <AbsoluteFill style={{backgroundColor: '#3a2622'}}>
    <Plate file="E13-Rituel-serum.jpg" w={1440} h={2160} c={c} />
    <Halo f={f} x={goutte.x} y={goutte.y} a={a + 4} b={b} r={300} force={0.35} />
    <Eclat f={f} x={pointe.x} y={pointe.y} at={a + 6} taille={60} />
    <Eclat f={f} x={goutte.x} y={goutte.y} at={a + 20} taille={80} />
  </AbsoluteFill>;
};

const CremeMains: React.FC<{f: number}> = ({f}) => {
  const [a, b] = T.cremeMains;
  const p = flot(f, a, b - a);
  const c = {k: logScale(1.02, 1.1, p), cx: mix(p, 820, 830), cy: mix(p, 1150, 1200), rot: mix(p, -1.5, 0.5)};
  const creme = ecran(c, 846, 1320);
  return <AbsoluteFill style={{backgroundColor: '#efe4da'}}>
    <Plate file="E14-Rituel-creme.jpg" w={1440} h={2160} c={c} />
    <Reflet f={f} at={a} dur={22} force={0.28} />
    <Eclat f={f} x={creme.x} y={creme.y - 20} at={a + 8} taille={66} />
  </AbsoluteFill>;
};

const LotionCorps: React.FC<{f: number}> = ({f}) => {
  // La caméra suit la main qui descend le long du bras.
  const [a, b] = T.lotionCorps;
  const c = {k: 1.08, cx: 860, cy: mix(flot(f, a, b - a), 950, 1150)};
  const epaule = ecran(c, 1008, 900);
  const bras = ecran(c, 1060, 760);
  return <AbsoluteFill style={{backgroundColor: '#3a2622'}}>
    <Plate file="E15-Rituel-lotion.jpg" w={1440} h={2160} c={c} />
    <Reflet f={f} at={a + 2} dur={26} force={0.3} angle={150} />
    <Eclat f={f} x={epaule.x} y={epaule.y} at={a + 10} taille={70} />
    <Eclat f={f} x={bras.x} y={bras.y} at={a + 24} taille={48} />
  </AbsoluteFill>;
};

const Rayonne: React.FC<{f: number}> = ({f}) => {
  // « Pour une peau qui rayonne » : rayons et halo derrière le visage, éclats sur les pommettes.
  const [a, b] = T.rayonne;
  const c = {k: logScale(1.0, 1.08, flot(f, a, b - a)), cx: 700, cy: 990};
  const visage = ecran(c, 684, 640);
  const g = ecran(c, 560, 820);
  const d = ecran(c, 820, 812);
  return <AbsoluteFill style={{backgroundColor: '#e7cfc4'}}>
    <Plate file="E16-Rituel-portrait.jpg" w={1440} h={2160} c={c} />
    {/* Les rayons partent de derrière la tête : un masque elliptique les écarte du visage et des cheveux. */}
    <AbsoluteFill style={{
      WebkitMaskImage: `radial-gradient(ellipse 470px 640px at ${visage.x}px ${visage.y + 60}px, transparent 82%, black 96%)`,
      maskImage: `radial-gradient(ellipse 470px 640px at ${visage.x}px ${visage.y + 60}px, transparent 82%, black 96%)`,
    }}>
      <Rayons f={f} x={visage.x} y={visage.y - 120} a={a} b={b + 1} force={0.75} r={1400} />
    </AbsoluteFill>
    <Halo f={f} x={visage.x} y={visage.y} a={a + 2} b={b + 1} r={620} force={0.18} />
    <Eclat f={f} x={g.x} y={g.y} at={a + 10} taille={46} />
    <Eclat f={f} x={d.x} y={d.y} at={a + 20} taille={52} />
    <Eclat f={f} x={visage.x + 230} y={visage.y - 300} at={a + 30} taille={70} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- Retour au stand

const Pilier: React.FC<{f: number}> = ({f}) => {
  const [a, b] = T.pilier;
  return <Rush from={a} dur={b - a} startFrom={s(2.6)} transform={`scale(${1.08 + 0.04 * at(f, a, b - a, ease.out)})`} origin="540px 1300px" />;
};

const Gamme: React.FC<{f: number}> = ({f}) => {
  const [a, b] = T.gamme;
  const p = at(f, a - 10, b - a + 24, ease.glide);
  return <AbsoluteFill style={{backgroundColor: '#2a1a16'}}>
    <Plate file="stand-detail.jpg" w={1926} h={2560} c={{k: 1.25, cx: mix(p, 950, 1450), cy: 1790}} style={{filter: GRADE}} />
    <Reflet f={f} at={a + 4} dur={22} force={0.22} />
  </AbsoluteFill>;
};

const Remise: React.FC<{f: number}> = ({f}) => {
  const [a, b] = T.remise;
  return <Rush from={a} dur={b - a} startFrom={s(5.3)} transform={`scale(${1.06 + 0.05 * at(f, a, b - a, ease.inOut)})`} origin="560px 900px" />;
};

const Sourire: React.FC<{f: number}> = ({f}) => {
  const [a, b] = T.sourire;
  return <Rush from={a} dur={b - a} startFrom={s(10.0)} transform={`scale(${logScale(1.1, 1.3, at(f, a, b - a, ease.out))})`} origin="780px 640px" />;
};

// ---------------------------------------------------------------- Fin

const motsFin = R.mots.filter((m) => m.phrase === R.mots[R.mots.length - 1].phrase).map((m) => m.f);

// Le numéro arrive pendant « WhatsApp » et reste lisible jusqu'à la dernière image.
const NUMERO = '677 80 70 23';
const APPARITION_NUMERO = motsFin[2] + 8;

const Fin: React.FC<{f: number}> = ({f}) => {
  const [a, b] = T.fin;
  const lv = live(f, {start: a, seed: 11, drift: 2.5, push: 0.008});
  const pose = at(f, a, 20, ease.expoOut);
  const brille = at(f, a + 34, 26, ease.inOut);
  const xb = mix(brille, -30, 130);
  const masque = `url(${src('E10a-Sac-rose.png')})`;
  return <AbsoluteFill style={{backgroundColor: '#e7c9bd'}}>
    <AbsoluteFill style={{transform: lv.transform, transformOrigin: '540px 1100px'}}>
      <Plate file="E11-Podium-fin.jpg" w={1440} h={2160} c={{k: 0.9, cx: 720, cy: 1080}} />
      <Rayons f={f} x={540} y={980} a={a + 16} b={b + 1} force={0.34} r={1200} />
      <div style={{
        position: 'absolute', left: 230, top: 1262, width: 620, height: 52, borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(80,40,25,.5) 0%, rgba(80,40,25,0) 70%)',
        filter: 'blur(6px)', opacity: pose,
      }} />
      <div style={{
        position: 'absolute', left: 110, top: 348, width: 862, height: 1293,
        transform: `translateY(${-1500 * (1 - pose)}px) rotate(${-4 * (1 - pose)}deg)`, transformOrigin: '430px 942px',
      }}>
        <Img src={src('E10a-Sac-rose.png')} style={{position: 'absolute', inset: 0, width: 862, height: 1293}} />
        <div style={{position: 'absolute', left: 0, width: 862, top: 560, textAlign: 'center'}}>
          <Words text="essebe" by="char" arrive="blur" start={a + 12} gap={2} dur={14} style={{
            fontFamily: fonts.inter, fontWeight: 200, fontSize: 150, lineHeight: 1, color: 'rgba(255,255,255,.9)', letterSpacing: '0.01em',
          }} />
        </div>
        {f >= a + 34 && <div style={{
          position: 'absolute', inset: 0, mixBlendMode: 'screen',
          WebkitMaskImage: masque, maskImage: masque, WebkitMaskSize: '100% 100%', maskSize: '100% 100%',
          background: `linear-gradient(105deg, rgba(255,255,255,0) ${xb - 14}%, rgba(255,255,255,.65) ${xb}%, rgba(255,255,255,0) ${xb + 14}%)`,
        }} />}
      </div>
      <Eclat f={f} x={250} y={740} at={a + 22} taille={70} />
      <Eclat f={f} x={830} y={900} at={a + 50} taille={84} />
      <Eclat f={f} x={700} y={1010} at={a + 92} taille={58} />
      <Eclat f={f} x={300} y={1180} at={a + 120} taille={50} />
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 60, width: 960, top: 214, textAlign: 'center'}}>
      <Words text={'Écrivez-nous\nsur WhatsApp'} by="word" arrive="rise" times={motsFin.slice(0, 3).map((t) => t - 2)} width={960} style={{
        fontFamily: fonts.inter, fontWeight: 520, fontSize: 96, lineHeight: 1.08, color: encre, letterSpacing: '-0.025em',
      }} />
    </div>
    <div style={{position: 'absolute', left: 60, width: 960, top: 440, textAlign: 'center'}}>
      <Words text={NUMERO} by="word" arrive="rise" start={APPARITION_NUMERO} gap={3} dur={12} width={960} style={{
        fontFamily: fonts.inter, fontWeight: 600, fontSize: 92, lineHeight: 1.05, color: '#6E2240', letterSpacing: '0.01em',
        fontVariantNumeric: 'tabular-nums', textShadow: '0 0 18px rgba(255,248,240,.85)',
      }} />
    </div>
    <Eclat f={f} x={905} y={478} at={APPARITION_NUMERO + 10} taille={46} />
    <div style={{position: 'absolute', left: 60, width: 960, top: 562, textAlign: 'center'}}>
      <Words text="pour connaître les produits disponibles" by="word" arrive="rise" times={motsFin.slice(3).map((t) => t - 2)} width={960} style={{
        fontFamily: fonts.inter, fontWeight: 430, fontSize: 44, lineHeight: 1.2, color: '#5A4038', letterSpacing: '-0.01em',
      }} />
    </div>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- Montage

const dans = (f: number, [a, b]: Span) => f >= a && f < b;

const SousTitres: React.FC = () => <>
  {R.sousTitres.map((c) => <Sequence key={c.from} from={c.from} durationInFrames={c.to - c.from} layout="none">
    <div style={{position: 'absolute', left: 60, width: 960, top: 1340, height: 196, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
      <Words text={c.text} by="word" arrive="blur" times={c.times} dur={8} width={960} style={{
        fontFamily: fonts.inter, fontWeight: 600, fontSize: 66, lineHeight: 1.14, color: encre, letterSpacing: '-0.015em',
        textShadow: '0 0 16px rgba(255,248,240,.95), 0 0 4px rgba(255,248,240,.9)',
      }} />
    </div>
  </Sequence>)}
</>;

export const EssebeV3: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor: '#1c100d', overflow: 'hidden'}}>
    {dans(f, T.colonne) && <Colonne f={f} />}
    {dans(f, T.goutte) && <Goutte f={f} />}
    {dans(f, T.onde) && <Onde f={f} />}
    {dans(f, T.comptoir) && <Comptoir f={f} />}
    <Remplir f={f} />
    {dans(f, T.sac) && <Sac f={f} />}
    <Pousse f={f} a={T.sac[1]} b={T.serum[1]} sort><Serum f={f} /></Pousse>
    <Pousse f={f} a={T.creme[0]} b={T.creme[1]} entre sort><Creme f={f} /></Pousse>
    <Pousse f={f} a={T.lotion[0]} b={T.lotion[1]} entre sort><Lotion f={f} /></Pousse>
    <Pousse f={f} a={T.gommage[0]} b={T.gommage[1]} entre sort><Gommage f={f} /></Pousse>
    <Pousse f={f} a={T.mousse[0]} b={T.mousse[1]} entre><Mousse f={f} /></Pousse>
    {dans(f, T.nettoyage) && <Nettoyage f={f} />}
    {dans(f, T.serumPeau) && <SerumPeau f={f} />}
    {dans(f, T.cremeMains) && <CremeMains f={f} />}
    {dans(f, T.lotionCorps) && <LotionCorps f={f} />}
    {dans(f, T.rayonne) && <Rayonne f={f} />}
    <Pilier f={f} />
    {dans(f, T.gamme) && <Gamme f={f} />}
    <Remise f={f} />
    <Sourire f={f} />
    {dans(f, T.fin) && <Fin f={f} />}
    <SousTitres />
    <Grain amount={0.035} force />
    <Audio src={src('mix-v3.wav')} />
  </AbsoluteFill>;
};
