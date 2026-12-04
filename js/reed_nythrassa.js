/* Nythrassa uses the same fight in the Sunken Treasury and the Grand Arena. */
(()=>{
 const type='nythrassa',R=REEDHAVEN,gates=[{at:.5}];
 const entranceTime=1.62,evolveTime=1.32,breathStarts=.18;
 const body={cellWidth:448,cellHeight:448,anchorX:224,anchorY:389,scale:.90};
 const cell={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 const load=(name,version='20261204deepfin')=>BOSS_ANIMATION.load('assets/reedhaven/nythrassa_'+name+'.webp?v='+version);
 const art={
  walk:[load('coiled_slither'),load('deepfin_slither')],attack:[load('coiled_bite'),load('deepfin_lunge')],
  cast:[load('brine_cast'),load('tidal_breath','20261204deepfin_clean')],impact:load('breath_impact'),
  life:load('lifecycle'),fx:load('effects')
 };
 const moves=[
  [{kind:'bite',range:147,wind:.58,active:.42,recover:.63,advance:28},
   {kind:'brine',range:278,wind:.70,active:.42,recover:.63}],
  [{kind:'lunge',range:188,wind:.62,active:.56,recover:.68,advance:97},
   {kind:'breath',range:318,wind:.91,active:1.06,recover:.79}]
 ];
 // Mouth and coil use separate anchors so the stream originates between the jaws.
 const brineMouth=[[-6,-62],[-80,-124],[68,-130],[0,-155]];
 const breathMouth=[
  [[5,-111],[6,-113]],
  [[-108,-141],[-111,-145]],
  [[97,-165],[97,-166]],
  [[0,-187],[0,-189]]
 ];
 const isBoss=e=>e?.type===type&&(e.reedFoe||e.arenaFoe);
 const phase=e=>e.phaseSequence?.index??0;
 const state=e=>e.nythrassa??={mode:'entrance',duration:entranceTime,left:entranceTime,turn:0,
  stride:0,angle:Math.PI/2,shots:[]};
 const move=(e,r)=>moves[phase(e)][r.turn%2];
 const progress=r=>clamp(1-r.left/r.duration,0,1);
 const frame=t=>Math.min(3,Math.floor(clamp(t,0,1)*4));
 function enter(r,mode,duration){Object.assign(r,{mode,duration,left:duration});}
 function paint(e,sheet,column,row){
  return BOSS_ANIMATION.draw(sheet,{...body,column,row},e.x,e.y);
 }
 function fx(row,column,x,y,scale,{angle=0,squash=1,alpha=1,sheet=art.fx}={}){
  cx.save();cx.translate(x,y);cx.rotate(angle);cx.scale(1,squash);
  cx.globalAlpha*=alpha;cx.filter='saturate(.79)';
  BOSS_ANIMATION.draw(sheet,{...cell,row,column,scale},0,0);
  cx.restore();
 }
 function transient(sc,y,duration,draw){
  const start=G.time,item={y,draw(){
   const age=(G.time-start)/duration;
   if(age>=1){sc.props=sc.props.filter(prop=>prop!==item);return;}
   draw(frame(age),age);
  }};
  sc.props.push(item);
 }
 function splash(sc,x,y,scale=.43){
  transient(sc,y,.46,(col,age)=>fx(1,col,x,y-58*scale,scale,{alpha:.97*(1-age*.61)}));
 }
 function wetTrail(sc,x,y,angle,scale=.51){
  transient(sc,-117,.78,(col,age)=>fx(3,col,x,y,scale,{angle,squash:.53,alpha:.48*(1-age)}));
 }
 function keepOnFloor(sc,e){
  const bounds=sc.map?.nythrassa?.bounds;
  if(bounds){
   const n=REED_MAPS.CELL,[left,top,right,bottom]=bounds;
   e.x=clamp(e.x,left*n+e.r,(right+1)*n-e.r);
   e.y=clamp(e.y,top*n+e.r,(bottom+1)*n-e.r);
  }
  collideRects(e,sc.walls);
 }
 function approach(sc,e,r,m,dt){
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,oldX=e.x,oldY=e.y;
  e.face=Math.atan2(dy,dx);
  const speed=e.spd*(phase(e)?1.16:1);
  const travel=Math.min(speed*dt,Math.max(0,d-m.range*(m.advance?.74:.84)));
  e.x+=dx/d*travel;e.y+=dy/d*travel;
  keepOnFloor(sc,e);
  const mx=e.x-oldX,my=e.y-oldY,distance=Math.hypot(mx,my);
  e.moving=travel>0&&distance>Math.min(.12,travel*.4)&&mx*dx+my*dy>0;
  if(e.moving){
   r.stride=((r.stride??0)+Math.min(distance,travel)/(phase(e)?89:78))%1;
   r.facing=heroDir(Math.atan2(my,mx));
  }else r.facing=heroDir(e.face);
  if(d<=m.range&&r.left<=0){
   r.angle=e.face;r.hit=false;r.released=false;r.breathLength=r.breathMax=0;
   enter(r,'windup',m.wind);
  }
 }
 function attack(sc,e,r,m,previous,current){
  const dash=t=>{const a=clamp((t-.13)/.49,0,1);return a*a*(3-2*a);};
  const advance=(dash(current)-dash(previous))*m.advance,dx=Math.cos(r.angle),dy=Math.sin(r.angle);
  e.x+=dx*advance;e.y+=dy*advance;keepOnFloor(sc,e);
  if(current<.27||current>.77)return;
  if(!r.released){
   r.released=true;sfx('swing');
   const reach=m.kind==='lunge'?79:56;
   splash(sc,e.x+dx*reach,e.y+dy*reach,m.kind==='lunge'?.49:.31);
   if(m.kind==='lunge')wetTrail(sc,e.x-dx*28,e.y-dy*28,r.angle);
  }
  if(r.hit)return;
  const x=P.x-e.x,y=P.y-e.y;
  if(x*dx+y*dy < -P.r||Math.hypot(x,y)>(m.kind==='lunge'?124:111)+P.r)return;
  if(Math.abs(angDiff(Math.atan2(y,x),r.angle))>.62)return;
  r.hit=true;hitTarget(e,P,e.dmg*(m.kind==='lunge'?1.17:1));
 }
 function queueBrine(e,r){
  const dx=Math.cos(r.angle),dy=Math.sin(r.angle),dir=heroDir(r.angle);
  const x=e.x+dx*41,y=e.y+dy*41-14;
  r.brineAt=G.time;
  r.shots=[-.16,.16].map((offset,i)=>({x,y,angle:r.angle+offset,at:G.time+.053+i*.13}));
  const [mx,my]=brineMouth[dir];r.brineMouth={x:e.x+mx,y:e.y+my};
  sfx('orb');
 }
 function launchBrine(e,r){
  while(r.shots.length&&r.shots[0].at<=G.time){
   const p=r.shots.shift();
   projs.push({x:p.x,y:p.y,vx:Math.cos(p.angle)*302,vy:Math.sin(p.angle)*302,kind:'nythrassa-brine',
    from:'e',r:11,dmg:e.dmg*.82,life:1.41,born:G.time,col:'#81c6bd',nythrassaOwner:e.id,sourceType:type});
  }
 }
 function breath(e,r,t){
  const stream=clamp((t-breathStarts)/.26,0,1)*clamp((.98-t)/.17,0,1);
  const dx=Math.cos(r.angle),dy=Math.sin(r.angle),target=316*stream;
  let reach=0;
  for(let n=16;n<=target;n+=16){
   if(pointInWalls(e.x+dx*n,e.y+dy*n))break;
   reach=n;
  }
  if(reach){
   let edge=Math.min(target,reach+16);
   for(let i=0;i<4;i++){
    const sample=(reach+edge)/2;
    if(pointInWalls(e.x+dx*sample,e.y+dy*sample))edge=sample;
    else reach=sample;
   }
  }
  r.breathLength=reach;
  r.breathMax=Math.max(r.breathMax??0,reach);
  if(!reach)return;
  if(!r.released){r.released=true;r.nextBreathHit=G.time;sfx('wave');}
  const x=P.x-e.x,y=P.y-e.y,forward=x*dx+y*dy,side=Math.abs(y*dx-x*dy);
  if(G.time>=r.nextBreathHit&&forward>26&&forward<=reach+P.r&&side<27+P.r){
   r.nextBreathHit=G.time+.25;hitTarget(e,P,e.dmg*.72);
  }
 }
 function clearSkills(e,r){
  r.shots=[];r.breathLength=r.breathMax=0;delete r.brineAt;delete r.brineMouth;
  projs=projs.filter(p=>p.nythrassaOwner!==e.id);
 }
 function attachWash(sc,e,r){
  if(sc.nythrassaWash?.enemy===e)return;
  const item={enemy:e,y:-119,draw(){
   if(e.dead||!enemies.includes(e)){sc.props=sc.props.filter(prop=>prop!==item);return;}
   const reach=r.breathLength??0;
   if(!reach||r.mode!=='active')return;
   const dx=Math.cos(r.angle),dy=Math.sin(r.angle);
   const time=progress(r),pulse=.5+.5*Math.sin(G.time*23),gain=Math.min(1,reach/155);
   const wash=e.x+dx*reach*.66,wetY=e.y+dy*reach*.66;
   const floor=e.x+dx*reach,foot=e.y+dy*reach;
   const blend=clamp((.98-time)/.13,0,1);
   if(art.impact.naturalWidth){
    fx(1,frame(time),wash,wetY,.34+reach/720,{angle:r.angle,squash:.60,alpha:.46*gain,sheet:art.impact});
    fx(0,time<.35?0:time>.83?3:1+Math.floor(G.time*15)%2,
     floor,foot,.46+pulse*.07,{squash:.91,alpha:.92*gain*blend,sheet:art.impact});
   }else fx(3,Math.floor(G.time*11)%4,wash,wetY,reach/222,{angle:r.angle,squash:.38,alpha:.50});
  }};
  sc.nythrassaWash=item;sc.props.push(item);
 }
 function updateNythrassa(e,dt){
  if(e.dead||P.dead)return;
  const sc=G.scene,r=state(e);
  e.nameplate=true;e.moving=false;e.anim+=dt;e.flash-=dt;
  attachWash(sc,e,r);
  if(sc.map?.nythrassa&&sc.enc.active)sc.enc.nythrassaKit??={potions:SAVE.potions,ward:SAVE.ward};
  if(r.mode==='entrance'){
   e.state='spawn';
   if(sc.map?.nythrassa)sc.bossEntranceFocus??={x:e.x,y:e.y-68};
   r.left-=dt;
   if(r.left<=0){
    delete sc.bossEntranceFocus;e.state='move';enter(r,'approach',.33);
    splash(sc,e.x,e.y,.55);sfx('boss');
   }
   return;
  }
  const change=BOSS_PHASES.tick(e,gates,dt,evolveTime);
  if(change==='started'){
   clearSkills(e,r);r.turn=0;r.angle=e.face=Math.PI/2;
   splash(sc,e.x,e.y,.68);banner('Nythrassa unfurls','The Deepfin rises from the hoard.',1.9);sfx('wave');
  }
  if(change==='ready')enter(r,'approach',.34);
  if(change)return;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);}
   if(e.dead||e.hp<=e.healthFloor)return;
  }
  launchBrine(e,r);
  const previous=progress(r),m=move(e,r);
  r.left-=dt;
  if(r.mode==='approach')return approach(sc,e,r,m,dt);
  if(r.mode==='active'){
   const t=progress(r);
   if(m.advance)attack(sc,e,r,m,previous,t);
   else if(m.kind==='breath')breath(e,r,t);
   else if(!r.released&&t>=.30){r.released=true;queueBrine(e,r);}
  }
  if(r.left>0)return;
  if(r.mode==='windup')enter(r,'active',m.active);
  else if(r.mode==='active'){
   if(r.breathMax)wetTrail(sc,e.x+Math.cos(r.angle)*r.breathMax*.73,e.y+Math.sin(r.angle)*r.breathMax*.73,r.angle);
   r.breathLength=r.breathMax=0;enter(r,'recover',m.recover);
  }else if(r.mode==='recover'){r.turn++;enter(r,'approach',.22);}
 }
 const oldUpdate=updateEnemy;
 updateEnemy=function(e,dt){
  if(isBoss(e))return updateNythrassa(e,dt);
  return oldUpdate.apply(this,arguments);
 };
 const oldHit=hurtEnemy;
 hurtEnemy=function(e){
  if(isBoss(e)){
   const r=state(e),gate=BOSS_PHASES.prepare(e,gates);
   if(r.mode==='entrance'||gate.transition>0||e.hp<=e.healthFloor)return false;
  }
  return oldHit.apply(this,arguments);
 };
 function actionPose(r,m,t){
  if(m.kind==='brine')return r.mode==='windup'?(t<.43?0:1):r.mode==='active'?(r.released?2:1):3;
  if(r.mode==='windup')return t<.25?0:t<.62?1:2;
  if(m.kind==='breath'){
   if(r.mode==='active')return t<breathStarts?2:t<.51?3:4;
   return t<.70?5:0;
  }
  if(r.mode==='active')return t<.17?2:t<.59?3:4;
  return t<.27?4:t<.79?5:0;
 }
 function waterCurve(a,b,angle){
  const dx=Math.cos(angle),dy=Math.sin(angle),distance=Math.hypot(b.x-a.x,b.y-a.y);
  const lead=Math.min(83,distance*.44),fall=Math.min(24,distance*.19);
  const p={x:a.x+dx*lead,y:a.y+dy*lead*.82},q={x:b.x-dx*lead*.46,y:b.y-dy*lead*.46-fall};
  return t=>{
   const s=1-t;
   return {x:s*s*s*a.x+3*s*s*t*p.x+3*s*t*t*q.x+t*t*t*b.x,
    y:s*s*s*a.y+3*s*s*t*p.y+3*s*t*t*q.y+t*t*t*b.y};
  };
 }
 function paintJet(curve,column,alpha,strength){
  if(!art.fx.naturalWidth)return;
  // Start on the solid centerline of each water frame so the jet meets the jaw at release.
  const inlet=[25,25,32,31][column],center=[130,133,131,128][column];
  const count=18,srcX=column*256+24+inlet,srcY=2*256+center-64,srcW=215-inlet,srcH=128;
  const ribbon=1+Math.sin(G.time*26)*.11;
  cx.save();cx.imageSmoothingEnabled=true;cx.globalAlpha*=alpha;cx.filter='saturate(.82)';
  for(let i=0;i<count;i++){
   const t=i/count,a=curve(t),b=curve((i+1)/count);
   const dx=b.x-a.x,dy=b.y-a.y,span=Math.hypot(dx,dy);
   const wave=1+Math.sin(G.time*29-t*9)*.17;
   const height=srcH*(.64+strength*.27)*ribbon*wave*lerp(.74,1.06,t);
   cx.save();cx.translate((a.x+b.x)/2,(a.y+b.y)/2);cx.rotate(Math.atan2(dy,dx));
   cx.drawImage(art.fx,srcX+i*srcW/count,srcY,srcW/count+.7,srcH,
    -span/2-.55,-height/2,span+1.10,height);
   cx.restore();
  }
  cx.restore();
 }
 function drawBreath(e,r,pose,dir){
  const reach=r.breathLength??0,t=progress(r);
  if(!reach||t<breathStarts)return;
  const [mx,my]=breathMouth[dir][pose-3];
  const dx=Math.cos(r.angle),dy=Math.sin(r.angle);
  if(reach-mx*dx-my*dy<24)return;
  const start={x:e.x+mx,y:e.y+my},end={x:e.x+dx*reach,y:e.y+dy*reach};
  const gain=clamp((t-breathStarts)/.19,0,1),fade=clamp((.98-t)/.15,0,1);
  const col=t<.32?0:t<.43?1:t<.82?2:3;
  paintJet(waterCurve(start,end,r.angle),col,gain*fade,gain);
 }
 function drawBrineRelease(e,r){
  if(r.mode!=='active'||!r.released||!r.brineMouth)return;
  const age=(G.time-r.brineAt)/.19;
  if(age>=1)return;
  const blend=1-Math.pow(1-age,2),{x,y}=r.brineMouth;
  const targetX=e.x+Math.cos(r.angle)*41,targetY=e.y+Math.sin(r.angle)*41-14;
  fx(0,frame(age),lerp(x,targetX,blend),lerp(y,targetY,blend),.24,{angle:r.angle,alpha:1-age*.72});
 }
 const oldDraw=drawEnemy;
 drawEnemy=function(e){
  if(!isBoss(e))return oldDraw.apply(this,arguments);
  if(e.dead)return;
  const r=state(e),form=phase(e),change=e.phaseSequence?.transition??0,t=progress(r),m=move(e,r);
  const walking=r.mode==='approach'&&e.moving;
  const dir=walking?(r.facing??heroDir(e.face)):heroDir(r.mode==='approach'?e.face:r.angle);
  const pose=actionPose(r,m,t);
  const breathing=!change&&m.kind==='breath'&&r.mode==='active';
  shadow(e.x,e.y+4,form?55:44,13,.35);
  if(breathing&&dir===3)drawBreath(e,r,pose,dir);
  cx.save();
  if(e.flash>0)cx.filter='brightness(1.20)';
  let drawn;
  if(r.mode==='entrance')drawn=paint(e,art.life,frame(t),0);
  else if(change)drawn=paint(e,art.life,frame(1-change/evolveTime),1);
  else if(r.mode==='approach')drawn=paint(e,art.walk[form],walking?Math.floor((r.stride??0)*6)%6:0,dir);
  else drawn=paint(e,m.advance?art.attack[form]:art.cast[form],pose,dir);
  cx.restore();
  if(!drawn)oldDraw.apply(this,arguments);
  if(breathing&&dir!==3)drawBreath(e,r,pose,dir);
  if(!change&&m.kind==='brine')drawBrineRelease(e,r);
 };
 const oldProjectile=drawProj;
 drawProj=function(p){
  if(!p.nythrassaOwner)return oldProjectile.apply(this,arguments);
  const age=G.time-p.born;
  fx(0,age<.12?0:1+Math.floor(age*12)%3,p.x,p.y,.29,{angle:Math.atan2(p.vy,p.vx)});
 };
 const oldCombat=updateCombat;
 updateCombat=function(){
  if(!G.scene?.map?.nythrassa&&!RUN?.arena)return oldCombat.apply(this,arguments);
  const sc=G.scene,shots=projs.filter(p=>p.nythrassaOwner).map(p=>({p,x:p.x,y:p.y}));
  const result=oldCombat.apply(this,arguments);
  for(const {p,x,y} of shots){
   if(p.life>0)continue;
   const blocked=pointInWalls(p.x,p.y);
   splash(sc,blocked?x:p.x,(blocked?y:p.y)+14,.31);
  }
  return result;
 };
 const oldKill=killEnemy;
 killEnemy=function(e,silent){
  const animate=isBoss(e)&&!e.dead&&!silent,sc=G.scene;
  const result=oldKill.apply(this,arguments);
  if(!animate||!e.dead)return result;
  clearSkills(e,state(e));delete sc.bossEntranceFocus;
  splash(sc,e.x,e.y,.60);
  transient(sc,e.y,1.46,(col,age)=>{
   cx.save();cx.globalAlpha=age>.78?(1-age)/.22:1;
   paint(e,art.life,col,phase(e)?3:2);cx.restore();
  });
  return result;
 };
 const oldEnd=endRun;
 endRun=function(){
  const sc=G.scene,kit=sc?.enc?.nythrassaKit;
  if(!P?.dead||String(RUN?.reed)!=='treasury'||!kit||!sc.enc.active||G.fadeDir)
   return oldEnd.apply(this,arguments);
  transition(()=>{
   SAVE.potions=kit.potions;SAVE.ward=kit.ward;
   R.present(R.build('treasury'),sc.map.spots[2],true);
   G.hitstop=0;G.hurt=0;G.prompt=null;
   banner('Sunken Treasury checkpoint','Approach the pearl hoard to try again.',2);save();
  });
 };
})();
