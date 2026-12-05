/* Seraphax shares his three forms between the sanctuary and Aldric's Arena. */
const SERAPHAX=(()=>{
 const type='seraphax',sanctuary='aurel-unwritten';
 const gates=[{refill:true},{refill:true}],arrival=1.34,changeTime=1.38;
 const forms=['Forsaken Archangel','The Open Halo','The Dawn Ascendant'];
 const rotations=[['gauntlet','ray','feathers'],['dive','crosswind','halo','dive','crosswind'],
  ['descent','judgment','crown','descent','crown','judgment']];
 const speeds=[1,1.12,1.24],tempo=[1,1.08,1.17];
 const moves={
  gauntlet:{reach:143,wind:.55,active:.48,recover:.61},ray:{reach:398,wind:.70,active:.62,recover:.69},
  feathers:{reach:298,wind:.63,active:.54,recover:.67},dive:{reach:304,wind:.62,active:.78,recover:.73},
  crosswind:{reach:338,wind:.68,active:.72,recover:.62},halo:{reach:202,wind:.77,active:.63,recover:.73},
  descent:{reach:386,wind:.69,active:1.02,recover:.67},judgment:{reach:347,wind:.73,active:.65,recover:.71},
  crown:{reach:430,wind:.76,active:.87,recover:.73}
 };
 const body={cellWidth:512,cellHeight:512,anchorX:256,anchorY:449,scale:.68};
 const fx={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 const artFile=n=>'assets/aurelhaven/seraphax_'+n+'.webp?v=20261204seraphax';
 let art;
 function warm(){
  if(art)return art;
  art={};
  for(const n of ['base_walk','base_strike','base_cast','base_feathers','evolved_walk','evolved_dive','evolved_cast','evolved_halo',
   'ascended_walk','ascended_descent','ascended_cast','ascended_feathers','ascended_fx','effects','life']){
   const sheet=BOSS_ANIMATION.load(artFile(n));BOSS_ANIMATION.start?.(sheet);art[n]=sheet;
  }
  return art;
 }
 const isBoss=e=>e?.type===type&&(e.arenaFoe||G.scene?.id===sanctuary);
 const phase=e=>e.phaseSequence?.index??0;
 const slot=(t,count=4)=>Math.min(count-1,Math.floor(clamp(t,0,1)*count));
 const progress=r=>clamp(1-r.left/r.total,0,1);
 const add=(e,a,d)=>({x:e.x+Math.cos(a)*d,y:e.y+Math.sin(a)*d});
 const distance=(sc,p,a,d,r)=>RavenCombatGeometry.rayDistance(sc,p.x,p.y,a,d,r);
 function enter(r,mode,time){Object.assign(r,{mode,left:time,total:time});}
 function clearHazards(sc,e){
  if(sc.enc?.attacks)sc.enc.attacks=sc.enc.attacks.filter(o=>o.source!==e.id);
  projs=projs.filter(o=>o.seraphOwner!==e.id);
 }
 function motion(e){
  if(e.seraphMotion){
   if(!e.seraphMotion.fullBars){
    const index=phase(e);
    if(index){
     const upper=Math.ceil(e.maxHp*(index===1?2/3:1/3));
     const lower=index===1?Math.ceil(e.maxHp/3):0;
     const fraction=e.phaseSequence.transition?1:clamp((e.hp-lower)/Math.max(1,upper-lower),0,1);
     e.hp=Math.max(1,Math.ceil(e.maxHp*fraction));
    }
    e.seraphMotion.fullBars=true;
   }
   return e.seraphMotion;
  }
  const fresh=e.state==='spawn';
  if(!fresh){
   clearHazards(G.scene,e);
   e.state='move';
  }
  const left=fresh?arrival:.29;
  return e.seraphMotion={mode:fresh?'arrival':'approach',fullBars:true,left,total:left,time:0,turn:0,face:e.face??Math.PI/2};
 }
 function paint(sheet,column,row,x,y,cell=body){
  return BOSS_ANIMATION.draw(sheet,{...cell,column,row},x,y);
 }
 function effect(row,column,x,y,scale,a=0,alpha=1,sheet=art.effects){
  cx.save();cx.translate(x,y);cx.rotate(a);cx.globalAlpha*=alpha;
  const onGround=sheet===art.effects&&row===3||sheet===art.ascended_fx&&row===0;
  paint(sheet,column,row,0,0,{...fx,scale,anchorY:onGround?222:128});cx.restore();
 }
 function cue(sc,row,x,y,scale,life,angle=0,sheet=art.effects,first=0){
  const born=G.time,item={y,draw(){
   const t=(G.time-born)/life;
   if(t>=1){sc.props=sc.props.filter(o=>o!==item);return;}
   effect(row,first+slot(t,4-first),x,y,scale,angle,Math.min(1,(1-t)*4),sheet);
  }};
  sc.props.push(item);
 }
 const gauntletOrigins=[[-26,-84],[-56,-99],[56,-103],[60,-109]];
 const crownOrigins=[[0,-127],[-18,-122],[22,-116],[1,-133]];
 function rayOrigin(e,r,ascended){
  const [x,y]=(ascended?crownOrigins:gauntletOrigins)[heroDir(r.face)];
  return {x:e.x+x,y:e.y+y};
 }
 function clearPath(sc,p,q,r=7){
  const d=dist(p,q),a=Math.atan2(q.y-p.y,q.x-p.x);
  return distance(sc,p,a,d,r)>=d-2;
 }
 function strike(sc,e,r){
  const d=dist(e,P),a=Math.atan2(P.y-e.y,P.x-e.x);
  if(d<126+P.r&&Math.abs(angDiff(a,r.face))<.81&&clearPath(sc,e,P))hitTarget(e,P,e.dmg*1.03);
  const p=add(e,r.face,60);cue(sc,0,p.x,p.y-33,.80,.39,r.face,art.effects,2);sfx('swing');
 }
 function beginRay(sc,e,r,spread=0,ascended=false){
  const face=r.face+spread,length=distance(sc,e,face,ascended?422:399,7),p=add(e,face,length);
  (r.rays??=[]).push({origin:rayOrigin(e,r,ascended),end:{x:p.x,y:p.y-13},length,face,start:r.time,ascended});sfx('orb');
 }
 const rayTime=.50;
 function rayTick(sc,e,r){
  if(!r.rays?.length)return;
  r.rays=r.rays.filter(beam=>r.time-beam.start<rayTime);
  for(const beam of r.rays){
   const age=r.time-beam.start;
   if(beam.hit||age<.08||age>.37)continue;
   const dx=P.x-e.x,dy=P.y-e.y,c=Math.cos(beam.face),s=Math.sin(beam.face);
   const f=dx*c+dy*s,length=beam.length*clamp(age/.13,0,1);
   if(f<0||f>length+P.r||Math.abs(dy*c-dx*s)>(beam.ascended?23:18)+P.r||!clearPath(sc,e,P))continue;
   const hp=P.hp;hitTarget(e,P,e.dmg*(beam.ascended?1.24:1.11));beam.hit=P.hp<hp;
  }
 }
 function paintRay(r,b){
  const t=(r.time-b.start)/rayTime;
  if(t<0||t>=1)return;
  const dx=b.end.x-b.origin.x,dy=b.end.y-b.origin.y;
  cx.save();cx.translate(b.origin.x,b.origin.y);cx.rotate(Math.atan2(dy,dx));
  cx.scale(Math.max(1,Math.hypot(dx,dy))/216,b.ascended?1.32:1);cx.globalAlpha*=Math.min(1,(1-t)*4);
  paint(b.ascended?art.ascended_fx:art.effects,slot(t),1,0,0,{...fx,anchorX:18,scale:1});cx.restore();
 }
 function feather(e,ground,origin,a,speed,power){
  if(pointInWalls(ground.x,ground.y))return;
  projs.push({x:ground.x,y:ground.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,r:9,
   dmg:e.dmg*power,from:'e',sourceType:type,kind:'seraph-feather',seraphOwner:e.id,life:2.02,born:G.time,dawn:phase(e)===2,
   ox:origin.x-ground.x,oy:origin.y-ground.y,col:'#e7b975'});
 }
 function fan(sc,e,r,wing=0){
  const side=r.face+Math.PI/2,base=add(e,r.face,43),ground=add(base,side,wing*30);
  const origin=wing?add({x:e.x,y:e.y-72},side,wing*67):add({x:e.x,y:e.y-79},r.face,34);
  const angles=wing?[-.46,-.13,.13,.46]:[-.44,-.22,0,.22,.44];
  for(const angle of angles)feather(e,ground,origin,r.face+angle+wing*.12,wing?265:237,wing?.58:.67);
  cue(sc,2,origin.x,origin.y,wing?.43:.38,.34,r.face);sfx('orb');
 }
 function halo(sc,e,r){
  const gap=r.face+(r.turn%2?.48:-.48);
  for(let i=0;i<14;i++){
   const a=r.face+i*TAU/14;
   if(Math.abs(angDiff(a,gap))<.49)continue;
   const p=add(e,a,49);feather(e,p,{x:p.x,y:p.y-23},a,228,.79);
  }
  cue(sc,3,e.x,e.y+5,1.06,.56);sfx('slam');
 }
 function moveIn(sc,e,r,amount){
  const p=add(e,r.face,distance(sc,e,r.face,amount,e.r+3));
  if(dist(P,p)>P.r+e.r*.76)Object.assign(e,p);
 }
 function dive(sc,e,r,t,ascended){
  if(!r.flight){
   const reach=clamp(dist(e,r.goal),46,ascended?326:253);
   r.flight={from:{x:e.x,y:e.y},to:add(e,r.face,distance(sc,e,r.face,reach,e.r+4))};
  }
  const {from,to}=r.flight,landing=ascended?.72:.63;
  const u=clamp((t-.08)/(landing-.08),0,1);
  const travel=ascended?clamp((u-.25)/.75,0,1):u,slide=travel*travel*(3-2*travel);
  e.x=lerp(from.x,to.x,slide);e.y=lerp(from.y,to.y,slide);
  r.lift=Math.sin(Math.PI*u)*(ascended?146:75);
  if(t<landing||r.released)return;
  r.released=true;r.lift=0;
  if(dist(e,P)<(ascended?113:96)+P.r&&clearPath(sc,e,P))hitTarget(e,P,e.dmg*(ascended?1.48:1.29));
  cue(sc,ascended?0:3,e.x,e.y+7,ascended?1.38:1.16,.60,0,ascended?art.ascended_fx:art.effects);
  if(ascended)for(const a of [-1.12,-.56,.56,1.12]){const p=add(e,r.face+a,43);feather(e,p,{x:p.x,y:p.y-24},r.face+a,251,.82);}
  shake(ascended?6:4);sfx('slam');
 }
 function startJudgment(sc,e,r){
  const a=r.face+Math.PI/2;
  const spots=[r.goal,add(r.goal,a,82),add(r.goal,a,-82),add(r.goal,r.face,80),add(r.goal,r.face,-68)];
  r.falls=spots.filter(p=>p.x>20&&p.y>20&&p.x<sc.w-20&&p.y<sc.h-20&&!pointInWalls(p.x,p.y))
   .map((p,i)=>({...p,start:r.time+i*.13}));
  sfx('orb');
 }
 const fallTime=.58;
 function judgmentTick(sc,e,r){
  if(!r.falls?.length)return;
  const active=[];
  for(const spot of r.falls){
   if(r.time-spot.start<fallTime){active.push(spot);continue;}
   if(dist(spot,P)<42+P.r&&clearPath(sc,spot,P,3))hitTarget(e,P,e.dmg*1.06);
   cue(sc,0,spot.x,spot.y+4,.55,.39,0,art.ascended_fx);sfx('slam');
  }
  r.falls=active;
 }
 const release={gauntlet:strike,ray:beginRay,feathers:fan,crosswind:(sc,e,r)=>fan(sc,e,r,-1),halo,
  judgment:startJudgment,crown:(sc,e,r)=>beginRay(sc,e,r,-.17,true)};
 function updateBoss(e,dt){
  if(e.dead||P.dead)return;
  warm();
  const sc=G.scene,r=motion(e),form=phase(e);
  e.nameplate=true;e.anim+=dt*speeds[form];e.flash-=dt;e.moving=false;r.time+=dt;
  if(r.mode==='arrival'){
   e.state='spawn';r.left-=dt;
   if(r.left<=0){e.state='move';enter(r,'approach',.29);sfx('boss');}
   return;
  }
  const shift=BOSS_PHASES.tick(e,gates,dt,changeTime);
  if(shift==='started'){
   Object.assign(r,{rays:[],falls:[],flight:null,lift:0,turn:0,face:Math.PI/2});
   clearHazards(sc,e);
   const next=phase(e);
   cue(sc,3,e.x,e.y+(next===1?6:-85),1.16,1.08,0,next===1?art.effects:art.ascended_fx);
   banner('Seraphax · '+forms[next],next===1?'His armor opens and his wings unfurl.':'The crown shatters into dawnfire.',2.4);sfx('slam');save();
  }else if(shift==='ready')enter(r,'approach',.30);
  if(shift)return;
  if(form===2&&sc.id===sanctuary&&!r.summonedSwarm){
   r.summonedSwarm=true;
   for(const x of [12.65,17.35]){
    const p=AUREL_MAPS.point([x,10.2]);
    spawnEnemy('feather_swarm',p.x,p.y);
   }
  }
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead||e.hp<=e.healthFloor)return;}
  }
  rayTick(sc,e,r);judgmentTick(sc,e,r);
  r.left-=dt*tempo[form];
  if(r.mode==='approach'){
   const pattern=rotations[form],action=pattern[r.turn%pattern.length],spec=moves[action],d=dist(e,P);
   const a=Math.atan2(P.y-e.y,P.x-e.x);e.face=a;
   if(d<=spec.reach&&r.left<=0){
    Object.assign(r,{action,face:a,goal:{x:P.x,y:P.y},released:false,second:false,advance:0,flight:null,lift:0});
    enter(r,'wind',spec.wind);return;
   }
   if(d>spec.reach*.76){
    const angle=a+(e.hw?e.side*.76:0),old={x:e.x,y:e.y};
    step(e,Math.cos(angle),Math.sin(angle),e.spd*speeds[form],dt);collideRects(e,sc.walls);
    e.moving=dist(old,e)>.12;
   }
   return;
  }
  const spec=moves[r.action];
  if(r.mode==='active'){
   const t=progress(r);
   if(r.action==='dive'||r.action==='descent')dive(sc,e,r,t,r.action==='descent');
   else{
    if(r.action==='gauntlet'){
     const travel=32*clamp((t-.12)/.25,0,1),delta=travel-r.advance;
     if(delta>0)moveIn(sc,e,r,delta);
     r.advance=travel;
    }
    if(!r.released&&t>=(r.action==='gauntlet'?.37:.24)){
     r.released=true;release[r.action](sc,e,r);
    }
    if(!r.second&&t>=.63&&(r.action==='crosswind'||r.action==='crown')){
     r.second=true;
     if(r.action==='crosswind')fan(sc,e,r,1);else beginRay(sc,e,r,.17,true);
    }
   }
  }
  if(r.left>0)return;
  if(r.mode==='wind')enter(r,'active',spec.active);
  else if(r.mode==='active'){r.lift=0;enter(r,'recover',spec.recover);}
  else{r.turn++;enter(r,'approach',.25);}
 }
 const previousUpdate=updateEnemy;
 updateEnemy=function(e,dt){return isBoss(e)?updateBoss(e,dt):previousUpdate.apply(this,arguments);};
 const previousHurt=hurtEnemy;
 hurtEnemy=function(e){
  if(isBoss(e)&&!e.dead){
   const r=motion(e),gate=BOSS_PHASES.prepare(e,gates);
   if(r.mode==='arrival'||gate.transition>0||e.hp-e.healthFloor<1)return false;
  }
  return previousHurt.apply(this,arguments);
 };
 const walks=['base_walk','evolved_walk','ascended_walk'];
 const poses={gauntlet:'base_strike',ray:'base_cast',feathers:'base_feathers',dive:'evolved_dive',crosswind:'evolved_cast',
  halo:'evolved_halo',descent:'ascended_descent',judgment:'ascended_feathers',crown:'ascended_cast'};
 function actionPose(r,t){
  if(r.mode==='wind')return t<.43?0:1;
  if(r.mode==='recover')return 3;
  if(r.action==='dive'||r.action==='descent')return r.released?3:t<.27?1:2;
  if(r.action==='crosswind'||r.action==='crown')return r.second?2:t>.45?1:r.released?2:1;
  return r.released?2:1;
 }
 const previousDraw=drawEnemy;
 drawEnemy=function(e){
  if(!isBoss(e))return previousDraw.apply(this,arguments);
  if(e.dead)return;
  warm();
  const r=motion(e),form=phase(e),t=progress(r),shift=e.phaseSequence?.transition??0;
  const dir=heroDir(r.mode==='approach'?e.face:r.face),lift=r.lift??0;
  shadow(e.x,e.y+3,35+form*7,10+form*2,.46-lift/530);
  cx.save();
  if(e.flash>0)cx.filter='brightness(1.23)';
  let drawn;
  if(r.mode==='arrival')drawn=paint(art.life,slot(t),0,e.x,e.y);
  else if(shift)drawn=paint(art.life,slot(1-shift/changeTime),form,e.x,e.y);
  else if(r.mode==='approach'){
   const cycle=form===0?[1,0,2,0]:[1,2,3,0];
   drawn=paint(art[walks[form]],e.moving?cycle[Math.floor(e.anim*8)%4]:0,dir,e.x,e.y);
  }else drawn=paint(art[poses[r.action]],actionPose(r,t),dir,e.x,e.y-lift);
  cx.restore();if(!drawn)previousDraw.apply(this,arguments);
  for(const ray of r.rays??[])paintRay(r,ray);
  for(const spot of r.falls??[]){
   const age=(r.time-spot.start)/fallTime;
   if(age>=0&&age<1)effect(2,slot(age),spot.x-49*(1-age),spot.y-17-178*(1-age)**1.45,
    .62,Math.PI/10,Math.min(1,age*5),art.ascended_fx);
  }
 };
 const previousProj=drawProj;
 drawProj=function(p){
  if(!p.seraphOwner)return previousProj.apply(this,arguments);
  const age=Math.max(0,G.time-p.born),rise=Math.max(0,1-age/.21),a=Math.atan2(p.vy,p.vx);
  const sheet=p.dawn?art.ascended_fx:art.effects;
  effect(2,Math.floor(age*15)%3,p.x+p.ox*rise*rise,p.y+p.oy*rise*rise-7,.40,a-(p.dawn?Math.PI/4:0),1,sheet);
 };
 const previousKill=killEnemy;
 killEnemy=function(e,silent){
  const sc=G.scene,real=isBoss(e)&&!e.dead&&!silent;
  const result=previousKill.apply(this,arguments);
  if(!real||!e.dead)return result;
  warm();clearHazards(sc,e);
  if(sc.aurelFoeDeaths)sc.aurelFoeDeaths=sc.aurelFoeDeaths.filter(d=>d.atlas!=='boss_seraphax_death'||d.start!==G.time);
  const born=G.time,item={y:e.y,draw(){
   const t=(G.time-born)/1.27;
   if(t>=1){sc.props=sc.props.filter(o=>o!==item);return;}
   cx.save();cx.globalAlpha*=Math.min(1,(1-t)*4);paint(art.life,slot(t),3,e.x,e.y);cx.restore();
  }};
  sc.props.push(item);cue(sc,3,e.x,e.y-51,.86,.94,0,art.ascended_fx);
  return result;
 };
 return {warm};
})();
