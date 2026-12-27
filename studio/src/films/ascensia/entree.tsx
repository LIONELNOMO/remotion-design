// Entrée légère : seulement le film Ascensia, pour préparer un rendu sans charger tous les autres films du projet.
//   remotion bundle src/films/ascensia/entree.tsx --public-dir=… --out-dir=…
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Controle} from './Controle';
import {DUREE, FilmAscensia} from './Film';

const Racine: React.FC = () => (
  <>
    <Composition id="Ascensia-presentation" component={FilmAscensia} durationInFrames={DUREE} fps={30} width={1080} height={1920} />
    <Composition id="Ascensia-controle" component={Controle} durationInFrames={3000} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Racine);
