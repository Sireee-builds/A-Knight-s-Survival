/* Starfall Frontier routes, quest state and Astravale’s chapter interactions. */
const ASTRA_CAMPAIGN=(()=>{
 const A=ASTRAVALE,{CELL,point}=ASTRA_MAPS,{story,byId}=ASTRA_CHAPTER_MAPS;
 const {prop,sprite,frame}=ASTRA_ART;
 const state=n=>(A.D().progress??={})[n]??={};
 const complete=n=>n===31?!!A.D().complete:!!A.D().progress?.[n]?.complete;
 const current=()=>story.find(ch=>!complete(ch.n));
 const has=id=>byId.has(id);
 const routeChecks={
  32:[s=>s.lore?.[0]&&s.lore?.[1],'Copy Ilse’s chapel rubbing and Brannoc’s bell pattern in the Four Lenses briefing.'],
  36:[s=>s.repaired,'Ask Lysa to fit the repaired lens in the Clock of Stars briefing.'],
  37:[s=>[0,1,2].every(i=>s.correspondents?.[i]),'Review Ilse’s, Old Moss’s, and Orin’s notes in the Silent Map briefing.'],
  38:[s=>s.signal,'Read Ivo’s dispatch in the Shattered Gate briefing.']
 };
 function prerequisite(n){
  const check=routeChecks[n];
  return check&&!check[0](state(n))?check[1]:null;
 }
 function entryMap(n){
  return byId.get(n===38&&state(n).won?.['38']&&!complete(n)?'38-rift':String(n));
 }
 function passageName(id,n){
  return ({32:'Observatory lens desk',33:id==='33-anchor'?'Pilgrim anchor sigil':'Next terrace',34:'Sealed atlas',35:'Pact seal',36:'Starclock atlas',
   37:id==='37-history'?'Unwritten record':'Sera’s reading desk',38:id==='38'?'Astravale waygate':'Secured anchor',
   39:'Mirrorfold exit',40:'Star Fragment'})[n];
 }
 function routeGuide(n){
  const active=byId.get(RUN?.astra);
  if(active?.n!==n||G.scene?.id!==active.id){
   const missing=prerequisite(n);
   return {objective:missing??'Set out for '+entryMap(n).place+' from the Grand Observatory.'};
  }
  const sc=G.scene,s=state(n),id=active.id,at=active.place;
  let objective;
  if(active.orvane&&!isWon(sc))objective=sc.enc.wave?'Defeat High Zealot Orvane.':'Challenge High Zealot Orvane.';
  else if(active.archive&&!isWon(sc))objective=sc.enc.wave?'Defeat The Unwritten.':'Challenge The Unwritten.';
  else if(n===40&&sc.enc.wave)objective=sc.enc.pylons?.every(Boolean)?'Defeat the Star Warden.':'Relight the two dimmed star lenses.';
  else if(sc.enc.wave)objective=sc.enc.anchor?'Protect the rift anchor and clear the enemies.':'Defeat the guardians.';
  else if(n===33&&id!=='33-anchor'&&!s.anchors?.[id])objective='Set the Pilgrim anchor on this terrace.';
  else if(alignments[n]&&!s.aligned)objective=({32:'Turn the four lenses to match the briefing notes.',34:'Align the three mirrors and use the timed bridge.',36:'Set the three Starclock dials with Lysa’s lens.'})[n];
  else if(n===35&&!s.pact)objective='Speak to Starguard Elian at the Pact Terrace.';
  else if(n===37&&id==='37'&&![0,1,2].every(i=>s.notes?.[i]))objective='Copy the three original inscriptions, then meet Sera.';
  else if(n===38&&!isWon(sc))objective='Interact with the Rift anchor to begin the defense.';
  else if(n===39&&![0,1,2].every(i=>s.keys?.[i]))objective='Use the echo mirrors to recover the Shrine, Kiln, and Levee keys.';
  else if(n===40&&!isWon(sc)&&!sc.enc.pylons?.every(Boolean))objective='Align the four star lenses around the dome.';
  else if(n===40&&!isWon(sc))objective='Challenge the Star Warden at the Star Fragment.';
  else objective='Check '+passageName(id,n)+' to continue.';
  return {place:at,objective};
 }
 const note=(title,line)=>{save();sfx('relic');banner(title,line,2.8)};
 const rewards={
  32:'Aligned lens',33:'Pilgrim anchor sigil',34:'Cavern atlas',35:'Skybound Pact',
  36:'Starclock atlas',37:'Silent Map',38:'Twin anchor sigil',40:'Star Fragment III'
 };
 const echoes=['Shrine Key','Kiln Key','Levee Key'];
 const outerLore=[
  ['chapel','Chapel rubbing','The lenses follow the pilgrimage from the lower road to the western, upper and eastern terraces. The arrows start from north.'],
  ['forge','Bell pattern','Brannoc numbered his tuning forks clockwise from north. The four marks he etched read 3, 1, 4, 2.']
 ];
 const archiveNotes=['First Light inscription','Emberwake kiln rubbing','Silverwake tide chart'];
 const alignments={
  32:{settings:['North','East','South','West'],expected:[2,0,3,1],names:['Lower lens','Western lens','Upper lens','Eastern lens'],
   hint:'Brannoc’s marks are 3 · 1 · 4 · 2, counting clockwise from north. Follow the four lenses in path order.'},
  34:{settings:['Entry','Gallery','Vault'],expected:[1,0,2],names:['Western mirror','Eastern mirror','Central mirror'],
   hint:'Turn the western mirror to the Gallery, the eastern mirror to the Entry, and the central mirror to the Vault.'},
  36:{settings:['Dawn','Zenith','Dusk','Midnight'],expected:[3,0,2],names:['Moon dial','Sun dial','Horizon dial'],
   hint:'Lysa marked the moon at Midnight, the sun at Dawn, and the horizon at Dusk.'}
 };
 const trials={
  '32':['lens_guardian','astral_sentry','lens_guardian','star_scavenger'],
  '33-anchor':['high_zealot_orvane'],
  '34':['astral_sentry','prism_golem','crystal_matron','prism_golem'],
  '35':['gate_zealot','gravity_wisp','gate_zealot','gravity_wisp','astral_sentry'],
  '36':['constellation_spirit','constellation_spirit','clockwork_knight','clockwork_knight','meteor_mite'],
  '37':['archive_phantom','archive_phantom','lens_guardian','astral_sentry','archive_phantom'],
  '37-history':['unwritten'],
  '39':['echo_thief','void_hound','archive_phantom','astral_sentry','echo_thief','void_hound'],
  '40':['star_warden']
 };
 const defenses={
  '38':[
   ['rift_beast','astral_sentry','rift_beast','void_hound'],
   ['rift_beast','void_hound','gravity_wisp','rift_beast','gate_zealot']
  ],
  '38-rift':[
   ['rift_beast','gravity_wisp','rift_beast','void_hound','astral_sentry'],
   ['orvane_rift_touched','rift_beast','gate_zealot','void_hound','rift_beast','gravity_wisp']
  ]
 };
 const elites=new Set(['crystal_matron','orvane_rift_touched']);
 const sidePatrols={
  '33':{at:[4.7,13.85],foes:[['astral_sentry',4.55,13.5],['star_scavenger',6.4,13.55]]},
  '33-span':{at:[13,10.36],foes:[['gate_zealot',12.65,10.52],['void_hound',14.2,10.65],['lens_guardian',13.6,11.65]]},
  '40':{at:[9.3,14.2],foes:[['astral_sentry',10,13.45],['clockwork_knight',11.3,14.7],['void_hound',10.6,15.4]]}
 };
 const returnHome=()=>A.backFromMeteor(ASTRA_MAPS.hub.sites.observatoryReturn);
 function menu(){
  if(!A.D().complete){A.cael();return}
  const ch=current(),finished=story.filter(c=>complete(c.n));
  const choices=[];
  if(ch)choices.push({label:'Chapter '+ch.n+' · '+ch.title,fn:()=>brief(ch.n)});
  if(finished.length)choices.push({label:'Revisit a chapter',fn:()=>A.speak('vey','Past expeditions','Choose a route to explore again.',
   finished.map(c=>({label:c.title,fn:()=>brief(c.n)})))});
  choices.push({label:'Astravale activities',fn:ASTRA_EVENTS.activities});
  choices.push({label:'Revisit the Meteor Plain',fn:A.startMeteor});
  A.speak('cael','Grand Observatory',ch?ch.goal:
   'The Star Fragment is safe. The White Stair points towards Aurelhaven.',choices);
 }
 function record(name,line,get,set){
  if(!get()){set();note(name,'Copied into the expedition journal.')}
  A.speak('',name,line);
 }
 function brief(n){
  const ch=byId.get(String(n)),s=state(n),choices=[];
  if(n===32&&prerequisite(n)){
   for(const [i,[,name,line]] of outerLore.entries()){
    choices.push({label:(s.lore?.[i]?'Read ':'Copy ')+name,fn:()=>record(name,line,()=>s.lore?.[i],()=>{(s.lore??=[false,false])[i]=true})});
   }
  }
  if(n===36&&!s.repaired)choices.push({label:'Ask Lysa to fit the repaired lens',fn:repairLens});
  if(n===37)choices.push({label:'Review the correspondents’ notes',fn:archiveBrief});
  if(n===32&&prerequisite(n))
   choices.push({label:'Visit Ilse and Brannoc in Thornwick',fn:()=>transition(()=>enterVillage('gate'))});
  if(n===38&&!s.signal)choices.push({label:'Read Ivo’s dispatch',fn:readSignal});
  const entry=entryMap(n);
  choices.push({label:(complete(n)?'Revisit ':'Travel to ')+entry.place,disabled:!!prerequisite(n),fn:()=>start(entry.id)});
  choices.push({label:'Back to chapter routes',fn:menu});
  A.speak(n===33?'vey':n===36?'lysa':n===35||n===38?'elian':'cael',ch.title,ch.goal,choices);
 }
 function repairLens(){
  const s=state(36);if(!s.repaired){s.repaired=true;note('Repaired lens','The Astral Desert’s clock can now read your lens.')}
  A.speak('lysa','Lysa the Crystalwright',alignments[36].hint,[{label:'Show the route',fn:()=>brief(36)}]);
 }
 function readSignal(){
  state(38).signal=true;save();
  A.speak('elian','Ivo’s dispatch','The same breach threatens both anchors. Shore up Thornwick first, then take the marked waygate to Astravale.',
   [{label:'Show the route',fn:()=>brief(38)}]);
 }
 function archiveBrief(){
  A.speak('vey','Correspondents’ notes',
   'Ilse recognized the chapel script. Old Moss saw the same marks at the Moonwell. Orin can set the inscriptions into a lens frame. Collect their notes, or use the copies left by earlier expeditions.',
   [
    {label:'Use Ilse’s chapel rubbing',disabled:!state(32).lore?.[0],fn:()=>archiveCorrespondence(0)},
    {label:'Use Old Moss’s recorded symbols',disabled:!REEDHAVEN.D().moonInscription&&!SAVE.tw?.sos?.cleansed,
     fn:()=>archiveCorrespondence(1)},
    {label:'Use Orin’s kiln measurements',disabled:!ASHENHOLD.state(17).complete,fn:()=>archiveCorrespondence(2)},
    {label:'Show the route',fn:()=>brief(37)}
   ]);
 }
 function archiveCorrespondence(i){
  const s=state(37),notes=s.correspondents??=[false,false,false];
  notes[i]=true;save();
  const people=['Sister Ilse','Old Moss','Orin'];
  const lines=['These are the same star marks we recorded in the chapel. The map reads from east to west.',
   'The Moonwell made the missing symbols visible. Start where the roots cross.',
   'I fitted a frame that will hold the two copies in alignment. Vey can assemble the map now.'];
  const choices=G.scene?.type==='astra'?[{label:'Back to the notes',fn:archiveBrief}]:[];
  A.speak(i===2?'orin':'',people[i],lines[i],choices);
 }
 function start(id){
  const map=byId.get(id);
  if(!map||!A.unlocked()||!DEV_MODE_ACTIVE&&!complete(map.n-1)||RUN||G.fadeDir)return;
  const s=state(map.n);
  if(prerequisite(map.n))return;
  transition(()=>{
   s.entered=true;
   RUN={act:1,room:0,astra:id,gold:0,shards:0,kills:0,list:[],bc:{},t:0};
   SUPPLIES.begin();A.present(build(id),undefined,true);
   banner(map.place,map.goal,3.4);
  });
 }
 function stepTo(id){
  if(G.fadeDir||!RUN?.astra)return;
  transition(()=>{
   RUN.astra=id;
   A.present(build(id));
   banner(byId.get(id).place,byId.get(id).goal,2.9);
  });
 }
 function isWon(sc){return !!state(sc.map.n).won?.[sc.id]}
 function finish(sc){
  const n=sc.map.n,s=state(n);
  if(!s.complete){
   s.complete=true;SAVE.gold+=190+n*5;SAVE.shards+=n>=38?5:3;
   EQUIPMENT.gainXp(2100+(n-32)*390);
   note(sc.map.title,n===40?'The White Stair is marked on your chart.':(rewards[n]??'The Levee Key')+' recorded in the journal.');
  }
  returnHome();
 }
 function floorPosition(sc,at){
  const origin=point(at),tile=sc.map.grid[Math.round(at[1])]?.[Math.round(at[0])];
  if(tile&&tile!==' '&&tile!=='#'&&!pointInWalls(origin.x,origin.y))return origin;
  const candidates=[];
  for(let k=0;k<sc.map.grid.length;k++)for(let j=0;j<sc.map.grid[k].length;j++){
   if(!'.='.includes(sc.map.grid[k][j]))continue;
   const p=point([j,k]);candidates.push({...p,d:Math.hypot(p.x-origin.x,p.y-origin.y)});
  }
  return candidates.sort((a,b)=>a.d-b.d).find(p=>!pointInWalls(p.x,p.y))??point(sc.map.entry);
 }
 function warp(sc,at){
  if(sc.enc.echoFight!==undefined){
   note('The mirror holds','Defeat the guardians before crossing.');return;
  }
  const target=floorPosition(sc,[at[0],at[1]+.41]);
  Object.assign(P,{x:target.x,y:target.y,vx:0,vy:0,dodgeT:0,atkT:0});
  ASTRA_ART.effect(sc,2,P.x,P.y+16,86);snapCamera();sfx('door');save();
 }
 function portal(sc,at,name,fn,width=93){
  ASTRA_ART.portal(sc,[at[0],at[1]-.23],width);
  A.interact(sc,at,'Use',name,fn,66);
 }
 function place(sc,at,name,fn,label='Inspect',range=69){
  A.interact(sc,[at[0],at[1]+.28],label,name,fn,range);
 }
 function fx(sc,at,active,w=69){
  const p=point(at);
  sc.props.push({y:p.y-.01,draw(){
   if(active()&&inView(p.x,p.y,w))sprite('fx_astra',frame(7)%4,p.x,p.y,w,true);
  }});
 }
 function attack(sc,waves=1){
  if(sc.enc.wave||isWon(sc))return;
  const map=sc.map;
  if(map.wardenChallenge)for(const foe of enemies)if(foe.astraPatrol&&!foe.dead)killEnemy(foe,true);
  sc.enc.wave={index:0,total:waves};
  if(waves>1)sc.enc.anchor={...point(map.fixtures[0].slice(1,3)),hp:150,max:150,r:21};
  nextWave(sc);
 }
 function nextWave(sc){
  const {map,enc}=sc,wave=enc.wave;
  const types=defenses[sc.id]?.[wave.index]??trials[sc.id];
  wave.index++;delete wave.nextAt;
  if(map.orvane){
   wave.orvane=true;
   enc.orvaneKit??={potions:SAVE.potions,ward:SAVE.ward};
  }
  if(map.archive)ASTRA_UNWRITTEN.begin(sc);
  if(map.wardenChallenge)enc.wardenKit??={potions:SAVE.potions,ward:SAVE.ward};
  const origin=map.arena??[map.exit[0]-.8,map.exit[1]+1.45];
  const pattern=map.spawn??[[-1.11,-.55],[1.11,-.5],[-.9,1.12],[.92,1.07]];
  const positions=map.spawn?pattern:pattern.map(([x,y])=>[origin[0]+x,origin[1]+y]);
  for(const [i,type] of types.entries()){
   const at=type==='star_warden'||map.orvane||map.archive?origin:positions[i];
   const p=floorPosition(sc,at);
   const foe=spawnEnemy(type,p.x,p.y);
   if(elites.has(type))Object.assign(foe,{elite:true,nameplate:true,name:EDEF[type].name});
   if(type==='archive_phantom')ASTRA_ART.effect(sc,4,p.x,p.y+12,95,.71);
  }
  const objective=map.archive?'“No one wrote you down.”':map.orvane?'Defeat High Zealot Orvane.':
   enc.matronCrystals?.some(crystal=>!crystal.broken)?'Shatter the feeding crystals to stop the Matron’s healing.':
   'Defeat the guardians to open the route.';
  banner(enc.anchor?'Anchor defense':map.place,enc.anchor?'Wave '+wave.index+' of '+wave.total:objective,2.1);
  save();
 }
 function afterFight(sc){
  const s=state(sc.map.n);
  (s.won??={})[sc.id]=true;
  if(sc.map.orvane&&sc.enc.spanBroken)s.orvaneBroken=true;
  delete sc.enc.wave;delete sc.enc.anchor;
  for(const p of picks)p.mag=true;
  if(sc.map.archive){note('The Unwritten defeated','“…then let it be written.”');return;}
  note('Passage secured',sc.map.orvane?'Recover the Pilgrim anchor sigil.':
   sc.id==='38'?'Use the waygate to reach Astravale’s anchor.':'Check the marked passage to continue.');
 }
 function requireFight(sc){
  if(isWon(sc))return true;
  if(!sc.enc.wave)attack(sc,sc.map.n===38?2:1);
  else A.speak('',sc.map.place,'Clear the current encounter to proceed.');
  return false;
 }
 function coreClue(sc,text){A.speak(sc.map.n===36?'lysa':'cael',sc.map.title,text)}
 function mountAlignment(sc){
  const map=sc.map,{settings,expected,names,hint}=alignments[map.n],s=state(map.n);
  const aligned=()=>s.aligned||false;
  for(const [i,[,x,y,w]] of map.fixtures.entries()){
   const at=[x,y],value=()=>s.dials?.[i]??0;
   const read=()=>aligned()?expected[i]:value();
   const sheet=map.n===36?map.art+'_props':'astra_lens_states';
   prop(sc,sheet,()=>map.n===36?0:aligned()||read()!==0?1:0,at,w);
   const p=point(at);
   sc.props.push({y:p.y+1,draw(){
    if(inView(p.x,p.y,90)&&Math.hypot(P.x-p.x,P.y-p.y)<198)
     label((i+1)+' · '+settings[read()],p.x,p.y-w*.88,'#f0dab6',true);
   }});
   place(sc,at,names[i],()=>{
    if(aligned())return coreClue(sc,names[i]+' holds at '+settings[read()]+'.');
    if(i===1&&map.dialAmbush&&!s.dialAmbushCleared){
     if(sc.enc.dialAmbush)return;
     sc.enc.dialAmbush=true;
     for(const [type,x,y] of map.dialAmbush){
      const p=floorPosition(sc,[x,y]);spawnEnemy(type,p.x,p.y);
     }
     return note('Sun Dial ambush','Drive off the glass vipers to turn the dial.');
    }
    A.speak(map.n===36?'lysa':'cael',names[i],'Currently facing '+settings[value()]+'. '+hint,
     settings.map((name,k)=>({label:'Set to '+name,disabled:k===value(),fn:()=>{
      (s.dials??=Array(names.length).fill(0))[i]=k;
      if(expected.every((v,j)=>s.dials[j]===v)){
       s.aligned=true;note('Alignment correct',map.n===34?'The bridge controls now respond.':'The passage unlocks.');
      }else{save();sfx('door')}
     }})));
   },'Turn');
  }
  const check=[map.entry[0]-.87,map.entry[1]-.05];
  prop(sc,'astra_boards',0,check,65);
  place(sc,check,'Alignment notes',()=>coreClue(sc,hint),'Read');
 }
 function bridge(sc){
  const {map}=sc,[a,b,c,d]=map.gate;
  fitMirrorBeams(sc);
  const wall={x:a*CELL,y:b*CELL,w:(c-a+1)*CELL,h:(d-b+1)*CELL};
  sc.astraGate=wall;sc.walls.push(wall);
  for(const at of [map.controls,[14.5,7.15]]){
   prop(sc,'crystalcave_props',0,at,67);
   place(sc,at,'Bridge lever',()=>{
    if(!state(34).aligned)return coreClue(sc,alignments[34].hint);
    sc.enc.bridgeUntil=G.time+10;syncGate(sc);sfx('door');save();
    const p=point(at);ASTRA_ART.effect(sc,3,p.x,p.y+12,84);
    banner('Crystal bridge','Cross before the starlight fades.',2);
   },'Pull');
  }
  sc.props.push({y:wall.y-1,draw(){
   if((sc.enc.bridgeUntil??0)>G.time){
    for(let x=wall.x;x<wall.x+wall.w;x+=CELL)
     ASTRA_ART.cell('crystalcave_tiles',1,cx,x,wall.y,CELL,wall.h);
   }
  }});
 }
 function mountMatronCrystals(sc){
  const crystals=()=>sc.enc.matronCrystals??=sc.map.matronCrystals.map(()=>({broken:false}));
  crystals();
  sc.matronPrompts=sc.map.matronCrystals.map((at,i)=>{
   const p=point(at);
   prop(sc,()=>crystals()[i].broken?null:'crystalcave_props',3,at,69);
   place(sc,at,'Feeding crystal',()=>{
    const crystal=crystals()[i];
    if(crystal.broken)return;
    crystal.broken=true;ASTRA_ART.effect(sc,3,p.x,p.y+8,82);sfx('slam');
    sc.inter=sc.inter.filter(it=>it!==sc.matronPrompts[i]);save();
   },'Shatter');
   return sc.inter.at(-1);
  });
 }
 function fitMirrorBeams(sc){
  const s=state(34),{expected}=alignments[34];
  const fixtures=sc.map.fixtures.map(([,x,y])=>point([x,y]));
  const receivers=[point([10.28,11.87]),point([20.4,11.87]),point([14.5,10.38])];
  sc.props.push({y:-1,draw(){
   cx.save();cx.lineCap='square';
   for(const [i,p] of fixtures.entries()){
    if(s.dials?.[i]!==expected[i])continue;
    const end=receivers[i];
    if(!inView(p.x,p.y,450))continue;
    cx.beginPath();cx.moveTo(p.x,p.y-28);cx.lineTo(end.x,end.y-3);
    cx.strokeStyle='#bb96dc58';cx.lineWidth=8;cx.stroke();
    cx.strokeStyle=i===2?'#cbedd9c8':'#e5c7f1b0';cx.lineWidth=2;cx.stroke();
   }
   cx.restore();
  }});
 }
 function syncGate(sc){
  if(!sc.astraGate)return;
  const wall=sc.astraGate,{bridgeUntil}=sc.enc;
  const opened=(bridgeUntil??0)>G.time;
  if(opened&&sc.walls.includes(wall))sc.walls=sc.walls.filter(w=>w!==wall);
  if(!opened&&!sc.walls.includes(wall))sc.walls.push(wall);
 }
 function grantEcho(i){
  const s=state(39),keys=s.keys??=[false,false,false];
  keys[i]=true;
  note(echoes[i],keys.every(Boolean)?'The central mirror opens.':'Return to the first terrace and follow another mirror.');
 }
 function pickEcho(sc,i){
  if(state(39).keys?.[i])return A.speak('vey',echoes[i],'You already recovered this key.');
  if(sc.enc.echoFight!==undefined)return;
  sc.enc.echoFight=i;
  for(const [type,x,y] of sc.map.echoGuards[i]){
   const p=floorPosition(sc,[x,y]);spawnEnemy(type,p.x,p.y);
  }
  note(echoes[i],'Defeat the guardians to recover this key.');
 }
 function negotiate(sc){
  const s=state(35);
  if(s.pact){
   if(isWon(sc))return A.speak('elian','Starguard Elian','Both sides signed. The seal is waiting at the north crossing.');
   return requireFight(sc);
  }
  A.speak('elian','Starguard Elian','The Observatory wants the old rites protected. The Starguard wants every road kept open. What will you ask them to promise?',[
   {label:'Share watch duty with the scholars',fn:()=>signPact(sc,'shared watch')},
   {label:'Give the Starguard charge of the crossings',fn:()=>signPact(sc,'starguard crossings')}
  ]);
 }
 function signPact(sc,term){
  state(35).pact=term;save();attack(sc);
 }
 function fitPylon(sc,i,at,w){
  const lit=()=>!!(sc.enc.pylons?.[i]);
  prop(sc,'astra_lens_states',()=>lit()?1:0,at,w);
  ASTRA_ART.lensGlow(sc,at,w,lit);
  place(sc,at,'Star lens '+(i+1),()=>{
   if(lit()){
    if(sc.enc.pylons.every(Boolean)&&!sc.enc.wave&&!isWon(sc))endRoute(sc);
    return;
   }
   (sc.enc.pylons??=[false,false,false,false])[i]=true;
   const count=sc.enc.pylons.filter(Boolean).length;
   note('Star lens aligned',count===4?'The Warden’s ward is down.':count+' of 4 lenses aligned.');
   if(count===4&&!sc.enc.wave&&!isWon(sc))A.speak('star_warden','Star Warden',
    'You have restored my sight, but the Star Fragment answers to no pilgrim who cannot stand against its light.',[
     {label:'Challenge the Star Warden',fn:()=>attack(sc)}
    ]);
  },'Align',78);
 }
 function endRoute(sc){
  const {map,id}=sc,s=state(map.n);
  if(sc.enc.dialAmbush)return A.speak('','Sun dial','Clear the glass vipers before continuing.');
  if(id==='33'||id==='33-span'){
   if(!s.anchors?.[id])return A.speak('vey','Pilgrim waygate','Set the nearby anchor pin to reconnect the next terrace.');
   return stepTo(id==='33'?'33-span':'33-anchor');
  }
  if(alignments[map.n]&&!s.aligned)return coreClue(sc,alignments[map.n].hint);
  if(map.n===35&&!s.pact)return A.speak('elian','Skybound Pact','Speak to Elian at the terrace before taking the seal.');
  if(map.n===37&&!s.notes?.every(Boolean))return A.speak('vey','Silent Map','Find all three original inscriptions before meeting Sera.');
  if(map.n===39&&!s.keys?.every(Boolean))return A.speak('vey','Mirrorfold','Retrieve the three keys from their echoes first.');
  if(map.n===40&&!sc.enc.pylons?.every(Boolean)&&!isWon(sc))return A.speak('star_warden','Star Warden','Align the four star lenses around the dome.');
  if(!requireFight(sc))return;
  if(id==='38')return stepTo('38-rift');
  if(id==='37')return A.speak('sera','Steward Sera',
   'Vey’s map reveals a chamber built before the kingdoms separated. The inscriptions say Vaeltharion once kept their records. Come see what he struck from the archive.',[
    {label:'Enter the Unwritten Chamber',fn:()=>stepTo('37-history')}
   ]);
  if(id==='37-history'&&!s.sera)return A.speak('sera','Steward Sera',
   'Vaeltharion was a keeper before he was a judge. He decided the curse had spoiled whole kingdoms, and began erasing their names. The Silent Map is the record he missed.',[
    {label:'Record Sera’s reading',fn:()=>{s.sera=true;finish(sc)}}
   ]);
  if(id==='40'&&!s.witness)return A.speak('elian','Starguard Elian',
   'I saw the ward fall. The White Stair has opened, and this Star Fragment will keep the way visible. Vaeltharion plans to erase every kingdom he calls corrupted.',[
    {label:'Take the Star Fragment',fn:()=>{s.witness=true;finish(sc)}}
   ]);
  finish(sc);
 }
 function mountPortals(sc){
  const {map}=sc;
  for(const [i,[ax,ay,bx,by]] of (map.pairs??[]).entries()){
   const a=[ax,ay],b=[bx,by],name=(map.n===39?'Echo mirror ':'Paired waygate ')+(i+1);
   portal(sc,a,name,()=>{
    if(map.n===39&&i===3&&!state(39).keys?.every(Boolean))
     return A.speak('vey','Central mirror','Recover the Shrine, Kiln and Levee keys first.');
    warp(sc,b);
   });
   portal(sc,b,name+' · return',()=>warp(sc,a));
  }
 }
 function mountFixtures(sc){
  const {map,id}=sc,s=state(map.n);
  if(alignments[map.n])mountAlignment(sc);
  if(map.n===34){bridge(sc);if(!isWon(sc))mountMatronCrystals(sc);}
  if(map.n===35){
   const [index,x,y,w]=map.fixtures[0];
   prop(sc,'astra_armillary_states',index,[x,y],w);
   A.actor(sc,'elian','Starguard Elian',[x+.82,y+.84],()=>negotiate(sc));
  }
  if(map.n!==33&&map.n!==37&&map.n!==38&&map.n!==39&&map.n!==40)return;
  for(const [i,[index,x,y,w]] of map.fixtures.entries()){
   const at=[x,y];
   if(map.n===40){fitPylon(sc,i,at,w);continue}
   prop(sc,map.art+'_props',index,at,w);
   if(map.n===33){
    place(sc,at,'Pilgrim anchor',()=>{
     if((s.anchors??={})[id])return A.speak('vey','Pilgrim anchor','The far terrace is linked.');
     s.anchors[id]=true;note('Anchor set','The next crossing is stable.');
    },'Set');
   }
   if(map.n===37){
    place(sc,at,archiveNotes[i],()=>{
     const next=s.notes??=[false,false,false];
     record(archiveNotes[i],['The chapel inscription marks the road’s beginning.',
      'Orin traced the same star in the records of the Emberwake kilns.',
      'The tide chart places the final star at the point where the rivers meet.'][i],()=>next[i],()=>{next[i]=true});
    },'Copy');
   }
   if(map.n===38){
    place(sc,at,'Rift anchor',()=>{
     if(isWon(sc))return A.speak('elian','Rift anchor','The anchor is steady. Take the waygate onward.');
     if(!sc.enc.wave)attack(sc,2);
    },'Defend');
    const p=point(at);
    sc.props.push({y:p.y+.1,draw(){
     const anchor=sc.enc.anchor;
     if(anchor&&inView(p.x,p.y,120)){
      cx.fillStyle='#201626';cx.fillRect(p.x-39,p.y-w*.78,78,8);
      cx.fillStyle=anchor.hp<45?'#df7a64':'#8ac9c4';
      cx.fillRect(p.x-37,p.y-w*.78+2,74*anchor.hp/anchor.max,4);
      if(anchor.flashUntil>G.time)sprite('fx_astra',Math.min(3,Math.floor((anchor.flashUntil-G.time)*15)),p.x,p.y,70,true);
     }
    }});
   }
   if(map.n===39){
    const obtained=()=>!!s.keys?.[i];
    const p=point([x,y-.32]);
    sc.props.push({y:p.y,draw(){if(!obtained()&&inView(p.x,p.y,70))sprite('items_keys_astra',4+i,p.x,p.y,45,true)}});
    place(sc,at,echoes[i],()=>pickEcho(sc,i),'Recover');
    fx(sc,at,()=>!obtained(),58);
   }
  }
 }
 function build(id){
  const map=byId.get(id),sc=A.scene(map);
  sc.hint=map.goal;
  if(map.orvane){
   sc.orvaneWalls=sc.walls;
   if(state(33).orvaneBroken){sc.enc.spanBroken=true;syncOrvaneBridge(sc);}
   if(!isWon(sc)){
    place(sc,map.orvane.challenge,'High Zealot Orvane',()=>requireFight(sc),'Challenge',76);
    sc.orvaneChallenge=sc.inter.at(-1);
   }
  }
  for(const [index,x,y,w] of map.decor)
   prop(sc,map.art+'_props',index,[x,y],w);
  mountPortals(sc);
  mountFixtures(sc);
  const startAt=[map.entry[0]-1,map.entry[1]+.68];
  RETURN_SIGNS.add(sc,point([startAt[0],startAt[1]+.28]),'Astravale',returnHome,85);
  if(map.n===34)prop(sc,'crystalcave_entrance',0,[map.entry[0]+1.94,map.entry[1]+.38],157);
  if(id==='38-rift')for(const [i,x,y,w] of [[0,9.41,16.37,123],[1,10.39,12.43,105],[2,24.9,10.39,114]])
   prop(sc,'riftroad_edge_kit',i,[x,y],w);
  if(map.n===32)prop(sc,'map_astral',0,[map.entry[0]+1.2,map.entry[1]-.38],56);
  if(map.n===36)prop(sc,'map_astral',1,[map.exit[0],map.exit[1]-.61],52);
  if(map.n===37)A.actor(sc,'sera','Steward Sera',[map.exit[0]+1.1,map.exit[1]+(map.archive ? .27 : .64)],()=>endRoute(sc));
  if(id==='38')A.actor(sc,'elian','Starguard Elian',[13.12,13.63],()=>A.speak('elian','Starguard Elian','Ivo’s signal is clear. Once this anchor holds, take the waygate to Vey.'));
  if(id==='38-rift')A.actor(sc,'vey','Cartographer Vey',[17.75,12.28],()=>A.speak('vey','Cartographer Vey','I’ll keep the portal open while you protect the anchor.'));
  if(map.n===37)prop(sc,'map_astral',2,[map.exit[0]-.73,map.exit[1]-.42],56);
  if(map.n===40)prop(sc,'map_astral',3,[15.5,4.23],64);
  const exitName=passageName(id,map.n);
  if(map.n===32||map.n===34||map.n===35||map.n===36||map.n===37||map.n===40){
   prop(sc,'items_keys_astra',map.n===40?7:map.n===35?2:map.n===36?3:1,[map.exit[0],map.exit[1]-.36],map.n===40?79:62);
   place(sc,map.exit,exitName,()=>endRoute(sc),map.n===40?'Recover':'Check',80);
  }else portal(sc,map.exit,exitName,()=>endRoute(sc),109);
  if(map.n===39)fx(sc,map.exit,()=>state(39).keys?.every(Boolean),73);
  if(map.n===36){
   const spots=[[12.37,15.56],[17.64,10.1],[23.51,7.2]];
   sc.astraTraps=spots.map(point);
   for(const [i,at] of spots.entries()){
    prop(sc,'astraldesert_props',1,at,64);
    fx(sc,at,()=>!state(36).aligned&&trapActive(i),86);
   }
  }
  if(map.archive)ASTRA_UNWRITTEN.mount(sc,isWon(sc)?null:()=>requireFight(sc));
  if(map.wardenChallenge&&!isWon(sc)){
   ASTRA_STAR_WARDEN.warm();
   place(sc,map.wardenChallenge,'Star Warden',()=>endRoute(sc),'Challenge',81);
   sc.wardenChallenge=sc.inter.at(-1);
  }
  return sc;
 }
 const trapActive=i=>(G.time+i*.93)%3.3>=2.28;
 function syncOrvaneBridge(sc){
  if(!sc.map.orvane||!sc.enc.spanBroken||sc.orvaneGaps)return;
  const grid=sc.map.grid.map(row=>[...row]);
  const gaps=sc.map.orvane.rim.map(([x0,y0,x1,y1])=>{
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)grid[y][x]=' ';
   return {x:x0*CELL,y:y0*CELL,w:(x1-x0+1)*CELL,h:(y1-y0+1)*CELL};
  });
  sc.orvaneGaps=gaps;
  sc.walls=[...sc.orvaneWalls,...gaps];
  sc.map={...sc.map,grid:grid.map(row=>row.join('')),terrainKey:sc.id+'-broken'};
  sc.bg=ASTRA_ART.prepare(sc);
 }
 function tick(sc,dt){
  if(!has(sc.id))return;
  if(sc.enc.echoFight!==undefined&&!enemies.some(e=>!e.dead)){
   const i=sc.enc.echoFight;
   delete sc.enc.echoFight;grantEcho(i);
  }
  if(sc.enc.dialAmbush&&!enemies.some(e=>!e.dead)){
   delete sc.enc.dialAmbush;state(sc.map.n).dialAmbushCleared=true;
   note('Sun Dial secured','Turn the dial to continue the Starclock alignment.');
  }
  const patrol=sidePatrols[sc.id];
  if(patrol&&!sc.enc.patrol&&!sc.enc.wave&&!isWon(sc)&&dist(P,point(patrol.at))<123){
   sc.enc.patrol=true;
   for(const [type,x,y] of patrol.foes){
    const loc=floorPosition(sc,[x,y]);
    spawnEnemy(type,loc.x,loc.y).astraPatrol=true;
   }
  }
  if(sc.map.archive)ASTRA_UNWRITTEN.sync(sc);
  if(sc.orvaneChallenge&&sc.enc.wave){
   sc.inter=sc.inter.filter(it=>it!==sc.orvaneChallenge);
   if(G.prompt===sc.orvaneChallenge)G.prompt=null;
   delete sc.orvaneChallenge;
  }
  if(sc.wardenChallenge&&(sc.enc.wave||isWon(sc))){
   sc.inter=sc.inter.filter(it=>it!==sc.wardenChallenge);
   if(G.prompt===sc.wardenChallenge)G.prompt=null;
   delete sc.wardenChallenge;
  }
  if(sc.astraGate){
   if(sc.matronPrompts&&sc.enc.matronCrystals){
    const used=sc.matronPrompts.filter((prompt,i)=>sc.enc.matronCrystals[i].broken&&sc.inter.includes(prompt));
    if(used.length)sc.inter=sc.inter.filter(prompt=>!used.includes(prompt));
   }
   if(sc.enc.bridgeUntil&&inRect(P,sc.astraGate))sc.enc.bridgeUntil=Math.max(sc.enc.bridgeUntil,G.time+.24);
   syncGate(sc);
  }
  if(sc.astraTraps&&!state(36).aligned&&G.time>=(sc.enc.trapHit??0)){
   const hit=sc.astraTraps.find((p,i)=>trapActive(i)&&Math.hypot(P.x-p.x,P.y-p.y)<28);
   if(hit){sc.enc.trapHit=G.time+.9;hurtPlayer(22,hit)}
  }
  const wave=sc.enc.wave;
  if(!wave)return;
  const anchor=sc.enc.anchor;
  if(anchor?.hp<=0){
   for(const e of enemies)killEnemy(e,true);
   delete sc.enc.wave;delete sc.enc.anchor;projs=projs.filter(p=>p.from!=='e');
   banner('Anchor broken','Use the anchor to retry the defense.',2.5);save();return;
  }
  if(enemies.some(e=>!e.dead))return;
  if(sc.map.orvane&&!wave.orvane){wave.index=0;nextWave(sc);return;}
  if(sc.map.archive&&!wave.unwritten){wave.index=0;nextWave(sc);return;}
  if(wave.index>=wave.total){afterFight(sc);return}
  wave.nextAt??=G.time+1.25;
  if(G.time>=wave.nextAt)nextWave(sc);
 }
 function resetLensWard(sc,phase){
  const pair=phase===1?[1,3]:[0,2];
  sc.enc.pylons??=[true,true,true,true];
  for(const index of pair)sc.enc.pylons[index]=false;
  save();
 }
 function damageAllowed(e){
  return e.type!=='star_warden'||!!G.scene.enc.pylons?.every(Boolean);
 }
 function hitAnchor(target,damage){
  target.hp=Math.max(0,target.hp-SUPPLIES.heartstone(damage)*.31);
  target.flashUntil=G.time+.21;
 }
 function bagItems(){
  const cards=Object.entries(rewards).filter(([n])=>complete(+n)).map(([n,name])=>({
   id:'astra-'+n,group:'quest',name,description:'Recovered on the Starfall Frontier.',qty:1,
   html:ASTRA_ART.icon('items_keys_astra',+n===40?7:(+n-32)%4,'bag-item-icon')
  }));
  (state(39).keys??[]).forEach((key,i)=>{
   if(key)cards.push({id:'astra-echo-'+i,group:'quest',name:echoes[i],qty:1,
    description:'Recovered in a Mirrorfold echo.',html:ASTRA_ART.icon('items_keys_astra',i+4,'bag-item-icon')});
  });
  return cards;
 }
 const chapters=story.map(ch=>({...ch,teaser:ch.goal,steps:[
  ['Set out from the Observatory',ch.goal,()=>!!state(ch.n).entered],
  ['Secure the final passage',ch.goal,()=>!!state(ch.n).won?.[({33:'33-anchor',37:'37-history',38:'38-rift'}[ch.n]??String(ch.n))]],
  ['Report the discovery',()=>ch.n===40?'Recover the Star Fragment and open the route to the White Stair.':'Finish the route at the marked passage.',()=>complete(ch.n)]
 ]}));
 const beforeInterior=buildInterior;
 buildInterior=function(id){
  const sc=beforeInterior.apply(this,arguments),s=state(32);
  if(!A.D().complete)return sc;
  for(const [i,[room,name,line]] of outerLore.entries()){
   if(id!==room)continue;
   const at=[i?2.45:4.9,2.61];
   prop(sc,'map_astral',i,at,43);
   place(sc,at,name,()=>record(name,line,()=>s.lore?.[i],()=>{(s.lore??=[false,false])[i]=true}),'Read',65);
  }
  return sc;
 };
 function storyOptions(name){
  if(!A.D().complete)return [];
  if(current()?.n===37){
   const i=['Sister Ilse','Old Moss','Orin'].indexOf(name);
   if(i>=0)return [{label:['Ask about the old script','Ask about the Moonwell symbols','Ask for the lens frame'][i],
    fn:()=>archiveCorrespondence(i)}];
  }
  if(current()?.n===38&&name==='Ivo the Courier')return [{label:'Read the synchronized signal',fn:readSignal}];
  return [];
 }
 const previousDialog=dialog;
 dialog=function(name,words,choices,sub){
  const more=sub==='Astravale'?[]:storyOptions(name);
  return previousDialog(name,words,more.length?[...more,...(choices??[])]:choices,sub);
 };
 return {menu,brief,start,build,has,complete,syncGate,syncOrvaneBridge,tick,damageAllowed,resetLensWard,hitAnchor,bagItems,chapters,repairLens,routeGuide};
})();
