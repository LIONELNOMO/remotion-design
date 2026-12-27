import {execFileSync} from 'node:child_process';
import './bibiche-audio.mjs';
const dir='studio/public/bibiche/';
const filtre=[
  '[0:a]highpass=f=75,acompressor=threshold=0.135:ratio=2.8:attack=6:release=90,volume=9dB,adelay=500,apad=whole_dur=20[v]',
  "[1:a]volume='0.26+0.36*max(0,1-t/0.52)+0.56*clip((t-17.26)/0.64,0,1)':eval=frame[m]",
  '[v][m]amix=inputs=2:normalize=0,alimiter=limit=0.78:level=false:latency=1,atrim=duration=20[out]'
].join(';');
execFileSync('.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe',['-v','error','-y','-i','references/Jessica.mp3','-i',dir+'groove-voix.wav','-filter_complex',filtre,'-map','[out]','-ar','44100',dir+'mix-jessica.wav']);
