/* Selectable portraits reuse the game's generated character artwork. Unlocks are permanent. */
const PLAYER_AVATAR=(()=>{
 const choices=[{id:'equipped',name:'Current equipment',hint:'Follows your equipped weapon'},{id:'sword',name:'Thornwick Knight',hint:'Starting knight'},{id:'beginner',name:'Village Wanderer',hint:'Starting clothes'},
 ...['spear','daggers','hammer','axe','lantern_sabre','thorn_pike','raven_talons','hearthbreaker'].map(id=>({id,name:GEAR.NAMED[id]?.title||GEAR.WEAPONS[id].noun,hint:'Obtain '+(GEAR.NAMED[id]?.title||GEAR.WEAPONS[id].noun)})),
 ...['leather','heavy','robe','thorn'].map(id=>({id:'armor_'+id,name:GEAR.ARMORS[id].noun,hint:'Obtain '+GEAR.ARMORS[id].noun+' or matching named armor'}))];
 for(const id of ['beginner','leather','heavy','robe','thorn'])UPDATE_ART.register('avatar_'+id,[128,128],[3,4],'assets/hero_equipment/'+id+'_walk.png');
 const free=['equipped','sword','beginner'];let active=false,lastPaint='';
 function obtain(it){if(!it)return;const ids=it.k==='w'?[it.b,it.pattern]:['armor_'+it.b];const known=new Set(Array.isArray(SAVE.avatarUnlocks)?SAVE.avatarUnlocks:[]);for(const id of ids)if(choices.some(c=>c.id===id)&&!free.includes(id))known.add(id);SAVE.avatarUnlocks=[...known]}
 function sync(){for(const it of SAVE.gear?.items||[])obtain(it);if(!choices.some(c=>c.id===SAVE.avatarChoice)||!unlocked(SAVE.avatarChoice))SAVE.avatarChoice='equipped'}
 function unlocked(id){return free.includes(id)||(SAVE.avatarUnlocks||[]).includes(id)}
 function selected(){sync();return SAVE.avatarChoice}
 function source(id){if(id==='equipped')id=EQUIPPED_KNIGHT.weaponKey();if(id==='beginner'||id.startsWith('armor_'))return{im:UPDATE_ART.images['avatar_'+id.replace('armor_','')],cw:128,ch:128,col:0,ax:64,ay:116,small:true};if(id==='sword')return{im:HERO_IMG,cw:224,ch:192,col:1,ax:112,ay:176};return EQUIPPED_KNIGHT.frame(0,0,0,false,id)}
 // Each sheet draws the knight at its own spot and size (weapons and capes shift it), so every portrait has its own crop,
 // measured from the art: the head centred, the same space above the helmet, and the figure the same size in every portrait.
 // [x, y, w, h] in the frame's own cell. (Measured offline: reading pixels at run time is refused when the game runs as a local file.)
 const CROP={sword:[78,56,78,80],beginner:[37,31,55,56],armor_leather:[37,32,54,55],armor_heavy:[39,31,55,56],armor_robe:[37,34,53,54],armor_thorn:[39,33,53,55],
  spear:[195,162,83,85],daggers:[187,164,81,84],hammer:[186,165,81,84],axe:[199,165,81,83],lantern_sabre:[182,164,82,84],thorn_pike:[195,161,83,85],raven_talons:[187,165,81,84],hearthbreaker:[188,164,82,84]};
 function portrait(canvas,id){const f=source(id),g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);if(!f?.im||!(f.im.naturalWidth||f.im.width))return false;
  const key=id==='equipped'?EQUIPPED_KNIGHT.weaponKey():id;
  const[x,y,w,h]=CROP[key]||(f.small?[f.ax-26,f.ay-87,52,56]:[f.ax-39,f.ay-120,78,80]);
  // keep the crop's shape: fit it into the square canvas, centred
  const s=Math.min(canvas.width/w,canvas.height/h),dw=w*s,dh=h*s;
  g.imageSmoothingEnabled=false;g.drawImage(f.im,(f.col||0)*f.cw+x,y,w,h,(canvas.width-dw)/2,(canvas.height-dh)/2,dw,dh);return true}
 function paintHud(){const id=selected(),actual=id==='equipped'?EQUIPPED_KNIGHT.weaponKey():id,key=id+'|'+actual;const c=$('playerAvatarCanvas');if(!c)return;if(lastPaint!==key&&portrait(c,id))lastPaint=key;const name=choices.find(c=>c.id===id).name;$('playerAvatarBtn').title='Change avatar: '+name;$('playerAvatarBtn').setAttribute('aria-label','Change player avatar: '+name)}
 const ov=document.createElement('div');ov.id='avatarPicker';ov.className='overlay';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','avatarTitle');
 ov.innerHTML='<section class="box plaque avatar-panel"><header><div><p class="avatar-kicker">Your portrait</p><h2 id="avatarTitle">Choose your avatar</h2></div><button type="button" id="avatarClose" class="ghost" aria-label="Close avatar picker">Close</button></header><p class="avatar-help">Find or buy equipment to unlock its portrait. Once unlocked, it stays yours.</p><div class="avatar-grid"></div><p id="avatarStatus" role="status"></p></section>';
 document.body.appendChild(ov);
 for(const c of choices){const b=document.createElement('button');b.type='button';b.className='avatar-choice';b.dataset.avatar=c.id;const canvas=document.createElement('canvas');canvas.width=canvas.height=96;canvas.setAttribute('aria-hidden','true');const name=document.createElement('strong');name.textContent=c.name;const sub=document.createElement('small');b.append(canvas,name,sub);b.onclick=()=>choose(c.id);ov.querySelector('.avatar-grid').append(b)}
 function refresh(){sync();lastPaint='';paintHud();if(!active)return;for(const b of ov.querySelectorAll('[data-avatar]')){const c=choices.find(c=>c.id===b.dataset.avatar),ok=unlocked(c.id),chosen=SAVE.avatarChoice===c.id;b.disabled=!ok;b.setAttribute('aria-pressed',String(chosen));b.querySelector('small').textContent=ok?(chosen?'Selected':c.id==='equipped'?c.hint:'Unlocked'):c.hint;portrait(b.querySelector('canvas'),c.id)}}
 function choose(id){if(!choices.some(c=>c.id===id)||!unlocked(id))return false;SAVE.avatarChoice=id;save();refresh();$('avatarStatus').textContent=choices.find(c=>c.id===id).name+' selected.';return true}
 function open(){if(active||!G.started||G.modal)return;active=true;G.modal=true;clearKeys();ov.hidden=false;refresh();$('avatarStatus').textContent='Choosing a portrait does not change your equipped gear.';ov.querySelector('[aria-pressed="true"]').focus()}
 function close(){if(!active)return;active=false;ov.hidden=true;G.modal=false;clearKeys();$('playerAvatarBtn').focus()}
 $('avatarClose').onclick=close;ov.addEventListener('pointerdown',e=>e.stopPropagation());ov.addEventListener('click',e=>{if(e.target===ov)close()});
 addEventListener('keydown',e=>{if(!active)return;if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return}if(e.code==='Tab'){const nodes=[...ov.querySelectorAll('button:not(:disabled)')],i=nodes.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();nodes.at(-1).focus()}else if(!e.shiftKey&&i===nodes.length-1){e.preventDefault();nodes[0].focus()}}else if(!['Enter','Space'].includes(e.code)){e.stopImmediatePropagation()}},true);
 const persist=save;save=function(){sync();return persist.apply(this,arguments)};const salvage=GEAR.salvage;GEAR.salvage=function(){sync();return salvage.apply(this,arguments)};
 addEventListener('updateartload',refresh);HERO_IMG.addEventListener('load',refresh);sync();refresh();window.RavenAvatar={obtain,refresh};
 return{open,close,choose,unlocked,choices,paintHud,refresh,portrait,get active(){return active}};
})();
