const ivory='#fff2d6', red='#cd2b19', green='#104737', ink='#321614', yellow='#ffbf2e';
export const times=[0,105,194,253,330,412,600];
export const cues:[number,number,string][]=[
 [17,46,'Une petite faim ?'],
 [46,99,'J’ai exactement ce qu’il te faut.'],
 [105,149,'Chez nous, découvre notre'],
 [149,194,'délicieux fried rice,'],
 [194,253,'nos saucisses grillées à la perfection'],
 [253,284,'et nos jus frais,'],
 [284,327,'tellement rafraîchissants !'],
 [332,366,'Un trio gourmand'],
 [366,409,'qui va réveiller tes papilles.'],
 [415,451,'Chez nous, le goût'],
 [451,488,'qui fait revenir.'],
 [490,533,'Commande maintenant !'],
];
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const out=(n:number)=>1-(1-clamp(n))**4;
const pop=(n:number)=>1+2.25*(clamp(n)-1)**3+1.25*(clamp(n)-1)**2;
const tau=2*Math.PI;
export function draw(c:CanvasRenderingContext2D,[img,details,chef]:HTMLImageElement[],f:number){
 const i=times.findIndex(a=>a>f)-1;
 const k=f-times[i],left=times[i+1]-f,t=f/30;
 const bg=[ivory,yellow,red,green,ivory,red][i];
 const fg=[green,ink,ivory,ivory,green,ivory][i];
 const pulse=Math.sin(t*tau*2);
 function at(x:number,y:number,r:number,s:number,paint:()=>void){
 c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);paint();c.restore();
 }
 function dot(x:number,y:number,r:number,color:string){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
 }
 function text(str:string,x:number,y:number,size:number,col:string,max:number,font='Impact'){
 c.font=size+'px '+font;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';
 c.fillText(str,x,y,max);
 }
 function script(str:string,x:number,y:number,size:number,col:string,max:number){
 c.font='italic bold '+size+'px Georgia';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,max)
 }
 function star(x:number,y:number,rad:number,col:string,n=14,angle=0){
 c.beginPath();for(let a=0;a<2*n;a++){
 const u=a*Math.PI/n+angle,d=rad*(a%2?.80:1);
 c.lineTo(x+d*Math.cos(u),y+d*Math.sin(u))}
 c.closePath();c.fillStyle=col;c.fill();
 }
 function piece(p:number,x:number,y:number,w:number,r:number){
   if(w<=1)return;
   const cell=details.width/3;
   at(x,y,r,1,()=>c.drawImage(details,(p%3)*cell+3,Math.floor(p/3)*cell+3,cell-6,cell-6,-w/2,-w/2,w,w))
 }
 function mascot(p:number,x:number,y:number,h:number,angle:number){
   const a=chef.width/2,sy=p>1?609:0,b=p>1?chef.height-609:606;
   at(x,y-7*Math.sin(t*tau*2),angle+.045*Math.sin(t*tau),h/b,()=>{
     c.drawImage(chef,(p%2)*a,sy,a,b,-a/2,-b/2,a,b)
   })
 }
 function food(p:number,x:number,y:number,size:number,r=0){
 at(x,y,r,size/627,()=>{
 c.fillStyle='rgba(49,13,7,.15)';c.beginPath();c.ellipse(0,p===3?12:p===2?257:213,p===2?205:245,p===3?264:24,0,0,tau);c.fill();
 c.drawImage(img,p%2*627+2,Math.floor(p/2)*627+2,623,623,-311,-311,623,623);
 })
 }
 function accents(x:number,y:number,col:string){
 for(let j=-1;j<=1;j++)at(x,y,j*.63-.8,1,()=>{
 c.strokeStyle=col;c.lineCap='round';c.lineWidth=9;c.beginPath();c.moveTo(30,0);c.lineTo(62+6*pulse,0);c.stroke()})
 }
 function brand(x:number,y:number,s:number){
 at(x,y,-.075,s,()=>{
 script('Bibiche',0,-30,103,fg,430);text('SPICIES',0,51,59,i===5?yellow:red,300);
 })
 }
 c.fillStyle=bg;c.fillRect(0,0,1280,720);
 // Bord de nappe qui défile au même tempo que le motif de percussion.
 const tile=31;
 c.fillStyle=fg;c.globalAlpha=.29;
 for(let j=-2;j<44;j++)for(let row=0;row<2;row++){
 if((row+j)%2===0)c.fillRect(j*tile+(t*20)%62,676+row*tile,31,31)
 }
 c.globalAlpha=1;
 if(i===0){
 const spin=t*1.15+2.1*(1-out(left/23));
 for(let a=0;a<12;a++){
 const u=spin+a*tau/12;
 const d=1+.018*pulse+.75*(1-out(left/23));
 const xx=640+553*Math.cos(u)*d, yy=298+232*Math.sin(u)*d;
 if(a%2)piece([0,7,6,1,4,5][(a-1)/2],xx,yy,85+22*Math.sin(u),u);
 else food([3,2,0,1,2,0][a/2],xx,yy,158+30*Math.sin(u),.18*Math.cos(u))
 }
 mascot(0,377,303,231*pop((k+9)/18),-.12);
 at(731,300,-.06,.87+.13*pop(k/18),()=>{
 script('Une petite',0,-68,72,green,470);text('FAIM ?',0,49,157,red,480)
 })
 }else if(i<4){
 const side=i===2?-1:1;
 const x=640+side*297,tx=640-side*300;
 const enter=out(k/19),exit=1-out(left/13);
 star(x,309,(343+4*pulse)*(.45+.55*enter),[ivory,ivory,yellow,'#86cb92'][i],22,.13*t);
 if(i===1){
   for(let j=0;j<19;j++){
     const a=((k+j*29)%55)/55;
     const px=595+610*a,py=396-(225+102*(j%4))*4*a*(1-a);
     if(j%3===0)piece([1,2,3][j%9/3],px,py,(48+j%5*6)*Math.sin(a*Math.PI),a*6+j);
     else at(px,py,a*12+j,1,()=>{c.fillStyle=ivory;c.beginPath();c.ellipse(0,0,11,4,0,0,tau);c.fill()});
   }
 }
 if(i===2){
   for(let j=0;j<17;j++){
     const y=(k*4+j*71)%280;
     at(90+Math.sin(j*47)*255+239,481-y,-.3,1,()=>{
       c.fillStyle='#ff741d';c.beginPath();c.moveTo(-55,58);c.quadraticCurveTo(-74,0,10,-80-44*Math.sin(t*7+j));c.quadraticCurveTo(-5,-12,44,58);c.fill()
     })
   }
 }
 if(i===3)for(let j=0;j<22;j++){
 const u=(k*4+j*173)%620;
 dot(x+Math.sin(j*47)*300,630-u,3+7*(1+Math.sin(j*13)),ivory)
 }
 food(i-1,x+(i===3?0:side*670*(1-enter)),(i===3?288:311)+(i===3?460*(1-enter):0)+8*Math.sin(t*4),(i===3?560:642)+20*Math.sin(t*2)+110*exit,side*(.28*(1-enter)+.035*Math.sin(t*3)));
 at(tx,311,-.065,1,()=>{
 const short=['','Le','Les','Les'][i],word=['','FRIED','SAUCISSES','JUS'][i],word2=['','RICE','GRILLÉES','FRAIS'][i];
 const color=i===1?red:yellow;
 script(short,0,-186,67,fg,280);
 at(0,-65,0,pop((k+3)/15),()=>text(word,0,0,i===2?123:173,fg,510));
 at(0,82,0,pop((k-2)/16),()=>text(word2,0,0,i===2?128:171,color,510));
 accents(203,-164,color)
 });
 if(i===1){
 mascot(1,627,468,208*pop((k-10)/20),-.07);
 piece(0,1195,478+12*pulse,149,-.5+t*.26);
 piece(1,1220,115,117,t);
 }else if(i===2){
 piece(5,121,120+16*pulse,151,t*.6);
 piece(0,138,516,178,.23*Math.sin(t*6));
 piece(4,584,472-73*Math.abs(Math.sin(t*4)),118,t*3);
 piece(1,587,135+13*pulse,102,t*.67);
 }else{
 mascot(2,634,467,210*pop((k-4)/18),.08);
 piece(6,1186,463+20*pulse,150,t*1.6);
 piece(8,682,121+22*pulse,105,t);
 piece(7,1205,81,130,-t);
 }
 }else if(i===4){
 at(640,110,-.038,pop((k+7)/17),()=>script('Le trio gourmand',0,0,100,red,970));
 dot(642,391,232,yellow);
 const m=out(k/22);
 food(2,962+(1-m)*450,364,443,.07);
 food(1,318-(1-m)*450,397,493,-.11);
 food(0,635,380+450*(1-out((k-5)/23)),540+10*pulse,.02*Math.sin(t*3));
 accents(1128,154,green);
 piece(6,61,79,167,t*.6);
 piece(7,1201,496,130,t*.5);
 piece(0,222,200+9*pulse,102,t*.4);
 piece(1,42,509,103,-t*.4);
 }else{
 const e=out(k/19);
 food(3,-34-315*(1-e),323,696,.24*t);
 mascot(3,1098+320*(1-e),323,418,.08);
 brand(616,262,1.46*(.7+.3*pop(k/17)));
 accents(826,106,yellow);
 piece(7,239,75,120,t*.6);
 piece(6,1238,560,155,t*.5);
 if(f<490)at(623,478,-.038,pop((k-10)/16)*out((490-f)/9),()=>{
 script('Le goût qui fait revenir',0,0,54,yellow,625)
 });
 else at(625,483,-.038,pop((f-490)/15),()=>{
 c.fillStyle=yellow;c.beginPath();c.roundRect(-270,-51,540,102,51);c.fill();
 text('COMMANDE PAR MESSAGE',0,0,48,ink,474)
 })
 }
 if(i>0&&i<4)script('Bibiche Spicies',i===2?957:322,47,34,fg,298);
 // Passage circulaire sur le temps fort.
 if(left<10&&i<5){
 const q=(10-left)/9;
 const h=760*q*q;
 dot(640,345,h,[yellow,red,green,ivory,red][i]);
 piece([2,4,6,7,0][i],640,345,Math.sin(q*Math.PI)*310,q*3);
 }
 const caption=cues.find(([from,to])=>f>=from&&f<to)?.[2];
 if(!caption)return;
 c.font='bold 36px Arial';const w=Math.min(1130,c.measureText(caption).width+62);
 c.beginPath();c.roundRect(640-w/2,594,w,66,20);c.fillStyle='#241615';c.fill();
 c.fillStyle='white';c.textAlign='center';c.textBaseline='middle';c.fillText(caption,640,627,w-42);
}
