/* Willow Landing: a calm riverside area south of Thornwick, with fishing (docs/FISHING-PLAN.md).
   - The way in: the gap in the village's south fence, below the chicken yard and the farm (around x 800).
   - The area (2000 x 1400): woods and paths in the north, Perrin's Bait & Tackle, the riverbank, and the Silverrun,
     a wide animated river, with a long dock and a small bank platform to fish from. No foes; the village clock runs on.
   - Fishing: buy a rod (and bait) from Perrin, stand at the end of the dock or on the bank platform, press E to cast.
     When the bobber dips and the "!" shows, press E quickly to hook the fish, then hold E (or the button) to lift the
     green zone and keep the fish inside it until the catch meter fills.
   - Ten fish in five rarity tiers (two each), plus junk. Fish go into the bag as farm goods: the shipping crate sells
     them overnight, or Perrin buys them on the spot. Perrin keeps a fishing journal of your catches.
   - Art: assets/fishing/, packed by tools/pack_fishing.py. Saved in SAVE.fishing. Like the other add-ons, this wraps
     the game's functions. */
const FISHING=(()=>{
 const LW=2000,LH=1400;
 /* ---------- art ---------- */
 const SHEETS={land_props:[384,384,4,3],water_props:[256,256,4,4],reeds:[256,256,4,2],catch_banner:[512,256,3,1],
  perrin:[192,288,3,4],jump:[256,256,6,1],splash:[192,192,6,1],fish_icons:[192,192,4,4],fish_items:[192,192,4,4],river_water:[512,256,2,1],
  // the second set, in the village's chunky pixel style (tools/pack_willow_v2.py)
  v2_gates:[640,384,2,1],v2_hut:[512,448,1,1],v2_dock:[320,384,3,1],v2_willows:[512,448,2,1],v2_rods:[256,256,6,1],v2_bank:[1086,500,1,1]};
 for(const[n,d]of Object.entries(SHEETS))UPDATE_ART.register('fl_'+n,d.slice(0,2),d.slice(2),'assets/fishing/'+n+'.webp');
 const UI={};for(const n of['reel_frame','reel_zone','reel_fish']){UI[n]=new Image();UI[n].src='assets/fishing/'+n+'.png'}
 // how much of its cell each piece fills (width, height), printed by tools/pack_fishing.py
 const FR={"land_props":[[0.901,0.969],[0.93,0.969],[0.969,0.904],[0.948,0.969],[0.75,0.969],[0.911,0.969],[0.969,0.724],[0.969,0.711],[0.969,0.75],[0.969,0.924],[0.969,0.75],[0.969,0.779]],
  "water_props":[[0.906,0.953],[0.879,0.953],[0.883,0.953],[0.891,0.953],[0.953,0.586],[0.953,0.656],[0.953,0.637],[0.953,0.691],[0.953,0.703],[0.953,0.629],[0.887,0.953],[0.953,0.852],[0.887,0.953],[0.891,0.953],[0.863,0.953],[0.953,0.91]],
  "reeds":[[0.855,0.953]],"catch_banner":[[0.977,0.547],[0.977,0.793],[0.82,0.953]],"perrin":[[0.821,0.972]],"jump":[[0.953,0.807]],"splash":[[0.938,0.817]],
  "v2_gates":[[0.9812,0.9115],[0.9812,0.9115]],"v2_hut":[[0.9766,0.8973]],"v2_dock":[[0.7937,1.0],[0.9625,0.7109],[0.9625,0.7917]],"v2_willows":[[0.8125,0.9732],[0.8789,0.9732]]};
 const PAD={v2_dock:[0,6,6]};                // pixels between a piece's feet and its cell's bottom (6 unless listed)
 // measured by tools/pack_willow_v2.py: the gates' walkway opening, the hut's stone base, the planks' width (fractions of
 // each piece's width); the rods' handle and tip (fractions of the cell)
 const V2={gateOpen:[[0.3515,0.6395],[0.3488,0.6421]],hutBase:[0.0045,0.8763],planks:[[0.125,0.875],[0.12,0.88],[0.2148,0.7746]],
  rods:[{handle:[0.0485,0.946],tip:[0.9592,0.0446]},{handle:[0.0814,0.9671],tip:[0.9404,0.047]},{handle:[0.0602,0.9578],tip:[0.957,0.0422]},
   {handle:[0.0234,0.9399],tip:[0.9742,0.1983]},{handle:[0.0449,0.9609],tip:[0.9742,0.1965]},{handle:[0.0258,0.9407],tip:[0.9718,0.2094]}]};
 const REEL={size:[256,573],track:[71,182],top:130,bottom:428};
 const has=n=>UPDATE_ART.has('fl_'+n);
 // draw piece i of a sheet with its visible part `vw` world units wide, its feet at (x, y)
 function piece(sheet,i,x,y,vw,flip=false,g=cx){const d=SHEETS[sheet],f=FR[sheet][Math.min(i,FR[sheet].length-1)],w=vw/f[0],pad=PAD[sheet]?PAD[sheet][i]:6;
  return UPDATE_ART.draw('fl_'+sheet,i%d[2],Math.floor(i/d[2]),x,y+pad*w/d[0],w,g,flip)}
 // the dock's shore start: its own patch of grass and earth fades out toward the top, so the planks come out of the
 // riverbank's mud instead of sitting on a pasted square of ground (the picture is made once and kept)
 let SHORE_IMG=null;
 function shore(x,y){const im=UPDATE_ART.images.fl_v2_dock;if(!im||!im.naturalWidth)return;
  if(!SHORE_IMG){const c=mk(320,384),g=c.getContext('2d');g.drawImage(im,640,0,320,384,0,0,320,384);g.globalCompositeOperation='destination-in';
   const gr=g.createLinearGradient(0,0,0,384);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(0.24,'rgba(0,0,0,0)');gr.addColorStop(0.42,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=gr;g.fillRect(0,0,320,384);SHORE_IMG=c}
  const w=SHORE.vw/FR.v2_dock[2][0],h=w*384/320,b=y+6*w/320;cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(SHORE_IMG,x-w/2,b-h,w,h);
  // a soft band of wet mud where the planks meet the bank
  const gg=cx.createRadialGradient(x,b-h*0.6,4,x,b-h*0.6,w*0.5);gg.addColorStop(0,'rgba(70,46,28,0.35)');gg.addColorStop(1,'rgba(70,46,28,0)');cx.fillStyle=gg;cx.fillRect(x-w/2,b-h*0.85,w,h*0.5);cx.restore()}
 // a gate drawn so its walkway opening is centred on x and `open` world units wide
 function gate(i,x,y,open){const o=V2.gateOpen[i],vw=open/(o[1]-o[0]);return piece('v2_gates',i,x+(0.5-(o[0]+o[1])/2)*vw,y,vw)}
 // a cell drawn on the screen (UI), smooth
 function cellUI(sheet,i,x,y,w,h){const im=UPDATE_ART.images['fl_'+sheet],d=SHEETS[sheet];if(!im||!im.naturalWidth)return false;
  cx.save();cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';cx.drawImage(im,(i%d[2])*d[0],Math.floor(i/d[2])*d[1],d[0],d[1],x,y,w,h??w*d[1]/d[0]);cx.restore();return true}
 UPDATE_ART.register('fl_portrait',[256,256],[1,1],'assets/fishing/portrait_perrin.png');

 /* ---------- fish ---------- */
 const TIERS=[{id:'common',name:'Common',col:'#d8d0c2',w:60,diff:0.5},{id:'uncommon',name:'Uncommon',col:'#8fd07a',w:25,diff:0.8},{id:'rare',name:'Rare',col:'#7aa8ff',w:11,diff:1.15},
  {id:'epic',name:'Epic',col:'#c08aff',w:3.5,diff:1.5},{id:'legendary',name:'Legendary',col:'#f0b450',w:0.5,diff:1.9}];
 const h=()=>typeof VILLAGE_LIFE!=='undefined'?VILLAGE_LIFE.hour():12;
 const night=()=>{const t=h();return t>=20||t<5};
 const FISH=[
  {id:'minnow',name:'Minnow',plural:'minnows',tier:0,icon:0,sell:8,cm:[5,10],where:'Anywhere, any time',ok:()=>true},
  {id:'perch',name:'Perch',plural:'perch',tier:0,icon:1,sell:18,cm:[15,30],where:'Anywhere, by day',ok:()=>{const t=h();return t>=6&&t<19}},
  {id:'trout',name:'River Trout',plural:'river trout',tier:1,icon:2,sell:32,cm:[25,50],where:'The dock, in the morning (5:00 to 11:00)',ok:s=>s==='dock'&&h()>=5&&h()<11},
  {id:'silver_carp',name:'Silver Carp',plural:'silver carp',tier:1,icon:3,sell:40,cm:[30,60],where:'The bank platform, any time',ok:s=>s==='bank'},
  {id:'pike',name:'Pike',plural:'pike',tier:2,icon:4,sell:70,cm:[50,110],where:'The dock, in the evening (17:00 to 21:00)',ok:s=>s==='dock'&&h()>=17&&h()<21},
  {id:'eel',name:'River Eel',plural:'river eels',tier:2,icon:5,sell:65,cm:[40,90],where:'Anywhere, at night',ok:()=>night()},
  {id:'golden_carp',name:'Golden Carp',plural:'golden carp',tier:3,icon:6,sell:150,cm:[35,70],where:'The bank platform, with cheese or glow-fly bait',ok:(s,b)=>s==='bank'&&(b==='cheese'||b==='fly')},
  {id:'moonfish',name:'Moonfish',plural:'moonfish',tier:3,icon:7,sell:180,cm:[30,55],where:'The dock, at night, with glow-fly bait',ok:(s,b)=>s==='dock'&&night()&&b==='fly'},
  {id:'sturgeon',name:'Old Mother Sturgeon',plural:'old mother sturgeons',tier:4,icon:8,sell:450,cm:[120,220],where:'The dock, any time, with the Iron-ringed rod',ok:s=>s==='dock'&&F().rod>=3},
  {id:'salmon',name:'Crowned Salmon',plural:'crowned salmon',tier:4,icon:9,sell:500,cm:[70,110],where:'The bank platform at dawn (5:00 to 8:00), with the Iron-ringed rod and glow-fly bait',ok:(s,b)=>s==='bank'&&h()>=5&&h()<8&&F().rod>=3&&b==='fly'}];
 const JUNK=[{id:'old_boot',name:'Old boot',plural:'old boots',icon:10,sell:1,junk:true},{id:'river_weed',name:'Tangle of weed',plural:'tangles of weed',icon:11,sell:1,junk:true}];
 const BY={};for(const f of[...FISH,...JUNK])BY[f.id]=f;
 const RODS=[null,{name:'Willow rod',price:120,icon:12,zone:0.30,speed:1,window:0.9},{name:'Ash rod',price:400,icon:13,zone:0.36,speed:0.8,window:1.0},{name:'Iron-ringed rod',price:1000,icon:14,zone:0.42,speed:0.75,window:1.1}];
 const BAIT={worm:{name:'Worms',one:'worm',pack:5,price:10,item:['fish_icons',15],does:'bites come faster'},cheese:{name:'Cheese bait',one:'cheese bait',pack:5,price:25,item:['fish_items',0],does:'more carp and trout'},
  fly:{name:'Glow-fly bait',one:'glow-fly',pack:3,price:60,item:['fish_items',1],does:'more rare fish; the Moonfish and the Crowned Salmon need it'}};
 function F(){const f=SAVE.fishing??={};f.rod??=0;f.bait??={};for(const k in BAIT)f.bait[k]??=0;f.caught??={};f.total??=0;f.legend??={};return f}
 // fish and junk are farm goods, so the shipping crate sells them and they show in the bag
 if(typeof FARM!=='undefined')for(const f of[...FISH,...JUNK])FARM.GOODS[f.id]={name:f.name,plural:f.plural,sell:f.sell,icon:0,fish:true};
 const items=()=>typeof FARM!=='undefined'?FARM.F().items:(SAVE.fishItems??={});

 /* ---------- the way in, from the village ---------- */
 const GATE={x:800,y:1498};          // the archway stands on the village's south edge, in the line of pines
 ROADS.push([[800,1200],[800,1510]]);PATHS.push([800-ROAD_W/2,1200-ROAD_W/2,ROAD_W,310+ROAD_W]);
 const bv=buildVillage;buildVillage=function(){const sc=bv.apply(this,arguments);
  // the village's south boundary opens only for the archway's 72-unit walkway
  const south=sc.walls.find(w=>w.y===VH-40&&w.w===VW+100);if(south){sc.walls.splice(sc.walls.indexOf(south),1);sc.walls.push({x:-50,y:VH-40,w:GATE.x-36+50,h:100},{x:GATE.x+36,y:VH-40,w:VW+50-GATE.x-36,h:100},{x:GATE.x-36,y:VH-8,w:72,h:60})}
  sc.zones.push({x:GATE.x-30,y:GATE.y-48,w:60,h:42,kind:'landing'});
  // pines close around the archway: a band behind its fence, and two in front of the fence ends, so it stands in the treeline
  {const R=mulberry(41),pine=(x,y,s)=>{const w=62*s;sc.props.push({y,draw:()=>{shadow(x+3,y-2,w*0.34,w*0.1,0.3);vspr('pine',x,y+2,w)}});sc.walls.push({x:x-9,y:y-10,w:18,h:10})};
   for(let x=330;x<=1270;x+=38){if(x>640&&x<960)continue;pine(x+R()*14,1452+R()*20,0.85+R()*0.2)}
   for(const[x,y,s]of[[618,1470,1.05],[664,1488,1.12],[982,1470,1.05],[936,1488,1.12],[700,1510,1.15],[900,1510,1.15]])pine(x,y,s)}
  sc.props.push({y:-985,draw:()=>{cx.save();cx.fillStyle='rgba(60,44,26,0.28)';cx.beginPath();cx.ellipse(GATE.x,GATE.y-6,128,16,0,0,TAU);cx.fill();cx.restore()}});
  sc.props.push({y:GATE.y,draw:()=>{if(!gate(0,GATE.x,GATE.y+4,72)){cx.fillStyle='#6a4a2a';cx.fillRect(GATE.x+40,GATE.y-60,6,60)}
   if(P&&Math.hypot(P.x-GATE.x,P.y-GATE.y)<230)label('Willow Landing',GATE.x,GATE.y-146)}});
  return sc};

 /* ---------- the area ---------- */
 const WATER_Y=778;                       // the water's edge: nothing walks below it, except on the dock and the platform
 // the dock (planks 64 wide): the shore start, two walkway pieces, the end platform; and the small east platform
 // (the shore start with a platform below it). Each piece's planks join the next one's exactly.
 const PLANK=64,SHORE={vw:PLANK/(V2.planks[2][1]-V2.planks[2][0])},WALK={vw:PLANK/(V2.planks[0][1]-V2.planks[0][0])},PLAT={vw:124/(V2.planks[1][1]-V2.planks[1][0])};
 const pieceH=(i,vw)=>{const f=FR.v2_dock[i];return vw/f[0]*f[1]*384/320};
 SHORE.h=pieceH(2,SHORE.vw);WALK.h=pieceH(0,WALK.vw);PLAT.h=pieceH(1,PLAT.vw);
 const POSTS=0.12;   // how far a platform's corner posts rise above its deck, as a share of its height (measured: 0.11; a little more tucks the deck under the walkway)
 const DOCK={x:1000,shore:815};DOCK.walks=[DOCK.shore+WALK.h,DOCK.shore+2*WALK.h];DOCK.end=DOCK.walks[1]+PLAT.h*(1-POSTS);
 const EAST={x:1575,shore:815};EAST.end=EAST.shore+PLAT.h*(1-POSTS);
 const SPOTS=[{id:'dock',x:1000,y:DOCK.end-30,name:'The end of the dock',bob:[1000,DOCK.end+110],spread:34},{id:'bank',x:EAST.x,y:EAST.end-28,name:'The bank platform',bob:[EAST.x+14,EAST.end+100],spread:22}];
 const LAMPS=[[940,708],[1060,708],[640,560],[1505,706]];
 const ROUTES=[[[1000,0],[1000,760]],[[1000,612],[520,612],[520,575]],[[1000,612],[1575,612],[1575,720]]];
 const HUT={x:510,y:532,vw:224};
 let LANDING=null;
 function build(){
  const sc={type:'landing',w:LW,h:LH,combat:false,walls:[],circles:[],props:[],inter:[],zones:[],npcs:[],label:'Willow Landing',lamps:LAMPS.map(([x,y])=>[x,y-55]),
   hint:'Fish from the end of the dock or the bank platform. Perrin sells rods by day.'};
  const wall=(x,y,w,hh)=>sc.walls.push({x,y,w,h:hh});
  // edges, the way back north, and the river
  wall(-50,-50,LW+100,120);wall(-50,0,62,LH);wall(LW-12,0,62,LH);wall(-50,LH-10,LW+100,60);
  // the archway back to Thornwick: its fence either side of the walkway
  wall(860,92,104,28);wall(1036,92,104,28);sc.zones.push({x:966,y:70,w:68,h:36,kind:'village'});
  // above the top edge (the camera shows a little of it): meadow, the path running on through the archway, and a wall of pines
  sc.props.push({y:-3000,draw:()=>{if(G.camR.y-H/S/2>0)return;vfill(cx,'ground_grass',0,-140,LW,140);cx.save();const g=cx.createLinearGradient(0,-140,0,0);g.addColorStop(0,'rgba(10,26,12,0.55)');g.addColorStop(1,'rgba(10,26,12,0)');cx.fillStyle=g;cx.fillRect(0,-140,LW,140);
   cx.globalAlpha=0.9;vfill(cx,'ground_dirt',1000-24,-140,48,150);cx.restore()}});
  // the river: walk only on the dock and the platforms
  const dx0=1000-PLANK/2,dx1=1000+PLANK/2,px0=1000-62,px1=1000+62,py0=DOCK.walks[1]+8,py1=DOCK.end-10;
  wall(-50,WATER_Y,px0+50,LH);wall(px0,WATER_Y,dx0-px0,py0-WATER_Y);wall(dx1,WATER_Y,px1-dx1,py0-WATER_Y);wall(px0,py1,px1-px0,LH);
  const ex0=EAST.x-PLANK/2,ex1=EAST.x+PLANK/2,eq0=EAST.x-62,eq1=EAST.x+62,ey0=EAST.shore+6,ey1=EAST.end-12;
  wall(px1,WATER_Y,eq0-px1,LH);wall(eq0,WATER_Y,ex0-eq0,ey0-WATER_Y);wall(ex1,WATER_Y,eq1-ex1,ey0-WATER_Y);wall(eq0,ey1,eq1-eq0,LH);wall(eq1,WATER_Y,LW,LH);
  const floor=(draw)=>sc.props.push({y:-900,draw});
  const prop=(y,draw)=>sc.props.push({y,draw});
  const solid=(x,y,w,hh)=>wall(x-w/2,y-hh,w,hh);
  // the river, the bank, foam and glints (drawn every frame, under everything else)
  sc.props.push({y:-1000,draw:drawRiver});
  // the dock and the bank platform (walked on, so drawn before people)
  floor(()=>{
   // the planks' shadow on the water first, then the platform, the walkway and the shore start (the upper pieces last)
   cx.save();cx.fillStyle='rgba(5,20,25,0.3)';cx.fillRect(DOCK.x-PLANK/2+4,DOCK.shore,PLANK,DOCK.end-DOCK.shore+6);cx.fillRect(EAST.x-PLANK/2+4,EAST.shore,PLANK,EAST.end-EAST.shore+6);cx.restore();
   piece('v2_dock',1,DOCK.x,DOCK.end,PLAT.vw);for(let i=DOCK.walks.length-1;i>=0;i--)piece('v2_dock',0,DOCK.x,DOCK.walks[i],WALK.vw);shore(DOCK.x,DOCK.shore);
   piece('v2_dock',1,EAST.x,EAST.end,PLAT.vw);shore(EAST.x,EAST.shore)});
  // the boat tied beside the dock, bobbing
  prop(1012,()=>{const b=Math.sin(G.time*1.6)*1.6;piece('land_props',7,1114,1012+b,128)});
  // reeds along the water's edge, lily pads and stones in the river
  const reeds=[60,135,330,410,505,690,770,860,1110,1190,1290,1420,1700,1790,1880,1960];
  reeds.forEach((x,i)=>prop(800,()=>{const sway=Math.sin(G.time*1.4+x*0.05)>0.35?4:0;piece('reeds',i%4+sway,x,800+(i%3)*4,i%2?46:40,i%5===0)}));
  for(const[x,y,i]of[[420,960,4],[580,1110,5],[1290,930,6],[1760,1090,4],[760,1260,5],[1430,1240,6],[300,1220,5]])prop(y,()=>piece('water_props',i,x,y+Math.sin(G.time*1.2+x)*1.4,58));
  for(const[x,y,i]of[[210,1010,7],[1860,950,8],[1210,1320,9],[640,880,9]])prop(y,()=>piece('water_props',i,x,y,i===9?58:72));
  // willows on the bank
  for(const[x,y,i,f]of[[236,712,0,false],[1330,716,1,false],[1880,708,0,true]]){prop(y,()=>{shadow(x+4,y-4,70,14,0.32);piece('v2_willows',i,x,y,206,f)});solid(x,y,34,12)}
  // the woods: village pines and trees round the edges and in clumps
  const R=mulberry(77);const tree=(x,y,s,kind)=>{const w=(kind==='pine'?62:76)*s;prop(y,()=>{shadow(x+3,y-2,w*0.34,w*0.1,0.3);vspr(kind,x,y+2,w)});solid(x,y,18,10)};
  for(let x=10;x<LW;x+=34){if(x>935&&x<1065)continue;const k=R();tree(x+R()*10,-14+R()*14,1.15+R()*0.3,'pine')}   // the dense backdrop at the top edge
  for(let x=24;x<LW;x+=46){if(x>872&&x<1128)continue;tree(x+R()*14,40+R()*22,1+R()*0.3,R()<0.6?'pine':'tree')}
  for(let x=40;x<LW;x+=62){if(x>862&&x<1138)continue;tree(x+R()*20,112+R()*30,0.95+R()*0.3,R()<0.5?'pine':'tree')}
  for(const[x,y,s]of[[858,126,1.1],[1142,126,1.1],[836,96,1.05],[1164,96,1.05]])tree(x,y,s,'pine');   // close around the archway's fence ends
  for(let y=190;y<700;y+=56){tree(22+R()*14,y+R()*16,1+R()*0.25,'pine');tree(LW-22-R()*14,y+R()*16,1+R()*0.25,'pine')}
  for(const[x,y,s,k]of[[200,260,1.3,'tree'],[330,200,1.1,'pine'],[150,420,1.15,'pine'],[300,470,1.2,'tree'],[720,250,1.25,'tree'],[820,190,1.05,'pine'],[780,400,1.0,'pine'],
   [1190,250,1.3,'tree'],[1330,190,1.1,'pine'],[1270,430,1.05,'pine'],[1560,260,1.3,'tree'],[1680,200,1.1,'pine'],[1760,360,1.2,'tree'],[1880,500,1.05,'pine'],[1650,470,1.0,'pine'],[440,250,1.05,'pine']])tree(x,y,s,k);
  for(const[x,y]of[[140,640],[860,700],[1220,700],[1760,690],[400,700]])prop(y,()=>vspr('bush',x,y,52));
  // Perrin's Bait & Tackle, with the drying rack beside it
  {const left=HUT.x-HUT.vw/2,b0=left+V2.hutBase[0]*HUT.vw,b1=left+V2.hutBase[1]*HUT.vw;
   prop(HUT.y,()=>{shadow((b0+b1)/2,HUT.y-2,(b1-b0)/2+10,14,0.32);if(!piece('v2_hut',0,HUT.x,HUT.y,HUT.vw)){cx.fillStyle='#6a4a2a';cx.fillRect(b0,HUT.y-100,b1-b0,100)}if(P&&Math.hypot(P.x-HUT.x,P.y-HUT.y)<260)label('Perrin’s Bait & Tackle',HUT.x,HUT.y-200)});
   wall(b0+4,HUT.y-56,b1-b0-8,56)}
  prop(566,()=>piece('land_props',11,738,566,98));solid(738,566,84,10);
  // a bench and a stump by the paths, flowers
  prop(520,()=>piece('land_props',8,1110,520,70));solid(1110,520,56,10);
  prop(430,()=>piece('land_props',9,1470,430,58));solid(1470,430,40,12);
  for(const[x,y]of[[840,540],[1260,560],[150,720],[1680,620],[420,640]])prop(y,()=>piece('land_props',10,x,y,62));
  // lamps
  for(const[x,y]of LAMPS){prop(y,()=>{if(!artCell(GAME_ART.lamppost,1,0,48,112,x,y,.65))vspr('lamp_post',x,y,34)});solid(x,y,10,6)}
  // the way back
  prop(-985,()=>{cx.save();cx.fillStyle='rgba(60,44,26,0.28)';cx.beginPath();cx.ellipse(1000,112,128,16,0,0,TAU);cx.fill();cx.restore()});
  prop(120,()=>gate(1,1000,122,72));
  RETURN_SIGNS.mount(sc,{x:1000,y:144},'Thornwick',true);
  // the fishing spots
  for(const s of SPOTS)sc.inter.push({x:s.x,y:s.y,range:s.id==='dock'?44:36,get label(){return FS?'Reel in':'Fish'},name:s.name,fn:()=>startFishing(s)});
  // the bobber, a leaping fish, splashes (sorted with everything else by their y)
  sc.props.push({get y(){return FS&&FS.bob?FS.bob.y:-2e9},draw:drawBobber});
  sc.props.push({get y(){return JUMP?JUMP.y:-2e9},draw:drawJump});
  // Perrin, at his counter by day
  sc.perrin={id:'perrin',name:'Perrin',x:505,y:562,face:Math.PI/2,walk:0,moving:false,t:0,speed:22,wander:{x:470,y:552,w:90,h:20},tx:505,ty:562};
  sc.inter.push({npc:sc.perrin,label:'Talk',name:'Perrin',range:62,fn:talkPerrin});
  sc.inter.push({x:505,y:552,label:'Read',name:'Bait & Tackle',get range(){return sc.npcs.includes(sc.perrin)?0:56},fn:()=>dialog('Bait & Tackle','A board hangs across the counter: “Gone home. Open from six in the morning till eight at night. Perrin.”',[{label:'Come back later'}])});
  return sc}

 /* ---------- the baked ground: meadow, worn paths, flowers ---------- */
 function bake(sc){if(!VIL_OK())return;const k=2,c=mk(LW*k,LH*k),g=c.getContext('2d');g.scale(k,k);const R=mulberry(23);g.imageSmoothingEnabled=false;
  vfill(g,'ground_grass',0,0,LW,LH);
  for(let i=0;i<30;i++){const x=R()*LW,y=R()*800,r=120+R()*200,gr=g.createRadialGradient(x,y,0,x,y,r),d=R()<0.55;gr.addColorStop(0,d?'rgba(10,30,10,0.18)':'rgba(200,220,120,0.07)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  const roads=(mg,wd,col)=>{mg.strokeStyle=col;mg.lineWidth=wd;mg.lineCap='round';mg.lineJoin='round';for(const r of ROUTES){mg.beginPath();mg.moveTo(r[0][0],r[0][1]);for(const q of r.slice(1))mg.lineTo(q[0],q[1]);mg.stroke()}};
  {const mc=mk(LW*k,LH*k),mg=mc.getContext('2d');mg.scale(k,k);if('filter' in mg)mg.filter=`blur(${8*k}px)`;roads(mg,ROAD_W+14,'rgba(40,34,18,0.35)');g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(mc,0,0);g.restore()}
  {const lc2=mk(LW*k,LH*k),lg=lc2.getContext('2d');lg.scale(k,k);lg.imageSmoothingEnabled=false;vfill(lg,'ground_dirt',0,0,LW,LH);
   const mc=mk(LW*k,LH*k),mg=mc.getContext('2d');mg.scale(k,k);if('filter' in mg)mg.filter=`blur(${5*k}px)`;roads(mg,ROAD_W-6,'#000');mg.beginPath();mg.ellipse(560,560,96,34,0,0,TAU);mg.fill();
   lg.setTransform(1,0,0,1,0,0);lg.globalCompositeOperation='destination-in';lg.drawImage(mc,0,0);g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(lc2,0,0);g.restore()}
  const near=(x,y)=>ROUTES.some(r=>r.some((p,i)=>i&&(()=>{const a=r[i-1],b=p,dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1,t=clamp(((x-a[0])*dx+(y-a[1])*dy)/l,0,1);return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)<60})()));
  for(let i=0,n=0;i<300&&n<22;i++){const x=80+R()*(LW-160),y=180+R()*480;if(near(x,y)||(x>400&&x<680&&y<600))continue;n++;const s=30+R()*20;g.drawImage(VIMG.decal_flowers,x-s/2,y-s/2,s,s)}
  sc.bg=c;sc.baked=true}

 /* ---------- the river, drawn each frame ---------- */
 const GLINTS=[];{const R=mulberry(5);for(let i=0;i<70;i++)GLINTS.push({x:R()*LW,y:820+R()*(LH-840),p:R()*TAU,s:0.6+R()*0.9})}
 const RINGS=[];
 function view(){const vw=W/S/PXU*PXU,vh=H/S;return{x0:G.camR.x-vw/2-8,x1:G.camR.x+vw/2+8,y0:G.camR.y-vh/2-8,y1:G.camR.y+vh/2+8}}
 function drawRiver(){const v=view(),t=G.time;if(v.y1<640)return;
  const im=UPDATE_ART.images.fl_river_water,top=760,y0=Math.max(top,v.y0);
  cx.save();cx.imageSmoothingEnabled=true;
  if(im&&im.naturalWidth&&v.y1>top){
   cx.save();cx.beginPath();cx.rect(v.x0,y0,v.x1-v.x0,v.y1-y0);cx.clip();
   const tw=256,th=128;
   const layer=(col,speed,dy,a)=>{cx.globalAlpha=a;const ox=-((t*speed)%tw);for(let yy=Math.floor((y0-dy)/th)*th+dy;yy<v.y1;yy+=th)for(let xx=Math.floor((v.x0-ox)/tw)*tw+ox;xx<v.x1;xx+=tw)cx.drawImage(im,col*512,0,512,256,xx,yy,tw+0.5,th+0.5)};
   layer(0,12,0,1);layer(1,22,64,0.38+0.14*Math.sin(t*0.6));cx.globalAlpha=1;
   // deeper water away from the bank, a dark band right under it
   const gr=cx.createLinearGradient(0,top,0,LH);gr.addColorStop(0,'rgba(10,30,30,0.35)');gr.addColorStop(0.12,'rgba(10,30,30,0)');gr.addColorStop(1,'rgba(5,15,25,0.28)');cx.fillStyle=gr;cx.fillRect(v.x0,y0,v.x1-v.x0,v.y1-y0);cx.restore();
  }else{cx.fillStyle='#1d4a48';cx.fillRect(v.x0,y0,v.x1-v.x0,v.y1-y0)}
  // glints drifting with the current
  cx.globalCompositeOperation='lighter';
  for(const g of GLINTS){const x=((g.x-t*16*g.s)%LW+LW)%LW,a=Math.max(0,Math.sin(t*2.2*g.s+g.p));if(a<0.2||x<v.x0||x>v.x1||g.y<v.y0||g.y>v.y1)continue;cx.fillStyle=`rgba(255,240,190,${(a*0.55).toFixed(2)})`;cx.fillRect(Math.round(x/2)*2,Math.round(g.y/2)*2,a>0.8?6:4,2)}
  cx.globalCompositeOperation='source-over';
  // ripple rings
  for(let i=RINGS.length-1;i>=0;i--){const r=RINGS[i],k=(t-r.t)/r.d;if(k>=1){RINGS.splice(i,1);continue}cx.strokeStyle=`rgba(210,240,250,${(0.55*(1-k)).toFixed(2)})`;cx.lineWidth=1.5;
   for(const m of[1,0.6]){const rr=(4+r.r*k)*m;cx.beginPath();cx.ellipse(r.x,r.y,rr,rr*0.4,0,0,TAU);cx.stroke()}}
  // the bank: grass, mud and pebbles, fading into the shallows
  // the riverbank strip (one repeat 1086 x 500 px, drawn at 0.385): its mud starts about y 700, the water about y 775;
  // its grass fades into the meadow above and its shallows into the river below
  const b2=UPDATE_ART.images.fl_v2_bank;
  if(b2&&b2.naturalWidth&&v.y0<820){const k=0.385,bw=1086*k,bh=500*k,top=615;for(let i=Math.floor(v.x0/bw);i*bw<v.x1;i++)cx.drawImage(b2,0,0,1086,500,i*bw,top,bw+0.5,bh)}
  // foam along the waterline
  cx.strokeStyle='rgba(235,248,250,0.32)';cx.lineWidth=2;cx.beginPath();
  for(let x=Math.floor(v.x0/8)*8;x<v.x1;x+=8){const y=776+Math.sin(x*0.045+t*1.8)*2+Math.sin(x*0.013-t*0.7)*2;x===Math.floor(v.x0/8)*8?cx.moveTo(x,y):cx.lineTo(x,y)}cx.stroke();
  cx.restore()}

 /* ---------- a fish leaps now and then ---------- */
 let JUMP=null,nextJump=3;
 function drawJump(){if(!JUMP)return;const k=(G.time-JUMP.t)/0.9;if(k>=1){JUMP=null;return}const f=Math.min(5,Math.floor(k*6));
  if(!UPDATE_ART.draw('fl_jump',f,0,JUMP.x,JUMP.y+4,74,cx,JUMP.flip)){cx.fillStyle='#cfd8dc';cx.fillRect(JUMP.x-6,JUMP.y-20-Math.sin(k*Math.PI)*20,12,5)}}
 function ambient(dt){const sc=G.scene,v=view();nextJump-=dt;
  if(nextJump<=0){nextJump=rnd(3,7);const x=rnd(Math.max(60,v.x0+40),Math.min(LW-60,v.x1-40)),y=rnd(Math.max(880,v.y0+60),Math.min(LH-40,v.y1-10));
   if(y<v.y1&&y>860&&!(Math.abs(x-1000)<90&&y<1200)){JUMP={x,y,t:G.time,flip:Math.random()<0.5};setTimeout(()=>{if(G.scene===sc)RINGS.push({x,y,t:G.time,d:1.4,r:26})},560)}}
  if(Math.random()<dt*0.8)RINGS.push({x:rnd(v.x0,v.x1),y:rnd(Math.max(850,v.y0),Math.max(851,v.y1)),t:G.time,d:1.6,r:18});
  // river and birds
  AMB-=dt;if(AMB<=0&&typeof noise==='function'){AMB=rnd(1.2,2.2);const d=Math.min(1,Math.max(0,(900-Math.abs(P.y-800))/900));noise(2.4,0.008+0.01*d,420,'lowpass');
   if(Math.random()<0.25){if(night())for(let i=0;i<3;i++)tone(rnd(4200,4700),0.03,'sine',0.005,0,i*0.06);else{const f=rnd(2300,3300);for(let i=0;i<3;i++)tone(f+rnd(-200,300),0.08,'sine',0.01,rnd(300,600),i*0.12)}}}}
 let AMB=0;

 /* ---------- Perrin ---------- */
 const open=()=>{const t=h();return t>=6&&t<20};
 function perrinTick(sc){const p=sc.perrin,here=sc.npcs.includes(p);
  if(open()&&!here)sc.npcs.push(p);else if(!open()&&here)sc.npcs.splice(sc.npcs.indexOf(p),1)}
 NPC_ART_NAMES.Perrin='perrin';
 const dn=drawNpc;drawNpc=function(n){if(n.id!=='perrin'||!has('perrin'))return dn.apply(this,arguments);
  const row=heroDir(n.face),col=n.moving?[1,0,2,0][Math.floor(n.walk/Math.PI)%4]:0;shadow(n.x,n.y+1,11,4.5);
  UPDATE_ART.draw('fl_perrin',col,row,n.x,n.y+1,39);
  if(Math.hypot(P.x-n.x,P.y-n.y)<200&&!(G.prompt&&G.prompt.npc===n))label('Perrin',n.x,n.y-70,'rgba(234,223,198,0.9)',true)};
 const say=(t,o)=>dialog('Perrin',t,o,'Bait & Tackle');
 function talkPerrin(){const f=F(),first=!f.met;f.met=true;save();
  const fishHere=FISH.concat(JUNK).filter(x=>items()[x.id]>0);
  const value=(list)=>list.reduce((a,x)=>a+x.sell*items()[x.id],0);
  const common=fishHere.filter(x=>x.junk||x.tier<4),legend=fishHere.filter(x=>!x.junk&&x.tier===4);
  const text=first?'Ah, a new face on my dock. Perrin. I’ve fished the Silverrun fifty years, man and boy.\n\nYou’ll want a rod first. Then stand at the end of the dock, or on that little platform east along the bank, and cast. When the float dips, strike quick, and keep the fish in the green till it tires.'
   :f.rod?['The river’s in a good mood today.','Fish bite best when you stop wanting them to.','Bring me something worth a story.'][Math.floor(G.time/30)%3]:'No rod yet? A willow rod will do to start. Cheap, and it bends without breaking.';
  const opts=[];const qo=questOption();if(qo)opts.push(qo);opts.push({label:'Buy rods and bait',fn:shop});
  if(common.length)opts.push({label:`Sell my catch (${value(common)} crowns)`,cost:legend.length?'legendary fish kept':'',fn:()=>sell(common)});
  if(legend.length)opts.push({label:`Sell my legendary fish (${value(legend)} crowns)`,fn:()=>sell(legend)});
  opts.push({label:'The fishing journal',fn:journal},{label:'How does fishing work?',fn:()=>say('Stand at the end of the dock or on the bank platform and press E to cast.\n\nWait for the float to dip and the “!” to show, then strike at once (E, or the button). Too slow and it’s gone.\n\nThen hold E to lift the green band and let go to drop it. Keep the fish inside it and the gold meter fills. Let it slip and the meter drains. Fill it and the fish is yours.\n\nWorms bring bites faster. Cheese brings carp and trout. Glow-flies bring the rare ones. A better rod gives you a wider band, and only an iron-ringed rod holds the old ones of the river.',[{label:'Thanks, Perrin.',fn:talkPerrin}])},{label:'Farewell'});
  say(text,opts)}
 function sell(list){let n=0;for(const x of list){n+=x.sell*items()[x.id];items()[x.id]=0}SAVE.gold+=n;save();sfx('buy');
  say(`Fair fish, fair coin. ${n} crowns.`,[{label:'Thank you.',fn:talkPerrin}])}
 function shop(){const f=F(),total=f.total;
  const rodOpt=i=>{const r=RODS[i],owned=f.rod>=i,need=i===2&&total<15?`after 15 catches (${total} so far)`:i===3&&f.rod<2?'needs the Ash rod first':i===3&&!(f.caught.pike?.n)?'after you land a Pike':'';
   return{label:owned?`${r.name} (yours)`:`${r.name}: ${['','Lets you fish','A wider green band; bites come sooner','The widest band; the old ones of the river can bite'][i]}`,cost:owned?'':need||`${r.price}c`,disabled:owned||!!need||!canPay(r.price),
    fn:()=>{pay(r.price);f.rod=i;save();banner(r.name,'Perrin wraps the grip in fresh twine',2.2);shop()}}};
  const baitOpt=k=>{const b=BAIT[k];return{label:`${b.name} x${b.pack}: ${b.does}`,cost:`${b.price}c · have ${f.bait[k]}`,disabled:!canPay(b.price),fn:()=>{pay(b.price);f.bait[k]+=b.pack;save();shop()}}};
  say(`Rods on the rack, bait in the barrel. You have ${SAVE.gold} crowns.`,[rodOpt(1),rodOpt(2),rodOpt(3),baitOpt('worm'),baitOpt('cheese'),baitOpt('fly'),{label:'That’s all',fn:talkPerrin}])}
 function journal(){const f=F();const lines=[`Fish caught: ${f.total}`];
  TIERS.forEach((t,i)=>{lines.push('',t.name.toUpperCase());for(const x of FISH.filter(x=>x.tier===i)){const c=f.caught[x.id];lines.push(c?`  ${x.name}: ${c.n} caught, biggest ${c.best} cm. ${x.where}.`:`  ? ? ?  (${i>=3?'a rare sight':x.where})`)}});
  say(lines.join('\n'),[{label:'Close the journal',fn:talkPerrin}])}

 /* ---------- fishing ---------- */
 let FS=null,HOLD=false,CARD=null;
 // announcements wait their turn: nothing shows while the catch card is up or another banner is still showing
 const QUEUE=[];const later=fn=>QUEUE.push(fn);
 function announce(){if(!QUEUE.length||CARD||G.banner||G.modal)return;QUEUE.shift()()}
 const tip=()=>FS&&FS.tipAt?FS.tipAt:{x:P.x+21,y:P.y+18};
 function startFishing(s){
  if(FS){if(FS.phase==='bite')return;cancel('You reel in your line.');return}
  const f=F();if(!f.rod){dialog(s.name,'You need a fishing rod. Perrin sells them at the Bait & Tackle, up the path to the west.',[{label:'All right'}]);return}
  const owned=Object.keys(BAIT).filter(k=>f.bait[k]>0);
  if(owned.length&&!(LANDING.chose&&(LANDING.bait===null||f.bait[LANDING.bait]>0))){
   dialog('Cast with…','Choose your bait. You keep using it until it runs out or you leave the river.',[...owned.map(k=>({label:`${BAIT[k].name} (${f.bait[k]} left)`,cost:BAIT[k].does,fn:()=>{LANDING.chose=true;LANDING.bait=k;cast(s)}})),{label:'No bait',fn:()=>{LANDING.chose=true;LANDING.bait=null;cast(s)}}]);return}
  if(LANDING.bait&&!(f.bait[LANDING.bait]>0))LANDING.bait=null;
  cast(s)}
 function cast(s,region=null){P.x=s.x;P.y=s.y;P.face=Math.PI/2;P.vx=P.vy=0;
  const to={x:s.bob[0]+rnd(-s.spread,s.spread),y:s.bob[1]+rnd(-10,10)};
  FS={spot:s,phase:'cast',t:0,dur:0.55,to,bob:{x:P.x,y:P.y},bait:region?null:LANDING.bait,region};sfx('cast')}
 function cancel(msg){if(!FS)return;if(msg)ftext(P.x,P.y-60,msg,'#cfe0ff',13);FS=null;HOLD=false}
 const activeRod=()=>FS?.region?.rod??RODS[F().rod];
 const regional=()=>!!FS?.region&&FS.region.scene===G.scene;
 function biteDelay(){const r=activeRod();if(regional())return rnd(1.6,4.8);return rnd(3,10)*r.speed*(FS.bait==='worm'?0.6:FS.bait?0.8:1)}
 function choose(){const f=F(),r=f.rod,b=FS.bait,s=FS.spot.id;
  if(Math.random()<0.08)return JUNK[Math.random()<0.5?0:1];
  const w=TIERS.map(t=>t.w);
  if(r>=2){w[1]*=1.25;w[2]*=1.25}if(r>=3){w[2]*=1.4;w[3]*=1.6}else w[4]=0;
  if(b==='cheese')w[1]*=1.6;if(b==='fly'){w[2]*=1.6;w[3]*=2;w[4]*=1.5}
  if(f.hat)w[4]*=1.3;
  let roll=Math.random()*w.reduce((a,x)=>a+x,0),tier=0;for(let i=0;i<w.length;i++){roll-=w[i];if(roll<=0){tier=i;break}}
  for(let ti=tier;ti>=0;ti--){const ok=FISH.filter(x=>x.tier===ti&&x.ok(s,b)&&!(ti===4&&f.legend[x.id]===SAVE.day));if(ok.length)return ok[Math.floor(Math.random()*ok.length)]}
  return FISH[0]}
 function hook(){const f=F();if(FS.bait){f.bait[FS.bait]=Math.max(0,f.bait[FS.bait]-1);save()}
  const fish=FS.region?.choose?.()??choose(),tier=fish.junk?0:fish.tier,r=activeRod();
  FS.phase='reel';FS.fish=fish;FS.reel={f:0.45,ft:0.5,ftT:0,z:0.3,zv:0,zs:r.zone*(tier===4?0.75:1),p:0.3,inside:0,total:0,diff:fish.junk?0.3:TIERS[tier].diff};sfx('bite')}
 function land(){
  if(FS.region){
   const {region,fish,reel,bob}=FS,perfect=reel.total>0&&reel.inside/reel.total>=.88;
   RINGS.push({x:bob.x,y:bob.y,t:G.time,d:1,r:30});SPL={...bob,t:G.time};
   FS=null;HOLD=false;sfx('catch');region.onCatch(fish,perfect);return;
  }
  const f=F(),fish=FS.fish,cm=fish.junk?0:Math.round(rnd(fish.cm[0],fish.cm[1])),its=items();its[fish.id]=(its[fish.id]||0)+1;
  let fresh=false;if(!fish.junk){const c=f.caught[fish.id]??={n:0,best:0};fresh=c.n===0;c.n++;c.best=Math.max(c.best,cm);f.total++;if(fish.tier===4)f.legend[fish.id]=SAVE.day}
  save();CARD={fish,cm,fresh,t:G.time};questCheck();later(()=>{if(typeof HOME!=='undefined')HOME.check()});sfx(fish.junk?'blip':fish.tier>=3?'relic':'catch');
  RINGS.push({x:FS.bob.x,y:FS.bob.y,t:G.time,d:1,r:30});SPL={x:FS.bob.x,y:FS.bob.y,t:G.time};
  if(fish.tier===4&&fresh)later(()=>banner('A fish of legend',`${fish.name}, ${cm} cm`,3.4));
  FS=null;HOLD=false}
 let SPL=null;
 function tick(dt,pressed){if(!FS)return;const r=activeRod();
  // walking away ends it
  if(Math.hypot(P.x-FS.spot.x,P.y-FS.spot.y)>30){cancel(FS.phase==='reel'?'The fish got away':'');return}
  FS.t+=dt;
  if(FS.phase==='cast'){const k=Math.min(1,FS.t/FS.dur),t0=tip();FS.bob.x=lerp(t0.x,FS.to.x,k);FS.bob.y=lerp(t0.y,FS.to.y,k);FS.arc=Math.sin(k*Math.PI)*60;
   if(k>=1){FS.phase='wait';FS.t=0;FS.wait=biteDelay();FS.arc=0;SPL={x:FS.to.x,y:FS.to.y,t:G.time};RINGS.push({x:FS.to.x,y:FS.to.y,t:G.time,d:1.2,r:22});sfx('plop')}return}
  if(FS.phase==='wait'){FS.dip=0;if(Math.random()<dt*0.5){FS.nib=G.time}if(FS.nib&&G.time-FS.nib<0.25)FS.dip=0.4;
   if(pressed)ftext(P.x,P.y-70,'Wait for the “!”','#cfe0ff',13);
   if(FS.t>=FS.wait){FS.phase='bite';FS.t=0;FS.win=r.window;sfx('bite');RINGS.push({x:FS.bob.x,y:FS.bob.y,t:G.time,d:0.8,r:24})}return}
  if(FS.phase==='bite'){FS.dip=1;if(pressed){hook();return}if(FS.t>FS.win){FS.phase='wait';FS.t=0;FS.wait=biteDelay();ftext(P.x,P.y-60,'It got away. Too slow!','#ffb080',13);sfx('escape')}return}
  if(FS.phase==='reel'){const R=FS.reel;
   R.zv+=(HOLD||held()?2.8:-2.3)*dt;R.zv=clamp(R.zv,-1.2,1.3);R.z+=R.zv*dt;if(R.z<0){R.z=0;R.zv=Math.max(0,R.zv)*0}if(R.z>1-R.zs){R.z=1-R.zs;R.zv=Math.min(0,R.zv)}
   R.ftT-=dt;if(R.ftT<=0){R.ftT=rnd(0.4,1.5)/R.diff;R.ft=clamp(R.f+rnd(-0.6,0.6)*Math.min(1,R.diff),0.04,0.96)}
   R.f+=(R.ft-R.f)*Math.min(1,dt*R.diff*2.2)+Math.sin(G.time*7*R.diff)*0.004*R.diff;R.f=clamp(R.f,0.02,0.98);
   const inside=R.f>=R.z-0.01&&R.f<=R.z+R.zs+0.01;R.total+=dt;if(inside)R.inside+=dt;R.p+=(inside?0.24-0.025*(FS.fish.tier||0):-(0.15+0.04*(FS.fish.tier||0)))*dt;FS.dip=0.6+Math.sin(G.time*18)*0.4;
   if(Math.random()<dt*3)RINGS.push({x:FS.bob.x+rnd(-6,6),y:FS.bob.y,t:G.time,d:0.7,r:14});
   if(R.p>=1)land();else if(R.p<=0){cancel();ftext(P.x,P.y-60,'The line went slack. It got away.','#ffb080',14);sfx('escape')}}}
 const held=()=>!!(keys.KeyE||keys.KeyF||keys.Enter||keys.Space||IN.mouseDown||IN.touchAtk);
 for(const id of['bAct','bAtk']){const b=$(id);if(!b)continue;b.addEventListener('pointerdown',()=>{HOLD=true});for(const ev of['pointerup','pointercancel','pointerleave','lostpointercapture'])b.addEventListener(ev,()=>{HOLD=false})}
 cv.addEventListener('pointerdown',()=>{if(FS&&FS.phase==='reel')HOLD=true});addEventListener('pointerup',()=>{HOLD=false});

 /* ---------- drawing the rod, line and bobber ---------- */
 function drawBobber(){if(!FS||!FS.bob)return;const b=FS.bob,y=b.y-(FS.arc||0),dip=FS.dip||0;
  if(FS.phase==='cast'){cx.fillStyle='#e04a3a';cx.beginPath();cx.arc(b.x,y-4,3.2,0,TAU);cx.fill();cx.fillStyle='#fff';cx.fillRect(b.x-3,y-4,6,2);return}
  const i=FS.phase==='bite'||FS.phase==='reel'?11:10,bob=Math.sin(G.time*2.6)*1.2;
  if(!piece('water_props',i,b.x,b.y+3+bob*(1-dip),26)){cx.fillStyle='#e04a3a';cx.beginPath();cx.arc(b.x,b.y-3+dip*3,4,0,TAU);cx.fill()}}
 const dp=drawPlayer;drawPlayer=function(){dp.apply(this,arguments);if(!FS||(G.scene?.type!=='landing'&&!regional()))return;
  const k=FS.phase==='cast'?Math.min(1,FS.t/FS.dur):1,hx=P.x+8,hy=P.y-20,reel=FS.phase==='reel',rod=Math.max(1,F().rod);
  // the rod in his hand (tools/pack_willow_v2.py: handle bottom-left, tip top-right): it swings from over his shoulder
  // down toward the water as he casts, and the bending rod shows while he reels
  const a=lerp(-2.3,1.05,k*k)+(reel?-0.22+Math.sin(G.time*16)*0.04:0)+(FS.phase==='bite'?Math.sin(G.time*30)*0.05:0);
  let tip=FS.region?.drawRod?.(hx,hy,a);
  if(!tip){
   const st=V2.rods[rod-1],cur=V2.rods[rod-1+(reel?3:0)],base=Math.atan2(st.tip[1]-st.handle[1],st.tip[0]-st.handle[0]),len=Math.hypot(st.tip[0]-st.handle[0],st.tip[1]-st.handle[1]);
   const D=50/len,rot=a-base,ox=(cur.tip[0]-cur.handle[0])*D,oy=(cur.tip[1]-cur.handle[1])*D;
   tip={x:hx+Math.cos(rot)*ox-Math.sin(rot)*oy,y:hy+Math.sin(rot)*ox+Math.cos(rot)*oy};
   const im=UPDATE_ART.images.fl_v2_rods;cx.save();
   if(im&&im.naturalWidth){cx.translate(hx,hy);cx.rotate(rot);cx.imageSmoothingEnabled=true;cx.drawImage(im,(rod-1+(reel?3:0))*256,0,256,256,-cur.handle[0]*D,-cur.handle[1]*D,D,D)}
   else{cx.lineCap='round';cx.strokeStyle='#6a4a2a';cx.lineWidth=2.4;cx.beginPath();cx.moveTo(hx,hy);cx.lineTo(tip.x,tip.y);cx.stroke()}
   cx.restore();
  }
  FS.tipAt=tip;
  const {x:tx,y:ty}=tip;cx.save();
  // the line: slack while waiting, taut while reeling
  const b=FS.bob,by=b.y-(FS.arc||0)-4;cx.strokeStyle='rgba(235,235,225,0.85)';cx.lineWidth=1;cx.beginPath();cx.moveTo(tx,ty);
  if(reel)cx.lineTo(b.x,by);else cx.quadraticCurveTo((tx+b.x)/2,Math.max(ty,by)+(FS.phase==='cast'?-20:14),b.x,by);cx.stroke();cx.restore();
  if(SPL){const k2=(G.time-SPL.t)/0.5;if(k2>=1)SPL=null;else UPDATE_ART.draw('fl_splash',Math.min(5,Math.floor(k2*6)),0,SPL.x,SPL.y+4,46)}};

 /* ---------- the reel bar and the catch card, on the screen ---------- */
 function drawReel(){if(!FS||FS.phase!=='reel')return;const R=FS.reel,q=w2s(P.x,P.y),hgt=Math.min(168,H*0.3),wd=hgt*REEL.size[0]/REEL.size[1];
  let x=q.x+118;if(x+wd+40>W)x=q.x-118-wd;const y=clamp(q.y-hgt*0.7,10,H-hgt-10),sc=hgt/REEL.size[1];
  const tx0=x+REEL.track[0]*sc,tx1=x+REEL.track[1]*sc,ty0=y+REEL.top*sc,ty1=y+REEL.bottom*sc,th=ty1-ty0;
  cx.save();cx.fillStyle='rgba(18,26,30,0.88)';cx.fillRect(tx0,ty0,tx1-tx0,th);
  // the green zone
  const zy=ty1-(R.z+R.zs)*th,zh=R.zs*th;if(UI.reel_zone.naturalWidth){cx.imageSmoothingEnabled=true;cx.drawImage(UI.reel_zone,tx0+2,zy,tx1-tx0-4,zh)}else{cx.fillStyle='rgba(110,220,90,0.8)';cx.fillRect(tx0+2,zy,tx1-tx0-4,zh)}
  // the frame on top
  if(UI.reel_frame.naturalWidth){cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';cx.drawImage(UI.reel_frame,x,y,wd,hgt)}
  // the fish
  const fy=ty1-R.f*th,fw=(tx1-tx0)*1.5;if(UI.reel_fish.naturalWidth)cx.drawImage(UI.reel_fish,(tx0+tx1)/2-fw*0.62,fy-fw*0.22,fw,fw*UI.reel_fish.naturalHeight/UI.reel_fish.naturalWidth);else{cx.fillStyle='#ffd060';cx.fillRect(tx0,fy-4,tx1-tx0,8)}
  // the catch meter beside it
  const mx=x+wd+6,mh=th;cx.fillStyle='rgba(10,8,12,0.75)';cx.fillRect(mx,ty0,12,mh);const g=cx.createLinearGradient(0,ty1,0,ty0);g.addColorStop(0,'#c8892c');g.addColorStop(1,'#ffe08a');cx.fillStyle=g;cx.fillRect(mx+2,ty1-R.p*mh+2,8,Math.max(0,R.p*mh-4));
  cx.strokeStyle='#b8893a';cx.lineWidth=1.5;cx.strokeRect(mx+0.5,ty0+0.5,11,mh-1);
  cx.font=`600 13px ${FONT_P}`;cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='rgba(10,6,12,0.8)';const t=G.touch?'Hold to reel':'Hold E to reel';cx.strokeText(t,x+wd/2,y+hgt+16);cx.fillStyle='#f0dcb4';cx.fillText(t,x+wd/2,y+hgt+16);
  cx.restore()}
 // how much of its cell each fish icon fills (tools/pack_fishing.py), so it can be centred in its frame
 const FISH_FR=[[0.938,0.385],[0.938,0.589],[0.938,0.51],[0.938,0.625],[0.938,0.448],[0.938,0.656],[0.938,0.708],[0.823,0.938],[0.938,0.589],[0.938,0.479],[0.938,0.823],[0.938,0.859]];
 // the box a cell's visible pixels cover, as fractions of the cell (measured once from the picture itself)
 const BOX={};
 function boxOf(sheet,i){const key=sheet+i;if(BOX[key])return BOX[key];const fb=sheet==='fish_icons'&&FISH_FR[i]?[0.5-FISH_FR[i][0]/2,1-6/192-FISH_FR[i][1],0.5+FISH_FR[i][0]/2,1-6/192]:[0.03,0.05,0.97,0.96];
  const im=UPDATE_ART.images['fl_'+sheet],d=SHEETS[sheet];if(!im||!im.naturalWidth)return fb;
  try{const c=mk(d[0],d[1]),g=c.getContext('2d');g.drawImage(im,(i%d[2])*d[0],Math.floor(i/d[2])*d[1],d[0],d[1],0,0,d[0],d[1]);const a=g.getImageData(0,0,d[0],d[1]).data;
   let x0=d[0],y0=d[1],x1=-1,y1=-1;for(let y=0;y<d[1];y++)for(let x=0;x<d[0];x++)if(a[(y*d[0]+x)*4+3]>60){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
   if(x1<0)return fb;return BOX[key]=[x0/d[0],y0/d[1],(x1+1)/d[0],(y1+1)/d[1]]}catch(e){return fb}}
 // the countdown to a bite (5, 4, 3, 2, 1), then the moment to strike
 let lastN=0;
 function drawCountdown(){if(!FS)return;const q=w2s(P.x,P.y-96);
  if(FS.phase==='wait'){const rem=FS.wait-FS.t;if(rem>5){lastN=0;return}const n=Math.max(1,Math.ceil(rem)),f=rem-(n-1);if(n!==lastN){lastN=n;sfx('tick')}
   const pop=1+0.35*Math.max(0,f-0.75)*4,r=19*pop;cx.save();cx.globalAlpha=Math.min(1,0.35+f);
   cx.fillStyle='rgba(20,14,12,0.82)';cx.beginPath();cx.arc(q.x,q.y,r,0,TAU);cx.fill();cx.lineWidth=2.5;cx.strokeStyle='#c8963c';cx.stroke();
   cx.strokeStyle='rgba(240,200,120,0.85)';cx.lineWidth=3;cx.beginPath();cx.arc(q.x,q.y,r+4,-Math.PI/2,-Math.PI/2+TAU*f);cx.stroke();
   cx.fillStyle='#f6e2b0';cx.font=`700 ${Math.round(22*pop)}px ${FONT_D}`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(String(n),q.x,q.y+1);cx.restore();return}
  if(FS.phase==='bite'){lastN=0;const t=FS.t,pulse=1+0.12*Math.sin(t*26),w=G.touch?64:44,h=34;cx.save();
   const burst=UPDATE_ART.images.fl_water_props;if(burst&&burst.naturalWidth){const s2=58*pulse;cx.imageSmoothingEnabled=true;cx.drawImage(burst,3*256,3*256,256,256,q.x-s2/2,q.y-s2/2-6,s2,s2)}
   cx.fillStyle='rgba(20,14,12,0.9)';cx.strokeStyle='#ffd060';cx.lineWidth=2.5;const bx=q.x-w/2,byy=q.y+26;cx.beginPath();cx.roundRect?cx.roundRect(bx,byy,w,h,7):cx.rect(bx,byy,w,h);cx.fill();cx.stroke();
   cx.fillStyle='#ffe9a8';cx.font=`700 ${G.touch?16:20}px ${FONT_D}`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(G.touch?'TAP':'E',q.x,byy+h/2+1);
   // how much of the strike window is left
   const left=Math.max(0,1-t/(FS.win||1));cx.fillStyle='rgba(20,14,12,0.8)';cx.fillRect(q.x-w/2,byy+h+5,w,5);cx.fillStyle='#ffd060';cx.fillRect(q.x-w/2,byy+h+5,w*left,5);cx.restore()}}
 function drawCard(){if(!CARD)return;const k=G.time-CARD.t,dur=CARD.fish.tier===4?4.2:3;if(k>dur){CARD=null;return}
  const fish=CARD.fish,tier=fish.junk?null:TIERS[fish.tier],legend=!fish.junk&&fish.tier===4,a=Math.min(1,k*5,(dur-k)*3);
  const bw=Math.min(420,W*0.84),fs=bw*0.27,top=Math.max(14,H*0.07)+(1-Math.min(1,k*5))*-14,cxm=W/2;
  // the ribbon: its front band runs from 110/256 to 192/256 of the cell, the text sits on its middle (151/256)
  const by=top+fs*0.9-bw*0.5*110/256,band=by+bw*0.5*151/256;
  cx.save();cx.globalAlpha=a;cellUI('catch_banner',legend?1:0,cxm-bw/2,by,bw,bw*0.5);
  // the fish's rarity frame above the ribbon, with the fish centred inside it
  const fy=top,fb=boxOf('fish_items',tier?8+fish.tier:8);
  // the frame is placed so the middle of its drawn pixels sits on the card's centre line
  const fx=cxm-fs*(fb[0]+fb[2])/2;if(tier)cellUI('fish_items',8+fish.tier,fx,fy,fs,fs);else{cx.fillStyle='rgba(20,14,10,0.7)';cx.fillRect(cxm-fs*0.38,fy+fs*0.12,fs*0.76,fs*0.76)}
  const fcx=cxm,fcy=fy+fs*(fb[1]+fb[3])/2,ib=boxOf('fish_icons',fish.icon),iw=ib[2]-ib[0],ih=ib[3]-ib[1],sz=Math.min(fs*0.6/iw,fs*0.52/ih);
  cellUI('fish_icons',fish.icon,fcx-sz*(ib[0]+ib[2])/2,fcy-sz*(ib[1]+ib[3])/2,sz,sz);
  // name and size/rarity on the ribbon
  cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
  cx.font=`700 ${Math.round(bw*0.052)}px ${FONT_D}`;cx.lineWidth=4;cx.strokeStyle=legend?'rgba(80,44,8,0.9)':'rgba(60,10,8,0.9)';cx.strokeText(fish.name,cxm,band-bw*0.022);cx.fillStyle='#fff3d8';cx.fillText(fish.name,cxm,band-bw*0.022);
  const sub=fish.junk?'Junk':`${tier.name} · ${CARD.cm} cm${CARD.fresh?' · New!':''}`;
  cx.font=`600 ${Math.round(bw*0.034)}px ${FONT_P}`;cx.lineWidth=3;cx.strokeStyle='rgba(30,8,6,0.9)';cx.strokeText(sub,cxm,band+bw*0.034);cx.fillStyle=fish.junk?'#e8e0d2':tier.col;cx.fillText(sub,cxm,band+bw*0.034);
  cx.textBaseline='alphabetic';cx.restore()}

 /* ---------- night by the river ---------- */
 const NC=document.createElement('canvas'),ng=NC.getContext('2d');
 const FLIES=[];for(let i=0;i<30;i++)FLIES.push({x:rnd(80,1920),y:rnd(200,800),a:rnd(TAU),s:rnd(0.5,1.5)});
 function drawNight(){if(typeof VILLAGE_LIFE==='undefined')return;const d=VILLAGE_LIFE.dark();const t=h();
  const dusk=t>=16&&t<21?1-Math.abs(t-18.5)/2.5:t>=4&&t<8?1-Math.abs(t-6)/2:0;if(dusk>0){cx.fillStyle=`rgba(255,110,40,${0.12*dusk})`;cx.fillRect(0,0,W,H)}
  if(d<=0.01)return;if(NC.width!==Math.ceil(W)||NC.height!==Math.ceil(H)){NC.width=Math.ceil(W);NC.height=Math.ceil(H)}
  ng.globalCompositeOperation='source-over';ng.clearRect(0,0,NC.width,NC.height);ng.fillStyle=`rgba(8,12,36,${0.64*d})`;ng.fillRect(0,0,NC.width,NC.height);ng.globalCompositeOperation='destination-out';
  const hole=(wx,wy,r,a)=>{const q=w2s(wx,wy),R=r*S,g=ng.createRadialGradient(q.x,q.y,0,q.x,q.y,R);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');ng.fillStyle=g;ng.fillRect(q.x-R,q.y-R,R*2,R*2)};
  const fl=1+Math.sin(G.time*7)*0.03;for(const[x,y]of LAMPS)hole(x,y-40,130*fl,0.95);hole(HUT.x-30,HUT.y-90,80*fl,0.8);hole(P.x,P.y-16,95,0.7);
  ng.globalCompositeOperation='source-over';cx.drawImage(NC,0,0,W,H);
  cx.globalCompositeOperation='lighter';
  for(const[x,y]of LAMPS){const q=w2s(x,y-40),R=90*S,g=cx.createRadialGradient(q.x,q.y,0,q.x,q.y,R);g.addColorStop(0,`rgba(255,170,80,${0.18*d})`);g.addColorStop(1,'rgba(255,170,80,0)');cx.fillStyle=g;cx.fillRect(q.x-R,q.y-R,R*2,R*2)}
  if(d>0.5)for(const f of FLIES){f.a+=0.02*f.s;f.x+=Math.cos(f.a)*0.4;f.y+=Math.sin(f.a*1.3)*0.3;const q=w2s(f.x,f.y),on=0.5+0.5*Math.sin(G.time*3*f.s+f.a*5);cx.fillStyle=`rgba(200,255,120,${0.7*on*(d-0.5)*2})`;cx.beginPath();cx.arc(q.x,q.y,1.1*S,0,TAU);cx.fill()}
  // the moon on the water
  cx.globalCompositeOperation='source-over'}
 const hud=drawHUD;drawHUD=function(){const sc=G.scene;if(G.started&&sc?.type==='landing')drawNight();hud.apply(this,arguments);if(G.started&&sc?.type==='landing'){drawCountdown();drawReel();drawCard()}else if(G.started&&regional()){drawCountdown();drawReel()}};

 /* ---------- going there and back ---------- */
 function enter(){if(!LANDING)LANDING=build();const sc=LANDING;if(!sc.baked)bake(sc);G.scene=sc;clearWorld();RUN=null;FS=null;sc.chose=false;
  if(!P)newPlayer(1000,170);P.x=1000;P.y=170;P.face=Math.PI/2;P.vx=P.vy=0;P.dead=false;P.dodgeT=0;P.atkT=0;P.skillT=0;sc.lock=true;snapCamera();perrinTick(sc);
  if(!F().visited){F().visited=true;save();setTimeout(()=>banner('Willow Landing','The Silverrun runs slow and deep here',2.6),300)}else banner('Willow Landing','',1.4)}
 function leave(){FS=null;enterVillage();P.x=GATE.x;P.y=GATE.y-70;P.face=-Math.PI/2;G.scene.lock=true;snapCamera()}

 /* ---------- every frame ---------- */
 const up=updatePlayer;updatePlayer=function(dt){if(!FS||(G.scene?.type!=='landing'&&!regional()))return up.apply(this,arguments);
  const mv=keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight||(IN.jActive&&Math.hypot(IN.jx,IN.jy)>0.35);
  if(mv&&FS.phase!=='reel'){cancel('');return up.apply(this,arguments)}
  if(mv&&FS.phase==='reel'){cancel('The fish got away');return up.apply(this,arguments)}
  P.moving=false;P.vx=P.vy=0;P.inv-=dt;P.flash-=dt};
 const upd=update;update=function(dt){const sc=G.scene;let pressed=false;
  if(G.started&&!G.modal&&(sc?.type==='landing'||regional())&&FS&&IN.press.act){pressed=true;delete IN.press.act}
  upd.apply(this,arguments);if(!G.started||G.modal||!P||!G.scene)return;const s=G.scene;announce();
  if(s.type==='village'){for(const z of s.zones){if(z.kind!=='landing'||!inRect(P,z)||s.lock)continue;s.lock=true;transition(enter)}return}
  if(s.type!=='landing'){
   if(regional()){tick(dt,pressed);if(FS)G.prompt=null}
   else if(FS?.region)cancel();
   return;
  }
  if(!s.baked)bake(s);
  for(const z of s.zones){if(z.kind==='village'&&inRect(P,z)&&!s.lock){s.lock=true;transition(leave)}}
  perrinTick(s);tick(dt,pressed);ambient(dt);if(FS||CARD)G.prompt=null};

 /* ---------- sounds ---------- */
 const sf=sfx;sfx=function(name){switch(name){
  case'cast':if(typeof noise==='function'){noise(0.25,0.05,2400,'bandpass');tone(900,0.2,'sine',0.02,-500)}return;
  case'plop':if(typeof tone==='function'){tone(420,0.12,'sine',0.06,-260);noise(0.15,0.04,900,'lowpass',0.02)}return;
  case'bite':if(typeof tone==='function'){tone(880,0.08,'square',0.04,0);tone(1320,0.1,'square',0.035,0,0.08);noise(0.12,0.05,1200,'bandpass')}return;
  case'catch':if(typeof tone==='function'){noise(0.3,0.06,1400,'lowpass');[523,659,784,1047].forEach((f,i)=>tone(f,0.22,'triangle',0.04,0,0.05+i*0.07))}return;
  case'tick':if(typeof tone==='function'){tone(1180,0.06,'sine',0.025,-200)}return;
  case'escape':if(typeof tone==='function'){tone(400,0.3,'sine',0.04,-220);noise(0.2,0.04,700,'lowpass')}return}
  return sf.apply(this,arguments)};

 /* ---------- the bag: fish with their own icons, and your rod and bait ---------- */
 if(typeof FARM!=='undefined'){const bi=FARM.bagItems;FARM.bagItems=function(){const out=bi.apply(this,arguments);
  for(const it of out){const fish=BY[it.id.replace(/^farm-/,'')];if(!fish)continue;it.html=UPDATE_ART.icon('fl_fish_icons',fish.icon,'bag-item-icon');
   it.description=fish.junk?'Junk from the river. It sells for a single crown.':`${TIERS[fish.tier].name} fish. Sell it to Perrin at Willow Landing, ship it in the farm’s crate (${fish.sell} crowns each), or keep it.`}
  const f=F();if(f.rod)out.push({id:'fish-rod',group:'farm',name:RODS[f.rod].name,description:'Fish from the dock or the bank platform at Willow Landing.',qty:1,html:UPDATE_ART.icon('fl_fish_icons',RODS[f.rod].icon,'bag-item-icon')});
  for(const[k,b]of Object.entries(BAIT))if(f.bait[k])out.push({id:'fish-bait-'+k,group:'farm',name:b.name,description:`Fishing bait: ${b.does}.`,qty:f.bait[k],html:UPDATE_ART.icon('fl_'+b.item[0],b.item[1],'bag-item-icon')});
  return out}}


 /* ---------- Perrin's requests: one at a time, each opening the next ---------- */
 const caught=id=>F().caught[id]?.n||0;
 const legends=()=>caught('sturgeon')+caught('salmon');
 const QUESTS=[
  {id:'first_bite',title:'First Bite',ask:'Every angler starts somewhere. Bring me word of three fish, any fish. The river has to know your face before it trusts you.',
   goal:'Catch 3 fish',count:()=>F().total,n:3,reward:{gold:60,bait:['worm',5]},done:'Three! The river likes you, then. Here, a tin of worms on the house, and some coin for your trouble.'},
  {id:'trout_table',title:'Trout for the Table',ask:'Tobin wants trout for his stew, and my knees won’t stand a morning on the dock. Bring me two River Trout. Mornings are the time for them, off the end of the dock.',
   goal:'Bring Perrin 2 River Trout',bring:{trout:2},reward:{gold:120},done:'Lovely fat ones. Tobin will be pleased, and so am I.'},
  {id:'old_pike',title:'The Old Pike',ask:'There’s a pike under my dock that’s stolen three of my lures. Big, mean and clever. He feeds in the evening. Land him for me.',
   goal:'Catch a Pike',count:()=>caught('pike'),n:1,reward:{gold:200,bait:['fly',3]},done:'You got him! And look, my silver spoon lure, still in his jaw. I’ve missed that one. Take these glow-flies; you’ve earned the good bait.'},
  {id:'legend',title:'A Fish of Legend',ask:'Fifty years I’ve fished this river and never landed one of the old ones. Old Mother Sturgeon at the dock, or the Crowned Salmon off the platform at dawn. You need an iron-ringed rod to hold either. Show me one, before I’m too old to believe it.',
   goal:'Catch a Legendary fish',count:legends,n:1,reward:{gold:600,hat:true},done:'Well. Well, well. I never thought I’d see one in my life. Take my lucky hat. It’s done all it can for me; let it do something for you.'}];
 function Q(){const f=F();f.q??={i:0,active:false,base:0,told:false};return f.q}
 function qProgress(q,d){if(d.bring)return Math.min(...Object.entries(d.bring).map(([k,n])=>Math.min(n,items()[k]||0)));return Math.min(d.n,d.count()-q.base)}
 const qNeed=d=>d.bring?Math.min(...Object.values(d.bring)):d.n;
 function questCheck(){const q=Q(),d=QUESTS[q.i];if(!d||!q.active||q.told)return;if(qProgress(q,d)>=qNeed(d)){q.told=true;save();later(()=>banner('Quest complete: '+d.title,'Return to Perrin at Willow Landing',2.6))}}
 function reward(r){const f=F(),got=[];if(r.gold){SAVE.gold+=r.gold;got.push(r.gold+' crowns')}if(r.bait){f.bait[r.bait[0]]+=r.bait[1];got.push(r.bait[1]+' '+BAIT[r.bait[0]].name.toLowerCase())}
  if(r.hat){f.hat=true;got.push('Perrin’s lucky hat (legendary fish bite a little more often)')}sfx('buy');save();return got.join(', ')}
 function questOption(){const q=Q(),d=QUESTS[q.i];if(!d)return null;
  if(!q.active)return{label:'Need a hand with anything?',fn:()=>say(d.ask,[{label:'I’ll do it.',fn:()=>{q.active=true;q.told=false;q.base=d.count?d.count():0;save();sfx('bless');banner('New quest: '+d.title,d.goal,2.4);say('Good. I’ll be here.',[{label:'Farewell'}])}},{label:'Not right now.',fn:talkPerrin}])};
  const p=qProgress(q,d),n=qNeed(d);
  if(p>=n)return{label:`✔ ${d.title}: done`,fn:()=>{if(d.bring)for(const[k,c]of Object.entries(d.bring))items()[k]-=c;q.i++;q.active=false;q.told=false;save();const got=reward(d.reward);
   say(d.done+(got?`\n\nReceived: ${got}.`:''),[{label:'Thank you, Perrin.',fn:talkPerrin}])}};
  return{label:`${d.title} (${p} of ${n})`,fn:()=>say(`${d.goal}. ${p} of ${n} so far.`,[{label:'I’m on it.',fn:talkPerrin}])}}
 // the quest journal and the noticeboard list Perrin's request with the other stories
 {const sj=window.STORY_JOURNAL;window.STORY_JOURNAL=function(){const L=sj?sj():[],q=Q(),d=QUESTS[q.i];if(d&&q.active){const p=qProgress(q,d),n=qNeed(d);L.push(`• ${d.title} for Perrin: ${d.goal.toLowerCase()} (${p} of ${n})${p>=n?' (return to him at Willow Landing)':''}`)}return L}}

 /* ---------- fish meals at Tobin's ---------- */
 const FISH_MEALS=[
  {id:'grilled_trout',name:'Grilled trout',needs:{trout:1},does:'+20 max health',fx:s=>{s.maxHp+=20},art:['fl_fish_items',2]},
  {id:'fish_stew',name:'Fisherman’s stew',needs:{minnow:2,carrot:1,turnip:1},does:'heal 15% more at the start of each hall',fx:s=>{s.roomHeal+=0.15},art:['fl_fish_items',3]},
  {id:'eel_pie',name:'Eel pie',needs:{eel:1,wheat:1,egg:1},does:'+10% damage',fx:s=>{s.dmg*=1.1},art:['fl_fish_items',4]},
  {id:'carp_feast',name:'Golden carp feast',needs:{golden_carp:1,pumpkin:1},does:'+25 max health and +5% damage',fx:s=>{s.maxHp+=25;s.dmg*=1.05},art:['fl_fish_items',5]}];
 if(typeof FARM!=='undefined'&&FARM.MEAL)for(const m of FISH_MEALS){m.icon=0;m.iconHtml=()=>UPDATE_ART.icon(m.art[0],m.art[1],'bag-item-icon');if(!FARM.MEAL[m.id]){FARM.MEALS.push(m);FARM.MEAL[m.id]=m}}

 /* ---------- two trophies, hung on the chimney with the others there ---------- */
 // added once every file has loaded, so they come after all the existing trophies and nothing else moves
 function addTrophies(){if(typeof HOME==='undefined'||HOME.TR.some(t=>t.id==='fish_angler'))return;
  HOME.addTrophy({id:'fish_angler',name:'Angler of the Silverrun',desc:'Catch 50 fish at Willow Landing (junk doesn’t count).',gold:150,badge:['fl_fish_items',14],test:S=>(S.fishing?.total||0)>=50,prog:S=>[S.fishing?.total||0,50]});
  HOME.addTrophy({id:'fish_legend',name:'Legend of the Deep',desc:'Catch a Legendary fish.',gold:300,badge:['fl_fish_items',15],test:S=>!!(S.fishing?.caught?.sturgeon?.n||S.fishing?.caught?.salmon?.n),prog:S=>[(S.fishing?.caught?.sturgeon?.n||0)+(S.fishing?.caught?.salmon?.n||0),1]})}
 document.addEventListener('DOMContentLoaded',addTrophies);   // after every script has run, before any picture has loaded

 return{F,FISH,JUNK,TIERS,RODS,BAIT,QUESTS,addTrophies,MEALS:FISH_MEALS,questOption,enter,leave,startFishing,
  regionalCast(spot,options){if(!FS)cast(spot,options)},stopRegional(){if(FS?.region)cancel()},
  regionalFloat(){if(regional())drawBobber()},get state(){return FS},hook,land,choose,set hold(v){HOLD=v},build:()=>LANDING||(LANDING=build())};
})();
