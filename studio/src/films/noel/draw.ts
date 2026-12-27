// All geometry is in a 1280 × 720 design space. The output canvas is 1920 × 1080.
export const atlases=['noel','objets','portraits','cinema','soirees'];
export const duration=960;
export const cuts=[0,125,221,286,352,392,474,556,713,767,960];
export const contact='699 598 514';
const PI=Math.PI, tau=2*PI;
const cream='#fff3de',dark='#29040a',red='#bc0017',gold='#ffd48a',cherry='#840013';
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const out=(t:number)=>1-(1-clamp(t))**4;
const ease=(t:number)=>{const v=clamp(t);return v*v*(3-2*v)};
const back=(t:number)=>1+2*(clamp(t)-1)**3+(clamp(t)-1)**2;
const rand=(i:number)=>{const s=Math.sin(82.344*i+123.232)*49383.12;return s-Math.floor(s)};
type Box=[number,number,number,number];
const props:Box[]=[
 [16,0,389,404],[438,39,384,353],[848,70,393,259],
 [34,410,330,401],[367,501,517,263],[973,409,153,392],
 [46,815,333,418],[407,821,432,400],[845,803,397,428]];
const actors:Box[]=[[14,12,599,608],[710,9,525,610],[18,643,635,591],[696,658,551,575]];
const frames:Box[]=[[3,3,829,463],[840,3,829,463],[3,474,829,463],[840,474,829,463]];
type Paint=string|CanvasGradient;
const italic='italic Georgia',bold='bold Georgia',heavy='Franklin Gothic Heavy', headline='Impact';
export function draw(c:CanvasRenderingContext2D,images:HTMLImageElement[],frame:number){
 const f=Math.max(0,Math.min(frame,959)),t=f/30;
 const i=cuts.findIndex(n=>n>f)-1,k=f-cuts[i],remaining=cuts[i+1]-f;
 const progress=k/(cuts[i+1]-cuts[i]);
 const [hero,objects,portraits,posters,life]=images;
 c.save();c.imageSmoothingEnabled=true;
 function at(x:number,y:number,rot:number,scale:number,fn:()=>void){
   if(scale<.0001)return;
   c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);fn();c.restore()
 }
 function alpha(v:number,fn:()=>void){c.save();c.globalAlpha*=clamp(v);fn();c.restore()}
 function circle(x:number,y:number,r:number,color:Paint){
   if(r<=0)return;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function grad(x:number,y:number,u:number,v:number,colors:string[]){
   const g=c.createLinearGradient(x,y,u,v);colors.forEach((color,j)=>g.addColorStop(j/(colors.length-1),color));return g
 }
 function glow(x:number,y:number,r:number,col:string){
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');circle(x,y,r,g)
 }
 function ground(mode:'night'|'ruby'|'ivory'){
   if(mode==='ivory')c.fillStyle=grad(100,0,1100,720,['#f6e2bd','#fffaf1','#ffe8c7']);
   else c.fillStyle=grad(0,0,1280,650,mode==='ruby'?['#450008','#a20718','#7e0213','#330006']:['#100205','#36040b','#110003']);
   c.fillRect(0,0,1280,720)
 }
 function txt(s:string,x:number,y:number,size:number,font:string,color:Paint,max=1190,align:CanvasTextAlign='center'){
   const family=font===italic||font===bold?'Georgia':font;
   const style=font===italic?'italic ':font===bold?'bold ':'';
   c.fillStyle=color;c.font=style+size+'px "'+family+'"';c.textAlign=align;c.textBaseline='middle';
   c.fillText(s,x,y,max)
 }
 function shine(y:number,h:number){
   return grad(0,y-h/2,0,y+h/2,['#ffce7b','#fff2b5','#ffd683','#efa24b'])
 }
 function mark(x:number,y:number,w:number,col=red){
   // Bold red display lettering, gently arced along its lower edge.
   at(x,y,0,w/470,()=>{
    const letters='NETFLIX', widths=[76,65,70,62,61,32,71];
    let p=-226;
    for(let j=0;j<7;j++){
      const cw=widths[j],cx=p+cw/2;
      c.save();c.translate(cx,-1);c.scale(1,1+.125*(cx/220)**2);
      txt(letters[j],0,4+5*(cx/225)**2,146,headline,col,cw);c.restore();p+=cw+3
    }
   })
 }
 function sprite(a:HTMLImageElement,b:Box,x:number,y:number,w:number,rot=0){
   const [sx,sy,sw,sh]=b;
   at(x,y,rot,w/sw,()=>c.drawImage(a,sx,sy,sw,sh,-sw/2,-sh/2,sw,sh))
 }
 function obj(n:number,x:number,y:number,w:number,r=0){sprite(objects,props[n],x,y,w,r)}
 function star(x:number,y:number,r:number,color:Paint=gold,angle=0){
   at(x,y,angle,r,()=>{
     c.fillStyle=color;c.beginPath();c.moveTo(0,-1);
     for(let a=0;a<4;a++){c.quadraticCurveTo(.055,-.075,1,0);c.rotate(PI/2)}
     c.closePath();c.fill()
   })
 }
 function sparks(count:number,a=1,fall=1){
   for(let j=0;j<count;j++){
     const p=rand(j+2),x=1280*rand(j*9+111)+14*Math.sin(t*.98+j),y=(783*rand(12*j+27)+t*(15+p*23)*fall+2000*783)%783-30;
     const v=.57+.42*Math.sin(t*(1.6+p*3)+j*12);
     alpha(a*v,()=>{if(j%12===0)star(x,y,4+8*p,gold,t*.37);else circle(x,y,1+2.1*p,'#fff5d3')});
   }
 }
 function stars(x:number,y:number,size:number){
   star(x,y,size*(.78+.2*Math.sin(t*5)),cream,t*.39);
   star(x+size*.85,y-size*.89,size*.41,gold,-t*.7)
 }
 function trail(x:number,y:number,w:number,p:number,col=gold){
   const n=Math.ceil(65*clamp(p));
   c.beginPath();
   for(let j=0;j<=n;j++){
    const u=j/65;
    c.lineTo(x+w*(u+.075*Math.sin(u*tau)),y+10*Math.sin(u*tau+.7)-7*u);
   }
   c.strokeStyle=col;c.lineWidth=4;c.lineCap='round';c.stroke();
 }
 // Satin strip edge underneath the portrait, with a highlight travelling along the fold.
 function wave(y:number,a:number,source:Paint,tilt=0){
    c.beginPath();c.moveTo(0,y);
    c.bezierCurveTo(355,y+a,800,y-a*1.75,1280,y+tilt);c.lineTo(1280,760);c.lineTo(0,760);c.closePath();
    c.fillStyle=source;c.fill()
 }
 function trim(y:number,amp=100){
    const a=amp+19*Math.sin(t*1.8);
    wave(y-7,a,grad(0,0,1280,0,['#aa560a','#fff6c9','#e8ad57','#fdf4b3','#b56c0e']),-24);
    wave(y,a,grad(0,0,1280,45,['#73000c','#ed0b25','#9b000c','#510008']),-24);
    wave(y+47,a*.62,grad(0,0,1280,0,['#44000a','#840012','#380008']),-16)
 }
 function portrait(n:number,x:number,bottom:number,w:number){
   const b=actors[n],h=w*b[3]/b[2];
   sprite(portraits,b,x,bottom-h/2,w)
 }
 function hanging(n:number,x:number,y:number,w:number){
   const r=.068*Math.sin(t*2+x);
   at(x,-24,r,1,()=>{
      const h=w*props[n][3]/props[n][2];
      c.fillStyle='#e5b15c';c.fillRect(-1,0,2,y+26-h*.47);obj(n,0,y+21,w);
   })
 }
 function poster(index:number,x:number,y:number,w:number,r:number){
   const j=index%6,b:Box=[j%3*418+4,Math.floor(j/3)*627+4,410,619];
   at(x,y,r,w/410,()=>{
     c.fillStyle='#1c000994';c.fillRect(-197,-298,414,624);
     c.fillStyle='#fce8c9';c.fillRect(-208,-312,416,625);
     sprite(posters,b,0,0,410)
   })
 }
 function photo(id:number,x:number,y:number,w:number,ang=0){
   const h=w*463/829;
   at(x,y,ang,1,()=>{
    c.fillStyle='#0006';c.fillRect(-w*.5+3,-h*.5+4,w+8,h+10);
    c.fillStyle='#130b09';c.fillRect(-w/2-7,-h/2-29,w+14,h+58);
    sprite(life,frames[id],0,0,w);
    c.fillStyle='#d3aa6b';
    for(let n=0;n<24;n++){
      const u=-w*.49+w*n/24;
      for(const sign of [-1,1])c.fillRect(u,sign*(h/2+14)-5,w*.024,10)
    }
   })
 }
 function bar(label:string,x:number,y:number,w:number,h:number,q:number,face:Paint=red,ink:Paint=cream){
   if(q<.001)return;
   at(x,y,-.04,1,()=>{
     c.beginPath();c.rect(-w/2,-h/2,w*out(q),h);c.clip();
     c.fillStyle=face;c.fillRect(-w/2,-h/2,w,h);
     txt(label,0,3+h*(1-out(q)),h*.78,heavy,ink,w-36);
   })
 }
 if(i===0){
   const d=1.005+.08*progress;
   c.drawImage(hero,905*(1-d),351*(1-d),1280*d,721*d);
   glow(939,222,170+38*Math.sin(t*2),'#ffcc651e');
   sparks(75,.83,-.67);
   stars(886,230,21);stars(1157,134,12);
   const x=322;
   mark(x,122,179,'#ff192e');
   if(k<51){
     const q=out((k+8)/24);
     at(x-6,314,-.055,.79+.21*q,()=>{
       txt('Et si…',0,-23,129,italic,shine(-23,115),502);
       bar('cette année',-2,99,377,93,(k-19)/14)
     });
   }else{
     const p=out((k-50)/17);
     at(x,330,-.055,.84+.16*p,()=>{
       txt('Un cadeau',0,-53,87,bold,cream,522);
       txt('pour toi ?',0,66+100*(1-out((k-57)/16)),105,italic,shine(65,94),511);
       trail(-179,136,367,(k-70)/25);
     });
   }
   stars(91,197,15);stars(566,462,20)
 }else if(i===1||i===2){
   const offer=i===1,q=out((k+4)/19);
   ground(offer?'ivory':'ruby');
   const x=offer?332:940,tx=offer?915:368;
   const actorW=(offer?595:495)+30*progress;
   // Curved field carries the gift from hand to hand.
   c.save();
   if(!offer){c.translate(1280,0);c.scale(-1,1)}
   c.fillStyle=offer?grad(0,200,720,480,['#590008','#cb0016','#830010']):grad(0,0,750,700,[cream,'#f7ce8a']);
   c.beginPath();c.moveTo(0,0);c.lineTo(550+50*Math.sin(t),0);c.bezierCurveTo(744,193,437,429,817,720);c.lineTo(0,720);c.fill();
   c.restore();
   sparks(53,.88);
   hanging(6,offer?1190:101,107,104);
   hanging(7,offer?714:607,94,90);
   const shift=offer?-1:1;
   portrait(offer?0:1,x+shift*(1-q)*408,681+90*(1-q),actorW);
   trim(644,70);
   const ink=offer?dark:cream;
   if(offer){
      txt('Faire plaisir',tx,264+58*(1-q),89,italic,ink,570);
      bar('aux autres',tx,379,521,124,(k-21)/19);
      trail(tx-142,480,294,(k-44)/22,'#d38b36');
      obj(0,1117-35*progress,568-12*Math.sin(t*3),149,.18)
   }else{
      txt('À ton',tx,244+45*(1-q),97,italic,cream,465);
      at(tx,370,-.06,back((k+1)/17),()=>{
         txt('tour !',0,0,174,bold,shine(0,161),551);
         trail(-184,104,377,(k-12)/16);
      })
      obj(7,128,518+9*Math.sin(t*3),113,.4+t*.16);stars(599,238,20)
   }
 }else if(i===3){
   // Camera moves in on the television. The virtual screen follows the set.
   const z=1.015+.16*progress;
   at(640,276,0,z,()=>{
     sprite(life,frames[3],0,84,1290);
     const q=out((k-16)/10);
     if(q>0){glow(-7,-41,219,'#bd061536');mark(-7,-41,330*q,'#f01424')}
   });
   const h=out((k+6)/18);
   obj(4,619,601+215*(1-h),629+55*progress);
   const click=Math.exp(-(((k-25)/3)**2));
   obj(5,1048+350*(1-out((k+2)/17)),517-15*Math.sin(t*2)+22*click,123,-.38+.09*click);
   if(k<52)at(608,546+31*(1-h),-.035,1,()=>{
     alpha(1-ease((k-43)/9),()=>{
       c.fillStyle='#270209ec';c.fillRect(-213,-51,426,102);
       txt('Installe-toi',0,-1,65,italic,cream,381);
     })
   })
   sparks(35,.45)
 }else if(i===4){
   ground('ivory');
   circle(268,368,421,grad(0,20,483,652,['#da0418','#7e0010']));
   portrait(2,322-375*(1-out((k+3)/13)),700,700);
   const x=924;
   txt('Prépare le',x,178,72,italic,dark,461);
   bar('pop-corn',x,281,465,111,(k+1)/13);
   obj(3,931,510+240*(1-out((k+2)/17)),203,-.105+.06*Math.sin(t*7));
   for(let j=0;j<19;j++){
      const u=((k+9+j*29)%31)/31;
      const px=928+(rand(j)-.5)*589*u, py=432-4*u*(1-u)*(38+78*rand(90+j))+105*u*u;
      at(px,py,u*7+j,(9+rand(j+13)*7)*Math.sin(PI*u),()=>{
        for(let a=0;a<3;a++){
          const cx=Math.cos(a*tau/3)*.5, cy=Math.sin(a*tau/3)*.52;
          circle(cx,cy,.68,'#d28d33');circle(cx-.04,cy-.08,.59,'#fff9df')
        }
      })
   }
   trim(650,69);
 }else if(i===5){
   ground('night');
   glow(615,327,699,'#ac000f71');
   const arrival=out((k+8)/24),depart=1-out(remaining/17);
   const cards=Array.from({length:12},(_,j)=>{
      const u=tau*j/12+.016*k+.63*arrival+.28*depart;
      return {u,j,z:Math.sin(u)}
   }).sort((a,b)=>a.z-b.z);
   for(const {j,z,u} of cards){
     const q=1+.85*(1-arrival)+depart;
     const px=640+554*Math.cos(u)*q,py=333+262*z*q+33*Math.sin(2*u+t);
     poster([0,4,1,3,5,2][j%6],px,py,(103+z*28)*(.92+.1*Math.cos(2*u)),.22*Math.cos(u));
   }
   sparks(72,.6);
   at(640,329,0,.88+.12*arrival,()=>{
     if(k<47){
      txt('Tes films',0,-55,83,italic,cream,499);
      bar('& séries',0,54,375,105,(k+3)/13)
     }else{
      mark(0,0,500*(.6+.4*out((k-46)/11)),'#ff1429')
     }
   })
 }else if(i===6){
   ground('ivory');
   circle(1135,328,420+22*progress,grad(920,0,1190,600,['#e30722','#71000b']));
   sparks(67,.95);
   portrait(3,991+303*(1-out((k+2)/15)),690,581+20*progress);
   hanging(6,113,75,83);hanging(7,612,85,82);
   mark(358,160,292,'#d30013');
   const p=out((k-4)/13);
   at(355,337,0,.82+.18*p,()=>{
     txt('2 000',0,-1,219,heavy,red,578);
   });
   bar('FCFA / mois',355,500,419,90,(k-14)/13,dark,cream);
   trim(647,60);
 }else if(i===7){
   ground('night');
   glow(640,304,726,'#83000fb0');
   const zoom=ease((k-58)/26);
   const n=out(k/12)+out((k-19)/11)+out((k-39)/11)-1;
   const step=901-454*zoom;
   const w=846-421*zoom;
   for(let j=-1;j<=3;j++){
     const d=j-(n+(1-n)*zoom);
     const x=640+d*step;
     if(x<-510||x>1790)continue;
     if(j<0||j>2){if(zoom>.91)continue}
     const y=295+16*Math.sin(t*.94+j)+zoom*(53+Math.abs(d)*17);
     photo((j+3)%3,x,y,w,.033*Math.sin(j*3+t*.65)+d*(.046+.087*zoom))
   }
   sparks(55,.69);
   if(k<68){
    const name=k<19?'En famille':k<39?'Entre amis':'En solo';
    bar(name,640,575,425,99,1-ease((k-57)/11));
   }else{
    const p=out((k-67)/20);
    txt('La magie de Noël',640,107-134*(1-p),90,italic,shine(113,104),812);
    trail(489,180,304,(k-80)/26);
    stars(215,88,21);stars(1031,95,23);
    obj(6,114+20*progress,558+8*Math.sin(t*4),116,.21);
    obj(7,1156,514+26*Math.sin(t*2),112,t*.35);
    obj(0,637,615+250*(1-p),174,.13*Math.sin(t*3));
   }
 }else if(i===8){
   ground('ruby');
   glow(640,284,610,'#f5292077');
   sparks(104,1,-1);
   const p=ease((k-2)/15);
   const g=out((k-7)/12);
   const base=458+74*p;
   obj(1,640,base,358);
   if(p>.05){
    glow(640,401,300*p,'#ffbb497f');
    for(let j=0;j<30;j++){
     const a=j*2.399;
     const dist=(125+rand(j+8)*458)*g;
     star(640+Math.cos(a)*dist,364+Math.sin(a)*dist*.55,8+12*rand(j),gold,a+t*1.8)
    }
    at(640,368-156*g,0,g,()=>{
      c.fillStyle='#18040b';c.beginPath();c.roundRect(-273,-104,546,208,16);c.fill();
      mark(0,-5,417,'#f81020');
    })
   }
   obj(2,640+573*p,330-400*p,386,-.84*p);
   obj(7,245,306-85*g,143*g,.57*t);
   obj(6,1006,451-110*g,132*g,-.17);
 }else{
   ground('night');
   glow(590,290,725,'#82010b96');sparks(107,.84);
   const p=out((k+2)/18);
   obj(8,1214+302*(1-p),382,499+21*progress);
   obj(0,1108+294*(1-p),567,209,-.11+.025*Math.sin(t*2));
   obj(0,1240+294*(1-p),542,265,.12);
   hanging(6,93,127,109);hanging(7,197,58,69);
   hanging(6,951,72,86);
   const x=537;
   mark(x,117,276,'#ff1b2c');
   txt('2 000 FCFA par mois',x,216,49,bold,cream,653);
   at(x,362,0,1,()=>{
     const q=out((k+1)/14);
     c.beginPath();c.rect(-447,-74,894*q,148);c.clip();
     c.fillStyle=grad(-447,0,447,0,['#ac0016','#e4081d','#ae0012']);c.fillRect(-447,-74,894,148);
     txt(contact,0,5+(1-q)*160,128,heavy,'#fffaf1',818)
   });
   const end=ease((k-79)/16);
   if(end<1)alpha(1-end,()=>txt('Écris-nous',x,516,77,italic,shine(510,79),556));
   if(end>0)alpha(end,()=>txt('Joyeux Noël !',x,520,78,italic,shine(515,84),590));
   trail(x-136,588,274,out((k-18)/35));
   stars(847,516,18);stars(256,496,14);
   trim(699,42);
 }
 // Each wipe has its own timing. Narrow gold selvedges outline the two sides of the ribbon.
 for(const cut of cuts.slice(1,-1)){
   const speed=cut===125||cut===286||cut===767?12:8;
   const u=(f-cut+.5)/speed;
   if(Math.abs(u)>=1)continue;
   const center=360+u*1100;
   const sign=cut%2===0?1:-1;
   const size=525-Math.abs(u)*230;
   const layer=(extra:number,fill:Paint)=>{
     const upper=center-size-extra,lower=center+size+extra;
     c.beginPath();c.moveTo(-20,upper);
     c.bezierCurveTo(481,upper+210*sign,809,upper-300*sign,1300,upper+73*sign);
     c.lineTo(1300,lower+73*sign);
     c.bezierCurveTo(805,lower-300*sign,481,lower+210*sign,-20,lower);
     c.closePath();c.fillStyle=fill;c.fill();
   };
   layer(7,grad(0,0,1280,720,['#a55410','#ffe7ad','#e9a73e','#ffdfa5']));
   layer(0,grad(0,center-320,1200,center+440,['#410007','#b50319','#fa0e27','#870008','#4b0007']));
   c.save();c.clip();
   c.beginPath();c.moveTo(0,center+115*sign);
   c.bezierCurveTo(400,center-700*sign,730,center+760*sign,1280,center-170*sign);
   c.lineWidth=87;c.strokeStyle=grad(0,0,1280,0,['#ad561a','#fff0b7','#ae5c25','#ecc06c','#fff2b8','#aa5415']);c.stroke();
   c.restore()
 }
 c.restore()
}
