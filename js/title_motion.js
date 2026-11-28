/* All title motion is rendered from local PNGs. No work continues after entry. */
(()=>{'use strict';
 const title=document.getElementById('title'),canvas=document.getElementById('titleMotion'),toggle=document.getElementById('titleMotionToggle');
 const ctx=canvas.getContext('2d',{alpha:false}),reduce=matchMedia('(prefers-reduced-motion: reduce)'),TAU=Math.PI*2;
 let ready=false,failed=false,choice=null,raf=0,last=null,lastPaint=-Infinity,time=0,frames=0,peakDrawMs=0,samples={};
 const images={};
 const cloudSpecs=[
  {frame:0,x:292,y:3,w:750,h:170,amplitude:52,period:155,phase:.3,alpha:.52},
  {frame:1,x:800,y:59,w:520,h:125,amplitude:35,period:190,phase:1.8,alpha:.46},
  {frame:2,x:35,y:0,w:620,h:130,amplitude:58,period:175,phase:2.5,alpha:.3},
  {frame:2,x:1500,y:9,w:220,h:64,amplitude:10,period:176,phase:.9,alpha:.3}
 ];
 const lamps=[
  {x:1052,y:673,w:34,h:33,cx:1068,cy:687,r:34,seed:11},
  {x:1277,y:541,w:15,h:19,cx:1284,cy:551,r:19,seed:37},
  {x:1398,y:544,w:16,h:20,cx:1406,cy:554,r:19,seed:71}
 ];
 const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
 function noise(t,seed){const n=Math.floor(t),u=t-n,s=u*u*(3-2*u);return hash(n+seed)*(1-s)+hash(n+seed+1)*s}
 function brightness(t,seed){return .84+noise(t*7.1,seed)*.28+Math.sin(t*3.7+seed)*.026}
 function load(name,file){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{images[name]=im;resolve()};im.onerror=()=>reject(new Error(file));im.src='assets/title/'+file})}
 function render(seconds){
  if(!ready)return;const began=performance.now();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.filter='none';ctx.imageSmoothingEnabled=false;
  ctx.drawImage(images.base,0,0,canvas.width,canvas.height);
  // Clouds occupy open sky and never cross the Spire, trees or roofs. Long,
  // offset periods let nearby and distant banks drift at different speeds.
  const offsets=[];
  for(const c of cloudSpecs){const x=Math.round(c.x+Math.sin(seconds/c.period*TAU+c.phase)*c.amplitude),y=c.y+Math.round(Math.sin(seconds/91+c.phase)*2);offsets.push([x,y]);ctx.globalAlpha=c.alpha;ctx.drawImage(images.clouds,c.frame*384,0,384,128,x,y,c.w,c.h)}
  ctx.globalAlpha=1;
  const lights=[];
  for(const l of lamps){const b=brightness(seconds,l.seed);lights.push(b);ctx.filter=`brightness(${b.toFixed(4)})`;ctx.drawImage(l.tile,l.x,l.y);ctx.filter='none';
   ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle='#e8a33d';
   for(const [size,alpha]of [[1,.018],[.62,.025],[.3,.035]]){ctx.globalAlpha=alpha*(b-.7)*2.8;ctx.beginPath();ctx.ellipse(l.cx,l.cy,l.r*size,l.r*size,0,0,TAU);ctx.fill()}ctx.restore();
  }
  // One collar anchor for the whole strip. The stationary upper 28 rows are
  // registered in the atlas; only folds and the lower hem change pose.
  const capeFrame=Math.floor(seconds/.24)%6,scale=.95;ctx.globalAlpha=1;ctx.drawImage(images.cape,capeFrame*96,0,96,112,Math.round(1198-48*scale),Math.round(733-8*scale),96*scale,112*scale);
  frames++;const ms=performance.now()-began;peakDrawMs=Math.max(peakDrawMs,ms);samples={capeFrame,cloudOffsets:offsets,lanternBrightness:lights,drawMs:ms};
 }
 function wantsMotion(){return choice===null?!reduce.matches:choice}
 function allowed(){return ready&&!failed&&!title.hidden&&!document.hidden&&wantsMotion()}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=null;lastPaint=-Infinity}
 function tick(now){raf=0;if(!allowed()){stop();return}if(last!==null)time+=Math.min(.1,(now-last)/1000);last=now;
  if(now-lastPaint>=1000/24){render(time);lastPaint=now}raf=requestAnimationFrame(tick);
 }
 function sync(){if(toggle){toggle.hidden=!ready||failed;toggle.textContent=wantsMotion()?'Pause animation':'Play animation';toggle.setAttribute('aria-pressed',String(!wantsMotion()))}
  if(!allowed()){stop();return}canvas.hidden=false;if(!raf)raf=requestAnimationFrame(tick);
 }
 if(toggle)toggle.addEventListener('click',()=>{choice=!wantsMotion();sync()});
 reduce.addEventListener('change',()=>{choice=null;sync()});document.addEventListener('visibilitychange',sync);
 new MutationObserver(sync).observe(title,{attributes:true,attributeFilter:['hidden']});
 document.getElementById('startBtn').addEventListener('click',stop);
 Promise.all([load('base','title-motion-base.webp'),load('cape','title-cape.png'),load('clouds','title-clouds.png')]).then(()=>{
  for(const l of lamps){const c=document.createElement('canvas');c.width=l.w;c.height=l.h;c.getContext('2d').drawImage(images.base,l.x,l.y,l.w,l.h,0,0,l.w,l.h);l.tile=c}
  ready=true;render(0);canvas.hidden=false;sync();
 }).catch(()=>{failed=true;canvas.hidden=true;if(toggle)toggle.hidden=true;stop()});
 window.RavenTitleMotion={get state(){return{ready,failed,running:!!raf,elapsed:time,frames,peakDrawMs,reduced:reduce.matches,paused:!wantsMotion(),width:canvas.width,height:canvas.height,...samples}},renderAt:seconds=>render(Math.max(0,seconds))};
})();
