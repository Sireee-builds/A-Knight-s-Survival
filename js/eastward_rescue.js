/* A persistent, optional family rescue. The child is never a combat target. */
const EASTWARD_RESCUE=(()=>{
 const D=()=>SAVE.eastward??={};
 const quest={id:'nessa_milo',title:'Bring Milo Home',goal:{type:'rescue',id:'milo',n:1},reward:{gold:200,shards:3},ask:'Our son Milo went gathering kindling beyond the eastern lane. Bandits took him to their camp. Corin found the trail, but we cannot face them alone. Please bring our boy home. Follow the marked trail at the eastern end of the north lane.',done:'Milo is home. I have held that sentence in my heart all day. Thank you for bringing our family back together.'};
 NPC_KB.nessa.quest=quest;
 for(const id of ['nessa','corin'])NPC_KB[id].facts.unshift({keys:['milo','son','child','rescue','family'],text:()=>D().childHome?'Milo is safely home. We will never forget what you did for us.':'Our son Milo is missing beyond the eastern lane. Please speak to Nessa about bringing him home.'});
 NPCX.trade.corin.unshift({label:'Tell me about Milo.',fn:()=>NPCX.hub('nessa',true)});
 UPDATE_ART.register('npc_milo',[64,96],[3,4],'assets/village_life/npc_milo.png');
 UPDATE_ART.register('rescue_cage',[128,128],[4,1],'assets/village_life/rescue_cage.png');
 NPC_ART_NAMES.Milo='milo';NPC_ART.milo=UPDATE_ART.images.npc_milo;
 const active=()=>SAVE.quests?.nessa_milo?.state==='active'&&!D().childHome;
 function child(x,y){const n=mkNpc({id:'milo',name:'Milo',x,y,speed:65,artScale:.46,talk:()=>dialog('Milo',D().childHome?'Mum made honey bread. Dad says I can help build a birdhouse tomorrow. Thank you for bringing me home.':'I knew Mum would send someone. Can we go home now?',[{label:'We will stay together.'}],'Nessa and Corin’s son')});n.milo=true;return n}
 function addChild(sc,x,y){const n=child(x,y);sc.npcs.push(n);sc.inter.push({npc:n,label:'Talk',name:'Milo',range:65,fn:n.talk});return n}
 function trail(sc){if(sc._miloTrail)return;sc._miloTrail=true;sc.props.push({y:655,draw:()=>{if(active())UPDATE_ART.draw('tw_signs',1,0,2310,655,34)}});sc.inter.push({x:2310,y:660,label:'Follow',name:'Milo’s trail',range:56,fn:()=>active()?dialog('The eastern trail','Bootprints and a small dropped scarf lead into the trees. The bandit camp is close.',[{label:'Follow the trail to Milo',fn:start},{label:'Prepare first'}]):dialog('The eastern trail','The lane is quiet.',[{label:'Back to the village'}])})}
 function homeChild(sc){sc.npcs=sc.npcs.filter(n=>!n.milo);sc.inter=sc.inter.filter(i=>!i.npc?.milo);if(!D().childHome)return;const night=VILLAGE_LIFE.hour()>=20||VILLAGE_LIFE.hour()<7;if(sc.type==='village'&&!night)addChild(sc,1805,670);else if(sc.id==='east_bakery'&&night)addChild(sc,405,245)}
 const bv=buildVillage;buildVillage=function(){const sc=bv.apply(this,arguments);trail(sc);homeChild(sc);return sc};
 const bi=buildInterior;buildInterior=function(){const sc=bi.apply(this,arguments);if(sc.id==='east_bakery')homeChild(sc);return sc};
 const ev=enterVillage;enterVillage=function(){const r=ev.apply(this,arguments);trail(G.scene);homeChild(G.scene);return r};
 function paintTrail(g){
  const path=mk(900,700),pg=path.getContext('2d'),mask=mk(900,700),mg=mask.getContext('2d');
  UPDATE_ART.tile(pg,'tw_path',0,0,0,900,700,.5);
  // Binary pixel coverage keeps the texture crisp while grass tufts break the outline.
  mg.fillStyle='#fff';
  for(let y=244;y<700;y+=4)for(let x=340;x<565;x+=4){
   const center=450+Math.sin(y*.014)*13,cap=Math.max(0,324-y),width=73+Math.sin(y*.047)*5+Math.sin(y*.109)*3;
   const inside=width-Math.hypot(x-center,cap),coverage=Math.max(0,Math.min(1,(inside+12)/25));
   const hash=((Math.imul(x+17,73856093)^Math.imul(y+31,19349663))>>>0)%1000/1000;
   if(hash<coverage)mg.fillRect(x,y,4,4);
  }
  pg.globalCompositeOperation='destination-in';pg.drawImage(mask,0,0);g.drawImage(path,0,0);
 }
 function buildCamp(){const sc=baseCombatScene(900,700,'rescue');sc.talk=true;sc.label='Milo’s trail — the bandit camp';sc.freed=!!D().childFreed;sc.openAt=sc.freed?G.time-2:null;
  sc.walls.push({x:-40,y:-40,w:980,h:80},{x:-40,y:0,w:80,h:740},{x:860,y:0,w:80,h:740},{x:0,y:660,w:900,h:80});
  const bg=mk(900,700),g=bg.getContext('2d');UPDATE_ART.tile(g,'tw_floor',1,0,0,900,700,.5);paintTrail(g);sc.bg=bg;
  for(const[x,y]of [[110,210],[790,200],[130,460],[785,470],[290,170],[620,170]]){sc.props.push({y,draw:()=>UPDATE_ART.draw('tw_pines',0,0,x,y,100)});sc.walls.push({x:x-12,y:y-15,w:24,h:18})}
  sc.props.push({y:310,draw:()=>UPDATE_ART.draw('tw_tents',1,0,220,310,100)});sc.walls.push({x:180,y:275,w:80,h:35});
  sc.props.push({y:320,draw:()=>UPDATE_ART.draw('tw_tents',0,0,700,320,100)});sc.walls.push({x:660,y:285,w:80,h:35});
  const cage={x:405,y:185,w:90,h:40};sc.cageWall=cage;if(!sc.freed)sc.walls.push(cage);
  sc.child=addChild(sc,450,218);sc.props.push({y:230,draw:()=>{const f=sc.openAt==null?0:Math.min(3,Math.floor((G.time-sc.openAt)*6));UPDATE_ART.draw('rescue_cage',f,0,450,240,110)}});
  sc.inter.push({x:450,y:275,label:'Open',name:'Milo’s cage',range:66,fn:()=>{if(sc.freed){sc.child.talk();return}if(enemies.some(e=>!e.dead)){dialog('Milo’s cage','The guards are still close. Clear the camp before opening the latch.',[{label:'Stay back, Milo.'}]);return}sc.freed=true;sc.openAt=G.time;sc.walls=sc.walls.filter(w=>w!==cage);D().childFreed=true;save();banner('Milo is free','Stay close and lead him to the southern trail.',3)}});
  sc.inter.push({x:450,y:605,label:'Return',name:'Trail to Eastward',range:64,fn:()=>sc.freed?(Math.hypot(sc.child.x-P.x,sc.child.y-P.y)<110?endRun(false,'You brought Milo safely home to his family.'):dialog('Wait for Milo','Milo is catching up. Stay close and bring him to the trail.',[{label:'Wait here for him.'}])):dialog('Trail to Eastward','Milo is still in the camp. You can return to prepare and try again.',[{label:'Return and prepare',fn:()=>endRun(false,'You retreated to prepare for Milo’s rescue.')},{label:'Stay and help Milo'}])});
  return sc;
 }
 function start(){if(!active()||RUN)return;transition(()=>{RUN={act:1,room:0,gold:0,shards:0,kills:0,bc:{},list:[],t:0,rescueChild:true,zone:'thornwood'};newPlayer(0,0);computeStats();G.scene=buildCamp();clearWorld();P.x=450;P.y=590;P.face=-Math.PI/2;G.cam.x=450;G.cam.y=500;if(!G.scene.freed){spawnEnemy('cutthroat',330,365);spawnEnemy('cutthroat',570,380);spawnEnemy('bowman',450,330)}banner('Bring Milo home','Clear the camp, open the cage, and return along the southern trail.',3)})}
 let homePhase=null,pendingReturn=null;
 const upd=update;update=function(dt){const r=upd.apply(this,arguments),sc=G.scene;if(!G.started||!sc)return r;const phase=(VILLAGE_LIFE.hour()>=20||VILLAGE_LIFE.hour()<7)?'night':'day';if(sc.type==='village'&&homePhase!==phase){homePhase=phase;homeChild(sc)}
  const n=sc.child||sc.npcs.find(n=>n.milo);if(n&&!G.modal&&(sc.freed||D().childHome)){let target=sc.type==='village'?sc.npcs.find(n=>n.id==='nessa'):null;if(!target)target=sc.type==='rescue'?P:{x:385+Math.sin(G.time/8)*80,y:270};const distance=Math.hypot(target.x-n.x,target.y-n.y);if(distance>45){if(!n.followPath?.length||G.time>(n.nextFollowPath||0)){n.followPath=VILLAGER_ROUTINES.route(sc,n,[target.x,target.y]);n.nextFollowPath=G.time+1.2}let goal=n.followPath[0]||[target.x,target.y];if(Math.hypot(goal[0]-n.x,goal[1]-n.y)<4){n.followPath.shift();goal=n.followPath[0]||[target.x,target.y]}const dx=goal[0]-n.x,dy=goal[1]-n.y,d=Math.hypot(dx,dy),step=Math.min(d,n.speed*dt);n.x+=dx/(d||1)*step;n.y+=dy/(d||1)*step;collideRects(n,sc.walls);n.face=Math.atan2(dy,dx);n.walk+=step*Math.PI/12;n.moving=step>.01}else n.moving=false}
  return r};
 const end=endRun;endRun=function(victory,why){if(!RUN?.rescueChild)return end.apply(this,arguments);const freed=!!G.scene.freed;if(freed){D().childHome=true;D().childFreed=false;save();NPCX.ev('rescue')}pendingReturn=freed?'east_bakery':'trail';const r=end.call(this,false,why);if(freed){$('summary').dataset.outcome='return';const k=$('summary').querySelector('.summary-kicker');if(k)k.textContent='FAMILY REUNITED'}$('sumTitle').textContent=freed?'Milo is home':/retreated/.test(why||'')?'Return to prepare':'The rescue continues';$('sumWhy').textContent=freed?'Nessa and Corin hold their son close. Speak to Nessa to finish the quest.':'Milo remains safely sheltered in the camp. His family is still counting on you.';return r};
 $('sumBtn').addEventListener('click',e=>{if(!pendingReturn)return;e.stopImmediatePropagation();const at=pendingReturn;pendingReturn=null;$('summary').hidden=true;G.modal=false;clearKeys();transition(()=>{newPlayer(0,0);enterVillage(at==='trail'?undefined:at);if(at==='trail'){P.x=2280;P.y=665;G.cam.x=P.x;G.cam.y=P.y}})},true);
 return{start,active,buildCamp,quest};
})();
