/* Aldric's secret challenger uses five forms across three health bars. */
const VEILED_CHAMPION=(()=>{
 const type='arena_veilkeeper',gates=[{at:.5},{refill:true},{at:.5},{refill:true}],arrival=1.28,shiftTime=1.42;
 const titles=['Bronze Glaive','Fractured Guard','Umbral Mantle','Hollow Standard','Unveiled'];
 const names=['bronze','fractured','umbral','standard','unveiled'];
 const rotations=[['sweep','embers'],['counter','fracture'],['thrust','spiral'],['march','recall'],['ruinfall','judgment']];
 const speed=[1,1.07,1.15,1.19,1.29],tempo=[1,1.04,1.10,1.15,1.23];
 const moves={
  sweep:{range:155,wind:.63,active:.55,recover:.62},embers:{range:323,wind:.72,active:.64,recover:.70},
  counter:{range:170,wind:.53,active:.82,recover:.67},fracture:{range:309,wind:.73,active:.72,recover:.71},
  thrust:{range:249,wind:.59,active:.67,recover:.65},spiral:{range:287,wind:.80,active:.66,recover:.71},
  march:{range:201,wind:.64,active:.84,recover:.71},recall:{range:411,wind:.83,active:.92,recover:.73},
  ruinfall:{range:352,wind:.77,active:1.08,recover:.84},judgment:{range:398,wind:.88,active:.86,recover:.77}
 };
 const body={cellWidth:512,cellHeight:512,anchorX:256,anchorY:449,scale:.74};
 const fx={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 let art;
 function warm(){
  if(art)return art;
  art={};
  const ids=names.flatMap(n=>[n+'_walk',n+'_strike',n+'_cast']).concat(['effects','void_fx','life_one','life_two','ruinfall_fx','judgment_fx']);
  for(const id of ids){
   const version=id.startsWith('unveiled_')||['life_two','ruinfall_fx','judgment_fx'].includes(id)?'20261204sire':'20261204fiveforms';
   const im=BOSS_ANIMATION.load('assets/arena/champion_'+id+'.webp?v='+version);
   BOSS_ANIMATION.start?.(im);art[id]=im;
  }
  return art;
 }
 const isChampion=e=>e?.type===type&&e.arenaFoe;
 const form=e=>e.phaseSequence?.index??0;
 const frame=(t,count=4)=>Math.min(count-1,Math.floor(clamp(t,0,1)*count));
 const progress=r=>clamp(1-r.left/r.total,0,1);
 const toward=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
 const reach=(sc,p,a,d,r)=>RavenCombatGeometry.rayDistance(sc,p.x,p.y,a,d,r);
 function enter(r,mode,time){Object.assign(r,{mode,left:time,total:time});}
 function motion(e){
  if(e.championMotion)return e.championMotion;
  const fresh=e.state==='spawn',time=fresh?arrival:.34;
  return e.championMotion={mode:fresh?'arrival':'approach',left:time,total:time,turn:0,time:0,face:e.face??Math.PI/2};
 }
 function cell(sheet,r,c,x,y,grid=body){return BOSS_ANIMATION.draw(sheet,{...grid,row:r,column:c},x,y);}
 function paintFx(sheet,r,c,x,y,scale,heading=0,alpha=1,ground=false){
  cx.save();cx.translate(x,y);cx.rotate(heading);cx.globalAlpha*=alpha;
  cell(sheet,r,c,0,0,{...fx,anchorY:ground?222:128,scale});cx.restore();
 }
 function cue(sc,motion,sheet,row,x,y,scale,life,{heading=0,ground=false,start=0,count=4}={}){
  const born=G.time,prop={y,championMotion:motion,draw(){
   const t=(G.time-born)/life;
   if(t>=1){sc.props=sc.props.filter(p=>p!==prop);return;}
   const index=start+frame(t,count);
   paintFx(sheet,row+(index>>2),index%4,x,y,scale,heading,Math.min(1,(1-t)*3),ground);
  }};
  sc.props.push(prop);
 }
 const fxFor=i=>i<2?art.effects:art.void_fx;
 function unobstructed(sc,p,target){
  const d=dist(p,target),a=Math.atan2(target.y-p.y,target.x-p.x);
  return reach(sc,p,a,d,7)>=d-3;
 }
 function arc(sc,e,a,radius,width,damage){
  const d=dist(e,P),heading=Math.atan2(P.y-e.y,P.x-e.x);
  if(d<=radius+P.r&&Math.abs(angDiff(heading,a))<=width&&unobstructed(sc,e,P))hitTarget(e,P,e.dmg*damage);
 }
 function blade(sc,e,r,second=false){
  const sweep=r.action==='sweep',close=r.action==='counter';
  const a=r.face+(sweep?0:second?.43:-.38),length=sweep?144:close?151:185;
  arc(sc,e,a,length,sweep?.91:.68,sweep?1.05:second?1.17:1.07);
  const p=toward(e,a,length*.57);
  cue(sc,r,fxFor(form(e)),0,p.x,p.y-38,sweep?.84:close?.93:1.17,.35,{heading:a});
  sfx('swing');
 }
 function advance(sc,e,r,t){
  const stride=r.action==='thrust'?87:r.action==='march'?21:0;
  const traveled=stride*clamp((t-.12)/.37,0,1),delta=traveled-r.step;
  r.step=traveled;if(delta<=0)return;
  const p=toward(e,r.face,reach(sc,e,r.face,delta,e.r+4));
  if(dist(P,p)>e.r*.78+P.r)Object.assign(e,p);
 }
 function inLine(sc,e,heading,length,width){
  const dx=P.x-e.x,dy=P.y-e.y,c=Math.cos(heading),s=Math.sin(heading),d=dx*c+dy*s;
  return d>=0&&d<=length+P.r&&Math.abs(dy*c-dx*s)<=width+P.r&&unobstructed(sc,e,P);
 }
 function thrust(sc,e,r){
  const length=reach(sc,e,r.face,174,8);
  if(inLine(sc,e,r.face,length,25))hitTarget(e,P,e.dmg*1.27);
  const p=toward(e,r.face,Math.min(100,length*.72));
  cue(sc,r,art.void_fx,0,p.x,p.y-36,.99,.32,{heading:r.face});sfx('swing');
 }
 const palms={embers:[[51,-87],[-70,-89],[88,-91],[-57,-113]],
  recall:[[-52,-106],[-79,-120],[79,-120],[-100,-123]],
  judgment:[[76,-205],[-105,-193],[108,-192],[-74,-207]]};
 function palm(e,r){
  const [dx,dy]=palms[r.action][heroDir(r.face)];return {x:e.x+dx,y:e.y+dy};
 }
 function mote(e,p,from,a,v,damage){
  if(pointInWalls(p.x,p.y))return;
  projs.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:9,from:'e',kind:'champion-mote',sourceType:type,championOwner:e.id,
   dmg:e.dmg*damage,born:G.time,life:2.1,form:form(e),ox:from.x-p.x,oy:from.y-p.y,col:'#bea1e8'});
 }
 function embers(sc,e,r){
  const from=palm(e,r);
  for(const offset of [-.24,0,.24]){const a=r.face+offset;mote(e,toward(e,a,45),from,a,257,.77);}
  cue(sc,r,art.effects,1,from.x,from.y,.42,.27,{heading:r.face});sfx('orb');
 }
 function spiral(sc,e,r){
  const gap=r.face+(r.turn%2?.59:-.59);
  for(let i=0;i<16;i++){
   const a=r.face+i*TAU/16;
   if(Math.abs(angDiff(a,gap))<.46)continue;
   const p=toward(e,a,53);mote(e,p,{x:p.x,y:p.y-22},a,239,.80);
  }
  cue(sc,r,art.void_fx,3,e.x,e.y+5,1.06,.54,{ground:true});sfx('slam');
 }
 const impactTime={fracture:.31,judgment:.62};
 function putStrikes(sc,e,r){
  const fracture=r.action==='fracture',a=r.face;
  const sites=fracture?[81,150,224].map(n=>toward(e,a,reach(sc,e,a,n,9))):
   [r.goal,toward(r.goal,a+Math.PI/2,85),toward(r.goal,a-Math.PI/2,85),toward(r.goal,a,-73),toward(r.goal,a,86)];
  const clean=[];
  for(const p of sites){
   if(p.x<18||p.y<18||p.x>sc.w-18||p.y>sc.h-18||pointInWalls(p.x,p.y)||clean.some(q=>dist(q,p)<31))continue;
   clean.push(p);
  }
  r.strikes=clean.map((p,i)=>({...p,kind:r.action,born:r.time+i*(fracture?.12:.13),mirrored:!fracture&&i%2===1}));
  if(!fracture){
   const from=palm(e,r);
   cue(sc,r,art.ruinfall_fx,2,from.x,from.y,.34,.33,{heading:-Math.PI/4});
  }
  sfx('orb');
 }
 function tickStrikes(sc,e,r){
  if(!r.strikes?.length)return;
  r.strikes=r.strikes.filter(p=>{
   if(r.time-p.born<impactTime[p.kind])return true;
   const fissure=p.kind==='fracture',radius=fissure?43:50;
   if(dist(P,p)<=radius+P.r&&unobstructed(sc,p,P))hitTarget(e,P,e.dmg*(fissure?1.09:1.28));
   if(fissure)cue(sc,r,art.effects,2,p.x,p.y+3,.70,.31,{ground:true,start:2,count:2});
   else cue(sc,r,art.judgment_fx,2,p.x,p.y,.91,.59,{ground:true,count:8});
   sfx('slam');return false;
  });
 }
 const beamLife=.54;
 function recall(sc,e,r,second=false){
  const a=r.face+(second?.29:-.29),length=reach(sc,e,a,400,8),p=toward(e,a,length);
  (r.beams??=[]).push({a,length,ground:{x:e.x,y:e.y},origin:palm(e,r),end:{x:p.x,y:p.y-13},born:r.time});sfx('orb');
 }
 function tickBeams(sc,e,r){
  if(!r.beams?.length)return;
  r.beams=r.beams.filter(b=>r.time-b.born<beamLife);
  for(const b of r.beams){
   const t=(r.time-b.born)/beamLife;
   if(b.hit||t<.19||t>.79||!inLine(sc,b.ground,b.a,b.length*[.46,.78,1,.89][frame(t)],22))continue;
   const hp=P.hp;hitTarget(e,P,e.dmg*1.22);b.hit=P.hp<hp;
  }
 }
 function drawBeam(b,time){
  const t=(time-b.born)/beamLife,dx=b.end.x-b.origin.x,dy=b.end.y-b.origin.y;
  if(t<0||t>=1)return;
  cx.save();cx.translate(b.origin.x,b.origin.y);cx.rotate(Math.atan2(dy,dx));
  cx.scale(Math.max(1,Math.hypot(dx,dy))/216,1);cx.globalAlpha*=Math.min(1,(1-t)*4);
  cell(art.void_fx,1,frame(t),0,0,{...fx,anchorX:18,scale:1});cx.restore();
 }
 function ruinfall(sc,e,r,t){
  if(!r.flight){
   const length=reach(sc,e,r.face,clamp(dist(e,r.goal),49,290),e.r+5);
   r.flight={from:{x:e.x,y:e.y},to:toward(e,r.face,length)};
  }
  const land=.72,u=clamp((t-.07)/(land-.07),0,1),slide=u*u*(3-2*u),{from,to}=r.flight;
  e.x=lerp(from.x,to.x,slide);e.y=lerp(from.y,to.y,slide);r.lift=(u===1?0:Math.sin(Math.PI*u**.79))*128;
  if(t<land||r.released)return;
  r.released=true;r.lift=0;
  if(dist(e,P)<=110+P.r&&unobstructed(sc,e,P))hitTarget(e,P,e.dmg*1.49);
  cue(sc,r,art.ruinfall_fx,1,e.x,e.y+6,1.19,.54,{ground:true});
  const bladeTip=toward(e,r.face,64);
  cue(sc,r,art.ruinfall_fx,2,bladeTip.x,bladeTip.y-27,.71,.32,{heading:r.face});
  shake(6);sfx('slam');
 }
 const release={sweep:blade,embers,counter:blade,fracture:putStrikes,thrust,spiral,march:blade,recall,judgment:putStrikes};
 const repeat={counter:blade,march:blade,recall};
 function clear(e,r){
  Object.assign(r,{beams:[],strikes:[],flight:null,lift:0});
  projs=projs.filter(p=>p.championOwner!==e.id);
  const sc=G.scene;
  sc.props=sc.props.filter(p=>p.championMotion!==r);
 }
 function updateBoss(e,dt){
  if(e.dead||P.dead)return;
  warm();
  const sc=G.scene,r=motion(e),i=form(e);
  e.anim+=dt*speed[i];e.flash-=dt;e.moving=false;r.time+=dt;
  if(r.mode==='arrival'){
   e.state='spawn';r.left-=dt;
   if(r.left<=0){e.state='move';enter(r,'approach',.29);sfx('boss');}
   return;
  }
  const shift=BOSS_PHASES.tick(e,gates,dt,shiftTime);
  if(shift==='started'){
   clear(e,r);Object.assign(r,{turn:0,face:Math.PI/2});
   const next=form(e),refill=next===2||next===4;
   cue(sc,r,next===4?art.ruinfall_fx:fxFor(next),3,e.x,e.y+6,1.16,.86,{ground:true});
   banner(titles[next],refill?'The Champion rises with a full health bar.':'The Champion changes stance.',2.45);
   sfx('boss');save();return;
  }
  if(shift==='ready')enter(r,'approach',.32);
  if(shift)return;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead||e.hp-e.healthFloor<1)return;}
  }
  tickBeams(sc,e,r);tickStrikes(sc,e,r);r.left-=dt*tempo[i];
  if(r.mode==='approach'){
   const types=rotations[i],action=types[r.turn%types.length],spec=moves[action],d=dist(e,P);
   const a=Math.atan2(P.y-e.y,P.x-e.x);e.face=a;
   if(d<=spec.range&&r.left<=0){
    Object.assign(r,{action,face:a,goal:{x:P.x,y:P.y},released:false,second:false,step:0,flight:null,lift:0});
    enter(r,'wind',spec.wind);return;
   }
   if(d>spec.range*.78){
    const direction=a+(e.hw?e.side*.72:0),ox=e.x,oy=e.y;
    step(e,Math.cos(direction),Math.sin(direction),e.spd*speed[i],dt);collideRects(e,sc.walls);
    e.moving=Math.hypot(e.x-ox,e.y-oy)>.12;
   }
   return;
  }
  const spec=moves[r.action];
  if(r.mode==='active'){
   const t=progress(r);
   if(r.action==='ruinfall')ruinfall(sc,e,r,t);
   else{
    if(r.action==='thrust'||r.action==='march')advance(sc,e,r,t);
    if(!r.released&&t>=(r.action==='thrust'?.36:.26)){r.released=true;release[r.action](sc,e,r);}
    if(!r.second&&t>=.63&&repeat[r.action]){r.second=true;repeat[r.action](sc,e,r,true);}
   }
  }
  if(r.left>0)return;
  if(r.mode==='wind')enter(r,'active',spec.active);
  else if(r.mode==='active'){r.lift=0;enter(r,'recover',spec.recover);}
  else{r.turn++;enter(r,'approach',.26);}
 }
 const previousUpdate=updateEnemy;
 updateEnemy=function(e,dt){return isChampion(e)?updateBoss(e,dt):previousUpdate.apply(this,arguments);};
 const previousDamage=hurtEnemy;
 hurtEnemy=function(e){
  if(isChampion(e)&&!e.dead){
   const r=motion(e),gate=BOSS_PHASES.prepare(e,gates);
   if(r.mode==='arrival'||gate.transition>0||e.hp-e.healthFloor<1)return false;
  }
  return previousDamage.apply(this,arguments);
 };
 function pose(r,t){
  if(r.mode==='wind')return t<.36?0:1;
  if(r.mode==='recover')return t<.68?3:0;
  if(repeat[r.action]&&r.action!=='recall'&&r.second)return 3;
  return r.released?2:1;
 }
 function finalPose(r,t){
  if(r.mode==='recover')return t<.75?4:0;
  if(r.action==='ruinfall'){
   if(r.mode==='wind')return t<.30?0:1;
   return t<.13?1:t<.42?2:r.released?4:3;
  }
  if(r.mode==='wind')return t<.27?0:t<.73?1:2;
  return !r.released?2:t<.76?3:4;
 }
 function drawFlight(e,r,t){
  if(r.mode!=='active'||r.action!=='ruinfall'||t<.27||r.released)return;
  const n=clamp((t-.27)/.45,0,1),point=toward(e,r.face,15+n*34);
  paintFx(art.ruinfall_fx,0,frame(n),point.x,point.y-r.lift-71+n*43,1.07,r.face,Math.min(1,n*5));
 }
 function drawStrikes(r){
  for(const p of r.strikes??[]){
   const t=(r.time-p.born)/impactTime[p.kind];
   if(t<0||t>=1)continue;
   if(p.kind==='fracture')paintFx(art.effects,2,frame(t,2),p.x,p.y+3,.70,0,.48+t*.47,true);
   else{
    const flight=1-t*t,c=frame(t,8),side=p.mirrored?-1:1;
    cx.save();cx.translate(p.x-side*100*flight,p.y-180*flight);cx.scale(side,1);
    cx.globalAlpha*=Math.min(1,t*8);
    cell(art.judgment_fx,c>>2,c%4,0,0,{...fx,anchorX:194,anchorY:208,scale:.87});
    cx.restore();
   }
  }
 }
 const previousDraw=drawEnemy;
 drawEnemy=function(e){
  if(!isChampion(e))return previousDraw.apply(this,arguments);
  if(e.dead)return;
  warm();
  const r=motion(e),i=form(e),t=progress(r),shift=e.phaseSequence?.transition??0,lift=r.lift??0;
  const dir=heroDir(r.mode==='approach'?e.face:r.face);
  shadow(e.x,e.y+2,34+i*3,10+i,.44-lift/530);
  if(i===4&&!shift)drawFlight(e,r,t);
  cx.save();if(e.flash>0)cx.filter='brightness(1.20)';
  let drawn;
  if(r.mode==='arrival')drawn=cell(art.life_one,0,frame(t),e.x,e.y);
  else if(shift)drawn=cell(i===4?art.life_two:art.life_one,i===4?0:i,frame(1-shift/shiftTime),e.x,e.y);
  else if(r.mode==='approach'){
   const walk=art[names[i]+'_walk'],cycle=[1,0,2,0];
   drawn=cell(walk,dir,e.moving?cycle[Math.floor(e.anim*8)%4]:0,e.x,e.y);
  }else{
   const sheet=art[names[i]+(r.action===rotations[i][0]?'_strike':'_cast')];
   drawn=cell(sheet,dir,i===4?finalPose(r,t):pose(r,t),e.x,e.y-lift);
  }
  cx.restore();if(!drawn)previousDraw.apply(this,arguments);
  for(const b of r.beams??[])drawBeam(b,r.time);
  drawStrikes(r);
 };
 const previousProj=drawProj;
 drawProj=function(p){
  if(!p.championOwner)return previousProj.apply(this,arguments);
  warm();
  const age=Math.max(0,G.time-p.born),rise=Math.max(0,1-age/.21)**2,a=Math.atan2(p.vy,p.vx);
  const mantle=p.form===2;
  paintFx(mantle?art.void_fx:art.effects,mantle?2:1,1+Math.floor(age*14)%2,p.x+p.ox*rise,p.y+p.oy*rise-7,
   mantle?.32:.39,mantle?a-.85:a);
 };
 const previousKill=killEnemy;
 killEnemy=function(e,silent){
  const sc=G.scene,real=isChampion(e)&&!e.dead&&!silent,result=previousKill.apply(this,arguments);
  if(!real||!e.dead)return result;
  const r=motion(e);
  warm();clear(e,r);
  const born=G.time,item={y:e.y,draw(){
   const t=(G.time-born)/1.40;
   if(t>=1){sc.props=sc.props.filter(o=>o!==item);return;}
   cx.save();cx.globalAlpha*=Math.min(1,(1-t)*4);cell(art.life_two,1,frame(t),e.x,e.y);cx.restore();
  }};
  sc.props.push(item);cue(sc,r,art.ruinfall_fx,3,e.x,e.y+5,1.12,1.0,{ground:true});
  return result;
 };
 return {warm};
})();
