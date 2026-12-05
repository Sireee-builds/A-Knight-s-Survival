/* Ravenmoor: the Thornwood, the first biome outside the Spire.
   - A west gate in Thornwick (open after your first Spire expedition) leads to a large forest you explore freely.
     A trip there is a "foray": falling or walking home ends it, and you keep your loot, XP and gear.
   - Areas: Trailhead, Old Road, Hunter's Lodge, Wolf Hollow, Bandit Camp, Rootbound Shrine, Heart Glade.
   - New foes: Thorn Wolf, Bandit Cutthroat, Bandit Bowman, Bramble Crawler, Hollow Bandit, Wolf Alpha, cursed roots,
     Rotwood Treant, Teo, and the boss Old Mother Briar.
   - New characters: Wenna the Trapper, Brother Aldous, and Teo (Mira's brother).
   - Story "The Briar's Due": four quests, a choice about Teo, villager reactions and rewards.
   Art: everything uses sprites the game already has (recoloured enemy sheets, the built-in pixel characters, village
   props). docs/THORNWOOD-ASSETS.md lists the art this update should eventually get.
   Like relics.js, this file wraps game.js functions; game.js, npc.js and home.js carry small hooks for it. */
const TW=(()=>{
const ZONE='thornwood',MW=3600,MH=3000;   // grown east and south for "The Seed of Sorrow" (thornwood_seed.js); the original areas keep their coordinates
// hooks for thornwood_seed.js: extra scene building, ground painting, campfire options, lit spots and forest dimming
const EXT={build:[],bg:[],fireOpts:[],lights:[],dim:()=>1};
UPDATE_ART.register('forest_bones',[64,48],[1,1],'assets/forest/forest_bones.png');

/* ============================== save ============================== */
// fills in missing fields in place, so every part of the story keeps writing to the same saved object
const TW_DEF={q1:0,q2:0,q3:0,q4:0,letter:false,camp:false,shrine:false,alpha:false,briar:false,teo:null,teoDown:false,epilogue:false,fur:false,wolfbane:0,mail:false,forays:0};
function T(){if(!SAVE.tw||typeof SAVE.tw!=='object')SAVE.tw={};for(const k in TW_DEF)if(!(k in SAVE.tw))SAVE.tw[k]=TW_DEF[k];return SAVE.tw}
// the main story (main_story.js) opens the west road in Chapter 2, once Captain Hale has heard about Teo's tracks
const unlocked=()=>typeof MAIN_STORY!=='undefined'?MAIN_STORY.westOpen():(SAVE.runs||0)>=1;
const night=()=>typeof VILLAGE_LIFE!=='undefined'&&VILLAGE_LIFE.isNight();   // village.js keeps its clock inside VILLAGE_LIFE
const xp=n=>{if(typeof EQUIPMENT!=='undefined'&&EQUIPMENT.gainXp)EQUIPMENT.gainXp(n)};
const inWild=()=>!!(G.scene&&G.scene.type==='wild');

/* ============================== the map ============================== */
// paths as polylines, clearings as circles; everything else is thicket
const ROADS=[
  [[1200,2400],[1200,1300]],
  [[1200,1300],[880,1150],[600,1000]],
  [[1200,1300],[1530,1150],[1850,1000]],
  [[600,1000],[640,760],[700,520]],
  [[700,520],[1000,500],[1300,500],[1300,220]],
];
const CLEAR=[
  {id:'trail', name:'Trailhead',        sub:'The edge of the old wood',            x:1200,y:2210,r:170},
  {id:'lodge', name:'Hunter’s Lodge',   sub:'A trapper keeps a fire here',         x:1200,y:1300,r:200},
  {id:'hollow',name:'Wolf Hollow',      sub:'Something howls nearby',              x:600, y:1000,r:230},
  {id:'camp',  name:'Bandit Camp',      sub:'Bandits have made this place theirs', x:1850,y:1000,r:250},
  {id:'shrine',name:'Rootbound Shrine', sub:'Roots pulse with the curse',          x:700, y:520, r:220},
  {id:'glade', name:'Heart Glade',      sub:'The heart of the curse',              x:1300,y:220, r:190},
];
const HALF=62;   // half the width of a path
function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1;const t=clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1);return Math.hypot(px-(ax+dx*t),py-(ay+dy*t))}
function walkable(x,y,m=0){for(const c of CLEAR)if(Math.hypot(x-c.x,y-c.y)<c.r+m)return true;
  for(const r of ROADS)for(let i=1;i<r.length;i++)if(segDist(x,y,r[i-1][0],r[i-1][1],r[i][0],r[i][1])<HALF+m)return true;return false}
// covers the whole neck of the path into the glade (the clearing ends at y 410, the cross path begins at y 438)
const GLADE_WALL={x:1228,y:398,w:144,h:84};
const gladeOpen=()=>T().q4>=1||T().briar;

/* ---------- darker copies of village and enemy art, made once ---------- */
const TINT={};
function tinted(name,col,a,src){const key=name+col+a;if(TINT[key])return TINT[key];const im=src||GAME_ART[name];if(!im||!im.naturalWidth)return null;
  const c=mk(im.naturalWidth,im.naturalHeight),g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,c.width,c.height);
  c.naturalWidth=c.width;c.naturalHeight=c.height;TINT[key]=c;return c}
const vt=(n,col='#0e2414',a=0.38)=>VIMG[n]&&VIMG[n].naturalWidth?tinted('v_'+n,col,a,VIMG[n]):null;
function vdraw(n,x,y,w,col,a,flip,g=cx){const replacement={pine:['tw_pines',3],tree:['tw_oaks',2],stump:['tw_stumps',2],stone_wall:['tw_stones',2]}[n];
  if(replacement&&UPDATE_ART.has(replacement[0])){const[name,count]=replacement,frame=Math.abs(Math.floor(x*7+y*3))%count;UPDATE_ART.draw(name,frame,0,x,y,w,g);return w*UPDATE_ART.sizes[name][1]/UPDATE_ART.sizes[name][0]}
  const im=vt(n,col,a);if(!im)return 0;const h=w*im.height/im.width;g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);g.drawImage(im,-w/2,-h,w,h);g.restore();return h}
const onScreen=(x,y,m=160)=>Math.abs(x-G.camR.x)<W/S/2+m&&Math.abs(y-G.camR.y)<H/S/2+m;

/* ---------- background: ground, paths, and the deep forest, drawn once ---------- */
let BG=null;
let artRefresh=null;addEventListener('updateartload',()=>{clearTimeout(artRefresh);artRefresh=setTimeout(()=>{BG=null;if(G.scene?.type==='wild'){BG=renderBg();G.scene.bg=BG}},120)});
function renderBg(){const c=mk(MW,MH),g=c.getContext('2d');g.imageSmoothingEnabled=false;const R=mulberry(23);
  const generatedFloor=UPDATE_ART.has('tw_floor');
  if(generatedFloor){for(let y=0;y<MH;y+=64)for(let x=0;x<MW;x+=64)UPDATE_ART.draw('tw_floor',(x/64+y/64*7)%3,0,x+32,y+64,64,g)}
  else{if(VIMG.ground_grass&&VIMG.ground_grass.naturalWidth)vfill(g,'ground_grass',0,0,MW,MH,0.5);else{g.fillStyle='#3d5a32';g.fillRect(0,0,MW,MH)}g.fillStyle='rgba(10,30,16,0.42)';g.fillRect(0,0,MW,MH)}
  if(UPDATE_ART.has('tw_thicket'))for(let y=0;y<MH;y+=128)for(let x=0;x<MW;x+=128)if(!walkable(x+64,y+64,130))UPDATE_ART.draw('tw_thicket',0,0,x+64,y+128,128,g);
  if(UPDATE_ART.has('tw_clearing'))for(const cl of CLEAR){g.save();g.beginPath();g.arc(cl.x,cl.y,cl.r*.9,0,TAU);g.clip();UPDATE_ART.tile(g,'tw_clearing',0,cl.x-cl.r,cl.y-cl.r,cl.r*2,cl.r*2);g.restore()}
  for(let i=0;i<70;i++){const x=R()*MW,y=R()*MH,r=90+R()*200,gr=g.createRadialGradient(x,y,0,x,y,r),d=R()<0.6;gr.addColorStop(0,d?'rgba(4,16,8,0.25)':'rgba(170,200,110,0.07)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  // dirt paths with soft edges, and worn centres in the clearings
  const lc=mk(MW,MH),lg=lc.getContext('2d');lg.imageSmoothingEnabled=false;
  if(!UPDATE_ART.tile(lg,'tw_path',0,0,0,MW,MH)){if(VIMG.ground_dirt&&VIMG.ground_dirt.naturalWidth)vfill(lg,'ground_dirt',0,0,MW,MH,0.5);else{lg.fillStyle='#6a5a40';lg.fillRect(0,0,MW,MH)}lg.fillStyle='rgba(20,14,8,0.25)';lg.fillRect(0,0,MW,MH)}
  const mc=mk(MW,MH),mg=mc.getContext('2d');if(!UPDATE_ART.has('tw_path_edge')&&'filter' in mg)mg.filter='blur(10px)';mg.strokeStyle='#000';mg.fillStyle='#000';mg.lineWidth=HALF*1.35;mg.lineCap='round';mg.lineJoin='round';
  for(const r of ROADS){mg.beginPath();mg.moveTo(r[0][0],r[0][1]);for(const q of r.slice(1))mg.lineTo(q[0],q[1]);mg.stroke()}
  for(const cl of CLEAR){mg.beginPath();mg.arc(cl.x,cl.y,cl.r*0.55,0,TAU);mg.fill()}
  lg.globalCompositeOperation='destination-in';lg.drawImage(mc,0,0);g.drawImage(lc,0,0);
  if(UPDATE_ART.has('tw_path_edge'))for(const road of ROADS)for(let i=1;i<road.length;i++){
    const[a,b]=[road[i-1],road[i]],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
    for(let d=0;d<len;d+=32)for(const side of[-1,1]){const x=a[0]+dx*d/len+nx*side*HALF*.675,y=a[1]+dy*d/len+ny*side*HALF*.675,horizontal=Math.abs(dx)>=Math.abs(dy),frame=horizontal?(ny*side<0?0:1):(nx*side<0?2:3);
      g.save();g.beginPath();g.rect(x-(horizontal?32:12),y-(horizontal?12:32),horizontal?64:24,horizontal?24:64);g.clip();UPDATE_ART.draw('tw_path_edge',frame,0,x,y+32,64,g);g.restore()}}
  // clearings catch a little more light
  for(const cl of CLEAR){const gr=g.createRadialGradient(cl.x,cl.y,0,cl.x,cl.y,cl.r*1.1);gr.addColorStop(0,'rgba(220,240,160,0.09)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(cl.x-cl.r*1.2,cl.y-cl.r*1.2,cl.r*2.4,cl.r*2.4)}
  // leaf litter, mushrooms and a few flowers along the edges
  if(!UPDATE_ART.has('tw_decals')){
  for(let i=0;i<5000;i++){const x=R()*MW,y=R()*MH;g.fillStyle=['rgba(110,70,30,0.5)','rgba(60,90,40,0.5)','rgba(150,110,40,0.4)'][i%3];g.fillRect(x,y,2+R()*2,2)}
  for(let i=0,n=0;i<4000&&n<90;i++){const x=R()*MW,y=R()*MH;if(!walkable(x,y,10)||walkable(x,y,-40))continue;n++;
    if(R()<0.6){g.fillStyle='#e8dcc0';g.fillRect(x-1,y-4,2,4);g.fillStyle=R()<0.5?'#c8423a':'#d8a860';g.beginPath();g.ellipse(x,y-5,4,2.5,0,0,TAU);g.fill()}
    else{g.fillStyle=['#e8d070','#c0c8f0','#e08aa0'][n%3];g.fillRect(x,y,3,3);g.fillRect(x+5,y+2,3,3)}}
  }else for(let i=0;i<650;i++){const x=R()*MW,y=R()*MH;if(!walkable(x,y,80))continue;const r=R(),frame=r<.55?(i%2):2+i%6;UPDATE_ART.draw('tw_decals',frame,0,x,y,frame<2?18:16,g)}
  // the deep forest: trees well away from any path are baked into the ground
  const deep=[];for(let y=-40;y<MH+80;y+=44)for(let x=-20;x<MW+40;x+=50){const tx=x+(R()-0.5)*30+((y/44|0)%2)*25,ty=y+(R()-0.5)*18;if(walkable(tx,ty,95))continue;deep.push([tx,ty,R()])}
  deep.sort((a,b)=>a[1]-b[1]);
  for(const[x,y,r]of deep){g.fillStyle='rgba(0,0,0,0.35)';g.beginPath();g.ellipse(x+3,y-2,26,8,0,0,TAU);g.fill();
    if(r<0.78)vdraw('pine',x,y+4,64+r*26,'#0a1c10',0.5,r<0.4,g);else vdraw('tree',x,y+4,80+r*20,'#0a1c10',0.5,r<0.9,g)}
  // the canopy darkens toward the map's edges
  const vg=g.createRadialGradient(MW/2,MH/2,MW*0.35,MW/2,MH/2,MW*0.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(2,8,4,0.45)');g.fillStyle=vg;g.fillRect(0,0,MW,MH);
  for(const f of EXT.bg)f(g);
  return c}

/* ---------- walls: the thicket as merged rectangles, so you only walk the paths and clearings ---------- */
let WALLS=null,EDGE=null;
function buildWalls(){const cell=40,walls=[];
  for(let y=0;y<MH;y+=cell){let run=null;
    for(let x=0;x<=MW;x+=cell){const blocked=x<MW&&!walkable(x+cell/2,y+cell/2);
      if(blocked){if(!run)run={x,y,w:cell,h:cell};else run.w+=cell}else if(run){walls.push(run);run=null}}}
  walls.push({x:-60,y:-60,w:MW+120,h:60},{x:-60,y:MH,w:MW+120,h:60},{x:-60,y:0,w:60,h:MH},{x:MW,y:0,w:60,h:MH});
  // trees along the paths are drawn live, so you can walk in front of and behind them
  const R=mulberry(41),edge=[];for(let y=0;y<MH+40;y+=38)for(let x=0;x<MW;x+=42){const tx=x+(R()-0.5)*24,ty=y+(R()-0.5)*16;
    if(walkable(tx,ty,0)||!walkable(tx,ty,95))continue;edge.push({x:tx,y:ty,r:R()})}
  WALLS=walls;EDGE=edge}

/* ============================== props ============================== */
const CAMPIMG=new Image();CAMPIMG.src='assets/art/campfire.png';
function campfire(x,y){shadow(x,y+2,22,7,0.35);
  if(CAMPIMG.complete&&CAMPIMG.naturalWidth){artCell(CAMPIMG,Math.floor(G.time*8)%4,0,64,64,x,y+6,0.9)}
  else{cx.fillStyle='#5a3a22';cx.fillRect(x-14,y-4,28,5);for(let i=0;i<3;i++){const f=Math.sin(G.time*(9+i*3)+i)*3;cx.fillStyle=['#ff6a2a','#ffa03a','#ffe080'][i];cx.beginPath();cx.ellipse(x,y-8-i*3,8-i*2,10+f-i*2,0,0,TAU);cx.fill()}}
  cx.globalCompositeOperation='lighter';glow(x,y-14,70,'#ffb050',0.35+Math.sin(G.time*7+x)*0.05);cx.globalCompositeOperation='source-over';
  if(Math.random()<0.25)part(x+rnd(-6,6),y-26,{vy:-rnd(40,90),vx:rnd(-10,10),col:'#ffb050',size:2,life:0.7})}
function signpost(x,y,lines){if(UPDATE_ART.draw('tw_signs',lines[0]?.includes('Lodge')?0:1,0,x,y,54)){if(P&&Math.hypot(P.x-x,P.y-y)<120)label(lines.join('  ·  '),x,y-70,'#eadfc6',true);return}shadow(x,y+1,10,3);cx.fillStyle='#4a3020';cx.fillRect(x-2,y-46,4,46);
  lines.forEach((t,i)=>{const yy=y-44+i*14;cx.fillStyle='#8a6a42';cx.beginPath();cx.moveTo(x-30,yy);cx.lineTo(x+26,yy);cx.lineTo(x+32,yy+5);cx.lineTo(x+26,yy+10);cx.lineTo(x-30,yy+10);cx.closePath();cx.fill();cx.fillStyle='#3a2414';cx.fillRect(x-26,yy+4,40,2)});
  if(P&&Math.hypot(P.x-x,P.y-y)<120)label(lines.map(l=>l).join('  ·  '),x,y-70,'#eadfc6',true)}
function tent(x,y,col){if(UPDATE_ART.draw('tw_tents',col==='#5a3a2a'?0:(x>1900?2:1),0,x,y,78))return;shadow(x,y+2,40,10,0.35);cx.fillStyle=col;cx.beginPath();cx.moveTo(x-38,y);cx.lineTo(x,y-44);cx.lineTo(x+38,y);cx.closePath();cx.fill();
  cx.fillStyle='rgba(0,0,0,0.3)';cx.beginPath();cx.moveTo(x,y-44);cx.lineTo(x+38,y);cx.lineTo(x+8,y);cx.closePath();cx.fill();
  cx.fillStyle='#1a1210';cx.beginPath();cx.moveTo(x-8,y);cx.lineTo(x,y-22);cx.lineTo(x+8,y);cx.closePath();cx.fill();cx.strokeStyle='#4a3020';cx.lineWidth=2;cx.beginPath();cx.moveTo(x,y-44);cx.lineTo(x,y-52);cx.stroke()}
function bones(x,y){UPDATE_ART.draw('forest_bones',0,0,x,y,30)}
function altar(x,y){const ok=T().shrine;if(UPDATE_ART.draw('tw_altar',ok?1:0,0,x,y,76))return;shadow(x,y+2,36,10,0.4);cx.fillStyle='#5a5652';cx.fillRect(x-30,y-22,60,24);cx.fillStyle='#77716b';cx.fillRect(x-30,y-28,60,8);
  cx.fillStyle=ok?'#f0c060':'#7ae05a';cx.globalAlpha=0.7+Math.sin(G.time*3)*0.2;cx.fillRect(x-4,y-20,8,14);cx.fillRect(x-9,y-15,18,4);cx.globalAlpha=1;
  cx.globalCompositeOperation='lighter';glow(x,y-20,ok?70:90,ok?'#f0c060':'#5ad04a',0.3);cx.globalCompositeOperation='source-over'}
function thornWall(){const {x,y,w,h}=GLADE_WALL;if(UPDATE_ART.draw('tw_thornwall',Math.floor(G.time*4)%4,0,x+w/2,y+h,w))return;shadow(x+w/2,y+h,w/2+10,8,0.35);
  for(let i=0;i<9;i++){const px=x+8+i*(w-16)/8,ph=34+((i*37)%14);cx.strokeStyle=i%2?'#3a5a2a':'#2a4a1e';cx.lineWidth=5;cx.beginPath();cx.moveTo(px,y+h);cx.quadraticCurveTo(px+Math.sin(G.time+i)*4-10,y+h-ph/2,px+6,y+h-ph);cx.stroke();
    cx.fillStyle='#c8d890';for(let k=0;k<3;k++){const ty=y+h-8-k*10;cx.beginPath();cx.moveTo(px-2,ty);cx.lineTo(px-8,ty-3);cx.lineTo(px-2,ty-5);cx.fill()}}
  cx.globalCompositeOperation='lighter';glow(x+w/2,y+h/2,60,'#5ad04a',0.15);cx.globalCompositeOperation='source-over'}
function heartTree(){const x=1300,y=96;if(!UPDATE_ART.draw('tw_hearttree',0,0,x,y,280))vdraw('tree',x,y,280,'#2a0e14',0.55);cx.globalCompositeOperation='lighter';glow(x,y-110,120,'#8a2a3a',0.18+Math.sin(G.time*1.5)*0.05);cx.globalCompositeOperation='source-over'}
function lodgeArt(){const x=1200,y=1180;if(UPDATE_ART.draw('tw_lodge',0,0,x,y,190)){if(P&&Math.hypot(P.x-x,P.y-(y+30))<220)label('Hunter’s Lodge',x,y-202);return}vdraw('shed',x,y,190,'#1a1410',0.3);vdraw('chimney',x+48,y-172,36,'#1a1410',0.3);
  // smoke from the chimney
  for(let i=0;i<3;i++){const p=((G.time*0.4+i/3)%1);cx.fillStyle=`rgba(180,170,160,${0.3*(1-p)})`;cx.beginPath();cx.arc(x+48+Math.sin(G.time+i)*6,y-210-p*60,6+p*12,0,TAU);cx.fill()}
  if(P&&Math.hypot(P.x-x,P.y-(y+30))<220)label('Hunter’s Lodge',x,y-230)}
function pelts(x,y){if(UPDATE_ART.draw('tw_pelt_rack',0,0,x,y,50))return;cx.fillStyle='#4a3020';cx.fillRect(x-22,y-40,3,40);cx.fillRect(x+19,y-40,3,40);cx.fillRect(x-24,y-40,48,3);
  for(let i=0;i<3;i++){cx.fillStyle=['#8a7a68','#6a5a48','#a89878'][i];cx.beginPath();cx.ellipse(x-12+i*12,y-24,6,12,0,0,TAU);cx.fill()}}

/* ============================== the scene ============================== */
let RETURN_WEST=false;
function buildWild(){if(!WALLS)buildWalls();const tw=T();
  const sc={type:'wild',zone:ZONE,w:MW,h:MH,combat:true,talk:true,enteredAt:G.time,walls:WALLS.slice(),circles:[],props:[],inter:[],zones:[],npcs:[],
    act:ACTS[1],torches:[],label:'The Thornwood',enc:{},seen:new Set(),fires:{},spikes:[]};
  if(!BG)BG=renderBg();sc.bg=BG;
  const prop=(y,draw,x)=>sc.props.push({y,draw:x===undefined?draw:()=>{if(onScreen(x,y))draw()}});
  const solid=(x,y,w,h)=>sc.walls.push({x,y,w,h});
  // trees along the paths
  for(const t of EDGE){const{x,y,r}=t;prop(y,()=>{shadow(x+3,y-2,22,7,0.3);if(r<0.75)vdraw('pine',x,y+4,58+r*24,'#0e2414',0.42,r<0.35);else vdraw('tree',x,y+4,72+r*20,'#0e2414',0.42,r<0.88)},x)}
  // Trailhead
  prop(2190,()=>campfire(1120,2190),1120);solid(1104,2182,32,12);
  prop(2180,()=>signpost(1290,2180,['Lodge ↑','Thornwick ↓']),1290);
  prop(2260,()=>vdraw('bench',1290,2262,58,'#140e0a',0.3),1290);solid(1264,2250,52,12);
  sc.inter.push({x:1120,y:2190,label:'Rest',name:'Campfire',fn:()=>fireMenu('trail'),range:70});
  sc.zones.push({x:1130,y:2370,w:140,h:40,kind:'twexit'});
  RETURN_SIGNS.add(sc,{x:1200,y:2348},'Thornwick',()=>leaveForay('You walked back to Thornwick with what you carried.'));
  // Old Road: a broken cart and stumps
  prop(1780,()=>vdraw('cart',1290,1780,70,'#140e0a',0.35,true),1290);solid(1262,1768,56,14);
  prop(1560,()=>vdraw('stump',1110,1560,40,'#140e0a',0.3),1110);solid(1096,1552,28,10);
  for(const[x,y,frame]of[[1100,1980,0],[1310,1650,1]]){prop(y,()=>UPDATE_ART.draw('tw_logs',frame,0,x,y,82),x);solid(x-34,y-8,68,8)}
  for(const[x,y]of[[460,810],[840,650],[1480,340]]){prop(y,()=>UPDATE_ART.draw('tw_deadtree',0,0,x,y,90),x);solid(x-8,y-8,16,8)}
  for(const[x,y,i]of[[1080,2030,0],[1300,1950,1],[1060,1500,2],[1650,1090,0],[2020,940,1]])prop(y,()=>UPDATE_ART.draw('tw_brambles',i,0,x,y,44),x);
  // Hunter's Lodge
  prop(1180,lodgeArt,1200);solid(1115,1105,170,75);
  prop(1330,()=>campfire(1200,1330),1200);solid(1184,1322,32,12);
  prop(1410,()=>vdraw('woodpile',1100,1410,60,'#140e0a',0.3),1100);solid(1073,1398,54,14);   // beside the lodge, clear of the east path
  prop(1250,()=>pelts(1080,1250),1080);solid(1058,1242,44,10);
  prop(1395,()=>vdraw('barrels',1310,1395,44,'#140e0a',0.3),1310);solid(1290,1385,40,12);
  sc.inter.push({x:1200,y:1330,label:'Rest',name:'Lodge fire',fn:()=>fireMenu('lodge'),range:70});
  // Wolf Hollow: bones and stumps
  for(const[x,y]of[[520,940],[680,1060],[560,1090],[700,930]])sc.props.push({y:-996,x,groundY:y,groundBones:true,draw:()=>{if(onScreen(x,y))bones(x,y)}});
  prop(900,()=>vdraw('stump',470,900,44,'#140e0a',0.3),470);solid(456,892,28,10);
  // Bandit Camp: tents, crates, a fire
  for(const[x,y,c]of[[1760,900,'#6a2a22'],[1950,920,'#5a3a2a'],[1990,1080,'#6a2a22']]){prop(y,()=>tent(x,y,c),x);solid(x-34,y-14,68,14)}
  prop(1010,()=>campfire(1850,1010),1850);solid(1834,1002,32,12);
  prop(1110,()=>vdraw('crates',1720,1110,48,'#140e0a',0.3),1720);solid(1700,1100,40,12);
  prop(950,()=>vdraw('barrels',1650,950,44,'#140e0a',0.3),1650);solid(1630,940,40,12);
  prop(1180,()=>UPDATE_ART.draw('tw_barricade',0,0,1890,1180,110),1890);solid(1840,1170,100,10);
  // Rootbound Shrine: standing stones round an altar
  for(const[x,y]of[[590,430],[810,430],[560,600],[840,600]]){prop(y,()=>vdraw('stone_wall',x,y,70,'#0a1c10',0.35),x);solid(x-30,y-14,60,14)}
  prop(520,()=>altar(700,520),700);solid(670,498,60,22);
  // Heart Glade: the great tree, and the wall of thorns until the way is opened
  prop(96,heartTree,1300);solid(1230,40,140,56);
  if(!gladeOpen()){sc.gateWall={...GLADE_WALL};sc.walls.push(sc.gateWall);prop(GLADE_WALL.y+GLADE_WALL.h,thornWall,1300)}
  else prop(GLADE_WALL.y+GLADE_WALL.h,()=>UPDATE_ART.draw('tw_thornwall',3,1,1300,GLADE_WALL.y+GLADE_WALL.h,GLADE_WALL.w),1300);
  // floor effects: ground spikes and their warnings
  sc.props.push({y:-997,draw:drawSpikes});
  // people
  addPeople(sc);
  for(const f of EXT.build)f(sc);
  return sc}
function openGladeWall(sc){if(!sc||!sc.gateWall)return;sc.walls=sc.walls.filter(w=>w!==sc.gateWall);sc.props=sc.props.filter(p=>p.draw!==thornWall&&!(p.y===GLADE_WALL.y+GLADE_WALL.h));sc.gateWall=null;
  const opened=G.time;sc.props.push({y:GLADE_WALL.y+GLADE_WALL.h,draw:()=>UPDATE_ART.draw('tw_thornwall',Math.min(3,Math.floor((G.time-opened)*6)),1,1300,GLADE_WALL.y+GLADE_WALL.h,GLADE_WALL.w)});
  burst(1300,400,'#5ad04a',30,220,4,0.6);banner('The thorns part','The way to the Heart Glade is open',2.4)}

/* ---------- the characters you meet ---------- */
const LOOK={
  wenna:{body:'#5a6a3a',skin:'#d8a880',hair:'#6a3a22',hairStyle:'long',cape:'#7a5a3a',trim:'#a8884a',legs:'#3a2e22',arm:'#5a6a3a'},
  aldous:{body:'#d8d0c0',skin:'#e0b898',hairStyle:'hood',hair:'#8a7a68',trim:'#e8a33d',legs:'#5a5048'},
  teo:{body:'#4a3a32',skin:'#c8b090',hair:'#8a3a2a',trim:'#5a8a3a',legs:'#2e2a26',eye:'#8ad04a'},
  teoHome:{body:'#5a4a3a',skin:'#d8b898',hair:'#8a3a2a',trim:'#c9a25a',legs:'#3a2e26'},
};
function addPeople(sc){const tw=T();
  const add=(id,name,x,y,look,o={})=>{const n=mkNpc(Object.assign({id,name,x,y,look},o));sc.npcs.push(n);sc.inter.push({npc:n,label:'Talk',name,fn:()=>NPCX.hub(id),range:80});return n};
  add('wenna','Wenna the Trapper',1130,1320,LOOK.wenna);
  if(tw.q3===0)add('aldous','Brother Aldous',1110,1840,LOOK.aldous,{wander:{x:1090,y:1800,w:60,h:80},speed:25});
  else add('aldous','Brother Aldous',1280,1345,LOOK.aldous);
  if(tw.q4===1&&!tw.briar&&tw.teo!=='fought'){const n=mkNpc({id:'teo_glade',name:'Teo',x:1300,y:300,look:LOOK.teo,face:Math.PI/2});sc.npcs.push(n);sc.teoNpc=n}}

/* ============================== forays: setting out and coming home ============================== */
function startForay(){
  transition(()=>{const tw=T();tw.forays++;
    RUN={act:1,room:0,gold:0,shards:0,kills:0,bc:{},list:[],whet:false,stew:false,t:0,wild:true,zone:ZONE,wolfbane:tw.wolfbane>0};
    if(typeof SUPPLIES!=='undefined')SUPPLIES.begin();
    tw.wolfbane=0;save();
    newPlayer(0,0);computeStats();P.hp=P.maxHp;
    G.scene=buildWild();clearWorld();P.x=1200;P.y=2300;P.face=-Math.PI/2;G.cam.x=P.x;G.cam.y=P.y;
    sfx('door');banner('The Thornwood',night()?'The woods are restless tonight':'Follow the old road north',2.4);
    if(RUN.wolfbane)setTimeout(()=>ftext(P.x,P.y-60,'Wolfbane oil on your blade','#c8e890',14),900);
    if(tw.q1===0){tw.q1=1;save();setTimeout(()=>banner('Smoke on the West Road','Follow the old road north to the Hunter’s Lodge.',3),2600)}})}
function leaveForay(why){if(!RUN||!RUN.wild)return;endRun(false,why)}
// a foray ends with its own summary, and you come home through the west gate
const _endRun=endRun;
endRun=function(victory,why){const r=RUN;if(!r||!r.wild)return _endRun.apply(this,arguments);
  const fell=!/walked back|retreated|returned/i.test(why||'');r.act=0;RETURN_WEST=true;
  const res=_endRun.call(this,false,why);
  $('sumTitle').textContent=fell?'You fell':'Back from the Thornwood';
  const mins=Math.floor(r.t/60),secs=Math.floor(r.t%60),tw=T();
  const rows=[['Foes slain',r.kills],['Crowns carried home',Math.round(r.gold)],['Iron shards',r.shards],['Time in the woods',`${mins}:${String(secs).padStart(2,'0')}`],['The Briar’s Due',storyStep()]];
  $('sumTable').innerHTML='';for(const[k,v]of rows){const tr=document.createElement('tr');tr.innerHTML='<td></td><td></td>';tr.children[0].textContent=k;tr.children[1].textContent=v;$('sumTable').appendChild(tr)}
  return res};
const WEST={x:70,y:650};
const _ev=enterVillage;
enterVillage=function(at){const r=_ev.apply(this,arguments);
  if(RETURN_WEST||at==='west'){RETURN_WEST=false;P.x=WEST.x+50;P.y=WEST.y;P.face=0;G.cam.x=P.x;G.cam.y=P.y;G.scene.lock=true}
  teoAtHome();return r};
function fireMenu(id){const sc=G.scene,used=sc.fires[id];
  const opts=[];
  opts.push(used?{label:'You have already rested here on this foray.',disabled:true}:{label:typeof SUPPLIES!=='undefined'&&SUPPLIES.has('rations')?'Rest by the fire (heal fully)':'Rest by the fire (heal half your health)',fn:()=>{sc.fires[id]=true;healP(P.maxHp*(typeof SUPPLIES!=='undefined'&&SUPPLIES.has('rations')?1:0.5));sfx('drink')}});
  if(id==='trail')opts.push({label:'Walk back to Thornwick',fn:()=>leaveForay('You walked back to Thornwick with what you carried.')});
  for(const f of EXT.fireOpts)opts.push(...f(id));
  opts.push({label:'Move on'});
  dialog(id==='trail'?'Trailhead fire':'Lodge fire',id==='trail'?'The fire is low but warm. Thornwick is a short walk south.':'Wenna keeps this fire fed. Wolves keep their distance from it.',opts)}

/* ---------- the west gate in Thornwick ---------- */
const _bv=buildVillage;
buildVillage=function(){const sc=_bv.apply(this,arguments);
  sc.zones.push({x:50,y:612,w:46,h:76,kind:'twgate'});
  sc.props.push({y:-990,draw:()=>{cx.fillStyle='rgba(110,86,52,0.55)';cx.beginPath();cx.ellipse(95,652,60,26,0,0,TAU);cx.fill()}});
  sc.props.push({y:700,draw:drawWestGate});
  return sc};
function drawWestGate(){const open=unlocked(),x=64;
  if(UPDATE_ART.draw('tw_westgate',open?1:0,0,80,700,96)){UPDATE_ART.draw('tw_signs',1,0,136,610,42);if(P&&Math.hypot(P.x-90,P.y-650)<200)label(open?'The Thornwood':'The Thornwood (overgrown)',90,550);return}
  // two mossy posts and a fallen log for a lintel, seen from the village side
  for(const y of[606,700]){shadow(x,y+2,12,5);cx.fillStyle='#4a3424';cx.fillRect(x-8,y-56,16,56);cx.fillStyle='#5a7a3a';cx.fillRect(x-8,y-56,16,6)}
  cx.fillStyle='#5a3e26';cx.fillRect(x-12,602-64,24,108);cx.fillStyle='#6e4c2e';cx.fillRect(x-12,602-64,8,108);cx.fillStyle='#4a7a34';for(let i=0;i<6;i++)cx.fillRect(x-12+(i%2)*14,544+i*16,10,5);
  if(!open){cx.strokeStyle='#2e4a22';cx.lineWidth=4;for(let i=0;i<5;i++){cx.beginPath();cx.moveTo(x-6,612+i*16);cx.quadraticCurveTo(x+18,620+i*16,x-6,628+i*16);cx.stroke()}}
  // signpost
  shadow(118,600,8,3);cx.fillStyle='#4a3020';cx.fillRect(116,556,4,44);cx.fillStyle='#8a6a42';cx.beginPath();cx.moveTo(130,560);cx.lineTo(82,560);cx.lineTo(76,566);cx.lineTo(82,572);cx.lineTo(130,572);cx.fill();
  if(P&&Math.hypot(P.x-90,P.y-650)<200)label(open?'The Thornwood':'The Thornwood (overgrown)',90,520)}
function gateZone(sc){for(const z of sc.zones){if(z.kind!=='twgate'||!inRect(P,z)||sc.lock)continue;sc.lock=true;
  if(!unlocked()){dialog('The west road','Brambles have swallowed the old road west. Captain Hale won’t clear it until there’s a reason to go.'+(typeof MAIN_STORY!=='undefined'?'\n\nMain story: '+MAIN_STORY.hint()+'.':' Come back after your first expedition.'),[{label:'Step back'}]);return}
  const tw=T();dialog('The Thornwood',`The old road runs west into the Thornwood.${tw.q1===0?' Captain Hale mentioned smoke out there.':''} Falling or walking home ends the foray; you keep what you carry.`,
    [{label:'Set out into the Thornwood',fn:startForay},{label:'Not yet'}])}}

/* ============================== encounters ============================== */
const W_=(t,n)=>Array(n).fill(t);
const ENC=[
  {id:'road1',x:1200,y:1820,trig:230,spread:170,waves:()=>[['wolf','crawler','cutthroat'].concat(night()?['wolf']:[])]},
  {id:'road2',x:1200,y:1640,trig:250,spread:170,waves:()=>[['cutthroat','bowman','cutthroat']]},
  {id:'hollowPath',x:880,y:1150,trig:210,spread:130,waves:()=>[['wolf','wolf','crawler']]},
  // the bandits only gather at their camp (and on its path) once Brother Aldous has sent you there, and leave once it is broken
  {id:'campPath',x:1530,y:1150,trig:210,spread:130,waves:()=>[['cutthroat','bowman']],cond:()=>T().q2===1&&!T().camp},
  {id:'shrinePath',x:640,y:770,trig:210,spread:120,waves:()=>[['crawler','crawler','wolf']]},
  {id:'hollow',x:600,y:1000,trig:240,spread:180,waves:()=>[W_('wolf',night()?6:4),['alpha','wolf','wolf']]},
  {id:'camp',x:1850,y:1000,trig:280,spread:200,cond:()=>T().q2===1&&!T().camp,
    waves:()=>[['cutthroat','cutthroat','bowman'],['hbandit','cutthroat','bowman','bowman'],['hbandit','bowman','crawler',{type:'cutthroat',elite:true}]]},
  {id:'shrine',x:700,y:520,trig:240,special:'shrine',cond:()=>!T().shrine},
  {id:'glade',x:1300,y:230,trig:210,special:'glade',cond:()=>T().q4===1&&!T().briar},
];
function spotNear(x,y,spread){const sc=G.scene;for(let i=0;i<40;i++){const a=rnd(TAU),r=rnd(spread*0.35,spread),px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*0.8;
  if(pointInWalls(px,py)||pointInWalls(px-16,py)||pointInWalls(px+16,py))continue;if(P&&Math.hypot(px-P.x,py-P.y)<140)continue;return{x:px,y:py}}return{x,y}}
function spawnAt(enc,q,x,y){const o=typeof q==='string'?{type:q}:q;const p=x===undefined?spotNear(enc.x,enc.y,enc.spread||160):{x,y};const e=spawnEnemy(o.type,p.x,p.y,o);e.enc=enc.id;return e}
const alive=id=>enemies.filter(e=>!e.dead&&e.enc===id).length;
function startEnc(sc,enc){const st=sc.enc[enc.id]={wave:0,waves:enc.waves?enc.waves():[],t:0,done:false};
  if(enc.special==='shrine')return startShrine(sc,enc,st);
  if(enc.special==='glade')return startGlade(sc,enc,st);
  for(const q of st.waves[0])spawnAt(enc,q);
  if(enc.id==='camp'&&st.waves.length>1)banner('Bandit Camp','Hold out against three waves',2);
  if(enc.id==='hollow')sfx('wave')}
function tickEnc(sc,dt){
  for(const enc of ENC){const st=sc.enc[enc.id];
    if(!st){if((!enc.cond||enc.cond())&&Math.hypot(P.x-enc.x,P.y-enc.y)<enc.trig)startEnc(sc,enc);continue}
    if(st.done)continue;
    if(enc.special==='shrine'){tickShrine(sc,enc,st,dt);continue}
    if(enc.special==='glade'){tickGlade(sc,enc,st,dt);continue}
    if(alive(enc.id)>0){st.t=0;continue}
    st.t+=dt;if(st.t<1.1)continue;st.t=0;st.wave++;
    if(st.wave<st.waves.length){for(const q of st.waves[st.wave])spawnAt(enc,q);if(st.waves.length>1)banner(`Wave ${st.wave+1} of ${st.waves.length}`,'',1.4);continue}
    st.done=true;encCleared(sc,enc)}}
function encCleared(sc,enc){for(const p of picks)p.mag=true;sfx('win');const tw=T();
  if(enc.id==='camp'&&tw.q2===1&&!tw.camp){tw.camp=true;tw.letter=true;save();xp(120);
    UPDATE_ART.effect('tw_items',1840,1030,1.2,30,false,3,3);
    UPDATE_ART.effect('tw_items',1870,1040,1.2,24,false,4,4);
    banner('Teo’s satchel','Among the bandits’ loot: a satchel and an unsent letter. Take them to Mira.',3.4);return}
  banner(['hollow','camp'].includes(enc.id)?'Cleared':'The way is clear','',1.2)}

/* ---------- the Rootbound Shrine: three roots, then the Treant ---------- */
const ROOTS=[[620,480],[780,480],[700,630]];
function startShrine(sc,enc,st){st.phase='roots';for(const[x,y]of ROOTS){const e=spawnAt(enc,'root',x,y);e.ax=x;e.ay=y}
  spawnAt(enc,'crawler');spawnAt(enc,'crawler');banner('Rootbound Shrine','Break the three cursed roots',2.2)}
function tickShrine(sc,enc,st,dt){
  if(st.phase==='roots'&&!enemies.some(e=>!e.dead&&e.type==='root')){st.phase='treant';st.t=0;banner('The ground splits','The Rotwood Treant rises',2);shake(10);sfx('slam')}
  else if(st.phase==='treant'){st.t+=dt;if(st.t>1.4&&!st.spawned){st.spawned=true;spawnAt(enc,'treant',700,560)}
    if(st.spawned&&alive(enc.id)===0){st.done=true;st.phase='done';const tw=T();tw.shrine=true;save();xp(150);for(const p of picks)p.mag=true;sfx('win');
      banner('The shrine is cleansed',tw.q3===1?'Return to Brother Aldous at the lodge.':'The roots go still.',3)}}}

/* ---------- the Heart Glade: Teo, then Old Mother Briar ---------- */
let ALLY=null;
function startGlade(sc,enc,st){const tw=T();st.phase='intro';
  if(tw.teo===null&&sc.teoNpc){teoChoice(sc,enc,st);return}
  beginGladeFight(sc,enc,st)}
function teoChoice(sc,enc,st){const tw=T();
  dialog('Teo','Stay back! She’s in my head, she says you’ll take it from me. The cure. It’s growing, can’t you see? It’s beautiful.',[
    tw.letter?{label:'Read him Mira’s letter.',fn:()=>{tw.teo='spared';save();
      dialog('Teo','“Mira. I found the cure, or the cure found me. It’s in my hands now, green and growing. Don’t come looking.” …She kept my satchel? She still… It hurts. It was never a cure. Help me end her.',[{label:'Together, then.',fn:()=>beginGladeFight(sc,enc,st)}],'Mira’s brother')}}:null,
    {label:'Draw your sword.',fn:()=>{tw.teo='fought';save();dialog('Teo','Then she’ll have you too.',[{label:'…',fn:()=>beginGladeFight(sc,enc,st)}],'Mira’s brother')}},
  ].filter(Boolean),'Mira’s brother')}
function beginGladeFight(sc,enc,st){const tw=T();
  if(sc.teoNpc){sc.npcs=sc.npcs.filter(n=>n!==sc.teoNpc)}
  if(tw.teo==='spared'){ALLY=mkNpc({id:'teo_ally',name:'Teo',x:sc.teoNpc?sc.teoNpc.x:P.x-40,y:sc.teoNpc?sc.teoNpc.y:P.y,look:LOOK.teo,cdA:0});ALLY.ally=true;sc.npcs.push(ALLY);sc.teoNpc=null;
    st.phase='boss';st.t=0;banner('Old Mother Briar','Teo fights beside you',2.4)}
  else if(tw.teo==='fought'&&!tw.teoDown){const p=sc.teoNpc||{x:1300,y:300};sc.teoNpc=null;const e=spawnAt(enc,'teo',p.x,p.y);e.name='Teo, half-thorned';st.phase='teo';banner('Teo, half-thorned','',1.6)}
  else{st.phase='boss';st.t=0}}
function tickGlade(sc,enc,st,dt){const tw=T();
  if(st.phase==='teo'&&alive(enc.id)===0){tw.teoDown=true;save();st.phase='boss';st.t=0;banner('Teo falls','The glade shudders. Something old wakes.',2.4)}
  if(st.phase==='boss'){st.t+=dt;if(st.t>1.6&&!st.spawned){st.spawned=true;spawnAt(enc,'briar',1300,170);shake(12);sfx('slam')}}}
function briarSlain(e){const tw=T();if(tw.briar)return;tw.briar=true;tw.q4=2;save();xp(400);
  if(RUN)RUN.gold+=200;
  if(!tw.mail&&typeof GEAR!=='undefined'){tw.mail=true;const it={uid:'g'+(GEAR.D().n++),k:'a',b:'thorn',r:3,t:['briar','leech','stout'],title:'Briarheart Mail'};GEAR.add(it,true);
    setTimeout(()=>banner('Briarheart Mail','Heirloom armor, grown from the Briar’s heart. Open Equipment to wear it.',3.4),2600)}
  const sc=G.scene;
  setTimeout(()=>{if(tw.teo==='spared'){dialog('Teo','It’s quiet. For the first time in a year, it’s quiet in my head. I’m going home. Tell Mira… no. I’ll tell her myself.',[{label:'Go home, Teo.'}],'Mira’s brother');if(ALLY){sc.npcs=sc.npcs.filter(n=>n!==ALLY);ALLY=null}}
    else dialog('Heart Glade','Among the roots, where Teo fell, you find a battered flask with Mira’s stitching on its strap.',[{label:'Take it to Mira.'}])},3200)}

/* ============================== new foes ============================== */
const NEW={
  wolf:     {hp:26, spd:170,r:11,dmg:8, gold:2},
  cutthroat:{hp:34, spd:115,r:12,dmg:10,gold:4},
  bowman:   {hp:28, spd:80, r:12,dmg:9, gold:3},
  crawler:  {hp:56, spd:65, r:13,dmg:12,gold:2},
  hbandit:  {hp:95, spd:72, r:16,dmg:15,gold:6},
  alpha:    {hp:320,spd:160,r:17,dmg:16,gold:30},
  root:     {hp:180,spd:0,  r:20,dmg:0, gold:4},
  treant:   {hp:700,spd:52, r:26,dmg:25,gold:40},
  teo:      {hp:400,spd:145,r:14,dmg:17,gold:0},
  briar:    {hp:1150,spd:58,r:28,dmg:14,gold:150,boss:true,name:'Old Mother Briar',moves:[]},
};
Object.assign(EDEF,NEW);
const IS=t=>t in NEW;
const NAMES={alpha:'Wolf Alpha',treant:'Rotwood Treant',teo:'Teo, half-thorned'};
// rooted: you cannot walk or roll for a moment; striking breaks free faster. Rootwalker gear makes you immune
function hasTrait(t){if(typeof GEAR==='undefined')return false;return GEAR.worn('w').t.includes(t)||GEAR.worn('a').t.includes(t)}
function rootP(t){if(!P||P.dead||hasTrait('rootwalk')||typeof SUPPLIES!=='undefined'&&SUPPLIES.has('thornproof'))return;if(!(P.rooted>0))ftext(P.x,P.y-56,'Rooted!','#9ad05a',16);P.rooted=Math.max(P.rooted||0,t);P.rootMax=Math.max(P.rooted,P.rootMax||0)}
function spike(x,y,dmg,root,briar=false){G.scene.spikes.push({x,y,t:0.75,max:0.75,r:30,dmg,root,hit:false,life:1.1,briar})}
function fan(e,ang,n,spread,spd){if(e.type==='briar'||e.type==='rook')e.bossCastAt=G.time;
  for(let i=0;i<n;i++){const a=ang+(i-(n-1)/2)*spread;projs.push({x:e.x,y:e.y-20,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,r:7,dmg:e.dmg*0.8,from:'e',life:3,kind:'thorn',briar:e.type==='briar',bossFx:e.type==='rook'?'rook':undefined})}sfx('shoot')}
function thornRing(e,n,R,spd){const gap=rnd(TAU);for(let i=0;i<n;i++){const a=TAU*i/n;if(Math.abs(angDiff(a,gap))<0.5)continue;
  projs.push({x:e.x+Math.cos(a)*R,y:e.y-10+Math.sin(a)*R*0.8,vx:-Math.cos(a)*spd,vy:-Math.sin(a)*spd*0.8,r:7,dmg:e.dmg*0.8,from:'e',life:R/spd*1.05,kind:'thorn',briar:e.type==='briar'})}sfx('orb')}

function think(e,T_,d,dx,dy,ang,reach,dt){
  switch(e.type){
  case'wolf':case'alpha':{const big=e.type==='alpha';
    if(e.state==='move'){e.cd-=dt;e.face=ang;
      if(d>150)step(e,dx/d,dy/d,e.spd,dt);else step(e,-dy/d*e.side*0.9+dx/d*0.15,dx/d*e.side*0.9+dy/d*0.15,e.spd*0.8,dt);
      if(e.hw)e.side*=-1;
      if(big){e.howl=(e.howl??6)-dt;if(e.howl<=0){e.state='howl';e.t=0.8;e.howl=9;return}}
      if(e.cd<=0&&d<200){e.state='wind';e.t=big?0.45:0.35;e.ca=ang}}
    else if(e.state==='wind'){e.t-=dt;if(e.t>0.12)e.ca=ang;e.face=e.ca;if(e.t<=0){e.state='lunge';e.t=0.28;e.done=false}}
    else if(e.state==='lunge'){e.t-=dt;step(e,Math.cos(e.ca),Math.sin(e.ca),big?520:470,dt);if(!e.done&&d<reach+8){e.done=true;hitTarget(e,T_,e.dmg)}if(e.t<=0||e.hw){e.state='rec';e.t=0.45;e.cd=rnd(1.3,2.1)}}
    else if(e.state==='howl'){e.t-=dt;if(e.t<=0){UPDATE_ART.effect('tw_howl',e.x,e.y-24,.6,150);e.state='move';const n=enemies.filter(o=>!o.dead&&o.type==='wolf'&&o.enc===e.enc).length;
      if(n<5){for(let i=0;i<2;i++){const p=spotNear(e.x,e.y,140);const w=spawnEnemy('wolf',p.x,p.y);w.enc=e.enc}}burst(e.x,e.y-20,'#c8c0a8',16,200);shake(4);sfx('wave')}}
    else{e.t-=dt;step(e,-dx/d,-dy/d,e.spd*0.4,dt);if(e.t<=0)e.state='move'}break}
  case'cutthroat':case'teo':{const duel=e.type==='teo';
    e.dcd=(e.dcd||0)-dt;
    if(P&&P.atkT>0&&d<110&&e.dcd<=0&&e.state!=='slash'){e.dcd=duel?0.85:1.6;const s=Math.random()<0.5?-1:1;e.kx+=-dy/d*s*420;e.ky+=dx/d*s*420;burst(e.x,e.y,'rgba(200,190,170,0.6)',6,120)}
    if(e.state==='move'){e.cd-=dt;e.face=ang;e.kc=(e.kc??(duel?2.8:0))-dt;
      if(duel){if(d>reach+16)step(e,dx/d,dy/d,e.spd,dt);else step(e,-dy/d*e.side,dx/d*e.side,e.spd*0.5,dt);
        if(e.kc<=0&&d>120){e.kc=4.5;e.state='throw';e.t=0.36}else if(e.cd<=0&&d<reach+30){e.state='slash';e.t=0.27;e.combo=(e.combo||0)+1}}
      else{if(d<reach+16&&e.cd<=0){e.state='slash';e.t=0.3}
        else{if(d>230)step(e,dx/d,dy/d,e.spd,dt);else if(d<140)step(e,-dx/d,-dy/d,e.spd,dt);else step(e,-dy/d*e.side,dx/d*e.side,e.spd*0.6,dt);
          if(e.hw)e.side*=-1;if(e.cd<=0&&d<380){e.state='throw';e.t=0.45}}}}
    else if(e.state==='throw'){e.face=ang;e.t-=dt;if(e.t<=0){fan(e,ang,duel?3:1,0.18,380);for(const p of projs.slice(-(duel?3:1)))p.kind='knife';e.state='move';e.cd=duel?rnd(1.1,1.5):rnd(1.6,2.4)}}
    else if(e.state==='slash'){e.face=ang;e.t-=dt;if(e.t<=0){if(d<reach+34)hitTarget(e,T_,e.dmg);e.kx+=Math.cos(ang)*160;e.ky+=Math.sin(ang)*160;
      if(duel&&e.combo%2===1){e.t=0.22;e.combo++;return}e.state='rec';e.t=duel?0.36:0.5;e.cd=duel?0.8:1.3}}
    else{e.t-=dt;if(e.t<=0)e.state='move'}break}
  case'bowman':
    if(e.state==='move'){e.face=ang;e.cd-=dt;if(d>320)step(e,dx/d,dy/d,e.spd,dt);else if(d<190)step(e,-dx/d,-dy/d,e.spd,dt);else step(e,-dy/d*e.side,dx/d*e.side,e.spd*0.6,dt);
      if(e.hw)e.side*=-1;if(e.cd<=0&&d<460){e.state='wind';e.t=0.6}}
    else if(e.state==='wind'){e.face=ang;e.t-=dt;if(e.t<=0){e.state='move';e.cd=rnd(1.8,2.6);projs.push({x:e.x+Math.cos(ang)*14,y:e.y-14+Math.sin(ang)*14,vx:Math.cos(ang)*330,vy:Math.sin(ang)*330,r:5,dmg:e.dmg,from:'e',life:2,kind:'arrow',sourceType:e.type});sfx('shoot')}}
    break;
  case'crawler':
    if(e.state==='move'){e.face=ang;e.cd-=dt;if(d>reach+10)step(e,dx/d,dy/d,e.spd,dt);if(e.hw)step(e,-dy/d*e.side,dx/d*e.side,e.spd,dt);if(d<reach+18&&e.cd<=0){e.state='wind';e.t=0.44}}
    else if(e.state==='wind'){e.t-=dt;if(e.t<=0){e.state='rec';e.t=0.6;e.cd=1.4;if(d<reach+30){const hp=P.hp;hitTarget(e,T_,e.dmg);if(P.hp<hp)rootP(1.15)}}}   // only a bite that lands roots you
    else{e.t-=dt;if(e.t<=0)e.state='move'}break;
  case'hbandit':{if(!e.enr&&e.hp<e.maxHp*0.4){e.enr=true;ftext(e.x,e.y-e.r-30,'Enraged','#ff6a4a',14);burst(e.x,e.y-20,'#ff6a4a',12,180)}
    const sp=e.enr?1.6:1;
    if(e.state==='move'){e.face=ang;e.cd-=dt*sp;if(d>reach+12)step(e,dx/d,dy/d,e.spd*sp,dt);if(e.hw)step(e,-dy/d*e.side,dx/d*e.side,e.spd*sp,dt);if(d<reach+22&&e.cd<=0){e.state='wind';e.t=e.enr?0.35:0.55}}
    else if(e.state==='wind'){e.t-=dt;if(e.t<=0){e.state='rec';e.t=0.6/sp;e.cd=1.2;e.kx+=Math.cos(e.face)*220;e.ky+=Math.sin(e.face)*220;if(d<reach+36&&Math.abs(angDiff(e.face,ang))<1.3)hitTarget(e,T_,e.dmg)}}
    else{e.t-=dt;if(e.t<=0)e.state='move'}break}
  case'root':
    e.x=e.ax??e.x;e.y=e.ay??e.y;e.kx=e.ky=0;e.face=Math.PI/2;e.cd-=dt;
    if(e.cd<=0){e.cd=rnd(4.8,6);if(enemies.filter(o=>!o.dead&&o.type==='crawler'&&o.enc===e.enc).length<4){const p=spotNear(e.x,e.y+20,70);const c=spawnEnemy('crawler',p.x,p.y);c.enc=e.enc;burst(e.x,e.y-10,'#5ad04a',10,140)}}
    return 'still';
  case'treant':
    if(e.state==='move'){e.face=ang;e.cd-=dt;if(d>reach+20)step(e,dx/d,dy/d,e.spd,dt);
      if(e.cd<=0){if(d<160){e.state='slam';e.t=0.8}else if(d<460){e.state='spikes';e.t=0.72}}}
    else if(e.state==='slam'){e.t-=dt;if(e.t<=0){const R=120;sfx('slam');shake(9);parts.push({x:e.x,y:e.y,type:'ring',r:R,life:0.35,max:0.35,col:'#9ad05a'});
      for(let i=0;i<20;i++){const a=rnd(TAU);part(e.x+Math.cos(a)*rnd(R),e.y+Math.sin(a)*rnd(R)*0.6,{vy:-rnd(40,110),col:'rgba(120,100,60,0.7)',size:5,life:0.6})}
      if(Math.hypot(P.x-e.x,P.y-e.y)<R+P.r&&P.inv<=0){hitTarget(e,T_,e.dmg*1.3);rootP(0.8)}e.state='rec';e.t=0.85;e.cd=1.9}}
    else if(e.state==='spikes'){e.t-=dt;if(e.t<=0){spike(P.x,P.y,e.dmg,true);for(let i=0;i<2;i++)spike(P.x+rnd(-70,70),P.y+rnd(-50,50),e.dmg,false);e.state='rec';e.t=0.55;e.cd=2.1}}
    else{e.t-=dt;if(e.t<=0)e.state='move'}break;
  case'briar':{
    if(e.state==='move'){e.face=ang;e.cd-=dt;if(d>240)step(e,dx/d,dy/d,e.spd,dt);
      if(e.cd<=0){const opts=['spikes','volley','ring','summon','rootall','volley'];let mv=opts[(e.mi=(e.mi||0)+1)%opts.length];
        if(mv==='summon'&&enemies.filter(o=>!o.dead&&o.type==='wolf').length>=4)mv='spikes';
        e.mv=mv;e.state='wind';e.t={volley:0.7,spikes:0.8,ring:0.9,summon:0.8,rootall:1.1}[mv];e.windTotal=e.t;e.shots=2}}
    else if(e.state==='wind'){e.t-=dt;e.face=ang;if(e.t<=0){
      if(e.mv==='volley'){fan(e,ang,5,0.2,250);e.shots--;if(e.shots>0){e.t=0.45;return}}
      else if(e.mv==='spikes'){for(let i=0;i<3;i++)spike(P.x+(i?rnd(-80,80):0),P.y+(i?rnd(-60,60):0),e.dmg,true,true)}
      else if(e.mv==='ring')thornRing(e,20,230,125);
      else if(e.mv==='summon'){for(let i=0;i<2;i++){const p=spotNear(e.x,e.y+40,150);const w=spawnEnemy('wolf',p.x,p.y);w.enc=e.enc}burst(e.x,e.y-20,'#9ad05a',20,220);sfx('wave')}
      else if(e.mv==='rootall'){shake(6);parts.push({x:P.x,y:P.y,type:'ring',r:70,life:0.4,max:0.4,col:'#9ad05a'});if(P.dodgeT<=0){rootP(2.0);if(P.rooted>0)P.briarRoot=true}}
      e.state='rec';e.t=.8}}
    else{e.t-=dt;if(e.t<=0){e.state='move';e.cd=1.25}}
    return 'boss'}
  }}

const _ue=updateEnemy;
updateEnemy=function(e,dt){
  if(!IS(e.type))return _ue.apply(this,arguments);
  e.anim+=dt;e.flash-=dt;e.aggro-=dt;e.moving=false;
  if(e.burn>0){e.burn-=dt;e.burnT-=dt;if(e.burnT<=0){e.burnT=0.45;part(e.x,e.y-e.r,{vy:-60,col:'#ff8a3a',size:3,life:0.4});hurtEnemy(e,2+P.st.dmg*0.12*P.st.burn,0,0,true);if(e.dead)return}}
  if(e.stun>0&&!e.boss&&e.type!=='root'){e.stun-=dt;e.x+=e.kx*dt;e.y+=e.ky*dt;const kd=Math.max(0,1-dt*9);e.kx*=kd;e.ky*=kd;collideRects(e,G.scene.walls);return}
  if(!e.boss&&e.type!=='root'){e.x+=e.kx*dt;e.y+=e.ky*dt}const kd=Math.max(0,1-dt*9);e.kx*=kd;e.ky*=kd;
  if(e.state==='spawn'){e.t-=dt;if(e.t<=0)e.state='move';if(e.type!=='root')collideRects(e,G.scene.walls);return}
  const T_=P,dx=T_.x-e.x,dy=T_.y-e.y,d=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx),reach=e.r+(T_.r||13);
  const r=think(e,T_,d,dx,dy,ang,reach,dt);if(e.dead)return;
  if(r!=='still')collideRects(e,G.scene.walls);
  e.x=clamp(e.x,20,G.scene.w-20);e.y=clamp(e.y,30,G.scene.h-20)};

// Wolfbane oil, bought from Wenna, bites deeper into the Thornwood's creatures
const _he=hurtEnemy;
hurtEnemy=function(e,dmg,ang,kb,quiet){if(e&&!e.dead&&IS(e.type)&&RUN&&RUN.wolfbane)dmg*=1.25;
  if(e&&e.type==='root')kb=0;return _he.call(this,e,dmg,ang,kb,quiet)};
const _ke=killEnemy;
killEnemy=function(e,silent){const was=e&&e.dead;const r=_ke.apply(this,arguments);
  if(!was&&e&&!silent&&RUN&&RUN.wild){const tw=T();
    if(e.type==='root'&&UPDATE_ART.has('cursed_root')){const at=G.time,sc=G.scene,prop={y:e.y,draw:()=>{if(G.time-at>.65){sc.props=sc.props.filter(p=>p!==prop);return}UPDATE_ART.draw('cursed_root',4,0,e.x,e.y,44)}};sc.props.push(prop)}
    // the Pack Breaker trophy now needs the Mutated Wolf Alpha (js/mutated_alpha.js), which counts these kills
    if(e.type==='alpha'&&!e.mutated){if(!tw.alpha){tw.alpha=true;save();if(typeof RELICS!=='undefined')RELICS.drop('fang',e.x,e.y)}}
    if(e.type==='briar')briarSlain(e);
    if(e.type==='teo')ftext(e.x,e.y-50,'Teo falls','#e8c0a0',16)}
  return r};

/* ---------- drawing the new foes with the art the game already has ---------- */
// sheet: an existing enemy sprite sheet, recoloured. human: the game's own pixel characters
const SKIN={
  wolf:   {sheet:'ghoul',cw:64,ch:64,scale:0.62,tint:'#6e6a58',a:0.55},
  crawler:{sheet:'ghoul',cw:64,ch:64,scale:0.7,tint:'#2f5a2a',a:0.6},
  alpha:  {sheet:'ghoul',cw:64,ch:64,scale:0.95,tint:'#a8a090',a:0.5},
  treant: {sheet:'brute',cw:128,ch:160,scale:0.68,tint:'#3e5a26',a:0.6},
  briar:  {sheet:'boss_hexmother',cw:96,ch:128,scale:1.15,tint:'#2e6a30',a:0.55},
  cutthroat:{human:{body:'#2e2a2e',skin:'#c89a78',hairStyle:'hood',hair:'#3a3236',trim:'#7a2a22',legs:'#26222a',eye:'#e8c060'},scale:1.15},
  bowman: {human:{body:'#4a4a32',skin:'#d0a07a',hat:'#5a4a2a',hair:'#3a2a1a',trim:'#6a5a3a',legs:'#2e2a22'},scale:1.15},
  hbandit:{human:{body:'#3a3022',skin:'#7a9a5a',hair:'#2a3a1a',hairStyle:'bald',trim:'#4a7a2a',arm:'#7a9a5a',legs:'#2a2620',eye:'#b8f060'},scale:1.4},
  teo:    {human:LOOK.teo,scale:1.25},
};
// Match visible body height across regular foes; the alpha keeps a larger silhouette.
const GENERATED_SKIN={wolf:['thorn_wolf',1.15],alpha:['wolf_alpha',.8],crawler:['bramble_crawler',.7],cutthroat:['bandit_cutthroat',.9],bowman:['bandit_bowman',.7],hbandit:['hollow_bandit',.68],root:['cursed_root',.7],treant:['rotwood_treant',.68],teo:['teo_thorned',1.05],briar:['boss_briar',.9]};
function generatedEnemy(e,fl,moving,wind){const data=GENERATED_SKIN[e.type];if(!data||!UPDATE_ART.has(data[0]))return false;const[name,scale]=data,[cw,ch]=UPDATE_ART.sizes[name],dir=heroDir(e.face);
  const phase=duration=>Math.min(2,Math.max(0,Math.floor((1-e.t/duration)*3)));
  let row=dir,col=wind?2:moving?Math.floor(e.anim*6)%2:0;
  if(e.type==='root'){row=0;col=Math.floor(G.time*5)%4}
  else if(e.type==='hbandit'&&e.enr)row+=4;
  else if(dir===0){
    if(e.type==='wolf'&&e.state==='lunge'){row=4;col=phase(.28)}
    else if(e.type==='alpha'&&e.state==='howl'){row=4;col=Math.min(1,phase(.8))}
    else if(e.type==='crawler'&&e.state==='rec'){row=4;col=phase(.7)}
    else if(['cutthroat','teo'].includes(e.type)&&e.state==='throw'){row=4;col=phase(e.type==='teo'?.5:.45)}
    else if(e.type==='bowman'&&e.state==='wind'){row=4;col=phase(.6)}
    else if(e.type==='treant'&&['slam','spikes'].includes(e.state)){row=e.state==='slam'?4:5;col=phase(e.state==='slam'?.9:.8)}
    else if(e.type==='briar'&&e.state==='wind'){row=4;col={volley:0,ring:1,summon:2}[e.mv]??0;if(e.mv==='rootall'){row=5;col=phase(1.1)}}
  }
  UPDATE_ART.draw(name,col,row,e.x,e.y,cw*scale,cx,false,false,fl);return true}
function drawRoot(e,fl){const x=e.x,y=e.y,p=Math.sin(G.time*3+e.id)*0.5+0.5;shadow(x,y+2,24,8,0.4);
  cx.globalCompositeOperation='lighter';glow(x,y-24,46,'#5ad04a',0.2+p*0.15);cx.globalCompositeOperation='source-over';
  for(let i=0;i<4;i++){const a=-Math.PI/2+(i-1.5)*0.45,len=34+i%2*10;cx.strokeStyle=fl?'#fff':i%2?'#3a2a1a':'#4a3420';cx.lineWidth=9-i;cx.lineCap='round';
    cx.beginPath();cx.moveTo(x+(i-1.5)*6,y);cx.quadraticCurveTo(x+Math.cos(a)*len*0.6+Math.sin(G.time*2+i)*3,y+Math.sin(a)*len*0.5,x+Math.cos(a)*len,y+Math.sin(a)*len);cx.stroke()}
  cx.lineCap='butt';cx.fillStyle=fl?'#fff':`rgba(140,240,100,${0.6+p*0.4})`;for(let i=0;i<5;i++)cx.fillRect(x-14+i*7,y-18-(i%2)*10,3,3)}
const _de=drawEnemy;
drawEnemy=function(e){
  if(!IS(e.type))return _de.apply(this,arguments);
  const sp=e.state==='spawn',k=sp?clamp(1-e.t/(e.boss?1.4:0.8),0,1):1,fl=e.flash>0,mv=e.moving||e.state==='lunge';
  const wind=['wind','slam','spikes','howl','throw'].includes(e.state)||(e.type==='crawler'&&e.state==='wind');
  const x=e.x+(wind?Math.round(Math.sin(G.time*60))*2:0),y=e.y;
  cx.save();cx.globalAlpha=sp?k*0.9:1;
  if(e.elite)glow(x,y-e.r,e.r*3,'#ffcf40',0.3);
  if((e.type==='hbandit'&&e.enr)||e.type==='teo'){cx.globalCompositeOperation='lighter';glow(x,y-20,40,e.type==='teo'?'#5ad04a':'#ff4a2a',0.25);cx.globalCompositeOperation='source-over'}
  const s=SKIN[e.type];
  if(generatedEnemy(e,fl,mv,wind)){}
  else if(e.type==='root')drawRoot(e,fl);
  else if(s&&s.sheet){const im=fl&&GAME_ART_WHITE[s.sheet]?GAME_ART_WHITE[s.sheet]:tinted(s.sheet,s.tint,s.a);
    if(im){shadow(e.x,e.y+1,e.r,e.r*0.4);artCell(im,wind?2:mv?Math.floor(e.anim*6)%2:0,heroDir(e.face),s.cw,s.ch,x,e.type==='crawler'?y+4:y,s.scale)}
    else{shadow(x,y+1,e.r,e.r*0.4);cx.fillStyle=fl?'#fff':s.tint;cx.beginPath();cx.ellipse(x,y-e.r,e.r,e.r*0.9,0,0,TAU);cx.fill()}
    if(e.type==='briar'){cx.globalCompositeOperation='lighter';glow(x,y-90,60,'#8a2a3a',0.25+Math.sin(G.time*3)*0.08);cx.globalCompositeOperation='source-over';
    }}
  else if(s&&s.human){human(x,y,Object.assign({},s.human,{face:e.face,moving:mv,walk:e.anim*8,flash:e.flash,scale:s.scale,eye:wind?'#ff4a2a':s.human.eye}));
    if(e.type==='bowman'){cx.strokeStyle='#6a4a2a';cx.lineWidth=2;cx.beginPath();cx.arc(x+Math.cos(e.face)*10,y-22,10,e.face-1.2,e.face+1.2);cx.stroke()}
    else{const hx=x+Math.cos(e.face)*12,hy=y-20+Math.sin(e.face)*6;cx.strokeStyle='#d8dce4';cx.lineWidth=2;cx.beginPath();cx.moveTo(hx,hy);cx.lineTo(hx+Math.cos(e.face)*(e.type==='hbandit'?16:10),hy+Math.sin(e.face)*(e.type==='hbandit'?10:6));cx.stroke()}}
  cx.restore();
  if(!e.boss&&e.hp<e.maxHp&&!sp){const w=Math.round(e.r*2.2/2)*2;cx.fillStyle='rgba(0,0,0,0.7)';cx.fillRect(Math.round(e.x/2)*2-w/2,e.y+6,w,4);cx.fillStyle=e.elite||NAMES[e.type]?'#ffcf40':'#d84a4a';cx.fillRect(Math.round(e.x/2)*2-w/2,e.y+6,Math.round(w*Math.max(0,e.hp/e.maxHp)/2)*2,4)}
  if(NAMES[e.type]&&!sp){const a=GENERATED_SKIN[e.type],h=a&&UPDATE_ART.has(a[0])?UPDATE_ART.sizes[a[0]][1]*a[1]+10:e.r*2+(e.type==='treant'?70:44);label(NAMES[e.type],e.x,e.y-h,'#f0c060',true)}
  if(e.burn>0&&Math.random()<0.3)part(e.x+rnd(-e.r,e.r),e.y-rnd(0,e.r*2),{vy:-50,col:'#ff8a3a',size:3,life:0.35})};
const _dpj=drawProj;
drawProj=function(p){
  if((p.kind==='knife'||p.kind==='thorn')&&UPDATE_ART.has('tw_projectiles')){const a=Math.atan2(p.vy,p.vx),col=((Math.round(a/(Math.PI/2))%4)+4)%4;cx.save();cx.translate(p.x,p.y);cx.rotate(a-col*Math.PI/2);UPDATE_ART.draw('tw_projectiles',col,p.kind==='thorn'?1:0,0,0,22,cx,false,true);cx.restore();return}
  if(p.kind==='knife'){const a=Math.atan2(p.vy,p.vx);cx.strokeStyle='#e8ecf2';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(p.x-Math.cos(a)*9,p.y-Math.sin(a)*9);cx.lineTo(p.x+Math.cos(a)*3,p.y+Math.sin(a)*3);cx.stroke();cx.fillStyle='#5a3a22';cx.fillRect(p.x-Math.cos(a)*11-1,p.y-Math.sin(a)*11-1,3,3);return}
  if(p.kind==='thorn'){const a=Math.atan2(p.vy,p.vx);glow(p.x,p.y,16,'#7ae05a',0.35);cx.fillStyle='#2e4a1e';cx.beginPath();cx.moveTo(p.x+Math.cos(a)*10,p.y+Math.sin(a)*10);cx.lineTo(p.x+Math.cos(a+2.5)*6,p.y+Math.sin(a+2.5)*6);cx.lineTo(p.x+Math.cos(a-2.5)*6,p.y+Math.sin(a-2.5)*6);cx.closePath();cx.fill();cx.fillStyle='#c8f090';cx.fillRect(p.x-1,p.y-1,2,2);return}
  return _dpj.apply(this,arguments)};
function drawSpikes(){const sc=G.scene;if(!sc.spikes)return;for(const s of sc.spikes){
  if(s.t>0)continue;
  cx.save();cx.globalAlpha=Math.min(1,s.life*4);
  const refreshed=s.briar&&BOSS_SPRITES.briarEffect(1,clamp(Math.floor((1.1-s.life)*7),0,3),s.x,s.y+2,73);
  if(!refreshed)UPDATE_ART.draw('tw_spikes',s.life>.65?2:3,0,s.x,s.y+2,64);
  cx.restore()}}

/* ---------- rooted: you can still swing; each swing loosens the roots ---------- */
const _up=updatePlayer;
updatePlayer=function(dt){if(!(P&&P.rooted>0))return _up.apply(this,arguments);
  P.rooted-=dt;const K=['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],saved=K.map(k=>keys[k]),jx=IN.jx,jy=IN.jy,dodge=IN.press.dodge,before=P.atkT;
  for(const k of K)keys[k]=false;IN.jx=IN.jy=0;IN.press.dodge=false;
  const r=_up.apply(this,arguments);
  K.forEach((k,i)=>keys[k]=saved[i]);IN.jx=jx;IN.jy=jy;IN.press.dodge=dodge;
  if(P.atkT>before+0.01){P.rooted-=0.45;burst(P.x,P.y,'#7ab05a',4,90)}
  P.vx=P.vy=0;if(P.rooted<=0){P.rooted=0;delete P.briarRoot;UPDATE_ART.effect('tw_rooted',P.x,P.y-10,.25,52,false,3)}return r};
const _dpl=drawPlayer;
drawPlayer=function(){_dpl.apply(this,arguments);UPDATE_ART.drawEffects();
  if(P&&RUN?.wolfbane&&P.atkT>0){const a=P.swingAng;cx.save();cx.translate(P.x+Math.cos(a)*28,P.y-22+Math.sin(a)*18);cx.rotate(a+Math.PI/4);UPDATE_ART.draw('tw_wolfbane',Math.floor(G.time*12)%4,0,0,0,22,cx,false,true);cx.restore()}
  if(!(P&&P.rooted>0))return;
  if(P.briarRoot&&BOSS_SPRITES.briarEffect(2,P.rooted<.25?3:clamp(Math.floor((2-P.rooted)*7),0,2),P.x,P.y,68))return;
  if(UPDATE_ART.draw('tw_rooted',Math.min(2,Math.floor(G.time*6)%3),0,P.x,P.y-10,52,cx,false,true))return;const k=Math.min(1,P.rooted/(P.rootMax||1));
  cx.strokeStyle='#3a6a2a';cx.lineWidth=3;for(let i=0;i<5;i++){const a=i/5*TAU+G.time;cx.beginPath();cx.moveTo(P.x+Math.cos(a)*14,P.y+Math.sin(a)*5);cx.quadraticCurveTo(P.x+Math.cos(a)*6,P.y-10*k,P.x+Math.cos(a+0.6)*4,P.y-18*k);cx.stroke()}};

/* ============================== each frame in the woods ============================== */
const _upd=update;
update=function(dt){_upd.apply(this,arguments);if(!G.started||G.modal||!P)return;const sc=G.scene;if(!sc)return;
  if(sc.type==='village'){gateZone(sc);return}
  if(sc.type!=='wild')return;
  // leaving by the south road
  for(const z of sc.zones){if(z.kind==='twexit'&&inRect(P,z)&&!sc.lock){sc.lock=true;leaveForay('You walked back to Thornwick with what you carried.')}}
  // naming each area the first time you reach it on a foray
  for(const c of CLEAR){if(!sc.seen.has(c.id)&&Math.hypot(P.x-c.x,P.y-c.y)<c.r*0.8){sc.seen.add(c.id);
    const sub=c.id==='shrine'&&T().shrine?'The roots are still':c.id==='glade'&&T().briar?'The great tree sleeps':c.sub;banner(c.name,sub,1.8);
    if(c.id==='lodge'&&T().q1===1)setTimeout(()=>ftext(1130,1270,'Speak to the trapper','#ffe08a',15),600)}}
  // the thorn wall's hint, and opening it if the quest starts while you are here
  if(sc.gateWall){if(gladeOpen())openGladeWall(sc);else if(Math.hypot(P.x-1300,P.y-520)<120&&(!sc.hintT||G.time-sc.hintT>6)){sc.hintT=G.time;const tw=T();ftext(1300,470,'A wall of living thorns bars the way','#c8e890',14);
    setTimeout(()=>ftext(1300,492,tw.q3===2&&tw.q2===2?'Ask Brother Aldous at the lodge to part it':'Brother Aldous may know how to part it','#eadfc6',12),700)}}
  tickEnc(sc,dt);
  // ground spikes
  for(const s of sc.spikes){if(s.t>0){s.t-=dt;if(s.t<=0){burst(s.x,s.y-10,'#6a8a3a',10,160);if(!P.dead&&Math.hypot(P.x-s.x,P.y-s.y)<s.r+P.r&&P.inv<=0){hurtPlayer(s.dmg,null);if(s.root)rootP(0.9)}}}else s.life-=dt}
  sc.spikes=sc.spikes.filter(s=>s.t>0||s.life>0);
  // Teo fighting beside you
  if(ALLY&&sc.npcs.includes(ALLY)){const a=ALLY;a.cdA-=dt;const t=nearestEnemy(a.x,a.y,280);let tx=P.x-40,ty=P.y+12;if(t){tx=t.x;ty=t.y}
    const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);const ox=a.x,oy=a.y;if(d>(t?t.r+26:40)){a.x+=dx/d*150*dt;a.y+=dy/d*150*dt;a.face=Math.atan2(dy,dx)}
    collideRects(a,sc.walls);const moved=Math.hypot(a.x-ox,a.y-oy);a.moving=moved>dt*2;a.walk+=moved*Math.PI/12;
    if(t&&Math.hypot(t.x-a.x,t.y-a.y)<t.r+44&&a.cdA<=0){a.cdA=0.9;a.face=Math.atan2(t.y-a.y,t.x-a.x);hurtEnemy(t,8+P.st.dmg*0.45,a.face,120,true);burst(t.x,t.y-t.r,'#d84a4a',5,140);sfx('hit')}
    if(Math.hypot(P.x-a.x,P.y-a.y)>520){a.x=P.x-30;a.y=P.y+10}}};

/* ---------- forest light: dusk under the canopy, darker at night, fireflies ---------- */
const FC=document.createElement('canvas'),fg=FC.getContext('2d');
const FLIES=[];for(let i=0;i<40;i++)FLIES.push({x:rnd(MW),y:rnd(MH),a:rnd(TAU),s:rnd(0.5,1.5)});
function forestLight(){const sc=G.scene;if(!sc||sc.type!=='wild')return;const n=night(),darkness=typeof SUPPLIES!=='undefined'&&SUPPLIES.has('glowcap')?Math.min(.3,VILLAGE_LIFE.dark()):VILLAGE_LIFE.dark();
  if(FC.width!==Math.ceil(W)||FC.height!==Math.ceil(H)){FC.width=Math.ceil(W);FC.height=Math.ceil(H)}
  fg.globalCompositeOperation='source-over';fg.clearRect(0,0,FC.width,FC.height);fg.fillStyle=`rgba(${Math.round(8-4*darkness)},${Math.round(20-10*darkness)},${Math.round(12+10*darkness)},${(.28+.34*darkness)*EXT.dim()})`;fg.fillRect(0,0,FC.width,FC.height);
  fg.globalCompositeOperation='destination-out';
  const hole=(wx,wy,r,a)=>{const q=w2s(wx,wy),R=r*S,g=fg.createRadialGradient(q.x,q.y,0,q.x,q.y,R);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');fg.fillStyle=g;fg.fillRect(q.x-R,q.y-R,R*2,R*2)};
  hole(P.x,P.y-16,220-70*darkness,0.85);for(const[x,y]of[[1120,2190],[1200,1330],[1850,1010],...EXT.lights])hole(x,y-20,170,0.9);if(T().shrine)hole(700,500,160,0.6);
  fg.globalCompositeOperation='source-over';cx.drawImage(FC,0,0,W,H);
  if(n||true){cx.globalCompositeOperation='lighter';for(const f of FLIES){f.a+=0.02*f.s;f.x+=Math.cos(f.a)*0.4;f.y+=Math.sin(f.a*1.3)*0.3;const q=w2s(f.x,f.y);if(q.x<-10||q.y<-10||q.x>W+10||q.y>H+10)continue;
    const on=0.5+0.5*Math.sin(G.time*3*f.s+f.a*5);cx.fillStyle=`rgba(220,255,140,${(.35+.45*darkness)*on})`;cx.fillRect(q.x,q.y,2.5,2.5)}cx.globalCompositeOperation='source-over'}}
const _hud=drawHUD;drawHUD=function(){forestLight();return _hud.apply(this,arguments)};

/* ============================== characters: what they know and say ============================== */
NPC_IDS['Wenna the Trapper']='wenna';NPC_IDS['Brother Aldous']='aldous';NPC_IDS['Teo']='teo';
NPC_KB.wenna={name:'Wenna the Trapper',title:'Trapper of the Thornwood',where:'at the Hunter’s Lodge in the Thornwood',
  persona:'Gruff, practical trapper who has lived in the Thornwood for years. Lost her partner to the wolves when the curse reached the woods.',
  voice:{greet:['Lower the sword. It’s just me.','You again. Good. Fewer wolves when you’re about.','Fire’s warm. Sit if you’re sitting.'],unknown:['Couldn’t tell you. I know snares and wolves.','Ask the priest. He reads.'],bye:['Mind the road.','Keep your back to a tree.']},
  facts:[
    {keys:['who are you','yourself','trapper','about you','wenna'],text:'Wenna. I trap the Thornwood, or I did, before the wolves came back wrong. Now I mostly keep this fire lit so they remember fear.'},
    {keys:['wolves','wolf','pack','howl'],text:'They used to be wolves. Now they’re thorn and hunger with wolf skins on. They circle, then lunge. Roll when one stops circling.'},
    {keys:['alpha','pack leader','hollow'],text:S=>S.tw&&S.tw.alpha?'You put down the Alpha. The hollow’s quieter. I heard it from here.':'There’s a big one in Wolf Hollow, west of here. When it howls, more come. Kill it first if you can.'},
    {keys:['bandits','bandit','camp','teo'],text:S=>S.tw&&S.tw.camp?'The camp’s broken. Whatever’s left of them went north, toward the glade.':'Bandits took the old camp east of here. One of them’s young, shouts for his sister at night. Says she sells draughts in Thornwick.'},
    {keys:['crawler','crawlers','root','rooted'],text:'Bramble crawlers bite and hold you fast. Keep swinging; the roots let go quicker if you fight them.'},
    {keys:['shrine','roots','aldous','priest'],text:'The old shrine north-west is where it started. The pilgrim says three roots are feeding the wood. Talk to him.'},
    {keys:['briar','mother briar','glade'],text:S=>S.tw&&S.tw.briar?'The great tree’s asleep. I slept a whole night through, first time in a year.':'Something lives in the Heart Glade. The old ones called her Mother Briar. Nothing comes back from there green-free.'},
    {keys:['partner','husband','lost','alone'],text:'Bram. Wolves took him the first winter they changed. I keep his snares oiled. Daft, I know.'},
  ],
  opinions:{hale:'Your captain keeps the north gate. Someone should keep the west one.',mira:'The draught-seller? Her brother’s out here. Or was.',brannoc:'If your smith can mend a snare, I’ll trade him pelts.',ilse:'The priest’s friend, the Sister? Tell her the pilgrim’s alive.'},
  gossip:['Wolves were quiet last night. I don’t like it.','Found bandit tracks heading north. Toward the glade.','Mushrooms are coming up blood-red this year.']};
NPC_KB.aldous={name:'Brother Aldous',title:'Pilgrim of the First Light',where:'in the Thornwood, on the old road or at the lodge',
  persona:'A gentle, rambling pilgrim from Sister Ilse’s order. Studies how the curse spreads through roots. Kinder than he is practical.',
  voice:{greet:['Bless you, child.','Ah, a friendly face. Mostly friendly.','The light finds you even here.'],unknown:['That is beyond my little lamp, I fear.','Sister Ilse would know. She knows everything.'],bye:['Go with the light.','Mind the roots.']},
  facts:[
    {keys:['who are you','yourself','pilgrim','about you','aldous'],text:'Brother Aldous, of Sister Ilse’s order. Not lost, merely misplaced. I came to study the roots and the roots studied me back.'},
    {keys:['roots','shrine','curse','spread'],text:'The curse doesn’t only climb the Spire. It travels through roots, the way sorrow travels through families. The shrine is where it took hold here.'},
    {keys:['briar','mother briar','glade','tree'],text:S=>S.tw&&S.tw.briar?'She is quiet now. I will pray for what she was before she was hungry.':'Mother Briar. The old texts say she was a guardian of this wood, once. The curse made her hungry. She feeds on the cursed.'},
    {keys:['ilse','sister','order'],text:'Sister Ilse sent me to learn how the curse moves. Tell her I am well, and that I have learned a great deal, chiefly about running.'},
    {keys:['teo','boy','brother'],text:S=>S.tw&&S.tw.teo==='spared'?'The boy went home. That is the best kind of miracle: the walking kind.':'The young man from the camp carries the curse in his hands. If Mother Briar is fed, he will be next.'},
  ],
  opinions:{ilse:'Sister Ilse taught me my letters and my patience. I have kept more of the first.',maud:'Your Elder sent bread to our order once. We remember bread.',hale:'A hard man. Hard men often hold the softest grief.'},
  gossip:['The roots hum at dusk. I have written it down.','I counted the rings on a fallen oak. It is older than Thornwick.','Wenna’s tea is terrible. I drink it gratefully.']};
NPC_KB.teo={name:'Teo',title:'Mira’s brother',where:'by Mira’s Sundries in Thornwick',
  persona:'Mira’s younger brother, back from the Thornwood. Quieter than he was. Green scars on his hands where the curse grew.',
  voice:{greet:['Hey. It’s you.','Mira says you’re to have whatever you want. Within reason.','I still dream about the glade.'],unknown:['I lost a year. Ask me again in another.','Ask Mira. She knows everything that happened while I was gone.'],bye:['Thank you. Again.','Walk safe.']},
  facts:[
    {keys:['who are you','yourself','about you','teo'],text:'Teo. Mira’s brother. The one who went looking for a cure and found a forest instead.'},
    {keys:['crypts','cure','curse'],text:'I went into the Drowned Crypts for a cure. I came out with roots in my hands and a voice in my head. The voice is gone now.'},
    {keys:['hands','scars','green'],text:'The green doesn’t wash off. Ilse says it may fade. Mira says I look like a mossy rock. That’s affection, from her.'},
    {keys:['briar','glade','thornwood'],text:'She told me I was special. That the cure was mine alone. It was just hunger, wearing kindness.'},
  ],
  opinions:{mira:'She kept my satchel. A whole year. I don’t deserve her.',hale:'The Captain said “Welcome back, recruit.” I wasn’t a recruit. I didn’t argue.',tobin:'Tobin wrote a song about me. I hate it. I’ve heard it nine times.'},
  gossip:['Mira raised her prices to celebrate. Don’t tell her I told you.','I’m learning to brew. I mostly make smoke.']};
SMALLTALK.wenna={talk:[
  {you:'How long have you lived out here?',they:'Eleven winters. Ten of them good.',then:[['What happened in the eleventh?','The wolves changed. Bram went out to check the snares and didn’t come back.',[['I’m sorry.','Don’t be. Be useful. Kill a few for me.']]],['Why stay?','Because if I leave, the woods win. And I don’t lose to trees.']]},
  {you:'Teach me about snares?',they:'Loop, peg, bait. Patience. Most folk fail at patience.',then:[['I’m patient.','You came out here alone, swinging a sword. You’re many things. Patient isn’t one.',[['Fair.','Ha. You’ll do.']]],['What do you catch now?','Mostly crawlers. They taste like bark.']]},
],asks:[{they:'You eat today? Out here you eat when you can.',then:[['Not yet.','Here. Dried venison. Don’t ask how old.'],['I’m fine.','You’re pale. Eat anyway.']]}]};
SMALLTALK.aldous={talk:[
  {you:'How did you end up out here?',they:'I followed a root. Then another. Then I looked up and it was dark and there were wolves.',then:[['That sounds dangerous.','It was educational. Which is a kind word for dangerous.',[['What did you learn?','That roots remember. And that I run faster than I thought.']]],['Lucky Wenna found you.','Wenna says luck had nothing to do with it. She says I was loud.']]},
  {you:'Do you miss the chapel?',they:'I miss the quiet. The candles. Sister Ilse correcting my handwriting.',then:[['You could go back.','When the wood is healed. A pilgrim finishes the road, or it isn’t a pilgrimage.'],['She misses you.','…Does she? Then I must finish quickly.']]},
],asks:[{they:'Have you ever listened to a tree? Truly listened?',then:[['No.','Try it. They are slow, but they are honest.'],['They don’t talk.','Not in words. Few true things do.']]}]};
SMALLTALK.teo={talk:[
  {you:'How are you holding up?',they:'Better. Mira makes me drink something that tastes like a pond. It works, I think.',then:[['Anything I can do?','You already did it. Twice, if you count not killing me.'],['Do you remember the glade?','In pieces. Her voice, mostly. It’s quieter every day.']]},
],asks:[{they:'Mira says you read her my letter. In front of me. Out loud.',then:[['It worked.','It did. I’m still embarrassed. Don’t do it again.'],['Sorry.','Don’t be. I’d be a tree by now.']]}]};
// villagers have heard about the Thornwood
const say=(id,keys,text)=>{if(NPC_KB[id])NPC_KB[id].facts.push({keys,text})};
say('hale',['thornwood','west','forest','woods','smoke'],S=>S.tw&&S.tw.briar?'The west road is ours again. I put a lantern on that gate myself.':(S.runs||0)>=1?'Smoke on the west road. Someone’s out in the Thornwood. Take the west gate and find out who.':'Prove yourself in the Spire first. Then we’ll talk about the west road.');
say('mira',['thornwood','west','forest','woods'],S=>S.tw&&S.tw.teo==='spared'&&S.tw.briar?'Teo’s home. Green round the edges, but home. I owe you more than I can price.':S.tw&&S.tw.letter?'You found his letter in the woods. He’s out there. Please.':'The Thornwood? Nobody goes there. Nobody sensible.');
say('tobin',['song','thornwood','briar','teo'],S=>S.tw&&S.tw.briar?(S.tw.teo==='spared'?'“The knight went west, the wood went wild, the knight brought home a sister’s child…” Teo hates it. Best review I’ve had.':'I started a song about the glade. I couldn’t finish it. Some stories don’t want a tune.'):'The Thornwood? My grandmother said it was haunted. My grandmother said a lot of things. She was usually right.');
say('ilse',['aldous','thornwood','pilgrim','roots'],S=>S.tw&&S.tw.q3>=1?'Brother Aldous is alive? …The light keeps its own. Thank you for telling me.':'One of our brothers went into the Thornwood to study the roots. We have not heard from him in months.');
say('maud',['thornwood','west','forest','woods'],S=>S.tw&&S.tw.briar?'The wood breathes again. I could feel it in my knees. Good knees, now.':'We stopped going to the Thornwood when I was a girl. Something old sleeps there. Something hungry.');
// Mira's brother: her old line changes as the story moves
{const f=NPC_KB.mira&&NPC_KB.mira.facts.find(x=>(x.keys||[]).includes('teo'));if(f){const old=f.text;f.text=S=>S.tw&&S.tw.briar?(S.tw.teo==='spared'?'Teo’s home. He sleeps in the back and eats everything I own. I’ve never been happier to be robbed.':'Teo… I have his flask. I’d rather know than wonder. Thank you for telling me true.'):S.tw&&S.tw.letter?'He’s alive. Or he was when he wrote that letter. He’s in the Thornwood.':old}}

/* ---------- Teo comes home if you reached him ---------- */
function teoAtHome(){const tw=T();if(!(tw.briar&&tw.teo==='spared')||!VILLAGE)return;if(VILLAGE.npcs.some(n=>n.id==='teo'))return;
  // he walks the route in villager_routines.js (around the lamppost); the wander box is only a fallback if that file is missing
  const n=mkNpc({id:'teo',name:'Teo',x:1230,y:610,look:LOOK.teoHome,wander:{x:1230,y:610,w:120,h:40},speed:34});VILLAGE.npcs.push(n);VILLAGE.inter.push({npc:n,label:'Talk',name:'Teo',fn:()=>NPCX.hub('teo')})}

/* ============================== the story: "The Briar's Due" ============================== */
// One thread at a time: Wenna, then Brother Aldous and the shrine, then (sent by Aldous) the bandit camp and Teo's
// satchel for Mira, then back to Aldous to part the thorns, the Briar, and Mira again.
function storyStep(){const tw=T();
  if(tw.briar)return tw.epilogue?'Complete':'Tell Mira';
  if(tw.q4===1)return'Face the Briar';
  if(tw.q1===0)return unlocked()?'Talk to Captain Hale':'Not started';
  if(tw.q1===1)return'Reach the lodge';
  if(tw.q3===0)return'Find Brother Aldous';
  if(tw.q3===1)return tw.shrine?'Return to Aldous':'Cleanse the shrine';
  if(tw.q2===0)return'Ask Aldous about the camp';
  if(tw.q2===1)return tw.letter?'Bring the satchel to Mira':'Clear the bandit camp';
  return'Ask Aldous to part the thorns'}
window.STORY_JOURNAL=function(){const tw=T(),L=[];
  if(typeof MAIN_STORY!=='undefined'&&MAIN_STORY.current()?.n===2)return L;
  if(tw.briar){if(!tw.epilogue)L.push('• Heart of the Briar: tell Mira what became of Teo.');return L}
  if(tw.q4===1){L.push('• Heart of the Briar: go north through the parted thorns to the Heart Glade.');return L}
  if(tw.q1===0){if(unlocked())L.push('• Smoke on the West Road: Captain Hale has news from the west gate.');return L}
  if(tw.q1===1){L.push('• Smoke on the West Road: follow the old road into the Thornwood to the Hunter’s Lodge, and speak to whoever keeps the fire.');return L}
  if(tw.q3===0)L.push('• Roots of the Curse: find Brother Aldous, the lost pilgrim on the old road between the Trailhead and the lodge.');
  else if(tw.q3===1)L.push(tw.shrine?'• Roots of the Curse: tell Brother Aldous at the lodge that the shrine is cleansed.':'• Roots of the Curse: break the three cursed roots at the Rootbound Shrine, north-west of the lodge.');
  else if(tw.q2===0)L.push('• A Brother’s Trail: ask Brother Aldous at the lodge about the young man at the bandit camp.');
  else if(tw.q2===1)L.push(tw.letter?'• A Brother’s Trail: take Teo’s satchel and letter to Mira in Thornwick.':'• A Brother’s Trail: clear the Bandit Camp, east of the Hunter’s Lodge.');
  else L.push('• Heart of the Briar: ask Brother Aldous at the lodge to part the wall of thorns to the north.');
  // an older save may have taken Mira's camp quest before the shrine: keep it listed too
  if(tw.q3<2&&tw.q2===1)L.push(tw.letter?'• A Brother’s Trail: take Teo’s satchel and letter to Mira in Thornwick.':'• A Brother’s Trail: clear the Bandit Camp, east of the Hunter’s Lodge.');
  return L};
function opt(label,fn){return{label,fn}}
// Brother Aldous sends you to the bandit camp. The camp's bandits only gather once you have this quest, so if you are in the
// forest now and the camp was emptied earlier on this foray, it fills again for you.
function campQuest(){const tw=T();if(tw.q2!==0)return;tw.q2=1;save();banner('A Brother’s Trail','Clear the Bandit Camp, east of the Hunter’s Lodge',2.8);
  const sc=G.scene;if(sc&&sc.type==='wild'&&sc.enc){for(const id of['camp','campPath'])if(sc.enc[id]&&sc.enc[id].done)delete sc.enc[id]}}
window.NPC_EXTRA=function(id){const tw=T(),o=[];
  if(id==='hale'&&unlocked()&&tw.q1===0)o.push(opt('Smoke on the west road?',()=>dialog('Captain Hale','Smoke on the west road. Three nights now. Someone’s living in the Thornwood, and Thornwick stopped going there before you were born. Take the west gate, follow the old road north, and find out who lit that fire.',[opt('I’ll go.',()=>{tw.q1=1;save();banner('Smoke on the West Road','Take the west gate into the Thornwood',2.6)}),{label:'Not yet.'}],'Captain of the North Gate')));
  if(id==='wenna'){
    if(tw.q1===1)o.push(opt('I followed your smoke from Thornwick.',()=>{tw.q1=2;save();SAVE.gold+=40;xp(80);sfx('bless');
      dialog('Wenna the Trapper','Easy. Lower the sword. Name’s Wenna. Tell your captain the smoke’s mine, and the howling isn’t.\n\nIf you want to know what’s wrong with this wood, there’s a pilgrim on the old road, back toward the Trailhead. Brother Aldous. Won’t stop talking about roots. Hear him out first; he knows more than I do.\n\nAnd stay clear of the old camp east of here until you know what you’re walking into.\n\nReceived: 40 crowns.',[{label:'I’ll find the pilgrim.',fn:()=>banner('Roots of the Curse','Find Brother Aldous on the old road',2.6)}],'Trapper of the Thornwood')}));
    o.push(opt('Let’s trade.',wennaShop))}
  if(id==='mira'){
    // normally Brother Aldous sends you to the camp; this is only a way in if the shrine is done and you came here first
    if(tw.q3===2&&tw.q2===0)o.push(opt('I heard of a young man in the Thornwood.',()=>dialog('Mira','A young man? Asking for his sister? …Teo. He went into the Crypts, everyone said he— No. Don’t tell me what everyone said. The bandit camp, you said? Bring me anything of his. Bring me him, if you can.',[opt('I’ll find him.',()=>{tw.q2=1;save();banner('A Brother’s Trail','Clear the Bandit Camp in the Thornwood',2.6)}),{label:'Not yet.'}],'Merchant')));
    if(tw.q2===1&&tw.letter)o.push(opt('I found Teo’s satchel.',()=>{tw.q2=2;save();SAVE.gold+=80;SAVE.shards+=1;xp(150);sfx('bless');
      dialog('Mira','That’s his satchel. I did that stitching. And this letter…\n\n“Mira. I found the cure, or the cure found me. It’s in my hands now, green and growing. Don’t come looking.”\n\n…Find him. Please. Show him this. He’ll listen to his own words, if not mine.\n\nBrother Aldous can open the way north, you said? Then go back to him. Bring my brother home.\n\nReceived: 80 crowns, 1 iron shard.',[{label:'I’ll bring him home.',fn:()=>banner('Heart of the Briar','Ask Brother Aldous at the lodge to part the thorns',2.8)}],'Merchant')}));
    if(tw.briar&&!tw.epilogue)o.push(opt('About Teo…',()=>{tw.epilogue=true;
      if(tw.teo==='spared'){const ward=!SAVE.ward;if(ward)SAVE.ward=1;SAVE.gold+=120;save();xp(150);sfx('win');
        dialog('Mira','He walked in the door. Thinner. Green round the edges. But him. He’s sleeping in the back, and he made me promise to give you this.\n\nReceived: 120 crowns'+(ward?', a Ward Charm.':'.'),[{label:'Look after him.'}],'Merchant')}
      else{const cap=SAVE.potCap<6;if(cap){SAVE.potCap++;SAVE.potions++}else SAVE.gold+=100;save();xp(150);
        dialog('Mira','…I see. You don’t have to say it. I’d rather know than wonder. Keep his flask. He’d want it carried somewhere that matters.\n\nReceived: '+(cap?'Teo’s flask (+1 draught carried).':'100 crowns.'),[{label:'I’m sorry, Mira.'}],'Merchant')}}))}
  if(id==='aldous'){
    const part=()=>dialog('Brother Aldous','The boy from the camp walked north, toward the glade. Mother Briar feeds on the cursed. Go with the light. And if you find him, remember he was someone’s brother before he was the wood’s.',[opt('I’ll remember.',()=>{tw.q4=1;save();banner('Heart of the Briar','The thorns to the north have parted',2.6);const sc=G.scene;if(sc&&sc.type==='wild'){openGladeWall(sc);if(tw.teo!=='fought'&&!sc.teoNpc){const n=mkNpc({id:'teo_glade',name:'Teo',x:1300,y:300,look:LOOK.teo,face:Math.PI/2});sc.npcs.push(n);sc.teoNpc=n}}}),{label:'Not yet.'}],'Pilgrim of the First Light');
    if(tw.q3===0)o.push(opt('You look lost, Brother.',()=>dialog('Brother Aldous','Not lost, merely misplaced. The curse doesn’t only climb the Spire, child. It travels through roots. There’s an old shrine north-west of the lodge. Three roots have bored through its stones, and they are feeding the wood. Break them. I’ll wait at the lodge; the trapper makes a fine, terrible tea.',[opt('I’ll break them.',()=>{tw.q3=1;save();banner('Roots of the Curse','Break the roots at the Rootbound Shrine',2.6);
        const sc=G.scene;if(sc&&sc.type==='wild'){const n=sc.npcs.find(x=>x.id==='aldous');if(n){n.wander=null;n.x=1280;n.y=1345;n.tx=n.x;n.ty=n.y}}}),{label:'Not now.'}],'Pilgrim of the First Light')));
    if(tw.q3===1&&tw.shrine)o.push(opt('The shrine is cleansed.',()=>{tw.q3=2;save();SAVE.gold+=100;SAVE.shards+=2;xp(200);sfx('bless');
      dialog('Brother Aldous','I felt it from here. The wood exhaled.\n\nBut something drank from those roots. The old ones called her Mother Briar. She sits in the Heart Glade, north, behind a wall of thorns. With the shrine cleansed, I can part them.'+(tw.q2===2?'':'\n\nFirst, though: the bandit camp, east of here. Wenna hears a young man there at night, shouting for his sister in Thornwick. The curse is in his hands now. Find out who he is, and bring back anything of his.')+'\n\nReceived: 100 crowns, 2 iron shards.',
        tw.q2===2?[opt('Part the thorns.',part),{label:'Not yet.'}]:tw.q2===1?[{label:'I’m on it.'}]:[opt('I’ll go to the camp.',campQuest)],'Pilgrim of the First Light')}));
    if(tw.q3===2&&tw.q4===0){
      if(tw.q2===2)o.push(opt('Part the thorns.',part));
      else if(tw.q2===0)o.push(opt('Tell me about the young man at the camp.',()=>dialog('Brother Aldous','Wenna hears him at night, shouting for his sister in Thornwick. The curse is in his hands now. Go to the bandit camp, east of the lodge. Find out who he is, and bring back anything of his.',[opt('I’ll go to the camp.',campQuest),{label:'Not yet.'}],'Pilgrim of the First Light')));
      else o.push(opt('What should I do next?',()=>dialog('Brother Aldous',tw.letter?'You found something of his? Then it belongs with his sister in Thornwick before it belongs with me. Take it to Mira, then come back, and I will part the thorns.':'The bandit camp, east of the lodge. Find out who the young man is, and who he belongs to. Then come back to me.',[{label:'I will.'}],'Pilgrim of the First Light')))}}
  return o};
function wennaShop(){const tw=T();const opts=[
  {label:`Healing draught (you carry ${SAVE.potions} of ${SAVE.potCap})`,cost:'25c',disabled:!canPay(25)||SAVE.potions>=SAVE.potCap,fn:()=>{pay(25);SAVE.potions++;save();wennaShop()}},
  tw.fur?{label:'Fur lining: already sewn into your armor (+10 max health).',disabled:true}:{label:'Fur lining: +10 max health, for good',cost:'150c · 2 shards',disabled:!canPay(150,2),fn:()=>{pay(150,2);tw.fur=true;save();if(P)computeStats();wennaShop()}},
  tw.wolfbane?{label:'Wolfbane oil: ready for your next foray.',disabled:true}:{label:'Wolfbane oil: strike 25% harder against Thornwood foes on your next foray',cost:'60c',disabled:!canPay(60),fn:()=>{pay(60);tw.wolfbane=1;save();wennaShop()}},
  {label:'That’s all.'}];
  dialog('Wenna the Trapper',`Pelts, oil and the odd draught. Crowns only, no credit. You have ${SAVE.gold} crowns.`,opts,'Trapper of the Thornwood')}
// quest markers over the people in the story
if(window.RavenArt){const qf=RavenArt.questFrame;RavenArt.questFrame=function(n){const tw=T();let s=-1;
  if(G.prompt&&G.prompt.npc===n)return-1;
  if(n.name==='Captain Hale'&&unlocked()&&tw.q1===0)s=0;
  else if(n.name==='Wenna the Trapper'&&tw.q1===1)s=2;
  else if(n.name==='Mira'){if(tw.q2===1&&tw.letter)s=2;else if(tw.briar&&!tw.epilogue)s=2}
  else if(n.name==='Brother Aldous'){if(tw.q1===2&&tw.q3===0)s=0;else if(tw.q3===1)s=tw.shrine?2:1;else if(tw.q3===2&&tw.q4===0&&(tw.q2===0||tw.q2===2))s=0}
  if(s>=0)return GAME_ART.quest_marks&&GAME_ART.quest_marks.naturalWidth?s:-1;
  return qf.apply(this,arguments)}}

/* ============================== rewards ============================== */
// gear traits that only drop in the Thornwood
if(typeof GEAR!=='undefined')Object.assign(GEAR.TRAITS,{
  briar:   {only:'a',zone:ZONE,name:'Briarbound',txt:'foes that strike you take 10 damage',suf:'of Briars',fx:s=>{s.thorns+=10}},
  wolfhide:{zone:ZONE,name:'Wolfhide',txt:'rolls recharge 10% faster',suf:'of the Wolf',fx:s=>{s.dodgeCD*=0.9}},
  rootwalk:{zone:ZONE,name:'Rootwalker',txt:'you cannot be rooted',suf:'of Rootwalking',fx:()=>{}},
});
// the Wolf-Fang Charm, carried by the Wolf Alpha
if(typeof RELICS!=='undefined'&&!RELICS.BY.fang){const r={id:'fang',name:'Wolf-Fang Charm',col:'#d8c8a8',desc:'Strike 10% harder, and 20% harder in the Thornwood.',from:'alpha',hint:'The Wolf Alpha of the Thornwood wears it.',fx:s=>{s.dmg*=RUN&&RUN.zone===ZONE?1.2:1.1}};RELICS.LIST.push(r);RELICS.BY.fang=r}
// fur lining and the wolf pelt rug
const _cs=computeStats;
computeStats=function(){const hp=P?P.hp:0,mh=P?P.maxHp:0;const st=_cs.apply(this,arguments);
  if(T().fur)st.maxHp+=10;if(typeof HOME!=='undefined'&&HOME.lvl('rug'))st.move*=1.05;
  if(P){P.hp=hp||st.maxHp;P.maxHp=mh||st.maxHp;P.st=st;const old=P.maxHp;P.maxHp=st.maxHp;if(st.maxHp>old)P.hp+=st.maxHp-old;P.hp=Math.min(P.hp,P.maxHp)}
  return st};
if(typeof HOME!=='undefined'){
  HOME.addUpgrade({id:'rug',name:'Wolf Pelt Rug',max:1,cost:[{g:200}],desc:()=>'Move 5% faster, always.',req:()=>!!(SAVE.tw&&SAVE.tw.alpha)});
  for(const t of[
    {id:'tw_lodge', name:'Into the Thornwood', desc:'Reach the Hunter’s Lodge and meet Wenna.',gold:30, test:S=>!!(S.tw&&S.tw.q1===2)},
    {id:'alpha',    name:'Pack Breaker',       desc:'Defeat the Wolf Alpha 10 times, then the Mutated Wolf Alpha it becomes.',gold:120,test:S=>!!(S.tw&&S.tw.malpha),prog:S=>[Math.min(10,(S.tw&&S.tw.alphaKills)||0),10]},
    {id:'tw_shrine',name:'Root and Branch',    desc:'Cleanse the Rootbound Shrine.',          gold:80, test:S=>!!(S.tw&&S.tw.shrine)},
    {id:'briar',    name:'Briar’s End',        desc:'Defeat Old Mother Briar.',               gold:150},
    {id:'tw_spared',name:'A Sister’s Brother', desc:'Bring Teo home.',                        gold:80, test:S=>!!(S.tw&&S.tw.briar&&S.tw.teo==='spared')},
    {id:'tw_justice',name:'Hard Justice',      desc:'End Teo’s curse with your sword.',       gold:40, test:S=>!!(S.tw&&S.tw.briar&&S.tw.teo==='fought')},
  ])HOME.addTrophy(t);
  // the rug on the cottage floor once it is built
  const _bi=buildInterior;buildInterior=function(id){const sc=_bi.apply(this,arguments);
    if(id==='home'&&HOME.lvl('rug'))sc.props.push({y:-997,draw:()=>{const x=470,y=410;if(UPDATE_ART.draw('wolf_rug',0,0,x,y,96,cx,false,true))return;cx.fillStyle='#6a5a48';cx.beginPath();cx.ellipse(x,y,46,22,0,0,TAU);cx.fill();cx.fillStyle='#8a7a68';cx.beginPath();cx.ellipse(x,y-2,38,16,0,0,TAU);cx.fill();
      cx.fillStyle='#6a5a48';for(const s of[-1,1]){cx.beginPath();cx.ellipse(x+s*44,y-10,8,5,s*0.5,0,TAU);cx.fill();cx.beginPath();cx.ellipse(x+s*40,y+14,8,5,-s*0.5,0,TAU);cx.fill()}cx.beginPath();cx.ellipse(x+52,y,10,7,0,0,TAU);cx.fill()}});
    return sc}}

function restoreAlly(sc,v){ALLY=mkNpc(Object.assign({look:LOOK.teo,ally:true,id:'teo_ally',name:'Teo'},v));sc.npcs.push(ALLY);return ALLY}
function resumeScene(sc){ALLY=sc.npcs.find(n=>n.id==='teo_ally')||null;const st=sc.enc?.glade;if(st?.phase==='intro'){const enc=ENC.find(e=>e.id==='glade');if(T().teo===null&&sc.teoNpc)teoChoice(sc,enc,st);else beginGladeFight(sc,enc,st)}}
return{wennaShop,restoreAlly,resumeScene,T,startForay,leaveForay,buildWild,walkable,ENC,CLEAR,NEW,storyStep,openGladeWall,
  EXT,ROADS,MW,MH,tinted,vdraw,spotNear,fireMenu,campfire,night,think,rootP,spike,fan,LOOK}})();
