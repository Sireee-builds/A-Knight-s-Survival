/* Aurelhaven's terraces and the White Stair ascent. All positions use terrain cells. */
const AUREL_MAPS=(()=>{
 const {CELL,point,grid}=ASTRA_MAPS;
 const town={id:'aurelhaven',region:'aurel',art:'aurel',place:'Aurelhaven',entry:[34.25,16.55],sky:true,
  hint:'Follow the stone paths to the village doors.',grid:grid(42,32,[
   [15,3,24,4],[12,4,27,6],[10,6,32,9],[8,8,36,11],[6,10,38,13],
   [4,12,38,18],[3,14,39,17],[5,18,38,20],[6,20,37,22],
   [6,22,36,23],[9,23,33,26],[11,26,32,27],[14,27,28,28],[17,29,24,29],
   [13,10,15,13,'g'],[23,10,25,13,'g'],[6,15,8,17,'g'],[29,13,31,15,'g'],
   [11,17,14,19,'g'],[23,17,25,19,'g'],[12,20,14,21,'g'],[30,19,31,21,'g'],
   [10,25,12,26,'g'],[24,25,26,27,'g']
  ])};
 const structures=[
  ['cathedral','Cathedral of Dawn','cathedral',19.5,6.65,258,9.45],
  ['archive','Celestial Archive','archive',25.25,7.2,224,9.45,-.11],
  ['light_forge','Light Forge','forge',33.13,19,201,21.58,-.14],
  ['apothecary','Sanctuary Apothecary','apothecary',6.48,13.86,201,16.4,-.16],
  ['inn','Sanctuary Inn','inn',6.89,19.77,201,22,-.12],
  ['barracks','Celestial Barracks','barracks',28.86,22.96,208,25.1,-.2],
  ['archery','Celestial Training Grounds','range',24,22.34,209,25.1,-.13],
  ['supplies','Aurelhaven Supplies','supplies',30.23,11.52,177,14.18],
  ['cottage_player','Your Aurelhaven Cottage','cottage',11.44,24.02,183,26.36],
  ['hall','Hall of Legends','hall',16.25,22.23,218,25.1,-.04],
  ['wayfarer','Wayfarer Station','wayfarer',34.52,11.05,177,14.18,-.21],
  ['house_a','Solren’s House','home_solren',36.45,20.46,174,22.96],
  ['house_b','Elarin’s Cottage','home_elarin',9.78,10.88,173,13.44],
  ['bell_tower','Seventh Bell Tower','bell',20.25,25.55,125,27.73],
  ['gate','Golden Gate','gate',36.81,15.14,231,17.74],
  ['home_iriel','Iriel’s Cottage','home_iriel',13.23,7.1,174,9.45,0,'house_a'],
  ['home_nema','Nema’s Residence','home_nema',30.46,7.98,170,10.04,0,'house_b'],
  ['home_serelle','Serelle’s Cottage','home_serelle',10.42,19.43,167,22,-.12,'house_b'],
  ['home_aris','Aris’s House','home_aris',32.58,24.8,172,27.0,0,'house_a']
 ].map(([key,name,id,x,y,width,lane,offset=0,fallback])=>({
  asset:'bld_aurel_'+key,name,id,at:[x,y],width,lane,offset,fallback:fallback&&'bld_aurel_'+fallback
 }));
 function door(b,down=.52){return [b.at[0]+b.offset,b.at[1]+down]}
 const plaza=[19.5,16.05];
 const roads=[
  [[[4.61,16.29],[4.61,16.58],[5.45,16.4],[6.46,16.4]],70],
  [[[6.46,16.4],[10.03,16.4],[12.18,16.05],[19.5,16.05],[26.82,16.05],[33.04,17.72],[36.81,17.72]],154],
  [[[13.23,9.45],[25.16,9.45],[26.54,10.04],[30.46,10.04]],106],
  [[[19.5,9.45],[19.5,16.05],[19.55,21.63],[19.55,25.1],[17.85,26.36],[17.85,27.73],[20.25,27.73]],122],
  [[[9.78,13.44],[11.64,13.44],[12.18,14.68],[12.18,16.05],[12.57,22],[6.89,22]],103],
  [[[26.82,16.05],[28.18,14.18],[34.4,14.18]],115],
  [[[12.57,22],[12.57,22.83],[13.7,25.1],[30.18,25.1],[30.36,27],[32.58,27]],112],
  [[[11.44,26.36],[17.85,26.36]],92],
  [[[33.04,17.72],[34.95,17.72],[34.95,21.58],[36.37,22.96]],105],
  [[[30.18,25.1],[30.18,21.58],[34.95,21.58]],103]
 ];
 const people={
  iriel:{name:'Iriel',work:'cathedral',home:'home_iriel',stroll:[16.24,11.62],lines:['The terrace is safer than it looks. Keep to the inner rail.','I’ll put a light in the east window for the next travelers.']},
  nema:{name:'Nema',work:'archive',home:'home_nema',stroll:[23.84,12.4],lines:['The old gate rolls are in the low cabinet.','Ink takes longer to dry up here.']},
  solren:{name:'Solren',work:'forge',home:'home_solren',stroll:[29.42,20.48],lines:['Good steel needs a patient hand.','Mind the warm stones by the forge.']},
  elarin:{name:'Elarin',work:'apothecary',home:'home_elarin',stroll:[10.67,15.38],lines:['There’s a cot free in the west room.','Set the fresh linen by the sanctuary door.']},
  serelle:{name:'Serelle',work:'inn',home:'home_serelle',stroll:[8.62,17.74],lines:['There’s soup on until the last travelers arrive.','Hang your wet cloak by the hearth.']},
  aris:{name:'Aris',work:'barracks',home:'home_aris',stroll:[27,19.16],lines:['Stay inside the rail when the wind turns.','The lower watch has fresh supplies.']}
 };
 const stair={id:'41',n:41,level:80,region:'aurel',art:'whitestair',place:'The White Stair',entry:[5.7,20.5],
  hint:'Follow Iriel’s markers up the cloud bridges.',sky:true,combat:true,grid:grid(37,27,[
   [3,17,9,23],[2,18,10,22],[11,20,12,20,'-'],[14,14,19,21],[13,15,20,20],
   [19,12,19,13,'-'],[18,7,23,11],[17,8,24,10],[25,9,26,9,'-'],
   [28,4,33,11],[27,5,34,10],[29,2,33,5],
   [4,18,9,21,'='],[14,17,19,20,'='],[18,8,24,10,'='],[28,6,33,9,'=']
  ])};
 const spans=[
  {x:11,y:20,w:2,h:1,art:'whitestair_span_east'},
  {x:19,y:12,w:1,h:2,art:'whitestair_span_north'},
  {x:25,y:9,w:2,h:1,art:'whitestair_span_east'}
 ];
 const waterfalls=[{x:7.02,row:24,width:151},{x:34.62,row:24,width:159},{x:16.09,row:29,width:163}];
 const travel={startTalk:[6.48,19.12],retreat:[4.16,21.02],camp:[13.96,15.65],refuge:[31.25,5.84]};
 return {CELL,point,grid,town,stair,structures,people,travel,spans,waterfalls,door,plaza,roads};
})();
