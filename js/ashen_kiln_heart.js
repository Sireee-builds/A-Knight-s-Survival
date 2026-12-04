/* The Sleeping Kiln and its Grand Arena rematch share a single encounter. */
(()=>{
 const TYPE='kiln_heart',IMP='slag_imp',A=ASHENHOLD;
 const gates=[{at:.5}],transitionTime=.95,ringSize=20,ringGap=2;
 const cell={cellWidth:256,cellHeight:256,anchorX:128,anchorY:248,scale:.8};
 const load=name=>BOSS_ANIMATION.load('assets/ashenhold/'+name+'.webp?v=20261204k1');
 const art={forms:[load('kiln_heart_phase_1'),load('kiln_heart_phase_2')],
  effects:load('kiln_heart_effects'),imp:load('slag_imp')};
 const isKiln=e=>e?.type===TYPE&&(e.ashenFoe||e.arenaFoe);
 const isImp=e=>e?.type===IMP&&e.ashenFoe;
 const round=e=>e.kiln??={state:'ignite',time:1,total:1,vent:0,cycles:0,summon:15};
 const phase=e=>e.phaseSequence?.index??0;
 const progress=r=>clamp(1-r.time/r.total,0,.999);
 const frame=r=>Math.floor(progress(r)*4);
 function set(r,state,time){
  Object.assign(r,{state,time,total:time,hit:false});
 }
 function effect(row,column,x,y,scale,anchorX=128,anchorY=248){
  return BOSS_ANIMATION.draw(art.effects,{...cell,row,column,scale,anchorX,anchorY},x,y);
 }
 function sceneEffect(sc,x,y,duration,draw){
  const start=G.time,item={y,draw(){
   const age=clamp((G.time-start)/duration,0,1);
   if(age===1){sc.props=sc.props.filter(prop=>prop!==item);return;}
   draw(Math.floor(age*4),age);
  }};
  sc.props.push(item);
 }
 function ventList(e){
  const vents=G.scene.map?.kilnVents?.map(ASHEN_ART.point)??[
   {x:e.x,y:e.y-143},{x:e.x+222,y:e.y},{x:e.x,y:e.y+174},{x:e.x-222,y:e.y}
  ];
  return vents.map(at=>({...at,angle:Math.atan2(e.y-at.y,e.x-at.x),reach:Math.hypot(e.x-at.x,e.y-at.y)+24}));
 }
 function ventsActive(r,i){
  return i===r.vent||r.paired&&i===(r.vent+2)%4;
 }
 function flamePatches(e,r){
  const radius=r.state==='ring-wind'?63:63+frame(r)*34;
  const points=[];
  for(let i=0;i<ringSize;i++){
   const gapDistance=Math.abs(i-r.gap);
   if(Math.min(gapDistance,ringSize-gapDistance)<=ringGap)continue;
   const angle=i*TAU/ringSize,x=e.x+Math.cos(angle)*radius,y=e.y+Math.sin(angle)*radius;
   if(!pointInWalls(x,y))points.push({x,y});
  }
  return points;
 }
 function drawFloor(e){
  const r=round(e);
  if(r.state==='preheat'||r.state==='blast'){
   ventList(e).forEach((at,i)=>{
    if(!ventsActive(r,i))return;
    if(r.state==='preheat'){
     effect(1,Math.min(2,frame(r)),at.x,at.y+8,.17);
     return;
    }
    cx.save();cx.translate(at.x,at.y);cx.rotate(at.angle);
    effect(0,frame(r),0,0,at.reach/220,16,128);
    cx.restore();
   });
  }
  if(r.state==='ring-wind'||r.state==='ring'){
   const wind=r.state==='ring-wind';
   for(const at of flamePatches(e,r)){
    cx.save();cx.globalAlpha=wind?.75:1;
    effect(1,wind?1:2+frame(r)%2,at.x,at.y+4,wind?.14:.29);
    cx.restore();
   }
  }
 }
 function attachFloor(sc,e){
  if(sc.kilnFloor?.enemy===e)return;
  const item={y:-40,enemy:e,draw(){
   if(e.dead||!enemies.includes(e)){
    sc.props=sc.props.filter(prop=>prop!==item);return;
   }
   if(e.arenaFoe)for(const at of ventList(e))ASHEN_ART.draw('foundry_props',7,at.x,at.y,42);
   drawFloor(e);
  }};
  sc.kilnFloor=item;sc.props.push(item);
 }
 function inJet(at,column){
  const dx=P.x-at.x,dy=P.y-at.y;
  const along=dx*Math.cos(at.angle)+dy*Math.sin(at.angle);
  const across=Math.abs(-dx*Math.sin(at.angle)+dy*Math.cos(at.angle));
  const length=at.reach*[0,.85,1,.98][column];
  const width=[0,.14,.19,.25][column];
  return along>=-P.r&&along<=length+P.r&&across<8+along*width+P.r;
 }
 function heatDamage(e,r,dt){
  if(r.hit)return;
  if(r.state==='blast'&&frame(r)>0&&ventList(e).some((at,i)=>ventsActive(r,i)&&inJet(at,frame(r)))){
   r.hit=true;hitTarget(e,P,e.dmg);
  }
  if(r.state==='ring'&&flamePatches(e,r).some(at=>dist(at,P)<18+P.r)){
   r.hit=true;hitTarget(e,P,e.dmg*.9);
  }
  if(r.state==='open'&&e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);}
  }
 }
 function beginVents(e,r){
  r.paired=phase(e)>0;
  set(r,'preheat',.9);
  sfx('blip');
 }
 function openCore(e,r){
  set(r,'open',phase(e)?1.5:2);
  sfx('door');
 }
 function summon(e){
  const sc=G.scene;
  for(const offset of [-1,1]){
   const imp=spawnEnemy(IMP,e.x+offset*92,e.y+58);
   imp.ashenFoe=true;imp.t=.6;
   collideRects(imp,sc.walls);
   sceneEffect(sc,imp.x,imp.y+4,.55,column=>effect(2,column,imp.x,imp.y+4,.29));
  }
  sfx('orb');
 }
 function updateKiln(e,dt){
  if(e.dead||P.dead)return;
  const sc=G.scene,r=round(e);
  e.nameplate=true;e.flash-=dt;e.moving=false;
  e.state=r.state==='ignite'?'spawn':'move';
  if(e.ashenFoe&&sc.enc.mode==='boss'){
   sc.enc.kilnKit??={potions:SAVE.potions,ward:SAVE.ward};
   if(!sc.kilnPromptCleared){
    sc.inter=sc.inter.filter(it=>it.name!=='Wake the kiln');sc.kilnPromptCleared=true;
   }
  }
  attachFloor(sc,e);
  const change=BOSS_PHASES.tick(e,gates,dt,transitionTime);
  if(change==='started'){
   banner('The Kiln Heart cracks open','Watch for fire from opposite vents.',1.7);
   sfx('wave');return;
  }
  if(change==='ready'){beginVents(e,r);return;}
  if(change)return;
  if(r.state!=='ignite')e.face=Math.atan2(P.y-e.y,P.x-e.x);
  if(phase(e)){
   r.summon-=dt;
   if(r.summon<=0){r.summon+=15;summon(e);}
  }
  r.time-=dt;
  heatDamage(e,r,dt);
  if(e.dead||e.hp<=e.healthFloor||r.time>0)return;
  switch(r.state){
   case 'ignite':sfx('boss');beginVents(e,r);break;
   case 'preheat':sfx('slam');set(r,'blast',.6);break;
   case 'blast':
    if(phase(e)&&r.cycles%2===0){
     r.gap=Math.floor(Math.random()*4)*ringSize/4;
     set(r,'ring-wind',.48);
    }else openCore(e,r);
    break;
   case 'ring-wind':sfx('orb');set(r,'ring',.78);break;
   case 'ring':openCore(e,r);break;
   case 'open':set(r,'cool',.32);break;
   case 'cool':r.vent=(r.vent+1)%4;r.cycles++;beginVents(e,r);break;
  }
 }
 function drawBody(e,form,column){
  if(!BOSS_ANIMATION.draw(art.forms[form],{...cell,row:heroDir(e.face),column},e.x,e.y))
   ASHEN_ART.draw('ash_furnace',0,e.x,e.y,135);
 }
 function paintKiln(e){
  if(e.dead)return;
  const r=round(e),form=phase(e),changing=e.phaseSequence?.transition??0;
  cx.save();
  if(e.flash>0)cx.filter='brightness(1.22)';
  if(changing>0){
   const t=1-changing/transitionTime;
   cx.globalAlpha=1-t;drawBody(e,0,2);
   cx.globalAlpha=t;drawBody(e,form,3);
   cx.globalAlpha=1;
   effect(2,Math.min(3,Math.floor(t*4)),e.x,e.y+8,.8);
  }else if(r.state==='ignite'){
   cx.globalAlpha=progress(r);drawBody(e,form,1);
   cx.globalAlpha=1;
   effect(2,frame(r),e.x,e.y+6,.8);
  }else{
   const column={preheat:1,blast:3,'ring-wind':1,ring:3,open:2,cool:1}[r.state]??0;
   drawBody(e,form,r.state==='preheat'&&progress(r)<.65?0:column);
  }
  cx.restore();
 }
 const oldUpdateEnemy=updateEnemy;
 updateEnemy=function(e,dt){
  if(isKiln(e))return updateKiln(e,dt);
  if(isImp(e)&&P.dead)return;
  return oldUpdateEnemy.apply(this,arguments);
 };
 const oldHurt=hurtEnemy;
 hurtEnemy=function(e,dmg,...args){
  if(isKiln(e)){
   const r=round(e),form=BOSS_PHASES.prepare(e,gates);
   if(r.state!=='open'||form.transition>0||e.hp<=e.healthFloor)return false;
   dmg*=1.5;
  }
  return oldHurt.call(this,e,dmg,...args);
 };
 const oldDraw=drawEnemy;
 drawEnemy=function(e){
  if(isKiln(e))return paintKiln(e);
  if(!isImp(e))return oldDraw.apply(this,arguments);
  if(e.dead)return;
  const attack=e.state==='wind'||e.state==='ashStrike';
  const column=attack?3:e.moving?1+Math.floor(e.anim*12)%2:0;
  cx.save();
  if(e.state==='spawn')cx.globalAlpha=clamp(1-e.t/.6,.2,1);
  if(e.flash>0)cx.filter='brightness(1.35)';
  shadow(e.x,e.y+1,e.r,e.r*.27);
  BOSS_ANIMATION.draw(art.imp,{...cell,row:heroDir(e.face),column,scale:.29},e.x,e.y);
  cx.restore();
 };
 const oldKill=killEnemy;
 killEnemy=function(e,silent){
  const kiln=isKiln(e),imp=isImp(e),alive=(kiln||imp)&&!e.dead;
  const sc=G.scene,result=oldKill.apply(this,arguments);
  if(!alive||!e.dead||silent)return result;
  if(imp){
   (sc.kilnScorch??=[]).push({x:e.x,y:e.y,at:G.time,end:G.time+1.5,damage:e.dmg*.52});
   sceneEffect(sc,e.x,e.y+4,1.5,column=>effect(1,column,e.x,e.y+4,.26));
   return result;
  }
  if(sc.kilnScorch)sc.kilnScorch.length=0;
  for(const other of enemies)if(isImp(other)&&!other.dead)oldKill(other,true);
  if(e.ashenFoe&&!e.arenaFoe){
   A.award('kiln_heart','Kiln Heart Shard');
   save();
  }
  sceneEffect(sc,e.x,e.y+6,1.24,(column,age)=>{
   cx.save();cx.globalAlpha=1-age;drawBody(e,phase(e),1);cx.restore();
   effect(3,column,e.x,e.y+6,.85);
  });
  return result;
 };
 const oldCombat=updateCombat;
 updateCombat=function(){
  const result=oldCombat.apply(this,arguments),sc=G.scene;
  if(P.dead||!sc?.kilnScorch?.length)return result;
  sc.kilnScorch=sc.kilnScorch.filter(at=>at.end>G.time);
  for(const at of sc.kilnScorch)if(G.time>at.at+.2&&dist(at,P)<20+P.r)hurtPlayer(at.damage,at);
  return result;
 };
 const oldEnd=endRun;
 endRun=function(){
  const sc=G.scene;
  if(!P?.dead||RUN?.ashen!==17||sc?.enc.mode!=='boss'||sc.map.boss!==TYPE||G.fadeDir)
   return oldEnd.apply(this,arguments);
  const kit=sc.enc.kilnKit;
  transition(()=>{
   if(kit){SAVE.potions=kit.potions;SAVE.ward=kit.ward;}
   A.present(A.build(17),sc.map.kilnCheckpoint);
   G.hitstop=0;G.hurt=0;G.prompt=null;
   A.say('Foundry checkpoint','Wake the kiln when you are ready.');
   save();
  });
 };
})();
