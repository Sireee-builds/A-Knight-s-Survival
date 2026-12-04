/* The Buried Archiveâ€™s keeper and the floor he erases. */
const ASTRA_UNWRITTEN=(()=>{
 const type='unwritten',chapter='37-history',A=ASTRAVALE,C=ASTRA_CAMPAIGN,{CELL,point}=ASTRA_MAPS;
 const name='The Unwritten',entrance=1.18,evolution=1.45,gates=[{at:.5}];
 const load=id=>{
  const version=id.includes('lash')?'20261204inklash':'20261204unwritten';
  return BOSS_ANIMATION.load('assets/astravale/unwritten_'+id+'.webp?v='+version);
 };
 let art,forms;
 function loadArt(){
  if(art)return;
  forms=['ink','folio'].map(form=>Object.fromEntries(['walk','lash','storm'].map(action=>[action,load(form+'_'+action)])));
  art={life:load('life'),erase:load('erase'),rewrite:load('folio_rewrite'),
   fight:load('attack_fx'),lash:load('lash_fx'),archive:load('archive_fx'),books:load('book')};
  for(const action of ['walk','actions','death'])ASTRA_ART.image('archive_phantom_'+action);
 }
 const body={cellWidth:448,cellHeight:448,anchorX:224,anchorY:391,scale:.87};
 const effectCell={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 const lashImpact={...effectCell,anchorX:29};
 const bookCell={cellWidth:224,cellHeight:224,anchorX:112,anchorY:200,scale:.49};
 const lashLength=300,releaseAt=.25;
 const attacks={lash:{range:302,wind:.66,active:.49,recover:.65},storm:{range:310,wind:.79,active:.49,recover:.69},
  erase:{range:Infinity,wind:.43,active:.44,recover:.45},summon:{range:Infinity,wind:.70,active:.55,recover:.57}};
 const isKeeper=e=>e?.type===type&&(e.arenaFoe||G.scene?.id===chapter);
 const phase=e=>e.phaseSequence?.index??0;
 const state=e=>e.unwritten??={mode:'entrance',left:entrance,total:entrance,face:Math.PI/2,turn:0};
 const frame=t=>Math.min(3,Math.floor(clamp(t,0,1)*4));
 const progress=r=>clamp(1-r.left/r.total,0,1);
 const paintSprite=(sheet,column,row,x,y,cell=body)=>BOSS_ANIMATION.draw(sheet,{...cell,column,row},x,y);
 function effect(sheet,row,col,x,y,scale,angle=0,opacity=1,spec=effectCell){
  cx.save();cx.translate(x,y);cx.rotate(angle);cx.globalAlpha*=opacity;
  paintSprite(sheet,col,row,0,0,{...spec,scale});cx.restore();
 }
 function cue(sc,sheet,row,x,y,scale,life=.52,angle=0,spec=effectCell){
  const start=G.time,item={y,draw(){
   const age=(G.time-start)/life;
   if(age>=1){sc.props=sc.props.filter(p=>p!==item);return;}
   effect(sheet,row,frame(age),x,y,scale,angle,Math.min(1,(1-age)*4),spec);
  }};
  sc.props.push(item);
 }
 function mount(sc,challenge){
  loadArt();
  const spec=sc.map.archive;
  sc.archive={spec,map:sc.map,walls:sc.walls};
  if(challenge)sc.archive.challenge={...point(spec.challenge),name,label:'Challenge',range:88,fn:challenge};
  placeBooks(sc,spec.books.map(point));
  sync(sc);
 }
 function placeBooks(sc,points){
  const archive=sc.archive;
  if(archive.books)return;
  archive.books=points.map((p,i)=>{
   const it={...p,name:'Rewrite book '+(i+1),label:'Read',range:58,fn:()=>rewrite(sc,i)};
   const item={y:p.y,draw(){
    const keeper=activeKeeper(),data=sc.enc?.unwritten??keeper?.unwritten;
    if(!keeper||!phase(keeper)||!data||!inView(p.x,p.y,72))return;
    shadow(p.x,p.y,28,8,.39);
    const at=data.readAt?.[i],age=G.time-(at??-10);
    const col=data.used?.[i]?(age<.48?1:2):0;
    paintSprite(art.books,col,0,p.x,p.y,bookCell);
   }};
   sc.props.push(item);
   return {it,item};
  });
 }
 const activeKeeper=()=>enemies.find(e=>isKeeper(e)&&!e.dead);
 const inner=(spec,n)=>{
  const [x,y,u,v]=spec.bounds;
  return [x+n,y+n,u-n,v-n];
 };
 function applyFloor(sc){
  const a=sc.archive;
  if(!a?.spec)return;
  const data=sc.enc.unwritten,rings=data?.rings??0,variant=data?'sealed-'+rings:'open';
  if(a.variant===variant)return;
  a.variant=variant;
  if(!data){
   sc.map=a.map;sc.walls=a.walls;sc.bg=ASTRA_ART.prepare(sc);
   return;
  }
  const grid=a.map.grid.map(row=>[...row]),walls=[...a.walls];
  function erase(x,y,u,v){
   if(x>u||y>v)return;
   for(let j=y;j<=v;j++)for(let i=x;i<=u;i++)grid[j][i]=' ';
   walls.push({x:x*CELL,y:y*CELL,w:(u-x+1)*CELL,h:(v-y+1)*CELL});
  }
  const [x,y,u,v]=a.spec.bounds,[ix,iy,iu,iv]=inner(a.spec,rings);
  erase(x,y,u,iy-1);erase(x,iv+1,u,v);
  erase(x,iy,ix-1,iv);erase(iu+1,iy,u,iv);
  for(const [a,y,b] of sc.archive.spec.gates)erase(a,y,b,y);
  sc.map={...a.map,grid:grid.map(row=>row.join('')),terrainKey:chapter+'-'+variant};
  sc.walls=walls;sc.bg=ASTRA_ART.prepare(sc);
 }
 function sync(sc){
  const archive=sc.archive;
  if(!archive)return;
  applyFloor(sc);
  const keeper=G.scene===sc?activeKeeper():null,data=sc.enc?.unwritten??keeper?.unwritten;
  const known=[archive.challenge,...archive.books.map(book=>book.it)];
  const shown=archive.spec&&!sc.enc.wave&&archive.challenge?[archive.challenge]:[];
  if(keeper&&phase(keeper)&&!keeper.phaseSequence.transition)
   for(const [i,book] of archive.books.entries())if(!data?.used?.[i])shown.push(book.it);
  if(known.every(it=>sc.inter.includes(it)===shown.includes(it)))return;
  sc.inter=sc.inter.filter(it=>!known.includes(it)).concat(shown);
  if(known.includes(G.prompt)&&!shown.includes(G.prompt))G.prompt=null;
 }
 function confine(sc,o){
  const [x,y,u,v]=inner(sc.archive.spec,sc.enc.unwritten.rings),pad=o.r+3;
  const nx=clamp(o.x,x*CELL+pad,(u+1)*CELL-pad),ny=clamp(o.y,y*CELL+pad,(v+1)*CELL-pad);
  if(o.x===nx&&o.y===ny)return false;
  Object.assign(o,{x:nx,y:ny});
  return true;
 }
 function restore(sc){
  sync(sc);
  if(sc.enc.unwritten&&confine(sc,P)){Object.assign(P,{vx:0,vy:0,dodgeT:0});snapCamera();}
 }
 function begin(sc){
  sc.enc.wave.unwritten=true;
  sc.enc.unwritten={rings:0,nextAt:G.time+8,used:[false,false,false],readAt:[],potions:SAVE.potions,ward:SAVE.ward};
  restore(sc);
 }
 function ringTiles(spec,rings){
  const [x,y,u,v]=inner(spec,rings),tiles=[];
  for(let i=x;i<=u;i++){tiles.push(point([i,y]),point([i,v]));}
  for(let j=y+1;j<v;j++){tiles.push(point([x,j]),point([u,j]));}
  return tiles;
 }
 function animateRings(sc,tiles,row){
  const start=G.time,layer={y:0,draw(){
   const age=G.time-start;
   if(age>=.92){sc.props=sc.props.filter(p=>p!==layer);return;}
   for(const [i,p] of tiles.entries()){
    const t=(age-(i%6)*.045)/.67;
    if(t>=0&&t<1&&inView(p.x,p.y,CELL))effect(art.archive,row,frame(t),p.x,p.y,.53,0,Math.min(1,(1-t)*4));
   }
  }};
  sc.props.push(layer);
 }
 function eraseRing(sc,e){
  const data=sc.enc.unwritten;
  if(!data||data.rings>=3)return;
  const tiles=ringTiles(sc.archive.spec,data.rings);
  data.rings++;data.nextAt=G.time+8;applyFloor(sc);animateRings(sc,tiles,0);
  for(const foe of enemies)if(!foe.dead&&(foe===e||foe.archiveOwner===e.id))confine(sc,foe);
  if(confine(sc,P)){
   Object.assign(P,{vx:0,vy:0,dodgeT:0});hurtPlayer(e.dmg*.54,e);snapCamera();
  }
  sfx('slam');save();
 }
 function rewrite(sc,i){
  const e=activeKeeper();
  if(!e||!phase(e)||e.phaseSequence.transition)return;
  const r=state(e),data=sc.enc?.unwritten??r;
  data.used??=[false,false,false];data.readAt??=[];
  if(data.used[i])return;
  data.used[i]=true;data.readAt[i]=G.time;
  if(sc.archive.spec){
   const former=data.rings;
   data.rings=Math.max(0,former-2);data.nextAt=G.time+8;
   const tiles=[];
   for(let ring=data.rings;ring<former;ring++)tiles.push(...ringTiles(sc.archive.spec,ring));
   applyFloor(sc);animateRings(sc,tiles,1);
  }
  e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.05);
  r.face=Math.atan2(P.y-e.y,P.x-e.x);enter(r,'rewrite',3);
  const p=sc.archive.books[i].it;
  cue(sc,art.archive,3,p.x,p.y-32,.47,.67);
  cue(sc,art.archive,3,e.x,e.y-89,.58,.77);
  banner('The record is rewritten','The Unwritten heals and staggers.',2.8);
  sync(sc);sfx('bless');save();
 }
 function enter(r,mode,total){Object.assign(r,{mode,left:total,total});}
 function cast(e,r,id){
  r.action=id;r.released=false;r.face=e.face=Math.atan2(P.y-e.y,P.x-e.x);
  if(id==='lash')delete r.lashReach;
  enter(r,'wind',attacks[id].wind);
 }
 const inkPalm=[
  [[[33,-165],[-29,-117],[-27,-105]],[[8,-168],[-67,-155],[-29,-103]],
   [[42,-168],[57,-170],[-21,-92]],[[29,-184],[52,-199],[57,-136]]],
  [[[5,-151],[-40,-140],[-15,-98]],[[-25,-142],[-88,-159],[-27,-98]],
   [[46,-142],[96,-155],[56,-107]],[[46,-184],[46,-195],[43,-125]]]
 ];
 const lashReach=(sc,e,r)=>RavenCombatGeometry.rayDistance(sc,e.x,e.y,r.face,lashLength,6);
 function lash(sc,e,r){
  const a=r.face,dx=Math.cos(a),dy=Math.sin(a);
  const length=r.lashReach=lashReach(sc,e,r);
  if(length<24)return;
  const along=(P.x-e.x)*dx+(P.y-e.y)*dy,across=(P.y-e.y)*dx-(P.x-e.x)*dy;
  const hp=P.hp;
  if(along>=0&&along<=length+P.r&&Math.abs(across)<(phase(e)?19:15)+P.r)
   hitTarget(e,P,e.dmg);
  if(P.hp<hp)cue(sc,art.lash,3,P.x,P.y-16,.47,.42,a,lashImpact);
  else if(length<lashLength)cue(sc,art.lash,3,e.x+dx*length,e.y+dy*length-13,.4,.37,a,lashImpact);
  sfx('swing');
 }
 function lashPose(r,t){
  if(r.mode==='wind')return t<.15?-1:t<.57?0:1;
  if(r.mode==='active')return !r.released?1:t<.53?2:3;
  return t<.55?3:-1;
 }
 function drawInkLash(e,r,form,dir,col,t){
  if(col<1)return;
  const [ox,oy]=inkPalm[form][dir][col-1],x=e.x+ox,y=e.y+oy;
  if(r.mode==='wind'||r.mode==='active'&&t<.11){
   const charge=r.mode==='wind'?clamp((t-.57)/.43,0,1):1;
   effect(art.lash,2,charge<.58?0:1,x,y,.22+.14*charge,r.face,.34+.66*charge);
   return;
  }
  if(r.mode!=='active'||t>=.95||r.lashReach<24||r.lashReach===undefined)return;
  const unfurl=clamp((t-.11)/(releaseAt-.11),0,1),recoil=clamp((t-.53)/.42,0,1);
  const stretch=(.24+.76*unfurl)*(1-.76*recoil);
  const fx=r.released?(t<.53?2:3):unfurl<.48?0:1;
  const tx=e.x+Math.cos(r.face)*r.lashReach,ty=e.y+Math.sin(r.face)*r.lashReach-13;
  const dx=tx-x,dy=ty-y;
  cx.save();cx.translate(x,y);cx.rotate(Math.atan2(dy,dx));
  cx.scale(Math.max(1,Math.hypot(dx,dy))*stretch/208,form?.81:.71);
  cx.globalAlpha*=1-recoil;
  paintSprite(art.lash,fx,form,0,0,{...effectCell,anchorX:25,scale:1});
  cx.restore();
  if(r.released&&t<.43)effect(art.lash,2,2,x,y,.36,r.face,clamp(1-(t-releaseAt)/.18,0,1));
 }
 function storm(sc,e,r){
  const evolved=phase(e),count=evolved?18:14,speed=evolved?249:218;
  const gap=r.face+(r.turn%4===1?.82:-.82);
  for(let i=0;i<count;i++){
   const a=r.face+i*TAU/count;
   if(Math.abs(angDiff(a,gap))<.50)continue;
   const dx=Math.cos(a),dy=Math.sin(a);
   const x=e.x+dx*40,y=e.y+dy*40-14;
   if(pointInWalls(x,y))continue;
   projs.push({x,y,vx:dx*speed,vy:dy*speed,r:9,from:'e',sourceType:type,dmg:e.dmg*.80,life:2.15,
    kind:'unwritten-page',col:'#d1bea1',archiveOwner:e.id,born:G.time});
  }
  cue(sc,art.fight,3,e.x,e.y-70,.60,.48);sfx('orb');
 }
 function summon(sc,e,r){
  r.summoned=true;
  const sites=sc.archive.spec?.adds.map(point)??[{x:454,y:302},{x:786,y:302},{x:452,y:508},{x:788,y:508},{x:620,y:548}];
  for(const site of sites){
   const add=spawnEnemy('archive_phantom',site.x,site.y);
   add.archiveOwner=e.id;add.t=add.windTotal=.65;
   if(sc.enc?.unwritten)confine(sc,add);
   collideRects(add,sc.walls);
   cue(sc,art.archive,2,add.x,add.y-64,.53,.69);
  }
  sfx('bless');
 }
 function prepareArena(sc){
  if(sc.archive)return;
  loadArt();
  sc.archive={};
  placeBooks(sc,[{x:346,y:423},{x:894,y:423},{x:620,y:618}]);
 }
 function choose(sc,e,r){
  if(phase(e)&&!r.summoned)return 'summon';
  const data=sc.enc?.unwritten;
  if(data&&data.rings<3&&G.time>=data.nextAt)return 'erase';
  return r.turn%2===0?'lash':'storm';
 }
 function updateKeeper(e,dt){
  if(P.dead||e.dead)return;
  const sc=G.scene,r=state(e);
  if(e.arenaFoe)prepareArena(sc);
  e.nameplate=true;e.anim+=dt;e.flash-=dt;e.moving=false;
  if(r.mode==='entrance'){
   e.state='spawn';r.left-=dt;
   if(!e.arenaFoe)sc.bossEntranceFocus??={x:e.x,y:e.y-57};
   if(r.left<=0){e.state='move';delete sc.bossEntranceFocus;enter(r,'approach',.25);sfx('boss');}
   return;
  }
  const change=BOSS_PHASES.tick(e,gates,dt,evolution);
  if(change==='started'){
   delete r.action;
   projs=projs.filter(p=>p.archiveOwner!==e.id);
   r.face=e.face=Math.PI/2;
   cue(sc,art.archive,3,e.x,e.y-100,.71,1);
   banner('The Unwritten Â· Rewritten','Read a glowing book to restore the floor and stagger it.',2.9);
   sfx('slam');save();return;
  }
  if(change==='ready')enter(r,'approach',.26);
  if(e.arenaFoe)sync(sc);
  if(change)return;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);}
   if(e.dead||e.hp<=e.healthFloor)return;
  }
  r.left-=dt*(phase(e)&&r.mode!=='rewrite'?1.25:1);
  if(r.mode==='approach'){
   const id=choose(sc,e,r),d=dist(e,P);
   if(r.left<=0&&d<=attacks[id].range){cast(e,r,id);return;}
   const a=Math.atan2(P.y-e.y,P.x-e.x),ox=e.x,oy=e.y;
   e.face=a;
   if(d>122){
    const walk=a+(e.hw?e.side*.73:0),speed=e.spd*(phase(e)?1.38:1);
    step(e,Math.cos(walk),Math.sin(walk),speed,dt);collideRects(e,sc.walls);
    e.moving=Math.hypot(e.x-ox,e.y-oy)>.12;
   }
   return;
  }
  if(r.mode==='rewrite'){if(r.left<=0)enter(r,'approach',.21);return;}
  const id=r.action,action=attacks[id];
  if(r.mode==='active'&&id==='lash'&&progress(r)>=.11)r.lashReach??=lashReach(sc,e,r);
  if(r.mode==='active'&&!r.released&&progress(r)>=releaseAt){
   r.released=true;
   if(id==='lash')lash(sc,e,r);
   else if(id==='storm')storm(sc,e,r);
   else if(id==='erase')eraseRing(sc,e);
   else summon(sc,e,r);
  }
  if(r.left>0)return;
  if(r.mode==='wind')enter(r,'active',action.active);
  else if(r.mode==='active')enter(r,'recover',action.recover);
  else{
   if(id==='lash'||id==='storm')r.turn++;
   enter(r,'approach',.24);
  }
 }
 const oldUpdate=updateEnemy;
 updateEnemy=function(e,dt){return isKeeper(e)?updateKeeper(e,dt):oldUpdate.apply(this,arguments);};
 const oldDamage=hurtEnemy;
 hurtEnemy=function(e){
  if(isKeeper(e)){
   const r=state(e),gate=BOSS_PHASES.prepare(e,gates);
   if(r.mode==='entrance'||gate.transition>0||e.hp<=e.healthFloor)return false;
  }
  return oldDamage.apply(this,arguments);
 };
 const oldDraw=drawEnemy;
 drawEnemy=function(e){
  if(!isKeeper(e))return oldDraw.apply(this,arguments);
  if(e.dead)return;
  loadArt();
  const r=state(e),form=phase(e),shift=e.phaseSequence?.transition??0,t=progress(r);
  const dir=heroDir(r.mode==='approach'?e.face:r.face);
  const castingLash=!shift&&r.action==='lash'&&['wind','active','recover'].includes(r.mode);
  const lashColumn=castingLash?lashPose(r,t):-1;
  shadow(e.x,e.y+5,form?43:34,10,.42);
  cx.save();if(e.flash>0)cx.filter='brightness(1.23)';
  let drawn;
  if(r.mode==='entrance')drawn=paintSprite(art.life,frame(t),0,e.x,e.y);
  else if(shift)drawn=paintSprite(art.life,frame(1-shift/evolution),1,e.x,e.y);
  else if(r.mode==='rewrite')drawn=paintSprite(art.rewrite,t<.21?0:t<.75?1:t<.92?2:3,dir,e.x,e.y);
  else if(r.mode==='approach')drawn=paintSprite(forms[form].walk,e.moving?1+Math.floor(e.anim*8)%3:0,dir,e.x,e.y);
  else if(castingLash)drawn=paintSprite(lashColumn<0?forms[form].walk:forms[form].lash,Math.max(0,lashColumn),dir,e.x,e.y);
  else{
   const col=r.mode==='wind'?(t<.45?0:1):r.mode==='active'?(r.released?2:1):3;
   if(r.action==='erase')drawn=paintSprite(art.erase,col,form,e.x,e.y);
   else if(r.action==='summon')drawn=paintSprite(art.life,col,3,e.x,e.y);
   else drawn=paintSprite(forms[form][r.action],col,dir,e.x,e.y);
  }
  cx.restore();if(!drawn)oldDraw.apply(this,arguments);
  if(castingLash&&drawn)drawInkLash(e,r,form,dir,lashColumn,t);
 };
 const oldProj=drawProj;
 drawProj=function(p){
  if(p.kind!=='unwritten-page')return oldProj.apply(this,arguments);
  const age=Math.max(0,G.time-p.born),dir=Math.atan2(p.vy,p.vx);
  const rise=Math.max(0,1-age/.26);
  effect(art.fight,1,Math.floor(age*16)%4,p.x,p.y-43*rise*rise,.21,dir+Math.sin(age*17)*.18);
 };
 const oldCombat=updateCombat;
 updateCombat=function(){
  const sc=G.scene;
  if(sc?.id!==chapter&&!RUN?.arena)return oldCombat.apply(this,arguments);
  const shots=projs.filter(p=>p.kind==='unwritten-page');
  const result=oldCombat.apply(this,arguments);
  if(G.scene===sc)for(const p of shots)if(p.life<=0)cue(sc,art.fight,2,p.x,p.y,.21,.39);
  return result;
 };
 const oldKill=killEnemy;
 killEnemy=function(e,silent){
  const main=isKeeper(e)&&!e.dead&&!silent,sc=G.scene;
  const result=oldKill.apply(this,arguments);
  if(!main||!e.dead)return result;
  delete sc.bossEntranceFocus;
  projs=projs.filter(p=>p.archiveOwner!==e.id);
  for(const foe of enemies)if(foe.archiveOwner===e.id&&!foe.dead)oldKill(foe,true);
  if(sc.enc?.unwritten){
   const tiles=[];
   for(let ring=0;ring<sc.enc.unwritten.rings;ring++)tiles.push(...ringTiles(sc.archive.spec,ring));
   delete sc.enc.unwritten;delete sc.archive.challenge;
   applyFloor(sc);animateRings(sc,tiles,1);save();
  }
  sync(sc);
  const at=G.time,item={y:e.y,draw(){
   const age=(G.time-at)/1.52;
   if(age>=1){sc.props=sc.props.filter(p=>p!==item);return;}
   cx.save();cx.globalAlpha=Math.min(1,(1-age)*4);paintSprite(art.life,frame(age),2,e.x,e.y);cx.restore();
  }};
  sc.props.push(item);
  return result;
 };
 const oldEnd=endRun;
 endRun=function(){
  const sc=G.scene,kit=sc?.enc?.unwritten;
  if(!P?.dead||RUN?.astra!==chapter||!kit||G.fadeDir)return oldEnd.apply(this,arguments);
  transition(()=>{
   SAVE.potions=kit.potions;SAVE.ward=kit.ward;
   const retry=C.build(chapter);
   A.present(retry,retry.map.archive.challenge,true);
   G.hitstop=0;G.hurt=0;G.prompt=null;
   banner('Archive checkpoint','Challenge The Unwritten when youâ€™re ready.',2);save();
  });
 };
 return {mount,begin,sync,restore};
})();
