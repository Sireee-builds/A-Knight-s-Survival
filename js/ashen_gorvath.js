/* Gorvath’s Hollow and the Grand Arena share the Obsidian Titan encounter. */
(()=>{
 const TYPE='gorvath',A=ASHENHOLD;
 const armorGate=.58,gates=[{at:armorGate}],changeTime=1.12,entranceTime=1.38;
 const body={cellWidth:384,cellHeight:384,anchorX:192,anchorY:372,scale:.88};
 const fx={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 const load=name=>BOSS_ANIMATION.load('assets/ashenhold/gorvath_'+name+'.webp?v=20261204gorvath');
 const art={bodies:[load('sealed'),load('molten')],skills:[load('fissure_pose'),load('eruption_pose')],
  life:load('lifecycle'),effects:load('effects')};
 const moves=[['fist','fissure','charge'],['crush','eruption','charge']];
 const attacks={
  fist:{range:111,wind:.51,active:.29,recover:.60,power:1,arc:.74},
  crush:{range:132,wind:.47,active:.38,recover:.57,power:1.21,arc:.91},
  fissure:{range:278,wind:.72,active:.44,recover:.62,skill:true},
  eruption:{range:308,wind:.82,active:.49,recover:.70,skill:true},
  charge:{range:238,wind:.52,active:.43,recover:.64}
 };
 const isTitan=e=>e?.type===TYPE&&(e.ashenFoe||e.arenaFoe);
 const phase=e=>e.phaseSequence?.index??0;
 function round(e){
  if(e.titan)return e.titan;
  const entrance=e.state==='spawn';
  // A saved fight from before the rework may already be past the armor break.
  if(!e.phaseSequence&&e.hp<Math.ceil(e.maxHp*armorGate))
   e.phaseSequence={index:1,transition:0};
  return e.titan={mode:entrance?'entrance':'approach',time:entrance?entranceTime:.35,total:entrance?entranceTime:.35,
   move:0,angle:e.face,patches:[],castId:0};
 }
 const progress=r=>clamp(1-r.time/r.total,0,1);
 const frame=t=>Math.min(3,Math.floor(clamp(t,0,1)*4));
 function enter(r,mode,time){
  Object.assign(r,{mode,time,total:time});
 }
 function effect(row,column,x,y,scale,angle=0,grounded=false){
  cx.save();cx.translate(x,y);cx.rotate(angle);
  BOSS_ANIMATION.draw(art.effects,{...fx,row,column,scale,anchorY:grounded?239:128},0,0);
  cx.restore();
 }
 function play(sc,y,duration,draw){
  const at=G.time,prop={y,draw(){
   const age=clamp((G.time-at)/duration,0,1);
   if(age===1){sc.props=sc.props.filter(item=>item!==prop);return;}
   draw(frame(age),age);
  }};
  sc.props.push(prop);
 }
 function attachFloor(sc,e,r){
  if(sc.gorvathFloor?.enemy===e)return;
  const prop={y:-60,enemy:e,draw(){
   if(e.dead||!enemies.includes(e)){
    sc.props=sc.props.filter(item=>item!==prop);return;
   }
   for(const at of r.patches){
    const age=G.time-at.born;
    if(age<0||age>=at.life||!inView(at.x,at.y,150))continue;
    effect(at.molten?1:0,frame(age/at.life),at.x,at.y,at.molten?.52:.38,at.molten?0:at.angle,at.molten);
   }
  }};
  sc.gorvathFloor=prop;sc.props.push(prop);
 }
 function terrainBlocks(x,y){
  const grid=G.scene.map?.grid;
  if(!grid)return pointInWalls(x,y);
  const size=ASHEN_ART.CELL,tile=grid[Math.floor(y/size)]?.[Math.floor(x/size)];
  return !tile||ASHEN_ART.blocked(tile);
 }
 function cast(e,r,molten){
  const offsets=molten?[-.28,0,.28]:[0],castId=++r.castId;
  const life=molten?.63:.52;
  for(const off of offsets){
   const angle=r.angle+off,dx=Math.cos(angle),dy=Math.sin(angle);
   let next=65;
   for(let reach=25;reach<=(molten?305:245);reach+=10){
    const x=e.x+dx*reach,y=e.y+dy*reach;
    if(terrainBlocks(x,y))break;
    if(reach<next)continue;
    r.patches.push({x,y,angle,molten,castId,life,born:G.time+(reach-65)*.0021});
    next+=60;
   }
  }
  shake(molten?8:5);sfx('slam');
 }
 function updateFloor(e,r){
  r.patches=r.patches.filter(at=>G.time-at.born<at.life);
  for(const at of r.patches){
   const age=G.time-at.born;
   if(age<at.life*.26||age>at.life*.82||r.lastSkillHit===at.castId||P.inv>0)continue;
   if(dist(at,P)>(at.molten?30:26)+P.r)continue;
   r.lastSkillHit=at.castId;
   hitTarget(e,P,e.dmg*(at.molten?1.13:.85));
  }
 }
 function rockImpact(e,r,range,scale){
  const x=e.x+Math.cos(r.angle)*range,y=e.y+Math.sin(r.angle)*range;
  play(G.scene,y,.33,column=>effect(2,column,x,y,scale,r.angle));
 }
 function release(e,r,id,attack){
  if(attack.skill){cast(e,r,id==='eruption');return;}
  rockImpact(e,r,attack.range*.68,phase(e)?.56:.43);
  const angle=Math.atan2(P.y-e.y,P.x-e.x);
  if(dist(e,P)<=attack.range+P.r&&Math.abs(angDiff(angle,r.angle))<=attack.arc)
   hitTarget(e,P,e.dmg*attack.power);
  shake(phase(e)?6:4);sfx('slam');
 }
 function rush(e,r,dt){
  const speed=phase(e)?440:364;
  step(e,Math.cos(r.angle),Math.sin(r.angle),speed,dt);
  if(!r.contacted&&dist(e,P)<e.r+P.r+16){
   r.contacted=true;hitTarget(e,P,e.dmg*(phase(e)?1.2:1.05));rockImpact(e,r,48,.40);
  }
 }
 function updateTitan(e,dt){
  if(e.dead||P.dead)return;
  const sc=G.scene,r=round(e);
  e.nameplate=true;e.anim+=dt;e.flash-=dt;e.moving=false;
  e.state=r.mode==='entrance'?'spawn':'move';
  attachFloor(sc,e,r);
  if(e.ashenFoe&&sc.enc.mode==='boss'){
   sc.enc.titanKit??={potions:SAVE.potions,ward:SAVE.ward};
   if(r.mode==='entrance')sc.bossEntranceFocus??={x:e.x,y:e.y-85};
   else if(sc.bossEntranceFocus)delete sc.bossEntranceFocus;
   if(!sc.gorvathPromptCleared){
    sc.inter=sc.inter.filter(it=>it.name!=='Summon Gorvath');sc.gorvathPromptCleared=true;
   }
  }
  const change=BOSS_PHASES.tick(e,gates,dt,changeTime);
  if(change==='started'){
   r.patches=[];r.move=0;e.face=r.angle=Math.PI/2;
   const x=e.x,y=e.y-83;
   play(sc,y,changeTime,column=>effect(3,column,x,y,.62));
   banner('Gorvath’s armor breaks','Molten rock opens through his chest.',1.7);sfx('wave');return;
  }
  if(change==='ready'){enter(r,'approach',.38);return;}
  if(change)return;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);}
   if(e.dead||e.hp<=e.healthFloor)return;
  }
  updateFloor(e,r);
  r.time-=dt;
  const row=moves[phase(e)],id=row[r.move%row.length],attack=attacks[id];
  if(r.mode==='approach'){
   const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;
   e.face=Math.atan2(dy,dx);
   if(d>attack.range*.78)step(e,dx/d,dy/d,e.spd*(phase(e)?1.19:1),dt);
   if(d<=attack.range&&r.time<=0){
    r.angle=e.face;enter(r,'windup',attack.wind);
   }
  }else if(r.mode==='active'){
   if(id==='charge')rush(e,r,dt);
   else if(!r.released&&progress(r)>=.32){r.released=true;release(e,r,id,attack);}
  }
  collideRects(e,sc.walls);
  if(r.mode==='active'&&id==='charge'&&e.hw){
   rockImpact(e,r,41,.44);enter(r,'recover',attack.recover);sfx('slam');return;
  }
  if(r.time>0)return;
  switch(r.mode){
   case 'entrance':enter(r,'approach',.40);sfx('boss');break;
   case 'windup':
    r.released=false;r.contacted=false;enter(r,'active',attack.active);
    if(id==='charge')sfx('dash');
    break;
   case 'active':enter(r,'recover',attack.recover);break;
   case 'recover':r.move++;enter(r,'approach',.31);break;
  }
 }
 const beforeUpdate=updateEnemy;
 updateEnemy=function(e,dt){
  if(isTitan(e))return updateTitan(e,dt);
  return beforeUpdate.apply(this,arguments);
 };
 const beforeHurt=hurtEnemy;
 hurtEnemy=function(e,dmg,...args){
  if(isTitan(e)){
   const r=round(e),stage=BOSS_PHASES.prepare(e,gates);
   if(r.mode==='entrance'||stage.transition>0||e.hp<=e.healthFloor)return false;
   if(!stage.index)dmg*=.54;
  }
  return beforeHurt.call(this,e,dmg,...args);
 };
 function paint(e,sheet,column,row){
  return BOSS_ANIMATION.draw(sheet,{...body,column,row},e.x,e.y);
 }
 const beforeDraw=drawEnemy;
 drawEnemy=function(e){
  if(!isTitan(e))return beforeDraw.apply(this,arguments);
  if(e.dead)return;
  const r=round(e),form=phase(e),changing=e.phaseSequence?.transition??0;
  const index=heroDir(r.mode==='approach'?e.face:r.angle),id=moves[form][r.move%moves[form].length];
  const t=progress(r);
  shadow(e.x,e.y+2,41,7,.34);
  cx.save();
  if(e.flash>0)cx.filter='brightness(1.24)';
  let shown;
  if(changing>0)shown=paint(e,art.life,frame(1-changing/changeTime),1);
  else if(r.mode==='entrance')shown=paint(e,art.life,frame(t),0);
  else if(attacks[id].skill&&r.mode!=='approach'){
   const column=r.mode==='windup'?Number(t>=.45):r.mode==='active'?(r.released?2:1):3;
   shown=paint(e,art.skills[form],column,index);
  }else{
   const column=r.mode==='windup'?2:r.mode==='active'?(r.released||id==='charge'?3:2):
    r.mode==='recover'&&t<.48?2:e.moving?Math.floor(e.anim*6)%2:0;
   shown=paint(e,art.bodies[form],column,index);
  }
  cx.restore();
  if(!shown)beforeDraw.apply(this,arguments);
 };
 const beforeKill=killEnemy;
 killEnemy=function(e,silent){
  const animate=isTitan(e)&&!e.dead&&!silent;
  const sc=G.scene,result=beforeKill.apply(this,arguments);
  if(!animate||!e.dead)return result;
  const x=e.x,y=e.y;
  play(sc,y,1.33,(column,age)=>{
   cx.save();cx.globalAlpha=age>.80?(1-age)/.20:1;
   paint(e,art.life,column,phase(e)?3:2);
   effect(3,column,x,y-24,.61);
   cx.restore();
  });
  return result;
 };
 const beforeEnd=endRun;
 endRun=function(){
  const sc=G.scene;
  if(!P?.dead||RUN?.ashen!=='titan'||sc?.enc.mode!=='boss'||sc.map.boss!==TYPE||G.fadeDir)
   return beforeEnd.apply(this,arguments);
  const kit=sc.enc.titanKit;
  transition(()=>{
   if(kit){SAVE.potions=kit.potions;SAVE.ward=kit.ward;}
   A.present(A.build('titan'),sc.map.titanCheckpoint);
   G.hitstop=0;G.hurt=0;G.prompt=null;
   A.say('Hollow checkpoint','Summon Gorvath when you are ready.');
   save();
  });
 };
})();
