/* Aurelhaven services, furnished interiors, and obstacle-aware resident walks. */
const AUREL_TOWN=(()=>{
 const A=ASTRAVALE,U=AURELHAVEN,{CELL,point,grid,town,structures,people,waterfalls,door,refugeDoor}=AUREL_MAPS,F=AUREL_ART;
 const places=new Map(structures.map(b=>[b.id,b]));
 const owner=Object.fromEntries(Object.entries(people).map(([id,person])=>[person.work,id]));
 const food='food_aurel';
 const [fw,fh,fc,fr]=AUREL_ASSETS[food];
 UPDATE_ART.register(food,[fw,fh],[fc,fr],'assets/aurelhaven/'+food+'.webp');
 const talks={
  iriel:'The White Stair is open again. Come up to the cathedral when you’re ready. We have room for anyone who makes it this far.',
  nema:'The Archive keeps the names of the people the Choir tried to erase. Start with the low shelves. The older ledgers are fragile.',
  solren:'The Light Forge is warm. I can put a fresh edge on your blade before you head out.',
  elarin:'The west wing is crowded. The wounded have warm cots, and there’s still enough stock for another party.',
  serelle:'Sit by the hearth. I’ll fetch you something warm, and there’s a room upstairs if you need it.',
  aris:'Patrols keep to the inside rail. If you hear the wind flags snapping, wait for the next lull.'
 };
 function dawn(){
  const hours=(31-VILLAGE_LIFE.hour())%24||24;
  VILLAGE_LIFE.advanceHours(hours);healP(P.maxHp);save();
  banner('Day '+SAVE.day,'You wake rested in Aurelhaven.',2.6);
 }
 function supplies(){
  const full=SAVE.potions>=SAVE.potCap;
  U.speak('elarin','Sanctuary supplies','The stockroom is open. Healing draughts cost 45 crowns.',[
   {label:'Discuss the refugee rescue',fn:()=>AUREL_CAMPAIGN.routes('elarin')},
   {label:full?'Draught pouch is full':'Buy a healing draught · 45 crowns',disabled:full||!canPay(45),
    fn:()=>{if(SAVE.potions>=SAVE.potCap||!canPay(45))return;pay(45);SAVE.potions++;save();sfx('buy');supplies()}}
  ]);
 }
 function forge(){
  U.speak('solren','Solren the Lightforger',talks.solren,[
   {label:'Discuss the Seventh Bell',fn:()=>AUREL_CAMPAIGN.routes('solren')},
   {label:'Sharpen your blade · 60 crowns',disabled:SAVE.whet||!canPay(60),
    fn:()=>{if(SAVE.whet||!canPay(60))return;pay(60);SAVE.whet=true;save();sfx('buy');banner('Blade sharpened','Your next expedition carries the whetstone’s edge.',2.5)}}
  ]);
 }
 function inn(){
  U.speak('serelle','Sanctuary Inn',talks.serelle,[
   {label:'Have a bowl of sanctuary broth · 35 crowns',disabled:!canPay(35)||P.hp>=P.maxHp,
    fn:()=>{if(!canPay(35)||P.hp>=P.maxHp)return;pay(35);healP(P.maxHp*.36);save();sfx('buy')}},
   ...(U.D().ending?[AUREL_CAMPAIGN.endingNews('Serelle','Aurelhaven')]:[]),
   {label:'Rest until morning',fn:dawn}
  ]);
  $('dlgTxt').insertAdjacentHTML('beforeend','<div class="reed-display">'+UPDATE_ART.icon(food,3,'reed-display-icon')+'</div>');
 }
 function talk(id){
  if(id==='elarin')return supplies();
  if(id==='solren')return forge();
  if(id==='serelle')return inn();
  U.speak(id,people[id].name,talks[id],[
   {label:'Aurelhaven expeditions',fn:()=>AUREL_CAMPAIGN.routes(id)},
   ...(U.D().ending?[AUREL_CAMPAIGN.endingNews(people[id].name,'Aurelhaven')]:[])
  ]);
 }
 function board(bounty=false){
  U.speak(bounty?'aris':'iriel',bounty?'Celestial watch board':'Dawn Plaza noticeboard',
   bounty?'Guard patrols cover the White Stair. Scouts still gather on the lower and upper landings.':
    'The west terrace leads to the Sanctuary Inn and apothecary. The cathedral and Archive are uphill. Vaeron waits near the Golden Gate.',[
   {label:'Aurelhaven expeditions',fn:()=>AUREL_CAMPAIGN.routes(bounty?'aris':'iriel')},
   {label:'Ask about the White Stair',fn:U.entrance},
   ...(!bounty?VILLAGE_CONTRACTS.option('aurelhaven'):[])
  ]);
 }
 function putBuilding(sc,b){
  const {x,y}=point(b.at),d=point(door(b,0)),depth=Math.min(86,b.width*.3);
  const name=AUREL_ASSETS[b.asset]?b.asset:b.fallback;
  F.image(name);
  const draw=()=>F.sprite(name,0,x,y,b.width);
  sc.props.push({y,draw(){if(inView(x,y,b.width*1.4))draw()}});
  sc.walls.push({x:x-b.width*.39,y:y-depth,w:b.width*.78,h:depth-8});
  const enter=b.id==='gate'?U.travel:()=>U.visit(b.id);
  A.interact(sc,door(b),b.id==='gate'?'Use':'Enter',b.name,enter,62);
  if(b.id!=='gate')sc.zones.push({x:d.x-21,y:d.y-8,w:42,h:28,onEnter:enter});
  else{
   const side=d.x-48;
   sc.props.push({y:y+.01,draw(){
    if(inView(x,y,140)){
     const flicker=F.reduced.matches?0:Math.sin(G.time*5.7)*.046;
     glow(side,y-75,93,'#f0b65c',.15+flicker);
     glow(d.x+48,y-75,93,'#f0b65c',.15-flicker);
    }
   }});
  }
 }
 const statics=[
  ['aurel_props',0,16.65,10.79,100,52],['aurel_props',0,22.4,10.78,100,52],
  ['aurel_props',1,14.26,14.84,86,51],['aurel_props',1,24.1,14.76,86,51],
  ['aurel_props',5,14.63,18.59,110,62],['aurel_props',5,24.81,18.79,110,62],
  ['aurel2_props',6,6.81,17.08,98,43],['aurel2_props',7,5.39,15.79,72,46],
  ['aurel_props',4,8.68,18.33,82,44],['aurel_props',7,5.91,21.82,79,47],
  ['terraces_props',2,35.52,19.13,92,47],['terraces_props',5,32.25,12.97,81,48],
  ['aurel2_props',0,22.42,23.64,75,39],['aurel_props',1,17.71,22.87,85,49],
  ['aurel2_props',4,14.07,21.15,81,48],['terraces_props',3,16.70,26.09,91,49],
  ['terraces_props',6,30.19,22.82,81,43]
 ];
 const lamps=[[11.49,14.33],[25.62,14.61],[16.62,17.25],[22.58,17.25],[7.92,17.96],[10.92,16.61],
  [26.63,17.11],[29.43,18.35],[33.05,17.07],[35.24,18.49],[20.73,22.62],[25.6,23.83],
  [12.86,23.05],[15.04,9.05],[22.7,8.74],[28.72,9.55],[26.75,25.74],[30.51,25.73]];
 function hub(){
  const sc=A.scene(town);
  sc.enc.townLayout=4;
  for(const b of structures)putBuilding(sc,b);
  for(const at of [[15.77,12.27],[23.23,12.28],[35.3,16.67],[18.72,23.89],[8.83,15.24]])F.banner(sc,at,60);
  for(const [name,i,x,y,w,f] of statics)F.prop(sc,name,i,[x,y],w,f);
  for(const [i,at] of lamps.entries())F.lamp(sc,at,i%3===0?70:65);
  F.lit(sc,'aurel_fountain',0,[19.5,13.85],202,{foot:126,colour:'#9ce9ff',reach:107,offset:.38,always:true});
  fountainWater(sc,[19.5,13.85],202);
  for(const site of waterfalls)F.waterfall(sc,site);
  F.prop(sc,'aurel_garden_states',0,[8.67,14.94],109,64);
  F.prop(sc,'aurel_garden_states',0,[32.04,18.05],110,64);
  F.prop(sc,'aurel_refuge_states',()=>U.D().refugeRepaired?1:0,[4.61,16.29],123,81);
  A.interact(sc,refugeDoor,'Enter','Refuge entrance',()=>U.visit('apothecary'),65);
  for(const [i,at] of [[0,[15.69,14.05]],[1,[26.75,18.51]]]){
   F.prop(sc,'aurel_boards',i,at,98,57);
   A.interact(sc,[at[0],at[1]+.38],'Read',i?'Celestial watch board':'Dawn Plaza noticeboard',()=>board(!!i),64);
  }
  for(const [i,[id,p]] of Object.entries(people).entries()){
   const w=door(places.get(p.work),.86),h=door(places.get(p.home),.65);
   const n=U.actor(sc,id,p.name,w,()=>talk(id));
   n.routePoints=[point(w),point(p.stroll),point(h)];n.speed=45;
   n.routine={idx:(i%2)+1,wait:1.2+i*.55,path:[]};
  }
  if(U.D().ending){F.banner(sc,[17.72,13.6],67);F.banner(sc,[21.43,13.6],67)}
  const refugee=U.actor(sc,'aurel_refugee','Sanctuary refugee',[6.96,15.97],()=>U.speak('elarin','Sanctuary refugee',
   'I followed the lights from landing to landing. I didn’t think I’d make it to the gate.'));
  refugee.routePoints=[[6.96,15.97],[8.08,15.44],[6.03,16.83]].map(point);
  refugee.routine={idx:1,wait:3,path:[]};refugee.speed=34;
  U.actor(sc,'aurel_angel_guard','Gate Watch',[37.04,16.01],()=>U.speak('aris','Gate Watch',
   'The gate will stay open. The sanctuary has a room for whoever comes up the stair.'));
  U.actor(sc,'vaeron','Vaeron the Wayfarer',[34.26,11.93],U.travel);
  return sc;
 }
 function fountainWater(sc,at,width){
  const {x,y}=point(at),name='aurel_fountain';
  const [cw,ch]=AUREL_ASSETS[name],height=width*ch/cw;
  sc.props.push({y:y+.06,draw(){
   if(!inView(x,y,width*1.45)||F.reduced.matches)return;
   cx.save();cx.beginPath();cx.ellipse(x,y-height*.18,width*.34,height*.115,0,0,TAU);
   cx.clip();F.sprite(name,F.motion(5,x*.009)%4,x,y,width);
   for(let i=0;i<12;i++){
    const p=(G.time*.52+i*.157)%1,s=i%3===0?2:1;
    const px=x+Math.sin(i*2.1)*(12+p*width*.09),py=y-height*.2-Math.sin(Math.PI*p)*14;
    cx.globalAlpha=Math.sin(Math.PI*p)*(i%4===0?.76:.46);cx.fillStyle=i%3===0?'#e8feff':'#8ad8ff';
    cx.fillRect(Math.round(px),Math.round(py),s,s);
   }
   cx.restore();
  }});
 }
 const rooms={
  cathedral:{size:[14,9],desk:5,feature:'Cathedral lectern'},archive:{size:[13,9],desk:0,feature:'Archive lectern'},
  forge:{size:[12,8],desk:2,feature:'Light Forge counter'},apothecary:{size:[13,9],desk:1,deskAt:[6.78,2.6],feature:'Apothecary counter',bed:2},
  inn:{size:[14,9],desk:4,feature:'Inn counter',hearth:true},
  barracks:{size:[12,8],desk:3,deskAt:[6.78,2.6],feature:'Watch roster',bed:2},range:{size:[13,9],desk:3,feature:'Training register'},
  supplies:{size:[11,8],desk:1,feature:'Supply counter'},cottage:{size:[11,9],bed:1,hearth:true},
  wayfarer:{size:[11,8],desk:5,feature:'Travel chart'},
  bell:{size:[10,9],desk:5,feature:'Bell records'},
  home_solren:{size:[10,8],desk:2,bed:1},home_elarin:{size:[10,8],desk:1,bed:1,alt:true},
  home_iriel:{size:[11,8],desk:5,bed:1,deskAt:[7.02,2.57]},home_nema:{size:[10,8],desk:0,bed:1,alt:true},
  home_serelle:{size:[11,8],desk:4,bed:1,hearth:true},home_aris:{size:[10,8],desk:3,bed:1,alt:true}
 };
 function leaveHall(){U.visit(town.id,door(places.get('hall'),.78))}
 function room(b){
  if(b.id==='hall')return ASHEN_TOWN.build('hall','aurelhaven');
  const def=rooms[b.id],[w,h]=def.size,mid=(w-1)/2,cottage=b.id==='cottage';
  const sc=A.scene({id:'aurel-'+b.id,region:'aurel',place:b.name,art:'aurel',interior:true,entry:[mid,h-2.42],
   hint:'Leave through the doorway on the south wall.',grid:grid(w,h,[[1,1,w-2,h-2]])});
  sc.walls.push({x:CELL,y:CELL,w:sc.w-2*CELL,h:64});
  const leave=()=>U.visit(town.id,door(b)),exit=point([mid,h-1.5]);
  RETURN_SIGNS.add(sc,point([mid,h-1.82]),'Aurelhaven',leave,59);
  sc.zones.push({x:exit.x-29,y:exit.y-19,w:58,h:26,onEnter:leave});
  const fit=([x,y])=>[1+(x-1)*(w-3)/8,1+(y-1)*(h-3)/6];
  const decor=(slot,at,w,foot,kind)=>{
   const item=F.prop(sc,'aurel_cottage_furniture',slot,fit(at),w,foot);
   if(cottage&&kind){
    item.p.draw=item.draw;
    item.p.decor={kind,x:item.x,y:item.y,wall:item.wall};
   }
   return item;
  };
  const fixture=(i,at,w,foot)=>
   AUREL_ASSETS.aurel_workroom_props?F.prop(sc,'aurel_workroom_props',i,fit(at),w,foot):
    decor(3,at,w,foot);
  const near=([x,y])=>fit([x,y+.53]);
  const at=fit(def.alt?[3.34,4.97]:[5.15,5.35]),rug=F.prop(sc,'aurel_rug',0,at,162);
  rug.p.y=-10;
  if(cottage){rug.p.draw=rug.draw;rug.p.decor={kind:'rug',x:rug.x,y:rug.y}}
  const primary=def.deskAt??(def.alt?[7.24,2.7]:def.bed===1?[5.55,2.74]:[3.06,2.73]);
  if(def.desk!==undefined)fixture(def.desk,primary,def.desk===4?142:116,76);
  if(def.hearth){
   const at=fit([7.64,2.65]);
   F.lit(sc,'aurel_cottage_furniture',1,at,107,{foot:64,reach:108,offset:.48,always:true});
   flame(sc,at,107);
  }
  const bedAt=def.alt?[2.36,4.19]:[2.67,3.28];
  if(def.bed)decor(0,bedAt,117,83,cottage?'bed':null);
  if(def.bed===2)decor(0,[4.74,3.26],113,79);
  decor(2,cottage?[2.82,5.8]:def.alt?[7.79,5.69]:[2.33,5.68],83,58,cottage?null:'crate');
  decor(3,def.alt?[7.32,4.64]:[7.44,5.04],126,77,cottage?'relic_table':null);
  if(def.bed!==2&&def.desk!==4)F.prop(sc,'aurel_props',1,fit([8.48,3.65]),68,44);
  if(b.id==='range'){
   F.prop(sc,'aurel2_props',0,fit([5.63,2.52]),101,59);
   F.prop(sc,'aurel2_props',0,fit([7.76,2.52]),101,59);
  }
  const actions={
   cathedral:()=>talk('iriel'),archive:()=>talk('nema'),forge,apothecary:supplies,inn,
   barracks:()=>talk('aris'),range:AUREL_ARCHERY.menu,
   supplies,wayfarer:U.travel,bell:()=>AUREL_CAMPAIGN.routes('solren')
  };
  if(def.feature)A.interact(sc,near(primary),'Use',def.feature,actions[b.id],64);
  if(b.id==='wayfarer')U.actor(sc,'vaeron','Vaeron the Wayfarer',fit([6.45,4.11]),U.travel);
  const who=owner[b.id]||(b.id.startsWith('home_')&&VILLAGE_LIFE.residentsHome()?b.id.slice(5):null);
  if(who)U.actor(sc,who,people[who].name,fit([5.56,4.37]),()=>talk(who));
  if(cottage){
   A.interact(sc,near(bedAt),'Rest','Your bed',dawn,64);
   A.interact(sc,near([2.82,5.8]),'Arrange','Decoration chest',()=>COTTAGE_LAYOUT.open(),65);
   COTTAGE_LAYOUT.installRegional(sc,'aurelhaven');
  }
  return sc;
 }
 function flame(sc,at,width){
  const {x,y}=point(at);
  sc.props.push({y:y+.02,draw(){
   if(!inView(x,y,120)||F.reduced.matches)return;
   const t=G.time;
   for(let i=0;i<5;i++){
    const p=(t*(1.8+i*.21)+i*.217)%1;
    cx.globalAlpha=Math.sin(p*Math.PI)*.58;cx.fillStyle=i%2?'#feaa4d':'#fff2b2';
    cx.fillRect(Math.round(x+(i-2)*3),Math.round(y-width*.32-p*13),2,2);
   }
   cx.globalAlpha=1;
  }});
 }
 function tick(sc,dt){
  if(sc.id!==town.id)return;
  const night=VILLAGE_LIFE.residentsHome();
  for(const n of sc.npcs){
   if(!n.routePoints)continue;
   const r=n.routine;
   if(r.night!==night){r.night=night;r.path=[];r.wait=.3}
   if(Math.hypot(P.x-n.x,P.y-n.y)<55||G.time<(n.barkUntil||0)){n.moving=false;continue}
   if(r.wait>0){r.wait-=dt;n.moving=false;continue}
   if(!r.path.length){
    const target=n.routePoints[night?2:r.idx++%3];
    r.path=VILLAGER_ROUTINES.smoothRoute(sc,n,[target.x,target.y]);
    if(!r.path.length){r.wait=night?4:2;n.moving=false;continue}
   }
   const ox=n.x,oy=n.y;
   let left=n.speed*dt;
   while(left>0&&r.path.length){
    const [x,y]=r.path[0],dx=x-n.x,dy=y-n.y,len=Math.hypot(dx,dy);
    if(len<=left){n.x=x;n.y=y;r.path.shift();left-=len}
    else{n.x+=dx*left/len;n.y+=dy*left/len;left=0}
   }
   const step=n.speed*dt-left;
   n.moving=step>.01;
   if(n.moving){n.face=Math.atan2(n.y-oy,n.x-ox);n.walk+=step*Math.PI/12}
   if(!r.path.length)r.wait=night?4:1.65+r.idx%3;
  }
  if(G.time<(sc.nextBark??0))return;
  sc.nextBark=G.time+8;
  const nearby=sc.npcs.filter(n=>people[n.id]&&Math.hypot(P.x-n.x,P.y-n.y)<207);
  if(!nearby.length)return;
  const n=nearby[Math.floor(G.time/8)%nearby.length],lines=people[n.id].lines;
  n.bark=lines[Math.floor(G.time/8)%lines.length];n.barkUntil=G.time+2.75;
 }
 const has=id=>id===town.id||(typeof id==='string'&&id.startsWith('aurel-')&&(id==='aurel-hall'||Object.hasOwn(rooms,id.slice(6))));
 return {has,build:id=>id===town.id?hub():room(places.get(id.slice(6))),tick,leaveHall};
})();
