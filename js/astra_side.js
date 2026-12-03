/* Optional Astravale expeditions: the Rift hunt, Xytherion and the lost atlas. */
const ASTRA_SIDE=(()=>{
 const A=ASTRAVALE,{CELL,grid,point}=ASTRA_MAPS,{prop,sprite,effect}=ASTRA_ART;
 const state=()=>A.D().expeditions??={};
 const kills=()=>state().riftKills??=[0,0,0];
 const anchors=()=>state().anchors??=[false,false,false];
 const pieces=()=>state().atlas??=[false,false,false];
 const unlocked=()=>anchors().every(Boolean);
 const campNames=['Southern Overlook','Broken Causeway','Fractured Watch'];
 const campPositions=[[8.7,16.2],[18.5,12.2],[22.1,7.46]];
 const quotas=[4,3,3];
 const atlasNames=['First fragment','Middle fragment','Final fragment'];
 const atlasChapters=[33,36,37];
 const room=(id,place,art,entry,size,areas,combat=true)=>({id,n:40,place,art,entry,grid:grid(...size,areas),sky:true,combat});
 const maps=new Map([
  ['rift-hunt',room('rift-hunt','Riftwatch Outskirts','riftroad',[7.4,19.1],[31,24],
   [[5,14,13,21],[10,12,19,16],[15,10,22,15],[21,7,26,12],[19,5,25,9],
    [7,16,11,20,'='],[11,14,18,15,'='],[18,10,20,13,'='],[20,7,24,10,'='],[12,17,12,18,'#']])],
  ['xytherion',room('xytherion','Fractured Dimension','fractured',[14.5,18.3],[30,23],
   [[11,14,18,20],[7,8,22,15],[9,5,20,9],[12,3,17,6],[4,10,7,13],[22,10,25,13],
    [12,8,17,19,'='],[9,11,20,13,'='],[13,5,16,8,'='],[8,8,8,8,'#'],[21,8,21,8,'#']])],
  ['astral-vault',room('astral-vault','Forgotten Astral Chamber','astralchamber',[15.5,17.7],[31,23],
   [[12,14,19,20],[8,9,23,15],[10,5,21,10],[14,3,17,7],
    [14,5,17,19,'='],[10,11,21,13,'='],[8,9,8,10,'#'],[23,9,23,10,'#']],false)]
 ]);
 const has=id=>maps.has(id);
 function start(id){
  if(!has(id)||RUN||G.fadeDir||!A.unlocked())return;
  if(id==='rift-hunt'&&!ASTRA_CAMPAIGN.complete(38)||id==='xytherion'&&!unlocked()||
     id==='astral-vault'&&!pieces().every(Boolean))return;
  transition(()=>{
   RUN={act:1,room:0,astra:id,gold:0,shards:0,kills:0,list:[],bc:{},t:0};
   if(id!=='astral-vault')SUPPLIES.begin();
   A.present(build(id),undefined,true);
   const sc=G.scene;
   effect(sc,0,P.x,P.y+14,108,.64);
   banner(sc.label,sc.hint,2.4);
  });
 }
 function riftMenu(){
  if(!ASTRA_CAMPAIGN.complete(38))return A.speak('elian','Riftwatch patrol','Secure both anchors in The Shattered Gate first.');
  const progress=kills().reduce((sum,n)=>sum+n,0),ready=unlocked();
  A.speak('elian','Riftwatch patrol',progress+' of 10 elite Rift Beasts defeated · '+anchors().filter(Boolean).length+
   ' of 3 hidden anchors lit. '+(ready?'The Fractured Dimension is stable enough to enter.':
    'Follow the watchfires to each hunting ground, then light the marker when the beasts fall.'),[
   {label:'Set out for Riftwatch Outskirts',fn:()=>start('rift-hunt')},
   {label:state().xyDefeated?'Replay Xytherion':'Enter Fractured Dimension',disabled:!ready,fn:()=>start('xytherion')}
  ]);
 }
 function atlasMenu(){
  const list=pieces(),ready=list.every(Boolean);
  A.speak('vey','Atlas of the Lost Stars',ready?
   'The joined map leads to a sealed chamber under the star terraces. Follow the landmarks in order: Moon, Lantern, Crown.':
   'The atlas broke into three pieces. Recover the old route records from the Broken Road, Astral Desert, and Buried Archive.',[
   ...atlasNames.map((name,i)=>({label:list[i]?name+' · recorded':'Assemble '+name,
    cost:'Ch. '+atlasChapters[i],disabled:list[i]||!ASTRA_CAMPAIGN.complete(atlasChapters[i]),fn:()=>{
     pieces()[i]=true;save();sfx('relic');atlasMenu();
    }})),
   {label:'Explore the Forgotten Astral Chamber',disabled:!ready,fn:()=>start('astral-vault')}
  ]);
 }
 function returnPortal(sc,at,name='Astravale'){
  ASTRA_ART.portal(sc,[at[0],at[1]-.3],106);
  A.interact(sc,at,'Return',name,()=>A.backFromMeteor(ASTRA_MAPS.hub.sites.festivalReturn),80);
 }
 function landmark(sc,at,name,action,fn){
  A.interact(sc,[at[0],at[1]+.36],action,name,fn,73);
 }
 function safe(sc,x,y,r=26){
  const open=(qx,qy)=>!sc.walls.some(w=>qx>=w.x-r&&qx<=w.x+w.w+r&&qy>=w.y-r&&qy<=w.y+w.h+r);
  if(open(x,y))return {x,y};
  const candidates=[];
  for(const [j,row] of sc.map.grid.entries())for(let i=0;i<row.length;i++){
   if(row[i]!=='.'&&row[i]!=='=')continue;
   const p=point([i,j]);if(open(p.x,p.y))candidates.push({...p,d:Math.hypot(x-p.x,y-p.y)});
  }
  candidates.sort((a,b)=>a.d-b.d);
  return candidates[0]??point(sc.map.entry);
 }
 function hunt(sc){
  sc.hint='Find the three watchfires, defeat their Rift Beasts, and light each anchor.';
  returnPortal(sc,[6.17,20.18]);
  for(const [i,x,y,w] of [[5,5.84,17.86,110],[2,11.21,17.12,93],[3,12.64,14.14,107],
   [6,15.88,12.64,98],[1,20.97,13.37,104],[4,23.84,8.49,105],[5,25.08,10.86,99]])
   prop(sc,'riftroad_props',i,[x,y],w);
  for(const [i,at] of campPositions.entries()){
   const lit=()=>anchors()[i];
   prop(sc,'astra_lens_states',()=>lit()?1:0,at,104);
   ASTRA_ART.lensGlow(sc,at,104,lit);
   landmark(sc,at,campNames[i]+' anchor','Inspect',()=>prepareCamp(sc,i));
  }
  ASTRA_ART.portal(sc,[24.46,6.13],116,{lit:unlocked});
  A.interact(sc,[24.46,6.45],'Enter','Fractured Dimension',()=>{
   if(!unlocked())return A.speak('elian','Fractured Dimension','Light all three anchors to steady this opening.');
   if(G.fadeDir)return;
   transition(()=>{
    RUN.astra='xytherion';A.present(build('xytherion'));
    effect(G.scene,0,P.x,P.y+14,106,.6);
   });
  },72);
 }
 function prepareCamp(sc,i){
  const p=point(campPositions[i]),defeated=kills()[i];
  if(anchors()[i])return A.speak('elian',campNames[i],'The anchor is stable.');
  if(sc.enc.hunt!==undefined&&enemies.some(e=>!e.dead))return A.speak('','Riftwatch','Clear the beasts already on the field.');
  if(defeated>=quotas[i]){
   anchors()[i]=true;effect(sc,0,p.x,p.y+9,104);save();sfx('relic');
   banner('Anchor lit',unlocked()?'The Fractured Dimension is open.':anchors().filter(Boolean).length+' of 3 anchors restored.',2.8);
   return;
  }
  sc.enc.hunt=i;
  for(let n=defeated;n<quotas[i];n++){
   const angle=n*TAU/quotas[i]-.66,at=safe(sc,p.x+Math.cos(angle)*144,p.y+Math.sin(angle)*120);
   const enemy=spawnEnemy('rift_beast',at.x,at.y,{elite:true});
   enemy.riftCamp=i;enemy.hp*=.72;enemy.maxHp=enemy.hp;enemy.dmg*=.75;
   effect(sc,2,at.x,at.y+12,68,.57);
  }
  save();banner(campNames[i],(quotas[i]-defeated)+' elite Rift Beasts are approaching.',2.3);
 }
 const dais=[14.5,8.9],seal=[14.5,11.4],fractures=[[10.7,10.15],[18.31,10.15],[11.05,13.54],[18.07,13.54]];
 function den(sc){
  sc.hint='Use the seal to challenge Xytherion. Watch the ground for unstable platforms.';
  returnPortal(sc,[12.7,18.53]);
  for(const [i,x,y,w] of [[1,11.05,16.05,126],[5,18.04,16.1,104],[6,7.57,12.82,99],[2,21.52,12.74,112],
   [3,9.53,7.35,103],[7,19.24,6.21,111],[4,13,5.87,105],[6,16.11,5.87,118]])
   prop(sc,'fractured_props',i,[x,y],w);
  prop(sc,'fractured_props',0,dais,166);
  prop(sc,'astra_lens_states',()=>sc.enc.xy==='won'?1:0,seal,108);
  landmark(sc,seal,'Fractured seal','Inspect',()=>summon(sc));
  const reward=[14.5,5.6];
  prop(sc,'fractured_props',0,reward,105);
  landmark(sc,reward,'Heart of the Void','Recover',()=>claimVoid(sc));
  const p=point(reward);
  sc.props.push({y:p.y,draw(){
   if(sc.enc.xy==='won'&&!state().xyDefeated&&inView(p.x,p.y,98))sprite('trophy_heart_void',0,p.x,p.y,80,true);
  }});
  prop(sc,'map_astral',3,[13.52,6.26],58);
  for(const [i,at] of fractures.entries()){
   const q=point(at);
   prop(sc,'fractured_props',i%2?5:6,at,76);
   sc.props.push({y:q.y-1,draw(){
    const f=sc.enc.fault;
    if(f?.index===i&&inView(q.x,q.y,120)){
     const pose=G.time<f.pulse?Math.floor(G.time*9)%2:2+Math.floor(G.time*10)%2;
     sprite('fx_astra',12+pose,q.x,q.y+19,156,true);
    }
   }});
  }
 }
 function summon(sc){
  if(sc.enc.xy==='won')return A.speak('','Fractured seal','The rift is still. The far dais holds its reward.');
  if(sc.enc.xy==='fight')return;
  A.speak('','Fractured seal','Xytherion moves through the cracks. Leave a platform when its crystals flare, and watch for doubles.',[
   {label:'Challenge Xytherion',fn:()=>{
    if(sc.enc.xy==='fight')return;
    const at=point(dais);sc.enc.xy='fight';sc.enc.nextFault=G.time+7;
    spawnEnemy('xytherion',at.x,at.y);
    effect(sc,0,at.x,at.y+28,157,.8);sfx('orb');save();
   }}
  ]);
 }
 function claimVoid(sc){
  if(sc.enc.xy!=='won')return A.speak('','Heart of the Void','Calm the rift before taking its heart.');
  if(!state().xyDefeated){
   state().xyDefeated=true;state().voidHeart=1;SAVE.gold+=420;SAVE.shards+=6;
   EQUIPMENT.gainXp(3800);save();sfx('relic');
   A.speak('','Heart of the Void','The Hall of Legends now displays your trophy. Take its imprint to Lysa to commission the Riftcleaver.',[
    {label:'Return to Astravale',fn:()=>A.backFromMeteor(ASTRA_MAPS.hub.sites.festivalReturn)}
   ]);
  }else A.backFromMeteor(ASTRA_MAPS.hub.sites.festivalReturn);
 }
 function vault(sc){
  sc.hint='Follow the atlas’s landmarks in order: Moon, Lantern, Crown.';
  returnPortal(sc,[14.15,18.52]);
  const signs=['Moon','Lantern','Crown'],ats=[[9.74,11.14],[21.14,10.98],[15.6,7.63]];
  const d=[15.55,5.18];
  prop(sc,'astralchamber_props',0,d,144);
  prop(sc,'map_astral',3,[15.5,15.61],64);
  landmark(sc,[15.5,15.61],'Reassembled atlas','Read',()=>A.speak('vey','Atlas of the Lost Stars',
   'Follow the marks in the order drawn on the atlas. First the Moon, then the Lantern, then the Crown.'));
  for(const [i,at] of ats.entries()){
   const lit=()=>(sc.enc.atlasStep??0)>i||state().vaultLoot;
   prop(sc,'astra_lens_states',()=>lit()?1:0,at,96);
   ASTRA_ART.lensGlow(sc,at,96,lit);
   prop(sc,'map_astral',i,[at[0]+.54,at[1]-.29],42);
   landmark(sc,at,signs[i]+' lens','Touch',()=>{
    if(state().vaultLoot)return A.speak('','Atlas lens','The chamber remembers your alignment.');
    const next=sc.enc.atlasStep??0,p=point(at);
    if(i!==next){sc.enc.atlasStep=0;banner('The lenses reset','Read the atlas for their order.',2.2);sfx('slam')}
    else{sc.enc.atlasStep=next+1;effect(sc,0,p.x,p.y+13,92);sfx('relic')}
    save();
   });
  }
  landmark(sc,d,'Astral reliquary','Open',()=>{
   if(state().vaultLoot)return A.speak('','Astral reliquary','The recoverable star-glass is in Astravale’s records.');
   if(sc.enc.atlasStep!==3)return A.speak('','Astral reliquary','The seal opens when all three lenses light in order.');
   state().vaultLoot=true;state().starglass=3;SAVE.gold+=280;SAVE.shards+=4;
   EQUIPMENT.gainXp(1600);save();sfx('relic');
   banner('Forgotten Astral Chamber','Recovered 3 star-glass and the Lost Atlas record.',3);
  });
 }
 function build(id){
  const sc=A.scene(maps.get(id));
  if(id==='rift-hunt')hunt(sc);
  else if(id==='xytherion')den(sc);
  else vault(sc);
  return sc;
 }
 function tick(sc){
  if(sc.id==='rift-hunt'&&sc.enc.hunt!==undefined&&!enemies.some(e=>!e.dead)){
   delete sc.enc.hunt;save();return;
  }
  if(sc.id!=='xytherion'||sc.enc.xy!=='fight')return;
  const enc=sc.enc;
  if(!enc.fault&&G.time>=enc.nextFault){
    const dist=fractures.map(at=>{const q=point(at);return Math.hypot(P.x-q.x,P.y-q.y)});
   const close=dist.indexOf(Math.min(...dist)),i=(enc.faultIndex??0)%2===0?close:(enc.faultIndex??0)%fractures.length;
   enc.fault={index:i,pulse:G.time+1.15,until:G.time+1.68};
   enc.faultIndex=(enc.faultIndex??0)+1;sfx('orb');
  }
  const f=enc.fault;
  if(!f)return;
  if(!f.hit&&G.time>=f.pulse){
   f.hit=true;const p=point(fractures[f.index]);
   if(Math.hypot(P.x-p.x,P.y-p.y)<=67)hurtPlayer(36,{type:'xytherion',...p});
   effect(sc,3,p.x,p.y+12,141,.55);sfx('slam');
  }
  if(G.time>=f.until){
   delete enc.fault;enc.nextFault=G.time+6.5;
  }
 }
 EDEF.xytherion={name:'Xytherion, Rift Devourer',hp:745,dmg:29,spd:106,r:32,gold:110,boss:true,moves:[]};
 EDEF.xytherion_echo={name:'Xytherion’s double',hp:45,dmg:13,spd:125,r:22,gold:0};
 const isBoss=e=>e.type==='xytherion',isEcho=e=>e.type==='xytherion_echo';
 const previousUpdate=updateEnemy;
 function beginMove(e,move,t){
  e.moveKind=move;e.state='wind';e.t=e.windTotal=t;
 }
 function echoPositions(e){
  const sc=G.scene,angle=Math.atan2(P.y-e.y,P.x-e.x);
  return [-1,1].map(s=>safe(sc,e.x+Math.cos(angle+s*1.65)*166,e.y+Math.sin(angle+s*1.65)*166,38));
 }
 function cloneBoss(e){
  for(const at of echoPositions(e)){
   if(enemies.filter(x=>isEcho(x)&&!x.dead).length>=3)break;
   spawnEnemy('xytherion_echo',at.x,at.y);
   effect(G.scene,4,at.x,at.y+14,94,.86);
  }
 }
 function release(e,distance){
  const sc=G.scene;
  if(e.moveKind==='blink'){
   effect(sc,2,e.x,e.y+20,140,.58);
   Object.assign(e,e.blinkTo);delete e.blinkTo;
   effect(sc,2,e.x,e.y+20,140,.58);sfx('orb');return;
  }
  if(e.moveKind==='echo'){cloneBoss(e);sfx('orb');return}
  if(e.moveKind==='volley'){
   const n=e.riftPhase>0?7:5;
   for(let i=0;i<n;i++){
    const a=e.face+(i-(n-1)/2)*.22;
    projs.push({x:e.x,y:e.y-24,vx:Math.cos(a)*245,vy:Math.sin(a)*245,r:8,dmg:e.dmg*.64,
     from:'e',life:2.9,kind:'orb',col:'#b185e4',sourceType:e.type});
   }
   effect(sc,0,e.x,e.y+11,125,.45);sfx('orb');return;
  }
  const angle=Math.atan2(P.y-e.y,P.x-e.x),reach=e.r+P.r+(isBoss(e)?36:16);
  if(distance<reach&&Math.abs(angDiff(e.face,angle))<1.3)hurtPlayer(e.dmg,e);
  if(isBoss(e)){effect(sc,3,e.x+Math.cos(e.face)*27,e.y+Math.sin(e.face)*27+12,106,.55);sfx('slam')}
 }
 updateEnemy=function(e,dt){
  if(!isBoss(e)&&!isEcho(e))return previousUpdate.apply(this,arguments);
  const boss=isBoss(e),sc=G.scene,dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);
  e.anim+=dt;e.t-=dt;e.flash-=dt;e.moving=false;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead)return}
  }
  if(boss&&e.state==='move'){
   const phase=e.hp<e.maxHp*.33?2:e.hp<e.maxHp*.67?1:0;
   if(phase>(e.riftPhase??0)){
    e.riftPhase=phase;beginMove(e,'echo',.85);
    effect(sc,4,e.x,e.y+19,142,.85);
    banner('Xytherion divides','Watch for the doubles as the rift opens.',2.1);
   }
  }
  if(e.state==='move'){
   e.face=a;e.cd-=dt;
   const sequence=boss?['strike','volley','blink','strike',e.riftPhase?'echo':'volley']:['strike'];
   const move=sequence[e.mi%sequence.length],reach=move==='strike'?(boss?84:53):move==='volley'?345:480;
   if(d>reach-12){
    const heading=e.hw?a+e.side*Math.PI*.57:a;
    step(e,Math.cos(heading),Math.sin(heading),e.spd,dt);
   }
   if(d<reach&&e.cd<=0){
    e.mi++;beginMove(e,move,boss ? .78 : .48);
    if(move==='blink'){
     const angle=a+e.side*1.23;
     e.blinkTo=safe(sc,P.x+Math.cos(angle)*118,P.y+Math.sin(angle)*118,39);
     effect(sc,2,e.blinkTo.x,e.blinkTo.y+16,105,e.windTotal);
    }
   }
  }else if(e.state==='wind'&&e.t<=0){
   release(e,d);e.state='rec';e.t=boss ? .68 : .43;e.cd=boss?1.26:.83;
  }else if(e.state!=='wind'&&e.t<=0)e.state='move';
  e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=Math.max(0,1-dt*9);e.ky*=Math.max(0,1-dt*9);
  collideRects(e,sc.walls);
 };
 const previousDraw=drawEnemy;
 drawEnemy=function(e){
  if(e.dead||!isBoss(e)&&!isEcho(e))return previousDraw.apply(this,arguments);
  const ghost=isEcho(e),dir=heroDir(e.face);
  let action='walk',index=dir*3+(e.moving?[1,0,2,0][Math.floor(e.anim*6)%4]:0);
  if(e.state==='wind'||e.state==='rec'){
   action=e.moveKind==='strike'?'attack':'skill';
   const t=1-clamp(e.t/(e.windTotal||1),0,1);
   index=(dir===3||dir===1?4:0)+(e.state==='rec'?3:Math.min(2,Math.floor(t*3)));
  }
  cx.save();
  if(ghost)cx.globalAlpha=.48+Math.sin(G.time*6+e.id)*.09;
  if(e.flash>0)cx.filter='brightness(1.4)';
  const drawn=sprite('boss_xytherion_'+action,index,e.x,e.y,ghost?103:178,true);cx.restore();
  if(!drawn)return previousDraw.apply(this,arguments);
 };
 const previousKill=killEnemy;
 killEnemy=function(e,silent){
  const sc=G.scene,real=!e.dead&&!silent&&RUN?.astra;
  if(real&&sc.id==='rift-hunt'&&Number.isInteger(e.riftCamp)){
   const i=e.riftCamp;kills()[i]=Math.min(quotas[i],kills()[i]+1);save();
  }
  if(!e.dead&&isEcho(e)){
   effect(sc,4,e.x,e.y+12,104,.56);
   return previousKill(e,true);
  }
  if(real&&isBoss(e)&&sc.id==='xytherion'){
   const start=G.time,until=start+1.02,at={x:e.x,y:e.y};
   const art={y:at.y,draw(){
    if(G.time<until)sprite('boss_xytherion_death',Math.min(5,Math.floor((G.time-start)*6)),at.x,at.y,178,true);
   }};
   sc.props.push(art);(sc.astraDeaths??=[]).push({prop:art,until});
   sc.enc.xy='won';delete sc.enc.fault;
   for(const clone of enemies.filter(o=>isEcho(o)&&!o.dead))killEnemy(clone,true);
   projs=projs.filter(p=>p.from!=='e');
   const result=previousKill(e,state().xyDefeated);
   banner('Xytherion defeated','Recover the Heart of the Void at the far dais.',3);save();
   return result;
  }
  return previousKill.apply(this,arguments);
 };
 function bagItems(){
  const cards=pieces().flatMap((owned,i)=>owned?[{id:'astra-atlas-fragment-'+i,group:'quest',name:'Lost Atlas · '+atlasNames[i],
   description:'Part of Vey’s Atlas of the Lost Stars.',qty:1,html:ASTRA_ART.icon('map_astral',i,'bag-item-icon')}]:[]);
  const d=state();
  if(pieces().every(Boolean))cards.push({id:'astra-atlas',group:'quest',name:'Atlas of the Lost Stars',
   description:'Reassembled by Vey. It marks the Forgotten Astral Chamber.',qty:1,html:ASTRA_ART.icon('map_astral',3,'bag-item-icon')});
  if(d.voidHeart)cards.push({id:'astra-void-heart',group:'quest',name:'Heart of the Void',
   description:'Xytherion’s imprint. Lysa can use it to commission the Riftcleaver.',qty:1,html:ASTRA_ART.icon('trophy_heart_void',0,'bag-item-icon')});
  if(d.starglass)cards.push({id:'astra-starglass',group:'supplies',name:'Star-glass',qty:d.starglass,
   description:'Collected in the Forgotten Astral Chamber for Lysa’s Starwoven commission.',html:ASTRA_ART.icon('astra2_props',7,'bag-item-icon')});
  return cards;
 }
 return {has,build,tick,riftMenu,atlasMenu,state,bagItems};
})();
