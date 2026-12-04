/* The Moonlit Basin and the arena share the Heron’s directional attacks. */
(()=>{
 const TYPE='pale_heron',ANGLER='lantern_angler',R=REEDHAVEN;
 const gates=[{at:.5}],evolutionTime=1.14,entranceTime=1.35;
 const body={cellWidth:384,cellHeight:384,anchorX:192,anchorY:373,scale:.87};
 const fx={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 const anglerCell={cellWidth:192,cellHeight:192,anchorX:96,anchorY:184,scale:.56};
 const load=name=>BOSS_ANIMATION.load('assets/reedhaven/'+name+'.webp?v=20261204heron');
 const art={
  moves:[load('heron_pale'),load('heron_moon_crowned')],casts:[load('heron_ripple_cast'),load('heron_feather_cast')],
  life:load('heron_lifecycle'),effects:load('heron_effects'),angler:load('lantern_angler')
 };
 const sequences=[['peck','ripple'],['talon','feathers','mirror']];
 const attacks={
  peck:{range:114,wind:.55,active:.31,recovery:.67,arc:.46,power:1,lunge:166},
  ripple:{range:268,wind:.76,active:.43,recovery:.63},
  talon:{range:135,wind:.45,active:.38,recovery:.51,arc:.88,power:1.13,lunge:197},
  feathers:{range:300,wind:.66,active:.51,recovery:.60},
  mirror:{range:318,wind:.75,active:.43,recovery:.70}
 };
 const isHeron=e=>e?.type===TYPE&&(e.reedFoe||e.arenaFoe);
 const isAngler=e=>e?.type===ANGLER&&e.reedFoe;
 const phase=e=>e.phaseSequence?.index??0;
 const round=e=>e.heron??={mode:'entrance',time:entranceTime,total:entranceTime,move:0,angle:e.face,queued:[]};
 const action=e=>{const ids=sequences[phase(e)];return ids[round(e).move%ids.length];};
 const progress=r=>clamp(1-r.time/r.total,0,1);
 const frame=t=>Math.min(3,Math.floor(clamp(t,0,1)*4));
 function enter(r,mode,time){Object.assign(r,{mode,time,total:time});}
 function effect(row,column,x,y,scale,angle=0){
  cx.save();cx.translate(x,y);cx.rotate(angle);
  BOSS_ANIMATION.draw(art.effects,{...fx,row,column,scale},0,0);
  cx.restore();
 }
 function play(sc,y,duration,draw){
  const start=G.time,item={y,draw(){
   const age=clamp((G.time-start)/duration,0,1);
   if(age===1){sc.props=sc.props.filter(prop=>prop!==item);return;}
   draw(frame(age),age);
  }};
  sc.props.push(item);
 }
 function splash(sc,x,y,scale){
  play(sc,y,.48,column=>effect(3,column,x,y-68*scale,scale));
 }
 function pose(e){
  const r=round(e),form=phase(e),transition=e.phaseSequence?.transition??0;
  const id=action(e),t=progress(r),row=heroDir(r.mode==='approach'?e.face:r.angle);
  if(transition)return [art.life,frame(1-transition/evolutionTime),1];
  if(r.mode==='entrance')return [art.life,frame(t),0];
  if(r.mode==='approach')return [art.moves[form],e.moving?Math.floor(e.anim*8)%2:0,row];
  if(attacks[id].arc){
   const column=r.mode==='windup'?2:r.mode==='active'?(r.released?3:2):t<.42?2:0;
   return [art.moves[form],column,row];
  }
  const column=r.mode==='windup'?Number(t>=.43):r.mode==='active'?(r.released?2:1):3;
  return [art.casts[form],column,row];
 }
 function paint(image,column,row,x,y,cell=body){
  return BOSS_ANIMATION.draw(image,{...cell,column,row},x,y);
 }
 function waterline(sc,e){
  return sc.map?.heron?sc.map.heron.waterline*REED_MAPS.CELL:e.y+48;
 }
 function falseX(sc,e){
  if(!sc.map?.heron)return e.x+(e.x>sc.w/2?-139:139);
  const [left,,right]=sc.map.heron.bounds,cell=REED_MAPS.CELL;
  const min=(left+.22)*cell,max=(right+.75)*cell;
  return e.x>(min+max)/2?Math.max(min,e.x-195):Math.min(max,e.x+195);
 }
 function reflect(sprite,x,y,alpha,mirrored=false){
  cx.save();cx.translate(x,y);cx.scale(mirrored?-1:1,-.52);
  cx.globalAlpha=alpha;cx.filter='saturate(.75)';
  paint(...sprite,0,0);cx.restore();
 }
 function attachReflections(sc,e,r){
  if(sc.heronReflections?.enemy===e)return;
  const item={y:-180,enemy:e,draw(){
   if(e.dead||!enemies.includes(e)){sc.props=sc.props.filter(prop=>prop!==item);return;}
   const sprite=pose(e),y=waterline(sc,e);
   if(!inView(e.x,y,300))return;
   reflect(sprite,e.x,y,.43);
   cx.save();cx.globalAlpha=.62;
   effect(0,Math.floor(G.time*6)%4,e.x,y+6,.32);
   cx.restore();
   if(r.decoyUntil>G.time){
    const offset=falseX(sc,e),fade=clamp((r.decoyUntil-G.time)/.35,0,1);
    reflect(sprite,offset,y+8,.29*fade,true);
   }
  }};
  sc.heronReflections=item;sc.props.push(item);
 }
 function queue(e,r,kind,offsets,speed,spacing){
  const [dx,dy]=[Math.cos(r.angle),Math.sin(r.angle)];
  const x=e.x+dx*39,y=e.y+dy*30-13;
  splash(G.scene,x,y,kind==='heron-feather'?.31:.43);
  offsets.forEach((off,i)=>r.queued.push({kind,x,y,angle:r.angle+off,speed,at:G.time+i*spacing}));
 }
 function launch(e,r){
  for(const shot of r.queued){
   if(shot.at>G.time)continue;
   const feather=shot.kind==='heron-feather';
   projs.push({x:shot.x,y:shot.y,vx:Math.cos(shot.angle)*shot.speed,vy:Math.sin(shot.angle)*shot.speed,
    r:feather?7:11,dmg:e.dmg*(feather?.66:.86),from:'e',life:feather?1.75:1.55,
    kind:shot.kind,col:feather?'#d9d6fa':'#a2e5db',born:G.time,heronOwner:e.id,sourceType:TYPE});
  }
  if(r.queued.length)r.queued=r.queued.filter(shot=>shot.at>G.time);
 }
 function release(e,r,id,spec){
  if(spec.arc){
   const reach=spec.range*.72;
   splash(G.scene,e.x+Math.cos(r.angle)*reach,e.y+Math.sin(r.angle)*reach,id==='talon'?.58:.37);
   const angle=Math.atan2(P.y-e.y,P.x-e.x);
   if(dist(e,P)<spec.range+P.r&&Math.abs(angDiff(angle,r.angle))<=spec.arc)hitTarget(e,P,e.dmg*spec.power);
   sfx('swing');return;
  }
  if(id==='feathers')queue(e,r,'heron-feather',[0,-.23,.23,-.48,.48],354,.059);
  else if(id==='mirror'){
   r.decoyUntil=G.time+1.95;
   queue(e,r,'heron-blade',[0,-.35,.35],288,.085);
   play(G.scene,waterline(G.scene,e),.50,column=>effect(0,column,falseX(G.scene,e),waterline(G.scene,e),.61));
  }else queue(e,r,'heron-blade',[-.22,.22],249,.09);
  sfx(id==='feathers'?'orb':'wave');
 }
 function ambush(sc,e){
  const sites=sc.map?.heron?.ambush?.map(REED_MAPS.point)??[
   {x:e.x-140,y:e.y+124},{x:e.x+140,y:e.y+124}
  ];
  for(const at of sites){
   const foe=spawnEnemy(ANGLER,at.x,at.y);
   foe.angler=true;foe.heronOwner=e.id;foe.t=.55;
   collideRects(foe,sc.walls);
   splash(sc,foe.x,foe.y,.43);
  }
 }
 function keepNearPool(sc,e){
  const bounds=sc.map?.heron?.bounds;
  if(!bounds)return;
  const size=REED_MAPS.CELL,[left,top,right,bottom]=bounds;
  e.x=clamp(e.x,left*size+e.r,(right+1)*size-e.r);
  e.y=clamp(e.y,top*size+e.r,(bottom+1)*size-e.r);
 }
 function updateHeron(e,dt){
  if(e.dead||P.dead)return;
  const sc=G.scene,r=round(e);
  e.nameplate=true;e.anim+=dt;e.flash-=dt;e.moving=false;
  e.state=r.mode==='entrance'?'spawn':'move';
  attachReflections(sc,e,r);
  if(sc.map?.heron){
   if(r.mode==='entrance')sc.bossEntranceFocus??={x:e.x,y:e.y-68};
   else if(sc.bossEntranceFocus)delete sc.bossEntranceFocus;
  }
  const change=BOSS_PHASES.tick(e,gates,dt,evolutionTime);
  if(change==='started'){
   r.move=0;r.queued=[];r.decoyUntil=G.time+2.65;e.face=r.angle=Math.PI/2;
   projs=projs.filter(p=>p.heronOwner!==e.id);
   splash(sc,e.x,e.y+16,.72);
   splash(sc,falseX(sc,e),waterline(sc,e),.38);
   banner('The Pale Heron is moon-crowned','Its false reflection mirrors the real one.',2);
   sfx('wave');return;
  }
  if(change==='ready'){ambush(sc,e);enter(r,'approach',.37);return;}
  if(change)return;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);}
   if(e.dead||e.hp<=e.healthFloor)return;
  }
  launch(e,r);
  r.time-=dt;
  const id=action(e),spec=attacks[id];
  if(r.mode==='approach'){
   const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;
   e.face=Math.atan2(dy,dx);
   if(d>spec.range*.72)step(e,dx/d,dy/d,e.spd*(phase(e)?1.19:1),dt);
   if(d<=spec.range&&r.time<=0){r.angle=e.face;enter(r,'windup',spec.wind);}
  }else if(r.mode==='active'){
   if(spec.lunge&&progress(r)<.52)step(e,Math.cos(r.angle),Math.sin(r.angle),spec.lunge,dt);
   if(!r.released&&progress(r)>=.34){r.released=true;release(e,r,id,spec);launch(e,r);}
  }
  collideRects(e,sc.walls);keepNearPool(sc,e);
  if(r.time>0)return;
  switch(r.mode){
   case 'entrance':enter(r,'approach',.45);sfx('boss');break;
   case 'windup':r.released=false;enter(r,'active',spec.active);break;
   case 'active':enter(r,'recover',spec.recovery);break;
   case 'recover':r.move++;enter(r,'approach',.26);break;
  }
 }
 const previousUpdate=updateEnemy;
 updateEnemy=function(e,dt){
  if(isHeron(e))return updateHeron(e,dt);
  return previousUpdate.apply(this,arguments);
 };
 const previousHit=hurtEnemy;
 hurtEnemy=function(e,dmg,...args){
  if(isHeron(e)){
   const r=round(e),state=BOSS_PHASES.prepare(e,gates);
   if(r.mode==='entrance'||state.transition>0||e.hp<=e.healthFloor)return false;
   if(!state.index&&r.mode==='recover')dmg*=1.18;
  }
  return previousHit.call(this,e,dmg,...args);
 };
 const previousDraw=drawEnemy;
 drawEnemy=function(e){
  if(!isHeron(e)&&!isAngler(e))return previousDraw.apply(this,arguments);
  if(e.dead)return;
  cx.save();
  if(e.flash>0)cx.filter='brightness(1.28)';
  let drawn;
  if(isAngler(e)){
   if(e.state==='spawn')cx.globalAlpha=clamp(1-e.t/.55,.15,1);
   const column=e.state==='reedStrike'?2:e.moving?Math.floor(e.anim*9)%2:0;
   shadow(e.x,e.y+1,14,4,.30);
   drawn=paint(art.angler,column,heroDir(e.face),e.x,e.y,anglerCell);
  }else{
   shadow(e.x,e.y+2,28,6,.35);
   drawn=paint(...pose(e),e.x,e.y);
  }
  cx.restore();
  if(!drawn)previousDraw.apply(this,arguments);
 };
 const previousProjectile=drawProj;
 drawProj=function(p){
  if(!p.heronOwner)return previousProjectile.apply(this,arguments);
  const feather=p.kind==='heron-feather',angle=Math.atan2(p.vy,p.vx),age=G.time-p.born;
  effect(feather?1:2,Math.floor(age*14)%4,p.x,p.y,feather?.27:.38,angle);
 };
 const previousCombat=updateCombat;
 updateCombat=function(){
  const sc=G.scene;
  if(!sc?.map?.heron&&!RUN?.arena)return previousCombat.apply(this,arguments);
  const shots=projs.filter(p=>p.heronOwner);
  const result=previousCombat.apply(this,arguments);
  for(const p of shots)if(p.life<=0)splash(sc,p.x,p.y,p.kind==='heron-feather'?.28:.43);
  return result;
 };
 const previousKill=killEnemy;
 killEnemy=function(e,silent){
  const heron=isHeron(e),angler=isAngler(e),animate=(heron||angler)&&!e.dead&&!silent;
  const sc=G.scene,result=previousKill.apply(this,arguments);
  if(!animate||!e.dead)return result;
  const x=e.x,y=e.y;
  if(angler){
   splash(sc,x,y,.32);
   play(sc,y,.55,(_,age)=>{
    cx.save();cx.globalAlpha=1-age;
    paint(art.angler,3,heroDir(e.face),x,y,anglerCell);cx.restore();
   });
   return result;
  }
  for(const foe of enemies)if(foe.heronOwner===e.id&&!foe.dead)previousKill(foe,true);
  projs=projs.filter(p=>p.heronOwner!==e.id);
  delete sc.bossEntranceFocus;
  splash(sc,x,y,.65);
  play(sc,y,1.41,(column,age)=>{
   cx.save();cx.globalAlpha=age>.79?(1-age)/.21:1;
   paint(art.life,column,phase(e)?3:2,x,y);cx.restore();
  });
  return result;
 };
 const previousEnd=endRun;
 endRun=function(){
  const sc=G.scene;
  if(!P?.dead||String(RUN?.reed)!=='27'||!sc?.enc?.heron||!sc.enc.active||G.fadeDir)
   return previousEnd.apply(this,arguments);
  const kit=sc.enc.heronKit;
  transition(()=>{
   if(kit){SAVE.potions=kit.potions;SAVE.ward=kit.ward;}
   R.present(R.build(27),sc.map.heron.trigger,true);
   G.hitstop=0;G.hurt=0;G.prompt=null;
   banner('Moonlit Basin checkpoint','Approach the Heron’s pool when you are ready.',2);save();
  });
 };
})();
