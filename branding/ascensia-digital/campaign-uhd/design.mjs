import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const root = path.dirname(fileURLToPath(import.meta.url));
const asset = (name, mime='image/png') => `data:${mime};base64,${fs.readFileSync(path.join(root,'assets',name)).toString('base64')}`;
const logo = asset('logo.png');
const consultante = asset('consultante.png');
const bureau = asset('entrepreneur-bureau.png');
const entrepreneure = asset('entrepreneure.png');
const font = n => asset(`fonts/${n}.ttf`,'font/ttf');
const colors={navy:'#102e3d',teal:'#11b3a4',paper:'#f4f3ef'};
const fonts=`@font-face{font-family:Outfit;src:url('${font('Outfit-Bold')}');font-weight:700}@font-face{font-family:Outfit;src:url('${font('Outfit-Regular')}');font-weight:400}@font-face{font-family:Work;src:url('${font('WorkSans-Regular')}');font-weight:400}@font-face{font-family:Work;src:url('${font('WorkSans-Bold')}');font-weight:700}`;
const iconPaths={
 megaphone:'<path d="M4 10h5l12-6v16L9 14H4z"/><path d="m8 14 2 8h4l-3-7M24 8l3-2m-3 7h4m-4 5 3 2"/>',
 digital:'<rect x="3" y="4" width="22" height="17" rx="2"/><path d="M10 26h9m-5-5v5M7 9l3 3-3 3m6 0h7"/>',
 growth:'<path d="M5 25V5m0 20h23M9 19l6-6 5 3 8-10m-7 0h7v7"/>',
 learn:'<path d="m2 11 14-7 14 7-14 7zM7 14v8c6 5 12 5 18 0v-8m5-3v12"/>',
 phone:'<path d="M10 4 5 6c-3 8 10 21 18 20l3-6-6-4-3 3c-4-2-6-4-8-8l3-2z"/>',
 mail:'<rect x="3" y="6" width="26" height="20" rx="3"/><path d="m4 8 12 10L28 8"/>',
 pin:'<path d="M16 29S5 18 5 12a11 11 0 0 1 22 0c0 6-11 17-11 17Z"/><circle cx="16" cy="12" r="4"/>',
 globe:'<circle cx="16" cy="16" r="13"/><ellipse cx="16" cy="16" rx="6" ry="13"/><path d="M3 16h26M6 8h20M6 24h20"/>',
 check:'<path d="m6 16 6 6L27 7"/>',
 arrow:'<path d="M4 16h23M18 7l9 9-9 9"/>'
};
const icon=(name,cls='')=>`<svg class="icon ${cls}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`;
const logoImg=(cls='')=>`<img class="brand-logo ${cls}" src="${logo}" alt="Ascensia Digital">`;
const services=[
 ['megaphone','Visibilité & publicité','Affiches, réseaux sociaux,<br>publicités et suivi WhatsApp.'],
 ['digital','Sites, applis & logiciels','Web, mobile, stocks, ventes<br>et gestion financière.'],
 ['growth','Masterclass business','E-commerce, marketing<br>et développement des ventes.'],
 ['learn','Formations TIC sur mesure','Pour vous et vos employés :<br>Word, Excel, Publisher, Sage,<br>affiches et programmation web.']
];
const rows=(cls='')=>`<div class="services ${cls}">${services.map(([i,t,d])=>`<div class="service"><span class="service-icon">${icon(i)}</span><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div>`;
const contact=(cls='')=>`<div class="contact ${cls}"><div class="phone">${icon('phone')}<span>+237 699 598 514</span></div><div class="email">${icon('mail')}<span>direction@ascensia-digital.online</span></div><div class="place">${icon('pin')}<span>Yaoundé, Cameroun</span></div><div class="website">${icon('globe')}<span>ascencia-digital.online</span></div></div>`;
const base=`${fonts}
:root{--navy:${colors.navy};--teal:${colors.teal};--paper:${colors.paper}}
*{box-sizing:border-box}html,body{margin:0;padding:0;background:#dfe5e5}body{font-family:Work,sans-serif;color:var(--navy)}.canvas{position:relative;overflow:hidden;isolation:isolate;background:var(--paper)}h1,h2,h3,p{margin:0}h1,h2,h3{font-family:Outfit,sans-serif;font-weight:700}img{display:block}.brand-logo{object-fit:contain}.icon{width:32px;height:32px;flex:none}.service{display:flex;align-items:flex-start;gap:20px}.service-icon{width:52px;height:52px;background:var(--teal);color:var(--navy);display:flex;align-items:center;justify-content:center;border-radius:13px;flex:none}.service h3{font-size:29px;line-height:1.15;letter-spacing:-.4px}.service p{font-size:23px;line-height:1.36;margin-top:8px}.contact>div{display:flex;align-items:center;gap:13px}.contact .icon{width:27px;height:27px}.contact .phone{font-weight:700}.contact .place{font-size:23px}.graphic{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.photo{position:absolute;object-fit:contain}.line{position:absolute;height:2px;background:var(--teal)}
@media print{html,body{background:none;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
`;
const html=(title,w,h,css,body)=>`<!doctype html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=${w}"><title>${title}</title><style>${base}body{width:${w}px;height:${h}px}.canvas{width:${w}px;height:${h}px}${css}</style></head><body><main class="canvas" aria-label="${title}">${body}</main></body></html>`;

const flyer1=html('Ascensia Digital — Faites monter votre business',1080,1440,`
.hero-shape{position:absolute;inset:0}.top-logo{position:absolute;left:700px;top:51px;width:324px}.hero-copy{position:absolute;left:63px;top:165px;width:535px;color:white}.hero-copy h1{font-size:79px;line-height:1.02;letter-spacing:-2.4px}.hero-copy h1 span{color:#49ddcc}.hero-copy p{font-size:27px;line-height:1.4;margin-top:31px;max-width:395px;color:#e4f3f1}.portrait-window{position:absolute;left:577px;top:222px;width:503px;height:731px;overflow:hidden;clip-path:path('M 165 0 L 503 0 L 503 731 L 179 731 Q 129 731 110 684 L 13 413 Q -10 365 18 319 L 140 19 Q 148 0 165 0 Z');background:#dcf0ec}.portrait-window img{position:absolute;left:-22px;bottom:-70px;width:560px}.services{position:absolute;left:64px;top:683px;width:567px;display:grid;gap:30px}.service p{font-size:23px}.service h3{font-size:29px}.offer{position:absolute;left:686px;top:1032px;width:337px;padding:30px 26px;background:var(--teal);border-radius:0 32px 0 32px}.offer .icon{width:36px;height:36px}.offer h2{font-size:35px;line-height:1.04;margin-top:15px}.offer p{font-size:22px;line-height:1.3;margin-top:13px}.bottom{position:absolute;left:0;right:0;bottom:0;height:177px;background:var(--navy);color:white}.bottom:before{content:'';position:absolute;left:64px;right:64px;top:0;height:5px;background:var(--teal)}.bottom .contact{position:absolute;inset:31px 62px;display:grid;grid-template-columns:375px 1fr;gap:16px 15px;align-content:center}.bottom .phone{font-size:30px}.bottom .email{font-size:25px}.bottom .place{grid-column:1;font-size:23px}.footer-cta{position:absolute;left:452px;top:108px;font-size:24px;color:#77e5d8}
 .top-logo{background:var(--paper);padding:10px;left:690px;top:40px;width:350px;height:130px;border-radius:0 0 0 16px}.portrait-window img{width:515px;left:0;bottom:-35px}.offer{top:985px;padding:24px 26px}.bottom .website{grid-column:2;grid-row:2;font-size:25px;color:#77e5d8}
`, `
<svg class="graphic" viewBox="0 0 1080 1440"><path d="M0 0H660L738 145Q773 199 733 260L543 591Q514 641 443 641H0Z" fill="#102e3d"/><path d="M660 179 563 374Q535 426 559 482L730 947" fill="none" stroke="#11b3a4" stroke-width="19"/><path d="M690 179 592 380Q566 430 590 477L754 930" fill="none" stroke="#11b3a4" stroke-width="2"/><path d="M1080 969H802Q775 969 763 1001L684 1225H1080Z" fill="#e4eae7"/></svg>
${logoImg('top-logo')}
<div class="hero-copy"><h1>Faites monter<br>votre <span>business.</span></h1><p>De votre idée à sa réalisation,<br>avançons ensemble.</p></div>
<div class="portrait-window"><img src="${consultante}" alt="Portrait illustratif d’une professionnelle africaine avec un ordinateur"></div>
${rows()}
<div class="offer">${icon('check')}<h2>Vos logiciels.<br>Essai gratuit.</h2><p>Testez leur utilité<br>dans votre activité.</p></div>
<footer class="bottom">${contact()}</footer>`);

const flyer2=html('Ascensia Digital — De l’idée à l’action',1080,1080,`
.office{position:absolute;top:-85px;left:0;width:1080px;height:850px;object-fit:cover;object-position:50% 45%}.shade{position:absolute;inset:0;background:linear-gradient(180deg,transparent 33%,rgba(16,46,61,.15) 39%,rgba(16,46,61,.9) 57%,#102e3d 66%)}.logo-panel{position:absolute;left:51px;top:42px;width:350px;height:135px;background:#ffffffed;border-radius:0 0 28px 0;display:flex;align-items:center;justify-content:center}.logo-panel img{width:326px}.headline{position:absolute;left:59px;top:435px;color:white}.headline h1{font-size:77px;line-height:1.02;letter-spacing:-1.9px}.headline span{color:#57e0ce}.headline p{margin-top:16px;font-size:27px;line-height:1.3}.services{position:absolute;left:59px;right:46px;top:671px;display:grid;grid-template-columns:1fr 1fr;gap:29px 33px;color:#fff}.service{gap:15px}.service-icon{width:42px;height:42px;border-radius:10px;background:transparent;color:#50dac9}.service h3{font-size:29px}.service p{font-size:23px;color:#e6efee;line-height:1.28;margin-top:6px}.trial{position:absolute;left:59px;right:59px;top:916px;height:56px;border-top:1px solid #75b7b655;display:flex;align-items:flex-end;justify-content:space-between;color:white}.trial strong{font-family:Outfit;font-size:27px;color:#58e0cf}.trial span{font-size:23px}.bottom{position:absolute;left:0;right:0;bottom:0;height:91px;background:var(--paper)}.contact{position:absolute;left:57px;right:52px;top:18px;display:flex;flex-wrap:wrap;gap:9px 28px}.contact .phone{font-size:26px}.contact .email{font-size:23px}.contact .place{font-size:20px}.contact .icon{width:23px;height:23px}.contact .place{position:absolute;right:0;top:42px}.bottom-cta{position:absolute;left:58px;top:57px;font-size:18px;color:#31545d}
`, `
<style>.office{top:0;height:760px;object-position:50% 16%}.services{top:666px;gap:19px 33px}.bottom{height:100px}.contact{display:grid;grid-template-columns:350px 1fr;gap:10px 24px}.contact .place{position:static;grid-column:1;grid-row:2;font-size:21px}.contact .website{grid-column:2;grid-row:2;font-size:23px}.contact .email{font-size:23px}</style>
<img class="office" src="${bureau}" alt="Illustration d’un entrepreneur africain travaillant dans un bureau à Yaoundé">
<div class="shade"></div><div class="logo-panel">${logoImg()}</div>
<div class="headline"><h1>De l’idée<br><span>à l’action.</span></h1><p>Un partenaire pour faire grandir votre activité.</p></div>
${rows()}
<div class="trial"><strong>Logiciels sur mesure : essai gratuit</strong><span>Accompagnement sur WhatsApp</span></div>
<footer class="bottom">${contact()}</footer>`);

const flyer3=html('Ascensia Digital — Plus visible, mieux équipé',1080,1080,`
.canvas{background:var(--navy);color:#fff}.halo{position:absolute;left:420px;top:-180px;width:900px;height:1050px;background:radial-gradient(ellipse at 69% 42%,#267a7a 0,rgba(27,105,106,.35) 38%,transparent 70%)}.portrait{position:absolute;left:489px;top:130px;width:637px;height:824px;object-fit:contain;object-position:bottom}.logo-panel{position:absolute;left:56px;top:44px;width:339px;height:127px;background:var(--paper);border-radius:0 0 27px 0;display:flex;align-items:center;justify-content:center}.logo-panel img{width:318px}.claim{position:absolute;left:60px;top:230px;width:600px}.claim h1{font-size:70px;line-height:1.03;letter-spacing:-1.6px}.claim h1 span{color:#64e3d1}.claim p{font-size:25px;line-height:1.4;margin-top:20px;max-width:470px;color:#e3eeee}.services{position:absolute;left:59px;top:463px;width:551px;display:grid;gap:25px;padding:24px 26px 25px 0;background:linear-gradient(90deg,#102e3d 70%,#102e3d00)}.service{gap:16px}.service-icon{width:38px;height:38px;border-radius:50%;background:transparent;color:#6de5d6}.service .icon{width:30px;height:30px}.service h3{font-size:29px}.service p{font-size:23px;line-height:1.28;color:#e2eeed;margin-top:5px}.trial{position:absolute;left:711px;top:54px;background:#bff4e9;color:var(--navy);padding:19px 27px 21px;width:307px;border-radius:25px 0 25px 0}.trial p{font-size:21px}.trial strong{font-family:Outfit;font-size:32px;line-height:1.12;display:block;margin-top:5px}.bottom{position:absolute;left:0;right:0;bottom:0;height:126px;background:var(--paper);color:var(--navy)}.bottom .contact{position:absolute;left:59px;right:59px;top:25px;display:grid;grid-template-columns:1fr 1fr;row-gap:15px}.phone{font-size:30px}.email{font-size:24px;grid-column:1 / -1}.place{grid-column:2;grid-row:1;justify-content:flex-end}.service-title{position:absolute;right:61px;bottom:158px;font-size:25px;color:white;letter-spacing:.3px}.arc{position:absolute;right:-220px;top:-300px;width:700px;height:700px;border:2px solid #11b3a455;border-radius:130px;transform:rotate(42deg)}
`, `
<style>.claim{top:215px}.claim p{margin-top:16px;font-size:24px;line-height:1.3}.services{top:450px;gap:15px}.bottom .contact{grid-template-columns:580px 1fr}.email{grid-column:1;grid-row:2;font-size:22px}.website{grid-column:2;grid-row:2;font-size:22px;justify-content:flex-end}</style><div class="halo"></div><div class="arc"></div>
<img class="portrait" src="${entrepreneure}" alt="Portrait illustratif d’une entrepreneure africaine avec son ordinateur">
<div class="logo-panel">${logoImg()}</div>
<div class="trial"><p>Logiciels sur mesure</p><strong>Essai gratuit</strong></div>
<div class="claim"><h1>Plus visible.<br><span>Mieux équipé.</span></h1><p>Des solutions et des compétences<br>pour développer votre activité.</p></div>
${rows()}
<footer class="bottom">${contact()}</footer>`);

const cardFront=html('Ascensia Digital — Carte de visite recto',1080,660,`
.brand-block{position:absolute;left:466px;top:224px;width:542px;text-align:center}.brand-block img{width:542px}.slogan{font-family:Outfit;font-size:30px;line-height:1.25;margin-top:22px}.rule{width:75px;height:5px;background:var(--teal);margin:28px auto}.specialties{font-size:21px;line-height:1.5}.location{position:absolute;left:534px;bottom:47px;font-size:21px;color:#49636a}
`, `
<svg class="graphic" viewBox="0 0 1080 660"><path d="M0 0H492L242 279Q197 329 244 377L493 660H0Z" fill="#102e3d"/><path d="M438-55 150 275Q105 328 153 382L441 713" stroke="#11b3a4" stroke-width="81" stroke-linejoin="round" fill="none"/><path d="M559-55 283 279Q242 329 287 376L570 713" stroke="#11b3a4" stroke-width="2" fill="none"/><path d="M583-55 307 279Q266 329 311 376L594 713" stroke="#11b3a4" stroke-opacity=".45" stroke-width="2" fill="none"/></svg>
<style>.brand-block{top:139px}.website{font-size:25px;font-weight:700;margin-top:27px}</style><div class="brand-block">${logoImg()}<p class="slogan">Faites monter votre business.</p><div class="rule"></div><p class="specialties">Visibilité, digitalisation<br>et formations TIC en entreprise.</p><p class="website">ascencia-digital.online</p></div>`);

const cardBack=html('Ascensia Digital — Carte de visite verso',1080,660,`
.small-logo{position:absolute;left:62px;top:54px;width:357px}.description{position:absolute;left:79px;top:178px;font-size:25px}.contacts{position:absolute;left:78px;top:260px;width:610px;display:grid;gap:33px}.item{display:flex;gap:22px;align-items:center}.item .circle{display:grid;place-items:center;width:57px;height:57px;border-radius:50%;background:var(--teal);flex:none}.item .circle .icon{width:31px;height:31px}.item p{font-size:30px;line-height:1.25}.item .strong{font-family:Outfit;font-size:37px;font-weight:700}.item small{font-size:20px;color:#49636a}.item .mail{font-size:26px}.symbol-holder{position:absolute;left:826px;top:274px;width:172px;height:175px;background:var(--paper);border-radius:28px;transform:rotate(0deg);overflow:hidden}.symbol-crop{position:absolute;left:16px;top:23px;width:143px;height:132px;overflow:hidden}.symbol-crop img{position:absolute;left:-21px;top:-21px;width:491px;max-width:none}.tag{position:absolute;left:79px;bottom:43px;font-size:21px;color:#385b63}
`, `
<svg class="graphic" viewBox="0 0 1080 660"><path d="M740 0H1080V660H741L947 428Q997 374 947 318Z" fill="#102e3d"/><path d="M694-58 961 259Q1037 347 961 435L706 722" fill="none" stroke="#11b3a4" stroke-width="68"/><path d="M658-58 915 258Q991 347 915 434L658 722" fill="none" stroke="#11b3a4" stroke-width="2"/></svg>
<style>.contacts{top:238px;gap:24px}.item .website{font-size:28px}</style>${logoImg('small-logo')}<p class="description">Votre partenaire digital.</p>
<div class="contacts"><div class="item"><span class="circle">${icon('phone')}</span><div><small>Téléphone / WhatsApp</small><p class="strong">+237 699 598 514</p></div></div><div class="item"><span class="circle">${icon('mail')}</span><p class="mail">direction@ascensia-digital.online</p></div><div class="item"><span class="circle">${icon('pin')}</span><p>Yaoundé, Cameroun</p></div><div class="item"><span class="circle">${icon('globe')}</span><p class="website">ascencia-digital.online</p></div></div>
<div class="symbol-holder"><div class="symbol-crop"><img src="${logo}" alt="Symbole A Ascensia"></div></div><p class="tag">Formations TIC pour vos équipes.</p>`);

export const specs=[
 {name:'flyer-01-geometrique',w:1080,h:1440,outW:2880,outH:3840,html:flyer1,mm:[180,240]},
 {name:'flyer-02-accompagnement',w:1080,h:1080,outW:3840,outH:3840,html:flyer2,mm:[210,210]},
 {name:'flyer-03-solutions',w:1080,h:1080,outW:3840,outH:3840,html:flyer3,mm:[210,210]},
 {name:'carte-visite-recto',w:1080,h:660,outW:3840,outH:2347,html:cardFront,mm:[90,55]},
 {name:'carte-visite-verso',w:1080,h:660,outW:3840,outH:2347,html:cardBack,mm:[90,55]}
];
fs.mkdirSync(path.join(root,'sources'),{recursive:true});
for(const spec of specs) fs.writeFileSync(path.join(root,'sources',`${spec.name}.html`),spec.html);
fs.writeFileSync(path.join(root,'sources','manifest.json'),JSON.stringify(specs.map(({html,...s})=>s),null,2));
console.log('5 compositions HTML autonomes créées.');
