/* Bram's Stag Ridge fight and Aldric's rematch share movement, animations, and phase gates. */
const HUNTER_BOSS=(()=>{
 const type='hunter',gates=[{at:.5}],arrival=1.28,changeTime=1.36;
 const body={cellWidth:384,cellHeight:384,anchorX:192,anchorY:348,scale:.78};
 const fx={cellWidth:224,cellHeight:224,anchorX:112,anchorY:112};
 const stagCell={cellWidth:384,cellHeight:256,anchorX:192,anchorY:236,scale:.48};
 const forms=['trail','wild'],moves=[['spear','rush','spear','howl'],['call','spear','rush','howl','rush']];
 const actions={
  spear:{range:438,wind:.59,active:.29,recover:.58},
  rush:{range:326,wind:.66,active:.53,recover:.63},
  howl:{range:350,wind:.77,active:.35,recover:.61},
  call:{range:540,wind:.85,active:.35,recover:.74}
 };
 const load=n=>BOSS_ANIMATION.load('assets/seed_of_sorrow/'+n+'.webp?v=20261204stagrider');
 const walking=forms.map(f=>load('stag_rider_'+f+'_walk'));
 let art;
 function warm(){
  if(art)return art;
  art={walking,
   spear:forms.map(f=>load('stag_rider_'+f+'_spear')),
   rush:forms.map(f=>load('stag_rider_'+f+'_rush')),
   run:forms.map(f=>load('stag_rider_'+f+'_run')),
   howl:[load('stag_rider_trail_howl'),load('stag_rider_wild_call')],
   life:load('stag_rider_life'),effects:load('stag_rider_effects'),stag:load('hunter_stag')
  };
  for(const sheet of Object.values(art).flat())BOSS_ANIMATION.start?.(sheet);
  return art;
 }
 const phase=e=>e.phaseSequence?.index??0;
 const clampFrame=(t,count=4)=>Math.min(count-1,Math.floor(clamp(t,0,1)*count));
 const progress=r=>clamp(1-r.left/r.total,0,1);
 const near=(x,y,angle,len)=>({x:x+Math.cos(angle)*len,y:y+Math.sin(angle)*len});
 function state(e){
  if(e.stagRider)return e.stagRider;
  const spawning=e.state==='spawn';
  // A campaign save may already have the old Hunter's burning antlers.
  if(e.ph===2||e.changing>0||!spawning&&e.hp<Math.floor(e.maxHp*.5)){
   e.phaseSequence={index:1,transition:0};
  }
  const time=spawning?arrival:.42;
  return e.stagRider={mode:spawning?'arrival':'approach',left:time,total:time,clock:0,stride:0,turn:0,
   face:e.face??Math.PI/2,stepFace:e.face??Math.PI/2,herd:[]};
 }
 function enter(r,mode,time){Object.assign(r,{mode,left:time,total:time});}
 function cell(sheet,row,column,x,y,grid=body){return BOSS_ANIMATION.draw(sheet,{...grid,row,column},x,y);}
 function sweep(sc,x,y,a,d,r){return RavenCombatGeometry.rayDistance(sc,x,y,a,d,r);}
 function paintFx(row,column,x,y,scale,angle=0,opacity=1){
  cx.save();cx.translate(x,y);cx.rotate(angle);cx.globalAlpha*=opacity;
  cell(art.effects,row,column,0,0,{...fx,anchorY:row===2?190:112,scale});
  cx.restore();
 }
 function effect(sc,e,row,x,y,scale,life,angle=0){
  const born=G.time,prop={y,rider:e.id,draw(){
   const t=(G.time-born)/life;
   if(t>=1){sc.props=sc.props.filter(item=>item!==prop);return;}
   paintFx(row,clampFrame(t),x,y,scale,angle,Math.min(1,(1-t)*4));
  }};
  sc.props.push(prop);
 }
 function clear(sc,e,r){
  r.herd=[];
  projs=projs.filter(p=>p.rider!==e.id);
  sc.props=sc.props.filter(p=>p.rider!==e.id);
  for(const unit of enemies)if(unit.riderWolf===e.id&&!unit.dead)killEnemy(unit,true);
 }
 function move(sc,e,r,aim,amount,turn){
  if(amount<=0)return 0;
  let travel=sweep(sc,e.x,e.y,aim,amount,e.r);
  if(turn&&travel<amount*.72){
   const requested=aim;
   for(const side of [e.side,-e.side]){
    const next=requested+side*Math.PI/3;
    const room=sweep(sc,e.x,e.y,next,amount,e.r);
    if(room<=travel)continue;
    aim=next;travel=room;e.side=side;
    if(room>=amount*.99)break;
   }
  }
  if(travel<.04)return 0;
  Object.assign(e,near(e.x,e.y,aim,travel),{moving:true});
  if(turn){r.stepFace=aim;r.stride+=travel;}
  return travel;
 }
 const spearHands=[
  [[21,-81],[-52,-74],[52,-74],[10,-85]],
  [[24,-86],[-56,-78],[56,-78],[10,-90]]
 ];
 function throwSpear(sc,e,r,i){
  const [dx,dy]=spearHands[i][heroDir(r.face)],hand={x:e.x+dx,y:e.y+dy};
  for(const offset of i?[-.15,0,.15]:[0]){
   const aim=r.face+offset,start=near(e.x,e.y,aim,sweep(sc,e.x,e.y,aim,26,5));
   projs.push({x:start.x,y:start.y-16,vx:Math.cos(aim)*444,vy:Math.sin(aim)*444,from:'e',r:8,
    kind:'rider-spear',sourceType:type,rider:e.id,dmg:e.dmg*.83,life:1.9,ox:hand.x-start.x,oy:hand.y-start.y+16,born:G.time});
  }
  effect(sc,e,0,hand.x,hand.y,.59,.28,r.face);
  sfx('shoot');
 }
 function howl(sc,e,r){
  const wolves=enemies.filter(unit=>unit.type==='wolf'&&!unit.dead&&unit.riderWolf===e.id).length;
  for(let i=wolves;i<2;i++){
   const p=TW.spotNear(e.x,e.y,124);
   if(pointInWalls(p.x,p.y))continue;
   const wolf=spawnEnemy('wolf',p.x,p.y);wolf.riderWolf=e.id;wolf.enc=e.enc;
   effect(sc,e,2,p.x,p.y+5,.60,.40);
  }
  effect(sc,e,2,e.x,e.y+3,.88,.44);
  sfx('wave');
 }
 function callStags(sc,e,r){
  const half=W/(2*S)+166,mid=G.camR.x,side=r.nextSide??(Math.random()<.5?-1:1);
  r.nextSide=-side;
  const y=clamp(r.targetY,sc.type==='arena'?270:45,sc.type==='arena'?650:sc.h-45);
  r.herd=[0,-58,58].map((offset,j)=>{
   const direction=j===1?-side:side;
   return {from:mid-direction*half,to:mid+direction*half,y:y+offset,direction,born:r.clock+.34*j};
  });
  effect(sc,e,2,e.x,e.y+6,1.0,.49);
  sfx('boss');
 }
 function tickHerd(e,r){
  for(const stag of r.herd){
   const t=r.clock-stag.born;
   if(t<0)continue;
   const x=stag.from+stag.direction*t*730;
   const old=stag.x??stag.from;
   stag.x=x;
   if(stag.direction*(x-stag.to)>=0){stag.done=true;continue;}
   // A spirit keeps running after contact. Use its swept path so a low frame rate can't skip the hit.
   if(!stag.hit&&P.inv<=0&&Math.abs(P.y-stag.y)<P.r+27&&
    P.x>=Math.min(old,x)-P.r-31&&P.x<=Math.max(old,x)+P.r+31){
    hitTarget(e,P,e.dmg*1.28);stag.hit=true;
   }
  }
  r.herd=r.herd.filter(stag=>!stag.done);
 }
 function rush(sc,e,r,i,t,dt){
  if(t<.13)return;
  if(!r.released){r.released=true;sfx('dash');}
  const distance=move(sc,e,r,r.face,(i?574:514)*dt,false);
  r.runDistance+=distance;
  if(!r.hit&&dist(e,P)<e.r+P.r+16){
   r.hit=true;hitTarget(e,P,e.dmg*1.30);
   effect(sc,e,0,P.x,P.y-23,.64,.29,r.face);
  }
  if(distance<1&&dt>0){r.left=0;effect(sc,e,2,e.x,e.y+3,.75,.35);}
 }
 const casts={spear:throwSpear,howl,call:callStags};
 function approach(sc,e,r,i,dt){
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy),aim=Math.atan2(dy,dx);
  e.face=aim;
  const action=moves[i][r.turn%moves[i].length],spec=actions[action];
  if(r.left<=0&&d<=spec.range&&!(action==='call'&&r.herd.length)){
   Object.assign(r,{action,face:aim,targetY:P.y,released:false,hit:false,runDistance:0});
   enter(r,'wind',spec.wind);
   return;
  }
  const desired=d>254?aim:d<142?aim+Math.PI:aim+e.side*Math.PI/2;
  const pace=e.spd*(i?1.32:1)*(d>=142&&d<=254?.82:1);
  move(sc,e,r,desired,pace*dt,true);
 }
 function updateRider(e,dt){
  if(e.dead||P.dead)return;
  warm();
  const sc=G.scene,r=state(e),i=phase(e);
  e.anim+=dt;e.flash-=dt;e.moving=false;r.clock+=dt;
  if(r.mode==='arrival'){
   r.left-=dt;
   if(r.left<=0){e.state='move';enter(r,'approach',.39);}
   return;
  }
  const change=BOSS_PHASES.tick(e,gates,dt,changeTime);
  if(change==='started'){
   clear(sc,e,r);r.turn=0;r.face=r.stepFace=Math.PI/2;
   effect(sc,e,2,e.x,e.y+5,1.20,1.03);
   banner('The antlers burn','The Stag Rider calls the old herd.',2.3);sfx('swell');shake(4);save();return;
  }
  if(change==='ready')enter(r,'approach',.31);
  if(change)return;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){
    e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);
    if(e.dead||e.hp-e.healthFloor<1)return;
   }
  }
  tickHerd(e,r);
  const elapsed=dt*(i?1.17:1);
  r.left-=elapsed;
  if(r.mode==='approach'){approach(sc,e,r,i,dt);return;}
  const spec=actions[r.action];
  if(r.mode==='active'){
   const t=progress(r);
   if(r.action==='rush')rush(sc,e,r,i,t,dt);
   else if(!r.released&&t>=.21){r.released=true;casts[r.action](sc,e,r,i);}
  }
  if(r.left>0)return;
  if(r.mode==='wind')enter(r,'active',spec.active);
  else if(r.mode==='active')enter(r,'recover',spec.recover);
  else{r.turn++;enter(r,'approach',.43);}
 }
 const previousUpdate=updateEnemy;
 updateEnemy=function(e,dt){return e.type===type?updateRider(e,dt):previousUpdate.apply(this,arguments);};
 const previousDamage=hurtEnemy;
 hurtEnemy=function(e){
  if(e?.type===type&&!e.dead){
   const r=state(e),gate=BOSS_PHASES.prepare(e,gates);
   if(r.mode==='arrival'||gate.transition>0||e.hp-e.healthFloor<1)return false;
  }
  return previousDamage.apply(this,arguments);
 };
 function drawStags(r){
  for(const stag of r.herd){
   if(stag.x===undefined)continue;
   const t=r.clock-stag.born;
   cx.save();cx.translate(stag.x,stag.y+9);cx.scale(stag.direction,1);
   cell(art.stag,0,Math.floor(t*19)%6,0,0,stagCell);
   cx.restore();
  }
 }
 function drawPose(e,r,i){
  const t=progress(r),transition=e.phaseSequence?.transition??0;
  if(r.mode==='arrival')return cell(art.life,0,clampFrame(t),e.x,e.y);
  if(transition)return cell(art.life,1,clampFrame(1-transition/changeTime),e.x,e.y);
  if(r.mode==='approach'){
   const beat=Math.floor(r.stride/(i?26:24))%4;
   return cell(walking[i],heroDir(e.moving?r.stepFace:e.face),e.moving?[1,2,3,2][beat]:0,e.x,e.y);
  }
  const sheet=r.action==='call'?art.howl[1]:art[r.action][i],dir=heroDir(r.face);
  if(r.action==='rush'&&r.mode==='active'&&r.runDistance>=22){
   return cell(art.run[i],dir,Math.floor(r.runDistance/(i?33:30))%4,e.x,e.y);
  }
  const col=r.mode==='wind'?(t<.37?0:1):r.mode==='active'?(r.released?2:1):t<.74?3:0;
  return cell(sheet,dir,col,e.x,e.y);
 }
 const previousDraw=drawEnemy;
 drawEnemy=function(e){
  if(e.type!==type)return previousDraw.apply(this,arguments);
  if(e.dead)return;
  warm();const r=state(e);
  shadow(e.x,e.y+3,32+phase(e)*7,8,.43);
  cx.save();if(e.flash>0)cx.filter='brightness(1.22)';
  const drawn=drawPose(e,r,phase(e));cx.restore();
  if(!drawn)previousDraw.apply(this,arguments);
  drawStags(r);
 };
 const previousProjectile=drawProj;
 drawProj=function(p){
  if(p.kind!=='rider-spear')return previousProjectile.apply(this,arguments);
  const age=Math.max(0,G.time-p.born),hand=Math.max(0,1-age/.09)**2;
  if(!art.effects.naturalWidth)return previousProjectile({...p,kind:'knife'});
  paintFx(1,Math.min(3,Math.floor(age*22)),p.x+p.ox*hand,p.y+p.oy*hand,.60,Math.atan2(p.vy,p.vx));
 };
 const previousKill=killEnemy;
 killEnemy=function(e,silent){
  const real=e?.type===type&&!e.dead&&!silent,result=previousKill.apply(this,arguments),sc=G.scene;
  if(!real||!e.dead||!sc)return result;
  warm();clear(sc,e,state(e));
  const born=G.time,bodyProp={y:e.y,draw(){
   const t=(G.time-born)/1.42;
   if(t>=1){sc.props=sc.props.filter(prop=>prop!==bodyProp);return;}
   cx.save();cx.globalAlpha*=Math.min(1,(1-t)*5);
   cell(art.life,2,clampFrame(t),e.x,e.y);cx.restore();
  }};
  sc.props.push(bodyProp);
  return result;
 };
 function standing(x,y){
  if(!walking[0].naturalWidth){BOSS_ANIMATION.start?.(walking[0]);return false;}
  shadow(x,y+2,32,8,.40);
  return cell(walking[0],0,0,x,y);
 }
 return {standing,warm};
})();
