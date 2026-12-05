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
 const hub={id:'hub',place:'Reedhaven',art:'reed',entry:[16.1,9.31],grid:grid(34,30,[
  [12,3,22,6],[10,6,23,20],[14,10,19,14,'+'],[13,11,20,13,'+'],[15,15,18,15,'+'],[10,16,11,17,'~'],[20,17,21,18,'~'],[4,4,10,8],[4,8,11,14],
  [3,11,12,16],[2,15,10,23],[4,23,9,24],[7,18,12,22],
  [21,11,30,13],[24,8,31,16],[27,3,31,9],[26,3,28,5],
  [21,16,30,23],[24,23,31,25],[25,15,28,20],[12,20,20,24],[14,24,19,26],[20,24,22,25],[20,26,21,26],[19,27,22,27],
  [19,4,22,5,'+'],[20,6,21,6,'+'],[22,14,23,15,'+'],[13,17,14,18,'+'],[11,19,12,20,'+'],
  // Canals split the deck into stilt districts; '=' marks the bridges that carry the paths across.
  [12,3,12,6,'~'],[12,7,12,8,'='],[12,9,12,9,'~'],
  [24,8,25,10,'~'],[24,11,25,13,'='],[24,14,25,16,'~'],
  [15,17,16,18,'~'],[17,17,18,18,'='],[19,17,19,18,'~'],
  [2,16,9,16,'~'],[5,16,6,16,'='],[12,17,12,18,'~']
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
 const ferryBarge={deck:[12,1,18,2],center:[15,1.86],arena:[15,1.43],trigger:[15,3.65],boarding:[15,2.25]};
 const heronPool={arena:[19.7,12.7],trigger:[15.8,12.25],landing:[17.25,12.25],
  bounds:[16,10,23,13],waterline:14.21,ambush:[[17,13.25],[22,13.25]]};
 const sanctuaryFight={arena:[14,9.15],bounds:[8,6,20,12]};
 const treasuryFight={arena:[13.35,8.25],bounds:[8,5,19,12]};
 const waves={
  21:[['river_lurker','river_lurker','bog_toad','bog_toad'],['river_lurker','river_lurker','bog_toad','eel_swarm','eel_swarm']],
  22:[['reed_stalker','reed_stalker','silt_crab','silt_crab','reed_effigy'],['reed_stalker','silt_crab','reed_effigy','reed_effigy','bog_toad']],
  23:[['drowned_guard','drowned_guard','leech_cluster','leech_cluster','eel_swarm'],['causeway_warden','drowned_guard','drowned_guard','leech_cluster','eel_swarm','reed_stalker']],
  25:[['shell_sentry','shell_sentry','silt_crab','silt_crab','eel_swarm','drowned_guard']],
  26:[['marsh_brigand','marsh_brigand','pearl_thief','pearl_thief','reed_stalker'],['marsh_brigand','marsh_brigand','pearl_thief','pearl_thief','silt_crab','reed_effigy']],
  28:[['royal_revenant','royal_revenant','drowned_guard','drowned_guard','moon_wraith','shell_sentry'],['drowned_prince','royal_revenant','drowned_guard','drowned_guard','moon_wraith','leech_cluster','leech_cluster']],
  29:[['flood_beast','river_lurker','bog_toad','leech_cluster','leech_cluster'],['flood_beast','flood_beast','shell_sentry','drowned_guard','eel_swarm','reed_stalker'],['flood_beast','flood_beast','drowned_guard','royal_revenant','silt_crab','silt_crab','river_lurker']],
  reflection:[['shell_sentry','shell_sentry','silt_crab','drowned_guard','eel_swarm']],
  silent:[['moon_wraith','moon_wraith','reed_effigy','eel_swarm','leech_cluster','reed_stalker']]
 };
 const approaches={
  22:{mark:1,foes:['reed_darter','reed_darter','reed_stalker'],title:'Forked reed ambush',start:'Drive the darters out of the fork in the maze.',cleared:'The forked reed sign is clear.'},
  24:{mark:1,foes:['eel_swarm','eel_swarm','river_lurker','bog_toad','reed_stalker'],title:'Eel nest',start:'Clear the dry approach to Olan.',cleared:'The eel nest is clear.'},
  25:{mark:1,foes:['tidecoil_guard','tidecoil_guard','silt_crab'],title:'Low-tide watch',start:'Clear the guards on the exposed crossing.',cleared:'The tide gauge is safe to read.'},
  27:{mark:1,foes:['moon_wraith','moon_wraith','reed_effigy','reed_stalker','reed_stalker','eel_swarm'],title:'Moonlit ambush',start:'Clear the path before following the spirit.',cleared:'The first spirit drifts toward the next island.'},
  30:{mark:1,foes:['sanctuary_bell_guard','sanctuary_bell_guard','drowned_guard'],title:'East valve watch',start:'Silence the bell guards to stabilize the eastern valve.',cleared:'The eastern pressure falls.'}
 };
 // Each regional layout keeps the existing quest anchors and grows around their route.
 const chapters={
  21:{size:[39,29],chart:['#204a50','#8a644b','#c0966b'],water:'#1a525b',surface:'reed_boardwalk_surface',surfaceWash:'#9a755438',
   areas:[[12,21,15,23],[8,22,19,23],[6,12,9,16],[18,11,26,13],[23,8,27,12],
    [25,6,29,9],[26,13,27,16],[25,16,31,17],[6,9,21,9,'='],[11,13,16,14,'='],[23,11,25,12,'='],[31,14,34,17],[34,16,36,19]],
   decor:[[0,29.1,17.96,139,'reed_dock_states'],[6,23.4,12.26,88],[1,8.2,11.2,73],
    [3,20.8,10.35,74],[5,21.3,12.44,58],[5,12.15,18.6,55],[0,4.5,15.35,138],
    [5,27.8,7.65,56],[4,10.7,22.5,60],[0,23.55,17.72,139],
    [0,22.15,10.45,190,'reed_cargo_hoist',79],[1,24.5,12.65,74],[2,26.15,10.2,60],
    [4,23.58,9.86,82,'reed2_props'],[7,24.82,11.3,60],[2,9.34,11.08,63],
    [1,8.83,10.1,68],[5,11.2,15.1,54],[4,12.38,8.02,65],[5,34.66,17.2,54],[1,35.4,18.3,68],[2,34.4,19.2,60]]},
  22:{size:[40,31],chart:['#223e39','#66543b','#ab9750'],water:'#254334',terrain:2,
   areas:[[2,20,7,23],[2,17,3,20],[2,10,6,14],[3,8,5,10],[6,14,6,15,'='],[7,15,12,15,'='],
    [13,10,14,14,'='],[13,7,21,7,'='],[21,14,23,16,'='],[24,13,29,18],[28,10,30,14],
    [26,7,31,10],[3,12,3,12,'#'],[8,14,10,14,'#'],[26,14,26,15,'#'],[27,8,28,8,'#'],[30,8,34,11],[33,10,36,14],[34,12,35,12,'#']],
   decor:[[2,2.6,14.6,124],[2,4.6,17.4,111],[2,11.6,15.8,113],[4,15.6,6.35,122],[1,28.7,12.3,92],
    [7,25.55,15.8,58],[2,25.45,16.13,112],[5,29.4,9.4,107],[6,4.1,22.63,119],[2,8.5,9.2,129],
    [2,9.6,14.18,131],[2,10.64,16.43,104],[7,11.58,13.57,83],[1,12.42,13.3,82],[2,14.28,12.58,102],
    [2,15.45,15.57,119],[7,9.75,16.32,71],[3,12.5,17.13,97],[2,19.4,5,112],[2,23.5,7.93,103],[2,32.4,9.55,117],[7,35.7,13.75,77],[5,35.32,11.23,101]]},
  23:{size:[40,30],chart:['#26444d','#626966','#a8a796'],water:'#203f50',terrain:1,
   areas:[[9,20,16,23],[2,13,5,16],[2,10,4,13],[17,14,22,17],[21,13,25,16],[20,13,21,13,'#'],
    [6,15,11,15,'='],[12,13,13,16,'='],[12,6,13,10,'='],[14,7,22,7,'='],
    [20,5,28,5],[23,5,27,8],[26,6,29,11],[23,9,24,9,'#'],[24,15,28,17],[27,14,30,18]],
   decor:[[5,3,11.4,116],[7,24.1,15.4,90],[6,11.2,21.65,61],[5,16.4,5.85,119],[5,26.5,7.9,124],
    [7,27.65,9.25,91],[7,7.2,12.75,75],[6,3.5,13.3,64],
    [3,9.27,13.25,109,'drownedcourt_props'],[3,16.4,13.25,112,'drownedcourt_props'],
    [5,16.2,17.1,121],[7,7.75,15.83,69],[6,21.2,16.4,62],[5,19.15,15.45,109],[3,18.3,6.15,112,'drownedcourt_props'],[5,28.25,15.7,112],[7,29.42,17.6,72]]},
  24:{size:[41,31],chart:['#1d453f','#63533a','#ae8759'],water:'#123d35',surface:'reed_boardwalk_surface',surfaceWash:'#293b2f6a',
   areas:[[20,21,28,23],[24,18,29,21],[13,16,22,16,'='],[12,11,14,16,'='],[5,10,12,11,'='],
    [5,7,6,10,'='],[6,6,19,6,'='],[20,8,27,9,'='],[24,7,28,10],[25,10,29,13],
    [12,9,12,9,'#'],[20,10,20,10,'#'],[25,12,25,12,'#'],[19,19,20,20,'#'],[26,21,31,24],[30,23,34,25],[29,23,33,23,'='],
    [...ferryBarge.deck,'B'],[15,3,15,3,'=']],
   decor:[[3,13.15,15.05,171],[3,7.35,11.95,164],[3,17.2,7.86,174],[3,26.9,9.8,155],
    [0,27,12.45,156],[7,25.7,10.45,75],[7,16.65,17.95,71],[1,30.35,10.25,137],
    [3,23.15,22.65,163],[3,4.3,6.4,158],[6,25.1,22,84],
    [3,7.95,5.05,184,'mangrove_props',0,true],[3,12.18,8.22,176],[2,12.92,8.37,126,'reed2_props'],[1,11.05,8.98,86,'reed2_props'],
    [3,8.5,8.65,163,'mangrove_props',0,true],[2,9.15,9.03,101,'reed2_props'],[7,12.49,7.11,68],
    [3,10.25,12.3,167],[2,17.52,17.3,101,'reed2_props'],[3,31.24,11.32,185,'mangrove_props',0,true],[3,32.42,25.92,174],[7,33.8,24.33,71],[6,30.3,23.9,88]]},
  25:{size:[41,30],chart:['#274958','#646477','#a5b4b0'],water:'#1c3652',surface:'reed_plaza_surface',surfaceWash:'#544d684e',
   areas:[[2,18,8,23],[2,14,5,18],[10,16,15,20],[13,18,16,21],[5,18,8,19,'='],[9,16,14,16,'='],
    [4,15,5,15,'#'],[10,19,10,19,'#'],[8,5,9,6,'T'],[23,5,28,9],[24,8,28,12],[24,9,28,9,'='],
    [20,4,24,5,'='],[21,10,23,11,'='],[25,8,25,8,'#'],[15,19,20,22],[18,21,21,23]],
   decor:[[5,3.5,18.15,133],[1,13.85,16.75,100],[6,4.7,17.1,98],[6,11.1,16.1,101],
    [5,27.1,11.65,135],[5,6.45,5.15,108],[6,27.65,6.35,107],[3,21.8,6.15,77],[7,14.55,20.22,94],
    [6,5.65,17.23,118],[6,10.24,14.4,110],[3,5.2,18.89,79],[5,3.9,19.9,118],[7,9.82,17.9,94],
    [6,13.9,19.95,116],[6,16.16,9.55,98],[5,24.72,5.15,129],[6,23.75,11.35,120],[6,18.2,21.13,109],[5,20.34,22.52,110]]},
  26:{size:[42,31],chart:['#3b483d','#79573e','#b39770'],water:'#3d4c36',terrain:1,
   areas:[[9,20,21,23],[5,17,11,20],[7,14,8,18],[8,10,23,12,'='],[11,15,14,15,'='],
    [4,5,8,8],[2,7,5,11],[20,14,25,17],[22,13,28,16],[26,8,30,13],[23,8,26,9],
    [28,9,29,9,'#'],[6,6,6,6,'#'],[22,16,23,16,'#'],[29,11,33,14],[32,13,35,15],[29,12,33,12,'=']],
   decor:[[0,5.3,10.25,142],[7,9.5,18.75,118],[0,20.7,11.12,141],[6,3.95,8.15,113],
    [4,27.35,13.15,118],[5,28.8,12.75,81],[1,11.1,22.63,96],[7,15.15,5.15,114],
    [0,22.65,15.45,138],[2,19.4,21.3,91],
    [1,19.7,11.75,74],[6,23.3,10.92,115],[4,17.9,10.65,125],[5,21.7,14.8,81],
    [1,24.98,14.7,82],[6,25.6,15.85,115],[7,27.48,10.85,104],[1,9.92,21.4,79],
    [4,7.65,18.56,109],[2,8.9,12.2,74],[6,31.47,13.38,114],[4,34.14,14.88,105],[1,33.4,15.37,76]]},
  27:{size:[40,32],chart:['#243a56','#425a4c','#8aaeb1'],water:'#1b3156',terrain:2,
   floorWash:'#151b47',floorTint:.28,glow:'#92bccb',
   areas:[[10,20,18,24],[5,15,10,18],[7,13,8,16],[3,7,5,11],[9,10,13,11],[13,10,16,12,'='],
    [12,13,12,16,'='],[10,18,14,19,'='],[24,7,28,11],[25,6,32,8],
    [28,7,29,11],[29,10,32,13],[10,22,11,22,'#'],[26,8,27,8,'#'],[30,12,34,15],[33,14,36,16],
    [...heronPool.bounds],[16,12,16,12,'='],[17,12,22,13,'+'],[16,14,23,16,'~']],
   decor:[[4,5.45,16.82,165],[4,7.45,8.2,161],[4,15.7,8.7,157],[4,26.85,7.9,163],
    [3,8.35,13.65,87],[3,15.7,18.95,88],[2,29.8,8.69,111],[6,28.45,11.7,100],[3,25.4,14.7,88],
    [4,10,11.9,176],[2,15.6,10.45,105],[3,11.2,12.71,76],[3,16.66,10.95,79],
    [4,24.15,9.34,147],[4,9.63,18.97,166],[3,12.01,16.48,87],[3,25.35,10.85,76],[4,33.44,14.38,151],[3,35.51,15.23,83],[2,35.31,14.66,92]]},
  28:{size:[41,31],chart:['#234c56','#6e9a91','#ab7d81'],water:'#244252',terrain:2,runner:true,
   floorWash:'#142d30',floorTint:.20,glow:'#8dc7be',
   areas:[[10,20,18,24],[4,12,8,16],[4,8,8,12],[20,12,25,16],[23,10,27,13],[22,6,26,10],
    [13,13,15,20,'='],[13,5,15,8,'='],[11,3,12,3,'#'],[16,3,17,3,'#'],
    [9,15,9,15,'#'],[19,15,19,15,'#'],[5,9,5,10,'#'],[25,8,25,9,'#'],[23,15,28,18],[27,17,30,19]],
   decor:[[1,5.55,13.35,115],[4,7.42,9.35,125],[3,10.85,13.55,141],[3,17.15,13.55,141],
    [5,23.15,10.35,113],[2,24.85,14.15,131],[7,12.09,21.6,114],[7,16.16,21.6,114],
    [3,12.3,4.3,127],[3,15.9,4.3,127],
    [3,11.35,7.63,119],[3,16.65,7.63,119],[7,10.08,7.25,105],[7,17.83,7.25,105],[5,12.18,9.01,82],
    [5,15.87,9.01,82],[4,23.17,13.48,86],[2,7.2,12.27,123],[3,23.94,6.71,117],[5,17.55,18.7,75],[3,27.37,17.1,134],[5,29.21,18.31,91],[7,28.6,17.22,96]]},
  29:{size:[42,31],chart:['#284655','#62563d','#aa8958'],water:'#253d51',surface:'reed_boardwalk_surface',surfaceWash:'#392e224c',
   areas:[[3,19,8,23],[8,20,16,22],[10,17,12,20],[15,18,21,20],[21,16,25,17],[24,10,28,16],
    [26,7,30,11],[8,15,20,15,'='],[18,11,22,12,'='],[22,8,24,11,'='],
    [12,14,14,14,'#'],[23,13,24,13,'#'],[28,9,28,9,'#'],[29,8,33,11],[31,10,35,13],[30,10,33,10,'=']],
   decor:[[6,4.5,17.55,123],[0,10.5,17.7,93],[3,13,19.7,84],[4,17.78,17.8,82],[2,24.4,13.7,126],
    [0,23.15,9.15,82],[0,19.05,10.2,86],[5,28.5,11.2,96],[3,24.8,7.65,99],[6,28.3,14.6,112],
    [0,20,13.29,89],[0,23.11,13.7,99],[6,23.6,10.09,117],[4,19.36,11.7,83],
    [5,17.74,13.65,89],[3,24.75,12.66,90],[2,14.55,17.42,138],[0,7.96,18.56,89],[6,15.55,21.45,109],[3,33.51,11.32,90],[6,34.37,12.25,106],[0,32.7,12.75,88]]},
  30:{size:[40,31],chart:['#245969','#82968d','#cca195'],water:'#285d6b',terrain:2,
   glow:'#84c6c6',mosaic:[14,10.2,520],
   areas:[[10,21,17,24],[6,10,11,14],[17,10,23,14],[8,8,20,12],[5,6,8,10],[20,6,24,10],
    [24,8,28,12],[25,11,28,15],[14,14,15,21,'='],[7,9,8,10,'='],[20,9,21,10,'='],
    [13,3,15,5,'='],[6,13,6,14,'#'],[22,13,23,13,'#'],[26,9,26,9,'#'],[27,13,32,16],[30,15,33,17]],
   decor:[[3,12.0,16.55,163],[3,15.95,16.55,163],[5,9.2,11.6,114],[5,18.8,11.6,114],
    [3,11.55,7.2,150],[3,16.45,7.2,150],[4,5.62,9.35,115],[7,22.7,9.2,113],
    [6,24.95,11.5,90],[4,27.1,12.35,118],[6,18.85,14.1,86],
    [4,7.19,10.92,124],[4,21.62,10.92,124],[3,10.25,12.21,126],[3,19.62,12.21,126],
    [5,11.35,14.13,107],[5,16.81,14.13,107],[7,12.01,18.2,96],[7,16.62,18.2,96],
    [6,5.9,9.2,71],[6,21.8,8.4,71],[5,26.45,12.8,92],[4,30.32,14.34,119],[6,31.7,15.55,78],[5,32.41,16.55,104]]}
 };
 const m=(n,title,place,art,level,entry,goal,foe,areas,spots,decor=[])=>{
  const design=chapters[n];
  const [width,height]=design?.size??[31,25];
  return {n,id:String(n),title,place,art,level,entry,goal,foe,spots,design,
   decor:[...decor,...(design?.decor??[])],grid:grid(width,height,[...areas,...(design?.areas??[])])};
 };
 const story=[
  m(21,'Downriver','Reedhaven Docks','reed',45,[13,20],'Follow Olan’s tide marks and clear the flooded docks.','river_lurker',
   [[10,16,17,21],[11,12,16,16],[6,9,21,12],[5,6,12,10],[16,5,22,10],[12,6,16,8,'+']],
   [[13,18],[9,11],[18,10],[15,7]],[[0,4.2,11.85],[6,20,8],[5,10,16],[2,16,7]]),
  m(22,'The Reed Maze','Silverrun Reed Maze','reedmaze',46,[3,19],'Follow Anwen’s three reed signs in order.','reed_stalker',
   [[2,14,6,20],[5,14,14,16],[12,7,15,15],[9,4,15,8],[15,5,22,7],[21,5,24,14],[17,13,24,18],[9,9,12,11]],
   [[6,15],[13,8],[22,10],[20,16]],[[2,6,13],[4,10,5],[6,23,14],[7,23,6],[5,11,10],[1,5.2,16.7,62],[3,15.75,8.8,77]]),
  m(23,'Sunken Causeway','Sunken Causeway','causeway',48,[12,20],'Disarm two pylons, then cross the timed floodgate for the sluice key.','drowned_guard',
   [[8,16,17,21],[8,12,17,16],[12,11,13,12,'D'],[10,6,16,10],[12,6,13,11],[18,5,23,11],[14,5,19,7],[4,13,8,16]],
   [[10,16],[15,14],[12.5,12.9],[20,7]],[[5,15,8],[6,6,16],[7,15,9],[5,9.2,17.2,96],[7,16.6,13.25,62]]),
  {...m(24,'The Ferryman','Mangrove Channels','mangrove',49,[23,20],'Free Olan and defeat the drowned Ferryman aboard the moored barge.','reed_ferryman',
   [[19,15,25,21],[14,15,19,17],[11,10,16,17],[7,10,11,12],[4,9,8,15],[4,5,6,9],[5,4,14,7],[14,4,20,7],[19,7,22,10]],
   [[16,16],[6,13],[10,6],[20,8]],[[3,3,13,150],[4,9,10],[7,14,7],[1,23,17],[0,19.65,8.52,120],[5,5.4,14.38,54],[3,11.8,5.4,145]]),
   barge:ferryBarge},
  m(25,'Vault of Tides','Vault of Tides','tidevault',50,[6,19],'Lower the water to expose the crossing and recover the tide chart.','shell_sentry',
   [[3,15,10,20],[7,13,9,15],[8,7,9,12,'T'],[8,7,21,8,'T'],[19,3,24,8],[19,9,23,13],[5,4,9,5]],
   [[7,15],[11,7.5],[20,7],[22,4]],[[3,7,12],[5,23,12],[6,20,4],[7,13,8]]),
  m(26,'The Pearl Debt','Reedhaven Hamlet','hamlet',52,[14,20],'Trace the missing food and recover the stolen supplies.','marsh_brigand',
   [[10,17,18,21],[12,10,16,17],[6,9,21,14],[5,5,10,9],[18,5,23,9],[13,4,15,10],[3,11,6,15],[21,11,24,15]],
   [[13,16],[8,7],[20,7],[22,13]],[[0,7,10],[4,17,12],[6,5,13],[7,15,6],[5,22,8],[0,6.3,6.45,112],[6,18.75,6.15,81]]),
  {...m(27,'Moonlit Basin','Moonlit Basin','moonbasin',53,[13,20],'Light Old Moss’s lantern, follow the spirits, and face the Pale Heron at dusk.','pale_heron',
   [[10,17,16,21],[10,12,12,17],[5,10,12,13],[4,5,8,10],[8,5,14,7],[13,6,15,13],[15,11,22,14],[21,7,25,16]],
   [[12,18],[6,8],[14,12],[23,10]],[[3,9,13],[4,5,6,134],[2,15,5],[6,23,8],[4,15.7,17.5,138],[3,11.5,19.13,63]]),
   heron:heronPool},
  m(28,'The Drowned Court','Drowned Palace','drownedcourt',55,[13,20],'Recover the decree and bring the court’s testimony back to Sera.','royal_revenant',
   [[11,16,16,21],[8,13,20,16],[8,9,11,13],[17,9,20,13],[8,6,20,9],[11,3,17,6],[13,8,15,13]],
   [[10,12],[19,12],[14,8],[14,4]],[[0,14,3],[2,9,9],[3,19,8],[5,9,16],[7,18,6],[4,12.05,4.9,97],[3,16.18,5.25,103]]),
  m(29,'The Last Levee','Silverrun Levee','levee',57,[5,19],'Reroute the valves and hold the levee against three waves.','flood_beast',
   [[3,15,8,20],[7,14,19,18],[17,9,23,17],[21,5,25,12],[9,12,11,15],[11,11,17,13],[18,5,21,8]],
   [[8,16],[16,15],[21,10],[23,7]],[[0,6,16],[3,13,15],[4,17,16],[5,22,8],[7,24,6],[2,19.25,9.37,128],[6,23.38,11.2,101]]),
  {...m(30,'The Tidemother','Tidal Sanctuary','sanctuary_tide',59,[13,20],'Stabilize the valves, free the Tidemother and recover the seal.','tidemother',
   [[10,16,17,21],[12,13,15,16],[7,9,21,13],[6,5,11,9],[17,5,22,9],[11,6,17,11],[12,3,16,7]],
   [[9,7],[19,7],[14,12],[14,4]],[[3,12,14],[2,13,6],[4,20,9],[7,8,9],[6,8,12],[5,15.8,8.35,91],[4,15.9,4.65,109]]),
   tidemother:sanctuaryFight,patrol:{at:[7.5,11.5],foes:[['moon_wraith',[6,10]],['drowned_guard',[6,12]],['leech_cluster',[7,13]],['reed_effigy',[7,9]]]}}
 ];
 const optional=[
  {...m(0,'Drowned Reflection','Drowned Reflection','drownedref',52,[13,20],'Recover the reflection pearl.','shell_sentry',
   [[10,16,17,21],[12,10,15,16],[7,6,20,11],[11,4,16,7],[18,8,23,11],[22,10,24,12]],[[13,14],[10,8],[18,8],[14,5]],[[4,17.9,6.95,114],[6,11.2,6.74,86],[7,14,4.4,125],[4,11.05,9.6,100],[4,16.95,9.6,100],[5,10.55,9.1,77],[5,17.45,9.1,77],[4,21.82,9,108],[7,23.86,11.24,103]]),id:'reflection',after:25},
  {...m(0,'Silent Basin','Silent Basin','silentbasin',55,[13,20],'Find the memory in the quiet basin.','moon_wraith',
   [[10,16,17,21],[9,11,18,17],[10,7,17,12],[7,4,20,8],[19,5,23,7],[22,7,25,9]],[[13,16],[10,12],[15,10],[15,6]],[[3,9.9,8.15,109],[5,19.3,6.8,108],[6,13.68,7.45,55],[7,15.1,16.15,80],[5,10.56,13.6,119],[3,17.1,13.9,109],[6,12.06,11.96,64],[5,23.12,8.04,102],[7,24.42,8.7,84]]),id:'silent',after:27},
  {...m(0,'Sunken Treasury','Sunken Treasury','sunkentreasury',58,[13,20],'Recover the treasure of the Drowned King.','nythrassa',
   [[10,15,17,21],[12,12,15,15],[8,7,19,13],[10,3,17,8],[18,10,22,13],[21,12,24,14]],[[13,15],[10,11],[17,9],[14,5]],[[5,11.7,5.2,111],[6,16.3,5.34,76],[7,18,8.5,102],[5,10.68,9.9,119],[6,17.15,11.6,83],[2,13.12,9.28,73],[2,15.55,9.15,75],[5,22.51,11.72,104],[6,23.37,13.76,82]]),
   id:'treasury',after:28,nythrassa:treasuryFight,design:{floorWash:'#282f35',floorTint:.44,water:'#193e48',glow:'#98c4bb'}}
 ];
 for(const map of [...story,...optional]){
  map.waves=waves[map.id];
  map.approach=approaches[map.id];
 }
 return {CELL,point,grid,hub,buildings,route,people,story,optional};
})();
