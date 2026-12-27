import React from 'react';
import {AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {fonts} from '../../kit/fonts';

export const duration = 150;
export const JOINS = [{at: 59, len: 32}];
export const LOCKUP = 118;

const ease = Easing.bezier(0.65, 0, 0.25, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Le défilement avance d’un nombre entier de portes pour raccorder la boucle.
const Passage: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;
  const phase = t * Math.PI * 2;
  const passage = interpolate(t, [0.27, 0.5, 0.78], [0, 1, 0], {...clamp, easing: ease});
  const travel = 4 * t + 22 * interpolate(t, [0.26, 0.75], [0, 1], {...clamp, easing: ease});
  const count = 42;
  const id = React.useId().replace(/:/g, '');
  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0.12" x2="1" y2="0.88">
          <stop stopColor="#ffb355"/>
          <stop offset=".12" stopColor="#fff1c7"/>
          <stop offset=".23" stopColor="#ff6a25"/>
          <stop offset=".38" stopColor="#9c2337"/>
          <stop offset=".55" stopColor="#352035"/>
          <stop offset=".74" stopColor="#ff4923"/>
          <stop offset=".9" stopColor="#ffcd71"/>
          <stop offset="1" stopColor="#ff722e"/>
        </linearGradient>
      </defs>
      {Array.from({length: count}, (_, i) => {
        const z = (i + travel % 1) / count;
        const glow = Math.sin(z * Math.PI);
        const spin = Math.sin(phase) * 7 + 94 * passage;
        const angle = (z - 0.12) * (27 + spin) - 8;
        const scale = 0.63 - 0.61 * passage + (0.85 + 0.91 * passage) * z ** 1.42;
        const dx = 95 * Math.sin(phase + z * 4) * z;
        const dy = 58 * Math.sin(phase - z * 3) * z;
        return (
          <rect key={i} x="-905" y="-490" width="1810" height="980" rx="415"
            transform={`translate(${960 + dx} ${540 + dy}) rotate(${angle}) scale(${scale})`}
            fill="none" stroke={`url(#${id})`}
            strokeWidth={1.8 + 11 * glow ** 3} opacity={glow ** 1.4}/>
        );
      })}
    </svg>
  );
};

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 40%, #211722, #100f18 50%, #080810)'}}>
      <Passage />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}} translate="no">
        <Interactive.Div
          name="Signature"
          style={{
            fontFamily: fonts.geist,
            fontSize: 182,
            fontWeight: 580,
            letterSpacing: '-0.068em',
            color: '#fff6e7',
            lineHeight: 1,
            paddingBottom: 18,
            opacity: interpolate(frame, [1.62 * fps, 2.08 * fps, 2.84 * fps, 3.36 * fps], [1, 0, 0, 1], clamp),

            scale: interpolate(
              frame,
              [0, 1.3 * fps, 2.17 * fps, 2.78 * fps, 3.83 * fps, 5 * fps],
              [1, 1.04, 0.18, 0.18, 0.97, 1],
              {
                ...clamp,
                easing: ease
              }
            ),

            translate: '33.9px 45.9px'
          }}
        >Streamgates</Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
