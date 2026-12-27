import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';

const root = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.resolve(root, '../../..', '.agents/skills/reanimate/scripts/package.json'));
const {chromium} = require('playwright');
const data = (name, mime = 'image/png') => `data:${mime};base64,${fs.readFileSync(path.join(root, 'assets', name)).toString('base64')}`;

const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=1080">
<title>Ascensia Digital — Site web à 85 000 FCFA</title>
<style>
@font-face{font-family:Display;src:url('${data('BigShoulders-Bold.ttf','font/ttf')}');font-weight:700}
@font-face{font-family:Outfit;src:url('${data('Outfit-Bold.ttf','font/ttf')}');font-weight:700}
@font-face{font-family:Work;src:url('${data('WorkSans-Regular.ttf','font/ttf')}')}
:root{--cacao:#38251F;--terre:#C75C3C;--ivoire:#F7EEE6;--argile:#EAC8B7;--brun:#70463A}
*{box-sizing:border-box}html,body{margin:0;padding:0;width:1080px;height:1350px;background:var(--ivoire);color:var(--cacao)}
body{font-family:Work,sans-serif}.poster{position:relative;width:1080px;height:1350px;overflow:hidden;isolation:isolate}
h1,p{margin:0}.brand{position:absolute;top:35px;left:305px;width:470px;height:137px;object-fit:contain;z-index:4}
.photo{position:absolute;left:-72px;top:166px;width:790px;height:auto;z-index:1}
.offer{position:absolute;left:624px;top:257px;width:400px;z-index:2}
.offer h1{font:700 65px/1 Display,sans-serif;background:var(--cacao);color:var(--ivoire);padding:15px 19px 19px;width:383px}
.premium{display:inline-block;background:var(--argile);font:700 46px/1 Outfit,sans-serif;padding:14px 23px 18px;transform:rotate(-3deg);margin:7px 0 29px 3px}
.price{background:var(--terre);color:#fff9f2;padding:17px 22px 19px;transform:rotate(-1deg);width:397px}
.amount{font:700 130px/1 Display,sans-serif;letter-spacing:-1px;white-space:nowrap}
.currency{font:700 57px/1 Display,sans-serif;margin-top:7px}
.included{margin-top:27px}.year{font:700 66px/1 Display,sans-serif;display:inline-block;border-bottom:6px solid var(--terre);margin-bottom:12px;padding-bottom:6px}
.hosting{font:700 43px/1.07 Display,sans-serif;letter-spacing:.4px;background:var(--cacao);color:var(--ivoire);padding:13px 17px 16px;transform:rotate(-2deg)}
.domain{font:700 30px/1.18 Outfit,sans-serif;margin-top:24px;padding:17px 18px 19px;background:var(--argile);transform:rotate(1deg)}
.plus{color:#A34228}.footer{position:absolute;bottom:0;left:0;right:0;height:231px;background:var(--ivoire);z-index:3;text-align:center;padding:27px 30px 20px}
.footer:before{content:'';position:absolute;top:0;left:65px;right:65px;height:3px;background:var(--terre)}
.cta{font-size:28px;line-height:1.2}.phone{font:700 46px/1.2 Outfit,sans-serif;margin:7px 0 17px}.phone span{color:#A34228}
.links{display:flex;justify-content:center;gap:27px;align-items:center;font-size:25px}.site{font:700 27px/1 Outfit,sans-serif}
.divider{height:25px;width:2px;background:var(--terre)}.footnote{font-size:20px;margin-top:15px;color:var(--brun)}
</style></head><body><main class="poster">
<img class="brand" src="${data('logo.png')}" alt="Ascensia Digital, terre cuite et cacao">
<img class="photo" src="${data('portrait-telephone.png')}" alt="Portrait illustratif au téléphone">
<section class="offer"><h1>UN SITE WEB</h1><p class="premium">PREMIUM ?</p>
<div class="price"><p class="amount">85 000</p><p class="currency">FCFA</p></div>
<div class="included"><p class="year">1 AN</p><p class="hosting">D’HÉBERGEMENT<br>OFFERT</p><p class="domain"><span class="plus">+</span> Nom de domaine<br>inclus</p></div></section>
<footer class="footer"><p class="cta">Écrivez-nous sur WhatsApp</p><p class="phone"><span>+237</span> 699 598 514</p>
<div class="links"><p class="site">ascensia-digital.online</p><span class="divider"></span><p>direction@ascensia-digital.online</p></div>
<p class="footnote">Ascensia Digital · Yaoundé, Cameroun</p></footer>
</main></body></html>`;

const htmlPath = path.join(root, 'affiche-editable.html');
fs.writeFileSync(htmlPath, html);
const mode = process.argv[2] || 'preview';
const browser = await chromium.launch({headless:true, executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try {
  const page = await browser.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:mode==='final' ? 3072/1080 : 1});
  await page.goto(pathToFileURL(htmlPath).href);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => Promise.all([...document.images].map(im=>im.decode())));
  const checks = await page.evaluate(() => [...document.querySelectorAll('h1,p')].map(el=>{
    const r=el.getBoundingClientRect();
    return {text:el.innerText,outside:r.left<0||r.top<0||r.right>1080||r.bottom>1350,overflow:el.scrollWidth>el.clientWidth+2};
  }));
  const output=path.join(root,'exports',mode==='final'?'ascensia-site-web-85000-terre-cuite-UHD.png':'apercu.png');
  await page.screenshot({path:output});
  const png=fs.readFileSync(output);
  console.log(JSON.stringify({output,width:png.readUInt32BE(16),height:png.readUInt32BE(20),issues:checks.filter(c=>c.outside||c.overflow)},null,2));
  fs.writeFileSync(path.join(root,`verification-${mode}.json`),JSON.stringify(checks,null,2));
} finally { await browser.close(); }
