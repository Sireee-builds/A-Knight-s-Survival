/* Village contracts use fresh activity results and a separate ledger for each village. */
const VILLAGE_CONTRACTS=(()=>{
 const villages={
  thornwick:{name:'Thornwick',board:'the noticeboard south of your cottage',host:'Captain Hale',trophy:'Thornwick Watch Seal',badge:['ui_trophy_icons',8],activity:'spire',
   offers:[
    {name:'Crypt Watch',goal:'Reach the Drowned Crypts and defeat at least 60 foes in one Spire expedition.',passes:r=>r.act>=2&&r.kills>=60,gold:400,shards:3},
    {name:'The Last Watch',goal:'Defeat the Hollow King in a new Spire expedition.',passes:r=>r.victory,gold:620,shards:5}
   ]},
  ashenhold:{name:'Ashenhold',board:'the Noticeboard by the Emberforge',host:'Yara',trophy:'Emberforge Trial Seal',badge:['gear_set_emberforged',2],activity:'hammer',
   play:()=>ASHEN_HAMMER.contractRound(),
   offers:[
    {name:'Anvil Rhythm',goal:'Score 20 points in an official Hammer Duel.',passes:r=>r.score>=20,gold:340,shards:3},
    {name:'The Unbroken Strike',goal:'Land five perfect strikes in a row in an official Hammer Duel.',passes:r=>r.combo>=5,gold:410,shards:4}
   ]},
  reedhaven:{name:'Reedhaven',board:'the bounty board east of the Tide Plaza fountain',host:'Marla',trophy:'Silverrun Regatta Seal',badge:['mg_tourney_cups',3],activity:'fishing',
   play:()=>REED_FISHING.contractRound(),
   offers:[
    {name:'Boardwalk Cup',goal:'Finish a Fishing Tournament round with at least 180 points.',passes:r=>r.score>=180,gold:350,shards:3},
    {name:'Clean Line',goal:'Land three perfect catches in one completed Fishing Tournament round.',passes:r=>r.perfect>=3,gold:420,shards:4}
   ]},
  astravale:{name:'Astravale',board:'the Village noticeboard below the Grand Observatory',host:'Cael',trophy:'Starwatch Trial Seal',badge:['trophies_33_40',2],activity:'runes',
   play:()=>ASTRA_RUNES.contractRound(),
   offers:[
    {name:'Six Lights',goal:'Clear level 6 or higher in the Rune Memory challenge.',passes:r=>r.level>=6,gold:340,shards:3},
    {name:'Twelve Lights',goal:'Clear level 12 or higher in the Rune Memory challenge.',passes:r=>r.level>=12,gold:470,shards:4}
   ]},
  aurelhaven:{name:'Aurelhaven',board:'the Dawn Plaza noticeboard',host:'Iriel',trophy:'Dawn Range Seal',badge:['trophies_41_48',6],activity:'archery',
   play:()=>AUREL_ARCHERY.contractRound(),
   offers:[
    {name:'Gold on the Wind',goal:'Finish a Divine Archery round with at least 70 points and no decoy hits.',passes:r=>r.score>=70&&r.decoys===0,gold:360,shards:3},
    {name:'True Gold',goal:'Hit at least six bullseyes in a single finished Divine Archery round.',passes:r=>r.bullseyes>=6,gold:440,shards:4}
   ]}
 };
 for(const [region,village] of Object.entries(villages)){
  const sprite='trophy_contract_'+region;
  UPDATE_ART.register(sprite,[1254,1254],[1,1],'assets/village_contracts/'+region+'_seal.png');
  village.art=sprite;
 }
 const enabled=()=>!MAIN_STORY.current();
 const cycle=()=>Math.floor((Math.max(1,SAVE.day||1)-1)/3);
 const saved=region=>SAVE.villageContracts?.[region];
 const villageFor=Object.fromEntries(Object.entries(villages).map(([region,v])=>[v.activity,region]));
 const offering=(region,period)=>villages[region].offers[period%villages[region].offers.length];
 const current=region=>saved(region)?.cycle===cycle()?saved(region):null;

 function ticket(activity){
  const region=villageFor[activity],record=current(region);
  if(enabled()&&record?.state==='accepted')return {region,cycle:record.cycle};
 }
 function result(entry,metrics){
  if(!entry||!Object.hasOwn(villages,entry.region))return false;
  const record=saved(entry.region);
  if(record?.cycle!==entry.cycle||record.state!=='accepted'||!offering(entry.region,record.cycle).passes(metrics))return false;
  record.state='ready';
  save();
  return true;
 }
 function option(region){
  return enabled()?[{label:'Village contracts',fn:()=>open(region)}]:[];
 }
 function open(region,back){
  const village=villages[region];
  if(!village||RUN||G.fadeDir)return;
  const title=village.name+' contracts',returnOption=back?{label:'Back',fn:back}:{label:'Leave'};
  if(!enabled()){
   dialog(title,'The villages post these challenges after the final chapter.',[returnOption],village.name);
   return;
  }
  const period=cycle(),prior=saved(region);
  // Finished orders stay claimable across a rotation. Unfinished orders can be replaced.
  const record=prior?.state==='ready'?prior:current(region);
  const offer=offering(region,record?.cycle??period);
  const choices=[];
  let status;
  if(!record){
   status='Accept this contract before starting the activity.';
   choices.push({label:'Accept contract',fn:()=>{
    if(current(region)||saved(region)?.state==='ready'||cycle()!==period){open(region,back);return}
    (SAVE.villageContracts??={})[region]={cycle:period,state:'accepted',earned:prior?.earned};
    save();open(region,back);
   }});
  }else if(record.state==='accepted'){
   status='Accepted. Start a fresh attempt to qualify.';
   if(village.play)choices.push({label:'Start activity',fn:village.play});
   else status+=' Enter the Spire at Thornwick’s north gate.';
  }else if(record.state==='ready'){
   status='Objective complete. Collect your reward here.';
   choices.push({label:'Claim reward',fn:()=>{
    if(saved(region)!==record||record.state!=='ready')return;
    const first=!record.earned;
    record.state='claimed';record.earned=true;
    SAVE.gold+=offer.gold;SAVE.shards+=offer.shards;
    save();sfx('relic');
    banner(first?village.trophy:'Contract fulfilled',offer.gold+' crowns and '+offer.shards+' iron shards',2.8);
    open(region,back);
   }});
  }else status='Reward claimed for this posting.';
  const prize=offer.gold+' crowns and '+offer.shards+' iron shards';
  dialog(title,offer.name+'\n'+offer.goal+'\n\n'+status+'\nReward: '+prize+
   (prior?.earned?'':' and the '+village.trophy)+'\nBoard rotates on day '+(period*3+4)+'.',
   [...choices,returnOption],village.name);
 }

 function trophies(){
  return Object.entries(villages).map(([region,village])=>({
   region,id:'contract-'+region,name:village.trophy,desc:'Complete and claim a rotating contract in '+village.name+'.',
   art:village.art,badge:village.badge,
   guide:'Check '+village.board+' after Chapter 50. The posting is from '+village.host+'.',
   progress:()=>saved(region)?.earned?{label:'First contract claimed'}:null
  }));
 }
 return {ticket,result,option,open,trophies,enabled};
})();
