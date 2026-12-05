/* The path from the Hollow Throne to the First Gate. Chapter objectives live
   in SAVE.pilgrimage; the session checkpoint keeps the current encounter. */
const PILGRIMAGE=(()=>{
 const {CELL,background,prop,gate,solid}=PILGRIMAGE_ART;
 const wardNames=['Chapel ward','Rootbound ward','Moonwell ward'];
 const wardOrder=[2,0,1];
 const mirrorTargets=[1,3,2];
 const clues=['Trail marker','Cargo ledger','Torn pilgrim page'];
 const seals=['Ward Compass','Bell Sigil','Portal Coordinates','Pilgrim Key'];
 const relicNotes=['The compass that follows the old wards.','The bell’s mark, cut in bronze.',
  'Marks the pilgrimage route to the First Gate.','Fits the seal beneath the Spire.'];
 UPDATE_ART.register('pilgrim_quest_items',[176,176],[8,1],'assets/pilgrimage/items_keys_p1.webp');
 const spot=([x,y])=>({x:(x+.5)*CELL,y:(y+.5)*CELL});
 const get=n=>SAVE.pilgrimage?.[n]||{};
 const data=n=>((SAVE.pilgrimage??={})[n]??={});
 const cleared=n=>!!get(n).complete;
 const current=()=>PILGRIMAGE_MAPS.find(m=>!cleared(m.n));
 const ready=n=>DEV_MODE_ACTIVE||!!SAVE.story?.epilogue&&(n===6||cleared(n-1));
 const chapters=PILGRIMAGE_MAPS.map(m=>({...m,teaser:m.tale,steps:[
  [`Set out for ${m.place}`,`Ask Captain Hale at Thornwick’s north gate about ${m.place}`,()=>!!get(m.n).visited],
  [m.goal,m.goal,()=>!!get(m.n).ready],
  [`Defeat ${m.boss[1]}`,`Defeat ${m.boss[1]}`,()=>!!get(m.n).defeated],
  [m.claim,m.claim,()=>cleared(m.n)]
 ]}));
 for(const m of PILGRIMAGE_MAPS){
  const [id,name,hp,dmg,spd,r]=m.boss;
  EDEF[id]={name,hp,dmg,spd,r,gold:46+(m.n-6)*9,boss:true,moves:[]};
 }
 function say(title,description){banner(title,description,2.7);sfx('blip')}
 function status(sc,title,description){save();say(title,description);syncGates(sc)}
 function lit(){return .28}
 function at(sc,location,label,name,fn,range=62){
  const {x,y}=spot(location);sc.inter.push({x,y,label,name,fn,range});return{x,y};
 }
 function groundProp(sc,location,frame,width,foot=0,light=false,asset=sc.map.art+'_props',flip=false){
  const {x,y}=spot(location);prop(sc,asset,frame,x,y,width,foot,light,flip);
 }
 function openGate(sc,gate,open){
  if(gate.open===open)return;
  gate.open=open;gate.changedAt=G.time;
  if(open)sc.walls=sc.walls.filter(w=>w!==gate.wall);else sc.walls.push(gate.wall);
 }
 function syncGates(sc){
  const powered=!!get(sc.map.n).ready;
  openGate(sc,sc.pilgrimGate,powered);
  if(sc.timedGate){
   const w=sc.timedGate.wall;
   const onThreshold=P&&(inRect(P,w)||sc.timedGate.open&&
    Math.hypot(P.x-clamp(P.x,w.x,w.x+w.w),P.y-clamp(P.y,w.y,w.y+w.h))<P.r);
   openGate(sc,sc.timedGate,powered||G.time<(sc.enc.until??0)||onThreshold);
  }
 }
 function build(n){
  const map=PILGRIMAGE_MAPS[n-6],sc={type:'pilgrimage',id:String(n),map,label:map.place,w:map.grid[0].length*CELL,
   h:map.grid.length*CELL,combat:true,talk:true,walls:[],circles:[],props:[],inter:[],zones:[],npcs:[],
   act:{...ACTS[1],glow:map.color},torches:[],enc:{}};
  const p=data(n);
  sc.bg=background(map);
  // Merge each continuous run into one rectangle for movement and projectiles.
  const bands=new Map();
  map.grid.forEach((row,y)=>{
   const next=new Map();
   for(let x=0;x<row.length;){
    if(!solid(row[x])){x++;continue}
    const start=x;
    while(x<row.length&&solid(row[x]))x++;
    const key=start+'-'+x,prior=bands.get(key);
    const wall=prior??{x:start*CELL,y:y*CELL,w:(x-start)*CELL,h:0};
    if(!prior)sc.walls.push(wall);
    wall.h+=CELL;next.set(key,wall);
   }
   bands.clear();for(const [key,wall] of next)bands.set(key,wall);
  });
  map.grid.forEach((row,j)=>[...row].forEach((tile,i)=>{
   if(tile!=='D'&&tile!=='T')return;
   const base=(j+1)*CELL,wall={x:i*CELL,y:base-34,w:CELL,h:34};
   const state={wall,open:false};
   sc[tile==='T'?'timedGate':'pilgrimGate']=state;
   sc.walls.push(wall);
   const gateArt=tile==='T'||n===7?'ch9_timed_door':n===8?'ch8_waystation_gate':n===10?'first_gate':'ch9_rune_gate';
   if(n===8){
    const jamb=22;
    sc.walls.push({...wall,w:jamb},{...wall,x:wall.x+CELL-jamb,w:jamb});
   }
   gate(sc,gateArt,state,(i+.5)*CELL,base);
  }));
  for(const [x,y,frame,width,foot,light,flip] of map.scenery)groundProp(sc,[x,y],frame,width,foot,!!light,undefined,!!flip);
  map.accents.forEach(([x,y,width,foot],i)=>groundProp(sc,[x,y],2*(n-6)+i%2,width,foot,false,'route_props',x%2<1));
  if(map.groves)PILGRIMAGE_ART.woodland(sc);
  RETURN_SIGNS.add(sc,spot(map.exit),'Thornwick',()=>leave(sc),54);
  at(sc,map.trial,n===7?'Ring':'Challenge',n===7?'the Great Bell':map.boss[1],()=>fight(sc),75);
  at(sc,map.relic,n===10?'Activate':'Recover',map.reward,()=>claim(sc),72);
  if(n===6){
   map.landmark.forEach((pos,i)=>{
    const active=()=>wardOrder.indexOf(i)<(p.wardStep??0);
    groundProp(sc,pos,()=>active()?1:0,77,26,()=>active()?lit():0);
    at(sc,pos,'Inspect',wardNames[i],()=>ward(sc,i));
   });
   groundProp(sc,map.relic,()=>p.defeated&&!p.complete?PILGRIMAGE_ART.compassFrame():p.complete?1:0,65,18,()=>p.defeated&&!p.complete?lit():0,'ward_compass_needle');
  }
  if(n===7){
   map.landmark.forEach((pos,i)=>{
    groundProp(sc,pos,()=>PILGRIMAGE_ART.mirrorFrame(p.mirrors?.[i]??0,sc.mirrorTurns?.[i]),78,24,()=>p.mirrors?.[i]===mirrorTargets[i]?lit():0,'ch7_mirror_rotate');
    at(sc,pos,'Turn',`Bronze mirror ${i+1}`,()=>mirror(sc,i));
   });
   groundProp(sc,map.trial,()=>sc.enc.mode==='boss'?1+Math.floor(G.time*6)%3:p.ready?1:0,126,46,lit,'ch7_great_bell');
   groundProp(sc,map.relic,1,72,27,()=>p.defeated&&!p.complete?lit():0);
  }
  if(n===8){
   const pieces=[4,1,3];
   map.landmark.forEach((pos,i)=>{
    groundProp(sc,pos,pieces[i],76,22,()=>!(p.clues??[]).includes(i)?.18:0);
    at(sc,pos,'Read',clues[i],()=>readClue(sc,i));
   });
   groundProp(sc,map.event,1,84,29,()=>p.survived&&!p.ready?lit():0);
   at(sc,map.event,'Read','Expedition journal',()=>journal(sc));
   groundProp(sc,map.relic,7,86,30,()=>p.defeated&&!p.complete?lit():0);
  }
  if(n===9){
   const [lift,lever,junction]=map.landmark;
   groundProp(sc,lift,6,96,37,()=>p.lift?lit():0);
   at(sc,lift,'Repair','Quarry lift',()=>{p.lift=true;status(sc,'Lift repaired','Pull the relay lever south of the bridge.')});
   const reset=()=>chargeRelay(sc);
   groundProp(sc,lever,()=>G.time<(sc.enc.until??0)?3:2,62,21,lit);
   at(sc,lever,'Pull','Timed lever',reset);
   groundProp(sc,map.reset,()=>G.time<(sc.enc.until??0)?3:2,59,18,lit);
   at(sc,map.reset,'Pull','Maintenance reset lever',reset);
   groundProp(sc,junction,()=>p.ready?5:4,96,36,()=>p.ready?lit():0);
   const control=spot(junction);
   sc.props.push({y:control.y,draw(){
    const remaining=(sc.enc.until??0)-G.time;
    if(p.ready||remaining<=0||!inView(control.x,control.y,100))return;
    const top=control.y-76,left=control.x-26;
    cx.fillStyle='#141816';cx.fillRect(left,top,52,7);
    cx.fillStyle=remaining>5?'#9dcabe':'#e8ad62';
    cx.fillRect(left+2,top+2,48*clamp(remaining/RELAY_SECONDS,0,1),3);
    label(Math.ceil(remaining)+'s',control.x,top-10,'#d8ce9e');
   }});
   at(sc,junction,'Restore','Power junction',()=>{
    if(p.ready)return say('The junction is live','Challenge the Colossus beyond the rune gate.');
    if(!p.lift)return say('The junction is unpowered','Repair the lift at the southwest quarry.');
    if(G.time>=(sc.enc.until??0))return say('The junction is unpowered','Charge the relay at either lever by the bridge.');
    p.ready=true;status(sc,'Power restored','Lure the Colossus onto the bright pressure plate.');
   });
   groundProp(sc,map.event,()=>enemies.some(e=>e.pilgrimage===9&&e.exposed)?1:0,80,0,lit);
   groundProp(sc,map.relic,7,77,24,()=>p.defeated&&!p.complete?lit():0);
  }
  if(n===10){
   map.landmark.forEach((pos,i)=>{
    groundProp(sc,pos,()=>i<(p.sealStep??0)?i+1:0,79,30,()=>i<(p.sealStep??0)?lit():0);
    at(sc,pos,'Align',seals[i],()=>alignSeal(sc,i));
   });
   groundProp(sc,map.event,7,116,36,()=>(sc.enc.mode==='defend'||p.ready) ? .4 : .12);
   const anchor=spot(map.event);
   sc.props.push({y:anchor.y+2,draw(){
    const a=sc.enc.anchor;if(!a)return;
    cx.fillStyle='#191719';cx.fillRect(a.x-31,a.y+8,62,7);
    cx.fillStyle='#d3af72';cx.fillRect(a.x-29,a.y+10,58*a.hp/a.maxHp,3);
   }});
   at(sc,map.event,'Awaken','Dawn Anchor',()=>awaken(sc));
   groundProp(sc,map.relic,()=>p.complete?3:p.defeated?1:0,178,52,true,'first_gate');
   groundProp(sc,map.seal,1,72,24,()=>enemies.some(e=>e.pilgrimage===10&&e.shield)?lit():0);
   at(sc,map.seal,'Break','Avarok’s rune seal',()=>breakSeal(sc),68);
  }
  syncGates(sc);return sc;
 }
 function ward(sc,i){
  const p=data(6),read=p.inscriptions??=[];
  if(!read.includes(i))read.push(i);
  if(read.length<3)return status(sc,wardNames[i],`Inscription ${read.length} of 3. Find the other marks.`);
  if(read.length===3&&p.wardStep===undefined){
   p.wardStep=0;return status(sc,'The inscriptions agree','Moonwell, then Chapel, then Rootbound.');
  }
  if(p.ready||sc.enc.mode==='defend')return;
  if(i!==wardOrder[p.wardStep]){
   p.wardStep=0;return status(sc,'The wards go dark','Try Moonwell, then Chapel, then Rootbound.');
  }
  p.wardStep++;
  if(p.wardStep===3)beginTrial(sc,'defend');
  else status(sc,'Ward awakened',`Next: ${wardNames[wardOrder[p.wardStep]]}.`);
 }
 function mirror(sc,i){
  const p=data(7);if(p.ready)return say('The mirrors are aligned','Ring the Great Bell.');
  const a=p.mirrors??=[0,0,0];
  a[i]=(a[i]+1)%4;
  (sc.mirrorTurns??=[])[i]=G.time;
  p.ready=a.every((v,k)=>v===mirrorTargets[k]);
  status(sc,p.ready?'The Great Bell stirs':`Mirror ${i+1}`,p.ready?'The door is open. Ring the bell to wake its guardian.':
   a[i]===mirrorTargets[i]?'The beam locks onto the glyph.':'Turn again until the beam locks onto the glyph.');
 }
 function readClue(sc,i){
  const p=data(8),found=p.clues??=[];
  if(!found.includes(i))found.push(i);
  status(sc,clues[i],found.length===3?'The journal is in the clearing by the old road.':`Clues found: ${found.length} of 3.`);
 }
 function journal(sc){
  const p=data(8);
  if(p.ready)return say('The route is clear','Challenge the old pilgrim in the glade.');
  if((p.clues?.length??0)<3)return say('The journal is locked','Read the three clues around the waystation.');
  if(sc.enc.mode==='ambush')return;
  if(!p.survived)return beginTrial(sc,'ambush');
  p.ready=true;status(sc,'The pilgrim’s route','The last pilgrim waits in the northern glade.');
 }
 const RELAY_SECONDS=20;
 function chargeRelay(sc){
  const p=data(9);
  if(!p.lift)return say('No power','Repair the quarry lift first.');
  if(p.ready)return say('Permanent power restored','Both gates will stay open.');
  sc.enc.until=G.time+RELAY_SECONDS;
  status(sc,'Relay charged','Cross the bridge and restore the junction within '+RELAY_SECONDS+' seconds.');
 }
 function alignSeal(sc,i){
  const p=data(10);
  if(p.ready||p.sealStep===4)return say('The seals are aligned','The Dawn Anchor can be awakened.');
  if(i!==(p.sealStep??0)){p.sealStep=0;return status(sc,'The seals fall silent','Compass → Sigil → Coordinates → Key.');}
  p.sealStep=(p.sealStep??0)+1;
  status(sc,'Seal aligned',p.sealStep===4?'Awaken the Dawn Anchor.':`Next: ${seals[p.sealStep]}.`);
 }
 function awaken(sc){
  const p=data(10);
  if(p.ready)return say('The Dawn Anchor holds','Challenge Avarok in the gate chamber.');
  if(p.sealStep!==4)return say('Four seals bind the Anchor','Align Compass, Sigil, Coordinates and Key in that order.');
  if(sc.enc.mode==='defend')return;
  beginTrial(sc,'defend');
 }
 function beginTrial(sc,mode){
  sc.enc={mode,wave:0,wait:.5};
  if(sc.map.n===10)sc.enc.anchor={...spot(sc.map.event),r:24,hp:280,maxHp:280};
  status(sc,mode==='ambush'?'An ambush':sc.map.n===10?'Defend the Dawn Anchor':'Defend the last ward','Hold until the passage clears.');
 }
 function tickPatrols(sc){
  if(sc.enc.mode||sc.timedGate?.open||!sc.map.patrols)return;
  const visited=RUN.roadPatrols??={};
  for(const [i,patrol] of sc.map.patrols.entries()){
   if(visited[i]||dist(P,spot(patrol.at))>190)continue;
   visited[i]=true;
   for(const [type,x,y] of patrol.foes){
    const p=spot([x,y]);
    const e=spawnEnemy(type,p.x,p.y);
    e.roadPatrol=true;
   }
   save();
   break;
  }
 }
 function tickTrial(sc,dt){
  const enc=sc.enc,script=sc.map.waves;
  if(enc.anchor?.hp===0){
   enemies=[];projs=[];sc.enc={};status(sc,'The Anchor went dark','Awaken it when you’re ready to try again.');return;
  }
  if(enemies.some(e=>!e.dead&&!e.roadPatrol))return;
  enc.wait-=dt;if(enc.wait>0)return;
  if(enc.wave<script.length){
   for(const [type,x,y] of script[enc.wave]){
    const where=spot([x,y]);spawnEnemy(type,where.x,where.y);
   }
   enc.wave++;enc.wait=1;
   if(script.length>1)say(`Wave ${enc.wave} of ${script.length}`,`Anchor: ${Math.ceil(enc.anchor.hp)} health`);
  }else{
   if(sc.map.n===8)data(8).survived=true;else data(sc.map.n).ready=true;
   sc.enc={};healP(P.maxHp*.25);
   status(sc,sc.map.n===8?'The clearing is safe':'The passage opens',sc.map.n===8?'Read the expedition journal.':'Find the guardian beyond the gate.');
  }
 }
 function fight(sc){
  const m=sc.map,p=data(m.n);
  if(p.defeated)return say('The guardian has fallen',m.claim);
  if(!p.ready&&m.n===8)return say('The glade is quiet','Read the Expedition Journal to uncover the pilgrim’s route.');
  if(!p.ready&&m.n===9)return say('The Colossus is dormant','Restore power at the junction in the Power Gallery.');
  if(!p.ready||sc.enc.mode)return;
  const a=spot(m.arena),boss=spawnEnemy(m.boss[0],a.x,a.y);
  boss.pilgrimage=m.n;boss.exposed=m.n!==9;
  if(m.n===10)boss.sealedOnce=boss.shield=true;
  sc.enc={mode:'boss'};
  status(sc,boss.name,m.n===9?'Lead it onto the pressure plate.':m.n===10?'Break the rune seal on the west side of the chamber.':'');
  sfx('boss');
 }
 function breakSeal(sc){
  const e=enemies.find(o=>o.pilgrimage===10&&o.shield);
  if(!e)return say('The seal is quiet','It answers when Avarok enters the chamber.');
  e.shield=false;e.state='pRecover';e.t=1.0;
  status(sc,'The shield breaks','Strike while Avarok recovers.');
 }
 function claim(sc){
  const m=sc.map,p=data(m.n);
  if(p.complete){
   if(m.n===10&&typeof ASHENHOLD!=='undefined')return ASHENHOLD.depart();
   return say(m.reward,m.n===10?'The road to Ashenhold lies beyond.':'Captain Hale has the next route.');
  }
  if(!p.defeated)return say(m.reward,'The guardian is still awake.');
  p.complete=true;
  SAVE.gold+=210+(m.n-6)*65;SAVE.shards+=2+(m.n-6);
  EQUIPMENT.gainXp(950+(m.n-6)*470);
  status(sc,m.n===10?'The First Gate opens':m.reward,m.n===10?'Use the gate again to cross into the Emberwake Highlands.':'Return to Captain Hale for the next route.');
  sfx('win');
 }
 function leave(sc){
  if(sc.enc.mode)return say('The battle is still going','Use Retreat in the pause menu if you need to return.');
  if(sc.map.n===6&&!get(6).ready&&get(6).wardStep===3)data(6).wardStep=0;
  const r=RUN;
  transition(()=>{
   if(RUN!==r)return;
   SAVE.gold+=Math.floor(r.gold);SAVE.shards+=r.shards;SAVE.kills+=r.kills;
   RUN=null;enterVillage('gate');save();sfx('door');
  });
 }
 function start(n){
  if(RUN||!ready(n))return;
  PILGRIMAGE_ART.prepare(PILGRIMAGE_MAPS[n-6]);
  transition(()=>{
   if(RUN||!ready(n))return;
   const m=PILGRIMAGE_MAPS[n-6],a=spot(m.entry),p=data(n);
   if(n===6&&!p.ready&&p.wardStep===3)p.wardStep=0;
   p.visited=true;
   RUN={act:1,room:0,gold:0,shards:0,kills:0,bc:{},list:[],t:0,pilgrimage:n};
   SUPPLIES.begin();newPlayer(a.x,a.y);P.face=-Math.PI/2;clearWorld();
   G.scene=build(n);snapCamera();save();sfx('door');
   banner(m.place,p.complete?'The guardian has fallen.':m.goal,3.5);
  });
 }
 const oldHale=talkHale;talkHale=function(){
  if(RUN||!SAVE.story?.epilogue||SAVE.story.epiPending)return oldHale.apply(this,arguments);
  const m=current();
  dialog('Captain Hale',m?m.tale:'The First Gate is awake. The watch is keeping the old road open.',[
   ...(m?[{label:`Set out for ${m.place}`,fn:()=>start(m.n)}]:[]),
   ...(PILGRIMAGE_MAPS.some(a=>cleared(a.n))?[{label:'Return to a cleared route',fn:()=>dialog('Captain Hale','Which road are you taking?',[
    ...PILGRIMAGE_MAPS.filter(a=>cleared(a.n)).map(a=>({label:a.place,fn:()=>start(a.n)})),{label:'Back',fn:talkHale}
   ],'The Pilgrim Road')}]:[]),
   {label:'Ask about the Spire or Endless Halls',fn:()=>oldHale()},
   {label:'Leave',cancel:true}
  ],'The Pilgrim Road');
 };
 const oldTarget=enemyTarget;enemyTarget=function(e){
  const a=G.scene?.enc?.anchor;
  return a?.hp>0&&dist(e,P)>130?a:oldTarget.apply(this,arguments);
 };
 const oldHit=hitTarget;hitTarget=function(e,target,damage){
  if(!target||target!==G.scene?.enc?.anchor)return oldHit.apply(this,arguments);
  target.hp=Math.max(0,target.hp-damage);
  ftext(target.x,target.y-72,Math.ceil(target.hp)+' / '+target.maxHp,'#ffe098',15);
 };
 const upd=update;update=function(dt){
  const r=upd.apply(this,arguments),sc=G.scene;
  if(!RUN?.pilgrimage||!sc?.map||G.modal||P.dead||G.fadeDir>0)return r;
  syncGates(sc);
  tickPatrols(sc);
  if(['defend','ambush'].includes(sc.enc.mode))tickTrial(sc,dt);
  if(!G.banner&&!sc.enc.mode){
   const known=sc.seen??=[];
   for(const [x,y,name] of sc.map.places){
    if(known.includes(name)||dist(P,spot([x,y]))>132)continue;
    known.push(name);banner(name,sc.map.place,2);break;
   }
  }
  return r;
 };
 const oldEnd=endRun;endRun=function(victory,why){
  const n=RUN?.pilgrimage;if(!n)return oldEnd.apply(this,arguments);
  if(n===6&&!get(n).ready&&get(n).wardStep===3)data(n).wardStep=0;
  const retreat=why?.startsWith('You retreated'),r=oldEnd.call(this,false,retreat?why:'You were carried back to Thornwick.');
  $('sumTitle').textContent=retreat?'Return to Thornwick':'The road waits';
  $('sumWhy').textContent='Your chapter progress is kept. Speak to Captain Hale to return.';
  return r;
 };
 function bagItems(){
  return seals.flatMap((name,i)=>cleared(i+6)?[{
   id:'pilgrim-'+(i+6),group:'quest',name,description:relicNotes[i],
   html:UPDATE_ART.icon('pilgrim_quest_items',i,'bag-item-icon'),qty:1
  }]:[]);
 }
 function migrateCheckpoint(n){
  const p=data(n);
  if(n===6&&!p.ready&&p.wardStep===3)p.wardStep=0;
  return spot(PILGRIMAGE_MAPS[n-6].entry);
 }
 return{build,start,chapters,get,ready,cleared,syncGates,bagItems,migrateCheckpoint};
})();
