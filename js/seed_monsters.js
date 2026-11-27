/* Complete sprite-state wiring and obstacle handling for the new Thornwood foes. */
const SEED_MONSTERS=(()=>{
 const types=new Set(['boglight','drowned','mire','hunter','rotheart']);
 const pools=[[2780,975,68],[3045,1155,88],[2990,875,52],[3160,960,46]].map(([x,y,r])=>({x:x-r*.72,y:y-r*.5,w:r*1.44,h:r*.95}));
 const same=(a,b)=>Math.abs(a.x-b.x)<.01&&Math.abs(a.y-b.y)<.01&&Math.abs(a.w-b.w)<.01&&Math.abs(a.h-b.h)<.01;
 const water=w=>pools.some(p=>same(p,w));
 const inWater=e=>pools.some(p=>e.x>p.x-e.r&&e.x<p.x+p.w+e.r&&e.y>p.y-e.r&&e.y<p.y+p.h+e.r);
 const blocked=(x,y,r)=>G.scene.walls.some(w=>x>w.x-r&&x<w.x+w.w+r&&y>w.y-r&&y<w.y+w.h+r);
 const move=step;step=function(e,dx,dy,speed,dt){
  if(types.has(e.type)&&e.state==='move'&&Math.hypot(P.x-e.x,P.y-e.y)>e.r+P.r+45){const nav=e.seedNav;
   if((!nav||G.time>=nav.next)&&(e.hw||blocked(e.x+dx*38,e.y+dy*38,e.r+2))){e.seedNav={next:G.time+1.2,target:[P.x,P.y],path:VILLAGER_ROUTINES.route(G.scene,e,[P.x,P.y])}}
   const path=e.seedNav?.path;if(path?.length){while(path.length&&Math.hypot(path[0][0]-e.x,path[0][1]-e.y)<5)path.shift();if(path.length){const x=path[0][0]-e.x,y=path[0][1]-e.y,d=Math.hypot(x,y)||1;dx=x/d;dy=y/d}else delete e.seedNav}
  }return move.call(this,e,dx,dy,speed,dt)
 };
 const tick=updateEnemy;updateEnemy=function(e,dt){if(!types.has(e.type))return tick.apply(this,arguments);if(e.dead)return;
  const sc=G.scene,allWalls=sc.walls,swims=e.type==='boglight'||e.type==='mire';if(swims)sc.walls=allWalls.filter(w=>!water(w));
  try{
   if(!Number.isFinite(e.cd))e.cd=.8;
   if(e.stun>0){e.stun=Math.max(0,e.stun-dt);e.anim+=dt;e.flash=Math.max(0,e.flash-dt);e.moving=false;e.x+=(e.kx||0)*dt;e.y+=(e.ky||0)*dt;e.kx*=Math.max(0,1-dt*9);e.ky*=Math.max(0,1-dt*9);collideRects(e,sc.walls);return}
   const r=tick.apply(this,arguments);if(e.type==='mire')e.sub=e.state==='move'&&inWater(e);return r;
  }finally{sc.walls=allWalls}
 };
 let current=null;const enemy=drawEnemy;drawEnemy=function(e){if(!types.has(e.type))return enemy.apply(this,arguments);if(e.dead)return;const old=current;current=e;
  try{if(e.type==='mire'&&e.sub){cx.save();cx.globalAlpha=.85;UPDATE_ART.draw('sos_mire_crawler',Math.floor(e.anim*6)%2,heroDir(e.face),e.x,e.y,70.4);cx.restore();return}return enemy.apply(this,arguments)}finally{current=old}
 };
 const phase=(e,d)=>Math.max(0,Math.min(2,Math.floor((1-e.t/d)*3)));
 const image=UPDATE_ART.draw;UPDATE_ART.draw=function(name,col,row,...args){const e=current;if(e){
  if(e.type==='drowned'&&name==='sos_drowned_bandit'&&e.state==='wind'){row=4;col=phase(e,.75)}
  if(e.type==='mire'&&name==='sos_mire_crawler'){if(e.state==='rise'){row=4;col=phase(e,.45)}else if(e.state==='wind'){row=5;col=phase(e,.35)}else if(e.state==='rec'){row=5;col=2}else if(!e.sub){row=heroDir(e.face);col=2}}
  if(e.type==='hunter'&&name==='sos_antlered_hunter'){if(e.state==='wind'){if(e.mv==='stag'){row=5;col=phase(e,.9)}else{row=4;col={spear:0,charge:1,howl:2}[e.mv]??0}}else if(e.state==='charge'){row=4;col=1}else if(e.ph===2){row=6+heroDir(e.face);col=e.moving?Math.floor(e.anim*6)%2:0}}
  if(e.type==='rotheart'&&name==='sos_rotheart'&&e.state==='wind'){row=e.mv==='slam'?4:5;col=phase(e,e.mv==='slam'?.9:.8)}
 }return image.call(this,name,col,row,...args)};
 return{types:[...types],inWater};
})();
