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
  if(o.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=4.6+o.vib*0.8;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*0.006,t+Math.min(0.5,d*0.6));l.connect(lg).connect(n.frequency);l.start(t);l.stop(t+d+0.05)}   // a gentle vibrato that grows in
  const a=Math.min(o.a||0.005,d*0.5);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  let last=n;if(o.lp){const f2=c.createBiquadFilter();f2.type='lowpass';f2.frequency.value=o.lp;n.connect(f2);last=f2}
  if(o.bp){const f3=c.createBiquadFilter();f3.type='bandpass';f3.frequency.value=o.bp;f3.Q.value=1.1;last.connect(f3);last=f3}last.connect(g).connect(out);n.start(t);n.stop(t+d+0.05)}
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
  // the other villages' instruments
  harp:(f,t,d,v,out)=>{osc('triangle',f,t,1.5,v,out,{lp:3200});osc('sine',f*2,t,0.45,v*0.22,out)},
  glass:(f,t,d,v,out)=>{osc('sine',f,t,2.4,v,out,{det:5});osc('sine',f,t,2.4,v*0.6,out,{det:-5});osc('sine',f*4,t,0.5,v*0.1,out)},
  strings:(f,t,d,v,out)=>{const a=Math.min(0.14,d*0.3);osc('sawtooth',f,t,d,v,out,{a,lp:1700,det:-6,vib:1});osc('sawtooth',f,t,d,v*0.8,out,{a,lp:1700,det:6,vib:1})},
  horn:(f,t,d,v,out)=>{osc('sawtooth',f,t,d,v,out,{a:0.06,lp:950,vib:0.5});osc('triangle',f,t,d,v*0.6,out,{a:0.05})},
  choir:(f,t,d,v,out)=>{const a=Math.max(0.25,d*0.35);for(const det of[-9,0,9])osc('sawtooth',f,t,d,v*0.55,out,{a,lp:2400,bp:850,det,vib:1})},
  anvil:(t,v,out)=>{osc('sine',1180,t,0.9,v*0.22,out);osc('sine',1180*2.76,t,0.35,v*0.1,out);osc('square',1770,t,0.04,v*0.06,out);INST.burst(t,0.04,v*0.3,5000,'highpass',out)},
  taiko:(t,v,out)=>{const c=AU.ctx,n=c.createOscillator(),g=c.createGain();n.frequency.setValueAtTime(95,t);n.frequency.exponentialRampToValueAtTime(48,t+0.35);g.gain.setValueAtTime(v*1.1,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.7);n.connect(g).connect(out);n.start(t);n.stop(t+0.72);INST.burst(t,0.12,v*0.25,320,'lowpass',out)},
  drop:(t,v,out)=>{if(Math.random()<0.4)return;const f=700+Math.random()*700;const c=AU.ctx,n=c.createOscillator(),g=c.createGain();n.type='sine';n.frequency.setValueAtTime(f,t);n.frequency.exponentialRampToValueAtTime(f*2.1,t+0.07);g.gain.setValueAtTime(v*0.3,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.14);n.connect(g).connect(out);n.start(t);n.stop(t+0.16)},
  burst:(t,d,v,freq,type,out)=>{const c=AU.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nbuf();f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);s.connect(f).connect(g).connect(out);s.start(t,Math.random()*0.5);s.stop(t+d+0.02)},
};

/* ---------- the tracks ----------
   root = MIDI note, mode = scale steps, prog = chord degree per bar, 8 eighth-note steps per bar.
   bass/arp patterns hold scale degrees above the chord root (null = rest). lead = chance of a melody note each step.
   mels = written melodies: one eighth note per token, 8 per bar ('|' between bars is only for reading).
     A number is a scale degree above the key's root (7 = one octave up), with # or b to raise or lower it a semitone.
     '-' holds the note before it, '.' is a rest. oct shifts the whole line by scale degrees. */
const M={ionian:[0,2,4,5,7,9,11],dorian:[0,2,3,5,7,9,10],aeolian:[0,2,3,5,7,8,10],phrygian:[0,1,3,5,7,8,10],harm:[0,2,3,5,7,8,11],lydian:[0,2,4,6,7,9,11],mixo:[0,2,4,5,7,9,10]};
const mel=(inst,v,oct,...bars)=>({inst,v,oct,bars});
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

  /* ----- the other villages: a town theme, chapter music and a boss theme for each ----- */
  // Ashenhold: a forge town. Warm horn over a slow taiko and a far-off anvil, G dorian.
  ashen_town:{bpm:84,root:43,mode:M.dorian,prog:[0,0,3,4,0,6,3,4,2,6,3,0,2,3,4,0],vol:0.6,
    pad:{v:0.019},bass:{p:[0,null,null,0,4,null,null,null],v:0.085},arp:{inst:'pluck',p:[0,null,4,null,7,null,4,null],v:0.022},
    drums:{b:[1,0,0,0,0,0,0,0],a:[0,0,0,0,1,0,0,0],v:0.2},
    mels:[mel('horn',0.042,14,
      '0 - - 2 4 - 3 2','3 - - - . . . .','3 - 4 5 4 - 3 2','1 - - - . . . .',
      '0 - - 2 4 - 5 6','7 - 6 5 4 - . .','3 - - 4 2 - 1 2','0 - - - - - . .',
      '4 - 5 - 6 - 4 -','5 - 4 - 3 - . .','3 - - 2 3 - 4 5','4 - - - . . . .',
      '6 - 7 - 6 5 4 3','3 - - - 2 - 1 -','2 - - 1 0 - 1 2','0 - - - - - . .'),
     mel('strings',0.017,7,
      '. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .',
      '2 - - - - - - -','-1 - - - - - - -','3 - - - - - - -','2 - - - - - - -','4 - - - - - - -','5 - - - - - - -','6 - - - - - - -','4 - - - - - - -')]},
  // Reedhaven: lanterns on the water. A rippling harp, a slow flute and the odd drip, A minor.
  reed_town:{bpm:70,root:45,mode:M.aeolian,prog:[0,5,2,6,0,5,3,4,0,5,2,6,0,5,3,0],vol:0.8,
    pad:{v:0.017},bass:{p:[0,null,null,null,4,null,null,null],v:0.075},arp:{inst:'harp',p:[0,4,7,9,11,9,7,4],v:0.02},
    drums:{w:[0,0,0,0,0,1,0,0],v:0.12},
    mels:[mel('flute',0.045,14,
      '4 - - - 2 - 0 -','0 - - - . . 2 3','4 - - 2 - - 1 -','1 - - - - - . .',
      '4 - - - 5 - 6 -','7 - - - 5 - - -','3 - - 5 4 - 3 -','4 - - - - - . .',
      '7 - - - 6 - 4 -','5 - - - 4 - 2 -','2 - - 4 6 - 4 -','6 - - - 5 - 4 -',
      '2 - - - 1 - 0 -','0 - - - 2 - 3 -','3 - - - 2 - 1 -','0 - - - - - . .')]},
  // Astravale: cold starlight. Glass and bells in E lydian, with long low strings.
  astra_town:{bpm:66,root:52,mode:M.lydian,prog:[0,1,0,1,5,4,1,0],vol:0.85,
    pad:{v:0.015},bass:{p:[0,null,null,null,null,null,4,null],v:0.07},arp:{inst:'glass',p:[7,null,9,11,null,14,null,11],v:0.015},
    mels:[mel('bell',0.03,7,
      '4 - - - 2 - - -','3 - - - 1 - - -','4 - - - 6 - 7 -','8 - - - 7 - - -',
      '5 - - - 4 - 2 -','4 - - - 3 - 1 -','3 - - - 1 - 3 -','0 - - - - - - -'),
     mel('strings',0.014,0,
      '2 - - - - - - -','3 - - - - - - -','4 - - - - - - -','3 - - - - - - -','2 - - - - - - -','1 - - - - - - -','1 - - - - - - -','0 - - - - - - -')]},
  // Aurelhaven: bright and holy, a soft choir and harp in C major. The melody slips to a flat note now and then.
  aurel_town:{bpm:76,root:48,mode:M.ionian,prog:[0,4,5,3,0,4,3,4],vol:0.9,
    pad:{inst:'choir',v:0.013},bass:{p:[0,null,null,null,0,null,null,null],v:0.07},arp:{inst:'harp',p:[0,2,4,7,4,2,null,null],v:0.019},
    mels:[mel('flute',0.04,7,
      '4 - - - 2 - 4 -','6 - - - 4 - - -','5 - - 4 2 - 0 -','3 - - - - - . .',
      '4 - - - 7 - 6 -','8 - - - 6 - 4 -','5 - - 5b 4 - - -','4 - - - 1 - - -')]},
  // Chapters 6 to 10: the Forgotten Pilgrimage. Crypt bells, a hushed choir and toms, E phrygian.
  pilgrim_fight:{bpm:100,root:40,mode:M.phrygian,prog:[0,0,1,0,5,6,1,0],vol:0.9,
    pad:{inst:'choir',v:0.011,fifth:true},bass:{p:[0,null,0,null,1,null,0,null],v:0.095},arp:{inst:'bell',p:[7,null,null,null,null,null,null,null],v:0.028},
    drums:{t:[1,0,0,1,0,0,1,0],h:[0,0,1,0,0,0,1,0],b:[1,0,0,0,0,0,0,0],v:0.24},
    mels:[mel('strings',0.03,14,
      '0 - - 1 0 - -1 -','0 - - - . . 2 3','4 - 3 - 1 - - -','0 - - - . . . .',
      '5 - 4 - 2 - 4 -','6 - 5 - 3 - 1 -','1 - 2 - 1 - 0 -','0 - - - - - . .')]},
  // Chapters 11 to 20: Ashenhold. Hammers and brass, D harmonic minor.
  ashen_fight:{bpm:132,root:38,mode:M.harm,prog:[0,0,5,4,0,0,3,4],vol:0.65,
    pad:{v:0.016,fifth:true},bass:{p:[0,0,7,0,0,0,7,0],v:0.1},
    drums:{b:[1,0,0,0,1,0,0,0],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],a:[0,0,0,1,0,0,0,1],v:0.26},
    mels:[mel('brass',0.032,14,
      '0 - 0 2 4 - 2 -','4 - 5 4 2 - 1 -','2 - 2 4 5 - 4 -','6 - - - 4 - - -',
      '7 - - 6 7 - 4 -','5 - 4 - 2 - 4 -','3 - 2 - 1 - 3 -','1 - - - -1 - - -')]},
  // Chapters 21 to 30: Reedhaven. A running harp, strings and splashes, F# minor.
  reed_fight:{bpm:118,root:42,mode:M.aeolian,prog:[0,5,6,0,0,5,3,4],vol:0.9,
    pad:{v:0.016},bass:{p:[0,null,0,4,0,null,0,4],v:0.095},arp:{inst:'harp',p:[7,4,7,9,7,4,7,11],v:0.02},
    drums:{k:[1,0,0,0,1,0,1,0],s:[0,0,1,0,0,0,1,0],w:[0,0,0,0,0,1,0,0],v:0.22},
    mels:[mel('strings',0.03,14,
      '4 - - - 2 - 0 -','5 - - 4 2 - - -','6 - 5 - 6 - 8 -','7 - - - - - . .',
      '7 - - 8 9 - 7 -','8 - 7 - 5 - - -','3 - 5 - 4 - 3 -','4 - - - 1 - - -')]},
  // Chapters 31 to 40: Astravale. Glass sparkle over a pulsing bass, B dorian.
  astra_fight:{bpm:126,root:47,mode:M.dorian,prog:[0,0,6,3,0,0,2,4],vol:0.9,
    pad:{v:0.016},bass:{p:[0,7,0,7,0,7,4,7],v:0.085},arp:{inst:'glass',p:[7,9,11,14,11,9,7,9],v:0.012},
    drums:{k:[1,0,0,1,0,0,1,0],s:[0,0,1,0,0,0,1,0],h:[0,1,0,1,0,1,0,1],v:0.22},
    mels:[mel('strings',0.028,7,
      '4 - - - 3 - 2 -','1 - 2 - 4 - - -','6 - - - 5 - 4 -','3 - - - - - . .',
      '7 - - - 6 - 7 -','9 - - - 8 - 7 -','8 - 9 - 8 - 6 -','4 - - - - - . .')]},
  // Chapters 41 to 50: Aurelhaven. Choir and horn calls over war drums, C minor.
  aurel_fight:{bpm:120,root:36,mode:M.aeolian,prog:[0,5,2,6,0,5,3,4],vol:0.7,
    pad:{inst:'choir',v:0.012},bass:{p:[0,null,0,0,0,null,4,0],v:0.09},arp:{inst:'horn',p:[7,null,null,7,null,null,7,null],v:0.018},
    drums:{b:[1,0,0,0,0,0,1,0],t:[0,0,0,0,1,0,0,1],h:[0,1,0,1,0,1,0,1],v:0.23},
    mels:[mel('strings',0.03,14,
      '7 - - - 6 - 4 -','5 - - - 4 - 2 -','4 - 6 - 7 - 9 -','8 - - - - - . .',
      '9 - - 8 7 - 6 -','7 - - 5 4 - - -','3 - 5 - 7 - 5 -','4 - - - 6 - - -')]},
  // The bosses of each village
  boss_ashen:{bpm:152,root:38,mode:M.harm,prog:[0,0,5,4,0,3,5,4],vol:0.76,
    pad:{v:0.016,fifth:true},bass:{p:[0,0,7,0,0,0,7,1],v:0.11},
    drums:{b:[1,0,0,1,1,0,0,0],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],a:[0,1,0,0,0,1,0,1],v:0.3},
    mels:[mel('brass',0.036,14,
      '0 - 1 - 2 - 4 -','5 - 4 - 6 - 7 -','5 - - - 4 - 2 -','6 - - - 4 - - -',
      '7 - 7 6 7 - 9 -','10 - 9 - 7 - 5 -','4 - 5 - 4 - 2 -','6 - - - 4 - 1 -')]},
  boss_reed:{bpm:144,root:41,mode:M.phrygian,prog:[0,0,1,0,5,5,6,1],vol:1,
    pad:{v:0.016,fifth:true},bass:{p:[0,0,7,0,0,1,0,0],v:0.11},arp:{inst:'harp',p:[7,8,7,9,7,8,11,9],v:0.02},
    drums:{k:[1,0,1,0,1,0,1,0],s:[0,0,1,0,0,0,1,1],h:[1,0,1,1,1,0,1,1],w:[0,1,0,0,0,0,0,1],v:0.28},
    mels:[mel('strings',0.034,14,
      '0 - - - 1 - 0 -','-1 - 0 - 2 - 3 -','1 - - - 3 - 5 -','4 - - - 0 - - -',
      '5 - 4 - 5 - 7 -','8 - 7 - 5 - 4 -','6 - 8 - 10 - 8 -','8 - - - 7 - - -')]},
  boss_astra:{bpm:148,root:40,mode:M.dorian,prog:[0,0,6,3,0,0,2,4],vol:0.92,
    pad:{v:0.016,fifth:true},bass:{p:[0,7,0,7,0,7,4,7],v:0.1},arp:{inst:'glass',p:[14,11,9,7,9,11,14,16],v:0.011},
    drums:{k:[1,0,0,1,0,0,1,0],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],b:[1,0,0,0,0,0,0,0],v:0.28},
    mels:[mel('brass',0.032,14,
      '4 - - 3 4 - 7 -','6 - 5 - 4 - 2 -','6 - - - 3 - 1 -','3 - - - 5 - 7 -',
      '9 - - - 8 - 7 -','8 - 9 - 11 - 9 -','9 - - - 7 - 6 -','8 - - - 4 - - -')]},
  boss_aurel:{bpm:146,root:36,mode:M.harm,prog:[0,0,5,4,0,3,5,4],vol:0.84,
    pad:{inst:'choir',v:0.013,fifth:true},bass:{p:[0,0,7,0,0,0,7,0],v:0.11},arp:{inst:'bell',p:[7,null,null,null,7,null,null,null],v:0.024},
    drums:{b:[1,0,0,0,1,0,0,0],t:[0,0,0,1,0,0,1,0],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],v:0.3},
    mels:[mel('brass',0.034,14,
      '7 - - - 6 - 7 -','9 - - - 8 - 7 -','5 - 7 - 9 - 7 -','6 - - - 4 - - -',
      '7 - 9 - 11 - 9 -','10 - - - 9 - 8 -','9 - 8 - 7 - 5 -','6 - - - - - 4 -')]},

  /* ----- the main theme, and the short pieces for winning, falling and a new chapter ----- */
  // The title screen: the knight's theme on strings, harp and a soft choir, D minor. Its opening (D up to A) returns in the stingers and the Hollow King.
  title:{bpm:72,root:50,mode:M.aeolian,prog:[0,5,2,6,0,5,3,4,5,6,2,0,5,6,4,4],vol:0.85,
    pad:{inst:'choir',v:0.013},bass:{p:[0,null,null,null,4,null,null,null],v:0.08},arp:{inst:'harp',p:[0,4,7,9,7,4,2,4],v:0.018},drums:{b:[1,0,0,0,0,0,0,0],v:0.16},
    mels:[mel('strings',0.036,7,
      '0 - - - 4 - - -','5 - - 4 2 - - -','2 - - 4 7 - 6 -','6 - - - - - . .',
      '7 - - 8 9 - 7 -','12 - - 11 9 - - -','10 - - - 9 - 8 -','8 - - - - - . .',
      '9 - - - 8 - 7 -','6 - - 7 8 - 9 -','9 - - - 7 - 4 -','7 - - - - - . .',
      '5 - - 7 9 - 7 -','6 - - 8 10 - 9 -','8 - - - 7 - 6 -','4 - - - - - . .')]},
  victory:{once:true,bpm:120,root:50,mode:M.ionian,prog:[0,3,4,0],vol:0.9,
    pad:{v:0.02},bass:{p:[0,null,null,null,0,null,null,null],v:0.09},arp:{inst:'bell',p:[7,null,null,null,null,null,null,null],v:0.025},drums:{b:[1,0,0,0,1,0,0,0],v:0.2},
    mels:[mel('brass',0.045,7,'0 - 2 4 7 - - -','5 - 4 - 5 - 6 -','7 - - 4 6 - 5 -','7 - - - - - - -')]},
  defeat:{once:true,bpm:60,root:50,mode:M.aeolian,prog:[0,5,3,0],vol:1.1,
    pad:{v:0.02},bass:{p:[0,null,null,null,null,null,null,null],v:0.07},arp:{inst:'bell',p:[0,null,null,null,null,null,null,null],v:0.03},
    mels:[mel('strings',0.035,7,'4 - - - 3 - - -','2 - - - 1 - - -','3 - - - 2 - 1 -','0 - - - - - - -')]},
  chapter:{once:true,bpm:96,root:50,mode:M.aeolian,prog:[0,5,2,0],vol:0.85,
    pad:{v:0.018},arp:{inst:'harp',p:[0,4,7,9,7,4,2,4],v:0.02},drums:{b:[1,0,0,0,0,0,0,0],v:0.2},
    mels:[mel('horn',0.045,7,'0 - - - 4 - - -','5 - - 4 2 - - -','2 - - 4 7 - - -','7 - - - - - - -')]},

  /* ----- the great bosses: each village's last fight, and the three powers of Aurelhaven ----- */
  // The Cinder Regent (chapter 20): clanking chains and brass, A harmonic minor.
  finale_regent:{bpm:160,root:45,mode:M.harm,prog:[0,0,5,4,0,0,3,4,5,5,3,3,0,5,4,4],vol:0.82,
    pad:{v:0.016,fifth:true},bass:{p:[0,0,7,0,0,7,0,6],v:0.11},
    drums:{b:[1,0,0,1,0,0,1,0],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],a:[0,1,0,0,0,1,0,0],v:0.3},
    mels:[mel('brass',0.035,14,
      '4 - - 3 4 - 0 -','2 - 1 - 0 - -1 -','0 - - - 2 - 5 -','4 - - - 6 - - -',
      '7 - - 6 7 - 4 -','9 - 8 - 7 - 6 -','10 - 9 - 7 - 5 -','6 - - - 4 - - -',
      '5 - - - 7 - 9 -','12 - - - 11 - 9 -','10 - - - 8 - 7 -','5 - 7 - 10 - 12 -',
      '11 - - - 9 - 7 -','9 - - - 12 - - -','11 - - - 13 - - -','11 - - - - - . .'),
     mel('choir',0.03,7,
      '. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .',
      '5 - - - - - - -','5 - - - - - - -','3 - - - - - - -','3 - - - - - - -','2 - - - - - - -','2 - - - - - - -','1 - - - - - - -','1 - - - - - - -')]},
  // The Tidemother (chapter 30): waves of harp and a strange augmented chord, F harmonic minor.
  finale_tidemother:{bpm:132,root:41,mode:M.harm,prog:[0,0,5,4,0,3,5,4,5,5,2,2,3,3,4,4],vol:0.9,
    pad:{v:0.015,fifth:true},bass:{p:[0,null,0,0,0,null,7,0],v:0.11},arp:{inst:'harp',p:[0,4,7,9,11,9,7,4],v:0.02},
    drums:{k:[1,0,0,0,0,0,1,0],b:[0,0,0,0,1,0,0,0],h:[0,1,1,0,1,1,0,1],w:[0,0,1,0,0,0,0,1],v:0.28},
    mels:[mel('strings',0.034,7,
      '4 - - - 2 - 0 -','-1 - 0 - 1 - 2 -','5 - - - 4 - 2 -','6 - - - 4 - - -',
      '7 - - - 6 - 7 -','10 - - - 9 - 8 -','12 - - - 11 - 9 -','11 - - - 13 - - -',
      '12 - - - - - 11 -','9 - - - 7 - 5 -','9 - - - 11 - 13 -','13 - - - - - . .',
      '10 - - - 12 - 14 -','14 - - 13 12 - 10 -','11 - - - 13 - 11 -','13 - - - - - . .'),
     mel('choir',0.028,7,
      '. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .',
      '5 - - - - - - -','5 - - - - - - -','2 - - - - - - -','2 - - - - - - -','3 - - - - - - -','3 - - - - - - -','4 - - - - - - -','4 - - - - - - -')]},
  // The Star Warden (chapter 40): falling glass over a driving beat, E harmonic minor.
  finale_warden:{bpm:150,root:40,mode:M.harm,prog:[0,0,5,2,0,3,5,4,5,2,3,0,5,2,4,4],vol:0.9,
    pad:{v:0.015,fifth:true},bass:{p:[0,7,0,7,0,7,0,7],v:0.1},arp:{inst:'glass',p:[14,11,9,7,9,11,14,16],v:0.011},
    drums:{k:[1,0,0,1,0,0,1,0],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],b:[1,0,0,0,1,0,0,0],v:0.29},
    mels:[mel('brass',0.033,7,
      '0 - - 2 4 - 7 -','6 - - - 4 - - -','5 - - - 4 - 2 -','6 - - - - - . .',
      '7 - - - 9 - 11 -','10 - - - 9 - 7 -','9 - - - 11 - 12 -','11 - - - 13 - - -',
      '12 - - - 11 - 9 -','9 - - - 13 - - -','10 - - - 12 - 14 -','14 - - - - - . .',
      '12 - 11 - 12 - 14 -','13 - - - 11 - 9 -','8 - - - 11 - 13 -','11 - - - - - . .'),
     mel('choir',0.028,7,
      '. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .',
      '5 - - - - - - -','6 - - - - - - -','5 - - - - - - -','4 - - - - - - -','2 - - - - - - -','2 - - - - - - -','1 - - - - - - -','1 - - - - - - -')]},
  // Aurelhaven's three powers share one motif (up three steps, a leap, a fall back: '0 1 2 4 3'), each in its own voice.
  // Seraphax, the Sword (chapter 44): the motif as a march on brass, A harmonic minor.
  aurel_sword:{bpm:156,root:45,mode:M.harm,prog:[0,0,5,4,0,3,5,4],vol:0.85,
    pad:{v:0.015,fifth:true},bass:{p:[0,0,7,0,0,0,7,0],v:0.11},arp:{inst:'horn',p:[7,null,7,null,7,null,7,7],v:0.015},
    drums:{b:[1,0,0,0,1,0,0,0],s:[0,0,1,0,0,0,1,1],h:[1,1,1,1,1,1,1,1],a:[0,0,0,1,0,0,0,0],v:0.3},
    mels:[mel('brass',0.035,7,
      '0 - 1 - 2 - - 4','3 - - - 2 - 1 -','5 - 4 - 2 - 0 -','6 - - - 4 - - -',
      '7 - 8 - 9 - - 11','10 - - - 9 - 8 -','9 - - - 7 - 5 -','6 - - - - - 4 -')]},
  // The Choir Commander, the Voice (chapter 47): the motif sung by the choir over tolling bells, C harmonic minor.
  aurel_voice:{bpm:126,root:48,mode:M.harm,prog:[0,5,3,4,0,3,5,4],vol:0.9,
    pad:{inst:'choir',v:0.014,fifth:true},bass:{p:[0,null,0,null,0,null,7,null],v:0.1},arp:{inst:'bell',p:[7,null,null,null,7,null,null,null],v:0.026},
    drums:{b:[1,0,0,0,0,0,1,0],t:[0,0,0,1,0,0,0,0],s:[0,0,0,0,1,0,0,0],h:[0,1,0,1,0,1,0,1],v:0.27},
    mels:[mel('choir',0.045,7,
      '0 - 1 - 2 - - 4','3 - - - - - . .','5 - - - 3 - 0 -','6 - - - 4 - - -',
      '7 - 8 - 9 - - 11','10 - - - - - . .','9 - - - 7 - 5 -','6 - - - 4 - 1 -')]},
  // Vaeltharion, the Author (chapter 50): the brass and the choir together. The choir sings the motif slowly in the second half, D harmonic minor.
  aurel_author:{bpm:160,root:38,mode:M.harm,prog:[0,0,5,4,0,3,5,4,5,5,2,2,3,3,4,4],vol:0.75,
    pad:{inst:'choir',v:0.014,fifth:true},bass:{p:[0,0,7,0,0,0,7,6],v:0.11},arp:{inst:'bell',p:[7,null,null,null,null,null,null,null],v:0.025},
    drums:{b:[1,0,0,1,1,0,0,0],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],t:[0,0,0,0,0,0,1,1],v:0.3},
    mels:[mel('brass',0.034,14,
      '0 - 1 - 2 - - 4','3 - - - 2 - 1 -','5 - - - 4 - 2 -','6 - - - 4 - - -',
      '7 - 8 - 9 - - 11','10 - - - 12 - - -','12 - - - 9 - 7 -','6 - - - 8 - 11 -',
      '2 - . . 2 - . .','2 - . . 5 - . .','4 - . . 6 - . .','6 - . . 4 - . .',
      '3 - . . 5 - . .','7 - . . 5 - . .','6 - . . 4 - . .','6 - - - 4 - - -'),
     mel('choir',0.04,7,
      '. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .','. . . . . . . .',
      '2 - - - 3 - - -','5 - - - - - - -','4 - - - 6 - - -','6 - - - - - - -','3 - - - 5 - - -','7 - - - - - - -','6 - - - 4 - - -','4 - - - - - - -')]},
  // The Hollow King (chapter 5): the knight's theme turned dark, with the king's bell, D harmonic minor.
  boss_king:{bpm:144,root:38,mode:M.harm,prog:[0,0,5,5,3,3,4,4],vol:0.85,
    pad:{inst:'choir',v:0.014,fifth:true},bass:{p:[0,0,7,0,0,0,7,6],v:0.11},arp:{inst:'bell',p:[7,null,null,null,null,null,null,null],v:0.026},
    drums:{b:[1,0,0,0,1,0,0,0],k:[0,0,0,1,0,0,1,0],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],v:0.3},
    mels:[mel('brass',0.034,14,
      '0 - - - 4 - - -','5 - - 4 2 - - -','2 - - 4 7 - 6 -','5 - - - - - . .',
      '3 - - 5 7 - 5 -','10 - - - 9 - 7 -','6 - - - 8 - 11 -','13 - - - 11 - . .')]},
  // The Pilgrimage bosses (chapters 6 to 10): the crypt music at full strength, E phrygian.
  boss_pilgrim:{bpm:138,root:40,mode:M.phrygian,prog:[0,0,1,0,5,6,1,0],vol:0.9,
    pad:{inst:'choir',v:0.013,fifth:true},bass:{p:[0,0,1,0,0,0,1,0],v:0.11},arp:{inst:'bell',p:[7,null,null,null,7,null,null,null],v:0.026},
    drums:{t:[1,0,1,0,0,1,0,1],b:[1,0,0,0,1,0,0,0],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],v:0.29},
    mels:[mel('strings',0.034,14,
      '0 - 1 - 0 - -1 -','0 - - - 4 - 3 -','1 - - - 3 - 5 -','4 - - - - - . .',
      '5 - - - 7 - 9 -','8 - - - 6 - 3 -','5 - 3 - 1 - 3 -','0 - - - - - . .')]},

  /* ----- other places ----- */
  // Chapter 3, the Kindling Road to Eastward: a quick travelling tune, G mixolydian.
  road:{bpm:108,root:43,mode:M.mixo,prog:[0,6,0,6,3,0,4,0],vol:0.85,
    bass:{p:[0,null,4,null,0,null,4,null],v:0.085},arp:{inst:'pluck',p:[7,null,9,11,null,9,7,null],v:0.025},
    drums:{k:[1,0,0,0,1,0,0,0],t:[0,0,1,0,0,0,1,1],h:[0,1,0,1,0,1,0,1],v:0.2},
    mels:[mel('flute',0.042,14,
      '4 - 2 - 4 - 7 -','6 - 5 - 3 - - -','4 - 2 - 0 - 2 -','3 - - - - - . .',
      '3 - 4 - 5 - 7 -','9 - 7 - 4 - - -','8 - - - 6 - 4 -','7 - - - - - . .')]},
  // The Grand Arena: drums and fanfare for the crowd, E phrygian.
  arena:{bpm:140,root:40,mode:M.phrygian,prog:[0,1,0,1,5,6,1,0],vol:0.78,
    pad:{v:0.015,fifth:true},bass:{p:[0,0,7,0,0,0,7,0],v:0.1},arp:{inst:'horn',p:[7,null,null,7,null,null,7,null],v:0.017},
    drums:{b:[1,0,0,1,0,0,1,0],s:[0,0,1,0,0,0,1,0],h:[1,0,1,0,1,0,1,0],t:[0,0,0,0,0,1,0,1],v:0.28},
    mels:[mel('brass',0.032,14,
      '0 - - 1 0 - 4 -','5 - - - 3 - 1 -','2 - 4 - 7 - - -','8 - - - 5 - - -',
      '5 - - 6 7 - 9 -','8 - - - 6 - 3 -','5 - - - 3 - 1 -','0 - - - - - . .')]},
  // The Endless Halls: a steady, hypnotic loop, C# minor.
  endless:{bpm:128,root:37,mode:M.aeolian,prog:[0,0,5,5,3,3,4,4],vol:0.9,
    pad:{v:0.015},bass:{p:[0,0,7,0,0,7,0,7],v:0.095},arp:{inst:'pluck',p:[7,9,11,9,7,9,11,14],v:0.022},
    drums:{k:[1,0,0,0,1,0,0,0],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],v:0.24},
    mels:[mel('strings',0.028,14,
      '4 - - - - - - -','3 - - 2 0 - - -','5 - - - 7 - - -','9 - - - 7 - - -',
      '10 - - - 7 - 5 -','3 - - - - - . .','4 - - - 6 - 8 -','11 - - - - - . .')]},
  // Willow Landing: a lazy afternoon by the water, F major.
  landing:{bpm:80,root:53,mode:M.ionian,prog:[0,3,0,4,5,3,4,0],vol:0.8,
    pad:{v:0.016},bass:{p:[0,null,null,4,null,null,0,null],v:0.07},arp:{inst:'pluck',p:[0,4,7,4,9,4,7,4],v:0.02},drums:{w:[0,0,0,0,0,0,1,0],v:0.1},
    mels:[mel('flute',0.04,7,
      '4 - 2 - 0 - 2 -','3 - - - 5 - - -','4 - - 7 6 - 4 -','1 - - - - - . .',
      '5 - 4 - 2 - 0 -','3 - - - 1 - 3 -','4 - - - 6 - - -','7 - - - - - . .')]},

  /* ----- more bosses ----- */
  // The Thornwood's bosses (Old Mother Briar, the Antlered Hunter, the Rotheart, the Mutated Wolf Alpha): the forest tune turned wild, A dorian.
  boss_wood:{bpm:136,root:45,mode:M.dorian,prog:[0,0,6,3,0,0,2,4],vol:0.84,
    pad:{v:0.016,fifth:true},bass:{p:[0,0,7,0,0,4,0,7],v:0.1},arp:{inst:'pluck',p:[7,9,7,11,7,9,7,12],v:0.022},
    drums:{t:[1,0,1,0,0,1,0,1],b:[1,0,0,0,1,0,0,0],h:[0,1,0,1,0,1,0,1],s:[0,0,1,0,0,0,1,0],v:0.28},
    mels:[mel('strings',0.033,14,
      '4 - - 2 4 - 7 -','6 - 4 - 2 - 1 -','6 - - - 4 - 1 -','3 - - - 5 - - -',
      '7 - - 8 9 - 7 -','11 - - - 9 - 8 -','9 - - - 7 - 6 -','4 - - - 1 - - -')]},
  // Rook, the deserter (chapter 3): the road tune in a minor key, on a soldier's brass, G minor.
  boss_rook:{bpm:140,root:43,mode:M.aeolian,prog:[0,0,6,5,0,0,3,4],vol:0.9,
    pad:{v:0.015},bass:{p:[0,0,7,0,0,0,4,0],v:0.1},arp:{inst:'pluck',p:[7,null,9,11,null,9,7,null],v:0.024},
    drums:{k:[1,0,0,1,0,0,1,0],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],t:[0,0,0,0,0,0,1,1],v:0.28},
    mels:[mel('brass',0.032,14,
      '4 - 2 - 4 - 7 -','6 - 5 - 3 - - -','6 - - - 8 - 10 -','9 - - - 7 - - -',
      '7 - 9 - 11 - 9 -','10 - 9 - 7 - 6 -','3 - - - 5 - 7 -','8 - - - 6 - 4 -')]},
  // Gorvath, the Obsidian Titan: slow, crushing horns and a ringing anvil, C phrygian.
  boss_gorvath:{bpm:112,root:36,mode:M.phrygian,prog:[0,0,1,0,5,5,1,0],vol:0.72,
    pad:{v:0.017,fifth:true},bass:{p:[0,null,0,null,1,null,0,null],v:0.12},
    drums:{b:[1,0,0,0,0,0,1,0],a:[0,0,0,0,1,0,0,0],s:[0,0,0,0,1,0,0,0],h:[1,0,1,0,1,0,1,0],v:0.32},
    mels:[mel('horn',0.045,7,
      '0 - - - - - 1 -','0 - - - -1 - - -','1 - - - 3 - 5 -','4 - - - - - . .',
      '5 - - - 7 - 9 -','9 - - - 8 - 7 -','8 - - - 5 - 3 -','0 - - - - - . .'),
     mel('brass',0.02,14,
      '0 - - - - - 1 -','0 - - - -1 - - -','1 - - - 3 - 5 -','4 - - - - - . .',
      '5 - - - 7 - 9 -','9 - - - 8 - 7 -','8 - - - 5 - 3 -','0 - - - - - . .')]},
  // Nythrassa: a slithering harp and strings in the flooded treasury, B phrygian.
  boss_nythrassa:{bpm:128,root:35,mode:M.phrygian,prog:[0,0,1,1,5,6,1,0],vol:0.9,
    pad:{v:0.015},bass:{p:[0,0,7,0,0,1,0,0],v:0.11},arp:{inst:'harp',p:[7,8,9,8,7,8,11,8],v:0.02},
    drums:{k:[1,0,0,0,1,0,0,1],s:[0,0,1,0,0,0,1,0],w:[0,1,0,0,0,1,0,0],h:[1,1,0,1,1,1,0,1],v:0.27},
    mels:[mel('strings',0.034,14,
      '0 - 1 - 0 - - -','4 - 5 - 4 - 1 -','1 - - - 3 - 5 -','8 - 7 - 5 - - -',
      '5 - - - 7 - 9 -','6 - - - 8 - 10 -','8 - - - 7 - 5 -','7 - - - - - . .')]},
  // Xytherion, the Rift Devourer: glass that crawls by half steps and a strange augmented chord, F# harmonic minor.
  boss_xytherion:{bpm:154,root:42,mode:M.harm,prog:[0,0,5,2,0,0,5,4],vol:0.9,
    pad:{v:0.015,fifth:true},bass:{p:[0,7,0,7,0,7,1,7],v:0.1},arp:{inst:'glass',p:[14,15,14,13,14,15,16,14],v:0.011},
    drums:{k:[1,0,1,0,1,0,1,0],s:[0,0,1,0,0,0,1,1],h:[1,1,1,1,1,1,1,1],b:[1,0,0,0,0,0,0,0],v:0.29},
    mels:[mel('strings',0.033,7,
      '7 - 8 - 7 - 6 -','7 - - - 4 - - -','5 - - - 7 - 9 -','9 - - - 11 - 13 -',
      '14 - 13 - 12 - 11 -','11 - - - 9 - 7 -','12 - - - 9 - 7 -','6 - - - 8 - 11 -')]},
  // The Veiled Champion, the Grand Arena's hidden bout: brass and choir for a duel, G harmonic minor.
  boss_champion:{bpm:150,root:43,mode:M.harm,prog:[0,5,3,4,0,3,5,4],vol:0.72,
    pad:{inst:'choir',v:0.013,fifth:true},bass:{p:[0,0,7,0,0,7,0,7],v:0.1},arp:{inst:'horn',p:[7,null,null,7,null,null,7,null],v:0.016},
    drums:{b:[1,0,0,1,0,0,1,0],s:[0,0,1,0,0,0,1,0],h:[1,1,1,1,1,1,1,1],t:[0,0,0,0,0,1,1,1],v:0.3},
    mels:[mel('brass',0.033,14,
      '0 - - 1 2 - 4 -','5 - - - 4 - 2 -','3 - - - 5 - 7 -','6 - - - 4 - 1 -',
      '7 - - 8 9 - 11 -','10 - - - 9 - 7 -','9 - - - 7 - 5 -','6 - - - - - 4 -')]},

  /* ----- home and the minigames ----- */
  // Your cottage in Thornwick: a quiet harp and flute by the fire, D major.
  home:{bpm:76,root:50,mode:M.ionian,prog:[0,3,4,0,5,3,1,4],vol:0.75,
    pad:{v:0.015},bass:{p:[0,null,null,null,4,null,null,null],v:0.065},arp:{inst:'harp',p:[0,4,7,4,9,7,4,2],v:0.017},
    mels:[mel('flute',0.036,7,
      '2 - - 1 0 - 2 -','3 - - - 5 - - -','4 - - 6 8 - 6 -','7 - - - - - . .',
      '5 - - 4 5 - 7 -','10 - - - 7 - 5 -','8 - - - 7 - 5 -','4 - - - 1 - - -')]},
  // The Hammer Duel: a forge work song, the anvil on every strike, D dorian.
  game_hammer:{bpm:116,root:38,mode:M.dorian,prog:[0,0,6,6,3,3,4,0],vol:0.7,
    pad:{v:0.014},bass:{p:[0,null,0,null,4,null,0,null],v:0.085},arp:{inst:'pluck',p:[7,null,9,null,11,null,9,null],v:0.022},
    drums:{b:[1,0,0,0,1,0,0,0],a:[0,0,1,0,0,0,1,0],h:[0,1,0,1,0,1,0,1],v:0.22},
    mels:[mel('horn',0.038,14,
      '0 - 2 - 4 - 2 -','3 - 2 - 0 - - -','6 - 8 - 10 - 8 -','6 - - - - - . .',
      '3 - 5 - 7 - 5 -','10 - 9 - 7 - 5 -','4 - - - 6 - 8 -','7 - - - - - . .')]},
  // Dice at the Drowsy Wyvern: a quick tavern jig, G major.
  game_dice:{bpm:132,root:55,mode:M.ionian,prog:[0,3,4,0,0,3,4,0],vol:0.75,
    bass:{p:[0,null,null,4,null,null,0,null],v:0.075},arp:{inst:'pluck',p:[7,9,11,7,9,11,9,null],v:0.02},
    drums:{k:[1,0,0,1,0,0,1,0],h:[0,1,1,0,1,1,0,1],t:[0,0,0,0,0,0,0,1],v:0.18},
    mels:[mel('flute',0.04,7,
      '4 - 2 4 - 2 0 -','3 - 5 7 - 5 3 -','4 - 6 8 - 6 4 -','7 - - 4 - - . .',
      '9 - 8 7 - 6 4 -','5 - 3 5 - 7 - -','8 - 6 4 - 6 8 -','7 - - - - - . .')]},
  // Rune Memory: calm and ticking, glass and bells, E lydian.
  game_runes:{bpm:100,root:52,mode:M.lydian,prog:[0,1,0,1,5,4,1,0],vol:0.85,
    pad:{v:0.012},bass:{p:[0,null,null,null,null,null,null,null],v:0.06},arp:{inst:'glass',p:[7,null,11,null,9,null,14,null],v:0.012},
    drums:{h:[1,0,1,0,1,0,1,0],v:0.12},
    mels:[mel('bell',0.026,7,
      '0 - 2 - 4 - 7 -','8 - - - 3 - 5 -','4 - 2 - 0 - 2 -','3 - - - - - . .',
      '5 - 7 - 9 - 7 -','4 - 6 - 8 - 6 -','5 - - - 3 - 1 -','0 - - - - - . .')]},
  // Divine Archery: light and focused, harp and flute, C major.
  game_archery:{bpm:104,root:48,mode:M.ionian,prog:[0,5,3,4,0,5,1,4],vol:0.8,
    pad:{inst:'choir',v:0.01},bass:{p:[0,null,null,null,4,null,null,null],v:0.065},arp:{inst:'harp',p:[0,4,7,4,0,4,7,4],v:0.018},
    drums:{k:[1,0,0,0,1,0,0,0],h:[0,0,1,0,0,0,1,0],v:0.14},
    mels:[mel('flute',0.036,7,
      '4 - - - 2 - 4 -','5 - - - 7 - 5 -','3 - - - 5 - 7 -','6 - - - - - 4 -',
      '7 - - - 9 - 11 -','12 - - - 11 - 9 -','8 - - - 10 - 12 -','11 - - - - - . .')]},
};
// Night in the four towns: the same tunes, slower and softer, with the drums mostly gone
function night(base,o){return{...base,bpm:o.bpm,vol:base.vol*(o.vol??0.85),drums:o.drums,arp:base.arp&&{...base.arp,inst:o.arp??base.arp.inst,v:base.arp.v*0.7},
  mels:base.mels.map((m,i)=>({inst:i===0?o.lead:m.inst,v:m.v*(i===0?o.leadV??1:0.8),oct:m.oct,bars:m.bars}))}}
TRACKS.ashen_night=night(TRACKS.ashen_town,{bpm:68,lead:'flute',leadV:0.85,drums:{a:[0,0,0,0,1,0,0,0],v:0.12}});   // the forges banked, one anvil still ringing
TRACKS.reed_night=night(TRACKS.reed_town,{bpm:58,lead:'bell',leadV:0.7,arp:'glass',drums:{w:[0,0,0,1,0,0,0,1],v:0.12}});
TRACKS.astra_night=night(TRACKS.astra_town,{bpm:54,lead:'glass',leadV:1.2,drums:null});
TRACKS.aurel_night=night(TRACKS.aurel_town,{bpm:62,lead:'strings',leadV:0.7,drums:null});   // the bright town turns uneasy after dark
// Inside the four towns' houses and halls: the town tune played small, with no drums
function inside(base,o){return{...base,bpm:o.bpm,vol:base.vol*1.25,drums:null,pad:base.pad&&{...base.pad,v:base.pad.v*0.7},arp:base.arp&&{...base.arp,inst:o.arp??base.arp.inst,v:base.arp.v*0.8},
  mels:base.mels.slice(0,1).map(m=>({inst:o.lead,v:m.v*(o.leadV??1),oct:m.oct,bars:m.bars}))}}
TRACKS.ashen_inside=inside(TRACKS.ashen_town,{bpm:76,lead:'pluck',leadV:0.9,arp:'harp'});
TRACKS.reed_inside=inside(TRACKS.reed_town,{bpm:64,lead:'pluck'});
TRACKS.astra_inside=inside(TRACKS.astra_town,{bpm:62,lead:'harp',leadV:1.1});
TRACKS.aurel_inside=inside(TRACKS.aurel_town,{bpm:70,lead:'harp'});
// turn the written melodies into notes once: m.ev[step] = {deg, acc, len}
for(const tr of Object.values(TRACKS))for(const m of tr.mels||[]){
  const toks=m.bars.join(' ').replace(/\|/g,' ').trim().split(/\s+/);m.ev={};m.n=toks.length;let last=null;
  toks.forEach((tk,i)=>{if(tk==='-'){if(last)last.len++;return}if(tk==='.'){last=null;return}
    const x=/^(-?\d+)([#b]?)$/.exec(tk);if(!x){console.warn('sound.js: bad melody note',tk);last=null;return}
    last=m.ev[i]={deg:+x[1],acc:x[2]==='#'?1:x[2]==='b'?-1:0,len:1}})}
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
  const g=c.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(TRACKS[name].vol,t+(TRACKS[name].once?0.05:2));g.connect(bus.musIn);
  cur={name,tr:TRACKS[name],gain:g,step:0,next:t+0.1};
  if(FILES.music[name]){const el=FILES.music[name];el.currentTime=0;el.volume=pref.music;el.play().catch(()=>{});cur.el=el}
  playing.push(cur)}
function schedule(){
  if(!AU.ctx||!bus)return;const now=AU.ctx.currentTime;
  for(let i=playing.length-1;i>=0;i--){const p=playing[i];if(p.stopAt&&now>p.stopAt){p.gain.disconnect();playing.splice(i,1);continue}
    if(p.el)continue;   // a recorded track is playing instead
    const tr=p.tr,sd=60/tr.bpm/2;
    while(p.next<now+0.25){
      if(tr.once&&p.step>=tr.prog.length*8){if(!p.stopAt)p.stopAt=p.next+3;break}   // a stinger plays once, then rings out
      if(!p.stopAt||p.next<p.stopAt)playStep(p,tr,p.step,p.next,sd);
      p.step++;p.next+=sd}}}
function playStep(p,tr,s,t,sd){
  const bar=Math.floor(s/8)%tr.prog.length,st=s%8,ch=tr.prog[bar],out=p.gain,rand=seeded(bar*977+st*131+(Math.floor(s/(8*tr.prog.length))%2)*7);
  if(tr.pad&&st===0){const d=sd*8;for(const k of tr.pad.fifth?[0,4,7]:[0,2,4])INST[tr.pad.inst||'pad'](mtof(deg(tr,ch+k)+12),t,d*1.05,tr.pad.v,out)}
  if(tr.bass){const b=tr.bass.p[st];if(b!==null&&b!==undefined)INST.bass(mtof(deg(tr,ch+b)),t,sd*1.8,tr.bass.v,out)}
  if(tr.arp){const a=tr.arp.p[st];if(a!==null&&a!==undefined)INST[tr.arp.inst](mtof(deg(tr,ch+a)),t,sd*2,tr.arp.v,out)}
  if(tr.lead&&rand()<tr.lead.chance){const d=[0,2,4,7,2,4][Math.floor(rand()*6)]+(rand()<0.3?1:0);INST[tr.lead.inst](mtof(deg(tr,ch+d+tr.lead.oct)),t,sd*tr.lead.len*1.5,tr.lead.v,out)}
  if(tr.drums){const D=tr.drums;if(D.k&&D.k[st])INST.kick(t,D.v,out);if(D.s&&D.s[st])INST.snare(t,D.v*0.5,out);if(D.h&&D.h[st])INST.hat(t,D.v*0.18,out);if(D.t&&D.t[st])INST.tom(t,D.v*0.8,out);
    if(D.b&&D.b[st])INST.taiko(t,D.v,out);if(D.a&&D.a[st])INST.anvil(t,D.v,out);if(D.w&&D.w[st])INST.drop(t,D.v,out)}
  if(tr.mels)for(const m of tr.mels){const e=m.ev[s%m.n];if(e)INST[m.inst](mtof(deg(tr,e.deg+(m.oct||0))+e.acc),t,sd*e.len*0.95,m.v,out)}}

/* Render a track to a sound buffer without playing it, e.g. SOUND.render('reed_town',30) in the console (for checking levels). */
function render(name,secs=20){const tr=TRACKS[name];if(!tr||typeof OfflineAudioContext==='undefined')return null;
  const off=new OfflineAudioContext(2,Math.ceil(44100*secs),44100),saved={ctx:AU.ctx,bus,nb:NBUF,on:AU.on};
  try{AU.ctx=off;bus=null;NBUF=null;AU.on=true;ensure();bus.mus.gain.value=0.9;bus.master.gain.value=1.8;
    const p={tr,gain:off.createGain()};p.gain.gain.value=tr.vol;p.gain.connect(bus.musIn);const sd=60/tr.bpm/2;
    for(let s=0,t=0.05;t<secs-0.5;s++,t+=sd)playStep(p,tr,s,t,sd)}
  finally{AU.ctx=saved.ctx;bus=saved.bus;NBUF=saved.nb;AU.on=saved.on}
  return off.startRendering()}

/* ---------- ambience ---------- */
let ambT=0;
function ambience(dt,sc){ambT-=dt;if(ambT>0||!bus)return;const out=bus.amb,night=typeof VILLAGE_LIFE!=='undefined'&&VILLAGE_LIFE.isNight();
  if(sc.type==='village'){if(night){ambT=rnd(0.15,0.5);const f=rnd(4200,4800);for(let i=0;i<3;i++)tone(f,0.03,'sine',0.006,0,i*0.06,out)}   // crickets
    else{ambT=rnd(2,6);const f=rnd(2200,3400),n=2+Math.floor(rnd(0,4));for(let i=0;i<n;i++)tone(f+rnd(-200,300),0.08,'sine',0.012,rnd(300,700),i*0.12,out)}}   // birdsong
  else if(sc.combat){ambT=rnd(1.5,4);if(Math.random()<0.6){const f=rnd(1400,2400);tone(f,0.12,'sine',0.014,-f*0.4,0,out);tone(f*1.5,0.08,'sine',0.006,0,0.05,out)}else noise(2.5,0.012,400,'lowpass',0,out)}  // drips and wind
  else if(sc.type==='interior'){ambT=rnd(0.3,0.9);noise(0.12,0.006,900,'bandpass',0,out)}}   // the hearth crackles

/* ---------- which music plays where ---------- */
// which village a scene belongs to: Ashenhold, Reedhaven, Astravale, Aurelhaven (also built as 'astra' scenes) or the Pilgrimage
function region(sc){return sc.type==='ashen'?'ashen':sc.type==='reed'?'reed':sc.type==='astra'?(sc.map?.region==='aurel'?'aurel':'astra'):sc.type==='pilgrimage'?'pilgrim':null}
// the great bosses have their own music, wherever they are fought (the Grand Arena too)
const BOSS_THEME={king:'boss_king',cinder_regent:'finale_regent',tidemother:'finale_tidemother',star_warden:'finale_warden',
  seraphax:'aurel_sword',choir_commander:'aurel_voice',vaeltharion:'aurel_author',
  briar:'boss_wood',hunter:'boss_wood',rotheart:'boss_wood',arena_mutated_alpha:'boss_wood',rook:'boss_rook',
  gorvath:'boss_gorvath',nythrassa:'boss_nythrassa',xytherion:'boss_xytherion',xytherion_echo:'boss_xytherion',arena_veilkeeper:'boss_champion'};
// the minigames play their own music while their screen is open
const GAMES=[['ashenHammer','game_hammer'],['tavernGame','game_dice'],['astraRune','game_runes'],[()=>document.getElementById('archeryRange')?.closest('.overlay'),'game_archery']];
function minigame(){for(const [el,name] of GAMES){const e=typeof el==='string'?document.getElementById(el):el();if(e&&!e.hidden)return name}return null}
const isNight=()=>typeof VILLAGE_LIFE!=='undefined'&&VILLAGE_LIFE.isNight();
function wanted(){const sc=G.scene;if(!G.started||!sc)return'title';
  const game=minigame();if(game)return game;
  const r=region(sc),boss=sc.combat&&enemies.find(e=>e.boss&&!e.dead);
  if(boss&&BOSS_THEME[boss.type])return BOSS_THEME[boss.type];
  if(r){if(!sc.combat)return r==='pilgrim'?'pilgrim_fight':sc.map?.interior&&TRACKS[r+'_inside']?r+'_inside':isNight()&&TRACKS[r+'_night']?r+'_night':r+'_town';if(boss)return TRACKS['boss_'+r]?'boss_'+r:'boss';return r+'_fight'}
  if(sc.type==='arena')return'arena';
  if(sc.type==='landing')return'landing';
  if(sc.combat){if(boss)return sc.type==='wild'?'boss_wood':sc.type==='rescue'?'boss_rook':'boss';if(sc.type==='rescue')return'road';if(sc.type==='endless'||sc.endless)return'endless';if(sc.type==='siege')return'siege';if(sc.type==='wild')return'forest';return'act'+Math.min(3,(RUN&&RUN.act)||1)}
  if(sc.type==='interior')return sc.id==='home'?'home':'interior';
  return typeof VILLAGE_LIFE!=='undefined'&&VILLAGE_LIFE.isNight()?'village_night':'village_day'}
/* ---------- short pieces: a boss falls, the knight falls, a new chapter opens ----------
   A stinger fades out the music, plays once, then the place's music comes back. One that arrives during another waits its turn. */
let holdUntil=0,queued=null,bossWin=false,lastDead=false,lastChapter=null,chapterCheck=0;
function stinger(name){if(!AU.ctx||!bus||!TRACKS[name])return;const now=AU.ctx.currentTime;
  if(now<holdUntil){if(name!=='defeat'){queued=name;return}}   // falling always plays at once
  const tr=TRACKS[name];if(cur&&cur.name===name)cur.name='';startTrack(name);holdUntil=now+tr.prog.length*8*60/tr.bpm/2+1.2;queued=null}
const _kill=killEnemy;
killEnemy=function(e,silent){const was=e&&e.boss&&!e.dead;const r=_kill.apply(this,arguments);if(was&&e.dead&&!silent)bossWin=true;return r};
let lastStep=null,lastBoss=false;
const _upd=update;
update=function(dt){_upd.apply(this,arguments);
  if(!AU.ctx||!AU.on||!ensure())return;
  const now=AU.ctx.currentTime;
  const dead=!!(P&&P.dead&&G.started);if(dead&&!lastDead)stinger('defeat');lastDead=dead;
  if(bossWin&&!enemies.some(e=>e.boss&&!e.dead)){bossWin=false;if(!dead)stinger('victory')}else if(bossWin&&enemies.some(e=>e.boss&&!e.dead))bossWin=false;
  if(G.started&&typeof MAIN_STORY!=='undefined'&&(chapterCheck-=dt)<=0){chapterCheck=1;
    const c=MAIN_STORY.current(),n=c?c.n:999;if(lastChapter!==null&&n>lastChapter)stinger('chapter');lastChapter=n}
  if(!G.started)lastChapter=null;
  if(now>=holdUntil&&queued)stinger(queued);
  if(now>=holdUntil){const w=wanted();if(w!==(cur&&cur.name))startTrack(w)}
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

return{startTrack,TRACKS,pref,applyVol,wanted,savePref,FILES,render,stinger}})();
