/* A separate playtest save with shortcuts into the usual story and combat systems. */
(()=>{
 const modeButton=$('titleDevBtn');
 modeButton.addEventListener('click',()=>{
  const url=new URL(location.href);
  url.searchParams.delete('village');
  url.searchParams.delete('reset');
  if(DEV_MODE_ACTIVE){
   url.searchParams.delete('dev');
  }else{
   url.searchParams.set('dev','1');
   url.searchParams.set('startDev','1');
  }
  location.assign(url);
 });
 if(!DEV_MODE_ACTIVE)return;
 modeButton.textContent='Story Mode';

 function seed(){
  if(SAVE.devSeeded)return;
  const level=EQUIPMENT.maxLevel,points=(level-1)*EQUIPMENT.pointsPerLevel;
  const share=Math.floor(points/4);
  Object.assign(SAVE,{devSeeded:true,heroName:'Dev Knight',level,xp:0,pts:0,
   attr:{str:points-3*share,vit:share,agi:share,foc:share},gold:900999,
   sword:SWORDS.length-1,armor:ARMORS.length-1,metMaud:true,potCap:6,potions:6,
   relics:RELICS.LIST.map(relic=>relic.id)});
  (SAVE.home??={}).rack=1;
  const gear=GEAR.D();
  for(const [slot,bases] of [['w',GEAR.WEAPONS],['a',GEAR.ARMORS]]){
   for(const base of Object.keys(bases))gear.items.push({uid:'g'+gear.n++,k:slot,b:base,r:3,t:[]});
  }
  for(const id of Object.keys(GEAR.NAMED))gear.items.push(GEAR.makeNamed(id));
  gear.items.push(
   {uid:'g'+gear.n++,k:'a',b:'thorn',r:3,t:['briar','leech','stout'],title:'Briarheart Mail'},
   {uid:'g'+gear.n++,k:'w',b:'daggers',r:3,t:['wolfhide','keen','swift'],title:'Bram’s Snare-Knives'}
  );
  // Gear and levels granted by the mode do not add trophy payouts to the starting purse.
  SAVE.trophPaid??={};
  for(const trophy of HOME.TR)if(trophy.test?.(SAVE))SAVE.trophPaid[trophy.id]=true;
  save();
 }

 const villages=[
  ['Thornwick',()=>transition(()=>enterVillage('gate'))],
  ['Ashenhold',()=>ASHENHOLD.arrive()],
  ['Reedhaven',()=>REEDHAVEN.arrive(undefined,true)],
  ['Astravale',()=>ASTRAVALE.arrive()],
  ['Aurelhaven',()=>AURELHAVEN.visit()]
 ];
 // Every village is open in Dev Mode: Captain Hale and each waygate offer the full list.
 const regionOf=['thornwick','ashen','reed','astra','aurel'];
 window.DEV_TRAVEL={options(here,existing=[]){
  const taken=existing.map(option=>String(option?.label??''));
  return villages.flatMap(([name,go],index)=>regionOf[index]===here||taken.some(label=>label.includes(name))?[]:
   [{label:'Travel to '+name,fn:()=>{if(!G.fadeDir){RUN=null;go()}}}]);
 }};
 const storyHale=talkHale;
 talkHale=function(){
  if(RUN)return storyHale.apply(this,arguments);
  dialog('Captain Hale','Dev Mode: every village road is open. Where are you headed?',[
   ...DEV_TRAVEL.options('thornwick'),
   {label:'Story roads and the Spire',fn:()=>storyHale()},
   {label:'Leave',cancel:true}
  ],'Dev Mode travel');
 };
 const prepAstravale={32:{lore:[true,true]},36:{repaired:true},37:{correspondents:[true,true,true]},38:{signal:true}};
 function playChapter(n){
  if(n===1){startRun();return}
  if(n===2){TW.startForay();return}
  if(n===3){
   if(SAVE.eastward?.childHome){transition(()=>enterVillage('east_bakery'));return}
   const quests=SAVE.quests??={};
   quests.nessa_milo??={state:'active',base:0};
   EASTWARD_RESCUE.start();return;
  }
  if(n===4){
   const forest=TW.T();
   for(const quest of ['q1','q2','q3','q4'])forest[quest]=Math.max(2,forest[quest]);
   forest.briar=true;
   SAVE.story.towerLead=true;SOS.S().told=true;
   TW.startForay();return;
  }
  if(n===5){SAVE.story.council=true;startRun();return}
  if(n<=10){PILGRIMAGE.start(n);return}
  if(n<=20){
   if(n===17)ASHENHOLD.give('pattern');
   ASHENHOLD.start(n);return;
  }
  if(n<=30){
   if(n===27)REEDHAVEN.D().moonInscription=true;
   REEDHAVEN.start(n);return;
  }
  if(n===31){ASTRAVALE.D().charted=true;ASTRAVALE.startMeteor();return}
  if(n<=40){
   if(prepAstravale[n]){
    const progress=ASTRAVALE.D().progress??={};
    Object.assign(progress[n]??={},structuredClone(prepAstravale[n]));
   }
   ASTRA_CAMPAIGN.start(n===38&&ASTRAVALE.D().progress?.[38]?.won?.['38']?'38-rift':String(n));return;
  }
  if(n===41){AURELHAVEN.start();return}
  if(n===46){transition(()=>{ASTRAVALE.present(AUREL_TOWN.build('aurelhaven'));AUREL_CAMPAIGN.witnessTravel()});return}
  AUREL_CAMPAIGN.enter(n);
 }
 function jump(action){
  if(!MAIN_STORY.isOpen()||G.fadeDir)return;
  MAIN_STORY.close();
  RUN=null;
  action();
 }

 const travel=document.createElement('form');
 travel.className='chron-dev-travel';
 travel.innerHTML=`<div class="chron-dev-controls"><label for="devVillage">Dev Mode travel</label>
  <select id="devVillage">${villages.map(([name],index)=>`<option value="${index}">${name}</option>`).join('')}</select>
  <button type="submit" class="ghost">Travel</button></div>
  <p>Travel or play another chapter to leave the current expedition.</p>`;
 $('chronDirections').before(travel);
 travel.addEventListener('submit',event=>{
  event.preventDefault();
  const village=villages[Number($('devVillage').value)];
  if(village)jump(village[1]);
 });
 $('chronList').addEventListener('click',event=>{
  const button=event.target.closest('[data-dev-chapter]');
  if(button)jump(()=>playChapter(Number(button.dataset.devChapter)));
 });
 seed();
 TITLE_MENU.refresh();

 // Consume the launch flag so Save and quit returns to the Dev Mode title.
 const url=new URL(location.href);
 if(url.searchParams.has('startDev')){
  url.searchParams.delete('startDev');
  history.replaceState(null,'',url);
  $('startBtn').click();
 }
})();
