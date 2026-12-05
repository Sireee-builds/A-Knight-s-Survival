/* The streets, residents and enterable rooms of Astravale. */
const ASTRA_TOWN=(()=>{
 const A=ASTRAVALE,{CELL,point,grid,hub,buildings,people}=ASTRA_MAPS,{sites}=hub;
 const {prop,frame,reduced,sprite}=ASTRA_ART;
 const places=new Map(buildings.map(b=>[b.id,b]));
 const resident=Object.fromEntries(Object.entries(people).map(([id,p])=>[p.work,id]));
 const threshold=b=>[b.at[0]+(b.id==='home_elian'?-.12*b.width/CELL:0),b.at[1]];
 const doorstep=b=>[threshold(b)[0],threshold(b)[1]+.58];
 const festivalStops={cael:[24.94,11.96],vey:[10.09,13.87],lysa:[23.66,15.75],fenric:[10.87,17.88],elian:[27.02,17.78]};
 const homeOffset={cael:[.8,.86],vey:[-.82,.74],lysa:[.8,.66],fenric:[.8,.77],elian:[-.77,.70]};
 const byTheRoad=[
  ['astra_props',0,15.18,7.25,65],['astra_props',2,19.5,6.58,43],['astra_props',4,14.21,6.85,73],
  ['astra_props',2,9.57,10.07,46],['astra_props',2,19.21,9.03,47],['astra_props',4,20.93,10.87,72],
  ['astra_props',4,11.33,12.31,68],['astra_props',1,30.7,11.99,71],['astra_props',2,27.28,13.63,46],
  ['astra_props',2,5.71,14.07,46],['astra_props',3,6.04,14.86,60],['astra_props',2,7.91,18.73,44],
  ['astra_props',2,15.97,14.4,44],['astra_props',2,19.04,14.4,44],
  ['astra_props',2,16.45,20.23,46],['astra_props',2,18.81,22.02,46],['astra_props',2,21.76,20.31,47],
  ['astra2_props',7,29.86,14.96,72],['astra2_props',2,4.12,10.67,85],['astra2_props',4,14.48,23.1,62],
  ['astra_props',3,27.31,16.09,61],['astra_props',5,30.41,18.69,51],['astra_props',1,8.78,21.27,70]
 ];
 function ambient(sc,at,index,width,data='astra_props'){
  const lamp=data==='astra_props'&&index===2,tree=data==='astra_props'&&index===4;
  const size=Math.round(width*(lamp?1.72:tree?1.24:1));
  prop(sc,data,index,at,size,lamp?size*.32:tree?size*.37:0);
  if(!lamp)return;
  const {x,y}=point(at);
  sc.props.push({y:y+.01,draw(){
   if(!inView(x,y,126))return;
   const flicker=reduced.matches?0:Math.sin(G.time*5+x)*.019;
   glow(x-size*.14,y-size*.46,size*1.13,'#e8a33d',.051+VILLAGE_LIFE.dark()*.2+flicker);
  }});
 }
 function putBuilding(sc,b){
  const {x,y}=point(b.at),d=point(threshold(b));
  prop(sc,b.asset,0,b.at,b.width);
  const depth=Math.min(105,b.width*.32);
  sc.walls.push({x:x-b.width*.38,y:y-depth,w:b.width*.76,h:depth-10});
  const open=()=>A.visit(b.id);
  sc.zones.push({x:d.x-22,y:d.y-10,w:44,h:27,onEnter:open});
  A.interact(sc,doorstep(b),'Enter',b.name,open,61);
 }
 function atlasRoom(){
  A.speak('vey','The Atlas Hall',A.D().complete?
   'The refugees are inside. We can plot the northern route now.':'The northern wing has a hearth and bunks for anyone coming in from the Meteor Plain.',
   [{label:'Ask about the lost atlas',fn:ASTRA_SIDE.atlasMenu}]);
 }
 function supplies(){
  A.speak('','Astravale Supplies','Stock for the mountain road.',[
   {label:'Healing draught · 45 crowns',disabled:!canPay(45)||SAVE.potions>=SAVE.potCap,
    fn:()=>{if(canPay(45)&&SAVE.potions<SAVE.potCap){pay(45);SAVE.potions++;save();sfx('buy')}supplies()}}
  ]);
 }
 function rest(){
  const elapsed=(31-VILLAGE_LIFE.hour())%24||24;
  VILLAGE_LIFE.advanceHours(elapsed);healP(P.maxHp);save();banner('Day '+SAVE.day,'You wake rested in Astravale.',2.6);
 }
 function inn(){
  A.speak('fenric','Frostlight Inn','Stew’s on the hearth and the spare blankets are dry.',[
   {label:'Order a meal',fn:()=>ASTRA_EVENTS.mealMenu()},
   {label:'Rest until morning',fn:rest}
  ]);
 }
 function talk(id){
  if(id==='cael')return A.cael();
  if(id==='vey')return atlasRoom();
  if(id==='fenric')return inn();
  if(id==='lysa')return ASTRA_EVENTS.workshop();
  if(id==='elian')return ASTRA_SIDE.riftMenu();
  const p=people[id];
  A.speak(id,p.name,'Keep to the marked path on the Meteor Plain. The refuge party is counting on you.');
 }
 function hubScene(){
  const sc=A.scene(hub);
  for(const b of buildings)putBuilding(sc,b);
  const plazaLens=()=>ASTRA_CAMPAIGN.complete(40);
  prop(sc,'astra_armillary_states',()=>plazaLens()?1:0,sites.armillary,149,72);
  ASTRA_ART.lensGlow(sc,sites.armillary,149,plazaLens);
  prop(sc,'pilgrim_gate_astra',0,sites.waygate,130,71);
  const front=([x,y],offset=.41)=>[x,y+offset];
  A.interact(sc,front(sites.waygate,-.53),'Use','Reedhaven waygate',A.travel,70);
  const stairs=point(sites.easternStair);
  sc.props.push({y:-1,draw(){
   if(inView(stairs.x,stairs.y,170))sprite('astra_stone_stair',0,stairs.x,stairs.y,148,true);
  }});
  prop(sc,'astra_terrace_edges',1,[31.1,11.18],85);
  ASTRA_ART.portal(sc,sites.riftPortal,100,{foot:51});
  prop(sc,'astra_boards',0,sites.noticeboard,86,49);
  A.interact(sc,front(sites.noticeboard),'Read','Village noticeboard',()=>{
   const contracts=VILLAGE_CONTRACTS.option('astravale');
   if(!contracts.length){A.routeMenu();return}
   A.speak('cael','Village noticeboard','Check the latest posting or revisit the Starfall Frontier.',
    [{label:'Astravale expeditions',fn:A.routeMenu},...contracts]);
  },65);
  prop(sc,'astra_boards',1,sites.bountyBoard,86,49);
  A.interact(sc,front(sites.bountyBoard),'Read','Starguard bounty board',()=>talk('elian'),65);
  prop(sc,'astra_props',5,[25.81,22.82],68,31);
  const whiteStair=ASTRA_CAMPAIGN.complete(40);
  A.interact(sc,front(sites.easternStair,.12),'Follow',whiteStair?'White Stair':'Eastern trails',whiteStair?
   AURELHAVEN.entrance:A.routeMenu,74);
  for(const [name,index,x,y,width] of byTheRoad)ambient(sc,[x,y],index,width,name);
  for(const [i,x,y,w] of [[0,22.95,7.54,70],[1,28,9.82,66],[3,31.1,13.52,86],[5,5.28,9.49,70],[6,22.51,10.17,94]])
   prop(sc,'astra2_props',i,[x,y],w);
  ASTRA_EVENTS.festival(sc);
  for(const [i,id] of Object.keys(people).entries()){
   const p=people[id],work=doorstep(places.get(p.work)),h=places.get(p.home).at,delta=homeOffset[id];
   const at=[work[0]+(id==='vey'?-.72:.68),work[1]+.38];
   const n=A.actor(sc,id,p.name,at,()=>talk(id));
   n.routePoints=[point(at),point(p.trade),point([h[0]+delta[0],h[1]+delta[1]])];
   n.routine={idx:i,wait:.7+i*.51,path:[]};
  }
  for(const [id,name,at] of [['astra_scholar','Observatory Scholar',[18.88,7.98]],['astra_starguard','Starguard',[27.06,19.12]]])
   A.actor(sc,id,name,at,()=>A.speak('',name,id==='astra_scholar'?
    'Cael left a copy of the chart at the Observatory console.':'The road to the Meteor Plain is south of the plaza.'));
  return sc;
 }
 // Coordinates in a reference room scale with each distinct footprint.
 const rooms={
  home_cael:{size:[10,8],wood:true,wall:1,key:0,spot:[2.4,2.54],bed:[8.25,3.12],chest:[7.45,5.1]},
  home_vey:{size:[11,8],wood:true,wall:1,key:1,spot:[6.75,2.94],bed:[2.47,2.75],chest:[2.41,5.61]},
  home_lysa:{size:[10,8],wall:1,key:2,spot:[7.28,2.65],bed:[2.28,3.26],chest:[7.98,5.36]},
  home_fenric:{size:[10,8],wood:true,wall:1,key:3,spot:[2.32,2.81],bed:[8.03,4.05],chest:[2.05,5.72],hearth:[7.57,2.6]},
  home_elian:{size:[10,8],wall:3,key:4,spot:[7.95,2.54],bed:[2.41,4.36],chest:[8.12,5.18]},
  cottage:{size:[11,9],wood:true,wall:1,bed:[2.4,3],chest:[2.52,5.43],hearth:[7.97,2.64]},
  observatory:{size:[14,9],wall:3,key:5,spot:[5.4,3.2]},
  runes:{size:[11,8],wall:3,key:0,spot:[5.4,3.04]},
  atlas:{size:[13,9],wall:3,key:1,spot:[5.28,2.82]},
  workshop:{size:[12,9],wall:2,key:2,spot:[5.13,2.91],hearth:[8.1,2.67]},
  inn:{size:[13,9],wood:true,wall:1,key:3,spot:[3.05,2.77],hearth:[7.83,2.65]},
  barracks:{size:[12,8],wall:3,key:4,spot:[6.95,2.79],bed:[2.4,3.5]},
  supplies:{size:[11,8],wood:true,wall:1,key:3,spot:[5.13,3.06]},
  station:{size:[11,8],wall:3,key:1,spot:[5,2.95]}
 };
 function leaveHall(){A.visit('hub',doorstep(places.get('hall')))}
 function interior(b){
  if(b.id==='hall')return ASHEN_TOWN.build('hall','astravale');
  const def=rooms[b.id],[wide,high]=def.size,mid=(wide-1)/2;
  const sc=A.scene({...def,id:b.id,place:b.name,art:'astra',interior:true,
   entry:[mid,high-2.48],grid:grid(wide,high,[[1,1,wide-2,high-2]])});
  sc.walls.push({x:CELL,y:CELL,w:sc.w-2*CELL,h:77});
  const fit=([x,y])=>[1+(x-1)*(wide-3)/8,1+(y-1)*(high-3)/6];
  const leave=()=>A.visit('hub',doorstep(b));
  const exit=[mid,high-1.53],p=point(exit);
  sc.zones.push({x:p.x-30,y:p.y-18,w:60,h:26,onEnter:leave});
  RETURN_SIGNS.add(sc,point([mid,high-1.87]),'Astravale',leave,57);
  const furniture=(slot,pos,width,foot)=>prop(sc,'astra_cottage_furniture',slot,fit(pos),width,foot);
  if(def.bed)furniture(0,def.bed,95,54);
  if(def.chest)furniture(2,def.chest,68,42);
  if(def.hearth)furniture(1,def.hearth,105,58);
  if(b.id==='cottage'){
   furniture(3,[7.75,5],105,60);
   A.interact(sc,fit([2.4,3.43]),'Rest','Your bed',rest,65);
   A.interact(sc,fit([2.52,5.82]),'Open','Your chest',()=> $('bagBtn').click(),60);
  }
  if(def.spot)prop(sc,'astra_home_furnishings',def.key,fit(def.spot),b.id==='observatory'?128:104,64);
  if(b.id==='observatory'){
   prop(sc,'astra_armillary',()=>frame(3)%4,fit([2.27,3.42]),98,54);
   prop(sc,'astra_home_furnishings',0,fit([8.04,3.78]),96,50);
   const console=fit([def.spot[0],def.spot[1]+.49]);
   A.interact(sc,console,'Read','Lens console',A.cael,74);
  }else{
   const features={
    runes:['Play','Rune Memory',()=>ASTRA_RUNES.menu()],
    supplies:['Browse','Supplies counter',supplies],
    workshop:['Browse','Commission counter',ASTRA_EVENTS.workshop],
    atlas:['Read','Lost Atlas lectern',ASTRA_SIDE.atlasMenu],
    barracks:['Read','Riftwatch briefing',ASTRA_SIDE.riftMenu],
    inn:['Use','Frostlight counter',inn],
    station:['Use','Regional waygate',A.travel]
   };
   const feature=features[b.id];
   if(feature)A.interact(sc,fit([def.spot[0],def.spot[1]+.51]),...feature,72);
  }
  const owner=b.id.startsWith('home_')?(VILLAGE_LIFE.residentsHome()?b.id.slice(5):null):resident[b.id];
  prop(sc,'astra_props',4,fit([b.id==='home_fenric'?7.8:2.07,6.14]),76,36);
  if(owner)A.actor(sc,owner,people[owner].name,fit([6.7,4.3]),()=>talk(owner));
  return sc;
 }
 function walk(n,dt){
  let remaining=n.speed*dt;
  const ox=n.x,oy=n.y;
  while(remaining>0&&n.routine.path.length){
   const [px,py]=n.routine.path[0],dx=px-n.x,dy=py-n.y,dist=Math.hypot(dx,dy);
   if(dist<=remaining){n.x=px;n.y=py;remaining-=dist;n.routine.path.shift()}
   else{n.x+=dx*remaining/dist;n.y+=dy*remaining/dist;remaining=0}
  }
  const step=n.speed*dt-remaining;
  n.moving=step>.01;
  if(n.moving){n.face=Math.atan2(n.y-oy,n.x-ox);n.walk+=step*Math.PI/12}
 }
 function tick(sc,dt){
  if(sc.id!=='hub')return;
  ASTRA_EVENTS.sync(sc);
  const night=VILLAGE_LIFE.residentsHome(),festival=sc.festivalOn;
  for(const n of sc.npcs){
   if(!n.routePoints)continue;
   const r=n.routine;
   if(r.night!==night||r.festival!==festival){r.night=night;r.festival=festival;r.wait=.25;r.path=[]}
   if(Math.hypot(P.x-n.x,P.y-n.y)<54||n.barkUntil>G.time){n.moving=false;continue}
   if(r.wait>0){n.moving=false;r.wait-=dt;continue}
   if(!r.path.length){
    const target=festival?point(festivalStops[n.id]):n.routePoints[night?2:r.idx++%3];
    r.path=VILLAGER_ROUTINES.smoothRoute(sc,n,[target.x,target.y]);
    if(!r.path.length){r.wait=night||festival?5:2.2;continue}
   }
   walk(n,dt);
   if(!r.path.length)r.wait=night||festival?5:2+r.idx%3;
  }
  if(G.time<(sc.nextBark??0))return;
  sc.nextBark=G.time+9;
  const nearby=sc.npcs.filter(n=>people[n.id]&&Math.hypot(P.x-n.x,P.y-n.y)<210);
  if(nearby.length){
   const n=nearby[Math.floor(G.time/6)%nearby.length],lines=people[n.id].lines;
   n.bark=lines[Math.floor(G.time/9)%lines.length];n.barkUntil=G.time+2.8;
  }
 }
 return {build:id=>id==='hub'?hubScene():interior(places.get(id)),tick,leaveHall};
})();
