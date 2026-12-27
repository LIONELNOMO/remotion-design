import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {root,specs} from './design.mjs';
const require=createRequire(path.resolve(root,'../../..','.agents/skills/reanimate/scripts/package.json'));
const {chromium}=require('playwright');
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--allow-file-access-from-files']});
const mode=process.argv[2]||'preview';
const selection=process.argv.slice(3);
const report=[];
try {
 for(const s of specs.filter(s=>selection.length===0||selection.includes(s.name))){
  const scale=mode==='final'?s.outW/s.w:1;
  const context=await browser.newContext({viewport:{width:s.w,height:s.h},deviceScaleFactor:scale});
  const page=await context.newPage();
  await page.goto(pathToFileURL(path.join(root,'sources',s.name+'.html')).href);
  await page.evaluate(()=>document.fonts.ready);
  await page.evaluate(async()=>{await Promise.all([...document.images].map(im=>im.decode()));});
  const checks=await page.evaluate(()=>{
   const board=document.querySelector('.canvas').getBoundingClientRect();
   const images=[...document.images].map(im=>({alt:im.alt,loaded:im.complete&&im.naturalWidth>0,native:[im.naturalWidth,im.naturalHeight]}));
   const text=[...document.querySelectorAll('h1,h2,h3,p,small,.contact span')].filter(el=>!el.closest('.symbol-crop')).map(el=>{
    const r=el.getBoundingClientRect();
    const covered=[r.top+2,r.bottom-2].some(y=>{const hit=document.elementFromPoint(r.left+r.width/2,y);return hit&&!el.contains(hit)&&!hit.contains(el);});
    return {text:el.innerText,rect:[r.x,r.y,r.width,r.height],size:parseFloat(getComputedStyle(el).fontSize),outside:r.left<board.left-1||r.top<board.top-1||r.right>board.right+1||r.bottom>board.bottom+1,overflow:el.scrollWidth>el.clientWidth+2,covered};
   });
   return {images,text,body:[document.body.scrollWidth,document.body.scrollHeight]};
  });
  const dir=mode==='final'?'exports':'review';
  fs.mkdirSync(path.join(root,dir),{recursive:true});
  const imagePath=path.join(root,dir,s.name+(mode==='final'?'-UHD':'-preview')+'.png');
  await page.screenshot({path:imagePath,animations:'disabled'});
  if(mode==='final'){
   await page.pdf({path:path.join(root,'review',s.name+'-source.pdf'),width:s.w+'px',height:s.h+'px',printBackground:true,margin:{top:0,bottom:0,left:0,right:0},pageRanges:'1'});
  }
  const png=fs.readFileSync(imagePath);
  const actual=[png.readUInt32BE(16),png.readUInt32BE(20)];
  report.push({name:s.name,mode,actual,...checks});
  console.log(JSON.stringify({name:s.name,actual,missing:checks.images.filter(x=>!x.loaded).length,textIssues:checks.text.filter(x=>x.outside||x.overflow||x.covered)}));
  await context.close();
 }
}finally{await browser.close();}
fs.writeFileSync(path.join(root,'review',`verification-${mode}.json`),JSON.stringify(report,null,2));
