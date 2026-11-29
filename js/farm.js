/* The farm: crops beside the chicken yard, eggs from the coop, cooking and selling.
   - The plot (FARM_PLOT in game.js) holds a 6 x 3 grid of beds; 9 are open at first, all 18 with the ledger's
     Farm Expansion. Walk onto a bed and press E: till it, plant, water, harvest, or clear a withered crop.
   - Crops grow one day for every day they were watered (the day turns at midnight, or when you sleep).
     Left dry for two days in a row, a crop withers. Ripe crops wait for you.
   - Seeds and chicken grain are sold by Mira. Water comes from the trough inside the plot's gate.
   - Fill the coop's feeder and the hens lay eggs in the nests by morning (sometimes a golden one).
   - The shipping crate sells what you put in it overnight. Tobin cooks your harvest into a packed meal:
     one at a time, eaten when your next expedition or foray begins, for a bonus that lasts all of it.
   - Crows land on growing crops some mornings; chase them off before 13:00 or they eat the crop.
     The ledger's Scarecrow keeps them away. Its Rain Barrel waters up to six crops each morning,
     and its Bigger Coop adds two nests and makes golden eggs likelier.
   Art: assets/farm/ (docs/FARM-ASSETS.md). Sounds: assets/audio/sfx/ (listed in sound.js).
   Everything is saved in SAVE.farm. */
const FARM=(()=>{
 /* ---------- art ---------- */
 const ART={farm_soil:[64,64,4,1],crops:[64,64,6,8],farm_items:[32,32,12,1],seed_packets:[32,32,8,1],meals:[32,32,8,1],coop:[192,160,2,1],nest:[48,40,3,1],
  feeder:[64,48,2,1],ship_crate:[80,64,2,1],farm_tools:[32,32,6,1],scarecrow:[64,112,2,1],rain_barrel:[48,64,2,1],farm_sign:[64,64,1,1],crow:[32,32,4,2],fx_farm:[48,48,4,3],chicken_v2:[32,32,4,6]};
 for(const[n,d]of Object.entries(ART))UPDATE_ART.register('farm_'+n,d.slice(0,2),d.slice(2),'assets/farm/'+n+'.png');
 const draw=(n,c,r,x,y,w,center=false,flip=false)=>UPDATE_ART.draw('farm_'+n,c,r,x,y,w,cx,flip,center);
 const icon=(n,i)=>UPDATE_ART.icon('farm_'+n,i,'bag-item-icon');

 /* ---------- what grows, what it's worth, what it cooks into ---------- */
 const CROPS=[
  {id:'turnip',name:'Turnip',plural:'turnips',days:3,seed:10,sell:22},
  {id:'carrot',name:'Carrot',plural:'carrots',days:4,seed:14,sell:30},
  {id:'cabbage',name:'Cabbage',plural:'cabbages',days:5,seed:20,sell:42},
  {id:'wheat',name:'Wheat',plural:'sheaves of wheat',days:4,seed:12,sell:26,yield:2},
  {id:'pumpkin',name:'Pumpkin',plural:'pumpkins',days:6,seed:32,sell:80},
  {id:'woundwort',name:'Woundwort',plural:'woundwort bundles',days:4,seed:24,sell:46},
  {id:'strawberry',name:'Strawberries',seedName:'Strawberry',plural:'strawberry handfuls',days:5,seed:28,sell:56},
  {id:'moonpetal',name:'Moonpetal',plural:'moonpetals',days:5,seed:60,sell:130,req:()=>!!SAVE.tw?.sos?.cleansed,locked:'Mira only stocks these once the Moonwell is clear.'}];
 const CROP={};CROPS.forEach((c,i)=>{c.row=i;c.icon=i;CROP[c.id]=c});
 const GOODS={egg:{name:'Egg',plural:'eggs',sell:14,icon:8},golden_egg:{name:'Golden egg',plural:'golden eggs',sell:160,icon:10},feather:{name:'Feathers',plural:'feather bundles',sell:6,icon:11}};
 CROPS.forEach(c=>GOODS[c.id]={name:c.name,plural:c.plural,sell:c.sell,icon:c.icon});
 const MEALS=[
  {id:'stew',name:'Vegetable stew',needs:{turnip:1,carrot:1,cabbage:1},does:'+30 max health',fx:s=>{s.maxHp+=30}},
  {id:'pie',name:'Egg and turnip pie',needs:{egg:2,turnip:1},does:'+12% damage',fx:s=>{s.dmg*=1.12}},
  {id:'cake',name:'Carrot cake',needs:{carrot:2,wheat:1,egg:1},does:'+10% movement speed',fx:s=>{s.move*=1.1}},
  {id:'soup',name:'Pumpkin soup',needs:{pumpkin:1},does:'one extra healing draught',start:()=>{SAVE.potions=(SAVE.potions||0)+1}},
  {id:'tea',name:'Woundwort tea',needs:{woundwort:2},does:'heal 20% more at the start of each hall',fx:s=>{s.roomHeal+=0.2}},
  {id:'bread',name:'Fresh bread',needs:{wheat:2},does:'+15 max health and +5% damage',fx:s=>{s.maxHp+=15;s.dmg*=1.05}},
  {id:'tart',name:'Strawberry tart',needs:{strawberry:2,wheat:1,egg:1},does:'+8% chance of a critical hit',fx:s=>{s.crit=Math.min(0.85,s.crit+0.08)}},
  {id:'broth',name:'Moonpetal broth',needs:{moonpetal:1,egg:1},does:'take 10% less damage',fx:s=>{s.def=Math.min(0.7,s.def+0.1)}}];
 const MEAL={};MEALS.forEach((m,i)=>{m.icon=i;MEAL[m.id]=m});

 /* ---------- save ---------- */
 const BEDS=18,COLS=6,BASE_BEDS=9,CAN=10;
 function F(){const f=SAVE.farm??={};
  f.plots??=[];while(f.plots.length<BEDS)f.plots.push({s:0});   // s: 0 grass, 1 tilled; crop id, grown days, watered, dry days, dead
  f.seeds??={};f.items??={};f.can??=CAN;f.grain??=0;f.feeder??=false;f.nests??=[0,0,0,0,0];f.shipped??={};f.meal??=null;f.lastSeed??='turnip';
  f.stats??={harvested:0,golden:0,eggs:0,earned:0};f.lastDay??=SAVE.day||1;return f}
 const lvl=id=>typeof HOME!=='undefined'?HOME.lvl(id):0;
 const open=i=>i%COLS<3||lvl('farm_plots')>0;   // the three western columns, or all of them after the expansion
 const nestCount=()=>lvl('big_coop')?5:3;
 const stage=p=>p.dead?5:Math.min(4,Math.floor((p.grown||0)/CROP[p.crop].days*4));
 const ripe=p=>p.crop&&!p.dead&&stage(p)>=4;
 const left=p=>Math.max(0,CROP[p.crop].days-(p.grown||0));
 const has=(k,n=1)=>(F().items[k]||0)>=n;
 const give=(k,n=1)=>{const f=F();f.items[k]=(f.items[k]||0)+n};
 const plural=(k,n)=>n===1?GOODS[k].name.toLowerCase():GOODS[k].plural;

 /* ---------- where things stand ---------- */
 const B=FARM_PLOT,PEN=CHICKEN_PEN;
 // beds are 40 wide with a 6-pixel strip of grass between them, so each reads as its own plot (6 x 46 - 6 = 270, centred in the fence)
 const PITCH=46,BX=(FARM_PLOT.x0+FARM_PLOT.x1)/2-(COLS*PITCH-6)/2;
 const bed=i=>{const c=i%COLS,r=Math.floor(i/COLS),x=BX+c*PITCH,y=1206+r*PITCH;return{x,y,cx:x+20,cy:y+20}};
 const WATER={x:938,y:1362},CRATE={x:1104,y:1366},BARREL={x:986,y:1360},CROW_GUARD={x:1160,y:1362},SIGN={x:1214,y:1208};
 const COOP={x:412,y:1352},FEEDER={x:650,y:1234};
 const NESTS=[{x:478,y:1358},{x:504,y:1358},{x:530,y:1358},{x:604,y:1358},{x:630,y:1358}];

 /* ---------- doing things in a bed ---------- */
 function action(i){const p=F().plots[i];
  if(!open(i))return null;
  if(!p.s)return'Till';
  if(!p.crop){const s=F().lastSeed;return(F().seeds[s]||0)>0?'Plant '+CROP[s].name.toLowerCase():'Plant'}
  if(p.dead)return'Clear';
  if(ripe(p))return'Harvest';
  return p.watered?'Watered':'Water'}
 function bedName(i){const p=F().plots[i];if(!p.s)return'Grassy bed';if(!p.crop)return'Tilled bed';const c=CROP[p.crop];
  if(p.dead)return c.name+' (withered)';if(ripe(p))return c.name+' (ripe)';return`${c.name} (${left(p)} day${left(p)===1?'':'s'} to go)`}
 function useBed(i){const f=F(),p=f.plots[i],b=bed(i);
  if(!open(i)){ftext(b.cx,b.cy-30,'Buy the Farm Expansion in your Home ledger','#c8b8a0',13);return}
  if(!p.s){p.s=1;sfx('hoe');burst(b.cx,b.cy,'#7a5434',8,90);save();return}
  if(!p.crop){choosePlant(i);return}
  if(p.dead){Object.assign(p,{crop:null,grown:0,watered:false,dry:0,dead:false});sfx('hoe');save();return}
  if(ripe(p)){const c=CROP[p.crop],n=(c.yield||1)+(Math.random()<0.25?1:0);give(c.id,n);f.stats.harvested+=n;Object.assign(p,{crop:null,grown:0,watered:false,dry:0,dead:false});
   sfx('harvest');UPDATE_ART.has('farm_fx_farm')?fx(1,b.cx,b.cy):burst(b.cx,b.cy-10,'#9ad060',10,110);ftext(b.cx,b.cy-34,`+${n} ${plural(c.id,n)}`,'#cfe89a',15);if(typeof EQUIPMENT!=='undefined')EQUIPMENT.gainXp(6*c.days);save();return}
  if(p.watered){ftext(b.cx,b.cy-30,`Watered today · ${left(p)} day${left(p)===1?'':'s'} to go`,'#a8d0e8',13);return}
  if(f.can<=0){ftext(b.cx,b.cy-30,'Your can is empty. Refill it at the trough','#e8b080',13);sfx('no');return}
  f.can--;p.watered=true;p.dry=0;sfx('water');UPDATE_ART.has('farm_fx_farm')?fx(0,b.cx,b.cy):burst(b.cx,b.cy-6,'#7ac0e8',10,80);ftext(b.cx+14,b.cy-24,`${f.can}/${CAN}`,'#a8d0e8',12);save()}
 function plant(i,id){const f=F(),p=f.plots[i],b=bed(i);if((f.seeds[id]||0)<=0)return;f.seeds[id]--;f.lastSeed=id;Object.assign(p,{crop:id,grown:0,watered:false,dry:0,dead:false});sfx('hoe');
  ftext(b.cx,b.cy-30,CROP[id].name+' planted · water it today','#cfe89a',13);save()}
 function choosePlant(i){const f=F(),last=f.lastSeed;
  if((f.seeds[last]||0)>0){plant(i,last);return}
  const owned=CROPS.filter(c=>(f.seeds[c.id]||0)>0);
  if(!owned.length){dialog('Tilled bed','You have no seeds. Mira sells them at her shop, north-east of the square.',[{label:'Right.'}]);return}
  dialog('Plant what?','Choose seeds for this bed. The same seeds are used for the next beds you plant, until they run out.',
   owned.map(c=>({label:`${c.seedName||c.name} seeds`,cost:`${f.seeds[c.id]} left · ${c.days} days`,fn:()=>plant(i,c.id)})).concat([{label:'Not now',cancel:true}]),'Your farm')}
 // a farm effect from fx_farm: row 0 water, 1 harvest, 2 egg sparkle
 const fxs=[];function fx(row,x,y){fxs.push({row,x,y,t:G.time})}

 /* ---------- the coop, the trough, the crate, the sign ---------- */
 function useNest(k){const f=F(),n=f.nests[k],at=NESTS[k];
  if(!n){ftext(at.x,at.y-28,f.feeder?'The hens will lay by morning':'Empty. Fill the feeder with grain','#c8b8a0',13);return}
  const gold=n===2;give(gold?'golden_egg':'egg');f.nests[k]=0;f.stats.eggs++;if(gold)f.stats.golden++;
  if(Math.random()<0.2)give('feather');sfx('egg');UPDATE_ART.has('farm_fx_farm')?fx(2,at.x,at.y-6):burst(at.x,at.y-8,'#ffe08a',8,70);ftext(at.x,at.y-28,gold?'A golden egg!':'+1 egg',gold?'#ffd85a':'#f0e6c8',14);save()}
 function useFeeder(){const f=F();
  if(f.feeder){ftext(FEEDER.x,FEEDER.y-34,'Full. The hens lay by morning','#c8b8a0',13);return}
  if(f.grain<=0){dialog('Grain feeder','The feeder is empty, and so is your grain bag. Mira sells chicken grain.',[{label:'Right.'}]);return}
  f.grain--;f.feeder=true;sfx('cluck');ftext(FEEDER.x,FEEDER.y-34,`Feeder filled · ${f.grain} scoop${f.grain===1?'':'s'} left`,'#f0e0a0',13);save()}
 function useWater(){const f=F();if(f.can>=CAN){ftext(WATER.x,WATER.y-30,'Your can is already full','#a8d0e8',13);return}f.can=CAN;sfx('water');ftext(WATER.x,WATER.y-30,'Watering can filled',`#a8d0e8`,13);save()}
 const goods=()=>Object.entries(F().items).filter(([k,n])=>n>0&&GOODS[k]);
 const worth=list=>list.reduce((a,[k,n])=>a+GOODS[k].sell*n,0);
 function useCrate(){const f=F(),all=goods(),keep=all.map(([k,n])=>[k,Math.max(0,n-2)]).filter(([,n])=>n>0),pending=worth(Object.entries(f.shipped));
  const text=(all.length?'Anything in the crate is collected and paid for overnight.\n\n'+all.map(([k,n])=>`${n} ${plural(k,n)} (${GOODS[k].sell} crowns each)`).join('\n'):'You have no produce to ship. Harvest crops or collect eggs first.')+(pending?`\n\nAlready in the crate: ${pending} crowns’ worth, paid tomorrow morning.`:'');
  const ship=list=>{for(const[k,n]of list){f.items[k]-=n;f.shipped[k]=(f.shipped[k]||0)+n}sfx('buy');save();useCrate()};
  dialog('Shipping crate',text,[
   ...(all.length?[{label:'Ship everything',cost:worth(all)+' crowns',fn:()=>ship(all)}]:[]),
   ...(keep.length&&keep.length<=all.length&&worth(keep)!==worth(all)?[{label:'Ship all but two of each, for cooking',cost:worth(keep)+' crowns',fn:()=>ship(keep)}]:[]),
   {label:'Close',cancel:true}],'Your farm')}
 function status(){const f=F(),beds=f.plots.filter((p,i)=>open(i)),planted=beds.filter(p=>p.crop&&!p.dead),dry=planted.filter(p=>!p.watered&&!ripe(p)),ready=planted.filter(ripe),dead=beds.filter(p=>p.dead);
  const seeds=CROPS.filter(c=>f.seeds[c.id]).map(c=>`${c.name} ${f.seeds[c.id]}`).join(', ')||'none';
  return[`Beds: ${beds.length} of ${BEDS} open, ${planted.length} growing.`,ready.length?`Ready to harvest: ${ready.length}.`:'',dry.length?`Thirsty today: ${dry.length}.`:planted.length?'Everything is watered today.':'',dead.length?`Withered, to clear: ${dead.length}.`:'',
   `Watering can: ${f.can} of ${CAN}. Grain: ${f.grain} scoop${f.grain===1?'':'s'}. Feeder: ${f.feeder?'full':'empty'}.`,`Seeds: ${seeds}.`,f.meal?`Packed meal: ${MEAL[f.meal].name} (${MEAL[f.meal].does}).`:'',
   f.crow!=null?'A crow is at your crops!':''].filter(Boolean).join('\n')}
 function useSign(){dialog('Your farm',status(),[
  {label:'Choose seeds to plant',fn:()=>{const f=F(),owned=CROPS.filter(c=>(f.seeds[c.id]||0)>0);
   if(!owned.length){dialog('Your farm','You have no seeds yet. Mira sells them.',[{label:'Right.'}]);return}
   dialog('Your farm','Which seeds should you plant next?',owned.map(c=>({label:`${c.seedName||c.name} seeds`,cost:`${f.seeds[c.id]} left`,fn:()=>{f.lastSeed=c.id;save();ftext(SIGN.x,SIGN.y-40,'Planting '+c.name.toLowerCase(),'#cfe89a',13)}})).concat([{label:'Back',cancel:true}]),'Your farm')}},
  {label:'How does the farm work?',fn:()=>dialog('Your farm','Press E on a bed to till it, plant, water, harvest or clear it.\n\nCrops grow one day for each day you water them. Two dry days and they wither. Refill your can at the trough inside the gate.\n\nMira sells seeds and chicken grain. Fill the coop’s feeder and the hens lay by morning.\n\nShip produce in the crate for crowns, or bring it to Tobin to cook a meal for your next expedition.\n\nShoo crows away before 13:00. The Home ledger sells a Scarecrow, a Rain Barrel, a Bigger Coop and more beds.',[{label:'Thanks.'}],'Your farm')},
  {label:'Close',cancel:true}],'Thornwick')}

 /* ---------- Mira's seed stall and Tobin's kitchen ---------- */
 function seedShop(){const f=F();
  dialog('Mira','Seeds come in packets of three. Plant them in tilled beds by the chickens, and water them every day.',[
   ...CROPS.map(c=>c.req&&!c.req()?{label:`${c.seedName||c.name} seeds`,cost:'not yet',disabled:true}:{label:`${c.seedName||c.name} seeds ×3`,cost:`${c.seed*3}c · ${c.days} days · you have ${f.seeds[c.id]||0}`,disabled:!canPay(c.seed*3),fn:()=>{pay(c.seed*3);f.seeds[c.id]=(f.seeds[c.id]||0)+3;save();seedShop()}}),
   {label:'Chicken grain ×5 scoops',cost:`20c · you have ${f.grain}`,disabled:!canPay(20),fn:()=>{pay(20);f.grain+=5;save();seedShop()}},
   {label:'That’s all.',cancel:true}],'Merchant')}
 const needText=m=>Object.entries(m.needs).map(([k,n])=>`${n} ${plural(k,n)}`).join(', ');
 const canCook=m=>Object.entries(m.needs).every(([k,n])=>has(k,n));
 // what Tobin can cook right now, shown on his bar menu so you see your choices at once
 const cookable=()=>MEALS.filter(canCook);
 const cookLine=()=>{const ready=cookable();return ready.length?`ready: ${ready.map(m=>m.name).join(', ')}`:'bring him eggs and crops'};
 const kitchenOption=()=>({label:F().meal?`Cook with my harvest (packed: ${MEAL[F().meal].name.toLowerCase()})`:'Cook with my harvest',cost:cookLine(),fn:kitchen});
 function kitchen(){const f=F(),ready=cookable();
  // the meals you can cook now come first, so the choice is right at the top
  const order=[...ready,...MEALS.filter(m=>!ready.includes(m))];
  dialog('Tobin',(f.meal?`You’ve already got ${MEAL[f.meal].name.toLowerCase()} packed. Cook something else and I’ll swap it.\n\n`:'')+(ready.length?`With what you’ve brought, I can make ${ready.length===1?'one thing':ready.length+' things'}: ${ready.map(m=>m.name.toLowerCase()).join(', ')}.`:'You haven’t brought enough for any of my dishes yet. Each one shows what it needs.')+' One meal at a time, mind. You eat it when you set out, and it keeps you going until you’re home.',[
   ...order.map(m=>({label:m.name,cost:`${needText(m)} · ${m.does}`,disabled:!canCook(m),fn:()=>{for(const[k,n]of Object.entries(m.needs))f.items[k]-=n;f.meal=m.id;sfx('cook');save();
    dialog('Tobin',`One ${m.name.toLowerCase()}, wrapped and ready. It’ll be in your pack when you set out: ${m.does}.`,[{label:'Thanks, Tobin.'}],'The Drowsy Wyvern')}})),
   {label:'Not today.',cancel:true}],'The Drowsy Wyvern')}
 window.FARM_KITCHEN=kitchenOption;   // Tobin's bar menu (tavern.js) and his counter (game.js) list this
 NPCX.trade.mira.push({label:'Do you sell seeds?',fn:seedShop});
 NPCX.trade.tobin.push({label:'Could you cook with my harvest?',fn:kitchen});

 /* ---------- the packed meal is eaten when an expedition or foray begins ---------- */
 const cs=computeStats;computeStats=function(){const hp=P?P.hp:0,st=cs.apply(this,arguments);
  if(RUN&&RUN.meal===undefined){const f=F();RUN.meal=f.meal||null;if(f.meal){const m=MEAL[f.meal];f.meal=null;m.start?.();save();setTimeout(()=>{if(RUN)banner(m.name,m.does+' on this trip',2.6)},900)}}
  const m=RUN&&RUN.meal&&MEAL[RUN.meal];
  if(st&&m&&m.fx){const mh=st.maxHp;m.fx(st);if(P&&st.maxHp!==mh){P.maxHp=st.maxHp;P.hp=Math.min(P.maxHp,(hp||0)+(st.maxHp-mh))}}
  return st};

 /* ---------- each new day ---------- */
 function newDay(){const f=F(),before={grew:0,dead:0,eggs:0,paid:0};
  for(const p of f.plots){if(!p.crop||p.dead)continue;if(ripe(p)){p.watered=false;continue}
   if(p.watered){p.grown=(p.grown||0)+1;p.dry=0;before.grew++}else{p.dry=(p.dry||0)+1;if(p.dry>=2){p.dead=true;before.dead++}}
   p.watered=false}
  if(lvl('rain_barrel')){let n=6;for(const p of f.plots)if(n&&p.crop&&!p.dead&&!ripe(p)){p.watered=true;n--}}
  if(f.feeder){const empty=f.nests.slice(0,nestCount()).map((v,k)=>v?-1:k).filter(k=>k>=0),lay=Math.min(empty.length,1+Math.floor(PEN.count/3));
   for(let k=0;k<lay;k++)f.nests[empty[k]]=Math.random()<(lvl('big_coop')?0.07:0.035)?2:1;before.eggs=lay;f.feeder=false}
  const paid=worth(Object.entries(f.shipped));if(paid){SAVE.gold+=paid;f.stats.earned+=paid;before.paid=paid;f.shipped={}}
  f.crow=null;if(!lvl('scarecrow')){const growing=f.plots.map((p,i)=>p.crop&&!p.dead&&!ripe(p)&&stage(p)>=1?i:-1).filter(i=>i>=0);if(growing.length&&Math.random()<0.3)f.crow=growing[Math.floor(Math.random()*growing.length)]}
  return before}
 function catchUp(){const f=F();if(!Number.isFinite(SAVE.day))return;let days=Math.min(7,SAVE.day-f.lastDay);if(days<=0){f.lastDay=SAVE.day;return}
  const sum={grew:0,dead:0,eggs:0,paid:0};while(days-->0){const d=newDay();for(const k in sum)sum[k]+=d[k]}f.lastDay=SAVE.day;save();
  const bits=[sum.paid&&`the crate paid ${sum.paid} crowns`,sum.eggs&&`${sum.eggs} egg${sum.eggs>1?'s':''} in the nests`,sum.grew&&`${sum.grew} crop${sum.grew>1?'s':''} grew`,sum.dead&&`${sum.dead} withered`,f.crow!=null&&'a crow is at the crops'].filter(Boolean);
  if(bits.length&&G.started&&G.scene?.type==='village')setTimeout(()=>banner('Your farm',bits.join(', ').replace(/^./,c=>c.toUpperCase()),3.2),1800)}

 /* ---------- drawing ---------- */
 function drawBed(i){const p=F().plots[i],b=bed(i),o=open(i);
  // an untilled bed: a faint patch of worn ground with a border, so the separate plots show even before you dig them
  if(!p.s){if(o){cx.fillStyle='rgba(90,62,34,0.16)';cx.fillRect(b.x+2,b.y+2,36,36);cx.strokeStyle=near()?'rgba(60,40,20,0.5)':'rgba(60,40,20,0.28)';cx.setLineDash([3,3]);cx.strokeRect(b.x+2.5,b.y+2.5,35,35);cx.setLineDash([])}return}
  const frame=p.crop&&!p.dead&&!ripe(p)&&p.watered?2:p.crop&&(p.grown||0)===0&&!p.dead?3:1;
  if(!UPDATE_ART.has('farm_farm_soil')){cx.fillStyle=frame===2?'#4a2e1c':'#7a5434';cx.fillRect(b.x+1,b.y+1,38,38);return}
  draw('farm_soil',frame,0,b.cx,b.y+40,40)}
 function drawCrop(i){const p=F().plots[i];if(!p.crop)return;const b=bed(i),s=stage(p);if(s===0&&!p.dead)return;   // seeds show in the soil itself
  const sway=Math.sin(G.time*1.6+i)*0.6;if(!draw('crops',s,CROP[p.crop].row,b.cx+sway,b.y+38,38)){cx.fillStyle=p.dead?'#8a6a3a':'#5a9a3a';cx.fillRect(b.cx-4,b.y+30-s*5,8,s*5+4)}
  if(ripe(p)&&near()){const t=(Math.sin(G.time*3+i)+1)/2;cx.globalAlpha=0.35+t*0.4;draw('fx_farm',3,2,b.cx,b.y+6,20,true);cx.globalAlpha=1}}
 let nearCache=false;const near=()=>nearCache;
 function drawCrow(){const f=F();if(f.crow==null&&!crowFly)return;
  if(crowFly){const t=(G.time-crowFly.t)/1.2;if(t>=1){crowFly=null;return}const x=crowFly.x+t*160,y=crowFly.y-t*120;if(!draw('crow',Math.floor(G.time*12)%4,0,x,y,22))drawBird(x,y);return}
  const b=bed(f.crow);if(!draw('crow',Math.floor(G.time*4)%4,1,b.cx+6,b.y+32,22))drawBird(b.cx+6,b.y+32)}
 const drawBird=(x,y)=>{cx.fillStyle='#1a1418';cx.beginPath();cx.ellipse(x,y-6,7,5,0,0,TAU);cx.fill()};
 let crowFly=null;

 /* ---------- building it into the village ---------- */
 function add(sc){if(sc.farm)return;sc.farm=true;const f=F();
  for(let i=0;i<BEDS;i++){const b=bed(i);
   sc.props.push({y:b.y-30,draw:()=>drawBed(i)});
   sc.props.push({y:b.y+38,draw:()=>drawCrop(i)});
   const it={x:b.cx,y:b.cy,range:28,fn:()=>{if(action(i))useBed(i)}};
   Object.defineProperty(it,'label',{get:()=>action(i)||'Locked'});Object.defineProperty(it,'name',{get:()=>open(i)?bedName(i):'Locked bed'});
   sc.inter.push(it)}
  sc.props.push({y:B.bottom,draw:drawCrow});
  // the trough for the watering can, the crate, the sign, and the ledger's scarecrow and rain barrel
  const solid=(x,y,w,h)=>sc.walls.push({x,y,w,h});
  sc.props.push({y:WATER.y,draw:()=>{shadow(WATER.x,WATER.y-2,22,5,0.25);vspr('trough',WATER.x,WATER.y,46)}});solid(WATER.x-20,WATER.y-10,40,10);
  sc.inter.push({x:WATER.x,y:WATER.y+6,label:'Refill',name:'Watering can',range:40,fn:useWater});
  // the shipping crate is drawn large (80 wide) so it is easy to spot from the gate
  sc.props.push({y:CRATE.y,draw:()=>{shadow(CRATE.x,CRATE.y-2,36,8,0.3);if(!draw('ship_crate',Object.keys(F().shipped).length?1:0,0,CRATE.x,CRATE.y,80)){cx.fillStyle='#6a4a2a';cx.fillRect(CRATE.x-26,CRATE.y-42,52,42)}if(P&&Math.hypot(P.x-CRATE.x,P.y-CRATE.y)<170)label('Shipping crate',CRATE.x,CRATE.y-74,'#eadfc6',true)}});solid(CRATE.x-32,CRATE.y-16,64,16);
  sc.inter.push({x:CRATE.x,y:CRATE.y+8,label:'Ship',name:'Shipping crate',range:48,fn:useCrate});
  sc.props.push({y:SIGN.y,draw:()=>{if(!draw('farm_sign',0,0,SIGN.x,SIGN.y,34))vspr('lamp_post',SIGN.x,SIGN.y,10)}});solid(SIGN.x-5,SIGN.y-6,10,6);
  sc.inter.push({x:SIGN.x,y:SIGN.y+8,label:'Read',name:'Your farm',range:46,fn:useSign});
  sc.props.push({y:CROW_GUARD.y,draw:()=>{if(lvl('scarecrow'))draw('scarecrow',Math.floor(G.time*0.8)%2,0,CROW_GUARD.x,CROW_GUARD.y,32)}});
  sc.props.push({y:BARREL.y,draw:()=>{if(lvl('rain_barrel')){shadow(BARREL.x,BARREL.y-2,12,4,0.25);draw('rain_barrel',1,0,BARREL.x,BARREL.y,26)}}});
  // the coop, its nests and the feeder, inside the chicken yard
  sc.props.push({y:COOP.y,draw:()=>{shadow(COOP.x,COOP.y-2,40,8,0.25);if(!draw('coop',F().feeder?1:0,0,COOP.x,COOP.y,96)){cx.fillStyle='#6a4a2a';cx.fillRect(COOP.x-40,COOP.y-60,80,60)}}});solid(COOP.x-40,COOP.y-24,80,24);
  NESTS.forEach((n,k)=>{sc.props.push({y:n.y,draw:()=>{if(k<nestCount())draw('nest',F().nests[k]||0,0,n.x,n.y,24)}});
   // the two extra nests only answer once the Bigger Coop is built (a range of 0 hides their prompt)
   const it={x:n.x,y:n.y,fn:()=>{if(k<nestCount())useNest(k)},get range(){return k<nestCount()?22:0},get label(){return F().nests[k]?'Collect':'Look in'},get name(){return F().nests[k]===2?'A golden egg':F().nests[k]?'An egg':'Empty nest'}};
   sc.inter.push(it)});
  sc.props.push({y:FEEDER.y,draw:()=>{shadow(FEEDER.x,FEEDER.y-2,18,4,0.25);if(!draw('feeder',F().feeder?1:0,0,FEEDER.x,FEEDER.y,40)){cx.fillStyle='#6a4a2a';cx.fillRect(FEEDER.x-18,FEEDER.y-14,36,14)}}});solid(FEEDER.x-18,FEEDER.y-10,36,10);
  sc.inter.push({x:FEEDER.x,y:FEEDER.y+6,range:36,fn:useFeeder,get label(){return F().feeder?'Look at':'Fill'},get name(){return F().feeder?'Feeder (full)':'Grain feeder'}});
  return sc}
 const bv=buildVillage;buildVillage=function(){return add(bv.apply(this,arguments))};

 // hens: the new animated sheet (walk in four directions, peck when standing still)
 const dn=drawNpc;drawNpc=function(n){if(!n.chicken||!UPDATE_ART.has('farm_chicken_v2'))return dn.apply(this,arguments);
  const sp=Math.abs(n.vx)+Math.abs(n.vy),row=sp<8?4:Math.abs(n.vx)>Math.abs(n.vy)?(n.vx<0?1:2):(n.vy<0?3:0),frame=Math.floor(G.time*(sp<8?3:9)+n.x*0.07)%4;
  shadow(n.x,n.y+1,6,3);draw('chicken_v2',frame,row,n.x,n.y+2,22)};

 /* ---------- every frame: the day turning, crows, effects, the HUD chip ---------- */
 const up=update;update=function(dt){const r=up.apply(this,arguments);if(!G.started||!G.scene)return r;
  if(SAVE.day!==F().lastDay)catchUp();
  const sc=G.scene;nearCache=sc.type==='village'&&P&&P.x>B.x0-140&&P.x<B.x1+60&&P.y>B.top-120&&P.y<B.bottom+60;
  const f=F();
  if(f.crow!=null&&sc.type==='village'&&!G.modal){const b=bed(f.crow);
   if(P&&Math.hypot(P.x-b.cx,P.y-b.cy)<80){crowFly={x:b.cx,y:b.cy,t:G.time};f.crow=null;sfx('crow');save()}
   else if(VILLAGE_LIFE.hour()>=13){const p=f.plots[f.crow];if(p&&p.crop&&!ripe(p)){Object.assign(p,{crop:null,grown:0,watered:false,dry:0,dead:false});if(nearCache)ftext(b.cx,b.cy-30,'The crow ate it!','#e89a80',14);sfx('crow')}f.crow=null;save()}}
  return r};
 // near the farm, a small HUD chip shows the watering can and the seeds you plant next
 const dh=drawHUD;drawHUD=function(){const r=dh.apply(this,arguments);if(!G.started||!nearCache||G.modal)return r;const f=F();
  const x=12,y=H-58-(G.touch?150:0);hudPlate(x,y,176,46);
  if(!draw('farm_tools',1,0,x+22,y+38,26)){cx.fillStyle='#7ac0e8';cx.fillRect(x+12,y+16,18,18)}
  cx.font='600 13px "Alegreya Sans", sans-serif';cx.textAlign='left';cx.fillStyle='#cfe4f0';cx.fillText(`${f.can}/${CAN}`,x+38,y+28);
  const s=f.lastSeed;draw('seed_packets',CROP[s].icon,0,x+92,y+38,24);cx.fillStyle='#e8dcc0';cx.fillText(`×${f.seeds[s]||0}`,x+106,y+28);
  cx.fillStyle='#a99c86';cx.font='11px "Alegreya Sans", sans-serif';cx.fillText(CROP[s].name,x+38,y+41);return r};
 // the farm's short effects (splash, harvest leaves, egg twinkle) are drawn with the game's other world effects
 if(typeof UPDATE_ART.drawEffects==='function'){const de=UPDATE_ART.drawEffects;UPDATE_ART.drawEffects=function(){de.apply(this,arguments);
  for(let k=fxs.length-1;k>=0;k--){const e=fxs[k],t=(G.time-e.t)/0.55;if(t>=1){fxs.splice(k,1);continue}draw('fx_farm',Math.min(3,Math.floor(t*4)),e.row,e.x,e.y-4,40,true)}}}

 /* ---------- the ledger, trophies and the bag ---------- */
 if(typeof HOME!=='undefined'){
  HOME.addUpgrade({id:'farm_plots',name:'Farm Expansion',max:1,cost:[{g:300,s:3}],desc:()=>'Opens the other nine beds of your farm.'});
  HOME.addUpgrade({id:'scarecrow',name:'Scarecrow',max:1,cost:[{g:150,s:1}],desc:()=>'Stands in your farm and keeps the crows away for good.'});
  HOME.addUpgrade({id:'rain_barrel',name:'Rain Barrel',max:1,cost:[{g:240,s:2}],desc:()=>'Waters up to six of your crops every morning.'});
  HOME.addUpgrade({id:'big_coop',name:'Bigger Coop',max:1,cost:[{g:280,s:2}],desc:()=>'Two more nests, and golden eggs come twice as often.'});
  HOME.addTrophy({id:'farm_green',name:'Green Thumb',desc:'Harvest 200 crops from your farm.',gold:150,test:S=>(S.farm?.stats?.harvested||0)>=200,prog:S=>[S.farm?.stats?.harvested||0,200]});
  HOME.addTrophy({id:'farm_golden',name:'A Golden Clutch',desc:'Find 3 golden eggs in the coop.',gold:200,test:S=>(S.farm?.stats?.golden||0)>=3,prog:S=>[S.farm?.stats?.golden||0,3]})}
 function bagItems(){const f=F(),out=[];
  for(const[k,n]of Object.entries(f.items))if(n>0&&GOODS[k])out.push({id:'farm-'+k,group:'farm',name:GOODS[k].name,description:`Ship it for ${GOODS[k].sell} crowns each, or have Tobin cook with it.`,qty:n,html:icon('farm_items',GOODS[k].icon)});
  for(const c of CROPS)if(f.seeds[c.id])out.push({id:'seed-'+c.id,group:'farm',name:(c.seedName||c.name)+' seeds',description:`Plant in a tilled bed and water daily. Ripe in ${c.days} days.`,qty:f.seeds[c.id],html:icon('seed_packets',c.icon)});
  if(f.grain)out.push({id:'grain',group:'farm',name:'Chicken grain',description:'One scoop fills the coop’s feeder for a night of laying.',qty:f.grain,html:icon('farm_tools',5)});
  if(f.meal){const m=MEAL[f.meal];out.push({id:'meal',group:'supplies',name:m.name,description:`Packed for your next expedition or foray: ${m.does}.`,qty:1,html:m.iconHtml?m.iconHtml():icon('meals',m.icon)})}
  return out}

 F();
 return{F,CROPS,MEALS,MEAL,GOODS,newDay,catchUp,bed,action,useBed,useNest,useFeeder,useWater,useCrate,seedShop,kitchen,bagItems,status,open,stage,ripe,plant};
})();
