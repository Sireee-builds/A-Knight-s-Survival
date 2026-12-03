/* Landmarks shared by the Chronicle and the trophy registry. */
const QUEST_DIRECTIONS=(()=>{
 const hale='Captain Hale at Thornwick’s north gate';
 const spire='the Spire entrance beside Captain Hale at Thornwick’s north gate';
 const lodge='the Hunter’s Lodge beyond Thornwick’s west gate';
 const eastward='Nessa and Corin’s bakery on the north side of Eastward Lane';
 const observatory='the Grand Observatory at the north end of Astravale';
 const ashContacts={
  12:'Orin at the Master’s Workshop',13:'Yara at the Emberforge',14:'Dren at the Basalt Mining Office',
  15:'Yara at the Emberforge',16:'Talla at the Caravan Depot',17:'Yara at the Emberforge',
  18:'Sera at the Emberwake Archive',19:'Dren at the Basalt Mining Office',20:'Yara at the Emberforge'
 };
 const witnesses=[
  ['Thornwick','Sister Ilse at the chapel'],
  ['Ashenhold','Yara at the Emberforge'],
  ['Reedhaven','Steward Neris at Steward Hall']
 ];
 const early={
  1:[hale,spire,spire,hale],
  2:[lodge,'the old road between the Thornwood Trailhead and the Hunter’s Lodge',
     'the Bandit Camp east of the lodge, then Mira’s shop in Thornwick',lodge,'Mira’s shop in Thornwick'],
  3:[hale,eastward,'the trail sign at the east end of Eastward Lane','Edda’s mill at Millbrook Crossing',
     'the Quarry Camp beyond Edda’s bridge','Edda’s bridge and then Eastward Lane',eastward,hale],
  4:[lodge,'the Heart Tree in the Heart Glade',lodge,'the Ruined Watchtower in the north-east Thornwood',
     'Old Moss’s hut in the Mistfen, east of the Bandit Camp','Stag Ridge beyond the Mistfen',
     'the Moonwell beyond Stag Ridge',lodge],
  5:[hale,spire,hale]
 };
 const pilgrim=(n,index)=>index===0?hale:PILGRIMAGE_MAPS.find(map=>map.n===n)?.place;
 const reedBoard='the Tide Plaza noticeboard or Steward Neris at Steward Hall';
 const arc='Iriel at the Cathedral of Dawn or the Dawn Plaza noticeboard';
 function chapter(ch,index){
  const n=ch.n;
  if(n in early){
   let landmark=early[n][index];
   if(n===2&&index===1&&TW.T().q3>0)landmark=TW.T().shrine?lodge:'the Rootbound Shrine north-west of the lodge';
   if(n===2&&index===2)landmark=TW.T().letter?'Mira’s shop in Thornwick':TW.T().q2===1?'the Bandit Camp east of the lodge':lodge;
   if(n===2&&index===3&&TW.T().q4>=1)landmark='the Heart Glade north of the lodge';
   if(n===3&&index===5&&!RUN?.rescueChild)landmark='the Kindling Road sign at the east end of Eastward Lane';
   if(n===4&&index===5&&SAVE.tw?.sos?.hunterSeen&&!SAVE.tw.sos.token)landmark=lodge;
   const returningSatchel=n===2&&index===2&&TW.T().letter;
   return {region:(n===2&&index<4&&!returningSatchel)||n===4?'Thornwood':'Thornwick',landmark};
  }
  if(n<=10)return {region:'Thornwick pilgrimage',landmark:pilgrim(n,RUN?.pilgrimage===n?index:0)};
  if(n===11){
   if(ASHENHOLD.D().discovered||index===2)return {region:'Ashenhold',landmark:'the waygate south of the Emberforge'};
   return index===0?{region:'First Gate',landmark:'the Ashenhold passage at the First Gate, through the old pilgrim road'}:
    {region:'Ashenhold frontier',landmark:ch.place};
  }
  if(n<=20){
   const distant=n===17&&index===0&&!ASHENHOLD.item('pattern');
   return {region:distant?'Thornwick':'Ashenhold',landmark:distant?'Brannoc’s forge for the bellows pattern':RUN?.ashen===n?ch.place:ashContacts[n]};
  }
  if(n===21&&index===0)return {region:'Ashenhold',landmark:'Sera at the Emberwake Archive. Ask about the Silverrun route'};
  if(n===27&&!REEDHAVEN.D().moonInscription)return {region:'Thornwood',landmark:'Old Moss’s hut in the Mistfen, east of the Bandit Camp'};
  if(n<=30){
   const onRoute=String(RUN?.reed)===String(n)&&G.scene?.id===String(n);
   return {region:'Reedhaven',landmark:onRoute?ch.place:n===21?'Sera at the Emberwake Archive or the Silverrun waygate':reedBoard};
  }
  if(n===31){
   return {region:index===0?'Reedhaven':'Astravale',landmark:[
    'Steward Hall in Reedhaven. Ask Neris to show Sera the star chart',observatory,
    'the Meteor Plain, reached from Cael at the observatory','the refugee shelter on the Meteor Plain and the Atlas waygate',observatory
   ][index]};
  }
  if(n<=40){
   const guide=ASTRA_CAMPAIGN.routeGuide(n);
   return {region:'Astravale',landmark:guide.place??observatory};
  }
  if(n===41)return {region:index===0?'Astravale':'White Stair',landmark:[
   'the eastern stairs at Astravale’s south-east rim','Iriel at the first bridge','the two scout landings between the bridges','the refuge at the top of the bridges'
  ][index]};
  if(n===46){
   const [region,landmark]=witnesses[index];
   return {region,landmark};
  }
  const map=AUREL_CHAPTER_MAPS.byId.get(String(n));
  const onRoute=RUN?.astra===map?.id&&G.scene?.id===map?.id;
  return {region:'Aurelhaven',landmark:onRoute?map.place:arc};
 }

 const ashGuide={
  'ash-20':'Ask Yara at the Emberforge about the Ember Pocket after recovering the regulator.',
  'ash-emberguard':'Ask Captain Varric at the Captain’s Guardhouse to enter Emberguard Bastion after Chapter 14.',
  'ash-golden_hammer':'Enter the Hammer Duel Arena between the Caravan Depot and the Cinder Hearth Inn. Beat all five ranks.',
  'ash-vault':'Take the three map pieces to Sera at the Emberwake Archive and ask about Burning Depths.',
  'ash-71':'Ask Dren at the Basalt Mining Office about the Obsidian Vein and Gorvath’s trail.'
 };
 const ashChapters={'ash-16':14,'ash-17':15,'ash-18':16,'ash-19':17,'ash-21':19,'ash-22':20};
 function trophy(t){
  if(t.guide)return t.guide;
  if(Object.hasOwn(ashGuide,t.id))return ashGuide[t.id];
  if(Object.hasOwn(ashChapters,t.id))return 'Speak to '+ashContacts[ashChapters[t.id]]+' to start this expedition.';
  if(t.region==='reedhaven'){
   if(t.id==='golden-angler')return 'Speak to Marla or visit the Tournament Pavilion south of Fisherman’s Market. The cups open after Chapter 24.';
   if(t.id==='midnight-angler')return 'Cast from the public fishing dock at Reedhaven’s south end after nightfall.';
   if(t.id==='fang-abyss')return 'Check the bounty board east of the Tide Plaza fountain for the Sunken Treasury after Chapter 28.';
   if(t.id==='reed-lurker')return 'Ask Sera at Ashenhold’s Emberwake Archive about the Silverrun route after Chapter 20.';
   return 'Read '+reedBoard+' to set out for this route.';
  }
  if(t.region==='astravale'){
   if(t.id==='arcane-mind')return 'Play at the Chamber of Runes on the north-east terrace. Levels 19–30 open after Chapter 40.';
   if(t.id==='heart-void')return 'Ask Elian at the Starguard Barracks about the Riftwatch patrol after securing both anchors in Chapter 38.';
   if(t.id==='astra-31')return 'Ask Neris at Reedhaven’s Steward Hall to show Sera the star chart, then find Cael at the observatory.';
   return 'Speak to Cael in '+observatory+' and open the expedition list.';
  }
  if(t.region==='aurelhaven'){
   if(t.id==='aurel-stairway')return 'Take the White Stair at the south-east rim of Astravale after recovering the Star Fragment.';
   if(t.id==='aurel-arrow')return 'Enter the Celestial Training Grounds on the southern terrace and select the highest rank.';
   if(t.id==='aurel-46')return 'Ask Iriel about the Three Judgments. The witnesses are Ilse at Thornwick’s chapel, Yara at the Emberforge, and Neris at Steward Hall.';
   if(t.id==='aurel-memory'||t.id==='aurel-forsaken')return 'Ask '+arc+' about the Sanctuary of the Unwritten after Chapter 45.';
   return 'Check Aurelhaven expeditions with '+arc+'.';
  }
  if(t.id==='ms_throne')return 'After cleansing the Moonwell, speak to '+hale+' about the final climb.';
  if(t.id.startsWith('tw_')||t.id==='alpha'||t.id==='briar')return 'Visit '+lodge+' and speak to Wenna or Brother Aldous about the Thornwood routes.';
  if(t.id.startsWith('fish_'))return 'Follow the fishing road to Willow Landing and cast from a dock. Ask Perrin at his hut for advice.';
  if(t.id.startsWith('farm_'))return 'Use the farm at your own cottage in Thornwick. Check the crop beds or coop on the cottage grounds.';
  if(t.id==='master')return 'Visit Brannoc at his forge in Thornwick to upgrade your blade and armor.';
  if(t.id==='homely')return 'Enter your cottage in Thornwick and check its renovation options.';
  if(t.id==='rich'||t.id==='lv10'||t.id==='lv25'||t.id==='lv50'||t.id.startsWith('level-crest-'))
   return 'No quest giver is required. Your character’s level and crowns are tracked throughout the world.';
  return 'Enter through '+spire+'. Your expedition results and progress count toward this trophy.';
 }
 return {chapter,trophy};
})();
