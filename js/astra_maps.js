/* Astravale’s terraces, building footprints and Starfall routes. Positions use terrain cells. */
const ASTRA_MAPS=(()=>{
 const CELL=96;
 const point=([x,y])=>({x:(x+.5)*CELL,y:(y+.5)*CELL});
 function grid(width,height,areas){
  const rows=Array.from({length:height},()=>Array(width).fill(' '));
  for(const [left,top,right,bottom,tile='.'] of areas)
   for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++)rows[y][x]=tile;
  return rows.map(r=>r.join(''));
 }
 const sites={
  armillary:[17.5,11.48],waygate:[17.5,23.57],easternStair:[24.55,23.73],
  riftPortal:[30.4,10.15],noticeboard:[13.12,12.21],bountyBoard:[27.54,17.16],
  programme:[21.24,14.52],competition:[24.13,11.24],exhibition:[24.08,15.11],
  brazier:[25.61,15.49],telescope:[9.39,13.15],foodStall:[10.04,17.49],
  observatoryReturn:[17.5,6.64],atlasReturn:[28.24,12.84],festivalReturn:[20.62,16.24]
 };
 const hub={id:'hub',place:'Astravale',art:'astra',sky:true,sites,entry:[17.5,21.85],grid:grid(36,28,[
  [15,3,20,5],[10,5,25,7],[5,7,31,10],[3,10,32,18],[5,18,31,22],[9,22,29,23],[14,23,26,25],
  [17,5,18,24,'='],[14,6,18,6,'='],[11,6,12,9,'='],[7,9,17,9,'='],[6,9,7,12,'='],
  [15,10,20,10,'='],[14,11,21,12,'='],[15,13,20,13,'='],
  [11,12,14,12,'='],[11,12,12,15,'='],[7,14,11,15,'='],[6,15,7,18,'='],
  [17,15,21,16,'='],[21,12,22,16,'='],[22,12,28,13,'='],[24,9,26,12,'='],[26,8,30,9,'='],
  [28,9,29,17,'='],[29,10,30,11,'='],[23,14,24,16,'='],[22,15,25,16,'='],
  [24,16,25,18,'='],[25,18,30,18,'='],[29,18,30,22,'='],
  [8,17,12,18,'='],[11,18,13,20,'='],[10,20,18,21,'='],[10,21,11,23,'='],
  [17,21,25,22,'='],[23,21,24,24,'='],[24,23,25,24,'=']
 ])};
 const buildings=[
  ['observatory','Grand Observatory','observatory',17.5,5.56,264],
  ['rune_chamber','Chamber of Runes','runes',25.62,8.15,225],
  ['atlas_hall','Atlas Hall','atlas',28.24,11.82,203],
  ['crystal_workshop','Crystal Workshop','workshop',6.55,8.86,184],
  ['inn','Frostlight Inn','inn',6.7,16.36,194],
  ['barracks','Starguard Barracks','barracks',29.35,17.45,204],
  ['supplies','Astravale Supplies','supplies',10.43,10.85,175],
  ['cottage_player','Your Cottage','cottage',10.59,21.71,175],
  ['hall','Hall of Legends','hall',23.7,20.75,211],
  ['wayfarer','Wayfarer Station','station',13.63,18.92,178],
  ['house_a','Cael’s House','home_cael',12.62,5.91,191],
  ['house_b','Vey’s House','home_vey',29.19,7.54,178],
  ['house_c','Lysa’s House','home_lysa',10.21,7.41,178],
  ['home_fenric','Fenric’s House','home_fenric',4.72,12.89,175],
  ['home_elian','Elian’s House','home_elian',30.49,20.9,178]
 ].map(([key,name,id,x,y,width])=>({asset:'bld_astra_'+key,name,id,at:[x,y],width}));
 const people={
  cael:{name:'Astronomer Cael',work:'observatory',home:'home_cael',trade:[15.58,9.53],lines:['The lenses are tuned to starlight.','The clear air carries a long way here.']},
  vey:{name:'Cartographer Vey',work:'atlas',home:'home_vey',trade:[25.82,12.77],lines:['A blank on the map is a good reason to walk.','The old spans were built to last.']},
  lysa:{name:'Lysa the Crystalwright',work:'workshop',home:'home_lysa',trade:[8.84,9.7],lines:['A prism has to sit square in its frame.','Bring a cloth if you pick up starglass.']},
  fenric:{name:'Fenric',work:'inn',home:'home_fenric',trade:[8.53,17.89],lines:['I’ll put another log on.','The cold feels different up here.']},
  elian:{name:'Starguard Elian',work:'barracks',home:'home_elian',trade:[26.68,18.54],lines:['Give the cliff rail some room.','The mountain stairs are clear.']}
 };
 const meteor={
  id:'31',n:31,level:60,place:'Meteor Plain',art:'meteor',entry:[7.4,18.8],
  grid:grid(34,24,[[4,15,14,20],[5,10,9,16],[8,8,17,11],[13,10,22,16],[12,14,19,18],[19,7,26,11],[22,5,29,8],[24,8,29,13],[11,5,15,8],[24,13,27,16],[7,18,12,20,'='],[12,14,18,15,'='],[18,11,22,14,'='],[23,9,27,11,'='],[14,11,14,12,'#'],[20,8,20,8,'#'],[26,12,27,12,'#']]),
  lenses:[[8.5,12.65],[16,9],[24.7,8]],
  craterGuards:[['crater_scorpion',15.9,7.5],['crater_scorpion',17.85,9.85],['meteor_mite',14.15,9.4]],
  camp:[12.35,15.35],stops:[[13.6,15.8],[17.25,14.45],[20.45,12.36],[23.25,10.4]],
  exit:[26.65,9.71],waves:[[[17.5,11.85],[18.25,14.4],[15.8,12.8]],[[22.1,9.42],[24.3,10.7],[21.7,12.3],[23.7,12.15]]]
 };
 return {CELL,point,grid,hub,buildings,people,meteor};
})();
