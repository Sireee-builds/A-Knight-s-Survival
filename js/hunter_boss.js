/* The Antlered Hunter (Stag Ridge boss): his animations and the polish of his fight.
   Art: assets/seed_of_sorrow/hunter_*.webp, packed by tools/pack_antlered_hunter.py from the generated sheets. Every
   sheet shares one cell (544 x 352) and one scale, with his feet on the cell's bottom and his body at its centre;
   side poses face right and are mirrored for the left.
     idle 4 (breathing, front)          walk / walk2 4 x 4 (down, left, right, up; walk2 with the antlers burning)
     spear 5 (throw)   charge 5 (antler rush)   howl 4 (calls wolves)   call 4 (raises the spear, sends the ghost stag)
     change 4 (the antlers catch fire at half health)   hurt 2   death 6   stag 6 (the ghost stag, its own cell)
   The fight itself is thornwood_seed.js; this file adds:
   - the change at half health: he stops, is untouchable for a moment, and his antlers catch fire;
   - fair warnings: the ghost stag's lane glows across the ground before it runs, and the antler rush shows its line;
   - his flinch when struck, his breathing when he stands, his fall when beaten.
   Loaded after enemy_deaths.js. */
const HUNTER_BOSS=(()=>{
 const CW=544,CH=352,WIDTH=218,PADY=3.2;            // cell; drawn width in world units (he stands about 112 tall)
 const SHEETS={idle:[4,1],walk:[4,4],walk2:[4,4],spear:[5,1],charge:[5,1],howl:[4,1],call:[4,1],change:[4,1],hurt:[2,1],death:[6,1]};
 for(const[n,g]of Object.entries(SHEETS))UPDATE_ART.register('hb_'+n,[CW,CH],g,'assets/seed_of_sorrow/hunter_'+n+'.webp');
 UPDATE_ART.register('hb_stag',[384,256],[6,1],'assets/seed_of_sorrow/hunter_stag.webp');
 const has=n=>UPDATE_ART.has('hb_'+n);
 const art=(n,col,row,x,y,flip,flash)=>UPDATE_ART.draw('hb_'+n,col,row,x,y+PADY,WIDTH,cx,flip,false,flash);
 const CHANGE=1.6;
 const k=(e,d)=>Math.max(0,Math.min(0.999,1-e.t/d));     // how far through a timed move, 0..1

 /* ---------- the fight ---------- */
 const he=hurtEnemy;hurtEnemy=function(e){if(e&&e.type==='hunter'&&e.changing>0)return false;return he.apply(this,arguments)};
 const ue=updateEnemy;updateEnemy=function(e,dt){if(e.type!=='hunter'||e.dead)return ue.apply(this,arguments);
  // the change at half health: everything stops while the antlers catch fire
  if(e.changing>0){e.changing-=dt;e.anim+=dt;e.flash=Math.max(0,e.flash-dt);e.moving=false;if(P)e.face=Math.atan2(P.y-e.y,P.x-e.x);
   if(Math.random()<dt*30)part(e.x+rnd(-40,40),e.y-rnd(60,120),{vy:-rnd(30,80),vx:rnd(-20,20),col:Math.random()<.5?'#9af060':'#d8ff9a',size:3,life:.7});
   if(e.changing<=0){e.state='move';e.cd=.6;e.flinch=0;burst(e.x,e.y-90,'#9af060',36,300,4,.8);shake(10)}return}
  const ph=e.ph,st=e.state,mv=e.mv,x0=e.x,y0=e.y;const r=ue.apply(this,arguments);if(e.dead)return r;
  e.moving=Math.hypot(e.x-x0,e.y-y0)>dt*8;
  if(ph===1&&e.ph===2){e.changing=CHANGE;e.state='change';e.t=CHANGE;e.kx=e.ky=0;shake(8);sfx('swell');for(const p of projs)if(p.from==='e'&&p.kind==='knife')p.life=0}
  // the ghost stag: pick its lane when he starts the call, so the warning shows where it will really run
  if(e.state==='wind'&&e.mv==='stag'&&!(st==='wind'&&mv==='stag')&&P){const side=Math.random()<.5?-1:1;e.lane={y:P.y+rnd(-20,20),side}}
  if(st==='wind'&&mv==='stag'&&e.state!=='wind'&&e.lane){for(let i=projs.length-1;i>=0;i--){const p=projs[i];if(p.kind==='stag'&&!p.laned){p.laned=true;p.y=e.lane.y;p.x=P.x-e.lane.side*560;p.vx=e.lane.side*620;break}}e.lane=null}
  if(e.state!=='wind')e.lane=null;
  // the moment he lets go of a move: a puff and a sound
  if(st==='wind'&&e.state!=='wind'){if(mv==='charge')burst(e.x,e.y,'#a08a6a',10,160,3,.4);if(mv==='howl')for(let i=0;i<3;i++)RINGS.push({x:e.x,y:e.y-90,t:G.time+i*.12})}
  if(e.flash>(e._fl||0)+0.05&&e.state!=='wind'&&e.state!=='charge')e.flinch=.18;else if(e.flinch>0)e.flinch-=dt;e._fl=e.flash;
  return r};

 /* ---------- drawing him ---------- */
 const RINGS=[];
 function sheetFor(e){const fl=e.flash>0,left=Math.cos(e.face)<0,st=e.state;
  if(e.changing>0)return['change',Math.min(3,Math.floor((1-e.changing/CHANGE)*4)),0,false];
  if(st==='wind'){const m=e.mv;
   if(m==='spear')return['spear',Math.min(3,Math.floor(k(e,.55)*4)),0,left];
   if(m==='charge')return['charge',Math.min(1,Math.floor(k(e,.65)*2)),0,left];
   if(m==='howl')return['howl',Math.min(2,Math.floor(k(e,.8)*3)),0,false];
   if(m==='stag')return['call',Math.min(2,Math.floor(k(e,.9)*3)),0,left]}
  if(st==='charge')return['charge',2+Math.floor(G.time*12)%2,0,left];
  if(st==='rec'){const m=e.mv;if(m==='spear')return['spear',4,0,left];if(m==='charge')return['charge',4,0,left];if(m==='howl')return['howl',3,0,false];if(m==='stag')return['call',3,0,left]}
  if(e.flinch>0)return['hurt',e.flinch>.09?0:1,0,left];
  const walk=e.ph===2?'walk2':'walk';
  if(e.moving||st==='move'&&e.cd>0&&Math.hypot(P.x-e.x,P.y-e.y)>160)return[walk,Math.floor(e.anim*7)%4,heroDir(e.face),false];
  if(e.ph===2)return[walk,0,heroDir(e.face),false];
  return['idle',Math.floor(G.time*3)%4,0,false]}
 function warnings(e){
  // the ghost stag's lane: a green band across the ground that brightens until it runs
  if(e.state==='wind'&&e.mv==='stag'&&e.lane){const q=k(e,.9),y=e.lane.y,x0=G.camR.x-W/S,x1=G.camR.x+W/S;cx.save();cx.globalCompositeOperation='lighter';
   cx.fillStyle=`rgba(120,230,90,${(0.08+0.18*q).toFixed(3)})`;cx.fillRect(x0,y-26,x1-x0,52);cx.fillStyle=`rgba(190,255,150,${(0.25+0.4*q).toFixed(3)})`;cx.fillRect(x0,y-27,x1-x0,2);cx.fillRect(x0,y+25,x1-x0,2);
   const dir=e.lane.side;for(let i=-6;i<=6;i++){const sx=G.camR.x+i*90+(((G.time*220*dir)%90)+90)%90;cx.beginPath();cx.moveTo(sx+dir*12,y);cx.lineTo(sx-dir*6,y-10);cx.lineTo(sx-dir*6,y+10);cx.closePath();cx.fillStyle=`rgba(200,255,170,${(0.2+0.35*q).toFixed(3)})`;cx.fill()}
   cx.restore()}
  // the antler rush: its line along the ground
  if(e.state==='wind'&&e.mv==='charge'){const q=k(e,.65),a=e.ca,L=280;cx.save();cx.globalAlpha=0.15+0.35*q;cx.strokeStyle='#ffb070';cx.lineWidth=30;cx.lineCap='round';cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(e.x+Math.cos(a)*L,e.y+Math.sin(a)*L);cx.stroke();cx.globalAlpha=0.5+0.4*q;cx.lineWidth=2;cx.strokeStyle='#ffe0b0';cx.stroke();cx.restore()}
  // the howl's rings
  for(let i=RINGS.length-1;i>=0;i--){const r=RINGS[i],t=(G.time-r.t)/0.8;if(t<0)continue;if(t>=1){RINGS.splice(i,1);continue}cx.save();cx.strokeStyle=`rgba(220,214,190,${(0.6*(1-t)).toFixed(2)})`;cx.lineWidth=3;cx.beginPath();cx.ellipse(r.x,r.y,30+t*150,(30+t*150)*.6,0,0,TAU);cx.stroke();cx.restore()}}
 const de=drawEnemy;drawEnemy=function(e){if(e.type!=='hunter'||!has('walk'))return de.apply(this,arguments);if(e.dead)return;
  warnings(e);const[n,col,row,flip]=sheetFor(e),sp=e.state==='spawn';
  cx.save();if(sp)cx.globalAlpha=.7;shadow(e.x,e.y+1,36,10,.4);
  if(e.ph===2||e.changing>0){cx.globalCompositeOperation='lighter';glow(e.x,e.y-96,e.changing>0?110:70,'#7ae05a',e.changing>0?.32+.12*Math.sin(G.time*18):.14+.05*Math.sin(G.time*4));cx.globalCompositeOperation='source-over'}
  art(n,col,row,e.x,e.y,flip,e.flash>0&&!(e.changing>0));cx.restore()};
 // the ghost stag
 const dp=drawProj;drawProj=function(p){if(p.kind!=='stag'||!has('stag'))return dp.apply(this,arguments);
  cx.save();cx.globalCompositeOperation='lighter';glow(p.x,p.y-24,70,'#7ae05a',.28);cx.globalCompositeOperation='source-over';
  if(Math.random()<.5)part(p.x-Math.sign(p.vx)*50+rnd(-10,10),p.y-rnd(10,60),{vx:-p.vx*.15,vy:-rnd(10,40),col:'#b8ff90',size:3,life:.5});
  UPDATE_ART.draw('hb_stag',Math.floor(G.time*14)%6,0,p.x,p.y+26,168,cx,p.vx<0);cx.restore()};

 /* ---------- his fall ---------- */
 const ke=killEnemy;killEnemy=function(e,silent){const was=e&&e.dead,sc=G.scene;const r=ke.apply(this,arguments);
  if(e&&e.type==='hunter'&&!was&&e.dead&&sc&&has('death')){const at=G.time,x=e.x,y=e.y,flip=Math.cos(e.face)<0;
   const prop={y,draw:()=>{const t=G.time-at;if(t>4){sc.props=sc.props.filter(p=>p!==prop);return}cx.save();if(t>3.4)cx.globalAlpha=Math.max(0,(4-t)/.6);shadow(x,y+1,40,10,.35);
    art('death',Math.min(5,Math.floor(t/1.5*6)),0,x,y,flip,false);cx.restore()}};
   sc.props.push(prop);burst(x,y-60,'#9af060',24,220,4,.9)}
  return r};

 /* ---------- standing on the ridge before the fight ---------- */
 function standing(x,y){if(!has('idle'))return false;shadow(x,y+1,36,10,.4);art('idle',Math.floor(G.time*3)%4,0,x,y,false,false);return true}
 return{standing,sheetFor,CHANGE};
})();
