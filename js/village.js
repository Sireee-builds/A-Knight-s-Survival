/* Ravenmoor village life: a day and night clock, villagers' daily routines, and friendship rewards.
   Time passes during active play (a full day is ten minutes). The clock pauses with menus/background tabs; the bed in
   your cottage lets you sleep until morning. Like the other add-on files, this wraps game.js and does not edit it. */
const VILLAGE_LIFE=(()=>{
const HOUR_SECONDS=25;               // real seconds per in-game hour
function clock(){
  if(!Number.isFinite(SAVE.clock))SAVE.clock=8;
  SAVE.day=Number.isFinite(SAVE.day)?Math.max(1,Math.floor(SAVE.day)):1;
  const carry=Math.floor(SAVE.clock/24);SAVE.clock=((SAVE.clock%24)+24)%24;SAVE.day=Math.max(1,SAVE.day+carry);return SAVE.clock;
}
function hour(){return clock()}
function phase(h=hour()){return h<5?'night':h<7?'dawn':h<17?'day':h<20?'dusk':'night'}
function isNight(){return phase()==='night'}
// Residents stay indoors through dawn, then return at 07:00.
function residentsHome(h=hour()){return h>=20||h<7}
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
function dark(h=hour()){if(h>=7&&h<17)return 0;if(h>=20||h<5)return 1;return h>=17?smooth((h-17)/3):1-smooth((h-5)/2)}
function hhmm(h=hour()){const minutes=Math.min(1439,Math.floor((h+1e-9)*60));return `${Math.floor(minutes/60)}:${String(minutes%60).padStart(2,'0')}`}
function advanceHours(hours){if(!Number.isFinite(hours)||hours<=0)return;const before=clock(),oldDay=SAVE.day,total=before+hours,days=Math.floor(total/24);SAVE.clock=total-days*24;SAVE.day+=days;
  if(days&&G.started&&G.scene?.type==='village')banner(`Day ${SAVE.day}`,'A new day in Thornwick',1.6);
  if(phase(before)!==phase(SAVE.clock)||oldDay!==SAVE.day)onPhase(phase(SAVE.clock));
}
/* One world clock: combat and travel no longer freeze time or force a late-night return. */
let saveT=0;
const _upd=update;
update=function(dt){const running=G.started&&G.scene&&!G.modal&&!document.hidden;_upd.apply(this,arguments);
  if(!running||G.modal||!Number.isFinite(dt)||dt<=0)return;
  advanceHours(dt/HOUR_SECONDS);routines(dt);saveT+=dt;if(saveT>10){saveT=0;save()}};
function onPhase(p){
  if(G.scene?.type==='village'){const t={dawn:['Dawn','The village lamps begin to fade'],day:['Morning','Thornwick wakes up'],dusk:['Dusk','Lamps are being lit'],night:['Night','Most of Thornwick is asleep']}[p];if(t)banner(t[0],t[1],1.8)}
  arrange();
}
const _end=endRun;endRun=function(){const r=_end.apply(this,arguments);clock();save();return r};

/* sleeping in your bed */
const _rest=restBed;
restBed=function(){const h=hour(),night=h>=18.5||h<7;
  dialog('Your bed',night?'The fire is low and the bed is warm. Your progress is saved.':'You could rest a while. Your progress is saved.',[
    night?{label:'Sleep until morning',fn:()=>sleep(7,true)}:{label:'Nap until evening',fn:()=>sleep(18.5,false)},
    {label:'Get up'},
    {label:'More…',fn:()=>_rest()}])};
function sleep(to,nextDay){transition(()=>{const from=clock();let elapsed=to-from;if(elapsed<0||nextDay&&elapsed===0)elapsed+=24;advanceHours(elapsed);save();arrange();banner(nextDay?`Day ${SAVE.day}`:'Evening',nextDay?'You wake rested in Thornwick':'You wake as the lamps are lit',2);sfx('bless');
  if(typeof window.ON_SLEEP==='function')window.ON_SLEEP(to,nextDay)})}   // other files react to a night's sleep (home.js: the Feather Bed)

/* ---------- villagers' routines ----------
   Day: everyone at their work. Dusk: Wren heads home, Pell brings the flock in, Maud sits by the well.
   Night: they're asleep indoors. Captain Hale keeps the night watch at the gate, and Gorm snores by the well. */
const NIGHT_GONE={maud:true,pell:true,wren:true};
let away=[],gormOut=null,awayScene=null;
function vnpc(id){return VILLAGE&&VILLAGE.npcs.find(n=>n.id===id)}
function arrange(){
  if(!VILLAGE)return;const sc=VILLAGE,p=phase(),gone=residentsHome();if(awayScene!==sc){away=[];gormOut=null;awayScene=sc}
  // bring back anyone who went home, then send home who should be
  for(const n of away){sc.npcs.push(n);sc.inter.push({npc:n,label:'Talk',name:n.name,fn:n.talk})}away=[];
  if(gone)for(const id in NIGHT_GONE){const n=vnpc(id);if(!n)continue;sc.npcs=sc.npcs.filter(o=>o!==n);sc.inter=sc.inter.filter(i=>i.npc!==n);away.push(n)}
  const wren=vnpc('wren'),pell=vnpc('pell'),maud=vnpc('maud');
  if(wren){wren.wander=p==='dusk'?{x:300,y:1060,w:160,h:80}:{x:620,y:720,w:360,h:300}}
  if(pell){pell.wander=p==='dusk'?{x:1180,y:820,w:120,h:60}:{x:1000,y:730,w:380,h:110}}
  if(maud){if(!maud.home)maud.home={x:maud.x,y:maud.y};if(p==='dusk'){maud.wander={x:760,y:900,w:60,h:30}}else{maud.wander=null;maud.x=maud.home.x;maud.y=maud.home.y}}
  // Gorm
  if(gormOut){sc.npcs=sc.npcs.filter(o=>o!==gormOut);sc.inter=sc.inter.filter(i=>i.npc!==gormOut);gormOut=null}
  if(gone){const ex=INTERIORS.tavern.extra;gormOut=mkNpc({id:'gorm',name:ex.name,x:940,y:990,look:ex.look,talk:()=>INTERIORS.tavern.extra.talk(),sleeping:true});sc.npcs.push(gormOut);sc.inter.push({npc:gormOut,label:'Wake',name:ex.name,fn:gormOut.talk})}}
function routines(dt){}
const _ev=enterVillage;enterVillage=function(){const r=_ev.apply(this,arguments);arrange();return r};
// Gorm isn't in the tavern at night
const _bi=buildInterior;buildInterior=function(id){const sc=_bi.apply(this,arguments);
  if(id==='tavern'&&residentsHome()){const g=sc.npcs.find(n=>n.name==='Gorm the Drunk');if(g){sc.npcs=sc.npcs.filter(n=>n!==g);sc.inter=sc.inter.filter(i=>i.npc!==g)}}
  return sc};

/* ---------- night lighting ---------- */
// lit windows on each building sprite, as fractions of its width and height (measured from the art)
const WINDOWS={chapel:[[0.495,0.37,0.12],[0.28,0.84,0.06],[0.71,0.84,0.06]],forge:[[0.694,0.74,0.14]],shop:[[0.228,0.72,0.11],[0.70,0.72,0.11]],cottage:[[0.29,0.74,0.1]],inn:[[0.32,0.33,0.09],[0.617,0.33,0.09],[0.25,0.72,0.09],[0.665,0.72,0.09]]};
function windowsOf(b){const h=vh(b.spr,b.bw);return(b.windows||WINDOWS[b.spr]||[]).map(([fx,fy,fw])=>({x:b.cx+(b.flip?0.5-fx:fx-0.5)*b.bw,y:b.by+3-(1-fy)*h,w:fw*b.bw}))}
const CAMP=new Image();CAMP.src='assets/art/campfire.png';const ZZZ=new Image();ZZZ.src='assets/art/sleep_bubble.png';
const NC=document.createElement('canvas'),ng=NC.getContext('2d');
const flies=[];for(let i=0;i<26;i++)flies.push({x:rnd(200,1400),y:rnd(250,1250),a:rnd(TAU),s:rnd(0.5,1.5)});
function lightAt(wx,wy,r,a=1){const q=w2s(wx,wy),R=r*S;const g=ng.createRadialGradient(q.x,q.y,0,q.x,q.y,R);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');ng.fillStyle=g;ng.fillRect(q.x-R,q.y-R,R*2,R*2)}
function warm(wx,wy,r,a){const q=w2s(wx,wy),R=r*S;const g=cx.createRadialGradient(q.x,q.y,0,q.x,q.y,R);g.addColorStop(0,`rgba(255,170,80,${a})`);g.addColorStop(1,'rgba(255,170,80,0)');cx.fillStyle=g;cx.fillRect(q.x-R,q.y-R,R*2,R*2)}
function nightLayer(){
  const sc=G.scene;if(!sc||sc.type!=='village')return;const d=dark();if(d<=0.01)return;const h=hour();
  if(NC.width!==Math.ceil(W)||NC.height!==Math.ceil(H)){NC.width=Math.ceil(W);NC.height=Math.ceil(H)}
  // dusk and dawn colour
  const dusk=h>=16&&h<21?1-Math.abs(h-18.5)/2.5:h>=4&&h<8?1-Math.abs(h-6)/2:0;
  if(dusk>0){cx.fillStyle=`rgba(255,110,40,${0.13*dusk})`;cx.fillRect(0,0,W,H)}
  ng.globalCompositeOperation='source-over';ng.clearRect(0,0,NC.width,NC.height);ng.fillStyle=`rgba(8,10,34,${0.66*d})`;ng.fillRect(0,0,NC.width,NC.height);
  ng.globalCompositeOperation='destination-out';
  const flick=1+Math.sin(G.time*7)*0.03;
  for(const[lx,ly]of sc.lamps||[])lightAt(lx,ly-40,130*flick,0.95);
  for(const b of BUILD){if(b.dx==null)continue;lightAt(b.dx,b.by-20,95*flick,0.85)}            // light spilling from the doors
  for(const b of BUILD)for(const w of windowsOf(b))lightAt(w.x,w.y,w.w*1.4,0.9);
  lightAt(P.x,P.y-16,95,0.7);                                            // you carry a little light
  if(gormOut||isNight())lightAt(880,975,150*flick,0.95);                   // the square's bonfire
  const hale=vnpc('hale');if(hale)lightAt(hale.x,hale.y-20,110*flick,0.9);
  ng.globalCompositeOperation='source-over';
  cx.drawImage(NC,0,0,W,H);
  // warm glow on top of the dark, and fireflies
  cx.globalCompositeOperation='lighter';
  for(const[lx,ly]of sc.lamps||[])warm(lx,ly-40,90,0.18*d);
  for(const b of BUILD)if(b.dx!=null)warm(b.dx,b.by-24,60,0.16*d);
  // lit windows: soft candlelight with no edges, a warm core fading into a wide halo, each window flickering on its own
  {let k=0;for(const b of BUILD)for(const w of windowsOf(b)){k++;const f=0.9+Math.sin(G.time*2.3+k*1.7)*0.06+Math.sin(G.time*5.1+k*0.9)*0.04;
    const q=w2s(w.x,w.y),R=w.w*1.6*S*f;const g=cx.createRadialGradient(q.x,q.y,0,q.x,q.y,R);
    g.addColorStop(0,`rgba(255,196,110,${0.34*d*f})`);g.addColorStop(0.35,`rgba(255,160,70,${0.16*d*f})`);g.addColorStop(1,'rgba(255,140,60,0)');
    cx.fillStyle=g;cx.fillRect(q.x-R,q.y-R,R*2,R*2)}}
  if(isNight())warm(880,975,120,0.22*d);
  if(d>0.5){for(const f of flies){f.a+=0.02*f.s;f.x+=Math.cos(f.a)*0.4;f.y+=Math.sin(f.a*1.3)*0.3;const q=w2s(f.x,f.y);const on=0.5+0.5*Math.sin(G.time*3*f.s+f.a*5);
    cx.fillStyle=`rgba(200,255,120,${0.7*on*(d-0.5)*2})`;cx.beginPath();cx.arc(q.x,q.y,2.2*S/2,0,TAU);cx.fill()}}
  cx.globalCompositeOperation='source-over';
  // sleeping Gorm
  if(gormOut&&ZZZ.complete&&ZZZ.naturalWidth){const q=w2s(gormOut.x+14,gormOut.y-60),fr=Math.floor(G.time*2)%3,z=24*S*0.8;cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(ZZZ,fr*24,0,24,24,q.x-z/2,q.y-z/2,z,z);cx.restore()}
  else if(gormOut){const q=w2s(gormOut.x+10,gormOut.y-58);const k=(G.time*0.7)%1;cx.font=`700 ${Math.round(12+k*6)}px ${FONT_P}`;cx.textAlign='center';cx.globalAlpha=1-k;cx.fillStyle='#cfe0ff';cx.fillText('z',q.x+k*10,q.y-k*18);cx.globalAlpha=1}}

/* the bonfire in the square at night (drawn in the world, behind people) */
function addFire(){if(!VILLAGE||VILLAGE.fire)return;VILLAGE.fire=true;
  VILLAGE.props.push({y:975,draw:()=>{if(!isNight()&&dark()<0.6)return;const x=880,y=975;shadow(x,y,26,8,0.4);
    if(CAMP.complete&&CAMP.naturalWidth){artCell(CAMP,Math.floor(G.time*8)%4,0,64,64,x,y+6,0.9);glow(x,y-14,40,'#ffb050',0.45);if(Math.random()<0.3)part(x+rnd(-6,6),y-26,{vy:-rnd(40,90),vx:rnd(-10,10),col:'#ffb050',size:2,life:0.7});return}
    cx.fillStyle='#4a4038';for(let i=0;i<8;i++){const a=i/8*TAU;cx.fillRect(Math.round(x+Math.cos(a)*18)-4,Math.round(y+Math.sin(a)*8)-3,8,6)}
    cx.fillStyle='#5a3a22';cx.fillRect(x-14,y-4,28,5);cx.fillRect(x-4,y-10,8,12);
    for(let i=0;i<3;i++){const f=Math.sin(G.time*(9+i*3)+i)*3,hh=18+i*-4+f;cx.fillStyle=['#ff6a2a','#ffa03a','#ffe080'][i];cx.beginPath();cx.moveTo(x-10+i*3,y-2);cx.quadraticCurveTo(x-2+f*0.5,y-hh-14,x,y-hh-18+i*6);cx.quadraticCurveTo(x+2-f*0.5,y-hh-8,x+10-i*3,y-2);cx.fill()}
    glow(x,y-14,40,'#ffb050',0.5);if(Math.random()<0.3)part(x+rnd(-6,6),y-20,{vy:-rnd(40,90),vx:rnd(-10,10),col:'#ffb050',size:2,life:0.7})}})}
const _ev2=enterVillage;enterVillage=function(){const r=_ev2.apply(this,arguments);addFire();return r};

/* ---------- friendship ---------- */
// reached at 6 hearts (a gift) and 12 hearts (a lasting favour). Talking each day, asking about things and quests all raise it.
const FRIEND={
  maud:   {gift:'a bundle of healing herbs (+2 draughts)',      give:S=>{S.potions=Math.min(S.potCap,S.potions+2)},  perk:'+10 max health',                fx:s=>{s.maxHp+=10}},
  hale:   {gift:'his old guard badge, with a purse tucked behind it (+60 crowns)',              give:S=>{S.gold+=60},                                 perk:'take 3% less damage',           fx:s=>{s.def=Math.min(0.6,s.def+0.03)}},
  pell:   {gift:'a carved shepherd’s whistle (+1 iron shard)',   give:S=>{S.shards+=1},                                perk:'move 5% faster',                fx:s=>{s.move*=1.05}},
  wren:   {gift:'her lucky river pebble (+40 crowns)',           give:S=>{S.gold+=40},                                 perk:'foes drop 5% more crowns',      fx:s=>{s.goldMult*=1.05}},
  brannoc:{gift:'a horseshoe charm (+3 iron shards)',            give:S=>{S.shards+=3},                                perk:'strike 5% harder',              fx:s=>{s.dmg*=1.05}},
  mira:   {gift:'an embroidered purse (+1 draught you can carry)',give:S=>{S.potCap+=1;S.potions+=1},                  perk:'heal 5% after each hall',       fx:s=>{s.roomHeal+=0.05}},
  tobin:  {gift:'a jar of honey mead (a free stew for your next trip)',give:S=>{S.stew=true},                         perk:'+15 max health',                fx:s=>{s.maxHp+=15}},
  gorm:   {gift:'his “lucky” flask (+20 crowns)',                give:S=>{S.gold+=20},                                 perk:'+3% critical chance',           fx:s=>{s.crit=Math.min(0.75,s.crit+0.03)}},
  ilse:   {gift:'a silver sun pendant, blessed as a Ward Charm',                          give:S=>{S.ward=1},                                   perk:'your spin recharges 10% faster',fx:s=>{s.skillCD*=0.9}},
};
const GIFT_AT=6,FAVOUR_AT=12;
function fr(id){SAVE.friend=SAVE.friend||{};return SAVE.friend[id]=SAVE.friend[id]||{gift:false,favour:false,day:0}}
function rapport(id){return (SAVE.npc&&SAVE.npc[id]&&SAVE.npc[id].rapport)||0}
function hearts(id){const r=Math.min(20,rapport(id)),full=Math.floor(r/4);return '♥'.repeat(full)+'♡'.repeat(5-full)}
function levelName(id){const r=rapport(id);return r>=FAVOUR_AT?'Close friend':r>=GIFT_AT?'Friend':r>=2?'Acquaintance':'Stranger'}

const _cs=computeStats;computeStats=function(){const hp=P?P.hp:0,mh=P?P.maxHp:0;const st=_cs.apply(this,arguments);let any=false;
  for(const id in FRIEND)if(SAVE.friend&&SAVE.friend[id]&&SAVE.friend[id].favour){FRIEND[id].fx(st);any=true}
  if(any&&P){P.hp=hp||st.maxHp;P.maxHp=mh||st.maxHp;P.st=st;const old=P.maxHp;P.maxHp=st.maxHp;if(st.maxHp>old)P.hp+=st.maxHp-old;P.hp=Math.min(P.hp,P.maxHp)}
  return st};

// every villager dialogue shows the friendship level, counts a daily chat, and offers any reward that's due
const _dlg=dialog;
dialog=function(name,text,opts,sub){const id=typeof NPC_IDS!=='undefined'&&NPC_IDS[name];
  if(id&&FRIEND[id]){clock();const f=fr(id);
    if(f.day!==SAVE.day&&typeof NPCX!=='undefined'){f.day=SAVE.day;SAVE.npc=SAVE.npc||{};SAVE.npc[id]=SAVE.npc[id]||{talks:0,seenRun:-1,rapport:0,topics:{}};SAVE.npc[id].rapport=Math.min(20,SAVE.npc[id].rapport+1);save()}
    sub=(sub?sub+' · ':'')+hearts(id)+' '+levelName(id);
    const r=rapport(id),F=FRIEND[id];opts=(opts&&opts.length?opts:[{label:'Farewell'}]).slice();
    if(r>=GIFT_AT&&!f.gift)opts.unshift({label:'🎁 “I have something for you.”',fn:()=>{f.gift=true;F.give(SAVE);save();sfx('relic');_dlg(name,`“For all you’ve done. Take it.”\n\nYou receive ${F.gift}.`,[{label:'Thank you'}],hearts(id)+' Friend');giftIcon(id)}});
    else if(r>=FAVOUR_AT&&!f.favour)opts.unshift({label:'🎁 “You’ve become a true friend.”',fn:()=>{f.favour=true;save();if(RUN&&P)computeStats();sfx('relic');_dlg(name,`“Thornwick looks after its own. From now on, I’ll look after you.”\n\nA lasting favour: ${F.perk}.`,[{label:'Thank you'}],hearts(id)+' Close friend')}});
    if(isNight()&&id==='gorm'&&text&&G.scene&&G.scene.type==='village')text='Mmf... wha... is it morning? No? Then let a man sleep under his stars.\n\n'+text;
  }
  return _dlg.call(this,name,text,opts,sub)};

const GIFT_ORDER=['maud','hale','pell','wren','brannoc','mira','tobin','ilse'];const GIFTS=new Image();GIFTS.src='assets/art/gifts.png';
function giftIcon(id){const i=GIFT_ORDER.indexOf(id);if(i<0||!GIFTS.complete||!GIFTS.naturalWidth)return;const el=document.createElement('div');el.className='giftIcon';el.style.cssText=`width:64px;height:64px;margin:6px auto 0;background:url(assets/art/gifts.png) ${i*100/7}% 0/800% 100%;image-rendering:pixelated`;const t=$('dlgTxt');t.after(el);
  const obs=()=>{if($('dlg').hidden){el.remove()}else setTimeout(obs,200)};setTimeout(obs,200)}
function friends(){const lines=Object.keys(FRIEND).map(id=>{const k=NPC_KB[id],f=fr(id),r=rapport(id);
    const next=r<GIFT_AT?`gift at ${GIFT_AT}`:r<FAVOUR_AT?`favour at ${FAVOUR_AT}`:'';
    return `${k?k.name:id}  ${hearts(id)}  ${levelName(id)}${f.favour?` · favour: ${FRIEND[id].perk}`:''}${next?` (${r}/${next})`:''}`});
  dialog('Friends in Thornwick',lines.join('\n')+'\n\nTalk to people each day, ask them about things and help with their quests to grow closer.',[{label:'Close'}])}
{const col=document.querySelector('#pause .col');if(col){const b=document.createElement('button');b.className='ghost';b.id='friendsBtn';b.textContent='Friends';
  b.addEventListener('click',()=>{$('pause').hidden=true;G.modal=false;friends()});col.insertBefore(b,col.children[3]||null)}}

/* ---------- the clock on screen, and night drawn under the HUD ---------- */
let lastClockBadge=null;
const _hud=drawHUD;
drawHUD=function(){nightLayer();_hud.apply(this,arguments);
  const sc=G.scene;if(!G.started||!sc||sc.combat){lastClockBadge=null;return}const h=hour(),p=phase(),time=hhmm(h),title=`${p==='night'?'☾':'☀'} Day ${SAVE.day}  ${time}`;
  if(G.touch&&typeof MOBILE_INPUT!=='undefined'){MOBILE_INPUT.showClock(title,p==='night');lastClockBadge=null;return}
  cx.save();cx.font=`500 14px ${FONT_P}`;const w=Math.min(W-24,Math.ceil(cx.measureText(title).width)+16),height=28;
  const card=$('charCard'),box=card&&!card.hidden?card.getBoundingClientRect():{right:0,bottom:12};cx.font=`700 15px ${FONT_P}`;const purseWidth=Math.max(cx.measureText(String(SAVE.gold)).width,cx.measureText(String(SAVE.shards)).width)+48,left=box.right+12,right=W-162-purseWidth-12,stack=W<640||right-left<w;
  const x=stack?12:Math.round(Math.max(left,Math.min(W/2-w/2,right-w))),y=stack?Math.round(box.bottom+74):8;hudPlate(x,y,w,height);
  cx.textAlign='center';cx.textBaseline='alphabetic';cx.fillStyle=p==='night'?'#b8c8ff':'#f0d890';cx.font=`500 14px ${FONT_P}`;cx.fillText(title,x+w/2,y+19);cx.restore();lastClockBadge={x,y,w,h:height,phase:p,title,time,stack};
};

/* villagers know about the night */
if(typeof NPC_KB!=='undefined'){
  NPC_KB.hale&&NPC_KB.hale.facts.push({keys:['night','watch','sleep','dark'],text:'Somebody has to keep the night watch. The Spire is quietest after midnight, which is exactly when I trust it least.'});
  NPC_KB.maud&&NPC_KB.maud.facts.push({keys:['night','evening','dusk','sleep'],text:'At dusk I sit by the well and count the lamps. When they are all lit, Thornwick is safe for one more night. Sleep in your own bed, child. It does you good.'});
  NPC_KB.wren&&NPC_KB.wren.facts.push({keys:['night','home','sleep','bed'],text:'Maud makes me go in when the lamps are lit. I watch the fireflies from the window though. Don’t tell her.'});
  NPC_KB.gorm&&NPC_KB.gorm.facts.push({keys:['night','stars','sleep','well'],text:'Tobin throws me out at closing. So I sleep by the well. Best bed in Thornwick. Free, and it comes with a fire.'});
  NPC_KB.tobin&&NPC_KB.tobin.facts.push({keys:['friend','friends','gift','gifts','favour'],text:'Folk here remember kindness. Stop by and chat every day, help with their troubles, and they’ll start leaving gifts for you. Even Gorm, if you can believe it.'});
}
return{hour,phase,isNight,dark,arrange,friends,sleep,FRIEND,rapport,residentsHome,advanceHours,formatTime:hhmm,get clockBadge(){return lastClockBadge}}})();
