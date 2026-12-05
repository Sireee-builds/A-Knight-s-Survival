/* Aurelhaven’s remaining story, regional trials, and final decision. */
const AUREL_CAMPAIGN=(()=>{
 const U=AURELHAVEN,A=ASTRAVALE,F=AUREL_ART,{CELL,point}=AUREL_MAPS,{story,byId,trials}=AUREL_CHAPTER_MAPS;
 const D=U.D,has=id=>byId.has(String(id)),record=id=>(D().chapters??={})[id]??={};
 const names={iriel:'Iriel',elarin:'Elarin',nema:'Nema',aris:'Aris',solren:'Solren'};
 const title={
  42:'A Mercy Refused',43:'The Winged Archive',44:'Hall of Feathers',45:'The Fallen Choir',46:'Three Judgments',
  47:'The Seventh Bell',48:'The Crownless Host',49:'The Throne of Dawn',50:'Vaeltharion'
 };
 const brief={
  42:'Elarin has traced three erasure marks across the terraces. Clear the escorts and bring the refugees to the rescue cart.',
  43:'Nema found a hymn that unlocks the sealed records. Read the hymn panel, then light the glyphs in order.',
  44:'Aris is waiting by the twin mirrors. Align both doors, cross the blade gallery and recover the reliquary clue.',
  45:'Aris and the dissenting angels need help defending the old garden altar. Hold it through the Choir assault.',
  46:'Ask Sister Ilse in Thornwick, Yara in Ashenhold, and Neris in Reedhaven for their testimony. Each has a trial for the knight.',
  47:'Meet Solren at the bell tower. Follow the recorded Bell Sigil rhythm and defend the controls.',
  48:'Rally Aris’s allies, then clear the captains at the west post, east post and upper approach.',
  49:'Bring the witness dossier to Nema. Light the seals around the reliquary and recover the fourth fragment.',
  50:'Face Vaeltharion beyond the Fractured Throne. Bring the four fragments and the witness dossier.'
 };
 const witnesses={
  ilse:{id:'46-mercy',name:'Sister Ilse',place:'Thornwick',text:'The Moonwell still shines because we tended it. Show me you can carry the wounded through a second trial.'},
  yara:{id:'46-valor',name:'Yara',place:'Ashenhold',text:'My forge remembers what happened at the Kiln. Stand your ground in the trial ring and I’ll put that account on the record.'},
  neris:{id:'46-unity',name:'Neris',place:'Reedhaven',text:'The levee held because both crews pulled together. Carry our signal between the two river seals.'}
 };
 const complete=n=>n===41?U.discovered():n===46?trials.every(m=>record(m.id).complete):!!record(n).complete;
 const next=()=>story.find(m=>!complete(m.n));
 const unlocked=n=>DEV_MODE_ACTIVE||U.discovered()&&(n===42||complete(n-1));
 const notify=(head,body)=>{sfx('relic');banner(head,body,2.8);save()};
 const speak=(who,head,message,options=[])=>U.speak(who,head,message,options);
 const note=(sc,head,message)=>speak(sc.map.speaker,head,message);
 const wait=(sc,text='Clear the patrol nearby before using this.')=>note(sc,'The way is sealed',text);
 const steps=(id,k)=>(record(id)[k]??=[]);
 const wardPatrols={
  43:{puzzle:'hymn',flag:'scribes',at:[17.5,12.2],foes:[
   ['seraph_scribe',15.7,9.6],['seraph_scribe',19.3,9.6],['censer_bearer',17.6,10.7],['judicator',21.2,11.5]]},
  44:{puzzle:'mirrors',flag:'lancers',at:[26.8,10.68],foes:[
   ['winged_lancer',27.8,10.25],['winged_lancer',31.7,11.65],['choir_scout',28.4,12.5]]},
  49:{puzzle:'seal',flag:'sentries',at:[17,10.3],foes:[
   ['dawn_sentry',15.43,8.65],['dawn_sentry',18.7,8.65],['mirror_herald',17.03,11],
   ['halo_sentinel',17,9.6],['winged_lancer',20.85,11.2]]}
 };
 const remember=(id,k,i)=>{const a=steps(id,k);if(!a.includes(i))a.push(i);save()};
 const count=(id,k)=>steps(id,k).length;
 const returnSites={42:['apothecary','house_b'],43:['archive'],44:['barracks'],45:['barracks'],47:['bell'],
  48:['gate'],49:['archive'],50:['cathedral'],'aurel-unwritten':['cathedral']};
 const structures=new Map(AUREL_MAPS.structures.map(b=>[b.id,b]));
 const nearBuilding=id=>AUREL_MAPS.door(structures.get(id),.9);
 function originOfPlayer(){
  return {type:G.scene.type,id:G.scene.id,at:[P.x/CELL-.5,P.y/CELL-.5]};
 }
 function enter(id){
  const map=byId.get(String(id));
  if(!map||RUN||G.fadeDir||!unlocked(map.n))return;
  if(map.n===46&&!record(map.id).heard)return;
  if(map.id==='aurel-unwritten'&&!complete(45))return;
  const origin=map.n===46?originOfPlayer():{type:'astra',id:'aurelhaven',at:nearBuilding(returnSites[map.id][0])};
  transition(()=>{
   record(map.id).entered=true;
   RUN={act:1,room:0,astra:map.id,gold:0,shards:0,kills:0,bc:{},list:[],t:0,origin};
   SUPPLIES.begin();A.present(build(map.id),undefined,true);
   banner(title[map.n]??map.place,map.hint||map.place,2.8);
  });
 }
 function exitRoute(sc){
  if(!RUN?.astra||RUN.astra!==sc.id||G.fadeDir)return;
  transition(()=>{
   const o=RUN.origin;
   SAVE.gold+=Math.floor(RUN.gold||0);SAVE.shards+=RUN.shards||0;SAVE.kills+=RUN.kills||0;
   RUN=null;
   if(o?.type==='ashen')ASHENHOLD.present(ASHEN_TOWN.build(ASHEN_MAPS.hub),o.at);
   else if(o?.type==='reed')REEDHAVEN.present(REED_TOWN.build(o.id),o.at);
   else if(o?.type==='village'||o?.type==='interior'){
    const at=point(o.at);if(P.dead)newPlayer(at.x,at.y);
    if(o.type==='interior'&&INTERIORS[o.id])enterInterior(o.id);else enterVillage();
    Object.assign(P,at,{vx:0,vy:0});snapCamera();save();
   }else A.present(AUREL_TOWN.build('aurelhaven'),o?.at);
  });
 }
 function finish(sc){
  const p=record(sc.id),first=!p.complete;
  if(first){
   p.complete=true;
   SAVE.gold+=sc.map.n===50?1200:225+(sc.map.n-42)*30;
   SAVE.shards+=sc.map.n===50?16:3;
   HOME.check();
  }
  exitRoute(sc);
  if(first)notify(sc.map.n===46?'Testimony secured':'Chapter '+sc.map.n+' complete',
   sc.map.n===46?(complete(46)?'The witness dossier is ready. Speak to Solren.':'The other witnesses are waiting.'):sc.map.n===50?'The Age of Restoration begins.':sc.map.place);
 }
 function witnessOption(id){
  const w=witnesses[id];if(!w||!unlocked(46))return null;
  return {label:record(w.id).complete?'Review testimony':'Give testimony · Three Judgments',fn:()=>{
   const p=record(w.id);p.heard=true;save();
   speak('',w.name,w.text+(p.complete?' Your testimony is in the dossier.':''),p.complete?[]:[
    {label:'Begin '+byId.get(w.id).place,fn:()=>enter(w.id)}
   ]);
  }};
 }
 const order=[42,43,44,45,46,47,48,49,50];
 function routes(who='iriel'){
  const m=next(),choices=[];
  if(m&&m.n!==46)choices.push({label:'Chapter '+m.n+' · '+title[m.n],fn:()=>enter(m.id)});
  if(m?.n===46)choices.push({label:'Travel to a witness',fn:witnessTravel});
  if(complete(45))choices.push({label:'Sanctuary of the Unwritten',fn:()=>enter('aurel-unwritten')});
  const cleared=order.filter(n=>n!==46&&complete(n));
  if(cleared.length)choices.push({label:'Revisit a cleared chapter',fn:()=>speak(who,'Cleared routes','Choose a chapter to revisit.',
   cleared.map(n=>({label:'Chapter '+n+' · '+title[n],fn:()=>enter(String(n))})))});
  speak(who,'Aurelhaven expeditions',m?brief[m.n]:endingLine(),choices);
 }
 function witnessTravel(){
  speak('iriel','The three witnesses',brief[46],[
   {label:'Thornwick · Sister Ilse',fn:()=>transition(()=>enterVillage('gate'))},
   {label:'Ashenhold · Yara',fn:()=>ASHENHOLD.arrive()},
   {label:'Reedhaven · Neris',fn:()=>REEDHAVEN.arrive([16.2,9.04])}
  ]);
 }
 const endingLine=()=>D().ending==='rewrite'?'The new decree calls for restoration. The pilgrim gates remain open.':
  D().ending==='break'?'With the decree broken, five villages keep watch together. The pilgrim gates remain open.':'The old roads remain open.';
 const endingNews=(who,place)=>({label:'Ask about the new dawn',fn:()=>dialog(who,endingLine(),[{label:'Return to my travels',cancel:true}],place)});
 function node(sc,asset,frame,at,opts){
  const {width=90,foot=0,label='Use',name,action,approach=.45,range=68,lit}=opts;
  const prop=lit?F.lit(sc,asset,frame,at,width,{foot,reach:77,offset:.44,always:true}):F.prop(sc,asset,frame,at,width,foot);
  if(action)A.interact(sc,[at[0],at[1]+approach],label,name,action,range);
  return prop;
 }
 const peopleNear=sc=>enemies.filter(e=>!e.dead&&e.aurelGroup);
 const active=(sc,id)=>!!sc.enc.groups[id]&&peopleNear(sc).some(e=>e.aurelGroup===id);
 const won=(sc,id)=>!!sc.enc.groups[id]&&!active(sc,id);
 function spawn(sc,id,list){
  if(sc.enc.groups[id])return false;
  sc.enc.groups[id]=true;
  for(const [type,x,y] of list){
   if(type==='choir_commander')CHOIR_COMMANDER.warm();
   if(type==='vaeltharion')VAELTHARION.warm();
   const q=point([x,y]),e=spawnEnemy(type,q.x,q.y);e.aurelGroup=id;
  }
  save();return true;
 }
 function encounter(sc,id,list,readyText){
  if(!sc.enc.groups[id]){
   spawn(sc,id,list);banner('The Choir approaches','Clear this position.',2);
   return false;
  }
  if(active(sc,id)){
   wait(sc,readyText);return false;
  }
  return true;
 }
 function initialGuide(sc,at,description){
  const who=sc.map.speaker;
  U.actor(sc,who,names[who],at,()=>note(sc,names[who],description??brief[sc.map.n]));
 }
 function feather(sc,at,i){
  const found=()=>steps('aurel-unwritten','feathers').includes(i);
  node(sc,'unwritten_props',2,at,{width:58,label:'Collect',name:'Forgotten feather',action:()=>{
   if(found())return note(sc,'Forgotten feather','This feather is already in your bag.');
   remember('aurel-unwritten','feathers',i);notify('Forgotten feather',count('aurel-unwritten','feathers')+' of 3');
  }});
 }
 function sequence(sc,key,i,order,label){
  const seq=sc.enc[key]??=[];
  if(seq.length===order.length){notify(label,'The sequence is complete.');return true}
  if(order[seq.length]!==i){
   sc.enc[key]=i===order[0]?[i]:[];
   notify(label,'The sequence reset. Read the nearby clue and try again.');
   return false;
  }
  seq.push(i);sc.enc[key]=seq;
  if(seq.length===order.length){notify(label,'The seal is open.');return true}
  notify(label,seq.length+' of '+order.length);return false;
 }
 function gate(sc,id,x,y,w,h,opened){
  const wall={x:x*CELL,y:y*CELL,w:w*CELL,h:h*CELL};
  sc.chapterGates.push({wall,opened});
  sc.props.push({y:wall.y+wall.h,draw(){
   if(opened()||!inView(wall.x+wall.w/2,wall.y,wall.w))return;
   const mid=wall.x+wall.w/2;
   F.sprite(id,0,wall.x+16,wall.y+10,53);
   F.sprite(id,0,wall.x+wall.w-16,wall.y+10,53);
   const len=wall.w-30,color='#eedd94';
   cx.save();cx.globalAlpha=.73;cx.fillStyle='#403454';cx.fillRect(mid-len/2,wall.y-11,len,19);
   cx.fillStyle=color;cx.fillRect(mid-len/2,wall.y-9,len,2);cx.fillRect(mid-len/2,wall.y+4,len,2);
   cx.restore();
  }});
 }
 function sync(sc){
  for(const {wall,opened} of sc.chapterGates||[]){
   const i=sc.walls.indexOf(wall);
   if(opened()){if(i>=0)sc.walls.splice(i,1)}
   else if(i<0)sc.walls.push(wall);
  }
 }
 const chapters42={
  '42':sc=>{
   initialGuide(sc,[8.05,23.9]);
   const sites=sc.map.sites,waves=[
    [['judicator',9,18.22],['gilded_hound',11.4,18.1],['choir_scout',12.65,19.25]],
    [['judicator',25.7,17.98],['choir_scout',24.52,18.54],['gilded_hound',21.22,19.7]],
    [['judicator',30.5,7.56],['gilded_hound',33,8.55],['gilded_hound',29.4,10.9],['choir_scout',32.7,10.95]]
   ];
   sc.enc.refugees={};
   for(const [i,at] of sites.entries()){
    const id='mercy-'+i;
    const freed=()=>steps(sc.id,'freed').includes(i);
    const refugee={...point(at),r:17,hp:90,max:90};
    node(sc,'terraces_props',()=>freed()?3:0,at,{width:91,lit:true,label:'Rescue',name:'Marked refugee '+(i+1),action:()=>{
     if(freed())return note(sc,'Refugee trail','The cart has already taken this refugee to safety.');
     (sc.enc.refugees??={})[id]??=refugee;
     if(encounter(sc,id,waves[i])){
      delete sc.enc.refugees[id];
      remember(sc.id,'freed',i);notify('Refugee rescued',count(sc.id,'freed')+' of 3 are with Elarin.');
     }
    }});
   }
   node(sc,'terraces_props',2,sc.map.exit,{width:112,label:'Return',name:'Rescue convoy',action:()=>{
    if(count(sc.id,'freed')<3)return wait(sc,'The convoy cannot leave while refugees are still marked.');
    D().refugeRepaired=true;finish(sc);
   }});
  },
  '43':sc=>{
   initialGuide(sc,[19.2,22.8]);
   const order=[1,0,2],solved=()=>record(43).hymn;
   A.interact(sc,[17.5,16.65],'Read','Hymn panel',()=>note(sc,'Hymn of the First Dawn','Light the central sun first, then the western feather, then the eastern wave.'),72);
   const names=['Feather glyph','Sun glyph','Wave glyph'];
   for(const [i,at] of sc.map.sites.entries())node(sc,'wingedarchive_props',()=>solved()||sc.enc.hymn?.includes(i)?2:1,at,{
    width:92,label:'Light',name:names[i],action:()=>{
     if(solved())return;
     if(sequence(sc,'hymn',i,order,'Hymn glyphs')){
      record(43).hymn=true;
      spawn(sc,'scribes',wardPatrols[43].foes);
      save();
     }
    }});
   gate(sc,'aurel_railing_front',5,9.1,25,.17,()=>solved()&&!!record(43).scribes);
   node(sc,'wingedarchive_props',3,sc.map.exit,{width:136,foot:69,label:'Recover',name:'Decree of Dawn',action:()=>{
    if(!solved()||!record(43).scribes)return wait(sc,'Restore the hymn and clear the catalog guardians.');
    record(43).decree=true;finish(sc);
   }});
  },
  '44':sc=>{
   initialGuide(sc,[9.45,23.8]);
   const aligned=()=>count(44,'mirrors')===2;
   const exits=[[13.7,8.2],[7.6,19.5]];
   for(const [i,at] of sc.map.sites.entries())node(sc,'feathers_props',0,at,{
    width:115,lit:true,label:'Use',name:i?'Upper mirror door':'Lower mirror door',action:()=>{
     remember(44,'mirrors',i);
     const p=point(exits[i]);Object.assign(P,p,{vx:0,vy:0});snapCamera();
     notify('Mirror aligned',count(44,'mirrors')+' of 2.');save();
    }});
   for(const at of sc.map.traps)node(sc,'feathers_props',2,at,{width:64});
   feather(sc,sc.map.feather,0);
   node(sc,'feathers_props',4,sc.map.exit,{width:116,label:'Open',name:'Reliquary clue chest',action:()=>{
    if(!aligned()||!record(44).lancers)return wait(sc,'Align both mirrors and defeat their Winged Lancers.');
    record(44).clue=true;finish(sc);
   }});
  },
  '45':sc=>{
   initialGuide(sc,[19.6,23.4]);
   const at=sc.map.sites[0];
   defense(sc,'garden','fallengardens_props',0,at,'Garden altar',[
    [['judicator',13.38,13],['choir_scout',19.5,13.1],['winged_lancer',22.8,15],['gilded_hound',11.7,16.2]],
    [['winged_lancer',13.1,14.6],['judicator',21.7,11.5],['seraph_scribe',23.51,15.1],
     ['censer_bearer',22.15,13.25],['choir_scout',12.05,12.1]],
    [['choir_commander',17.55,11.5]]
   ]);
   feather(sc,sc.map.feather,1);
   node(sc,'fallengardens_props',7,sc.map.exit,{width:153,lit:true,label:'Report',name:'Sanctuary door',action:()=>{
    if(!record(45).defended)return wait(sc,'Defend the garden altar from the Choir Commander.');
    RELICS.grant('dawn-aegis',true);finish(sc);
   }});
  }
 };
 function defense(sc,key,art,index,at,name,waves){
  const max=230;
  function begin(first=0){
   const p=record(sc.id),e=sc.enc;
   if(p.defended)return note(sc,name,'The position is secure.');
   if(e.defense&&!e.defense.failed)return;
   for(const foe of enemies)if(!foe.dead&&foe.aurelGroup?.startsWith(key))killEnemy(foe,true);
   for(const id of Object.keys(e.groups))if(id.startsWith(key))delete e.groups[id];
   const q=point(at);e.defense={key,i:first,hp:max,max,x:q.x,y:q.y-18,r:26};
   spawn(sc,key+first,waves[first]);banner(name,'Hold your ground.',2);
  }
  sc.defensePlan={key,at,waves,max,begin};
  node(sc,art,index,at,{width:134,foot:78,lit:true,name,label:'Defend',approach:.63,action:()=>begin()});
 }
 function trial(sc){
  const p=record(sc.id),at=sc.map.exit,who=Object.values(witnesses).find(w=>w.id===sc.id);
  const mercy=sc.id==='46-mercy',valor=sc.id==='46-valor',need=valor?1:2;
  for(const [i,o] of sc.map.sites.entries()){
   const id='trial-'+i,types=mercy?['judicator','winged_lancer','halo_sentinel']:
    valor?['archon_captain','winged_lancer','judicator','halo_sentinel','choir_scout']:
    ['seraph_scribe','choir_scout','halo_sentinel'];
   const marks=mercy?[[[5.96,10.64],[6.05,12.22],[4.62,11.21]],[[22.7,10.25],[22.3,13.8],[23.5,11.9]]]:
    valor?[[[13.5,9.2],[10.3,11.55],[16.68,11.55],[14.65,9.85],[12,8.55]]]:
    [[[7.1,9],[9.5,12.85],[8.1,10.1]],[[20.2,9],[18.7,12.85],[19.38,10.12]]];
   const foes=types.map((type,j)=>[type,...marks[i][j]]);
   node(sc,mercy?'terraces_props':'celestialtrial_props',mercy?0:0,o,{width:89,lit:true,label:mercy?'Protect':'Activate',
    name:mercy?'Witness refugee '+(i+1):valor?'Courage trial stone':i?'East witness seal':'West witness seal',action:()=>{
     if(steps(sc.id,'trial').includes(i))return;
     if(encounter(sc,id,foes)){
      remember(sc.id,'trial',i);notify(sc.map.place,count(sc.id,'trial')+' of '+need+' completed.');
     }
    }});
  }
  node(sc,'aurel_witness_monument',0,at,{width:136,foot:72,lit:true,label:'Read',name:'Witness monument',action:()=>{
   if(count(sc.id,'trial')<need)return wait(sc,'Complete '+(mercy?'both rescues':valor?'the trial fight':'both seals')+' before claiming the testimony.');
   p.testimony=who?.name;finish(sc);
  }});
 }
 const bellOrder=[0,2,1];
 function bell(sc){
  initialGuide(sc,[17.4,23.8],'Brannoc copied the Bell Sigil. Match the strokes: low, high, middle. I’ll keep the hammer off the rim while you defend the controls.');
  const names=['Low rhythm plate','Middle rhythm plate','High rhythm plate'];
  for(const [i,at] of sc.map.sites.entries())node(sc,'belltower_props',4,at,{width:90,lit:true,label:'Strike',name:names[i],action:()=>{
   if(record(47).rhythm)return;
   if(sequence(sc,'rhythm',i,bellOrder,'Bell Sigil rhythm')){record(47).rhythm=true;save()}
  }});
  const at=[15.5,9.1],art='belltower_props';
  node(sc,art,()=>record(47).defended?7:1,[15.5,5.8],{width:184,foot:89});
  const allowed=()=>!!record(47).rhythm;
  defense(sc,'bell',art,0,at,'Bell control lever',[
   [['bell_angel',9.5,11.15],['bell_angel',21.43,11.55],['halo_sentinel',22,12.45],['choir_scout',15.5,13.6]],
   [['bell_angel',7.36,11.09],['judicator',24.05,11.09],['bell_angel',15.5,14.7],
    ['halo_sentinel',17,12.8],['censer_bearer',8.62,12.24]]
  ]);
  const lever=sc.inter.at(-1),action=lever.fn;
  lever.fn=()=>allowed()?action():wait(sc,'Read Brannoc’s rhythm at the foot of the tower and strike the three plates.');
  A.interact(sc,sc.map.exit,'Disable','The Seventh Bell',()=>{
   if(!record(47).defended)return wait(sc,'Finish defending the lever before touching the hammer.');
   record(47).silenced=true;finish(sc);
  },66);
 }
 function citadel(sc){
  initialGuide(sc,[22.55,25.03]);
  node(sc,'citadel_props',1,[19,23.6],{width:112,label:'Rally',name:'Aris’s vanguard',action:()=>{
   if(!record(48).rallied){
    record(48).rallied=true;sc.enc.rally=0;healP(P.maxHp*.32);notify('Vanguard rallied','The vanguard will send a volley when you face a captain.');
   }
  }});
  for(const [i,at] of sc.map.sites.entries()){
   const recovered=()=>steps(48,'captains').includes(i);
   node(sc,'citadel_props',()=>recovered()?0:3,at,{width:110,lit:true,label:'Challenge',name:['West captain','East captain','Upper captain'][i],action:()=>{
    if(recovered())return note(sc,'Captain defeated','The passage is ready.');
    if(encounter(sc,'captain-'+i,[['archon_captain',at[0]+(i===1?-1.24:1.22),at[1]-.51],
     ['winged_lancer',at[0]-.73,at[1]-1.16],['penitent',at[0]+.35,at[1]+1.06],
     ['penitent',at[0]+1.4,at[1]+.35],['judicator',at[0]-1.62,at[1]-.45]])){
     remember(48,'captains',i);notify('Citadel pennant lowered',count(48,'captains')+' of 3 captains defeated.');
    }
   }});
  }
  node(sc,'citadel_props',4,sc.map.exit,{width:160,foot:83,label:'Open',name:'Inner citadel gate',action:()=>{
   if(count(48,'captains')<3)return wait(sc,'All three captain posts must be cleared.');
   finish(sc);
  }});
 }
 function reliquary(sc){
  initialGuide(sc,[19.82,24.05],'Speak the fragments in the order they answered the pilgrim road: Flame, Tide, Star, then the empty Dawn seat. The dossier lets the last seat accept a witness.');
  const order=[0,1,2,3],names=['Flame socket','Tide socket','Star socket','Empty Dawn socket'];
  for(const [i,at] of sc.map.sites.entries())node(sc,'throne_dawn_props',i,at,{width:89,lit:true,label:'Set',name:names[i],action:()=>{
   if(record(49).seal)return;
   if(sequence(sc,'fragments',i,order,'Reliquary sockets')){
    record(49).seal=true;
    spawn(sc,'sentries',wardPatrols[49].foes);
    save();
   }
  }});
  feather(sc,sc.map.feather,2);
  node(sc,'reliquary_props',()=>record(49).dawn?1:0,sc.map.exit,{width:129,foot:63,label:'Open',name:'Dawn Fragment chest',action:()=>{
   if(!DEV_MODE_ACTIVE&&!complete(46)||!record(49).seal||!record(49).sentries)return wait(sc,'Present the dossier, align the fragments and clear the Dawn Sentries.');
   record(49).dawn=true;finish(sc);
  }});
 }
 function ending(sc){
  const p=record(50);
  if(!p.boss)return wait(sc,'Face Vaeltharion before approaching the throne.');
  if(D().ending)return finish(sc);
  speak('vaeltharion_broken','Vaeltharion','I made the Decree to guard the living, and it came to erase everyone touched by the curse. You have brought the witnesses I refused to hear.',[
   {label:'Rewrite the Decree',fn:()=>{D().ending='rewrite';finish(sc)}},
   {label:'Break the Decree',fn:()=>{D().ending='break';finish(sc)}}
  ]);
 }
 function throne(sc){
  initialGuide(sc,[20.6,26.85],'Watch his sword and wings. When the second bar fills, open the West and East seals. In the last phase, protect the Dawn Anchor and ground his shield at the Crown seal.');
  node(sc,'throne_dawn_props',()=>record(50).boss?5:4,[18,21.7],{width:116,lit:true,label:'Challenge',name:'Vaeltharion’s seal',action:()=>{
   if(record(50).boss)return note(sc,'Vaeltharion','Approach the throne to decide what becomes of the Decree.');
   if(!DEV_MODE_ACTIVE&&(!complete(49)||!complete(46)))return wait(sc,'Bring Dawn IV and the witness dossier.');
   if(spawn(sc,'last-seraph',[['vaeltharion',18,12.1]])){
    sc.enc.phase=1;notify('Divine Sovereign','Step out of the sword arcs and holy rays.');
   }
  }});
  for(const [i,at] of sc.map.sites.entries())node(sc,'throne_dawn_props',()=>sc.enc.seals?.includes(i)?5:4,at,{width:91,lit:true,
   label:'Activate',name:['West seal node','East seal node','Crown seal node'][i],action:()=>activateFinalSeal(sc,i)});
  const p=point([18,17.9]);
  sc.props.push({y:p.y,draw(){
   if(sc.enc.phase>=3)F.sprite('aurel_final_anchor',0,p.x,p.y,122);
  }});
  A.interact(sc,sc.map.exit,'Hear','The Last Seraph',()=>ending(sc),81);
 }
 function activateFinalSeal(sc,i){
  const e=sc.enc;
  if(e.phase===2&&i<2){
   const seals=e.seals??=[];
   if(!seals.includes(i)){seals.push(i);e.seals=seals;notify('Seal node '+seals.length+'/2','Interrupt the Broken Seraph.')}
   if(seals.length===2){e.open=true;e.attacks=[];notify('Channel interrupted','Strike while his wings are down.')}
  }else if(e.phase===3&&i===2&&e.anchor?.hp>0){
   e.open=true;e.seals=[i];e.attacks=[];
   notify('Final shield grounded','Defend the anchor and finish the fight.');
  }else note(sc,'Seal node',e.phase===3?'Use the Crown seal to ground the final shield.':'These nodes answer the Broken Seraph’s channel.');
  save();
 }
 function changePhase(sc,phase){
  const e=sc.enc;
  e.phase=phase;e.open=false;e.seals=[];e.attacks=[];
  if(phase===2)notify('Broken Seraph','Activate the west and east seal nodes.');
  if(phase===3){
   const q=point([18,17.9]);
   e.anchor={...q,hp:300,max:300,r:29};
   spawn(sc,'anchor-guard',[['dawn_sentry',14.65,15.9],['dawn_sentry',21.35,15.9],['halo_sentinel',20.65,15.15]]);
   notify('Last Dawn','Protect the Dawn Anchor and activate the Crown seal.');
  }
 }
 function sanctuary(sc){
  initialGuide(sc,[17.2,22.4],'Trace the altar’s memories in order: safe haven, the forgotten names, then renewed light.');
  const p=record(sc.id);
  for(const [i,at] of sc.map.sites.entries())node(sc,'unwritten_props',()=>p.memory||sc.enc.memory?.includes(i)?5:0,at,{
   width:96,lit:true,label:'Remember',name:['Safe haven','Forgotten names','Renewed light'][i],action:()=>{
    if(p.memory)return;
    if(sequence(sc,'memory',i,[0,1,2],'The Unwritten memories')){
     p.memory=true;RELICS.grant('aurel-memory',true);HOME.check();save();
    }
   }});
  node(sc,'unwritten_props',3,sc.map.exit,{width:137,lit:true,label:'Restore',name:'Unwritten altar',action:()=>{
   if(!p.memory)return wait(sc,'Bring the three memories back to the altar.');
   if(p.seraphax)return note(sc,'Restored altar','Seraphax is at rest. The sanctuary is safe.');
   if(count(sc.id,'feathers')<3)return note(sc,'Restored altar','The forgotten feathers lie in the Hall of Feathers, the Fallen Gardens and the reliquary.');
   if(!sc.enc.groups.forsaken){SERAPHAX.warm();spawn(sc,'forsaken',[['seraphax',15,8.25]]);}
  }});
 }
 const builders={...chapters42,'46-mercy':trial,'46-valor':trial,'46-unity':trial,47:bell,48:citadel,49:reliquary,50:throne,'aurel-unwritten':sanctuary};
 function build(id){
  const map=byId.get(String(id));if(!map)return null;
  const sc=A.scene(map);sc.hint=map.id==='aurel-unwritten'?'Follow the glowing memory pedestals.':brief[map.n];
  sc.enc={groups:{},phase:0};sc.chapterGates=[];
  const props=map.art+'_props';
  for(const [i,x,y,width,foot] of map.decor)F.prop(sc,props,i,[x,y],width,foot);
  for(const [x,y] of [[map.entry[0]-1.67,map.entry[1]+.44],[map.exit[0]+1.54,map.exit[1]+1.07]])F.lamp(sc,[x,y],61);
  const at=point([map.entry[0],map.entry[1]+.83]);
  const witnessVillage={village:'Thornwick',interior:'Thornwick',ashen:'Ashenhold',reed:'Reedhaven'};
  const destination=(map.n===46&&witnessVillage[RUN?.origin?.type])||'Aurelhaven';
  RETURN_SIGNS.add(sc,at,destination,()=>exitRoute(sc),70,map.n===46?destination+' · Witness':destination);
  builders[id](sc);sync(sc);
  return sc;
 }
 function tickDefense(sc,dt){
  const d=sc.enc.defense,plan=sc.defensePlan;if(!d||d.failed||!plan)return;
  const wave=d.key+d.i;
  d.hp-=dt*peopleNear(sc).filter(e=>e.aurelGroup===wave&&dist(e,d)<72).length*3;
  if(d.hp<=0){d.hp=0;d.failed=true;notify('Position lost','Return to the objective to try again.');return}
  if(!won(sc,wave))return;
  d.i++;
  if(d.i<plan.waves.length){
   healP(P.maxHp*.11);spawn(sc,d.key+d.i,plan.waves[d.i]);
   banner('Hold the position','Wave '+(d.i+1)+' of '+plan.waves.length,2);return;
  }
  delete sc.enc.defense;record(sc.id).defended=true;
  notify('Position secured','Report at the north end of the map.');
 }
 function tickTraps(sc,dt){
  const e=sc.enc;e.blades=(e.blades??0)+dt;
  const phase=e.blades%3.4;
  if(phase<1.9||phase>2.46||G.time<(e.hitTrap??0))return;
  if(sc.map.traps.some(at=>dist(point(at),P)<42)){
   e.hitTrap=G.time+.68;hurtPlayer(32);sfx('slam');
  }
 }
 function tickWardPatrol(sc){
  const plan=wardPatrols[sc.id];if(!plan)return;
  const p=record(sc.id),solved=sc.id==='44'?p.mirrors?.length===2:!!p[plan.puzzle];
  if(!solved||p[plan.flag])return;
  if(won(sc,plan.flag)){
   p[plan.flag]=true;notify('Ward patrol defeated','The northern cache is open.');return;
  }
  if(!sc.enc.groups[plan.flag]&&dist(point(plan.at),P)<340)spawn(sc,plan.flag,plan.foes);
 }
 function tick(sc,dt){
  tickWardPatrol(sc);sync(sc);tickDefense(sc,dt);
  const e=sc.enc;
  if(sc.id==='44')tickTraps(sc,dt);
  if(sc.id==='48'&&record(48).rallied&&peopleNear(sc).length){
   e.rally=(e.rally??0)+dt;
   if(e.rally>5.5){e.rally=0;const target=peopleNear(sc)[0];hurtEnemy(target,P.st.dmg*.37,0,0,true);
    burst(target.x,target.y-39,'#e8c681',12,90,3,.39);sfx('orb')}
  }
  if(sc.id==='50'){
   if(e.anchor?.hp>0)e.anchor.hp=Math.max(0,e.anchor.hp-dt*peopleNear(sc).filter(o=>o.aurelGroup==='anchor-guard'&&dist(o,e.anchor)<84).length*3);
   if(e.phase===3&&e.anchor?.hp<=0&&!record(50).boss){
    notify('The Dawn Anchor fell','The refuge is open. Regroup and try again.');
    exitRoute(sc);return;
   }
   if(won(sc,'last-seraph')&&!record(50).boss){
    record(50).boss=true;e.attacks=[];notify('The Last Seraph defeated','Approach the throne and decide the Decree.');
   }
  }
  if(sc.id==='aurel-unwritten'&&won(sc,'forsaken')&&!record(sc.id).seraphax){
   record(sc.id).seraphax=true;SAVE.gold+=480;SAVE.shards+=6;HOME.check();
   notify('Seraphax defeated','The Sanctuary of the Unwritten is safe.');
  }
 }
 function drawBar(target,name){
  if(!target||!inView(target.x,target.y,105))return;
  const x=target.x-45,y=target.y-100;
  cx.fillStyle='#382235';cx.fillRect(x,y,90,7);
  cx.fillStyle='#ecc87d';cx.fillRect(x+1,y+1,88*Math.max(0,target.hp/target.max),5);
  label(name,target.x,y-14,'#ead6a1');
 }
 function effects(sc){
  drawBar(sc.enc.defense,sc.defensePlan?.key==='bell'?'Bell controls':'Garden altar');
  drawBar(sc.enc.anchor,'Dawn Anchor');
  for(const refugee of Object.values(sc.enc.refugees??{})){
   if(refugee.flashUntil>G.time)drawBar(refugee,'Marked refugee');
  }
  if(sc.id==='44')for(const at of sc.map.traps){
   const p=point(at),t=(sc.enc.blades??0)%3.4;
   if(t>1.19&&t<2.48){
    cx.save();cx.globalAlpha=t<1.9?.47:.93;
    F.sprite('fx_aurel',t<1.9?4:6,p.x,p.y+18,87);cx.restore();
   }
  }
 }
 const chapters=story.map(m=>({n:m.n,title:title[m.n],teaser:brief[m.n],steps:
  m.n===46?Object.values(witnesses).map(w=>['Speak to '+w.name,'Find '+w.name+' in '+w.place+' and complete '+byId.get(w.id).place+'.',()=>!!record(w.id).complete]):
   [[title[m.n],brief[m.n],()=>complete(m.n)]]}));
 const useItems=[
  [43,'hymn','Hymn and decree',1,'The Winged Archive’s account of the original Decree.'],
  [44,'clue','Reliquary clue',2,'The mirrored doors revealed the route to the First Dawn.'],
  [42,'complete','Refugee token',4,'Elarin’s record of the three rescued refugees.'],
  [47,'silenced','Bell rhythm plate',5,'The copied Bell Sigil that silenced the tower.'],
  [48,'complete','Crownless pennant',6,'The sign of the captains who yielded the approach.'],
  [49,'dawn','Dawn Fragment IV',7,'The final fragment recovered from the reliquary.']
 ];
 for(const name of ['items_keys_aurel','gear_set_dawn','fx_aurel']){
  const [w,h,c,r]=AUREL_ASSETS[name];
  UPDATE_ART.register(name,[w,h],[c,r],'assets/aurelhaven/'+name+'.webp');
 }
 function relic(id,name,desc,col,fx,badge){
  const r={id,name,desc,col,fx,badge,hint:'Earn this relic in Aurelhaven.'};
  RELICS.LIST.push(r);RELICS.BY[id]=r;
 }
 relic('dawn-aegis','Dawn Aegis','Take 10% less damage.','#e4be75',st=>{st.def=Math.min(.6,st.def+.10)},['fx_aurel',16]);
 relic('aurel-memory','Unwritten Memory','Gain 8% maximum health.','#c6a2de',st=>{st.maxHp*=1.08},['items_keys_aurel',3]);
 function bagItems(){
  const q=(id,name,i,description)=>({id,group:'quest',name,description,qty:1,html:UPDATE_ART.icon('items_keys_aurel',i,'bag-item-icon')});
  const items=useItems.filter(([n,k])=>record(n)[k]).map(([n,k,name,i,desc])=>q('aurel-'+n,name,i,desc));
  if(complete(46))items.push(q('witness-dossier','Witness dossier',0,'Ilse, Yara and Neris recorded proof that the kingdoms can recover.'));
  if(count('aurel-unwritten','feathers'))items.push({...q('forgotten-feathers','Forgotten feathers',3,'Take the three feathers to the restored altar.'),qty:count('aurel-unwritten','feathers')});
  return items;
 }
 return {has,build,enter,checkSave:(id,run)=>has(id)&&unlocked(byId.get(id).n)&&run?.astra===id,
  complete,record,routes,witnessOption,witnessTravel,endingLine,endingNews,exitRoute,
  tick,effects,sync,changePhase,chapters,bagItems};
})();
