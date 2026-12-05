/* Sky terraces, tiled rooms and anchored animation from the packed P5 artwork. */
const AUREL_ART=(()=>{
 const {point,CELL,spans,roads,structures,door,landings,plaza}=AUREL_MAPS,{reduced}=ASTRA_ART;
 const images=new Map(),backgrounds=new Map();
 const path=name=>'assets/aurelhaven/'+name+'.webp?v='+(name==='aurel_waterfall'?'20261205terraces':'20261203ze');
 const ready=im=>im?.complete&&im.naturalWidth>0;
 function image(name){
  if(!AUREL_ASSETS[name])return null;
  if(!images.has(name)){const im=new Image();images.set(name,im);im.src=path(name)}
  return images.get(name);
 }
 function cell(name,i,g,x,y,w,h){
  const im=image(name);
  if(!ready(im))return false;
  const [cw,ch,cols]=AUREL_ASSETS[name];
  g.drawImage(im,i%cols*cw,Math.floor(i/cols)*ch,cw,ch,x,y,w,h);
  return true;
 }
 function sprite(name,i,x,y,width){
  const spec=AUREL_ASSETS[name];
  if(!spec)return false;
  const h=width*spec[1]/spec[0];
  return cell(name,i,cx,Math.round(x-width/2),Math.round(y-h+4*width/spec[0]),width,h);
 }
 function prop(sc,name,index,at,width,foot=0){
  const {x,y}=point(at),wall=foot?{x:x-foot/2,y:y-15,w:foot,h:17}:null;
  if(wall)sc.walls.push(wall);
  const draw=()=>sprite(name,typeof index==='function'?index():index,x,y,width);
  const p={y,draw(){if(inView(x,y,width*1.28))draw()}};
  sc.props.push(p);
  return {p,wall,draw,x,y};
 }
 function lit(sc,name,index,at,width,{foot=0,colour='#ffcf7c',reach=68,offset=.5,always=false}={}){
  const item=prop(sc,name,index,at,width,foot),{x,y}=item;
  sc.props.push({y:y+.03,draw(){
   if(!inView(x,y,reach*2))return;
   const level=always ? .15 : .036+VILLAGE_LIFE.dark()*.34;
   const flicker=reduced.matches?0:(Math.sin(G.time*8.3+x)+Math.sin(G.time*11.5-y))*.016;
   glow(x,y-width*offset,reach,colour,Math.max(.025,level+flicker));
  }});
  return item;
 }
 const motion=(rate,seed=0)=>reduced.matches?0:Math.floor(G.time*rate+seed);
 function lamp(sc,at,width=61){
  lit(sc,'aurel_lamps_states',()=>VILLAGE_LIFE.dark()>.16?1:0,at,width,{foot:width*.3,reach:84,offset:.91});
 }
 function banner(sc,at,width){
  const {x,y}=point(at),name='aurel_banner_wind',spec=AUREL_ASSETS[name];
  sc.walls.push({x:x-12,y:y-13,w:24,h:16});
  sc.props.push({y,draw(){
   if(!spec||!inView(x,y,width*2.5))return;
   const height=width*spec[1]/spec[0],left=Math.round(x-width/2);
   const top=Math.round(y-height+4*width/spec[0]);
   const frame=[0,1,2,3,2,1][motion(6,x*.034)%6];
   if(!frame){cell(name,0,cx,left,top,width,height);return}
   // Replace the cloth pixels while the pedestal and cap stay anchored to frame zero.
   const cloth=new Path2D();cloth.rect(left+width*.46,top+height*.32,width*.44,height*.5);
   const fixed=new Path2D(cloth);fixed.rect(left,top,width,height);
   cx.save();cx.clip(fixed,'evenodd');cell(name,0,cx,left,top,width,height);cx.restore();
   cx.save();cx.clip(cloth);cell(name,frame,cx,left,top,width,height);cx.restore();
  }});
 }
 const townClouds=[[1.5,12.8,570],[2,17.9,485],[4.65,24.2,640],[8.4,28,505],[6.5,8.5,610],
  [12,3,670],[23,3.6,580],[32.9,5.4,620],[40.2,10.8,560],[39.4,23,630],[36,28,545],[15,30.6,650],[28,30.8,680]];
 const stairClouds=[[1.1,15.4,600],[5.6,13.9,595],[10.2,14,435],[12.3,11.2,645],[15,7.3,540],
  [22.5,5.6,580],[26.4,5.6,425],[29.1,14.1,650],[23.7,17.4,620],[21,23,710],[11.3,24.2,580],[35.5,6.8,550]];
 function sky(sc){
  const w=lc.width*PXU,h=lc.height*PXU,left=G.camR.x-w/2-8,top=G.camR.y-h/2-8;
  const colors=sc.map.skyColors??(VILLAGE_LIFE.dark()>.42?['#252742','#3a3854','#665368']:['#746eaa','#a291bc','#d3afae']);
  const g=cx.createLinearGradient(0,top,0,top+h);
  for(const [i,c] of colors.entries())g.addColorStop(i*.5,c);
  cx.fillStyle=g;cx.fillRect(Math.floor(left),Math.floor(top),w+16,h+16);
  const position=mulberry(4109),m=reduced.matches?0:G.time;
  const town=sc.map.id==='aurelhaven',banks=sc.map.chapter?[[.1,.27,505],[.12,.7,565],[.28,.38,490],[.35,.17,555],
   [.59,.22,505],[.75,.62,550],[.85,.82,585],[.91,.46,580],[.55,.9,650]].map(([x,y,w])=>[x*sc.w/CELL,y*sc.h/CELL,w]):
   town?townClouds:stairClouds;
  const driftX=(G.camR.x-sc.w/2)*.09,driftY=(G.camR.y-sc.h/2)*.085;
  for(const [i,[ox,oy,width]] of banks.entries()){
   const x=ox*CELL+driftX,y=oy*CELL+driftY;
   if(i%2===1&&inView(x,y,width)){
    cx.globalAlpha=.54;sprite('aurel_distant_islands',i%3,x+48,y-20,width*.45);
   }
  }
  for(const [i,[ox,oy,width]] of banks.entries()){
   const x=ox*CELL+driftX+Math.sin(m*.12+i*1.7)*(32+i%4*12);
   const y=oy*CELL+driftY+Math.sin(m*.083+i*.9)*13;
   if(inView(x,y,width)){
    cx.globalAlpha=VILLAGE_LIFE.dark()>.42 ? .59 : .88;
    sprite('aurel_cloud_banks',i%3,x,y+width*.16,width);
   }
  }
  for(let i=0;i<21;i++){
   const ox=position()*sc.w,oy=position()*sc.h,width=118+position()*290;
   const x=(ox+m*(3+i%4*.9))%sc.w+(G.camR.x-sc.w/2)*.17;
   const y=oy+(G.camR.y-sc.h/2)*.12;
   if(!inView(x,y,width))continue;
   cx.globalAlpha=i%3===0?.44:.28;sprite('aurel_clouds',i%4,x,y,width);
  }
  cx.globalAlpha=1;
 }
 function drawPattern(g,name,x,y){
  const im=image(name),repeat=4*CELL;
  if(!ready(im)){g.fillStyle='#c2aa92';g.fillRect(x,y,CELL,CELL);return}
  const sourceW=im.width/4,sourceH=im.height/4;
  g.drawImage(im,((x%repeat+repeat)%repeat)/repeat*im.width,((y%repeat+repeat)%repeat)/repeat*im.height,
   sourceW,sourceH,x,y,CELL,CELL);
 }
 function cliffRun(g,x,y,width){
  const im=image('aurel_cliff_face');
  if(!ready(im))return;
  const height=91,taper=Math.min(29,width*.2),repeat=im.width*height/im.height;
  g.save();g.beginPath();g.moveTo(x,y);g.lineTo(x+width,y);
  g.lineTo(x+width-6,y+height*.39);g.lineTo(x+width-taper,y+height);
  g.lineTo(x+taper,y+height);g.lineTo(x+6,y+height*.39);g.closePath();g.clip();
  for(let offset=0;offset<width;offset+=repeat){
   const length=Math.min(repeat,width-offset),part=length/repeat*im.width;
   const start=width<repeat?(im.width-part)/2:0;
   g.save();g.translate(x+offset,y);
   if(Math.floor(offset/repeat+.01)%2){g.translate(length,0);g.scale(-1,1)}
   g.drawImage(im,start,0,part,im.height,0,0,length,height);g.restore();
  }
  g.restore();
 }
 function cliffFaces(g,map,on){
  for(const [j,row] of map.grid.entries()){
   // Continue the foundation behind a stair landing. The stair sprite covers the center of the joint.
   const front=i=>on(i,j)&&row[i]!=='-'&&(!on(i,j+1)||map.grid[j+1]?.[i]==='-');
   for(let i=0;i<row.length;i++){
    if(!front(i))continue;
    const start=i;
    while(front(i+1))i++;
    cliffRun(g,start*CELL,(j+1)*CELL-3,(i+1-start)*CELL);
   }
  }
 }
 function sideCliffs(g,map,on){
  const im=image(AUREL_ASSETS.aurel_cliff_downward_side?'aurel_cliff_downward_side':'aurel_side_cliff');
  if(!ready(im))return;
  for(const side of [-1,1])for(let i=0;i<map.grid[0].length;i++){
   const exposed=j=>on(i,j)&&map.grid[j][i]!=='-'&&!on(i+side,j);
   for(let j=0;j<map.grid.length;j++){
    if(!exposed(j))continue;
    const start=j;
    while(exposed(j+1))j++;
    const edge=(i+(side===1?1:0))*CELL,top=start*CELL,height=(j-start+1)*CELL;
    const depth=side===1?47:52,step=296;
    g.save();g.translate(edge,top);g.scale(side,1);
    g.beginPath();g.moveTo(-9,-3);g.lineTo(6,0);g.lineTo(depth,Math.min(67,height*.51));
    g.lineTo(depth,height+15);g.lineTo(depth*.45,height+47);g.lineTo(-9,height+34);g.closePath();g.clip();
    const advance=Math.round(step*.61);
    for(let y=Math.floor(height/advance)*advance;y>=0;y-=advance){
     const skip=y===0?0:Math.floor(im.height*.16);
     g.drawImage(im,0,skip,im.width,im.height-skip,-8,y,depth+8,step);
    }
    g.restore();
   }
  }
 }
 function paths(g,map,on){
  const im=image(AUREL_ASSETS.aurel_path_ashlar_gold?'aurel_path_ashlar_gold':'aurel_walkway_blue');
  if(!ready(im))return;
  const paving=g.createPattern(im,'repeat');
  paving.setTransform(new DOMMatrix().scale(.43));
  g.save();g.beginPath();
  for(const [y,row] of map.grid.entries())for(let x=0;x<row.length;x++)if(on(x,y))g.rect(x*CELL,y*CELL,CELL,CELL);
  g.clip();
  const walks=structures.map(b=>[[door(b,.03),landings[b.id]],b.id==='gate'?72:52]);
  const connected=[...roads,...walks].map(([nodes,width])=>[nodes.map(point),width]);
  // Fill the union of all walks so junctions stay the same color as the rest of the paving.
  for(const [extra,material,opacity] of [[4,'#85736b',.28],[0,paving,.99]]){
   const mask=new Path2D(),center=point(plaza);
   mask.ellipse(center.x,center.y,126+extra,100+extra,0,0,Math.PI*2);
   for(const [nodes,width] of connected){
    const r=width/2+extra;
    for(const [i,{x,y}] of nodes.entries()){
     mask.moveTo(x+r,y);mask.arc(x,y,r,0,Math.PI*2);mask.closePath();
     if(!i)continue;
     const a=nodes[i-1],dx=x-a.x,dy=y-a.y,length=Math.hypot(dx,dy);
     if(!length)continue;
     const nx=dy*r/length,ny=-dx*r/length;
     mask.moveTo(a.x+nx,a.y+ny);mask.lineTo(x+nx,y+ny);
     mask.lineTo(x-nx,y-ny);mask.lineTo(a.x-nx,a.y-ny);mask.closePath();
    }
   }
   g.globalAlpha=opacity;g.fillStyle=material;g.fill(mask);
  }
  g.restore();
 }
 function islandFoundation(g,map,on){
  const body=new Path2D(),depthAt=(x,y)=>96+Math.round(19*Math.sin(x*.025+y*.011)+11*Math.sin(x*.071));
  const wedge=(points)=>{
   body.moveTo(...points[0]);
   for(const at of points.slice(1))body.lineTo(...at);
   body.closePath();
  };
  for(const [j,row] of map.grid.entries()){
   const y=j*CELL,b=y+CELL;
   for(let i=0;i<row.length;i++){
    if(!on(i,j))continue;
    const x=i*CELL,r=x+CELL;
    if(!on(i,j-1))body.rect(x,y-3,CELL,12);
    if(!on(i-1,j))wedge([[x+9,y],[x+9,b+58],[x-14,b+40],[x-27,b+3],[x-22,y+34]]);
    if(!on(i+1,j))wedge([[r-9,y],[r+19,y+28],[r+27,b+6],[r+12,b+52],[r-9,b+58]]);
   }
   const front=i=>on(i,j)&&!on(i,j+1);
   for(let i=0;i<row.length;i++){
    if(!front(i))continue;
    const left=i*CELL-13;
    while(front(i+1))i++;
    const right=(i+1)*CELL+13,bottom=[];
    for(let x=right-13;x>left+11;x-=17){
     const taper=Math.min(34,Math.max(0,34-Math.min(x-left,right-x)*.47));
     bottom.push([x,b+depthAt(x,b)-taper]);
    }
    wedge([[left,b-8],[right,b-8],[right-3,b+34],...bottom,[left+4,b+34]]);
   }
  }
  const rock=image('aurel_island_foundation');
  g.save();g.fillStyle='#524356';g.fill(body);
  if(ready(rock)){
   const skin=g.createPattern(rock,'repeat');
   skin.setTransform(new DOMMatrix().scale(.235,.28));
   g.fillStyle=skin;g.fill(body);
   g.clip(body);g.fillStyle='#30223730';g.fillRect(0,0,map.grid[0].length*CELL,map.grid.length*CELL);
  }
  g.restore();
 }
 function expeditionTerrain(g,c,map,on){
  if(map.sky){sideCliffs(g,map,on);cliffFaces(g,map,on)}
  const key=map.art+'_floor_',tiles=map.art+'_tiles',base=AUREL_ASSETS[map.art+'_floor_base']?map.art+'_floor_base':key+'0',marks={'=':1,g:2};
  for(const [j,row] of map.grid.entries())for(let i=0;i<row.length;i++){
   const x=i*CELL,y=j*CELL,t=row[i];
   if(t==='#'){
    cell(tiles,4,g,x,y,CELL,CELL);
    if(on(i,j+1))cell(tiles,3,g,x,y+27,CELL,CELL-27);
    continue;
   }
   if(!map.sky&&t===' '&&on(i,j+1)){
    cell(tiles,4,g,x,y+48,CELL,28);
    cell(tiles,3,g,x,y+76,CELL,20);
   }
   if(!on(i,j))continue;
   drawPattern(g,base,x,y);
   if(marks[t]){
    const seam=[map.grid[j-1]?.[i],row[i+1],map.grid[j+1]?.[i],row[i-1]].map(n=>n!==t);
    g.save();g.beginPath();
    for(let a=0;a<CELL;a+=6){
     const jitter=3+((a*13+i*21+j*37)%11);
     if((seam[0]&&a<jitter)||(seam[2]&&a>91-jitter))continue;
     const left=seam[3]?jitter:0,right=seam[1]?CELL-jitter:CELL;
     g.rect(x+left,y+a,right-left,6);
    }
    g.clip();
    const quiet=['feathers','wingedarchive','throne_dawn','belltower','unwritten','citadel'].includes(map.art);
    if(quiet){
     const p=map.art==='wingedarchive'?'#5b4969':map.art==='belltower'?'#88725b':t==='g'?'#695f71':'#736073';
     g.globalAlpha=.19;g.fillStyle=p;g.fillRect(x,y,CELL,CELL);
     if((i+j*2)%8===0&&t==='='&&['feathers','wingedarchive'].includes(map.art)){
      g.globalAlpha=.73;cell(tiles,1,g,x+21,y+21,54,54);
     }
    }else{
     g.globalAlpha=.82;drawPattern(g,key+marks[t],x,y);
    }
    g.restore();
   }
   if(!map.sky){
    g.fillStyle='#2b192696';
    if(!on(i,j-1))g.fillRect(x,y,CELL,6);
    if(!on(i,j+1))g.fillRect(x,y+CELL-6,CELL,6);
    if(!on(i-1,j))g.fillRect(x,y,6,CELL);
    if(!on(i+1,j))g.fillRect(x+CELL-6,y,6,CELL);
   }
  }
  return c;
 }
 function terrain(sc){
  const {map,w,h}=sc,c=mk(w,h),g=c.getContext('2d'),tiles=map.interior?'aurel_cottage_room':map.art+'_tiles';
  const base=(map.interior?'aurel_cottage':'aurel')+'_floor_0';
  const on=(x,y)=>['.','=','g','-'].includes(map.grid[y]?.[x]);
  const draw=(i,x,y,width,height)=>cell(tiles,i,g,x,y,width,height);
  g.imageSmoothingEnabled=false;
  if(map.chapter)return expeditionTerrain(g,c,map,on);
  if(map.id==='aurelhaven')islandFoundation(g,map,on);
  else if(map.sky){sideCliffs(g,map,on);cliffFaces(g,map,on)}
  for(const [j,row] of map.grid.entries())for(let i=0;i<row.length;i++){
   if(!on(i,j))continue;
   const x=i*CELL,y=j*CELL,t=row[i];
   if(t!=='-')drawPattern(g,base,x,y);
   if(t==='-'||map.interior)continue;
   // Join the parapet and stone rim before drawing buildings, so no seams run across the player.
   g.fillStyle='#a38776';
   if(!on(i,j+1)&&t!=='-')g.fillRect(x,y+CELL-4,CELL,4);
   if(!on(i-1,j))g.fillRect(x,y,3,CELL);
   if(!on(i+1,j))g.fillRect(x+CELL-3,y,3,CELL);
   if(!on(i,j-1)){g.fillStyle='#ede0c0';g.fillRect(x,y,CELL,3)}
  }
  if(map.id==='41')for(const span of spans){
   const {x,y,w,h,art}=span,side=w>h;
   const left=x*CELL-(side?23:15),top=y*CELL-(side?14:21);
   const width=w*CELL+(side?46:30),height=h*CELL+(side?26:42);
   if(!cell(art,0,g,left,top,width,height)){
    for(let j=0;j<h;j++)for(let i=0;i<w;i++)drawPattern(g,base,(x+i)*CELL,(y+j)*CELL);
    g.strokeStyle='#968276';g.lineWidth=4;
    if(side){
     g.beginPath();g.moveTo(x*CELL,y*CELL+8);g.lineTo((x+w)*CELL,y*CELL+8);
     g.moveTo(x*CELL,(y+h)*CELL-32);g.lineTo((x+w)*CELL,(y+h)*CELL-32);g.stroke();
    }else{
     g.beginPath();g.moveTo(x*CELL+5,y*CELL);g.lineTo(x*CELL+5,(y+h)*CELL);
     g.moveTo((x+w)*CELL-5,y*CELL);g.lineTo((x+w)*CELL-5,(y+h)*CELL);g.stroke();
    }
   }
  }
  if(map.id==='aurelhaven'){
   paths(g,map,on);
   const mark=point(plaza),asset=AUREL_ASSETS.aurel_plaza_dais?'aurel_plaza_dais':'aurel_plaza_inlay';
   cell(asset,0,g,Math.round(mark.x-115),Math.round(mark.y-91),230,182);
  }
  if(map.interior){
   const x=CELL,y=CELL,walls=w-2*CELL;
   const panels=Math.max(2,Math.round(walls/(CELL*4))),width=walls/panels;
   for(let i=0;i<panels;i++){
    if(!cell('aurel_interior_wall',0,g,x+i*width,y,width,84))draw(2,x+i*width,y,width,84);
   }
   const baseY=h-CELL-13,middle=w/2;
   for(const [left,right] of [[x,middle-35],[middle+35,w-x]]){
    g.fillStyle='#59453c';g.fillRect(left,baseY,right-left,14);
    g.fillStyle='#b99572';g.fillRect(left,baseY,right-left,3);
   }
   g.save();g.beginPath();g.rect(middle-35,baseY-5,70,19);g.clip();
   drawPattern(g,base,middle-48,baseY-5);g.restore();
   if(!cell('aurel_interior_threshold',0,g,middle-58,baseY-23,116,38)){
    g.fillStyle='#a38667';g.fillRect(middle-35,baseY+8,70,6);
    g.fillStyle='#746150';g.fillRect(middle-46,baseY-10,11,25);g.fillRect(middle+35,baseY-10,11,25);
   }
   for(const wx of [x,w-x-13]){
    g.fillStyle='#645047';g.fillRect(wx,y,13,baseY-y+14);
    g.fillStyle='#dec19a';g.fillRect(wx+3,y,3,baseY-y+14);
   }
  }
  return c;
 }
 function terrainAssets(map){
  const side=AUREL_ASSETS.aurel_cliff_downward_side?'aurel_cliff_downward_side':'aurel_side_cliff';
  if(map.chapter)return [map.art+'_tiles',...[0,1,2].map(i=>map.art+'_floor_'+i),
   ...(AUREL_ASSETS[map.art+'_floor_base']?[map.art+'_floor_base']:[]),...(map.sky?['aurel_cliff_face',side]:[])];
  if(map.interior)return ['aurel_cottage_floor_0','aurel_cottage_room','aurel_interior_wall','aurel_interior_threshold'];
  if(map.id==='41')return ['aurel_floor_0','aurel_cliff_face',side,...new Set(spans.map(span=>span.art))];
  return ['aurel_floor_0','aurel_island_foundation',AUREL_ASSETS.aurel_plaza_dais?'aurel_plaza_dais':'aurel_plaza_inlay',
   AUREL_ASSETS.aurel_path_ashlar_gold?'aurel_path_ashlar_gold':'aurel_walkway_blue'];
 }
 function preload(map){return terrainAssets(map).map(image)}
 function prepare(sc){
  if(backgrounds.has(sc.id))return backgrounds.get(sc.id);
  const images=preload(sc.map);
  const bake=()=>{
   const c=terrain(sc);
   if(images.every(ready)){
    backgrounds.set(sc.id,c);
    if(backgrounds.size>4)backgrounds.delete(backgrounds.keys().next().value);
   }
   return c;
  };
  const pending=images.filter(im=>im&&!im.complete);
  if(pending.length)Promise.all(pending.map(im=>new Promise(resolve=>{
   im.addEventListener('load',resolve,{once:true});im.addEventListener('error',resolve,{once:true});
  }))).then(()=>{if(G.scene===sc)sc.bg=bake()});
  return bake();
 }
 const waterfallAsset='aurel_waterfall',waterFrames=18,waterLip=39,foamTop=219;
 let waterAnimation;
 function waterTile(im){
  const tile=mk(47,72),g=tile.getContext('2d');
  const left=41,top=102,blend=20;
  g.drawImage(im,left,top,tile.width,tile.height,0,0,tile.width,tile.height);
  // Join the end of the painted current to the rows just above its starting point.
  for(let row=0;row<blend;row++){
   g.globalAlpha=(row+1)/blend;
   g.drawImage(im,left,top-blend+row,tile.width,1,0,tile.height-blend+row,tile.width,1);
  }
  return tile;
 }
 function waterMask(im,w,h){
  const mask=mk(w,h),g=mask.getContext('2d');
  g.beginPath();g.moveTo(31,waterLip);g.lineTo(97,waterLip);g.lineTo(92,73);
  g.lineTo(89,foamTop);g.lineTo(38,foamTop);g.lineTo(35,73);g.closePath();g.clip();
  g.drawImage(im,0,0);
  const fade=g.createLinearGradient(0,waterLip,0,foamTop);
  for(const [stop,alpha] of [[0,0],[.09,1],[.9,1],[1,0]])fade.addColorStop(stop,'rgba(0,0,0,'+alpha+')');
  g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,waterLip,w,foamTop-waterLip);
  return mask;
 }
 function bakeWaterfall(im){
  const w=im.naturalWidth,h=im.naturalHeight,frames=mk(w*waterFrames,h+4),g=frames.getContext('2d');
  const current=mk(w,h),flow=current.getContext('2d');
  const tile=waterTile(im),pattern=flow.createPattern(tile,'repeat'),mask=waterMask(im,w,h);
  for(let frame=0;frame<waterFrames;frame++){
   const x=frame*w,t=frame/waterFrames;
   g.drawImage(im,0,0,w,foamTop,x,0,w,foamTop);
   const foamHeight=h-foamTop;
   const swell=1+.095*Math.sin(t*TAU);
   g.drawImage(im,0,foamTop,w,foamHeight,x,foamTop,w,foamHeight*swell);
   flow.globalCompositeOperation='source-over';flow.clearRect(0,0,w,h);
   pattern.setTransform(new DOMMatrix().translate(32,Math.floor(t*tile.height)).scale(64/tile.width,1));
   flow.fillStyle=pattern;flow.fillRect(0,waterLip,w,foamTop-waterLip);
   flow.globalCompositeOperation='destination-in';flow.drawImage(mask,0,0);
   g.globalAlpha=.87;g.drawImage(current,x,0);g.globalAlpha=1;
  }
  return frames;
 }
 function waterfall(sc,{x,row,width,height}){
  const im=image(waterfallAsset),center=point([x,0]).x,edge=row*CELL;
  const [w,h]=AUREL_ASSETS[waterfallAsset];
  const left=Math.round(center-width/2),top=Math.round(edge-height*waterLip/h);
  sc.walls.push({x:center-width*.43,y:edge-13,w:width*.86,h:13});
  sc.props.push({x:center,y:edge,draw(){
   if(!inView(center,edge,height)||!ready(im))return;
   if(reduced.matches){cell(waterfallAsset,0,cx,left,top,width,height);return}
   waterAnimation??=bakeWaterfall(im);
   const frame=motion(18,x*5)%waterFrames,frameHeight=waterAnimation.height;
   cx.drawImage(waterAnimation,frame*w,0,w,frameHeight,left,top,width,height*frameHeight/h);
  }});
 }
 function portrait(id){
  const name='portrait_'+id;
  if(!AUREL_ASSETS[name])return;
  const im=document.createElement('img');im.className='reed-portrait';im.alt='';im.src=path(name);
  $('dlgTxt').before(im);
 }
 function shade(){
  const dark=VILLAGE_LIFE.dark();if(dark<.015)return;
  cx.save();cx.fillStyle='rgba(29,28,68,'+dark*.35+')';
  const w=lc.width*PXU,h=lc.height*PXU;
  cx.fillRect(G.camR.x-w/2-8,G.camR.y-h/2-8,w+16,h+16);cx.restore();
 }
 return {image,sprite,cell,prop,lit,lamp,banner,motion,sky,shade,preload,prepare,waterfall,portrait,reduced};
})();
