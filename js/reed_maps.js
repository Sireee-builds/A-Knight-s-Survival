/* Reedhaven’s dry paths, house footprints and adventure layouts. Coordinates are in terrain cells. */
const REED_MAPS=(()=>{
 const CELL=96;
 const point=([x,y])=>({x:(x+.5)*CELL,y:(y+.5)*CELL});
 function grid(width,height,areas,fill='~'){
  const rows=Array.from({length:height},()=>Array(width).fill(fill));
  for(const [left,top,right,bottom,tile='.'] of areas)
   for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++)rows[y][x]=tile;
  return rows.map(row=>row.join(''));
 }
 const hub={id:'hub',place:'Reedhaven',art:'reed',entry:[16.1,9.31],grid:grid(34,28,[
  [12,3,22,6],[10,6,23,20],[14,10,19,14,'+'],[13,11,20,13,'+'],[15,15,18,15,'+'],[10,16,11,17,'~'],[20,17,21,18,'~'],[4,4,10,8],[4,8,11,14],
  [3,11,12,16],[2,15,10,23],[4,23,9,24],[7,18,12,22],
  [21,11,30,13],[24,8,31,16],[27,3,31,9],[26,3,28,5],
  [21,16,30,23],[24,23,31,25],[25,15,28,20],[12,20,20,24],[14,24,19,26]
 ])};
 const buildings=[
  ['steward_hall','Steward Hall','neris',16.2,7.9,250],
  ['fishing_hall','Fisherman’s Market','marla',6.7,11.1,218],
  ['tournament','Tournament Pavilion','tournament',5.5,14.9,225],
  ['ferry_house','Ferry House','olan',17.4,22.3,174],
  ['levee_workshop','Levee Workshop','selka',27.5,10.2,228],
  ['inn','Tidepot Inn','tavin',5.9,6.1,214],
  ['pearl_exchange','Pearl Exchange','nerel',9.4,6.2,166],
  ['marsh_lodge','Marsh Guide’s Lodge','anwen',29.1,5.7,167],
  ['supplies','General Supplies','supplies',10.4,10.6,172],
  ['cottage_player','Your Cottage','cottage',24,19,166],
  ['hall','Hall of Legends','hall',21.9,8.1,212],
  ['wayfarer','Wayfarer Station','wayfarer',22,12.4,173],
  ['home_tavin','Tavin’s House','home_tavin',4.1,18.3,165],
  ['house_a','Marla’s House','home_marla',7.2,18.55,163],
  ['house_b','Olan’s House','home_olan',5.15,22.1,162],
  ['house_c','Neris’s House','home_neris',8.95,21.95,171],
  ['home_selka','Selka’s House','home_selka',28.1,15.2,169],
  ['home_anwen','Anwen’s House','home_anwen',29.1,19.2,162],
  ['home_nerel','Nerel’s House','home_nerel',27.1,23.25,162]
 ].map(([asset,name,id,x,y,width])=>({asset:'bld_reed_'+asset,name,id,at:[x,y],door:[x,y+.43],width}));
 const route=[ [15,12], [12,10], [10,13], [7,13], [5,16], [8,19], [10,20],
  [13,19], [16,22], [19,20], [23,20], [27,20], [27,16], [29,12], [29,7], [24,12],
  [20,15], [19,10], [18,6], [14,8], [9,7], [6,8] ];
 const people={
  neris:{name:'Steward Neris',barks:['Keep the upper boards clear.','There’s room for everyone on the dry side.'],trip:[0,17,9,14]},
  olan:{name:'Olan the Ferryman',barks:['Watch how the water pulls at that post.','I’ll check the mooring before dark.'],trip:[8,9,7,4]},
  marla:{name:'Marla the Fishmonger',barks:['Fresh catch by the western rail.','Save the good baskets for the ferry.'],trip:[3,4,0,8]},
  selka:{name:'Selka the Engineer',barks:['Hear that? The wheel’s running true.','The sluice needs a steady hand.'],trip:[13,12,16,8]},
  tavin:{name:'Tavin the Cook',barks:['Stew’s on at the Tidepot.','Could use more herbs from the market.'],trip:[21,20,3,7]},
  nerel:{name:'Nerel the Pearlkeeper',barks:['Freshwater pearls are rarely round.','The court still has its secrets.'],trip:[20,1,11,16]},
  anwen:{name:'Anwen the Marsh Guide',barks:['Follow the marked reeds.','Look for the herons where the water slows.'],trip:[14,13,18,5]},
  reed_fisher:{name:'Reedhaven Fisher',barks:['I saw a silverfin off the southern dock.'],trip:[4,7,8,13,2]},
  reed_child:{name:'Reedhaven Child',barks:['I counted six boats today!','Can you whistle like a heron?'],trip:[5,6,0,12,3]}
 };
 const m=(n,title,place,art,level,entry,goal,foe,areas,spots,decor=[])=>({
  n,id:String(n),title,place,art,level,entry,goal,foe,spots,decor,grid:grid(28,23,areas)
 });
 const story=[
  m(21,'Downriver','Reedhaven Docks','reed',45,[13,20],'Follow Olan’s tide marks and clear the dock of River Lurkers.','river_lurker',
   [[10,16,17,21],[11,12,16,16],[6,9,21,12],[5,6,12,10],[16,5,22,10],[12,6,16,8,'+']],
   [[13,18],[9,11],[18,10],[15,7]],[[0,6,10],[6,20,8],[5,10,16],[2,16,7]]),
  m(22,'The Reed Maze','Silverrun Reed Maze','reedmaze',46,[3,19],'Follow Anwen’s three reed signs in order.','reed_stalker',
   [[2,14,6,20],[5,14,14,16],[12,7,15,15],[9,4,15,8],[15,5,22,7],[21,5,24,14],[17,13,24,18],[9,9,12,11]],
   [[6,15],[13,8],[22,10],[20,16]],[[2,6,13],[4,10,5],[6,23,14],[7,23,6],[5,11,10],[1,5.2,16.7,62],[3,15.75,8.8,77]]),
  m(23,'Sunken Causeway','Sunken Causeway','causeway',48,[12,20],'Disarm two pylons, then cross the timed floodgate for the sluice key.','drowned_guard',
   [[8,16,17,21],[8,12,17,16],[12,11,13,12,'D'],[10,6,16,10],[12,6,13,11],[18,5,23,11],[14,5,19,7],[4,13,8,16]],
   [[10,16],[15,14],[12.5,12.9],[20,7]],[[5,15,8],[6,6,16],[7,15,9],[5,9.2,17.2,96],[7,16.6,13.25,62]]),
  m(24,'The Ferryman','Mangrove Channels','mangrove',49,[23,20],'Search the cargo and get Olan out of the mangroves.','eel_swarm',
   [[19,15,25,21],[14,15,19,17],[11,10,16,17],[7,10,11,12],[4,9,8,15],[4,5,6,9],[5,4,14,7],[14,4,20,7],[19,7,22,10]],
   [[16,16],[6,13],[10,6],[20,8]],[[3,3,13,150],[4,9,10],[7,14,7],[1,23,17],[0,19.65,8.52,120],[5,5.4,14.38,54],[3,11.8,5.4,145]]),
  m(25,'Vault of Tides','Vault of Tides','tidevault',50,[6,19],'Lower the water to expose the crossing and recover the tide chart.','shell_sentry',
   [[3,15,10,20],[7,13,9,15],[8,7,9,12,'T'],[8,7,21,8,'T'],[19,3,24,8],[19,9,23,13],[5,4,9,5]],
   [[7,15],[11,7.5],[20,7],[22,4]],[[3,7,12],[5,23,12],[6,20,4],[7,13,8]]),
  m(26,'The Pearl Debt','Reedhaven Hamlet','hamlet',52,[14,20],'Trace the missing food and recover the stolen supplies.','marsh_brigand',
   [[10,17,18,21],[12,10,16,17],[6,9,21,14],[5,5,10,9],[18,5,23,9],[13,4,15,10],[3,11,6,15],[21,11,24,15]],
   [[13,16],[8,7],[20,7],[22,13]],[[0,7,10],[4,17,12],[6,5,13],[7,15,6],[5,22,8],[0,6.3,6.45,112],[6,18.75,6.15,81]]),
  m(27,'Moonlit Basin','Moonlit Basin','moonbasin',53,[13,20],'Light Old Moss’s lantern and follow the three spirits.','moon_wraith',
   [[10,17,16,21],[10,12,12,17],[5,10,12,13],[4,5,8,10],[8,5,14,7],[13,6,15,13],[15,11,22,14],[21,7,25,16]],
   [[12,18],[6,8],[14,12],[23,10]],[[3,9,13],[4,5,6,134],[2,15,5],[6,23,8],[7,20,14],[4,15.7,17.5,138],[3,11.5,19.13,63]]),
  m(28,'The Drowned Court','Drowned Palace','drownedcourt',55,[13,20],'Recover the decree and bring the court’s testimony back to Sera.','royal_revenant',
   [[11,16,16,21],[8,13,20,16],[8,9,11,13],[17,9,20,13],[8,6,20,9],[11,3,17,6],[13,8,15,13]],
   [[10,12],[19,12],[14,8],[14,4]],[[0,14,3],[2,9,9],[3,19,8],[5,9,16],[7,18,6],[4,12.05,4.9,97],[3,16.18,5.25,103]]),
  m(29,'The Last Levee','Silverrun Levee','levee',57,[5,19],'Reroute the valves and hold the levee against three waves.','flood_beast',
   [[3,15,8,20],[7,14,19,18],[17,9,23,17],[21,5,25,12],[9,12,11,15],[11,11,17,13],[18,5,21,8]],
   [[8,16],[16,15],[21,10],[23,7]],[[0,6,16],[3,13,15],[4,17,16],[5,22,8],[7,24,6],[2,19.25,9.37,128],[6,23.38,11.2,101]]),
  m(30,'The Tidemother','Tidal Sanctuary','sanctuary_tide',59,[13,20],'Stabilize the valves, free the Tidemother and recover the seal.','tidemother',
   [[10,16,17,21],[12,13,15,16],[7,9,21,13],[6,5,11,9],[17,5,22,9],[11,6,17,11],[12,3,16,7]],
   [[9,7],[19,7],[14,12],[14,4]],[[3,12,14],[2,13,6],[4,20,9],[7,8,9],[6,8,12],[5,15.8,8.35,91],[4,15.9,4.65,109]])
 ];
 const optional=[
  {...m(0,'Drowned Reflection','Drowned Reflection','drownedref',52,[13,20],'Recover the reflection pearl.','shell_sentry',
   [[10,16,17,21],[12,10,15,16],[7,6,20,11],[11,4,16,7]],[[13,14],[10,8],[18,8],[14,5]],[[4,17.9,6.95,114],[6,11.2,6.74,86],[7,14,4.4,125]]),id:'reflection',after:25},
  {...m(0,'Silent Basin','Silent Basin','silentbasin',55,[13,20],'Find the memory in the quiet basin.','moon_wraith',
   [[10,16,17,21],[9,11,18,17],[10,7,17,12],[7,4,20,8]],[[13,16],[10,12],[15,10],[15,6]],[[3,9.9,8.15,109],[5,19.3,6.8,108],[6,13.68,7.45,55],[7,15.1,16.15,80]]),id:'silent',after:27},
  {...m(0,'Sunken Treasury','Sunken Treasury','sunkentreasury',58,[13,20],'Recover the treasure of the Drowned King.','royal_revenant',
   [[10,15,17,21],[12,12,15,15],[8,7,19,13],[10,3,17,8]],[[13,15],[10,11],[17,9],[14,5]],[[5,11.7,5.2,111],[6,16.3,5.34,76],[7,18,8.5,102]]),id:'treasury',after:28}
 ];
 return {CELL,point,grid,hub,buildings,route,people,story,optional};
})();
