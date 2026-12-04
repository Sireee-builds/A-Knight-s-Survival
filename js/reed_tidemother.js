/* The sanctuary and Grand Arena use the same Tidemother moves and phase gate. */
(()=>{
 const type='tidemother',R=REEDHAVEN;
 const gates=[{at:.5}],entranceTime=1.46,evolveTime=1.36;
 const body={cellWidth:448,cellHeight:448,anchorX:224,anchorY:414,scale:.87};
 const effects={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 const load=name=>BOSS_ANIMATION.load('assets/reedhaven/tidemother_'+name+'.webp?v=20261204tide_motion');
 const art={body:[load('bound'),load('unbound')],cast:[load('undertow_cast'),load('mantle_cast')],
  walk:[load('bound_walk'),load('unbound_walk')],melee:[load('flail_swing'),load('mantle_sweep')],weapon:load('flail_parts'),
  life:load('lifecycle'),effects:load('effects'),procession:load('procession_cast'),
  breakers:load('directional_breakers'),spell:load('spell_details')};
 const strideLength=[73,82],headEye={...effects,anchorY:48},facingAngles=[Math.PI/2,Math.PI,0,-Math.PI/2];
 // Fist positions measured from the hem in each flail pose.
 const flailHands=[
  [[1,-102],[-25,-79],[38,-143],[66,-106],[52,-56],[5,-66]],
  [[-35,-108],[-8,-80],[17,-165],[-60,-107],[-56,-62],[-18,-73]],
  [[34,-117],[-3,-88],[-14,-174],[65,-122],[64,-73],[21,-80]],
  [[34,-67],[60,-97],[39,-167],[-76,-136],[-78,-80],[37,-69]]
 ];
 // Palm offsets are measured from the planted hem in the directional cast frames.
 const pearlHands=[
  [[0,-120],[0,-124],[-29,-116]],
  [[-19,-121],[-25,-128],[-49,-119]],
  [[22,-118],[27,-128],[58,-115]],
  [[2,-113],[32,-128],[53,-135]]
 ];
 const tidalHands=[
  [[53,-85],[37,-113],[61,-181],[84,-143],[68,-91],[53,-85]],
  [[-45,-75],[-33,-130],[-39,-208],[-75,-145],[-78,-154],[-37,-77]],
  [[49,-79],[34,-130],[29,-207],[88,-156],[107,-145],[59,-72]],
  [[54,-82],[68,-134],[69,-202],[103,-161],[105,-167],[54,-82]]
 ];
 const moves=[
  [{name:'chain',range:150,wind:.66,active:.49,recover:.64,arc:.85,power:1},
   {name:'undertow',range:287,wind:.78,active:.46,recover:.65}],
  [{name:'mantle',range:179,wind:.56,active:.54,recover:.55,arc:1.04,power:1.18},
   {name:'breakers',range:330,wind:.87,active:.55,recover:.73}]
 ];
 const isTidemother=e=>e?.type===type&&(e.reedFoe||e.arenaFoe);
 const phase=e=>e.phaseSequence?.index??0;
 const round=e=>e.tidemother??={mode:'entrance',remaining:entranceTime,length:entranceTime,next:0,angle:Math.PI/2,shots:[]};
 const move=(e,r)=>moves[phase(e)][r.next%2];
 const progress=r=>clamp(1-r.remaining/r.length,0,1);
 const frame=t=>Math.min(3,Math.floor(clamp(t,0,1)*4));
 function enter(r,mode,length){Object.assign(r,{mode,length,remaining:length});}
 function paint(e,sheet,col,row){
  return BOSS_ANIMATION.draw(sheet,{...body,column:col,row},e.x,e.y);
 }
 function effect(row,column,x,y,scale,angle=0,sheet=art.effects,{flip=false,alpha=1,stretch=1,filter='saturate(.82)'}={}){
  cx.save();cx.translate(x,y);
  if(sheet===art.effects&&row===1){
   const west=Math.cos(angle)<0;
   cx.rotate(Math.sin(angle)*(west?-1:1)*Math.PI/6);
   if(west)cx.scale(-1,1);
  }else cx.rotate(angle);
  cx.scale(flip?-1:1,stretch);
  cx.globalAlpha*=alpha;
  cx.filter=filter;
  let anchorX=128,anchorY=128;
  if(sheet===art.effects){
   if(row===2)anchorX=174;
   if(row===1)anchorY=174;
  }else if(sheet===art.breakers)anchorY=176;
  else if(sheet===art.spell&&row===1)anchorX=55;
  BOSS_ANIMATION.draw(sheet,{...effects,anchorX,anchorY,row,column,scale},0,0);
  cx.restore();
 }
 function play(sc,y,duration,draw){
  const start=G.time,item={y,draw(){
   const age=(G.time-start)/duration;
   if(age>=1){sc.props=sc.props.filter(prop=>prop!==item);return;}
   draw(frame(age),age);
  }};
  sc.props.push(item);
 }
 function splash(sc,x,y,scale){
  play(sc,y,.47,column=>effect(3,column,x,y-68*scale,scale));
 }
 function waterOnFloor(x,y,angle,scale,alpha){
  cx.save();cx.translate(x,y);cx.rotate(angle);cx.scale(scale,scale*.46);
  cx.globalCompositeOperation='multiply';
  const tone=cx.createRadialGradient(0,0,2,0,0,72);
  tone.addColorStop(0,`rgba(46,91,86,${alpha})`);
  tone.addColorStop(.65,`rgba(70,112,104,${alpha*.52})`);
  tone.addColorStop(1,'rgba(70,112,104,0)');
  cx.fillStyle=tone;cx.fillRect(-72,-72,144,144);
  cx.restore();
 }
 function spellImpact(sc,p){
  const wave=p.kind==='tide-breaker';
  const x=p.x,y=p.y+14,angle=Math.atan2(p.vy,p.vx);
  play(sc,y,wave?.49:.34,(column,age)=>effect(3,column,x,y,wave?.48:.31,0,
   wave?art.breakers:art.spell,{alpha:.93*(1-age),stretch:wave?.77:.80}));
  play(sc,-116,wave?1.08:.57,(column,age)=>{
   waterOnFloor(x,y,angle,wave?.68:.37,(1-age)*.28);
   effect(2,column,x,y,wave?.58:.27,angle,art.spell,{alpha:(1-age)*.32,stretch:.76});
  });
 }
 function swing(r,m){
  const amount=clamp((progress(r)-.10)/.79,0,1);
  return {amount,angle:r.angle+lerp(-m.arc,m.arc,amount),
   reach:m.range*(.48+.52*Math.sin(Math.PI*amount))};
 }
 function meleePose(r,t){
  if(r.mode==='windup')return t<.25?0:t<.61?1:2;
  if(r.mode==='active')return t<.16?2:t<.57?3:4;
  return t<.26?4:t<.75?5:0;
 }
 function flailPath(r,m,t){
  const dir=heroDir(r.angle),side=dir===0||dir===3?-1:1;
  if(r.mode==='windup'){
   const load=t*t*(3-2*t);
   return {angle:r.angle+side*lerp(.58,-m.arc,load),reach:lerp(50,77,load),height:lerp(24,91,load)};
  }
  if(r.mode==='active'){
   const lift=Math.sin(Math.PI*t);
   return {angle:r.angle+side*lerp(-m.arc,m.arc,t),
    reach:lerp(77,99,t)+61*lift,height:lerp(91,25,t)-27*lift};
  }
  const settle=1-Math.pow(1-t,2);
  return {angle:r.angle+side*lerp(m.arc,.58,settle),reach:lerp(99,50,settle),
   height:lerp(25,24,settle)+Math.sin(Math.PI*2*t)*8*(1-t)};
 }
 function flailRig(e,r,m,t,pose,dir){
  const swing=flailPath(r,m,t),[hx,hy]=flailHands[dir][pose];
  const x=e.x+Math.cos(swing.angle)*swing.reach,y=e.y+Math.sin(swing.angle)*swing.reach;
  return {grip:{x:e.x+hx,y:e.y+hy},eye:{x,y:y-swing.height},ground:y,
   tight:r.mode==='active'?Math.sin(Math.PI*t):0,angle:swing.angle,height:swing.height};
 }
 function paintFlail({grip,eye,tight,angle}){
  const dx=eye.x-grip.x,dy=eye.y-grip.y,dist=Math.hypot(dx,dy);
  const bowX=-Math.sin(angle)*lerp(25,7,tight),bowY=lerp(37,7,tight);
  const links=16,linkSize=clamp(((dist+Math.hypot(bowX,bowY)*.38)/links+3)/116,.070,.132);
  for(let i=0;i<links;i++){
   const t=(i+.5)/links,bend=4*t*(1-t),slope=4-8*t;
   effect(1,i%2,grip.x+dx*t+bowX*bend,grip.y+dy*t+bowY*bend,linkSize,
    Math.atan2(dy+bowY*slope,dx+bowX*slope),art.weapon,{filter:'none'});
  }
  effect(1,3,grip.x+dx/(links*2),grip.y+dy/(links*2),.078,Math.atan2(dy+bowY,dx+bowX)+Math.PI,art.weapon,{filter:'none'});
  cx.save();cx.translate(eye.x,eye.y);
  cx.rotate(clamp(-dx/97,-.78,.78)+Math.sin(angle)*.16);
  BOSS_ANIMATION.draw(art.weapon,{...headEye,column:Math.round((.5+.5*Math.sin(angle))*2),row:0,scale:.25},0,0);
  cx.restore();
 }
 function strike(e,r,m){
  const chain=m.name==='chain',t=progress(r);
  const a=chain?flailPath(r,m,t):swing(r,m);
  if(chain?t<.15||t>.79:a.amount<=0||a.amount>=1)return;
  if(!r.sounded){r.sounded=true;sfx(m.name==='chain'?'swing':'wave');}
  if(r.hit||P.dead)return;
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy);
  if(d>a.reach+P.r||Math.abs(angDiff(Math.atan2(dy,dx),a.angle))>Math.max(.27,26/Math.max(d,1)))return;
  r.hit=true;hitTarget(e,P,e.dmg*m.power);
  if(!chain)splash(G.scene,P.x,P.y,.42);
 }
 function queueSpell(e,r,m){
  const wave=m.name==='breakers',angles=wave?[0,-.34,.34]:[0,-.26,.26];
  const direction=heroDir(r.angle);
  const forward=wave?61:35;
  const x=e.x+Math.cos(r.angle)*forward,y=e.y-16+Math.sin(r.angle)*forward;
  const [handX,handY]=wave?tidalHands[direction][3]:pearlHands[direction][2];
  r.release={x:e.x+handX,y:e.y+handY,born:G.time};
  r.shots=angles.map((offset,i)=>({x,y,angle:r.angle+offset,at:G.time+(wave?.13:.04)+i*(wave?.16:.08),wave}));
  sfx(wave?'wave':'orb');
 }
 function launch(e,r){
  while(r.shots.length&&r.shots[0].at<=G.time){
   const {x,y,wave,angle}=r.shots.shift(),speed=wave?255:315;
   projs.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r:wave?15:9,
    floorOffset:wave?14:undefined,
    dmg:e.dmg*(wave?1.09:.75),from:'e',life:wave?1.48:1.65,kind:wave?'tide-breaker':'tide-pearl',
    col:wave?'#92dbcf':'#d5f3e9',born:G.time,tidemotherOwner:e.id,sourceType:type});
  }
 }
 function clearShots(e,r){
  r.shots=[];delete r.release;projs=projs.filter(p=>p.tidemotherOwner!==e.id);
 }
 function addWakeLayer(sc){
  if(sc.tidemotherWake)return;
  const layer={y:-120,draw(){
   for(const p of projs){
    if(p.kind!=='tide-breaker')continue;
    const age=G.time-p.born,angle=Math.atan2(p.vy,p.vx);
    const extent=lerp(18,48,clamp(age/.28,0,1));
    const x=p.x-Math.cos(angle)*extent,y=p.y-Math.sin(angle)*extent+14;
    const strength=Math.min(p.life*1.7,age*5,1);
    waterOnFloor(x,y,angle,.68,.29*strength);
    effect(2,frame(age/.95),x,y,
     lerp(.32,.62,clamp(age/.36,0,1)),angle,art.spell,{alpha:.48*strength,stretch:.69,filter:'saturate(.78)'});
   }
  }};
  sc.props.push(layer);sc.tidemotherWake=layer;
 }
 function keepInSanctuary(sc,e){
  const bounds=sc.map?.tidemother?.bounds;
  if(!bounds)return;
  const cell=REED_MAPS.CELL,[left,top,right,bottom]=bounds;
  e.x=clamp(e.x,left*cell+e.r,(right+1)*cell-e.r);
  e.y=clamp(e.y,top*cell+e.r,(bottom+1)*cell-e.r);
 }
 function faceWalk(r,angle){
  const next=heroDir(angle),previous=r.walkDir;
  if(previous===undefined||Math.cos(angle-facingAngles[next])-Math.cos(angle-facingAngles[previous])>.13)r.walkDir=next;
 }
 function approach(sc,e,r,m,dt,dx,dy,d){
  const ox=e.x,oy=e.y;
  e.face=Math.atan2(dy,dx);
  const travel=Math.min(e.spd*(phase(e)?1.13:1)*dt,Math.max(0,d-m.range*(m.arc?.77:.83)));
  e.x+=dx/d*travel;e.y+=dy/d*travel;
  collideRects(e,sc.walls);keepInSanctuary(sc,e);
  const mx=e.x-ox,my=e.y-oy,distance=Math.hypot(mx,my);
  e.moving=travel>0&&distance>Math.min(.12,travel*.4)&&mx*dx+my*dy>0;
  if(e.moving){
   r.stride=((r.stride??0)+Math.min(distance,travel)/strideLength[phase(e)])%1;
   faceWalk(r,Math.atan2(my,mx));
  }else r.walkDir=heroDir(e.face);
  if(d<m.range&&r.remaining<=0){
   r.angle=e.face;r.hit=r.sounded=r.released=false;enter(r,'windup',m.wind);
  }
 }
 function updateTidemother(e,dt){
  if(e.dead||P.dead)return;
  const sc=G.scene,r=round(e);
  addWakeLayer(sc);
  if(sc.map?.tidemother&&sc.enc.active)sc.enc.tidemotherKit??={potions:SAVE.potions,ward:SAVE.ward};
  e.nameplate=true;e.anim+=dt;e.flash-=dt;e.moving=false;
  if(r.mode==='entrance'){
   e.state='spawn';
   if(sc.map?.tidemother)sc.bossEntranceFocus??={x:e.x,y:e.y-68};
   r.remaining-=dt;
   if(r.remaining<=0){
    e.state='move';delete sc.bossEntranceFocus;
    enter(r,'approach',.32);splash(sc,e.x,e.y,.43);sfx('boss');
   }
   return;
  }
  const change=BOSS_PHASES.tick(e,gates,dt,evolveTime);
  if(change==='started'){
   clearShots(e,r);r.next=0;e.face=r.angle=Math.PI/2;
   splash(sc,e.x,e.y,.73);
   banner('The Tidemother is unbound','Her tidal mantle unfurls.',2.1);sfx('wave');return;
  }
  if(change==='ready'){enter(r,'approach',.38);return;}
  if(change)return;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);}
   if(e.dead||e.hp<=e.healthFloor)return;
  }
  launch(e,r);
  r.remaining-=dt;
  const m=move(e,r),dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;
  if(r.mode==='approach')return approach(sc,e,r,m,dt,dx,dy,d);
  if(r.mode==='active'){
   if(m.arc)strike(e,r,m);
   else if(!r.released&&progress(r)>=.29){r.released=true;queueSpell(e,r,m);}
  }
  if(r.remaining>0)return;
  if(r.mode==='windup')enter(r,'active',m.active);
  else if(r.mode==='active')enter(r,'recover',m.recover);
  else if(r.mode==='recover'){r.next++;enter(r,'approach',.22);}
 }
 const oldUpdate=updateEnemy;
 updateEnemy=function(e,dt){
  if(isTidemother(e))return updateTidemother(e,dt);
  return oldUpdate.apply(this,arguments);
 };
 const oldHit=hurtEnemy;
 hurtEnemy=function(e){
  if(isTidemother(e)){
   const r=round(e),state=BOSS_PHASES.prepare(e,gates);
   if(r.mode==='entrance'||state.transition>0||e.hp<=e.healthFloor)return false;
  }
  return oldHit.apply(this,arguments);
 };
 const oldDraw=drawEnemy;
 function castPose(r,form,t){
  if(!form)return r.mode==='windup'?(t<.45?0:1):r.mode==='active'?(r.released?2:1):3;
  if(r.mode==='windup')return t<.27?0:t<.62?1:2;
  if(r.mode==='active')return !r.released?2:t<.66?3:4;
  return t<.30?4:5;
 }
 function breakerFacing(angle){
  const dir=heroDir(angle),row=dir===0?1:dir===3?2:0,flip=dir===1;
  return {row,flip,tilt:row===0?Math.sin(angle)*(flip?-1:1)*.31:Math.cos(angle)*.25};
 }
 function castingArt(e,r,form,dir,pose,t){
  const twoHands=form&&(dir===0||dir===3);
  if(r.mode==='windup'){
   const [hx,hy]=form?tidalHands[dir][pose]:pearlHands[dir][pose];
   const age=clamp((t-.15)/.85,0,1);
   if(age<=0)return;
   if(form){
    effect(1,frame(age*.75),e.x+hx,e.y+hy,.21+age*.18,Math.sin(r.angle)*.53,art.spell,
     {flip:dir===1,alpha:Math.min(1,age*2)});
    if(twoHands)effect(1,frame(age*.75),e.x-hx,e.y+hy,.21+age*.18,-Math.sin(r.angle)*.53,art.spell,
     {flip:true,alpha:Math.min(1,age*2)});
   }else effect(0,frame(age*.75),e.x+hx,e.y+hy,.17+age*.12,0,art.spell,{alpha:Math.min(1,age*2.1)});
   return;
  }
  if(r.mode!=='active'||!r.released||!r.release)return;
  const age=clamp((G.time-r.release.born)/(form?.44:.26),0,1);
  if(age>=1)return;
  const travel=1-Math.pow(1-age,3);
  const where=form?tidalHands[dir][pose]:pearlHands[dir][2];
  const forward=form?61:35;
  const handX=lerp(r.release.x,e.x+where[0],age),handY=lerp(r.release.y,e.y+where[1],age);
  const x=lerp(handX,e.x+Math.cos(r.angle)*forward,travel);
  const y=lerp(handY,e.y-16+Math.sin(r.angle)*forward,travel);
  const flip=dir===1;
  const size=lerp(form?.37:.29,form?.73:.36,age),alpha=age>.64?(1-age)/.36:1;
  effect(form?1:0,frame(age),x,y,size,
   form?Math.sin(r.angle)*.53*(flip?-1:1):r.angle,art.spell,
   {flip:form&&flip,alpha});
  if(twoHands)effect(1,frame(age),2*e.x-x,y,size,-Math.sin(r.angle)*.53,art.spell,{flip:true,alpha});
 }
 drawEnemy=function(e){
  if(!isTidemother(e))return oldDraw.apply(this,arguments);
  if(e.dead)return;
  const r=round(e),form=phase(e),transition=e.phaseSequence?.transition??0;
  const t=progress(r),m=move(e,r),walking=r.mode==='approach'&&e.moving;
  const dir=walking?(r.walkDir??heroDir(e.face)):heroDir(r.mode==='approach'?e.face:r.angle);
  const acting=!transition&&(r.mode==='windup'||r.mode==='active'||r.mode==='recover');
  const attacking=acting&&!!m.arc,casting=acting&&!m.arc;
  const pose=casting?castPose(r,form,t):attacking?meleePose(r,t):0;
  const rig=attacking&&!form&&art.weapon.naturalWidth&&art.melee[0].naturalWidth?flailRig(e,r,m,t,pose,dir):null;
  shadow(e.x,e.y+2,29,6,.36);
  if(rig){
   shadow(rig.eye.x,rig.ground,lerp(16,9,rig.height/100),5,lerp(.26,.09,rig.height/100));
   if(rig.ground<e.y-12)paintFlail(rig);
  }
  if(casting&&dir===3)castingArt(e,r,form,dir,pose,t);
  cx.save();
  if(e.flash>0)cx.filter='brightness(1.25)';
  let drawn;
  if(r.mode==='entrance')drawn=paint(e,art.life,frame(t),0);
  else if(transition)drawn=paint(e,art.life,frame(1-transition/evolveTime),1);
  else if(r.mode==='approach'){
   drawn=(walking&&paint(e,art.walk[form],Math.floor((r.stride??0)*6)%6,dir))||paint(e,art.body[form],0,dir);
  }else if(m.arc){
   drawn=((form||rig)&&paint(e,art.melee[form],pose,dir))||paint(e,art.body[form],[0,1,2,3,3,0][pose],dir);
  }else if(form)drawn=paint(e,art.procession,pose,dir)||paint(e,art.cast[1],[0,0,1,2,2,3][pose],dir);
  else drawn=paint(e,art.cast[0],pose,dir);
  cx.restore();
  if(!drawn)oldDraw.apply(this,arguments);
  if(rig&&rig.ground>=e.y-12)paintFlail(rig);
  if(casting&&dir!==3)castingArt(e,r,form,dir,pose,t);
  if(attacking&&form&&r.mode==='active'){
   const a=swing(r,m),reach=a.reach*.68;
   if(a.amount>0&&a.amount<1){
    const {row,flip,tilt}=breakerFacing(a.angle);
    const x=e.x+Math.cos(a.angle)*reach,y=e.y+Math.sin(a.angle)*reach;
    effect(row,frame(a.amount),x,y,.48,tilt,art.breakers,
     {flip,alpha:Math.sin(Math.PI*a.amount)*.78,stretch:.60,filter:'saturate(.76) brightness(.95)'});
   }
  }
 };
 const oldProjectile=drawProj;
 drawProj=function(p){
  if(!p.tidemotherOwner)return oldProjectile.apply(this,arguments);
  const wave=p.kind==='tide-breaker',age=G.time-p.born,angle=Math.atan2(p.vy,p.vx);
  if(!wave){effect(2,Math.floor(age*13)%4,p.x,p.y,.26,angle);return;}
  const {row,flip,tilt}=breakerFacing(angle);
  const cycle=age<.32?age/.16:2+clamp((age-.91)/.28,0,1),column=Math.min(3,Math.floor(cycle));
  const mix=column<3?clamp((cycle-column-.66)/.34,0,1):0,scale=lerp(.32,.58,clamp(age/.48,0,1));
  const fade=Math.min(1,p.life*4.3,age*14+.32),stretch=.80+Math.sin(age*16)*.035;
  const volume={flip,stretch,filter:'saturate(.74) brightness(.97)'},y=p.y+14;
  effect(row,column,p.x,y,scale,tilt,art.breakers,{...volume,alpha:fade*(1-mix)});
  if(mix>0)effect(row,column+1,p.x,y,scale,tilt,art.breakers,{...volume,alpha:fade*mix});
 };
 const oldCombat=updateCombat;
 updateCombat=function(){
  const sc=G.scene;
  if(!sc?.map?.tidemother&&!RUN?.arena)return oldCombat.apply(this,arguments);
  const shots=projs.filter(p=>p.tidemotherOwner);
  const previous=shots.map(p=>[p.x,p.y]);
  for(const p of shots)if(p.kind==='tide-breaker')p.floorOffset=14;
  const result=oldCombat.apply(this,arguments);
  shots.forEach((p,i)=>{
   if(p.life>0)return;
   const [x,y]=previous[i];
   spellImpact(sc,pointInWalls(p.x,p.y)?{...p,x,y}:p);
  });
  return result;
 };
 const oldKill=killEnemy;
 killEnemy=function(e,silent){
  const animate=isTidemother(e)&&!e.dead&&!silent,sc=G.scene;
  if(animate)round(e);
  const result=oldKill.apply(this,arguments);
  if(!animate||!e.dead)return result;
  clearShots(e,round(e));delete sc.bossEntranceFocus;
  sc.props=sc.props.filter(prop=>prop!==sc.tidemotherWake);
  delete sc.tidemotherWake;
  splash(sc,e.x,e.y,.61);
  play(sc,e.y,1.40,(col,age)=>{
   cx.save();cx.globalAlpha=age>.79?(1-age)/.21:1;
   paint(e,art.life,col,phase(e)?3:2);cx.restore();
  });
  return result;
 };
 const oldEnd=endRun;
 endRun=function(){
  const sc=G.scene,kit=sc?.enc?.tidemotherKit;
  if(!P?.dead||String(RUN?.reed)!=='30'||!kit||!sc.enc.active||G.fadeDir)
   return oldEnd.apply(this,arguments);
  transition(()=>{
   SAVE.potions=kit.potions;SAVE.ward=kit.ward;
   R.present(R.build(30),sc.map.spots[2],true);
   G.hitstop=0;G.hurt=0;G.prompt=null;
   banner('Tidal Sanctuary checkpoint','Approach the chain when you’re ready.',2);save();
  });
 };
})();
