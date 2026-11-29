/* Shared presentation-only speaker lookup. Story choices and rewards stay in their own modules. */
const STORY_PORTRAITS=(()=>{
 UPDATE_ART.register('story_portrait_milo',[96,96],[1,1],'assets/story_portraits/portrait_milo.png');
 const villagers=['Elder Maud','Captain Hale','Pell the Shepherd','Wren','Brannoc','Mira','Old Tobin','Gorm the Drunk','Sister Ilse'];
 const aliases={Maud:'Elder Maud',Hale:'Captain Hale',Pell:'Pell the Shepherd',Tobin:'Old Tobin',Gorm:'Gorm the Drunk',Ilse:'Sister Ilse',Wenna:'Wenna the Trapper',Aldous:'Brother Aldous'};
 const detailed={'Elder Maud':'maud','Captain Hale':'hale','Pell the Shepherd':'pell',Wren:'wren',Brannoc:'brannoc',Mira:'mira','Old Tobin':'tobin','Gorm the Drunk':'gorm','Sister Ilse':'ilse','Wenna the Trapper':'wenna','Brother Aldous':'aldous',Milo:'milo','Edda the Miller':'edda',Edda:'edda',Rook:'rook',Bram:'bram','The Antlered Hunter':'hunter'};
 function resolve(name,sub){name=aliases[name]||name;const eastward=EASTWARD_RESIDENTS.find(n=>n.name===name||n.short===name),id=name==='Teo'?(SAVE.tw?.briar&&SAVE.tw?.teo==='spared'?'teo_healed':'teo_cursed'):detailed[name]||eastward?.id||(sub==='Bram'?'bram':null);
  if(id&&typeof PORTRAIT_ART_V2!=='undefined'&&PORTRAIT_ART_V2[id])return{src:PORTRAIT_ART_V2[id]};
  const i=villagers.indexOf(name);if(i>=0)return{src:'assets/art/portraits.png',cols:9,index:i};
  const tw=['Wenna the Trapper','Brother Aldous','Teo'].indexOf(name);if(tw>=0)return{src:'assets/updates/portraits_tw.png',cols:4,index:tw===2&&SAVE.tw?.briar&&SAVE.tw?.teo==='spared'?3:tw};
  const east=EASTWARD_RESIDENTS.find(n=>n.name===name||n.short===name);if(east)return{src:'assets/eastward/portrait_'+east.id+'.png'};
  if(name==='Milo')return{src:'assets/story_portraits/portrait_milo.png'};
  if(name==='Perrin')return{src:'assets/fishing/portrait_perrin.png'};
  const kind={'Edda the Miller':'edda',Edda:'edda',Rook:'rook'}[name];if(kind)return{src:'assets/kindling_road/portrait_'+kind+'.png'};
  const seed={'Old Moss':'moss',Moss:'moss',Bram:'bram','The Antlered Hunter':'hunter'}[name]||(sub==='Bram'?'bram':null);if(seed)return{src:'assets/seed_of_sorrow/portrait_'+seed+'.png'};
  return null;
 }
 function show(name,sub){const p=document.querySelector('.npcPortrait'),spec=resolve(name,sub);if(!p)return;if(!spec){p.hidden=true;p.removeAttribute('data-speaker');return}
  p.hidden=false;p.dataset.speaker=name;p.style.backgroundImage='url("'+spec.src+'")';p.style.backgroundSize=(spec.cols||1)*100+'% 100%';p.style.backgroundPosition=(spec.cols>1?spec.index*100/(spec.cols-1):0)+'% 0';
 }
 const previous=dialog;dialog=function(name,text,options,sub){const r=previous.apply(this,arguments);show(name,sub);return r};
 return{resolve,show};
})();
