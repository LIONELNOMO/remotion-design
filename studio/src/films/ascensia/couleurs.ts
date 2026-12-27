// Couleurs et polices du site Ascensia Digital (index.css, relevé du 23 décembre 2026).
import '@fontsource/calistoga/400.css';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/caveat';

export const C = {
  brun: '#38251f',
  nuit: '#231511',
  ligne: '#6b4a3e',
  terre: '#c75c3c',
  terreFonce: '#b54d2d',
  terreClaire: '#eb9b7a',
  papier: '#fffcf8',
  ombre: '#f5e6dc',
  sable: '#e0cbbf',
  ecorce: '#6b4f45',
};
export const TITRE = 'Calistoga, Rockwell, Georgia, serif';
export const TEXTE = '"DM Sans Variable", "DM Sans", sans-serif';
export const MAIN = '"Caveat Variable", Caveat, cursive';

export const chargerPolices = () =>
  Promise.all(
    ['400 60px Calistoga', '500 60px "DM Sans Variable"', '700 60px "DM Sans Variable"', '600 60px "Caveat Variable"'].map(p =>
      document.fonts.load(p, 'Éàœ’ 0123'),
    ),
  );
