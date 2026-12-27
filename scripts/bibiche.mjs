import {createCanvas,loadImage} from '../.tools/node_modules/@napi-rs/canvas/index.js';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
import {draw,cues} from '../studio/src/films/bibiche/draw.ts';
const img=await Promise.all(['menu','details','chef'].map(p=>loadImage('studio/public/bibiche/'+p+'.png')));
const dest='studio/out/bibiche/voix/';
fs.mkdirSync(dest,{recursive:true});
const stamp=f=>new Date(f/30*1000).toISOString().slice(11,23).replace('.',',');
fs.writeFileSync(dest+'Bibiche-Spicies.srt',cues.map(([from,to,s],i)=>(i+1)+'\n'+stamp(from)+' --> '+stamp(to)+'\n'+s+'\n').join('\n'));
if(process.argv.includes('--test')){
 const can=createCanvas(1280,1080),ctx=can.getContext('2d');
 [32,164,226,304,385,520].forEach((f,i)=>{ctx.save();ctx.translate(i%2*640,Math.floor(i/2)*360);ctx.scale(.5,.5);ctx.beginPath();ctx.rect(0,0,1280,720);ctx.clip();draw(ctx,img,f);ctx.restore()});
 fs.writeFileSync(dest+'plans.jpg',can.toBuffer('image/jpeg',93));
}else{
const canvas=createCanvas(1920,1080),c=canvas.getContext('2d');c.scale(1.5,1.5);
const ff=spawn('.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-framerate','30','-i','pipe:0','-i','studio/public/bibiche/mix-jessica.wav','-c:v','libx264','-crf','17','-preset','veryfast','-threads','3','-vf','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart',dest+'Bibiche-Spicies.mp4'],{stdio:['pipe','inherit','inherit']});
const finished=once(ff,'close');
for(let f=0;f<600;f++){
 draw(c,img,f);
 await new Promise((yes,no)=>ff.stdin.write(canvas.data(),e=>e?no(e):yes()));
 if(f%90===0) console.log(f);
}
ff.stdin.end();process.exitCode=(await finished)[0];
}
