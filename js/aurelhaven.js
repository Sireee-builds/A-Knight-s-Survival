/* Chapter 41 entry, ascent, save state and regional travel. */
const AURELHAVEN=(()=>{
 const A=ASTRAVALE,{CELL,point,town,stair,spans,travel:sites}=AUREL_MAPS;
 const art=AUREL_ART,{reduced}=art;
 const D=()=>SAVE.aurelhaven??={};
 const unlocked=()=>DEV_MODE_ACTIVE||ASTRA_CAMPAIGN.complete(40)&&A.unlocked();
 const discovered=()=>D().arrived===true;
 const campaigns=[{n:41,title:'The White Stair',teaser:'The Star Fragment lights a road above the clouds.',steps:[
  ['Find the White Stair','Take the eastern stair in Astravale after recovering the Star Fragment.',()=>!!D().entered],
  ['Take Iriel’s bearings','Speak to Iriel where the White Stair opens onto the first bridge.',()=>!!D().briefed],
  ['Cross the cloud bridges','Follow the wind markers and clear the Choir Scout patrols on the two landings.',()=>!!D().crossed],
  ['Reach Aurelhaven','Enter the refuge at the top of the White Stair.',discovered]
 ]}];
 HOME.addTrophy({id:'aurel-stairway',name:'Stairway to Heaven',desc:'Cross the White Stair and reach Aurelhaven.',gold:150,
  test:()=>!!SAVE.aurelhaven?.arrived,prog:()=>[SAVE.aurelhaven?.arrived?1:0,1]});
 function speak(id,name,text,choices=[]){
  dialog(name,text,[...choices,{label:'Leave',cancel:true}],'Aurelhaven');
  const panel=$('dlg');panel.classList.add('reed-npc-panel');
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','dlgName');
  if(id==='vaeron'||id==='aldren')ASHEN_ART.portrait(id);else art.portrait(id);
 }
 function actor(sc,id,name,at,fn){
  const n=A.actor(sc,id,name,at,fn);delete n.astraActor;n.aurelActor=id;
  return n;
 }
 function travel(){
  speak('vaeron','Vaeron the Wayfarer','The golden gate is stable. I can guide you back down to any of the open roads.',[
   {label:'Astravale',fn:()=>A.visit('hub',[24.55,22.92])},
   {label:'Reedhaven',fn:()=>REEDHAVEN.arrive([16.2,9.04])},
   {label:'Ashenhold',fn:()=>ASHENHOLD.arrive()},
   {label:'Thornwick',fn:()=>transition(()=>enterVillage('gate'))}
  ]);
 }
 function visit(id=town.id,at){
  if(unlocked()&&(DEV_MODE_ACTIVE||discovered())&&!RUN&&!G.fadeDir)transition(()=>A.present(AUREL_TOWN.build(id===town.id?id:'aurel-'+id),at));
 }
 function start(){
  if(!unlocked()||RUN||G.fadeDir)return;
  transition(()=>{
   D().entered=true;
   RUN={act:1,room:0,astra:'41',gold:0,shards:0,kills:0,list:[],bc:{},t:0};
   SUPPLIES.begin();A.present(stairScene());
   banner('The White Stair','Find Iriel at the first bridge.',3);
  });
 }
 function entrance(){
  art.preload(stair);
  const choices=[{label:discovered()?'Revisit the White Stair':'Climb the White Stair',fn:start}];
  if(discovered())choices.unshift({label:'Travel to Aurelhaven',fn:()=>visit()});
  speak('iriel','The White Stair','The Star Fragment lights a path above the clouds. Stay on the stone landings when the wind picks up.',choices);
 }
 function finish(){
  if(RUN?.astra!=='41'||G.fadeDir)return;
  transition(()=>{
   const first=!discovered();
   D().arrived=true;D().crossed=true;
   SAVE.gold+=Math.floor(RUN.gold||0)+(first?320:0);
   SAVE.shards+=(RUN.shards||0)+(first?3:0);SAVE.kills+=RUN.kills||0;
   RUN=null;A.present(AUREL_TOWN.build(town.id));
   banner('Aurelhaven',first?'The Golden Gate is open. The refugees are waiting in the sanctuary.':'Dawn Plaza lies west of the gate.',3);
  });
 }
 function retreat(){
  if(RUN?.astra!=='41'||G.fadeDir)return;
  A.backFromMeteor([24.55,22.92]);
 }
 const gates=[
  {wall:{x:18*CELL,y:14.22*CELL,w:3*CELL,h:23},posts:[[17.82,14.02],[20.14,14.02]],trigger:[16,17.88],
   foes:[['choir_scout',14.68,16.94],['judicator',18.7,16.2],['choir_scout',18.78,18.46]],title:'The first landing'},
  {wall:{x:26*CELL,y:9*CELL,w:23,h:CELL},posts:[[25.55,7.62],[25.55,9.66]],trigger:[21.38,8.92],
   foes:[['choir_scout',19.5,8.1],['winged_lancer',23.12,8.15],['judicator',24.05,9.75],['choir_scout',21.1,10.41]],title:'The upper bridge'}
 ];
 const gusts=[
  {at:[11.56,20.0],horizontal:true,offset:0},
  {at:[19,12.86],horizontal:false,offset:1.15},
  {at:[25.5,9.0],horizontal:true,offset:2.5}
 ];
 const briefing=()=>speak('iriel','Iriel','There are three exposed spans. Watch the blue wind banners and wait on the landings when the gusts rise. The Choir patrols hold the two ward gates.',[
  {label:'I’ll clear the way',fn:()=>{D().briefed=true;save();banner('Follow the wind banners','Clear the Choir patrol on each landing.',2.3)}}
 ]);
 function gateOpen(sc,i){return (sc.enc.passed??0)>i}
 function sync(sc){
  if(sc.id!=='41')return;
  for(const [i,wall] of sc.aurelGates.entries()){
   const index=sc.walls.indexOf(wall);
   if(gateOpen(sc,i)){if(index>=0)sc.walls.splice(index,1)}
   else if(index<0)sc.walls.push(wall);
  }
 }
 function checkSave(id,run){
  return unlocked()&&(id==='41'?run?.astra==='41':AUREL_CAMPAIGN.has(id)?AUREL_CAMPAIGN.checkSave(id,run):
   (DEV_MODE_ACTIVE||discovered())&&!run&&AUREL_TOWN.has(id));
 }
 function gustPhase(g){return ((G.time+g.offset)%5.2)/5.2}
 function drawGust(g){
  const {x,y}=point(g.at);
  if(!inView(x,y,210))return;
  const phase=gustPhase(g);
  const blowing=phase>.54&&phase<.96;
  const air=!blowing?.09:reduced.matches?.56:Math.min(1,(phase-.54)*7)*Math.min(1,(1-phase)*7);
  cx.save();cx.translate(x,y);
  if(g.horizontal)cx.rotate(Math.PI/2);
  for(let i=0;i<9;i++){
   const drift=reduced.matches?i*23:(G.time*(51+i*3)+i*29)%204;
   const px=Math.round(drift-102),py=(i%5-2)*22;
   cx.globalAlpha=air*(i%3===0 ? .68 : .45);
   cx.fillStyle=i%2===0?'#f4f9ff':'#aff1f5';cx.fillRect(px,py,10+i%4*3,2);cx.fillRect(px-5,py+2,6,2);
  }
  cx.restore();
 }
 function stairScene(){
  const sc=A.scene(stair);
  sc.aurelGates=gates.map(g=>({...g.wall}));
  sc.enc.passed=0;sc.enc.wave=-1;sync(sc);
  for(const {x,y,w,h} of spans){
   if(w>h)sc.walls.push({x:x*CELL,y:y*CELL,w:w*CELL,h:12},{x:x*CELL,y:(y+1)*CELL-33,w:w*CELL,h:33});
   else sc.walls.push({x:x*CELL,y:y*CELL,w:8,h:h*CELL},{x:(x+1)*CELL-8,y:y*CELL,w:8,h:h*CELL});
  }
  actor(sc,'iriel','Iriel',sites.startTalk,briefing);
  art.prop(sc,'whitestair_props',4,[4.16,20.62],75,40);
  RETURN_SIGNS.add(sc,point(sites.retreat),'Astravale',retreat,62,'Astravale stair');
  art.prop(sc,'whitestair_props',2,[5.07,18.37],116,62);
  art.prop(sc,'aurel_props',4,[7.93,18.35],78,38);
  art.prop(sc,'whitestair_props',7,[14.18,15.12],85,43);
  art.prop(sc,'aurel2_props',7,sites.camp,77,44);
  art.lamp(sc,[17.12,18.55],62);art.lamp(sc,[31.92,7.75],62);
  art.prop(sc,'whitestair_props',2,[22.58,7.54],104,49);
  art.prop(sc,'aurel_props',0,[31.91,3.9],102,46);
  art.lit(sc,'whitestair_props',5,[31.25,5.35],171,{foot:110,reach:124,offset:.56,always:true});
  A.interact(sc,sites.refuge,'Enter','Aurelhaven refuge',()=>{
   if(sc.enc.passed<gates.length)return speak('iriel','Aurelhaven refuge','Clear the two ward gates and come through the main bridge.');
   finish();
  },76);
  for(const [i,gate] of gates.entries()){
   for(const post of gate.posts)art.prop(sc,'whitestair_props',6,post,62,26);
   const w=sc.aurelGates[i];
   sc.props.push({y:w.y+8,draw(){
    if(gateOpen(sc,i)||!inView(w.x+w.w/2,w.y+w.h/2,180))return;
    const horizontal=w.w>w.h,length=horizontal?w.w:w.h;
    cx.save();cx.translate(w.x+w.w/2,w.y+w.h/2-11);
    if(!horizontal)cx.rotate(Math.PI/2);
    cx.globalAlpha=.78;cx.fillStyle='#375373';cx.fillRect(-length/2,-4,length,9);
    cx.fillStyle='#dcbd6c';cx.fillRect(-length/2,-2,length,2);cx.fillRect(-length/2,3,length,2);
    for(let x=-length/2+11;x<length/2;x+=22){cx.fillStyle='#f6e9b8';cx.fillRect(x,0,4,3)}
    cx.restore();
   }});
  }
  for(const g of gusts){
   const [x,y]=g.at;
   art.prop(sc,'whitestair_props',6,g.horizontal?[x-.96,y-.78]:[x-.97,y+.67],55,22);
   sc.props.push({y:Infinity,draw:()=>drawGust(g)});
  }
  return sc;
 }
 function tick(sc,dt){
  if(sc.map.chapter){AUREL_FOES.tick(sc,dt);return AUREL_CAMPAIGN.tick(sc,dt)}
  if(sc.id!=='41')return AUREL_TOWN.tick(sc,dt);
  AUREL_FOES.tick(sc,dt);
  const e=sc.enc;
  if(e.wave>=0&&!enemies.some(enemy=>!enemy.dead)){
   const gate=sc.aurelGates[e.wave];
   sc.wardBurst={x:gate.x+gate.w/2,y:gate.y+gate.h/2,start:G.time};
   e.passed=e.wave+1;e.wave=-1;sync(sc);
   if(e.passed===gates.length){D().crossed=true;banner('The refuge is open','Follow the upper stairs to the golden door.',2.4)}
   else banner('First ward opened','The upper landing is ahead.',2.2);
   save();
  }
  if(e.wave<0&&e.passed<gates.length){
   const section=gates[e.passed],p=point(section.trigger);
   if(Math.hypot(P.x-p.x,P.y-p.y)<197){
    if(!D().briefed){D().briefed=true;save()}
    e.wave=e.passed;
    for(const [type,x,y] of section.foes){const m=point([x,y]);spawnEnemy(type,m.x,m.y)}
    banner(section.title,'Defeat the Choir patrol to lift the ward.',2.4);save();
   }
  }
  for(const g of gusts){
   const p=point(g.at),phase=gustPhase(g);
   if(phase<=.66||phase>=.93||Math.abs(P.x-p.x)>(g.horizontal?112:86)||Math.abs(P.y-p.y)>(g.horizontal?67:105))continue;
   const push=Math.sin((phase-.66)/.27*Math.PI)*104*dt;
   if(g.horizontal)P.y-=push;else P.x-=push;
   collideRects(P,sc.walls);
  }
  sc.aurelDeaths=sc.aurelDeaths?.filter(d=>G.time<d.end);
 }
 function effects(sc){
  if(sc.map.chapter){AUREL_CAMPAIGN.effects(sc);AUREL_FOES.effects(sc);return}
  if(sc.id==='41')AUREL_FOES.effects(sc);
  if(sc.wardBurst){
   const {x,y,start}=sc.wardBurst,age=G.time-start;
   if(age<.55)art.sprite('fx_aurel',reduced.matches?14:12+Math.floor(age/.55*4),x,y,105);
   else delete sc.wardBurst;
  }
  for(const d of sc.aurelDeaths||[]){
   const age=G.time-d.start;
   if(age<.57&&inView(d.x,d.y,70))art.sprite('choir_scout_death',Math.min(3,Math.floor(age*7)),d.x,d.y,57);
  }
 }
 function has(id){return id==='41'||AUREL_TOWN.has(id)||AUREL_CAMPAIGN.has(id)}
 function build(id){return id==='41'?stairScene():AUREL_CAMPAIGN.has(id)?AUREL_CAMPAIGN.build(id):AUREL_TOWN.build(id)}
 function validate(sc){
  if(sc.map.chapter)AUREL_CAMPAIGN.sync(sc);
  else sync(sc);
  if(sc.id===town.id&&sc.enc.townLayout!==4){
   for(const n of sc.npcs){
    const origin=n.routePoints?.[0];
    if(!origin)continue;
    Object.assign(n,origin,{moving:false,routine:{idx:1,wait:1.5,path:[]}});
   }
   sc.enc.townLayout=4;
  }
  const fits=(x,y)=>!sc.walls.some(w=>x+P.r>w.x&&x-P.r<w.x+w.w&&y+P.r>w.y&&y-P.r<w.y+w.h);
  if(fits(P.x,P.y))return;
  let nearest=point(sc.map.entry),distance=Infinity;
  if(sc.id===town.id){
   for(let dy=-108;dy<=108;dy+=12)for(let dx=-108;dx<=108;dx+=12){
    const d=Math.hypot(dx,dy),x=P.x+dx,y=P.y+dy;
    if(d<distance&&fits(x,y)){nearest={x,y};distance=d}
   }
  }
  Object.assign(P,nearest);snapCamera();
 }
 return {D,unlocked,discovered,campaigns,entrance,start,travel,visit,retreat,has,checkSave,actor,speak,build,tick,effects,validate};
})();

(()=>{
 const A=AURELHAVEN,{sprite}=AUREL_ART;
 const characterWidths={iriel:57,nema:49,solren:54,elarin:49,serelle:49,aris:58,aurel_refugee:46,aurel_angel_guard:54,vaeron:52,aldren:53};
 const oldNpc=drawNpc;
 drawNpc=function(n){
  const id=n.aurelActor,width=characterWidths[id],frame=heroDir(n.face)*3+npcWalkFrame(n);
  const drawn=width&&(['vaeron','aldren'].includes(id)?ASHEN_ART.draw('npc_'+id,frame,n.x,n.y,width):
   sprite('npc_'+id,frame,n.x,n.y,width));
  if(!drawn)return oldNpc.apply(this,arguments);
  if(n.barkUntil>G.time&&!G.modal)label(n.bark,n.x,n.y-92,'#f5e5bd');
 };
 EDEF.choir_scout={name:'Choir Scout',hp:73,dmg:10,spd:112,r:15,gold:21};
 const oldEnemy=updateEnemy;
 updateEnemy=function(e,dt){
  if(e.type!=='choir_scout')return oldEnemy.apply(this,arguments);
  e.anim+=dt;e.t-=dt;e.cd-=dt;e.flash-=dt;e.moving=false;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead)return}
  }
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);
  if(e.state==='move'){
   e.face=a;
   if(d>48)step(e,dx/d,dy/d,e.spd,dt);
   if(d<68&&e.cd<=0){e.state='wind';e.t=e.windTotal=.66}
  }else if(e.state==='wind'&&e.t<=0){
   e.state='rec';e.t=.64;e.cd=1.34+(e.id%3)*.13;
   if(d<91&&Math.abs(angDiff(e.face,a))<.8)hitTarget(e,P,e.dmg);
   sfx('swing');
  }else if(e.state!=='wind'&&e.t<=0)e.state='move';
  e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=Math.max(0,1-dt*9);e.ky*=Math.max(0,1-dt*9);
  collideRects(e,G.scene.walls);
 };
 const oldDraw=drawEnemy;
 drawEnemy=function(e){
  if(e.type!=='choir_scout'||e.dead)return oldDraw.apply(this,arguments);
  const action=e.state==='wind'||e.state==='rec';
  const i=action?(e.state==='rec'?2:e.t>.27?0:1):
   heroDir(e.face)*3+(e.moving?[1,0,2,0][Math.floor(e.anim*8)%4]:0);
  cx.save();if(e.state==='spawn')cx.globalAlpha=.72;
  if(e.flash>0)cx.filter='brightness(1.35)';
  const drawn=sprite(action?'choir_scout_actions':'choir_scout_walk',i,e.x,e.y,57);
  cx.restore();if(!drawn)return oldDraw.apply(this,arguments);
 };
 const oldKill=killEnemy;
 killEnemy=function(e){
  if(!e.dead&&e.type==='choir_scout'&&G.scene?.id==='41'){
   (G.scene.aurelDeaths??=[]).push({x:e.x,y:e.y,start:G.time,end:G.time+.57});
  }
  return oldKill.apply(this,arguments);
 };
})();
