// « Le cadeau qu'on ouvre tous les soirs » : musique originale et bruitages calés sur la voix du client.
// Reprend l'habillage du premier spot (cloches de traîneau, piano feutré, cordes, célesta) avec de nouveaux repères.
// Lancer depuis la racine Streamgates : node scripts/tous-les-soirs-audio.mjs
import {mkdirSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

const DUREE = 32;        // secondes, comme la composition
const VOIX_DECALAGE = 0.4; // la voix démarre 0,4 s après le clic de la télécommande
const sr = 44100, length = sr * DUREE, left = new Float32Array(length), right = new Float32Array(length);
let seed = 657159;
const noise = () => ((seed = seed * 16807 % 2147483647) / 1073741824 - 1);
const tau = 2 * Math.PI, pitch = m => 440 * 2 ** ((m - 69) / 12);

function sound(start, d, v, pan, fn) {
  const off = Math.round(start * sr), l = v * Math.sqrt(1 - pan), r = v * Math.sqrt(1 + pan);
  for (let k = 0; k < d * sr && k + off < length; k++) {
    const t = k / sr; const p = fn(t) * Math.min(1, t * 1300, (d - t) * 35);
    if (off + k >= 0) { left[off + k] += p * l; right[off + k] += p * r; }
  }
}
function bell(s, m, g = .2, p = 0) {
  const w = tau * pitch(m);
  sound(s, 1.7, g, p, t => Math.exp(-3.8 * t) * (Math.sin(w * t) + .25 * Math.sin(2.003 * w * t) + .17 * Math.exp(-9 * t) * Math.sin(w * t * 4.12)));
}
function piano(s, m, g, d = 1.4) {
  const w = tau * pitch(m);
  sound(s, d, g, (m - 60) * .013, t => Math.min(t * 120, 1) * Math.exp(-t * 3.1) * (Math.sin(w * t) + .35 * Math.sin(w * t * 2.001) + .15 * Math.sin(w * t * 3.003) + .33 * Math.sin(w * t * .997)));
}

// ---------- Musique : 16 mesures de 2 s ----------
const sequence = [
  [38, 54, 57, 61, 64], [35, 54, 57, 62, 66], [31, 50, 54, 59, 62], [33, 52, 55, 59, 61],
  [38, 54, 57, 61, 64], [42, 57, 61, 64, 69], [43, 55, 59, 62, 66], [33, 52, 57, 61, 64],
  [38, 54, 57, 61, 66], [35, 54, 57, 62, 66], [31, 50, 55, 59, 62], [33, 52, 57, 59, 64],
  [38, 54, 57, 61, 64], [31, 50, 55, 59, 62], [33, 52, 55, 59, 61], [38, 54, 57, 61, 66]];
for (let bar = 0; bar < 16; bar++) {
  const s = bar * 2, [bass, ...ch] = sequence[bar];
  for (const [j, m] of ch.entries()) {
    const w = tau * pitch(m);
    sound(s - .03, 2.38, .025, j % 2 ? .43 : -.43, t => Math.min(1, t * 3.5, (2.38 - t) * 2) * (
      Math.sin(w * t + .24 * Math.sin(29 * t)) + .47 * Math.sin(w * t * 1.004) + .18 * Math.sin(w * t * 2.001)));
  }
  for (const [j, m] of [0, 1, 3, 2, 1, 3, 2, 1].entries()) {
    if (bar === 15 && j > 3) break;
    piano(s + j * .25 + (j % 2 ? .014 : 0), ch[m] + (j === 6 ? 12 : 0), j % 4 === 0 ? .079 : .039);
  }
  for (const pos of [0, 1.25]) {
    if (bar === 15 && pos) continue;
    const w = tau * pitch(bass + (pos ? 7 : 0));
    sound(s + pos, .83, .124, 0, t => Math.exp(-3.3 * t) * Math.min(1, t * 95) * (Math.sin(w * t) + .33 * Math.sin(2 * w * t)));
  }
  // Grelots et grosse caisse dès la 2e mesure : l'énergie arrive avec le prix.
  if (bar >= 1 && bar < 15) {
    for (let j = 0; j < 8; j++) {
      const at = s + .25 * j;
      let last = 0;
      sound(at, .125, j % 2 ? .014 : .024, .25, t => { const n = noise(), a = n - last; last = n; return (a + .38 * Math.sin(39400 * t) + .23 * Math.sin(29680 * t)) * Math.exp(-31 * t); });
      if (j % 4 === 0 || j === 3 && bar > 4) sound(at, .205, .13, 0, t => Math.sin(tau * (52 * t + 2.44 * (1 - Math.exp(-35 * t)))) * Math.exp(-18 * t));
      if (j % 4 === 2) sound(at, .14, .052, -.2, t => (noise() + .36 * Math.sin(1390 * t)) * Math.exp(-26 * t));
    }
  }
}
// Mélodie de célesta, plus discrète sous la voix.
for (const [s, m] of [[0, 81], [.33, 78], [.75, 76], [1.5, 73], [2, 74], [2.75, 78], [3.5, 81], [4, 83], [5.5, 81], [6, 76], [7, 73], [7.5, 76], [8, 78], [9, 81], [9.5, 85], [10, 81], [11, 76], [12, 83], [12.75, 81], [13.5, 78], [14, 76], [15.25, 73], [15.75, 76], [16, 78], [16.5, 81], [17.5, 85], [18, 86], [18.75, 81], [19.5, 78], [20, 79], [20.75, 83], [21.5, 86], [22, 88], [22.75, 85], [23.5, 81], [24, 81], [24.33, 78], [24.75, 76], [25.5, 73], [26, 74], [26.75, 78], [27.5, 83], [28, 81], [28.75, 76], [29.5, 73], [30, 74], [30.5, 81], [30.75, 86]]) {
  bell(s, m, .05, Math.sin(s * 4) * .32);
}

// ---------- Bruitages (secondes du film) ----------
// Clic de la télécommande : le pouce appuie.
for (const s of [.33, .37]) sound(s, .046, .07, 0, t => (Math.sin(4200 * t) + noise()) * Math.exp(-68 * t));
// Ruban qui balaie le cadre, à chaque raccord.
for (const at of [1.7, 4.5, 7.5, 11.6, 13.85, 16.15, 18.85, 21.3, 26.25]) {
  let a = 0, b = 0;
  sound(at - .23, .45, .17, -.2, t => { a = .91 * a + .09 * noise(); b = .97 * b + .03 * a; return (a - b) * Math.sin(t * 6.98) ** 3; });
}
// Changements rapides famille / amis / solo : rubans plus légers.
for (const at of [14.79, 15.37]) {
  let a = 0, b = 0;
  sound(at - .15, .3, .09, .2, t => { a = .91 * a + .09 * noise(); b = .97 * b + .03 * a; return (a - b) * Math.sin(t * 10.4) ** 3; });
}
// Impact grave sur « deux mille » (deux fois).
for (const s of [2.05, 19.06]) sound(s, .64, .22, 0, t => Math.sin(tau * (46 * t + .91 * (1 - Math.exp(-42 * t)))) * Math.exp(-7 * t));
// Étincelles : le prix, le couvercle qui s'ouvre, « tous les soirs ».
for (const [s, m] of [[2.0, 85], [2.11, 88], [2.23, 93], [6.2, 81], [6.28, 86], [6.36, 90], [6.44, 93], [19.02, 85], [19.1, 90], [19.18, 93]]) bell(s, m, .03, .48);
// Pop-corn quand l'homme au bonnet arrive.
for (let i = 0; i < 9; i++) sound(12.45 + i * .1, .075, .11, noise() * .42, t => Math.sin(tau * ((310 + 37 * i) * t + 2480 * t * t)) * Math.exp(-43 * t));
// Touches du téléphone sur chaque groupe du numéro.
for (const s of [22.34, 23.84, 25.1]) sound(s, .05, .05, .3, t => (Math.sin(5200 * t) + .5 * noise()) * Math.exp(-80 * t));
// Message envoyé.
sound(25.95, .32, .06, .3, t => Math.sin(tau * (620 * t + 900 * t * t)) * Math.exp(-11 * t));

// ---------- Sortie ----------
const pcm = Buffer.alloc(length * 4);
for (let i = 0; i < length; i++) {
  const t = i / sr;
  if (i > 13981) { left[i] += .15 * right[i - 13981]; right[i] += .16 * left[i - 10700]; }
  const envelope = Math.min(1, (DUREE - t) / .7) * (.82 + .36 * Math.min(1, Math.max(0, (t - 30.8) * 4)));
  pcm.writeInt16LE(31500 * Math.tanh(left[i] * envelope), i * 4);
  pcm.writeInt16LE(31500 * Math.tanh(right[i] * envelope), i * 4 + 2);
}
const ff = '.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe';
mkdirSync('.cache/tous-les-soirs', {recursive: true});
writeFileSync('.cache/tous-les-soirs/musique.pcm', pcm);
const musique = 'studio/public/tous-les-soirs/musique.wav';
execFileSync(ff, ['-v', 'error', '-y', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', '.cache/tous-les-soirs/musique.pcm', musique]);
const graph = [
  `[0:a]highpass=f=73,acompressor=threshold=0.145:ratio=2.6:attack=5:release=80,volume=7.5dB,adelay=${VOIX_DECALAGE * 1000},apad=whole_dur=${DUREE},pan=stereo|FL=c0|FR=c0,asplit=2[sc][voice]`,
  '[1:a]volume=0.79[bed]',
  '[bed][sc]sidechaincompress=threshold=0.029:ratio=2.6:attack=15:release=340:link=average:makeup=1[duck]',
  `[voice][duck]amix=inputs=2:normalize=0,alimiter=limit=0.76:level=false:latency=1,atrim=duration=${DUREE}[mix]`].join(';');
execFileSync(ff, ['-v', 'error', '-y', '-i', 'studio/public/tous-les-soirs/audio.mp3', '-i', musique, '-filter_complex', graph, '-map', '[mix]', '-ar', '44100', 'studio/public/tous-les-soirs/mix.wav']);
console.log('Écrit : ' + musique + ' et studio/public/tous-les-soirs/mix.wav');
