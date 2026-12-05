/* Ravenmoor: new enemies and new abilities.
   Enemies: Shieldbearer (blocks hits from the front), Plague Bloater (swells and bursts), Shade (blinks behind you),
   Gargoyle (a statue that wakes and dives). Abilities are new blessings: Throwing Axes, Shield Bash, War Cry, Shadow Dash.
   Like npc.js and relics.js, this wraps game.js functions and does not edit it. Art in assets/art/<name>.png is used when present. */
const NEWFOES=(()=>{
const NEW={
  shieldbearer:{hp:62,spd:60,r:15,dmg:12,gold:5},
  bloater:     {hp:52,spd:46,r:18,dmg:24,gold:4},
  shade:       {hp:34,spd:105,r:12,dmg:11,gold:5},
  echo_shade:  {name:'Echo Shade',hp:28,spd:112,r:11,dmg:9,gold:5},
  gargoyle:    {hp:70,spd:150,r:16,dmg:14,gold:6},
};
Object.assign(EDEF,NEW);
// which halls they appear in
ACTS[1].pool.push('bloater','shieldbearer');
ACTS[2].pool.push('shade','shieldbearer','bloater');
ACTS[3].pool.push('gargoyle','shade','shieldbearer');
const IS=t=>t in NEW;

// optional art (see ASSETS-NEEDED.md); [file, cell w, cell h, scale, columns]
const ART={shieldbearer:['shieldbearer',64,96,0.7],bloater:['bloater',96,96,0.6],shade:['shade',64,96,0.65],gargoyle:['gargoyle',96,96,0.6]};
const IMG={};for(const k in ART){const im=new Image();im.onerror=()=>{IMG[k]=null};im.src='assets/art/'+ART[k][0]+'.png';IMG[k]=im}
const ok=im=>im&&im.complete&&im.naturalWidth>0;

/* ---------- floor effects: warning rings and poison clouds ---------- */
let clouds=[],rings=[];
function floorFx(){
  for(const c of clouds){const a=Math.min(1,c.life/c.max*2)*0.5;glow(c.x,c.y,c.r*1.3,'#8ad04a',a);cx.globalAlpha=a*0.6;cx.fillStyle='#6a9a3a';
    for(let i=0;i<5;i++){const t=G.time*0.8+i*1.3;cx.beginPath();cx.ellipse(c.x+Math.cos(t)*c.r*0.4,c.y+Math.sin(t*1.3)*c.r*0.25,c.r*0.45,c.r*0.28,0,0,TAU);cx.fill()}cx.globalAlpha=1}
}
const FX=new Image();FX.src='assets/art/fx_new.png';let fxs=[];
function fx(row,x,y,size,dur=0.4){if(ok(FX))fxs.push({row,x,y,size,t:0,dur});return ok(FX)}
function topFx(){const dt=1/60;for(const f of fxs){f.t+=dt;const fr=Math.min(3,Math.floor(f.t/f.dur*4));cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(FX,fr*64,f.row*64,64,64,f.x-f.size/2,f.y-f.size/2,f.size,f.size);cx.restore()}fxs=fxs.filter(f=>f.t<f.dur)}
function addFloorLayer(){const sc=G.scene;if(sc&&sc.props&&!sc.fxLayer){sc.fxLayer=true;sc.props.push({y:-998,draw:floorFx},{y:1e6,draw:topFx})}clouds=[];rings=[];fxs=[]}

function explode(x,y,dmg,R,fromE){
  shake(8);sfx('explode');burst(x,y-10,'#9ad04a',30,260,5,0.6);if(!fx(0,x,y-20,R*1.6,0.45))parts.push({x,y,type:'ring',r:R,life:0.35,max:0.35,col:'#b8e06a'});
  if(!P.dead&&Math.hypot(P.x-x,P.y-y)<R+P.r)hurtPlayer(dmg,fromE&&!fromE.dead?fromE:null);
  if(HS&&HS.hp>0&&Math.hypot(HS.x-x,HS.y-y)<R+HS.r)hurtHS(dmg*0.8);
  for(const o of enemies)if(!o.dead&&o!==fromE&&!o.boss&&Math.hypot(o.x-x,o.y-y)<R+o.r)hurtEnemy(o,dmg*0.6,Math.atan2(o.y-y,o.x-x),260,true);
  clouds.push({x,y,r:R*0.7,life:3,max:3,tick:0})}

/* ---------- enemy behaviour ---------- */
function think(e,T,d,dx,dy,ang,reach,dt){
  switch(e.type){
  case'shieldbearer':   // slow, shield always faces you; a heavy third strike, a spin or a hit from behind gets through
    if(e.state==='move'){e.face=lerpAng(e.face,ang,dt*4);e.cd-=dt;if(d>reach+10)step(e,dx/d,dy/d,e.spd,dt);if(e.hw)step(e,-dy/d*e.side,dx/d*e.side,e.spd,dt);if(d<reach+22&&e.cd<=0){e.state='wind';e.t=0.55}}
    else if(e.state==='wind'){e.t-=dt;if(e.t<=0){e.state='rec';e.t=0.6;e.cd=1.3;e.kx+=Math.cos(e.face)*200;e.ky+=Math.sin(e.face)*200;if(d<reach+34&&Math.abs(angDiff(e.face,ang))<1.2)hitTarget(e,T,e.dmg)}}
    else{e.t-=dt;if(e.t<=0)e.state='move'}break;
  case'bloater':        // waddles in, swells, bursts in a poison cloud. It also bursts when killed, so roll away
    if(e.state==='move'){e.face=ang;step(e,dx/d,dy/d,e.spd,dt);if(d<reach+48){e.state='swell';e.t=0.9;sfx('swell')}}
    else if(e.state==='swell'){e.t-=dt;if(e.t<=0){e.popped=true;killEnemy(e,true);explode(e.x,e.y,e.dmg,92,e);return true}}
    break;
  case'echo_shade':case'shade': // drifts, fades out, reappears behind you and slashes
    if(e.state==='move'){e.face=ang;e.cd-=dt;const a=ang+Math.sin(e.anim*2)*0.6;if(d>160)step(e,Math.cos(a),Math.sin(a),e.spd,dt);else step(e,-dy/d*e.side,dx/d*e.side,e.spd*0.7,dt);
      if(e.hw)e.side*=-1;if(e.cd<=0&&d<420){e.state='fade';e.t=0.45;sfx('blink');fx(1,e.x,e.y-28,72,0.45);burst(e.x,e.y-20,'#8a5ac8',10,120,4,0.4)}}
    else if(e.state==='fade'){e.t-=dt;if(e.t<=0){const back=T.face!==undefined?T.face+Math.PI:ang+Math.PI;let nx=T.x+Math.cos(back)*60,ny=T.y+Math.sin(back)*60;
        if(pointInWalls(nx,ny)){nx=T.x-Math.cos(ang)*60;ny=T.y-Math.sin(ang)*60}e.x=clamp(nx,40,G.scene.w-40);e.y=clamp(ny,60,G.scene.h-40);
        fx(1,e.x,e.y-28,72,0.4);burst(e.x,e.y-20,'#8a5ac8',14,160,4,0.45);e.state='wind';e.t=0.38}}
    else if(e.state==='wind'){e.face=ang;e.t-=dt;if(e.t<=0){e.state='rec';e.t=0.6;e.cd=rnd(2.6,3.6);if(d<reach+40)hitTarget(e,T,e.dmg);
        parts.push({x:e.x+Math.cos(ang)*20,y:e.y-14+Math.sin(ang)*20,type:'ring',r:26,life:0.18,max:0.18,col:'#c8a0ff'})}}
    else{e.t-=dt;step(e,-dx/d,-dy/d,e.spd*0.5,dt);if(e.t<=0)e.state='move'}break;
  case'gargoyle':       // sleeps as a statue until you come close or strike it, then dives at you again and again
    if(e.state==='move'&&!e.awake){e.state='statue'}
    if(e.state==='statue'){if(d<190||e.hp<e.maxHp||e.wakeNow){e.state='wake';e.t=0.7;e.awake=true;shake(3);burst(e.x,e.y-20,'#a8a29a',16,180,4,0.5);sfx('wake')}return 'still'}
    if(e.state==='wake'){e.t-=dt;return 'still'}
    if(e.state==='move'){e.face=ang;e.cd-=dt;const orbit=ang+Math.PI/2*e.side;step(e,Math.cos(orbit)*0.8+dx/d*(d>220?0.8:-0.3),Math.sin(orbit)*0.8+dy/d*(d>220?0.8:-0.3),e.spd,dt);
      if(e.cd<=0){e.state='dwind';e.t=0.5;e.ca=ang}}
    else if(e.state==='dwind'){e.t-=dt;if(e.t>0.15)e.ca=ang;e.face=e.ca}
    else if(e.state==='dive'){e.t-=dt;step(e,Math.cos(e.ca),Math.sin(e.ca),520,dt);if(!e.done&&d<reach+8){e.done=true;hitTarget(e,T,e.dmg)}if(e.t<=0){e.state='rec';e.t=0.5;e.cd=rnd(1.6,2.4);e.side*=-1}}
    else{e.t-=dt;if(e.t<=0)e.state='move'}
    if(e.state==='dwind'&&e.t<=0){e.state='dive';e.t=0.5;e.done=false}
    return 'fly';
  }}
function lerpAng(a,b,k){return a+angDiff(a,b)*Math.min(1,k)}
function wakeTick(e,dt){if(e.state==='wake'&&e.t<=0){e.state='move';e.cd=0.6}}

const _ue=updateEnemy;
updateEnemy=function(e,dt){
  if(!IS(e.type))return _ue.apply(this,arguments);
  e.anim+=dt;e.flash-=dt;e.aggro-=dt;e.moving=false;
  if(e.burn>0){e.burn-=dt;e.burnT-=dt;if(e.burnT<=0){e.burnT=0.45;part(e.x,e.y-e.r,{vy:-60,col:'#ff8a3a',size:3,life:0.4});hurtEnemy(e,2+P.st.dmg*0.12*P.st.burn,0,0,true);if(e.dead)return}}
  if(e.stun>0){e.stun-=dt;e.x+=e.kx*dt;e.y+=e.ky*dt;const kd=Math.max(0,1-dt*9);e.kx*=kd;e.ky*=kd;collideRects(e,G.scene.walls);return}
  if(e.state!=='statue'){e.x+=e.kx*dt;e.y+=e.ky*dt}const kd=Math.max(0,1-dt*9);e.kx*=kd;e.ky*=kd;
  if(e.state==='spawn'){e.t-=dt;if(e.t<=0)e.state=e.type==='gargoyle'?'statue':'move';if(e.type!=='gargoyle')collideRects(e,G.scene.walls);return}
  const T=enemyTarget(e),dx=T.x-e.x,dy=T.y-e.y,d=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx),reach=e.r+(T.r||13);
  const r=think(e,T,d,dx,dy,ang,reach,dt);if(r===true||e.dead)return;
  wakeTick(e,dt);
  if(r!=='fly'&&r!=='still')collideRects(e,G.scene.walls);
  e.x=clamp(e.x,20,G.scene.w-20);e.y=clamp(e.y,30,G.scene.h-20)};

/* ---------- taking hits ---------- */
const _he=hurtEnemy;
hurtEnemy=function(e,dmg,ang,kb,quiet){
  if(e&&!e.dead){
    if(e.type==='shade'&&e.state==='fade')return false;                     // can't touch it while it fades
    if(e.type==='gargoyle'&&e.state==='statue'&&!quiet){dmg*=0.5}             // stone skin while asleep
    if(e.type==='shieldbearer'&&!quiet&&!(P&&(P.combo===2&&P.atkT>0||P.skillT>0||P.dodgeT>0))){
      const from=ang+Math.PI;if(Math.abs(angDiff(e.face,from))<1.05){dmg*=0.15;kb*=0.3;
        if(!e.blockFx||G.time-e.blockFx>0.15){e.blockFx=G.time;fx(2,e.x+Math.cos(e.face)*16,e.y-22+Math.sin(e.face)*10,40,0.25);burst(e.x+Math.cos(e.face)*16,e.y-20+Math.sin(e.face)*10,'#fff2a8',8,180,3,0.25);ftext(e.x,e.y-e.r-30,'Blocked','#c8c0b0',13);sfx('block')}}}
    if(P&&P.shadowT>0&&!quiet){dmg*=1.6;P.shadowT=0;burst(e.x,e.y-20,'#8a5ac8',10,180)}
  }
  return _he.call(this,e,dmg,ang,kb,quiet)};
const _ke=killEnemy;
killEnemy=function(e,silent){const was=e&&e.dead;const r=_ke.apply(this,arguments);
  if(!was&&e&&e.type==='bloater'&&!e.popped&&!silent){e.popped=true;const x=e.x,y=e.y,dm=e.dmg*0.8,sc=G.scene;
    setTimeout(()=>{if(G.scene===sc&&RUN)explode(x,y,dm,80,null)},550)}
  return r};

/* ---------- drawing ---------- */
const _de=drawEnemy;
drawEnemy=function(e){
  if(!IS(e.type))return _de.apply(this,arguments);
  const sp=e.state==='spawn',k=sp?clamp(1-e.t/0.8,0,1):1,fl=e.flash>0,mv=e.moving||e.state==='dive';
  const wind=e.state==='wind'||e.state==='swell'||e.state==='dwind'||e.state==='wake';
  const x=e.x+(wind?Math.round(Math.sin(G.time*60))*2:0),y=e.y;
  cx.save();cx.globalAlpha=sp?k*0.9:1;
  if(e.elite)glow(x,y-e.r,e.r*3,'#ffcf40',0.3);
  const a=ART[e.type],im=IMG[e.type];
  if(ok(im)){
    let col=wind?2:mv?Math.floor(e.anim*6)%3:0,row=heroDir(e.face),yy=y;
    if(e.type==='gargoyle'){row=e.state==='statue'||e.state==='wake'||sp?0:1;col=e.state==='statue'||sp?0:e.state==='wake'?1+Math.min(2,Math.floor((0.7-e.t)/0.24)):Math.floor(e.anim*10)%4;if(row===1)yy=y-14}
    if(e.type==='shade'){cx.globalAlpha*=e.state==='fade'?Math.max(0,e.t/0.45):0.85;yy=y-4+Math.sin(e.anim*4)*3}
    if(e.type==='bloater'&&e.state==='swell'){const s=1+(0.9-e.t)*0.35;cx.translate(x,y);cx.scale(s,s);cx.translate(-x,-y)}
    shadow(e.x,e.y+1,e.r,e.r*0.4);
    if(fl){cx.filter='brightness(3)'}artCell(im,col,row,a[1],a[2],x,yy,a[3]);cx.filter='none';
  }else drawCode(e,x,y,fl,wind,mv,sp,k);
  cx.restore();
  if(e.hp<e.maxHp&&!sp){const w=Math.round(e.r*2.2/2)*2;cx.fillStyle='rgba(0,0,0,0.7)';cx.fillRect(Math.round(e.x/2)*2-w/2,e.y+6,w,4);cx.fillStyle=e.elite?'#ffcf40':'#d84a4a';cx.fillRect(Math.round(e.x/2)*2-w/2,e.y+6,Math.round(w*Math.max(0,e.hp/e.maxHp)/2)*2,4)}
  if(e.burn>0&&Math.random()<0.3)part(e.x+rnd(-e.r,e.r),e.y-rnd(0,e.r*2),{vy:-50,col:'#ff8a3a',size:3,life:0.35})};

function drawCode(e,x,y,fl,wind,mv,sp,k){
  switch(e.type){
  case'shieldbearer':{
    human(x,y,{bones:1,hairStyle:'bald',hair:'#d8cfb8',skin:'#e8e0c8',body:'#3a3a40',trim:'#8a8478',arm:'#d8cfb8',legs:'#d8cfb8',eye:wind?'#ff4a2a':'#c0302a',face:e.face,moving:mv,walk:e.anim*8,flash:e.flash,scale:1.15});
    const sx=x+Math.cos(e.face)*14,sy=y-20+Math.sin(e.face)*8,front=Math.sin(e.face)>-0.3;
    cx.save();cx.translate(sx,sy);cx.globalAlpha*=front?1:0.6;
    cx.fillStyle=fl?'#fff':'#5a3e26';cx.fillRect(-11,-17,22,32);cx.fillStyle='#8a8a90';cx.fillRect(-11,-17,22,3);cx.fillRect(-11,12,22,3);cx.fillRect(-11,-17,3,32);cx.fillRect(8,-17,3,32);
    cx.fillStyle='#8a2a22';cx.fillRect(-4,-8,8,12);cx.fillRect(-7,-4,14,4);cx.restore();break}
  case'bloater':{
    const sw=e.state==='swell'?1+(0.9-e.t)*0.4:1,R=e.r*sw,bob=Math.sin(e.anim*5)*1.5;
    shadow(x,y+1,R*1.1,R*0.4);
    cx.fillStyle=fl?'#fff':(e.state==='swell'&&Math.sin(G.time*30)>0?'#c8e070':'#7a8a5a');cx.beginPath();cx.ellipse(x,y-R-2+bob,R*1.05,R,0,0,TAU);cx.fill();
    cx.fillStyle='#5a6a42';cx.beginPath();cx.ellipse(x,y-R*0.55+bob,R*0.9,R*0.4,0,0,Math.PI);cx.fill();
    cx.fillStyle='#d8e85a';for(let i=0;i<5;i++){const a=i*1.3+0.4;glow(x+Math.cos(a)*R*0.6,y-R-2+Math.sin(a)*R*0.6+bob,6,'#d8f070',0.5);cx.fillRect(x+Math.cos(a)*R*0.6-2,y-R-2+Math.sin(a)*R*0.6-2+bob,4,4)}
    cx.fillStyle='#2a1418';cx.fillRect(x-6,y-R*1.35+bob,4,3);cx.fillRect(x+3,y-R*1.35+bob,4,3);cx.fillRect(x-4,y-R*1.1+bob,8,3);
    cx.fillStyle='#4a5236';const st=Math.sin(e.anim*8)*3*(mv?1:0);cx.fillRect(x-9,y-6+st,6,7);cx.fillRect(x+3,y-6-st,6,7);break}
  case'shade':{
    let al=e.state==='fade'?Math.max(0,e.t/0.45):0.85;cx.globalAlpha=(sp?k:1)*al;const yy=y-6+Math.sin(e.anim*4)*3;
    glow(x,yy-22,34,'#7a4ab8',0.45);
    cx.fillStyle=fl?'#fff':'#2a1a3a';cx.beginPath();cx.moveTo(x,yy-46);cx.quadraticCurveTo(x+16,yy-40,x+14,yy-14);
    for(let i=0;i<5;i++){const wx=x+14-i*7,wv=Math.sin(e.anim*8+i)*3;cx.lineTo(wx-3,yy+wv)}cx.quadraticCurveTo(x-16,yy-40,x,yy-46);cx.fill();
    cx.fillStyle='#120a1a';cx.beginPath();cx.ellipse(x+Math.cos(e.face)*2,yy-36,7,6,0,0,TAU);cx.fill();
    cx.fillStyle=wind?'#ff8aff':'#e8e8ff';cx.fillRect(x-4+Math.cos(e.face)*3,yy-38,2,2);cx.fillRect(x+2+Math.cos(e.face)*3,yy-38,2,2);
    if(wind){cx.strokeStyle='#c8a0ff';cx.lineWidth=2;cx.beginPath();cx.arc(x+Math.cos(e.face)*14,yy-22+Math.sin(e.face)*8,10,e.face-1,e.face+1);cx.stroke()}break}
  case'gargoyle':{
    const stone=e.state==='statue'||sp,fly=!stone&&e.state!=='wake',lift=fly?14+Math.sin(e.anim*10)*3:0,yy=y-lift;
    shadow(x,y+1,e.r*(fly?0.8:1.1),e.r*0.35);
    if(stone||e.state==='wake'){cx.fillStyle='#4a4844';cx.fillRect(x-16,y-8,32,10)}
    const flap=fly?Math.sin(e.anim*18)*0.6:-0.2,body=fl?'#fff':'#7a766e';
    cx.fillStyle=fl?'#fff':'#5e5a54';for(const s of[-1,1]){cx.beginPath();cx.moveTo(x+s*6,yy-28);cx.lineTo(x+s*(28+Math.cos(flap)*4),yy-34-Math.sin(flap)*16);cx.lineTo(x+s*24,yy-18);cx.lineTo(x+s*16,yy-22);cx.lineTo(x+s*8,yy-16);cx.fill()}
    cx.fillStyle=body;cx.beginPath();cx.ellipse(x,yy-22,10,13,0,0,TAU);cx.fill();cx.fillRect(x-7,yy-40,14,12);cx.fillRect(x-9,yy-43,3,5);cx.fillRect(x+6,yy-43,3,5);
    cx.fillStyle=stone?'#3a3834':'#ff8a3a';if(!stone)glow(x,yy-34,14,'#ff8a3a',0.5);cx.fillRect(x-5,yy-36,3,2);cx.fillRect(x+2,yy-36,3,2);
    cx.fillStyle='#4a4844';cx.fillRect(x-8,yy-10,5,6);cx.fillRect(x+3,yy-10,5,6);
    if(stone){cx.fillStyle='rgba(120,150,90,0.5)';cx.fillRect(x-6,yy-20,4,3);cx.fillRect(x+3,yy-30,3,2)}break}
  }}

/* ---------- new abilities (blessings) ---------- */
BLESS.push(
 {id:'axes', name:'Throwing Axes', desc:'Every few seconds you hurl an axe at the nearest foe. More copies throw faster.',ico:'⚒',col:'#c8b090',max:3},
 {id:'bash', name:'Shield Bash',   desc:'Rolling into foes slams them for heavy damage and knocks them flying.',ico:'◆',col:'#a8b8c8',max:2},
 {id:'cry',  name:'War Cry',       desc:'When your health falls below a third, you roar: foes nearby are stunned and you heal 20%. Once per hall.',ico:'!',col:'#f0a040',max:1},
 {id:'shadow',name:'Shadow Dash',  desc:'Your first strike after a roll deals 60% more damage.',ico:'»',col:'#8a5ac8',max:1});
for(const b of BLESS.slice(-4))BL[b.id]=b;
const lvl=id=>RUN&&RUN.bc?(RUN.bc[id]||0):0;

const _uc=updateCombat;
updateCombat=function(dt){_uc.apply(this,arguments);if(!RUN||!P||P.dead)return;tick(dt)};
let axeT=1.5;
function tick(dt){
  // floor effects
  for(const r of rings)r.t-=dt;rings=rings.filter(r=>r.t>0&&!(r.e&&r.e.dead&&!r.e.popped));
  for(const c of clouds){c.life-=dt;c.tick-=dt;if(c.tick<=0){c.tick=0.5;if(!(typeof SUPPLIES!=='undefined'&&SUPPLIES.has('antidote'))&&Math.hypot(P.x-c.x,P.y-c.y)<c.r+P.r&&P.inv<=0){const keep=P.inv;hurtPlayer(3+RUN.act*2,null);P.inv=Math.min(P.inv,0.2)}}
    if(Math.random()<0.2)part(c.x+rnd(-c.r,c.r)*0.6,c.y+rnd(-c.r,c.r)*0.3,{vy:-rnd(15,40),col:'rgba(150,200,90,0.6)',size:4,life:0.7})}
  clouds=clouds.filter(c=>c.life>0);
  // gargoyle wake-up finishes
  // a sleeping gargoyle wakes by itself once it is the last foe left
  const sc=G.scene;if(!(sc.queue&&sc.queue.length)&&!enemies.some(e=>!e.dead&&e.type!=='gargoyle'))for(const e of enemies)if(e.type==='gargoyle'&&e.state==='statue')e.wakeNow=true
  // Throwing Axes
  const ax=lvl('axes');if(ax){axeT-=dt;if(axeT<=0){const t=nearestEnemy(P.x,P.y,420);if(t){axeT=Math.max(0.9,3.2-ax*0.8);const a=Math.atan2(t.y-t.r*0.6-(P.y-14),t.x-P.x);
    projs.push({x:P.x,y:P.y-14,vx:Math.cos(a)*480,vy:Math.sin(a)*480,r:10,dmg:P.st.dmg*0.9,from:'p',life:1.1,kind:'axe',hit:new Set(),spin:0});sfx('axe')}else axeT=0.3}}
  // Shield Bash: while rolling, hit what you roll into
  if(lvl('bash')&&P.dodgeT>0){P.bashHit=P.bashHit||new Set();for(const e of enemies){if(e.dead||e.state==='spawn'||P.bashHit.has(e.id))continue;
      if(Math.hypot(e.x-P.x,e.y-P.y)<e.r+P.r+8){P.bashHit.add(e.id);const a=Math.atan2(e.y-P.y,e.x-P.x);hurtEnemy(e,P.st.dmg*(0.7+0.5*lvl('bash')),a,520,false);if(!e.boss){e.stun=0.6}shake(4);burst(e.x,e.y-14,'#dfe8ff',10,200)}}}
  else if(P.dodgeT<=0)P.bashHit=null;
  // Shadow Dash: arm after a roll
  if(lvl('shadow')){if(P.dodgeT>0)P.shadowT=1.2;else if(P.shadowT>0){P.shadowT-=dt;if(Math.random()<0.3)part(P.x+rnd(-8,8),P.y-rnd(0,30),{vy:-30,col:'#8a5ac8',size:3,life:0.4})}}
  // War Cry
  if(lvl('cry')&&!G.scene.cried&&P.hp<P.maxHp/3){G.scene.cried=true;warCry()}
}
function warCry(){sfx('cry');shake(10);banner('War Cry','',1);if(!fx(3,P.x,P.y-10,380,0.5))parts.push({x:P.x,y:P.y,type:'ring',r:190,life:0.45,max:0.45,col:'#f0a040'});healP(P.maxHp*0.2);
  for(const e of enemies){if(e.dead)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<200){const a=Math.atan2(e.y-P.y,e.x-P.x);if(!e.boss){e.kx+=Math.cos(a)*420;e.ky+=Math.sin(a)*420;e.stun=1.4;if(!IS(e.type)){e.state='rec';e.t=1.4}}else{e.state='rec';e.t=0.8}}}
  for(const p of projs)if(p.from==='e'&&Math.hypot(p.x-P.x,p.y-P.y)<200)p.life=0}
// stun also works on the original enemies: hold them in recovery
const _ue2=updateEnemy;updateEnemy=function(e,dt){if(e.stun>0&&!IS(e.type)&&!e.boss){e.stun-=dt;e.x+=e.kx*dt;e.y+=e.ky*dt;const kd=Math.max(0,1-dt*9);e.kx*=kd;e.ky*=kd;e.anim+=dt;e.flash-=dt;collideRects(e,G.scene.walls);return}return _ue2.apply(this,arguments)};

const AXE=new Image();AXE.src='assets/art/axe.png';
const _dp=drawProj;
drawProj=function(p){if(p.kind!=='axe')return _dp.apply(this,arguments);p.spin=(p.spin||0)+0.35;
  cx.save();cx.translate(p.x,p.y);if(ok(AXE)){cx.imageSmoothingEnabled=false;cx.drawImage(AXE,(Math.floor(p.spin/1.57)%4)*32,0,32,32,-14,-14,28,28);cx.restore();return}
  cx.rotate(p.spin);cx.fillStyle='#6a4628';cx.fillRect(-2,-11,4,22);cx.fillStyle='#d8dce4';cx.beginPath();cx.moveTo(1,-11);cx.quadraticCurveTo(13,-8,11,2);cx.lineTo(2,-2);cx.fill();cx.fillStyle='#fff';cx.fillRect(8,-6,2,4);cx.restore()};

// floor layer and per-hall resets
for(const fn of['enterRoom','enterSiege']){const o=window[fn];window[fn]=function(){const r=o.apply(this,arguments);addFloorLayer();axeT=1.5;return r}}
// the blessing sheet has art for the original 15 only; the new ones show their symbol
const _ps=pickScreen;pickScreen=function(t,s,opts){const r=_ps.apply(this,arguments);const names=BLESS.slice(-4).map(b=>b.name);
  document.querySelectorAll('#pickCards .card').forEach((c,i)=>{const o=opts[i];if(!o||!names.includes(o.name))return;const ic=c.querySelector('.ico');const ai=names.indexOf(o.name);if(ok(ABIL)){ic.textContent='';ic.style.backgroundColor='transparent';ic.style.backgroundImage='url(assets/art/ability_icons.png)';ic.style.backgroundSize='400% 100%';ic.style.backgroundPosition=`${ai*100/3}% 0`;ic.style.imageRendering='pixelated';ic.style.boxShadow='none';return}
    ic.style.backgroundImage='none';ic.style.backgroundColor=o.col;ic.style.boxShadow=`0 0 18px ${o.col}88`;ic.textContent=o.ico});return r};
const ABIL=new Image();ABIL.src='assets/art/ability_icons.png';

// villagers can talk about the new foes
if(typeof NPC_KB!=='undefined'){
  NPC_KB.hale&&NPC_KB.hale.facts.push({keys:['shieldbearer','shield','shields','block'],text:'Shieldbearers turn their shields to face you. Don’t hammer the front of it. Roll behind them, land your heavy third strike, or spin. Any of those gets through.'},
    {keys:['bloater','bloaters','poison','explode','burst'],text:'Bloaters swell up before they burst, and they burst when they die too. When one starts to puff up, roll away, and don’t stand in the cloud.'},
    {keys:['gargoyle','gargoyles','statue','statues'],text:'In the Throne halls, some statues aren’t statues. Gargoyles wake when you get close. They circle and dive, so roll sideways when one lines up.'});
  NPC_KB.ilse&&NPC_KB.ilse.facts.push({keys:['shade','shades','ghost','ghosts'],text:'Shades are what grief leaves behind. They fade, and they step out of the dark behind you. When one vanishes, turn around.'});
}
return{NEW,explode,warCry,snapshot:()=>({clouds:clouds.map(c=>({...c})),axeT}),restore:s=>{clouds=(s?.clouds||[]).map(c=>({...c}));axeT=s?.axeT??1.5}}})();
