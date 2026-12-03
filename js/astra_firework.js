/* The brazier, rockets and embers use separate depth layers. */
const ASTRA_FIREWORK=(()=>{
 const {point}=ASTRA_MAPS,{image,sprite,reduced}=ASTRA_ART;
 const width=76,gravity=185;
 const violet=['#784ee1','#b9a7ff','#fbf0ff'],mint=['#399b83','#8efaca','#ecffe6'];
 const rose=['#ab4fa0','#eea1df','#fff0f8'],gold=['#b66a27','#ffca67','#fff4bb'];
 const arcs=[
  {delay:.22,travel:.56,vx:-70,vy:-233,palette:violet},
  {delay:.42,travel:.61,vx:21,vy:-250,palette:mint},
  {delay:.64,travel:.55,vx:88,vy:-221,palette:rose},
  {delay:1.91,travel:.71,vx:-41,vy:-276,palette:gold,crackle:true},
  {delay:2.26,travel:.65,vx:76,vy:-266,palette:violet,crackle:true},
  {delay:3.52,travel:.71,vx:-127,vy:-269,palette:rose,crackle:true,finale:true},
  {delay:3.68,travel:.76,vx:3,vy:-316,palette:gold,crackle:true,finale:true},
  {delay:3.84,travel:.68,vx:124,vy:-280,palette:mint,crackle:true,finale:true}
 ];
 function pixel(x,y,size,colour,alpha){
  cx.globalAlpha=alpha;cx.fillStyle=colour;
  cx.fillRect(Math.round(x-size/2),Math.round(y-size/2),size,size);
 }
 function star(x,y,palette,alpha,size){
  pixel(x-size,y,1,palette[0],alpha);
  pixel(x+size,y,1,palette[0],alpha);
  pixel(x,y-size,1,palette[1],alpha);
  pixel(x,y+size,1,palette[1],alpha);
  pixel(x,y,size,palette[2],alpha);
 }
 function charge(sc){
  const f=sc.festivalFirework;
  if(!f||!sc.festivalOn||f.show)return;
  const random=mulberry(Math.floor(G.time*1000)),quiet=reduced.matches;
  const rockets=(quiet?arcs.slice(0,3):arcs).map(arc=>{
   const count=arc.finale?30:22;
   const sparks=Array.from({length:count},(_,j)=>{
    const angle=TAU*(j+random()*.65)/count,speed=25+random()*(arc.finale?114:86);
    return {vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed*.86,
     life:.58+random()*(arc.finale?1.03:.84),size:random()<.3?3:2,split:.22+(j%4)*.1};
   });
   return {...arc,sound:false,sparks};
  });
  const duration=quiet?2.25:Math.max(...rockets.map(r=>r.delay+r.travel+Math.max(...r.sparks.map(p=>p.life))));
  f.show={start:G.time,rockets,quiet,duration};
  noise(.11,.022,1800,'highpass');
 }
 function shell(f,r,age){
  if(age<0)return;
  const x=t=>f.x+r.vx*t,y=t=>f.bowlY+r.vy*t+gravity*t*t/2;
  if(age<r.travel){
   for(let i=11;i>0;i--){
    const t=age-i*.018;
    if(t>=0)pixel(x(t),y(t),i<6?3:2,r.palette[i<6?1:0],1-i/13);
   }
   glow(x(age),y(age),r.finale?18:12,r.palette[0],.32);
   star(x(age),y(age),r.palette,1,4);
   return;
  }
  const elapsed=age-r.travel,ox=x(r.travel),oy=y(r.travel);
  if(elapsed<.22){
   const flash=1-elapsed/.22;
   glow(ox,oy,r.finale?58:39,r.palette[1],.3*flash);
   star(ox,oy,r.palette,flash,r.finale?6:4);
  }
  for(const s of r.sparks){
   if(elapsed>=s.life)continue;
   const px=t=>ox+s.vx*t,py=t=>oy+s.vy*t+61*t*t;
   const alpha=(1-elapsed/s.life)**1.38;
   for(let i=3;i>0;i--){
    const t=elapsed-i*.031;
    if(t>0)pixel(px(t),py(t),i===1?2:1,r.palette[0],alpha*(1-i*.2));
   }
   if(s.size===3&&elapsed<.7)star(px(elapsed),py(elapsed),r.palette,alpha,r.finale?4:3);
   else pixel(px(elapsed),py(elapsed),s.size,r.palette[1],alpha);
   const splitAge=elapsed-s.split;
   if(r.crackle&&s.size===3&&splitAge>0&&splitAge<.42){
    const wave=Math.sin(Math.PI*splitAge/.42),sx=px(s.split)+s.vx*splitAge*.45;
    const sy=py(s.split)+s.vy*splitAge*.35+51*splitAge*splitAge;
    pixel(sx-splitAge*43,sy,r.finale?2:1,r.palette[2],wave*.8);
    pixel(sx+splitAge*48,sy-splitAge*19,2,r.palette[1],wave*.72);
   }
  }
 }
 function drawBrazier(sc,f){
  if(!sc.festivalOn||!inView(f.x,f.y,110))return;
  const age=f.show?G.time-f.show.start:Infinity;
  const flare=f.show&&!reduced.matches?f.show.rockets.find(r=>age>=r.delay-.08&&age<r.delay+.14):null;
  const flicker=reduced.matches?0:Math.sin(G.time*17)*.025;
  glow(f.x,f.bowlY+8,width*.68,'#ed9d45',.09+flicker+(flare ? .16 : 0));
  sprite('festival_firework_brazier',0,f.x,f.y,width,true);
  cx.save();
  pixel(f.x-3,f.bowlY,2,'#ffc778',.7+flicker*5);
  pixel(f.x+3,f.bowlY+2,2,'#ea8c4a',.66);
  if(flare){
   const lift=age-flare.delay+.08;
   for(let i=0;i<7;i++)
    pixel(f.x+Math.sin(i*2.4)*lift*35,f.bowlY-(i+3)*lift*21,2,'#fff1a6',.86-lift*2);
  }
  cx.restore();
 }
 function drawShow(sc,f){
  if(!sc.festivalOn||!f.show||!inView(f.x,f.bowlY-90,226))return;
  const age=G.time-f.show.start;
  cx.save();
  if(f.show.quiet){
   const strength=Math.max(0,1-Math.abs(age-.84)/.77)*.66;
   for(const [i,r] of f.show.rockets.entries())
    star(f.x+(i-1)*28,f.bowlY-79-i*8,r.palette,strength,3);
  }else for(const r of f.show.rockets)shell(f,r,age-r.delay);
  cx.restore();
 }
 function place(sc,at){
  const {x,y}=point(at),f={x,y,bowlY:y-40,show:null};
  sc.festivalFirework=f;image('festival_firework_brazier');
  sc.props.push({y,draw:()=>drawBrazier(sc,f)},{y:Infinity,draw:()=>drawShow(sc,f)});
  sc.festivalWalls.push({x:x-20,y:y-13,w:40,h:15});
 }
 function tick(sc){
  const f=sc.festivalFirework,s=f?.show;
  if(!s)return;
  const age=G.time-s.start;
  if(!sc.festivalOn||age>=s.duration){f.show=null;return}
  for(const [i,r] of s.rockets.entries()){
   const offset=age-r.delay-r.travel;
   if(offset<0||r.sound)continue;
   r.sound=true;
   if(offset<.12&&(!s.quiet||i===0)&&inView(f.x,f.y,190)){
    noise(.16,.037,640);
    tone(r.finale?560+i*13:335+i*34,.16,'triangle',.022,140);
   }
  }
 }
 function cameraFocus(sc,x,y){
  const f=sc.festivalFirework,s=f.show;
  if(s.quiet||reduced.matches)return {x,y};
  const age=G.time-s.start,distance=Math.hypot(x-f.x,y+14-f.y);
  const easeIn=clamp(age/.65,0,1),easeOut=clamp((s.duration-age)/.7,0,1);
  const focus=.8*easeIn*easeOut*clamp((256-distance)/112,0,1);
  return {x:lerp(x,f.x,focus),y:lerp(y,f.y-100,focus)};
 }
 return {charge,place,tick,cameraFocus};
})();
