'use strict';
/* ============================== utilities ============================== */
const TAU=Math.PI*2;
const WARN=window.RavenCombatGeometry;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const ri=(a,b)=>Math.floor(rnd(a,b+1));
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const choice=a=>a[Math.floor(Math.random()*a.length)];
function angDiff(a,b){let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d}
function mulberry(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const $=id=>document.getElementById(id);
const FONT_D='"Grenze Gotisch", Georgia, serif', FONT_B='"Alegreya Sans", system-ui, sans-serif', FONT_P='"Pixelify Sans", "Alegreya Sans", monospace';
const ROMAN=['','I','II','III','IV','V'];

/* ============================== canvas ============================== */
const cv=$('c'), mainCx=cv.getContext('2d'); let cx=mainCx; const lc=document.createElement('canvas'), lcx=lc.getContext('2d'); let PXU=1;
let W=0,H=0,DPR=1,S=1,baseViewScale=1,reedInteriorView=false;
let HUD_SAFE={left:0,right:0,top:0,bottom:0};
const CAM_ZOOM=0.88;   // camera distance on larger screens: lower shows more of the world and smaller characters
// player settings that the engine reads (settings_menu.js fills these from the Settings screen)
//   dprCap: highest pixel density drawn (lower = smoother on slow machines), parts: share of particles kept,
//   zoom: camera distance multiplier, fpsCap: 0 for no limit
const GFX={dprCap:2,parts:1,zoom:1,fpsCap:0};
function resize(){DPR=Math.min(GFX.dprCap,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  const edge=getComputedStyle($('touch'));
  HUD_SAFE={left:parseFloat(edge.paddingLeft)||0,right:parseFloat(edge.paddingRight)||0,
    top:parseFloat(edge.paddingTop)||0,bottom:parseFloat(edge.paddingBottom)||0};
  S=Math.max(Math.min(W,H)/(W<H?440:520),Math.max(W,H)/1440);
  // on larger screens the camera sits a little further back (12%), so the knight and the world read smaller; phones keep their zoom
  if(S>1.2)S=Math.max(1.2,S*CAM_ZOOM);baseViewScale=S*GFX.zoom;S=baseViewScale;PXU=1/Math.max(1,Math.min(2,Math.round(S*DPR)));}
addEventListener('resize',resize);resize();
function viewScale(sc){
  if(typeof COTTAGE_LAYOUT!=='undefined'&&COTTAGE_LAYOUT.active)return;
  const arena=sc?.type==='arena';
  const framed=arena||(sc?.type==='reed'||sc?.type==='astra'||sc?.type==='ashen')&&sc.map?.interior&&!sc.followCamera&&W>=900&&W>H;
  if(!framed&&!reedInteriorView)return;
  reedInteriorView=framed;
  S=arena?Math.min(baseViewScale,H/sc.h,W>H?W/sc.w:Infinity):framed?Math.min(baseViewScale,Math.max(.68,(H-30)/(sc.h-100))):baseViewScale;
  PXU=1/Math.max(1,Math.min(2,Math.round(S*DPR)));
}
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}

/* ============================== audio ============================== */
const AU={ctx:null,on:true,last:{}};
function auInit(){if(AU.ctx)return;try{AU.ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){AU.ctx=null}}
function tone(f,d,type='square',v=0.06,slide=0,delay=0){if(!AU.ctx||!AU.on)return;try{const t=AU.ctx.currentTime+delay;const o=AU.ctx.createOscillator(),g=AU.ctx.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g).connect(AU.ctx.destination);o.start(t);o.stop(t+d+0.02)}catch(e){}}
let NB=null;
function noise(d,v=0.08,freq=1500,type='lowpass'){if(!AU.ctx||!AU.on)return;try{if(!NB){NB=AU.ctx.createBuffer(1,AU.ctx.sampleRate,AU.ctx.sampleRate);const ch=NB.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1}
  const t=AU.ctx.currentTime,s=AU.ctx.createBufferSource(),f=AU.ctx.createBiquadFilter(),g=AU.ctx.createGain();s.buffer=NB;f.type=type;f.frequency.value=freq;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);s.connect(f).connect(g).connect(AU.ctx.destination);s.start(t);s.stop(t+d+0.02)}catch(e){}}
function sfx(name){const now=performance.now();const gap={coin:45,hit:30,ehit:40}[name]||0;if(gap&&AU.last[name]&&now-AU.last[name]<gap)return;AU.last[name]=now;
  switch(name){
  case'swing':noise(0.09,0.05,2600,'bandpass');break;
  case'big':noise(0.16,0.08,1800,'bandpass');tone(220,0.12,'sawtooth',0.03,-120);break;
  case'hit':tone(170,0.08,'square',0.045,-90);noise(0.06,0.07,900);break;
  case'crit':tone(520,0.1,'square',0.04,-300);noise(0.08,0.08,1400);break;
  case'hurt':tone(140,0.22,'sawtooth',0.07,-70);break;
  case'roll':noise(0.14,0.05,500);break;
  case'spin':noise(0.4,0.06,1200,'bandpass');tone(300,0.3,'triangle',0.03,200);break;
  case'coin':tone(1250,0.05,'triangle',0.035);tone(1680,0.07,'triangle',0.03,0,0.04);break;
  case'shard':tone(700,0.12,'sine',0.05);tone(1050,0.18,'sine',0.04,0,0.06);break;
  case'drink':tone(400,0.08,'sine',0.05,200);tone(600,0.1,'sine',0.05,250,0.08);tone(800,0.14,'sine',0.04,300,0.16);break;
  case'die':noise(0.25,0.07,700);tone(110,0.2,'square',0.03,-50);break;
  case'shoot':tone(600,0.08,'triangle',0.03,-300);break;
  case'orb':tone(300,0.2,'sine',0.04,150);break;
  case'slam':noise(0.5,0.14,300);tone(70,0.4,'sine',0.12,-30);break;
  case'bless':[523,659,784,1046].forEach((f,i)=>tone(f,0.3,'triangle',0.035,0,i*0.07));break;
  case'buy':tone(880,0.07,'triangle',0.04);tone(1320,0.12,'triangle',0.04,0,0.06);break;
  case'no':tone(160,0.16,'square',0.04);break;
  case'door':noise(0.3,0.05,400);tone(90,0.25,'sine',0.05);break;
  case'wave':[196,247,294].forEach((f,i)=>tone(f,0.5,'sawtooth',0.025,0,i*0.12));break;
  case'win':[392,494,587,784,988].forEach((f,i)=>tone(f,0.5,'triangle',0.04,0,i*0.12));break;
  case'lose':[294,247,196,147].forEach((f,i)=>tone(f,0.6,'sawtooth',0.03,0,i*0.18));break;
  case'anvil':tone(1800,0.25,'square',0.03,-200);noise(0.1,0.06,3000,'highpass');break;
  case'blip':tone(660,0.04,'triangle',0.03);break;
  }}

/* ============================== save ============================== */
const DEF_SAVE={gold:40,shards:0,sword:0,armor:0,potions:2,potCap:3,ward:0,stew:false,whet:false,dawn:false,runs:0,wins:0,bestAct:0,curse:0,metMaud:false,kills:0,candles:0};
let SAVE=loadSave();
function loadSave(){try{const s=JSON.parse(localStorage.getItem(GAME_SAVE_KEY)||'null');return Object.assign({},DEF_SAVE,s||{})}catch(e){return Object.assign({},DEF_SAVE)}}
function save(){try{
  const arenaOrigin=RUN?.arena?.origin;
  const progress=arenaOrigin?{...SAVE,potions:arenaOrigin.potions,ward:arenaOrigin.ward}:SAVE;
  localStorage.setItem(GAME_SAVE_KEY,JSON.stringify(progress))
}catch(e){}}

/* ============================== game data ============================== */
const SWORDS=['Rusted Blade','Iron Sword','Steel Longsword',"Knight's Edge",'Runed Greatblade','Dawnbreaker'];
const ARMORS=['Padded Jerkin','Chain Shirt','Scale Hauberk','Plate Cuirass','Warden Plate','Aegis of Thornwick'];
const upCost=l=>({gold:60+l*60,shards:l});
const ACTS=[null,
 {name:'The Gloomhalls',fa:'#3b3e4a',fb:'#353843',grout:'#24262e',wall:'#1f2027',wallTop:'#4b4e5c',glow:'#f0a04a',pool:['ghoul','ghoul','wisp','archer'],elite:'brute',boss:'warden'},
 {name:'The Drowned Crypts',fa:'#2e3f3c',fb:'#293835',grout:'#1b2725',wall:'#172220',wallTop:'#3e534f',glow:'#68d8b6',pool:['ghoul','wisp','archer','hexer','brute'],elite:'hexer',boss:'hexmother'},
 {name:'The Hollow Throne',fa:'#3e2b34',fb:'#37252d',grout:'#24161c',wall:'#1e1218',wallTop:'#523643',glow:'#ff6a5a',pool:['ghoul','wisp','archer','hexer','brute','brute'],elite:'brute',boss:'king'},
];
const EDEF={
 ghoul:{hp:30,spd:92,r:13,dmg:9,gold:2},
 wisp:{hp:13,spd:160,r:9,dmg:7,gold:1},
 archer:{hp:24,spd:78,r:12,dmg:8,gold:3},
 brute:{hp:115,spd:55,r:21,dmg:17,gold:6},
 hexer:{hp:36,spd:68,r:12,dmg:10,gold:4},
 warden:{hp:720,spd:72,r:30,dmg:16,gold:60,boss:true,name:'The Bone Warden',moves:['slam','charge','summon','slam','charge']},
 hexmother:{hp:980,spd:70,r:27,dmg:13,gold:80,boss:true,name:'Hexmother Vael',moves:['ring','volley','summon','ring','slam']},
 king:{hp:1500,spd:84,r:32,dmg:17,gold:120,boss:true,name:'The Hollow King',moves:['slam','ring','charge','volley','summon','ring']},
};
const BLESS=[
 {id:'might',name:'Oath of Might',desc:'Your strikes deal 20% more damage.',ico:'✦',col:'#e8a33d'},
 {id:'iron',name:'Ironhide',desc:'+30 max health, and heal 30 now.',ico:'■',col:'#b8b0a0'},
 {id:'quick',name:'Quickened Blade',desc:'Swing 15% faster.',ico:'≫',col:'#e0d070'},
 {id:'blood',name:'Bloodthirst',desc:'Heal 1 health for every hit you land.',ico:'●',col:'#d0544a'},
 {id:'keen',name:'Keen Edge',desc:'+10% chance to land a double-damage critical.',ico:'◆',col:'#f0e0a0'},
 {id:'cinder',name:'Cinder Steps',desc:'Rolling leaves burning embers behind you.',ico:'▲',col:'#ff7a3a'},
 {id:'thorn',name:'Thornmail',desc:'Foes that strike you take 15 damage back.',ico:'✚',col:'#8fb060'},
 {id:'moon',name:'Moonblade',desc:'Your third combo strike sends a crescent wave.',ico:'☾',col:'#a8c8ff',max:3},
 {id:'wind',name:'Second Wind',desc:'Heal 15% after each cleared hall or wave.',ico:'○',col:'#8ad0c0'},
 {id:'fleet',name:'Fleetfoot',desc:'Move 12% faster and roll more often.',ico:'»',col:'#c0e0f0',max:3},
 {id:'storm',name:'Storm Heart',desc:'Your spin recharges 25% faster.',ico:'✧',col:'#b090ff',max:3},
 {id:'kindle',name:'Kindling',desc:'Your hits set foes burning.',ico:'♨',col:'#ff9a4a',max:2},
 {id:'greed',name:'Crow’s Greed',desc:'Foes drop 35% more crowns.',ico:'¤',col:'#f0c040'},
 {id:'stone',name:'Stoneskin',desc:'Take 10% less damage.',ico:'▣',col:'#9a9a9a',max:4},
 {id:'reach',name:'Long Reach',desc:'Your blade reaches 20% farther.',ico:'↔',col:'#d8c8a8',max:3},
];
const BL=Object.fromEntries(BLESS.map(b=>[b.id,b]));

/* ============================== state ============================== */
const G={scene:null,time:0,paused:false,modal:false,started:false,fade:0,fadeDir:0,fadeCb:null,shake:0,hitstop:0,banner:null,prompt:null,touch:false};
// G.modal ("a menu is open: no moving or fighting") is shared by every screen. Two can be open at once, such as the blessing
// that appears while Equipment is open after a level-up, so closing one must not free the game while another still shows.
// Turning it off therefore checks what is actually on screen.
{let modal=false;const showing=()=>!!document.querySelector('.overlay:not([hidden]):not(#title),#dlg:not([hidden])');
 Object.defineProperty(G,'modal',{get:()=>modal,set:v=>{modal=!!v||showing()},enumerable:true})}
let P=null, RUN=null, HS=null;
let enemies=[],projs=[],parts=[],texts=[],picks=[],hazards=[],turrets=[];
let EID=0;

/* ============================== input ============================== */
const keys={};
const IN={mx:0,my:0,mouse:false,mouseDown:false,jActive:false,jx:0,jy:0,jid:null,jox:0,joy:0,touchAtk:false,press:{}};
const press=a=>IN.press[a]=true;
addEventListener('keydown',e=>{auInit();
  if(!G.started)return;
  if(G.modal){modalKey(e);return}
  keys[e.code]=true;
  const c=e.code;
  if(c==='Space'||c==='ShiftLeft'||c==='ShiftRight'||c==='KeyK')press('dodge');
  else if(c==='KeyQ')press('pot');
  else if(c==='KeyR'||c==='KeyL')press('skill');
  else if(c==='KeyE'||c==='KeyF'||c==='Enter')press('act');
  else if(c==='Escape'||c==='KeyP')togglePause();
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(c))e.preventDefault();
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>clearKeys());
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{auInit();
  if(e.pointerType!=='mouse')return;
  IN.mouse=true;IN.mx=e.clientX;IN.my=e.clientY;
  if(e.button===0)IN.mouseDown=true;else if(e.button===2)press('skill');
});
addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){IN.mouse=true;IN.mx=e.clientX;IN.my=e.clientY}
});
const endPtr=e=>{if(e.pointerType==='mouse'&&e.button===0)IN.mouseDown=false};
addEventListener('pointerup',endPtr);addEventListener('pointercancel',endPtr);
function enableTouch(){
  G.touch=true;IN.mouse=false;document.body.classList.add('touch-ui');
  const hk=$('helpKeys');if(hk)hk.hidden=true;
}
function disableTouch(){
  G.touch=false;document.body.classList.remove('touch-ui');
  $('touch').hidden=true;
  $('mobileWallet').hidden=true;$('mobileClock').hidden=true;
  const hk=$('helpKeys');if(hk)hk.hidden=false;
  if(typeof MOBILE_INPUT!=='undefined')MOBILE_INPUT.reset();
}
if(matchMedia('(pointer:coarse)').matches)enableTouch();
function atkHeld(){return keys.KeyJ||IN.mouseDown||IN.touchAtk||typeof MOBILE_INPUT!=='undefined'&&MOBILE_INPUT.strikeQueued()}
function screenToWorld(sx,sy){return{x:(sx-W/2)/S+G.cam.x,y:(sy-H/2)/S+G.cam.y}}
G.cam={x:0,y:0};

/* ============================== modals ============================== */
let dlgOpts=[];
function dialog(name,text,opts,sub){
  G.modal=true;$('dlg').hidden=false;$('dlg').scrollTop=0;$('dlgName').textContent=name;$('dlgSub').textContent=sub||'';$('dlgSub').hidden=!sub;$('dlgTxt').textContent=text;
  dlgOpts=opts&&opts.length?opts:[{label:'Farewell'}];
  const box=$('dlgOpts');box.innerHTML='';
  dlgOpts.forEach((o,i)=>{const b=document.createElement('button');b.className='opt';b.disabled=!!o.disabled;
    b.innerHTML=`<span class="k">${i+1}</span><span class="l"></span><span class="c"></span>`;
    b.querySelector('.l').textContent=o.label;b.querySelector('.c').textContent=o.cost||'';
    b.addEventListener('click',()=>chooseOpt(i));box.appendChild(b)});
  const first=box.querySelector('button:not(:disabled)');if(first&&!G.touch)first.focus({preventScroll:true});
  sfx('blip');
}
function chooseOpt(i){const o=dlgOpts[i];if(!o||o.disabled)return;closeDialog();if(o.fn)o.fn()}
function closeDialog(){$('dlg').hidden=true;G.modal=false;clearKeys()}
// A HUD button (Bag, Equipment, the character card) was pressed while something else is on screen.
// A plain message with nothing to decide ("Coming.") is dismissed so the panel opens; a real question or a blessing
// to choose must be answered first, so it gives a short shake to show why nothing opened.
function hudReady(){
  if(!$('pick').hidden){nudge($('pick').querySelector('.inner')||$('pick'));return false}
  if(!$('dlg').hidden){if(dlgOpts.every(o=>!o.fn&&!o.disabled)){closeDialog();return true}nudge($('dlg'));return false}
  return true}
function nudge(el){el.classList.remove('is-nudged');void el.offsetWidth;el.classList.add('is-nudged');sfx('blip');
  const b=el.querySelector('button:not(:disabled)');if(b)b.focus({preventScroll:true})}
// Elder Maud calls you over only on a fresh start: not once you've met her, had Captain Hale's briefing or been out at all
function freshStart(){return !SAVE.metMaud&&!(SAVE.story&&SAVE.story.brief)&&!(SAVE.runs>0)&&!((SAVE.level||1)>1)}
function clearKeys(){for(const k in keys)keys[k]=false;IN.mouseDown=false;IN.touchAtk=false;IN.press={};if(typeof MOBILE_INPUT!=='undefined')MOBILE_INPUT.reset()}
let pickOpts=[];
function pickScreen(title,sub,opts){G.modal=true;pickOpts=opts;$('pick').hidden=false;$('pickTitle').textContent=title;$('pickSub').textContent=sub||'';
  const box=$('pickCards');box.innerHTML='';
  opts.forEach((o,i)=>{const b=document.createElement('button');b.className='card plaque';
    b.innerHTML=`<div class="ico"></div><div style="min-width:0"><h3></h3><p></p><div class="n"></div></div>`;
    const ic=b.querySelector('.ico');ic.textContent=o.ico||'✦';ic.style.background=o.col||'#e8a33d';ic.style.boxShadow=`0 0 18px ${o.col||'#e8a33d'}88`;
    const bi=BLESS.findIndex(v=>v.name===o.name);if(bi>=0&&GAME_ART.icons_blessings?.naturalWidth){ic.textContent='';ic.style.backgroundColor='transparent';ic.style.backgroundImage='url(assets/art/icons_blessings.png)';ic.style.backgroundSize='500% 300%';ic.style.backgroundPosition=`${bi%5*25}% ${Math.floor(bi/5)*50}%`;ic.style.imageRendering='pixelated';ic.style.boxShadow='none';ic.setAttribute('aria-hidden','true')}
    const actionIcon={'Mend the Heartstone':0,'Raise a Ballista':1,'Fortify':0}[o.name];
    if(actionIcon!==undefined&&UPDATE_ART.has('bastion_actions')){ic.textContent='';ic.style.background='transparent url(assets/features/bastion_actions.png) '+actionIcon*100+'% 0/200% 100% no-repeat';ic.style.boxShadow='none';ic.style.width='72px';ic.style.height='72px';ic.style.borderRadius='0';ic.style.imageRendering='pixelated';ic.setAttribute('aria-hidden','true')}
    b.querySelector('h3').textContent=o.name;b.querySelector('p').textContent=o.desc;b.querySelector('.n').textContent=o.note||'';
    b.addEventListener('click',()=>{if(!$('pick').hidden){$('pick').hidden=true;G.modal=false;clearKeys();sfx('bless');o.fn&&o.fn()}});box.appendChild(b)});
}
function modalKey(e){
  const n=parseInt(e.key,10);
  // Escape picks the option marked cancel, or else the last one (usually "Leave")
  if(!$('dlg').hidden){if(n>=1&&n<=dlgOpts.length)chooseOpt(n-1);else if(e.code==='Escape'){const ci=dlgOpts.findIndex(o=>o.cancel);chooseOpt(ci>=0?ci:dlgOpts.length-1)}return}
  if(!$('pick').hidden){if(n>=1&&n<=pickOpts.length)$('pickCards').children[n-1].click();return}
  if(!$('pause').hidden&&(e.code==='Escape'||e.code==='KeyP'))togglePause();
  if(!$('summary').hidden&&e.code==='Enter')$('sumBtn').click();
}
function togglePause(){
  if(!G.started)return;
  if($('pause').hidden){if(G.modal)return;G.modal=true;$('pause').hidden=false;$('abandonBtn').hidden=!RUN;$('abandonBtn').textContent=G.scene?.map?.chapter?(G.scene.map.n===46?'Return to witness':'Retreat to Aurelhaven'):G.scene?.type==='astra'?'Retreat to Astravale':'Retreat to Thornwick';$('abandonBtn').dataset.c='';
    $('pauseWhere').textContent=G.scene.label||'';$('resumeBtn').focus({preventScroll:true})}
  else{$('pause').hidden=true;G.modal=false;clearKeys()}
}
$('pauseBtn').addEventListener('click',togglePause);
$('resumeBtn').addEventListener('click',togglePause);
$('soundBtn')?.addEventListener('click',()=>{AU.on=!AU.on;$('soundBtn').textContent='Sound: '+(AU.on?'on':'off')});   // the Settings screen (settings_menu.js) now has volume sliders instead
$('abandonBtn').addEventListener('click',()=>{const b=$('abandonBtn');if(!b.dataset.c){b.dataset.c='1';b.textContent='Tap again to retreat (you keep your loot)';return}
  $('pause').hidden=true;G.modal=false;endRun(false,'You retreated to Thornwick with what you carried.')});

/* ============================== effects ============================== */
function part(x,y,o){if(GFX.parts<1&&Math.random()>GFX.parts)return Object.assign({x,y,life:0,max:0},o);parts.push(Object.assign({x,y,vx:0,vy:0,life:0.5,max:0.5,col:'#fff',size:3,grav:0,type:'dot',drag:3},o));const p=parts[parts.length-1];p.max=p.life;return p}
function burst(x,y,col,n=10,spd=160,size=3,life=0.45){for(let i=0;i<n;i++){const a=rnd(TAU),s=rnd(spd*0.3,spd);part(x,y,{vx:Math.cos(a)*s,vy:Math.sin(a)*s,col,size:rnd(size*0.6,size*1.3),life:rnd(life*0.6,life*1.2)})}}
function ftext(x,y,txt,col='#fff',size=16){texts.push({x:x+rnd(-6,6),y,txt:String(txt),col,size,t:0.8,vy:-55})}
function shake(a){G.shake=Math.max(G.shake,a)}
function banner(txt,sub,t=2.2){G.banner={txt,sub,t,max:t}}
function transition(fn){if(G.fadeDir)return;G.fadeDir=1;G.fadeCb=fn}

/* ============================== stats ============================== */
function bc(id){return RUN?(RUN.bc[id]||0):0}
function computeStats(){
  const L=SAVE.sword,A=SAVE.armor;
  const st={
    dmg:(12+L*5)*(1+0.2*bc('might'))*(RUN&&RUN.whet?1.25:1),
    maxHp:100+A*25+30*bc('iron')+(RUN&&RUN.stew?25:0),
    def:Math.min(0.6,A*0.04+0.1*bc('stone')),
    atkSpd:1+0.15*bc('quick'), lifesteal:bc('blood'), crit:Math.min(0.75,0.05+0.1*bc('keen')),
    cinder:bc('cinder'), thorns:15*bc('thorn'), moon:bc('moon'), roomHeal:0.15*bc('wind'),
    move:190*(1+0.12*bc('fleet')), dodgeCD:0.65*Math.pow(0.8,bc('fleet')), skillCD:7*Math.pow(0.75,bc('storm')),
    burn:bc('kindle'), goldMult:(1+0.35*bc('greed'))*(1+0.2*SAVE.curse)*(typeof SUPPLIES!=='undefined'&&SUPPLIES.has('lucky')?1.25:1), reach:64*(1+0.2*bc('reach'))
  };
  if(P){P.st=st;const old=P.maxHp||st.maxHp;P.maxHp=st.maxHp;if(st.maxHp>old)P.hp+=st.maxHp-old;P.hp=Math.min(P.hp,P.maxHp)}
  return st;
}
// Foes grow with the hero's level, health and damage alike: x1.5 at level 10, x2 at 20, x2.5 at 30, then +5% of their
// base strength for every further level (x3.5 at 50, x6 at 100).
// XP is still worked out on the old, gentler growth (LEVEL_FOE_XP), so stronger foes don't make levelling faster.
const LEVEL_FOE={to10:0.5/9,after10:0.05},LEVEL_FOE_XP={hp:0.025,dmg:0.015,hpAfter50:0.035,dmgAfter50:0.02};
function levelFoeScale(kind,level,T=LEVEL_FOE){
  if(T===LEVEL_FOE){const L=Math.max(1,level);return L<=10?1+(L-1)*T.to10:1.5+(L-10)*T.after10}
  const before=Math.min(49,Math.max(0,level-1)),after=Math.max(0,level-50);
  return 1+before*T[kind]+after*T[kind==='hp'?'hpAfter50':'dmgAfter50']}
function diff(){const a=RUN?RUN.act:1,c=SAVE.curse,level=SAVE.level||1;
  return{hp:(1+(a-1)*0.7+(RUN?RUN.room*0.08:0))*(1+c*0.3)*levelFoeScale('hp',level),dmg:(1+(a-1)*0.3)*(1+c*0.15)*levelFoeScale('dmg',level)}}

function newPlayer(x,y){P={x,y,r:13,vx:0,vy:0,face:Math.PI/2,hp:100,maxHp:100,inv:0,flash:0,atkT:0,atkDur:0.26,atkCD:0,combo:0,comboT:0,swingAng:0,swingDone:true,
  dodgeT:0,dvx:0,dvy:0,dodgeCD:0,skillCD:0,skillT:0,skillTick:0,spin:0,walk:0,moving:false,cinderT:0,dead:false};computeStats();P.hp=P.maxHp}

/* ============================== collision ============================== */
function collideRects(o,walls){o.hw=false;
  for(const w of walls){const nx=clamp(o.x,w.x,w.x+w.w),ny=clamp(o.y,w.y,w.y+w.h);let dx=o.x-nx,dy=o.y-ny;const d2=dx*dx+dy*dy;
    if(d2<o.r*o.r){o.hw=true;if(d2<0.0001){const l=o.x-w.x,r=w.x+w.w-o.x,t=o.y-w.y,b=w.y+w.h-o.y,m=Math.min(l,r,t,b);
        if(m===l)o.x=w.x-o.r;else if(m===r)o.x=w.x+w.w+o.r;else if(m===t)o.y=w.y-o.r;else o.y=w.y+w.h+o.r}
      else{const d=Math.sqrt(d2);o.x+=dx/d*(o.r-d);o.y+=dy/d*(o.r-d)}}}
  for(const c of G.scene.circles||[]){if(c.hp!==undefined&&c.hp<=0)continue;const dx=o.x-c.x,dy=o.y-c.y,d=Math.hypot(dx,dy),m=o.r+c.r;if(d<m&&d>0){o.x+=dx/d*(m-d);o.y+=dy/d*(m-d);o.hw=true}}
}
function pointInWalls(x,y){for(const w of G.scene.walls)if(x>w.x&&x<w.x+w.w&&y>w.y&&y<w.y+w.h)return true;return false}
function inRect(o,r){return o.x>r.x&&o.x<r.x+r.w&&o.y>r.y&&o.y<r.y+r.h}

/* ============================== drawing helpers ============================== */
// world-space culling: only while drawing the world buffer, skip shapes that are wholly off screen
function inView(x,y,m){return cx!==lcx||(Math.abs(x-G.camR.x)<lc.width*PXU/2+m&&Math.abs(y-G.camR.y)<lc.height*PXU/2+m)}
function shadow(x,y,rx,ry,a=0.35){if(!inView(x,y,rx+ry))return;cx.fillStyle=`rgba(0,0,0,${a})`;cx.beginPath();cx.ellipse(x,y,rx,ry,0,0,TAU);cx.fill()}
function rr(x,y,w,h,r){cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,r):cx.rect(x,y,w,h)}
function glow(x,y,r,col,a=0.5){if(!inView(x,y,r))return;const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');cx.globalAlpha=a;cx.fillStyle=g;cx.fillRect(x-r,y-r,r*2,r*2);cx.globalAlpha=1}
/* humanoid: 3/4 top-down villager or hero */
/* ---- pixel sprites: hand-authored grids, one letter per pixel, colors from a palette ---- */
const SPR=new Map();
function hexRgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255]}
function shade(h,f){if(!h||h[0]!=='#')return h;const c=hexRgb(h).map(v=>Math.round(f<0?v*(1+f):v+(255-v)*f));return`rgb(${c[0]},${c[1]},${c[2]})`}
function pad(r,w){const p=w-r.length,L=Math.floor(p/2);return'.'.repeat(Math.max(0,L))+r+'.'.repeat(Math.max(0,p-L))}
function bake(key,rows,pal,flash,w){if(SPR.has(key))return SPR.get(key);w=w||Math.max(...rows.map(r=>r.length));
  const c=mk(w,rows.length),g=c.getContext('2d');
  rows.forEach((r,y)=>{r=pad(r,w);for(let x=0;x<w;x++){const ch=r[x];if(ch==='.'||ch===' ')continue;const col=pal[ch];if(!col)continue;g.fillStyle=flash?'#ffffff':col;g.fillRect(x,y,1,1)}});
  const c2=epx(c);SPR.set(key,c2);return c2}
function epx(src){const w=src.width,h=src.height,d=src.getContext('2d').getImageData(0,0,w,h).data,o=mk(w*2,h*2),og=o.getContext('2d'),od=og.createImageData(w*2,h*2),D=od.data;
  const px=(x,y)=>x<0||y<0||x>=w||y>=h?-1:(d[(y*w+x)*4+3]?((d[(y*w+x)*4]<<16)|(d[(y*w+x)*4+1]<<8)|d[(y*w+x)*4+2]):-1);
  const put=(x,y,v)=>{const i=(y*w*2+x)*4;if(v<0){D[i+3]=0;return}D[i]=v>>16&255;D[i+1]=v>>8&255;D[i+2]=v&255;D[i+3]=255};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const P0=px(x,y),A=px(x,y-1),B=px(x+1,y),C=px(x-1,y),Dd=px(x,y+1);
    let e0=P0,e1=P0,e2=P0,e3=P0;if(C===A&&C!==Dd&&A!==B)e0=A;if(A===B&&A!==C&&B!==Dd)e1=B;if(Dd===C&&Dd!==B&&C!==A)e2=C;if(B===Dd&&B!==A&&Dd!==C)e3=Dd;
    put(x*2,y*2,e0);put(x*2+1,y*2,e1);put(x*2,y*2+1,e2);put(x*2+1,y*2+1,e3)}
  og.putImageData(od,0,0);return o}
function drawSpr(spr,x,y,s=1,flip=false){const w=spr.width*s,h=spr.height*s;cx.save();cx.translate(Math.round(x/2)*2,Math.round(y/2)*2+2);if(flip)cx.scale(-1,1);cx.drawImage(spr,-w/2,-h,w,h);cx.restore()}
// 12 px wide humanoid. Letters: o outline, h hair/helm, s skin, e eye, b body, a sleeve, t trim, l legs, k boots, c cape, p apron, d beard, H hat, m plume, x highlight
const HT={
 down:['','','oooooo','ohhhhhho','ohxhhhho','ohssssho','osesseso','osssssso','oossssoo','oobbbbbboo','oabbttbbao','oabbttbbao','oabbbbbbao','osttttttso','oobbbbbboo'],
 up:  ['','','oooooo','ohhhhhho','ohxhhhho','ohhhhhho','ohhhhhho','ohhhhhho','oohhhhoo','ooccccccoo','oaccccccao','oaccccccao','oaccccccao','osccccccso','ooccccccoo'],
 side:['','','oooooo','ohhhhhho','ohxhhhho','ohhsssso','ohhsseso','ohssssso','oossssoo','oobbbbbboo','ocbbaabboo','ocbbaabboo','ocbbaabboo','ocbttsstoo','oobbbbbboo']};
const LEGS={I:['ollllllo','olloollo','olloollo','okkookko','ooo..ooo'],A:['ollllllo','olloollo','okkoollo','oooookko','....oooo'],B:['ollllllo','olloollo','ollookko','okkooooo','oooo....']};
function humanRows(dir,fr,o){const r=HT[dir].slice();const st=o.hairStyle;
  if(o.helm){r[0]='mm';r[1]='mm';if(dir==='down'){r[5]='ohhhhhho';r[6]='ohooooho';r[7]='ohssssho'}if(dir==='side'){r[5]='ohhhhhho';r[6]='ohhhoooo'}}
  if(o.hat){r[1]='oooooo';r[2]='oHHHHHHo';r[3]='oHHHHHHo';r[4]='oHHHHHHHHo';if(dir!=='up'){r[5]=dir==='down'?'ohssssho':'ohhsssso'}}
  if(st==='long'&&dir!=='side'){r[8]='ohssssho';r[9]='ohbbbbbbho';if(dir==='up'){r[8]='ohhhhhho';r[9]='ohcccccco'.padEnd(10,'o')}}
  if(st==='hood'&&dir==='down'){r[8]='ohhsshho';r[9]='ohbbbbbbho'}
  if(o.beard&&dir!=='up'){if(dir==='down'){r[7]='osddddso';r[8]='ooddddoo'}else{r[7]='ohsddddo';r[8]='ooddddoo'}}
  if(o.apron&&dir!=='up'){if(dir==='down'){r[10]='oabppppbao';r[11]='oabppppbao';r[12]='oabppppbao';r[13]='osppppppso'}else{r[10]='ocbpppbboo';r[11]='ocbpppbboo';r[12]='ocbpppbboo'}}
  if(o.bones&&dir!=='up'){r[10]='oabtbtbtao';r[11]='oatbtbtbao';r[12]='oabtbtbtao'}
  return r.concat(LEGS[fr])}
function humanSprite(o,dir,fr,flash){
  const key=['H',o.body,o.skin,o.hair,o.hairStyle,o.helm,o.plume,o.cape,o.trim,o.legs,o.arm,o.apron,o.beard,o.hat,o.eye,o.bones,dir,fr,flash?1:0].join('|');
  if(SPR.has(key))return SPR.get(key);
  const hair=o.helm||(o.hairStyle==='bald'?shade(o.skin,-0.12):o.hair)||o.skin;const legs=o.legs||'#3a2e28';
  const pal={o:'#140f16',h:hair,x:o.helm?shade(o.helm,0.45):shade(hair,0.25),s:o.skin,e:o.eye||'#1b1410',b:o.body,a:o.arm||shade(o.body,-0.12),t:o.trim||shade(o.body,-0.3),l:legs,k:shade(legs,-0.4),c:o.cape||shade(o.body,-0.15),p:o.apron||o.body,d:o.beard||hair,H:o.hat||hair,m:o.plume||'#b8423a'};
  return bake(key,humanRows(dir,fr,o),pal,flash,12)}
function human(x,y,o){
  const s=o.scale||1,fa=o.face===undefined?Math.PI/2:o.face,c=Math.cos(fa),sn=Math.sin(fa);
  let dir='down',flip=false;if(sn<-0.55)dir='up';else if(Math.abs(c)>0.6){dir='side';flip=c<0}
  const fr=o.moving?(Math.floor((o.walk||0)/Math.PI)%2?'A':'B'):'I';
  shadow(x,y+1,11*s,4.5*s);
  cx.save();if(o.alpha!==undefined)cx.globalAlpha*=o.alpha;
  drawSpr(humanSprite(o,dir,fr,o.flash>0),x,y,s,flip);
  cx.restore();
}
function drawSword(x,y,ang,len,col='#d8dde6',w=3){
  const hx=x+Math.cos(ang)*8,hy=y+Math.sin(ang)*8;
  cx.strokeStyle='#5a3a22';cx.lineWidth=4;cx.beginPath();cx.moveTo(x,y);cx.lineTo(hx,hy);cx.stroke();
  cx.strokeStyle='#c9a25a';cx.lineWidth=3;const px=Math.cos(ang+Math.PI/2)*6,py=Math.sin(ang+Math.PI/2)*6;cx.beginPath();cx.moveTo(hx-px,hy-py);cx.lineTo(hx+px,hy+py);cx.stroke();
  cx.strokeStyle=col;cx.lineWidth=w;cx.lineCap='round';cx.beginPath();cx.moveTo(hx,hy);cx.lineTo(x+Math.cos(ang)*len,y+Math.sin(ang)*len);cx.stroke();cx.lineCap='butt';
}
function tree(x,y,s,hue){
  shadow(x+4,y+2,22*s,9*s,0.3);
  cx.fillStyle='#4a3424';cx.fillRect(x-4*s,y-18*s,8*s,18*s);
  const g=['#2f4a2e','#3a5a34','#47693c'];
  for(let i=0;i<3;i++){cx.fillStyle=g[i];cx.beginPath();cx.arc(x+(i-1)*3*s,y-30*s-i*7*s,(20-i*4)*s,0,TAU);cx.fill()}
  cx.fillStyle=hue||'#5a7a44';cx.beginPath();cx.arc(x-5*s,y-48*s,6*s,0,TAU);cx.fill();
}

/* ============================== scenes: village ============================== */
const VW=2400,VH=1500;
const NORTH_GATE={cx:800,base:112,width:300,wallHeight:74,entryWidth:140};
/* Sire's village sheet, cut by tools/make_village.py into assets/village/<name>.png */
const VNAMES=['cottage','inn','forge','shop','chapel','stall','well','shed','fence','fence_side','fence_corner','gate','stone_wall','bridge','cart','crates','barrels','woodpile','trough','bench','tree','pine','bush','stump','crop_bed','flower_box','roof','timber_wall','door','window','chimney','lamp_post','ground_grass','ground_dirt','ground_cobble','decal_flowers'];
const VIMG={};let VIL_LEFT=VNAMES.length;
const VPATH={cottage:'bld_cottage',inn:'bld_tavern_v2',forge:'bld_forge',shop:'bld_store',chapel:'bld_chapel',gate:'gate'};
const VIL_OK=()=>VIL_LEFT===0&&['ground_grass','ground_dirt','ground_cobble','decal_flowers'].every(n=>VIMG[n]?.naturalWidth>0);
for(const n of VNAMES){const im=new Image();im.onload=im.onerror=()=>{if(--VIL_LEFT===0&&VILLAGE){VILLAGE.bg=renderVillageBg()}};im.src=VPATH[n]?'assets/art/'+VPATH[n]+'.png':'assets/village/'+n+'.png';VIMG[n]=im}
const NPC_ART={};
for(const n of ['maud','hale','pell','wren','brannoc','mira','tobin','gorm','ilse','chicken']){const im=new Image();im.src='assets/art/'+n+'.png';NPC_ART[n]=im}
const NPC_ART_NAMES={'Elder Maud':'maud','Captain Hale':'hale','Pell the Shepherd':'pell','Wren':'wren','Brannoc':'brannoc','Mira':'mira','Old Tobin':'tobin','Gorm the Drunk':'gorm','Sister Ilse':'ilse'};
const GAME_ART={},GAME_ART_WHITE={};
for(const n of ['ghoul','wisp','skeleton_archer','brute','hexer','boss_warden','boss_hexmother','boss_king','props_dungeon','torch','heartstone','ballista','furniture','pickups','projectiles','effects','icons_blessings','icons_items','dungeon_gate']){const im=new Image();im.onload=()=>{const c=mk(im.width,im.height),g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);GAME_ART_WHITE[n]=c};im.src='assets/art/'+n+'.png';GAME_ART[n]=im}
const ENEMY_ART={ghoul:['ghoul',64,64,0.75],wisp:['wisp',24,24,1.1],archer:['skeleton_archer',64,96,0.7],brute:['brute',128,160,0.575],hexer:['hexer',64,96,0.625],warden:['boss_warden',96,128,1],hexmother:['boss_hexmother',96,128,0.95],king:['boss_king',96,128,1]};
function artCell(im,col,row,cw,ch,x,y,scale=1){if(!im||!(im.naturalWidth||im.width))return false;cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(im,col*cw,row*ch,cw,ch,Math.round(x-cw*scale/2),Math.round(y-(ch-2)*scale),cw*scale,ch*scale);cx.restore();return true}
// draw a village sprite: bottom-centre at (x,y), given world width; height keeps the art's proportions
function vspr(n,x,y,w,flip=false,g=cx){const im=VIMG[n];if(!im||!im.naturalWidth)return 0;const h=w*im.naturalHeight/im.naturalWidth;if(g===lcx&&!inView(x,y-h/2,w+h))return h;
  const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.save();g.translate(Math.round(x*2)/2,Math.round(y*2)/2);if(flip)g.scale(-1,1);g.drawImage(im,-w/2,-h,w,h);g.restore();g.imageSmoothingEnabled=sm;return h}
const VDIM={"barrels":[173,139],"bench":[188,113],"bridge":[196,142],"bush":[166,115],"cart":[200,157],"chimney":[90,136],"cottage":[211,217],"crates":[158,143],"crop_bed":[199,146],"decal_flowers":[128,128],"door":[137,146],"fence":[211,89],"fence_corner":[197,155],"fence_side":[73,186],"flower_box":[160,111],"forge":[208,222],"gate":[199,136],"ground_cobble":[95,89],"ground_dirt":[106,84],"ground_grass":[90,83],"inn":[227,221],"lamp_post":[93,160],"pine":[148,208],"roof":[180,133],"shed":[173,209],"stall":[198,187],"stone_wall":[197,99],"stump":[172,118],"timber_wall":[180,123],"tree":[193,207],"trough":[179,96],"well":[165,208],"window":[112,101],"woodpile":[175,150],"chapel":[230,270]};
Object.assign(VDIM,{cottage:[160,144],forge:[192,144],inn:[192,160],shop:[256,192],chapel:[224,256],gate:[320,160]});
function vh(n,w){const d=VDIM[n];return d?w*d[1]/d[0]:w}
// buildings: centre x, bottom y, width; door = door centre as a fraction of the art's width (before flipping)
const BUILD=[
 {id:'chapel',name:'Chapel of First Light',cx:390,by:330,bw:190,spr:'chapel',door:0.5,footprint:0.62,icon:'sun'},
 {id:'forge',name:"Brannoc's Forge",cx:370,by:570,bw:160,spr:'forge',door:0.26,footprint:0.82,icon:'anvil',smoke:0.78,smokeY:0.08,entryBackdrop:[25,79,74,139],fire:[0.77,0.75],windows:[[0.77,0.75,0.10]]},
 {id:'store',name:"Mira's Sundries",cx:1225,by:570,bw:190,spr:'shop',door:0.455,base:0.455,footprint:0.78,icon:'flask'},
 {id:'home',name:'Your Cottage',cx:280,by:1100,bw:142,spr:'cottage',door:0.65,footprint:0.84,icon:'house',smoke:0.79,smokeY:0.10,windows:[[0.30,0.765,0.12]]},
 {id:'tavern',name:'The Drowsy Wyvern',cx:1220,by:1100,bw:172,spr:'inn',door:0.458,base:0.464,footprint:0.80,icon:'mug',smoke:0.765,smokeY:0.105,windows:[[0.417,0.412,0.15],[0.255,0.787,0.16],[0.734,0.787,0.16],[0.604,0.744,0.035]]},
];
for(const b of BUILD){const H=vh(b.spr,b.bw);b.w=Math.round(b.bw*(b.footprint||0.9));b.x=Math.round(b.cx+((b.base??0.5)-0.5)*b.bw-b.w/2);b.h=Math.round(Math.min(130,H*0.48));b.y=b.by-b.h;
  b.dx=Math.round(b.cx+(b.flip?0.5-b.door:b.door-0.5)*b.bw)}
// roads as polylines (drawn soft-edged); the square is a cobbled circle round the well
const ROADS=[[[800,40],[800,1200]],[[56,652],[140,650],[1460,650]],[[220,1135],[1380,1135]],[[390,330],[390,380],[800,380]],
 [[BUILD[1].dx,570],[BUILD[1].dx,650]],[[BUILD[2].dx,570],[BUILD[2].dx,650]],
 [[BUILD[3].dx,BUILD[3].by],[BUILD[3].dx,1135]],[[BUILD[4].dx,BUILD[4].by],[BUILD[4].dx,1135]]];
const ROAD_W=58,SQUARE={x:800,y:860,r:150};
const THORNWICK_HALL={x:1163,y:315,width:258};
const HALL_ROAD=[[800,385],[THORNWICK_HALL.x,385],[THORNWICK_HALL.x,THORNWICK_HALL.y+24]];
const HALL_FOUNDATION=[THORNWICK_HALL.x-126,THORNWICK_HALL.y-40,252,77];
const thornwickHallOpen=()=>true;
function pathBounds(roads){
  return roads.flatMap(road=>road.slice(1).map(([x,y],i)=>{
    const [ax,ay]=road[i];
    return [Math.min(ax,x)-ROAD_W/2,Math.min(ay,y)-ROAD_W/2,Math.abs(ax-x)+ROAD_W,Math.abs(ay-y)+ROAD_W];
  }));
}
const PATHS=pathBounds(ROADS),HALL_PATHS=pathBounds([HALL_ROAD]);
const villagePaths=()=>thornwickHallOpen()?[...PATHS,...HALL_PATHS]:PATHS;
function hallFoundation(g,rim=0){
  const [x,y,w,h]=HALL_FOUNDATION;
  g.beginPath();
  if(g.roundRect)g.roundRect(x-rim,y-rim,w+rim*2,h+rim*2,12+rim);
  else g.rect(x-rim,y-rim,w+rim*2,h+rim*2);
}
let VILLAGE=null;
const QUEST_MARKS=[];   // [npc, frame] collected while drawing NPCs, drawn after the room
// the chicken yard south of the lane: fence lines at x0/x1 (sides), top and bottom; gate = centre of the gap in the north fence, on the lane
// (both gates are two fence panels wide, so they are easy to walk through)
const CHICKEN_PEN={x0:340,x1:704,top:1188,bottom:1374,gate:521,count:10};
// the farm plot across the north–south road from the chicken yard, same height; gate = centre of the gap in its north fence
const FARM_PLOT={x0:884,x1:1188,top:1188,bottom:1374,gate:1005};
// the noticeboard of recommended quests: on the south lane in front of the cottage meadow, where every walk from home passes
const QUEST_BOARD_AT={x:540,y:1090,width:64};
function buildVillage(){
  const sc={type:'village',w:VW,h:VH,combat:false,walls:[],circles:[],props:[],inter:[],zones:[],npcs:[],label:'Thornwick'};
  const used=[];const occ=(x,y,w,h)=>used.push([x,y,w,h]);
  const solid=(x,y,w,h)=>{sc.walls.push({x,y,w,h});occ(x-10,y-10,w+20,h+20)};
  const prop=(n,x,y,w,o={})=>{const h=vh(n,w);sc.props.push({y:y+(o.dy||0),draw:()=>{if(o.shadow!==false)shadow(x,y-2,w*0.45,Math.max(5,w*0.09),0.3);vspr(n,x,y,w,o.flip)}});
    if(o.solid!==false){const d=o.depth||Math.min(h*0.35,26);solid(x-w*0.42,y-d,w*0.84,d)}else occ(x-w/2,y-h*0.4,w,h*0.4);return h};
  // boundaries
  sc.walls.push({x:-50,y:-50,w:VW+100,h:NORTH_GATE.base+50},{x:-50,y:VH-40,w:VW+100,h:100},{x:-50,y:0,w:100,h:VH},{x:VW-50,y:0,w:100,h:VH});
  occ(0,0,VW,NORTH_GATE.base+48);
  for(const b of BUILD){sc.walls.push({x:b.x,y:b.y,w:b.w,h:b.h});occ(b.x-30,b.by-vh(b.spr,b.bw)-10,b.w+60,vh(b.spr,b.bw)+80);
    sc.zones.push({x:b.dx-22,y:b.by-6,w:44,h:24,kind:'door',id:b.id,b});sc.props.push({y:b.by,draw:()=>drawBuilding(b)})}
  // Reserve the approach even before the hall is unlocked, so nothing moves when it opens.
  for(const p of [...PATHS,...HALL_PATHS])occ(p[0]-8,p[1]-8,p[2]+16,p[3]+16);
  occ(THORNWICK_HALL.x-134,140,268,220);
  sc.hallApproach=thornwickHallOpen();
  occ(SQUARE.x-SQUARE.r,SQUARE.y-SQUARE.r,SQUARE.r*2,SQUARE.r*2);
  // the square: well, benches
  sc.circles.push({x:800,y:868,r:28});sc.props.push({y:880,draw:()=>{shadow(800,878,44,10,0.3);vspr('well',800,884,88)}});
  prop('bench',690,790,60,{depth:12});prop('bench',910,790,60,{depth:12});
  prop('flower_box',700,968,44,{depth:10});prop('flower_box',900,968,44,{depth:10});
  // north wall and gate
  sc.props.push({y:NORTH_GATE.base,draw:drawGate});sc.zones.push({x:NORTH_GATE.cx-NORTH_GATE.entryWidth/2,y:NORTH_GATE.base+4,w:NORTH_GATE.entryWidth,h:42,kind:'gate'});
  prop('cart',650,200,74,{depth:18});prop('crates',560,150,44,{depth:14});
  // forge yard
  const forge=BUILD.find(b=>b.id==='forge'),home=BUILD.find(b=>b.id==='home'),tavern=BUILD.find(b=>b.id==='tavern');
  prop('woodpile',forge.cx+forge.bw/2+38,560,64,{depth:16});prop('barrels',forge.cx-forge.bw/2-27,575,46,{depth:14});prop('trough',205,598,56,{depth:12});   // beside the forge yard, off the west road
  // market by the store
  prop('stall',1010,575,96,{depth:24});prop('crates',1370,585,44,{depth:14});prop('barrels',1080,600,44,{depth:12});
  // chapel garden
  prop('flower_box',300,350,44,{depth:10});prop('flower_box',480,350,44,{depth:10});
  // your cottage: shed, farm plot with crop beds and a fence
  prop('shed',135,1000,78,{depth:30});prop('flower_box',home.cx-0.2*home.bw,home.by+12,38,{depth:10,dy:2});
  // the meadow beside the cottage keeps only its fence; the noticeboard (quest_board.js) stands in front of it, on the lane
  for(let x=440;x<=620;x+=60)prop('fence',x,948,62,{depth:10,shadow:false});
  occ(QUEST_BOARD_AT.x-40,QUEST_BOARD_AT.y-110,80,124);
  // chicken pen by the south lane: a big yard (CHICKEN_PEN) fenced on every side, with its gate in the north fence, opening onto the lane
  {const P_=CHICKEN_PEN;occ(P_.x0-14,P_.top-30,P_.x1-P_.x0+28,P_.bottom-P_.top+44);   // keep random trees out of the yard
   for(let x=P_.x0+31;x<=P_.x1-31;x+=60)if(Math.abs(x-P_.gate)>40)prop('fence',x,P_.top,62,{depth:10,shadow:false});
   for(let y=P_.top+74;y<=P_.bottom;y+=56){prop('fence_side',P_.x0,y,22,{depth:60,shadow:false});prop('fence_side',P_.x1,y,22,{depth:60,shadow:false})}
   for(let x=P_.x0+31;x<=P_.x1-31;x+=60)prop('fence',x,P_.bottom+10,62,{depth:10,shadow:false});
   prop('trough',(P_.x0+P_.x1)/2-70,1262,56,{depth:12});prop('trough',(P_.x0+P_.x1)/2+90,1318,56,{depth:12})}
  // the farm plot (FARM_PLOT), across the road from the chickens: fenced now, planted in the farm update.
  // Its gate faces the south lane. Nothing else is placed inside it.
  // the walk between the two yards stays open (no trees), so the farm and the coop are a straight walk from the crossroads
  occ(CHICKEN_PEN.x1+10,CHICKEN_PEN.top-40,FARM_PLOT.x0-CHICKEN_PEN.x1-20,FARM_PLOT.bottom-FARM_PLOT.top+120);
  {const F=FARM_PLOT;occ(F.x0-14,F.top-30,F.x1-F.x0+28,F.bottom-F.top+44);
   for(let x=F.x0+31;x<=F.x1-31;x+=60)if(Math.abs(x-F.gate)>40)prop('fence',x,F.top,62,{depth:10,shadow:false});
   for(let y=F.top+74;y<=F.bottom;y+=56){prop('fence_side',F.x0,y,22,{depth:60,shadow:false});prop('fence_side',F.x1,y,22,{depth:60,shadow:false})}
   for(let x=F.x0+31;x<=F.x1-31;x+=60)prop('fence',x,F.bottom+10,62,{depth:10,shadow:false})}
  // tavern yard
  prop('barrels',tavern.cx+tavern.bw/2+29,1110,46,{depth:14});prop('crates',tavern.cx-tavern.bw/2-26,1100,42,{depth:12});prop('bench',1450,830,60,{depth:12});
  prop('cart',1430,720,72,{depth:18,flip:true});
  // lamp posts along the roads
  const lamps=[[740,600],[860,700],[740,1080],[860,1180],[470,700],[1130,600],[300,700],[1300,700]];sc.lamps=[];
  for(const[lx,ly]of lamps){sc.props.push({y:ly,draw:()=>{if(!artCell(GAME_ART.lamppost,1,0,48,112,lx,ly,.65))vspr('lamp_post',lx,ly,34)}});solid(lx-5,ly-6,10,6);sc.lamps.push([lx,ly-55])}
  // trees: a pine forest round the edge, a few broadleaf trees, bushes and stumps inside
  const R=mulberry(7);const free=(x,y,r)=>!used.some(u=>x>u[0]-r&&x<u[0]+u[2]+r&&y>u[1]-r&&y<u[1]+u[3]+r);
  const tree2=(x,y,s,kind)=>{const w=(kind==='pine'?62:76)*s;sc.props.push({y,draw:()=>{shadow(x+3,y-2,w*0.34,w*0.1,0.3);vspr(kind,x,y+2,w)}})};
  if(typeof EASTWARD!=='undefined')EASTWARD.decorateVillage(sc,{prop,occ,tree2});
  for(let x=20;x<VW;x+=46){const tx=x+R()*16,ty=VH-6+R()*10,ts=1+R()*0.25;if(tx<690||tx>910)tree2(tx,ty,ts,'pine')}   // a gap for the archway to Willow Landing (fishing.js)
  // the outer pines leave an opening for the Thornwood's west gate (thornwood.js); the random numbers are still drawn,
  // so every other tree in the village keeps its place
  for(let y=140;y<VH;y+=48){const wx=16+R()*12,ws=1+R()*0.25;if(y<560||y>820)tree2(wx,y,ws,'pine');tree2(VW-16-R()*12,y,1+R()*0.25,'pine')}
  for(let y=110;y<VH-60;y+=52){if(y>580&&y<720)continue;const wx=62+R()*14,wy=y+R()*14,ws=0.9+R()*0.2;if(y<720||y>820)tree2(wx,wy,ws,'pine');tree2(VW-62-R()*14,y+R()*14,0.9+R()*0.2,'pine')}
  // Keep the gate passage clear, but frame its south edge with the forest again.
  tree2(26,596,1.12,'pine');tree2(150,584,0.92,'pine');sc.walls.push({x:141,y:574,w:18,h:10});
  tree2(12,700,0.92,'pine');tree2(178,770,1.02,'pine');tree2(10,825,0.98,'pine');
  sc.walls.push({x:170,y:760,w:16,h:10});
  // the forest closes again under the gate: rows of pines whose tops (about 100 px above the trunk) start just below it
  for(const[x,y,s]of[[30,806,1.0],[84,812,0.98],[150,800,0.95],[16,850,1.08],[62,858,1.0],[112,856,0.95],[40,900,1.05],[92,906,0.96]]){tree2(x,y,s,'pine');sc.walls.push({x:x-9,y:y-10,w:18,h:10})}
  occ(0,0,100,VH);occ(VW-100,0,100,VH);occ(0,VH-90,VW,90);
  const inner=[];for(let i=0;i<600&&inner.length<16;i++){const x=120+R()*(VW-240),y=150+R()*(VH-260);if(!free(x,y,34))continue;if(inner.some(t=>Math.hypot(t[0]-x,t[1]-y)<130))continue;inner.push([x,y]);occ(x-20,y-50,40,50)}
  inner.forEach(([x,y],i)=>{const k=i%4;if(k<2){tree2(x,y,0.95+R()*0.3,k?'pine':'tree');sc.walls.push({x:x-9,y:y-10,w:18,h:10})}else if(k===2)prop('bush',x,y,52,{depth:12});else prop('stump',x,y,44,{depth:12})});
  // NPCs
  sc.npcs.push(mkNpc({id:'maud',name:'Elder Maud',x:720,y:925,look:{body:'#5d4f6e',skin:'#e0c0a0',hair:'#d8d4cc',hairStyle:'long',trim:'#8c7aa0'},talk:talkMaud}));
  sc.npcs.push(mkNpc({id:'hale',name:'Captain Hale',x:900,y:135,look:{body:'#5a6470',skin:'#c99a78',helm:'#8a929c',plume:'#3a6ab8',cape:'#2a4a7a',trim:'#c9a25a'},talk:talkHale}));
  sc.npcs.push(mkNpc({id:'pell',name:'Pell the Shepherd',x:1250,y:760,look:{body:'#7a8a5a',skin:'#d8b088',hair:'#6a4a2a',hat:'#8a6a3a'},talk:talkPell,wander:{x:1000,y:730,w:380,h:110}}));
  sc.npcs.push(mkNpc({id:'wren',name:'Wren',x:800,y:760,scale:0.95,look:{body:'#b85a4a',skin:'#e8c4a0',hair:'#3a2418'},talk:talkWren,wander:{x:620,y:720,w:360,h:300},speed:90}));
  for(let i=0;i<CHICKEN_PEN.count;i++){const c={x:CHICKEN_PEN.x0+40+(i%5)*((CHICKEN_PEN.x1-CHICKEN_PEN.x0-80)/4),y:1215+Math.floor(i/5)*80+(i%2)*20,vx:0,vy:0,t:rnd(2),chicken:true,r:6};sc.npcs.push(c)}
  for(const n of sc.npcs){if(!n.chicken)sc.inter.push({npc:n,label:'Talk',name:n.name,fn:n.talk})}
  sc.bg=renderVillageBg();
  return sc;
}
function mkNpc(o){return Object.assign({r:12,walk:0,face:Math.PI/2,scale:1.25,moving:false,t:rnd(3),tx:o.x,ty:o.y,speed:45},o)}
/* ---- Sire's tilesets: atlas of 128px tiles. rows: 0 village, 1 interior, 2 Gloomhalls, 3 Crypts, 4 Throne; 8 tiles per row ---- */
const TATL=new Image();let TILES_OK=false;
TATL.onload=()=>{TILES_OK=true;if(VILLAGE)VILLAGE.bg=renderVillageBg();const sc=G.scene;if(sc&&sc!==VILLAGE){if(sc.type==='interior')sc.bg=renderInteriorBg(sc.data);else if(['room','siege'].includes(sc.type))sc.bg=renderDungeonBg(sc.w,sc.h,sc.act,sc.type==='room')}};
TATL.src='assets/tiles_atlas.png';
function TL(g,row,idx,x,y,w,h){g.drawImage(TATL,idx*128,row*128,128,128,x,y,w,h)}
function tileRect(g,row,pick,x,y,w,h,ts=64){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();for(let yy=y;yy<y+h;yy+=ts)for(let xx=x;xx<x+w;xx+=ts)TL(g,row,pick(xx,yy),xx,yy,ts,ts);g.restore()}
function renderVillageBgT(){const k=2,c=mk(VW*k,VH*k),g=c.getContext('2d');g.scale(k,k);const R=mulberry(11);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  tileRect(g,0,()=>{const r=R();return r<0.07?2:r<0.55?0:1},0,0,VW,VH,64);
  // dirt roads, with a soft dark rim
  const roads=()=>{g.beginPath();for(const p of villagePaths()){g.roundRect?g.roundRect(p[0],p[1],p[2],p[3],18):g.rect(p[0],p[1],p[2],p[3])}g.moveTo(940,860);g.arc(800,860,140,0,TAU)};
  g.save();roads();g.lineWidth=6;g.strokeStyle='rgba(30,40,20,0.35)';g.stroke();g.clip();tileRect(g,0,()=>3,0,0,VW,VH,56);g.restore();
  g.save();g.beginPath();g.arc(800,860,132,0,TAU);g.clip();tileRect(g,0,()=>4,660,720,280,280,56);g.restore();
  g.strokeStyle='rgba(40,30,20,0.45)';g.lineWidth=4;g.beginPath();g.arc(800,860,132,0,TAU);g.stroke();
  if(thornwickHallOpen()){
    const [x,y,w,h]=HALL_FOUNDATION;
    g.save();hallFoundation(g);g.clip();tileRect(g,0,()=>4,x,y,w,h,43);g.restore();
  }
  tileRect(g,0,()=>5,520,1000,204,112,51);
  tileRect(g,0,()=>7,0,0,VW,62,62);g.fillStyle='rgba(0,0,0,0.3)';g.fillRect(0,58,VW,6);
  return c}
/* ---- seamless interior set, built by tools/make_interior.py: one row of 160 px cells.
   0 wood floor, 1 stone floor, 2 chequered floor, 3 carpet runner, 4/5/6 back-wall faces, 7 rim stone, 8 exit mat ---- */
const INTIMG=new Image();let INT_OK=false;
const INTERIOR_META=[[93,102],[85,91],[128,128],[128,128],[112,128],[82,128],[94,128],[82,59],[128,128]];
INTIMG.onload=()=>{INT_OK=true;const sc=G.scene;if(sc&&sc.type==='interior')sc.bg=renderInteriorBg(sc.data)};
INTIMG.src='assets/interior_atlas.png';
// repeat one cell over a rect; 1 source px = u world units; anchored to (ax,ay) so separate fills line up
function fillInt(g,cell,x,y,w,h,u,ax=0,ay=0){const[sw,sh]=INTERIOR_META[cell],tw=sw*u,th=sh*u;
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  for(let yy=ay+Math.floor((y-ay)/th)*th;yy<y+h;yy+=th)for(let xx=ax+Math.floor((x-ax)/tw)*tw;xx<x+w;xx+=tw)g.drawImage(INTIMG,cell*160,0,sw,sh,xx,yy,tw+0.25,th+0.25);   // slight overlap: no hairline gaps between repeats
  g.restore()}
const IWALL=36,IBACK=90,IDOOR=[320,400];
function renderInteriorSeamless(d){const k=2,c=mk(IW*k,IH*k),g=c.getContext('2d');g.scale(k,k);g.imageSmoothingEnabled=false;
  const L=IWALL,R=IW-IWALL,T=IBACK,B=IH-IWALL,[d0,d1]=IDOOR,uW=IBACK/128;
  const face=d.wallFace??({"Brannoc's Forge":5,"Mira's Sundries":6,"The Drowsy Wyvern":4,"Chapel of First Light":5,"Your Cottage":4}[d.name]??5);
  // floor
  fillInt(g,d.floor==='wood'?0:d.floor==='tile'?2:1,L,T,R-L,IH-T,0.5,L,T);
  if(d.floor==='tile')fillInt(g,3,330,190,60,IH-190,60/128,330,190);
  // soft shadow where the floor meets the walls
  const shade=(x0,y0,x1,y1,x,y,w,h)=>{const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(8,6,10,0.55)');gr.addColorStop(1,'rgba(8,6,10,0)');g.fillStyle=gr;g.fillRect(x,y,w,h)};
  shade(0,T,0,T+26,L,T,R-L,26);shade(L,0,L+22,0,L,T,22,B-T);shade(R,0,R-22,0,R-22,T,22,B-T);shade(0,B,0,B-18,L,B-18,R-L,18);
  // outer walls: one continuous texture over the sides, the bottom and the corners, in shadow.
  // timber rooms (tavern, cottage) get dark planks to match their timber back wall; the rest get stone
  const timber=face===4;
  g.save();g.beginPath();g.rect(0,0,L,IH);g.rect(R,0,IW-R,IH);g.rect(L,B,d0-L,IH-B);g.rect(d1,B,R-d1,IH-B);g.clip();
  fillInt(g,timber?0:7,0,0,IW,IH,timber?0.5:uW,0,0);g.fillStyle=timber?'rgba(14,8,8,0.58)':'rgba(10,8,14,0.42)';g.fillRect(0,0,IW,IH);g.restore();
  // back wall face, lined up with the side walls' stone scale
  fillInt(g,face,L,0,R-L,T,uW,0,0);
  // the back wall's top beam runs on over the side walls, so the corners join
  fillInt(g,face,0,0,L,14,uW,0,0);fillInt(g,face,R,0,IW-R,14,uW,0,0);
  g.fillStyle=timber?'rgba(0,0,0,0.45)':'rgba(0,0,0,0.3)';g.fillRect(L,T-6,R-L,6);
  // timber frame: posts on the inner edge of each side wall and a sill along the bottom wall, meeting at the corners
  const beam=(x,y,w,h,vert)=>{g.fillStyle='#1a1316';g.fillRect(x-1,y-1,w+2,h+2);g.fillStyle='#5a3826';g.fillRect(x,y,w,h);
    g.fillStyle='#7d4f33';vert?g.fillRect(x+1,y,2,h):g.fillRect(x,y+1,w,2);g.fillStyle='#3e271c';vert?g.fillRect(x+w-2,y,2,h):g.fillRect(x,y+h-2,w,2)};
  beam(L-7,0,7,B+7,true);beam(R,0,7,B+7,true);
  beam(L-7,B,d0-L+7,7,false);beam(d1,B,R-d1+7,7,false);
  beam(d0-7,B,7,IH-B,true);beam(d1,B,7,IH-B,true);
  // exit mat in the doorway
  fillInt(g,8,d0+5,IH-40,d1-d0-10,40,(d1-d0-10)/128,d0+5,IH-40);
  return c}
function renderInteriorBgT(d){if(INT_OK)return renderInteriorSeamless(d);const k=2,c=mk(IW*k,IH*k),g=c.getContext('2d');g.scale(k,k);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.fillStyle='#0e0b10';g.fillRect(0,0,IW,IH);
  tileRect(g,1,()=>d.floor==='wood'?0:d.floor==='tile'?2:1,36,90,IW-72,IH-90,64);
  if(d.floor==='tile')tileRect(g,1,()=>3,330,190,60,IH-190,60);
  const wall=d.wallFace??({"Brannoc's Forge":5,"Mira's Sundries":6,"The Drowsy Wyvern":4,"Chapel of First Light":5,"Your Cottage":4}[d.name]??5);
  tileRect(g,1,()=>wall,36,0,IW-72,90,90);g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(36,84,IW-72,8);
  g.fillStyle='#2a2028';g.fillRect(0,0,36,IH);g.fillRect(IW-36,0,36,IH);g.fillRect(0,IH-36,320,36);g.fillRect(400,IH-36,320,36);
  tileRect(g,1,()=>wall,0,0,36,IH,36);tileRect(g,1,()=>wall,IW-36,0,36,IH,36);tileRect(g,1,()=>wall,0,IH-36,320,36,36);tileRect(g,1,()=>wall,400,IH-36,320,36,36);
  g.fillStyle='rgba(0,0,0,0.45)';g.fillRect(0,0,36,IH);g.fillRect(IW-36,0,36,IH);g.fillRect(0,IH-36,320,36);g.fillRect(400,IH-36,320,36);
  tileRect(g,1,()=>7,325,IH-40,70,34,70);
  return c}
/* ---- seamless dungeon set, built by tools/make_seamless.py: one row per act (2,3,4), 160 px cells:
   0 main floor (wraps x+y), 1 wall face (wraps x), 2 wall top (wraps x+y), 3 bones decal, 4 portcullis, 5 open archway. Sizes are the native px of each cell. ---- */
const FLOORS=new Image();let FLOORS_OK=false;
const FLOORS_META={"2":[[95,84],[98,128],[107,83],[128,128],[128,128],[128,128]],"3":[[86,104],[95,128],[88,81],[128,128],[128,128],[128,128]],"4":[[116,94],[87,128],[81,97],[128,128],[128,128],[128,128]]};
FLOORS.onload=()=>{FLOORS_OK=true;const sc=G.scene;if(sc&&['room','siege'].includes(sc.type))sc.bg=renderDungeonBg(sc.w,sc.h,sc.act,sc.type==='room')};
FLOORS.src='assets/floors_atlas.png';
function actRow(a){return 1+Math.max(1,ACTS.indexOf(a))}
// Act III's wall face has banners baked in; they repeat too often, so its walls use the plain brick cell
function faceCell(row){return row===4?2:1}
// fill a rect with one seamless cell, 1 source px = u world units, anchored to world 0,0 so neighbouring fills line up
function fillCell(g,row,cell,x,y,w,h,u=0.5,ay=0){const [sw,sh]=FLOORS_META[row][cell],tw=sw*u,th=sh*u,sx=cell*160,sy=(row-2)*160;
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  for(let yy=ay+Math.floor((y-ay)/th)*th;yy<y+h;yy+=th)for(let xx=Math.floor(x/tw)*tw;xx<x+w;xx+=tw)g.drawImage(FLOORS,sx,sy,sw,sh,xx,yy,tw+0.02,th+0.02);
  g.restore()}
function renderDungeonBgT(w,h,a,isRoom){const k=2,c=mk(w*k,h*k),g=c.getContext('2d');g.scale(k,k);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  const row=actRow(a);
  if(!FLOORS_OK){tileRect(g,row,()=>0,0,0,w,h,64)}
  else{
    fillCell(g,row,0,0,0,w,h);
    // a few bone piles, kept off the centre and away from each other
    const R=mulberry((w*7+h*13+row*101)|0),n=Math.round(w*h/260000)+1,spots=[];
    for(let i=0;i<40&&spots.length<n;i++){const x=80+R()*(w-160),y=110+R()*(h-220);
      if(Math.hypot(x-w/2,y-h/2)<170||spots.some(s=>Math.hypot(s[0]-x,s[1]-y)<260))continue;spots.push([x,y])}
    for(const [x,y] of spots){g.save();g.translate(x,y);if(R()<0.5)g.scale(-1,1);g.drawImage(FLOORS,3*160,(row-2)*160,128,128,-32,-32,64,64);g.restore()}
  }
  // soft light pool in the middle, darker toward the walls
  const vg=g.createRadialGradient(w/2,h/2,Math.min(w,h)*0.2,w/2,h/2,Math.max(w,h)*0.7);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.38)');g.fillStyle=vg;g.fillRect(0,0,w,h);
  if(typeof DUNGEON_ART!=='undefined')DUNGEON_ART.drawInlay(g,w,h,a,isRoom);
  if(FLOORS_OK){
    fillCell(g,row,faceCell(row),0,0,w,60,60/128,-4);
    fillCell(g,row,2,0,0,40,h);fillCell(g,row,2,w-40,0,40,h);
    if(isRoom)fillCell(g,row,2,0,h-40,w,40);
    else{fillCell(g,row,faceCell(row),0,h-90,w,90,90/128,h-90)}
  }else{
    tileRect(g,row,()=>4,0,0,w,60,60);tileRect(g,row,()=>5,0,0,40,h,40);tileRect(g,row,()=>5,w-40,0,40,h,40);
    if(isRoom)tileRect(g,row,()=>5,0,h-40,w,40,40);else tileRect(g,row,()=>4,0,h-90,w,90,90)}
  // wall shading: inner edge shadow so walls read as raised
  g.fillStyle='rgba(0,0,0,0.30)';g.fillRect(0,60,40,h-60);g.fillRect(w-40,60,40,h-60);
  const sh=(x,y,ww,hh,vert,flip)=>{const gr=vert?g.createLinearGradient(x+(flip?ww:0),0,x+(flip?0:ww),0):g.createLinearGradient(0,y+(flip?hh:0),0,y+(flip?0:hh));gr.addColorStop(0,'rgba(0,0,0,0.45)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x,y,ww,hh)};
  sh(0,60,w,16,false,false);sh(40,60,14,h-60,true,false);sh(w-54,60,14,h-60,true,true);
  if(isRoom){g.fillStyle='rgba(0,0,0,0.30)';g.fillRect(40,h-40,w-80,40);sh(40,h-56,w-80,16,false,true)}
  else{sh(40,h-106,w-80,16,false,true);g.fillStyle=a.wallTop;for(let x=0;x<w;x+=50)g.fillRect(x,h-96,32,16)}
  g.fillStyle='#08060a';g.fillRect(w/2-40,0,80,60);
  return c}

// fill a rect with a village ground texture; 1 art px = u world units
function vfill(g,n,x,y,w,h,u=0.5){const im=VIMG[n];if(!im?.naturalWidth||!im.naturalHeight)return;const tw=im.naturalWidth*u,th=im.naturalHeight*u;for(let yy=Math.floor(y/th)*th;yy<y+h;yy+=th)for(let xx=Math.floor(x/tw)*tw;xx<x+w;xx+=tw)g.drawImage(im,xx,yy,tw+0.02,th+0.02)}
function renderVillageBgV(){const k=2,c=mk(VW*k,VH*k),g=c.getContext('2d');g.scale(k,k);const R=mulberry(11);g.imageSmoothingEnabled=false;
  const hasHall=thornwickHallOpen(),paths=villagePaths(),route=hasHall?[...ROADS,HALL_ROAD]:ROADS;
  vfill(g,'ground_grass',0,0,VW,VH);
  // broad light and shade so the grass does not read as a grid
  for(let i=0;i<34;i++){const x=R()*VW,y=R()*VH,r=120+R()*220,gr=g.createRadialGradient(x,y,0,x,y,r),d=R()<0.55;gr.addColorStop(0,d?'rgba(10,30,10,0.16)':'rgba(200,220,120,0.07)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  const onRoad=(x,y,m)=>{if(Math.hypot(x-SQUARE.x,y-SQUARE.y)<SQUARE.r+m)return true;for(const p of paths)if(x>p[0]-m&&x<p[0]+p[2]+m&&y>p[1]-m&&y<p[1]+p[3]+m)return true;for(const b of BUILD)if(x>b.x-20&&x<b.x+b.w+20&&y>b.y-40&&y<b.by+10)return true;return false};
  for(let i=0,n=0;i<300&&n<26;i++){const x=120+R()*(VW-240),y=130+R()*(VH-230);if(onRoad(x,y,40))continue;n++;const s=34+R()*22;g.drawImage(VIMG.decal_flowers,x-s/2,y-s/2,s,s)}
  // soft-edged layers: a texture cut out by a blurred mask
  const layer=(tex,u,shape,blur)=>{const lc=mk(VW*k,VH*k),lg=lc.getContext('2d');lg.scale(k,k);lg.imageSmoothingEnabled=false;vfill(lg,tex,0,0,VW,VH,u);
    const mc=mk(VW*k,VH*k),mg=mc.getContext('2d');mg.scale(k,k);if('filter' in mg)mg.filter=`blur(${blur*k}px)`;shape(mg);
    lg.setTransform(1,0,0,1,0,0);lg.globalCompositeOperation='destination-in';lg.drawImage(mc,0,0);g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(lc,0,0);g.restore()};
  const roads=(mg,wd,col)=>{mg.strokeStyle=col;mg.lineWidth=wd;mg.lineCap='round';mg.lineJoin='round';for(const r of route){mg.beginPath();mg.moveTo(r[0][0],r[0][1]);for(const q of r.slice(1))mg.lineTo(q[0],q[1]);mg.stroke()}};
  // a faint worn rim, then the dirt road, then the cobbled square
  {const mc=mk(VW*k,VH*k),mg=mc.getContext('2d');mg.scale(k,k);if('filter' in mg)mg.filter=`blur(${8*k}px)`;roads(mg,ROAD_W+16,'rgba(40,34,18,0.35)');mg.fillStyle='rgba(40,34,18,0.35)';mg.beginPath();mg.arc(SQUARE.x,SQUARE.y,SQUARE.r+14,0,TAU);mg.fill();g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(mc,0,0);g.restore()}
  layer('ground_dirt',0.5,mg=>{roads(mg,ROAD_W,'#000');mg.fillStyle='#000';mg.beginPath();mg.arc(SQUARE.x,SQUARE.y,SQUARE.r+10,0,TAU);mg.fill()},5);
  if(hasHall){
    g.fillStyle='rgba(50,42,29,.45)';hallFoundation(g,5);g.fill();
  }
  layer('ground_cobble',0.45,mg=>{
    mg.fillStyle='#000';mg.beginPath();mg.arc(SQUARE.x,SQUARE.y,SQUARE.r-6,0,TAU);mg.fill();
    mg.fillRect(NORTH_GATE.cx-75,NORTH_GATE.base-20,150,112);
    if(hasHall){hallFoundation(mg);mg.fill();}
  },3);
  // dark ground beyond the north wall
  const ng=g.createLinearGradient(0,0,0,70);ng.addColorStop(0,'#141018');ng.addColorStop(1,'rgba(20,16,24,0)');g.fillStyle=ng;g.fillRect(0,0,VW,70);
  return c}
function renderVillageBg(){if(VIL_OK())return renderVillageBgV();if(TILES_OK)return renderVillageBgT();
  const k=2,c=mk(VW*k,VH*k),g=c.getContext('2d');g.scale(k,k);const R=mulberry(11);
  g.fillStyle='#4d6b3a';g.fillRect(0,0,VW,VH);
  for(let i=0;i<5000;i++){g.fillStyle=R()<0.5?'#557541':'#45613a';g.fillRect(R()*VW,R()*VH,2+R()*3,2+R()*3)}
  for(let i=0;i<60;i++){g.fillStyle='#3f5a32';g.beginPath();g.ellipse(R()*VW,R()*VH,40+R()*80,20+R()*40,R()*3,0,TAU);g.fill()}
  // paths
  g.fillStyle='#8a7556';for(const p of villagePaths()){g.beginPath();g.roundRect?g.roundRect(p[0],p[1],p[2],p[3],18):g.rect(p[0],p[1],p[2],p[3]);g.fill()}
  g.beginPath();g.arc(800,860,140,0,TAU);g.fill();
  g.fillStyle='#9a8462';for(let i=0;i<1600;i++){const x=R()*VW,y=R()*VH;if(onPath(x,y)){g.fillRect(x,y,3+R()*4,2+R()*2)}}
  // cobbles in plaza
  for(let r=30;r<135;r+=16)for(let a=0;a<TAU;a+=10/r){const x=800+Math.cos(a)*r,y=860+Math.sin(a)*r;g.fillStyle=R()<0.5?'#7d6a4e':'#958060';g.beginPath();g.ellipse(x,y,6,4,a,0,TAU);g.fill()}
  if(thornwickHallOpen()){g.fillStyle='#716c64';hallFoundation(g);g.fill();}
  // flowers
  const fc=['#e8d070','#e08aa0','#c0c8f0','#f0f0e0'];for(let i=0;i<500;i++){const x=R()*VW,y=R()*VH;if(onPath(x,y))continue;g.fillStyle=fc[Math.floor(R()*4)];g.fillRect(x,y,3,3)}
  // village wall at top
  g.fillStyle='#5f5a56';g.fillRect(0,0,VW,62);g.fillStyle='#77716b';for(let x=0;x<VW;x+=40){g.fillRect(x,0,30,14)}
  g.fillStyle='#4a4542';for(let y=18;y<60;y+=12)for(let x=(y/12%2)*15;x<VW;x+=30)g.fillRect(x,y,28,10);
  // fields near bottom-left
  g.fillStyle='#6a5a3a';for(let i=0;i<6;i++)g.fillRect(520+i*34,1000,22,110);
  g.fillStyle='#8aa050';for(let i=0;i<6;i++)for(let j=0;j<9;j++)g.fillRect(526+i*34,1006+j*12,10,6);
  return c;
}
function onPath(x,y){if(Math.hypot(x-800,y-860)<140)return true;for(const p of villagePaths())if(x>p[0]+4&&x<p[0]+p[2]-4&&y>p[1]+4&&y<p[1]+p[3]-4)return true;return false}
function drawBuildingOld(b){
  const {x,y,w,h}=b;
  shadow(x+w/2+8,y+h,w/2+16,14,0.35);
  // front wall
  const fh=Math.min(70,h*0.42);cx.fillStyle=b.wall;cx.fillRect(x,y+h-fh,w,fh);
  cx.fillStyle='rgba(0,0,0,0.12)';for(let i=0;i<w;i+=22)cx.fillRect(x+i,y+h-fh,2,fh);
  cx.fillStyle='rgba(0,0,0,0.25)';cx.fillRect(x,y+h-fh,w,4);
  // roof
  const ry=y-24,rh=h-fh+24;cx.fillStyle=b.roof;cx.beginPath();cx.moveTo(x-12,y+h-fh+6);cx.lineTo(x-4,ry);cx.lineTo(x+w+4,ry);cx.lineTo(x+w+12,y+h-fh+6);cx.closePath();cx.fill();
  cx.fillStyle='rgba(255,255,255,0.07)';for(let i=0;i<rh;i+=12)cx.fillRect(x-6,ry+i,w+12,3);
  cx.fillStyle='rgba(0,0,0,0.25)';cx.fillRect(x-4,ry,w+8,6);
  // chimney / spire
  if(b.id==='chapel'){cx.fillStyle='#4b4258';cx.beginPath();cx.moveTo(x+w/2-18,ry+10);cx.lineTo(x+w/2,ry-60);cx.lineTo(x+w/2+18,ry+10);cx.fill();cx.fillStyle='#e8a33d';cx.fillRect(x+w/2-2,ry-78,4,20);cx.fillRect(x+w/2-8,ry-72,16,4)}
  else{cx.fillStyle='#5a4a40';cx.fillRect(x+w*0.75,ry-22,20,34);if(b.id==='forge'||b.id==='tavern'||b.id==='home'){const t=G.time;for(let i=0;i<3;i++){const p=((t*0.5+i/3)%1);cx.fillStyle=`rgba(180,170,160,${0.35*(1-p)})`;cx.beginPath();cx.arc(x+w*0.75+10+Math.sin(t+i)*6,ry-26-p*50,6+p*10,0,TAU);cx.fill()}}}
  // windows
  const wy=y+h-fh+18;const glowCol=b.id==='forge'?'#ff9a3a':'#f0c060';
  for(const wx of[x+28,x+w-58]){cx.fillStyle='#2a1e18';cx.fillRect(wx,wy,30,24);cx.fillStyle=glowCol;cx.globalAlpha=0.75+Math.sin(G.time*3+wx)*0.08;cx.fillRect(wx+3,wy+3,24,18);cx.globalAlpha=1;cx.fillStyle='#2a1e18';cx.fillRect(wx+14,wy,2,24);cx.fillRect(wx,wy+11,30,2)}
  // door
  const dx=x+w/2;cx.fillStyle='#3a2418';rr(dx-18,y+h-46,36,46,[14,14,0,0]);cx.fill();cx.fillStyle='#5a3a22';rr(dx-14,y+h-42,28,42,[11,11,0,0]);cx.fill();
  cx.fillStyle='#c9a25a';cx.fillRect(dx+7,y+h-22,3,3);
  // sign
  const sx=dx+30,sy=y+h-fh-6;cx.fillStyle='#4a3020';cx.fillRect(sx,sy,3,16);cx.fillRect(sx,sy,24,3);cx.fillStyle='#d8c098';rr(sx+4,sy+5,24,20,3);cx.fill();
  icon(b.icon,sx+16,sy+15,7);
  // name label when near
  if(P&&Math.hypot(P.x-dx,P.y-(y+h))<160){label(b.name,dx,y-34)}
}
function icon(k,x,y,s){cx.save();cx.translate(x,y);cx.fillStyle='#3a2418';cx.strokeStyle='#3a2418';cx.lineWidth=2;
  if(k==='anvil'){cx.fillRect(-s,-s*0.4,s*2,s*0.6);cx.fillRect(-s*0.4,0,s*0.8,s*0.7)}
  else if(k==='flask'){cx.beginPath();cx.arc(0,s*0.2,s*0.7,0,TAU);cx.fill();cx.fillRect(-s*0.25,-s,s*0.5,s*0.8)}
  else if(k==='mug'){cx.fillRect(-s*0.6,-s*0.6,s*1.1,s*1.3);cx.beginPath();cx.arc(s*0.6,0,s*0.4,-1.5,1.5);cx.stroke()}
  else if(k==='sun'){cx.beginPath();cx.arc(0,0,s*0.45,0,TAU);cx.fill();for(let a=0;a<TAU;a+=TAU/8){cx.beginPath();cx.moveTo(Math.cos(a)*s*0.6,Math.sin(a)*s*0.6);cx.lineTo(Math.cos(a)*s,Math.sin(a)*s);cx.stroke()}}
  else if(k==='house'){cx.beginPath();cx.moveTo(-s,0);cx.lineTo(0,-s);cx.lineTo(s,0);cx.fill();cx.fillRect(-s*0.7,0,s*1.4,s*0.8)}
  cx.restore()}
function label(t,x,y,col='#eadfc6',plain){if(cx!==mainCx){G.labels.push([t,x,y,col,plain]);return}cx.textAlign='center';if(plain){cx.font=`500 13px ${FONT_P}`;cx.lineWidth=3;cx.strokeStyle='rgba(10,8,13,0.8)';cx.strokeText(t,x,y);cx.fillStyle=col;cx.fillText(t,x,y);return}cx.font=`500 15px ${FONT_P}`;const w=cx.measureText(t).width+14;cx.fillStyle='rgba(22,18,28,0.85)';cx.fillRect(Math.round(x-w/2),Math.round(y-12),Math.round(w),22);cx.strokeStyle='rgba(107,90,62,0.9)';cx.lineWidth=2;cx.strokeRect(Math.round(x-w/2)+1,Math.round(y-12)+1,Math.round(w)-2,20);cx.fillStyle=col;cx.fillText(t,x,y+4)}

function drawChapel(b){const x=b.cx,y=b.by;
  vspr('chimney',x,y-163,58);
  // roof slates, timber front, arched stone door, two lit windows
  const sm=cx.imageSmoothingEnabled;cx.imageSmoothingEnabled=false;
  cx.drawImage(VIMG.roof,x-125,y-195,250,98);cx.drawImage(VIMG.timber_wall,x-115,y-105,230,105);cx.imageSmoothingEnabled=sm;
  cx.fillStyle='rgba(0,0,0,0.28)';cx.fillRect(x-115,y-105,230,6);
  vspr('window',x-72,y-44,38);vspr('window',x+72,y-44,38);vspr('door',x,y+1,66);
  // gilded sun on the bell tower
  const sy=y-262;cx.fillStyle='#e8a33d';cx.fillRect(x-2,sy,4,18);cx.beginPath();cx.arc(x,sy,7,0,TAU);cx.fill();cx.fillStyle='#ffd27a';cx.beginPath();cx.arc(x,sy,3.5,0,TAU);cx.fill()}
function drawBuilding(b){
  if(!VIMG[b.spr]?.naturalWidth)return drawBuildingOld({...b,wall:'#8f7a5c',roof:'#4c4657'});
  const H=vh(b.spr,b.bw);shadow(b.cx+6,b.by-2,b.bw*0.5,13,0.35);
  // Opaque interior behind the forge's generated open bay, rather than grass.
  if(b.entryBackdrop){const[x0,y0,x1,y1]=b.entryBackdrop,[sw,sh]=VDIM[b.spr];cx.fillStyle='#1b151e';cx.fillRect(b.cx-b.bw/2+x0/sw*b.bw,b.by+3-H+y0/sh*H,(x1-x0)/sw*b.bw,(y1-y0)/sh*H)}
  vspr(b.spr,b.cx,b.by+3,b.bw,b.flip);
  if(b.smoke){const t=G.time,sx=b.cx+(b.flip?0.5-b.smoke:b.smoke-0.5)*b.bw,sy=b.by+3-H+(b.smokeY??0.04)*H;for(let i=0;i<3;i++){const p=((t*0.5+i/3)%1);cx.fillStyle=`rgba(180,170,160,${0.35*(1-p)})`;cx.beginPath();cx.arc(sx+Math.sin(t+i)*6,sy-p*50,6+p*10,0,TAU);cx.fill()}}
  if(b.fire){glow(b.cx+(b.fire[0]-0.5)*b.bw,b.by+3-H+b.fire[1]*H,30,'#ff8a3a',0.30+Math.sin(G.time*7)*0.05)}
  if(P&&Math.hypot(P.x-b.dx,P.y-b.by)<170)label(b.name,b.cx,b.by-H-12)}
function drawWell(){shadow(808,878,40,12);cx.fillStyle='#6d6a66';cx.beginPath();cx.ellipse(800,865,32,16,0,0,TAU);cx.fill();cx.fillStyle='#55524e';cx.fillRect(-32+800,850,64,16);
  cx.fillStyle='#1b2a3a';cx.beginPath();cx.ellipse(800,851,24,10,0,0,TAU);cx.fill();cx.fillStyle='#4a3424';cx.fillRect(772,810,5,42);cx.fillRect(823,810,5,42);cx.fillStyle='#6a3b2c';cx.beginPath();cx.moveTo(764,814);cx.lineTo(800,792);cx.lineTo(836,814);cx.fill()}
function villageWall(left,right){const im=VIMG.gate,g=NORTH_GATE;if(right<=left)return;
  const scale=g.width/VDIM.gate[0],sheetLeft=g.cx-g.width/2,sheetTop=g.base-(VDIM.gate[1]-2)*scale;
  const sx=right<=g.cx?6:264,sw=right<=g.cx?52:50,sy=79,sh=79,step=sw*scale,top=sheetTop+sy*scale,origin=sheetLeft+sx*scale;
  cx.save();cx.imageSmoothingEnabled=false;cx.beginPath();cx.rect(left,top,right-left,g.base-top);cx.clip();
  // Continue each actual gate wing at its original pixel scale and tile phase.
  // This shares the blocks, moss, mortar and foundation with the gatehouse.
  cx.fillStyle='#140f16';cx.fillRect(left,top+12*scale,right-left,g.base-top-12*scale);
  for(let x=origin+Math.floor((left-origin)/step)*step;x<right;x+=step)cx.drawImage(im,sx,sy,sw,sh,x,top,step,sh*scale);
  cx.restore();
}
function drawGate(){if(!VIL_OK()||!VIMG.gate?.naturalWidth)return drawGateOld();
  const g=NORTH_GATE;
  villageWall(0,g.cx);villageWall(g.cx,VW);
  // Omit the wings' outer cutout outlines; their stonework is continued above.
  const scale=g.width/VDIM.gate[0];cx.save();cx.imageSmoothingEnabled=false;
  cx.drawImage(VIMG.gate,50,0,220,160,g.cx-g.width/2+50*scale,g.base-158*scale,220*scale,160*scale);cx.restore();
  if(P&&P.y>210&&P.y<300)label('North Gate',g.cx,g.base+22)}
function drawGateOld(){const x=800;cx.fillStyle='#4a4542';cx.fillRect(x-90,0,40,80);cx.fillRect(x+50,0,40,80);cx.fillStyle='#6a645e';cx.fillRect(x-94,-6,48,14);cx.fillRect(x+46,-6,48,14);
  cx.fillStyle='#2a1e18';cx.fillRect(x-50,0,100,62);cx.strokeStyle='#5a4a3a';cx.lineWidth=4;for(let i=-40;i<=40;i+=16){cx.beginPath();cx.moveTo(x+i,0);cx.lineTo(x+i,60);cx.stroke()}
  cx.beginPath();cx.moveTo(x-50,30);cx.lineTo(x+50,30);cx.stroke();
  // spire silhouette beyond
  glow(x,10,60,'#8a4aa8',0.25);
  if(P&&P.y<300)label('North Gate: the road to Mournhold Spire',x,104);
}
function barrel(x,y){shadow(x,y+2,12,5);cx.fillStyle='#6a4a2a';rr(x-11,y-22,22,24,5);cx.fill();cx.fillStyle='#3a2a1a';cx.fillRect(x-11,y-17,22,2);cx.fillRect(x-11,y-6,22,2);cx.fillStyle='#7d5a36';cx.beginPath();cx.ellipse(x,y-22,10,4,0,0,TAU);cx.fill()}
function lamp(x,y){shadow(x,y+1,6,3);cx.fillStyle='#2a2422';cx.fillRect(x-2,y-46,4,46);cx.fillStyle='#3a3230';cx.fillRect(x-7,y-56,14,12);cx.fillStyle='#ffd27a';cx.fillRect(x-4,y-53,8,7)}

/* ============================== NPC dialog ============================== */
function talkMaud(){
  if(!SAVE.metMaud){SAVE.metMaud=true;save();
    dialog('Elder Maud','You’re up'+(SAVE.heroName?', '+SAVE.heroName:'')+'. Good. The Spire of Mournhold woke the same night you did, and every dusk its curse crawls a little closer to Thornwick.',[
      {label:'What do I do about it?',fn:()=>dialog('Elder Maud','Go out the north gate. Captain Hale will see you off. Fight down through the Spire’s halls. At the end of each depth stands an old bastion with a Heartstone. Hold it while the horde comes, and the curse can’t reach us.',[
        {label:'And if I fall?',fn:()=>dialog('Elder Maud','Then the Spire spits you back out at our gate, as it does all its guests. Keep whatever crowns and iron shards you carried. Brannoc turns shards into steel, Mira sells draughts, and Sister Ilse knows things I don’t.',[{label:'I’ll be ready.'}])}])},
      {label:'Later, Elder.'}]);return}
  const lines=SAVE.wins>0?[`You broke the Hollow King ${SAVE.wins} time${SAVE.wins>1?'s':''}, and still he climbs back onto his throne. The curse grows bolder each time. So should you.`,'Each victory deepens the curse. Curse tier '+SAVE.curse+' now. The foes hit harder, but they carry more crowns.']
   :['The deeper halls hold worse things than ghouls. Watch for the big brutes. When they lower their heads, roll aside.','A Heartstone is old magic. Let the horde touch it too often and it cracks. Ballistas help, if you can raise them.','Iron shards come from the strong ones: brutes, elites, and the masters of each bastion.','Roll through an attack and it can’t touch you. Your grandfather taught me that, and he never once got hit by a broom.'];
  dialog('Elder Maud',choice(lines),[{label:'Tell me about the Spire again.',fn:()=>{SAVE.metMaud=false;talkMaud()}},{label:'Farewell.'}]);
}
function loadout(){const p=[];p.push(`${SAVE.potions} draught${SAVE.potions===1?'':'s'}`);if(SAVE.ward)p.push('a Ward Charm');if(SAVE.whet)p.push('a whetted blade');if(SAVE.stew)p.push('a belly of stew');if(SAVE.dawn)p.push('the Dawn Prayer');if(typeof SUPPLIES!=='undefined')p.push(...SUPPLIES.packed());return p.join(', ')}
function talkHale(){
  dialog('Captain Hale',`The road to the Spire is open, if you’re set on it. You carry ${loadout()}. ${SWORDS[SAVE.sword]} in hand, ${ARMORS[SAVE.armor]} on your back.`,[
    {label:'Set out for Mournhold Spire',fn:startRun},
    {label:'What waits out there?',fn:()=>dialog('Captain Hale','Three depths. Three halls in each, then a bastion to hold. Clear a hall and the old gods offer a blessing. They last until you leave the Spire, so choose ones that work together.',[{label:'Set out now',fn:startRun},{label:'Not yet.'}])},
    {label:'Not yet.'}]);
}
function talkPell(){dialog('Pell the Shepherd',choice(['Lost two sheep to the fog last week. Came back with glowing eyes. I don’t keep them in the barn anymore.','Mira’s draughts taste like boiled boots, but they’ll stitch a wound shut faster than prayer.','If you see a wisp, swing early. They’re quick, but they’re made of nearly nothing.','The Drowsy Wyvern does a stew that’ll keep you on your feet a while longer. Old Tobin swears by it.']),[{label:'Thanks, Pell.'}])}
function talkWren(){dialog('Wren',choice(['Are you going to the Spire again? Bring me back a skeleton finger! A small one.','I can run faster than the chickens. Not the brown one, though.','Captain Hale says I can be a knight when I’m taller than the well.','Brannoc let me hold a hammer once. It was SO heavy.']),[{label:'Ha. Off you go.'}])}

/* ============================== interiors ============================== */
const IW=720,IH=500;
const INTERIORS={
  forge:{name:"Brannoc's Forge",floor:'stone',wall:'#4a4440',npc:{name:'Brannoc',x:360,y:150,look:{body:'#5a4a3e',skin:'#b07a58',hairStyle:'bald',hair:'#3a2418',beard:'#4a2a18',apron:'#3a2a20',arm:'#b07a58'},talk:talkSmith},
    counter:[305,182,110,30],furn:[['anvil',200,320],['forge',580,96],['rack',110,110],['barrel',640,400],['barrel',612,420],['crate',90,400]]},
  store:{name:"Mira's Sundries",floor:'wood',wall:'#6a5040',npc:{name:'Mira',x:360,y:150,look:{body:'#3a6a6a',skin:'#e0b898',hair:'#8a3a2a',hairStyle:'long',trim:'#e8a33d',apron:'#c8b890'},talk:talkStore},
    counter:[305,182,110,30],furn:[['shelf',110,96],['shelf',560,96],['crate',100,390],['crate',130,420],['barrel',620,400],['rug',360,360]]},
  tavern:{name:'The Drowsy Wyvern',floor:'wood',wall:'#5a4030',npc:{name:'Old Tobin',x:200,y:150,look:{body:'#7a5a3a',skin:'#d8a880',hairStyle:'bald',hair:'#aaa',beard:'#ccc',apron:'#d8d0c0'},talk:talkTavern},
    counter:[150,182,110,30],furn:[['hearth',580,96],['table',470,290],['table',590,390],['table',410,410],['barrel',120,110],['rug',300,380]],
    extra:{name:'Gorm the Drunk',x:530,y:290,look:{body:'#6a5a7a',skin:'#d0a080',hair:'#5a4a3a',hat:'#4a3a2a'},talk:talkGorm}},
  chapel:{name:'Chapel of First Light',floor:'tile',wall:'#6a6470',npc:{name:'Sister Ilse',x:360,y:140,look:{body:'#e8e0d0',skin:'#e8c8a8',hairStyle:'hood',hair:'#5a5068',trim:'#e8a33d'},talk:talkChapel},
    counter:[300,170,120,30],furn:[['window',360,40],['pew',220,280],['pew',500,280],['pew',220,360],['pew',500,360],['candles',230,160],['candles',490,160]]},
  home:{name:'Your Cottage',floor:'wood',wall:'#6a5a44',furn:[['bed',120,150],['hearth',560,96],['chest',380,120],['relic_table',560,330],['rug',360,330],['crate',100,410]]},
};
function buildInterior(id){
  const d=INTERIORS[id];const sc={type:'interior',id,w:IW,h:IH,combat:false,walls:[],circles:[],props:[],inter:[],zones:[],npcs:[],label:d.name,data:d};
  sc.walls.push({x:-40,y:-40,w:IW+80,h:130},{x:-40,y:0,w:76,h:IH},{x:IW-36,y:0,w:76,h:IH},{x:-40,y:IH-36,w:360,h:80},{x:400,y:IH-36,w:360,h:80},{x:300,y:IH+10,w:120,h:40});
  sc.zones.push({x:320,y:IH-24,w:80,h:40,kind:'exit'});
  if(d.counter){const[c0,c1,c2,c3]=d.counter;sc.walls.push({x:c0,y:c1,w:c2,h:c3});sc.props.push({y:c1+c3,draw:()=>counter(c0,c1,c2,c3,id==='chapel')})}
  for(const f of d.furn){addFurn(sc,f)}
  for(const n of[d.npc,d.extra]){if(!n)continue;const npc=mkNpc(Object.assign({},n));sc.npcs.push(npc);sc.inter.push({npc,label:'Talk',name:n.name,fn:n.talk,range:95})}
  if(id==='home'){sc.inter.push({x:120,y:200,label:'Rest',name:'Your bed',fn:restBed,range:70});sc.inter.push({x:380,y:140,label:'Open',name:'Trophy chest',fn:trophies,range:60})}
  sc.bg=renderInteriorBg(d);
  return sc;
}
function addFurn(sc,[k,x,y]){
  const solid=k==='relic_table'?[96,34]:(GAME_ART.furniture?.naturalWidth?{anvil:[40,22],forge:[86,10],rack:[54,10],barrel:[28,16],crate:[32,18],shelf:[72,10],table:[62,26],hearth:[88,10],pew:[92,20],candles:[18,10],bed:[58,64],chest:[40,22]}:{anvil:[40,22],forge:[120,10],rack:[70,10],barrel:[22,12],crate:[30,18],shelf:[110,10],table:[70,30],hearth:[110,10],pew:[150,20],candles:[20,10],bed:[90,90],chest:[44,22]})[k];
  if(solid)sc.walls.push({x:x-solid[0]/2,y:y-solid[1]/2,w:solid[0],h:solid[1]});
  const under=k==='rug'||k==='window';
  sc.props.push({y:under?-999:y+(solid?solid[1]/2:0),draw:()=>furn(k,x,y)});
  sc.props[sc.props.length-1].decor={kind:k,x,y,wall:solid?sc.walls[sc.walls.length-1]:null};
}
function renderInteriorBg(d){if(INT_OK)return renderInteriorSeamless(d);if(TILES_OK)return renderInteriorBgT(d);const k=2,c=mk(IW*k,IH*k),g=c.getContext('2d');g.scale(k,k);const R=mulberry(d.name.length*31);
  g.fillStyle='#0e0b10';g.fillRect(0,0,IW,IH);
  if(d.floor==='wood'){for(let y=90;y<IH;y+=22){g.fillStyle=(y/22)%2?'#6a4a30':'#5e4229';g.fillRect(36,y,IW-72,22);g.fillStyle='rgba(0,0,0,0.25)';g.fillRect(36,y,IW-72,2);for(let x=36+R()*80;x<IW-36;x+=80+R()*90)g.fillRect(x,y,2,22)}}
  else if(d.floor==='tile'){for(let y=90;y<IH;y+=32)for(let x=36;x<IW-36;x+=32){g.fillStyle=((x+y)/32)%2?'#8a8290':'#7a7280';g.fillRect(x,y,32,32);g.fillStyle='rgba(0,0,0,0.2)';g.fillRect(x,y,32,1);g.fillRect(x,y,1,32)}
    g.fillStyle='#6a2a3a';g.fillRect(330,190,60,IH-190)}
  else{for(let y=90;y<IH;y+=30)for(let x=36;x<IW-36;x+=36){g.fillStyle=`hsl(25,8%,${24+R()*8}%)`;g.fillRect(x+1,y+1,34,28)}}
  // back wall
  g.fillStyle=d.wall;g.fillRect(36,0,IW-72,90);g.fillStyle='rgba(0,0,0,0.2)';for(let y=8;y<90;y+=16)for(let x=36+((y/16)%2)*20;x<IW-36;x+=40)g.fillRect(x,y,38,2);
  g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(36,84,IW-72,8);
  // side walls
  g.fillStyle='#2a2028';g.fillRect(0,0,36,IH);g.fillRect(IW-36,0,36,IH);g.fillRect(0,IH-36,320,36);g.fillRect(400,IH-36,320,36);
  g.fillStyle='#3a3038';g.fillRect(30,0,6,IH-30);g.fillRect(IW-36,0,6,IH-30);
  // exit mat
  g.fillStyle='#8a3a2a';g.fillRect(325,IH-40,70,34);g.fillStyle='#c9a25a';g.fillRect(329,IH-36,62,2);g.fillRect(329,IH-12,62,2);
  return c}
function counter(x,y,w,h,altar=false){shadow(x+w/2,y+h+2,w/2+6,8,0.3);if(artCell(GAME_ART.furniture,altar?3:0,altar?3:0,96,96,x+w/2,y+h,altar?1.15:110/96))return;cx.fillStyle='#5a3a22';cx.fillRect(x,y,w,h);cx.fillStyle='#7a5432';cx.fillRect(x,y-8,w,10);cx.fillStyle='rgba(0,0,0,0.2)';cx.fillRect(x,y+h-4,w,4)}
function furn(k,x,y){
  if(k==='relic_table'){if(artCell(GAME_ART.relic_table,0,0,96,96,x,y+12,1.25))return;k='table'}   // drawn large: it is the cottage's centrepiece
  const ai={anvil:1,forge:2,rack:3,shelf:4,table:5,hearth:6,pew:7,candles:8,window:9,bed:10,chest:11,rug:12,barrel:13,crate:14,altar:15}[k];
  if(ai!==undefined&&GAME_ART.furniture?.naturalWidth){const w={anvil:56,forge:100,rack:64,shelf:88,table:74,hearth:100,pew:105,candles:28,window:55,bed:72,chest:48,rug:150,barrel:34,crate:38,altar:112}[k];artCell(GAME_ART.furniture,ai%4,Math.floor(ai/4),96,96,x,y+(k==='bed'?35:k==='rug'?24:k==='window'?35:12),w/96);return}
  switch(k){
  case'anvil':shadow(x,y+10,26,7);cx.fillStyle='#3a3a40';cx.fillRect(x-10,y-6,20,16);cx.fillStyle='#5a5a62';cx.beginPath();cx.moveTo(x-24,y-16);cx.lineTo(x+20,y-16);cx.lineTo(x+30,y-10);cx.lineTo(x-24,y-6);cx.fill();break;
  case'forge':cx.fillStyle='#3a3230';cx.fillRect(x-60,y-60,120,70);cx.fillStyle='#1a1010';cx.fillRect(x-40,y-30,80,36);const fl=0.7+Math.sin(G.time*9)*0.15;cx.fillStyle=`rgba(255,${120+fl*60|0},40,${fl})`;cx.fillRect(x-36,y-14,72,18);glow(x,y-6,110,'#ff8a2a',0.35*fl);break;
  case'rack':cx.fillStyle='#4a3020';cx.fillRect(x-35,y-40,70,6);cx.fillRect(x-35,y-6,70,6);for(let i=-25;i<=25;i+=16)drawSword(x+i,y,-Math.PI/2,40);break;
  case'barrel':barrel(x,y+6);break;
  case'crate':shadow(x,y+10,18,5);cx.fillStyle='#7a5a36';cx.fillRect(x-15,y-18,30,28);cx.strokeStyle='#4a3420';cx.lineWidth=2;cx.strokeRect(x-15,y-18,30,28);cx.beginPath();cx.moveTo(x-15,y-18);cx.lineTo(x+15,y+10);cx.stroke();break;
  case'shelf':cx.fillStyle='#4a3020';cx.fillRect(x-55,y-70,110,76);cx.fillStyle='#2a1a10';for(let r=0;r<3;r++){cx.fillRect(x-50,y-64+r*24,100,18);for(let i=0;i<6;i++){cx.fillStyle=['#b8423a','#3a6ab8','#7d9a5c','#e8a33d','#9a6ac8','#d8c8a0'][(i+r*2)%6];cx.fillRect(x-46+i*16,y-58+r*24,8,12)}cx.fillStyle='#2a1a10'}break;
  case'table':shadow(x,y+18,40,9);cx.fillStyle='#6a4628';cx.beginPath();cx.ellipse(x,y,36,18,0,0,TAU);cx.fill();cx.fillStyle='#7d5634';cx.beginPath();cx.ellipse(x,y-3,34,15,0,0,TAU);cx.fill();cx.fillStyle='#d8c8a0';cx.fillRect(x-8,y-10,7,9);cx.fillStyle='#c9a25a';cx.fillRect(x+6,y-8,8,7);break;
  case'hearth':cx.fillStyle='#5a524e';cx.fillRect(x-55,y-60,110,70);cx.fillStyle='#1a1010';cx.fillRect(x-36,y-30,72,36);const f2=0.7+Math.sin(G.time*7+1)*0.15;cx.fillStyle=`rgba(255,${130+f2*60|0},50,${f2})`;cx.beginPath();cx.ellipse(x,y,26,10*f2+4,0,Math.PI,TAU);cx.fill();glow(x,y-10,120,'#ff9a3a',0.3*f2);break;
  case'pew':shadow(x,y+12,78,6);cx.fillStyle='#5a3a22';cx.fillRect(x-75,y-14,150,8);cx.fillStyle='#4a2e1a';cx.fillRect(x-75,y-6,150,14);break;
  case'candles':for(let i=0;i<3;i++){const cxp=x-8+i*8,h=10+i%2*6;cx.fillStyle='#e8e0d0';cx.fillRect(cxp-2,y-h,4,h);cx.fillStyle='#ffd27a';cx.beginPath();cx.ellipse(cxp,y-h-3,2,4+Math.sin(G.time*10+i),0,0,TAU);cx.fill()}glow(x,y-14,70,'#ffcf70',0.35);break;
  case'window':cx.fillStyle='#2a2440';rr(x-34,y-34,68,76,[34,34,0,0]);cx.fill();const cols=['#b8423a','#3a6ab8','#e8a33d','#7d9a5c'];for(let i=0;i<4;i++){cx.fillStyle=cols[i];cx.globalAlpha=0.8;cx.fillRect(x-28+(i%2)*30,y-14+(i>>1)*28,26,24)}cx.globalAlpha=1;glow(x,y+20,140,'#ffe0a0',0.15);break;
  case'bed':shadow(x,y+46,50,10);cx.fillStyle='#5a3a22';cx.fillRect(x-45,y-45,90,92);cx.fillStyle='#b8423a';cx.fillRect(x-40,y-20,80,62);cx.fillStyle='#e8e0d0';cx.fillRect(x-36,y-40,72,20);break;
  case'chest':shadow(x,y+12,24,6);cx.fillStyle='#6a4628';cx.fillRect(x-22,y-14,44,26);cx.fillStyle='#8a5e34';cx.fillRect(x-22,y-20,44,10);cx.fillStyle='#c9a25a';cx.fillRect(x-22,y-12,44,3);cx.fillRect(x-3,y-14,6,8);break;
  case'rug':cx.fillStyle='#6a2a2a';cx.beginPath();cx.ellipse(x,y,110,50,0,0,TAU);cx.fill();cx.strokeStyle='#c9a25a';cx.lineWidth=3;cx.beginPath();cx.ellipse(x,y,96,40,0,0,TAU);cx.stroke();break;
  }}

/* ---- shop dialogs ---- */
function goldStr(){return `You have ${SAVE.gold} crowns and ${SAVE.shards} iron shard${SAVE.shards===1?'':'s'}.`}
function canPay(g,s=0){return SAVE.gold>=g&&SAVE.shards>=s}
function pay(g,s=0){SAVE.gold-=g;SAVE.shards-=s;save();sfx('buy')}
function talkSmith(){
  const opts=[];
  const sw=SAVE.sword,ar=SAVE.armor;
  if(sw<5){const c=upCost(sw);opts.push({label:`Reforge blade into ${SWORDS[sw+1]} (+5 damage)`,cost:`${c.gold}c${c.shards?' · '+c.shards+' shards':''}`,disabled:!canPay(c.gold,c.shards),
    fn:()=>confirmForge(`Reforge your blade into ${SWORDS[sw+1]}`,c,()=>{SAVE.sword++;save();sfx('anvil');talkSmith2(`There. ${SWORDS[SAVE.sword]}. Mind the edge, it bites.`)})})}
  else opts.push({label:'Your blade is Dawnbreaker. Nothing left to forge.',disabled:true});
  if(ar<5){const c=upCost(ar);opts.push({label:`Rework armor into ${ARMORS[ar+1]} (+25 health, +4% guard)`,cost:`${c.gold}c${c.shards?' · '+c.shards+' shards':''}`,disabled:!canPay(c.gold,c.shards),
    fn:()=>confirmForge(`Rework your armor into ${ARMORS[ar+1]}`,c,()=>{SAVE.armor++;save();sfx('anvil');talkSmith2(`${ARMORS[SAVE.armor]}. Heavier, but it’ll turn a claw.`)})})}
  else opts.push({label:'Your armor is the Aegis. Nothing left to forge.',disabled:true});
  opts.push({label:'Where do I find iron shards?',fn:()=>talkSmith2('Brutes and elites carry them. The masters of the bastions drop a fistful. Bring me shards and crowns, and I’ll do the rest.')});
  opts.push({label:'Leave the forge'});
  dialog('Brannoc',`${SWORDS[sw]} and ${ARMORS[ar]}. Hm. ${sw+ar<2?'You’ll want better than that down there.':'Decent steel.'} ${goldStr()}`,opts,'Blacksmith');
}
function talkSmith2(t){dialog('Brannoc',t,[{label:'Show me the forge again',fn:talkSmith},{label:'Leave the forge'}],'Blacksmith')}
// reforging costs a lot and can't be undone, so Brannoc asks first; "Not now" comes first so a quick Enter never pays
function confirmForge(what,c,done){const cost=`${c.gold} crowns${c.shards?` and ${c.shards} iron shard${c.shards>1?'s':''}`:''}`;
  dialog('Brannoc',`${what} for ${cost}? There’s no taking it back once the hammer falls.`,[
    {label:'Not now',cancel:true,fn:talkSmith},
    {label:'Yes, reforge it',cost:`${c.gold}c${c.shards?' · '+c.shards+' shards':''}`,disabled:!canPay(c.gold,c.shards),fn:()=>{if(!canPay(c.gold,c.shards))return talkSmith();pay(c.gold,c.shards);done()}}],'Blacksmith')}
function talkStore(){
  const opts=[
    {label:`Healing Draught (you carry ${SAVE.potions}/${SAVE.potCap})`,cost:'25c',disabled:!canPay(25)||SAVE.potions>=SAVE.potCap,fn:()=>{pay(25);SAVE.potions++;save();talkStore()}},
    {label:SAVE.ward?'Ward Charm (you carry one)':'Ward Charm: rise again once if you fall',cost:'120c',disabled:!canPay(120)||SAVE.ward>0,fn:()=>{pay(120);SAVE.ward=1;save();talkStore()}},
    {label:SAVE.whet?'Whetstone (blade already whetted)':'Whetstone: +25% damage for your next run',cost:'50c',disabled:!canPay(50)||SAVE.whet,fn:()=>{pay(50);SAVE.whet=true;save();talkStore()}},
    ...(typeof SUPPLIES!=='undefined'?SUPPLIES.options():[]),
    {label:'Leave the shop'}];
  dialog('Mira',`Draughts, charms, a whetstone or two. Everything you need to come home in one piece. ${goldStr()}`,opts,'Merchant');
}
function talkTavern(){
  dialog('Old Tobin','Sit, sit. Fire’s warm and the stew’s warmer. '+goldStr(),[
    {label:SAVE.stew?'Hearty Stew (already full)':'Hearty Stew: +25 max health for your next run',cost:'30c',disabled:!canPay(30)||SAVE.stew,fn:()=>{pay(30);SAVE.stew=true;save();dialog('Old Tobin','Eat it all, now. Every last turnip.',[{label:'Thanks, Tobin.'}],'Innkeeper')}},
    ...(window.FARM_KITCHEN?[window.FARM_KITCHEN()]:[]),
    {label:'Heard any rumors?',fn:()=>dialog('Old Tobin',choice(['They say the Hexmother was a healer once, here in Thornwick. Folk don’t like to talk about it.','A ballista beside the Heartstone fires on its own. Old dwarven work. Raise one when you can.','The Hollow King has no face under that crown. Gorm swears he saw it. Gorm swears a lot of things.','Brutes charge in a straight line. They don’t turn well. Step aside and hit them while they’re dizzy.','Archers loose when you stand still. Keep moving.']),[{label:'Another rumor',fn:talkTavern},{label:'Leave the tavern'}],'Innkeeper')},
    {label:'Leave the tavern'}],'Innkeeper');
}
function talkGorm(){dialog('Gorm the Drunk',choice(['I fought in the Spire once. Twice. Maybe never. Buy me a drink and I’ll remember.','The trick with ghouls... hic... is to hit them before they hit you.','Moonblade! Get the Moonblade blessing. Shoots a little moon. Lovely.']),[{label:'Leave Gorm to his ale.'}])}
function talkChapel(){
  const cc={gold:100,shards:3};
  const witness=typeof AUREL_CAMPAIGN==='undefined'?null:AUREL_CAMPAIGN.witnessOption('ilse');
  dialog('Sister Ilse','The light remembers everyone who walks into the dark. '+goldStr(),[
    ...(witness?[witness]:[]),
    {label:SAVE.potCap>=6?'Vigil Candle (all candles lit)':`Light a Vigil Candle: carry +1 draught (now ${SAVE.potCap})`,cost:`${cc.gold}c · ${cc.shards} shards`,disabled:SAVE.potCap>=6||!canPay(cc.gold,cc.shards),fn:()=>{pay(cc.gold,cc.shards);SAVE.potCap++;SAVE.candles++;save();dialog('Sister Ilse','The flame takes. You’ll find your satchel a little roomier.',[{label:'Thank you, Sister.'}],'Keeper of the Chapel')}},
    {label:SAVE.dawn?'Dawn Prayer (already blessed)':'Dawn Prayer: choose a blessing before your next run',cost:'70c',disabled:!canPay(70)||SAVE.dawn,fn:()=>{pay(70);SAVE.dawn=true;save();dialog('Sister Ilse','When you reach the Spire’s door, the light will offer you a gift. Choose well.',[{label:'Thank you, Sister.'}],'Keeper of the Chapel')}},
    {label:'Tell me about the Spire.',fn:()=>dialog('Sister Ilse','It was a lighthouse for pilgrims, long ago. Then a king climbed it and refused to come down, even after he died. His grief became the curse. The Heartstones were our answer.',[{label:'Leave the chapel'}],'Keeper of the Chapel')},
    {label:'Leave the chapel'}],'Keeper of the Chapel');
}
function restBed(){save();dialog('Your bed','You rest a while. Your progress is saved.',[{label:'Get up'},{label:'Erase all progress…',fn:()=>dialog('Your bed','Erase all progress and start over in Thornwick? This can’t be undone.',[{label:'Yes, erase everything',fn:()=>{SAVE=Object.assign({},DEF_SAVE);save();banner('A fresh start','Progress erased');}},{label:'No, keep my progress'}])}])}
function trophies(){dialog('Trophy chest',`Expeditions: ${SAVE.runs}. Victories over the Hollow King: ${SAVE.wins}. Deepest depth reached: ${SAVE.bestAct?'Act '+ROMAN[SAVE.bestAct]:'none yet'}. Foes slain: ${SAVE.kills}. Curse tier: ${SAVE.curse}.`,[{label:'Close the chest'}])}

/* ============================== scene enter ============================== */
function enterVillage(at){
  if(!VILLAGE)VILLAGE=buildVillage();G.scene=VILLAGE;clearWorld();
  let x=285,y=1140;
  if(at==='gate'){x=800;y=150}else if(at&&INTERIORS[at]){const b=BUILD.find(b=>b.id===at);x=b.dx;y=b.by+36}
  if(!P)newPlayer(x,y);P.x=x;P.y=y;P.face=Math.PI/2;P.vx=P.vy=0;P.dead=false;P.dodgeT=0;P.atkT=0;P.skillT=0;
  G.scene.lock=true;G.cam.x=x;G.cam.y=y;snapCamera();
}
// put the camera on the player at once, kept inside the scene's edges (the same limits update() applies every frame),
// so an arrival seen while the game is paused (a fade, a dialogue) never shows the empty space past the map
function cameraBounds(sc,x,y){
  const vw=W/S,vh=H/S,strict=(sc.type==='reed'&&(sc.map?.design||sc.map?.interior)||sc.type==='astra'),pad=strict?2:0;
  return {x:sc.w<=vw+2*pad?sc.w/2:clamp(x,vw/2+pad,sc.w-vw/2-pad),
    y:sc.h<=vh+2*pad?sc.h/2:clamp(y,vh/2+(strict?pad:-60),sc.h-vh/2-pad)};
}
function snapCamera(){const sc=G.scene;if(!sc||!P)return;viewScale(sc);Object.assign(G.cam,cameraBounds(sc,P.x,P.y-14))}

function enterInterior(id){G.scene=buildInterior(id);clearWorld();P.x=IW/2;P.y=IH-70;P.face=-Math.PI/2;G.scene.lock=true;sfx('door')}
function clearWorld(){enemies=[];projs=[];parts=[];texts=[];picks=[];hazards=[];turrets=[];HS=null}

/* ============================== runs ============================== */
function startRun(){
  transition(()=>{
    RUN={act:1,room:0,gold:0,shards:0,kills:0,bc:{},list:[],whet:SAVE.whet,stew:SAVE.stew,t:0};
    RUN.villageContract=VILLAGE_CONTRACTS.ticket('spire');
    if(typeof SUPPLIES!=='undefined')SUPPLIES.begin();
    SAVE.whet=false;SAVE.stew=false;SAVE.runs++;save();
    newPlayer(0,0);computeStats();P.hp=P.maxHp;
    enterRoom();
    if(SAVE.dawn){const dawnRun=RUN;RUN.pendingDawn=true;SAVE.dawn=false;save();setTimeout(()=>{if(RUN!==dawnRun||!RUN.pendingDawn)return;RUN.pendingDawn=false;offerBlessing('The Dawn Prayer answers','Sister Ilse’s blessing travels with you.')},500)}
  });
}
function addBlessing(id){RUN.bc[id]=(RUN.bc[id]||0)+1;RUN.list.push(id);computeStats();if(id==='iron')healP(30);banner(BL[id].name,BL[id].desc,1.8)}
function blessChoices(n=3){const pool=BLESS.filter(b=>!b.max||(RUN.bc[b.id]||0)<b.max);return shuffle(pool.slice()).slice(0,n)}
function offerBlessing(title,sub,after){const ch=blessChoices();
  pickScreen(title,sub,ch.map(b=>({name:b.name,desc:b.desc,ico:b.ico,col:b.col,note:RUN.bc[b.id]?`You have ${RUN.bc[b.id]}. This adds another.`:'',fn:()=>{addBlessing(b.id);after&&after()}})))}
function healP(n){if(!P)return;const h=Math.min(n,P.maxHp-P.hp);P.hp+=h;if(h>=1)ftext(P.x,P.y-40,'+'+Math.round(h),'#8ae07a',16)}

function baseCombatScene(w,h,type){
  const a=ACTS[RUN.act];return{type,w,h,combat:true,enteredAt:G.time,walls:[],circles:[],props:[],inter:[],zones:[],npcs:[],act:a,torches:[]};
}
function enterRoom(){
  const w=960,h=720,sc=baseCombatScene(w,h,'room');const a=sc.act;
  sc.label=`Act ${ROMAN[RUN.act]}: ${a.name}, hall ${RUN.room+1} of 3`;
  sc.walls.push({x:-60,y:-60,w:w+120,h:120},{x:-60,y:h-40,w:w+120,h:100},{x:-60,y:0,w:100,h:h},{x:w-40,y:0,w:100,h:h});
  // top wall: gap with door blocker; walls drawn in bg
  sc.door={x:w/2-50,y:0,w:100,h:60,open:false};sc.walls.push(sc.door);sc.walls.push({x:sc.door.x,y:0,w:22,h:60},{x:sc.door.x+sc.door.w-22,y:0,w:22,h:60});
  sc.walls[0]={x:-60,y:-60,w:w/2+10,h:120};sc.walls.push({x:w/2+50,y:-60,w:w/2+10,h:120},{x:w/2-60,y:-80,w:120,h:40});
  sc.zones.push({x:w/2-46,y:-30,w:92,h:52,kind:'next'});
  // pillars
  const n=ri(3,6),pillars=[];
  for(let i=0;i<60&&pillars.length<n;i++){const big=Math.random()<0.3;const pw=big?130:46,ph=big?34:24;const x=rnd(110,w-110-pw),y=rnd(140,h-180-ph);
    if(Math.abs(x+pw/2-w/2)<90)continue;if(pillars.some(p=>Math.abs(p.x-x)<pw+90&&Math.abs(p.y-y)<ph+90))continue;pillars.push({x,y,w:pw,h:ph})}
  for(const p of pillars){sc.walls.push(p);sc.props.push({y:p.y+p.h,draw:()=>pillar(p,a)})}
  sc.torches=[[150,40],[w/2-110,40],[w/2+110,40],[w-150,40]];
  sc.bg=renderDungeonBg(w,h,a,true);
  // spawns
  const elite=RUN.room===2;const count=5+RUN.act*3+RUN.room*2+SAVE.curse;
  sc.queue=encounterMix(a.pool,count).map(type=>({type}));
  if(elite){sc.queue.push({type:a.elite,elite:true});if(RUN.act>1)sc.queue.push({type:choice(a.pool),elite:true})}
  sc.spawnT=0.6;sc.cleared=false;sc.clearT=0;
  G.scene=sc;clearWorld();P.x=w/2;P.y=h-90;P.face=-Math.PI/2;G.cam.x=P.x;G.cam.y=P.y;
  banner(RUN.room===0?`Act ${ROMAN[RUN.act]}`:`Hall ${RUN.room+1}`,RUN.room===0?a.name:(elite?'An elite guards this hall':'Clear the hall'),1.8);
  sfx('door');
}
function enterSiege(){
  const w=1000,h=860,sc=baseCombatScene(w,h,'siege');const a=sc.act;
  sc.label=`Act ${ROMAN[RUN.act]}: the Bastion`;
  sc.walls.push({x:-60,y:-60,w:w/2+10,h:120},{x:w/2+50,y:-60,w:w/2+10,h:120},{x:w/2-60,y:-80,w:120,h:40},{x:-60,y:h-90,w:w+120,h:150},{x:-60,y:0,w:100,h:h},{x:w-40,y:0,w:100,h:h});
  sc.door={x:w/2-50,y:0,w:100,h:60,open:false};sc.walls.push(sc.door);sc.walls.push({x:sc.door.x,y:0,w:22,h:60},{x:sc.door.x+sc.door.w-22,y:0,w:22,h:60});
  sc.zones.push({x:w/2-46,y:-30,w:92,h:52,kind:'next'});
  const bars=[{x:230,y:440,w:130,h:28},{x:640,y:440,w:130,h:28},{x:435,y:300,w:130,h:28}];
  for(const b of bars){sc.walls.push(b);sc.props.push({y:b.y+b.h,draw:()=>barricade(b)})}
  HS=null;const hsMax=380+RUN.act*120;
  sc.hs={x:w/2,y:690,r:34,hp:hsMax,maxHp:hsMax,flash:0};sc.circles.push(sc.hs);
  sc.props.push({y:sc.hs.y+10,draw:drawHeartstone});
  sc.slots=[{x:330,y:650},{x:670,y:650},{x:500,y:560}];
  sc.torches=[[150,40],[w-150,40]];
  sc.bg=renderDungeonBg(w,h,a,false);
  sc.wave=0;sc.waveT=2.5;sc.queue=[];sc.spawnT=0;sc.waveActive=false;sc.cleared=false;
  G.scene=sc;clearWorld();HS=sc.hs;P.x=w/2;P.y=600;P.face=-Math.PI/2;G.cam.x=P.x;G.cam.y=P.y;
  banner('The Bastion','Guard the Heartstone through three waves',2.6);sfx('wave');
}
function encounterMix(pool,count){
  const available=[...new Set(pool)],pack=[];
  while(available.length&&pack.length<Math.min(3,count)){
    const i=Math.floor(Math.random()*available.length);
    pack.push(available.splice(i,1)[0]);
  }
  while(pack.length<count)pack.push(choice(pool));
  return pack;
}
function startWave(){const sc=G.scene,a=sc.act;sc.wave++;sc.waveActive=true;
  const n=7+RUN.act*5+sc.wave*3+SAVE.curse*2;
  sc.queue=encounterMix(a.pool,n).map(type=>({type,elite:Math.random()<0.04*RUN.act}));
  if(sc.wave===3){sc.queue.splice(Math.floor(n/3),0,{type:a.boss});}
  sc.spawnT=0.5;
  banner(`Wave ${sc.wave} of 3`,sc.wave===3?`${EDEF[a.boss].name} comes for the Heartstone`:'They’re coming',2);sfx('wave');
}
function siegeChoices(){const sc=G.scene;const opts=[];
  opts.push({name:'Mend the Heartstone',desc:'Restore 45% of the Heartstone’s strength.',ico:'◈',col:'#68d8b6',fn:()=>{sc.hs.hp=Math.min(sc.hs.maxHp,sc.hs.hp+sc.hs.maxHp*0.45);nextWaveSoon()}});
  const free=sc.slots.filter(s=>!s.used);
  if(free.length)opts.push({name:'Raise a Ballista',desc:'A bolt thrower that fires on the nearest foe.',ico:'➶',col:'#c9a25a',note:`${free.length} spot${free.length>1?'s':''} left`,fn:()=>{const s=free[0];s.used=true;turrets.push({x:s.x,y:s.y,cd:0,ang:-Math.PI/2});burst(s.x,s.y,'#c9a25a',16);nextWaveSoon()}});
  else opts.push({name:'Fortify',desc:'Heartstone gains 30% more maximum strength.',ico:'▣',col:'#c9a25a',fn:()=>{sc.hs.maxHp*=1.3;sc.hs.hp+=sc.hs.maxHp*0.23;nextWaveSoon()}});
  const b=blessChoices(1)[0];
  opts.push({name:b.name,desc:b.desc,ico:b.ico,col:b.col,note:'Blessing',fn:()=>{addBlessing(b.id);nextWaveSoon()}});
  pickScreen(`Wave ${sc.wave} held`,'Prepare the Bastion',opts);
}
function nextWaveSoon(){G.scene.waveT=2.2}
function actComplete(){const sc=G.scene;sc.cleared=true;
  const g=Math.round((40+RUN.act*30)*P.st.goldMult);RUN.gold+=g;RUN.shards+=2;
  SAVE.bestAct=Math.max(SAVE.bestAct,RUN.act);
  if(RUN.act>=3){setTimeout(()=>endRun(true,'The Hollow King falls, and the curse retreats into the Spire.'),1800);banner('Victory','The Spire falls silent',3);sfx('win');return}
  healP(P.maxHp*0.3);
  sc.door.open=true;sc.walls=sc.walls.filter(w=>w!==sc.door);
  banner('The Bastion holds',`+${g} crowns, +2 iron shards. The way down is open.`,3);sfx('win');
}
function endRun(victory,why){
  if(!RUN)return;
  SAVE.gold+=RUN.gold;SAVE.shards+=RUN.shards;SAVE.kills+=RUN.kills;SAVE.bestAct=Math.max(SAVE.bestAct,RUN.act-(victory?0:0));
  if(victory){SAVE.wins++;SAVE.curse++}
  save();
  const r=RUN;RUN=null;
  const contractReady=VILLAGE_CONTRACTS.result(r.villageContract,{act:r.act,kills:r.kills,victory});
  G.modal=true;$('summary').hidden=false;$('sumTitle').textContent=victory?'Victory':'You fell';
  if(why&&why.startsWith('You retreated'))$('sumTitle').textContent='Retreat';
  $('sumWhy').textContent=why;
  const mins=Math.floor(r.t/60),secs=Math.floor(r.t%60);
  const rows=[['Depth reached',`Act ${ROMAN[Math.min(3,r.act)]}`],['Foes slain',r.kills],['Crowns carried home',r.gold],['Iron shards',r.shards],['Blessings taken',r.list.length],['Time',`${mins}:${String(secs).padStart(2,'0')}`]];
  if(victory)rows.push(['Curse deepens to tier',SAVE.curse]);
  if(contractReady)rows.push(['Village contract','Ready to claim in Thornwick']);
  $('sumTable').innerHTML='';for(const[k,v]of rows){const tr=document.createElement('tr');tr.innerHTML='<td></td><td></td>';tr.children[0].textContent=k;tr.children[1].textContent=v;$('sumTable').appendChild(tr)}
  sfx(victory?'win':'lose');
  setTimeout(()=>$('sumBtn').focus({preventScroll:true}),50);
}
$('sumBtn').addEventListener('click',()=>{$('summary').hidden=true;G.modal=false;clearKeys();transition(()=>{newPlayer(0,0);enterVillage('gate')})});

function renderDungeonBg(w,h,a,isRoom){if(TILES_OK)return renderDungeonBgT(w,h,a,isRoom);const k=2,c=mk(w*k,h*k),g=c.getContext('2d');g.scale(k,k);
  g.fillStyle=a.grout;g.fillRect(0,0,w,h);
  const T=48;for(let y=0;y<h;y+=T)for(let x=0;x<w;x+=T){g.fillStyle=Math.random()<0.5?a.fa:a.fb;g.fillRect(x+2,y+2,T-4,T-4);
    if(Math.random()<0.12){g.strokeStyle='rgba(0,0,0,0.35)';g.lineWidth=1.5;g.beginPath();g.moveTo(x+rnd(T),y+rnd(T));g.lineTo(x+rnd(T),y+rnd(T));g.lineTo(x+rnd(T),y+rnd(T));g.stroke()}
    if(Math.random()<0.05){g.fillStyle='rgba(0,0,0,0.25)';g.beginPath();g.arc(x+T/2,y+T/2,rnd(6,14),0,TAU);g.fill()}}
  for(let i=0;i<w*h/90;i++){g.fillStyle=Math.random()<0.5?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.12)';g.fillRect(Math.floor(rnd(w)/2)*2,Math.floor(rnd(h)/2)*2,2,2)}
  // runes circle in center
  g.strokeStyle=a.glow;g.globalAlpha=0.12;g.lineWidth=3;g.beginPath();g.arc(w/2,h/2,isRoom?150:110,0,TAU);g.stroke();g.beginPath();g.arc(w/2,h/2,isRoom?120:80,0,TAU);g.stroke();g.globalAlpha=1;
  // bones/debris
  for(let i=0;i<30;i++){g.fillStyle='rgba(220,210,190,0.25)';g.fillRect(rnd(60,w-60),rnd(80,h-60),rnd(6,14),3)}
  // walls
  g.fillStyle=a.wall;g.fillRect(0,0,w,60);g.fillRect(0,0,40,h);g.fillRect(w-40,0,40,h);
  if(isRoom)g.fillRect(0,h-40,w,40);else{g.fillRect(0,h-90,w,90)}
  g.fillStyle=a.wallTop;for(let y=6;y<56;y+=14)for(let x=((y/14|0)%2)*20;x<w;x+=40)g.fillRect(x+1,y,37,11);
  g.fillStyle='rgba(0,0,0,0.4)';g.fillRect(0,56,w,8);g.fillRect(36,0,6,h);g.fillRect(w-42,0,6,h);
  if(!isRoom){g.fillStyle=a.wallTop;for(let x=0;x<w;x+=50)g.fillRect(x,h-96,32,16)}
  // door gap dark
  g.fillStyle='#08060a';g.fillRect(w/2-40,0,80,60);
  return c}
function pillar(p,a){shadow(p.x+p.w/2,p.y+p.h,p.w/2+6,8,0.4);if(p.w<=60&&artCell(GAME_ART.props_dungeon,0,0,64,80,p.x+p.w/2,p.y+p.h,p.w/39))return;const top=26;
  if(!FLOORS_OK){cx.fillStyle=a.wall;cx.fillRect(p.x,p.y-top,p.w,p.h+top);cx.fillStyle=a.wallTop;cx.fillRect(p.x,p.y-top,p.w,p.h);
    cx.fillStyle='rgba(0,0,0,0.25)';for(let i=8;i<p.w;i+=20)cx.fillRect(p.x+i,p.y-top+4,2,p.h-8);cx.fillStyle='rgba(255,255,255,0.08)';cx.fillRect(p.x,p.y-top,p.w,3);return}
  if(!p._c||p._a!==a){const k=2,W=p.w+4,H=p.h+top+4,c=mk(W*k,H*k),g=c.getContext('2d');g.scale(k,k);g.translate(2,2);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';const row=actRow(a);
    // front face: wall bricks; top face: capstone texture
    fillCell(g,row,faceCell(row),0,p.h,p.w,top,0.42,p.h-12);g.fillStyle='rgba(0,0,0,0.28)';g.fillRect(0,p.h,p.w,top);
    fillCell(g,row,2,0,0,p.w,p.h,0.45);
    const lg=g.createLinearGradient(0,0,0,p.h);lg.addColorStop(0,'rgba(255,255,255,0.10)');lg.addColorStop(1,'rgba(0,0,0,0.12)');g.fillStyle=lg;g.fillRect(0,0,p.w,p.h);
    g.fillStyle='rgba(255,255,255,0.18)';g.fillRect(0,0,p.w,2);g.fillStyle='rgba(0,0,0,0.5)';g.fillRect(0,p.h-2,p.w,3);
    g.strokeStyle='rgba(8,6,10,0.9)';g.lineWidth=2;g.strokeRect(0,0,p.w,p.h+top);
    p._c=c;p._a=a}
  const sm=cx.imageSmoothingEnabled;cx.imageSmoothingEnabled=true;cx.drawImage(p._c,p.x-2,p.y-top-2,p.w+4,p.h+top+4);cx.imageSmoothingEnabled=sm}
function barricade(b){shadow(b.x+b.w/2,b.y+b.h,b.w/2+4,6);if(GAME_ART.props_dungeon?.naturalWidth){cx.save();cx.beginPath();cx.rect(b.x,b.y-65,b.w,b.h+70);cx.clip();for(let x=b.x+20;x<b.x+b.w+20;x+=40)artCell(GAME_ART.props_dungeon,2,0,64,80,x,b.y+b.h,0.8);cx.restore();return}cx.fillStyle='#5a4028';cx.fillRect(b.x,b.y-10,b.w,b.h+10);cx.fillStyle='#7a5636';for(let x=b.x;x<b.x+b.w;x+=14)cx.fillRect(x+2,b.y-16,10,b.h+12);
  cx.strokeStyle='#3a2a1a';cx.lineWidth=3;cx.beginPath();cx.moveTo(b.x,b.y);cx.lineTo(b.x+b.w,b.y+b.h-6);cx.stroke()}
function drawHeartstone(){const s=G.scene.hs;if(!s)return;const t=G.time,f=s.hp/s.maxHp;
  if(GAME_ART.heartstone?.naturalWidth){shadow(s.x,s.y+14,42,12,0.35);artCell(s.flash>0&&GAME_ART_WHITE.heartstone?GAME_ART_WHITE.heartstone:GAME_ART.heartstone,f>0.3?0:1,0,96,112,s.x,s.y+18,0.9);return}
  shadow(s.x,s.y+14,46,14,0.4);cx.fillStyle='#4a4450';cx.beginPath();cx.ellipse(s.x,s.y+6,44,16,0,0,TAU);cx.fill();cx.fillStyle='#5e5866';cx.beginPath();cx.ellipse(s.x,s.y+2,38,13,0,0,TAU);cx.fill();
  glow(s.x,s.y-30,90,f>0.3?'#68d8b6':'#ff6a5a',0.35+Math.sin(t*3)*0.08);
  const by=s.y-30+Math.sin(t*2)*4;cx.fillStyle=s.flash>0?'#ffffff':(f>0.3?'#68d8b6':'#ff8a7a');cx.beginPath();cx.moveTo(s.x,by-34);cx.lineTo(s.x+18,by);cx.lineTo(s.x,by+26);cx.lineTo(s.x-18,by);cx.closePath();cx.fill();
  cx.fillStyle='rgba(255,255,255,0.4)';cx.beginPath();cx.moveTo(s.x,by-34);cx.lineTo(s.x+6,by);cx.lineTo(s.x,by+26);cx.closePath();cx.fill();
  if(f<0.6){cx.strokeStyle='#1a1a20';cx.lineWidth=2;cx.beginPath();cx.moveTo(s.x-6,by-16);cx.lineTo(s.x+3,by-2);cx.lineTo(s.x-4,by+12);cx.stroke()}
}

/* ============================== enemies ============================== */
function spawnEnemy(type,x,y,opt={}){const d=EDEF[type],m=diff();
  const e={type,x,y,r:d.r,hp:d.hp*m.hp,spd:d.spd*(1+SAVE.curse*0.04),dmg:d.dmg*m.dmg,gold:d.gold,state:'spawn',t:0.8,cd:rnd(0.6,1.6),kx:0,ky:0,flash:0,burn:0,burnT:0,face:Math.PI/2,
    elite:!!opt.elite,boss:!!d.boss,anim:rnd(10),id:++EID,side:Math.random()<0.5?-1:1,aggro:0,mi:0};
  {const L=SAVE.level||1;e.xpRatio=levelFoeScale('hp',L,LEVEL_FOE_XP)/levelFoeScale('hp',L)}   // XP on the old growth (equipment.js)
  if(e.elite){e.hp*=2.4;e.r*=1.25;e.dmg*=1.3;e.gold*=4}
  if(e.boss){e.name=d.name;e.moves=d.moves;e.cd=2;e.t=1.4}
  e.windTotal=e.t;e.maxHp=e.hp;enemies.push(e);return e}
function spawnPos(){const sc=G.scene;for(let i=0;i<40;i++){let x,y;
    if(sc.type==='siege'){const s=Math.random();if(s<0.6){x=rnd(80,sc.w-80);y=rnd(80,150)}else{x=Math.random()<0.5?rnd(60,120):rnd(sc.w-120,sc.w-60);y=rnd(90,420)}}
    else{x=rnd(70,sc.w-70);y=rnd(90,sc.h-80)}
    if(pointInWalls(x,y)||pointInWalls(x-16,y)||pointInWalls(x+16,y))continue;if(Math.hypot(x-P.x,y-P.y)<240)continue;return{x,y}}
  return{x:sc.w/2,y:120}}
function enemyTarget(e){if(G.scene.type==='siege'&&HS&&HS.hp>0){const dp=dist(e,P);if(dp<(e.boss?260:170)||e.aggro>0)return P;return HS}return P}
function hitTarget(e,T,dmg){if(T===P)hurtPlayer(dmg,e);else hurtHS(dmg)}
function hurtHS(d){if(!HS)return;d=typeof SUPPLIES!=='undefined'?SUPPLIES.heartstone(d):d;HS.hp-=d;HS.flash=0.1;ftext(HS.x,HS.y-60,Math.round(d),'#ff8a7a',14);if(HS.hp<=0&&RUN){HS.hp=0;burst(HS.x,HS.y-30,'#68d8b6',40,300,4,0.9);shake(14);sfx('slam');const why='The Heartstone shattered and the horde poured through.';setTimeout(()=>endRun(false,why),1200);G.scene.lost=true}}
function step(e,nx,ny,spd,dt){e.x+=nx*spd*dt;e.y+=ny*spd*dt;e.moving=true}
function updateEnemy(e,dt){
  e.anim+=dt;e.flash-=dt;e.aggro-=dt;e.moving=false;
  if(e.burn>0){e.burn-=dt;e.burnT-=dt;if(e.burnT<=0){e.burnT=0.45;part(e.x,e.y-e.r,{vy:-60,col:'#ff8a3a',size:3,life:0.4});hurtEnemy(e,2+P.st.dmg*0.12*P.st.burn,0,0,true);if(e.dead)return}}
  if(!e.boss){e.x+=e.kx*dt;e.y+=e.ky*dt}const kd=Math.max(0,1-dt*9);e.kx*=kd;e.ky*=kd;
  if(e.state==='spawn'){e.t-=dt;if(e.t<=0)e.state=e.boss?'move':'move';collideRects(e,G.scene.walls);return}
  const T=enemyTarget(e),dx=T.x-e.x,dy=T.y-e.y,d=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx),reach=e.r+(T.r||13);
  if(e.boss){updateBoss(e,T,d,ang,dt);}else switch(e.type){
  case'ghoul':
    if(e.state==='move'){e.face=ang;e.cd-=dt;if(d>reach+12)step(e,dx/d,dy/d,e.spd,dt);if(e.hw)step(e,-dy/d*e.side,dx/d*e.side,e.spd*0.8,dt);if(d<reach+20&&e.cd<=0)WARN.startWind(e,'wind',0.4)}
    else if(e.state==='wind'){e.t-=dt;if(e.t<=0){e.state='rec';e.t=0.5;e.cd=0.9;e.kx+=Math.cos(e.face)*240;e.ky+=Math.sin(e.face)*240;if(d<reach+36&&Math.abs(angDiff(e.face,ang))<1.3)hitTarget(e,T,e.dmg)}}
    else{e.t-=dt;if(e.t<=0)e.state='move'}break;
  case'wisp':
    if(e.state==='move'){const a=ang+Math.sin(e.anim*5)*0.8;e.face=a;step(e,Math.cos(a),Math.sin(a),e.spd,dt);if(d<reach+3){hitTarget(e,T,e.dmg);if(T===HS){killEnemy(e,true);return}e.state='rec';e.t=0.8;e.kx=-dx/d*320;e.ky=-dy/d*320}}
    else{e.t-=dt;step(e,-Math.cos(e.face)*0.3,-Math.sin(e.face)*0.3,e.spd,dt);if(e.t<=0)e.state='move'}break;
  case'ossuary_archer':case'archer':
    if(e.state==='move'){e.face=ang;e.cd-=dt;if(d>300)step(e,dx/d,dy/d,e.spd,dt);else if(d<170)step(e,-dx/d,-dy/d,e.spd,dt);else step(e,-dy/d*e.side,dx/d*e.side,e.spd*0.6,dt);
      if(e.hw)e.side*=-1;if(e.cd<=0&&d<460)WARN.startWind(e,'wind',0.6)}
    else if(e.state==='wind'){e.face=ang;e.t-=dt;if(e.t<=0){e.state='move';e.cd=rnd(1.8,2.6);projs.push({x:e.x+Math.cos(ang)*14,y:e.y-14+Math.sin(ang)*14,vx:Math.cos(ang)*340,vy:Math.sin(ang)*340,r:5,dmg:e.dmg,from:'e',life:2,kind:'arrow'});sfx('shoot')}}
    break;
  case'underroad_watcher':case'brute':
    if(e.state==='move'){e.face=ang;e.cd-=dt;step(e,dx/d,dy/d,e.spd,dt);if(e.hw)step(e,-dy/d*e.side,dx/d*e.side,e.spd,dt);if(d<270&&e.cd<=0){WARN.startWind(e,'wind',0.75);e.ca=ang}}
    else if(e.state==='wind'){e.t-=dt;if(e.t>0.22)e.ca=ang;e.face=e.ca;if(e.t<=0){e.state='charge';e.t=0.55;e.done=false}}
    else if(e.state==='charge'){e.t-=dt;step(e,Math.cos(e.ca),Math.sin(e.ca),430,dt);if(Math.random()<0.5)part(e.x,e.y,{vx:rnd(-30,30),vy:rnd(-30,30),col:'rgba(160,150,140,0.6)',size:5,life:0.4});
      if(!e.done&&d<reach+8){e.done=true;hitTarget(e,T,e.dmg);if(T===P){P.vx+=Math.cos(e.ca)*400;P.vy+=Math.sin(e.ca)*400}}
      if(e.hw&&e.t<0.5||e.t<=0){e.state='rec';e.t=e.hw?1.3:0.9;e.cd=2.2;if(e.hw){shake(4);burst(e.x,e.y,'#aaa',8)}}}
    else{e.t-=dt;if(e.t<=0)e.state='move'}break;
  case'hexer':
    if(e.state==='move'){e.face=ang;e.cd-=dt;if(d>320)step(e,dx/d,dy/d,e.spd,dt);else if(d<190)step(e,-dx/d,-dy/d,e.spd,dt);else step(e,-dy/d*e.side,dx/d*e.side,e.spd*0.5,dt);if(e.hw)e.side*=-1;
      if(e.cd<=0&&d<480)WARN.startWind(e,'wind',0.7)}
    else if(e.state==='wind'){e.face=ang;e.t-=dt;if(e.t<=0){e.state='move';e.cd=rnd(2.6,3.4);for(const o of[-0.32,0,0.32])projs.push({x:e.x,y:e.y-16,vx:Math.cos(ang+o)*175,vy:Math.sin(ang+o)*175,r:8,dmg:e.dmg,from:'e',life:4,kind:'orb',col:'#c07ae0'});sfx('orb')}}
    break;
  }
  collideRects(e,G.scene.walls);
  e.x=clamp(e.x,20,G.scene.w-20);e.y=clamp(e.y,20,G.scene.h-20);
}
function updateBoss(e,T,d,ang,dt){
  const a=RUN.act;
  switch(e.state){
  case'move':e.face=ang;e.cd-=dt;if(d>e.r+30)step(e,Math.cos(ang),Math.sin(ang),e.spd,dt);
    if(e.cd<=0){const mv=e.moves[e.mi++%e.moves.length];e.mv=mv;
      if(mv==='slam'){e.state='slamApproach';e.t=1.1}
      else if(mv==='ring')WARN.startWind(e,'ringWind',0.75);
      else if(mv==='volley'){WARN.startWind(e,'volleyWind',0.6);e.shots=2}
      else if(mv==='summon')WARN.startWind(e,'summonWind',0.8);
      else if(mv==='charge'){WARN.startWind(e,'chargeWind',0.7);e.charges=a>=2?3:2}}break;
  case'slamApproach':e.t-=dt;e.face=ang;if(d>e.r+20)step(e,Math.cos(ang),Math.sin(ang),e.spd*1.7,dt);if(e.t<=0||d<e.r+40)WARN.startWind(e,'slamWind',0.85);break;
  case'slamWind':e.t-=dt;if(e.t<=0){const R=125;sfx('slam');shake(10);for(let i=0;i<30;i++){const aa=rnd(TAU);part(e.x+Math.cos(aa)*rnd(R),e.y+Math.sin(aa)*rnd(R)*0.6,{vy:-rnd(40,120),col:'rgba(180,170,160,0.7)',size:6,life:0.6})}
      parts.push({x:e.x,y:e.y,type:'ring',r:R,life:0.35,max:0.35,col:'#fff'});
      if(Math.hypot(P.x-e.x,P.y-e.y)<R+P.r)hurtPlayer(e.dmg*1.6,e);if(HS&&Math.hypot(HS.x-e.x,HS.y-e.y)<R+HS.r)hurtHS(e.dmg*1.5);
      if(a>=3)fireRing(e,10,190,0);
      e.state='rec';e.t=0.9}break;
  case'ringWind':e.t-=dt;if(e.t<=0){fireRing(e,12+a*3,170+a*10,e.anim);if(a>=3)setTimeout(()=>{if(!e.dead)fireRing(e,12+a*3,150,e.anim+0.2)},350);e.state='rec';e.t=0.8}break;
  case'volleyWind':e.t-=dt;e.face=ang;if(e.t<=0){for(let i=-2;i<=2;i++)projs.push({x:e.x,y:e.y-20,vx:Math.cos(ang+i*0.18)*230,vy:Math.sin(ang+i*0.18)*230,r:9,dmg:e.dmg*0.8,from:'e',life:4,kind:'orb',bossFx:e.type,col:e.type==='hexmother'?'#c07ae0':'#ff6a5a'});sfx('orb');
      e.shots--;if(e.shots>0)WARN.startWind(e,'volleyWind',0.45);else{e.state='rec';e.t=0.6}}break;
  case'summonWind':e.t-=dt;if(e.t<=0){for(const {x,y} of WARN.summonPoints(e,G.scene,a))spawnEnemy(e.type==='hexmother'?choice(['wisp','hexer','wisp']):choice(['ghoul','ghoul','wisp']),x,y);
      burst(e.x,e.y,ACTS[a].glow,24,220);e.state='rec';e.t=0.7}break;
  case'chargeWind':e.t-=dt;if(e.t>0.2)e.ca=ang;e.face=e.ca;if(e.t<=0){e.state='charge';e.t=0.6;e.done=false}break;
  case'charge':e.t-=dt;step(e,Math.cos(e.ca),Math.sin(e.ca),540,dt);part(e.x,e.y,{vx:rnd(-40,40),vy:rnd(-40,40),col:'rgba(160,150,140,0.6)',size:7,life:0.4});
    if(!e.done&&d<e.r+(T.r||13)+10){e.done=true;hitTarget(e,T,e.dmg*1.3);if(T===P){P.vx+=Math.cos(e.ca)*500;P.vy+=Math.sin(e.ca)*500}}
    if(e.hw&&e.t<0.52||e.t<=0){if(e.hw){shake(6);sfx('slam')}e.charges--;if(e.charges>0)WARN.startWind(e,'chargeWind',0.45);else{e.state='rec';e.t=1.1}}break;
  default:e.t-=dt;if(e.t<=0){e.state='move';e.cd=1.6}
  }
  collideRects(e,G.scene.walls);e.x=clamp(e.x,30,G.scene.w-30);e.y=clamp(e.y,30,G.scene.h-30);
}
function fireRing(e,n,spd,off){for(let i=0;i<n;i++){const a=off+TAU*i/n;projs.push({x:e.x,y:e.y-20,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,r:8,dmg:e.dmg*0.7,from:'e',life:5,kind:'orb',bossFx:e.type,col:ACTS[RUN.act].glow})}sfx('orb')}
function hurtEnemy(e,dmg,ang,kb,quiet){if(e.dead)return false;
  if(typeof SUPPLIES!=='undefined')dmg=SUPPLIES.damage(e,dmg);
  let crit=false;if(!quiet&&Math.random()<P.st.crit){crit=true;dmg*=2}
  dmg=Math.max(1,Math.round(dmg));
  if(e.healthFloor!==undefined)dmg=Math.min(dmg,Math.max(0,Math.floor(e.hp-e.healthFloor)));
  e.hp-=dmg;e.flash=0.12;e.aggro=3;
  if(kb&&!e.boss){const res=e.type==='brute'||e.elite?0.4:1;e.kx+=Math.cos(ang)*kb*res;e.ky+=Math.sin(ang)*kb*res;if(e.state==='wind'&&e.type!=='brute'&&kb>200){e.state='rec';e.t=0.3}}
  ftext(e.x,e.y-e.r-18,crit?dmg+'!':dmg,crit?'#ffd23a':quiet?'#ff9a4a':'#fff',crit?20:quiet?12:15);
  if(!quiet){burst(e.x,e.y-e.r*0.8,e.type==='wisp'?'#bfe8ff':'#d84a4a',crit?10:6,crit?220:160,3,0.35);sfx(crit?'crit':'hit');if(crit){G.hitstop=Math.max(G.hitstop,0.06);shake(4)}
    if(P.st.lifesteal)healP(P.st.lifesteal);if(P.st.burn){e.burn=2.2;e.burnT=0.45}}
  if(e.hp<=0)killEnemy(e);return true}
function killEnemy(e,silent){if(e.dead)return;e.dead=true;
  if(!silent){RUN&&RUN.kills++;burst(e.x,e.y-e.r,e.boss?ACTS[RUN.act].glow:'#6a5a6a',e.boss?60:14,e.boss?380:180,e.boss?6:4,e.boss?1.2:0.55);sfx('die');
    const g=Math.round(e.gold*(RUN?P.st.goldMult:1));const coins=Math.min(14,Math.max(1,Math.round(g/2)));
    for(let i=0;i<coins;i++)picks.push({x:e.x,y:e.y,vx:rnd(-140,140),vy:rnd(-140,140),type:'gold',v:g/coins,t:0});
    const sh=e.boss?3:e.elite?(Math.random()<0.6?1:0):e.type==='brute'?(Math.random()<0.18?1:0):0;
    for(let i=0;i<sh;i++)picks.push({x:e.x,y:e.y,vx:rnd(-100,100),vy:rnd(-100,100),type:'shard',v:1,t:0});
    if(Math.random()<(e.elite?0.5:0.04))picks.push({x:e.x,y:e.y,vx:rnd(-80,80),vy:rnd(-80,80),type:'heal',v:15,t:0});
    if(e.boss){shake(16);G.hitstop=0.25;banner(`${e.name} is slain`,'',2);for(const o of enemies)if(!o.boss&&!o.dead){killEnemy(o,true);burst(o.x,o.y,'#888',8)}}}
}

/* ============================== player ============================== */
function nearestEnemy(x,y,maxD){let best=null,bd=maxD;for(const e of enemies){if(e.dead||e.state==='spawn')continue;const d=Math.hypot(e.x-x,e.y-y)-e.r;if(d<bd){bd=d;best=e}}return best}
function updatePlayer(dt){
  const st=P.st,sc=G.scene,combat=sc.combat,startX=P.x,startY=P.y;
  const wasActing=P.dodgeT>0||P.atkT>0||P.skillT>0;
  let mx=0,my=0;
  if(keys.KeyA||keys.ArrowLeft)mx-=1;if(keys.KeyD||keys.ArrowRight)mx+=1;if(keys.KeyW||keys.ArrowUp)my-=1;if(keys.KeyS||keys.ArrowDown)my+=1;
  if(IN.jActive){mx+=IN.jx;my+=IN.jy}
  const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
  P.inv-=dt;P.atkCD-=dt;P.dodgeCD-=dt;P.skillCD-=dt;P.comboT-=dt;P.flash-=dt;
  let aim=P.face;
  // the hero faces where they walk (keys or stick); the mouse never turns them
  if(ml>0.2)aim=Math.atan2(my,mx);
  if(P.dodgeT>0){P.dodgeT-=dt;P.x+=P.dvx*dt;P.y+=P.dvy*dt;
    if(st.cinder){P.cinderT-=dt;if(P.cinderT<=0){P.cinderT=0.05;hazards.push({x:P.x,y:P.y,r:22,life:2.2+st.cinder*0.4,max:2.6,tick:0,dmg:4+st.dmg*0.2*st.cinder})}}
    if(Math.random()<0.6)part(P.x,P.y,{vx:rnd(-20,20),vy:rnd(-20,20),col:'rgba(200,190,170,0.5)',size:5,life:0.3})}
  else{
    const spd=st.move*(P.atkT>0?0.5:1)*(P.skillT>0?0.85:1)*(combat?1:1.05);
    const k=Math.min(1,dt*14);P.vx=lerp(P.vx,mx*spd,k);P.vy=lerp(P.vy,my*spd,k);P.x+=P.vx*dt;P.y+=P.vy*dt;
    if(IN.press.dodge&&P.dodgeCD<=0&&combat){let dx=mx,dy=my;if(ml<0.1){dx=Math.cos(P.face);dy=Math.sin(P.face)}const l=Math.hypot(dx,dy)||1;
      P.dodgeT=0.24;P.dvx=dx/l*520;P.dvy=dy/l*520;P.inv=Math.max(P.inv,0.3);P.dodgeCD=st.dodgeCD;P.atkT=0;sfx('roll')}
  }
  if(P.wasRolling&&P.dodgeT<=0){for(let i=0;i<8;i++){const a=rnd(TAU);part(P.x,P.y,{vx:Math.cos(a)*90,vy:Math.sin(a)*40,col:'rgba(200,185,160,0.5)',size:5,life:0.4})}}P.wasRolling=P.dodgeT>0;
  // Advance the previous swing first so a newly started attack shows its windup even in a slow frame.
  if(P.atkT>0){
    P.atkT-=dt;
    if(!P.swingDone&&1-P.atkT/P.atkDur>=.2){P.swingDone=true;doSwingHit()}
  }
  if(combat&&atkHeld()&&P.atkCD<=0&&P.atkT<=0&&P.dodgeT<=0&&P.skillT<=0){
    {const t=nearestEnemy(P.x,P.y,190);if(t)aim=Math.atan2(t.y-P.y,t.x-P.x)}   // strikes lock onto the nearest foe
    startSwing(aim)}
  else if(P.atkT<=0&&P.skillT<=0)P.face=aim;
  if(IN.press.skill&&combat&&P.skillCD<=0&&P.dodgeT<=0){P.skillT=0.55;P.skillDur=P.skillT;P.spinFacing=P.face;P.skillTick=0;P.skillCD=st.skillCD;P.atkT=0;sfx('spin')}
  if(P.skillT>0){P.skillT-=dt;P.skillTick-=dt;P.spin+=dt*26;if(P.skillTick<=0){P.skillTick=0.14;const R=st.reach*1.45;let hit=false;
      for(const e of enemies){if(e.dead||e.state==='spawn')continue;if(Math.hypot(e.x-P.x,e.y-P.y)<R+e.r){hurtEnemy(e,st.dmg*0.75,Math.atan2(e.y-P.y,e.x-P.x),150);hit=true}}
      for(const p of projs)if(p.from==='e'&&Math.hypot(p.x-P.x,p.y-P.y)<R){p.life=0;burst(p.x,p.y,'#fff',4)}
      if(hit){shake(2)}}}
  if(IN.press.pot&&combat)drinkPotion();
  collideRects(P,sc.walls);P.x=clamp(P.x,14,sc.w-14);P.y=clamp(P.y,14,sc.h-14);
  const travelled=Math.hypot(P.x-startX,P.y-startY);P.moving=travelled>dt*4||P.dodgeT>0;
  P.walking=(ml>0.1||P.walking)&&travelled>dt*18&&!wasActing&&P.dodgeT<=0&&P.atkT<=0&&P.skillT<=0;
  if(P.walking){
    const step=Math.floor(P.walk/Math.PI/2);
    P.walk+=travelled*Math.PI/24;
    if(Math.floor(P.walk/Math.PI/2)!==step){
      for(let i=0;i<3;i++)part(P.x+rnd(-6,6),P.y,{vx:rnd(-30,30),vy:rnd(-25,-5),col:'rgba(190,175,150,0.45)',size:4,life:0.35});
    }
  }
}
function startSwing(aim){if(typeof MOBILE_INPUT!=='undefined')MOBILE_INPUT.consumeStrike();const st=P.st;P.combo=P.comboT>0?(P.combo+1)%3:0;P.comboT=0.65;
  P.atkDur=(P.combo===2?0.34:0.24)/st.atkSpd;P.atkT=P.atkDur;P.atkCD=P.atkDur+0.03/st.atkSpd;P.swingAng=aim;P.face=aim;P.swingDone=false;P.swingDir=P.combo===1?-1:1;
  P.vx+=Math.cos(aim)*(P.combo===2?220:120);P.vy+=Math.sin(aim)*(P.combo===2?220:120);sfx(P.combo===2?'big':'swing')}
function doSwingHit(){const st=P.st,big=P.combo===2;const range=st.reach*(big?1.25:1),arc=(big?2.6:2.0)*(st.arc||1),kb=st.kb||1;let hit=false;   // arc and knockback come from the weapon (gear.js)
  for(const e of enemies){if(e.dead)continue;const dx=e.x-P.x,dy=(e.y-e.r*0.5)-(P.y-12),d=Math.hypot(dx,dy)-e.r;if(d>range)continue;const a=Math.atan2(dy,dx);
    if(d<6||Math.abs(angDiff(P.swingAng,a))<arc/2){hurtEnemy(e,st.dmg*(big?1.7:1),a,(big?300:150)*kb);hit=true}}
  for(const p of projs){if(p.from!=='e')continue;const dx=p.x-P.x,dy=p.y-(P.y-12),d=Math.hypot(dx,dy);if(d<range+6&&Math.abs(angDiff(P.swingAng,Math.atan2(dy,dx)))<arc/2){p.life=0;burst(p.x,p.y,'#fff',5,120);hit=true}}
  if(big&&st.moon){projs.push({x:P.x+Math.cos(P.swingAng)*20,y:P.y-12+Math.sin(P.swingAng)*20,vx:Math.cos(P.swingAng)*560,vy:Math.sin(P.swingAng)*560,r:20,dmg:st.dmg*(0.6+0.4*st.moon),from:'p',life:0.6,kind:'moon',hit:new Set(),ang:P.swingAng})}
  if(hit){G.hitstop=Math.max(G.hitstop,big?0.07:0.035);shake(big?5:2.5)}}
function drinkPotion(){if(SAVE.potions<=0){ftext(P.x,P.y-44,'No draughts left','#a99c86',14);sfx('no');return}if(P.hp>=P.maxHp){ftext(P.x,P.y-44,'Already at full health','#a99c86',14);return}
  SAVE.potions--;save();healP(P.maxHp*0.4);sfx('drink');for(let i=0;i<14;i++)part(P.x+rnd(-14,14),P.y-rnd(0,30),{vy:-rnd(40,100),col:'#8ae07a',size:3,life:0.7})}
function hurtPlayer(dmg,src){if(DEV_MODE_ACTIVE||P.inv>0||P.dead||!RUN)return;
  if(typeof SUPPLIES!=='undefined')dmg=SUPPLIES.incoming(dmg,src);
  dmg=Math.max(1,Math.round(dmg*(1-P.st.def)));P.hp-=dmg;P.inv=0.65;P.flash=0.15;G.hurt=0.3;shake(7);sfx('hurt');ftext(P.x,P.y-44,'-'+dmg,'#ff6a5a',18);burst(P.x,P.y-16,'#d84a4a',8,160);
  if(src&&src.hp!==undefined&&!src.dead&&P.st.thorns){hurtEnemy(src,P.st.thorns,Math.atan2(src.y-P.y,src.x-P.x),80,true)}
  if(src&&Number.isFinite(src.x)&&Number.isFinite(src.y)){const a=Math.atan2(P.y-src.y,P.x-src.x);P.vx+=Math.cos(a)*220;P.vy+=Math.sin(a)*220}
  if(P.hp<=0){P.hp=0;
    if(SAVE.ward>0){SAVE.ward=0;save();P.hp=P.maxHp*0.5;P.inv=2.5;banner('The Ward Charm shatters','You rise again',2);sfx('bless');parts.push({x:P.x,y:P.y,type:'ring',r:160,life:0.5,max:0.5,col:'#e8a33d'});
      for(const e of enemies){const a=Math.atan2(e.y-P.y,e.x-P.x);if(!e.boss){e.kx+=Math.cos(a)*600;e.ky+=Math.sin(a)*600}}}
    else{P.dead=true;burst(P.x,P.y-16,'#d84a4a',40,260,4,0.9);G.hitstop=0.3;const where=G.scene.label;setTimeout(()=>endRun(false,`You fell in ${where}.`),1300)}}}

/* ============================== update ============================== */
function update(dt){
  G.time+=dt;
  if(G.fadeDir){G.fade+=G.fadeDir*dt*4;if(G.fadeDir>0&&G.fade>=1){G.fade=1;G.fadeDir=-1;const cb=G.fadeCb;G.fadeCb=null;cb&&cb()}else if(G.fadeDir<0&&G.fade<=0){G.fade=0;G.fadeDir=0}}
  if(G.banner){G.banner.t-=dt;if(G.banner.t<=0)G.banner=null}
  if(!G.started||G.modal){IN.press={};return}
  if(G.hitstop>0){G.hitstop-=dt;dt*=0.08}
  const sc=G.scene;viewScale(sc);if(RUN)RUN.t+=dt;
  if(!P.dead)updatePlayer(dt);
  // NPCs
  for(const n of sc.npcs){n.t-=dt;
    if(n.chicken){if(n.t<=0){n.t=rnd(0.5,2.5);const a=rnd(TAU);n.vx=Math.random()<0.4?0:Math.cos(a)*40;n.vy=Math.random()<0.4?0:Math.sin(a)*40}
      if(Math.hypot(P.x-n.x,P.y-n.y)<50){const a=Math.atan2(n.y-P.y,n.x-P.x);n.vx=Math.cos(a)*120;n.vy=Math.sin(a)*120;n.t=0.5}
      n.x+=n.vx*dt;n.y+=n.vy*dt;collideRects(n,sc.walls);n.x=clamp(n.x,CHICKEN_PEN.x0+16,CHICKEN_PEN.x1-16);n.y=clamp(n.y,CHICKEN_PEN.top+14,CHICKEN_PEN.bottom-6);continue}
    if(n.wander){if(n.t<=0){n.t=rnd(1.5,4);n.tx=n.wander.x+rnd(n.wander.w);n.ty=n.wander.y+rnd(n.wander.h)}
      const dx=n.tx-n.x,dy=n.ty-n.y,d=Math.hypot(dx,dy);const near=Math.hypot(P.x-n.x,P.y-n.y)<60;
      if(d>4&&!near){const ox=n.x,oy=n.y;n.x+=dx/d*n.speed*dt;n.y+=dy/d*n.speed*dt;n.face=Math.atan2(dy,dx);collideRects(n,sc.walls);const moved=Math.hypot(n.x-ox,n.y-oy);n.moving=moved>dt*2;n.walk+=moved*Math.PI/12}else n.moving=false}
    if(Math.hypot(P.x-n.x,P.y-n.y)<110&&!n.moving)n.face=Math.atan2(P.y-n.y,P.x-n.x)}
  // interactables
  G.prompt=null;if(!sc.combat||sc.chest||sc.talk){let best=null,bd=1e9;   // sc.talk: a combat area where you can still talk and interact (the Thornwood)
    for(const it of sc.inter){const x=it.npc?it.npc.x:it.x,y=it.npc?it.npc.y:it.y;const d=Math.hypot(P.x-x,P.y-y);if(d<(it.range||70)&&d<bd){bd=d;best=it}}
    if(best){G.prompt=best;if(IN.press.act){best.fn&&best.fn()}}}
  // zones
  let inZone=false;
  for(const z of sc.zones){if(!inRect(P,z))continue;inZone=true;if(sc.lock)continue;
    if(z.onEnter){if(!G.fadeDir){sc.lock=true;z.onEnter()}}
    else if(z.kind==='door'){sc.lock=true;const id=z.id;transition(()=>enterInterior(id))}
    else if(z.kind==='exit'){sc.lock=true;const id=sc.id;transition(()=>{enterVillage(id);sfx('door')})}
    else if(z.kind==='gate'){sc.lock=true;talkHale()}
    else if(z.kind==='next'&&sc.door&&sc.door.open&&!sc.lost){sc.lock=true;transition(()=>{advance()})}}
  if(!inZone)sc.lock=false;
  if(sc.combat)updateCombat(dt);
  // particles etc
  for(const p of parts){p.life-=dt;if(p.type==='dot'){p.x+=p.vx*dt;p.y+=p.vy*dt;const dr=Math.max(0,1-dt*p.drag);p.vx*=dr;p.vy*=dr;p.vy+=p.grav*dt}}
  parts=parts.filter(p=>p.life>0);if(parts.length>600)parts.splice(0,parts.length-600);
  for(const t of texts){t.t-=dt;t.y+=t.vy*dt;t.vy*=Math.max(0,1-dt*3)}texts=texts.filter(t=>t.t>0);
  // camera
  const target=sc.bossEntranceFocus??(sc.festivalFirework?.show?ASTRA_FIREWORK.cameraFocus(sc,P.x,P.y-14):{x:P.x,y:P.y-14});
  G.cam.x=lerp(G.cam.x,target.x,Math.min(1,dt*8));G.cam.y=lerp(G.cam.y,target.y,Math.min(1,dt*8));
  Object.assign(G.cam,cameraBounds(sc,G.cam.x,G.cam.y));
  G.shake=Math.max(0,G.shake-dt*30);if(G.hurt>0)G.hurt=Math.max(0,G.hurt-dt);
  IN.press={};
}
function advance(){if(G.scene.type==='room'){RUN.room++;if(RUN.room>=3)enterSiege();else enterRoom()}else if(G.scene.type==='siege'){RUN.act++;RUN.room=0;enterRoom()}}
function updateCombat(dt){
  if(!RUN)return;   // the expedition has ended (retreat, fall, or walking home); the old hall only fades out
  const sc=G.scene;
  // spawning
  if(sc.type==='room'&&!sc.cleared){sc.spawnT-=dt;const alive=enemies.filter(e=>!e.dead).length;
    if(sc.queue.length&&sc.spawnT<=0&&(alive<4+RUN.act||sc.first===undefined)){const batch=sc.first===undefined?Math.min(sc.queue.length,3+RUN.act):Math.min(sc.queue.length,2);sc.first=1;
      for(let i=0;i<batch;i++){const q=sc.queue.shift(),p=spawnPos();spawnEnemy(q.type,p.x,p.y,q)}sc.spawnT=1.2}
    if(!sc.queue.length&&alive===0){sc.cleared=true;sc.clearT=1.1;banner('Hall cleared','',1.2);sfx('win');for(const p of picks)p.mag=true;
      if(Math.random()<0.35){sc.chest={x:sc.w/2,y:sc.h/2,open:false};sc.circles.push({x:sc.w/2,y:sc.h/2,r:16});sc.inter.push({x:sc.w/2,y:sc.h/2,label:'Open',name:'Old chest',fn:openChest,range:60})}}}
  if(sc.type==='room'&&sc.cleared&&sc.clearT>0){sc.clearT-=dt;if(sc.clearT<=0){if(P.st.roomHeal)healP(P.maxHp*P.st.roomHeal);if(typeof SUPPLIES!=='undefined'&&SUPPLIES.has('bandage'))healP(P.maxHp*.15);
      offerBlessing('Choose a blessing','It lasts until you leave the Spire',()=>{sc.door.open=true;sc.walls=sc.walls.filter(w=>w!==sc.door);sfx('door');banner('The way opens','Head through the north door',1.6)})}}
  if(sc.type==='siege'&&!sc.cleared&&!sc.lost){
    if(!sc.waveActive){sc.waveT-=dt;if(sc.waveT<=0&&sc.wave<3)startWave()}
    else{sc.spawnT-=dt;if(sc.queue.length&&sc.spawnT<=0){const q=sc.queue.shift(),p=spawnPos();spawnEnemy(q.type,p.x,p.y,q);sc.spawnT=Math.max(0.35,0.85-RUN.act*0.1-sc.wave*0.05)}
      const alive=enemies.filter(e=>!e.dead).length;
      if(!sc.queue.length&&alive===0){sc.waveActive=false;for(const p of picks)p.mag=true;if(P.st.roomHeal)healP(P.maxHp*P.st.roomHeal);
        if(sc.wave>=3)actComplete();else{sc.waveT=99;setTimeout(()=>{if(G.scene===sc&&RUN)siegeChoices()},900)}}}
    if(HS)HS.flash-=dt}
  for(const e of enemies)if(!e.dead)updateEnemy(e,dt);
  // separation
  for(let i=0;i<enemies.length;i++){const a=enemies[i];if(a.dead)continue;for(let j=i+1;j<enemies.length;j++){const b=enemies[j];if(b.dead)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r;
    if(d<m&&d>0){const o=(m-d)/2,wa=a.boss?0.1:b.boss?1.9:1;a.x-=dx/d*o*wa;a.y-=dy/d*o*wa;b.x+=dx/d*o*(2-wa);b.y+=dy/d*o*(2-wa)}}}
  enemies=enemies.filter(e=>!e.dead);
  // projectiles
  for(const p of projs){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.kind!=='moon'&&pointInWalls(p.x,p.y)){p.life=0;if(!ENEMY_FX.projectileImpact(p))burst(p.x,p.y,p.col||'#ccc',4,90);continue}
    if(p.from==='e'){if(!P.dead&&Math.hypot(p.x-P.x,p.y-(P.y-14))<p.r+P.r){if(P.inv<=0){hurtPlayer(p.dmg,p.sourceType?{type:p.sourceType}:null);ENEMY_FX.projectileImpact(p);p.life=0}}
      else if(HS&&HS.hp>0&&Math.hypot(p.x-HS.x,p.y-(HS.y-20))<p.r+HS.r){hurtHS(p.dmg);ENEMY_FX.projectileImpact(p);p.life=0}}
    else{for(const e of enemies){if(e.dead||p.hit&&p.hit.has(e.id))continue;if(Math.hypot(p.x-e.x,p.y-(e.y-e.r*0.6))<p.r+e.r){hurtEnemy(e,p.dmg,Math.atan2(p.vy,p.vx),p.kind==='bolt'?60:120);if(p.hit)p.hit.add(e.id);if(!p.pierce&&p.kind!=='moon'){p.life=0;break}}}}}
  projs=projs.filter(p=>p.life>0&&p.x>-50&&p.y>-50&&p.x<sc.w+50&&p.y<sc.h+50);
  // hazards
  for(const h of hazards){h.life-=dt;h.tick-=dt;if(h.tick<=0){h.tick=0.4;for(const e of enemies)if(!e.dead&&Math.hypot(e.x-h.x,e.y-h.y)<h.r+e.r)hurtEnemy(e,h.dmg,0,0,true)}
    if(Math.random()<0.15)part(h.x+rnd(-10,10),h.y,{vy:-rnd(30,70),col:'#ff8a3a',size:3,life:0.5})}
  hazards=hazards.filter(h=>h.life>0);
  // turrets
  for(const t of turrets){t.cd-=dt;const e=nearestEnemy(t.x,t.y,420);if(e){const ax=e.x-t.x,ay=e.y-e.r*0.6-(t.y-29);t.ang=Math.atan2(ay/0.7,ax);const dx=Math.cos(t.ang),dy=Math.sin(t.ang)*0.7,L=Math.hypot(dx,dy);if(t.cd<=0){t.cd=0.95;projs.push({x:t.x+dx*29,y:t.y-29+dy*29,vx:dx/L*620,vy:dy/L*620,r:5,dmg:10+RUN.act*6,from:'p',life:1,kind:'bolt',pierce:true,hit:new Set()});sfx('shoot')}}}
  // pickups
  for(const p of picks){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const dr=Math.max(0,1-dt*5);p.vx*=dr;p.vy*=dr;
    const d=Math.hypot(P.x-p.x,P.y-p.y);if(p.t>0.4&&(d<110||p.mag)&&!P.dead){const s=Math.min(900,300+p.t*300);p.x+=(P.x-p.x)/d*s*dt;p.y+=(P.y-p.y)/d*s*dt}
    if(d<P.r+10&&p.t>0.25&&!P.dead){p.got=true;
      if(p.type==='gold'){RUN.gold+=p.v;sfx('coin')}else if(p.type==='shard'){RUN.shards++;sfx('shard');ftext(P.x,P.y-50,'+1 iron shard','#a8c8ff',15)}else{healP(p.v);sfx('drink')}}}
  picks=picks.filter(p=>!p.got);
  if(RUN)RUN.gold=Math.round(RUN.gold*100)/100;
}
function openChest(){const sc=G.scene;if(!sc.chest||sc.chest.open)return;sc.chest.open=true;sc.inter=sc.inter.filter(i=>i.fn!==openChest);sfx('buy');
  const g=Math.round((15+RUN.act*12)*P.st.goldMult);for(let i=0;i<10;i++)picks.push({x:sc.chest.x,y:sc.chest.y,vx:rnd(-200,200),vy:rnd(-200,200),type:'gold',v:g/10,t:0,mag:true});
  if(Math.random()<0.4)picks.push({x:sc.chest.x,y:sc.chest.y,vx:rnd(-90,90),vy:rnd(-90,90),type:'shard',v:1,t:0,mag:true});
  picks.push({x:sc.chest.x,y:sc.chest.y,vx:rnd(-90,90),vy:rnd(-90,90),type:'heal',v:20,t:0,mag:true});burst(sc.chest.x,sc.chest.y-10,'#f0c040',20,200)}

/* ============================== render ============================== */
G.camR={x:0,y:0};G.labels=[];
function w2s(x,y){return{x:(x-G.camR.x)*S+W/2,y:(y-G.camR.y)*S+H/2}}
function render(){
  mainCx.setTransform(1,0,0,1,0,0);mainCx.fillStyle='#0a080d';mainCx.fillRect(0,0,cv.width,cv.height);
  const sc=G.scene;if(!sc){return}
  viewScale(sc);
  // world is drawn into a low-resolution buffer (1 pixel = 2 world units), then scaled up with crisp nearest-neighbour pixels
  const lw=Math.ceil(W/(S*PXU))+4,lh=Math.ceil(H/(S*PXU))+4;if(lc.width!==lw||lc.height!==lh){lc.width=lw;lc.height=lh}
  const shx=(Math.random()-0.5)*G.shake,shy=(Math.random()-0.5)*G.shake;
  const target=(sc.type==='reed'&&(sc.map?.design||sc.map?.interior)||sc.type==='astra')?cameraBounds(sc,G.cam.x+shx,G.cam.y+shy):{x:G.cam.x+shx,y:G.cam.y+shy};
  const camx=Math.round(target.x/PXU)*PXU,camy=Math.round(target.y/PXU)*PXU;G.camR.x=camx;G.camR.y=camy;
  const hw=Math.floor(lw/2),hh=Math.floor(lh/2);
  cx=lcx;G.labels=[];
  cx.setTransform(1,0,0,1,0,0);cx.imageSmoothingEnabled=false;cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.fillStyle=(sc.type==='reed'||sc.type==='astra')&&sc.map?.interior?'#241d24':'#0a080d';cx.fillRect(0,0,lw,lh);
  cx.setTransform(1/PXU,0,0,1/PXU,hw-camx/PXU,hh-camy/PXU);
  if(sc.map?.sky&&sc.type==='astra'){
   if(sc.map.region==='aurel')AUREL_ART.sky(sc);else ASTRA_ART.sky(sc);
  }
  if(sc.bg){cx.imageSmoothingEnabled=PXU>0.5;cx.drawImage(sc.bg,0,0,sc.w,sc.h);cx.imageSmoothingEnabled=false}
  if(sc.combat)drawFloorLayer(sc);
  const list=[];for(const p of sc.props)list.push(p);
  for(const n of sc.npcs)list.push({y:n.y,draw:()=>drawNpc(n)});
  if(sc.combat){for(const e of enemies)list.push({y:e.y,draw:()=>drawEnemy(e)});for(const t of turrets)list.push({y:t.y,draw:()=>drawTurret(t)});if(sc.chest)list.push({y:sc.chest.y+8,draw:()=>drawChest(sc.chest)})}
  for(const p of projs)if(p.floorOffset!==undefined)list.push({y:p.y+p.floorOffset,draw:()=>drawProj(p)});
  if(!P.dead)list.push({y:P.y,draw:drawPlayer});
  list.sort((a,b)=>a.y-b.y);QUEST_MARKS.length=0;for(const it of list)it.draw();
  // quest marks on top of everything in the room, each with a soft warm glow so it reads against busy art
  for(const[n,mark]of QUEST_MARKS){const o=window.RavenArt?.questMarker,top=n.y-(NPC_ART_NAMES[n.name]==='wren'?o?.childHeadOffset??45:o?.headOffset??64)-12;
    cx.globalCompositeOperation='lighter';glow(n.x,top,18,mark===2?'#ffd060':'#e8a33d',0.28);cx.globalCompositeOperation='source-over';window.RavenArt?.drawQuest(n,mark)}
  for(const p of projs)if(p.floorOffset===undefined)drawProj(p);
  for(const p of parts){const a=Math.max(0,p.life/p.max);if(p.type==='ring'){cx.strokeStyle=p.col;cx.globalAlpha=a;cx.lineWidth=4;cx.beginPath();cx.ellipse(p.x,p.y,p.r*(1.2-a*0.2),p.r*0.6*(1.2-a*0.2),0,0,TAU);cx.stroke();cx.globalAlpha=1;continue}
    cx.globalAlpha=a;cx.fillStyle=p.col;const z=Math.max(2,Math.round(p.size/2)*2);cx.fillRect(Math.round(p.x/2)*2-z/2,Math.round(p.y/2)*2-z/2,z,z)}cx.globalAlpha=1;
  if(sc.combat){cx.globalCompositeOperation='lighter';for(const[tx,ty]of sc.torches){const f=0.8+Math.sin(G.time*8+tx)*0.1+Math.random()*0.05;glow(tx-7,ty-14,120,'#e8a33d',0.22*f)}cx.globalCompositeOperation='source-over';
    for(const[tx,ty]of sc.torches)drawTorch(tx,ty,sc.act.glow)}
  if(sc.type==='village'){cx.globalCompositeOperation='lighter';for(const[lx,ly]of sc.lamps)glow(lx,ly,70,'#ffb050',0.35);cx.globalCompositeOperation='source-over'}
  if(sc.map?.region==='aurel')AUREL_ART.shade();
  if(G.prompt&&!G.modal){
   const it=G.prompt,point=it.promptAnchor??it.npc??it;
   const offset=it.promptAnchor?18/S:it.npc?62:50;
   if(!G.touch)label('E  '+it.label+': '+it.name,point.x,point.y-offset,'#e8a33d');
  }
  // upscale to the screen
  cx=mainCx;cx.setTransform(1,0,0,1,0,0);cx.imageSmoothingEnabled=false;
  const ps=PXU*S*DPR;cx.drawImage(lc,0,0,lw,lh,Math.round(W/2*DPR-hw*ps),Math.round(H/2*DPR-hh*ps),lw*ps,lh*ps);
  cx.setTransform(DPR,0,0,DPR,0,0);
  // crisp text on top of the pixel world
  for(const l of G.labels){const q=w2s(l[1],l[2]);label(l[0],q.x,q.y,l[3],l[4])}
  if(G.touch&&G.prompt&&!G.modal){
    const it=G.prompt,anchor=it.promptAnchor??it.npc??it;
    const q=w2s(anchor.x,anchor.y-(it.promptAnchor?18/S:it.npc?62:50));
    const text=it.name||it.label,left=8+HUD_SAFE.left,right=8+HUD_SAFE.right;
    cx.font=`500 ${W<420?12:13}px ${FONT_P}`;
    const width=Math.min(W-left-right,cx.measureText(text).width+14);
    const x=clamp(q.x-width/2,left,W-right-width),y=clamp(q.y,mobileHudTop()+6,H-HUD_SAFE.bottom-80);
    cx.fillStyle='#19121de8';cx.fillRect(x,y-12,width,21);
    cx.textAlign='center';cx.fillStyle='#f2c578';cx.fillText(text,x+width/2,y+3,width-10);
  }
  for(const t of texts){const q=w2s(t.x,t.y);cx.globalAlpha=Math.min(1,t.t*2.5);cx.font=`700 ${t.size}px ${FONT_P}`;cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(10,6,12,0.85)';cx.strokeText(t.txt,q.x,q.y);cx.fillStyle=t.col;cx.fillText(t.txt,q.x,q.y)}cx.globalAlpha=1;
  if(sc.combat){const q=w2s(P.x,P.y);const g=cx.createRadialGradient(q.x,q.y,Math.min(W,H)*0.25,q.x,q.y,Math.max(W,H)*0.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(5,3,8,0.6)');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
  else if(sc.type==='village'){cx.fillStyle='rgba(60,40,90,0.12)';cx.fillRect(0,0,W,H)}
  if(P.dead||(P.hp<P.maxHp*0.25&&sc.combat)){cx.fillStyle=`rgba(140,0,0,${0.12+Math.sin(G.time*6)*0.05})`;cx.fillRect(0,0,W,H)}
  // a brief red edge when you are hit
  if(G.hurt>0&&sc.combat){const q=w2s(P.x,P.y),g=cx.createRadialGradient(q.x,q.y,Math.min(W,H)*0.3,q.x,q.y,Math.max(W,H)*0.7);g.addColorStop(0,'rgba(150,0,0,0)');g.addColorStop(1,`rgba(150,0,0,${(0.32*G.hurt/0.3).toFixed(3)})`);cx.fillStyle=g;cx.fillRect(0,0,W,H)}
  drawHUD();
  if(G.fade>0){cx.fillStyle=`rgba(10,8,13,${G.fade})`;cx.fillRect(0,0,W,H)}
}
function drawFloorLayer(sc){
  // door
  const d=sc.door;const drow=1+Math.max(1,ACTS.indexOf(sc.act));if(d&&GAME_ART.dungeon_gate?.naturalWidth){if(d.open&&d._visualOpenAt===undefined)d._visualOpenAt=G.time;if(!d.open)d._visualOpenAt=undefined;const frame=d.open?Math.min(3,Math.floor((G.time-d._visualOpenAt)*8)):0;artCell(GAME_ART.dungeon_gate,frame,0,96,112,d.x+d.w/2,64,d.w/92);if(d.open)glow(d.x+d.w/2,30,90,sc.act.glow,0.25+Math.sin(G.time*4)*0.08)}else if(d&&TILES_OK){cx.imageSmoothingEnabled=true;if(FLOORS_OK)cx.drawImage(FLOORS,(d.open?5:4)*160,(drow-2)*160,128,128,d.x,-40,d.w,d.w);else TL(cx,drow,d.open?7:6,d.x,-40,d.w,d.w);cx.imageSmoothingEnabled=false;if(d.open){glow(d.x+d.w/2,30,90,sc.act.glow,0.25+Math.sin(G.time*4)*0.08)}}else if(d){if(!d.open){cx.fillStyle='#2a2028';cx.fillRect(d.x,d.y,d.w,d.h);cx.strokeStyle='#6a6070';cx.lineWidth=5;for(let x=d.x+10;x<d.x+d.w;x+=18){cx.beginPath();cx.moveTo(x,0);cx.lineTo(x,d.h);cx.stroke()}}
    else{glow(d.x+d.w/2,30,90,sc.act.glow,0.25+Math.sin(G.time*4)*0.08);cx.fillStyle=sc.act.glow;cx.globalAlpha=0.6+Math.sin(G.time*5)*0.2;cx.beginPath();cx.moveTo(d.x+d.w/2,70);cx.lineTo(d.x+d.w/2-14,88);cx.lineTo(d.x+d.w/2+14,88);cx.fill();cx.globalAlpha=1}}
  if(sc.type==='siege'&&GAME_ART.dungeon_gate?.naturalWidth){const frame=Math.max(0,3-Math.floor((G.time-(sc.enteredAt??G.time))*7));artCell(GAME_ART.dungeon_gate,frame,0,96,112,sc.w/2,sc.h-2,1.1)}
  // ballista slots
  if(sc.slots)for(const s of sc.slots)if(!s.used){cx.strokeStyle='rgba(201,162,90,0.35)';cx.setLineDash([6,6]);cx.lineWidth=2;cx.beginPath();cx.ellipse(s.x,s.y,22,10,0,0,TAU);cx.stroke();cx.setLineDash([])}
  for(const h of hazards)if(typeof DUNGEON_ART!=='undefined')DUNGEON_ART.cinders(h);
  for(const p of picks){const b=Math.sin(G.time*8+p.x)*2;if(p.type==='gold'){if(typeof DUNGEON_ART!=='undefined'&&DUNGEON_ART.coin(p))continue;artCell(GAME_ART.pickups,0,0,16,16,p.x,p.y+2,1)}
    else if(p.type==='shard'){if(typeof DUNGEON_ART!=='undefined'&&DUNGEON_ART.shard(p))continue;artCell(GAME_ART.pickups,1,0,16,16,p.x,p.y+2,1)}
    else{glow(p.x,p.y-6,24,'#8ae07a',0.5);cx.fillStyle='#8ae07a';cx.beginPath();cx.arc(p.x,p.y-6+b,6,0,TAU);cx.fill()}}
  // Combat warning overlays are disabled at the player's request.
}
function drawTorch(x,y,col){if(GAME_ART.torch?.naturalWidth){const frame=Math.floor(G.time*9+x)%4,scale=0.55;cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(GAME_ART.torch,frame*32,0,32,64,Math.round(x-25*scale),Math.round(y-48*scale),32*scale,64*scale);cx.restore();return}y-=18;cx.fillStyle='#3a2a1a';cx.fillRect(x-3,y+6,6,16);const f=Math.sin(G.time*12+x)*2;cx.fillStyle=col;cx.beginPath();cx.ellipse(x,y+2,5,8+f,0,0,TAU);cx.fill();cx.fillStyle='#fff6c0';cx.beginPath();cx.ellipse(x,y+4,2,4,0,0,TAU);cx.fill()}
// Keep standing, left stride and right stride in the same order for every village atlas.
function npcWalkFrame(n){return n.moving?[1,0,2,0][Math.floor(n.walk/Math.PI)%4]:0}
function drawNpc(n){if(n.chicken){const frame=Math.abs(n.vx)+Math.abs(n.vy)<8?Math.floor(G.time*2+n.x)%2:0;shadow(n.x,n.y+1,6,3);if(artCell(NPC_ART.chicken,frame,n.vx<0?0:1,32,32,n.x,n.y,0.7))return;cx.fillStyle='#e8e0d0';cx.beginPath();cx.ellipse(n.x,n.y-6,7,6,0,0,TAU);cx.fill();cx.fillStyle='#d84a3a';cx.fillRect(n.x+(n.vx<0?-5:3),n.y-14,3,3);cx.fillStyle='#e8a33d';cx.fillRect(n.x+(n.vx<0?-8:6),n.y-10,3,2);return}
  const name=(n.id==='teo_glade'||n.id==='teo_ally'&&!SAVE.tw?.briar)?'teo_cursed':NPC_ART_NAMES[n.name],row=name==='gorm'?0:heroDir(n.face),col=name==='gorm'?Math.floor(G.time*2)%3:npcWalkFrame(n);
  if(name==='teo'&&typeof TEO_SPRITE!=='undefined'&&TEO_SPRITE.ready()){shadow(n.x,n.y+1,11,4.5);TEO_SPRITE.draw(n)}else if(NPC_ART[name]?.naturalWidth){shadow(n.x,n.y+1,11,4.5);artCell(NPC_ART[name],col,row,64,96,n.x,n.y,n.artScale??0.625)}else human(n.x,n.y,Object.assign({walk:n.walk,moving:n.moving,face:n.face,scale:n.scale},n.look));
  // quest marks are drawn after the whole room (see render), so a sign, shelf or roof in front never hides them
  const mark=n.tavernGuest?-1:window.RavenArt?.questFrame(n)??-1;if(mark>=0)QUEST_MARKS.push([n,mark]);
  if(!n.tavernGuest&&!n.hideName&&Math.hypot(P.x-n.x,P.y-n.y)<200&&!(G.prompt&&G.prompt.npc===n)){label(n.name,n.x,n.y-(name==='wren'?50:64)-(mark>=0?24:0),'rgba(234,223,198,0.9)',true)}}
/* ---- hero sprites from Sire's sheets: atlas of 56x48 cells; rows: walk(down,left,right,up), attack x4, roll x4 ---- */
const HERO_IMG=new Image();let HERO_OK=false,HERO_W=null;
HERO_IMG.onload=()=>{HERO_OK=true;const c=mk(HERO_IMG.width,HERO_IMG.height),g=c.getContext('2d');g.drawImage(HERO_IMG,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);HERO_W=c};
HERO_IMG.src='assets/hero_atlas.png';
const HCW=224,HCH=192,HAX=112,HAY=176,HSC=0.5;
function heroDir(a){const c=Math.cos(a),s=Math.sin(a);if(Math.abs(c)>Math.abs(s)*1.05)return c<0?1:2;return s<0?3:0}
/* Which way the knight is drawn facing (0 down, 1 left, 2 right, 3 up). Visual only; P.face still drives gameplay.
   - near a diagonal it keeps its current facing instead of flickering between two
   - after a strike it keeps facing the foe until you walk away, instead of snapping back */
const HERO_VIEW={p:null,dir:0,struck:false};
const DIR_CENTER=[Math.PI/2,Math.PI,0,-Math.PI/2];
// snap to the world buffer's pixel grid (PXU world units per buffer pixel), the same grid the camera snaps to
const snapPx=v=>Math.round(v/PXU)*PXU;
const angGap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
function heroView(){const v=HERO_VIEW;if(v.p!==P){v.p=P;v.dir=heroDir(P.face);v.struck=false}
  if(P.atkT>0){v.dir=heroDir(P.swingAng);v.struck=true;return v.dir}
  if(!P.moving)return v.dir;   // standing still: keep facing whatever you last walked toward or struck
  v.struck=false;const want=heroDir(P.face);
  if(want!==v.dir&&angGap(P.face,DIR_CENTER[want])<angGap(P.face,DIR_CENTER[v.dir])-0.35)v.dir=want;   // ~20° of hysteresis
  return v.dir}
function drawPlayer(){
  if(!HERO_OK)return drawPlayerVec();
  const t=G.time,blink=P.inv>0&&P.dodgeT<=0&&Math.floor(t*20)%2===0&&RUN;
  // Pixel art is drawn at a fixed scale on whole pixels: no squash and stretch, which made the pixels wobble.
  let sheet=0,d=heroView(),col=0,bob=0;const sx=1,sy=1;
  if(P.dodgeT>0){sheet=2;d=heroDir(Math.atan2(P.dvy,P.dvx));const k=1-P.dodgeT/0.24;col=k<0.25?0:k<0.75?1:2}
  else if(P.atkT>0){sheet=1;const k=1-P.atkT/P.atkDur;col=!P.swingDone?0:k<0.55?1:2}
  else if(P.skillT<=0&&P.moving){col=[1,0,2,0][Math.floor(P.walk/Math.PI)%4];bob=col===0?-1:0}   // a one-pixel rise on the passing step
  // roll afterimages
  const appearance=typeof HERO_APPEARANCE==='undefined'?null:HERO_APPEARANCE;
  P.trail=P.trail||[];if(P.dodgeT>0&&(!P.trailT||t-P.trailT>0.035)){P.trailT=t;P.trail.push({x:P.x,y:P.y,sheet,d,col,t,weapon:typeof EQUIPPED_KNIGHT!=='undefined'?EQUIPPED_KNIGHT.weaponKey():'sword',cosmetic:appearance?.selected(),family:appearance?.family()})}
  P.trail=P.trail.filter(g=>t-g.t<0.25);
  if(HERO_W)for(const g of P.trail){cx.save();cx.globalAlpha=0.28*(1-(t-g.t)/0.25);cx.globalCompositeOperation='lighter';
    cx.translate(snapPx(g.x),snapPx(g.y+2));
    if(!appearance?.trail(cx,g)){
      const equippedTrail=typeof EQUIPPED_KNIGHT!=='undefined'&&EQUIPPED_KNIGHT.frame(g.sheet,g.d,g.col,true,g.weapon||'sword');
      if(equippedTrail)EQUIPPED_KNIGHT.draw(equippedTrail,cx,HSC);
      else cx.drawImage(HERO_W,g.col*HCW,(g.sheet*4+g.d)*HCH,HCW,HCH,-HAX*HSC,-HAY*HSC,HCW*HSC,HCH*HSC);
    }
    cx.restore()}
  if(G.scene.combat){cx.globalCompositeOperation='lighter';glow(P.x,P.y-22,90,'#ffd8a0',0.1);cx.globalCompositeOperation='source-over'}
  shadow(P.x,P.y+1,13*sx,5);
  cx.save();if(blink)cx.globalAlpha*=0.45;cx.translate(snapPx(P.x),snapPx(P.y+2));
  cx.imageSmoothingEnabled=false;
  if(appearance?.draw(cx,P,d,col,sheet)){cx.restore();cx.imageSmoothingEnabled=false;return}
  if(bob)cx.translate(0,bob);
  if(P.skillT>0&&(typeof HERO_SPIN==='undefined'||!HERO_SPIN.ready()))d=[0,2,3,1][Math.floor(P.spin/1.3)%4];
  const weaponArt=sheet===1&&typeof GEAR!=='undefined'?'hero_attack_'+GEAR.worn('w').b:null;
  const alt=weaponArt&&UPDATE_ART.has(weaponArt),im=alt?(P.flash>0?UPDATE_ART.white[weaponArt]:UPDATE_ART.images[weaponArt]):(P.flash>0&&HERO_W?HERO_W:HERO_IMG);
  const equippedFrame=typeof EQUIPPED_KNIGHT!=='undefined'&&EQUIPPED_KNIGHT.frame(sheet,d,col,P.flash>0);
  const spinFrame=P.skillT>0&&P.dodgeT<=0&&P.atkT<=0&&typeof HERO_SPIN!=='undefined'?HERO_SPIN.frame():null;
  if(spinFrame)HERO_SPIN.draw(spinFrame,cx,HSC);else if(equippedFrame)EQUIPPED_KNIGHT.draw(equippedFrame,cx,HSC);else cx.drawImage(im,col*HCW,(alt?d:sheet*4+d)*HCH,HCW,HCH,-HAX*HSC,-(alt?146:HAY)*HSC,HCW*HSC,HCH*HSC);
  cx.restore();cx.imageSmoothingEnabled=false;
}
function drawPlayerVec(){
  const blink=P.inv>0&&P.dodgeT<=0&&Math.floor(G.time*20)%2===0&&RUN;
  const look={body:'#4a5a78',trim:'#c9a25a',skin:'#e0b898',helm:SAVE.armor>=3?'#c0c4cc':'#8a929c',plume:'#b8423a',cape:'#8a2a2a',legs:'#2a2a34',arm:SAVE.armor>=1?'#7a8290':'#4a5a78',walk:P.walk,moving:P.moving,face:P.face,flash:P.flash,alpha:blink?0.45:1};
  if(P.dodgeT>0){cx.save();cx.translate(P.x,P.y-12);cx.rotate((1-P.dodgeT/0.24)*TAU*(P.dvx<0?-1:1));cx.translate(-P.x,-(P.y-12));human(P.x,P.y,look);cx.restore();return}
  const facingUp=Math.sin(P.face)<-0.3;
  const hx=P.x+Math.cos(P.face)*8,hy=P.y-16;
  const bladeCol=SAVE.sword>=5?'#ffe8a0':SAVE.sword>=3?'#e8eef8':'#c8ccd4',len=34+SAVE.sword*2;
  let sang;
  if(P.skillT>0){sang=P.spin;cx.globalAlpha=0.35;cx.strokeStyle='#e8eef8';cx.lineWidth=10;cx.beginPath();cx.ellipse(P.x,P.y-14,P.st.reach*1.3,P.st.reach*0.85,0,0,TAU);cx.stroke();cx.globalAlpha=1}
  else if(P.atkT>0){const big=P.combo===2,arc=big?2.6:2.0,prog=1-P.atkT/P.atkDur,e=1-Math.pow(1-prog,3);sang=P.swingAng+P.swingDir*(-arc/2+arc*e);
    cx.globalAlpha=0.35*(1-prog)+0.15;cx.fillStyle=big?'#ffe8b0':'#e8eef8';cx.beginPath();const R=P.st.reach*(big?1.25:1),a0=P.swingAng-P.swingDir*arc/2,a1=sang;
    cx.moveTo(P.x,P.y-12);cx.arc(P.x,P.y-12,R,Math.min(a0,a1),Math.max(a0,a1));cx.closePath();cx.fill();cx.globalAlpha=1}
  else sang=P.face+0.9;
  if(facingUp)drawSword(hx,hy,sang,len,bladeCol);
  human(P.x,P.y,look);
  if(!facingUp)drawSword(hx,hy,sang,len,bladeCol);
}
const GHOUL=[
 ['...oooooo...','..oggggggo..','.oggyggyggo.','.ogggmmgggo.','..oggggggo..','.oogggggggoo','oGoggxgggoGo','oGogGGGGgoGo','.o.oggggo.o.','...og..go...','..ooo..ooo..'],
 ['...oooooo...','..oggggggo..','.oggyggyggo.','.ogggmmgggo.','..oggggggo..','.oogggggggoo','oGoggxgggoGo','oGogGGGGgoGo','.o.oggggo.o.','..og....go..','.ooo....ooo.']];
const HEXER=[
 ['....oooo....','...ohhhho...','..ohhxhhho..','..oheddeho..','..ohddddho..','..ohhhhhho..','.ohhrrrrhho.','.ohhhrrhhho.','ohhhhrrhhhho','ohhhhhhhhhho','ohhhhrrhhhho','ohhhhhhhhhho','oohhhhhhhhoo','.oooooooooo.'],
 ['....oooo....','...ohhhho...','..ohhxhhho..','..oheddeho..','..ohddddho..','..ohhhhhho..','.ohhrrrrhho.','.ohhhrrhhho.','ohhhhrrhhhho','ohhhhhhhhhho','ohhhhrrhhhho','ohhhhhhhhhho','.ohhhhhhhhoo','..ooooooooo.']];
function drawEnemy(e){
  const fl=e.flash>0,sp=e.state==='spawn';const k=sp?WARN.progress(e):1;
  cx.save();cx.globalAlpha=sp?k*0.9:1;
  const wind=e.state==='wind'||e.state==='slamWind'||e.state==='chargeWind'||e.state==='ringWind'||e.state==='summonWind'||e.state==='volleyWind';
  const anticipation=wind?Math.round(WARN.progress(e)*2):0;
  const x=e.x+Math.round(Math.cos(e.face)*anticipation),y=e.y+Math.round(Math.sin(e.face)*anticipation);
  if(e.elite)glow(x,y-e.r,e.r*3,'#ffcf40',0.3);
  const fr=Math.floor(e.anim*6)%2,flip=Math.cos(e.face)<0,mv=e.moving||e.state==='charge';
  const spec=ENEMY_ART[e.type];
  if(spec&&GAME_ART[spec[0]]?.naturalWidth){const[n,cw,ch,scale]=spec,im=fl&&GAME_ART_WHITE[n]?GAME_ART_WHITE[n]:GAME_ART[n];if(e.type!=='wisp')shadow(x,y+1,e.r,e.r*0.4);artCell(im,e.type==='wisp'?Math.floor(e.anim*8)%4:wind||e.state==='charge'?2:mv?fr:0,e.type==='wisp'?0:heroDir(e.face),cw,ch,x,e.type==='wisp'?y-6+Math.sin(e.anim*6)*3:y,scale)}else switch(e.type){
  case'ghoul':{shadow(x,y+1,e.r,e.r*0.4);const eye=wind?'#ff4a2a':'#e8e070';
    drawSpr(bake('ghoul'+(mv?fr:0)+eye+fl,GHOUL[mv?fr:0],{o:'#140f16',g:e.elite?'#8aa070':'#6f8a5e',x:'#9ab884',G:'#4a5a3a',y:eye,m:'#2a1418'},fl),x,y,1,flip);break}
  case'wisp':{const g=y-18+Math.sin(e.anim*6)*4;glow(x,g,30*e.r/9,'#9fd8ff',0.55);cx.fillStyle=fl?'#fff':'#cfefff';cx.fillRect(x-6,g-6,12,12);cx.fillRect(x-8,g-4,16,8);
    for(let i=1;i<4;i++){cx.globalAlpha=(sp?k:1)*0.45/i;const z=Math.max(4,10-i*2);cx.fillRect(x-Math.cos(e.face)*i*8-z/2,g-Math.sin(e.face)*i*8-z/2,z,z)}cx.globalAlpha=sp?k:1;
    cx.fillStyle='#1a3a5a';cx.fillRect(x-4,g-2,2,4);cx.fillRect(x+2,g-2,2,4);break}
  case'archer':{human(x,y,{bones:1,hairStyle:'bald',hair:'#d8cfb8',skin:'#e8e0c8',body:'#2a2420',trim:'#e8e0c8',arm:'#d8cfb8',legs:'#d8cfb8',eye:wind?'#ff4a2a':'#c0302a',face:e.face,moving:mv,walk:e.anim*10,flash:e.flash});
    cx.strokeStyle='#7a5a3a';cx.lineWidth=3;cx.beginPath();const bx=x+Math.cos(e.face)*12,by=y-16+Math.sin(e.face)*10;cx.arc(bx,by,11,e.face-1.2,e.face+1.2);cx.stroke();
    if(e.state==='wind'){cx.strokeStyle='#ddd';cx.lineWidth=2;cx.beginPath();cx.moveTo(bx+Math.cos(e.face-1.2)*11,by+Math.sin(e.face-1.2)*11);cx.lineTo(x,y-16);cx.lineTo(bx+Math.cos(e.face+1.2)*11,by+Math.sin(e.face+1.2)*11);cx.stroke()}break}
  case'brute':{const angry=wind||e.state==='charge';human(x,y,{body:e.elite?'#4a3a28':'#3a3438',arm:'#5a4e50',skin:'#8a5a4a',hairStyle:'bald',hair:'#7a4a3a',trim:'#6a5a50',legs:'#2a2224',eye:angry?'#ff3a2a':'#ffb040',face:e.face,moving:mv,walk:e.anim*8,flash:e.flash,scale:2});
    cx.fillStyle=fl?'#fff':'#e8e0c8';cx.fillRect(x-18,y-66,4,4);cx.fillRect(x-22,y-72,4,6);cx.fillRect(x+14,y-66,4,4);cx.fillRect(x+18,y-72,4,6);
    if(e.state==='rec'&&e.t>0.4){cx.fillStyle='#e8e070';for(let i=0;i<3;i++){const a=G.time*5+i*2.1;cx.fillRect(Math.round(x+Math.cos(a)*14)-2,Math.round(y-86+Math.sin(a)*4),4,4)}}break}
  case'hexer':{shadow(x,y+1,e.r,e.r*0.4);drawSpr(bake('hex'+fr+fl,HEXER[fr],{o:'#140f16',h:'#5a3a6a',x:'#7a5a8a',d:'#120a18',e:'#e07aff',r:'#c07ae0'},fl),x,y,1,flip);
    const ox=x+Math.cos(e.face)*18,oy=y-18+Math.sin(e.anim*3)*3;glow(ox,oy,wind?26:16,'#c07ae0',0.6);cx.fillStyle='#e0b0ff';const z=wind?10:6;cx.fillRect(ox-z/2,oy-z/2,z,z);break}
  default:drawBossBody(e,x,y,fl,wind,mv)}
  cx.restore();
  if(!e.boss&&e.hp<e.maxHp&&!sp){const w=Math.round(e.r*2.2/2)*2;cx.fillStyle='rgba(0,0,0,0.7)';cx.fillRect(Math.round(e.x/2)*2-w/2,e.y+6,w,4);cx.fillStyle=e.elite?'#ffcf40':'#d84a4a';cx.fillRect(Math.round(e.x/2)*2-w/2,e.y+6,Math.round(w*Math.max(0,e.hp/e.maxHp)/2)*2,4)}
  if(e.burn>0&&Math.random()<0.3)part(e.x+rnd(-e.r,e.r),e.y-rnd(0,e.r*2),{vy:-50,col:'#ff8a3a',size:3,life:0.35});
}
function drawBossBody(e,x,y,fl,wind,mv){
  const a=ACTS[RUN?RUN.act:1];glow(x,y-60,e.r*3.4,a.glow,0.25+(wind?0.2:0));
  if(e.type==='warden'){human(x,y,{bones:1,helm:'#8a8070',plume:'#e8a33d',skin:'#e8e0c8',body:'#3a3028',trim:'#c8bfa8',arm:'#c8bfa8',legs:'#c8bfa8',face:e.face,moving:mv,walk:e.anim*6,flash:e.flash,scale:3});
    const ha=e.face;cx.strokeStyle='#6a5a4a';cx.lineWidth=8;cx.beginPath();cx.moveTo(x+Math.cos(ha)*20,y-50);cx.lineTo(x+Math.cos(ha)*60,y-50+Math.sin(ha)*40);cx.stroke();
    cx.fillStyle=fl?'#fff':'#5a5458';cx.fillRect(Math.round(x+Math.cos(ha)*60)-14,Math.round(y-64+Math.sin(ha)*40),28,28);cx.fillStyle='#8a8488';cx.fillRect(Math.round(x+Math.cos(ha)*60)-14,Math.round(y-64+Math.sin(ha)*40),28,6)}
  else if(e.type==='hexmother'){shadow(x,y+3,e.r*1.3,e.r*0.5,0.5);drawSpr(bake('hexm'+Math.floor(e.anim*4)%2+fl,HEXER[Math.floor(e.anim*4)%2],{o:'#140f16',h:'#4a2a5a',x:'#8a5aa0',d:'#120a18',e:'#ff9aff',r:'#e8a33d'},fl),x,y,3,Math.cos(e.face)<0);
    for(let i=0;i<3;i++){const aa=G.time*2+i*TAU/3;const ox=x+Math.cos(aa)*52,oy=y-60+Math.sin(aa)*18;glow(ox,oy,18,'#c07ae0',0.6);cx.fillStyle='#e0b0ff';cx.fillRect(Math.round(ox)-4,Math.round(oy)-4,8,8)}}
  else{human(x,y,{body:'#2a1e2a',cape:'#6a2a3a',trim:'#e8a33d',skin:'#0a0608',hair:'#0a0608',hairStyle:'bald',eye:a.glow,legs:'#1a1018',arm:'#3a2a3a',face:e.face,moving:mv,walk:e.anim*6,flash:e.flash,scale:3});
    cx.fillStyle='#e8a33d';const cy=y-112;cx.fillRect(x-18,cy,36,8);for(let i=0;i<4;i++)cx.fillRect(x-18+i*10,cy-8,6,8);cx.fillStyle='#ff6a5a';cx.fillRect(x-2,cy+2,4,4);
    drawSword(x+Math.cos(e.face)*24,y-50,e.face+0.6,64,'#9a8a9a',6)}
}
function drawTurret(t){shadow(t.x,t.y+2,20,7);if(GAME_ART.ballista?.naturalWidth){artCell(GAME_ART.ballista,2,0,64,64,t.x,t.y+4);cx.save();cx.imageSmoothingEnabled=false;cx.translate(t.x,t.y-29);cx.scale(1,0.7);cx.rotate(t.ang);const fired=t.cd>0.8,recoil=fired?-2:0;cx.drawImage(GAME_ART.ballista,fired?64:0,0,64,64,-32+recoil,-32,64,64);cx.restore();return}cx.fillStyle='#5a4028';cx.fillRect(t.x-14,t.y-14,28,16);cx.fillStyle='#7a5636';cx.fillRect(t.x-4,t.y-24,8,14);
  cx.save();cx.translate(t.x,t.y-24);cx.rotate(t.ang);cx.fillStyle='#8a6440';cx.fillRect(-6,-3,30,6);cx.strokeStyle='#3a2a1a';cx.lineWidth=2.5;cx.beginPath();cx.arc(10,0,16,-1.3,1.3);cx.stroke();cx.restore()}
function drawChest(c){shadow(c.x,c.y+8,20,6);if(artCell(GAME_ART.props_dungeon,c.open?1:0,1,64,80,c.x,c.y+8,0.9))return;cx.fillStyle='#6a4628';cx.fillRect(c.x-18,c.y-14,36,22);cx.fillStyle=c.open?'#3a2414':'#8a5e34';cx.fillRect(c.x-18,c.y-(c.open?24:20),36,c.open?6:10);cx.fillStyle='#c9a25a';cx.fillRect(c.x-18,c.y-12,36,3);if(!c.open)glow(c.x,c.y-10,50,'#f0c040',0.3+Math.sin(G.time*4)*0.1)}
function drawProj(p){
  const ai={arrow:0,orb:1,bolt:2,moon:3}[p.kind];if(ai!==undefined&&GAME_ART.projectiles?.naturalWidth){const size=p.kind==='orb'?p.r*2.4:p.kind==='moon'?p.r*2.5:32;cx.save();cx.imageSmoothingEnabled=false;cx.translate(p.x,p.y);cx.rotate(p.kind==='moon'?p.ang:Math.atan2(p.vy,p.vx));cx.drawImage(GAME_ART.projectiles,ai*32,0,32,32,-size/2,-size/2,size,size);cx.restore();return}
  if(p.kind==='arrow'){const a=Math.atan2(p.vy,p.vx);cx.strokeStyle='#d8cfb8';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(p.x-Math.cos(a)*14,p.y-Math.sin(a)*14);cx.lineTo(p.x,p.y);cx.stroke();cx.fillStyle='#ff6a4a';cx.beginPath();cx.arc(p.x,p.y,3,0,TAU);cx.fill()}
  else if(p.kind==='orb'){glow(p.x,p.y,p.r*3,p.col,0.55);cx.fillStyle=p.col;cx.beginPath();cx.arc(p.x,p.y,p.r,0,TAU);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(p.x,p.y,p.r*0.4,0,TAU);cx.fill()}
  else if(p.kind==='moon'){cx.save();cx.translate(p.x,p.y);cx.rotate(p.ang);cx.globalAlpha=Math.min(1,p.life*3);glow(0,0,40,'#a8c8ff',0.5);cx.fillStyle='#d8e8ff';cx.beginPath();cx.arc(0,0,p.r,-1.3,1.3);cx.arc(-8,0,p.r*0.9,1.2,-1.2,true);cx.fill();cx.restore();cx.globalAlpha=1}
  else if(p.kind==='bolt'){const a=Math.atan2(p.vy,p.vx);cx.strokeStyle='#c9a25a';cx.lineWidth=3;cx.beginPath();cx.moveTo(p.x-Math.cos(a)*16,p.y-Math.sin(a)*16);cx.lineTo(p.x,p.y);cx.stroke()}
}
function bar(x,y,w,h,f,col,bg='rgba(0,0,0,0.55)'){cx.fillStyle=bg;rr(x,y,w,h,3);cx.fill();cx.fillStyle=col;rr(x+2,y+2,Math.max(0,(w-4)*clamp(f,0,1)),h-4,2);cx.fill();cx.strokeStyle='rgba(234,223,198,0.35)';cx.lineWidth=1;rr(x+0.5,y+0.5,w-1,h-1,3);cx.stroke()}
/* ---- HUD pieces in the iron-and-brass look of the menus ---- */
const HUDG={hp:null,hs:null,boss:null,bhp:1};   // trailing values for the bars' drain effect
function hudPlate(x,y,w,h){x=Math.round(x)+0.5;y=Math.round(y)+0.5;w=Math.round(w);h=Math.round(h);
  cx.save();cx.shadowColor='rgba(0,0,0,0.55)';cx.shadowBlur=12;cx.shadowOffsetY=4;
  const g=cx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(38,29,44,0.94)');g.addColorStop(1,'rgba(23,18,29,0.94)');cx.fillStyle=g;rr(x,y,w,h,4);cx.fill();cx.restore();
  cx.lineWidth=1;cx.strokeStyle='#2a1d12';rr(x,y,w,h,4);cx.stroke();cx.strokeStyle='#6b5236';rr(x+1,y+1,w-2,h-2,3);cx.stroke();
  cx.strokeStyle='rgba(255,255,255,0.05)';cx.beginPath();cx.moveTo(x+3,y+2.5);cx.lineTo(x+w-3,y+2.5);cx.stroke();
  // brass rivets in the corners
  for(const[rx,ry]of[[x+5,y+5],[x+w-5,y+5],[x+5,y+h-5],[x+w-5,y+h-5]]){cx.fillStyle='#6e4c22';cx.beginPath();cx.arc(rx,ry,2,0,TAU);cx.fill();cx.fillStyle='#e7c88a';cx.beginPath();cx.arc(rx-0.4,ry-0.4,1,0,TAU);cx.fill()}}
function hudBar(x,y,w,h,f,trail,cols){x=Math.round(x);y=Math.round(y);
  cx.fillStyle='#0d0b12';rr(x,y,w,h,3);cx.fill();
  const iw=w-4,ih=h-4;
  if(trail>f){cx.fillStyle='rgba(255,226,180,0.55)';rr(x+2,y+2,Math.max(0,iw*trail),ih,2);cx.fill()}
  if(f>0){const g=cx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,cols[0]);g.addColorStop(1,cols[1]);cx.fillStyle=g;rr(x+2,y+2,Math.max(2,iw*f),ih,2);cx.fill();
    cx.fillStyle='rgba(255,255,255,0.22)';cx.fillRect(x+3,y+3,Math.max(0,iw*f-2),Math.max(1,Math.floor(ih/3)))}
  // faint segment ticks every tenth
  cx.fillStyle='rgba(0,0,0,0.28)';for(let i=1;i<10;i++)cx.fillRect(x+2+Math.round(iw*i/10),y+2,1,ih);
  cx.strokeStyle='#a7834b';cx.lineWidth=1;rr(x+0.5,y+0.5,w-1,h-1,3);cx.stroke()}
function mobileHudTop(){
  const card=$('charCard');
  return card&&!card.hidden?card.offsetTop+card.offsetHeight+5:HUD_SAFE.top+12;
}
function drawHUD(){
  if(G.touch&&G.modal)return;
  const sc=G.scene,L=G.touch?Math.max(8,HUD_SAFE.left+3):12,top=12;
  cx.textAlign='left';
  // the character card (level, XP, points) is a button at the top left, from equipment.js;
  // everything else on the left starts below it
  const card=document.getElementById('charCard'),topL=G.touch?mobileHudTop():card&&!card.hidden?top+card.offsetHeight+10:top;
  const pk=GAME_ART.pickups&&GAME_ART.pickups.naturalWidth?GAME_ART.pickups:null;
  // ---- expedition plaque: health, draughts, spin, ward, blessings ----
  const statusHeight=(sc.combat||RUN)?HUD_ART.drawStatus(sc,L,topL):0;
  // ---- purse plaque, top right, left of the equipment and pause buttons ----
  if(!G.touch){const gold=RUN?Math.floor(RUN.gold):SAVE.gold,sh=RUN?RUN.shards:SAVE.shards;cx.font=`700 15px ${FONT_P}`;
    const t1=`${gold}`,t2=`${sh}`,tw=Math.max(cx.measureText(t1).width,cx.measureText(t2).width),pw=tw+(RUN&&W>=640?92:48),px=W-(W<560?12:162)-pw,ph=54,pt=W<560?(sc.combat||RUN?topL+statusHeight+10:topL+66):top;hudPlate(px,pt-2,pw,ph);
    [[0,t1,pt+5,'#f6c84a'],[1,t2,pt+27,'#b0d0ff']].forEach(([i,t,y,col])=>{if(UPDATE_ART.has(i?'shard_shimmer':'coin_spin'))UPDATE_ART.draw(i?'shard_shimmer':'coin_spin',0,0,px+18,y+9,20,cx,false,true);else if(pk){cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(pk,i*16,0,16,16,px+9,y,18,18);cx.restore()}
      cx.textAlign='left';cx.fillStyle=col;cx.fillText(t,px+32,y+14)});
    if(RUN&&W>=640){cx.textAlign='right';cx.font=`500 11px ${FONT_P}`;cx.fillStyle='#a99c86';cx.fillText('this run',px+pw-9,pt+19);cx.fillText('carried',px+pw-9,pt+41)}}
  // ---- objective bars: Heartstone (top centre) and boss (bottom) ----
  cx.textAlign='center';
  if(sc.type==='siege'&&HS){const w=Math.min(G.touch?230:320,W*0.5),y=G.touch?topL+statusHeight+8:W<560?topL+statusHeight+8:top;hudPlate(W/2-w/2-10,y-2,w+20,44);
    cx.font=`700 13px ${FONT_P}`;cx.fillStyle='#7ee8c6';cx.fillText(`Heartstone · wave ${Math.max(1,sc.wave)} of 3`,W/2,y+14);
    const hf=clamp(HS.hp/HS.maxHp,0,1);HUDG.hs=HUDG.hs==null?hf:hf>HUDG.hs?hf:Math.max(hf,HUDG.hs-0.01);hudBar(W/2-w/2,y+21,w,12,hf,HUDG.hs,hf>0.3?['#8af0d0','#2e9a7e']:['#ff8a6a','#b8322a'])}
  const boss=enemies.find(e=>e.boss&&!e.dead);
  if(boss){const landscape=G.touch&&W>H;
    const y=G.touch?(landscape?H-HUD_SAFE.bottom-(W<710?67:22):topL+statusHeight+50):H-56;
    const bw=G.touch?Math.min(landscape?216:260,W*.67):Math.min(350,W-28);
    const arenaPlate=(boss.arenaFoe||boss.nameplate)&&typeof BOSS_ARENA!=='undefined'&&BOSS_ARENA.paintNameplate(boss.type,W/2,y-4,bw,G.touch?38:80);
    const w=arenaPlate?arenaPlate.width*.9:G.touch?bw:Math.min(440,W-40);
    if(!arenaPlate){const rim=G.touch?9:14;hudPlate(W/2-w/2-rim,y-(G.touch?20:34),w+rim*2,G.touch?34:58)}
    const maxName=arenaPlate?arenaPlate.width*.58:w;
    const nameY=arenaPlate?arenaPlate.centerY:y-9;
    cx.save();
    if(arenaPlate)cx.textBaseline='middle';
    const nameSize=G.touch?15:arenaPlate&&W<450?17:20;
    cx.font=`700 ${nameSize}px ${FONT_D}`;
    if(arenaPlate){
      const measured=cx.measureText(boss.name).width;
      if(measured>maxName)cx.font=`700 ${Math.floor(nameSize*maxName/measured)}px ${FONT_D}`;
    }
    cx.lineWidth=4;cx.strokeStyle='rgba(10,6,8,0.8)';cx.strokeText(boss.name,W/2,nameY,maxName);cx.fillStyle='#f0dcb4';cx.fillText(boss.name,W/2,nameY,maxName);
    cx.restore();
    const bf=clamp(boss.hp/boss.maxHp,0,1);if(HUDG.boss!==boss){HUDG.boss=boss;HUDG.bhp=bf}HUDG.bhp=Math.max(bf,HUDG.bhp-0.006);
    hudBar(W/2-w/2,y,w,G.touch?9:14,bf,HUDG.bhp,['#e0584a','#7e1a18']);
    // brass diamonds capping the ends of the bar
    for(const ex of[W/2-w/2-6,W/2+w/2+6]){cx.save();cx.translate(ex,y+7);cx.rotate(Math.PI/4);cx.fillStyle='#140f16';cx.fillRect(-6,-6,12,12);cx.fillStyle='#d8a050';cx.fillRect(-4,-4,8,8);cx.restore()}}
  // banner
  if(G.banner){const b=G.banner,a=Math.min(1,b.t*2,(b.max-b.t)*4);cx.globalAlpha=a;cx.font=`700 ${Math.min(G.touch?31:64,W*(G.touch ? .085 : .12))}px ${FONT_D}`;cx.fillStyle='#e8a33d';cx.strokeStyle='rgba(0,0,0,0.6)';cx.lineWidth=G.touch?4:6;const y=G.touch?Math.max(H*.28,topL+statusHeight+(boss&&W<=H?69:24)):H*.3;cx.strokeText(b.txt,W/2,y,W-24);cx.fillText(b.txt,W/2,y,W-24);
    if(b.sub){const subY=y+(G.touch?19:32);cx.font=`500 ${Math.min(G.touch?14:20,W*.045)}px ${FONT_P}`;cx.lineWidth=4;cx.strokeText(b.sub,W/2,subY,W-28);cx.fillStyle='#eadfc6';cx.fillText(b.sub,W/2,subY,W-28)}cx.globalAlpha=1}
  // location name in village
  if(!sc.combat){const top=topL+4;cx.textAlign='left';cx.lineJoin='round';
    // place name in the display face with a dark outline, a short brass rule, then the hint
    cx.font=`700 ${G.touch?18:24}px ${FONT_D}`;cx.lineWidth=5;cx.strokeStyle='rgba(10,6,12,0.75)';cx.strokeText(sc.label,L,top+20);cx.fillStyle='#f0dcb4';cx.fillText(sc.label,L,top+20);
    const lw=Math.min(cx.measureText(sc.label).width+24,260),gr=cx.createLinearGradient(L,0,L+lw,0);gr.addColorStop(0,'rgba(200,150,80,0.9)');gr.addColorStop(1,'rgba(200,150,80,0)');
    cx.fillStyle=gr;cx.fillRect(L,top+27,lw,2);cx.save();cx.translate(L+3,top+28);cx.rotate(Math.PI/4);cx.fillStyle='#e8a33d';cx.fillRect(-3,-3,6,6);cx.restore();
    const hint=sc.hint||(sc.type==='village'?(W<640?'Enter doors. E: talk nearby.':'Walk into doors to enter. Captain Hale waits at the north gate.'):'Walk onto the mat to leave');
    if(!G.touch||sc.hint){const width=W-L-(G.touch?HUD_SAFE.right+12:12);cx.font=`500 ${G.touch?11:13}px ${FONT_P}`;cx.lineWidth=3;cx.strokeStyle='rgba(10,6,12,0.7)';cx.strokeText(hint,L,top+46,width);cx.fillStyle='#cfc4b2';cx.fillText(hint,L,top+46,width)}}
}
function drawFlask(x,y){if(GAME_ART.pickups?.naturalWidth){cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(GAME_ART.pickups,48,0,16,16,x-8,y-9,16,16);cx.restore();return}cx.fillStyle='#8ae07a';cx.beginPath();cx.arc(x,y+2,5,0,TAU);cx.fill();cx.fillRect(x-2,y-6,4,5);cx.fillStyle='#d8c098';cx.fillRect(x-2.5,y-8,5,2)}

/* ============================== touch UI sync ============================== */
function syncTouch(){if(G.touch&&typeof MOBILE_INPUT!=='undefined')MOBILE_INPUT.sync()}

/* ============================== loop ============================== */
let last=performance.now();
// a frame-rate limit draws on a fixed schedule (one frame every 1000/cap ms), so it holds the cap on 60, 120 or 144 Hz screens
let frameDue=0;
function frame(now){
  if(GFX.fpsCap){const step=1000/GFX.fpsCap;if(frameDue-now>step*2)frameDue=now;if(now<frameDue-1){requestAnimationFrame(frame);return}frameDue=Math.max(frameDue+step,now-step*0.5)}else frameDue=now;
  GFX.frames=(GFX.frames||0)+1;   // counted for the frame-rate meter
  const dt=Math.min(0.05,(now-last)/1000);last=now;try{update(dt);render();syncTouch()}catch(err){console.error(err)}unstick(dt);requestAnimationFrame(frame)}
// Safety net: if the game is paused for a menu but no menu is on screen (a screen failed to open), free it after a moment
// so the knight and the HUD buttons never stay locked. The fade into a new game and the cottage editor pause on purpose.
let stuckT=0;
function unstick(dt){
  const onPurpose=!G.started||G.fade>0||G.fadeDir||document.querySelector('.overlay:not([hidden]):not(#title),#dlg:not([hidden]),#fadeVeil.is-on')||(typeof COTTAGE_LAYOUT!=='undefined'&&COTTAGE_LAYOUT.active);
  if(!G.modal||onPurpose){stuckT=0;return}
  stuckT+=dt;if(stuckT>0.75){stuckT=0;G.modal=false;clearKeys();console.warn('The game was paused with no menu on screen; it has been freed.')}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.started&&!G.modal&&RUN&&GFX.autoPause!==false)togglePause()});

$('startBtn').addEventListener('click',()=>{auInit();$('title').hidden=true;G.started=true;$('pauseBtn').hidden=false;newPlayer(285,1140);enterVillage('home');sfx('bless');
  if(freshStart()){setTimeout(()=>{if(!G.modal&&freshStart())dialog('Elder Maud','Over here, by the well! Come and talk to me before you go anywhere.',[{label:'Coming.'}])},700)}});
requestAnimationFrame(frame);
window.__G={G,get P(){return P},get RUN(){return RUN},get enemies(){return enemies},SAVE:()=>SAVE,startRun,enterSiege,enterRoom,advance};

