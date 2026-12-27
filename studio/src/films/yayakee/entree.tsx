// Entrée légère : seulement le film Yayakee, pour l’exporter sans charger les autres films du projet.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DUREE, FilmYayakee, FPS} from './Film';

const Racine: React.FC = () => (
  <>
    <Composition id="Yayakee" component={FilmYayakee} durationInFrames={DUREE} fps={FPS} width={1920} height={1080} />
    <Composition id="Yayakee-textes" component={FilmYayakee} durationInFrames={DUREE} fps={FPS} width={1920} height={1080} defaultProps={{textesSeuls: true}} />
  </>
);
registerRoot(Racine);
