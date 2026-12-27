import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL,fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const require=createRequire(path.resolve(root,'../../..','.agents/skills/reanimate/scripts/package.json'));
const {chromium}=require('playwright');
const image=n=>`data:image/png;base64,${fs.readFileSync(path.join(root,'review',n+'-preview.png')).toString('base64')}`;
const items=[['flyer-01-geometrique','Flyer 01 — Géométrique',50,166,555],['flyer-02-accompagnement','Flyer 02 — Accompagnement',645,166,465],['flyer-03-solutions','Flyer 03 — Solutions',1145,166,465],['carte-visite-recto','Carte de visite — Recto',645,713,465],['carte-visite-verso','Carte de visite — Verso',1145,713,465]];
const html=`<!doctype html><html lang="fr"><meta charset="UTF-8"><title>Ascensia Digital — Vue d’ensemble</title><style>*{box-sizing:border-box}body{margin:0;width:1660px;height:1070px;background:#e3e9e7;font-family:Arial,sans-serif;color:#102e3d}h1{position:absolute;left:50px;top:35px;font-size:38px;margin:0}p{position:absolute;left:50px;top:91px;font-size:21px;margin:0;color:#426268}figure{position:absolute;margin:0}figcaption{font-size:21px;margin-bottom:18px;font-weight:700}img{display:block;width:100%;box-shadow:0 7px 24px #102e3d18}.note{position:absolute;left:50px;bottom:33px;font-size:20px;color:#49646c}</style><body><h1>Ascensia Digital</h1><p>Trois flyers et une carte de visite recto verso — collection UHD</p>${items.map(([n,label,x,y,w])=>`<figure style="left:${x}px;top:${y}px;width:${w}px"><figcaption>${label}</figcaption><img src="${image(n)}"></figure>`).join('')}<div class="note">Bleu nuit · Turquoise · Yaoundé, Cameroun</div></body></html>`;
const file=path.join(root,'sources','apercu-collection.html');
fs.writeFileSync(file,html);
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{const page=await browser.newPage({viewport:{width:1660,height:1070},deviceScaleFactor:1});await page.goto(pathToFileURL(file).href);await page.evaluate(async()=>Promise.all([...document.images].map(im=>im.decode())));await page.screenshot({path:path.join(root,'exports','apercu-collection.png')});}finally{await browser.close();}
console.log('Aperçu de collection créé.');
