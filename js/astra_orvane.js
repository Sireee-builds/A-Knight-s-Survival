/* The Severed Span fight and Aldric’s rematch share the Zealot’s actions. */
(()=>{
 const type='high_zealot_orvane',lancer='comet_lancer',chapter='33-anchor';
 const A=ASTRAVALE,C=ASTRA_CAMPAIGN,{point}=ASTRA_MAPS;
 const gates=[{at:.5}],entrance=1.28,evolution=1.43;
 const body={cellWidth:448,cellHeight:448,anchorX:224,anchorY:397,scale:.87};
 const guard={cellWidth:192,cellHeight:192,anchorX:96,anchorY:172,scale:.69};
 const effectCell={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 const load=name=>BOSS_ANIMATION.load('assets/astravale/'+name+'.webp?v=20261204orvane-polish');
 const art={weapon:[load('orvane_zealot'),load('orvane_riftbound')],
  sweep:load('orvane_rift_sweep'),rift:load('orvane_rift_effects'),
  volley:[load('orvane_star_volley'),load('orvane_rift_volley')],
  summon:load('orvane_summon'),step:load('orvane_rift_step'),life:load('orvane_lifecycle'),
  effects:load('orvane_effects'),scenes:load('orvane_scenes'),lancer:load('comet_lancer')};
 const tip=[
  [[-58,-138],[-133,-148],[131,-146],[100,-173]],
  [[84,-155],[-113,-147],[118,-154],[112,-173]]
 ];
 const sweepTips=[
  [[-66,-158],[108,-99],[82,-59]],[[-81,-157],[-98,-108],[-78,-65]],
  [[-65,-156],[99,-118],[71,-67]],[[54,-159],[95,-133],[81,-85]]
 ];
 const actions={
  sweep:{range:150,wind:.58,active:.47,recover:.66},
  volley:{range:328,wind:.73,active:.56,recover:.65},
  summon:{range:350,wind:.82,active:.55,recover:.65},
  step:{range:318,wind:.48,active:.75,recover:.56}
 };
 const rotations=[['sweep','volley','summon'],['sweep','volley','step']];
 const isOrvane=e=>e?.type===type&&(e.arenaFoe||G.scene?.id===chapter);
 const phase=e=>e.phaseSequence?.index??0;
 const state=e=>e.orvane??={mode:'entrance',total:entrance,left:entrance,clock:0,turn:0,angle:Math.PI/2,shots:[]};
 function move(e,r){
  if(r.mode!=='approach'&&r.action)return r.action;
  const set=rotations[phase(e)],id=set[r.turn%set.length];
  return id==='summon'&&r.summoned?'volley':id;
 }
 const progress=r=>clamp(1-r.left/r.total,0,1);
 const frame=t=>Math.min(3,Math.floor(clamp(t,0,1)*4));
 function enter(r,mode,total){Object.assign(r,{mode,total,left:total});}
 function paint(sheet,column,row,x,y,cell=body){
  return BOSS_ANIMATION.draw(sheet,{...cell,column,row},x,y);
 }
 function fx(sheet,row,column,x,y,scale,angle=0,alpha=1){
  cx.save();cx.translate(x,y);cx.rotate(angle);cx.globalAlpha*=alpha;
  paint(sheet,column,row,0,0,{...effectCell,scale});cx.restore();
 }
 function effect(sc,sheet,row,x,y,scale,duration=.54,angle=0){
  const start=G.time,item={y,draw(){
   const age=(G.time-start)/duration;
   if(age>=1){sc.props=sc.props.filter(prop=>prop!==item);return;}
   fx(sheet,row,frame(age),x,y,scale,angle,Math.min(1,(1-age)*3));
  }};
  sc.props.push(item);
 }
 const gap=(sc,p)=>sc.orvaneGaps?.some(w=>inRect(p,w));
 function safeAfterBreak(sc,e){
  const map=sc.map;
  sc.enc.spanBroken=true;C.syncOrvaneBridge(sc);
  for(const g of sc.orvaneGaps)
   effect(sc,art.scenes,1,g.x+g.w/2,g.y+g.h/2,.70,.86,g.h>g.w?Math.PI/2:0);
  if(gap(sc,e))Object.assign(e,point(map.arena));
  for(const add of enemies)if(add.orvaneOwner===e.id&&gap(sc,add))killEnemy(add,true);
  if(gap(sc,P)){
   hurtPlayer(27,e);
   Object.assign(P,point(map.orvane.safe),{vx:0,vy:0,dodgeT:0});
   snapCamera();
  }
  save();
 }
 function fall(e,r){
  r.shots=[];e.state='spawn';enter(r,'fall',.63);
  effect(G.scene,art.scenes,1,e.x,e.y,.64,.61);sfx('slam');
 }
 function sweep(r,t,form){
  const motion=clamp(form?(t-.19)/.59:(t-.12)/.73,0,1),angle=r.angle+lerp(-.91,.91,motion);
  return {motion,angle,reach:(form?166:146)*(.49+.51*Math.sin(Math.PI*motion))};
 }
 function doSweep(sc,e,r,t,previous){
  const form=phase(e),s=sweep(r,t,form);
  const start=form?.19:.12;
  const travel=(clamp((t-start)/.42,0,1)-clamp((previous-start)/.42,0,1))*(form?61:35);
  e.x+=Math.cos(r.angle)*travel;e.y+=Math.sin(r.angle)*travel;
  if(gap(sc,e))return fall(e,r);
  collideRects(e,sc.orvaneWalls??sc.walls);
  if(s.motion<=0||s.motion>=1)return;
  if(!r.released){r.released=true;sfx('swing');}
  const dx=P.x-e.x,dy=P.y-e.y;
  if(r.hit||Math.hypot(dx,dy)>s.reach+P.r||Math.abs(angDiff(Math.atan2(dy,dx),s.angle))>.31)return;
  r.hit=true;hitTarget(e,P,e.dmg*(form?1.15:1));
  effect(sc,art.effects,1,P.x,P.y-12,.26,.33);
 }
 function queueVolley(e,r){
  const form=phase(e),offsets=form?[0,-.20,.20,-.39,.39]:[0,-.19,.19];
  const [tx,ty]=tip[form][heroDir(r.angle)];
  const x=e.x+tx,y=e.y+ty;
  const targetX=P.x,targetY=P.y-15;
  const aim=Math.atan2(targetY-y,targetX-x);
  r.release={x,y,clock:r.clock};
  r.shots=offsets.map((offset,i)=>({x,y,angle:aim+offset,due:r.clock+i*(form?.077:.105)}));
  sfx('orb');
 }
 function launch(e,r){
  while(r.shots.length&&r.shots[0].due<=r.clock){
   const p=r.shots.shift(),speed=phase(e)?332:289;
   projs.push({x:p.x,y:p.y,vx:Math.cos(p.angle)*speed,vy:Math.sin(p.angle)*speed,
    r:10,from:'e',dmg:e.dmg*.79,life:1.86,born:G.time,kind:'orvane-star',col:'#cfc1f3',orvaneOwner:e.id,sourceType:type});
  }
 }
 function summon(sc,e,r){
  r.summoned=true;
  const points=sc.map?.orvane?.adds?.map(point)??[{x:e.x-137,y:e.y+34},{x:e.x+137,y:e.y+34}];
  for(const at of points){
   const add=spawnEnemy(lancer,at.x,at.y);
   add.orvaneOwner=e.id;add.t=.61;collideRects(add,sc.walls);
   effect(sc,art.scenes,0,add.x,add.y-42,.61,.72);
  }
  sfx('bless');
 }
 function riftFits(sc,x,y,radius){
  if(x<radius||y<radius||x>sc.w-radius||y>sc.h-radius)return false;
  for(const w of sc.walls){
   const dx=x-clamp(x,w.x,w.x+w.w),dy=y-clamp(y,w.y,w.y+w.h);
   if(dx*dx+dy*dy<radius*radius)return false;
  }
  return !(sc.circles??[]).some(c=>(c.hp===undefined||c.hp>0)&&Math.hypot(c.x-x,c.y-y)<c.r+radius);
 }
 function riftLanding(sc,e,target,heading){
  function reachable(x,y){
   const length=Math.hypot(x-e.x,y-e.y);
   if(length<36||length>262||!riftFits(sc,x,y,e.r+4))return false;
   const samples=Math.ceil(length/8);
   for(let i=1;i<samples;i++)
    if(!riftFits(sc,lerp(e.x,x,i/samples),lerp(e.y,y,i/samples),e.r-3))return false;
   return true;
  }
  for(const radius of [62,88])for(const offset of [0,.70,-.70,1.45,-1.45,2.1,-2.1,Math.PI]){
   const a=heading+offset,x=target.x+Math.cos(a)*radius,y=target.y+Math.sin(a)*radius;
   if(reachable(x,y))return {x,y};
  }
  const stop=Math.min(252,dist(e,target));
  for(let length=stop;length>=36;length-=16){
   const x=e.x+Math.cos(heading)*length,y=e.y+Math.sin(heading)*length;
   if(reachable(x,y))return {x,y};
  }
  return null;
 }
 function rift(sc,e,r,t){
  if(r.released&&!r.rift){enter(r,'recover',.40);return;}
  if(!r.rift&&t>=.11){
   const target=r.target??{x:P.x,y:P.y},to=riftLanding(sc,e,target,r.angle);
   if(!to){enter(r,'recover',.40);return;}
   r.rift={to,angle:Math.atan2(target.y-to.y,target.x-to.x),stage:0};
   effect(sc,art.rift,0,e.x,e.y-84,.81,.42);sfx('dash');
  }
  const shift=r.rift;
  if(!shift)return;
  if(shift.stage===0&&t>=.36){
   shift.stage=1;e.state='spawn';
   Object.assign(e,shift.to,{face:shift.angle});r.angle=shift.angle;
   effect(sc,art.rift,0,e.x,e.y-84,.87,.46);
  }
  if(shift.stage===1&&t>=.57){shift.stage=2;e.state='move';}
  if(!r.released&&t>=.74){
   r.released=true;
   const x=e.x+Math.cos(r.angle)*24,y=e.y+Math.sin(r.angle)*24;
   effect(sc,art.rift,1,x,y-8,.66,.36,r.angle);
   sfx('swing');
   const dx=P.x-e.x,dy=P.y-e.y;
   if(Math.hypot(dx,dy)<=105+P.r&&Math.abs(angDiff(Math.atan2(dy,dx),r.angle))<=.72)
    hitTarget(e,P,e.dmg*1.03);
  }
 }
 function approach(sc,e,r,action,dt){
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,ox=e.x,oy=e.y;
  e.face=Math.atan2(dy,dx);
  const travel=Math.min(e.spd*(phase(e)?1.13:1)*dt,Math.max(0,d-action.range*.78));
  if(travel){
   const angle=e.face+(e.hw?e.side*.69:0);
   e.x+=Math.cos(angle)*travel;e.y+=Math.sin(angle)*travel;collideRects(e,sc.walls);
  }
  const distance=Math.hypot(e.x-ox,e.y-oy);
  e.moving=travel>0&&distance>.08;
  if(e.moving)r.stride=((r.stride??0)+Math.min(distance,travel)/72)%1;
  if(d<=action.range&&r.left<=0){
   r.action=move(e,r);r.angle=e.face;r.released=false;r.hit=false;
   delete r.release;delete r.rift;
   if(r.action==='step')r.target={x:P.x,y:P.y};
   enter(r,'windup',action.wind);
  }
 }
 function updateOrvane(e,dt){
  if(P.dead||e.dead)return;
  const sc=G.scene,r=state(e);
  e.nameplate=true;e.moving=false;e.anim+=dt;e.flash-=dt;r.clock+=dt;
  if(r.mode==='fall'){
   r.left-=dt;
   if(r.left<=0)killEnemy(e);
   return;
  }
  if(r.mode==='entrance'){
   e.state='spawn';r.left-=dt;
   if(sc.id===chapter)sc.bossEntranceFocus??={x:e.x,y:e.y-61};
   if(r.left<=0){
    e.state='move';delete sc.bossEntranceFocus;enter(r,'approach',.35);sfx('boss');
   }
   return;
  }
  const change=BOSS_PHASES.tick(e,gates,dt,evolution);
  if(change==='started'){
   r.shots=[];projs=projs.filter(p=>p.orvaneOwner!==e.id);r.turn=0;
   delete r.release;e.face=r.angle=Math.PI/2;
   if(sc.map?.orvane)safeAfterBreak(sc,e);
   effect(sc,art.scenes,2,e.x,e.y-67,.71,.91);
   banner('Orvane becomes Riftbound',sc.map?.orvane?'The outer edges give way.':'The rift opens around his staff.',2.1);
   sfx('slam');return;
  }
  if(change==='ready')enter(r,'approach',.33);
  if(change)return;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);}
   if(e.dead||e.hp<=e.healthFloor)return;
  }
  launch(e,r);
  const previous=progress(r),id=move(e,r),action=actions[id];r.left-=dt;
  if(r.mode==='approach')return approach(sc,e,r,action,dt);
  if(r.mode==='active'){
   const t=progress(r);
   if(id==='sweep')doSweep(sc,e,r,t,previous);
   else if(id==='step')rift(sc,e,r,t);
   else if(!r.released&&t>=.27){
    r.released=true;
    if(id==='volley'){queueVolley(e,r);launch(e,r);}
    else summon(sc,e,r);
   }
  }
  if(r.left>0)return;
  if(r.mode==='windup')enter(r,'active',action.active);
  else if(r.mode==='active')enter(r,'recover',action.recover);
  else if(r.mode==='recover'){r.turn++;enter(r,'approach',.23);}
 }
 function updateLancer(e,dt){
  if(P.dead||e.dead)return;
  const r=e.comet??={mode:'spawn',time:.59,angle:e.face};
  e.anim+=dt;e.flash-=dt;e.moving=false;r.time-=dt;
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);
  if(r.mode==='walk'){
   e.face=a;
   if(d>61)step(e,dx/d,dy/d,e.spd,dt);
   if(d<125&&r.time<=0){r.angle=a;r.mode='windup';r.time=.45;}
  }else if(r.time<=0){
   if(r.mode==='windup'){
    if(d<118&&Math.abs(angDiff(a,r.angle))<.53)hitTarget(e,P,e.dmg);
    r.mode='strike';r.time=.24;sfx('swing');
   }else if(r.mode==='strike'){r.mode='recover';r.time=.43;}
   else{e.state='move';r.mode='walk';r.time=.56;}
  }
  collideRects(e,G.scene.walls);
 }
 const oldUpdate=updateEnemy;
 updateEnemy=function(e,dt){
  if(isOrvane(e))return updateOrvane(e,dt);
  if(e.type===lancer)return updateLancer(e,dt);
  return oldUpdate.apply(this,arguments);
 };
 const oldHit=hurtEnemy;
 hurtEnemy=function(e){
  if(isOrvane(e)){
   const r=state(e),gate=BOSS_PHASES.prepare(e,gates);
   if(r.mode==='entrance'||r.mode==='fall'||r.rift?.stage===1||gate.transition>0||e.hp<=e.healthFloor)return false;
  }
  return oldHit.apply(this,arguments);
 };
 function actionPose(r,t){
  if(r.mode==='windup')return t<.47?0:1;
  if(r.mode==='active')return r.released?2:1;
  return 3;
 }
 const riftOpacity=(r,t)=>r.mode==='active'&&r.rift?
  r.rift.stage===0?1-clamp((t-.12)/.24,0,1):clamp((t-.40)/.19,0,1):1;
 function evolvedSweepPose(r,t){
  if(r.mode==='windup')return t<.26?-1:0;
  if(r.mode==='active')return t<.19?0:t<.43?1:t<.69?2:3;
  return t<.50?3:-1;
 }
 const oldDraw=drawEnemy;
 drawEnemy=function(e){
  if(!isOrvane(e)&&e.type!==lancer)return oldDraw.apply(this,arguments);
  if(e.dead)return;
  if(e.type===lancer){
   const r=e.comet,dir=heroDir(r&&r.mode!=='walk'?r.angle:e.face);
   const col=r?.mode==='strike'?2:r?.mode==='recover'?3:e.moving?Math.floor(e.anim*10)%2:0;
   shadow(e.x,e.y,13,4,.29);
   if(!paint(art.lancer,col,dir,e.x,e.y,guard))oldDraw.apply(this,arguments);
   return;
  }
  const r=state(e),form=phase(e),change=e.phaseSequence?.transition??0,t=progress(r),id=move(e,r);
  const dir=heroDir(r.mode==='approach'?e.face:r.angle);
  if(r.mode==='fall'){
   cx.save();cx.globalAlpha=1-t;
   paint(art.life,frame(t),3,e.x,e.y+110*t*t);cx.restore();return;
  }
  const stepActive=id==='step'&&!change&&r.mode!=='entrance'&&r.mode!=='approach';
  const opacity=stepActive?riftOpacity(r,t):1;
  if(opacity<=0)return;
  shadow(e.x,e.y+4,form?35:28,8,.36*opacity);
  cx.save();cx.globalAlpha*=opacity;if(e.flash>0)cx.filter='brightness(1.25)';
  let drawn;
  if(r.mode==='entrance')drawn=paint(art.life,frame(t),0,e.x,e.y);
  else if(change)drawn=paint(art.life,frame(1-change/evolution),1,e.x,e.y);
  else if(r.mode==='approach'){
   const column=e.moving?[1,0,2,0][Math.floor((r.stride??0)*4)%4]:0;
   drawn=paint(art.weapon[form],column,dir,e.x,e.y);
  }else if(id==='sweep'&&form){
   const column=evolvedSweepPose(r,t);
   drawn=(column>=0&&paint(art.sweep,column,dir,e.x,e.y))||paint(art.weapon[form],0,dir,e.x,e.y);
  }else if(id==='sweep'){
   const column=r.mode==='windup'?(t<.30?0:3):r.mode==='active'?(t<.2?3:t<.70?4:5):t<.67?5:0;
   drawn=paint(art.weapon[form],column,dir,e.x,e.y);
  }else if(stepActive){
   const column=r.mode==='windup'?(t<.51?0:1):r.mode==='active'?(r.rift?.stage>=1?(t>.91?3:2):1):
    r.rift&&t<.58?3:-1;
   drawn=column<0?paint(art.weapon[form],0,dir,e.x,e.y):paint(art.step,column,dir,e.x,e.y);
  }else{
   const artSet=id==='volley'?art.volley[form]:art.summon;
   drawn=paint(artSet,actionPose(r,t),dir,e.x,e.y);
  }
  cx.restore();if(!drawn)oldDraw.apply(this,arguments);
  if(change||r.mode!=='active')return;
  if(id==='sweep'){
   const s=sweep(r,t,form);
   if(s.motion>0&&s.motion<1){
    const [x,y]=form?sweepTips[dir][evolvedSweepPose(r,t)-1]:
     [Math.cos(s.angle)*s.reach*.62,-20+Math.sin(s.angle)*s.reach*.62];
    fx(art.effects,3,frame(s.motion),e.x+x,e.y+y,form?.33:.48,s.angle,Math.sin(s.motion*Math.PI)*.91);
   }
  }else if(id==='volley'&&r.release){
   const age=clamp((r.clock-r.release.clock)/.25,0,1);
   if(age<1)fx(art.effects,1,frame(age),r.release.x,r.release.y,.34,0,1-age);
  }
 };
 const oldProjectile=drawProj;
 drawProj=function(p){
  if(!p.orvaneOwner)return oldProjectile.apply(this,arguments);
  const age=G.time-p.born,angle=Math.atan2(p.vy,p.vx);
  fx(art.effects,0,age<.12?0:1+Math.floor(age*12)%3,p.x,p.y,.31,angle);
 };
 const oldCombat=updateCombat;
 updateCombat=function(){
  const sc=G.scene;
  if(sc?.id!==chapter&&!RUN?.arena)return oldCombat.apply(this,arguments);
  const shots=projs.filter(p=>p.orvaneOwner);
  const result=oldCombat.apply(this,arguments);
  for(const p of shots)if(p.life<=0)effect(sc,art.effects,1,p.x,p.y,.30,.44);
  return result;
 };
 const oldKill=killEnemy;
 killEnemy=function(e,silent){
  const main=isOrvane(e),animate=main&&!e.dead&&!silent,sc=G.scene;
  const result=oldKill.apply(this,arguments);
  if(!animate||!e.dead)return result;
  const r=state(e),x=e.x,y=e.y,form=phase(e);
  delete sc.bossEntranceFocus;
  projs=projs.filter(p=>p.orvaneOwner!==e.id);
  for(const add of enemies)if(add.orvaneOwner===e.id&&!add.dead)oldKill(add,true);
  if(r.mode==='fall')return result;
  const at=G.time,item={y,draw(){
   const age=(G.time-at)/1.36;
   if(age>=1){sc.props=sc.props.filter(prop=>prop!==item);return;}
   cx.save();cx.globalAlpha=Math.min(1,(1-age)*4);
   paint(art.life,frame(age),form?3:2,x,y);cx.restore();
  }};
  sc.props.push(item);
  return result;
 };
 const oldEnd=endRun;
 endRun=function(){
  const sc=G.scene,kit=sc?.enc?.orvaneKit;
  if(!P?.dead||RUN?.astra!==chapter||!kit||!sc.enc.wave||G.fadeDir)return oldEnd.apply(this,arguments);
  transition(()=>{
   SAVE.potions=kit.potions;SAVE.ward=kit.ward;
   const retry=C.build(chapter),[x,y]=retry.map.orvane.challenge;
   A.present(retry,[x,y+.28],true);
   G.hitstop=0;G.hurt=0;G.prompt=null;
   banner('Pilgrim Anchor checkpoint','Challenge Orvane when you’re ready.',2);save();
  });
 };
})();
