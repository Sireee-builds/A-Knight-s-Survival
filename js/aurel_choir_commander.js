/* Three full bars for the Choir Commander in the Fallen Gardens and Grand Arena. */
const CHOIR_COMMANDER=(()=>{
 const type='choir_commander',gates=[{refill:true},{refill:true}],arrival=1.28,changeTime=1.42;
 const forms=['Banner Guard','Exalted Standardbearer','Crownless Conductor'];
 const rotations=[['sweep','thrust','order'],['cleave','standard','rally','cleave'],['dive','chorus','verdict','dive','verdict']];
 const movement=[1,1.12,1.23],tempo=[1,1.10,1.19];
 const moves={
  sweep:{reach:142,wind:.57,active:.53,recover:.64},thrust:{reach:192,wind:.63,active:.53,recover:.68},
  order:{reach:290,wind:.78,active:.6,recover:.73},cleave:{reach:172,wind:.60,active:.82,recover:.65},
  standard:{reach:390,wind:.77,active:.70,recover:.68},rally:{reach:318,wind:.65,active:.61,recover:.65},
  dive:{reach:342,wind:.69,active:.92,recover:.72},chorus:{reach:319,wind:.87,active:.91,recover:.74},
  verdict:{reach:438,wind:.79,active:.97,recover:.78}
 };
 const poses={sweep:'base_sweep',thrust:'base_thrust',order:'base_order',cleave:'exalted_cleave',standard:'exalted_standard',
  rally:'exalted_rally',dive:'crownless_dive',chorus:'crownless_chorus',verdict:'crownless_verdict'};
 const walks=['base_walk','exalted_walk','crownless_walk'];
 const body={cellWidth:512,cellHeight:512,anchorX:256,anchorY:449,scale:.68};
 const fx={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 const alphaFile=name=>'assets/aurelhaven/choir_commander_'+name+'.webp?v=20261204choir';
 let art;
 function warm(){
  if(art)return art;
  art={};
  for(const n of [...walks,...Object.values(poses),'effects','crownless_fx','life']){
   const sheet=BOSS_ANIMATION.load(alphaFile(n));BOSS_ANIMATION.start?.(sheet);art[n]=sheet;
  }
  return art;
 }
 const isBoss=e=>e?.type===type&&(e.arenaFoe||G.scene?.map?.chapter===true);
 const phase=e=>e.phaseSequence?.index??0;
 const stepTo=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
 const ray=(sc,p,a,d,r)=>RavenCombatGeometry.rayDistance(sc,p.x,p.y,a,d,r);
 const slot=t=>Math.min(3,Math.floor(clamp(t,0,1)*4));
 const progress=r=>clamp(1-r.left/r.total,0,1);
 function enter(r,mode,time){Object.assign(r,{mode,left:time,total:time});}
 function clear(sc,e){
  if(sc.enc?.attacks)sc.enc.attacks=sc.enc.attacks.filter(p=>p.source!==e.id);
  projs=projs.filter(p=>p.choirOwner!==e.id);
 }
 function motion(e){
  if(e.choirMotion)return e.choirMotion;
  const fresh=e.state==='spawn',time=fresh?arrival:.34;
  if(!fresh){e.state='move';clear(G.scene,e);}
  return e.choirMotion={mode:fresh?'arrival':'approach',left:time,total:time,face:e.face??Math.PI/2,turn:0,time:0};
 }
 function targets(sc){
  const altar=sc.enc?.defense;
  return altar?.hp>0&&!altar.failed?[P,altar]:[P];
 }
 function clearPath(sc,p,target){
  const d=dist(p,target),a=Math.atan2(target.y-p.y,target.x-p.x);
  // The altar's own footprint can border its target point.
  return ray(sc,p,a,Math.max(0,d-(target===P?2:24)),6)>=d-(target===P?4:27);
 }
 function arc(sc,e,a,length,width,damage){
  for(const p of targets(sc)){
   const d=dist(e,p),angle=Math.atan2(p.y-e.y,p.x-e.x);
   if(d<=length+p.r&&Math.abs(angDiff(angle,a))<=width&&clearPath(sc,e,p))hitTarget(e,p,e.dmg*damage);
  }
 }
 function artFrame(sheet,row,col,x,y,cell=body){
  return BOSS_ANIMATION.draw(sheet,{...cell,row,column:col},x,y);
 }
 function fxFrame(sheet,row,col,x,y,scale,angle=0,fade=1){
  const ground=row===3||sheet===art.crownless_fx&&row===0;
  cx.save();cx.translate(x,y);cx.rotate(angle);cx.globalAlpha*=fade;
  artFrame(sheet,row,col,0,0,{...fx,anchorY:ground?222:128,scale});cx.restore();
 }
 function cue(sc,row,x,y,scale,time,angle=0,sheet=art.effects){
  const born=G.time,item={y,draw(){
   const t=(G.time-born)/time;
   if(t>=1){sc.props=sc.props.filter(o=>o!==item);return;}
   fxFrame(sheet,row,slot(t),x,y,scale,angle,Math.min(1,(1-t)*4));
  }};
  sc.props.push(item);
 }
 function swipe(sc,e,r,second=false){
  const cleave=r.action==='cleave',a=r.face+(cleave?(second?.42:-.33):0),reach=cleave?157:136;
  arc(sc,e,a,reach,cleave?.73:.90,cleave?(second?1.12:.97):1.04);
  const p=stepTo(e,a,77);cue(sc,0,p.x,p.y-39,cleave?1.04:.84,.44,a);
  sfx('swing');
 }
 function lineHit(sc,e,target,face,length,width){
  const dx=target.x-e.x,dy=target.y-e.y,c=Math.cos(face),s=Math.sin(face);
  const f=dx*c+dy*s;
  return f>=0&&f<=length+target.r&&Math.abs(dy*c-dx*s)<=width+target.r&&clearPath(sc,e,target);
 }
 function thrust(sc,e,r){
  const length=ray(sc,e,r.face,156,7);
  for(const p of targets(sc))if(lineHit(sc,e,p,r.face,length,17))hitTarget(e,p,e.dmg*1.15);
  const p=stepTo(e,r.face,Math.min(84,length*.65));cue(sc,0,p.x,p.y-39,.74,.35,r.face);sfx('swing');
 }
 function note(e,p,at,a,speed,power){
  if(pointInWalls(p.x,p.y))return;
  projs.push({x:p.x,y:p.y,r:8,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,from:'e',kind:'choir-note',sourceType:type,choirOwner:e.id,
   dmg:e.dmg*power,born:G.time,life:2.1,ox:at.x-p.x,oy:at.y-p.y,crownless:phase(e)===2,col:'#f4cd80'});
 }
 function toll(sc,e,r,second=false){
  const crownless=r.action==='chorus',gap=r.face+(second?-.52:.52),count=crownless?16:14;
  for(let i=0;i<count;i++){
   const a=r.face+i*TAU/count+(second?.15:0);
   if(Math.abs(angDiff(a,gap))<(crownless?.41:.49))continue;
   const p=stepTo(e,a,50);
   note(e,p,{x:p.x,y:p.y-21},a,crownless?(second?285:250):222,crownless?.68:.75);
  }
  cue(sc,3,e.x,e.y+5,crownless?1.24:1.04,.64,0,crownless?art.crownless_fx:art.effects);
  sfx('slam');
 }
 const standardOrigins=[[[94,-182],[-99,-173],[103,-175],[95,-188]],[[34,-163],[-75,-139],[82,-135],[26,-208]]];
 const rallyOrigins=[[29,-177],[-27,-178],[27,-178],[-42,-181]];
 function standardOrigin(e,r){
  const [x,y]=standardOrigins[phase(e)===2?1:0][heroDir(r.face)];return{x:e.x+x,y:e.y+y};
 }
 function rally(sc,e,r){
  const [x,y]=rallyOrigins[heroDir(r.face)],at={x:e.x+x,y:e.y+y};
  for(const off of [-.56,-.38,-.19,0,.19,.38,.56]){
   const a=r.face+off,p=stepTo(e,a,45);
   note(e,p,at,a,259,.68);
  }
  cue(sc,2,at.x,at.y,.47,.39,r.face);sfx('orb');
 }
 const beamTime=.55;
 function beam(sc,e,r,second=false){
  const final=r.action==='verdict',a=r.face+(final?(second?.23:-.23):0),length=ray(sc,e,a,final?430:394,7);
  const p=stepTo(e,a,length);
  (r.beams??=[]).push({a,length,origin:standardOrigin(e,r),end:{x:p.x,y:p.y-14},born:r.time,final,hits:0});
  sfx('orb');
 }
 function beamTick(sc,e,r){
  if(!r.beams?.length)return;
  r.beams=r.beams.filter(b=>r.time-b.born<beamTime);
  for(const b of r.beams){
   const age=r.time-b.born;
   if(age<.10||age>.41)continue;
   const length=b.length*[.48,.92,1,1][slot(age/beamTime)];
   for(const [i,p] of targets(sc).entries()){
    const mark=1<<i;
    if(b.hits&mark||!lineHit(sc,e,p,b.a,length,b.final?23:19))continue;
    const hp=p.hp;hitTarget(e,p,e.dmg*(b.final?1.23:1.06));if(p.hp<hp)b.hits|=mark;
   }
  }
 }
 function paintBeam(b,time){
  const t=(time-b.born)/beamTime,dx=b.end.x-b.origin.x,dy=b.end.y-b.origin.y;
  if(t<0||t>=1)return;
  const col=slot(t),anchorX=(b.final?[37,40,48,48]:[48,48,48,45])[col];
  cx.save();cx.translate(b.origin.x,b.origin.y);cx.rotate(Math.atan2(dy,dx));
  cx.scale(Math.max(1,Math.hypot(dx,dy))/(234-anchorX),b.final?1.17:1);cx.globalAlpha*=Math.min(1,(1-t)*4);
  cx.beginPath();cx.rect(-21,-128,256,256);cx.clip();
  artFrame(b.final?art.crownless_fx:art.effects,1,col,0,0,{...fx,anchorX,scale:1});cx.restore();
 }
 function advance(sc,e,r,t){
  const full=r.action==='thrust'?57:26,dist=full*clamp((t-.09)/.33,0,1),delta=dist-r.offset;
  r.offset=dist;
  if(delta<=0)return;
  const p=stepTo(e,r.face,ray(sc,e,r.face,delta,e.r+3));
  if(Math.hypot(p.x-P.x,p.y-P.y)>e.r*.78+P.r)Object.assign(e,p);
 }
 function dive(sc,e,r,t){
  if(!r.flight){
   const reach=clamp(dist(e,r.goal),44,285);
   r.flight={from:{x:e.x,y:e.y},to:stepTo(e,r.face,ray(sc,e,r.face,reach,e.r+4))};
  }
  const landing=.69,u=clamp((t-.09)/(landing-.09),0,1),slide=u*u*(3-2*u),{from,to}=r.flight;
  e.x=lerp(from.x,to.x,slide);e.y=lerp(from.y,to.y,slide);r.lift=111*Math.sin(Math.PI*u);
  if(t<landing||r.released)return;
  r.released=true;r.lift=0;
  for(const p of targets(sc))if(dist(e,p)<111+p.r&&clearPath(sc,e,p))hitTarget(e,p,e.dmg*1.44);
  cue(sc,0,e.x,e.y+7,1.24,.66,0,art.crownless_fx);shake(6);sfx('slam');
 }
 const release={sweep:swipe,thrust,order:toll,cleave:swipe,standard:beam,rally,chorus:toll,verdict:beam};
 const repeat={cleave:swipe,chorus:toll,verdict:beam};
 function updateBoss(e,dt){
  if(e.dead||P.dead)return;
  warm();
  const sc=G.scene,r=motion(e),form=phase(e);
  e.nameplate=true;e.anim+=dt*movement[form];e.flash-=dt;e.moving=false;r.time+=dt;
  if(r.mode==='arrival'){
   e.state='spawn';r.left-=dt;
   if(r.left<=0){e.state='move';enter(r,'approach',.29);sfx('boss');}
   return;
  }
  const shift=BOSS_PHASES.tick(e,gates,dt,changeTime);
  if(shift==='started'){
   Object.assign(r,{beams:[],flight:null,lift:0,turn:0,face:Math.PI/2});
   clear(sc,e);
   const next=phase(e);
   cue(sc,3,e.x,e.y+5,1.28,1.12,0,next===1?art.effects:art.crownless_fx);
   banner(forms[next],'A fresh health bar · Phase '+(next+1)+' of 3',2.45);sfx('boss');save();
  }else if(shift==='ready')enter(r,'approach',.31);
  if(shift)return;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead||e.hp<=e.healthFloor)return;}
  }
  beamTick(sc,e,r);r.left-=dt*tempo[form];
  if(r.mode==='approach'){
   const pattern=rotations[form],action=pattern[r.turn%pattern.length],spec=moves[action],d=dist(e,P);
   const a=Math.atan2(P.y-e.y,P.x-e.x);e.face=a;
   if(d<=spec.reach&&r.left<=0){
    Object.assign(r,{action,face:a,goal:{x:P.x,y:P.y},released:false,second:false,offset:0,flight:null,lift:0});
    enter(r,'wind',spec.wind);return;
   }
   if(d>spec.reach*.79){
    const angle=a+(e.hw?e.side*.72:0),ox=e.x,oy=e.y;
    step(e,Math.cos(angle),Math.sin(angle),e.spd*movement[form],dt);collideRects(e,sc.walls);
    e.moving=Math.hypot(e.x-ox,e.y-oy)>.12;
   }
   return;
  }
  const spec=moves[r.action];
  if(r.mode==='active'){
   const t=progress(r);
   if(r.action==='dive')dive(sc,e,r,t);
   else{
    const weapon=r.action==='sweep'||r.action==='thrust';
    if(weapon)advance(sc,e,r,t);
    if(!r.released&&t>=(weapon?.36:.25)){r.released=true;release[r.action](sc,e,r);}
    if(!r.second&&t>=.62&&repeat[r.action]){r.second=true;repeat[r.action](sc,e,r,true);}
   }
  }
  if(r.left>0)return;
  if(r.mode==='wind')enter(r,'active',spec.active);
  else if(r.mode==='active'){r.lift=0;enter(r,'recover',spec.recover);}
  else{r.turn++;enter(r,'approach',.26);}
 }
 const priorUpdate=updateEnemy;
 updateEnemy=function(e,dt){return isBoss(e)?updateBoss(e,dt):priorUpdate.apply(this,arguments);};
 const priorHurt=hurtEnemy;
 hurtEnemy=function(e){
  if(isBoss(e)&&!e.dead){
   const r=motion(e),gate=BOSS_PHASES.prepare(e,gates);
   if(r.mode==='arrival'||gate.transition>0||e.hp-e.healthFloor<1)return false;
  }
  return priorHurt.apply(this,arguments);
 };
 function pose(r,t){
  if(r.mode==='wind')return t<.46?0:1;
  if(r.mode==='recover')return 3;
  if(r.action==='dive')return r.released?3:t<.25?1:2;
  if((r.action==='cleave'||r.action==='chorus')&&r.second)return 3;
  return r.released?2:1;
 }
 const priorDraw=drawEnemy;
 drawEnemy=function(e){
  if(!isBoss(e))return priorDraw.apply(this,arguments);
  if(e.dead)return;
  warm();
  const r=motion(e),form=phase(e),t=progress(r),shift=e.phaseSequence?.transition??0,altitude=r.lift??0;
  const dir=heroDir(r.mode==='approach'?e.face:r.face);
  shadow(e.x,e.y+3,35+form*6,10+form*2,.48-altitude/430);
  cx.save();if(e.flash>0)cx.filter='brightness(1.20)';
  let drawn;
  if(r.mode==='arrival')drawn=artFrame(art.life,0,slot(t),e.x,e.y);
  else if(shift)drawn=artFrame(art.life,form,slot(1-shift/changeTime),e.x,e.y);
  else if(r.mode==='approach'){
   const walk=art[walks[form]],cycle=walk.naturalWidth===2048?[1,2,3,0]:[1,0,2,0];
   drawn=artFrame(walk,dir,e.moving?cycle[Math.floor(e.anim*8)%4]:0,e.x,e.y);
  }else drawn=artFrame(art[poses[r.action]],dir,pose(r,t),e.x,e.y-altitude);
  cx.restore();if(!drawn)priorDraw.apply(this,arguments);
  for(const b of r.beams??[])paintBeam(b,r.time);
 };
 const priorProj=drawProj;
 drawProj=function(p){
  if(!p.choirOwner)return priorProj.apply(this,arguments);
  const age=Math.max(0,G.time-p.born),rise=Math.max(0,1-age/.19)**2,a=Math.atan2(p.vy,p.vx);
  const sheet=p.crownless?art.crownless_fx:art.effects;
  fxFrame(sheet,2,Math.floor(age*15)%4,p.x+p.ox*rise,p.y+p.oy*rise-6,p.crownless?.42:.36,a);
 };
 const priorKill=killEnemy;
 killEnemy=function(e,silent){
  const sc=G.scene,real=isBoss(e)&&!e.dead&&!silent;
  const result=priorKill.apply(this,arguments);
  if(!real||!e.dead)return result;
  warm();clear(sc,e);
  if(sc.aurelFoeDeaths)sc.aurelFoeDeaths=sc.aurelFoeDeaths.filter(o=>o.atlas!=='boss_choir_commander_death'||o.start!==G.time);
  const start=G.time,item={y:e.y,draw(){
   const t=(G.time-start)/1.36;
   if(t>=1){sc.props=sc.props.filter(o=>o!==item);return;}
   cx.save();cx.globalAlpha*=Math.min(1,(1-t)*4);artFrame(art.life,3,slot(t),e.x,e.y);cx.restore();
  }};
  sc.props.push(item);cue(sc,3,e.x,e.y+5,.93,.85,0,art.crownless_fx);
  return result;
 };
 return {warm};
})();
