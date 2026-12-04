/* Astravale’s atlas drawing, terraces and fitted interiors. */
const ASTRA_ART=(()=>{
 const {CELL,point}=ASTRA_MAPS;
 const images=new Map(),backgrounds=new Map();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const path=name=>'assets/astravale/'+name+'.webp?v=20261203m';
 const ready=im=>im?.complete&&im.naturalWidth>0;
 function icon(name,index,extra=''){
  const spec=ASTRA_ASSETS[name];if(!spec)return '';
  const [, ,cols,rows]=spec, x=cols===1?0:index%cols*100/(cols-1),y=rows===1?0:Math.floor(index/cols)*100/(rows-1);
  return '<span aria-hidden="true" class="update-art-icon '+extra+'" style="background-image:url('+path(name)+
   ');background-size:'+cols*100+'% '+rows*100+'%;background-position:'+x+'% '+y+'%"></span>';
 }
 function effect(sc,row,x,y,width=80,duration=.49){
  image('fx_astra');
  (sc.astraFx??=[]).push({row,x,y,width,duration,start:G.time});
 }
 function drawFx(sc){
  if(!sc.astraFx?.length)return;
  sc.astraFx=sc.astraFx.filter(e=>G.time-e.start<e.duration);
  for(const e of sc.astraFx){
   const i=reduced.matches?2:Math.floor(4*(G.time-e.start)/e.duration);
   if(inView(e.x,e.y,e.width))sprite('fx_astra',e.row*4+i,e.x,e.y,e.width,true);
  }
 }
 function image(name){
  if(!ASTRA_ASSETS[name]&&!name.endsWith('_floor'))return null;
  if(!images.has(name)){
   const im=new Image();images.set(name,im);im.src=path(name);
  }
  return images.get(name);
 }
 function cell(name,index,g,x,y,w,h){
  const spec=ASTRA_ASSETS[name],im=image(name);
  if(!spec||!ready(im))return false;
  const [cw,ch,cols]=spec;
  g.drawImage(im,index%cols*cw,Math.floor(index/cols)*ch,cw,ch,x,y,w,h);return true;
 }
 function sprite(name,index,x,y,w,crisp=false){
  const spec=ASTRA_ASSETS[name];if(!spec)return false;
  const h=w*spec[1]/spec[0];cx.save();cx.imageSmoothingEnabled=!crisp&&PXU<1.6;
  const shown=cell(name,index,cx,x-w/2,y-h+4*w/spec[0],w,h);cx.restore();return shown;
 }
 function prop(sc,name,index,at,width,foot=0){
  const {x,y}=point(at);
  if(foot)sc.walls.push({x:x-foot/2,y:y-16,w:foot,h:18});
  sc.props.push({y,draw(){
   if(inView(x,y,width*1.25))sprite(typeof name==='function'?name():name,typeof index==='function'?index():index,x,y,width);
  }});
 }
 const frame=rate=>reduced.matches?0:Math.floor(G.time*rate);
 function portal(sc,at,width,{foot=0,festival=false,lit=()=>true}={}){
  const p=point(at),name=festival?'fest_astra_props':'astra_portal';
  if(foot)sc.walls.push({x:p.x-foot/2,y:p.y-16,w:foot,h:18});
  const [w,h]=ASTRA_ASSETS[name],height=width*h/w;
  sc.props.push({y:p.y,draw(){
   if(!inView(p.x,p.y,width*1.2))return;
   const powered=lit();
   if(festival&&!powered)return;
   const x=p.x-width/2,y=p.y-height+4*width/w;
   cx.save();cx.imageSmoothingEnabled=false;
   if(!cell(name,festival?6:0,cx,x,y,width,height)){cx.restore();return}
   if(reduced.matches||!powered){cx.restore();return}
   const a=festival?[.329,.679,.308,.826]:[.309,.693,.349,.806];
   const [left,right,top,bottom]=a;
   const X=n=>x+n*width,Y=n=>y+n*height,t=G.time+p.x*.013;
   cx.beginPath();cx.moveTo(X(left),Y(bottom));
   cx.lineTo(X(left),Y(top+.19));
   cx.bezierCurveTo(X(left),Y(top+.062),X(.448),Y(top+.009),X(.5),Y(top+.026));
   cx.bezierCurveTo(X(.56),Y(top+.009),X(right),Y(top+.062),X(right),Y(top+.19));
   cx.lineTo(X(right),Y(bottom));cx.closePath();cx.clip();
   if(!festival){
    const phase=t*4.3,whole=Math.floor(phase),next=(whole+1)%4;
    cell(name,whole%4,cx,x,y,width,height);
    cx.globalAlpha=phase-whole;
    cell(name,next,cx,x,y,width,height);
   }
   for(let i=0;i<15;i++){
    const travel=(t*(.31+(i%4)*.023)+i*.179)%1;
    const drift=Math.sin(i*2.44+t*(festival ? .91 : 1.6));
    const dx=(.1+(i%5)*.014)*drift;
    const px=Math.round(X(.5+dx)),py=Math.round(Y(bottom-.014-travel*(bottom-top)));
    cx.globalAlpha=Math.sin(travel*Math.PI)*(.33+(i%3)*.24);
    cx.fillStyle=festival?(i%3===0?'#fff4c7':'#efc580'):(i%3===0?'#e3effe':'#ada4fa');
    cx.fillRect(px,py,2,i%4===0?4:2);
    if(i%4===0)cx.fillRect(px-2,py+1,6,1);
   }
   cx.restore();
  }});
 }
 function lensGlow(sc,at,width,lit){
  const {x,y}=point(at);
  sc.props.push({y:y+.01,draw(){
   if(!lit()||!inView(x,y,width*1.25))return;
   const pulse=reduced.matches?0:Math.sin(G.time*3+x*.07);
   glow(x,y-width*.48,width*(.49+pulse*.035),'#a49cf4',.17+pulse*.053);
  }});
 }
 function floor(name,g,x,y,repeat=4){
  const im=image(name+'_floor');
  if(!ready(im))return false;
  const part=im.naturalWidth/repeat;
  g.drawImage(im,(x%repeat)*part,(y%repeat)*part,part,part,x*CELL,y*CELL,CELL,CELL);return true;
 }
 const trailLayer=mk(CELL,CELL),trailContext=trailLayer.getContext('2d'),masks=new Map();
 const cliffLip=mk(CELL,34),lipContext=cliffLip.getContext('2d');
 function trail(g,map,x,y,material,repeat){
  const edge=(map.grid[y-1]?.[x]==='='?0:1)|(map.grid[y][x+1]==='='?0:2)|
   (map.grid[y+1]?.[x]==='='?0:4)|(map.grid[y][x-1]==='='?0:8);
  if(!edge)return floor(material,g,x,y,repeat);
  const variant=(x*11+y*17)%4,key=edge*4+variant;
  if(!masks.has(key)){
   const mask=mk(CELL,CELL),m=mask.getContext('2d'),pixels=m.createImageData(CELL,CELL);
   const jitter=[0,3,5,3,0,-4,-5,-3];
   for(let yy=0;yy<CELL;yy++)for(let xx=0;xx<CELL;xx++){
    const u=jitter[(variant+Math.floor(xx/8))%jitter.length],v=jitter[(variant+Math.floor(yy/8))%jitter.length];
    const d=Math.min(edge&1?yy-u:Infinity,edge&2?CELL-1-xx+v:Infinity,
     edge&4?CELL-1-yy+u:Infinity,edge&8?xx-v:Infinity);
    const noise=((Math.imul((xx>>1)+5,73856093)^Math.imul((yy>>1)+9,19349663))>>>10)%128/128;
    pixels.data[(yy*CELL+xx)*4+3]=clamp((d-3)/8,0,1)>noise?255:0;
   }
   m.putImageData(pixels,0,0);masks.set(key,mask);
  }
  const X=x*CELL,Y=y*CELL;
  trailContext.clearRect(0,0,CELL,CELL);trailContext.save();trailContext.translate(-X,-Y);
  const available=floor(material,trailContext,x,y,repeat);trailContext.restore();
  if(!available)return false;
  trailContext.globalCompositeOperation='destination-in';
  trailContext.drawImage(masks.get(key),0,0);
  trailContext.globalCompositeOperation='source-over';g.drawImage(trailLayer,X,Y);return true;
 }
 function sky(sc){
  const left=G.camR.x-lc.width*PXU/2,top=G.camR.y-lc.height*PXU/2;
  const width=lc.width*PXU,height=lc.height*PXU;
  cx.save();cx.fillStyle='#111322';cx.fillRect(left-2,top-2,width+4,height+4);
  const im=image('astra_sky_aurora');
  if(ready(im)){
   const large=sc.id==='hub',w=sc.w*(large ? .81 : .65),h=w*im.naturalHeight/im.naturalWidth;
   cx.imageSmoothingEnabled=false;
   cx.globalAlpha=large ? .72 : .46;
   const drift=reduced.matches?0:Math.sin(G.time*.18)*18;
   cx.drawImage(im,sc.w*.055+left*.09+drift,sc.h*(large ? .016 : -.035)+top*.075,w,h);
   cx.globalAlpha=1;
  }
  const step=43,shiftX=left*.16,shiftY=top*.12;
  const colors=['#4a5072','#666b96','#9291bf','#ded9f2'];
  for(let j=Math.floor((top-shiftY)/step);j<Math.ceil((top+height-shiftY)/step);j++){
   for(let i=Math.floor((left-shiftX)/step);i<Math.ceil((left+width-shiftX)/step);i++){
    const key=(Math.imul(i+12117,1597334677)^Math.imul(j+51437,3812015801))>>>0;
    if(key%13<4)continue;
    const x=Math.round(i*step+shiftX+(key>>>8)%step),y=Math.round(j*step+shiftY+(key>>>16)%step);
    const grade=key%17===0?3:key%7===0?2:key%3===0?1:0;
    cx.globalAlpha=reduced.matches?1:.84+Math.sin(G.time*.8+key%211)*.16;
    if(grade===3){
     cx.fillStyle='#5f6086';cx.fillRect(x-2,y+1,7,1);cx.fillRect(x+1,y-2,1,7);
    }
    cx.fillStyle=colors[grade];cx.fillRect(x,y,grade>=2?2:1,grade>=2?2:1);
   }
  }
  cx.restore();
 }
 function roomRim(g,x,y,length,angle,depth=30){
  g.save();g.translate(x,y);g.rotate(angle);
  for(let q=0;q<length;q+=CELL){
   const width=Math.min(CELL,length-q);
   if(!cell('astra_residence_walls',0,g,q,0,width,depth)){
    g.fillStyle='#484154';g.fillRect(q,0,width,depth);
   }
  }
  g.fillStyle='#1d182745';g.fillRect(0,0,length,depth);
  g.fillStyle='#978595';g.fillRect(0,0,length,3);g.restore();
 }
 function room(sc,g){
  const map=sc.map,w=map.grid[0].length,h=map.grid.length,south=(h-1)*CELL,mid=sc.w/2;
  g.fillStyle='#211b27';g.fillRect(0,0,sc.w,sc.h);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const X=x*CELL,Y=y*CELL;
   if(map.wood&&INT_OK)fillInt(g,0,X,Y,CELL,CELL,.62);
   else if(!floor('astra',g,x,y))cell('astra_cottage_room',0,g,X,Y,CELL,CELL);
  }
  for(let x=1;x<w-1;x++){
   const X=x*CELL,col=Math.floor(w/2),variant=x===col?map.wall:x===2||x===w-3?2:0;
   if(!cell('astra_residence_walls',variant,g,X,CELL-9,CELL,82))cell('astra_cottage_room',2,g,X,CELL-9,CELL,82);
  }
  const rug=map.id==='observatory'?298:map.wood?205:183;
  cell('astra_woven_rug',0,g,mid-rug/2,south-226,rug,rug*.378);
  roomRim(g,CELL,88,south+29-88,Math.PI/2);
  roomRim(g,sc.w-CELL,88,south+29-88,Math.PI/2);
  roomRim(g,CELL-30,south,mid-47-(CELL-30),0);
  roomRim(g,mid+47,south,sc.w-CELL+13-mid-47,0);
  g.fillStyle='#140f16';g.fillRect(mid-47,south-3,94,30);
  if(!cell('astra_interior_exit',0,g,mid-76,south-53,152,79))
   cell('astra_terrace_edges',2,g,mid-39,south-21,78,49);
 }
 function cliffFaces(g,map){
  const {grid}=map;
  for(let y=0;y<grid.length-1;y++){
   const exposed=x=>x<grid[y].length&&grid[y][x]!==' '&&grid[y+1][x]===' ';
   for(let x=0;x<grid[y].length;){
    if(!exposed(x)){x++;continue}
    const from=x;
    while(exposed(x))x++;
    const span=(x-from)*CELL;
    const count=Math.max(1,Math.ceil(span/(CELL*2.42)));
    const width=count===1?span+12:span/(count*.81+.19);
    const step=count===1?0:(span-width)/(count-1);
    for(let i=0;i<count;i++){
     const left=i===0,right=i===count-1;
     const tx=Math.round(from*CELL+i*step-(count===1?6:0));
     const ty=(y+1)*CELL-Math.round(width*.21)+(i%2)*4;
     const taper=right&&grid[y][x]===' '||left&&grid[y][from-1]===' ';
     const mirror=left&&!right;
     const variant=taper?2:(from+y+i)%2;
     g.save();
     if(mirror){g.translate(2*tx+width,0);g.scale(-1,1)}
     cell('astra_floating_cliffs',variant,g,tx,ty,width,width*496/512);
     g.restore();
    }
   }
  }
 }
 function shoreline(g,map,x,y){
  const a=map.grid[y-1]?.[x]===' ',b=map.grid[y][x+1]===' ';
  const c=map.grid[y+1]?.[x]===' ',d=map.grid[y][x-1]===' ';
  if(!(a||b||c||d))return false;
  const X=x*CELL,Y=y*CELL,corner=Math.min(8,CELL/8);
  const jag=(j,k)=>j===0||j===CELL?0:2+(x*11+y*23+j*7+k*13)%9;
  g.save();g.beginPath();
  g.moveTo(X+(d&&a?corner:0),Y);
  for(let j=12;j<CELL;j+=12)g.lineTo(X+j,Y+(a?jag(j,0):0));
  g.lineTo(X+CELL-(a&&b?corner:0),Y);
  for(let j=12;j<CELL;j+=12)g.lineTo(X+CELL-(b?jag(j,1):0),Y+j);
  g.lineTo(X+CELL,Y+CELL-(b&&c?corner:0));
  for(let j=CELL-12;j>0;j-=12)g.lineTo(X+j,Y+CELL-(c?jag(j,2)+2:0));
  g.lineTo(X+(c&&d?corner:0),Y+CELL);
  for(let j=CELL-12;j>0;j-=12)g.lineTo(X+(d?jag(j,3):0),Y+j);
  g.closePath();g.clip();return true;
 }
 function cliffGroundRim(g,map,base){
  const {grid}=map;
  const repeat=3,im=image(base+'_floor');
  if(!ready(im))return;
  const size=im.naturalWidth/repeat,scale=size/CELL,join=10;
  const depths=[14,20,26,22,17,12,19,28,24,15,11,13,18];
  for(let y=0;y<grid.length-1;y++)for(let x=0;x<grid[y].length;x++){
   if(grid[y+1][x]!==' '||grid[y][x]!=='.')continue;
   const m=lipContext;
   m.clearRect(0,0,CELL,cliffLip.height);
   const sx=(x%repeat)*size,end=((y%repeat)+1)*size,next=((y+1)%repeat)*size;
   m.drawImage(im,sx,end-join*scale,size,join*scale,0,0,CELL,join);
   const rest=cliffLip.height-join;
   m.drawImage(im,sx,next,size,rest*scale,0,join,CELL,rest);
   m.globalCompositeOperation='destination-in';m.fillStyle='#fff';m.beginPath();
   for(let i=0;i<CELL;i+=4){
    const world=Math.floor((x*CELL+i)/4);
    const depth=depths[(world+y*5)%depths.length];
    m.rect(i,0,4,depth);
   }
   m.fill();m.globalCompositeOperation='source-over';
   g.save();
   g.globalCompositeOperation='source-atop';
   g.drawImage(cliffLip,x*CELL,(y+1)*CELL-join);
   g.restore();
  }
 }
 function terrain(sc){
  const map=sc.map,canvas=mk(sc.w,sc.h),g=canvas.getContext('2d');
  g.imageSmoothingEnabled=true;
  if(map.interior){room(sc,g);return canvas}
  const W=map.grid[0].length,H=map.grid.length;
  const base=map.art==='astra'?'astra_courtyard_detail':map.art==='astralchamber'?'astralchamber_trail':map.art;
  const road=map.snow?'observatory_snow_cobble':map.art==='meteor'?'meteor_trail':map.art==='astra'?'astra':map.art+'_trail';
  if(map.sky){
   g.imageSmoothingEnabled=false;
   cliffFaces(g,map);
   g.imageSmoothingEnabled=true;
  }else{
   g.fillStyle='#171927';g.fillRect(0,0,sc.w,sc.h);
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const t=map.grid[y][x],X=x*CELL,Y=y*CELL;
   if(t===' '){
    if(!map.sky){
     floor(base,g,x,y);g.fillStyle='#100e20b8';g.fillRect(X,Y,CELL,CELL);
    }
    continue;
   }
   const edge=map.art!=='meteor'&&shoreline(g,map,x,y);
   g.fillStyle=map.art==='meteor'?'#343343':'#414251';g.fillRect(X,Y,CELL,CELL);
   if(!floor(base,g,x,y,map.art==='astra'?3:4))cell(map.art+'_tiles',0,g,X,Y,CELL,CELL);
   if(map.art==='astralchamber'&&t==='.'){
    g.globalAlpha=.49;floor('astralchamber',g,x,y,3);g.globalAlpha=1;
   }
   if(t==='='&&base!==road){
    if(map.art==='crystalcave')g.globalAlpha=.72;
    trail(g,map,x,y,road,map.art==='astra'?2:map.snow?3:4);
    g.globalAlpha=1;
   }
   if(t==='#')cell(map.art+'_tiles',2,g,X,Y,CELL,CELL);
   if(t==='G')cell('crystalcave_tiles',3,g,X,Y,CELL,CELL);
   if(edge)g.restore();
  }
  if(map.sky&&map.art==='astra')cliffGroundRim(g,map,base);
  if(map.art==='meteor')for(let y=0;y<H-1;y++)for(let x=0;x<W;x++){
   if(map.grid[y][x]!==' '&&map.grid[y+1][x]===' ')
    cell('meteor_tiles',3,g,x*CELL,(y+1)*CELL-10,CELL,39);
  }
  return canvas;
 }
 function prepare(sc){
  const {map}=sc;
  const key=map.terrainKey??sc.id;
  if(backgrounds.has(key))return backgrounds.get(key);
  const required=(map.interior?
   ['astra_floor','astra_cottage_room','astra_residence_walls','astra_terrace_edges','astra_woven_rug','astra_interior_exit']:
   [map.art+'_floor',map.art+'_tiles',
    ...(map.sky?['astra_floating_cliffs']:[]),
    ...(map.snow?['observatory_snow_cobble_floor']:map.art==='meteor'?['meteor_trail_floor']:
     map.art==='astra'?['astra_courtyard_detail_floor']:[map.art+'_trail_floor'])]).map(image);
  const bake=()=>{
   const canvas=terrain(sc);
   if(required.every(ready)){
    backgrounds.set(key,canvas);
    if(backgrounds.size>4)backgrounds.delete(backgrounds.keys().next().value);
   }
   return canvas;
  };
  const pending=required.filter(im=>im&&!im.complete);
  if(pending.length)Promise.all(pending.map(im=>new Promise(resolve=>{
   im.addEventListener('load',resolve,{once:true});im.addEventListener('error',resolve,{once:true});
  }))).then(()=>{if(G.scene===sc&&sc.map===map)sc.bg=bake()});
  return bake();
 }
 function portrait(id){
  if(!ASTRA_ASSETS['portrait_'+id])return;
  const im=document.createElement('img');im.className='reed-portrait';im.alt='';
  im.src=path('portrait_'+id);im.onerror=()=>im.remove();
  $('dlgTxt').before(im);
 }
 return {image,cell,sprite,prop,portal,lensGlow,prepare,sky,frame,reduced,portrait,icon,effect,drawFx};
})();
