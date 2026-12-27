// Les changements d’environnement s’appliquent uniquement au processus lancé.
import {existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {dirname, join, delimiter} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const studio = join(root, 'studio');
const kit = join(root, '.agents', 'skills');
const tools = join(root, '.tools');
const ffmpeg = join(tools, 'ffmpeg-7.1.1-full_build-shared', 'bin');
const bun = join(tools, 'node_modules', '@oven', 'bun-windows-x64', 'bin');
const python = join(root, '.venv', 'Scripts');
const cache = join(root, '.cache');
const cli = join(studio, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
const chrome = [
  process.env.CHROME_PATH,
  join(process.env.ProgramFiles || 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  join(process.env.LOCALAPPDATA || root, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find(p => p && existsSync(p));
const blender = [
  process.env.BLENDER_EXE,
  join(process.env.ProgramFiles || 'C:\\Program Files', 'Blender Foundation', 'Blender 5.3', 'blender.exe'),
].find(p => p && existsSync(p));
const blenderRunner = join(root, '.claude', 'skills', 'blender-core', 'scripts', 'run_in_blender.py');

process.env.PATH = [python, ffmpeg, bun, process.env.PATH].join(delimiter);
process.env.FFMPEG_PATH = join(ffmpeg, 'ffmpeg.exe');
process.env.CINETIC_CONCURRENCY ??= '1';
process.env.PYTHONUTF8 = '1';
process.env.PYANNOTE_METRICS_ENABLED = '0';
process.env.HF_HUB_DISABLE_TELEMETRY = '1';
process.env.HF_HOME = join(cache, 'huggingface');
process.env.TORCH_HOME = join(cache, 'torch');
process.env.NLTK_DATA = join(cache, 'nltk');
process.env.HF_HUB_DOWNLOAD_TIMEOUT = '120';
if (chrome) {
  process.env.CHROME_PATH = chrome;
  process.env.CINETIC_BROWSER ??= chrome;
}

function run(program, args, cwd = root) {
  const result = spawnSync(program, args, {cwd, stdio: 'inherit', windowsHide: true});
  if (result.error) console.error(result.error.message);
  process.exitCode = result.status ?? 1;
}

const [task, ...args] = process.argv.slice(2);
if (task === 'voix' || task === 'python') {
  process.env.PYTHONPATH = [join(root, 'scripts', 'windows'), process.env.PYTHONPATH].filter(Boolean).join(delimiter);
}
switch (task) {
  case 'studio':
    run(process.execPath, [cli, 'studio', 'src/index.ts', ...args], studio);
    break;
  case 'cinetic':
    run(process.execPath, ['scripts/frames.mjs', ...args], studio);
    break;
  case 'reanimate': {
    const [script, ...params] = args;
    if (!['capture', 'compare', 'easing', 'frames', 'sheet', 'gl'].includes(script)) {
      throw new Error('Choisir capture, compare, easing, frames, sheet ou gl.');
    }
    run(join(bun, 'bun.exe'), [join(kit, 'reanimate', 'scripts', script + '.ts'), ...params]);
    break;
  }
  case 'look':
    run(join(python, 'python.exe'), [join(kit, 'motionmaxxing', 'scripts', 'look.py'), ...args]);
    break;
  case 'rythme':
    run(join(python, 'python.exe'), ['scripts/rythme.py', ...args]);
    break;
  case 'voix':
    run(join(python, 'whisperx.exe'), ['--device', 'cpu', '--compute_type', 'int8',
      '--model', 'tiny', '--language', 'fr', '--threads', '2', '--batch_size', '2',
      '--model_dir', join(cache, 'models'), '--output_dir', 'studio/out/voix', '--output_format', 'all', ...args]);
    break;
  case 'python':
    run(join(python, 'python.exe'), args);
    break;
  case 'son':
    // earshot : bruitages calculés sur le CPU, sans clé ni envoi en ligne.
    run(join(python, 'earshot.exe'), args);
    break;
  case 'parle':
    // Voix off ElevenLabs : clé lue dans .env, consomme des crédits.
    run(process.execPath, ['scripts/parle.mjs', ...args]);
    break;
  case 'qa':
    // video-director : contrôle d’un MP4 (images, mouvement, sonie).
    run(join(python, 'python.exe'), [join(root, '.claude', 'skills', 'video-director', 'scripts', 'qa_video.py'), ...args]);
    break;
  case 'blender':
    // Outils sans interface des skills blender-* (Blender en arrière-plan).
    if (!blender) throw new Error('Blender introuvable : définir BLENDER_EXE.');
    process.env.BLENDER_EXE = blender;
    run(join(python, 'python.exe'), [blenderRunner, ...args]);
    break;
  default:
    console.log('node sg.mjs studio | cinetic | reanimate | look | rythme | voix | python | son | parle | qa | blender');
    if (task) process.exitCode = 1;
}
