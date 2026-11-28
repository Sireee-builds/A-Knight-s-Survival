/* Ravenmoor sound and music.
   Everything is made in code with Web Audio, so no audio files are needed. Each place has its own music:
   Thornwick by day and by night, indoors, each act of the Spire, the bastion siege and boss fights. There is also ambience
   (birds, crickets, dripping halls), footsteps, new sound effects, and Music and Sound volume in the pause menu.

   To use real recordings instead (see ASSETS-NEEDED.md), put the files in assets/audio/sfx/ or assets/audio/music/
   and add their names below, e.g.  sfx:['hit','coin'], music:['village_day'].  Use .ogg files, or change EXT to 'mp3'. */
const AUDIO_FILES={sfx:['hoe','water','harvest','egg','cluck','crow','cook'],music:[],EXT:'ogg'};   // the farm's recorded sounds (assets/audio/sfx/)

const SOUND=(()=>{
const PREF_KEY='ravenmoor-audio';
let pref={music:0.55,sfx:0.8};try{Object.assign(pref,JSON.parse(localStorage.getItem(PREF_KEY)||'{}'))}catch(e){}
function savePref(){try{localStorage.setItem(PREF_KEY,JSON.stringify(pref))}catch(e){}}

/* ---------- buses ---------- */
let bus=null;
function ensure(){if(bus||!AU.ctx)return !!bus;const c=AU.ctx;
  const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(c.destination);
  const master=c.createGain();master.gain.value=1.8;master.connect(comp);
  const sfxG=c.createGain(),musG=c.createGain(),ambG=c.createGain();sfxG.connect(master);musG.connect(master);ambG.connect(master);
  // a small echo for the music, so the halls feel big
  const dl=c.createDelay(1);dl.delayTime.value=0.33;const fb=c.createGain();fb.gain.value=0.28;const wet=c.createGain();wet.gain.value=0.22;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;
  const musIn=c.createGain();musIn.connect(musG);musIn.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(musG);
  bus={master,sfx:sfxG,mus:musG,musIn,amb:ambG};applyVol();return true}
function applyVol(){if(!bus)return;const t=AU.ctx.currentTime;bus.master.gain.setTargetAtTime(1.8*(pref.master??1),t,0.05);bus.sfx.gain.setTargetAtTime(AU.on?pref.sfx:0,t,0.05);bus.mus.gain.setTargetAtTime(AU.on?pref.music*0.9:0,t,0.3);bus.amb.gain.setTargetAtTime(AU.on?pref.sfx*0.8:0,t,0.3)}

/* sound effects go through the sfx bus (same sounds as before, now with a volume control) */
tone=function(f,d,type='square',v=0.06,slide=0,delay=0,out){if(!AU.ctx||!AU.on||!ensure())return;try{const t=AU.ctx.currentTime+delay;const o=AU.ctx.createOscillator(),g=AU.ctx.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g).connect(out||bus.sfx);o.start(t);o.stop(t+d+0.02)}catch(e){}};
let NBUF=null;function nbuf(){if(!NBUF){const c=AU.ctx;NBUF=c.createBuffer(1,c.sampleRate,c.sampleRate);const ch=NBUF.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1}return NBUF}
noise=function(d,v=0.08,freq=1500,type='lowpass',delay=0,out){if(!AU.ctx||!AU.on||!ensure())return;try{
  const t=AU.ctx.currentTime+delay,s=AU.ctx.createBufferSource(),f=AU.ctx.createBiquadFilter(),g=AU.ctx.createGain();s.buffer=nbuf();f.type=type;f.frequency.value=freq;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);s.connect(f).connect(g).connect(out||bus.sfx);s.start(t,Math.random()*0.5);s.stop(t+d+0.02)}catch(e){}};

/* ---------- recorded files, when listed in AUDIO_FILES ---------- */
const FILES={sfx:{},music:{}};
for(const k of['sfx','music'])for(const n of AUDIO_FILES[k]){const a=new Audio(`assets/audio/${k}/${n}.${AUDIO_FILES.EXT}`);a.preload='auto';if(k==='music')a.loop=true;FILES[k][n]=a}
function playFile(n){const a=FILES.sfx[n];if(!a)return false;try{const b=a.cloneNode();b.volume=Math.min(1,pref.sfx);b.play().catch(()=>{})}catch(e){}return true}

/* ---------- extra sound effects ---------- */
const _sfx=sfx;
sfx=function(name){auInit();ensure();if(!AU.on)return;if(playFile(name))return;
  switch(name){
  case'explode':noise(0.6,0.16,400);noise(0.35,0.08,1800,'bandpass',0.03);tone(60,0.5,'sine',0.14,-25);return;
  case'block':tone(1900,0.09,'square',0.03,-600);tone(2600,0.12,'triangle',0.03,0,0.01);noise(0.05,0.05,4000,'highpass');return;
  case'relic':[659,831,988,1319,1661].forEach((f,i)=>tone(f,0.5,'sine',0.035,0,i*0.08));noise(0.6,0.02,6000,'highpass',0.1);return;
  case'axe':noise(0.12,0.05,1800,'bandpass');tone(500,0.08,'triangle',0.02,-200);return;
  case'cry':tone(150,0.6,'sawtooth',0.07,60);tone(225,0.6,'sawtooth',0.05,90);noise(0.5,0.08,900,'bandpass');return;
  case'blink':tone(900,0.25,'sine',0.04,-700);noise(0.2,0.03,3000,'bandpass');return;
  case'wake':noise(0.5,0.1,250);tone(55,0.6,'square',0.04,20);[0,0.15,0.3].forEach(d=>noise(0.08,0.05,1200,'bandpass',d));return;
  case'swell':tone(120,0.8,'sine',0.06,200);noise(0.8,0.03,500);return;
  case'chest':tone(180,0.2,'square',0.03,60);noise(0.2,0.05,900);[784,988,1175].forEach((f,i)=>tone(f,0.25,'triangle',0.03,0,0.15+i*0.06));return;
  case'step':noise(0.05,G.scene&&G.scene.type==='village'?0.025:0.03,G.scene&&G.scene.type==='village'?700:1300);return;
  case'boss':tone(55,1.4,'sawtooth',0.07,-10);tone(82,1.4,'sawtooth',0.05,-15);noise(1.2,0.06,300);return;
  }
  return _sfx.apply(this,arguments)};

/* ---------- instruments for the music ---------- */
function osc(type,f,t,d,v,out,o={}){const c=AU.ctx,n=c.createOscillator(),g=c.createGain();n.type=type;n.frequency.setValueAtTime(f,t);if(o.det)n.detune.value=o.det;
  const a=o.a||0.005;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  let last=n;if(o.lp){const f2=c.createBiquadFilter();f2.type='lowpass';f2.frequency.value=o.lp;n.connect(f2);last=f2}last.connect(g).connect(out);n.start(t);n.stop(t+d+0.05)}
const INST={
  pluck:(f,t,d,v,out)=>{osc('triangle',f,t,Math.min(d,0.9),v,out,{lp:2400});osc('sine',f*2,t,0.25,v*0.3,out)},
  bell:(f,t,d,v,out)=>{osc('sine',f,t,2.2,v,out);osc('sine',f*2.76,t,1.1,v*0.25,out);osc('sine',f*5.4,t,0.5,v*0.1,out)},
  pad:(f,t,d,v,out)=>{osc('sawtooth',f,t,d,v,out,{a:d*0.4,lp:900,det:-7});osc('sawtooth',f,t,d,v,out,{a:d*0.4,lp:900,det:7})},
  bass:(f,t,d,v,out)=>{osc('triangle',f,t,d,v,out,{lp:600});osc('sine',f/2,t,d,v*0.6,out)},
  brass:(f,t,d,v,out)=>{osc('sawtooth',f,t,d,v,out,{a:0.03,lp:1400});osc('square',f*1.005,t,d,v*0.4,out,{a:0.03,lp:1000})},
  flute:(f,t,d,v,out)=>{osc('sine',f,t,d,v,out,{a:0.06});osc('triangle',f*2,t,d,v*0.08,out,{a:0.06})},
  kick:(t,v,out)=>{const c=AU.ctx,n=c.createOscillator(),g=c.createGain();n.frequency.setValueAtTime(120,t);n.frequency.exponentialRampToValueAtTime(40,t+0.18);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.3);n.connect(g).connect(out);n.start(t);n.stop(t+0.32)},
  tom:(t,v,out)=>{const c=AU.ctx,n=c.createOscillator(),g=c.createGain();n.frequency.setValueAtTime(180,t);n.frequency.exponentialRampToValueAtTime(90,t+0.2);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.35);n.connect(g).connect(out);n.start(t);n.stop(t+0.4)},
  hat:(t,v,out)=>{const c=AU.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nbuf();f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.05);s.connect(f).connect(g).connect(out);s.start(t,Math.random()*0.5);s.stop(t+0.06)},
  snare:(t,v,out)=>{const c=AU.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nbuf();f.type='bandpass';f.frequency.value=1800;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.16);s.connect(f).connect(g).connect(out);s.start(t,Math.random()*0.5);s.stop(t+0.18);osc('triangle',200,t,0.08,v*0.5,out)},
};

/* ---------- the tracks ----------
   root = MIDI note, mode = scale steps, prog = chord degree per bar, 8 eighth-note steps per bar.
   bass/arp patterns hold scale degrees above the chord root (null = rest). lead = chance of a melody note each step. */
const M={ionian:[0,2,4,5,7,9,11],dorian:[0,2,3,5,7,9,10],aeolian:[0,2,3,5,7,8,10],phrygian:[0,1,3,5,7,8,10],harm:[0,2,3,5,7,8,11]};
const TRACKS={
  village_day:{bpm:88,root:50,mode:M.dorian,prog:[0,6,3,0,0,6,4,0],vol:0.8,
    pad:{inst:'pad',v:0.022},bass:{p:[0,null,null,null,4,null,null,null],v:0.09},arp:{inst:'pluck',p:[7,9,11,9,7,9,11,14],v:0.035},lead:{inst:'flute',chance:0.35,v:0.05,oct:14,len:2}},
  interior:{bpm:96,root:55,mode:M.ionian,prog:[0,3,4,0,5,3,4,0],vol:0.6,
    bass:{p:[0,null,4,null,0,null,4,null],v:0.08},arp:{inst:'pluck',p:[7,9,11,null,9,11,7,null],v:0.04},lead:{inst:'pluck',chance:0.4,v:0.04,oct:14,len:1},drums:{k:[1,0,0,0,1,0,0,0],h:[0,0,1,0,0,0,1,0],v:0.18}},
  village_night:{bpm:58,root:45,mode:M.aeolian,prog:[0,5,3,4],vol:0.7,
    pad:{inst:'pad',v:0.02},bass:{p:[0,null,null,null,null,null,null,null],v:0.07},lead:{inst:'bell',chance:0.14,v:0.03,oct:14,len:4}},
  act1:{bpm:74,root:40,mode:M.phrygian,prog:[0,0,1,0,0,0,6,1],vol:0.9,
    pad:{inst:'pad',v:0.024,fifth:true},bass:{p:[0,null,1,null,0,null,2,1],v:0.1},drums:{t:[1,0,0,0,0,0,1,0],v:0.25},lead:{inst:'flute',chance:0.12,v:0.035,oct:14,len:3}},
  act2:{bpm:66,root:49,mode:M.aeolian,prog:[0,5,6,4],vol:0.85,
    pad:{inst:'pad',v:0.022},arp:{inst:'bell',p:[7,null,null,9,null,null,11,null],v:0.022},bass:{p:[0,null,null,null,0,null,null,null],v:0.08},lead:{inst:'bell',chance:0.1,v:0.025,oct:14,len:4}},
  act3:{bpm:92,root:38,mode:M.harm,prog:[0,0,5,4,0,0,1,4],vol:0.9,
    pad:{inst:'pad',v:0.02,fifth:true},bass:{p:[0,0,7,0,0,0,6,4],v:0.1},drums:{k:[1,0,0,0,1,0,0,0],t:[0,0,0,1,0,0,1,0],h:[0,1,0,1,0,1,0,1],v:0.25},lead:{inst:'brass',chance:0.14,v:0.03,oct:7,len:2}},
  siege:{bpm:124,root:40,mode:M.aeolian,prog:[0,0,5,6,0,0,3,4],vol:0.9,
    bass:{p:[0,0,7,0,0,0,7,0],v:0.1},arp:{inst:'brass',p:[7,null,null,7,null,null,9,null],v:0.03},drums:{k:[1,0,0,1,1,0,0,0],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],v:0.28}},
  // the Thornwood: an uneasy woodland folk tune, flute over a slow drone and soft hand drum
  forest:{bpm:80,root:45,mode:M.dorian,prog:[0,0,6,5,0,3,6,4],vol:0.8,
    pad:{inst:'pad',v:0.02,fifth:true},bass:{p:[0,null,null,0,null,null,4,null],v:0.08},arp:{inst:'pluck',p:[7,null,9,null,7,null,11,null],v:0.028},drums:{t:[1,0,0,0,0,0,1,0],v:0.16},lead:{inst:'flute',chance:0.22,v:0.04,oct:14,len:3}},
  boss:{bpm:138,root:38,mode:M.harm,prog:[0,0,1,0,0,0,4,6],vol:1,
    pad:{inst:'pad',v:0.018,fifth:true},bass:{p:[0,0,0,1,0,0,7,6],v:0.11},arp:{inst:'brass',p:[7,null,7,null,8,null,7,null],v:0.035},drums:{k:[1,0,1,0,1,0,1,1],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],v:0.3}},
};
const mtof=m=>440*Math.pow(2,(m-69)/12);
function deg(tr,d){const n=tr.mode.length,o=Math.floor(d/n),i=((d%n)+n)%n;return tr.root+tr.mode[i]+12*o}
function seeded(s){return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

let cur=null;   // {name, tr, gain, step, next, el}
const playing=[];
function startTrack(name){
  if(cur&&cur.name===name)return;
  const c=AU.ctx,t=c.currentTime;
  if(cur){const g=cur.gain;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0.0001,t+1.6);const old=cur;old.stopAt=t+1.7;if(old.el){const el=old.el;let v=el.volume;const iv=setInterval(()=>{v-=0.06;if(v<=0){el.pause();clearInterval(iv)}else el.volume=v},100)}}
  if(!name){cur=null;return}
  const g=c.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(TRACKS[name].vol,t+2);g.connect(bus.musIn);
  cur={name,tr:TRACKS[name],gain:g,step:0,next:t+0.1};
  if(FILES.music[name]){const el=FILES.music[name];el.currentTime=0;el.volume=pref.music;el.play().catch(()=>{});cur.el=el}
  playing.push(cur)}
function schedule(){
  if(!AU.ctx||!bus)return;const now=AU.ctx.currentTime;
  for(let i=playing.length-1;i>=0;i--){const p=playing[i];if(p.stopAt&&now>p.stopAt){p.gain.disconnect();playing.splice(i,1);continue}
    if(p.el)continue;   // a recorded track is playing instead
    const tr=p.tr,sd=60/tr.bpm/2;
    while(p.next<now+0.25){
      if(!p.stopAt||p.next<p.stopAt)playStep(p,tr,p.step,p.next,sd);
      p.step++;p.next+=sd}}}
function playStep(p,tr,s,t,sd){
  const bar=Math.floor(s/8)%tr.prog.length,st=s%8,ch=tr.prog[bar],out=p.gain,rand=seeded(bar*977+st*131+(Math.floor(s/(8*tr.prog.length))%2)*7);
  if(tr.pad&&st===0){const d=sd*8;for(const k of tr.pad.fifth?[0,4,7]:[0,2,4])INST.pad(mtof(deg(tr,ch+k)+12),t,d*1.05,tr.pad.v,out)}
  if(tr.bass){const b=tr.bass.p[st];if(b!==null&&b!==undefined)INST.bass(mtof(deg(tr,ch+b)),t,sd*1.8,tr.bass.v,out)}
  if(tr.arp){const a=tr.arp.p[st];if(a!==null&&a!==undefined)INST[tr.arp.inst](mtof(deg(tr,ch+a)),t,sd*2,tr.arp.v,out)}
  if(tr.lead&&rand()<tr.lead.chance){const d=[0,2,4,7,2,4][Math.floor(rand()*6)]+(rand()<0.3?1:0);INST[tr.lead.inst](mtof(deg(tr,ch+d+tr.lead.oct)),t,sd*tr.lead.len*1.5,tr.lead.v,out)}
  if(tr.drums){const D=tr.drums;if(D.k&&D.k[st])INST.kick(t,D.v,out);if(D.s&&D.s[st])INST.snare(t,D.v*0.5,out);if(D.h&&D.h[st])INST.hat(t,D.v*0.18,out);if(D.t&&D.t[st])INST.tom(t,D.v*0.8,out)}}

/* ---------- ambience ---------- */
let ambT=0;
function ambience(dt,sc){ambT-=dt;if(ambT>0||!bus)return;const out=bus.amb,night=typeof VILLAGE_LIFE!=='undefined'&&VILLAGE_LIFE.isNight();
  if(sc.type==='village'){if(night){ambT=rnd(0.15,0.5);const f=rnd(4200,4800);for(let i=0;i<3;i++)tone(f,0.03,'sine',0.006,0,i*0.06,out)}   // crickets
    else{ambT=rnd(2,6);const f=rnd(2200,3400),n=2+Math.floor(rnd(0,4));for(let i=0;i<n;i++)tone(f+rnd(-200,300),0.08,'sine',0.012,rnd(300,700),i*0.12,out)}}   // birdsong
  else if(sc.combat){ambT=rnd(1.5,4);if(Math.random()<0.6){const f=rnd(1400,2400);tone(f,0.12,'sine',0.014,-f*0.4,0,out);tone(f*1.5,0.08,'sine',0.006,0,0.05,out)}else noise(2.5,0.012,400,'lowpass',0,out)}  // drips and wind
  else if(sc.type==='interior'){ambT=rnd(0.3,0.9);noise(0.12,0.006,900,'bandpass',0,out)}}   // the hearth crackles

/* ---------- which music plays where ---------- */
function wanted(){const sc=G.scene;if(!G.started||!sc)return null;
  if(sc.combat){if(enemies.some(e=>e.boss&&!e.dead))return'boss';if(sc.type==='siege')return'siege';if(sc.type==='wild')return'forest';return'act'+Math.min(3,(RUN&&RUN.act)||1)}
  if(sc.type==='interior')return'interior';
  return typeof VILLAGE_LIFE!=='undefined'&&VILLAGE_LIFE.isNight()?'village_night':'village_day'}
let lastStep=null,lastBoss=false;
const _upd=update;
update=function(dt){_upd.apply(this,arguments);
  if(!AU.ctx||!AU.on||!ensure())return;
  const w=wanted();if(w!==(cur&&cur.name))startTrack(w);
  schedule();
  if(G.scene&&!G.modal)ambience(dt,G.scene);
  if(P&&G.scene){const s=P.lastStep;if(s!==lastStep&&P.moving&&!(P.dodgeT>0))sfx('step');lastStep=s}
  const boss=enemies.some(e=>e.boss&&!e.dead&&e.state!=='spawn');if(boss&&!lastBoss)sfx('boss');lastBoss=boss};
// keep the music scheduled even when the tab is in the background for a moment
setInterval(()=>{if(AU.ctx&&bus)schedule()},120);

/* ---------- the pause menu: Music and Sound volume ---------- */
const LEVELS=[0,0.25,0.55,0.8,1];
function label(n,v){return `${n}: ${v===0?'off':Math.round(v*100)+'%'}`}
{const sb=$('soundBtn');
  if(sb){const fresh=sb.cloneNode(true);sb.replaceWith(fresh);   // replace the old on/off toggle with a volume step
    const step=k=>{const i=LEVELS.findIndex(v=>v>pref[k]+0.001);pref[k]=i<0?0:LEVELS[i];savePref()};
    fresh.textContent=label('Sound',pref.sfx);fresh.addEventListener('click',()=>{step('sfx');AU.on=true;fresh.textContent=label('Sound',pref.sfx);applyVol();sfx('blip')});
    const mb=document.createElement('button');mb.className=fresh.className;mb.id='musicBtn';mb.textContent=label('Music',pref.music);fresh.after(mb);
    mb.addEventListener('click',()=>{step('music');mb.textContent=label('Music',pref.music);applyVol();for(const k in FILES.music)FILES.music[k].volume=pref.music})}}
// M toggles the music quickly
addEventListener('keydown',e=>{if(e.code==='KeyM'&&G.started&&!(document.activeElement&&document.activeElement.tagName==='INPUT')){pref.music=pref.music>0?0:0.55;savePref();applyVol();const mb=$('musicBtn');if(mb)mb.textContent=label('Music',pref.music)}});
// start audio on the very first touch or key, as browsers require
for(const ev of['pointerdown','keydown'])addEventListener(ev,()=>{auInit();if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume();ensure()},{passive:true});

return{startTrack,TRACKS,pref,applyVol,wanted,savePref,FILES}})();
