/* Local, obstacle-aware village routines and occasional ambient conversation. */
const VILLAGER_ROUTINES=(()=>{
 const routes={
  nessa:[[1728,665],[1950,665],[2240,665],[2240,1135],[1600,1135],[1600,665]],
  corin:[[1756,665],[1978,665],[2268,665],[2268,1135],[1628,1135],[1628,665]],
  ada:[[2108,665],[1920,665],[1635,665],[1920,665]],
  orson:[[1722,1135],[1885,1100],[1990,1135],[1722,1135]],
  ivo:[[2112,1135],[2240,1135],[2240,665],[1600,665],[1600,1135]],
  maud:[[800,690],[880,690],[880,740],[800,740]],
  hale:[[760,255],[840,255],[890,280],[800,280]],
  // Teo, home from the Thornwood: a slow loop from Mira's shop door along the lane, around the lamppost (not through it).
  // Straight legs only, so he never zig-zags between two facings.
  teo:[[1230,610],[1350,610],[1350,730],[1230,730]]
 };
 const familyLane=[[1740,665],[1930,665],[2000,665],[1830,665]];
 const remarks={
  milo:['Mum, can we take the long way home?','Dad says I can help build a birdhouse.','I saved you a piece of honey bread.'],
  nessa:['The morning loaves are nearly ready.','Corin, do remember supper.','A little bread makes the road kinder.'],
  corin:['That gate could use a new hinge.','Good timber should outlast its maker.','A walk before supper, Nessa?'],
  ada:['That hem wants another stitch.','I have a new bolt of wool at home.','The light is better along this lane.'],
  orson:['Easy now. The bees are working.','A little rain would suit the flowers.','There is fresh honey at the cottage.'],
  ivo:['A letter for the west square.','The post never walks itself.','Another parcel safely delivered.'],
  maud:['Good to see the lane busy again.','Come home before the fog thickens.'],
  hale:['Keep the road to the gate clear.','All quiet on this watch.'],
  pell:['Fine weather for a slow walk.','Those sheep know the way better than I do.'],
  wren:['One day I will explore beyond the gate!','Did you see that chicken?']
 };
 const CELL=20;
 function route(sc,n,target){
  const cols=Math.ceil(sc.w/CELL),rows=Math.ceil(sc.h/CELL),pad=n.r||12;
  const free=(x,y)=>{if(x<1||y<1||x>=cols-1||y>=rows-1)return false;const px=x*CELL+10,py=y*CELL+10;if(sc.type==='interior'&&(px<58||px>sc.w-58||py<125||py>sc.h-62))return false;return !sc.walls.some(r=>px>r.x-pad&&px<r.x+r.w+pad&&py>r.y-pad&&py<r.y+r.h+pad)};
  function nearest(x,y){x=Math.floor(x/CELL);y=Math.floor(y/CELL);for(let r=0;r<9;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.max(Math.abs(a),Math.abs(b))===r&&free(x+a,y+b))return[x+a,y+b];return null}
  const a=nearest(n.x,n.y),b=nearest(target[0],target[1]);if(!a||!b)return[];const start=a[1]*cols+a[0],end=b[1]*cols+b[0],open=[start],from=new Map(),cost=new Map([[start,0]]),closed=new Set();
  const h=k=>Math.abs(k%cols-b[0])+Math.abs(Math.floor(k/cols)-b[1]);let limit=12000;
  while(open.length&&limit--){let best=0;for(let i=1;i<open.length;i++)if(cost.get(open[i])+h(open[i])<cost.get(open[best])+h(open[best]))best=i;const k=open.splice(best,1)[0];if(k===end){const out=[];let v=k;while(v!==start){out.push([v%cols*CELL+10,Math.floor(v/cols)*CELL+10]);v=from.get(v)}return out.reverse()}closed.add(k);const x=k%cols,y=Math.floor(k/cols);for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,q=ny*cols+nx;if(!free(nx,ny)||closed.has(q))continue;const c=cost.get(k)+1;if(!cost.has(q)||c<cost.get(q)){cost.set(q,c);from.set(q,k);if(!open.includes(q))open.push(q)}}}
  return[];
 }
 function smoothRoute(sc,n,target){
  const path=route(sc,n,target),smooth=[];
  let [x,y]=[n.x,n.y];
  function clear([px,py]){
   const dx=px-x,dy=py-y,steps=Math.ceil(Math.hypot(dx,dy)/9);
   for(let i=1;i<=steps;i++){
    const xx=x+dx*i/steps,yy=y+dy*i/steps;
    if(sc.walls.some(w=>xx>w.x-13&&xx<w.x+w.w+13&&yy>w.y-13&&yy<w.y+w.h+13))return false;
   }
   return true;
  }
  for(let i=0;i<path.length;){
   let last=path.length-1;
   while(last>i&&!clear(path[last]))last--;
   smooth.push(path[last]);
   [x,y]=path[last];i=last+1;
  }
  return smooth;
 }
 function steps(n,sc,dt){
  if(n.eastTarget||sc._eastPhase==='dusk')return;
  let points=sc.type==='interior'?[[280,240],[280,390],[480,420],[500,245]]:routes[n.id];
  if(sc.type==='village'&&SAVE.eastward?.childHome&&(n.id==='nessa'||n.id==='corin')){
   points=n.id==='nessa'?familyLane:familyLane.map(([x,y])=>[x+26,y+12]);
  }
  if(!points)return;delete n.wander;n.routine??={index:0,wait:1,path:[]};const r=n.routine;
  if(Math.hypot(P.x-n.x,P.y-n.y)<54||n.barkUntil>G.time){n.moving=false;return}
  if(r.wait>0){r.wait-=dt;n.moving=false;return}
  if(!r.path.length){r.path=route(sc,n,points[r.index%points.length]);if(!r.path.length){r.index++;r.wait=2;return}}
  const p=r.path[0],dx=p[0]-n.x,dy=p[1]-n.y,d=Math.hypot(dx,dy),step=Math.min(d,n.speed*dt);n.x+=dx/(d||1)*step;n.y+=dy/(d||1)*step;n.face=Math.atan2(dy,dx);n.walk+=step*Math.PI/12;n.moving=step>.01;
  if(d<2){r.path.shift();if(!r.path.length){r.index++;r.wait=n.partner?2:2+(r.index%3)}}
 }
 let nextSpeech=0,speaker=null;
 const old=update;update=function(dt){const r=old.apply(this,arguments);const sc=G.scene;if(!G.started||G.modal||!sc||!['village','interior'].includes(sc.type))return r;
  for(const n of sc.npcs)if(!n.tavernGuest&&!n.chicken&&(n.eastResident||routes[n.id]))steps(n,sc,dt);
  if(G.time>=nextSpeech){const near=sc.npcs.filter(n=>remarks[n.id]&&!n.tavernGuest&&Math.hypot(n.x-P.x,n.y-P.y)<240);if(near.length){const n=near[Math.floor(G.time/8)%near.length],parent=['nessa','corin'].includes(n.id);
   const lines=parent&&SAVE.eastward?.childHome&&sc.npcs.some(a=>a.id==='milo')?
    (n.id==='nessa'?['Milo, stay where we can see you.','Good to have all three of us on the lane again.']:['We have time for one more turn before supper.','Milo, we can paint the birdhouse tomorrow.']):
    parent&&SAVE.quests?.nessa_milo?.state==='active'?['Please bring Milo home.','We found his scarf by the eastern trail.']:remarks[n.id];if(speaker)speaker.barkUntil=0;n.bark=lines[(n.barkIndex||0)%lines.length];n.barkIndex=(n.barkIndex||0)+1;n.barkUntil=G.time+3.3;speaker=n}nextSpeech=G.time+9+(Math.floor(G.time)%5)}
  return r;
 };
 const draw=drawNpc;drawNpc=function(n){draw.apply(this,arguments);if(n.barkUntil>G.time&&!G.modal)label(n.bark,n.x,n.y-90,'#f1dfb7')};
 return{route,smoothRoute,routes,remarks};
})();
