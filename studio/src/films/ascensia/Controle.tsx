// Planche de contrôle : l’image n de cette composition montre l’image images[n] du film.
//   remotion render <paquet> Ascensia-controle <dossier> --sequence --props='{"images":[0,30,60]}' --frames=0-2
import React from 'react';
import {Freeze, getInputProps, useCurrentFrame} from 'remotion';
import {FilmAscensia} from './Film';

export const Controle: React.FC = () => {
  const {images = [0]} = getInputProps() as {images?: number[]};
  const n = Math.min(images.length - 1, useCurrentFrame());
  return (
    <Freeze frame={images[n]}>
      <FilmAscensia />
    </Freeze>
  );
};
