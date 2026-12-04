/* The drowned Ferryman uses the same poses and skills in both encounters. */
(()=>{
 const TYPE='reed_ferryman',R=REEDHAVEN;
 const gates=[{at:.5}],transformTime=1.03,entranceTime=1.3;
 const body={cellWidth:384,cellHeight:384,anchorX:192,anchorY:373,scale:.84};
 const actionBody={...body,cellWidth:448,anchorX:224};
 const fx={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 const load=(name,version='20261204ferry')=>BOSS_ANIMATION.load('assets/reedhaven/ferryman_'+name+'.webp?v='+version);
 const polished=name=>load(name,'20261204ferrypolish');
 const art={body:[load('tollkeeper'),load('admiral')],cast:[load('lantern_cast'),load('tide_cast')],
  sweeps:[polished('oar_sweep'),polished('hook_sweep')],thrust:polished('pole_thrust'),breaker:polished('breaker_cast'),
  life:load('lifecycle'),effects:load('effects'),tide:polished('tide_effects')};
 const moveOrder=[['sweep','thrust','lanterns'],['hook','lanterns','breaker','thrust']];
 const moves={
  sweep:{range:110,wind:.49,active:.41,recovery:.51,arc:.92,damage:1},
  hook:{range:137,wind:.46,active:.59,recovery:.46,arc:1.01,damage:1.13,returns:true},
  thrust:{range:158,wind:.48,active:.33,recovery:.48,arc:.25,damage:1.10},
  lanterns:{range:293,wind:.79,active:.43,recovery:.62},
  breaker:{range:328,wind:.70,active:.46,recovery:.60}
 };
 const isFerryman=e=>e?.type===TYPE&&(e.reedFoe||e.arenaFoe);
 const activePhase=e=>e.phaseSequence?.index??0;
 const round=e=>e.ferryman??={mode:'entrance',time:entranceTime,total:entranceTime,move:0,angle:e.face,lanterns:[]};
 const action=e=>{const sequence=moveOrder[activePhase(e)];return sequence[round(e).move%sequence.length];};
 const progress=r=>clamp(1-r.time/r.total,0,1);
 const frame=t=>Math.min(3,Math.floor(clamp(t,0,1)*4));
 const releaseAt=id=>id==='thrust'?.36:.38;
 function enter(r,mode,time){Object.assign(r,{mode,time,total:time});}
 function effect(row,column,x,y,scale,angle=0,sheet=art.effects){
  cx.save();cx.translate(x,y);cx.rotate(angle);
  BOSS_ANIMATION.draw(sheet,{...fx,row,column,scale},0,0);
  cx.restore();
 }
 function play(sc,y,duration,draw){
  const start=G.time,item={y,draw(){
   const t=(G.time-start)/duration;
   if(t>=1){sc.props=sc.props.filter(prop=>prop!==item);return;}
   draw(frame(t),t);
  }};
  sc.props.push(item);
 }
 function splash(sc,x,y,scale){
  play(sc,y,.46,column=>effect(2,column,x,y-(215-fx.anchorY)*scale,scale,0,art.tide));
 }
 function rockBarge(sc,time){
  if(sc.map?.barge){sc.enc.rockStarted=G.time;sc.enc.rockUntil=G.time+time;}
 }
 function attachLanterns(sc,e,r){
  if(sc.ferryLanterns?.enemy===e)return;
  const item={y:10000,enemy:e,draw(){
   if(e.dead||!enemies.includes(e)){
    sc.props=sc.props.filter(prop=>prop!==item);return;
   }
   for(const light of r.lanterns){
    const t=G.time-light.born,bob=Math.sin(t*9+light.index)*(light.evolved?7:5);
    if(t<0||!inView(light.x,light.y,130))continue;
    const settle=clamp(t/.32,0,1),lift=(1-settle)**2;
    const fuse=clamp((t-light.duration+.32)/.32,0,1);
    cx.save();cx.globalAlpha=(.34+fuse*.30)*(1-lift);
    effect(2,Math.floor(t*8)%4,light.x,light.y+2,light.evolved?.16:.11,light.angle);
    cx.restore();
    const x=light.x+light.handX*lift,y=light.y-24+bob+light.handY*lift-Math.sin(settle*Math.PI)*20;
    const scale=(light.evolved?.30:.24)*(1+Math.sin(fuse*13)*fuse*.17);
    effect(0,Math.floor(t*10)%4,x,y,scale);
   }
  }};
  sc.ferryLanterns=item;sc.props.push(item);
 }
 function updateLanterns(e,r,dt){
  for(const light of r.lanterns){
   const age=G.time-light.born;
   if(age<0)continue;
   const turn=light.angle+Math.sin(age*6+light.index)*.21;
   const acceleration=clamp(age/.26,0,1),fuse=clamp((age-light.duration+.32)/.32,0,1);
   const speed=light.speed*lerp(.58,1,acceleration)*lerp(1,.65,fuse);
   const x=light.x+Math.cos(turn)*speed*dt,y=light.y+Math.sin(turn)*speed*dt;
   if(age>=light.duration||pointInWalls(x,y)){
    light.spent=true;splash(G.scene,light.x,light.y,light.evolved?.54:.40);
    if(light.evolved)play(G.scene,light.y-1,.39,column=>
     effect(1,column,light.x,light.y+3,.41,light.angle,art.tide));
    if(dist(light,P)<light.radius+P.r)hitTarget(e,P,e.dmg*(light.evolved?.98:.79));
    sfx('plop');
   }else Object.assign(light,{x,y});
  }
  r.lanterns=r.lanterns.filter(light=>!light.spent);
 }
 const castingHand=[
  [[-54,-87],[-74,-94],[68,-93],[67,-118]],
  [[-24,-89],[-61,-97],[71,-98],[68,-111]]
 ];
 function lanternCast(e,r){
  const form=activePhase(e),evolved=form>0,offsets=evolved?[-.42,0,.42]:[-.22,.22];
  const [hx,hy]=castingHand[form][heroDir(r.angle)];
  splash(G.scene,e.x+hx,e.y+hy,evolved?.34:.24);
  offsets.forEach((offset,index)=>{
   const angle=r.angle+offset,speed=evolved?138:108;
   const x=e.x+Math.cos(angle)*43,y=e.y+Math.sin(angle)*43;
   r.lanterns.push({x,y,index,angle,speed,evolved,handX:e.x+hx-x,handY:e.y+hy-y+24,
    born:G.time+index*.10,duration:1.20+index*.18,radius:evolved?54:44});
  });
  if(evolved)rockBarge(G.scene,.85);
  sfx('orb');
 }
 function breaker(e,r){
  const x=e.x+Math.cos(r.angle)*61,y=e.y+Math.sin(r.angle)*57-10;
  splash(G.scene,x,y,.63);rockBarge(G.scene,1);
  r.wakes=[[0,0],[-.33,.08],[.33,.15]].map(([off,delay])=>({x,y,angle:r.angle+off,due:G.time+delay}));
  launchWakes(e,r);
  shake(6);sfx('wave');
 }
 function launchWakes(e,r){
  const pending=r.wakes??[];
  for(const {x,y,angle,due} of pending){
   if(due>G.time)continue;
   projs.push({x,y,vx:Math.cos(angle)*315,vy:Math.sin(angle)*315,r:12,dmg:e.dmg*.91,
    from:'e',life:1.45,kind:'ferryman-wake',col:'#b8efd8',born:G.time,sourceType:TYPE});
  }
  if(pending.length)r.wakes=pending.filter(wake=>wake.due>G.time);
 }
 function thrust(e,r,spec){
  const hit=dist(e,P)<=spec.range+P.r&&Math.abs(angDiff(Math.atan2(P.y-e.y,P.x-e.x),r.angle))<=spec.arc;
  const x=e.x+Math.cos(r.angle)*92,y=e.y+Math.sin(r.angle)*92-12;
  play(G.scene,y,.33,column=>effect(3,column,x,y,.34,r.angle,art.tide));
  if(hit){hitTarget(e,P,e.dmg*spec.damage);splash(G.scene,P.x,P.y,.32);}
  sfx('swing');
 }
 const sweepSides=[1,-1,1,1];
 function sweepMotion(r,spec,t){
  const returning=spec.returns&&t>=.55;
  const travel=spec.returns?(returning?(t-.55)/.45:t/.55):t;
  const sweep=clamp((travel-.08)/.84,0,1);
  const facing=heroDir(r.angle);
  const side=spec.returns&&facing===0?-1:sweepSides[facing];
  const turn=(returning?-1:1)*side;
  return {angle:r.angle+lerp(-spec.arc,spec.arc,sweep*sweep*(3-2*sweep))*turn,
   reach:spec.range*(.88+.12*Math.sin(Math.PI*travel)),travel,bit:returning?2:1};
 }
 function sweptHit(e,r,spec,dt){
  const end=progress(r),start=clamp(1-(r.time+dt)/r.total,0,1),samples=Math.max(1,Math.ceil((end-start)/.035));
  const angle=Math.atan2(P.y-e.y,P.x-e.x),range=dist(e,P);
  r.sweepHits??=r.released?1:0;
  for(let i=0;i<=samples;i++){
   const pass=sweepMotion(r,spec,lerp(start,end,i/samples));
   if(pass.travel<.10||pass.travel>.88)continue;
   if(!(r.sweepSounds&pass.bit)){
    r.sweepSounds|=pass.bit;
    sfx('swing');
    if(spec.returns)rockBarge(G.scene,.64);
   }
   if((r.sweepHits&pass.bit)||range>pass.reach+P.r||Math.abs(angDiff(angle,pass.angle))>Math.atan2(P.r+15,range))continue;
   r.sweepHits|=pass.bit;
   hitTarget(e,P,e.dmg*spec.damage*(pass.bit===2?.80:1));
   splash(G.scene,P.x,P.y,.39);
  }
 }
 function stayOnDeck(sc,e){
  const deck=sc.map?.barge?.deck;
  if(!deck)return;
  const [left,top,right,bottom]=deck,cell=REED_MAPS.CELL;
  e.x=clamp(e.x,left*cell+e.r,(right+1)*cell-e.r);
  e.y=clamp(e.y,top*cell+e.r,(bottom+1)*cell-e.r);
 }
 function updateFerryman(e,dt){
  if(e.dead||P.dead)return;
  const sc=G.scene,r=round(e);
  attachLanterns(sc,e,r);
  e.nameplate=true;e.anim+=dt;e.flash-=dt;e.moving=false;
  e.state=r.mode==='entrance'?'spawn':'move';
  if(sc.map?.barge){
   if(r.mode==='entrance')sc.bossEntranceFocus??={x:e.x,y:e.y-75};
   else if(sc.bossEntranceFocus)delete sc.bossEntranceFocus;
   sc.enc.canRock=activePhase(e)>0;
  }
  const phase=BOSS_PHASES.tick(e,gates,dt,transformTime);
  if(phase==='started'){
   r.lanterns=[];r.wakes=[];r.move=0;e.face=r.angle=Math.PI/2;
   rockBarge(sc,transformTime);
   for(const dx of [-70,0,70])splash(sc,e.x+dx,e.y+16,.54);
   banner('The Ferryman rises as the Drowned Admiral','Three lanterns drift over the deck.',2);sfx('wave');return;
  }
  if(phase==='ready'){enter(r,'approach',.36);return;}
  if(phase)return;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);}
   if(e.dead||e.hp<=e.healthFloor)return;
  }
  updateLanterns(e,r,dt);
  launchWakes(e,r);
  r.time-=dt;
  const id=action(e),spec=moves[id];
  if(r.mode==='approach'){
   const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;
   e.face=Math.atan2(dy,dx);
   if(d>spec.range*.71)step(e,dx/d,dy/d,e.spd*(activePhase(e)?1.16:1),dt);
   if(d<=spec.range&&r.time<=0){r.angle=e.face;enter(r,'windup',spec.wind);}
  }else if(r.mode==='active'){
   if(id==='thrust'&&progress(r)<.48)step(e,Math.cos(r.angle),Math.sin(r.angle),170,dt);
   if(id==='sweep'||id==='hook')sweptHit(e,r,spec,dt);
   else if(!r.released&&progress(r)>=releaseAt(id)){
    r.released=true;
    if(id==='lanterns')lanternCast(e,r);
    else if(id==='breaker')breaker(e,r);
    else thrust(e,r,spec);
   }
  }
  collideRects(e,sc.walls);stayOnDeck(sc,e);
  if(r.time>0)return;
  switch(r.mode){
   case 'entrance':enter(r,'approach',.45);sfx('boss');break;
   case 'windup':Object.assign(r,{released:false,sweepHits:0,sweepSounds:0});enter(r,'active',spec.active);break;
   case 'active':enter(r,'recover',spec.recovery);break;
   case 'recover':r.move++;enter(r,'approach',.26);break;
  }
 }
 const oldUpdate=updateEnemy;
 updateEnemy=function(e,dt){
  return isFerryman(e)?updateFerryman(e,dt):oldUpdate.apply(this,arguments);
 };
 const oldDamage=hurtEnemy;
 hurtEnemy=function(e){
  if(isFerryman(e)){
   const phase=BOSS_PHASES.prepare(e,gates);
   if(round(e).mode==='entrance'||phase.transition>0||e.hp<=e.healthFloor)return false;
  }
  return oldDamage.apply(this,arguments);
 };
 function paint(e,image,column,row,cell=body){
  return BOSS_ANIMATION.draw(image,{...cell,column,row},e.x,e.y);
 }
 function paintAction(e,r,id,form,row,t){
  if(id==='sweep'||id==='hook'){
   const spec=moves[id],swing=sweepMotion(r,spec,t);
   const snapping=swing.bit===2?swing.travel>.45:swing.travel<.56;
   const column=r.mode==='windup'?0:r.mode==='recover'?3:snapping?1:2;
   return paint(e,art.sweeps[form],column,row,actionBody);
  }
  if(id==='thrust'){
   const column=form*2+Number(r.mode==='active'&&r.released);
   return paint(e,art.thrust,column,row,actionBody);
  }
  if(id==='breaker'){
   const column=r.mode==='windup'?Number(t>=.42):r.mode==='active'?(r.released?2:1):3;
   return paint(e,art.breaker,column,row,actionBody);
  }
  const column=r.mode==='windup'?Number(t>=.42):r.mode==='active'?(r.released?2:1):t<.22?2:0;
  return paint(e,art.cast[form],column,row);
 }
 function paintSkillMotion(e,r,id,form,row,t){
  if(r.mode==='active'&&(id==='sweep'||id==='hook')){
   const sweep=sweepMotion(r,moves[id],t);
   if(sweep.travel<.08||sweep.travel>.96)return;
   const x=e.x+Math.cos(sweep.angle)*sweep.reach*.73,y=e.y+Math.sin(sweep.angle)*sweep.reach*.73-20;
   effect(form,frame(sweep.travel),x,y,form?.59:.46,sweep.angle,art.tide);
  }
  if(r.mode!=='windup'||t<.43)return;
  if(id==='lanterns'){
   const [hx,hy]=castingHand[form][row];
   const amount=(t-.43)/.57;
   const orbit=G.time*9;
   cx.save();cx.globalAlpha=amount*.82;
   effect(3,Math.floor(G.time*13)%4,e.x+hx+Math.cos(orbit)*11,e.y+hy+10+Math.sin(orbit)*6,
    form?.18:.13,orbit,art.tide);
   cx.restore();
  }else if(id==='breaker'){
   const reach=45,x=e.x+Math.cos(r.angle)*reach,y=e.y+Math.sin(r.angle)*reach-11;
   cx.save();cx.globalAlpha=clamp((t-.43)*1.55,0,.73);
   effect(1,Math.floor(G.time*12)%4,x,y,.29,r.angle,art.tide);
   cx.restore();
  }
 }
 const oldDraw=drawEnemy;
 drawEnemy=function(e){
  if(!isFerryman(e))return oldDraw.apply(this,arguments);
  if(e.dead)return;
  const r=round(e),form=activePhase(e),change=e.phaseSequence?.transition??0,id=action(e),t=progress(r);
  const row=heroDir(r.mode==='approach'?e.face:r.angle);
  let drawn;
  shadow(e.x,e.y+2,28,6,.36);
  cx.save();
  if(e.flash>0)cx.filter='brightness(1.25)';
  if(change>0)drawn=paint(e,art.life,frame(1-change/transformTime),1);
  else if(r.mode==='entrance')drawn=paint(e,art.life,frame(t),0);
  else if(r.mode==='approach')drawn=paint(e,art.body[form],e.moving?Math.floor(e.anim*8)%2:0,row);
  else drawn=paintAction(e,r,id,form,row,t);
  cx.restore();
  if(!drawn)oldDraw.apply(this,arguments);
  if(!change&&r.mode!=='approach')paintSkillMotion(e,r,id,form,row,t);
 };
 const oldProjectile=drawProj;
 drawProj=function(p){
  if(p.kind!=='ferryman-wake')return oldProjectile.apply(this,arguments);
  const age=G.time-p.born,angle=Math.atan2(p.vy,p.vx);
  cx.save();cx.globalAlpha=.55;
  effect(0,Math.floor(age*13)%4,p.x-Math.cos(angle)*26,p.y-Math.sin(angle)*26+4,.22,angle,art.tide);
  cx.restore();
  const crest=p.life<.18?3:Math.min(2,frame(age/.39));
  effect(3,crest,p.x,p.y,lerp(.27,.39,clamp(age/.24,0,1))+Math.sin(age*19)*.013,angle,art.tide);
 };
 const oldCombat=updateCombat;
 updateCombat=function(){
  const sc=G.scene,wakes=projs.filter(p=>p.kind==='ferryman-wake');
  const result=oldCombat.apply(this,arguments);
  for(const p of wakes)if(p.life<=0)splash(sc,p.x,p.y,.39);
  return result;
 };
 const oldKill=killEnemy;
 killEnemy=function(e,silent){
  const animate=isFerryman(e)&&!e.dead&&!silent;
  const sc=G.scene,result=oldKill.apply(this,arguments);
  if(!animate||!e.dead)return result;
  projs=projs.filter(p=>p.kind!=='ferryman-wake');
  const x=e.x,y=e.y;
  splash(sc,x,y,.57);
  play(sc,y,1.42,(column,age)=>{
   cx.save();cx.globalAlpha=age>.8?(1-age)/.2:1;
   paint(e,art.life,column,activePhase(e)?3:2);cx.restore();
  });
  if(sc.map?.barge){
   sc.enc.canRock=false;sc.enc.rockUntil=0;delete sc.bossEntranceFocus;
  }
  return result;
 };
 const oldEnd=endRun;
 endRun=function(){
  const sc=G.scene;
  if(!P?.dead||String(RUN?.reed)!=='24'||!sc?.enc.ferryman||!sc.enc.active||G.fadeDir)
   return oldEnd.apply(this,arguments);
  const kit=sc.enc.ferrymanKit;
  transition(()=>{
   if(kit){SAVE.potions=kit.potions;SAVE.ward=kit.ward;}
   R.present(R.build(24),sc.map.barge.trigger,true);
   G.hitstop=0;G.hurt=0;G.prompt=null;
   banner('Mangrove checkpoint','Board the barge when you are ready.',2);save();
  });
 };
})();
