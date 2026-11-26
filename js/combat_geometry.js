/* Combat timing and geometry helpers. Visual attack indicators are disabled. */
(()=>{
'use strict';
const TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function startWind(e,state,seconds){e.state=state;e.t=seconds;e.windTotal=seconds}
function progress(e){const defaults={spawn:e.boss?1.4:0.8,slamWind:0.85,chargeWind:0.7,ringWind:0.75,volleyWind:0.6,summonWind:0.8};const t=e.windTotal||defaults[e.state]||({brute:0.75,ghoul:0.4,archer:0.6,hexer:0.7}[e.type]||0.8);return clamp(1-e.t/t,0,1)}
function blocked(scene,x,y,r=0){return(scene.walls||[]).some(w=>{if(!r)return x>w.x&&x<w.x+w.w&&y>w.y&&y<w.y+w.h;const dx=x-clamp(x,w.x,w.x+w.w),dy=y-clamp(y,w.y,w.y+w.h);return dx*dx+dy*dy<r*r})}
function rayDistance(scene,x,y,angle,maxDistance,r=0){const dx=Math.cos(angle),dy=Math.sin(angle),inside=(px,py)=>px>=r&&py>=r&&px<=scene.w-r&&py<=scene.h-r&&!blocked(scene,px,py,r);let last=0;
 for(let d=2;d<maxDistance;d+=2){if(!inside(x+dx*d,y+dy*d))return last;last=d}return inside(x+dx*maxDistance,y+dy*maxDistance)?maxDistance:last;
}
function chargeGeometry(e,scene){const boss=!!e.boss,speed=boss?540:430,duration=e.state==='charge'?Math.max(0,e.t):boss?0.6:0.55,r=e.r+(boss?10:8),angle=Number.isFinite(e.ca)?e.ca:Number.isFinite(e.face)?e.face:Math.PI/2;
 const travel=rayDistance(scene,e.x,e.y,angle,speed*duration,e.r);return{kind:'lane',asset:'charge',x:e.x-Math.cos(angle)*r,y:e.y-Math.sin(angle)*r,angle,length:travel+2*r,width:2*r,travel,radius:r,progress:e.state==='charge'?1:progress(e),active:e.state==='charge'};
}
function summonPoints(e,scene,act){const n=2+act+(e.hp<e.maxHp*0.5?1:0),points=[];for(let i=0;i<n;i++){const a=TAU*i/n,x=clamp(e.x+Math.cos(a)*80,70,scene.w-70),y=clamp(e.y+Math.sin(a)*80,80,scene.h-120);if(!blocked(scene,x,y))points.push({x,y})}return points}
function describe(e,scene,act=1){const p=progress(e),circle=(asset,r,x=e.x,y=e.y)=>({kind:'circle',asset,x,y,r,progress:p});
 if(e.state==='spawn')return[circle('spawn',e.r+7)];
 if((e.type==='brute'&&e.state==='wind')||e.state==='chargeWind'||(e.state==='charge'&&!e.done&&(e.type==='brute'||e.boss)))return[chargeGeometry(e,scene)];
 if(e.state==='slamWind')return[circle('slam',125)];
 if(e.state==='ringWind')return[circle('ring',e.r+35,e.x,e.y-16)];
 if(e.state==='summonWind')return summonPoints(e,scene,act).map(q=>circle('spawn',20,q.x,q.y));
 if(e.type==='ghoul'&&e.state==='wind')return[{kind:'cone',asset:'cone',x:e.x,y:e.y,r:e.r+36,angle:e.face,halfAngle:1.3,progress:p}];
 let offsets,speed,life,r,y;
 if(e.type==='archer'&&e.state==='wind'){offsets=[0];speed=340;life=2;r=5;y=-14}
 else if(e.type==='hexer'&&e.state==='wind'){offsets=[-0.32,0,0.32];speed=175;life=4;r=8;y=-16}
 else if(e.state==='volleyWind'){offsets=[-0.36,-0.18,0,0.18,0.36];speed=230;life=4;r=9;y=-20}
 if(offsets)return offsets.map(offset=>{const angle=e.face+offset,x=e.x+(e.type==='archer'?Math.cos(angle)*14:0),sy=e.y+y+(e.type==='archer'?Math.sin(angle)*14:0);return{kind:'lane',asset:'aim',x,y:sy,angle,length:rayDistance(scene,x,sy,angle,speed*life),width:2*r,progress:p}});
 return[];
}
function frameFor(p){return Math.min(3,Math.floor(clamp(p,0,1)*4))}
window.RavenCombatGeometry={startWind,progress,rayDistance,chargeGeometry,summonPoints,describe,frameFor,ready:()=>true};
})();
