/* "The Seed of Sorrow": the Thornwood grows east and south, and the story goes on after Old Mother Briar.
   Regions: Mistfen Marsh (E), Ruined Watchtower (NE), Stag Ridge (SE), The Moonwell (far SE).
   Story (SAVE.tw.sos):
     Q5 The Black Seed     the Heart Tree drops a cursed seed; Brother Aldous says only the Moonwell can cleanse it
     Q6 Lights in the Mistfen   Old Moss, a marsh hermit, makes a Moonpetal Lantern from 3 moonpetals picked at night
     Q7 The Antlered Hunter     the masked hunter on Stag Ridge is Bram, Wenna's lost partner: free him with her token, or fight
     Q8 The Ruined Watchtower   Thornwick's old outpost holds the log Captain Hale needs for the final climb
     Finale                     plant the seed in the Moonwell and hold it through three waves; the forest is cleansed
   Also: campfire travel between lit fires, "rest until nightfall", and a forest map (Tab, or Forest map in the pause menu).
   Art: assets/seed_of_sorrow/ (docs/TASK-SEED-OF-SORROW-ART.md). Each file is used as soon as it exists; until then the
   game draws placeholders from art it already has. Per-foray state lives in RUN.sos so a saved session resumes cleanly. */
const SOS=(()=>{
 const {T,EXT,ROADS,CLEAR,ENC}=TW;
 const SOS_DEF={seed:0,moss:0,petals:[],lantern:false,token:false,hunterSeen:false,bram:null,wennaGift:false,told:false,tower:0,log:false,cleansed:false,aldousEpi:false,mossEpi:false,found:[],fires:['trail']};
 // story state, with any missing fields filled in (older or partial saves)
 const Q=()=>{const tw=T(),o=tw.sos??={};for(const k in SOS_DEF)if(!(k in o))o[k]=Array.isArray(SOS_DEF[k])?SOS_DEF[k].slice():SOS_DEF[k];
  // the seed waits for Chapter 3 and for Brother Aldous: a seed picked up too early (the Briar used to drop it) goes back to the roots
  if(o.seed===1&&!o.told&&!SAVE.story?.towerLead)o.seed=0;return o};
 // the Heart Tree's seed can only be found once Aldous has told you about it (after Chapter 3)
 const seedOpen=()=>typeof MAIN_STORY==='undefined'||MAIN_STORY.seedOpen();
 const ROOTS={x:1300,y:250,label:'Search',name:'The Heart Tree’s roots',range:90,fn:()=>findSeed()};
 const R=()=>RUN.sos??={enc:{},rested:{},talk:{},well:null};
 const night=()=>TW.night();
 const xp=n=>{if(typeof EQUIPMENT!=='undefined'&&EQUIPMENT.gainXp)EQUIPMENT.gainXp(n)};
 const inWild=()=>!!(G.scene&&G.scene.type==='wild'&&RUN?.wild);

 /* ---------- art: Codex's files when they exist, placeholders until then ---------- */
 const ART={npc_moss:[64,96,3,4],npc_bram:[64,96,3,4],portrait_moss:[96,96,1,1],portrait_bram:[96,96,1,1],portrait_hunter:[96,96,1,1],
  boglight:[48,48,4,5],drowned_bandit:[64,96,3,5],mire_crawler:[64,64,3,6],rotheart:[128,160,3,6],
  moss_hut:[192,192,1,1],marsh_pool:[128,128,1,1],reeds:[64,80,3,1],moonpetal:[48,48,3,1],fog:[256,128,1,1],watchtower:[192,256,1,1],ruin_stones:[64,64,4,1],
  watch_desk:[64,48,1,1],ridge_rocks:[128,96,3,1],antler_totem:[64,112,1,1],moonwell:[192,160,2,1],moon_stones:[64,112,2,1],mist_wall:[192,128,4,2],
  campfire_marker:[32,32,2,1],seed_items:[32,32,6,1],seed_relic:[32,32,1,1],bram_knives:[32,32,1,1],forest_map_frame:[512,384,1,1]};
 for(const[n,d]of Object.entries(ART))UPDATE_ART.register('sos_'+n,d.slice(0,2),d.slice(2),'assets/seed_of_sorrow/'+n+'.png');
 const has=n=>UPDATE_ART.has('sos_'+n);
 const draw=(n,c,r,x,y,w,g=cx,flip=false,center=false,flash=false)=>UPDATE_ART.draw('sos_'+n,c,r,x,y,w,g,flip,center,flash);
 NPC_ART_NAMES['Old Moss']='moss';NPC_ART_NAMES.Bram='bram';NPC_ART.moss=UPDATE_ART.images.sos_npc_moss;NPC_ART.bram=UPDATE_ART.images.sos_npc_bram;

 /* ---------- the map grows ---------- */
 CLEAR.push(
  {id:'mistfen', name:'Mistfen Marsh',    sub:'Still water, and lights that move',  x:2900,y:1050,r:320},
  {id:'tower',   name:'Ruined Watchtower',sub:'An old Thornwick outpost',           x:2900,y:360, r:230},
  {id:'ridge',   name:'Stag Ridge',       sub:'Antlers on the high ground',         x:2700,y:2150,r:270},
  {id:'moonwell',name:'The Moonwell',     sub:'An old pilgrim spring',              x:3250,y:2680,r:240});
 ROADS.push(
  [[1850,1000],[2350,1060],[2900,1050]],            // Bandit Camp to the Mistfen
  [[2900,1050],[2920,700],[2900,360]],              // the Mistfen to the Watchtower
  [[2900,1050],[2850,1600],[2700,2150]],            // the Mistfen down to Stag Ridge
  [[1200,2210],[1700,2330],[2250,2250],[2700,2150]],// the Trailhead east to Stag Ridge
  [[2700,2150],[3000,2420],[3250,2680]]);           // Stag Ridge to the Moonwell
 const POOLS=[[2780,975,68],[3045,1155,88],[2990,875,52],[3160,960,46]];
 const PETALS=[{id:'a',x:3100,y:1010},{id:'b',x:2690,y:925},{id:'c',x:3075,y:1265}];
 const FIRES={trail:{name:'Trailhead fire',x:1120,y:2190},lodge:{name:'Lodge fire',x:1200,y:1330},mistfen:{name:'Mistfen fire',x:2650,y:1110},
  tower:{name:'Watchtower fire',x:2830,y:470},ridge:{name:'Ridge fire',x:2590,y:2235},moonwell:{name:'Moonwell fire',x:3110,y:2790}};
 const MIST={x:2965,y:2385,w:150,h:150},WELL={x:3250,y:2655},HUNTER={x:2700,y:2085};
 EXT.lights.push(...['mistfen','tower','ridge','moonwell'].map(id=>[FIRES[id].x,FIRES[id].y]));
 EXT.dim=()=>Q().cleansed?.55:1;

 /* ---------- painting the ground: marsh water with soft banks, the Moonwell's paving ---------- */
 const hash=(x,y)=>((Math.imul(x+91,73856093)^Math.imul(y+13,19349663))>>>0)%1000/1000;
 function paintPool(g,cx0,cy0,r){const MUD=['#2f3426','#384030','#282c20'],box=r+20;
  for(let y=cy0-box;y<cy0+box;y+=4)for(let x=cx0-box;x<cx0+box;x+=4){const d=Math.hypot(x-cx0,(y-cy0)*1.25)-r;if(d<0||d>18)continue;if(hash(x,y)<(1-d/18)*.9){g.fillStyle=MUD[(x+y)/4%3|0];g.fillRect(x,y,4,4)}}
  const w=mk(box*2,box*2),wg=w.getContext('2d');
  // Codex's marsh water is already dark and still; only the borrowed river art needs darkening
  const own=has('marsh_pool');UPDATE_ART.tile(wg,own?'sos_marsh_pool':'tw_stream',0,0,0,box*2,box*2,.5);
  if(!own){wg.fillStyle='rgba(10,30,30,.45)';wg.fillRect(0,0,box*2,box*2)}
  else{wg.globalCompositeOperation='lighter';wg.fillStyle='rgba(34,58,52,.55)';wg.fillRect(0,0,box*2,box*2);wg.globalCompositeOperation='source-over'}   // lift it to read as water, not a hole
  const m=mk(box*2,box*2),mg=m.getContext('2d');mg.fillStyle='#fff';
  for(let y=0;y<box*2;y+=4)for(let x=0;x<box*2;x+=4){const d=r-Math.hypot(x-box,(y-box)*1.25);if(d>=0&&hash(x+cx0,y+cy0)<Math.min(1,(d+4)/8))mg.fillRect(x,y,4,4)}
  wg.globalCompositeOperation='destination-in';wg.drawImage(m,0,0);g.drawImage(w,cx0-box,cy0-box);
  for(let a=0;a<TAU;a+=.09){const x=Math.round((cx0+Math.cos(a)*r)/4)*4,y=Math.round((cy0+Math.sin(a)*r/1.25)/4)*4;if(hash(x,y)<.55){g.fillStyle='rgba(200,230,220,.28)';g.fillRect(x,y,4,2)}}}
 EXT.bg.push(g=>{
  // the Mistfen: darker, wetter ground, then the pools
  const fen=g.createRadialGradient(2900,1050,60,2900,1050,360);fen.addColorStop(0,'rgba(10,30,32,.42)');fen.addColorStop(1,'rgba(10,30,32,0)');g.fillStyle=fen;g.fillRect(2500,650,800,800);
  for(const[x,y,r]of POOLS)paintPool(g,x,y,r);
  // Stag Ridge: bare, stony ground
  const ridge=g.createRadialGradient(2700,2150,40,2700,2150,300);ridge.addColorStop(0,'rgba(120,110,90,.28)');ridge.addColorStop(1,'rgba(120,110,90,0)');g.fillStyle=ridge;g.fillRect(2380,1830,640,640);
  // the Moonwell: a worn ring of pilgrim paving
  for(let a=0;a<TAU;a+=.05)for(const rr of[150,166,182]){const x=Math.round((WELL.x+Math.cos(a)*rr)/4)*4,y=Math.round((WELL.y+20+Math.sin(a)*rr*.6)/4)*4;if(hash(x,y)<.7){g.fillStyle=['#6a6a66','#5a5a58','#7a7872'][(x+y)/4%3|0];g.fillRect(x,y,4,4)}}});

 /* ---------- building the new places each foray ---------- */
 const prop=(sc,y,fn,x)=>sc.props.push({y,draw:x===undefined?fn:()=>{if(onScreen(x,y))fn()}});
 const solid=(sc,x,y,w,h)=>{const r={x,y,w,h};sc.walls.push(r);return r};
 const onScreen=(x,y,m=220)=>Math.abs(x-G.camR.x)<W/S/2+m&&Math.abs(y-G.camR.y)<H/S/2+m;
 const LOOKS={moss:{body:'#4a5a3a',skin:'#c8b090',hair:'#a8a898',beard:'#9a9a88',trim:'#6a7a4a',legs:'#3a3a2a',hairStyle:'hood'},
  bram:{body:'#4a4a32',skin:'#c8a080',hair:'#5a3a22',beard:'#4a2a1a',trim:'#7a5a3a',legs:'#3a2e22',cape:'#6a5a48'}};
 function campfireAt(sc,id){const f=FIRES[id];prop(sc,f.y,()=>TW.campfire(f.x,f.y),f.x);solid(sc,f.x-16,f.y-8,32,12);sc.inter.push({x:f.x,y:f.y,label:'Rest',name:f.name,fn:()=>fireMenu(id),range:70})}
 EXT.build.push(sc=>{const s=Q();
  for(const[x,y,r]of POOLS)solid(sc,x-r*.72,y-r*.5,r*1.44,r*.95);
  // Mistfen: Old Moss's hut, reeds, dead trees, moonpetals, fog
  prop(sc,1236,()=>{shadow(2782,1234,70,12,.35);if(!draw('moss_hut',0,0,2780,1236,150)){TW.vdraw('shed',2780,1236,130,'#10241e',.5)}},2780);solid(sc,2722,1196,116,40);
  for(const[x,y,i]of[[2700,1010,0],[3110,880,1],[2960,1230,2],[3200,1060,0],[2840,900,1],[2610,1180,2]])prop(sc,y,()=>{if(!draw('reeds',i,0,x,y,40))UPDATE_ART.draw('tw_brambles',i,0,x,y,40)},x);
  for(const[x,y]of[[3230,1180],[2620,950]]){prop(sc,y,()=>{shadow(x+3,y-2,16,5,.3);UPDATE_ART.draw('tw_deadtree',0,0,x,y,90)},x);solid(sc,x-8,y-8,16,8)}
  sc.npcs.push(mossNpc(sc));
  for(const p of PETALS){prop(sc,p.y,()=>drawPetal(p),p.x);sc.inter.push({x:p.x,y:p.y,label:'Pick',name:'Moonpetal',range:56,fn:()=>pickPetal(sc,p)})}
  prop(sc,99990,()=>{if(onScreen(2900,1050,520))drawFog()});   // drawn over everything in the marsh
  // Ruined Watchtower
  prop(sc,312,()=>{shadow(2982,310,66,14,.36);if(!draw('watchtower',0,0,2980,312,150))drawTower(2980,312)},2980);solid(sc,2925,262,112,50);
  for(const[x,y,i]of[[2820,300,0],[3080,420,1],[2780,420,2],[3020,180,3]]){prop(sc,y,()=>{shadow(x+2,y-2,18,6,.3);if(!draw('ruin_stones',i,0,x,y,40))UPDATE_ART.draw('tw_stones',i%2,0,x,y,40)},x);solid(sc,x-16,y-10,32,10)}
  prop(sc,396,()=>{shadow(2842,394,22,6,.3);if(!draw('watch_desk',0,0,2840,396,48))vspr('crates',2840,396,44)},2840);solid(sc,2818,384,44,12);
  sc.inter.push({x:2840,y:410,label:'Read',name:'The watch-log',range:60,fn:()=>readLog()});
  // Stag Ridge
  for(const[x,y,i]of[[2540,2070,0],[2880,2240,1],[2640,2300,2],[2860,2030,0]]){prop(sc,y,()=>{shadow(x+3,y-3,40,10,.34);if(!draw('ridge_rocks',i,0,x,y,96))UPDATE_ART.draw('tw_stones',i%2,0,x,y,70)},x);solid(sc,x-38,y-16,76,16)}
  prop(sc,2045,()=>{shadow(2702,2043,14,5,.3);if(!draw('antler_totem',0,0,2700,2045,48))drawTotem(2700,2045)},2700);solid(sc,2692,2037,16,10);
  prop(sc,HUNTER.y,()=>{if(hunterWaiting())drawHunterStanding()},HUNTER.x);
  sc.inter.push({x:HUNTER.x,y:HUNTER.y+30,label:'Face',name:'The Antlered Hunter',range:90,fn:()=>{if(hunterWaiting())hunterTalk(sc)}});
  // the Moonwell, its stones, and the mist on the road
  for(let i=0;i<6;i++){const a=i/6*TAU+.5,x=Math.round(WELL.x+Math.cos(a)*200),y=Math.round(WELL.y+30+Math.sin(a)*120);prop(sc,y,()=>{shadow(x+2,y-2,16,5,.3);if(!draw('moon_stones',s.cleansed?1:0,0,x,y,40))UPDATE_ART.draw('tw_stones',i%2,0,x,y,40);if(s.cleansed){cx.save();cx.globalCompositeOperation='lighter';glow(x,y-40,26,'#a8d8ff',.25);cx.restore()}},x);solid(sc,x-14,y-10,28,10)}
  prop(sc,WELL.y,()=>drawWell(),WELL.x);solid(sc,WELL.x-56,WELL.y-34,112,40);
  sc.inter.push({x:WELL.x,y:WELL.y+40,label:'Approach',name:'The Moonwell',range:80,fn:()=>wellTalk(sc)});
  if(!mistOpen()){sc.mistWall={...MIST};sc.walls.push(sc.mistWall);prop(sc,MIST.y+MIST.h,()=>drawMist(sc),MIST.x+75)}
  // the Heart Tree's seed: Chapter 4, once Brother Aldous has told you what the Briar left behind
  if(T().briar&&!s.seed&&seedOpen())sc.inter.push({...ROOTS});
  // Bram, home at the lodge
  if(s.bram==='freed'){const n=mkNpc({id:'bram',name:'Bram',x:1265,y:1300,look:LOOKS.bram,face:Math.PI/2});sc.npcs.push(n);sc.inter.push({npc:n,label:'Talk',name:'Bram',range:80,fn:()=>bramTalk()})}
  for(const id of['mistfen','tower','ridge','moonwell'])campfireAt(sc,id);
  // the two new roads stay blocked until Brother Aldous sends you east (after The Briar's Due and the Black Seed)
  sc.eastGates=[];if(!eastOpen())for(const gt of GATES){const w={...gt.wall};sc.walls.push(w);sc.eastGates.push({...gt,w});sc.props.push({y:gt.wall.y+gt.wall.h,gate:true,draw:()=>{if(onScreen(gt.wall.x+20,gt.wall.y+gt.wall.h))drawGate(gt)}})}
  // a cleansed wood is quieter: fewer foes on the old roads
  return sc});
 // where the new roads leave the old wood: east of the Bandit Camp, and east of the Trailhead
 const GATES=[{id:'camp',wall:{x:2150,y:955,w:44,h:150},hint:[2120,1030]},{id:'trail',wall:{x:1420,y:2186,w:44,h:165},hint:[1390,2268]}];
 const eastOpen=()=>Q().seed>=2;
 function drawGate(gt){const{x,y,w,h}=gt.wall,mx=x+w/2;shadow(mx,y+h-2,30,8,.35);
  for(let i=0;i<4;i++){const by=y+18+i*(h-20)/3;UPDATE_ART.draw('tw_logs',i%2,0,mx+(i%2?6:-6),by,64)}
  for(let i=0;i<5;i++){const by=y+6+i*(h-6)/4;UPDATE_ART.draw('tw_brambles',i%3,0,mx+(i%2?-14:14),by,40)}}
 function mossNpc(sc){const n=mkNpc({id:'moss',name:'Old Moss',x:2850,y:1255,look:LOOKS.moss,face:Math.PI/2});sc.inter.push({npc:n,label:'Talk',name:'Old Moss',range:80,fn:()=>mossTalk()});return n}

 /* ---------- placeholders for art that has not arrived yet ---------- */
 function drawTower(x,y){cx.fillStyle='#5a5852';cx.fillRect(x-48,y-150,96,150);cx.fillStyle='#6e6c66';for(let r=0;r<10;r++)for(let c=0;c<4;c++)cx.fillRect(x-46+c*24+(r%2)*12,y-148+r*15,20,12);
  cx.fillStyle='#3a3832';cx.fillRect(x-10,y-40,20,40);cx.fillStyle='#2a2826';cx.beginPath();cx.moveTo(x-48,y-150);cx.lineTo(x-30,y-176);cx.lineTo(x-8,y-158);cx.lineTo(x+16,y-182);cx.lineTo(x+48,y-150);cx.fill();
  cx.fillStyle='#6a2a2a';cx.fillRect(x+30,y-140,14,30);cx.fillStyle='#1a1a1a';cx.fillRect(x+34,y-130,6,6)}
 function drawTotem(x,y){cx.fillStyle='#4a3420';cx.fillRect(x-3,y-70,6,70);cx.fillStyle='#e8e0cc';cx.fillRect(x-8,y-80,16,12);cx.strokeStyle='#d8d0bc';cx.lineWidth=2;
  for(const s of[-1,1]){cx.beginPath();cx.moveTo(x+s*6,y-80);cx.lineTo(x+s*18,y-96);cx.lineTo(x+s*24,y-92);cx.moveTo(x+s*14,y-90);cx.lineTo(x+s*12,y-104);cx.stroke()}}
 function drawPetal(p){const picked=Q().petals.includes(p.id),open=night();
  if(draw('moonpetal',picked?2:open?1:0,0,p.x,p.y+4,30))return;
  cx.fillStyle='#3a6a3a';cx.fillRect(p.x-1,p.y-14,2,14);if(picked)return;
  if(open){cx.save();cx.globalCompositeOperation='lighter';glow(p.x,p.y-16,26,'#a8d8ff',.35+.1*Math.sin(G.time*3+p.x));cx.restore();cx.fillStyle='#d8ecff';for(let i=0;i<5;i++){const a=i/5*TAU;cx.fillRect(p.x+Math.cos(a)*4-2,p.y-16+Math.sin(a)*4-2,4,4)}}
  else{cx.fillStyle='#8aa8a0';cx.fillRect(p.x-2,p.y-20,4,6)}}
 function drawFog(){if(mistOpen())return;const t=G.time;cx.save();
  if(has('fog')){for(let i=0;i<5;i++){const x=2650+((i*170+t*12)%560),y=880+i*80;cx.globalAlpha=.35;draw('fog',0,0,x,y,220)}cx.restore();return}
  for(let i=0;i<7;i++){const x=2620+((i*130+t*10)%600),y=860+i*60+Math.sin(t*.3+i)*10;const gr=cx.createRadialGradient(x,y,4,x,y,120);gr.addColorStop(0,'rgba(200,220,215,.13)');gr.addColorStop(1,'rgba(200,220,215,0)');cx.fillStyle=gr;cx.fillRect(x-120,y-60,240,120)}cx.restore()}
 function drawWell(){const s=Q(),x=WELL.x,y=WELL.y;shadow(x+2,y-2,60,14,.36);
  if(!draw('moonwell',s.cleansed?1:0,0,x,y+10,150)){vspr('well',x,y+6,110);if(!s.cleansed){cx.strokeStyle='#1a1410';cx.lineWidth=4;for(let i=0;i<5;i++){cx.beginPath();cx.moveTo(x-40+i*20,y-30);cx.quadraticCurveTo(x-30+i*18,y-70,x-50+i*25,y-60);cx.stroke()}}}
  cx.save();cx.globalCompositeOperation='lighter';glow(x,y-30,s.cleansed?110:60,s.cleansed?'#a8d8ff':'#6a3a7a',s.cleansed?.35+.08*Math.sin(G.time*2):.18);cx.restore()}
 function drawMist(sc){if(!sc.mistWall)return;const k=Math.floor(G.time*3)%4;
  if(draw('mist_wall',k,0,MIST.x+75,MIST.y+MIST.h,190))return;
  cx.save();for(let i=0;i<9;i++){const x=MIST.x+10+i*17+Math.sin(G.time+i)*6,y=MIST.y+30+(i%3)*40;const gr=cx.createRadialGradient(x,y,4,x,y,60);gr.addColorStop(0,'rgba(190,220,255,.3)');gr.addColorStop(1,'rgba(190,220,255,0)');cx.fillStyle=gr;cx.fillRect(x-60,y-60,120,120)}cx.restore()}
 function drawHunterStanding(){const x=HUNTER.x,y=HUNTER.y;
  if(typeof HUNTER_BOSS!=='undefined'&&HUNTER_BOSS.standing(x,y))return;   // hunter_boss.js
  drawHunterBody(x,y,Math.PI/2,false,false)}
 function drawHunterBody(x,y,face,flash,burning){human(x,y,{body:'#3a3a2a',skin:'#c8a080',hair:'#3a2a1a',cape:'#7a7468',legs:'#2a2420',arm:'#3a3a2a',trim:'#5a7a3a',face,flash:flash?1:0,scale:1.45,eye:'#9af060'});
  cx.strokeStyle=flash?'#fff':burning?'#9af060':'#e0d8c4';cx.lineWidth=3;const hy=y-62;
  for(const s of[-1,1]){cx.beginPath();cx.moveTo(x+s*6,hy);cx.lineTo(x+s*16,hy-16);cx.lineTo(x+s*28,hy-20);cx.moveTo(x+s*14,hy-12);cx.lineTo(x+s*12,hy-28);cx.moveTo(x+s*22,hy-18);cx.lineTo(x+s*24,hy-32);cx.stroke()}
  if(burning){cx.save();cx.globalCompositeOperation='lighter';glow(x,hy-20,40,'#7ae05a',.3);cx.restore()}}

 /* ---------- campfires: rest, wait for night, travel between fires you have lit ---------- */
 const lit=id=>Q().fires.includes(id);
 function light(id){const s=Q();if(!s.fires.includes(id)){s.fires.push(id);save();if(id!=='trail')banner('Campfire lit',`${FIRES[id].name}: you can travel here from any lit fire`,2)}}
 function travelOpts(id){const out=[];
  if(!night())out.push({label:'Rest until nightfall',fn:()=>{const h=VILLAGE_LIFE.hour(),wait=(20-h+24)%24||24;VILLAGE_LIFE.advanceHours(wait);banner('Nightfall','The fire burns low. The marsh lights wake.',2.2)}});
  const others=Object.keys(FIRES).filter(k=>k!==id&&lit(k));
  if(others.length)out.push({label:'Travel to another fire…',fn:()=>dialog(FIRES[id].name,'Which fire?',[...others.map(k=>({label:FIRES[k].name,fn:()=>travel(k)})),{label:'Stay here'}])});
  return out}
 function travel(id){const f=FIRES[id];transition(()=>{P.x=f.x;P.y=f.y+46;P.vx=P.vy=0;G.cam.x=P.x;G.cam.y=P.y;banner(f.name,'',1.4)})}
 EXT.fireOpts.push(id=>{light(id);return travelOpts(id)});
 function fireMenu(id){light(id);const used=R().rested[id],f=FIRES[id],opts=[];
  opts.push(used?{label:'You have already rested here on this foray.',disabled:true}:{label:'Rest by the fire (heal half your health)',fn:()=>{R().rested[id]=true;healP(P.maxHp*.5);sfx('drink')}});
  opts.push(...travelOpts(id),{label:'Move on'});
  dialog(f.name,{mistfen:'Damp wood, stubborn flames. The fog keeps its distance.',tower:'Someone stacked this fire inside the ruin’s shelter, long ago.',ridge:'Wind off the ridge feeds the flames. Wolf tracks circle it, then turn away.',moonwell:Q().cleansed?'The fire burns blue-white beside the clear water.':'The pilgrims’ old fire ring. It still takes a spark.'}[id],opts)}

 /* ---------- Q5: the Black Seed ---------- */
 function findSeed(){const s=Q();if(s.seed||!seedOpen())return;s.seed=1;save();sfx('relic');
  dialog('The Black Seed','Among the Heart Tree’s roots lies a seed the size of a plum, black as a wet stone, with red veins that pulse slowly, like something breathing in its sleep.\n\nIt is warm. It should not be warm.\n\nReceived: the Black Seed.',[{label:'Take it to Brother Aldous.'}]);
  banner('The Seed of Sorrow','Show the Black Seed to Brother Aldous at the lodge',3)}
 const ke=killEnemy;killEnemy=function(e,silent){const was=e&&e.dead,r=ke.apply(this,arguments);
  if(!was&&e&&!silent&&RUN?.wild){
   if(e.type==='hunter'){Q().bram='fought';save();xp(400);RUN.gold+=120;setTimeout(()=>dialog('Stag Ridge','The antler mask splits down the middle. Beneath it is a tired, weathered face, and the green drains out of its eyes.\n\n“Tell Wen…” he breathes. “Tell her I kept the snares oiled.”\n\nThen Stag Ridge is very quiet.',[{label:'I’ll tell her.'}],'Bram'),1600)}
   if(e.wellFoe)wellCheck()}
  return r};

 /* ---------- Q6: Old Moss and the moonpetals ---------- */
 function mossTalk(){const s=Q(),say=(t,o=[{label:'Farewell.'}])=>{
  const inscription=typeof REEDHAVEN!=='undefined'&&REEDHAVEN.complete(26)&&!REEDHAVEN.D().moonInscription;
  dialog('Old Moss',t,inscription?[{label:'Ask about the moonpetal inscription',fn:()=>{
   REEDHAVEN.D().moonInscription=true;save();
   dialog('Old Moss','Scratch these words on the lantern’s brass. In the Moonlit Basin it’ll draw the spirits out of their hiding places.',[{label:'Return to the basin'}],'Hermit of the Mistfen');
  }},...o]:o,'Hermit of the Mistfen');
 };
  if(s.cleansed){if(!s.mossEpi){s.mossEpi=true;save();xp(80);say('Hah! Smell that? Clean water. Frogs singing like fools. Forty years I waited to hear the marsh sound stupid and happy again.\n\nGo on. Take an old man’s thanks, and these. Moonpetal tea. Terrible, but it keeps.\n\nReceived: 2 draughts of moonpetal tea.');SAVE.potions=Math.min(SAVE.potCap,SAVE.potions+2);save();return}
   say(choice(['The lights don’t come out anymore. I almost miss them. Almost.','Clean water, clean wood. Even my knees feel cleansed.','You come back any time, knight. Bring bread.']));return}
  if(s.seed<2){say(s.seed===1?'That thing in your pack. I can hear it breathing from here. Take it to your priest before it learns your name.':'A knight, in my marsh. Mind the lights, child. They’re hungrier than they look, and they don’t like iron.');return}
  if(s.moss===0){s.moss=1;save();
   say('So. The priest sent you. And you carry the Briar’s heart-seed in a leather bag like a turnip.\n\nThe Moonwell is real. My grandmother washed her hands in it. But the road there is lost in mist, and mist only parts for moonlight it can carry.\n\nBring me three moonpetals from this marsh. They open only after dark, and the lights guard them. Three petals, one lantern, one road.',[{label:'Three moonpetals. At night.'}]);
   banner('Lights in the Mistfen','Pick three moonpetals in the Mistfen at night',3);return}
  if(s.moss===1){if(s.petals.length>=3){s.moss=2;s.lantern=true;save();xp(200);sfx('bless');
    say('Hah! All three, and still fresh. Give them here.\n\n(He folds the petals into a little brass lantern. They light up inside it, cold and silver, like a held breath.)\n\nThe Moonwell lies past Stag Ridge, south and east. But mind the ridge. Something hunts there now, with a man’s shape and a stag’s crown. It took the wolves for its own.\n\nReceived: the Moonpetal Lantern.',[{label:'I’ll go by Stag Ridge.'}]);
    banner('The Moonpetal Lantern','The road to the Moonwell runs past Stag Ridge',3);return}
   say(`${s.petals.length} of three. The petals open after dark; rest at a fire if the sun won’t take the hint.`);return}
  say(s.bram?'The mist will part for the lantern now. Go plant that seed before it plants itself.':'Mind Stag Ridge. Whatever hunts there was a man once. I can hear it in the howling.')}
 function pickPetal(sc,p){const s=Q();if(s.petals.includes(p.id)){dialog('Moonpetal','Only the stem is left.',[{label:'Move on.'}]);return}
  if(s.moss<1){dialog('Moonpetal','A pale flower, glowing faintly. It seems wrong to pick it without knowing why.',[{label:'Leave it.'}]);return}
  if(!night()){dialog('Moonpetal','The bud is shut tight. It will open after dark. (Rest at a campfire to wait for nightfall.)',[{label:'Come back tonight.'}]);return}
  s.petals.push(p.id);save();sfx('relic');banner('Moonpetal',`${s.petals.length} of 3`,1.6);
  for(let i=0;i<2;i++){const q=TW.spotNear(p.x,p.y,160);spawnEnemy('boglight',q.x,q.y)}if(s.petals.length===2){const q=TW.spotNear(p.x,p.y,160);spawnEnemy('mire',q.x,q.y)}
  if(s.petals.length>=3)setTimeout(()=>banner('Three moonpetals','Bring them to Old Moss',2.4),1800)}

 /* ---------- Q7: the Antlered Hunter ---------- */
 const hunterWaiting=()=>{const s=Q();return s.hunterSeen&&!s.bram&&(s.token||s.moss>=2)&&!enemies.some(e=>e.type==='hunter'&&!e.dead)};
 function hunterTalk(sc){if(R().talk.hunter&&G.modal)return;R().talk.hunter=true;const s=Q();
  dialog('The Antlered Hunter','The figure on the ridge turns. A stag’s skull hides its face; green light leaks through the eye holes. It lifts a thorn-tipped spear and speaks with two voices, one of them a man’s.\n\n“Mine. The ridge is mine. The pack is mine. Go back to your fires.”',[
   ...(s.token?[{label:'Hold up Wenna’s carved antler.',fn:()=>dialog('The Antlered Hunter','The spear wavers. The man’s voice grows louder than the other one.\n\n“Wen… made that. For my… for the snares. Eleven winters…”\n\nThe mask cracks. Green light pours out of it like water and soaks into the ridge. The man underneath falls to his knees, gasping.\n\n“How long? How long was I gone?”',[{label:'Long enough. Wenna is waiting.',fn:()=>freeBram()}],'Bram')}]:[]),
   {label:'Draw your sword.',fn:()=>{const e=spawnEnemy('hunter',HUNTER.x,HUNTER.y);e.enc='hunter';banner('The Antlered Hunter','',2);sfx('boss')}},
   {label:'(Step back)',fn:()=>{R().talk.hunter=false;P.y=Math.max(P.y,HUNTER.y+230)}}],'The Antlered Hunter')}
 function freeBram(){const s=Q();s.bram='freed';save();xp(450);sfx('bless');burst(HUNTER.x,HUNTER.y-30,'#9af060',40,240,4,.9);
  banner('Bram is free','He’s walking home to the lodge. The mist on the Moonwell road will part for your lantern.',3.4)}
 function bramTalk(){dialog('Bram',choice(['Wenna hasn’t let go of my sleeve since I came back. I don’t mind.','I remember the howling. I remember choosing it. That’s the worst part.','The snares were oiled. Every one. She kept them for eleven winters.','If you need someone tracked in this wood, ask me. I know every path now. Too well.']),[{label:'Glad you’re home.'}],'Trapper of the Thornwood')}

 /* ---------- Q8: the Ruined Watchtower ---------- */
 function readLog(){const s=Q();
  if(!s.tower){dialog('The watch-log','A rotting desk, a logbook bound in raven-stamped leather. The bandits camped around it, and still do. Clear the tower first.',[{label:'Later.'}]);return}
  const first=!s.log;if(first){s.log=true;save();xp(150);SAVE.gold+=120;SAVE.shards+=2;save()}
  dialog('The watch-log','“Day 40 of the curse. The roots under the tower floor have begun to hum at night. Corporal Dace pressed his ear to the stones and swore they were humming toward the Spire.\n\nDay 52. The roots run east to west under the whole wood, and every one of them bends toward Mournhold. The Spire is not the curse’s home. It is its mouth.\n\nDay 61. We are ordered back to Thornwick. I leave this log for whoever comes next. Tell Captain Hale.”'+(first?'\n\nReceived: 120 crowns, 2 iron shards.':''),[{label:'Hale should hear this.'}],'Ruined Watchtower')}

 /* ---------- the Moonwell: the mist, planting the seed, three waves ---------- */
 const mistOpen=()=>{const s=Q();return s.cleansed||(s.lantern&&!!s.bram)};
 function wellTalk(sc){const s=Q();
  if(s.cleansed){if(!R().talk.drank){R().talk.drank=true;healP(P.maxHp*.6);sfx('drink');dialog('The Moonwell','The water is cold and clear and tastes of nothing at all, which feels like a blessing. Your wounds ache less.',[{label:'Rest a while.'}])}else dialog('The Moonwell','Silver light moves on the water. The wood is quiet around it.',[{label:'Move on.'}]);return}
  if(R().well){dialog('The Moonwell','The seed is rooting. Hold the well!',[{label:'I will.'}]);return}
  if(s.seed<1){dialog('The Moonwell','A dry old well choked with black roots. Pilgrims’ moons are carved around its rim.',[{label:'Move on.'}]);return}
  if(!s.lantern){dialog('The Moonwell','Black roots choke the well. The seed in your pack pulls toward it, hungry. Old Moss would know what to do.',[{label:'Find Old Moss.'}]);return}
  dialog('The Moonwell','The roots in the well stir as you come near. The Black Seed is beating like a second heart. Plant it here, in the Moonwell, and the wood will fight to stop it taking root.',[{label:'Plant the Black Seed.',fn:()=>startWell(sc)},{label:'Not yet.'}])}
 const WAVES=[[['crawler','crawler','crawler','boglight','boglight']],[['drowned','drowned','mire','mire','boglight','boglight']],[['rotheart','crawler','crawler']]];
 function startWell(sc){R().well={wave:0,t:1.5,phase:'break'};sfx('wave');banner('The Moonwell','Hold the well while the seed takes root',2.8)}
 function spawnWave(w){const list=WAVES[w][0];for(const t of list){const q=TW.spotNear(WELL.x,WELL.y+40,260),e=spawnEnemy(t,q.x,q.y);e.wellFoe=true;e.enc='moonwell'}
  banner(w===2?'The Rotheart':`Wave ${w+1} of 3`,w===2?'The curse’s last root wakes':'The wood fights the seed',2);sfx(w===2?'boss':'wave')}
 function wellCheck(){const st=R().well;if(!st||st.phase!=='fight')return;if(enemies.some(e=>e.wellFoe&&!e.dead))return;
  if(st.wave>=2){st.phase='done';cleanse()}else{st.phase='break';st.t=3;st.wave++}}
 function cleanse(){const s=Q();s.cleansed=true;s.seed=3;save();xp(600);RUN.gold+=300;sfx('win');shake(6);
  burst(WELL.x,WELL.y-30,'#a8d8ff',60,320,5,1.2);
  if(typeof RELICS!=='undefined'&&RELICS.drop)RELICS.drop('tear',WELL.x,WELL.y+50);
  setTimeout(()=>dialog('The Moonwell','The seed sinks into the water and does not come up. The black roots unclench one by one and fall away into dust.\n\nThe water clears. Silver light rises from it, and spreads through the ground under your feet, and away, and away, under the whole wood.\n\nSomewhere far off, a wolf howls. It sounds like a wolf.',[{label:'The Thornwood breathes.'}],'The Seed of Sorrow'),1200);
  banner('The Thornwood is cleansed','Tell Brother Aldous',3.4)}

 /* ---------- each frame in the woods ---------- */
 const upd=update;update=function(dt){const r=upd.apply(this,arguments);if(!G.started||G.modal||!P||!inWild())return r;const sc=G.scene,s=Q();
  // the blocked roads east: a hint when you reach them, and they clear the moment Aldous sends you on
  if(sc.eastGates?.length){if(eastOpen()){sc.walls=sc.walls.filter(w=>!sc.eastGates.some(g=>g.w===w));sc.eastGates=[];sc.props=sc.props.filter(p=>!p.gate);banner('The way east is clear','Wenna cleared the fallen trees. Old Moss waits in the Mistfen.',3);sfx('door')}
   else for(const gt of sc.eastGates){const[hx,hy]=gt.hint;if(Math.hypot(P.x-hx,P.y-hy)<110&&(!gt.t||G.time-gt.t>6)){gt.t=G.time;ftext(hx,hy-50,'Fallen trees and brambles block the road east','#c8e890',14);
    setTimeout(()=>ftext(hx,hy-30,Q().seed>=1?'Show Brother Aldous what the Heart Tree left behind':'The deep wood is not ready for you yet','#eadfc6',12),700)}}}
  // areas found, for the forest map
  for(const c of CLEAR)if(!s.found.includes(c.id)&&Math.hypot(P.x-c.x,P.y-c.y)<c.r*.8){s.found.push(c.id);save()}
  // the hunter shows himself the first time you reach the ridge
  if(!s.hunterSeen&&Math.hypot(P.x-2700,P.y-2150)<240){s.hunterSeen=true;save();
   dialog('Stag Ridge','On the ridge above you stands a tall figure in a stag-skull mask, antlers wound with thorns. It watches you for a long breath, then lifts its head and howls, and is gone.\n\nThe wolves answer.',[{label:'Ready your blade.'}]);
   for(let i=0;i<3;i++){const q=TW.spotNear(2700,2150,240);spawnEnemy('wolf',q.x,q.y)}}
  if(hunterWaiting()&&!R().talk.hunter&&Math.hypot(P.x-HUNTER.x,P.y-HUNTER.y)<170)hunterTalk(sc);
  // the mist parts for the lantern, once Bram's fate is settled
  if(sc.mistWall&&mistOpen()&&Math.hypot(P.x-(MIST.x+75),P.y-(MIST.y+75))<260){sc.walls=sc.walls.filter(w=>w!==sc.mistWall);sc.mistWall=null;sfx('bless');banner('The mist parts','The lantern’s light opens the Moonwell road',2.4)}
  else if(sc.mistWall&&Math.hypot(P.x-(MIST.x+75),P.y-(MIST.y+75))<200&&(!sc.mistHint||G.time-sc.mistHint>6)){sc.mistHint=G.time;ftext(MIST.x+75,MIST.y-10,s.lantern?'The lantern flickers. Something on Stag Ridge still holds the mist.':'A wall of glowing mist. It will not let you through.','#d8ecff',13)}
  // the Moonwell's waves
  const st=R().well;if(st&&st.phase==='break'){st.t-=dt;if(st.t<=0){st.phase='fight';spawnWave(st.wave)}}
  // encounters in the new regions
  for(const enc of SOS_ENC){const e=R().enc[enc.id];if(e?.done)continue;
   if(!e){if((!enc.cond||enc.cond())&&Math.hypot(P.x-enc.x,P.y-enc.y)<enc.trig){R().enc[enc.id]={wave:0,done:false,t:0};spawnEnc(enc,0)}continue}
   if(enemies.some(x=>!x.dead&&x.enc==='sos_'+enc.id)){e.t=0;continue}
   e.t+=dt;if(e.t<1.1)continue;e.t=0;e.wave++;const waves=enc.waves();
   if(e.wave<waves.length){spawnEnc(enc,e.wave);banner(`Wave ${e.wave+1} of ${waves.length}`,'',1.4)}else{e.done=true;enc.done?.();banner(enc.clear||'The way is clear','',1.4);sfx('win')}}
  return r};
 const SOS_ENC=[
  {id:'fenroad',x:2350,y:1060,trig:220,waves:()=>[Q().cleansed?['boglight']:['boglight','boglight','mire']]},
  {id:'fen',x:2930,y:1060,trig:240,waves:()=>[Q().cleansed?['mire']:['drowned','mire','boglight'].concat(night()?['boglight','boglight']:[])]},
  {id:'towerroad',x:2920,y:700,trig:200,waves:()=>[['wolf','crawler']]},
  {id:'ridgeroad',x:2250,y:2250,trig:220,waves:()=>[Q().cleansed?['wolf']:['wolf','wolf','cutthroat']]},
  {id:'tower',x:2900,y:390,trig:230,cond:()=>!Q().tower,clear:'The tower is yours',
   waves:()=>[['cutthroat','bowman','cutthroat'],['drowned','bowman','bowman'],[{type:'hbandit',elite:true,name:'Greave, the Last Captain'},'cutthroat']],
   done:()=>{Q().tower=1;save();xp(250);setTimeout(()=>ftext(2840,360,'A logbook on the old desk','#ffe08a',15),800)}}];
 function spawnEnc(enc,w){for(const q0 of enc.waves()[w]){const q=typeof q0==='string'?{type:q0}:q0,p=TW.spotNear(enc.x,enc.y,180),e=spawnEnemy(q.type,p.x,p.y,q);e.enc='sos_'+enc.id;if(q.name)e.name=q.name}}

 /* ---------- new foes ---------- */
 Object.assign(EDEF,{
  boglight:{hp:22,spd:95,r:10,dmg:16,gold:2},
  drowned: {hp:110,spd:55,r:16,dmg:18,gold:6},
  mire:    {hp:48,spd:62,r:13,dmg:10,gold:3},
  hunter:  {hp:1300,spd:92,r:20,dmg:16,gold:120,boss:true,name:'The Antlered Hunter',moves:[]},
  rotheart:{hp:900,spd:40,r:28,dmg:18,gold:80,boss:true,name:'The Rotheart',moves:[]}});
 const MINE=new Set(['boglight','drowned','mire','hunter','rotheart']);
 const ue=updateEnemy;updateEnemy=function(e,dt){if(!MINE.has(e.type))return ue.apply(this,arguments);
  e.anim+=dt;e.flash-=dt;e.aggro-=dt;e.moving=false;
  if(e.burn>0){e.burn-=dt;e.burnT-=dt;if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead)return}}
  if(!e.boss){e.x+=e.kx*dt;e.y+=e.ky*dt}const kd=Math.max(0,1-dt*9);e.kx*=kd;e.ky*=kd;
  if(e.state==='spawn'){e.t-=dt;if(e.t<=0)e.state='move';collideRects(e,G.scene.walls);return}
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx),reach=e.r+13;
  think(e,d,dx,dy,ang,reach,dt);if(e.dead)return;
  collideRects(e,G.scene.walls);e.x=clamp(e.x,20,G.scene.w-20);e.y=clamp(e.y,30,G.scene.h-20)};
 const he=hurtEnemy;hurtEnemy=function(e,dmg){if(e&&e.sub)return;return he.apply(this,arguments)};   // a submerged mire crawler can't be hit
 function think(e,d,dx,dy,ang,reach,dt){switch(e.type){
  case'boglight':
   if(e.state==='move'){e.face=ang;const bob=Math.sin(e.anim*3)*20;step(e,dx/d,(dy+bob)/d,e.spd,dt);if(d<64){e.state='swell';e.t=.7}}
   else if(e.state==='swell'){e.t-=dt;if(e.t<=0){burst(e.x,e.y-14,'#9af060',22,240,4,.6);parts.push({x:e.x,y:e.y,type:'ring',r:80,life:.3,max:.3,col:'#9af060'});sfx('explode');
     if(Math.hypot(P.x-e.x,P.y-e.y)<80+P.r&&P.inv<=0)hitTarget(e,P,e.dmg);e.hp=0;killEnemy(e)}}break;
  case'drowned':
   if(e.state==='move'){e.face=ang;e.cd-=dt;if(d>reach+10)step(e,dx/d,dy/d,e.spd,dt);if(d<reach+24&&e.cd<=0){e.state='wind';e.t=.75}}
   else if(e.state==='wind'){e.t-=dt;if(e.t<=0){shake(4);if(d<reach+40&&Math.abs(angDiff(e.face,ang))<1.2)hitTarget(e,P,e.dmg);e.state='rec';e.t=.8;e.cd=1.6}}
   else{e.t-=dt;if(e.t<=0)e.state='move'}break;
  case'mire':
   if(e.state==='move'){e.sub=true;e.face=ang;step(e,dx/d,dy/d,e.spd*1.2,dt);if(d<70){e.state='rise';e.t=.45;burst(e.x,e.y,'rgba(90,120,110,.7)',10,140)}}
   else if(e.state==='rise'){e.sub=false;e.t-=dt;if(e.t<=0){e.state='wind';e.t=.35}}
   else if(e.state==='wind'){e.t-=dt;if(e.t<=0){if(d<reach+30){const hp=P.hp;hitTarget(e,P,e.dmg);if(P.hp<hp)TW.rootP(.6)}e.state='rec';e.t=1.1}}
   else{e.t-=dt;if(e.t<=0)e.state='move'}break;
  case'hunter':{const ph=e.hp>e.maxHp*.5?1:2;if(ph!==e.ph){const first=e.ph===undefined;e.ph=ph;if(!first){banner('The antlers burn','The Hunter calls the old stag',2.4);shake(8)}}
   const sp=ph===2?1.35:1;
   if(e.state==='move'){e.face=ang;e.cd-=dt*sp;if(d>260)step(e,dx/d,dy/d,e.spd*sp,dt);else if(d<160)step(e,-dx/d,-dy/d,e.spd*.8,dt);else step(e,-dy/d*e.side,dx/d*e.side,e.spd*.7*sp,dt);if(e.hw)e.side*=-1;
    if(e.cd<=0){const opts=ph===1?['spear','charge','spear','howl']:['spear','charge','stag','howl','charge'];let mv=opts[(e.mi=(e.mi||0)+1)%opts.length];
     if(mv==='howl'&&enemies.filter(o=>!o.dead&&o.type==='wolf').length>=4)mv='spear';e.mv=mv;e.state='wind';e.t={spear:.55,charge:.65,howl:.8,stag:.9}[mv];e.ca=ang}}
   else if(e.state==='wind'){e.t-=dt;if(e.t>.15)e.ca=ang;e.face=e.ca;if(e.t<=0){
     if(e.mv==='spear'){TW.fan(e,ang,ph===2?3:1,.16,430);for(const p of projs.slice(-(ph===2?3:1)))p.kind='knife';e.state='rec';e.t=.5}
     else if(e.mv==='charge'){e.state='charge';e.t=.5;e.hit=false}
     else if(e.mv==='howl'){for(let i=0;i<2;i++){const q=TW.spotNear(e.x,e.y,160),w=spawnEnemy('wolf',q.x,q.y);w.enc=e.enc}sfx('wave');burst(e.x,e.y-30,'#c8c0a8',16,200);e.state='rec';e.t=.6}
     else if(e.mv==='stag'){const side=Math.random()<.5?-1:1,y=P.y+rnd(-30,30),x0=P.x-side*520;projs.push({x:x0,y,vx:side*620,vy:0,r:28,dmg:e.dmg*1.4,from:'e',life:1.8,kind:'stag'});sfx('boss');e.state='rec';e.t=.7}}}
   else if(e.state==='charge'){e.t-=dt;step(e,Math.cos(e.ca),Math.sin(e.ca),540,dt);if(!e.hit&&d<reach+12){e.hit=true;hitTarget(e,P,e.dmg*1.3);shake(5)}if(e.t<=0||e.hw){e.state='rec';e.t=.6}}
   else{e.t-=dt;if(e.t<=0){e.state='move';e.cd=ph===2?.7:1.2}}break}
  case'rotheart':
   if(e.state==='move'){e.face=ang;e.cd-=dt;if(d>reach+20)step(e,dx/d,dy/d,e.spd,dt);if(e.cd<=0){e.mv=d<170?'slam':(e.mi=(e.mi||0)+1)%2?'spores':'summon';e.state='wind';e.t={slam:.9,spores:.8,summon:.8}[e.mv]}}
   else if(e.state==='wind'){e.t-=dt;if(e.t<=0){
     if(e.mv==='slam'){const R0=130;sfx('slam');shake(9);parts.push({x:e.x,y:e.y,type:'ring',r:R0,life:.35,max:.35,col:'#b06ad0'});if(Math.hypot(P.x-e.x,P.y-e.y)<R0+P.r&&P.inv<=0){hitTarget(e,P,e.dmg*1.3);TW.rootP(.8)}}
     else if(e.mv==='spores'){for(let i=0;i<14;i++){const a=i/14*TAU;projs.push({x:e.x,y:e.y-30,vx:Math.cos(a)*150,vy:Math.sin(a)*150,r:9,dmg:e.dmg*.7,from:'e',life:2.6,kind:'spore'})}sfx('orb')}
     else{for(let i=0;i<2;i++){const q=TW.spotNear(e.x,e.y,150),c=spawnEnemy('crawler',q.x,q.y);c.wellFoe=e.wellFoe;c.enc=e.enc}burst(e.x,e.y-20,'#b06ad0',18,200)}
     e.state='rec';e.t=.8}}
   else{e.t-=dt;if(e.t<=0){e.state='move';e.cd=1.3}}break}}

 // drawing them: Codex's sheets when present; otherwise existing art, recoloured with a canvas filter
 // scales measured from the figures inside Codex's cells, against the knight (about 57 units tall)
 const SHEETS={boglight:['boglight',.92],drowned:['drowned_bandit',1],mire:['mire_crawler',1.1],hunter:['antlered_hunter',1.25],rotheart:['rotheart',1.25]};
 const FALLBACK={drowned:['hollow_bandit',.72,'hue-rotate(150deg) saturate(.55) brightness(.85)'],mire:['bramble_crawler',.7,'hue-rotate(170deg) saturate(.6) brightness(.75)'],rotheart:['rotwood_treant',.76,'hue-rotate(230deg) saturate(1.4) brightness(.8)']};
 const de=drawEnemy;drawEnemy=function(e){if(!MINE.has(e.type))return de.apply(this,arguments);
  const sp=e.state==='spawn',fl=e.flash>0,wind=['wind','swell','rise'].includes(e.state),dir=heroDir(e.face),mv=e.moving;
  cx.save();cx.globalAlpha=sp?.7:1;if(e.elite)glow(e.x,e.y-e.r,e.r*3,'#ffcf40',.3);
  const[name,scale]=SHEETS[e.type];let done=false;
  if(e.type==='mire'&&e.sub){cx.globalAlpha=.8;cx.strokeStyle='rgba(160,200,190,.45)';cx.lineWidth=2;cx.beginPath();cx.ellipse(e.x,e.y,16+Math.sin(G.time*6)*3,6,0,0,TAU);cx.stroke();cx.fillStyle='#d8f070';cx.fillRect(e.x-6,e.y-4,3,3);cx.fillRect(e.x+3,e.y-4,3,3);done=true}
  else if(has(name)){const[cw]=UPDATE_ART.sizes['sos_'+name];let row=dir,col=wind?2:mv?Math.floor(e.anim*6)%2:0;
   if(e.type==='boglight'){row=e.state==='swell'?4:0;col=e.state==='swell'?Math.min(3,Math.floor((1-e.t/.7)*4)):Math.floor(e.anim*4)%3}
   if(e.type==='hunter'&&e.ph===2&&!wind)row+=6;
   draw(name,col,row,e.x,e.y,cw*scale,cx,false,false,fl);done=true}
  if(!done){
   if(e.type==='boglight'){const k=e.state==='swell'?1+(1-e.t/.7)*.8:1;cx.globalCompositeOperation='lighter';glow(e.x,e.y-16,26*k,'#9af060',.45);cx.globalCompositeOperation='source-over';cx.fillStyle=fl?'#fff':'#d8ff9a';cx.beginPath();cx.arc(e.x,e.y-16+Math.sin(e.anim*3)*3,6*k,0,TAU);cx.fill()}
   else if(e.type==='hunter')drawHunterBody(e.x,e.y,e.face,fl,e.ph===2);
   else{const[fb,fs,filter]=FALLBACK[e.type];if(UPDATE_ART.has(fb)){const[cw]=UPDATE_ART.sizes[fb];shadow(e.x,e.y+1,e.r,e.r*.4);if('filter' in cx&&!fl)cx.filter=filter;UPDATE_ART.draw(fb,wind?2:mv?Math.floor(e.anim*6)%2:0,dir,e.x,e.y,cw*fs,cx,false,false,fl);cx.filter='none'}
    else{cx.fillStyle=fl?'#fff':'#4a6a5a';cx.beginPath();cx.ellipse(e.x,e.y-e.r,e.r,e.r*.9,0,0,TAU);cx.fill()}}}
  cx.restore();
  if(!e.boss&&e.hp<e.maxHp&&!sp&&!e.sub){const w=Math.round(e.r*2.2/2)*2;cx.fillStyle='rgba(0,0,0,.7)';cx.fillRect(Math.round(e.x)-w/2,e.y+6,w,4);cx.fillStyle=e.elite?'#ffcf40':'#d84a4a';cx.fillRect(Math.round(e.x)-w/2,e.y+6,Math.round(w*Math.max(0,e.hp/e.maxHp)),4)}
  if(e.name&&!e.boss&&!sp)label(e.name,e.x,e.y-e.r*2-40,'#f0c060',true)};
 const dp=drawProj;drawProj=function(p){
  if(p.kind==='stag'){if(has('stag_spirit')){draw('stag_spirit',Math.floor(G.time*12)%4,0,p.x,p.y+30,110,cx,p.vx<0);return}
   cx.save();cx.globalCompositeOperation='lighter';glow(p.x,p.y-20,60,'#7ae05a',.45);cx.fillStyle='rgba(180,255,150,.55)';cx.beginPath();cx.ellipse(p.x,p.y-24,30,16,0,0,TAU);cx.fill();
   cx.strokeStyle='rgba(200,255,170,.8)';cx.lineWidth=3;const s=Math.sign(p.vx)||1;for(const o of[-6,6]){cx.beginPath();cx.moveTo(p.x+s*22,p.y-34);cx.lineTo(p.x+s*30+o,p.y-60);cx.stroke()}cx.restore();return}
  if(p.kind==='spore'){cx.save();cx.globalCompositeOperation='lighter';glow(p.x,p.y,18,'#b06ad0',.45);cx.restore();cx.fillStyle='#d8a0f0';cx.beginPath();cx.arc(p.x,p.y,5,0,TAU);cx.fill();return}
  return dp.apply(this,arguments)};

 /* ---------- what the people of the wood and the village say ---------- */
 const extra=window.NPC_EXTRA;window.NPC_EXTRA=function(id){const o=extra?extra(id)||[]:[],s=Q(),opt=(label,fn)=>({label,fn});
  if(id==='aldous'){
   if(T().briar&&!s.seed&&!s.told&&SAVE.story?.towerLead)o.push(opt('Captain Hale sent me. What did the Briar leave behind?',()=>{s.told=true;save();xp(80);sfx('bless');
    // already in the wood: the roots can be searched on this foray
    if(inWild()&&!G.scene.inter.some(i=>i.name===ROOTS.name))G.scene.inter.push({...ROOTS});
    banner('The Seed of Sorrow','Search the Heart Tree’s roots in the Heart Glade, where the Briar fell',3);
    dialog('Brother Aldous','You came. Good. Sit, if you can stand the mud.\n\nSince the Briar fell, I have heard something under the Heart Glade. A slow beat, like a heart that has not been told it stopped. The roots there are still warm.\n\nShe left something behind. A seed, I think: whatever was left of her hunger, curled up small and waiting.\n\nGo back to the Heart Glade, where you struck her down. Search the Heart Tree’s roots and bring me what you find. Do not hold it longer than you must.',[{label:'I’ll search the roots.'}],'Pilgrim of the First Light')}));
   if(s.seed===1)o.push(opt('The Heart Tree dropped this seed.',()=>{s.seed=2;save();xp(120);banner('Lights in the Mistfen','Find Old Moss in the marsh east of the Bandit Camp',3);
    dialog('Brother Aldous','Put it down. Gently. …Light preserve us. That is the Briar’s heart, or what her hunger left of it. If it touches soil, she grows again, and hungrier.\n\nThere is a spring the old pilgrims called the Moonwell, at the forest’s far edge. Water that remembers the light. Plant the seed there, and the well will drown the curse in it.\n\nBut the road is lost in mist. There is a hermit in the Mistfen, east of the bandits’ camp. Old Moss. If anyone remembers the way, he does.',[{label:'Old Moss. The Mistfen.'}],'Pilgrim of the First Light')}));
   if(s.cleansed&&!s.aldousEpi)o.push(opt('The Moonwell is clear.',()=>{s.aldousEpi=true;save();xp(150);SAVE.gold+=150;save();
    dialog('Brother Aldous','I felt it. Here, at the lodge, on my knees in the mud. The roots stopped humming, and for the first time in a year I heard birds that were only birds.\n\nI will go home to Sister Ilse now. I have a great deal to tell her, and most of it is about you.'+(s.log?'\n\nAnd tell your captain what the tower log said. If the roots all bend toward the Spire, then the Spire is where this ends.':'')+'\n\nReceived: 150 crowns.',[{label:'Go with the light, Brother.'}],'Pilgrim of the First Light')}))}
  if(id==='wenna'){
   if(s.hunterSeen&&!s.bram&&!s.token)o.push(opt('I saw a hunter in an antler mask on Stag Ridge.',()=>{s.token=true;save();
    dialog('Wenna the Trapper','An antler mask.\n\n(She is quiet for a long time.)\n\nBram wore an antler charm. I carved it for him our first winter out here, from a shed we found by the stream. He never took it off. They never found it, after.\n\nHere. I made a second one, the year he… I don’t know why. Take it up the ridge. If there’s anything of him left in there, show him this. And if there isn’t…\n\nDo what you have to.\n\nReceived: Wenna’s carved antler.',[{label:'I’ll bring him back if I can.'}],'Trapper of the Thornwood')}));
   if(s.bram&&!s.wennaGift)o.push(opt(s.bram==='freed'?'Bram is coming home.':'I found Bram, on the ridge.',()=>{s.wennaGift=true;save();
    if(typeof GEAR!=='undefined')GEAR.add({uid:'g'+(GEAR.D().n++),k:'w',b:'daggers',r:3,t:['wolfhide','keen','swift'],title:'Bram’s Snare-Knives'},true);
    dialog('Wenna the Trapper',s.bram==='freed'?'He walked in an hour ago, thin as a fence post, and sat by the fire like he’d only been out checking snares. I haven’t stopped shaking.\n\nThese are his knives. He says you should have them. I say so too.\n\nReceived: Bram’s Snare-Knives.':'…Thank you for telling me. For not letting him stay like that.\n\nThese were his knives. He’d want them used, not hung on a wall. Take them.\n\nReceived: Bram’s Snare-Knives.',[{label:s.bram==='freed'?'Look after him.':'I’m sorry, Wenna.'}],'Trapper of the Thornwood')}));
   if(s.cleansed)o.push(opt('New stock?',()=>moonShop()))}
  return o};
 function moonShop(){const cap=SAVE.potCap>=6;dialog('Wenna the Trapper','Since the wood went quiet, the moonpetals grow everywhere. Moss taught me a trick or two.',[
  cap?{label:'Moonpetal flask: you already carry as many draughts as anyone can.',disabled:true}:{label:'Moonpetal flask: carry one more draught, for good',cost:'400c · 3 shards',disabled:!canPay(400,3),fn:()=>{pay(400,3);SAVE.potCap++;SAVE.potions++;save();moonShop()}},
  {label:'That’s all.'}],'Trapper of the Thornwood')}
 const fact=(id,keys,text)=>{if(NPC_KB[id])NPC_KB[id].facts.unshift({keys,text})};
 fact('wenna',['bram','partner','husband','antler','hunter'],()=>{const s=Q();return s.bram==='freed'?'Bram’s home. He sleeps with the door open now. Says he can’t stand walls after a year of sky.':s.bram==='fought'?'Bram’s buried on the ridge, under the antler totem. It’s where he’d want to be. Close to the wind.':s.hunterSeen?'A masked hunter on the ridge… Don’t look at me like that. Just go.':'Bram. Wolves took him the first winter they changed. I keep his snares oiled. Daft, I know.'});
 fact('hale',['watchtower','tower','log','roots','spire','greave'],()=>Q().log?'The old watchtower log… Dace was my corporal. If he says the roots bend toward the Spire, they bend toward the Spire. That changes how we fight this.':'There was an outpost in the north-east of the Thornwood once. We pulled back from it in the first year of the curse. I never knew what became of it.');
 fact('ilse',['moonwell','pilgrims','aldous','light'],()=>Q().cleansed?(Q().aldousEpi?'Brother Aldous came home with mud to his knees and a smile I have not seen in years. The Moonwell is clear. The old pilgrims’ spring. Light keeps its promises, eventually.':'The Moonwell, cleansed? Then Brother Aldous will be home soon. I have a chair ready for him, and a very long list of questions.'):'The pilgrims had a spring in the Thornwood, once. The Moonwell. Our order lost the way to it a lifetime ago.');
 fact('maud',['moonwell','cleansed'],()=>Q().cleansed?'The wood is clean. I walked to the west gate this morning and smelled pine, not rot. First time since I was a girl.':'The Moonwell? A pilgrims’ tale, from when I was small. If it’s real, it’s deep in the Thornwood.');
 fact('tobin',['bram','moonwell','wenna'],()=>Q().bram==='freed'?'A trapper lost in a wolf’s skin, called home by a carved antler. Wenna made me promise not to make a song of it. I’m making it anyway. Quietly.':Q().cleansed?'The Moonwell’s clear and the wolves are only wolves. I’ve drunk to it four times. Medicinally.':'Wenna the trapper drinks here once a season. Never talks about the one she lost. I never ask.');
 // dialogue portraits for the new speakers
 const dlg=dialog;dialog=function(name){const r=dlg.apply(this,arguments),id={'Old Moss':'moss','Bram':'bram','The Antlered Hunter':'hunter'}[name],pt=document.querySelector('.npcPortrait');
  if(id&&pt&&has('portrait_'+id)){pt.hidden=false;pt.style.backgroundImage=`url(assets/seed_of_sorrow/portrait_${id}.png)`;pt.style.backgroundSize='100% 100%';pt.style.backgroundPosition='0 0'}return r};

 /* ---------- journal, step names, quest marks, the foray summary ---------- */
 function storyStep(){const s=Q(),tw=T();if(!tw.briar)return null;
  if(s.cleansed)return s.aldousEpi?'Complete':'Tell Brother Aldous';
  if(R0().well)return'Hold the Moonwell';
  if(s.seed===0)return seedOpen()?'Search the Heart Tree’s roots':SAVE.story?.towerLead?'Speak to Brother Aldous':null;if(s.seed===1)return'Show the seed to Aldous';
  if(s.moss===0)return'Find Old Moss in the Mistfen';if(s.moss===1)return s.petals.length>=3?'Bring the petals to Old Moss':`Pick moonpetals at night (${s.petals.length}/3)`;
  if(!s.bram)return s.hunterSeen?(s.token?'Face the Antlered Hunter':'Tell Wenna about the masked hunter'):'Cross Stag Ridge';
  return'Plant the seed in the Moonwell'}
 const R0=()=>RUN?.sos||{};
 const journal=window.STORY_JOURNAL;window.STORY_JOURNAL=function(){const L=journal?journal():[],s=Q(),st=storyStep();
  const inChronicle=typeof MAIN_STORY!=='undefined'&&MAIN_STORY.current()?.n===4;
  if(st&&st!=='Complete'&&!inChronicle){const help={'Speak to Brother Aldous':'ask Brother Aldous at the Hunter’s Lodge what the Briar left behind.','Search the Heart Tree’s roots':'search the Heart Tree’s roots in the Heart Glade, where the Briar fell.','Show the seed to Aldous':'show the Black Seed to Brother Aldous at the Hunter’s Lodge.',
   'Find Old Moss in the Mistfen':'find Old Moss in the Mistfen, the marsh east of the Bandit Camp.','Bring the petals to Old Moss':'bring the three moonpetals to Old Moss.',
   'Tell Wenna about the masked hunter':'tell Wenna about the masked hunter on Stag Ridge.','Face the Antlered Hunter':'face the Antlered Hunter on Stag Ridge, with Wenna’s carved antler.',
   'Cross Stag Ridge':'the Moonwell road runs past Stag Ridge, south-east of the Trailhead.','Plant the seed in the Moonwell':'plant the Black Seed in the Moonwell, past the mist on the Stag Ridge road.',
   'Hold the Moonwell':'hold the Moonwell until the seed takes root.','Tell Brother Aldous':'tell Brother Aldous the Moonwell is clear.'}[st]||`pick three moonpetals in the Mistfen at night (${s.petals.length} of 3); rest at a campfire to wait for dark.`;
   L.push('• The Seed of Sorrow: '+help)}
  if(s.tower&&!s.log&&!inChronicle)L.push('• The Ruined Watchtower: read the watch-log on the old desk.');
  if(s.bram&&!s.wennaGift)L.push('• The Antlered Hunter: tell Wenna what became of Bram.');
  return L};
 if(window.RavenArt){const qf=RavenArt.questFrame;RavenArt.questFrame=function(n){const s=Q();let f=-1;
  if(G.prompt&&G.prompt.npc===n)return-1;
  if(n.name==='Brother Aldous'&&T().briar&&!s.seed&&!s.told&&SAVE.story?.towerLead)f=0;
  else if(n.name==='Brother Aldous'&&(s.seed===1||(s.cleansed&&!s.aldousEpi)))f=2;
  else if(n.name==='Old Moss'){if(s.seed===2&&s.moss===0)f=0;else if(s.moss===1)f=s.petals.length>=3?2:1}
  else if(n.name==='Wenna the Trapper'&&((s.hunterSeen&&!s.bram&&!s.token)||(s.bram&&!s.wennaGift)))f=s.bram?2:0;
  if(f>=0)return GAME_ART.quest_marks?.naturalWidth?f:-1;return qf.apply(this,arguments)}}
 const er=endRun;endRun=function(){const wild=RUN?.wild,r=er.apply(this,arguments);
  if(wild&&T().briar){const tr=document.createElement('tr');tr.innerHTML='<td></td><td></td>';tr.children[0].textContent='The Seed of Sorrow';tr.children[1].textContent=storyStep()||'';$('sumTable').appendChild(tr)}return r};

 /* ---------- rewards that last ---------- */
 if(typeof RELICS!=='undefined'&&!RELICS.BY.tear){const r={id:'tear',name:'Moonwell Tear',col:'#a8d8ff',desc:'+20 max health, and you move 5% faster.',from:'moonwell',hint:'Cleanse the Moonwell in the Thornwood.',fx:s=>{s.maxHp+=20;s.move*=1.05}};RELICS.LIST.push(r);RELICS.BY.tear=r}
 if(typeof HOME!=='undefined'){HOME.addUpgrade({id:'mlantern',name:'Moonwell Lantern',max:1,cost:[{g:350,s:2}],desc:()=>'+10 max health, always. Its light never gutters.',req:()=>!!Q().cleansed});
  const cs=computeStats;computeStats=function(){const hp=P?P.hp:0,mh=P?P.maxHp:0,st=cs.apply(this,arguments);if(HOME.lvl('mlantern')){st.maxHp+=10;if(P){P.maxHp=st.maxHp;P.hp=Math.min(P.maxHp,hp||st.maxHp)}}return st};
  const bi=buildInterior;buildInterior=function(id){const sc=bi.apply(this,arguments);if(id==='home'&&HOME.lvl('mlantern'))sc.props.push({y:180,draw:()=>{const x=640,y=170;cx.fillStyle='#4a3a2a';cx.fillRect(x-1,y-26,2,26);if(!draw('seed_items',2,0,x,y-22,22)){cx.fillStyle='#c9a25a';cx.fillRect(x-6,y-36,12,14)}cx.save();cx.globalCompositeOperation='lighter';glow(x,y-30,70,'#a8d8ff',.22+.05*Math.sin(G.time*2));cx.restore()}});return sc}}
 // a cleansed wood is quieter: the old roads send fewer foes
 for(const e of ENC)if(['road1','road2','hollowPath','campPath','shrinePath'].includes(e.id)){const w=e.waves;e.waves=()=>Q().cleansed?w().map(a=>a.slice(0,Math.max(1,Math.ceil(a.length/2)))):w()}

 /* ---------- the forest map (Tab, or Forest map in the pause menu) ---------- */
 let mapOpen=false;
 function toggleMap(open=!mapOpen){if(open&&!inWild())return;mapOpen=open;G.modal=open||!$('pause').hidden||!$('dlg').hidden;if(open)$('pause').hidden=true;clearKeys()}
 addEventListener('keydown',e=>{if(e.code==='Tab'&&G.started&&inWild()&&$('dlg').hidden){e.preventDefault();e.stopImmediatePropagation();toggleMap()}else if(mapOpen&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();toggleMap(false)}},true);
 addEventListener('pointerdown',e=>{if(mapOpen){e.preventDefault();e.stopImmediatePropagation();toggleMap(false)}},true);
 {const anchor=$('resumeBtn');if(anchor){const b=document.createElement('button');b.type='button';b.id='forestMapBtn';b.className=anchor.className.replace(/\bui-button\b/,'').trim()||'ghost';b.textContent='Forest map';b.hidden=true;anchor.insertAdjacentElement('afterend',b);b.addEventListener('click',()=>toggleMap(true));
  new MutationObserver(()=>{b.hidden=!inWild()}).observe($('pause'),{attributes:true,attributeFilter:['hidden']})}}
 const rw=render;render=function(){const r=rw.apply(this,arguments);if(!mapOpen)return r;const s=Q(),vw=innerWidth,vh=innerHeight;
  const mw=Math.min(vw*.9,vh*.82*1.2),mh=mw/1.2,x0=(vw-mw)/2,y0=(vh-mh)/2,k=mw/TW.MW,g=mainCx;g.save();g.setTransform(DPR,0,0,DPR,0,0);
  g.fillStyle='rgba(8,6,10,.72)';g.fillRect(0,0,vw,vh);
  if(!(has('forest_map_frame')&&draw('forest_map_frame',0,0,vw/2,y0+mh+mh*.06,mw*1.12,g))){g.fillStyle='#d8c49a';g.fillRect(x0-14,y0-14,mw+28,mh+28);g.strokeStyle='#6a4a2a';g.lineWidth=3;g.strokeRect(x0-14,y0-14,mw+28,mh+28)}
  g.lineCap='round';g.lineJoin='round';g.strokeStyle='#8a6a42';g.lineWidth=Math.max(3,124*k);
  for(const rd of ROADS){g.beginPath();g.moveTo(x0+rd[0][0]*k,y0+rd[0][1]*k);for(const q of rd.slice(1))g.lineTo(x0+q[0]*k,y0+q[1]*k);g.stroke()}
  g.textAlign='center';
  for(const c of CLEAR){const f=s.found.includes(c.id),cxp=x0+c.x*k,cyp=y0+c.y*k;g.beginPath();g.arc(cxp,cyp,c.r*k*.8,0,TAU);g.fillStyle=f?'rgba(110,140,80,.55)':'rgba(90,80,60,.25)';g.fill();
   g.fillStyle=f?'#2a1c10':'rgba(60,44,28,.6)';g.font=`700 ${Math.max(11,Math.round(mw/52))}px "Alegreya Sans", sans-serif`;g.fillText(f?c.name:'???',cxp,cyp+4)}
  for(const[id,fz]of Object.entries(FIRES)){const on=lit(id),px=x0+fz.x*k,py=y0+fz.y*k;if(!(has('campfire_marker')&&draw('campfire_marker',on?1:0,0,px,py+8,16,g))){g.fillStyle=on?'#e8a33d':'rgba(60,44,28,.5)';g.beginPath();g.arc(px,py,on?5:3,0,TAU);g.fill()}}
  if(P){const px=x0+P.x*k,py=y0+P.y*k,p=1+.3*Math.sin(G.time*5);g.fillStyle='#c8402a';g.beginPath();g.arc(px,py,6*p,0,TAU);g.fill();g.strokeStyle='#fff3d0';g.lineWidth=2;g.stroke()}
  const st=storyStep()||(T().q1?TW.storyStep():'');g.fillStyle='#2a1c10';g.font=`600 ${Math.max(12,Math.round(mw/46))}px "Alegreya Sans", sans-serif`;
  g.fillText(`The Thornwood${st?'  ·  Next: '+st:''}`,vw/2,y0+mh-10);g.font='12px "Alegreya Sans", sans-serif';g.fillStyle='rgba(42,28,16,.75)';g.fillText('Tab, Esc or tap to close',vw/2,y0+mh+4);
  g.restore();return r};
 return{S:Q,step:storyStep,FIRES,toggleMap,cleanse,findSeed,freeBram,hunterTalk,startWell,readLog,mossTalk,moonShop,get mapOpen(){return mapOpen}};
})();
