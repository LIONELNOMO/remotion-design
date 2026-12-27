import {createCanvas,loadImage} from '../.tools/node_modules/@napi-rs/canvas/index.js';
import {draw,duration,atlases,cuts} from '../studio/src/films/noel/draw.ts';
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import {once} from 'node:events';
const images=await Promise.all(atlases.map(p=>loadImage('studio/public/noel/'+p+'.png')));
const dest='studio/out/noel/';
fs.mkdirSync(dest,{recursive:true});
const canvas=createCanvas(1920,1080),c=canvas.getContext('2d');
c.scale(1.5,1.5);
function sheet(inds,name,cols,w){
 const h=w*9/16;
 const can=createCanvas(w*cols,h*Math.ceil(inds.length/cols)),ctx=can.getContext('2d');
 inds.forEach((f,j)=>{
   ctx.save();ctx.translate((j%cols)*w,Math.floor(j/cols)*h);ctx.scale(w/1280,w/1280);
   ctx.beginPath();ctx.rect(0,0,1280,720);ctx.clip();draw(ctx,images,f);ctx.restore();
 });
 fs.writeFileSync(dest+name+'.jpg',can.toBuffer('image/jpeg',95));
}
if(process.argv.includes('--test')){
 sheet([18,92,170,264,323,377,425,451,525,573,589,614,686,747,818,933],'Montage',4,480);
 sheet([100,255,417,530,674,886],'Plans',2,640);
 sheet(cuts.slice(1,-1).flatMap(n=>[-9,-4,0,4,9].map(m=>n+m)),'Raccords',5,272);
}else{
 const ff=spawn('.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe',
 ['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-framerate','30','-i','pipe:0','-i','studio/public/noel/mix.wav',
 '-c:v','libx264','-crf','16','-preset','veryfast','-threads','3','-vf','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:a','aac','-b:a','224k','-movflags','+faststart',dest+'Noel-Netflix.mp4'],{stdio:['pipe','inherit','inherit']});
 const finished=once(ff,'close');
 for(let f=0;f<duration;f++){
  draw(c,images,f);
  await new Promise((yes,no)=>ff.stdin.write(canvas.data(),e=>e?no(e):yes()));
  if(f%120===0)console.log(f+' / '+duration)
 }
 ff.stdin.end();process.exitCode=(await finished)[0];
}
