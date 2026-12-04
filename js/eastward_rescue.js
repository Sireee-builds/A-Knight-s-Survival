/* "The Kindling Road" (Chapter 3): Milo's rescue, one large open map east of Eastward, explored like the Thornwood.
   The child is never a combat target (foes only chase the knight).
   The road, in order (story state in SAVE.eastward.path, so a retreat or a fall keeps everything you have done):
     stage 0  Three bandit camps (Woodcutters' Camp, Charcoal Pits, Old Waystation): break each one and search it for a clue.
     stage 1  Millbrook Crossing: the bandits holding Edda's bridge; Edda gives you Rook's watch badge and opens the bridge.
     stage 2  The Quarry Camp, across the river: five waves of Rook's band, then Rook himself. Beaten, he yields:
              show him his badge and spare him, or finish it.
     stage 3  The walk home: lead Milo back over the bridge and down to the East Lane, with pursuers on the way.
   A trip down the road is a "foray" (RUN.rescueChild). Each one starts at the East Lane; broken camps stay broken.
   Tab (or the map button in the pause menu's place) shows a map of the road. */
const EASTWARD_RESCUE=(()=>{
 const D=()=>SAVE.eastward??={};
 const PATH=()=>{const d=D();d.path??={stage:0,clues:[],badge:false,rook:null,edda:false,cake:false};const p=d.path;
  if(!Array.isArray(p.clues))p.clues=[];if(!Array.isArray(p.camps))p.camps=[];
  // saves from the old, short road: anything past the clues counts as all three camps broken; a half-searched wood starts over
  if(!p.v){p.v=2;if(p.stage>=1){p.camps=['camp1','camp2','camp3'];p.clues=['kindling','scarf','ruts'];if(p.badge)p.toll=true}else{p.clues=[];p.camps=[]}}
  if(d.childFreed&&p.stage<3)p.stage=3;return p};
 const quest={id:'nessa_milo',title:'Bring Milo Home',goal:{type:'rescue',id:'milo',n:1},reward:{gold:200,shards:3},
  ask:'Our son Milo went gathering kindling in the wood past the end of the north lane, and he never came back. Corin found his scarf on the trail and men’s bootprints beside his. Please, bring our boy home. The trail starts at the eastern end of the north lane.'};
 Object.defineProperty(quest,'done',{get(){const r=PATH().rook;
  return r==='spared'?'Milo is home, and not a scratch on him. He says a soldier carried him on his shoulders and told him stories about the wall. Corin says if the man truly stands watch for Hale now, he’ll build the gate a new bar himself. Thank you, from both of us.'
   :r==='fought'?'Milo is home. He won’t talk about the camp, only about the knight who came for him. He’s asleep in our bed tonight, and I don’t think I’ll let go of his hand. Thank you.'
   :'Milo is home. I have held that sentence in my heart all day. Thank you for bringing our family back together.'}});
 NPC_KB.nessa.quest=quest;
 for(const id of ['nessa','corin'])NPC_KB[id].facts.unshift({keys:['milo','son','child','rescue','family','rook','wagon'],text:()=>{const p=PATH();
  if(D().childHome)return p.rook==='spared'?'Milo is safely home. The man who took him wanted a wagon from Corin. He’ll get a gate bar instead, and a second chance.':'Milo is safely home. We will never forget what you did for us.';
  if(p.badge)return'Edda at the mill saw him? Bless her. A man called Rook… Corin says a deserter wanted a wagon built, and asked around the lane last month. Please hurry.';
  if(p.clues.length)return`You found something of his? (${p.clues.length} of 3.) The bandits keep camps all over that wood. Please, keep looking.`;
  return'Our son Milo is missing on the Kindling Road beyond the eastern lane. The bandits have camps out there. Please speak to Nessa about bringing him home.'}});
 NPCX.trade.corin.unshift({label:'Tell me about Milo.',fn:()=>NPCX.hub('nessa',true)});
 UPDATE_ART.register('npc_milo',[64,96],[3,4],'assets/village_life/npc_milo.png');
 UPDATE_ART.register('rescue_cage',[128,128],[4,1],'assets/village_life/rescue_cage.png');
 NPC_ART_NAMES.Milo='milo';NPC_ART.milo=UPDATE_ART.images.npc_milo;
 const active=()=>SAVE.quests?.nessa_milo?.state==='active'&&!D().childHome;
 function child(x,y){const n=mkNpc({id:'milo',name:'Milo',x,y,speed:150,artScale:.46,talk:()=>dialog('Milo',D().childHome?(PATH().rook==='spared'?'Mum made honey bread. The soldier said he’d show me the wall from the top one day, if Captain Hale lets him. Thank you for bringing me home.':'Mum made honey bread. Dad says I can help build a birdhouse tomorrow. Thank you for bringing me home.'):'I knew Mum would send someone. I kept the kindling dry for her, the whole time. Can we go home now? I’ll stay right behind you, and I’ll hide if anything comes.',[{label:'We will stay together.'}],'Nessa and Corin’s son')});n.milo=true;return n}
 function addChild(sc,x,y){const n=child(x,y);sc.npcs.push(n);sc.inter.push({npc:n,label:'Talk',name:'Milo',range:65,fn:n.talk});return n}

 /* ---------- the trail sign in Eastward ---------- */
 const STOP_NAMES=['the bandit camps','Millbrook Crossing','the Quarry Camp','Edda’s mill, where Milo waits'];
 function signText(){const p=PATH();return[`Bootprints and a small dropped scarf lead into the trees. Eastward says the bandits keep three camps on the Kindling Road.${p.clues.length?` (Clues found: ${p.clues.length} of 3.)`:''}`,
  'The clues all point to Edda’s bridge at Millbrook Crossing, and the old quarry beyond the river.','Edda the miller said the bandits’ camp is past her bridge, in the old quarry.',
  D().childFreed?'Milo is waiting at Edda’s mill. Bring him the rest of the way home.':'Milo is waiting. Bring him home.'][p.stage]}
 function trail(sc){if(sc._miloTrail)return;sc._miloTrail=true;sc.props.push({y:655,draw:()=>{if(active())UPDATE_ART.draw('tw_signs',1,0,2310,655,34)}});
  sc.inter.push({x:2310,y:660,label:'Follow',name:'The Kindling Road',range:56,fn:()=>active()?dialog('The Kindling Road',signText()+'\n\nFalling or walking back ends the trip; you keep what you carry, and everything you have done on the road.'+recLine(),[{label:`Set out for ${STOP_NAMES[PATH().stage]}`,fn:start},{label:'Prepare first'}]):dialog('The Kindling Road','The lane is quiet.',[{label:'Back to the village'}])})}
 const recLine=()=>{const r=typeof CHAPTER_SCALING!=='undefined'&&CHAPTER_SCALING.recommended(3);return r?`\n\nRecommended level ${r}. You are level ${SAVE.level||1}.`:''};
 function homeChild(sc){
  sc.npcs=sc.npcs.filter(n=>!n.milo);
  sc.inter=sc.inter.filter(i=>!i.npc?.milo);
  sc.miloAtHome=D().childHome?VILLAGE_LIFE.residentsHome()?'inside':'outside':null;
  if(sc.miloAtHome==='outside'&&sc.type==='village')addChild(sc,1795,686);
  if(sc.miloAtHome==='inside'&&sc.id==='east_bakery')addChild(sc,425,285);
 }
 function familyWalk(sc,dt){
  const milo=sc.npcs.find(n=>n.milo);
  if(!milo)return;
  const parents=sc.npcs.filter(n=>n.id==='nessa'||n.id==='corin');
  const family=[milo,...parents];
  const distanceToPlayer=n=>Math.hypot(P.x-n.x,P.y-n.y);
  const nearest=family.reduce((a,b)=>distanceToPlayer(a)<=distanceToPlayer(b)?a:b);
  for(const member of family){
   member.hideName=member!==nearest&&Math.hypot(member.x-nearest.x,member.y-nearest.y)<136;
  }
  if(!parents.length||distanceToPlayer(milo)<48){milo.moving=false;return}
  const lead=parents[0],center=parents.reduce((point,parent)=>({
   x:point.x+parent.x/parents.length,y:point.y+parent.y/parents.length
  }),{x:0,y:0});
  const heading=lead.moving?lead.face:Math.PI*-0.5;
  let target=[center.x-Math.cos(heading)*55,center.y-Math.sin(heading)*55];
  if(parents.some(parent=>Math.hypot(parent.x-target[0],parent.y-target[1])<32)){
   target=[center.x-Math.sin(heading)*49,center.y+Math.cos(heading)*49];
  }
  const walk=milo.familyWalk??={path:[],replan:0};
  if(Math.hypot(target[0]-milo.x,target[1]-milo.y)<19){milo.moving=false;walk.path=[];return}
  if(G.time>=walk.replan){
   walk.path=VILLAGER_ROUTINES.smoothRoute(sc,milo,target);
   walk.replan=G.time+.58;
  }
  const next=walk.path[0];
  if(!next){milo.moving=false;return}
  const dx=next[0]-milo.x,dy=next[1]-milo.y,distance=Math.hypot(dx,dy);
  const step=Math.min(distance,56*dt),x=milo.x,y=milo.y;
  if(distance){milo.x+=dx/distance*step;milo.y+=dy/distance*step}
  collideRects(milo,sc.walls);
  const moved=Math.hypot(milo.x-x,milo.y-y);
  milo.moving=moved>.02;
  if(milo.moving){milo.face=Math.atan2(milo.y-y,milo.x-x);milo.walk+=moved*Math.PI/12}
  if(Math.hypot(next[0]-milo.x,next[1]-milo.y)<2)walk.path.shift();
 }
 // Rook, if you spared him, keeps Hale's night watch by the north gate
 function rookAtGate(sc){if(sc.type!=='village'||!D().childHome||PATH().rook!=='spared'||sc.npcs.some(n=>n.id==='rook'))return;
  const n=mkNpc({id:'rook',name:'Rook',x:690,y:250,look:ROOK_LOOK,face:Math.PI/2});sc.npcs.push(n);   // stands his post
  sc.inter.push({npc:n,label:'Talk',name:'Rook',range:70,fn:()=>dialog('Rook',VILLAGE_LIFE.hour()>=20||VILLAGE_LIFE.hour()<7?'Night watch. Hale says I can earn the day watch back in a year. I told him I’d earn it in six months. He laughed. First time in a long time I’ve heard that.':'Milo came by with a honey cake and a speech he’d clearly practised. I deserved the speech. I didn’t deserve the cake.',[{label:'Stand your watch.'}],'Night watch of the north gate')})}
 const bv=buildVillage;buildVillage=function(){const sc=bv.apply(this,arguments);trail(sc);homeChild(sc);rookAtGate(sc);return sc};
 const bi=buildInterior;buildInterior=function(){const sc=bi.apply(this,arguments);if(sc.id==='east_bakery')homeChild(sc);return sc};
 const ev=enterVillage;enterVillage=function(){const r=ev.apply(this,arguments);trail(G.scene);homeChild(G.scene);rookAtGate(G.scene);return r};

 /* ---------- what Thornwick says about it ---------- */
 const fact=(id,keys,text)=>{if(NPC_KB[id])NPC_KB[id].facts.unshift({keys,text})};
 fact('hale',['rook','deserter','milo','watch'],()=>{const p=PATH();
  if(p.rook==='spared')return'Rook walked up to my gate at sundown and handed me his sword hilt-first. Nine years he stood that wall. I gave him the night watch and my worst glare. He’ll do.';
  if(p.rook==='fought')return'Rook. He was a good soldier once, before the Gloomhalls took his patrol. I should have gone looking for him. That one’s on me, not you.';
  if(p.badge)return'Rook? Alive, and stealing children? …He ran the night the curse took his patrol. I never struck his name from the roll. Tell him that, if you find him. Tell him the wall remembers its own.';
  return'The east lane’s been quiet. Too quiet, Nessa says. Her boy’s missing, and there are bandit fires in the Kindling Wood again.'});
 fact('mira',['milo','rook','edda','mill'],()=>D().childHome?'Edda from Millbrook came in for salt and told the whole shop about you and Milo. She exaggerates. Mostly.':'Edda the miller trades flour for my salt. If anyone saw where those bandits went, it’s her. Her mill sits right on the east road.');
 fact('tobin',['milo','rook','song'],()=>PATH().rook==='spared'?'A deserter walks home to his captain and gets the night watch instead of a rope. Now that’s a song. I’m calling it “The Long Way Back to the Wall.”':'Little Milo used to sweep my porch for a honey bun. Bring him back and the buns are on me, forever.');

 /* ============================== the map ============================== */
 const ROOK_LOOK={body:'#3a4a6a',trim:'#c9a25a',skin:'#c8a080',hair:'#2a2a2a',beard:'#3a3a3a',legs:'#2a2430',cape:'#5a2a2a',arm:'#3a4a6a'};
 const EDDA_LOOK={body:'#7a6a4a',skin:'#e0b898',hair:'#c8c0b0',hairStyle:'long',apron:'#e8e0d0',trim:'#a8884a',legs:'#4a3a2a'};
 const MW=3200,MH=3000;
 const ROADS=[
  [[480,2820],[560,2600],[700,2380]],               // the East Lane into the Kindling Wood
  [[700,2380],[1100,2300],[1500,2200]],             // to the crossroads
  [[700,2380],[560,2080],[420,1800]],               // north-west, to the Woodcutters' Camp
  [[1500,2200],[1580,2480],[1650,2720]],            // south, to the Charcoal Pits
  [[1500,2200],[2100,2200],[2700,2150]],            // east, to the Old Waystation
  [[1500,2200],[1680,1900],[1800,1660]],            // north, to Millbrook Crossing
  [[1800,1660],[1800,1300],[1800,1100]],            // over Edda's bridge
  [[1800,1100],[1860,820],[1900,600]]];             // the quarry road
 const CLEAR=[
  {id:'lane',    name:'The East Lane',      sub:'Where the Kindling Road begins',     x:480, y:2800,r:170},
  {id:'wood',    name:'Kindling Wood',      sub:'Milo gathered kindling here',        x:700, y:2380,r:200},
  {id:'camp1',   name:'Woodcutters’ Camp',  sub:'Bandits took the woodcutters’ huts', x:420, y:1780,r:250},
  {id:'cross',   name:'The Crossroads',     sub:'Four roads meet in the wood',         x:1500,y:2200,r:170},
  {id:'camp2',   name:'Charcoal Pits',      sub:'Smoke, soot, and lookouts',          x:1650,y:2730,r:220},
  {id:'camp3',   name:'Old Waystation',     sub:'A coaching stop, long abandoned',    x:2700,y:2150,r:240},
  {id:'mill',    name:'Millbrook Crossing', sub:'Edda’s mill and her bridge',         x:1730,y:1700,r:250},
  {id:'qroad',   name:'Quarry Road',        sub:'Cart ruts in the stone',             x:1830,y:1060,r:150},
  {id:'quarry',  name:'Quarry Camp',        sub:'Rook’s camp in the old quarry',      x:1900,y:560, r:320}];
 const HALF=62;
 // the river runs east to west across the map; Edda's bridge carries the road north over it
 const RT=x=>1444+Math.round(4*Math.sin(x*.011)+3*Math.sin(x*.037+1)),RB=x=>1526+Math.round(4*Math.sin(x*.013+2)+3*Math.sin(x*.029));
 const BRIDGE={x:1800,half:44,y0:1420,y1:1552};
 const segDist=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1;const t=clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1);return Math.hypot(px-(ax+dx*t),py-(ay+dy*t))};
 const onBridge=(x,y)=>Math.abs(x-BRIDGE.x)<BRIDGE.half&&y>BRIDGE.y0&&y<BRIDGE.y1;
 const inRiver=(x,y,m=0)=>y>RT(x)-8-m&&y<RB(x)+8+m;
 function walkable(x,y,m=0){if(inRiver(x,y)&&!onBridge(x,y))return false;   // the margin widens roads and clearings, never the river
  for(const c of CLEAR)if(Math.hypot(x-c.x,y-c.y)<c.r+m)return true;
  for(const r of ROADS)for(let i=1;i<r.length;i++)if(segDist(x,y,r[i-1][0],r[i-1][1],r[i][0],r[i][1])<HALF+m)return true;return false}
 const hash=(x,y)=>((Math.imul(x+91,73856093)^Math.imul(y+13,19349663))>>>0)%1000/1000;
 const onScreen=(x,y,m=180)=>Math.abs(x-G.camR.x)<W/S/2+m&&Math.abs(y-G.camR.y)<H/S/2+m;

 /* ---------- the ground, drawn once ---------- */
 let BG=null;
 let artRefresh=null;addEventListener('updateartload',()=>{clearTimeout(artRefresh);artRefresh=setTimeout(()=>{BG=null;if(G.scene?.kroad){BG=renderBg();G.scene.bg=BG}},150)});
 // a round patch of tiled ground, fading out at the edge (drawn once into the baked background)
 function groundPatch(g,name,x,y,inner,outer,alpha){const s=outer*2,c=mk(s,s),q=c.getContext('2d');
  if(!UPDATE_ART.tile(q,'kindling_'+name,0,0,0,s,s))return false;
  const m=q.createRadialGradient(outer,outer,inner,outer,outer,outer);m.addColorStop(0,'rgba(0,0,0,1)');m.addColorStop(1,'rgba(0,0,0,0)');
  q.globalCompositeOperation='destination-in';q.fillStyle=m;q.fillRect(0,0,s,s);g.save();g.globalAlpha=alpha;g.drawImage(c,x-outer,y-outer);g.restore();return true}
 function renderBg(){const c=mk(MW,MH),g=c.getContext('2d');g.imageSmoothingEnabled=false;const R=mulberry(57);
  if(UPDATE_ART.has('tw_floor')){for(let y=0;y<MH;y+=64)for(let x=0;x<MW;x+=64)UPDATE_ART.draw('tw_floor',(x/64+y/64*5)%3,0,x+32,y+64,64,g)}else{g.fillStyle='#3d5a32';g.fillRect(0,0,MW,MH)}
  if(UPDATE_ART.has('tw_thicket'))for(let y=0;y<MH;y+=128)for(let x=0;x<MW;x+=128)if(!walkable(x+64,y+64,130)&&!inRiver(x+64,y+64))UPDATE_ART.draw('tw_thicket',0,0,x+64,y+128,128,g);
  // warmer, drier wood than the Thornwood: soft patches of light
  for(let i=0;i<60;i++){const x=R()*MW,y=R()*MH,r=90+R()*200,gr=g.createRadialGradient(x,y,0,x,y,r),d=R()<0.5;gr.addColorStop(0,d?'rgba(4,16,8,0.2)':'rgba(220,200,120,0.08)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  // dirt roads, and worn ground in the clearings
  const lc=mk(MW,MH),lg=lc.getContext('2d');lg.imageSmoothingEnabled=false;
  if(!UPDATE_ART.tile(lg,'tw_path',0,0,0,MW,MH)){lg.fillStyle='#6a5a40';lg.fillRect(0,0,MW,MH)}
  const mc=mk(MW,MH),mg=mc.getContext('2d');mg.strokeStyle='#000';mg.fillStyle='#000';mg.lineWidth=HALF*1.35;mg.lineCap='round';mg.lineJoin='round';
  for(const r of ROADS){mg.beginPath();mg.moveTo(r[0][0],r[0][1]);for(const q of r.slice(1))mg.lineTo(q[0],q[1]);mg.stroke()}
  for(const cl of CLEAR){mg.beginPath();mg.arc(cl.x,cl.y,cl.r*0.55,0,TAU);mg.fill()}
  lg.globalCompositeOperation='destination-in';lg.drawImage(mc,0,0);g.drawImage(lc,0,0);
  for(const cl of CLEAR){const gr=g.createRadialGradient(cl.x,cl.y,0,cl.x,cl.y,cl.r*1.1);gr.addColorStop(0,'rgba(240,220,150,0.09)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(cl.x-cl.r*1.2,cl.y-cl.r*1.2,cl.r*2.4,cl.r*2.4)}
  // the Charcoal Pits are black with soot; the quarry floor is pale cut stone
  if(!groundPatch(g,'soot_ground',1650,2730,100,235,.92)){const gr=g.createRadialGradient(1650,2730,20,1650,2730,230);gr.addColorStop(0,'rgba(20,16,14,.55)');gr.addColorStop(1,'rgba(20,16,14,0)');g.fillStyle=gr;g.fillRect(1400,2480,500,500)}
  if(!groundPatch(g,'quarry_floor',1900,560,170,320,1)){const gr=g.createRadialGradient(1900,560,40,1900,560,330);gr.addColorStop(0,'rgba(170,160,140,.32)');gr.addColorStop(1,'rgba(170,160,140,0)');g.fillStyle=gr;g.fillRect(1560,220,680,680)}
  if(UPDATE_ART.has('tw_decals'))for(let i=0;i<700;i++){const x=R()*MW,y=R()*MH;if(!walkable(x,y,80)||inRiver(x,y,10))continue;const frame=R()<.55?(i%2):2+i%6;UPDATE_ART.draw('tw_decals',frame,0,x,y,frame<2?18:16,g)}
  paintRiver(g);
  // Edda's bridge
  if(!UPDATE_ART.draw('kindling_mill_bridge',0,0,BRIDGE.x,1540,96,g)){g.fillStyle='#6a4a2a';g.fillRect(BRIDGE.x-45,RT(BRIDGE.x)-10,90,RB(BRIDGE.x)-RT(BRIDGE.x)+20);g.fillStyle='#8a6038';for(let y=RT(BRIDGE.x)-8;y<RB(BRIDGE.x)+8;y+=9)g.fillRect(BRIDGE.x-43,y,86,6)}
  // the deep wood: trees well away from any road are baked into the ground
  const deep=[];for(let y=-40;y<MH+80;y+=44)for(let x=-20;x<MW+40;x+=50){const tx=x+(R()-0.5)*30+((y/44|0)%2)*25,ty=y+(R()-0.5)*18;if(walkable(tx,ty,95)||inRiver(tx,ty,30))continue;deep.push([tx,ty,R()])}
  deep.sort((a,b)=>a[1]-b[1]);
  for(const[x,y,r]of deep){g.fillStyle='rgba(0,0,0,0.33)';g.beginPath();g.ellipse(x+3,y-2,26,8,0,0,TAU);g.fill();if(r<0.7)TW.vdraw('pine',x,y+4,64+r*26,'#0e1c10',0.42,r<0.4,g);else TW.vdraw('tree',x,y+4,80+r*20,'#0e1c10',0.42,r<0.9,g)}
  const vg=g.createRadialGradient(MW/2,MH/2,MW*0.35,MW/2,MH/2,MW*0.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(2,8,4,0.42)');g.fillStyle=vg;g.fillRect(0,0,MW,MH);
  return c}
 function paintRiver(g){const MUD=['#3a3024','#45392a','#30281e'],top=1400,h=180;
  for(let x=0;x<MW;x+=4){const t=RT(x),b=RB(x);for(let d=0;d<16;d+=4){const c=1-d/16;if(hash(x,t-4-d)<c*.9){g.fillStyle=MUD[(x/4+d/4)%3];g.fillRect(x,t-4-d,4,4)}if(hash(x,b+d)<c*.9){g.fillStyle=MUD[(x/4+d/4+1)%3];g.fillRect(x,b+d,4,4)}}}
  const w=mk(MW,h),wg=w.getContext('2d'),m=mk(MW,h),mgx=m.getContext('2d');
  if(!UPDATE_ART.tile(wg,'tw_stream',0,0,0,MW,h,.5)){wg.fillStyle='#2a4a5a';wg.fillRect(0,0,MW,h)}wg.fillStyle='rgba(20,40,60,.18)';wg.fillRect(0,0,MW,h);
  mgx.fillStyle='#fff';for(let x=0;x<MW;x+=4)for(let y=top;y<top+h;y+=4){const d=Math.min(y-RT(x),RB(x)-y);if(d>=0&&hash(x,y)<Math.min(1,(d+4)/8))mgx.fillRect(x,y-top,4,4)}
  wg.globalCompositeOperation='destination-in';wg.drawImage(m,0,0);g.drawImage(w,0,top);
  for(let x=0;x<MW;x+=4){const t=RT(x),b=RB(x);g.fillStyle='rgba(15,25,20,.35)';g.fillRect(x,t-2,4,2);g.fillRect(x,b,4,2);if(hash(x,1)<.6){g.fillStyle='rgba(210,235,240,.35)';g.fillRect(x,t+2,4,2)}if(hash(x,2)<.6){g.fillStyle='rgba(210,235,240,.3)';g.fillRect(x,b-4,4,2)}}
  for(let x=14;x<MW;x+=38){if(Math.abs(x-BRIDGE.x)<70)continue;const j=Math.round(hash(x,7)*14)-7;UPDATE_ART.draw('tw_decals',hash(x,9)<.5?7:6,0,x+j,RT(x+j)-6,16,g);UPDATE_ART.draw('tw_decals',hash(x,11)<.5?7:6,0,x-j,RB(x-j)+14,16,g)}}

 /* ---------- walls: the thicket as merged rectangles, so you walk only the roads and clearings ---------- */
 let WALLS=null,EDGE=null;
 function buildWalls(){const cell=40,walls=[];
  for(let y=0;y<MH;y+=cell){let run=null;for(let x=0;x<=MW;x+=cell){const blocked=x<MW&&!walkable(x+cell/2,y+cell/2);
   if(blocked){if(!run)run={x,y,w:cell,h:cell};else run.w+=cell}else if(run){walls.push(run);run=null}}}
  walls.push({x:-60,y:-60,w:MW+120,h:60},{x:-60,y:MH,w:MW+120,h:60},{x:-60,y:0,w:60,h:MH},{x:MW,y:0,w:60,h:MH});
  const R=mulberry(77),edge=[];for(let y=0;y<MH+40;y+=38)for(let x=0;x<MW;x+=42){const tx=x+(R()-0.5)*24,ty=y+(R()-0.5)*16;
   if(walkable(tx,ty,0)||!walkable(tx,ty,95)||inRiver(tx,ty,20))continue;edge.push({x:tx,y:ty,r:R()})}
  WALLS=walls;EDGE=edge}

 /* ============================== building the road ============================== */
 const R=()=>RUN.milo??={flags:{}};
 const foesLeft=()=>enemies.some(e=>!e.dead);
 const xp=n=>{if(typeof EQUIPMENT!=='undefined'&&EQUIPMENT.gainXp)EQUIPMENT.gainXp(n)};
 const BAR={x:1755,y:1530,w:90,h:14},isBar=w=>w.x===BAR.x&&w.y===BAR.y&&w.w===BAR.w&&w.h===BAR.h;
 const LANE={x:480,y:2880},MILL={x:1620,y:1548},EDDA={x:1700,y:1660},CAGE={x:1900,y:330},WAIT={x:1690,y:1720};
 const CAMP_CLUE={camp1:{id:'kindling',x:420,y:1760,name:'Milo’s kindling',
   text:'Thrown on the bandits’ woodpile: a bundle of kindling tied with baker’s twine, every stick the same length. Careful work. Milo’s.\n\nUnder it, a toll ledger in a crabbed hand: “Millbrook bridge. The miller pays in flour, or she pays in fire.”\n\nThe bandits are holding Edda’s bridge.'},
  camp2:{id:'scarf',x:1650,y:2690,name:'A red scarf',
   text:'Wound round a sack of charcoal: Milo’s red scarf. In one corner, a little bee in yellow wool, Nessa’s stitching. He didn’t drop it. It was taken from him.\n\nA note is pinned to the sack: “Boy rides north with the cart. Over the miller’s bridge, then the quarry. Nobody talks to the miller.”'},
  camp3:{id:'ruts',x:2700,y:2110,name:'Orders on the post',
   text:'Fresh cart ruts lead north from the waystation, and in the mud between them lies a wooden button carved like a bee. Corin’s work.\n\nA torn order is nailed to the old coaching post: “Hold the boy in the old quarry until the carpenter builds the wagon. No one is to harm him. Anyone who does answers to me. — R.”'}};
 const CAMPS=['camp1','camp2','camp3'];
 function buildRoad(){if(!WALLS)buildWalls();const p=PATH();
  const sc={type:'rescue',kroad:true,w:MW,h:MH,combat:true,talk:true,enteredAt:G.time,walls:WALLS.slice(),circles:[],props:[],inter:[],zones:[],npcs:[],act:ACTS[1],torches:[],
   label:'The Kindling Road',enc:{},fires:{},spikes:[],stage:p.stage};
  if(!BG)BG=renderBg();sc.bg=BG;
  const prop=(y,draw,x)=>sc.props.push({y,draw:x===undefined?draw:()=>{if(onScreen(x,y))draw()}});
  const solid=(x,y,w,h)=>{const r={x,y,w,h};sc.walls.push(r);return r};
  const tree=(x,y,f=0,w=100)=>{prop(y,()=>{shadow(x+3,y-2,w*.22,w*.07,.32);UPDATE_ART.draw('tw_pines',f,0,x,y,w)},x);solid(x-12,y-15,24,18)};
  const K=(n,f,x,y,w)=>UPDATE_ART.draw('kindling_'+n,f,0,x,y,w);   // Kindling Road art (kindling_art.js)
  // trees along the roads, drawn live so you can walk in front of and behind them
  for(const t of EDGE){const{x,y,r}=t;prop(y,()=>{shadow(x+3,y-2,22,7,0.3);if(r<0.72)TW.vdraw('pine',x,y+4,58+r*24,'#0e2414',0.38,r<0.35);else TW.vdraw('tree',x,y+4,72+r*20,'#0e2414',0.38,r<0.88)},x)}
  // the East Lane: the way home, and a signpost
  prop(LANE.y-10,()=>{UPDATE_ART.draw('tw_signs',1,0,LANE.x+60,LANE.y-10,40);if(P&&Math.hypot(P.x-LANE.x,P.y-LANE.y)<140)label(D().childFreed?'Eastward: bring Milo home':'Eastward',LANE.x,LANE.y-70,'#eadfc6',true)},LANE.x);
  sc.inter.push({x:LANE.x,y:LANE.y-20,label:'Leave',name:'Road to Eastward',range:70,fn:()=>leaveRoad(sc)});
  // the Kindling Wood, where it began
  for(const[x,y,f]of[[600,2250,0],[830,2470,1],[560,2470,2]])prop(y,()=>{shadow(x+2,y-2,18,5,.3);UPDATE_ART.draw('tw_stumps',f%2,0,x,y,40)},x);
  prop(2420,()=>{shadow(782,2418,40,7,.3);UPDATE_ART.draw('tw_logs',0,0,780,2420,82)},780);solid(746,2412,68,8);
  // campfires: rest once each trip
  campfire(sc,'cross','Crossroads fire',1420,2150);campfire(sc,'mill','Mill fire',1880,1740);
  // the overgrown way north: until all three clues are found, trees close the road from the crossroads to Millbrook Crossing
  if(p.clues.length<3)northBlock(sc,prop,solid);
  // the three bandit camps
  campArt(sc,'camp1',[[330,1720,'#5a3a2a'],[520,1710,'#6a2a22'],[290,1870,'#6a2a22']],[[480,1880,'crates'],[580,1800,'woodpile']]);
  campArt(sc,'camp2',[[1560,2640,'#4a3a32'],[1760,2650,'#4a3a32']],[[1560,2800,'barrels'],[1750,2810,'crates']]);
  campArt(sc,'camp3',[[2600,2070,'#5a3a2a'],[2810,2080,'#6a2a22']],[[2600,2240,'cart'],[2800,2230,'barrels']]);
  // the Charcoal Pits: smouldering kilns (glow loop, each out of step), smoke, sacks and tools
  for(const[x,y]of[[1475,2690],[1830,2700],[1640,2860]]){const ph=x*.013;
   prop(y,()=>{if(UPDATE_ART.has('kindling_charcoal_kiln')){shadow(x,y-2,44,11,.4);const t=Math.floor(G.time*2.2+ph*4)%6;K('charcoal_kiln',[0,1,2,3,2,1][t],x,y+6,104);
     K('charcoal_smoke',Math.floor(G.time*5+ph*6)%6,x+2,y-40,56);K('charcoal_smoke',Math.floor(G.time*5+ph*6+3)%6,x-6,y-58,48);if(Math.random()<.12)part(x+rnd(-12,12),y-46,{vy:-rnd(30,60),vx:rnd(-8,8),col:'rgba(150,140,130,.55)',size:5,life:1.4});cx.save();cx.globalCompositeOperation='lighter';glow(x,y-24,34,'#ff7a3a',.1+.05*Math.sin(G.time*3+x));cx.restore()}
    else{shadow(x,y,26,8,.4);cx.fillStyle='#1a1614';cx.beginPath();cx.ellipse(x,y-4,26,9,0,0,TAU);cx.fill();cx.save();cx.globalCompositeOperation='lighter';glow(x,y-6,30,'#ff7a3a',.18+.06*Math.sin(G.time*3+x));cx.restore();if(Math.random()<.08)part(x+rnd(-14,14),y-10,{vy:-rnd(30,60),vx:rnd(-6,6),col:'rgba(120,110,100,.5)',size:4,life:1})}},x);solid(x-38,y-14,76,14)}
  for(const[x,y,f]of[[1495,2800,0],[1545,2740,1],[1760,2875,2],[1825,2790,3]]){prop(y,()=>{shadow(x,y-2,20,6,.3);K('charcoal_props',f,x,y,50)},x);solid(x-18,y-10,36,10)}
  for(const c of CAMPS){const k=CAMP_CLUE[c];
   prop(k.y-1,()=>{if(p.camps.includes(c)&&!p.clues.includes(k.id)){KINDLING_ART.clue(k.id,k.x,k.y);cx.save();cx.globalCompositeOperation='lighter';glow(k.x,k.y-6,26,'#f0d890',0.2+0.1*Math.sin(G.time*3+k.x));cx.restore()}},k.x);
   sc.inter.push({x:k.x,y:k.y,label:'Search',name:k.name,range:60,fn:()=>searchCamp(sc,c)})}
  // Millbrook Crossing: Edda's mill on the south bank, and her bridge
  prop(MILL.y,()=>{shadow(MILL.x+4,MILL.y-2,78,13,.36);KINDLING_ART.mill(MILL.x,MILL.y)},MILL.x);solid(MILL.x-70,MILL.y-15,150,15);
  prop(1760,()=>{shadow(1661,1758,24,7,.32);vspr('crates',1660,1760,46)},1660);solid(1640,1750,40,12);
  if(!p.toll){sc.walls.push({...BAR});prop(BAR.y+14,()=>{if(sc.walls.some(isBar))UPDATE_ART.draw('tw_barricade',0,0,BAR.x+45,BAR.y+18,110)},BAR.x+45)}
  person(sc,'edda','Edda the Miller',EDDA.x,EDDA.y,EDDA_LOOK,()=>talkEdda(sc));
  // the Quarry Camp: a rock face behind Milo's cage, rubble and cut stone on the rim, Rook's tent and the hoist
  for(const[x,y,f]of[[1700,250,1],[1900,232,0],[2100,250,2]]){prop(y,()=>{if(!K('quarry_cliff',f,x,y,200))UPDATE_ART.draw('tw_stones',f%2,0,x,y,70)},x);solid(x-92,y-34,184,34)}
  for(const[x,y,n,f]of[[1640,420,'quarry_rocks',0],[2160,420,'quarry_blocks',0],[1620,700,'quarry_rocks',1],[2180,700,'quarry_blocks',2],[1800,720,'quarry_rocks',3],[2010,280,'quarry_blocks',1]]){
   prop(y,()=>{shadow(x+2,y-2,30,8,.3);if(!K(n,f,x,y,84))UPDATE_ART.draw('tw_stones',f%2,0,x,y,70)},x);solid(x-30,y-12,60,12)}
  prop(500,()=>TW.tent?TW.tent(1720,500,'#5a3a2a'):UPDATE_ART.draw('tw_tents',0,0,1720,500,90),1720);solid(1686,486,68,14);
  prop(500,()=>{if(!K('rook_tent',0,2080,500,150))UPDATE_ART.draw('tw_tents',1,0,2080,500,90)},2080);solid(2020,484,120,16);
  prop(630,()=>{shadow(2150,628,40,9,.3);K('quarry_winch',0,2150,630,108)},2150);solid(2108,616,84,14);
  prop(660,()=>TW.campfire(1900,660),1900);solid(1884,652,32,12);
  sc.freed=!!D().childFreed;const cage={x:CAGE.x-45,y:CAGE.y-45,w:90,h:40};sc.cageWall=cage;
  if(!sc.freed&&p.stage<3)sc.walls.push(cage);
  prop(CAGE.y+10,()=>{const f=sc.openAt==null?(sc.freed||p.stage>=3?3:0):Math.min(3,Math.floor((G.time-sc.openAt)*6));UPDATE_ART.draw('rescue_cage',f,0,CAGE.x,CAGE.y+20,110)},CAGE.x);
  // Milo: in the cage, or (after a fall on the way home) waiting at Edda's mill
  if(p.stage<3){sc.child=addChild(sc,CAGE.x,CAGE.y-2)}else{sc.child=addChild(sc,WAIT.x,WAIT.y);sc.child.waiting=true}
  sc.inter.push({x:CAGE.x,y:CAGE.y+50,label:'Open',name:'Milo’s cage',range:70,fn:()=>openCage(sc)});
  // dusk on the walk home
  prop(99990,()=>{if(PATH().stage>=3){cx.save();cx.fillStyle='rgba(30,20,60,.3)';cx.fillRect(G.camR.x-W/S,G.camR.y-H/S,W/S*2,H/S*2);cx.restore()}});
  return sc}
 function campArt(sc,id,tents,stuff){const prop=(y,draw,x)=>sc.props.push({y,draw:()=>{if(onScreen(x,y))draw()}});
  for(const[x,y,c]of tents){prop(y,()=>{if(!UPDATE_ART.draw('tw_tents',c==='#5a3a2a'?0:c==='#4a3a32'?2:1,0,x,y,82)){shadow(x,y+2,40,10,.35);cx.fillStyle=c;cx.beginPath();cx.moveTo(x-38,y);cx.lineTo(x,y-44);cx.lineTo(x+38,y);cx.closePath();cx.fill()}},x);sc.walls.push({x:x-34,y:y-14,w:68,h:14})}
  for(const[x,y,n]of stuff){prop(y,()=>{shadow(x,y-2,24,7,.32);vspr(n,x,y,n==='cart'?72:n==='woodpile'?60:46)},x);sc.walls.push({x:x-22,y:y-12,w:44,h:12})}
  const c=CLEAR.find(c=>c.id===id);prop(c.y+40,()=>{if(!PATH().camps.includes(id))TW.campfire(c.x+60,c.y+40)},c.x+60);sc.walls.push({x:c.x+44,y:c.y+32,w:32,h:12})}
 function campfire(sc,id,name,x,y){sc.props.push({y,draw:()=>{if(onScreen(x,y))TW.campfire(x,y)}});sc.walls.push({x:x-16,y:y-8,w:32,h:12});
  sc.inter.push({x,y,label:'Rest',name,range:70,fn:()=>{const used=sc.fires[id];dialog(name,id==='mill'?'Edda keeps this fire going for travellers. Few come any more.':'Someone camped here and left in a hurry. The ashes are still warm.',[
   used?{label:'You have already rested here on this trip.',disabled:true}:{label:typeof SUPPLIES!=='undefined'&&SUPPLIES.has('rations')?'Rest by the fire (heal fully)':'Rest by the fire (heal half your health)',fn:()=>{sc.fires[id]=true;healP(P.maxHp*(typeof SUPPLIES!=='undefined'&&SUPPLIES.has('rations')?1:.5));sfx('drink')}},{label:'Move on'}])}})}
 const person=(sc,id,name,x,y,look,talk)=>{const n=mkNpc({id,name,x,y,look,face:Math.PI/2});sc.npcs.push(n);sc.inter.push({npc:n,label:'Talk',name,range:80,fn:talk});return n};
 function leaveRoad(sc){const p=PATH();
  if(p.stage>=3&&sc.child&&!sc.child.waiting){if(foesLeft()){dialog('Road to Eastward','Not with foes at your heels. Clear them first.',[{label:'Right.'}]);return}
   if(Math.hypot(sc.child.x-P.x,sc.child.y-P.y)>130){dialog('Wait for Milo','Milo is catching up. Stay close.',[{label:'Wait for him.'}]);return}
   RUN.miloHome=true;endRun(false,'You brought Milo safely home to his family.');return}
  dialog('Road to Eastward',p.stage>=3?'Milo is still waiting at Edda’s mill. Head back to Thornwick anyway? Your progress on the road is kept.':'Head back to Thornwick? Broken camps stay broken, and your clues are kept.',[{label:'Return and prepare',fn:()=>endRun(false,'You retreated to prepare for Milo’s rescue.')},{label:'Keep going'}])}

 // the trees across the road north: a line across the road between the crossroads and the mill clearings
 const NB={x:1622,y:1997,ux:.857,uy:.514};
 function northBlock(sc,prop,solid){const walls=[];
  for(let s=-120;s<=120;s+=20)walls.push(solid(NB.x+NB.ux*s-16,NB.y+NB.uy*s-16,32,32));
  sc.northBlock={walls};
  for(let i=0,s=-112;s<=112;s+=32,i++){const x=Math.round(NB.x+NB.ux*s+(i%2?6:-6)),y=Math.round(NB.y+NB.uy*s+(i%2?10:0)),f=i%3;
   prop(y,()=>{if(!sc.northBlock)return;shadow(x+3,y-2,24,8,.32);UPDATE_ART.draw('tw_pines',f,0,x,y,104)},x)}
  prop(NB.y+60,()=>{if(sc.northBlock&&P&&Math.hypot(P.x-NB.x,P.y-NB.y)<200)label('Overgrown: search all three bandit camps first',NB.x,NB.y-120,'#eadfc6',true)},NB.x)}
 function openNorth(sc){if(!sc?.northBlock)return;const gone=sc.northBlock.walls;sc.walls=sc.walls.filter(w=>!gone.includes(w));sc.northBlock=null;
  for(let s=-100;s<=100;s+=50)burst(NB.x+NB.ux*s,NB.y+NB.uy*s-30,'#6a8a3a',10,180)}

 /* ---------- stage 0: the three camps ---------- */
 function searchCamp(sc,c){const p=PATH(),k=CAMP_CLUE[c];
  if(!p.camps.includes(c)){dialog(k.name,'The bandits are watching this camp. Drive them out first.',[{label:'Ready your blade.'}]);return}
  const first=!p.clues.includes(k.id);if(first){p.clues.push(k.id);save();xp(120);sfx('relic')}
  const n=p.clues.length;
  dialog(k.name,k.text+(first?`\n\nClues found: ${n} of 3.`:''),[{label:n>=3?'To Millbrook Crossing.':'Find the other camps.'}]);
  if(first&&n>=3)openNorth(sc);
  if(first&&n>=3&&p.stage<1){p.stage=1;save();setTimeout(()=>banner('Millbrook Crossing','The trees part on the road north of the crossroads. The clues all point to Edda’s bridge',3),400)}
  else if(first)setTimeout(()=>banner(`Clue ${n} of 3`,'The other camps may know more',2.2),400)}

 /* ---------- stage 1: Edda's bridge ---------- */
 function talkEdda(sc){const p=PATH();
  if(p.stage>=3){if(!p.cake){p.cake=true;SAVE.stew=true;save()}
   dialog('Edda the Miller',(p.rook==='spared'?'I watched a soldier walk past an hour ago, west, toward your village, with his head up. Your doing?\n\n':'')+'There he is, safe as a sack of flour! Here, both of you. Honey cake, still warm. It’ll put strength in your arms for the next long road.\n\nReceived: Edda’s honey cake (+25 max health on your next expedition).',[{label:'Thank you, Edda.'}],'Miller of Millbrook');return}
  if(enemies.some(e=>!e.dead&&e.enc==='toll')){dialog('Edda the Miller','Get them off my bridge first, Sir Knight! A week they’ve charged a toll in my own flour.',[{label:'Stay inside.'}],'Miller of Millbrook');return}
  if(p.clues.length<3){dialog('Edda the Miller','A boy? Gone missing? Light keep him.\n\nI see bandits on my bridge most days, and I keep my head down. They have camps all over this wood: the woodcutters’ huts to the north-west, the charcoal pits down south, the old waystation east of the crossroads. If anyone took a child, it was them.\n\nFind out where they took him. Then come back to me.',[{label:'I’ll search their camps.'}],'Miller of Millbrook');return}
  if(!p.toll){dialog('Edda the Miller','Hush! They’re on the bridge right now, the toll-takers. Clear them off, and I’ll tell you everything I saw.',[{label:'Stay inside.'}],'Miller of Millbrook');return}
  if(!p.badge){p.badge=true;p.edda=true;if(p.stage<2)p.stage=2;save();xp(100);
   sc.walls=sc.walls.filter(w=>!isBar(w));sfx('door');
   dialog('Edda the Miller','Thank the light. They crossed at dawn: three men and a cart, and a little boy riding on the big one’s shoulders, singing to keep himself brave. Their leader wore a Thornwick watch tabard, faded near white, with the raven still on it. The others called him Rook.\n\nHe paid my toll with threats and dropped this when he did. A watchman’s badge. Maybe it means something to somebody.\n\nTheir camp’s in the old quarry, past my bridge. I’ve pulled their barricade down. Mind yourself up there: Rook keeps a dozen men, and he was a soldier once.\n\nReceived: Rook’s watch badge.',[{label:'I’ll bring the boy back.'}],'Miller of Millbrook');banner('Over the bridge','The Quarry Camp lies north, up the quarry road',2.6);return}
  dialog('Edda the Miller','The quarry’s past my bridge. Bring that boy home, and I’ll have something warm waiting.',[{label:'I will.'}],'Miller of Millbrook')}

 /* ---------- stage 2: the Quarry Camp, five waves, then Rook ---------- */
 const QUARRY={x:1900,y:600};
 const QWAVES=[
  {name:'Rook’s lookouts',foes:['cutthroat','cutthroat','bowman','bowman']},
  {name:'The camp wakes',foes:['hbandit','cutthroat','cutthroat','bowman','bowman']},
  {name:'Rook’s hounds',foes:['wolf','wolf','wolf','wolf',{type:'alpha'}]},
  {name:'The heavy men',foes:['hbandit','hbandit','bowman','bowman','cutthroat','cutthroat']},
  {name:'Rook’s sworn men',foes:[{type:'hbandit',elite:true,name:'Brask, Rook’s Second'},{type:'cutthroat',elite:true,name:'Quick Jory'},'bowman','bowman','cutthroat']}];
 function startQuarry(sc,st){st.phase='waves';st.wave=-1;st.t=1.6;
  dialog('Quarry Camp','Lookouts shout from the quarry rim. Torches flare, one after another, all round the camp. In the middle of it all, a small figure grips the bars of a cage.\n\n“The knight!” Milo shouts. “I told you she’d send one!”\n\nFrom a tent, a hard voice: “Hold them off, lads. All of you.”',[{label:'Hold on, Milo.'}],'The Kindling Road');sfx('boss')}
 function tickQuarry(sc,st,dt){
  if(st.phase==='waves'){if(enemies.some(e=>!e.dead&&e.enc==='quarry'))return;st.t-=dt;if(st.t>0)return;
   st.wave++;if(st.wave<QWAVES.length){const w=QWAVES[st.wave];for(const q of w.foes)spawnFoe('quarry',QUARRY.x,QUARRY.y+40,280,q);banner(`Wave ${st.wave+1} of 5`,w.name,1.8);sfx('wave');st.t=2.4;
    if(st.wave>0&&P.st.roomHeal)healP(P.maxHp*P.st.roomHeal);return}
   st.phase='rookWait';st.t=.9;for(const p of picks)p.mag=true;return}
  if(st.phase==='rookWait'){st.t-=dt;if(st.t>0)return;st.phase='rookTalk';
   dialog('Rook','A tall man steps out of the largest tent, buckling on a Thornwick watch tabard, faded near white, the raven still on it.\n\n“That was my whole band. Every man I had.”\n\nHe draws two long knives.\n\n“Nine years I stood Hale’s wall. Then the Gloomhalls took my patrol in one night, and I ran. Deserters hang, knight. So we were going south, over the mountain road, and that road needed a wagon that won’t break. The boy’s father builds the wagon, the boy goes home. Nobody bleeds.\n\nToo late for that now. Let’s see what Thornwick sends these days.”',[{label:'Let the boy go.',fn:()=>rookFight(sc,st)}],'Deserter of the Thornwick watch')}}
 function rookFight(sc,st){st.phase='fight';const e=spawnEnemy('rook',QUARRY.x,QUARRY.y-90);e.enc='quarry';e.face=Math.PI/2;banner('Rook, the Deserter','',2.2);sfx('boss');shake(5)}
 function rookYield(e){const p=PATH();if(p.rook)return;e.state='yield';e.t=.6;e.asked=false;for(const o of enemies)if(o!==e&&!o.dead)killEnemy(o,true)}
 function rookAsk(e){const p=PATH();e.asked=true;
  dialog('Rook','Rook goes down on one knee in the quarry dust. One knife is gone; he lets the other fall.\n\n“Enough. Enough. You win, knight.” He laughs, short and bitter. “Go on, then. Finish it. Hale would.”',[
   {label:'Show him his old watch badge.',fn:()=>dialog('Rook','…Where did you get that? I thought it went in the river with the rest of me.\n\nHale never struck my name? After all of it?\n\n(He is quiet for a long moment. Behind him, Milo is humming.)\n\nOpen the cage, then. Boy, your father makes good buttons. Tell him I’m sorry.\n\nI’ll be at the north gate by sundown. Tell Hale to have the rope ready, or the roster.',[{label:'He’ll have the roster.',fn:()=>spareRook(e)}],'Deserter of the Thornwick watch')},
   {label:'Finish it.',fn:()=>{p.rook='fought';save();e.state='move';e.yielded=true;e.hp=1;hurtEnemy(e,999,0,0);setTimeout(()=>dialog('Quarry Camp','Rook falls back into the dust, and the quarry is very quiet. Under his tabard, sewn into the lining, is a Thornwick roster with his own name on it, never struck out.',[{label:'Open the cage.'}],'The Kindling Road'),900)}}],'Deserter of the Thornwick watch')}
 function spareRook(e){const p=PATH();p.rook='spared';save();xp(500);RUN.gold+=150;e.dead=true;enemies=enemies.filter(o=>o!==e);
  for(let i=0;i<20;i++)part(e.x+rnd(-30,30),e.y+rnd(-20,10),{vx:rnd(-30,30),vy:rnd(-40,-10),col:'rgba(200,190,170,.5)',size:4,life:.6});sfx('bless');
  banner('Rook keeps his word','He walks west, toward Thornwick. Open the cage.',3)}
 function openCage(sc){const p=PATH();
  if(sc.freed||p.stage>=3){sc.child.talk();return}
  if(!p.rook){dialog('Milo’s cage','A rusty lock, and Rook has the key. Not while his band holds the quarry.',[{label:'Stay back, Milo.'}]);return}
  sc.freed=true;sc.openAt=G.time;sc.walls=sc.walls.filter(w=>!(w.x===sc.cageWall.x&&w.y===sc.cageWall.y&&w.w===sc.cageWall.w));D().childFreed=true;p.stage=3;save();xp(200);sfx('door');
  dialog('Milo','You came! I knew Mum would send someone.\n\nI kept the kindling dry for her, the whole time. Can we go home now? I’ll stay right behind you, and if anything comes, I’ll hide, like Dad taught me.',[{label:'Stay close. We’re going home.'}],'Nessa and Corin’s son');
  banner('Milo is free','Lead him home: back over Edda’s bridge and down to the East Lane',3.4)}

 /* ---------- encounters along the road ---------- */
 const W_=(t,n)=>Array(n).fill(t);
 const ENC=[
  {id:'wood',x:700,y:2380,trig:230,spread:170,cond:()=>PATH().stage<3,waves:()=>[['wolf','wolf','wolf']]},
  {id:'cross',x:1500,y:2200,trig:200,spread:150,cond:()=>PATH().stage<3,waves:()=>[['cutthroat','bowman','wolf']]},
  {id:'camp1',x:420,y:1780,trig:260,spread:200,camp:true,cond:()=>!PATH().camps.includes('camp1'),
   waves:()=>[['cutthroat','cutthroat','bowman'],['hbandit','cutthroat','bowman','bowman'],[{type:'hbandit',elite:true,name:'Gask the Woodcutter'},'cutthroat','bowman']]},
  {id:'camp2',x:1650,y:2720,trig:250,spread:180,camp:true,cond:()=>!PATH().camps.includes('camp2'),
   waves:()=>[['cutthroat','cutthroat','bowman','bowman'],W_('wolf',4),[{type:'cutthroat',elite:true,name:'Soot-Hand Mabry'},'hbandit','bowman']]},
  {id:'camp3',x:2700,y:2150,trig:260,spread:200,camp:true,cond:()=>!PATH().camps.includes('camp3'),
   waves:()=>[['bowman','bowman','bowman','cutthroat'],['hbandit','hbandit','cutthroat'],[{type:'bowman',elite:true,name:'Long Wil'},'hbandit','cutthroat','cutthroat']]},
  // the toll-takers only gather on the bridge once you know to come (after the three clues)
  {id:'toll',x:1790,y:1640,trig:240,spread:150,cond:()=>PATH().clues.length>=3&&!PATH().toll,
   waves:()=>[['cutthroat','cutthroat','bowman'],['hbandit','bowman','bowman','cutthroat']],done:()=>{const p=PATH();p.toll=true;save();xp(150);setTimeout(()=>banner('The bridge is clear','Speak to Edda the miller',2.4),600)}},
  {id:'qroad',x:1830,y:1060,trig:200,spread:140,cond:()=>PATH().stage===2,waves:()=>[['wolf','wolf','cutthroat','bowman']]},
  {id:'quarry',x:1900,y:640,trig:300,special:true,cond:()=>PATH().stage===2&&!PATH().rook},
  // the walk home: pursuers, and Milo hides while you fight them
  {id:'chase1',x:1800,y:1220,trig:220,spread:160,cond:()=>PATH().stage>=3&&!!R().met,name:'Wolves at dusk',waves:()=>[W_('wolf',4)]},
  {id:'chase2',x:1500,y:2200,trig:230,spread:170,cond:()=>PATH().stage>=3&&!!R().met,name:()=>PATH().rook==='fought'?'Rook’s last men':'Bandits who fled the quarry',
   waves:()=>PATH().rook==='fought'?[['cutthroat','cutthroat','bowman','bowman'],[{type:'hbandit',elite:true,name:'Rook’s avenger'},'cutthroat']]:[['cutthroat','cutthroat','bowman'],['hbandit','bowman']]},
  {id:'chase3',x:700,y:2380,trig:220,spread:170,cond:()=>PATH().stage>=3&&!!R().met,name:'The pack',waves:()=>[['wolf','wolf','wolf',{type:'alpha'}]]}];
 function spawnFoe(enc,x,y,spread,q){const o=typeof q==='string'?{type:q}:q,s=TW.spotNear(x,y,spread),e=spawnEnemy(o.type,s.x,s.y,o);e.enc=enc;if(o.name)e.name=o.name;if(o.name)e.named=true;return e}
 function tickEnc(sc,dt){
  for(const enc of ENC){const st=sc.enc[enc.id];
   if(!st){if((!enc.cond||enc.cond())&&Math.hypot(P.x-enc.x,P.y-enc.y)<enc.trig){const s=sc.enc[enc.id]={wave:0,waves:enc.waves?enc.waves():[],t:0,done:false};
     if(enc.special){startQuarry(sc,s);continue}
     for(const q of s.waves[0])spawnFoe(enc.id,enc.x,enc.y,enc.spread,q);
     const nm=typeof enc.name==='function'?enc.name():enc.name;
     if(enc.camp){const c=CLEAR.find(c=>c.id===enc.id);banner(c.name,`Break the camp: ${s.waves.length} waves`,2.2);sfx('wave')}
     else if(nm){banner(nm,'Milo hides. Keep them off him.',2.4);sfx('wave')}
     else if(enc.id==='toll'){banner('Millbrook Crossing','Bandits are holding the miller’s bridge',2.4);sfx('wave')}}
    continue}
   if(st.done)continue;
   if(enc.special){tickQuarry(sc,st,dt);if(PATH().rook)st.done=true;continue}
   if(enemies.some(e=>!e.dead&&e.enc===enc.id)){st.t=0;continue}
   st.t+=dt;if(st.t<1.2)continue;st.t=0;st.wave++;
   if(st.wave<st.waves.length){for(const q of st.waves[st.wave])spawnFoe(enc.id,enc.x,enc.y,enc.spread,q);if(st.waves.length>1)banner(`Wave ${st.wave+1} of ${st.waves.length}`,'',1.4);continue}
   st.done=true;for(const p of picks)p.mag=true;sfx('win');
   if(enc.camp){const p=PATH();if(!p.camps.includes(enc.id)){p.camps.push(enc.id);save();xp(180);RUN.gold+=40}banner('The camp is broken','Search it for signs of Milo',2.4)}
   else if(enc.done)enc.done();else banner('The way is clear','',1.2)}}

 /* ---------- Rook: a duelist with two knives, thrown fans, and a charging rush ---------- */
 EDEF.rook={hp:1400,spd:130,r:15,dmg:15,gold:150,boss:true,name:'Rook, the Deserter',moves:[]};
 const ue=updateEnemy;updateEnemy=function(e,dt){if(e.type!=='rook')return ue.apply(this,arguments);rookAI(e,dt)};
 function rookAI(e,dt){e.anim+=dt;e.flash-=dt;e.moving=false;
  if(e.burn>0){e.burn-=dt;e.burnT-=dt;if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead)return}}
  if(e.state==='spawn'){e.t-=dt;if(e.t<=0){e.state='move';e.cd=1.2}return}
  if(e.state==='yield'){e.face=Math.PI/2;if(!e.asked){e.t-=dt;if(e.t<=0&&!G.modal)rookAsk(e)}return}
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx),reach=e.r+13,f=e.hp/e.maxHp,ph=f>.6?1:f>.3?2:3;
  if(ph!==e.ph){const first=e.ph===undefined;e.ph=ph;if(!first){if(ph===2){banner('Rook whistles','His last two men come running',2.2);for(let i=0;i<2;i++)spawnFoe('quarry',e.x,e.y,200,'cutthroat')}else{banner('Cornered','Rook fights like a wolf in a trap',2.2);shake(6)}sfx('wave')}}
  const sp=ph===3?1.3:1;e.dcd=(e.dcd||0)-dt;
  // a sidestep when you swing at him
  if(P.atkT>0&&d<120&&e.dcd<=0&&e.state==='move'){e.dcd=ph===3?.75:1.1;const s=Math.random()<.5?-1:1;e.dash={vx:-dy/d*s*520,vy:dx/d*s*520,t:.16};burst(e.x,e.y,'rgba(200,190,170,.6)',6,120)}
  if(e.dash){e.x+=e.dash.vx*dt;e.y+=e.dash.vy*dt;e.dash.t-=dt;if(e.dash.t<=0)e.dash=null}
  if(e.state==='move'){e.face=ang;e.cd-=dt*sp;
   if(d>230)step(e,dx/d,dy/d,e.spd*sp,dt);else if(d<100)step(e,-dx/d,-dy/d,e.spd*.8,dt);else step(e,-dy/d*e.side,dx/d*e.side,e.spd*.7*sp,dt);if(e.hw)e.side*=-1;
   if(e.cd<=0){const close=d<reach+50,opts=close?['combo','combo','charge']:ph===1?['fan','charge','fan']:['fan','charge','charge','fan'];const mv=opts[(e.mi=(e.mi||0)+1)%opts.length];
    e.mv=mv;e.state='wind';e.t={combo:.38,fan:.5,charge:.65}[mv]/(ph===3?1.15:1);e.windTotal=e.t;e.hits=0;e.ca=ang}}
  else if(e.state==='wind'){e.t-=dt;if(e.t>.14)e.ca=ang;e.face=e.ca;if(e.t<=0){
    if(e.mv==='combo'){e.state='slash';e.t=.12}
    else if(e.mv==='fan'){TW.fan(e,ang,ph===3?5:3,.2,410);for(const q of projs.slice(-(ph===3?5:3)))q.kind='knife';e.state='rec';e.t=.45;if(ph>=2&&!e.second){e.second=true;e.state='wind';e.t=.35;e.mv='fan'}else e.second=false}
    else{e.state='charge';e.t=.34;e.done=false;sfx('dash')}}}
  else if(e.state==='slash'){e.face=ang;e.t-=dt;if(e.t<=0){step(e,Math.cos(ang),Math.sin(ang),900,1/60);if(d<reach+38)hitTarget(e,P,e.dmg);sfx('swing');e.hits++;if(e.hits<(ph===3?4:3)){e.t=.22}else{e.state='rec';e.t=.6}}}
  else if(e.state==='charge'){e.t-=dt;step(e,Math.cos(e.ca),Math.sin(e.ca),560,dt);if(!e.done&&d<reach+12){e.done=true;hitTarget(e,P,e.dmg*1.4);P.vx+=Math.cos(e.ca)*420;P.vy+=Math.sin(e.ca)*420}if(e.t<=0||e.hw){e.state='rec';e.t=.75}}
  else{e.t-=dt;if(e.t<=0){e.state='move';e.cd=ph===3?.55:ph===2?.8:1.05}}
  collideRects(e,G.scene.walls);e.x=clamp(e.x,20,G.scene.w-20);e.y=clamp(e.y,30,G.scene.h-20)}
 // beaten down to a tenth of his health, Rook yields instead of falling, and you choose how it ends
 // (his health is padded while a blow lands, so no crit or bonus can carry him past the floor; the padding comes straight off)
 const he=hurtEnemy;hurtEnemy=function(e){if(e&&e.type==='rook'&&!e.arenaFoe&&!e.dead&&!e.yielded){if(e.state==='yield')return false;const floor=e.maxHp*.1,pad=1e7;
   e.hp+=pad;const r=he.apply(this,arguments);e.hp-=pad;if(e.hp<=floor){e.hp=floor;rookYield(e)}return r}
  return he.apply(this,arguments)};
 const de=drawEnemy;drawEnemy=function(e){if(e.type!=='rook')return de.apply(this,arguments);
  const sp=e.state==='spawn',k=sp?clamp(1-e.t/1.4,0,1):1,wind=e.state==='wind',x=e.x+(wind?Math.round(Math.sin(G.time*60))*2:0),y=e.y,dir=heroDir(e.face),fl=e.flash>0;
  cx.save();cx.globalAlpha=sp?k:1;shadow(x,y+1,16,6,.4);
  if(e.ph===3){cx.globalCompositeOperation='lighter';glow(x,y-30,46,'#ff5a3a',.22);cx.globalCompositeOperation='source-over'}
  const row=e.state==='yield'?0:(['wind','charge'].includes(e.state)&&e.mv!=='combo')||e.dash?4:dir,col=e.state==='yield'?0:wind||e.state==='slash'?2:e.moving?Math.floor(e.anim*6)%2:0;
  if(!UPDATE_ART.draw('kindling_rook_foe',col,row,x,y,72,cx,false,false,fl))human(x,y,Object.assign({},ROOK_LOOK,{face:e.face,moving:e.moving,walk:e.anim*8,flash:e.flash,scale:1.3}));
  if(wind&&e.mv==='charge'){cx.strokeStyle='rgba(255,120,80,.5)';cx.lineWidth=3;cx.beginPath();cx.moveTo(e.x,e.y-6);cx.lineTo(e.x+Math.cos(e.ca)*180,e.y-6+Math.sin(e.ca)*180);cx.stroke()}
  cx.restore();if(!sp)label(e.state==='yield'?'Rook (yielded)':'Rook, the Deserter',e.x,e.y-84,'#e3c07b',true)};

 /* ---------- setting out, Milo following, coming home ---------- */
 function start(){if(!active()||RUN)return;const p=PATH();transition(()=>{RUN={act:1,room:0,gold:0,shards:0,kills:0,bc:{},list:[],t:0,rescueChild:true,zone:'thornwood',miloStage:p.stage,milo:{flags:{}}};if(typeof SUPPLIES!=='undefined')SUPPLIES.begin();
  newPlayer(0,0);computeStats();P.hp=P.maxHp;clearWorld();G.scene=buildRoad();P.x=LANE.x;P.y=LANE.y-80;P.face=-Math.PI/2;G.cam.x=P.x;G.cam.y=P.y;trailPts=[];
  sfx('door');banner('The Kindling Road',['Find the bandit camps and search them for signs of Milo','Edda’s bridge, north of the crossroads','The Quarry Camp, across the river','Milo is waiting at Edda’s mill'][p.stage],3)})}
 // Milo walks in your footsteps (a trail of the places you have been), and hides when foes come near
 let trailPts=[];
 function follow(sc,n,dt){const p=PATH();if(p.stage<3&&!sc.freed)return;
  if(n.waiting){if(Math.hypot(P.x-n.x,P.y-n.y)<130){n.waiting=false;R().met=true;trailPts=[];dialog('Milo','You came back! Edda gave me milk and let me sleep by the wheel. Can we go home now?',[{label:'Stay close.'}],'Nessa and Corin’s son')}else return}
  R().met=true;
  const last=trailPts[trailPts.length-1];if(!last||Math.hypot(P.x-last[0],P.y-last[1])>20)trailPts.push([P.x,P.y]);if(trailPts.length>400)trailPts.shift();
  const near=enemies.some(e=>!e.dead&&Math.hypot(e.x-n.x,e.y-n.y)<340);
  if(near){n.moving=false;if(!n.hiding){n.hiding=true;ftext(n.x,n.y-50,'Milo hides','#d8ecff',13)}return}n.hiding=false;
  if(Math.hypot(P.x-n.x,P.y-n.y)<60){n.moving=false;return}
  while(trailPts.length>1&&Math.hypot(trailPts[0][0]-n.x,trailPts[0][1]-n.y)<14)trailPts.shift();
  const goal=trailPts[0]||[P.x,P.y],dx=goal[0]-n.x,dy=goal[1]-n.y,d=Math.hypot(dx,dy),far=Math.hypot(P.x-n.x,P.y-n.y),spd=far>260?n.speed*1.4:n.speed,s=Math.min(d,spd*dt);
  n.x+=dx/(d||1)*s;n.y+=dy/(d||1)*s;n.face=Math.atan2(dy,dx);n.walk+=s*Math.PI/12;n.moving=s>.01}
 let pendingReturn=null,mapOpen=false;
 const upd=update;update=function(dt){const r=upd.apply(this,arguments),sc=G.scene;if(!G.started||!sc)return r;
  const familyScene=sc.type==='village'||sc.id==='east_bakery';
  if(familyScene){
   const home=D().childHome?VILLAGE_LIFE.residentsHome()?'inside':'outside':null;
   if(sc.miloAtHome!==home)homeChild(sc);
   if(home&&!G.modal)familyWalk(sc,dt);
  }
  if(sc.kroad&&RUN&&!G.modal&&P){tickEnc(sc,dt);
   for(const c of CLEAR)if(Math.hypot(P.x-c.x,P.y-c.y)<c.r*.7&&!sc.seenCl?.[c.id]){(sc.seenCl??={})[c.id]=true;const fl=(D().found??=[]);if(!fl.includes(c.id)){fl.push(c.id);save();if(c.id!=='lane')banner(c.name,c.sub,1.8)}}
   if(sc.child)follow(sc,sc.child,dt);
   // the bridge barricade: a hint when you reach it
   if(sc.walls.some(isBar)&&Math.hypot(P.x-1800,P.y-1580)<90&&(!sc.barHint||G.time-sc.barHint>6)){sc.barHint=G.time;ftext(1800,1500,PATH().clues.length<3?'A toll barricade. Edda the miller may know who holds it.':'The toll-takers’ barricade','#eadfc6',13)}}
  return r};
 const end=endRun;endRun=function(victory,why){if(!RUN?.rescueChild)return end.apply(this,arguments);mapOpen=false;
  // only walking him out to the East Lane brings Milo home; falling on the way leaves him safe at Edda's mill
  const home=!!RUN.miloHome,fell=!home&&!/retreated/.test(why||''),freed=!!D().childFreed;
  if(home){D().childHome=true;D().childFreed=false;save();NPCX.ev('rescue')}
  pendingReturn=home?'east_bakery':'trail';const r=end.call(this,false,why);if(home){$('summary').dataset.outcome='return';const k=$('summary').querySelector('.summary-kicker');if(k)k.textContent='FAMILY REUNITED'}
  $('sumTitle').textContent=home?'Milo is home':fell?'The road continues':'Return to prepare';
  $('sumWhy').textContent=home?(PATH().rook==='spared'?'Nessa and Corin hold their son close. Somewhere west, a soldier is walking home too. Speak to Nessa to finish the quest.':'Nessa and Corin hold their son close. Speak to Nessa to finish the quest.')
   :freed?'Milo ran back to Edda’s mill and is safe there, waiting for you. Set out on the Kindling Road to bring him the rest of the way.'
   :`Your progress is kept. ${roadStep()}.`;
  try{const tr=document.createElement('tr');tr.innerHTML='<td></td><td></td>';tr.children[0].textContent='The Kindling Road';tr.children[1].textContent=roadStep();$('sumTable')?.appendChild(tr)}catch(e){}
  return r};
 $('sumBtn').addEventListener('click',e=>{if(!pendingReturn)return;e.stopImmediatePropagation();const at=pendingReturn;pendingReturn=null;$('summary').hidden=true;G.modal=false;clearKeys();transition(()=>{newPlayer(0,0);enterVillage(at==='trail'?undefined:at);if(at==='trail'){P.x=2280;P.y=665;G.cam.x=P.x;G.cam.y=P.y}})},true);
 // where the road stands, for the summary, the journal and the map
 function roadStep(){const p=PATH();if(D().childHome)return'Milo is home';
  if(p.stage===0){const left=CAMPS.filter(c=>!p.clues.includes(CAMP_CLUE[c].id)).length,broken=CAMPS.filter(c=>p.camps.includes(c)&&!p.clues.includes(CAMP_CLUE[c].id)).length;
   return broken?'Search the broken camp for clues':`Break the bandit camps (${3-left} of 3 clues)`}
  if(p.stage===1)return p.toll?'Speak to Edda the miller':'Clear the bandits off Edda’s bridge';
  if(p.stage===2)return'Break Rook’s camp in the old quarry';
  return D().childFreed?'Lead Milo home to the East Lane':'Free Milo'}

 /* ---------- the map of the road (Tab) ---------- */
 addEventListener('keydown',e=>{if(!G.started||!RUN?.rescueChild||!G.scene?.kroad)return;
  if(e.code==='Tab'&&$('dlg').hidden){e.preventDefault();e.stopImmediatePropagation();mapOpen=!mapOpen;G.modal=mapOpen||!$('pause').hidden||!$('dlg').hidden;clearKeys()}
  else if(mapOpen&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();mapOpen=false;G.modal=false;clearKeys()}},true);
 addEventListener('pointerdown',e=>{if(mapOpen){e.preventDefault();e.stopImmediatePropagation();mapOpen=false;G.modal=false;clearKeys()}},true);
 // touch screens have no Tab key: the pause menu offers the same map while you are on the road
 {const anchor=$('resumeBtn');if(anchor){const btn=document.createElement('button');btn.type='button';btn.id='roadMapBtn';btn.className=anchor.className.replace(/\bui-button\b/,'').trim()||'ghost';btn.textContent='Road map';btn.hidden=true;anchor.insertAdjacentElement('afterend',btn);
  btn.addEventListener('click',()=>{if(!RUN?.rescueChild||!G.scene?.kroad)return;$('pause').hidden=true;mapOpen=true;G.modal=true;clearKeys()});
  new MutationObserver(()=>{btn.hidden=!(RUN?.rescueChild&&G.scene?.kroad)}).observe($('pause'),{attributes:true,attributeFilter:['hidden']})}}
 const rw=render;render=function(){const r=rw.apply(this,arguments);if(!mapOpen||!G.scene?.kroad)return r;const vw=innerWidth,vh=innerHeight,found=D().found||[],p=PATH();
  const mh=Math.min(vh*.84,vw*.9*MH/MW),mw=mh*MW/MH,x0=(vw-mw)/2,y0=(vh-mh)/2,k=mw/MW,g=mainCx;g.save();g.setTransform(DPR,0,0,DPR,0,0);
  g.fillStyle='rgba(8,6,10,.72)';g.fillRect(0,0,vw,vh);g.fillStyle='#d8c49a';g.fillRect(x0-14,y0-14,mw+28,mh+28);g.strokeStyle='#6a4a2a';g.lineWidth=3;g.strokeRect(x0-14,y0-14,mw+28,mh+28);
  g.fillStyle='rgba(70,110,140,.7)';g.beginPath();g.moveTo(x0,y0+RT(0)*k);for(let x=0;x<=MW;x+=100)g.lineTo(x0+x*k,y0+RT(x)*k);for(let x=MW;x>=0;x-=100)g.lineTo(x0+x*k,y0+RB(x)*k);g.fill();
  g.lineCap='round';g.lineJoin='round';g.strokeStyle='#8a6a42';g.lineWidth=Math.max(3,124*k);for(const rd of ROADS){g.beginPath();g.moveTo(x0+rd[0][0]*k,y0+rd[0][1]*k);for(const q of rd.slice(1))g.lineTo(x0+q[0]*k,y0+q[1]*k);g.stroke()}
  g.textAlign='center';for(const c of CLEAR){const f=found.includes(c.id)||c.id==='lane',px=x0+c.x*k,py=y0+c.y*k,done=c.id.startsWith('camp')&&p.camps.includes(c.id);
   g.beginPath();g.arc(px,py,c.r*k*.8,0,TAU);g.fillStyle=done?'rgba(110,140,80,.6)':f?'rgba(150,120,80,.55)':'rgba(90,80,60,.25)';g.fill();
   g.fillStyle=f?'#2a1c10':'rgba(60,44,28,.6)';g.font=`700 ${Math.max(11,Math.round(mw/40))}px "Alegreya Sans", sans-serif`;g.fillText(f?c.name+(done?' ✓':''):'???',px,py+4)}
  if(P){const px=x0+P.x*k,py=y0+P.y*k,pl=1+.3*Math.sin(G.time*5);g.fillStyle='#c8402a';g.beginPath();g.arc(px,py,6*pl,0,TAU);g.fill();g.strokeStyle='#fff3d0';g.lineWidth=2;g.stroke()}
  g.fillStyle='#2a1c10';g.font=`600 ${Math.max(12,Math.round(mw/36))}px "Alegreya Sans", sans-serif`;g.fillText('The Kindling Road  ·  Next: '+roadStep(),vw/2,y0+mh-10);
  g.font='12px "Alegreya Sans", sans-serif';g.fillStyle='rgba(42,28,16,.75)';g.fillText('Tab, Esc or tap to close',vw/2,y0+mh+4);g.restore();return r};
 // the quest journal
 const journal=window.STORY_JOURNAL;window.STORY_JOURNAL=function(){const L=journal?journal():[];if(active()&&(typeof MAIN_STORY==='undefined'||MAIN_STORY.current()?.n!==3))L.push('• The Kindling Road: '+roadStep().toLowerCase()+'. (Tab shows the road’s map.)');return L};

 // session_save.js rebuilds a saved scene through this
 function buildCamp(){return buildRoad()}
 return{start,active,buildCamp,build:buildRoad,quest,path:PATH,step:roadStep,CLEAR,walkable,get mapOpen(){return mapOpen}};
})();
