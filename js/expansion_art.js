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
 const count=g.type==='rescue'?(SAVE.eastward?.childHome?1:0):g.type==='reach'?(state.reached?1:0):Math.max(0,((g.type==='kill'?SAVE.killsBy:SAVE.bosses)?.[g.id]||0)-(state.base||0));
 return count>=g.n?2:1;
}
const questReducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
const questMarker={cell:[48,64],scale:0.375,worldSize:[18,24],headOffset:64,childHeadOffset:45};
function drawQuest(n,frame){if(frame<0)return;const bob=questReducedMotion.matches?0:Math.sin(G.time*2.2+n.x)*0.6;artCell(GAME_ART.quest_marks,frame,0,...questMarker.cell,n.x,n.y-(NPC_ART_NAMES[n.name]==='wren'?questMarker.childHeadOffset:questMarker.headOffset)+bob,questMarker.scale)}
const portrait=document.createElement('div');portrait.className='npcPortrait';portrait.hidden=true;portrait.setAttribute('aria-hidden','true');$('dlg').prepend(portrait);
// the speaker's portrait: native 96px art (crisp pixels) in the brass-and-oak menu frame, left of the name and text.
// Other files only swap background-image/size/position (Thornwood and Eastward sheets), so the frame stays.
const style=document.createElement('style');style.textContent='.npcPortrait{float:left;box-sizing:content-box;width:96px;height:96px;margin:2px 16px 10px 0;border:10px solid transparent;border-image:url(assets/ui_theme/frame_idle.png) 16/10px/0 stretch;background-color:#1d1418;background-image:url(assets/art/portraits.png);background-size:900% 100%;background-repeat:no-repeat;background-origin:padding-box;background-clip:padding-box;image-rendering:pixelated;box-shadow:inset 0 0 16px #000c,inset 0 -18px 22px -14px #e8a33d33,0 3px 0 #0b080b,0 0 22px #e8a33d1f}'
  +'#dlg .npcPortrait:not([hidden])~.name{padding-top:6px}'
  +'@media(max-width:560px){.npcPortrait{width:72px;height:72px;border-width:8px;border-image-width:8px;margin:0 12px 8px 0}}'
  +'.relicIcon{display:inline-block;flex:none;width:24px;height:24px;margin-right:8px;vertical-align:middle;background-image:url(assets/art/relics.png);background-size:700% 200%;image-rendering:pixelated}#dlg .opts{clear:both}';document.head.append(style);
function iconFor(index){const el=document.createElement('span');el.className='relicIcon';el.setAttribute('aria-hidden','true');el.style.backgroundPosition=`${index%7*100/6}% ${Math.floor(index/7)*100}%`;return el}
// the sharp 96px relic icons (ui_relics, the same as the Equipment screen), or the old 32px sheet if they aren't loaded
function addRelicIcon(el,i){const h=typeof UPDATE_ART!=='undefined'&&UPDATE_ART.icon('ui_relics',i);if(h)el.insertAdjacentHTML('afterbegin',h);else el.prepend(iconFor(i))}
const previousDialog=dialog;
dialog=function(name,text,options,sub){previousDialog.apply(this,arguments);const p=names.indexOf(name);portrait.hidden=p<0||!GAME_ART.portraits?.naturalWidth;if(p>=0)portrait.style.backgroundPosition=`${p*100/8}% 0`;
 if(typeof RELICS!=='undefined'&&GAME_ART.relics?.naturalWidth){const title=RELICS.LIST.findIndex(r=>r.name===name);if(title>=0&&title<14)addRelicIcon($('dlgName'),title);
  [...$('dlgOpts').querySelectorAll('.l')].forEach(label=>{const i=RELICS.LIST.findIndex(r=>label.textContent===r.name||label.textContent.endsWith('for '+r.name));if(i>=0&&i<14)addRelicIcon(label,i)})}
};
window.RavenArt={questFrame,drawQuest,questMarker};
})();
