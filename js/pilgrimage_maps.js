/* Chapter plans share a scale, but each route has a different geography.
   Positions are cell centers. # is solid, ~ is a drop or pool, = is a bridge,
   D and T are the main and timed thresholds. */
const PILGRIMAGE_LAYOUT=2;
const PILGRIMAGE_MAPS=(()=>{
 const COLS=38,ROWS=32;
 function plan(draw){
  const cells=Array.from({length:ROWS},()=>Array(COLS).fill('#'));
  const mark=(x,y,tile)=>{if(x>0&&x<COLS-1&&y>0&&y<ROWS-1)cells[y][x]=tile};
  const room=(x0,y0,x1,y1,corner=1,tile='.')=>{
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)
    if(Math.min(x-x0,x1-x)+Math.min(y-y0,y1-y)>=corner)mark(x,y,tile);
  };
  const lane=(points,r=1.1,tile='+')=>{
   for(let i=1;i<points.length;i++){
    const [ax,ay]=points[i-1],[bx,by]=points[i],dx=bx-ax,dy=by-ay,d=dx*dx+dy*dy||1;
    for(let y=Math.floor(Math.min(ay,by)-r);y<=Math.ceil(Math.max(ay,by)+r);y++)
     for(let x=Math.floor(Math.min(ax,bx)-r);x<=Math.ceil(Math.max(ax,bx)+r);x++){
      const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/d));
      if(Math.hypot(x-ax-dx*t,y-ay-dy*t)<=r)mark(x,y,tile);
     }
   }
  };
  const pool=(x,y,rx,ry)=>{
   for(let j=y-ry;j<=y+ry;j++)for(let i=x-rx;i<=x+rx;i++)
    if(((i-x)/rx)**2+((j-y)/ry)**2<=1)mark(i,j,'~');
  };
  draw({room,lane,pool,mark});
  return cells.map(row=>row.join(''));
 }
 return [
  {n:6,title:'Echoes of the Hollow Throne',place:'The Echo Hall',level:23,art:'ch6_echo',edge:'abbey',color:'#61c4b6',base:'#242d30',
   tale:'Three wards remain in the ruined abbey: Chapel to the west, Rootbound in the north crossing, and Moonwell in the east cloister. Follow the galleries out from the nave.',
   goal:'Read the inscriptions and wake the three wards',claim:'Recover the Ward Compass',reward:'Ward Compass',
   boss:['hollow_remnant','Hollow Remnant',238,23,72,29,134,['sweep','slam']],
   grid:plan(({room,lane,pool,mark})=>{
    room(11,3,25,9,2);room(14,11,22,18,1);room(14,20,22,29,1);
    room(4,17,11,24,1);room(26,16,33,24,2);
    lane([[18,18],[18,30]],1.4);
    lane([[6,19],[6,15],[13,15],[16,14],[21,14],[27,14],[30,18]],1.35);
    lane([[6,23],[8,26],[13,26],[18,25],[23,26],[29,26],[31,23]],1.35);
    pool(31,20,1,2);
    for(const [x,y] of [[18,5],[7,21],[18,14],[30,18],[18,22]])mark(x,y,'@');
    mark(18,10,'D');
   }),
   entry:[18,29],exit:[18,30.1],arena:[18,5.5],trial:[18,8.65],relic:[22.2,6.05],
   landmark:[[7,21],[18,14.4],[29,19.6]],carpet:[18,22.7],
   places:[[18,26,'Broken Nave'],[7,21,'West Chapel'],[18,15.8,'Rootbound Crossing'],[29,20,'Moonwell Cloister']],
   waves:[[['ghoul',15.7,13.15],['ossuary_archer',20.3,13.25],['echo_shade',18,17.7],['wisp',16,16.4]]],
   scenery:[[13.2,5.4,6,78,25,1],[22.7,4.8,6,76,25,1],[17.2,4,3,139,41],[19.7,4,2,108,35],
    [13.4,7.6,5,97,42],[23.6,7.45,5,95,42,0,1],[16.3,12.8,6,73,25,1],[20.1,15.35,4,74,32],
    [5,19,5,101,42],[9,22.4,6,72,22,1],[7.8,23.3,7,61],[27.25,20.8,6,71,22,1],[29.4,23.7,4,81,27],
    [10.8,15.1,4,60,23],[24.55,14.4,5,86,35],[16,22.7,5,92,38],[20.1,24.1,5,90,38,0,1],
    [11.5,25.55,6,70,20,1],[25,26,7,58],[16.45,28,6,65,19,1],[20.4,28.6,4,63,26]],
   accents:[[12.5,7.6,118,44],[6.1,22.35,130,51],[20.7,11.8,120,42],[32.3,22.1,130,49],[15.15,23.8,145,55],[24.4,25.7,90,0]]},
  {n:7,title:'The Bell Beneath',place:'Bell Crypt',level:26,art:'ch7_crypt',edge:'crypt',color:'#d7ab64',base:'#343030',
   tale:'The three bronze mirrors stand in the west ossuary, the upper reliquary, and the east crypt. The Bell Tower is beyond the cistern crossings.',
   goal:'Align the crypt mirrors and restore the bell',claim:'Decode the route and take the Bell Sigil',reward:'Bell Sigil',
   boss:['bellbound','Bellbound Sentinel',275,25,69,33,145,['sweep','ring']],
   grid:plan(({room,lane,pool,mark})=>{
    room(23,3,35,12,2);room(3,20,11,26,1);room(11,4,18,10,1);room(27,21,34,27,1);
    room(25,14,33,18,1);room(12,14,23,25,1);
    lane([[7,30],[7,24],[7,19],[13,17],[14,12],[14,8]],1.3);
    lane([[20,16],[20,13],[23,15],[29,16]],1.15);
    lane([[9,24],[14,26],[22,27],[28,25],[31,23],[30,17]],1.35);
    pool(17,20,3,2);pool(21,21,2,2);
    lane([[13,19],[17,19],[20,18],[24,18]],.6,'=');
    lane([[16,24],[18,22],[18,16]],.6,'=');
    for(const [x,y] of [[6,23],[14,7],[31,23],[27,6],[29,8],[31,6]])mark(x,y,'@');
    mark(29,13,'D');
   }),
   entry:[7,29],exit:[7,30.1],arena:[29,7],trial:[29,11.55],relic:[33.2,7.1],
   landmark:[[6,22.7],[14.1,7],[31,23.25]],
   places:[[6,23,'West Ossuary'],[14,8,'Upper Reliquary'],[18,18,'Flooded Cistern'],[31,23,'East Crypt']],
   patrols:[
    {at:[7,23],foes:[['ossuary_archer',9,22.5],['shieldbearer',8,24],['echo_shade',5,24]]},
    {at:[30,24],foes:[['echo_shade',29,22],['ossuary_archer',32,25],['ghoul',30,26],['wisp',28,24]]}
   ],
   scenery:[[25,5,4,94,34,1],[33,5,4,94,34,1],[25.5,9.3,7,82,24],[32.5,10.15,6,85,32],
    [7.9,25,5,96,35],[4.4,21.8,1,60,23],[8.9,22,2,61,22,1],[12.05,6.3,4,86,30,1],
    [16.45,8.75,6,76,28],[17,14.85,7,70,25],[23.2,17.25,2,65,23,1],[25.65,16,3,86,29],
    [28.1,23.8,1,67,22],[32.22,25.5,4,86,28,1],[27.7,26,7,65],[15.1,25.1,4,81,26,1]],
   accents:[[4.3,24.25,125,52],[10.0,23.5,128,51],[12.75,5.4,132,50],[20.2,15.4,117,46],[32.2,22.05,115,47],
    [26.3,8,126,52],[32.2,8.5,127,52],[21.8,25.7,116,47]]},
  {n:8,layout:3,title:'The Lost Pilgrimage',place:'Old Waystation',level:29,art:'ch8_waystation',edge:'woods',color:'#b6c081',base:'#343b29',
   tale:'The old road bends from the Caravan Camp through a washout to the inn yard. Check the trail marker in the west orchard, the cargo ledger at camp, and the torn page at the north lookout.',
   goal:'Read the three clues, clear the ambush and open the journal',claim:'Recover the Portal Coordinates',reward:'Portal Coordinates',
   boss:['forsaken_pilgrim','Forsaken Pilgrim',298,25,76,27,130,['sweep','volley']],
   grid:plan(({room,lane,pool,mark})=>{
    room(3,2,17,7,2);room(7,9,16,15,1);room(4,17,11,24,2);
    room(23,20,34,27,2);room(27,9,34,15,2);room(15,19,22,24,2);
    lane([[32,30],[31,27],[28,24],[23,22],[20,19],[16,17],[13,14],[10,12],[10,9]],1.6);
    lane([[7,21],[7,18],[11,17],[16,17],[22,15],[27,13],[30,12]],1.5);
    lane([[7,22],[11,25],[15,25],[20,24],[25,25]],1.2);
    lane([[30,13],[32,17],[31,22]],1.3);
    pool(19,17,2,1);pool(24,16,1,2);
    for(const [x,y] of [[8,4],[12,4],[12,12],[30,12]])mark(x,y,'@');
    for(let x=3;x<=17;x++)mark(x,8,'#');
    mark(10,8,'D');
   }),
   entry:[32,29],exit:[32,30.1],arena:[10,4.4],trial:[10,7],relic:[14.1,4.4],
   landmark:[[7,21],[27,24],[31,11.5]],event:[12,12.35],
   places:[[28,24,'Caravan Camp'],[7,21,'West Orchard'],[30,12,'North Lookout'],[12,12,'Waystation Yard']],
   footprints:[[31.1,27.8,.57],[26.1,23.1,.88],[20.6,20.1,.82],[15.6,16.25,.58],
    [11.3,11.75,.28],[10,9.45,0],[7.6,18,.67],[12.4,24.9,-1.13],[28.3,13.1,-.79],[31.55,19.1,.16]],
   groves:[[5.4,5.4],[13.9,4.5],[8.5,14.1],[6,20],[9.4,23],[28,25.7],[33,23],[29,9.6]],
   waves:[[['ghoul',8.4,10.3],['ossuary_archer',14.8,11.1],['drowned',9.2,14.3],['shieldbearer',14.9,13.85],['echo_shade',11,13.8]]],
   patrols:[{at:[30,12],foes:[['bowman',28,11],['hbandit',32,11],['wolf',32,13]]}],
   scenery:[[5.5,4,7,115,40,1],[14.5,3.5,7,114,39,1],[5.4,6.45,6,68,21,1],[13.85,6.3,6,63,19,1],
    [8,10.7,0,80,28],[14.6,12.05,5,132,54,0,1],[8.5,13.8,6,74,23,1],[13.8,14.6,3,69],
    [5.7,21.9,0,75,22],[9.7,19.05,6,70,24,1],[9.6,22.4,2,92,39],[17.45,22.0,3,69],
    [30.5,24.05,5,139,56],[25.5,23.5,2,92,36],[27.4,25.7,6,74,21,1],[32.2,26.1,6,68,19,1],
    [28.6,11.5,5,108,44],[30.25,13.65,0,81,24],[32.2,12.5,6,66,21,1],[22.8,14.95,4,82,29],[31.5,28.6,0,66,20]],
   accents:[[6.4,6.4,106,35],[15.2,5.0,112,41],[8.0,12.25,108,36],[15.2,13.0,100,37],[5.8,19.25,113,38],
    [10.8,24.5,107,37],[19.2,23.1,105,34],[23.4,21.9,112,35],[29.4,10.25,105,39],[33,24.9,111,36]]},
  {n:9,layout:3,title:'The Forgotten Underroad',place:'The Underroad',level:32,art:'ch9_underroad',edge:'quarry',color:'#a7c78b',base:'#30392c',
   tale:'Repair the lift at the lower quarry and follow the ledges east to the relay lever. Cross the timed door on the bridge and bring the north junction online.',
   goal:'Repair the lift and restore power before the timed door closes',claim:'Take the Pilgrim Key',reward:'Pilgrim Key',
   boss:['ironbound','Ironbound Colossus',345,29,62,35,148,['slam','charge']],
   grid:plan(({room,lane,pool,mark})=>{
    room(20,3,34,10,2);room(21,12,31,17,2);room(5,24,13,29,2);
    room(20,21,29,26,2);room(13,21,20,25,2);room(8,18,13,22,1);
    lane([[8,30],[8,27],[12,26],[16,26],[22,25],[25,23],[20,22],[19,20]],1.2);
    lane([[10,25],[10,19],[12,21],[16,22],[19,21]],1.15);
    lane([[19,18],[19,16],[22,15],[27,14],[27,12]],1.15);
    pool(15,17,3,3);pool(26,19,4,2);pool(14,23,1,1);
    lane([[19,18],[19,16],[21,15]],.8);
    for(let y=16;y<=18;y++)mark(19,y,'=');
    for(const [x,y] of [[7,26],[23,14],[27,8],[28,5],[23,6]])mark(x,y,'@');
    mark(19,19,'T');mark(27,11,'D');
   }),
   entry:[8,29],exit:[8,30.1],arena:[27,5.5],trial:[27,10],relic:[31,6.4],
   landmark:[[7,26],[18.5,21.15],[23,14.35]],event:[27,8],reset:[20.4,15.82],
   places:[[8,27,'Quarry Lift'],[23,24,'Lower Cut'],[19,20,'Relay Bridge'],[23,14,'Power Gallery']],
   patrols:[
    {at:[11,20],foes:[['underroad_watcher',10,19],['crawler',12,21],['ossuary_archer',11,21]]},
    {at:[24,24],foes:[['underroad_watcher',26,23],['echo_shade',22,23],['shieldbearer',23,25],['ossuary_archer',27,25]]}
   ],
   trails:[[.76,[[8,30],[8,27],[12,26],[16,26],[22,25],[25,23],[20,22],[19,20],[19,16],[22,15],[27,14],[27,8]]],
    [.53,[[10,25],[10,19],[12,21],[16,22],[19,21]]]],
   scenery:[[22.8,5,4,106,33],[31,4.9,5,100,35,1],[22.8,8.1,1,68],[30.8,8.9,1,64],
    [25.8,13.35,5,78,28,1],[29.9,15.45,4,98,36],[21.65,15.75,7,67],[17,22.4,4,84,29],
    [23.8,22.75,7,82,18],[27,23.15,4,113,39],[24.45,25.1,5,84,29,1],[11.9,20.4,7,77,20],
    [9.1,22.1,3,62,19],[10.75,26.95,4,86,27],[6.1,27.2,1,61,20]],
   accents:[[6.1,25.4,148,52],[11.7,27.2,132,50],[10.75,19.1,152,58],[17.3,23.95,135,57],[29.0,23.0,145,54],
    [24.4,16.15,135,46],[30.9,15.15,125,47],[21.45,7.55,136,57],[32.25,8.55,128,50]]},
  {n:10,title:'Guardian of the First Gate',place:'The First Gate',level:35,art:'ch10_gate',edge:'temple',color:'#e0b773',base:'#484136',
   tale:'The four seals are kept in the galleries around the Dawn Anchor. Follow Compass, Sigil, Coordinates and Key around the courts, then return to defend the Anchor.',
   goal:'Align the four seals and defend the Dawn Anchor',claim:'Activate the First Gate',reward:'The First Gate',
   boss:['avarok','Avarok, the Eternal Gatekeeper',408,30,75,34,148,['sweep','slam','charge']],
   grid:plan(({room,lane,mark})=>{
    room(10,2,26,9,2);room(13,11,23,21,2);room(15,23,21,29,1);
    room(4,20,11,27,2);room(4,11,11,17,2);room(25,11,33,17,2);room(25,21,33,27,2);
    lane([[18,30],[18,12]],1.4);
    lane([[8,24],[8,14],[14,14],[18,15],[22,14],[29,14],[29,24]],1.1);
    lane([[8,24],[14,25],[18,25],[23,25],[29,24]],1.25);
    lane([[8,21],[13,19],[18,17],[23,19],[29,21]],1.14);
    for(const [x,y] of [[18,5],[18,17],[8,24],[8,14],[29,14],[29,24],[18,26]])mark(x,y,'@');
    mark(18,10,'D');
   }),
   entry:[18,29],exit:[18,30.1],arena:[18,5.55],trial:[18,8.65],relic:[18,3.0],
   landmark:[[8,24],[8,14],[29,14],[29,24]],event:[18,17.15],seal:[14.1,7.6],
   places:[[18,26,'Processional Court'],[8,14,'West Seal Gallery'],[29,14,'East Seal Gallery'],[18,17,'Dawn Anchor']],
   waves:[[['ghoul',15.3,15.2],['ossuary_archer',21,15.35],['wisp',18,20],['shieldbearer',15,19]],
    [['echo_shade',14.5,17.3],['underroad_watcher',21.55,18.5],['ghoul',18.85,20.5],['ossuary_archer',16,13],['wisp',21,20.4]],
    [['underroad_watcher',15.25,16.2],['shieldbearer',21.1,15.4],['echo_shade',20.85,19.8],['ossuary_archer',17.4,21],['gargoyle',16,13],['wisp',19.2,12.6]]],
   scenery:[[12.9,4.6,6,109,36],[23.1,4.6,6,109,36],[12.3,7.4,5,80,26,1],[23.7,7.4,5,80,26,1],
    [15.7,13.35,5,76,22,1],[20.3,13.35,5,76,22,1],[15.45,20.25,6,84,32],[20.55,20.25,6,84,32],
    [6.1,13.6,5,75,20,1],[9.2,15.8,6,85,28],[27.1,13.7,5,76,20,1],[31.5,15.15,6,90,30],
    [6.8,23,6,94,28],[9.1,24.8,5,68,19,1],[27.5,23,6,92,29],[31.35,24.25,5,68,20,1],
    [16.5,27.2,5,61,20,1],[19.5,27.2,5,61,20,1]],
   accents:[[13.5,6,135,53],[22.5,6,135,53],[6.15,15.0,124,42],[32,13.9,122,43],[6.35,25.4,123,46],[31.25,25.85,125,44]]}
 ];
})();
