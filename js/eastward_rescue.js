/* "The Kindling Road": Milo's rescue, a short path east of Eastward with its own story.
   The child is never a combat target (foes only chase the knight).
   Stops: 0 Kindling Wood (clues) > 1 Millbrook Crossing (Edda's bridge) > 2 Quarry Camp (Rook) > 3 Millbrook at dusk (the walk home).
   Story state lives in SAVE.eastward.path, so a retreat or a fall resumes at the furthest stop reached.
   The current stop is RUN.miloStage, so session_save.js can rebuild the right scene through buildCamp(). */
const EASTWARD_RESCUE=(()=>{
 const D=()=>SAVE.eastward??={};
 const PATH=()=>{const d=D();d.path??={stage:0,clues:[],badge:false,rook:null,edda:false,cake:false};if(d.childFreed&&d.path.stage<3)d.path.stage=3;return d.path};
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
  return'Our son Milo is missing in the Kindling Wood beyond the eastern lane. Please speak to Nessa about bringing him home.'}});
 NPCX.trade.corin.unshift({label:'Tell me about Milo.',fn:()=>NPCX.hub('nessa',true)});
 UPDATE_ART.register('npc_milo',[64,96],[3,4],'assets/village_life/npc_milo.png');
 UPDATE_ART.register('rescue_cage',[128,128],[4,1],'assets/village_life/rescue_cage.png');
 NPC_ART_NAMES.Milo='milo';NPC_ART.milo=UPDATE_ART.images.npc_milo;
 const active=()=>SAVE.quests?.nessa_milo?.state==='active'&&!D().childHome;
 function child(x,y){const n=mkNpc({id:'milo',name:'Milo',x,y,speed:65,artScale:.46,talk:()=>dialog('Milo',D().childHome?(PATH().rook==='spared'?'Mum made honey bread. The soldier said he’d show me the wall from the top one day, if Captain Hale lets him. Thank you for bringing me home.':'Mum made honey bread. Dad says I can help build a birdhouse tomorrow. Thank you for bringing me home.'):'I knew Mum would send someone. I kept the kindling dry for her, the whole time. Can we go home now?',[{label:'We will stay together.'}],'Nessa and Corin’s son')});n.milo=true;return n}
 function addChild(sc,x,y){const n=child(x,y);sc.npcs.push(n);sc.inter.push({npc:n,label:'Talk',name:'Milo',range:65,fn:n.talk});return n}

 /* ---------- the trail sign in Eastward ---------- */
 const STOP_NAMES=['the Kindling Wood','Millbrook Crossing','the Quarry Camp','Millbrook Crossing, with Milo'];
 function signText(){const p=PATH();return['Bootprints and a small dropped scarf lead into the trees.','The clues you found point east, to the old mill at Millbrook Crossing.','Edda the miller said the bandits’ camp is past her bridge, in the old quarry.','Milo is waiting at Edda’s mill. Bring him the rest of the way home.'][p.stage]}
 function trail(sc){if(sc._miloTrail)return;sc._miloTrail=true;sc.props.push({y:655,draw:()=>{if(active())UPDATE_ART.draw('tw_signs',1,0,2310,655,34)}});
  sc.inter.push({x:2310,y:660,label:'Follow',name:'The Kindling Road',range:56,fn:()=>active()?dialog('The Kindling Road',signText(),[{label:`Set out for ${STOP_NAMES[PATH().stage]}`,fn:start},{label:'Prepare first'}]):dialog('The Kindling Road','The lane is quiet.',[{label:'Back to the village'}])})}
 function homeChild(sc){sc.npcs=sc.npcs.filter(n=>!n.milo);sc.inter=sc.inter.filter(i=>!i.npc?.milo);if(!D().childHome)return;const night=VILLAGE_LIFE.hour()>=20||VILLAGE_LIFE.hour()<7;if(sc.type==='village'&&!night)addChild(sc,1805,670);else if(sc.id==='east_bakery'&&night)addChild(sc,405,245)}
 // Rook, if you spared him, keeps Hale's night watch by the north gate
 function rookAtGate(sc){if(sc.type!=='village'||!D().childHome||PATH().rook!=='spared'||sc.npcs.some(n=>n.id==='rook'))return;
  const n=mkNpc({id:'rook',name:'Rook',x:690,y:250,look:ROOK_LOOK,face:Math.PI/2});sc.npcs.push(n);   // stands his post
  sc.inter.push({npc:n,label:'Talk',name:'Rook',range:70,fn:()=>dialog('Rook',VILLAGE_LIFE.hour()>=20||VILLAGE_LIFE.hour()<7?'Night watch. Hale says I can earn the day watch back in a year. I told him I’d earn it in six months. He laughed. First time in a long while anyone laughed at something I said.':'Hale kept my name on the roll the whole time. Nine years on that wall, and I thought one bad night undid all of it. You could have cut me down. Why didn’t you?',[{label:'Everyone deserves a way home.'},{label:'Keep the gate safe.'}],'Night watch, Thornwick')})}
 const bv=buildVillage;buildVillage=function(){const sc=bv.apply(this,arguments);trail(sc);homeChild(sc);rookAtGate(sc);return sc};
 const bi=buildInterior;buildInterior=function(){const sc=bi.apply(this,arguments);if(sc.id==='east_bakery')homeChild(sc);return sc};
 const ev=enterVillage;enterVillage=function(){const r=ev.apply(this,arguments);trail(G.scene);homeChild(G.scene);rookAtGate(G.scene);return r};

 /* ---------- what Thornwick says about it ---------- */
 const fact=(id,keys,text)=>{if(NPC_KB[id])NPC_KB[id].facts.unshift({keys,text})};
 fact('hale',['rook','deserter','milo','watch'],()=>{const p=PATH();
  if(p.rook==='spared')return'Rook walked up to my gate at sundown and handed me his sword hilt-first. Nine years he stood that wall. I gave him the night watch and my worst glare. He’ll do.';
  if(p.rook==='fought')return'Rook. He was a good soldier once, before the Gloomhalls took his patrol. I should have gone looking for him. That one’s on me, not you.';
  if(p.badge)return'Rook? Alive, and stealing children? …He ran the night the curse took his patrol. I never struck his name from the roll. Tell him that, if you find him. Tell him the wall remembers its own.';
  return'The east lane’s been quiet. Too quiet, Nessa says. Her boy’s missing.'});
 fact('mira',['milo','rook','edda','mill'],()=>D().childHome?'Edda from Millbrook came in for salt and told the whole shop about you and Milo. She exaggerates. Mostly.':'Edda the miller trades flour for my salt. If anyone saw where those bandits went, it’s her. Her mill sits right on the east road.');
 fact('tobin',['milo','rook','song'],()=>PATH().rook==='spared'?'A deserter walks home to his captain and gets the night watch instead of a rope. Now that’s a song. I’m calling it “The Long Way Back to the Wall.”':'Little Milo used to sweep my porch for a honey biscuit. Bring him home and the biscuits are on me for a year.');

 /* ---------- drawing the path's scenes ---------- */
 const ROOK_LOOK={body:'#3a4a6a',trim:'#c9a25a',skin:'#c8a080',hair:'#2a2a2a',beard:'#3a3a3a',legs:'#2a2430',cape:'#5a2a2a',arm:'#3a4a6a'};
 const BANDIT_LOOK={body:'#4a3a30',skin:'#c8a080',hair:'#3a2a1a',hat:'#2a2420',legs:'#2a2420',arm:'#4a3a30'};
 const ROAD_W=2400,ROAD_H=1800;
 const FIRE=new Image();FIRE.src='assets/art/campfire.png';
 const EDDA_LOOK={body:'#7a6a4a',skin:'#e0b898',hair:'#c8c0b0',hairStyle:'long',apron:'#e8e0d0',trim:'#a8884a',legs:'#4a3a2a'};
 function paintTrail(g){
  const path=mk(ROAD_W,ROAD_H),pg=path.getContext('2d'),mask=mk(ROAD_W,ROAD_H),mg=mask.getContext('2d');
  UPDATE_ART.tile(pg,'tw_path',0,0,0,ROAD_W,ROAD_H,.5);
  // Binary pixel coverage keeps the texture crisp while grass tufts break the outline.
  mg.fillStyle='#fff';
  for(let y=244;y<ROAD_H;y+=4)for(let x=340;x<565;x+=4){
   const center=450+Math.sin(y*.014)*13,cap=Math.max(0,324-y),width=73+Math.sin(y*.047)*5+Math.sin(y*.109)*3;
   const inside=width-Math.hypot(x-center,cap),coverage=Math.max(0,Math.min(1,(inside+12)/25));
   const hash=((Math.imul(x+17,73856093)^Math.imul(y+31,19349663))>>>0)%1000/1000;
   if(hash<coverage)mg.fillRect(x,y,4,4);
  }
  pg.globalCompositeOperation='destination-in';pg.drawImage(mask,0,0);g.drawImage(path,0,0);
 }
 /* The river at Millbrook: uneven banks instead of a straight cut. Grass thins into damp earth, the water's edge breaks
    into pixel blocks with a wet highlight, and ferns and pebbles sit along both banks. The walls stay the plain
    rectangles in buildMill (y 304-380); the banks only wander a few pixels around them. */
 const RIVER_TOP=x=>300+Math.round(3*Math.sin(x*.031)+2*Math.sin(x*.083+1)),RIVER_BOT=x=>382+Math.round(3*Math.sin(x*.027+2)+2*Math.sin(x*.071));
 const hash=(x,y)=>((Math.imul(x+91,73856093)^Math.imul(y+13,19349663))>>>0)%1000/1000;
 function paintRiver(g){const MUD=['#3a3024','#45392a','#30281e'];
  for(let x=0;x<ROAD_W;x+=4){const t=RIVER_TOP(x),b=RIVER_BOT(x);   // damp earth, thinning into the grass
   for(let d=0;d<16;d+=4){const c=1-d/16;
    if(hash(x,t-4-d)<c*.9){g.fillStyle=MUD[(x/4+d/4)%3];g.fillRect(x,t-4-d,4,4)}
    if(hash(x,b+d)<c*.9){g.fillStyle=MUD[(x/4+d/4+1)%3];g.fillRect(x,b+d,4,4)}}}
  const w=mk(ROAD_W,ROAD_H),wg=w.getContext('2d'),m=mk(ROAD_W,ROAD_H),mg=m.getContext('2d');   // the water, its edge broken into blocks
  UPDATE_ART.tile(wg,'tw_stream',0,0,280,ROAD_W,130,.5);wg.fillStyle='rgba(20,40,60,.18)';wg.fillRect(0,280,ROAD_W,130);
  mg.fillStyle='#fff';for(let x=0;x<ROAD_W;x+=4)for(let y=284;y<400;y+=4){const d=Math.min(y-RIVER_TOP(x),RIVER_BOT(x)-y);if(d>=0&&hash(x,y)<Math.min(1,(d+4)/8))mg.fillRect(x,y,4,4)}
  wg.globalCompositeOperation='destination-in';wg.drawImage(m,0,0);g.drawImage(w,0,0);
  for(let x=0;x<ROAD_W;x+=4){const t=RIVER_TOP(x),b=RIVER_BOT(x);   // a damp rim, and broken light where water meets earth
   g.fillStyle='rgba(15,25,20,.35)';g.fillRect(x,t-2,4,2);g.fillRect(x,b,4,2);
   if(hash(x,1)<.6){g.fillStyle='rgba(210,235,240,.35)';g.fillRect(x,t+2,4,2)}
   if(hash(x,2)<.6){g.fillStyle='rgba(210,235,240,.3)';g.fillRect(x,b-4,4,2)}}
  for(let x=14;x<ROAD_W;x+=38){if(x>380&&x<520)continue;const j=Math.round(hash(x,7)*14)-7;   // ferns and pebbles, clear of the bridge
   UPDATE_ART.draw('tw_decals',hash(x,9)<.5?7:6,0,x+j,RIVER_TOP(x+j)-6,16,g);
   UPDATE_ART.draw('tw_decals',hash(x,11)<.5?7:6,0,x-j,RIVER_BOT(x-j)+14,16,g)}}
 function scene(label,floor=1){const sc=baseCombatScene(ROAD_W,ROAD_H,'rescue');sc.talk=true;sc.label=label;sc.stage=RUN.miloStage;
  sc.walls.push(...roadBorders());
  const bg=mk(ROAD_W,ROAD_H),g=bg.getContext('2d');UPDATE_ART.tile(g,'tw_floor',floor,0,0,ROAD_W,ROAD_H,.5);sc.bg=bg;sc.bgCtx=g;forestOutskirts(sc);return sc}
 function roadBorders(){return[{x:-40,y:-40,w:ROAD_W+80,h:80},{x:-40,y:0,w:80,h:ROAD_H+40},{x:ROAD_W-40,y:0,w:80,h:ROAD_H+40},{x:0,y:ROAD_H-40,w:ROAD_W,h:80}]}
 function forestOutskirts(sc){sc.roadDecorWalls=[];
  for(let y=130;y<ROAD_H-80;y+=145)for(let x=100;x<ROAD_W-80;x+=150){const h=hash(x,y),px=x+Math.round(hash(x,9)*46)-23,py=y+Math.round(hash(y,7)*40)-20;
   if(x<900&&y<720||Math.abs(px-450)<125||py>265&&py<425||h>.77)continue;
   const f=Math.floor(hash(x,y+1)*3),width=90+Math.round(hash(y,x)*24);sc.props.push({y:py,draw:()=>{if(Math.abs(px-G.cam.x)>W/S/2+150||Math.abs(py-G.cam.y)>H/S/2+180)return;shadow(px+3,py-2,width*.22,width*.07,.32);UPDATE_ART.draw('tw_pines',f,0,px,py,width)}});
   const wall={x:px-12,y:py-15,w:24,h:18};sc.walls.push(wall);sc.roadDecorWalls.push(wall);
  }
 }
 let roadWalls=null,roadScene=null;
 function migrateRoad(sc){if(sc?.type!=='rescue')return;
  if(sc!==roadScene||sc.walls!==roadWalls){const old=w=>w.x===-40&&w.y===-40&&w.w===980&&w.h===80||w.x===-40&&w.y===0&&w.w===80&&w.h===740||w.x===860&&w.y===0&&w.w===80&&w.h===740||w.x===0&&w.y===660&&w.w===900&&w.h===80;
   const hadOld=sc.walls.some(old);if(hadOld){sc.walls=sc.walls.filter(w=>!old(w));sc.walls.push(...roadBorders());for(const w of sc.walls)if(w.x===495&&w.y===304&&w.w===405&&w.h===76)w.w=ROAD_W-495}
   for(const w of sc.roadDecorWalls||[])if(!sc.walls.some(v=>v.x===w.x&&v.y===w.y&&v.w===w.w&&v.h===w.h))sc.walls.push({...w});
   roadScene=sc;roadWalls=sc.walls;
  }
  // The rescue camera stays within its terrain, including the top edge on tall displays.
  G.cam.x=Math.max(W/S/2,Math.min(sc.w-W/S/2,G.cam.x));G.cam.y=Math.max(H/S/2,Math.min(sc.h-H/S/2,G.cam.y));
 }
 // every prop gets a soft contact shadow, so it sits on the ground instead of floating on it
 const tree=(sc,x,y,kind='tw_pines',frame=0,w=100)=>{sc.props.push({y,draw:()=>{shadow(x+3,y-2,w*.22,w*.07,.32);UPDATE_ART.draw(kind,frame,0,x,y,w)}});sc.walls.push({x:x-12,y:y-15,w:24,h:18})};
 const prop=(sc,y,draw)=>sc.props.push({y,draw});
 const person=(sc,id,name,x,y,look,talk,title)=>{const n=mkNpc({id,name,x,y,look,face:Math.PI/2});sc.npcs.push(n);const i={npc:n,label:'Talk',name,range:80,fn:talk};sc.inter.push(i);return n};
 const R=()=>RUN.milo??={flags:{}};const flag=k=>R().flags[k];const setFlag=k=>{R().flags[k]=true;save()};
 const foesLeft=()=>enemies.some(e=>!e.dead);
 // leaving a stop: forward to the next one, or back home
 function exitNorth(sc,label,name,ok,next,why){sc.props.push({y:226,draw:()=>{if(ok())UPDATE_ART.draw('tw_signs',0,0,450,226,34)}});
  sc.inter.push({x:450,y:240,label,name,range:60,fn:()=>ok()?go(next):dialog(name,why,[{label:'Not yet.'}])})}
 function exitSouth(sc,name='Back to Eastward'){sc.inter.push({x:450,y:640,label:'Return',name,range:60,fn:()=>dialog(name,'Head back to Thornwick? Your progress on the road is kept.',[{label:'Return and prepare',fn:()=>endRun(false,'You retreated to prepare for Milo’s rescue.')},{label:'Keep going'}])})}

 /* stop 0: the Kindling Wood, three clues */
 const CLUES=[
  {id:'scarf',x:345,y:520,name:'A red scarf',text:'Milo’s red scarf, snagged on a bramble. In one corner, a little bee in yellow wool: Nessa’s stitching. He didn’t drop it. It was pulled from him.'},
  {id:'kindling',x:575,y:430,name:'Dropped kindling',text:'A bundle of kindling tied with baker’s twine, every stick the same length. Careful work. It lies where it fell; the small bootprints beside it run, then stop beside much larger ones.'},
  {id:'ruts',x:420,y:305,name:'Cart ruts',text:'Fresh cart ruts and heavy boots, three men at least, heading east toward the river. Between two of the bootprints, a wooden button carved like a bee. Corin’s work. The trail goes to the old mill at Millbrook Crossing.'}];
 function buildWood(){const sc=scene('The Kindling Road: Kindling Wood',0),p=PATH();paintTrail(sc.bgCtx);
  for(const[x,y,f]of[[110,210,0],[790,200,1],[130,460,2],[785,470,0],[250,140,1],[660,150,2],[160,620,1],[760,610,2]])tree(sc,x,y,'tw_pines',f);
  prop(sc,560,()=>{shadow(252,558,40,7,.3);UPDATE_ART.draw('tw_logs',0,0,250,560,82)});sc.walls.push({x:216,y:552,w:68,h:8});
  prop(sc,380,()=>{shadow(661,378,18,5,.3);UPDATE_ART.draw('tw_stumps',1,0,660,380,40)});
  for(const c of CLUES){prop(sc,c.y-1,()=>{if(!p.clues.includes(c.id)){KINDLING_ART.clue(c.id,c.x,c.y);cx.save();cx.globalCompositeOperation='lighter';glow(c.x,c.y-6,22,'#f0d890',0.18+0.08*Math.sin(G.time*3+c.x));cx.restore()}});
   sc.inter.push({x:c.x,y:c.y,label:'Search',name:c.name,range:60,fn:()=>{const first=!p.clues.includes(c.id);if(first){p.clues.push(c.id);save()}
    dialog(c.name,c.text+(first?`\n\nClues found: ${p.clues.length} of 3.`:''),[{label:p.clues.length>=3?'Follow the ruts east.':'Keep searching.'}]);
    if(first&&!flag('wolves')){setFlag('wolves');setTimeout(()=>{if(G.scene===sc){spawnEnemy('wolf',150,330);spawnEnemy('wolf',760,330);banner('Wolves','Something followed the smell of the bread',2)}},900)}
    if(p.clues.length>=3&&p.stage<1){p.stage=1;save();banner('The trail leads east','Follow the cart ruts to Millbrook Crossing',2.6)}}})}
  exitNorth(sc,'Follow','The cart ruts',()=>p.clues.length>=3&&!foesLeft(),1,p.clues.length<3?'The trail is faint. Search the wood for more signs of Milo first.':'Deal with the wolves first.');
  exitSouth(sc);return sc}

 /* stops 1 and 3: Millbrook Crossing, a river, Edda's mill and her bridge */
 function buildMill(dusk){const sc=scene(dusk?'The Kindling Road: Millbrook at dusk':'The Kindling Road: Millbrook Crossing',2),p=PATH(),g=sc.bgCtx;paintTrail(g);
  // the river across the middle, with natural banks, and Edda's bridge
  paintRiver(g);
  KINDLING_ART.bridge(g);
  sc.walls.push({x:0,y:304,w:405,h:76},{x:495,y:304,w:ROAD_W-495,h:76});
  // The foundation meets the south bank; the attached wheel dips into the river.
  const mill=KINDLING_ART.millLayout;
  prop(sc,mill.y,()=>{shadow(mill.x+4,mill.y-2,78,13,.36);KINDLING_ART.mill()});
  sc.walls.push({...mill.footprint});
  prop(sc,440,()=>{shadow(141,438,24,7,.32);vspr('crates',140,440,46)});prop(sc,560,()=>{shadow(601,558,26,7,.32);vspr('barrels',600,560,48)});sc.walls.push({x:578,y:548,w:44,h:12});
  for(const[x,y,f]of[[90,200,0],[810,190,1],[240,160,2],[680,150,0],[820,560,1],[90,600,2]])tree(sc,x,y,'tw_pines',f);
  // the bandits' toll barricade on the bridge, until the toll-takers are gone
  // (found by position, not identity: a reloaded save restores walls as copies)
  const toll=!flag('toll')&&!dusk&&p.stage<2;
  if(toll){sc.walls.push({...BAR});prop(sc,312,()=>{if(sc.walls.some(isBar))UPDATE_ART.draw('tw_barricade',0,0,450,312,110)})}
  person(sc,'edda','Edda the Miller',300,445,EDDA_LOOK,()=>talkEdda(sc,dusk),'Miller of Millbrook');
  if(toll&&!flag('tollFight')){setFlag('tollFight');setTimeout(()=>{if(G.scene!==sc)return;spawnEnemy('cutthroat',400,440);spawnEnemy('cutthroat',520,450);spawnEnemy('bowman',460,410);banner('Millbrook Crossing','Bandits are holding the miller’s bridge',2.4)},700)}
  if(dusk){sc.freed=true;sc.child=addChild(sc,450,600);
   prop(sc,9998,()=>{cx.save();cx.fillStyle='rgba(30,20,60,.32)';cx.fillRect(0,0,ROAD_W,ROAD_H);cx.restore()});   // dusk wash, drawn last
   // the wolves wait until you are over the bridge
   sc.tick=()=>{if(!flag('dusk')&&P.y>400){setFlag('dusk');for(const[x,y]of[[120,470],[780,470],[700,240]])spawnEnemy('wolf',x,y);banner('Wolves at dusk','Keep them off Milo. He’ll stay behind you.',2.6)}};
   sc.inter.push({x:450,y:640,label:'Home',name:'Road to Eastward',range:64,fn:()=>{if(foesLeft()){dialog('Road to Eastward','Not with wolves at your heels. Clear them first.',[{label:'Right.'}]);return}
    if(Math.hypot(sc.child.x-P.x,sc.child.y-P.y)>120){dialog('Wait for Milo','Milo is catching up. Stay close.',[{label:'Wait for him.'}]);return}
    RUN.miloHome=true;endRun(false,'You brought Milo safely home to his family.')}})}
  else{exitNorth(sc,'Cross','Over the bridge',()=>!foesLeft()&&p.badge,2,foesLeft()?'The bandits still hold the bridge.':'Speak to Edda the miller first. She saw where they went.');exitSouth(sc)}
  return sc}
 const BAR={x:405,y:296,w:90,h:14},isBar=w=>w.x===BAR.x&&w.y===BAR.y&&w.w===BAR.w&&w.h===BAR.h;
 function talkEdda(sc,dusk){const p=PATH();
  if(dusk){if(!p.cake){p.cake=true;SAVE.stew=true;save()}
   dialog('Edda the Miller',(p.rook==='spared'?'I watched a soldier walk past an hour ago, west, toward your village, with his head up. Your doing?\n\n':'')+'There he is, safe as a sack of flour! Here, both of you. Honey cake, still warm. It’ll put strength in your arms for the next long road.\n\nReceived: Edda’s honey cake (+25 max health on your next expedition).',[{label:'Thank you, Edda.'}],'Miller of Millbrook');return}
  if(foesLeft()){dialog('Edda the Miller','Get them off my bridge first, Sir Knight! A week they’ve charged a toll in my own flour.',[{label:'Stay inside.'}],'Miller of Millbrook');return}
  if(sc.walls.some(isBar)){sc.walls=sc.walls.filter(w=>!isBar(w));setFlag('toll')}
  if(!p.badge){p.badge=true;p.edda=true;if(p.stage<2)p.stage=2;save();
   dialog('Edda the Miller','Thank the light. They crossed at dawn: three men and a cart, and a little boy riding on the big one’s shoulders, singing to keep himself brave. Their leader wore a Thornwick watch tabard, faded near white, with the raven still on it. The others called him Rook.\n\nHe paid my toll with threats and dropped this when he did. A watchman’s badge. Maybe it means something to somebody.\n\nTheir camp’s in the old quarry, past my bridge.\n\nReceived: Rook’s watch badge.',[{label:'I’ll bring the boy back.'}],'Miller of Millbrook');banner('Over the bridge','The quarry camp lies to the north',2.4);return}
  dialog('Edda the Miller','The quarry’s past my bridge. Bring that boy home, and I’ll have something warm waiting.',[{label:'I will.'}],'Miller of Millbrook')}

 /* stop 2: the Quarry Camp, Rook */
 function buildCamp(){if(RUN?.miloStage!==undefined&&RUN.miloStage!==2)return build(RUN.miloStage);
  const sc=scene('The Kindling Road: Quarry Camp',1),p=PATH();paintTrail(sc.bgCtx);sc.freed=!!D().childFreed;sc.openAt=sc.freed?G.time-2:null;
  for(const[x,y]of [[110,210],[790,200],[130,460],[785,470],[290,170],[620,170]])tree(sc,x,y);
  for(const[x,y]of[[80,320],[820,330]]){prop(sc,y,()=>{shadow(x+2,y-2,22,6,.32);UPDATE_ART.draw('tw_stones',0,0,x,y,56)});sc.walls.push({x:x-22,y:y-12,w:44,h:12})}
  prop(sc,310,()=>{shadow(222,307,46,10,.34);UPDATE_ART.draw('tw_tents',1,0,220,310,100)});sc.walls.push({x:180,y:275,w:80,h:35});
  prop(sc,320,()=>{shadow(702,317,46,10,.34);UPDATE_ART.draw('tw_tents',0,0,700,320,100)});sc.walls.push({x:660,y:285,w:80,h:35});
  prop(sc,470,()=>{shadow(560,472,22,7,.35);artCell(FIRE,Math.floor(G.time*8)%4,0,64,64,560,476,.9);cx.save();cx.globalCompositeOperation='lighter';glow(560,456,70,'#ffb050',.35);cx.restore()});sc.walls.push({x:544,y:462,w:32,h:12});
  const cage={x:405,y:185,w:90,h:40};sc.cageWall=cage;if(!sc.freed)sc.walls.push(cage);
  sc.child=addChild(sc,450,218);prop(sc,230,()=>{const f=sc.openAt==null?0:Math.min(3,Math.floor((G.time-sc.openAt)*6));UPDATE_ART.draw('rescue_cage',f,0,450,240,110)});
  // Rook and his two men, until you decide how this ends
  if(!p.rook&&!sc.freed){sc.rookNpc=person(sc,'rook','Rook',450,330,ROOK_LOOK,()=>talkRook(sc),'Deserter of the Thornwick watch');
   sc.men=[person(sc,'bandit_a','Bandit',360,350,BANDIT_LOOK,()=>talkRook(sc)),person(sc,'bandit_b','Bandit',545,345,BANDIT_LOOK,()=>talkRook(sc))];
   sc.tick=()=>{if(!sc.metRook&&!G.modal&&Math.hypot(P.x-450,P.y-330)<170){sc.metRook=true;talkRook(sc)}}}
  else if(p.rook==='fought'&&!flag('rookDown')&&!sc.freed)fightRook(sc,true);
  sc.inter.push({x:450,y:275,label:'Open',name:'Milo’s cage',range:66,fn:()=>{if(sc.freed){sc.child.talk();return}
   if(foesLeft()||sc.rookNpc){dialog('Milo’s cage','Not while Rook’s band is standing here.',[{label:'Stay back, Milo.'}]);return}
   sc.freed=true;sc.openAt=G.time;sc.walls=sc.walls.filter(w=>w!==cage);D().childFreed=true;PATH().stage=3;save();banner('Milo is free','Stay close and lead him back over Edda’s bridge.',3)}});
  sc.inter.push({x:450,y:605,label:'Return',name:'Back to Millbrook',range:64,fn:()=>{if(!sc.freed){dialog('Back to Millbrook','Milo is still in the camp. You can return to prepare and try again.',[{label:'Return and prepare',fn:()=>endRun(false,'You retreated to prepare for Milo’s rescue.')},{label:'Stay and help Milo'}]);return}
   if(Math.hypot(sc.child.x-P.x,sc.child.y-P.y)>110){dialog('Wait for Milo','Milo is catching up. Stay close and bring him to the trail.',[{label:'Wait here for him.'}]);return}
   go(3)}});
  return sc}
 function talkRook(sc){const p=PATH();if(p.rook)return;
  dialog('Rook','That’s close enough. You’re Thornwick’s knight. I know the look; I wore it.\n\nNine years I stood Hale’s wall. Then the Gloomhalls took my whole patrol in one night, and I ran. Deserters hang. So we’re going south, over the mountain road, and that road needs a wagon that won’t break. The boy’s father is the best carpenter in three valleys. He builds us the wagon, he gets his son back. Nobody bleeds.\n\nThe boy’s fed. He’s warm. He sings. I’m not a monster, knight. Just a man out of choices.',[
   ...(p.badge?[{label:'Show him his old watch badge.',fn:()=>dialog('Rook','…Where did you get that? I thought it went in the river with the rest of me.\n\nHale never struck my name? After all of it?\n\n(He is quiet for a long moment. Behind him, Milo is humming.)\n\nOpen the cage, lads. Go on, scatter, you’re free of me. Boy, your father makes good buttons. Tell him I’m sorry.\n\nI’ll be at the north gate by sundown. Tell Hale to have the rope ready, or the roster.',[{label:'He’ll have the roster.',fn:()=>spareRook(sc)}],'Deserter of the Thornwick watch')}]:[]),
   {label:'Let the boy go, or I’ll make you.',fn:()=>dialog('Rook','Then I’m sorry for both of us.',[{label:'…',fn:()=>{p.rook='fought';save();fightRook(sc)}}],'Deserter of the Thornwick watch')},
   {label:'(Step back and prepare)',fn:()=>{sc.metRook=false;P.y=Math.max(P.y,560)}}],'Deserter of the Thornwick watch')}
 function clearRook(sc){sc.npcs=sc.npcs.filter(n=>n!==sc.rookNpc&&!(sc.men||[]).includes(n));sc.inter=sc.inter.filter(i=>i.npc!==sc.rookNpc&&!(sc.men||[]).includes(i.npc));sc.rookNpc=null;sc.men=[]}
 function spareRook(sc){const p=PATH();p.rook='spared';save();clearRook(sc);
  for(let i=0;i<20;i++)part(450+rnd(-80,80),330+rnd(-20,20),{vx:rnd(-30,30),vy:rnd(-40,-10),col:'rgba(200,190,170,.5)',size:4,life:.6});
  sc.freed=true;sc.openAt=G.time;sc.walls=sc.walls.filter(w=>w!==sc.cageWall);D().childFreed=true;p.stage=3;save();sfx('bless');
  banner('Milo is free','Rook keeps his word. Lead Milo back over Edda’s bridge.',3.2)}
 function fightRook(sc,again){clearRook(sc);sc.tick=null;
  const rook=spawnEnemy('cutthroat',450,330,{elite:true});rook.name='Rook, the Deserter';rook.rook=true;
  spawnEnemy('bowman',360,300);spawnEnemy('bowman',545,300);spawnEnemy('hbandit',450,420);
  banner(again?'Rook’s band':'Rook, the Deserter','',1.8);
  sc.tick=()=>{if(!flag('rookDown')&&!foesLeft()){setFlag('rookDown');banner('The camp falls quiet','Open the cage. Milo is waiting.',2.4)}}}

 /* ---------- moving along the road ---------- */
 const ENTRY=[[450,600],[450,600],[450,590],[450,250]];
 function build(stage){return stage===0?buildWood():stage===1?buildMill(false):stage===3?buildMill(true):buildCamp()}
 function go(stage){transition(()=>{RUN.miloStage=stage;R().flags=Object.fromEntries(Object.entries(R().flags).filter(([k])=>['wolves','toll','tollFight','rookDown'].includes(k)));
  clearWorld();G.scene=build(stage);const[x,y]=ENTRY[stage];P.x=x;P.y=y;P.face=stage===3?Math.PI/2:-Math.PI/2;G.cam.x=x;G.cam.y=y;
  if(G.scene.child&&G.scene.freed){G.scene.child.x=x;G.scene.child.y=y+30}
  banner(['Kindling Wood','Millbrook Crossing','The Quarry Camp','Millbrook at dusk'][stage],['Search for signs of Milo','The old mill on the east road','Rook’s camp','Bring Milo home'][stage],2.2)})}
 function start(){if(!active()||RUN)return;const p=PATH();transition(()=>{RUN={act:1,room:0,gold:0,shards:0,kills:0,bc:{},list:[],t:0,rescueChild:true,zone:'thornwood',miloStage:p.stage,milo:{flags:{}}};if(typeof SUPPLIES!=='undefined')SUPPLIES.begin();newPlayer(0,0);computeStats();
  clearWorld();G.scene=build(p.stage);const[x,y]=p.stage===3?[450,250]:ENTRY[p.stage];P.x=x;P.y=y;P.face=-Math.PI/2;G.cam.x=x;G.cam.y=y;
  banner('The Kindling Road',['Search the Kindling Wood for signs of Milo','Millbrook Crossing, on the east road','The Quarry Camp','Milo is waiting at Edda’s mill'][p.stage],3)})}

 let homePhase=null,pendingReturn=null;
 const upd=update;update=function(dt){const r=upd.apply(this,arguments),sc=G.scene;if(!G.started||!sc)return r;migrateRoad(sc);const phase=(VILLAGE_LIFE.hour()>=20||VILLAGE_LIFE.hour()<7)?'night':'day';if(sc.type==='village'&&homePhase!==phase){homePhase=phase;homeChild(sc)}
  if(sc.type==='rescue'&&sc.tick&&!G.modal)sc.tick(dt);
  const n=sc.child||sc.npcs.find(n=>n.milo);if(n&&!G.modal&&(sc.freed||D().childHome)){let target=sc.type==='village'?sc.npcs.find(n=>n.id==='nessa'):null;if(!target)target=sc.type==='rescue'?P:{x:385+Math.sin(G.time/8)*80,y:270};const distance=Math.hypot(target.x-n.x,target.y-n.y);if(distance>45){if(!n.followPath?.length||G.time>(n.nextFollowPath||0)){n.followPath=VILLAGER_ROUTINES.route(sc,n,[target.x,target.y]);n.nextFollowPath=G.time+1.2}let goal=n.followPath[0]||[target.x,target.y];if(Math.hypot(goal[0]-n.x,goal[1]-n.y)<4){n.followPath.shift();goal=n.followPath[0]||[target.x,target.y]}const dx=goal[0]-n.x,dy=goal[1]-n.y,d=Math.hypot(dx,dy),step=Math.min(d,n.speed*dt);n.x+=dx/(d||1)*step;n.y+=dy/(d||1)*step;collideRects(n,sc.walls);n.face=Math.atan2(dy,dx);n.walk+=step*Math.PI/12;n.moving=step>.01}else n.moving=false}
  return r};
 const end=endRun;endRun=function(victory,why){if(!RUN?.rescueChild)return end.apply(this,arguments);
  // only walking him out of Millbrook brings Milo home; falling on the way leaves him safe at Edda's mill
  const home=!!RUN.miloHome,fell=!home&&!/retreated/.test(why||''),freed=!!D().childFreed;
  if(home){D().childHome=true;D().childFreed=false;save();NPCX.ev('rescue')}
  pendingReturn=home?'east_bakery':'trail';const r=end.call(this,false,why);if(home){$('summary').dataset.outcome='return';const k=$('summary').querySelector('.summary-kicker');if(k)k.textContent='FAMILY REUNITED'}
  $('sumTitle').textContent=home?'Milo is home':fell?'The road continues':'Return to prepare';
  $('sumWhy').textContent=home?(PATH().rook==='spared'?'Nessa and Corin hold their son close. Somewhere west, a soldier is walking home too. Speak to Nessa to finish the quest.':'Nessa and Corin hold their son close. Speak to Nessa to finish the quest.')
   :freed?'Milo is safe at Edda’s mill, waiting for you. Set out from the Kindling Road to bring him the rest of the way.'
   :`Your progress is kept. Next time you set out, the road starts at ${STOP_NAMES[PATH().stage]}.`;return r};
 $('sumBtn').addEventListener('click',e=>{if(!pendingReturn)return;e.stopImmediatePropagation();const at=pendingReturn;pendingReturn=null;$('summary').hidden=true;G.modal=false;clearKeys();transition(()=>{newPlayer(0,0);enterVillage(at==='trail'?undefined:at);if(at==='trail'){P.x=2280;P.y=665;G.cam.x=P.x;G.cam.y=P.y}})},true);
 return{start,active,buildCamp,build,quest,path:PATH};
})();
