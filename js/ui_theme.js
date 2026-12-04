/* One material system for existing controls. No game actions or save logic are replaced. */
const GAME_UI=(()=>{
 document.body.classList.add('tavern-ui');
 function illustration(el,name,index){const d=UPDATE_ART.sizes[name];if(!d)return;el.textContent='';el.setAttribute('aria-hidden','true');el.style.background=`transparent url(assets/ui/${name}.png) ${d[2]===1?0:index%d[2]*100/(d[2]-1)}% ${d[3]===1?0:Math.floor(index/d[2])*100/(d[3]-1)}%/${d[2]*100}% ${d[3]*100}% no-repeat`;el.style.boxShadow='none'}
 function blessingIcon(el,label){const i=BLESS.findIndex(b=>label.startsWith(b.name));if(i>=0&&i<19)illustration(el,i<15?'ui_blessings':'ui_abilities',i<15?i:i-15)}
 function decorate(root){
  const buttons=root.matches?.('button')?[root]:[];if(root.querySelectorAll)buttons.push(...root.querySelectorAll('button'));
  for(const b of buttons){if(b.hasAttribute('data-ui-custom')||b.id==='charCard'||b.classList.contains('eq-tile')||b.classList.contains('cc-avatar')||b.classList.contains('cc-main')||b.classList.contains('cc-story')||b.classList.contains('set-toggle')||b.classList.contains('rune-cell'))continue;b.classList.add('ui-button');if(b.classList.contains('card')||b.classList.contains('eq-choice'))b.classList.add('ui-choice');if(b.closest('#pickCards')){const icon=b.querySelector('.ico'),label=b.querySelector('h3')?.textContent;if(icon&&label)blessingIcon(icon,label)}}
  const panels=root.matches?.('.box.plaque,#dlg,#pick .inner')?[root]:[];if(root.querySelectorAll)panels.push(...root.querySelectorAll('.box.plaque,#dlg,#pick .inner'));for(const p of panels)p.classList.add('ui-panel');
  const icons=root.matches?.('.eq-bico')?[root]:[];if(root.querySelectorAll)icons.push(...root.querySelectorAll('.eq-bico'));for(const icon of icons){const label=icon.parentElement.querySelector('b')?.textContent;if(label)blessingIcon(icon,label)}
 }
 decorate(document);new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1)decorate(n)}).observe(document.body,{childList:true,subtree:true});
 const rim=new Image();rim.src='assets/ui_theme/frame_idle.png';const oldPlate=hudPlate;
 function plate(g,x,y,w,h){
  if(!rim.naturalWidth)return false;const sw=rim.naturalWidth,sh=rim.naturalHeight,s=16,d=Math.min(7,w/3,h/3),sx=[0,s,sw-s,sw],sy=[0,s,sh-s,sh],dx=[Math.round(x),Math.round(x+d),Math.round(x+w-d),Math.round(x+w)],dy=[Math.round(y),Math.round(y+d),Math.round(y+h-d),Math.round(y+h)];
  g.save();g.imageSmoothingEnabled=false;g.fillStyle='#1c141c';g.fillRect(dx[0]+2,dy[0]+2,w-4,h-4);
  for(let row=0;row<3;row++)for(let col=0;col<3;col++){if(row===1&&col===1)continue;g.drawImage(rim,sx[col],sy[row],sx[col+1]-sx[col],sy[row+1]-sy[row],dx[col],dy[row],dx[col+1]-dx[col],dy[row+1]-dy[row])}g.restore();return true;
 }
 hudPlate=function(x,y,w,h){if(!plate(cx,x,y,w,h))oldPlate.apply(this,arguments)};
 for(const[id,name,frame]of [['bSkill','ui_spin',0],['bDodge','ui_blessings',9],['bPot','ui_draught',0]]){
  const button=$(id),d=UPDATE_ART.sizes[name],el=document.createElement('span');el.className='ui-touch-icon';el.setAttribute('aria-hidden','true');el.style.backgroundImage=`url(assets/ui/${name}.png)`;el.style.backgroundSize=`${d[2]*100}% ${d[3]*100}%`;el.style.backgroundPosition=`${d[2]===1?0:frame%d[2]*100/(d[2]-1)}% ${d[3]===1?0:Math.floor(frame/d[2])*100/(d[3]-1)}%`;button.prepend(el);
 }
 return{plate,decorate};
})();
