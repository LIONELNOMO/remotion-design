// Banc d’essai des effets lumineux de @remotion/effects et @remotion/starburst (vertical 9:16).
// Sert à vérifier que WebGL fonctionne au rendu sur ce PC et à choisir les réglages avant un film.
import React from 'react';
import {AbsoluteFill, HtmlInCanvas, interpolate, Solid, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {starburst} from '@remotion/effects/starburst';
import {lightLeak} from '@remotion/effects/light-leak';
import {glow} from '@remotion/effects/glow';
import {loadFont} from '@remotion/google-fonts/Montserrat';

const {fontFamily} = loadFont('normal', {weights: ['800'], subsets: ['latin']});

export const reelEffetsDuration = 120;

const MARINE = '#102e3d';
const TURQUOISE = '#11b3a4';

export const ReelEffets: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  const montee = interpolate(frame, [0, 36], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{backgroundColor: MARINE}}>
      {/* Rayons : lents, tournent de 20° sur toute la durée. */}
      <Solid
        width={width}
        height={height}
        style={{opacity: 0.35 * montee}}
        effects={[
          starburst({
            rays: 18,
            colors: [MARINE, '#163f52'],
            rotation: interpolate(frame, [0, durationInFrames], [0, 20]),
            smoothness: 0.4,
            origin: [0.5, 0.42],
          }),
        ]}
      />
      {/* Halo en CSS : fonctionne partout, aperçu compris. */}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            fontFamily,
            fontWeight: 800,
            fontSize: 96,
            color: 'white',
            marginTop: 360,
            opacity: montee,
            textShadow: `0 0 ${24 * montee}px ${TURQUOISE}, 0 0 ${60 * montee}px ${TURQUOISE}`,
          }}
        >
          Digital
        </div>
      </AbsoluteFill>
      {/* Halo par effet WebGL sur du HTML : demande HtmlInCanvas (Chrome avec Canvas Draw Element). */}
      <HtmlInCanvas
        width={width}
        height={height}
        effects={[glow({radius: 40, intensity: 1.2 * montee, color: TURQUOISE, threshold: 0.2})]}
      >
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div
            style={{
              fontFamily,
              fontWeight: 800,
              fontSize: 120,
              color: 'white',
              letterSpacing: -2,
              transform: `translateY(${(1 - montee) * 80}px)`,
              opacity: montee,
            }}
          >
            Ascensia
          </div>
        </AbsoluteFill>
      </HtmlInCanvas>
      {/* Fuite de lumière sur la seconde moitié. */}
      <AbsoluteFill style={{mixBlendMode: 'screen'}}>
        <Solid
          width={width}
          height={height}
          effects={[
            lightLeak({
              seed: 3,
              hueShift: 150,
              progress: interpolate(frame, [50, durationInFrames - 1], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }),
          ]}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
