/* The Hall of Legends reads trophies from the progression that awards them. */
const REGIONAL_TROPHIES=(()=>{
 const regions={thornwick:'Thornwick',ashenhold:'Ashenhold',reedhaven:'Reedhaven',astravale:'Astravale',aurelhaven:'Aurelhaven'};
 const atlas=(region,sizes,names)=>{
  for(const name of names){
   const [w,h,cols,rows]=sizes[name];
   UPDATE_ART.register(name,[w,h],[cols,rows],'assets/'+region+'/'+name+'.webp');
  }
 };
 atlas('ashenhold',ASHEN_ASSETS,['trophies_09_16','trophies_17_24','trophies_65_72','gear_set_emberforged','items_keys_ash']);
 atlas('reedhaven',REED_ASSETS,['trophies_25_32','trophies_73_80','mg_tourney_cups','ui_level_badge_100']);
 atlas('astravale',ASTRA_ASSETS,['trophies_33_40','trophy_arcane_mind','trophy_heart_void']);
 atlas('aurelhaven',AUREL_ASSETS,['trophies_41_48','trophies_49_56']);
 UPDATE_ART.register('trophy_rockmaw',[128,128],[1,1],'assets/ashenhold/trophy_rockmaw.webp');
 UPDATE_ART.register('trophy_kiln_heart',[128,128],[1,1],'assets/ashenhold/trophy_kiln_heart.webp');
 const ash=[
  ['rockmaw','Rockmaw’s Fang','Defeat Rockmaw in the lower quarry.','trophy_rockmaw',0],
  [16,'Miner’s Salvation','Rescue Captain Varric in Chapter 14.','trophies_09_16',7],
  [17,'Ember Vault Guardian','Clear the Ember Vault in Chapter 15.','trophies_17_24',0],
  [18,'Protector of the Convoy','Finish Chapter 16 with both wagons intact.','trophies_17_24',1],
  ['kiln_heart','Kiln Heart Shard','Defeat the Kiln Heart in the Magma Foundry.','trophy_kiln_heart',0],
  [19,'Heart of the Kiln','Restore the Sleeping Kiln in Chapter 17.','trophies_17_24',2],
  [20,'Lost Flame','Recover the relic in the Ember Pocket.','trophies_17_24',3],
  [21,'Beacon of Three Fires','Light the beacons in Chapter 19.','trophies_17_24',4],
  [22,'Cinder Regent’s Crown','Defeat the Cinder Regent in Chapter 20.','trophies_17_24',5],
  ['emberguard','Emberguard’s Oath','Survive five waves at the Emberguard Bastion.','gear_set_emberforged',1],
  ['golden_hammer','Golden Hammer','Earn five stars at the Hammer Arena.','gear_set_emberforged',4],
  ['vault','Burning Depths','Clear the Burning Depths vault.','items_keys_ash',6],
  [71,'King Beneath the Ashes','Defeat Gorvath, the Obsidian Titan.','trophies_65_72',6]
 ].map(([id,name,desc,sheet,frame])=>({id:'ash-'+id,name,desc,region:'ashenhold',badge:[sheet,frame],
  progress:()=>{const t=ASHENHOLD.D().trophies?.[id];return t?{label:'Earned on day '+t.day}:null}}));
 const reed=['Ferryman’s Gratitude','Master of Tides','Pearl of Unity','Moonlit Spirit',
  'Drowned Royalty','Guardian of the Levee','Tidemother’s Blessing'];
 const astra=['Pilgrim’s Compass','Hollow Atlas','Skybound Seal','Starclock Key',
  'Silent Chart','Anchor of Resolve','Echo Walker','Warden’s Constellation'];
 const award=(region,id,name,desc,sheet,frame,earned)=>({region,id,name,desc,badge:[sheet,frame],
  progress:()=>earned()?{label:'Earned'}:null});
 const chapter=(region,first,names,sheet,complete)=>names.map((name,i)=>
  award(region,region+'-'+(first+i),name,'Complete Chapter '+(first+i)+'.',sheet,i,()=>complete(first+i)));
 const silverrun=[
  award('reedhaven','reed-lurker','Lurker’s Fang','Clear the River Lurkers from the Reedhaven docks.','trophies_17_24',6,()=>REEDHAVEN.complete(21)),
  award('reedhaven','reed-maze','Maze Pathfinder','Find a way through the Reed Maze.','trophies_17_24',7,()=>REEDHAVEN.complete(22)),
  ...chapter('reedhaven',24,reed,'trophies_25_32',n=>REEDHAVEN.complete(n)),
  award('reedhaven','midnight-angler','The Midnight Angler','Catch a Moonveil Koi after dark.','trophies_73_80',0,()=>REEDHAVEN.D().nightKoi),
  award('reedhaven','golden-angler','Golden Angler','Win the fifth rank in the Reedhaven fishing tournament.','mg_tourney_cups',4,()=>REEDHAVEN.D().tourneyRank>=5),
  award('reedhaven','fang-abyss','Fang of the Abyss','Defeat Nythrassa in the Sunken Treasury.','trophies_73_80',5,()=>REEDHAVEN.complete('treasury'))
 ];
 const starfall=[
  award('astravale','astra-31','Fallen Star','Recover the fallen star and align the observatory lenses.','trophies_25_32',7,()=>ASTRA_CAMPAIGN.complete(31)),
  ...chapter('astravale',33,astra,'trophies_33_40',n=>ASTRA_CAMPAIGN.complete(n)),
  award('astravale','arcane-mind','Arcane Mind','Complete level 30 of Rune Memory.','trophy_arcane_mind',0,()=>ASTRA_RUNES.grade()===5),
  award('astravale','heart-void','Heart of the Void','Defeat Xytherion in the Fractured Dimension.','trophy_heart_void',0,()=>ASTRA_SIDE.state().xyDefeated)
 ];
 const empyrean=[
  ...['Mercy’s Guardian','Celestial Knowledge','Feather of Judgment','Fallen Choir’s Banner','The Three Judgments',
   'The Silent Bell','Archon’s Demise'].map((name,i)=>
    award('aurelhaven','aurel-'+(42+i),name,'Complete Chapter '+(42+i)+'.','trophies_41_48',i+1,()=>AUREL_CAMPAIGN.complete(42+i))),
  award('aurelhaven','aurel-memory','Dawn’s Salvation','Solve the memories in the Sanctuary of the Unwritten.','trophies_49_56',0,
   ()=>AUREL_CAMPAIGN.record('aurel-unwritten').memory),
  award('aurelhaven','aurel-50','The Last Seraph','Defeat Vaeltharion.','trophies_49_56',1,()=>AUREL_CAMPAIGN.record(50).boss),
  award('aurelhaven','aurel-arrow','Arrow of Perfection','Hit twelve bullseyes at Divine Archer rank.','trophies_73_80',3,
   ()=>AUREL_ARCHERY.perfect()),
  award('aurelhaven','aurel-forsaken','Wings of the Forsaken','Defeat the Forsaken Archangel.','trophies_73_80',7,
   ()=>AUREL_CAMPAIGN.record('aurel-unwritten').seraphax)
 ];
 const crests=[60,80,100].map((level,i)=>
  award('thornwick','level-crest-'+level,'Level '+level+' Crest','Reach level '+level+'.',
   'ui_level_badge_100',i,()=>SAVE.level>=level));
 function collection(region='thornwick'){
  const core=HOME.TR.map((t,index)=>{
   const isStair=t.id==='aurel-stairway';
   const base='ui_trophy_icons';
   const badge=isStair?['trophies_41_48',0]:t.badge??[base,index%((UPDATE_ART.sizes[base]?.[2]*UPDATE_ART.sizes[base]?.[3])||24)];
   return {...t,region:isStair?'aurelhaven':'thornwick',badge,
    progress:()=>SAVE.troph?.[t.id]?{label:'Earned on expedition '+SAVE.troph[t.id]}:null};
  });
  const entries=[...core.filter(t=>t.region==='thornwick'),...crests,...ash,...silverrun,...starfall,...core.filter(t=>t.region==='aurelhaven'),...empyrean,...VILLAGE_CONTRACTS.trophies()];
  return region==='thornwick'?entries:entries.filter(t=>t.region===region);
 }
 function draw(t,x,y,width){
  const [name,i]=artFor(t),cols=UPDATE_ART.sizes[name]?.[2]||1;
  UPDATE_ART.draw(name,i%cols,Math.floor(i/cols),x,y,width);
 }
 function artFor(t){return t.art&&UPDATE_ART.has(t.art)?[t.art,0]:t.badge}
 function icon(t,className='trophy-base'){
  const [name,i]=artFor(t);
  return UPDATE_ART.icon(name,i,className);
 }
 return {regions,collection,draw,icon};
})();
