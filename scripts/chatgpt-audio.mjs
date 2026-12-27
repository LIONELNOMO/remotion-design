// « Gratuit ou Pro » · musique originale et bruitages calés sur la voix du client (spot ChatGPT Pro).
// 0 à 5,4 s : la nuit de la version gratuite (tic-tac, nappe étouffée, « bof »). Au balayage menthe, le groove démarre
// (120 BPM, marimba, basse, kick, clap, shaker). Tout est synthétisé ici, sans échantillon extérieur.
// Lancer depuis la racine Streamgates : node scripts/chatgpt-audio.mjs
import {mkdirSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

const DUREE = 34.5;          // secondes, comme la composition
const VOIX_DECALAGE = 0.3;   // la voix démarre 0,3 s après le début du film
const GROOVE = 5.42;         // premier temps du groove : le balayage menthe
const BEAT = 0.5;            // 120 BPM
const FIN_GROOVE = 32.1;     // dernier accord

const sr = 44100, length = Math.round(sr * DUREE), left = new Float32Array(length), right = new Float32Array(length);
let seed = 424242;
const noise = () => ((seed = seed * 16807 % 2147483647) / 1073741824 - 1);
const tau = 2 * Math.PI, pitch = m => 440 * 2 ** ((m - 69) / 12);

function sound(start, d, v, pan, fn) {
  const off = Math.round(start * sr), l = v * Math.sqrt(1 - pan), r = v * Math.sqrt(1 + pan);
  for (let k = 0; k < d * sr && k + off < length; k++) {
    const t = k / sr; const p = fn(t) * Math.min(1, t * 900, (d - t) * 40);
    if (off + k >= 0) { left[off + k] += p * l; right[off + k] += p * r; }
  }
}
const marimba = (s, m, g, pan = 0) => {
  const w = tau * pitch(m);
  sound(s, 0.9, g, pan, t => Math.exp(-6.5 * t) * (Math.sin(w * t) + 0.32 * Math.exp(-14 * t) * Math.sin(4 * w * t) + 0.12 * Math.sin(2 * w * t)));
};
const bass = (s, m, g, d = 0.42) => {
  const w = tau * pitch(m);
  sound(s, d, g, 0, t => Math.min(1, t * 200) * Math.exp(-3.2 * t) * (Math.sin(w * t) + 0.28 * Math.sin(2 * w * t) + 0.1 * Math.sin(3 * w * t)));
};
const kick = (s, g = 0.34) => sound(s, 0.32, g, 0, t => Math.sin(tau * (44 * t + 9.5 * (1 - Math.exp(-28 * t)))) * Math.exp(-9 * t));
const clap = (s, g = 0.11) => {
  for (const [dt, a] of [[0, 1], [0.011, 0.7], [0.023, 0.85]]) {
    let lp = 0;
    sound(s + dt, 0.16, g * a, 0.08, t => { const n = noise(); lp = 0.55 * lp + 0.45 * n; return (n - lp) * Math.exp(-32 * t); });
  }
};
const shaker = (s, g = 0.03, pan = 0.3) => { let last = 0; sound(s, 0.07, g, pan, t => { const n = noise(), a = n - last; last = n; return a * Math.exp(-60 * t); }); };
const whoosh = (s, d = 0.5, g = 0.16, pan = 0) => {
  let a = 0, b = 0;
  sound(s - d * 0.55, d, g, pan, t => { a = 0.9 * a + 0.1 * noise(); b = 0.97 * b + 0.03 * a; return (a - b) * Math.sin((t / d) * Math.PI) ** 2; });
};
const impact = (s, g = 0.24) => {
  sound(s, 0.7, g, 0, t => Math.sin(tau * (40 * t + 0.95 * (1 - Math.exp(-40 * t)))) * Math.exp(-6 * t));
  let a = 0; sound(s, 0.35, g * 0.35, 0, t => { a = 0.6 * a + 0.4 * noise(); return a * Math.exp(-14 * t); });
};
const tinkle = (s, notes, g = 0.035) => notes.forEach((m, i) => marimba(s + i * 0.06, m, g, (i % 2 ? 0.4 : -0.4)));

// ---------- 0 à 5,4 s : la nuit de la version gratuite ----------
// Nappe étouffée en ré mineur, très basse.
for (const m of [50, 53, 57]) {
  const w = tau * pitch(m);
  sound(0, GROOVE + 0.2, 0.03, (m - 53) * 0.05, t => Math.min(1, t * 1.5) * Math.min(1, (GROOVE + 0.2 - t) * 4) * (Math.sin(w * t + 0.2 * Math.sin(3 * t)) + 0.2 * Math.sin(2 * w * t)));
}
// Tic-tac de la montre, toutes les demi-secondes.
for (let s = 0.25, i = 0; s < GROOVE - 0.1; s += BEAT, i++) {
  const f = i % 2 ? 2900 : 3600;
  sound(s, 0.03, 0.045, i % 2 ? 0.25 : -0.25, t => Math.sin(tau * f * t) * Math.exp(-180 * t));
}
// Les lignes de texte qui s'écrivent lentement sur la copie (clavier fatigué).
for (const s of [0.75, 1.05, 1.5, 1.8, 2.3, 2.62, 3.1, 3.45]) sound(s, 0.035, 0.035, 0.35, t => (noise() * 0.6 + Math.sin(tau * 1900 * t)) * Math.exp(-120 * t));
// Feutre rouge qui écrit « Peut mieux faire » (sur « médiocre »).
for (let i = 0; i < 6; i++) {
  let lp = 0;
  sound(4.22 + i * 0.11, 0.09, 0.05, 0.3, t => { lp = 0.8 * lp + 0.2 * noise(); return lp * Math.sin(tau * (7 + i) * t * 40) * Math.exp(-14 * t); });
}
// « Bof » : deux notes de trombone qui descendent.
for (const [s, m, d] of [[4.45, 51, 0.28], [4.75, 49, 0.55]]) {
  const w = tau * pitch(m);
  sound(s, d, 0.06, 0, t => {
    const vib = 1 + 0.012 * Math.sin(tau * 5.5 * t) * Math.min(1, t * 4);
    let x = 0; for (let h = 1; h <= 7; h++) x += Math.sin(w * vib * h * t) / (h * 1.4);
    return x * Math.min(1, t * 18) * Math.min(1, (d - t) * 9);
  });
}

// ---------- Groove à partir du balayage ----------
const ACCORDS = [
  {basse: 41, notes: [65, 69, 72]},  // fa
  {basse: 38, notes: [62, 65, 69]},  // ré mineur
  {basse: 46, notes: [62, 65, 70]},  // si bémol
  {basse: 36, notes: [64, 67, 72]},  // do
];
const silence = [[21.18, 21.46]]; // respiration avant le second prix
const coupe = s => silence.some(([a, b]) => s >= a && s < b);
for (let beat = 0; GROOVE + beat * BEAT < FIN_GROOVE; beat++) {
  const s = GROOVE + beat * BEAT;
  const bar = Math.floor(beat / 4), dans = beat % 4;
  const acc = ACCORDS[bar % 4];
  if (coupe(s)) continue;
  kick(s, dans === 0 ? 0.36 : 0.3);
  if (dans === 1 || dans === 3) clap(s);
  shaker(s + BEAT / 2, 0.034, 0.3);
  shaker(s + BEAT / 4, 0.016, -0.3);
  shaker(s + (3 * BEAT) / 4, 0.016, -0.3);
  if (dans === 0) bass(s, acc.basse, 0.2, 0.6);
  if (dans === 1) bass(s + BEAT / 2, acc.basse + 12, 0.12, 0.24);
  if (dans === 2) bass(s, acc.basse + 7, 0.14, 0.3);
  // Marimba : 1, 1¾, 2½, 3½ du motif afro.
  const motif = {0: [0, 0.75], 1: [0.5], 2: [], 3: [0.5]}[dans];
  motif.forEach((o, i) => acc.notes.forEach((m, j) => marimba(s + o * BEAT + j * 0.008, m + (i === 1 && j === 2 ? 12 : 0), 0.028, (j - 1) * 0.35)));
}
// Dernier accord, tenu jusqu'à la fin.
kick(FIN_GROOVE, 0.38);
[53, 65, 69, 72, 77].forEach((m, j) => {
  const w = tau * pitch(m);
  sound(FIN_GROOVE, DUREE - FIN_GROOVE, 0.045, (j - 2) * 0.2, t => Math.exp(-0.9 * t) * (Math.sin(w * t) + 0.3 * Math.exp(-6 * t) * Math.sin(4 * w * t)));
});
bass(FIN_GROOVE, 29, 0.22, 2);

// ---------- Bruitages (secondes du film) ----------
// Balayages menthe et poussées de plans.
for (const s of [5.42, 10.53, 13.64, 16.43, 19.7, 28.85]) whoosh(s + 0.22, 0.55, 0.2, -0.1);
for (const s of [9.4, 12.28, 15.4, 18.52, 21.33, 23.75]) whoosh(s + 0.17, 0.4, 0.11, 0.2);
// « ChatGPT Pro » tapé lettre par lettre, deux fois.
for (const t0 of [5.78, 29.05]) for (let i = 0; i < 11; i++) if (i !== 7) sound(t0 + i * 0.055, 0.03, 0.05, 0.2, t => (noise() * 0.5 + Math.sin(tau * 2400 * t)) * Math.exp(-150 * t));
// Impacts sur « deux mille » (deux fois).
impact(6.98); impact(21.46);
tinkle(7.0, [84, 88, 91]); tinkle(21.5, [84, 88, 91, 96]);
// Réponses : un tintement à chaque après.
for (const s of [10.6, 13.7, 16.5, 19.75]) tinkle(s, [79, 84]);
// « Excellent ! » au feutre sur l'exposé.
for (let i = 0; i < 4; i++) { let lp = 0; sound(11.25 + i * 0.1, 0.08, 0.045, 0.3, t => { lp = 0.8 * lp + 0.2 * noise(); return lp * Math.exp(-14 * t); }); }
// Sonnerie de téléphone pour le CV.
for (const s of [16.9, 17.35]) sound(s, 0.32, 0.05, -0.3, t => (Math.sign(Math.sin(tau * 1320 * t)) * 0.3 + Math.sin(tau * 1760 * t)) * (Math.sin(tau * 22 * t) > 0 ? 1 : 0.2) * Math.exp(-1.5 * t));
// Notifications de commandes pour la commerçante.
for (const s of [20.1, 20.45, 20.8]) { marimba(s, 88, 0.05, 0.3); marimba(s + 0.07, 93, 0.04, 0.3); }
// Touches du téléphone sur chaque groupe du numéro, puis message envoyé.
for (const s of [24.95, 26.13, 27.6]) for (let i = 0; i < 3; i++) sound(s + i * 0.07, 0.04, 0.045, 0.3, t => (Math.sin(5200 * t) + 0.5 * noise()) * Math.exp(-90 * t));
sound(28.2, 0.32, 0.06, 0.3, t => Math.sin(tau * (620 * t + 900 * t * t)) * Math.exp(-11 * t));
// Curseur final sur « pro ».
tinkle(32.1, [91, 96]);

// ---------- Sortie ----------
const pcm = Buffer.alloc(length * 4);
for (let i = 0; i < length; i++) {
  const t = i / sr;
  if (i > 9000) { left[i] += 0.12 * right[i - 9000]; right[i] += 0.12 * left[i - 7100]; }
  const env = Math.min(1, (DUREE - t) / 0.6);
  pcm.writeInt16LE(Math.round(31000 * Math.tanh(left[i] * env)), i * 4);
  pcm.writeInt16LE(Math.round(31000 * Math.tanh(right[i] * env)), i * 4 + 2);
}
const ff = '.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe';
mkdirSync('.cache/chatgpt', {recursive: true});
writeFileSync('.cache/chatgpt/musique.pcm', pcm);
const musique = 'studio/public/chatgpt/musique.wav';
execFileSync(ff, ['-v', 'error', '-y', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', '.cache/chatgpt/musique.pcm', musique]);
const graph = [
  `[0:a]highpass=f=75,acompressor=threshold=0.14:ratio=2.6:attack=5:release=80,volume=7dB,adelay=${VOIX_DECALAGE * 1000},apad=whole_dur=${DUREE},pan=stereo|FL=c0|FR=c0,asplit=2[sc][voice]`,
  '[1:a]volume=0.85[bed]',
  '[bed][sc]sidechaincompress=threshold=0.03:ratio=2.8:attack=12:release=320:link=average:makeup=1[duck]',
  `[voice][duck]amix=inputs=2:normalize=0,alimiter=limit=0.8:level=false:latency=1,atrim=duration=${DUREE}[mix]`].join(';');
execFileSync(ff, ['-v', 'error', '-y', '-i', 'studio/public/chatgpt/voix.mp3', '-i', musique, '-filter_complex', graph, '-map', '[mix]', '-ar', '44100', 'studio/public/chatgpt/mix.wav']);
console.log('Écrit : ' + musique + ' et studio/public/chatgpt/mix.wav');
