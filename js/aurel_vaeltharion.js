/* Chapter 50 and the Grand Arena share Vaeltharion's three full health bars. */
const VAELTHARION=(()=>{
 const type='vaeltharion',gates=[{refill:true},{refill:true}],arrival=1.47,morph=1.55;
 const titles=['Divine Sovereign','Broken Seraph','Last Dawn'];
 const rotations=[['cleave','dawnline','edict'],['sunder','rifts','halo','sunder'],['descent','lance','anchorfall','descent','lance']];
 const speed=[1,1.11,1.21],tempo=[1,1.08,1.16];
 const moves={
  cleave:{range:163,wind:.63,active:.56,recover:.68},dawnline:{range:419,wind:.75,active:.71,recover:.67},
  edict:{range:332,wind:.73,active:.64,recover:.70},sunder:{range:235,wind:.62,active:.69,recover:.65},
  rifts:{range:432,wind:.81,active:.92,recover:.70},halo:{range:284,wind:.84,active:.66,recover:.72},
  descent:{range:376,wind:.75,active:.94,recover:.72},lance:{range:463,wind:.88,active:1.01,recover:.70},
  anchorfall:{range:380,wind:.80,active:.68,recover:.74}
 };
 const walks=['base_walk','broken_walk','dawn_walk'];
 const poses={cleave:'base_cleave',dawnline:'base_ray',edict:'base_edict',sunder:'broken_sunder',
  rifts:'broken_rifts',halo:'broken_halo',descent:'dawn_descent',lance:'dawn_lance',anchorfall:'dawn_fall'};
 const body={cellWidth:512,cellHeight:512,anchorX:256,anchorY:449,scale:.71};
 const fx={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 let art;
 function warm(){
  if(art)return art;
  art={};
  const refreshed=new Set(['base_walk','dawn_fx','dawn_beam','life']);
  for(const n of [...walks,...Object.values(poses),'effects','broken_fx','dawn_fx','dawn_beam','dawnline','life']){
   const v=n==='dawnline'?'20261205dawnline':refreshed.has(n)?'20261204dawnpolish':'20261204lastdawn';
   const sheet=BOSS_ANIMATION.load('assets/aurelhaven/vaeltharion_'+n+'.webp?v='+v);
   BOSS_ANIMATION.start?.(sheet);art[n]=sheet;
  }
  return art;
 }
 const isBoss=e=>e?.type===type&&(e.arenaFoe||G.scene?.id==='50');
 const phase=e=>e.phaseSequence?.index??0;
 const warded=(sc,e)=>!e.arenaFoe&&phase(e)>0&&!sc.enc.open;
 const anchor=sc=>sc.enc?.anchor?.hp>0?sc.enc.anchor:null;
 const stepTo=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
 const ray=(sc,p,a,d,r)=>RavenCombatGeometry.rayDistance(sc,p.x,p.y,a,d,r);
 const slot=t=>Math.min(3,Math.floor(clamp(t,0,1)*4));
 const progress=r=>clamp(1-r.left/r.total,0,1);
 function enter(r,mode,time){Object.assign(r,{mode,left:time,total:time});}
 function clear(sc,e){
  if(sc.enc?.attacks)sc.enc.attacks=sc.enc.attacks.filter(p=>p.source!==e.id);
  projs=projs.filter(p=>p.vaelOwner!==e.id);
 }
 function motion(e){
  if(e.lastSeraph)return e.lastSeraph;
  const sc=G.scene,fresh=e.state==='spawn',time=fresh?arrival:.28;
  if(!fresh){
   clear(sc,e);e.state='move';
   // Older Chapter 50 checkpoints stored the phase on the room and used thirds of one bar.
   const index=e.arenaFoe?0:clamp((sc.enc.phase??1)-1,0,2);
   if(index&&!e.phaseSequence){
    const upper=Math.floor(e.maxHp*(index===1?.675:.34)),lower=index===1?Math.floor(e.maxHp*.34):0;
    const remaining=clamp((e.hp-lower)/Math.max(1,upper-lower),0,1);
    e.hp=clamp(Math.ceil(e.maxHp*remaining),1,e.maxHp);
    e.phaseSequence={index,transition:0};
   }
  }
  return e.lastSeraph={mode:fresh?'arrival':'approach',left:time,total:time,face:e.face??Math.PI/2,time:0,turn:0,ward:warded(sc,e)};
 }
 function targets(sc){const q=anchor(sc);return q?[P,q]:[P];}
 function clearPath(sc,p,target){
  const d=dist(p,target),a=Math.atan2(target.y-p.y,target.x-p.x);
  return ray(sc,p,a,d,7)>=d-3;
 }
 function arc(sc,e,a,reach,width,damage){
  for(const p of targets(sc)){
   const d=dist(e,p),aim=Math.atan2(p.y-e.y,p.x-e.x);
   if(d<=reach+p.r&&Math.abs(angDiff(aim,a))<=width&&clearPath(sc,e,p))hitTarget(e,p,e.dmg*damage);
  }
 }
 function cell(sheet,c,row,x,y,grid=body){
  return BOSS_ANIMATION.draw(sheet,{...grid,column:c,row},x,y);
 }
 function effect(sheet,row,c,x,y,scale,a=0,alpha=1,onGround=false){
  cx.save();cx.translate(x,y);cx.rotate(a);cx.globalAlpha*=alpha;
  cell(sheet,c,row,0,0,{...fx,anchorY:onGround?222:128,scale});cx.restore();
 }
 function cue(sc,sheet,row,x,y,scale,life,angle=0,onGround=false){
  const born=G.time,item={y,draw(){
   const t=(G.time-born)/life;
   if(t>=1){sc.props=sc.props.filter(o=>o!==item);return;}
   effect(sheet,row,slot(t),x,y,scale,angle,Math.min(1,(1-t)*4),onGround);
  }};
  sc.props.push(item);
 }
 const emitters=[[[51,-109],[-58,-107],[60,-107],[-87,-117]],
  [[33,-144],[-92,-126],[57,-131],[38,-168]],[[24,-138],[-60,-133],[65,-136],[62,-170]]];
 const openPalms=[[334,296],[180,300],[337,299],[134,287]];
 const edictOrigins=[[-50,-165],[-53,-165],[-4,-165],[31,-194]];
 function emitter(e,r){
  const dir=heroDir(r.face);
  if(r.action==='dawnline'){
   const [x,y]=openPalms[dir];
   return {x:e.x+(x-body.anchorX)*body.scale,y:e.y+(y-body.anchorY)*body.scale};
  }
  const [x,y]=emitters[phase(e)][dir];return {x:e.x+x,y:e.y+y};
 }
 function cleave(sc,e,r){
  arc(sc,e,r.face,151,.98,1.07);
  const p=stepTo(e,r.face,79);cue(sc,art.effects,0,p.x,p.y-37,1.10,.47,r.face);sfx('swing');
 }
 function lineHit(sc,e,p,a,length,width){
  const x=p.x-e.x,y=p.y-e.y,c=Math.cos(a),s=Math.sin(a),f=x*c+y*s;
  return f>=0&&f<=length+p.r&&Math.abs(y*c-x*s)<=width+p.r&&clearPath(sc,e,p);
 }
 function sunder(sc,e,r){
  const length=ray(sc,e,r.face,174,8);
  for(const p of targets(sc))if(lineHit(sc,e,p,r.face,length,24))hitTarget(e,p,e.dmg*1.22);
  const q=stepTo(e,r.face,Math.min(97,length*.66));cue(sc,art.broken_fx,0,q.x,q.y-40,1.07,.49,r.face);sfx('slam');
 }
 const beamTimes=[.57,.57,.75],beamWidths=[19,21,27];
 const beamReach=[.42,.78,1,.96];
 const lanceReach=[0,.12,.50,.95,1,1,1,1,.95,.81,.59,.29];
 const lanceFrame=t=>Math.min(lanceReach.length-1,Math.floor(clamp(t,0,1)*lanceReach.length));
 function beam(sc,e,r,second=false){
  const form=phase(e),a=r.face+(r.action==='rifts'?(second?.22:-.22):0);
  const length=ray(sc,e,a,r.action==='lance'?452:411,8),p=stepTo(e,a,length);
  (r.beams??=[]).push({a,length,form,origin:emitter(e,r),end:{x:p.x,y:p.y-(form===0?31:13)},born:r.time,hits:0});sfx('orb');
 }
 function tickBeams(sc,e,r){
  if(!r.beams?.length)return;
  r.beams=r.beams.filter(b=>r.time-b.born<beamTimes[b.form]);
  for(const b of r.beams){
   const t=(r.time-b.born)/beamTimes[b.form];
   if(t<.16||t>.80)continue;
   const reach=b.form===2?lanceReach[lanceFrame(t)]:beamReach[slot(t)];
   const length=b.length*reach;
   for(const [i,p] of targets(sc).entries()){
    const hit=1<<i;
    if((b.hits&hit)||!lineHit(sc,e,p,b.a,length,beamWidths[b.form]))continue;
    const hp=p.hp;hitTarget(e,p,e.dmg*(b.form===2?1.36:1.12));if(p.hp<hp)b.hits|=hit;
   }
  }
 }
 const fxFor=form=>form===2?art.dawn_fx:form===1?art.broken_fx:art.effects;
 function paintDawnline(b,t,dx,dy){
  const sheet=art.dawnline;
  if(!sheet.naturalWidth)return false;
  const stage=slot(t),blend=clamp((t*4-stage)*3.8,0,1);
  const reach=lerp(beamReach[stage-1]??0,beamReach[stage],blend*blend*(3-2*blend));
  const tail=clamp((1-t)/.24,0,1),length=Math.max(1,(b.length<30?b.length:Math.hypot(dx,dy))*reach*lerp(.68,1,tail));
  const emission=clamp(t/.065,0,1),height=(36+Math.sin(t*TAU*1.8)*2.6)*lerp(.57,1,Math.min(emission,tail));
  const size=Math.min(1,length/62),back=12*size,root=22*size,tip=36*size;
  const row=Math.floor(t*10)%3*80,top=-height/2;
  cx.save();cx.translate(b.origin.x,b.origin.y);
  cx.rotate(b.length<30?b.a:Math.atan2(dy,dx));
  cx.globalAlpha*=emission*tail;cx.imageSmoothingEnabled=true;
  // Stretch the flowing middle while keeping the casting flash and tip in proportion.
  cx.drawImage(sheet,0,row,104,80,-back,top,back+root,height);
  cx.drawImage(sheet,104,row,816,80,root,top,length-root-tip,height);
  cx.drawImage(sheet,920,row,104,80,length-tip,top,tip,height);
  cx.restore();return true;
 }
 function paintBeam(b,time){
  const t=(time-b.born)/beamTimes[b.form],dx=b.end.x-b.origin.x,dy=b.end.y-b.origin.y;
  if(t<0||t>=1)return;
  if(b.form===0&&paintDawnline(b,t,dx,dy))return;
  const dawn=b.form===2,index=lanceFrame(t),col=dawn?index%4:slot(t),row=dawn?Math.floor(index/4):1;
  const origin=dawn?18:[[63,63,62,55],[34,34,32,32]][b.form][col];
  cx.save();cx.translate(b.origin.x,b.origin.y);cx.rotate(Math.atan2(dy,dx));
  cx.scale(Math.max(1,Math.hypot(dx,dy))/(234-origin),dawn?1.32:1);cx.globalAlpha*=Math.min(1,(1-t)*4);
  cx.beginPath();cx.rect(dawn?0:-17,-128,246,256);cx.clip();
  cell(dawn?art.dawn_beam:fxFor(b.form),col,row,0,0,{...fx,anchorX:origin,scale:1});cx.restore();
 }
 function shard(e,p,at,a,v,damage){
  if(pointInWalls(p.x,p.y))return;
  projs.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:9,from:'e',kind:'vael-shard',sourceType:type,vaelOwner:e.id,
   dmg:e.dmg*damage,born:G.time,life:2.08,ox:at.x-p.x,oy:at.y-p.y,form:phase(e),col:'#ebba66'});
 }
 function volley(sc,e,r){
  const [x,y]=edictOrigins[heroDir(r.face)],at={x:e.x+x,y:e.y+y};
  for(const off of [-.44,-.22,0,.22,.44]){const a=r.face+off;shard(e,stepTo(e,a,46),at,a,247,.75);}
  cue(sc,art.effects,2,at.x,at.y,.43,.38,r.face);sfx('orb');
 }
 function halo(sc,e,r){
  const gap=r.face+(r.turn%2?.56:-.56);
  for(let i=0;i<16;i++){
   const a=r.face+i*TAU/16;
   if(Math.abs(angDiff(a,gap))<.50)continue;
   const p=stepTo(e,a,50);shard(e,p,{x:p.x,y:p.y-24},a,244,.86);
  }
  cue(sc,art.broken_fx,3,e.x,e.y+6,1.17,.63,0,true);sfx('slam');
 }
 function stride(sc,e,r,t){
  const total=r.action==='sunder'?78:25,travel=total*clamp((t-.10)/.34,0,1),delta=travel-r.stride;
  r.stride=travel;
  if(delta<=0)return;
  const q=stepTo(e,r.face,ray(sc,e,r.face,delta,e.r+4));
  if(dist(q,P)>e.r*.78+P.r)Object.assign(e,q);
 }
 function descent(sc,e,r,t){
  if(!r.flight){
   const length=ray(sc,e,r.face,clamp(dist(e,r.goal),50,312),e.r+5);
   r.flight={origin:{x:e.x,y:e.y},end:stepTo(e,r.face,length)};
  }
  const landing=.71,u=clamp((t-.08)/(landing-.08),0,1),fraction=clamp((u-.17)/.83,0,1);
  const glide=fraction*fraction*(3-2*fraction),{origin,end}=r.flight;
  e.x=lerp(origin.x,end.x,glide);e.y=lerp(origin.y,end.y,glide);r.lift=Math.sin(Math.PI*u)*136;
  if(t<landing||r.released)return;
  r.released=true;r.lift=0;
  for(const p of targets(sc))if(dist(e,p)<=120+p.r&&clearPath(sc,e,p))hitTarget(e,p,e.dmg*1.48);
  cue(sc,art.dawn_fx,0,e.x,e.y+7,1.34,.67,0,true);sfx('slam');shake(6);
 }
 const fallTime=.59;
 function anchorfall(sc,e,r){
  const a=r.face+Math.PI/2,t=r.goal;
  const sites=[t,stepTo(t,a,91),stepTo(t,a,-91),stepTo(t,r.face,89),stepTo(t,r.face,-75)];
  r.falls=sites.filter(p=>p.x>18&&p.y>18&&p.x<sc.w-18&&p.y<sc.h-18&&!pointInWalls(p.x,p.y))
   .map((p,i)=>({...p,born:r.time+i*.135}));
  sfx('orb');
 }
 function tickFalls(sc,e,r){
  if(!r.falls?.length)return;
  r.falls=r.falls.filter(p=>{
   if(r.time-p.born<fallTime)return true;
   for(const target of targets(sc))if(dist(p,target)<45+target.r&&clearPath(sc,p,target))hitTarget(e,target,e.dmg*1.20);
   cue(sc,art.dawn_fx,2,p.x,p.y+3,.82,.49,0,true);sfx('slam');return false;
  });
 }
 const release={cleave,dawnline:beam,edict:volley,sunder,rifts:beam,halo,lance:beam,anchorfall};
 function resetAttacks(sc,e,r){
  Object.assign(r,{beams:[],falls:[],flight:null,lift:0});
  clear(sc,e);
 }
 function updateBoss(e,dt){
  if(e.dead||P.dead)return;
  warm();
  const sc=G.scene,r=motion(e),form=phase(e);
  e.nameplate=true;e.anim+=dt*speed[form];e.flash-=dt;e.moving=false;r.time+=dt;
  if(r.mode==='arrival'){
   e.state='spawn';r.left-=dt;
   if(r.left<=0){e.state='move';enter(r,'approach',.32);sfx('boss');}
   return;
  }
  const shift=BOSS_PHASES.tick(e,gates,dt,morph);
  if(shift==='started'){
   resetAttacks(sc,e,r);Object.assign(r,{turn:0,face:Math.PI/2,ward:!e.arenaFoe});
   const next=phase(e);
   cue(sc,fxFor(next),3,e.x,e.y+7,1.23,1.08,0,true);
   if(e.arenaFoe)banner(titles[next],'A fresh health bar · Phase '+(next+1)+' of 3',2.45);
   else AUREL_CAMPAIGN.changePhase(sc,next+1);
   sfx('boss');save();return;
  }
  if(shift==='ready')enter(r,'approach',.38);
  if(shift)return;
  const ward=warded(sc,e);
  if(r.ward&&!ward){resetAttacks(sc,e,r);enter(r,'approach',.65);}
  r.ward=ward;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead||e.hp-e.healthFloor<1)return;}
  }
  tickBeams(sc,e,r);tickFalls(sc,e,r);r.left-=dt*tempo[form];
  if(r.mode==='approach'){
   const pattern=rotations[form],action=pattern[r.turn%pattern.length],spec=moves[action];
   const target=action==='anchorfall'?(anchor(sc)??P):P;
   const a=Math.atan2(target.y-e.y,target.x-e.x),d=dist(target,e);e.face=a;
   if(d<=spec.range&&r.left<=0){
    Object.assign(r,{action,face:a,goal:{x:target.x,y:target.y},released:false,second:false,stride:0,flight:null,lift:0});
    enter(r,'wind',spec.wind);return;
   }
   if(d>spec.range*.78){
    const angle=a+(e.hw?e.side*.72:0),old={x:e.x,y:e.y};
    step(e,Math.cos(angle),Math.sin(angle),e.spd*speed[form],dt);collideRects(e,sc.walls);
    e.moving=dist(old,e)>.12;
   }
   return;
  }
  const spec=moves[r.action];
  if(r.mode==='active'){
   const t=progress(r);
   if(r.action==='descent')descent(sc,e,r,t);
   else{
    if(r.action==='cleave'||r.action==='sunder')stride(sc,e,r,t);
    if(!r.released&&t>=(r.action==='sunder'?.41:.27)){r.released=true;release[r.action](sc,e,r);}
    if(!r.second&&t>=.63&&r.action==='rifts'){r.second=true;beam(sc,e,r,true);}
   }
  }
  if(r.left>0)return;
  if(r.mode==='wind')enter(r,'active',spec.active);
  else if(r.mode==='active'){r.lift=0;enter(r,'recover',spec.recover);}
  else{r.turn++;enter(r,'approach',.27);}
 }
 const oldUpdate=updateEnemy;
 updateEnemy=function(e,dt){return isBoss(e)?updateBoss(e,dt):oldUpdate.apply(this,arguments);};
 const oldHurt=hurtEnemy;
 hurtEnemy=function(e,damage,angle,kb,quiet){
  if(isBoss(e)&&!e.dead){
   const r=motion(e),gate=BOSS_PHASES.prepare(e,gates);
   if(r.mode==='arrival'||gate.transition>0||e.hp-e.healthFloor<1)return false;
   if(warded(G.scene,e)){
    if(!quiet&&G.time>=(e.wardText??0)){e.wardText=G.time+.86;ftext(e.x,e.y-148,'Seal ward','#ffe0a1',16);}
    return false;
   }
  }
  return oldHurt.apply(this,arguments);
 };
 function pose(r,t){
  if(r.mode==='wind')return t<.45?0:1;
  if(r.mode==='recover')return r.action==='dawnline'&&r.beams?.some(b=>r.time-b.born<beamTimes[0]*.94)?2:3;
  if(r.action==='descent')return r.released?3:t<.24?1:2;
  return r.released?2:1;
 }
 const oldDraw=drawEnemy;
 drawEnemy=function(e){
  if(!isBoss(e))return oldDraw.apply(this,arguments);
  if(e.dead)return;
  warm();
  const r=motion(e),sc=G.scene,form=phase(e),t=progress(r),shift=e.phaseSequence?.transition??0,lift=r.lift??0;
  const dir=heroDir(r.mode==='approach'?e.face:r.face);
  shadow(e.x,e.y+3,38+form*6,11+form*2,.46-lift/530);
  cx.save();if(e.flash>0)cx.filter='brightness(1.20)';
  let drawn;
  if(r.mode==='arrival')drawn=cell(art.life,slot(t),0,e.x,e.y);
  else if(shift)drawn=cell(art.life,slot(1-shift/morph),form,e.x,e.y);
  else if(r.mode==='approach'){
   const walk=art[walks[form]],cycle=walk.naturalWidth===2048?[1,2,3,0]:[1,0,2,0];
   drawn=cell(walk,e.moving?cycle[Math.floor(e.anim*8)%4]:0,dir,e.x,e.y);
  }else drawn=cell(art[poses[r.action]],pose(r,t),dir,e.x,e.y-lift);
  cx.restore();if(!drawn)oldDraw.apply(this,arguments);
  if(drawn&&!shift&&warded(sc,e)){
   const alpha=.65+.16*Math.sin(r.time*7);
   effect(fxFor(form),3,0,e.x,e.y+7,.80,0,alpha,true);
  }
  for(const b of r.beams??[])paintBeam(b,r.time);
  for(const p of r.falls??[]){
   const t=(r.time-p.born)/fallTime;
   if(t>=0&&t<1){
    const height=(1-t*t)*190,drift=(1-t*t)*60;
    cx.save();cx.globalAlpha*=Math.min(1,t*7);
    cell(art.dawn_fx,slot(t),1,p.x-drift,p.y-height,{...fx,anchorX:164,anchorY:202,scale:.68});
    cx.restore();
   }
  }
 };
 const oldProj=drawProj;
 drawProj=function(p){
  if(!p.vaelOwner)return oldProj.apply(this,arguments);
  warm();
  const age=Math.max(0,G.time-p.born),rise=Math.max(0,1-age/.21)**2,a=Math.atan2(p.vy,p.vx);
  effect(fxFor(p.form),2,Math.floor(age*16)%4,p.x+p.ox*rise,p.y+p.oy*rise-6,p.form?.46:.40,a);
 };
 const oldKill=killEnemy;
 killEnemy=function(e,silent){
  const sc=G.scene,real=isBoss(e)&&!e.dead&&!silent;
  const result=oldKill.apply(this,arguments);
  if(!real||!e.dead)return result;
  warm();clear(sc,e);
  if(sc.aurelFoeDeaths)sc.aurelFoeDeaths=sc.aurelFoeDeaths.filter(d=>!d.atlas.startsWith('boss_vaeltharion_')||d.start!==G.time);
  for(const o of enemies)if(o.aurelGroup==='anchor-guard'&&!o.dead)oldKill(o,true);
  const born=G.time,item={y:e.y,draw(){
   const t=(G.time-born)/1.45;
   if(t>=1){sc.props=sc.props.filter(o=>o!==item);return;}
   cx.save();cx.globalAlpha*=Math.min(1,(1-t)*4);cell(art.life,slot(t),3,e.x,e.y);cx.restore();
  }};
  sc.props.push(item);cue(sc,art.dawn_fx,3,e.x,e.y+7,1.02,.94,0,true);
  return result;
 };
 return {warm};
})();
