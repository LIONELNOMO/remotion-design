import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';

const root = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.resolve(root, '../../..', '.agents/skills/reanimate/scripts/package.json'));
const {chromium} = require('playwright');
const final = process.argv[2] === 'final';
const output = path.join(root, final ? 'exports' : 'previews');
fs.mkdirSync(output, {recursive:true});
const formats = [
  {id:'portrait', name:'01-flyer-portrait', width:1080, height:1440, scale:8/3, mm:[210,280]},
  {id:'square', name:'02-flyer-carre', width:1080, height:1080, scale:32/9, mm:[210,210]},
  {id:'card', name:'03-carte-verso', width:1080, height:600, scale:4, mm:[90,50]},
  {id:'contact', name:'04-carte-recto', width:1080, height:600, scale:4, mm:[90,50]},
];
const browser = await chromium.launch({
  headless:true,
  executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
try {
  for (const f of formats) {
    const page = await browser.newPage({
      viewport:{width:f.width,height:f.height},
      deviceScaleFactor:final ? f.scale : 1,
    });
    const url = pathToFileURL(path.join(root,'index.html'));
    url.searchParams.set('format',f.id);
    await page.goto(url.href);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].filter(i => i.getClientRects().length).map(i => i.decode()));
    });
    const issues = await page.evaluate(() => {
      const sheet = document.querySelector('.sheet[ data-format="' + document.body.dataset.format + '"]');
      const bounds = sheet.getBoundingClientRect();
      return [...sheet.querySelectorAll('h1,h2,p,strong,.contact')].map(el => {
        const r=el.getBoundingClientRect();
        return {text:el.innerText, outside:r.left<bounds.left-1 || r.top<bounds.top-1 || r.right>bounds.right+1 || r.bottom>bounds.bottom+1, overflow:el.scrollWidth>el.clientWidth+2};
      }).filter(x => x.outside || x.overflow);
    });
    await page.screenshot({path:path.join(output,f.name+'.png')});
    if (final) {
      const raw=path.join(output,f.name+'.tmp.pdf');
      await page.pdf({path:raw,width:f.width+'px',height:f.height+'px',printBackground:true,
        margin:{top:0,right:0,bottom:0,left:0},pageRanges:'1'});
      execFileSync('python',[path.join(root,'resize-pdf.py'),raw,path.join(output,f.name+'.pdf'),...f.mm.map(String)]);
      fs.unlinkSync(raw);
    }
    console.log(JSON.stringify({format:f.id,issues}));
    await page.close();
  }
} finally {
  await browser.close();
}
