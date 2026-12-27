import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const captions = JSON.parse(readFileSync('studio/src/films/noel/captions.json','utf8'));
const dest='studio/out/noel/Noel-Netflix';
const srtTime=ms=>new Date(ms).toISOString().slice(11,23).replace('.',',');
const srt=captions.map(({text,startMs,endMs},i)=>[
 i+1, srtTime(startMs)+' --> '+srtTime(endMs), text
].join('\n')).join('\n\n');
writeFileSync(dest+'.fr.srt',srt+'\n');
const at=ms=>srtTime(ms).slice(1,-1).replace(',','.');
const ass=`[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Bas,Segoe UI,58,&H00EFFFFF,&H00FFFFFF,&H20050220,&H20050220,-1,0,0,0,100,100,0,0,3,11,0,2,60,60,55,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`+captions.map(({text,startMs,endMs})=>'Dialogue: 0,'+at(startMs)+','+at(endMs)+',Bas,,0,0,0,,'+text).join('\n');
writeFileSync(dest+'.fr.ass',ass+'\n');
if(!process.argv.includes('--text-only')){
 const ff='.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe';
 execFileSync(ff,['-hide_banner','-loglevel','error','-y','-threads','2','-i',dest+'.mp4','-vf','ass='+dest+'.fr.ass','-c:v','libx264','-threads','3','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',dest+'-Sous-titres.mp4'],{stdio:'inherit'});
}
