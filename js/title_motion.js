/* The title scene uses local art layers and stops drawing when the menu closes. */
(()=>{'use strict';
 const title=document.getElementById('title'),canvas=document.getElementById('titleMotion'),toggle=document.getElementById('titleMotionToggle');
 const ctx=canvas.getContext('2d',{alpha:false}),reduce=matchMedia('(prefers-reduced-motion: reduce)'),TAU=Math.PI*2;
 const paintInterval=1000/24;
 let ready=false,failed=false,choice=null,raf=0,last=null,lastPaint=null,time=0,frames=0,peakDrawMs=0,samples={};
 const images={};
 const cloudSpecs=[
  {frame:2,x:1055,y:-1,w:610,h:126,speed:7,alpha:.30},
  {frame:1,x:318,y:20,w:610,h:148,speed:11,alpha:.43},
  {frame:0,x:755,y:12,w:590,h:143,speed:18,alpha:.54},
  {frame:1,x:1355,y:49,w:390,h:110,speed:13,alpha:.36},
  {frame:2,x:-58,y:36,w:446,h:115,speed:21,alpha:.48}
 ];
 // Trace the tower so the drifting clouds sit behind the stone silhouette.
 const skyEdge=[[1325,216],[1366,186],[1373,151],[1383,143],[1390,151],[1394,144],[1400,137],
  [1405,119],[1413,130],[1417,55],[1424,29],[1430,43],[1439,13],[1449,47],[1452,39],[1462,89],
  [1468,100],[1471,129],[1479,109],[1486,127],[1493,164],[1515,184],[1518,149],[1527,166],
  [1533,201],[1560,212],[1613,225],[1672,202]];
 const bats=[
  {x:1359,y:133,rx:187,ry:51,period:17,phase:-.72,span:35,alpha:.96},
  {x:1452,y:138,rx:162,ry:61,period:14,phase:.84,span:29,alpha:.91},
  {x:1260,y:178,rx:128,ry:46,period:12,phase:-.52,span:25,alpha:.84},
  {x:1537,y:173,rx:113,ry:44,period:18,phase:2.9,span:31,alpha:.96},
  {x:1430,y:97,rx:150,ry:30,period:15,phase:2.1,span:21,alpha:.80}
 ];
 const wingCycle=[0,1,2,3,4,3,2,1];
 const lamps=[
  {x:1052,y:673,w:34,h:33,cx:1068,cy:687,r:34,seed:11},
  {x:1277,y:541,w:15,h:19,cx:1284,cy:551,r:19,seed:37},
  {x:1398,y:544,w:16,h:20,cx:1406,cy:554,r:19,seed:71}
 ];
 const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
 function noise(t,seed){const n=Math.floor(t),u=t-n,s=u*u*(3-2*u);return hash(n+seed)*(1-s)+hash(n+seed+1)*s}
 function brightness(t,seed){return .84+noise(t*7.1,seed)*.28+Math.sin(t*3.7+seed)*.026}
 function load(name,file){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{images[name]=im;resolve()};im.onerror=()=>reject(new Error(file));im.src='assets/title/'+file})}
 function wrap(value,width){return ((value%width)+width)%width}
 function drawClouds(seconds){
  ctx.save();
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,216);
  for(const [x,y] of skyEdge)ctx.lineTo(x,y);
  ctx.lineTo(canvas.width,0);ctx.closePath();ctx.clip();
  const offsets=cloudSpecs.map((c,i)=>{
   const margin=26,span=canvas.width+c.w+margin*2;
   const x=Math.round(wrap(c.x+seconds*c.speed+c.w+margin,span)-c.w-margin);
   const y=c.y+Math.round(Math.sin(seconds*.29+i)*3);
   ctx.globalAlpha=c.alpha;
   ctx.drawImage(images.clouds,c.frame*384,0,384,128,x,y,c.w,c.h);
   return [x,y];
  });
  ctx.restore();
  return offsets;
 }
 function drawBats(seconds){
  return bats.map((bat,i)=>{
   const turn=seconds/bat.period*TAU+bat.phase,heading=Math.cos(turn),bank=.64+Math.abs(heading)*.36;
   const x=Math.round(bat.x+Math.sin(turn)*bat.rx);
   const y=Math.round(bat.y+Math.cos(turn+i*.29)*bat.ry+Math.sin(seconds*2.2+i)*5);
   const glide=Math.sin(turn*.93+i*.75)>.72;
   const frame=glide?2:wingCycle[Math.floor(seconds*(12+i*.7)+i*3)%wingCycle.length];
   const width=bat.span*bank,height=bat.span*52/64;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(turn+i)*.17);ctx.scale(heading<0?-1:1,1);ctx.globalAlpha=bat.alpha;
   ctx.drawImage(images.bats,frame*64,0,64,52,-width/2,-height/2,width,height);
   ctx.restore();
   return {x,y,frame};
  });
 }
 function render(seconds){
  if(!ready)return;const began=performance.now();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.filter='none';ctx.imageSmoothingEnabled=false;
  ctx.drawImage(images.base,0,0,canvas.width,canvas.height);
  const cloudOffsets=drawClouds(seconds),flyingBats=drawBats(seconds);
  const lights=[];
  for(const l of lamps){const b=brightness(seconds,l.seed);lights.push(b);ctx.filter=`brightness(${b.toFixed(4)})`;ctx.drawImage(l.tile,l.x,l.y);ctx.filter='none';
   ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle='#e8a33d';
   for(const [size,alpha]of [[1,.018],[.62,.025],[.3,.035]]){ctx.globalAlpha=alpha*(b-.7)*2.8;ctx.beginPath();ctx.ellipse(l.cx,l.cy,l.r*size,l.r*size,0,0,TAU);ctx.fill()}ctx.restore();
  }
  // One collar anchor for the whole strip. The stationary upper 28 rows are
  // registered in the atlas; only folds and the lower hem change pose.
  const capeFrame=Math.floor(seconds/.24)%6,scale=.95;ctx.globalAlpha=1;ctx.drawImage(images.cape,capeFrame*96,0,96,112,Math.round(1198-48*scale),Math.round(733-8*scale),96*scale,112*scale);
  frames++;const ms=performance.now()-began;peakDrawMs=Math.max(peakDrawMs,ms);samples={capeFrame,cloudOffsets,bats:flyingBats,lanternBrightness:lights,drawMs:ms};
 }
 function wantsMotion(){return choice===null?!reduce.matches:choice}
 function allowed(){return ready&&!failed&&!title.hidden&&!document.hidden&&wantsMotion()}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=null;lastPaint=null}
 function tick(now){raf=0;if(!allowed()){sync();return}if(last!==null)time+=Math.min(.1,(now-last)/1000);last=now;
  if(lastPaint===null||now-lastPaint>=paintInterval){render(time);lastPaint=lastPaint===null?now:now-(now-lastPaint)%paintInterval}
  raf=requestAnimationFrame(tick);
 }
 function sync(){
  title.dataset.motion=wantsMotion()?'playing':'paused';
  if(toggle){toggle.hidden=!ready||failed;toggle.textContent=wantsMotion()?'Pause animation':'Play animation'}
  if(!allowed()){stop();return}canvas.hidden=false;if(!raf)raf=requestAnimationFrame(tick);
 }
 if(toggle)toggle.addEventListener('click',()=>{choice=!wantsMotion();sync()});
 reduce.addEventListener('change',()=>{choice=null;sync()});document.addEventListener('visibilitychange',sync);
 new MutationObserver(sync).observe(title,{attributes:true,attributeFilter:['hidden']});
 document.getElementById('startBtn').addEventListener('click',stop);
 Promise.all([load('base','title-motion-sky.webp'),load('cape','title-cape.png'),load('clouds','title-clouds.png'),
  load('bats','title-bats.png')]).then(()=>{
  for(const l of lamps){const c=document.createElement('canvas');c.width=l.w;c.height=l.h;c.getContext('2d').drawImage(images.base,l.x,l.y,l.w,l.h,0,0,l.w,l.h);l.tile=c}
  ready=true;render(0);canvas.hidden=false;sync();
 }).catch(()=>{failed=true;canvas.hidden=true;if(toggle)toggle.hidden=true;stop()});
 window.RavenTitleMotion={get state(){return{ready,failed,running:!!raf,elapsed:time,frames,peakDrawMs,reduced:reduce.matches,paused:!wantsMotion(),width:canvas.width,height:canvas.height,...samples}},renderAt:seconds=>render(Math.max(0,seconds))};
})();
