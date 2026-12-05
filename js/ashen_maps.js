/* Ashenhold site plans. Cell centers are navigation points, and lava channels
   and masonry are built from the same cells that the collision map uses. */
const ASHEN_MAPS=(()=>{
 function plan(w,h,draw){
  const tiles=Array.from({length:h},()=>Array(w).fill('#'));
  const set=(x,y,c)=>{if(x>0&&y>0&&x<w-1&&y<h-1)tiles[y][x]=c};
  function room(x,y,ex,ey,corner=1,c='.'){
   for(let j=y;j<=ey;j++)for(let i=x;i<=ex;i++)
    if(Math.min(i-x,ex-i)+Math.min(j-y,ey-j)>=corner)set(i,j,c);
  }
  function line(points,r=1.5,c='+'){
   for(let n=1;n<points.length;n++){
    const [a,b]=points[n-1],[x,y]=points[n],dx=x-a,dy=y-b,norm=dx*dx+dy*dy||1;
    for(let j=Math.floor(Math.min(b,y)-r);j<=Math.ceil(Math.max(b,y)+r);j++)
     for(let i=Math.floor(Math.min(a,x)-r);i<=Math.ceil(Math.max(a,x)+r);i++){
      const t=Math.max(0,Math.min(1,((i-a)*dx+(j-b)*dy)/norm));
      if(Math.hypot(i-a-t*dx,j-b-t*dy)<=r)set(i,j,c);
     }
   }
  }
  function pool(x,y,rx,ry){
   for(let j=y-ry;j<=y+ry;j++)for(let i=x-rx;i<=x+rx;i++)
    if(((i-x)/rx)**2+((j-y)/ry)**2<=1)set(i,j,'~');
  }
  draw(room,line,pool,set);
  return tiles.map(row=>row.join(''));
 }
 const route=draw=>plan(29,24,draw);
 const controls=(...parts)=>parts;
 const story=[
  {n:11,level:36,title:'Ash on the Wind',place:'Ashfall Woods',art:'ashfall',hint:'Follow Talla’s ore trail through Ashfall Woods.',
   job:'Read the ore trail and clear the Ash Wolf pack',claim:'Reach Ashenhold and activate the waygate',
   entry:[14,21],arena:[15,6],trigger:[15,9],finish:[17,5],
   grid:route((r,l)=>{r(8,16,21,22,2);r(3,7,11,15,2);r(10,3,24,9,2);r(19,10,25,16,2);
    l([[14,21],[14,16],[8,12],[8,9],[16,6]],1.65);l([[14,16],[22,13],[23,8],[16,6]],1.5)}),
   nodes:controls(['ore1','Inspect','Scattered ore',[8,13],2],['ore2','Read','Caravan manifest',[23,12],5],
    ['ore3','Inspect','Talla’s trail sign',[12,8],7]),sequence:['ore1','ore2','ore3'],
   markAmbush:{mark:'ore2',at:[23,12],foes:['ash_trail_hunter','ash_trail_hunter','ash_wolf'],title:'Caravan ambush',hint:'Clear the hunters to read the caravan manifest.'},
   waveSites:[[12.5,6.5],[17.5,5.5]],
   waves:[['ash_wolf','ash_wolf','slag_imp'],['ash_wolf_elite','ash_wolf','slag_imp']],
   props:[[5,10,0,122],[8,15,1,96],[23,15,3,94],[12,5,0,117],[21,6,4,94],[19,20,6,78],[10,18,4,91]]},
  {n:12,level:37,title:'The Glass Road',place:'Obsidian Flats',art:'glassroad',hint:'Ask Orin how to cool the vents on the Glass Road.',
   job:'Cool three vents and break the Cinder Beetle nest',claim:'Report to Orin at the Glass Road marker',
   entry:[12,21],arena:[18,5],trigger:[17,8],finish:[22,5],
   tracks:[{line:[[16,15.29],[16,11.06],[16.21,10.47],[17.68,8.09],[18,7.57]],
    deck:[16,12.21,15.35]}],
   grid:route((r,l,p,s)=>{r(5,17,23,22,2);r(3,10,25,14,1);r(9,3,25,8,2);
    l([[12,21],[7,17],[7,12],[14,12],[18,8]],1.7);l([[20,20],[22,13],[22,6]],1.6);
    p(13,16,4,3);p(11,10,3,2);l([[16,14],[16,11],[18,8]],1,'=');s(16,12,'=')}),
   nodes:controls(['vent1','Cool','Road vent',[7,19],2],['vent2','Cool','Ridge vent',[6,12],2],['vent3','Cool','Nest vent',[22,12],2]),
   sequence:['vent1','vent2','vent3'],hazards:[['vent1',9,17],['vent2',8,11],['vent3',21,11]],
   markAmbush:{mark:'vent2',at:[6,12],foes:['vent_skitter','vent_skitter','cinder_beetle'],title:'Ridge vent ambush',hint:'Clear the vent skitters before cooling the ridge vent.'},
   waveSites:[[14,5.5],[19.5,5]],
   waves:[['cinder_beetle','cinder_beetle','kiln_moth'],
    ['cinder_beetle_elite','cinder_beetle','kiln_moth','glassblade_duelist']],
   props:[[18,19,5,90],[10,20,3,90],[4,12,7,105],[14,13,4,85],[24,11,6,112],[21,4,3,103],[14,5,5,95]]},
  {n:13,level:38,title:'Furnace Village',place:'Emberforge Outpost',art:'emberguard',hint:'Meet Yara in the Emberforge outpost.',
   job:'Defend the smiths and their furnace',claim:'Speak to Yara about Captain Varric',
   entry:[14,21],arena:[14,9],trigger:[14,12],finish:[18,9],defend:true,target:[14,8],
   grid:route((r,l)=>{r(9,16,20,22,2);r(5,5,23,15,2);r(2,9,6,14,1);r(22,9,26,14,1);
    l([[14,21],[14,14],[14,8]],1.6);l([[5,11],[14,11],[23,11]],1.4)}),
   waveSites:[[9.5,11],[19,11],[14,6.5]],
   waves:[['soot_bandit','soot_bandit','ash_wolf','ash_raider'],
    ['bellows_golem','ash_raider','cinder_beetle','soot_bandit'],
    ['forge_revenant','bellows_golem','ash_raider','soot_bandit','glassblade_duelist']],
   props:[[8,8,2,142],[19,7,6,110],[8,13,1,100],[20,13,7,99],[14,17,5,83],[5,11,3,93],[23,10,0,80]]},
  {n:14,level:39,title:'The Quarry Below',place:'Basalt Mines',art:'mines',hint:'Meet Dren near the lift. Find Varric and the trapped miners.',
   job:'Balance the lift and defeat Rockmaw in the lower gallery',claim:'Free Varric and the miners',
   entry:[13,21],arena:[16,5.5],trigger:[18,8],finish:[21,5],boss:'rockmaw',
   rockmawHoles:[[16,4],[20.5,5.5],[16,7],[10,5.5]],rockmawCheckpoint:[18,7.7],
   grid:route((r,l,p)=>{r(7,17,20,22,1);r(3,10,10,16,2);r(18,10,25,16,2);r(8,3,24,8,2);
    l([[13,21],[13,17],[7,14],[7,11],[12,7]],1.6);l([[13,17],[22,14],[21,7]],1.5);p(14,13,4,3)}),
   nodes:controls(['lift','Repair','Mine lift',[11,19],0],['weight','Fit','Counterweight',[7,12],1],
    ['brake','Release','Lift brake',[21,12],7]),sequence:['lift','weight','brake'],ordered:true,
   patrol:['Basalt side gallery',[7,14],['rock_crawler','rock_crawler','slag_imp','bellows_golem']],
   markAmbush:{mark:'brake',at:[21,12],foes:['basalt_mauler','rock_crawler','slag_imp'],title:'Lift brake patrol',hint:'Clear the east gallery before releasing the lift brake.'},
   props:[[17,19,5,110],[5,14,4,113],[9,11,3,68],[23,12,2,108],[12,6,5,93],[20,7,6,72],[23,5,0,95]]},
  {n:15,level:40,title:'The Ember Vault',place:'Ember Vault',art:'embervault',hint:'Follow Yara’s regulator trail into the Ember Vault.',
   job:'Redirect the heat and line up the vault span',claim:'Retrieve the heat regulator',
   entry:[14,21],arena:[15,5],trigger:[15,8],finish:[19,6],turn:[14,13],
   grid:route((r,l,p,s)=>{r(7,16,21,22,2);r(6,3,23,10,2);r(4,12,9,17,1);r(20,12,25,17,1);
    l([[11,19],[7,16],[7,14]],1.5);l([[17,19],[23,16],[23,14]],1.5);
    l([[14,18],[14,7]],1.1);p(14,13,5,3);for(let y=10;y<=16;y++)s(14,y,'=')}),
   nodes:controls(['heat1','Redirect','West heat switch',[7,15],0],['heat2','Redirect','East heat switch',[23,15],1],
    ['turn','Turn','Bridge wheel',[14,17.1],5]),sequence:['heat1','heat2','turn'],
   waves:[['obsidian_sentinel','obsidian_sentinel','forge_revenant','rock_crawler'],
    ['ember_vault_guard','obsidian_sentinel','forge_revenant','cinder_beetle']],
   props:[[10,19,3,109],[19,19,4,91],[11,6,4,90],[21,6,7,96],[8,8,6,108],[12,4,5,84]]},
  {n:16,level:41,title:'The Red Convoy',place:'Ashfall Convoy Route',art:'ashfall',hint:'Find Talla’s wagons on the southern ash road.',
   job:'Escort Talla’s two cargoes to the north ridge',claim:'Deliver the convoy at the depot marker',
   entry:[7,21],arena:[16,12],trigger:[8,19],finish:[22,5],
   escort:[[9,18],[13,16],[15,12],[19,9],[22,6]],
   grid:route((r,l)=>{r(3,17,11,22,2);r(10,13,19,18,2);r(12,8,23,14,2);r(17,3,26,9,2);
    l([[7,21],[9,18],[13,16],[15,12],[19,9],[22,6]],1.7);
    l([[9,18],[6,13],[10,10],[15,12]],1.4)}),
   waves:[['ash_raider','ash_wolf','ash_wolf','soot_bandit'],
    ['glassblade_duelist','ash_raider','soot_bandit','ash_wolf'],
    ['glassblade_duelist','glassblade_duelist','ash_raider','soot_bandit','ash_wolf'],
    ['captain_scorra','ash_raider','ash_raider','glassblade_duelist','ash_wolf']],
   props:[[5,19,7,94],[9,21,5,105],[11,15,0,117],[18,15,3,88],[20,12,0,114],[24,6,5,100],[18,5,1,94]]},
  {n:17,level:42,title:'The Sleeping Kiln',place:'Magma Foundry',art:'foundry',hint:'Bring Brannoc’s bellows pattern from his Thornwick forge.',
   job:'Fit the bellows, open the coolant valve, and defeat the Kiln Heart',claim:'Stabilize the kiln',
   entry:[13,21],arena:[14,6],trigger:[14,8.6],finish:[19,7.1],boss:'kiln_heart',
   kilnCheckpoint:[14,8.6],kilnVents:[[14,4.05],[16.45,6],[14,7.95],[11.55,6]],
   grid:route((r,l,p)=>{r(7,17,21,22,2);r(4,8,10,17,1);r(18,8,24,17,1);r(8,3,21,9,2);
    l([[13,21],[8,17],[7,11],[13,8],[14,6]],1.7);l([[16,20],[22,15],[21,9],[14,6]],1.6);
    p(14,14,2,4);p(17,12,1,3)}),
   nodes:controls(['bellows','Fit','Kiln bellows',[8,13],4],['coolant','Open','Coolant valve',[21,12],7]),
   sequence:['bellows','coolant'],hazards:[['coolant',20,10],['coolant',7,11]],
   patrol:['Foundry east gallery',[22,15],['bellows_golem','bellows_golem','slag_imp','slag_imp','kiln_moth']],
   props:[[9,19,0,101],[18,19,2,106],[6,12,5,130],[20,15,6,101],[9,6,3,104],[19,4,7,102]]},
  {n:18,level:43,title:'The Burnt Archive',place:'Scorched Archive',art:'burntarchive',hint:'Consult Sera and recover the three entries in the extraction ledger.',
   job:'Reassemble the extraction order and silence its guardians',claim:'Read the Silverrun route with Sera',
   entry:[14,21],arena:[14,6],trigger:[14,9],finish:[17,5],
   grid:route((r,l)=>{r(9,16,19,22,2);r(3,10,11,18,1);r(17,10,25,18,1);r(8,3,21,9,2);
    l([[14,21],[14,16],[14,7]],1.7);l([[5,14],[14,14],[23,14]],1.5);l([[6,11],[14,8],[23,11]],1.4)}),
   nodes:controls(['mine','Read','Record I · Extraction',[7,14],3],['forge','Read','Record II · Transfer',[22,15],2],
    ['tide','Read','Record III · Silverrun',[17,11],7]),sequence:['mine','forge','tide'],ordered:true,
   waveSites:[[10,6.5],[18.5,7],[14,5.5]],
   waves:[['scribe_spirit','scribe_spirit','pyre_cultist','forge_revenant'],
    ['pyre_cultist','pyre_cultist','scribe_spirit','obsidian_sentinel','forge_revenant'],
    ['scribe_spirit','scribe_spirit','pyre_cultist','obsidian_sentinel','magma_husk']],
   props:[[10,19,0,107],[18,19,4,84],[5,13,0,128],[23,13,0,115],[14,15,5,82],[10,6,6,99],[19,6,0,100]]},
  {n:19,level:44,title:'Three Fires',place:'Volcanic Peaks',art:'peaks',hint:'Read the beacon order on the peak stones.',
   job:'Light Shelter, Forge and Summit before facing the drakes',claim:'Open the road to the Forge Cathedral',
   entry:[14,21],arena:[15,5],trigger:[15,8],finish:[17,5],
   grid:route((r,l,p)=>{r(9,17,20,22,2);r(3,9,10,16,2);r(18,9,25,16,2);r(10,3,21,8,2);
    l([[14,21],[9,16],[6,12],[13,7],[16,5]],1.6);l([[14,20],[22,15],[22,11],[16,7]],1.6);
    p(11,13,2,4);p(17,10,2,3);p(19,14,2,1)}),
   nodes:controls(['shelter','Light','I · Shelter beacon',[6,12],0],['forge','Light','II · Forge beacon',[22,12],0],
    ['summit','Light','III · Summit beacon',[13,7],0]),sequence:['shelter','forge','summit'],ordered:true,
   hazards:[['shelter',7,15],['forge',21,14],['summit',16,8]],
   waveSites:[[12.5,6],[18,6],[15,5]],
   waves:[['kiln_moth','kiln_moth','fire_drake','rock_crawler'],
    ['fire_drake','fire_drake','magma_husk','rock_crawler','kiln_moth'],
    ['fire_drake','fire_drake','magma_husk','magma_husk','pyre_cultist','kiln_moth']],
   props:[[18,19,5,118],[9,18,4,103],[4,13,3,92],[24,13,7,95],[13,5,6,113],[19,6,1,90]]},
  {n:20,level:45,title:'The Cinder Regent',place:'Forge Cathedral',art:'cathedral_forge',hint:'Use the forge vents to expose the Regent’s core.',
   job:'Redirect both cathedral vents and release the Regent',claim:'Recover Flame Fragment I and Yara’s testimony',
   entry:[14,21],arena:[14,7],trigger:[14,12],finish:[14,5],boss:'cinder_regent',regentCheckpoint:[14,12.5],
   grid:route((r,l,p)=>{r(10,17,18,22,1);r(6,4,22,14,2);r(3,7,7,12,1);r(21,7,25,12,1);
    l([[14,21],[14,14],[14,6]],1.9);p(8,10,2,2);p(20,10,2,2)}),
   nodes:controls(['vent1','Redirect','West cathedral vent',[10,12],0],['vent2','Redirect','East cathedral vent',[18,12],0]),
   sequence:['vent1','vent2'],hazards:[['vent1',11,9],['vent2',17,9]],
   patrol:['Cathedral outer nave',[14,16.5],['pyre_cultist','pyre_cultist','obsidian_sentinel','forge_revenant','magma_husk','bellows_golem']],
   props:[[10,7,2,98],[18,7,2,98],[7,12,3,85],[21,12,3,85],[12,17,1,80],[16,17,1,80],[14,3.9,7,128]]}
 ];
 const extra=[
  {id:'defense',n:20,place:'Emberguard Bastion',art:'emberguard',entry:[14,20],arena:[14,8],trigger:[14,15],finish:[14,14],target:[14,10],defend:true},
  {id:'pocket',n:15,place:'Ember Pocket',art:'emberpocket',entry:[14,20],arena:[14,8],trigger:[14,12],finish:[16,8],
   nodes:controls(['cool','Open','Cooling valve',[10,13],0]),sequence:['cool'],waves:[['forge_revenant','bellows_golem','magma_husk','slag_imp']],
   props:[[9,9,4,110],[19,8,2,94],[10,16,3,90],[19,16,7,102]]},
  {id:'titan',n:20,place:'Gorvath’s Hollow',art:'gorvath',entry:[14,20],arena:[14,8],trigger:[14,13],finish:[16,7],boss:'gorvath',
   titanCheckpoint:[14,13.45],
   nodes:controls(['pit1','Light','Lower mining brazier',[10,13],0],['pit2','Light','East mining brazier',[18,12],0],
    ['pit3','Light','Summit mining brazier',[14,9],0]),sequence:['pit1','pit2','pit3'],
   props:[[10,8,2,113],[18,8,6,105],[8,14,5,91],[20,14,7,95]]},
  {id:'vault',n:20,place:'Obsidian Treasure Vault',art:'obsidianvault',entry:[14,20],arena:[14,8],trigger:[14,13],finish:[14,7],
   nodes:controls(['wheel','Align','Obsidian dial',[11,12],3],['grate','Lift','Vault grate',[17,12],4]),
   sequence:['wheel','grate'],ordered:true,waves:[['obsidian_sentinel','obsidian_sentinel','forge_revenant','rock_crawler']],
   props:[[10,8,2,97],[18,8,7,118],[9,14,5,99],[19,14,0,94]]},
  {id:'elites',n:19,place:'Obsidian Vein',art:'mines',entry:[14,20],arena:[14,8],trigger:[14,13],finish:[15,9],
   waves:[['magma_husk_elite','magma_husk_elite','rock_crawler','rock_crawler']],props:[[10,8,4,113],[18,8,5,102],[9,14,3,76]]}
 ].map(m=>({...m,grid:route((r,l,p)=>{r(9,16,19,21,2);r(6,5,22,15,2);
  l([[14,20],[14,12],[14,8]],1.8);if(m.id==='pocket'||m.id==='titan'){p(8,10,2,2);p(20,10,2,2)}})}));
 const hubCols=35,hubRows=29,hubAt=([x,y])=>[(x+.5)*hubCols/29-.5,(y+.5)*hubRows/24-.5];
 // Ashenhold's streets, in the same planning units as the buildings: every door opens onto one of them.
 const streets=[
  [[13,21],[13,13]],                                   // waygate up to the forge plaza
  [[13,16.7],[3.6,16.7]],[[4,15.6],[4,16.7]],          // west street: duel arena and the miners' houses
  [[4.4,20.75],[11.5,20.75]],                          // south-west lane: inn and your cottage
  [[13,18.75],[23.6,18.75]],[[17,18.75],[17,22.6]],[[23.4,18.75],[24,21.6]], // east street: hall, supplies, station
  [[3,7.6],[6,6.7],[16.8,6.7],[22,7.6],[24.6,8.2]],   // north lane: mining office, smiths and the guardhouse
  [[10.8,9.9],[10.8,6.7]],[[15.9,9.9],[15.9,6.7]],     // two lanes from the plaza to the north lane
  [[9,5.5],[9,6.7]],[[17,5.5],[17,6.7]],[[24.85,4.7],[24.6,8.2]],[[24,11.6],[24.6,8.2]],
  [[19,11.6],[17.2,11.6]],[[7,12.6],[10.4,12.4]]       // workshop and caravan depot to the plaza
 ];
 const hub={id:'hub',place:'Ashenhold',art:'ash',entry:hubAt([13,21]),
  tracks:[
   {line:[[6.72,24],[6.72,19.54],[6.89,18.68],[7.37,17.55],[7.37,16.42],[7.38,15.35],[7.48,14.47],
    [8.01,13.85],[8.73,13.64],[17.6,13.64],[18.65,13.43],[19.52,13.09],
    [20.7,13.07],[21.38,13.12],[22.04,13.48],[22.27,14.31],
    [22.27,15.53],[21.94,16.68],[21.55,17.85],[21.55,24]]},
   {line:[[-1,8.57],[8.75,8.57],[9.47,8.85],[10.05,9.67],[10.28,10.58],[10.28,12.55],
    [10.09,13.01],[9.66,13.4],[9.11,13.6],[8.73,13.64],[8.4,13.74]]},
   {line:[[16.13,13.64],[16.67,13.52],[17.01,13.17],[17.12,12.58],[17.12,10],
    [17.32,9.26],[17.67,8.79],[18.18,8.59],[29,8.59]]},
   {line:[[12.56,13.64],[13.29,13.71],[13.88,14],[14.29,14.43],[14.55,15.01],
    [14.64,16.05],[14.64,21.48],[14.56,22.1],[14.43,22.78],[14.43,24]]}
  ].map(route=>({line:route.line.map(hubAt)})),grid:plan(hubCols,hubRows,(r,l,p,s)=>{
  r(2,2,32,27,2);
  // Paved squares ('p') and cobbled streets ('+') are walkable; they only change how the ground is painted.
  const square=(x,y,ex,ey)=>{const [a,b]=hubAt([x,y]),[c,d]=hubAt([ex,ey]);r(Math.round(a),Math.round(b),Math.round(c),Math.round(d),1,'p')};
  const street=(points,w=.62)=>l(points.map(hubAt),w);
  for(const way of streets)street(way);
  square(10.4,9.7,17.2,12.9);square(11.3,20.2,14.8,22.8);
  // Mark the two rail crossings through the lava on the same grid as collision.
  const [west,wy]=hubAt([7,17]),[east,ey]=hubAt([22,14]);
  p(Math.round(west),Math.round(wy),4,1);p(Math.round(east),Math.round(ey),5,1);
  for(const [x,y] of [[west,wy],[east,ey]])for(let dy=-1;dy<=1;dy++)s(Math.round(x),Math.round(y)+dy,'=');
 })};
 const buildings=[
  ['mining_office','Basalt Mining Office',6,6,330,'dren'],
  ['emberforge','Emberforge',13,9,464,'yara'],
  ['guardhouse','Captain’s Guardhouse',22,7,330,'varric'],
  ['archive','Emberwake Archive',24,11,262,'sera'],
  ['workshop','Master’s Workshop',19,11,302,'orin'],
  ['supplies','General Supplies',23,18,260,'supplies'],
  ['caravan_depot','Caravan Depot',7,12,325,'talla'],
  ['inn','Cinder Hearth Inn',5,20,319,'bessa'],
  ['cottage_player','Your Ashenhold Cottage',10,20,246,'cottage'],
  ['hall','Hall of Legends',18,18,334,'aldren'],
  ['wayfarer','Wayfarer Station',17,22,250,'vaeron'],
  ['hammer_arena','Hammer Duel Arena',9.55,15.93,286,'hammer'],
  ['house_a','Smiths’ Residence',9,5,224,'home_yara'],
  ['house_b','Miners’ Residence',4,15,226,'home_dren'],
  ['house_c','Archive Residence',17,5,224,'home_sera'],
  ['house_a','Caravan House',24,21,212,'home_talla'],
  ['house_b','Guard Residence',24.85,4.1,212,'home_varric'],
  ['house_c','Innkeeper’s Quarters',3,7,208,'home_bessa']
 // Drawn at about four-fifths of their first size so they sit at the same scale as Reedhaven and Astravale beside the knight.
 ].map(([art,name,x,y,width,role])=>[art,name,...hubAt([x,y]),Math.round(width*(art==='emberforge'?.78:.82)),role]);
 return {story,extra,hub,hubAt,buildings};
})();
