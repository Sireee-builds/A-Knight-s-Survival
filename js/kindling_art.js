/* Drawing-only replacements for The Kindling Road. Story flags, walls and saves stay owned by the rescue module. */
const KINDLING_ART=(()=>{
 const specs={npc_edda:[64,96,3,4],npc_rook:[64,96,3,4],npc_bandit:[64,96,3,4],portrait_edda:[96,96,1,1],portrait_rook:[96,96,1,1],rook_foe:[64,96,3,5],mill:[192,192,1,1],mill_wheel:[64,64,12,8],mill_bridge:[96,112,1,1],road_clues:[32,32,3,1],road_items:[32,32,2,1],
  // the Quarry Camp and the Charcoal Pits (tools/pack_quarry_charcoal.py), packed at 2-4x their drawn size
  quarry_floor:[256,256,2,1],quarry_cliff:[384,320,3,1],quarry_rocks:[192,160,4,1],quarry_blocks:[192,160,3,1],quarry_winch:[256,320,1,1],rook_tent:[320,256,1,1],
  charcoal_kiln:[256,256,4,1],charcoal_smoke:[96,128,6,1],charcoal_props:[128,128,4,1],soot_ground:[256,256,1,1]};
 for(const[name,d]of Object.entries(specs))UPDATE_ART.register('kindling_'+name,d.slice(0,2),d.slice(2),'assets/kindling_road/'+name+'.png');
 for(const[name,id]of [['Edda the Miller','edda'],['Rook','rook'],['Bandit','bandit']]){NPC_ART_NAMES[name]=id;NPC_ART[id]=UPDATE_ART.images['kindling_npc_'+id]}
 const millLayout={x:230,y:400,width:150,footprint:{x:160,y:385,w:150,h:15},wheel:{x:278,y:360,width:60},secondsPerTurn:8};
 const wheelFrame=t=>Math.floor(((t%8+8)%8)*12)%96;
 function mill(x=millLayout.x,y=millLayout.y){if(!UPDATE_ART.draw('kindling_mill',0,0,x,y,150))vspr('shed',x,y,150);const f=wheelFrame(G.time);UPDATE_ART.draw('kindling_mill_wheel',f%12,Math.floor(f/12),x+48,y-40,60,cx,false,true)}
 // Older local checkpoints retain their copied collision walls and NPC positions.
 // Migrate only the previous mill footprint; river walls and the toll bar stay intact.
 let millScene=null,millWalls=null;
 function syncMill(sc){if(sc?.type!=='rescue'||!sc.label?.includes('Millbrook'))return;
  const old=sc.walls.find(w=>w.x===160&&w.y===455&&w.w===150&&w.h===50);
  if(old){Object.assign(old,millLayout.footprint);if(P&&P.x>148&&P.x<322&&P.y>373&&P.y<412)P.y=413}
  const edda=sc.npcs.find(n=>n.id==='edda');if(edda?.x===300&&edda.y===545)edda.y=445;
 }
 const gameUpdate=update;update=function(dt){const r=gameUpdate.apply(this,arguments),sc=G.scene;if(sc!==millScene||sc?.walls!==millWalls){syncMill(sc);millScene=sc;millWalls=sc?.walls}return r};
 let pendingBridge=null;
 function bridge(g){if(UPDATE_ART.has('kindling_mill_bridge')){UPDATE_ART.draw('kindling_mill_bridge',0,0,450,396,96,g);return}try{pendingBridge={g,pixels:g.getImageData(400,282,100,116)}}catch(e){pendingBridge=null}   // refused for a local-file canvas
  g.fillStyle='#6a4a2a';g.fillRect(405,290,90,104);g.fillStyle='#8a6038';for(let y=292;y<392;y+=9)g.fillRect(407,y,86,6);g.fillStyle='#4a3020';g.fillRect(403,290,4,104);g.fillRect(493,290,4,104)}
 addEventListener('updateartload',e=>{if(e.detail==='kindling_mill_bridge'&&pendingBridge){const{g,pixels}=pendingBridge;g.putImageData(pixels,400,282);bridge(g);pendingBridge=null}});
 function clue(id,x,y){UPDATE_ART.draw('kindling_road_clues',['scarf','kindling','ruts'].indexOf(id),0,x,y,30,cx,false,true)}
 const dialogue=dialog;dialog=function(name,text){const r=dialogue.apply(this,arguments),id=name==='Edda the Miller'?'edda':name==='Rook'?'rook':null,portrait=document.querySelector('.npcPortrait');if(id&&portrait&&UPDATE_ART.has('kindling_portrait_'+id)){portrait.hidden=false;portrait.style.backgroundImage='url(assets/kindling_road/portrait_'+id+'.png)';portrait.style.backgroundSize='100% 100%';portrait.style.backgroundPosition='0 0'}
  if(id){for(const el of $('dlgOpts').querySelectorAll('.l'))if(/watch badge/i.test(el.textContent)&&!el.querySelector('.kindling-item-icon'))el.insertAdjacentHTML('afterbegin',UPDATE_ART.icon('kindling_road_items',0,'kindling-item-icon'));if(/honey cake|Received: Rook’s watch badge/.test(text||''))$('dlgName').insertAdjacentHTML('afterbegin',UPDATE_ART.icon('kindling_road_items',/honey cake/.test(text)?1:0,'kindling-item-icon'))}return r};
 // Reuse the cutthroat renderer's timing, flash, elite glow and HP bar; substitute only Rook's PNG.
 let currentRook=null;const enemy=drawEnemy;drawEnemy=function(e){const was=currentRook;currentRook=e.rook?e:null;try{const r=enemy.apply(this,arguments);if(e.rook&&e.state!=='spawn')label('Rook, the Deserter',e.x,e.y-72,'#e3c07b',true);return r}finally{currentRook=was}};
 const imageDraw=UPDATE_ART.draw;UPDATE_ART.draw=function(name,...args){if(currentRook&&name==='bandit_cutthroat'&&UPDATE_ART.has('kindling_rook_foe'))name='kindling_rook_foe';return imageDraw.call(this,name,...args)};
 return{mill,bridge,clue,specs,millLayout,wheelFrame,syncMill};
})();
