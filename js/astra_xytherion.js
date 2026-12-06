/* Xytherion’s three forms in the Fractured Dimension and the Grand Arena. */
const XYTHERION=(()=>{
 const type='xytherion',id='xytherion',echo='xytherion_echo',A=ASTRAVALE;
 const gates=[{at:.5},{at:0,refill:true}],arrival=1.27,evolution=1.46;
 const titles=['Xytherion, Rift Devourer','Xytherion · Riven Core','Xytherion · Unbound'];
 const rotations=[['bite','volley','blink'],['lash','pulse','blink','lash'],['rend','collapse','lance','rend','lance','collapse']];
 const movement=[1,1.16,1.29],tempo=[1,1.10,1.21];
 const attacks={
  bite:{range:149,wind:.56,active:.55,recover:.62},volley:{range:345,wind:.72,active:.60,recover:.70},
  blink:{range:410,wind:.45,active:.62,recover:.61},lash:{range:232,wind:.63,active:.53,recover:.66},
  pulse:{range:327,wind:.86,active:.57,recover:.76},rend:{range:179,wind:.67,active:.81,recover:.71},
  collapse:{range:410,wind:.80,active:.59,recover:.74},lance:{range:416,wind:.73,active:1.08,recover:.64}
 };
 const body={cellWidth:512,cellHeight:512,anchorX:256,anchorY:449,scale:.99};
 const wideBody={...body,cellWidth:640,cellHeight:640,anchorX:320,anchorY:513};
 const fx={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 const load=n=>BOSS_ANIMATION.load('assets/astravale/xytherion_'+n+'.webp?v=20261204xytherion');
 const memory='xytherion_memory',summonWait=5;
 EDEF[memory]={name:'Riftbound miniboss',hp:45,dmg:8,spd:112,r:20,gold:0};
 const memoryRoster={
  briar:{walk:['updates/boss_briar.png',128,160,64,154,.82],attackRow:5},
  hunter:{walk:['seed_of_sorrow/stag_rider_trail_walk.webp',384,384,192,348,.52],
   attack:['seed_of_sorrow/stag_rider_trail_rush.webp',384,384,192,348,.52],walkFrames:3,firstWalkFrame:1},
  kiln_heart:{walk:['ashenhold/kiln_heart_phase_1.webp',256,256,128,248,.53],still:true},
  cinder_regent:{walk:['ashenhold/cinder_regent_chained.webp',320,320,160,308,.58],attack:['ashenhold/cinder_regent_chain_sweep.webp',448,320,224,308,.58]},
  reed_ferryman:{walk:['reedhaven/ferryman_tollkeeper.webp',384,384,192,373,.52],attack:['reedhaven/ferryman_oar_sweep.webp',448,384,224,373,.52],walkFrames:2},
  tidemother:{walk:['reedhaven/tidemother_bound_walk.webp',448,448,224,414,.50],attack:['reedhaven/tidemother_flail_swing.webp',448,448,224,414,.50],walkFrames:6}
 };
 const memoryImages=new Map();
 function memorySheet(file){
  if(!memoryImages.has(file)){
   const im=BOSS_ANIMATION.load('assets/'+file);
   BOSS_ANIMATION.start?.(im);memoryImages.set(file,im);
  }
  return memoryImages.get(file);
 }
 let art;
 function warm(){
  if(art)return art;
  art={
   crawl:['armored','riven','unbound'].map(q=>load(q+'_crawl')),
   strike:{bite:load('armored_bite'),lash:load('riven_strike'),rend:load('unbound_strike')},
   cast:{volley:load('armored_cast'),pulse:load('riven_cast'),collapse:load('unbound_cast'),lance:load('unbound_lance')},
   life:load('life'),effects:load('effects'),rift:load('rift_fx'),impact:load('lance_fx'),beam:load('lance_sequence')
  };
  BOSS_ANIMATION.warm?.(path=>path.includes('/xytherion_'));
  return art;
 }
 const isBoss=e=>e?.type===type&&(e.arenaFoe||G.scene?.id===id);
 const phase=e=>e.phaseSequence?.index??0;
 const elapsed=r=>clamp(1-r.left/r.total,0,1);
 const frame=t=>Math.min(3,Math.floor(clamp(t,0,1)*4));
 function enter(r,mode,total){Object.assign(r,{mode,total,left:total});}
 function state(e){
  if(e.xyMotion){
   if(e.xyMotion.action==='sweep')e.xyMotion.action='bite';
   return e.xyMotion;
  }
  const legacy=e.riftPhase!==undefined;
  if(legacy&&e.hp<=e.maxHp*.5&&!e.phaseSequence)e.phaseSequence={index:1,transition:0};
  return e.xyMotion={mode:legacy?'chase':'entrance',left:legacy?.25:arrival,
   total:legacy?.25:arrival,face:e.face??Math.PI/2,turn:0,clock:0};
 }
 function sprite(sheet,c,r,x,y,cell=body){
  return BOSS_ANIMATION.draw(sheet,{...cell,column:c,row:r},x,y);
 }
 function effect(sheet,row,col,x,y,scale,angle=0,alpha=1,cell=fx){
  cx.save();cx.translate(x,y);cx.rotate(angle);cx.globalAlpha*=alpha;
  sprite(sheet,col,row,0,0,{...cell,scale});cx.restore();
 }
 function cue(sc,sheet,row,x,y,scale,life=.52,angle=0){
  const born=G.time,item={y,draw(){
   const age=(G.time-born)/life;
   if(age>=1){sc.props=sc.props.filter(p=>p!==item);return;}
   effect(sheet,row,frame(age),x,y,scale,angle,Math.min(1,(1-age)*4));
  }};
  sc.props.push(item);
 }
 const line=(sc,x,y,a,d,r)=>RavenCombatGeometry.rayDistance(sc,x,y,a,d,r);
 function canStand(sc,p,r){
  if(p.x<r||p.y<r||p.x>sc.w-r||p.y>sc.h-r)return false;
  if(sc.walls.some(w=>Math.hypot(p.x-clamp(p.x,w.x,w.x+w.w),p.y-clamp(p.y,w.y,w.y+w.h))<r))return false;
  return !(sc.circles??[]).some(c=>(c.hp===undefined||c.hp>0)&&dist(c,p)<c.r+r);
 }
 const offset=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
 function echoSpawn(sc,e){
  const living=enemies.filter(o=>o.type===echo&&!o.dead).length;
  if(living>=3)return;
  const target=Math.atan2(P.y-e.y,P.x-e.x),sites=[];
  for(const a of [target-1.52,target+1.52,target+Math.PI,target]){
   const p=offset(e,a,172);
   if(!canStand(sc,p,30)||dist(P,p)<48||sites.some(q=>dist(p,q)<66))continue;
   sites.push(p);
   const clone=spawnEnemy(echo,p.x,p.y);
   Object.assign(clone,{xyOwner:e.id,xyForm:phase(e),t:.70,windTotal:.70});
   cue(sc,art.rift,1,p.x,p.y-37,.64,.74);
   if(sites.length>=Math.min(2,3-living))break;
  }
 }
 function queueSummon(r){
  const choices=Object.keys(memoryRoster).filter(id=>id!==r.lastSummon);
  r.pendingSummon=choices[Math.floor(Math.random()*choices.length)];
  r.summonAt=r.clock+summonWait;
  const art=memoryRoster[r.pendingSummon];
  memorySheet(art.walk[0]);if(art.attack)memorySheet(art.attack[0]);
 }
 function liveMemory(e){return enemies.find(o=>o.type===memory&&o.xyOwner===e.id&&!o.dead);}
 function summonTick(sc,e,r){
  if(liveMemory(e))return;
  if(!r.pendingSummon){
   for(const clone of enemies)if(clone.type===echo&&clone.xyOwner===e.id&&!clone.dead)killEnemy(clone,true);
   queueSummon(r);
  }
  if(r.clock<r.summonAt)return;
  const a=Math.atan2(P.y-e.y,P.x-e.x);
  const sites=[1.35,-1.35,2.35,-2.35,Math.PI,0].flatMap(angle=>[164,221].map(radius=>offset(e,a+angle,radius)));
  const p=sites.find(p=>canStand(sc,p,27)&&dist(P,p)>100);
  if(!p){r.summonAt=r.clock+.45;return;}
  const id=r.pendingSummon,clone=spawnEnemy(memory,p.x,p.y);
  const hp=Math.round(clamp(P.st.dmg*2.65,35,Math.max(35,e.maxHp*.08)));
  Object.assign(clone,{xyOwner:e.id,memoryBoss:id,name:EDEF[id].name,hp,maxHp:hp,dmg:e.dmg*.30,t:.62,cd:.72});
  r.lastSummon=id;delete r.pendingSummon;delete r.summonAt;
  cue(sc,art.rift,0,p.x,p.y-39,.92,.85);sfx('orb');save();
 }
 function updateMemory(e,dt){
  if(e.dead||P.dead)return;
  e.anim+=dt;e.t-=dt;e.flash-=dt;e.moving=false;
  if(e.state==='spawn'){if(e.t<=0)e.state='move';return;}
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead)return;}
  }
  if(e.state==='wind'){
   if(e.t<=0){arcHit(G.scene,e,e.face,89,.86,1);sfx('swing');e.state='rec';e.t=.57;}
  }else if(e.state==='rec'){
   if(e.t<=0){e.state='move';e.cd=1.24;}
  }else{
   const d=dist(P,e);e.face=Math.atan2(P.y-e.y,P.x-e.x);e.cd-=dt;
   if(d<=79&&e.cd<=0){e.state='wind';e.t=e.windTotal=.59;}
   else if(d>62)step(e,Math.cos(e.face),Math.sin(e.face),e.spd,dt);
  }
  e.x+=e.kx*dt;e.y+=e.ky*dt;
  const drag=Math.max(0,1-dt*9);e.kx*=drag;e.ky*=drag;
  collideRects(e,G.scene.walls);
 }
 function blinkSite(sc,e,r){
  for(const a of [.91,-.91,1.65,-1.65,Math.PI]){
   const p=offset(r.goal,r.face+a,128),d=dist(e,p);
   if(d>53&&d<390&&dist(P,p)>e.r+P.r+20&&canStand(sc,p,e.r+5))return p;
  }
  return null;
 }
 function blink(sc,e,r,t){
  if(!r.blink&&t>=.12){
   const to=blinkSite(sc,e,r);
   if(!to){enter(r,'recover',.34);return;}
   r.blink={to,stage:0};
   cue(sc,art.rift,0,e.x,e.y-76,1.07,.52);sfx('dash');
  }
  if(!r.blink)return;
  if(r.blink.stage===0&&t>=.37){
   r.blink.stage=1;
   Object.assign(e,r.blink.to,{state:'spawn'});
   r.face=e.face=Math.atan2(P.y-e.y,P.x-e.x);
   cue(sc,art.rift,0,e.x,e.y-76,1.17,.58);
  }
  if(r.blink.stage===1&&t>=.61){r.blink.stage=2;e.state='move';}
 }
 function clipHit(sc,e,a,reach,halfWidth,damage){
  const dx=P.x-e.x,dy=P.y-e.y,ca=Math.cos(a),sa=Math.sin(a);
  const forward=dx*ca+dy*sa,across=dy*ca-dx*sa;
  const length=line(sc,e.x,e.y,a,reach,7);
  if(forward>=0&&forward<=length+P.r&&Math.abs(across)<halfWidth+P.r){
   const hp=P.hp;hitTarget(e,P,e.dmg*damage);return {length,hit:P.hp<hp};
  }
  return {length,hit:false};
 }
 function arcHit(sc,e,a,reach,width,damage){
  const d=dist(e,P),heading=Math.atan2(P.y-e.y,P.x-e.x);
  if(d>reach+P.r||Math.abs(angDiff(heading,a))>width||line(sc,e.x,e.y,heading,d,6)<d-2)return;
  hitTarget(e,P,e.dmg*damage);
 }
 const mouths=[[[2,-72],[-45,-84],[41,-84],[0,-123]],
  [[0,-81],[-57,-78],[55,-82],[0,-120]],[[2,-45],[-76,-43],[82,-55],[0,-149]]];
 function mouth(e,r){
  const [x,y]=mouths[phase(e)][heroDir(r.face)];
  const scale=body.scale/.88;
  return {x:e.x+x*scale,y:e.y+y*scale};
 }
 function shot(e,x,y,a,speed,kind,mul,spriteX=0,spriteY=0){
  projs.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,r:kind==='pulse'?10:8,
   from:'e',sourceType:type,dmg:e.dmg*mul,kind:'xy-'+kind,xyOwner:e.id,born:G.time,life:2.24,col:'#be9de8',spriteX,spriteY});
 }
 function biteStep(sc,e,r,t){
  const traveled=34*clamp((t-.12)/.32,0,1),step=traveled-(r.biteTravel??0);
  r.biteTravel=traveled;
  if(step<=0)return;
  const p=offset(e,r.face,line(sc,e.x,e.y,r.face,step,e.r+2));
  if(canStand(sc,p,e.r+2)&&dist(P,p)>=e.r+P.r)Object.assign(e,p);
 }
 function bite(sc,e,r){
  const hp=P.hp;
  arcHit(sc,e,r.face,126,.87,1.12);
  if(P.hp<hp)cue(sc,art.effects,3,P.x,P.y-19,.51,.34,r.face);
  sfx('slam');
 }
 function volley(sc,e,r){
  const p=mouth(e,r),origin=offset(e,r.face,44);origin.y-=16;
  if(!pointInWalls(origin.x,origin.y))
   for(const off of [-.34,-.17,0,.17,.34])
    shot(e,origin.x,origin.y,r.face+off,281,'bolt',.68,p.x-origin.x,p.y-origin.y);
  cue(sc,art.effects,3,p.x,p.y,.46,.38,r.face);sfx('orb');
 }
 function lash(sc,e,r){
  const v=clipHit(sc,e,r.face,219,17,1.13),p=offset(e,r.face,Math.min(103,v.length*.62));
  cue(sc,art.effects,1,p.x,p.y-26,1.04*clamp(v.length/219,.20,1),.47,r.face);
  if(v.hit)cue(sc,art.effects,3,P.x,P.y-13,.52,.35,r.face);
  sfx('swing');
 }
 function pulse(sc,e,r){
  const gap=r.face+(r.turn%2?.62:-.62);
  for(let i=0;i<14;i++){
   const a=r.face+i*TAU/14;
   if(Math.abs(angDiff(a,gap))<.50)continue;
   const p=offset(e,a,48);p.y-=14;
   if(!pointInWalls(p.x,p.y))shot(e,p.x,p.y,a,229,'pulse',.84);
  }
  cue(sc,art.rift,2,e.x,e.y-13,1.26,.69,r.face);sfx('slam');
 }
 function rend(sc,e,r,second){
  const heading=r.face+(second?.53:-.53);
  arcHit(sc,e,heading,177,.68,second?1.18:1.02);
  const p=offset(e,heading,82);cue(sc,art.rift,3,p.x,p.y-24,1.23,.48,heading);sfx('swing');
 }
 const collapseDelay=.69;
 function collapse(sc,e,r){
  const a=r.face+Math.PI/2;
  const spots=[offset(r.goal,a,72),offset(r.goal,a+Math.PI,72)].filter(p=>canStand(sc,p,20));
  if(!spots.length&&canStand(sc,r.goal,20))spots.push(r.goal);
  r.rifts=spots.map((p,i)=>({...p,at:r.clock+i*.22}));
  sfx('orb');
 }
 function collapseTick(sc,e,r,dt){
  if(!r.rifts?.length)return;
  for(const p of r.rifts){
   const age=r.clock-p.at,d=dist(p,P);
   if(age>.20&&age<collapseDelay&&d<120&&d>8&&P.dodgeT<=0&&P.inv<=0){
    const pull=146*dt*(1-d/172);
    P.vx+=(p.x-P.x)/d*pull;P.vy+=(p.y-P.y)/d*pull;
   }
  }
  while(r.rifts.length&&r.clock-r.rifts[0].at>=collapseDelay){
   const p=r.rifts.shift();
   if(dist(p,P)<58+P.r)hitTarget(e,P,e.dmg*1.23);
   cue(sc,art.impact,1,p.x,p.y-25,.95,.56);sfx('slam');
  }
 }
 const lanceTime=.94,lanceIgnition=.26,lanceSustain=.67;
 function lance(sc,e,r){
  const reach=line(sc,e.x,e.y,r.face,409,7),end=offset(e,r.face,reach);
  r.beam={origin:mouth(e,r),end:{x:end.x,y:end.y-14},reach,at:r.clock,hit:false};
  sfx('orb');
 }
 function lanceTick(sc,e,r){
  const b=r.beam,age=r.clock-b.at;
  if(age>=lanceTime){delete r.beam;return;}
  if(age<.06||age>=lanceSustain||b.hit)return;
  const reach=b.reach*clamp((age-.04)/(lanceIgnition-.04),0,1);
  if(clipHit(sc,e,r.face,reach,22,1.28).hit){
   b.hit=true;cue(sc,art.effects,3,P.x,P.y-17,.58,.42,r.face);
  }
 }
 const releases={bite,volley,lash,pulse,collapse,lance};
 function updateBoss(e,dt){
  if(e.dead||P.dead)return;
  warm();
  const sc=G.scene,r=state(e),form=phase(e);
  if(!e.arenaFoe&&sc.enc.xy==='fight')sc.enc.xyKit??={potions:SAVE.potions,ward:SAVE.ward};
  e.nameplate=true;e.anim+=dt*movement[form];e.flash-=dt;e.moving=false;r.clock+=dt;
  if(r.mode==='entrance'){
   e.state='spawn';r.left-=dt;
   if(!e.arenaFoe)sc.bossEntranceFocus??={x:e.x,y:e.y-48};
   if(r.left<=0){e.state='move';delete sc.bossEntranceFocus;enter(r,'chase',.28);sfx('boss');}
   return;
  }
  const shift=BOSS_PHASES.tick(e,gates,dt,evolution);
  if(shift==='started'){
   delete r.beam;delete r.blink;r.rifts=[];r.turn=0;r.face=e.face=Math.PI/2;e.state='move';
   projs=projs.filter(p=>p.xyOwner!==e.id);
   cue(sc,art.rift,0,e.x,e.y-83,1.31,1.08);
   banner(titles[phase(e)],phase(e)===1?'The shell breaks open.':'The void restores its devourer.',2.7);
   sfx('slam');save();return;
  }
  if(shift==='ready'){
   if(phase(e)===1)echoSpawn(sc,e);
   enter(r,'chase',.32);
  }
  if(shift)return;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);}
   if(e.dead||e.hp<=e.healthFloor)return;
  }
  collapseTick(sc,e,r,dt);
  if(r.beam)lanceTick(sc,e,r);
  if(form===2)summonTick(sc,e,r);
  r.left-=dt*tempo[form];
  if(r.mode==='chase'){
   const pattern=rotations[form],move=pattern[r.turn%pattern.length],d=dist(e,P);
   const a=Math.atan2(P.y-e.y,P.x-e.x);
   e.face=a;
   if(d<=attacks[move].range&&r.left<=0){
    Object.assign(r,{action:move,face:a,goal:{x:P.x,y:P.y},released:false,second:false,biteTravel:0});
    delete r.blink;enter(r,'wind',attacks[move].wind);return;
   }
   if(d>attacks[move].range*.72){
    const angle=a+(e.hw?e.side*.79:0),ox=e.x,oy=e.y;
    step(e,Math.cos(angle),Math.sin(angle),e.spd*movement[form],dt);collideRects(e,sc.walls);
    e.moving=Math.hypot(e.x-ox,e.y-oy)>.10;
   }
   return;
  }
  const action=attacks[r.action];
  if(r.mode==='active'){
   const t=elapsed(r);
   if(r.action==='bite')biteStep(sc,e,r,t);
   if(r.action==='blink')blink(sc,e,r,t);
   else if(t>=(r.action==='bite'?.36:.25)&&!r.released){
    r.released=true;
    if(r.action==='rend')rend(sc,e,r,false);
    else releases[r.action](sc,e,r);
   }
   if(r.action==='rend'&&t>=.59&&!r.second){r.second=true;rend(sc,e,r,true);}
  }
  if(r.left>0)return;
  if(r.mode==='wind')enter(r,'active',action.active);
  else if(r.mode==='active')enter(r,'recover',action.recover);
  else{r.turn++;enter(r,'chase',.24);}
 }
 const previousUpdate=updateEnemy;
 updateEnemy=function(e,dt){
  if(e.type===memory)return updateMemory(e,dt);
  return isBoss(e)?updateBoss(e,dt):previousUpdate.apply(this,arguments);
 };
 const previousDamage=hurtEnemy;
 hurtEnemy=function(e){
  if(isBoss(e)&&!e.dead){
   const r=state(e),gate=BOSS_PHASES.prepare(e,gates);
   if(r.mode==='entrance'||r.blink?.stage===1||gate.transition>0||e.hp<=e.healthFloor)return false;
  }
  return previousDamage.apply(this,arguments);
 };
 function paintBeam(r){
  if(!r.beam)return;
  const {origin,end,at}=r.beam,age=r.clock-at;
  const dx=end.x-origin.x,dy=end.y-origin.y;
  const row=age<lanceIgnition?0:age<lanceSustain?1:2;
  const bounds=[0,lanceIgnition,lanceSustain,lanceTime];
  const t=(age-bounds[row])/(bounds[row+1]-bounds[row]);
  cx.save();cx.translate(origin.x,origin.y);cx.rotate(Math.atan2(dy,dx));
  cx.scale(Math.max(1,Math.hypot(dx,dy))/220,1.35);
  if(row===2)cx.globalAlpha*=Math.min(1,(1-t)*3);
  sprite(art.beam,frame(t),row,0,0,{...fx,anchorX:18,scale:1});cx.restore();
 }
 function blinkOpacity(r,t){
  if(r.action!=='blink'||r.mode!=='active'||!r.blink)return 1;
  return r.blink.stage===0?1-clamp((t-.14)/.23,0,1):clamp((t-.40)/.22,0,1);
 }
 function drawMemory(e){
  if(e.dead)return;
  const art=memoryRoster[e.memoryBoss],dir=heroDir(e.face),attacking=e.state==='wind'||e.state==='rec';
  const [file,cellWidth,cellHeight,anchorX,anchorY,scale]=attacking&&art.attack?art.attack:art.walk;
  const pose=e.state==='wind'?(e.t>e.windTotal*.52?0:1):e.t>.34?2:3;
  const row=attacking?(art.attackRow??dir):dir;
  const column=attacking?(art.attackRow?[0,1,2,1][pose]:art.still?[0,1,3,2][pose]:pose):
   e.moving&&!art.still?(art.firstWalkFrame??0)+Math.floor(e.anim*9)%(art.walkFrames??3):0;
  cx.save();cx.globalAlpha*=e.state==='spawn'?clamp(1-e.t/.62,0,1):1;
  shadow(e.x,e.y+3,26,8,.34);
  cx.translate(e.x,e.y);
  cx.filter=e.flash>0?'brightness(1.27) saturate(.75)':'saturate(.82)';
  const drawn=sprite(memorySheet(file),column,row,0,0,{cellWidth,cellHeight,anchorX,anchorY,scale});
  if(!drawn)human(0,0,{body:'#674374',trim:'#cba278',face:e.face,walk:e.anim*8,moving:e.moving,scale:1.2});
  cx.restore();
 }
 const previousDraw=drawEnemy;
 drawEnemy=function(e){
  if(e.type===memory)return drawMemory(e);
  if(e.type===echo&&e.xyOwner){
   if(e.dead)return;
   warm();
   const dir=heroDir(e.face),mode=e.state,form=Math.min(1,e.xyForm??0),attacking=mode==='wind'||mode==='rec';
   const col=attacking?(mode==='rec'?3:e.t/e.windTotal>.6?0:2):e.moving?1+Math.floor(e.anim*8)%3:0;
   cx.save();cx.globalAlpha*=mode==='spawn'?.46*(1-clamp(e.t/(e.windTotal||1),0,1)):.56;
   const cell=attacking&&form?wideBody:body;
   const drawn=sprite(attacking?art.strike[form?'lash':'bite']:art.crawl[form],col,dir,e.x,e.y,{...cell,scale:.59});
   cx.restore();if(drawn)return;
  }
  if(!isBoss(e))return previousDraw.apply(this,arguments);
  if(e.dead)return;
  warm();
  const r=state(e),form=phase(e),shift=e.phaseSequence?.transition??0,t=elapsed(r);
  const dir=heroDir(r.mode==='chase'?e.face:r.face),opacity=shift?1:blinkOpacity(r,t);
  if(opacity>0){
   shadow(e.x,e.y+5,44+form*6,12,.45*opacity);
   cx.save();cx.globalAlpha*=opacity;if(e.flash>0)cx.filter='brightness(1.20)';
   let drawn;
   if(r.mode==='entrance')drawn=sprite(art.life,frame(t),0,e.x,e.y);
   else if(shift)drawn=sprite(art.life,frame(1-shift/evolution),form,e.x,e.y);
   else if(r.mode==='chase'||r.action==='blink')
    drawn=sprite(art.crawl[form],e.moving?[1,2,3,0][Math.floor(e.anim*9)%4]:0,dir,e.x,e.y);
   else{
    const column=r.mode==='wind'?(t<.46?0:1):r.mode==='active'?(r.second?3:r.released?2:1):3;
    const sheet=art.strike[r.action]??art.cast[r.action];
    drawn=sheet&&sprite(sheet,column,dir,e.x,e.y,r.action==='lash'?wideBody:body);
   }
   cx.restore();if(!drawn)previousDraw.apply(this,arguments);
  }
  if(!shift)paintBeam(r);
  for(const q of r.rifts??[]){
   const age=(r.clock-q.at)/collapseDelay;
   if(age>=0&&age<1)effect(art.rift,0,Math.min(2,frame(age)),q.x,q.y-60,.92);
  }
 };
 const previousProj=drawProj;
 drawProj=function(p){
  if(!p.xyOwner)return previousProj.apply(this,arguments);
  warm();
  const age=Math.max(0,G.time-p.born),rise=Math.max(0,1-age/.23),a=Math.atan2(p.vy,p.vx);
  const burst=p.kind==='xy-pulse';
  effect(burst?art.rift:art.effects,2,Math.floor(age*15)%4,p.x+(p.spriteX??0)*rise*rise,p.y+(p.spriteY??0)*rise*rise,burst?.44:.36,a);
 };
 const previousCombat=updateCombat;
 updateCombat=function(){
  const sc=G.scene;
  if(sc?.id!==id&&!RUN?.arena)return previousCombat.apply(this,arguments);
  const before=projs.filter(p=>p.xyOwner),result=previousCombat.apply(this,arguments);
  if(sc===G.scene)for(const p of before)if(p.life<=0)cue(sc,warm().effects,3,p.x,p.y,.39,.40);
  return result;
 };
 const previousKill=killEnemy;
 killEnemy=function(e,silent){
  if(e.type===memory){
   const alive=!e.dead,result=previousKill.call(this,e,true);
   const owner=enemies.find(o=>o.id===e.xyOwner&&isBoss(o)&&!o.dead);
   if(alive&&e.dead&&!silent&&owner){
    cue(G.scene,art.rift,1,e.x,e.y-32,.74,.52);sfx('die');
    queueSummon(state(owner));save();
   }
   return result;
  }
  const real=isBoss(e)&&!e.dead&&!silent,sc=G.scene;
  const result=previousKill.apply(this,arguments);
  if(!real||!e.dead)return result;
  warm();delete sc.bossEntranceFocus;
  projs=projs.filter(p=>p.xyOwner!==e.id);
  for(const clone of enemies)if(!clone.dead&&clone.xyOwner===e.id)previousKill(clone,true);
  const start=G.time,item={y:e.y,draw(){
   const t=(G.time-start)/1.43;
   if(t>=1){sc.props=sc.props.filter(p=>p!==item);return;}
   cx.save();cx.globalAlpha=Math.min(1,(1-t)*4);sprite(art.life,frame(t),3,e.x,e.y);cx.restore();
  }};
  sc.props.push(item);return result;
 };
 const previousHUD=drawHUD;
 drawHUD=function(){
  previousHUD.apply(this,arguments);
  const boss=enemies.find(e=>isBoss(e)&&!e.dead&&phase(e)===2&&!e.phaseSequence.transition);
  if(!boss)return;
  const r=state(boss),mini=liveMemory(boss);
  if(!mini&&!r.pendingSummon)return;
  if(G.touch&&G.modal)return;
  const y=G.touch?(W>H?H-HUD_SAFE.bottom-(W<710?136:99):mobileHudTop()+110):H-177;
  const width=Math.min(G.touch?210:279,W-34),x=(W-width)/2;
  const text=mini?'Riftbound · '+mini.name:'Next rift summon in '+Math.max(1,Math.ceil(r.summonAt-r.clock))+'s';
  cx.save();hudPlate(x,y,width,mini?34:25);
  cx.textAlign='center';cx.textBaseline='middle';cx.font=`700 13px ${FONT_P}`;cx.fillStyle='#e6c5ef';
  cx.fillText(text,W/2,y+12,width-12);
  if(mini)hudBar(x+14,y+22,width-28,7,clamp(mini.hp/mini.maxHp,0,1),0,['#d88df2','#79399b']);
  cx.restore();
 };
 const previousEnd=endRun;
 endRun=function(){
  const sc=G.scene,kit=sc?.enc?.xyKit;
  if(!P?.dead||RUN?.astra!==id||sc.enc.xy!=='fight'||!kit||G.fadeDir)return previousEnd.apply(this,arguments);
  transition(()=>{
   SAVE.potions=kit.potions;SAVE.ward=kit.ward;
   const retry=ASTRA_SIDE.build(id),[x,y]=ASTRA_SIDE.seal;
   A.present(retry,[x,y+.36],true);
   G.hitstop=0;G.hurt=0;G.prompt=null;
   banner('Fractured seal checkpoint','Challenge Xytherion when you’re ready.',2);save();
  });
 };
 return {warm};
})();
