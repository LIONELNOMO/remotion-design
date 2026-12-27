import React from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence,
  interpolate, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import {fonts} from '../../kit/fonts';

export const DUREE = 26 * 30;
const asset = (name: string) => staticFile('essebe-v1/' + name);
const ink = '#40242b';
const rose = '#9a4961';
const gold = '#ad7951';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const progress = (f: number, start: number, duration: number) =>
  interpolate(f, [start, start + duration], [0, 1], {...clamp, easing: ease});

const Backdrop: React.FC<{file: string; start: number; zoom?: number}> = ({file, start, zoom = 0.035}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = Math.max(0, frame / fps - start);
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <Img src={asset(file)} style={{
      width: '100%', height: '100%', objectFit: 'cover',
      transform: `scale(${1.025 + t * zoom}) translateX(${Math.sin(t * 0.7) * -0.6}%)`,
    }} />
  </AbsoluteFill>;
};

type ProductKind = 'serum' | 'lotion' | 'savon';
const products = {
  serum: {file: 'serum.png', w: 1024, h: 1536, x: 316, y: 45, bw: 389, bh: 1452, labelY: .53, labelX: .5, name: 'Sérum'},
  lotion: {file: 'lotion.png', w: 1024, h: 1536, x: 333, y: 40, bw: 358, bh: 1456, labelY: .50, labelX: .5, name: 'Lotion'},
  savon: {file: 'savon.png', w: 1536, h: 1024, x: 446, y: 90, bw: 645, bh: 848, labelY: .48, labelX: .43, name: 'Savon'},
} as const;

// Les images sont des illustrations de présentation. Le texte reste modifiable.
const Product: React.FC<{
  kind: ProductKind; x: number; base: number; height: number; start: number; delay?: number;
}> = ({kind, x, base, height, start, delay = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = products[kind];
  const enter = progress(frame, (start + delay) * fps, .65 * fps);
  const scale = height / p.bh;
  const width = p.bw * scale;
  const t = Math.max(0, frame / fps - start - delay);
  const bottom = base + (1 - enter) * 85;
  return <>
    <div style={{
      position: 'absolute', left: x - width * .62, top: base - 10,
      width: width * 1.24, height: Math.max(24, width * .16),
      borderRadius: '50%', background: 'radial-gradient(ellipse, #532d37 0%, transparent 70%)',
      opacity: .32 * enter, filter: 'blur(8px)',
    }} />
    <div style={{
      position: 'absolute', left: x - width / 2, top: bottom - height,
      width, height, opacity: enter, transformOrigin: '50% 100%',
      transform: `rotate(${(1 - enter) * -3 + Math.sin(t * 1.4) * .45}deg)`,
    }}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        <Img src={asset(p.file)} style={{
          position: 'absolute', width: p.w * scale, height: p.h * scale,
          left: -p.x * scale, top: -p.y * scale,
        }} />
        <div style={{
          position: 'absolute', left: `${p.labelX * 100}%`, top: `${p.labelY * 100}%`,
          transform: 'translate(-50%, -50%)', width: '88%', textAlign: 'center',
          color: kind === 'serum' ? '#6b2546' : '#65432f', lineHeight: 1.05,
        }}>
          <div style={{fontFamily: fonts.serif, fontSize: width * .23, letterSpacing: '-.055em'}}>essebe</div>
          <div style={{fontFamily: fonts.inter, fontSize: width * .095, marginTop: width * .045}}>{p.name}</div>
        </div>
      </div>
    </div>
  </>;
};

const Heading: React.FC<{title: string; sub?: string; start: number; brand?: boolean; light?: boolean}> = ({title, sub, start, brand, light}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = progress(f, start * fps, fps * .62);
  return <div style={{
    position: 'absolute', top: 155, left: 72, width: 936, textAlign: 'center',
    color: light ? '#fff7ed' : ink, textShadow: light ? '0 2px 12px #321d29' : undefined,
    opacity: .15 + .85 * p, transform: `translateY(${(1 - p) * 32}px)`,
  }}>
    <div style={{
      fontFamily: fonts.serif, fontSize: brand ? 150 : 82, fontWeight: 500,
      lineHeight: 1.05, letterSpacing: brand ? '-.065em' : '-.04em',
    }}>{title}</div>
    {sub && <div style={{fontFamily: fonts.inter, fontSize: brand ? 34 : 36, marginTop: 14, color: light ? '#fff2e6' : rose, fontWeight: 500}}>{sub}</div>}
    <div style={{height: 3, width: 126 * p, background: gold, margin: '24px auto 0', borderRadius: 3}} />
  </div>;
};

const Caption: React.FC<{text: string; start: number; end: number; dark?: boolean}> = ({text, start, end, dark}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < start * fps || f >= end * fps) return null;
  const p = progress(f, start * fps, .3 * fps);
  return <div style={{
    position: 'absolute', left: 86, top: 1585, width: 908,
    textAlign: 'center', color: dark ? '#fff7ed' : ink,
    fontFamily: fonts.inter, fontSize: 49, fontWeight: 600, lineHeight: 1.17,
    textShadow: dark ? '0 2px 8px #23141c' : '0 1px 8px #fff6e8',
    transform: `translateY(${(1 - p) * 20}px)`, opacity: .2 + .8 * p,
  }}>{text}</div>;
};

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (t < 3) return <>
    <Backdrop file="decor-soie.png" start={0} />
    <Heading title="essebe" sub="Advanced Cosmetics" start={0} brand />
    <Product kind="serum" x={470} base={1400} height={780} start={0} delay={.35} />
    <Product kind="savon" x={700} base={1415} height={310} start={0} delay={.65} />
    <Caption text="Bienvenue dans l’univers Essebe" start={.35} end={2.94} />
  </>;
  if (t < 7) return <>
    <Backdrop file="decor-pierre.png" start={3} />
    <Heading title="Visage et corps" start={3.1} />
    <Product kind="serum" x={540} base={1185} height={780} start={3.12} delay={.15} />
    <Caption text="Découvrez des soins pour le visage et le corps" start={3.28} end={6.94} />
  </>;
  if (t < 11) return <>
    <Backdrop file="decor-soie.png" start={7} zoom={.02} />
    <Heading title="La gamme de soins" start={7.04} />
    <Product kind="serum" x={320} base={1350} height={630} start={7.1} delay={.05} />
    <Product kind="lotion" x={535} base={1335} height={720} start={7.1} delay={.22} />
    <Product kind="savon" x={760} base={1385} height={350} start={7.1} delay={.38} />
    <Caption text="Sérums · Lotions · Savons" start={7.32} end={10.94} />
  </>;
  if (t < 16) return <>
    <Backdrop file="texture-rose.png" start={11} zoom={.015} />
    <Sequence from={Math.round(11 * fps)} durationInFrames={Math.round(5 * fps)}>
      <OffthreadVideo src={asset('stand.mp4')} startFrom={Math.round(5.4 * fps)} muted
        style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(1.04) contrast(1.03)'}} />
    </Sequence>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(35,17,24,.48), transparent 24%, transparent 67%, rgba(35,17,24,.72))'}} />
    <div style={{position: 'absolute', top: 120, left: 80, width: 920, textAlign: 'center', fontFamily: fonts.serif, fontSize: 82, color: '#fff5e7'}}>Au stand Essebe</div>
    <Caption text="Notre équipe vous accompagne dans votre découverte" start={11.3} end={15.94} dark />
  </>;
  if (t < 20) {
    const p = progress(f, 16.1 * fps, 3.7 * fps);
    const second = t >= 18;
    const photo = second ? 'stand-detail.jpeg' : 'stand-portrait.jpeg';
    return <>
      <AbsoluteFill style={{overflow: 'hidden', background: '#ae756a'}}>
        <Img src={asset(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(35px) brightness(.74)', transform: 'scale(1.1)'}} />
      </AbsoluteFill>
      <Heading title="Au stand" sub="La découverte de la gamme" start={16.04} light />
      <div style={{
        position: 'absolute', left: 68, top: 395, width: 944, height: 1160,
        overflow: 'hidden', borderRadius: 22, boxShadow: '0 20px 55px #4c263861',
        border: '3px solid #f5ded1', transform: `translateY(${(1 - p) * 30}px)`,
      }}>
        <Img src={asset(photo)} style={{
          width: '100%', height: '100%', objectFit: 'cover',
          transform: `scale(${second ? 1.05 + (t - 18) * .035 : 1.02 + (t - 16) * .035})`,
        }} />
      </div>
      <Caption text="Faites votre choix parmi les soins présentés" start={16.32} end={19.94} dark />
    </>;
  }
  return <>
    <Backdrop file="decor-soie.png" start={20} zoom={.018} />
    <Heading title="essebe" sub="Advanced Cosmetics" start={20.04} brand />
    <Product kind="lotion" x={405} base={1400} height={820} start={20.05} delay={.05} />
    <Product kind="serum" x={640} base={1410} height={680} start={20.05} delay={.2} />
    <div style={{
      position: 'absolute', top: 1515, left: 90, width: 900, textAlign: 'center',
      fontFamily: fonts.inter, color: ink,
    }}>
      <div style={{fontSize: 58, fontWeight: 650}}>Écrivez-nous</div>
      <div style={{fontSize: 39, marginTop: 12}}>Pour connaître les produits disponibles</div>
    </div>
  </>;
};

// Le ruban traverse le cadre au moment des changements de scène.
const Ribbon: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const center = Math.round(at * fps);
  const start = center - 8;
  if (f < start || f > center + 8) return null;
  const p = interpolate(f, [start, center + 8], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const x = -2650 + p * 3900;
  return <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    <defs><linearGradient id={'ruban' + at} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#a64e68" /><stop offset=".33" stopColor="#e5a1ae" />
      <stop offset=".53" stopColor="#f7c9c3" /><stop offset=".77" stopColor="#c27287" /><stop offset="1" stopColor="#9b445c" />
    </linearGradient></defs>
    <g transform={`translate(${x} 0)`}>
      <path d="M0 0 H2400 Q2510 420 2350 910 Q2200 1420 2400 1920 H0 Q-170 1460 0 950 Q175 440 0 0Z" fill={`url(#ruban${at})`} />
      <path d="M2400 0 Q2510 420 2350 910 Q2200 1420 2400 1920" fill="none" stroke="#ffe0cb" strokeWidth="9" opacity=".75" />
    </g>
  </svg>;
};

export const Essebe: React.FC = () => <AbsoluteFill style={{backgroundColor: '#e8b9b6', overflow: 'hidden'}}>
  <Scene />
  {[3, 7, 11, 16, 20].map(at => <Ribbon key={at} at={at} />)}
  <Audio src={asset('mix.wav')} />
</AbsoluteFill>;
