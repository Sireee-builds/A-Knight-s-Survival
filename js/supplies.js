/* Mira's preparation supplies. One of each may be carried; all prepared supplies
   are spent on the next Spire expedition or Thornwood foray. */
const SUPPLIES=(()=>{
 const LIST=[
  {id:'bandage',name:'Bandage Roll',chapter:1,price:35,desc:'Heal 15% health after each cleared hall.'},
  {id:'holy',name:'Holy Water',chapter:1,price:60,desc:'Deal 20% more damage to the Spire’s undead.'},
  {id:'polish',name:'Heartstone Polish',chapter:1,price:55,desc:'Heartstones take 25% less damage.'},
  {id:'lucky',name:'Lucky Crown',chapter:1,price:45,desc:'Earn 25% more crowns from foes.'},
  {id:'antidote',name:'Antidote Vial',chapter:1,price:40,desc:'Bloater poison clouds cannot hurt you.'},
  {id:'thornproof',name:'Thornproof Wraps',chapter:2,price:50,desc:'Crawlers and cursed roots cannot root you.'},
  {id:'rations',name:'Trail Rations',chapter:2,price:30,desc:'Campfire rest restores all your health.'},
  {id:'whistle',name:"Watchman's Whistle",chapter:3,price:50,desc:'Bandits deal 15% less damage to you.'},
  {id:'glowcap',name:'Glowcap Oil',chapter:4,price:45,desc:'Thornwood nights are as bright as dusk.'},
  {id:'sunfire',name:'Sunfire Flask',chapter:5,price:90,desc:'Deal 15% more damage to bosses.'}
 ];
 UPDATE_ART.register('mira_supplies',[128,128],[10,1],'assets/supplies/mira_supplies.png');
 UPDATE_ART.register('supplies_chapter_badges',[64,64],[5,1],'assets/supplies/chapter_badges.png');
 const stock=()=>{if(!SAVE.supplies||typeof SAVE.supplies!=='object')SAVE.supplies={};return SAVE.supplies};
 const unlocked=item=>MAIN_STORY.chapterOpen(item.chapter);
 function options(){const s=stock();return LIST.map((item,i)=>{
  const locked=!unlocked(item),owned=!!s[item.id];
  return{label:`${item.name}: ${item.desc}${locked?` (Chapter ${item.chapter})`:owned?' (you carry one)':''}`,
   cost:`${item.price}c`,disabled:locked||owned||!canPay(item.price),
   fn:()=>{if(!unlocked(item)||stock()[item.id]||!canPay(item.price))return talkStore();
    pay(item.price);stock()[item.id]=1;save();sfx('buy');talkStore()}}})}
 function begin(){const s=stock();RUN.supplies={};for(const item of LIST)if(s[item.id])RUN.supplies[item.id]=true;
  SAVE.supplies={};save()}
 const has=id=>!!RUN?.supplies?.[id];
 // every foe in the Spire is one of the cursed dead; the Thornwood and the Eastward road are not the Spire
 function damage(e,dmg){if(has('holy')&&RUN&&!RUN.wild&&!RUN.rescueChild)dmg*=1.2;
  if(has('sunfire')&&e.boss)dmg*=1.15;return dmg}
 const heartstone=d=>has('polish')?d*.75:d;
 const incoming=(d,src)=>has('whistle')&&/bandit|bowman|cutthroat/i.test(src?.type||'')?d*.85:d;
 // the packed supplies, for the line Captain Hale reads out as you set off
 const packed=()=>LIST.filter(i=>stock()[i.id]).map(i=>i.name);
 const locked=item=>!unlocked(item);
 function bagItems(){const s=stock();return LIST.flatMap((item,i)=>s[item.id]?[{id:'mira-'+item.id,group:'supplies',name:item.name,description:item.desc,qty:1,html:UPDATE_ART.icon('mira_supplies',i,'bag-item-icon'),note:'Ready for your next trip'}]:[])}
 return{LIST,options,begin,has,damage,heartstone,incoming,bagItems,packed,locked};
})();
