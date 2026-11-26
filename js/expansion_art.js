/* Local art for existing relic and quest features. Planned-feature art stays in the library. */
(()=>{'use strict';
for(const name of ['relics','relic_table','quest_marks','portraits','lamppost']){const im=new Image();im.src='assets/art/'+name+'.png';GAME_ART[name]=im}
const names=['Elder Maud','Captain Hale','Pell the Shepherd','Wren','Brannoc','Mira','Old Tobin','Gorm the Drunk','Sister Ilse'];
function questFrame(n){
 if(!GAME_ART.quest_marks?.naturalWidth||G.prompt?.npc===n)return-1;
 const id=NPC_ART_NAMES[n.name],def=typeof NPC_KB!=='undefined'&&NPC_KB[id]?.quest;
 if(!def)return-1;const state=SAVE.quests?.[def.id];
 if(!state)return typeof NPCX!=='undefined'&&NPCX.activeQuests().length>=3?-1:0;
 if(state.state!=='active')return-1;const g=def.goal;
 const count=g.type==='reach'?(state.reached?1:0):Math.max(0,((g.type==='kill'?SAVE.killsBy:SAVE.bosses)?.[g.id]||0)-(state.base||0));
 return count>=g.n?2:1;
}
const questReducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
const questMarker={cell:[48,64],scale:0.375,worldSize:[18,24],headOffset:64,childHeadOffset:45};
function drawQuest(n,frame){if(frame<0)return;const bob=questReducedMotion.matches?0:Math.sin(G.time*2.2+n.x)*0.6;artCell(GAME_ART.quest_marks,frame,0,...questMarker.cell,n.x,n.y-(NPC_ART_NAMES[n.name]==='wren'?questMarker.childHeadOffset:questMarker.headOffset)+bob,questMarker.scale)}
const portrait=document.createElement('div');portrait.className='npcPortrait';portrait.hidden=true;portrait.setAttribute('aria-hidden','true');$('dlg').prepend(portrait);
const style=document.createElement('style');style.textContent='.npcPortrait{float:right;width:72px;height:72px;margin:0 0 10px 16px;background-image:url(assets/art/portraits.png);background-size:900% 100%;image-rendering:pixelated}.relicIcon{display:inline-block;flex:none;width:24px;height:24px;margin-right:8px;vertical-align:middle;background-image:url(assets/art/relics.png);background-size:700% 200%;image-rendering:pixelated}#dlg .opts{clear:both}@media(max-width:560px){.npcPortrait{width:56px;height:56px;margin-left:10px}}';document.head.append(style);
function iconFor(index){const el=document.createElement('span');el.className='relicIcon';el.setAttribute('aria-hidden','true');el.style.backgroundPosition=`${index%7*100/6}% ${Math.floor(index/7)*100}%`;return el}
const previousDialog=dialog;
dialog=function(name,text,options,sub){previousDialog.apply(this,arguments);const p=names.indexOf(name);portrait.hidden=p<0||!GAME_ART.portraits?.naturalWidth;if(p>=0)portrait.style.backgroundPosition=`${p*100/8}% 0`;
 if(typeof RELICS!=='undefined'&&GAME_ART.relics?.naturalWidth){const title=RELICS.LIST.findIndex(r=>r.name===name);if(title>=0)$('dlgName').prepend(iconFor(title));
  [...$('dlgOpts').querySelectorAll('.l')].forEach(label=>{const i=RELICS.LIST.findIndex(r=>label.textContent===r.name||label.textContent.endsWith('for '+r.name));if(i>=0)label.prepend(iconFor(i))})}
};
window.RavenArt={questFrame,drawQuest,questMarker};
})();
