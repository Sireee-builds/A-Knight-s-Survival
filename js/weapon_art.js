/* Real generated icons keyed by physical weapon family AND rarity. */
const WEAPON_ART=(()=>{
 const bases=['sword','spear','daggers','hammer','axe'],grades=['common','fine','rare','heirloom'];
 for(const b of bases)for(const grade of grades.slice(1))UPDATE_ART.register('weapon_icon_'+b+'_'+grade,[96,96],[1,1],'assets/weapon_variants/'+b+'_'+grade+'.png');
 function key(it){if(it.k!=='w'||it.pattern&&GEAR.NAMED[it.pattern]||!bases.includes(it.b))return null;const r=Number.isInteger(it.r)?Math.max(0,Math.min(3,it.r)):0;return r?'weapon_icon_'+it.b+'_'+grades[r]:null}
 let timer=null;addEventListener('updateartload',e=>{if(!e.detail.startsWith('weapon_icon_'))return;clearTimeout(timer);timer=setTimeout(()=>{const ov=$('equip');if(!ov||ov.hidden||!window.EQUIPMENT)return;const focused=document.activeElement,uid=focused?.dataset?.uid,act=focused?.dataset?.act;EQUIPMENT.render();if(act){const next=[...ov.querySelectorAll('[data-act]')].find(n=>n.dataset.act===act&&n.dataset.uid===uid);next?.focus({preventScroll:true})}},60)});
 return{bases,grades,key};
})();
