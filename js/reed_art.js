/* Packed Reedhaven art, water and boardwalk terrain, and feet-aligned sprite drawing. */
const REED_ART=(()=>{
 const {CELL,point}=REED_MAPS,images=new Map(),backgrounds=new Map();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const path=name=>'assets/reedhaven/'+name+'.webp?v=20261202r12';
 const frame=(rate,offset=0)=>reduced.matches?0:Math.floor(G.time*rate+offset);
 const ready=image=>image?.complete&&image.naturalWidth;
 function image(name){
  if(!REED_ASSETS[name]&&!name.endsWith('_floor'))return null;
  if(images.has(name))return images.get(name);
  const im=new Image();images.set(name,im);im.src=path(name);return im;
 }
 function cell(name,index,g,x,y,w,h){
  const spec=REED_ASSETS[name],im=image(name);
  if(!spec||!ready(im))return false;
  const [cw,ch,cols,rows]=spec,i=clamp(index,0,cols*rows-1);
  g.drawImage(im,i%cols*cw,Math.floor(i/cols)*ch,cw,ch,x,y,w,h);
  return true;
 }
 function draw(name,index,x,y,width,{flip=false,center=false,crisp=false}={}){
  const spec=REED_ASSETS[name];
  if(!spec||!ready(image(name)))return false;
  const height=width*spec[1]/spec[0];
  cx.save();cx.translate(x,y+4*width/spec[0]);if(flip)cx.scale(-1,1);
  cx.imageSmoothingEnabled=!crisp&&PXU<1.5;
  const shown=cell(name,index,cx,-width/2,center?-height/2:-height,width,height);
  cx.restore();return shown;
 }
 function icon(name,index,klass='bag-item-icon'){
  const spec=REED_ASSETS[name];if(!spec)return '';
  const [,,cols,rows]=spec,x=cols>1?100*(index%cols)/(cols-1):0,y=rows>1?100*Math.floor(index/cols)/(rows-1):0;
  return '<span class="update-art-icon '+klass+'" style="background-image:url('+path(name)+');background-size:'+
   (100*cols)+'% '+(100*rows)+'%;background-position:'+x+'% '+y+'%" aria-hidden="true"></span>';
 }
 function portrait(id){
  const name='portrait_'+id;
  if(!REED_ASSETS[name])return;
  const body=$('dlgBody')||$('dlg');
  const im=document.createElement('img');im.src=path(name);im.alt='';im.className='reed-portrait';
  const text=$('dlgTxt');if(text&&text.parentNode)text.parentNode.insertBefore(im,text);else body.prepend(im);
  im.onerror=()=>im.remove();
 }
 function prop(sc,name,index,at,width,opt={}){
  const {x,y}=point(at);
  if(opt.foot){
   const bounds={x:x-opt.foot/2,y:y-20,w:opt.foot,h:22};
   sc.walls.push(bounds);
   if(sc.fixedWalls&&sc.fixedWalls!==sc.walls)sc.fixedWalls.push(bounds);
  }
  const item={y:opt.sort??y,draw(){
   if(!inView(x,y,width*1.5))return;
   const asset=typeof name==='function'?name():name,pose=typeof index==='function'?index():index;
   if(asset&&!draw(asset,pose,x,y,width,opt)&&opt.fallback)draw(...opt.fallback,x,y,width,opt);
  }};
  sc.props.push(item);return item;
 }
 const lampFrames={
  reed_props:[5,.557,.436],levee_props:[3,.604,.375],reed_village_lamp:[0,.685,.314]
 };
 function lantern(sc,at,width=52,name='reed_props'){
  const [index,fx,fy]=lampFrames[name],[sw,sh]=REED_ASSETS[name];
  const {x,y}=point(at),lightX=x+(fx-.5)*width,lightY=y+(4-(1-fy)*sh)*width/sw;
  const radius=width*(name==='reed_village_lamp'?1.55:.86);
  prop(sc,name,index,at,width);
  sc.props.push({y:y+.01,draw(){
   if(!inView(lightX,lightY,90)||!ready(image(name)))return;
   const flicker=reduced.matches?0:Math.sin(G.time*5+x)*.012;
   cx.save();cx.globalCompositeOperation='lighter';
   glow(lightX,lightY,radius,'#e8a33d',.052+VILLAGE_LIFE.dark()*.10+flicker);
   cx.restore();
  }});
 }
 function material(name,g,x,y,w=CELL,h=CELL){
  const im=image(name);
  if(!ready(im))return false;
  const part=im.naturalWidth/4,xx=((x%4)+4)%4,yy=((y%4)+4)%4;
  g.drawImage(im,xx*part,yy*part,part,part,x*CELL,y*CELL,w,h);
  return true;
 }
 const wallCaps={
  residence:{shadow:'#39271e',highlight:'#976137',tone:'#81553020'},
  services:{shadow:'#422a20',highlight:'#ad784c',tone:'#9c66383c'},
  hall:{shadow:'#263435',highlight:'#6c877d',tone:'#224f52a0'}
 };
 // Around the floor, use the wall cap in plan view; window and wood panels stay on the rear face.
 function wallRim(g,style,x,y,length,turn=0,mirror=false){
  const im=image('reed_wall_residence'),cap=wallCaps[style];
  g.save();g.translate(x,y);if(turn)g.rotate(turn);if(mirror)g.scale(1,-1);
  g.fillStyle='#20181c';g.fillRect(0,0,length,24);
  g.fillStyle=cap.shadow;g.fillRect(0,3,length,17);
  if(ready(im))for(let along=0;along<length;along+=CELL){
   const span=Math.min(CELL,length-along);
   g.drawImage(im,40,5,174*span/CELL,16,along,3,span,14);
  }
  g.fillStyle=cap.tone;g.fillRect(0,3,length,14);
  g.fillStyle=cap.highlight;g.fillRect(0,3,length,2);
  g.fillStyle='rgba(19,14,18,.48)';g.fillRect(0,17,length,4);
  g.restore();
 }
 function interior(sc,g){
  const {map}=sc,cols=map.grid[0].length,rows=map.grid.length,mid=(cols-1)/2;
  const wall='reed_wall_'+map.wall;
  g.fillStyle='#241d24';g.fillRect(0,0,sc.w,sc.h);
  for(let y=1;y<rows-1;y++)for(let x=1;x<cols-1;x++){
   const floor=map.stone?'reed_plaza_surface':'reed_boardwalk_surface';
   if(!material(floor,g,x,y))cell('reed_cottage_room',0,g,x*CELL,y*CELL,CELL,CELL);
  }
  // One complete woven rug in each interior, with space to walk around the furniture.
  const width=map.wall==='hall'?242:175;
  if(map.rug)cell('reed_rug_tide',0,g,(mid+.5)*CELL-width/2,(rows-4.35)*CELL,width,width*.61);
  for(let x=1;x<cols-1;x++){
   const ix=x*CELL,section=(x+map.panels)%4===0?1:(x+map.panels)%3===0?2:0;
   if(!cell(wall,section,g,ix,CELL-5,CELL,82))cell('reed_cottage_room',2,g,ix,CELL-5,CELL,82);
   g.fillStyle='#382621';g.fillRect(ix,CELL+76,CELL,5);
  }
  const doorX=(mid+.5)*CELL,doorHalf=37,front=(rows-1)*CELL,back=CELL-5;
  const left=CELL,right=(cols-1)*CELL;
  wallRim(g,map.wall,left,back,front+24-back,Math.PI/2);
  wallRim(g,map.wall,right,back,front+24-back,Math.PI/2,true);
  wallRim(g,map.wall,left-24,front,doorX-doorHalf-left+24);
  wallRim(g,map.wall,doorX+doorHalf,front,right+24-doorX-doorHalf);
  g.fillStyle='#140f16';g.fillRect(doorX-doorHalf,front,doorHalf*2,24);
  g.fillStyle=wallCaps[map.wall].shadow;g.fillRect(doorX-doorHalf,front-7,doorHalf*2,8);
  g.fillStyle=wallCaps[map.wall].highlight;g.fillRect(doorX-doorHalf,front-7,doorHalf*2,2);
  if(cell('reed_interior_exit',0,g,doorX-64,front-61,128,94))return sc;
  for(const post of [doorX-doorHalf-6,doorX+doorHalf]){
   g.fillStyle='#24191c';g.fillRect(post-1,front-8,8,33);
   g.fillStyle=wallCaps[map.wall].highlight;g.fillRect(post+1,front-5,3,26);
  }
  return sc;
 }
 const shorePatches=[];
 function dockEdge(g,index,x,y){
  const size=144;
  if(!ready(image('reed_water_edge')))return;
  if(!shorePatches[index]){
   const patch=mk(size,size),paint=patch.getContext('2d');
   cell('reed_water_edge',index,paint,0,0,size,size);
   paint.globalCompositeOperation='destination-in';
   for(const [x0,y0,x1,y1] of [[0,0,size,0],[0,0,0,size]]){
    const mask=paint.createLinearGradient(x0,y0,x1,y1);
    mask.addColorStop(0,'transparent');mask.addColorStop(.16,'black');
    mask.addColorStop(.84,'black');mask.addColorStop(1,'transparent');
    paint.fillStyle=mask;paint.fillRect(0,0,size,size);
   }
   shorePatches[index]=patch;
  }
  const [dx,dy]=[[-72,-63],[-72,-64],[-62,-72],[-75,-72]][index];
  g.drawImage(shorePatches[index],x+dx,y+dy);
 }
 function dockFascia(g,x,y){
  const im=image('reed_pier_fascia');
  if(!ready(im))return;
  const width=im.naturalWidth/3,depth=34;
  g.drawImage(im,x%3*width,0,width,im.naturalHeight,x*CELL,y*CELL-2,CELL,depth);
 }
 function routeSurface(map,tile,g,x,y,land){
  const {design,grid}=map,X=x*CELL,Y=y*CELL;
  if(design.surface){
   material(design.surface,g,x,y);
   g.fillStyle=design.surfaceWash;g.fillRect(X,Y,CELL,CELL);
  }else if(design.runner&&tile==='='){
   const im=image(land);
   if(!ready(im))return;
   const width=REED_ASSETS[land][0];
   let left=x,right=x;
   while(grid[y][left-1]==='=')left--;
   while(grid[y][right+1]==='=')right++;
   const slice=width/(right-left+1),top=width*.12;
   g.drawImage(im,design.terrain*width+(x-left)*slice,top,slice,width-2*top,X,Y,CELL,CELL);
  }else cell(land,design.terrain,g,X,Y,CELL,CELL);
 }
 const shoreTypes=new Set(['reedmaze','mangrove','hamlet','moonbasin','levee']);
 const seams=new Map(),layer=mk(CELL,CELL),paint=layer.getContext('2d');
 function edgeBits(map,x,y,against){
  const row=map.grid[y];
  return (against(map.grid[y-1]?.[x])?1:0)|(against(row[x+1])?2:0)|
   (against(map.grid[y+1]?.[x])?4:0)|(against(row[x-1])?8:0);
 }
 function seamMask(edges,kind){
  const key=kind+edges;
  if(seams.has(key))return seams.get(key);
  const size=CELL/2,mask=mk(size,size),g=mask.getContext('2d'),pixels=g.createImageData(size,size);
  const thicket=kind==='thicket',variation=kind!=='plaza';
  const rough=thicket?[-2,1,4,6,4,1,-2,-4,-1,2,4,1,-2]:[0,1,3,2,-1,-1,1,-2];
  const span=thicket?4:3,fade=thicket?8:kind==='shore'?9:7;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=variation?rough[Math.floor(x/span)%rough.length]:0,v=variation?rough[Math.floor(y/span)%rough.length]:0;
   const distance=Math.min(edges&1?y-u:Infinity,edges&2?size-1-x-v:Infinity,
    edges&4?size-1-y+u:Infinity,edges&8?x+v:Infinity);
   const coverage=clamp((distance-(thicket?4:0))/fade,0,1);
   const px=thicket?Math.floor(x/2):x,py=thicket?Math.floor(y/2):y;
   const speckle=((Math.imul(px+11,73856093)^Math.imul(py+7,19349663))>>>9)%256/256;
   const land=variation?coverage>speckle:distance>=4;
   pixels.data[(y*size+x)*4+3]=(kind==='shore'?!land:land)?255:0;
  }
  g.putImageData(pixels,0,0);seams.set(key,mask);return mask;
 }
 function paintSeam(g,x,y,edges,kind,draw){
  if(!edges){draw(g);return}
  const X=x*CELL,Y=y*CELL;
  paint.clearRect(0,0,CELL,CELL);
  paint.save();paint.translate(-X,-Y);paint.imageSmoothingEnabled=true;draw(paint);paint.restore();
  paint.save();paint.globalCompositeOperation='destination-in';paint.imageSmoothingEnabled=false;
  paint.drawImage(seamMask(edges,kind),0,0,CELL,CELL);paint.restore();
  g.drawImage(layer,X,Y);
 }
 function timberTrim(g,x,y,edges,depth=10){
  const im=image('reed_pier_fascia'),X=x*CELL,Y=y*CELL;
  const edge=(ox,oy,angle)=>{
   g.save();g.translate(ox,oy);g.rotate(angle);
   g.fillStyle='#21191b';g.fillRect(0,0,CELL,depth);
   if(ready(im))g.drawImage(im,im.naturalWidth*.245,3,im.naturalWidth*.18,28,0,1,CELL,depth-3);
   else{g.fillStyle='#6b4d3f';g.fillRect(0,1,CELL,depth-3)}
   g.fillStyle='#846551';g.fillRect(0,1,CELL,1);
   g.restore();
  };
  if(edges&1)edge(X,Y,0);
  if(edges&2)edge(X+CELL,Y,Math.PI/2);
  if(edges&4)edge(X+CELL,Y+CELL,Math.PI);
  if(edges&8)edge(X,Y+CELL,-Math.PI/2);
 }
 const dry=t=>t!==undefined&&'.+='.includes(t);
 function waterMaterial(map,g,x,y){
  const X=x*CELL,Y=y*CELL;
  if(!material('reed_lagoon_surface',g,x,y)){
   g.fillStyle='#193b41';g.fillRect(X,Y,CELL,CELL);
  }
  if(map.design){g.fillStyle=map.design.water+'56';g.fillRect(X,Y,CELL,CELL)}
 }
 // Town bridges: planks laid across the direction of travel, a darker stain and heavy side beams.
 function bridgeDeck(map,g,x,y){
  const X=x*CELL,Y=y*CELL,row=map.grid[y],wet=t=>t==='~';
  // A bridge runs east-west when both ends of its row of '=' land on boards.
  let l=x,r=x;while(row[l-1]==='=')l--;while(row[r+1]==='=')r++;
  const eastWest=dry(row[l-1])&&row[l-1]!=='='&&dry(row[r+1])&&row[r+1]!=='=';
  g.save();
  if(eastWest){g.translate(X+CELL/2,Y+CELL/2);g.rotate(Math.PI/2);g.translate(-X-CELL/2,-Y-CELL/2)}
  if(!material('reed_boardwalk_surface',g,x,y)){g.fillStyle='#6b5139';g.fillRect(X,Y,CELL,CELL)}
  g.restore();
  g.fillStyle='rgba(38,22,14,.22)';g.fillRect(X,Y,CELL,CELL);
  const beam=(bx,by,w,h)=>{g.fillStyle='#2a1d17';g.fillRect(bx,by,w,h);g.fillStyle='#8a6648';g.fillRect(bx+1,by+1,w-2,2)};
  if(wet(map.grid[y-1]?.[x]))beam(X,Y,CELL,9);
  if(wet(map.grid[y+1]?.[x]))beam(X,Y+CELL-9,CELL,9);
  if(wet(row[x-1]))beam(X,Y,9,CELL);
  if(wet(row[x+1]))beam(X+CELL-9,Y,9,CELL);
 }
 function terrain(sc){
  const canvas=mk(sc.w,sc.h),g=canvas.getContext('2d');
  const map=sc.map,land=map.art+'_tiles',boardwalk=map.art==='reed',marsh=map.art==='reedmaze',softShore=shoreTypes.has(map.art);
  g.imageSmoothingEnabled=true;
  if(map.interior){interior(sc,g);return canvas}
  g.fillStyle='#163239';g.fillRect(0,0,sc.w,sc.h);
  for(let y=0;y<map.grid.length;y++)for(let x=0;x<map.grid[y].length;x++){
   const t=map.grid[y][x],X=x*CELL,Y=y*CELL;
   if(t==='~'||t==='T'||t==='D'||t==='B'){
    waterMaterial(map,g,x,y);
    continue;
   }
   if(t==='#'&&!marsh){
    if(!cell(land,map.design?4:3,g,X,Y,CELL,CELL)){g.fillStyle='#38333e';g.fillRect(X,Y,CELL,CELL)}
    continue;
   }
   const floor=boardwalk?'reed_boardwalk_surface':map.art+'_floor';
   if(!material(floor,g,x,y)){
    g.fillStyle=boardwalk?'#654e38':'#555d4f';g.fillRect(X,Y,CELL,CELL);
    cell(land,0,g,X,Y,CELL,CELL);
   }
   if(map.id==='hub'&&t==='=')bridgeDeck(map,g,x,y);
   const plaza=t==='+'&&boardwalk,route=map.design&&(t==='='||t==='+'&&!boardwalk);
   if(plaza||route){
    const edges=edgeBits(map,x,y,neighbor=>neighbor!==t&&dry(neighbor));
    paintSeam(g,x,y,edges,plaza?'plaza':'trail',target=>{
     if(plaza)material('reed_plaza_surface',target,x,y);
     else routeSurface(map,t,target,x,y,land);
    });
    if(plaza&&edges)timberTrim(g,x,y,edges);
   }
   if(t==='#'&&marsh){
    const edges=edgeBits(map,x,y,neighbor=>neighbor!=='#');
    paintSeam(g,x,y,edges,'thicket',target=>cell(land,4,target,X,Y,CELL,CELL));
   }
   if(map.design?.floorWash){
    g.globalAlpha=map.design.floorTint;g.fillStyle=map.design.floorWash;g.fillRect(X,Y,CELL,CELL);g.globalAlpha=1;
   }
   if(softShore){
    const edges=edgeBits(map,x,y,tile=>tile==='~');
    if(edges)paintSeam(g,x,y,edges,'shore',target=>waterMaterial(map,target,x,y));
   }
  }
  // Round the outer corners of every island so the land doesn't read as grid squares. Docks stay square.
  if(!boardwalk)for(let y=0;y<map.grid.length;y++)for(let x=0;x<map.grid[y].length;x++){
   const t=map.grid[y][x];
   if(!dry(t)&&t!=='#')continue;
   const wet=(i,j)=>map.grid[y+j]?.[x+i]==='~',X=x*CELL,Y=y*CELL,R=40;
   for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
    if(!wet(i,0)||!wet(0,j)||!wet(i,j))continue;
    const cx0=i<0?X:X+CELL,cy0=j<0?Y:Y+CELL,ox=cx0-i*R,oy=cy0-j*R;
    g.save();g.beginPath();g.moveTo(cx0,cy0);g.lineTo(ox,cy0);
    g.arc(ox,oy,R,Math.atan2(cy0-oy,0),Math.atan2(0,cx0-ox),(i<0)===(j<0));
    g.closePath();g.clip();waterMaterial(map,g,x,y);g.restore();
   }
  }
  if(map.design?.mosaic){
   const [x,y,w]=map.design.mosaic;
   const p=point([x,y]),spec=REED_ASSETS.sanctuary_mosaic;
   if(spec){const h=w*spec[1]/spec[0];cell('sanctuary_mosaic',0,g,p.x-w/2,p.y-h/2,w,h)}
  }
  for(let y=0;y<map.grid.length;y++)for(let x=0;x<map.grid[y].length;x++){
   const t=map.grid[y][x],X=x*CELL,Y=y*CELL;
   if(softShore||!dry(t))continue;
   if(map.grid[y+1]?.[x]==='~'){
    if(boardwalk)dockFascia(g,x,y+1);
    else cell(land,3,g,X,Y+CELL-4,CELL,22);
    g.fillStyle='#211b19';g.fillRect(X,Y+CELL-5,CELL,4);
   }
   if(map.id==='hub'){
    const shore=edgeBits(map,x,y,tile=>tile==='~')&11; // The south edge already has a timber face and pilings.
    if(shore)timberTrim(g,x,y,shore,7);
    continue;
   }
   g.fillStyle=boardwalk?'#39271c':'#2b3030';
   if(map.grid[y-1]?.[x]==='~')g.fillRect(X,Y,CELL,4);
   if(map.grid[y][x-1]==='~')g.fillRect(X,Y,4,CELL);
   if(map.grid[y][x+1]==='~')g.fillRect(X+CELL-4,Y,4,CELL);
  }
  if(boardwalk){
   const edges=map.id==='hub'
    ?[[0,16.5,3],[1,17.5,27],[2,14,26.5]]
    :[[0,19.5,5],[1,13.5,24],[2,10,18.5],[3,18,20.5]];
   for(const [i,x,y] of edges)dockEdge(g,i,x*CELL,y*CELL);
  }
  return canvas;
 }
 function prepare(sc){
  const {map}=sc;
  const names=map.interior?['reed_cottage_room','reed_wall_residence','reed_wall_'+map.wall,'reed_boardwalk_surface','reed_plaza_surface','reed_rug_tide','reed_interior_exit']:
   [map.art+'_tiles','reed_water','reed_water_edge','reed_pier_fascia','reed_lagoon_surface','reed_boardwalk_surface','reed_plaza_surface',map.art+'_floor'];
  if(map.design?.mosaic)names.push('sanctuary_mosaic');
  const files=[...new Set(names)].map(image).filter(Boolean);
  const bake=()=>{
   if(backgrounds.has(map.id))return backgrounds.get(map.id);
   const bg=terrain(sc);
   if(files.every(ready)&&map.id==='hub')backgrounds.set(map.id,bg);
   return bg;
  };
  const pending=files.filter(im=>!im.complete);
  if(pending.length){
   Promise.all(pending.map(im=>new Promise(resolve=>{
    im.addEventListener('load',resolve,{once:true});im.addEventListener('error',resolve,{once:true});
   }))).then(()=>{if(G.scene===sc)sc.bg=bake()});
  }
  return bake();
 }
 // Soft mist puff, made once and stamped over open water at dawn and dusk.
 let mistPuff=null;
 function mist(){
  if(mistPuff)return mistPuff;
  const c=mk(256,128),g=c.getContext('2d'),r=g.createRadialGradient(128,64,6,128,64,128);
  r.addColorStop(0,'rgba(214,232,226,.55)');r.addColorStop(.55,'rgba(214,232,226,.18)');r.addColorStop(1,'rgba(214,232,226,0)');
  g.setTransform(1,0,0,.5,0,32);g.fillStyle=r;g.fillRect(0,0,256,256);
  return mistPuff=c;
 }
 function water(sc){
  const dx=Math.ceil((W/S/2+CELL)/CELL),dy=Math.ceil((H/S/2+CELL)/CELL);
  const x0=Math.floor(G.camR.x/CELL),y0=Math.floor(G.camR.y/CELL);
  const map=sc.map,ratio=sc.id==='hub'?(VILLAGE_LIFE.hour()%12<6?1:0):0;
  const town=sc.id==='hub'||!!map.design,hour=VILLAGE_LIFE.hour(),night=VILLAGE_LIFE.dark();
  // Tide: the waterline on the pilings rises and falls twice a day.
  const tide=Math.sin((hour/12.4)*Math.PI*2);
  const haze=town&&!map.barge?(hour>=5&&hour<8?.9-(hour-5)/3*.7:hour>=18&&hour<21?.45:night>.6?.22:0):0;
  for(let y=Math.max(0,y0-dy);y<Math.min(map.grid.length,y0+dy+1);y++){
   for(let x=Math.max(0,x0-dx);x<Math.min(map.grid[y].length,x0+dx+1);x++){
    const t=map.grid[y][x],X=x*CELL,Y=y*CELL;
    if(t==='T'&&sc.enc.low){
     const edges=edgeBits(map,x,y,tile=>tile==='~');
     paintSeam(cx,x,y,edges,'trail',target=>{
      if(!material('reed_plaza_surface',target,x,y)){target.fillStyle='#73716b';target.fillRect(X,Y,CELL,CELL)}
      target.fillStyle='#46526c4e';target.fillRect(X,Y,CELL,CELL);
     });
     const age=G.time-(sc.enc.tideChangedAt??-10);
     if(!reduced.matches&&age>=0&&age<1.05){
      cx.save();cx.globalAlpha=.28*(1-age/1.05);cell('reed_water',frame(6)%4,cx,X,Y,CELL,CELL);cx.restore();
     }
     continue;
    }
    if(t==='D'&&sc.enc.gateUntil>G.time){
     const edges=edgeBits(map,x,y,tile=>tile==='~');
     paintSeam(cx,x,y,edges,'trail',target=>{
      if(!material(map.art+'_floor',target,x,y)){
       target.fillStyle='#777160';target.fillRect(X,Y,CELL,CELL);
      }
     });
     continue;
    }
    if(t!=='~'&&t!=='T'&&t!=='D'&&t!=='B')continue;
    if(!reduced.matches){
     const sweep=G.time*1.4,phase=sweep%1,a=(Math.floor(sweep)+(x+y)%2)%4;
     cx.save();
     cx.globalAlpha=.13*(1-phase);cell('reed_water',a,cx,X,Y,CELL,CELL);
     cx.globalAlpha=.13*phase;cell('reed_water',(a+1)%4,cx,X,Y,CELL,CELL);
     cx.restore();
    }
    if(sc.id==='hub'&&t==='~'&&dry(map.grid[y-1]?.[x])){
     const piling=X+Math.round(CELL*(.43+.07*(x%3)));
     const pulse=reduced.matches?0:Math.sin(G.time*1.9+x+y*.6);
     const line=Y+31-Math.round(tide*7);
     // Wet band along the pier face, higher at high tide.
     cx.fillStyle='rgba(18,42,44,'+(.16+.08*tide)+')';cx.fillRect(X,Y,CELL,Math.max(2,line-Y-2));
     cx.fillStyle='rgba(142,185,170,'+(.095+.045*pulse)+')';
     cx.fillRect(piling-12,line,24,2);
     cx.fillRect(piling-7,line+4,14,1);
     // Lamp light spilling onto the water at night.
     if(night>.3&&(x*5+y)%3===0){
      const shimmer=reduced.matches?0:Math.sin(G.time*2.3+x*1.7)*3;
      cx.fillStyle='rgba(255,196,110,'+(.16*night)+')';
      cx.fillRect(piling-9+shimmer,line+9,18,2);cx.fillRect(piling-5-shimmer,line+15,11,2);cx.fillRect(piling-3+shimmer,line+22,6,1);
     }
    }
    const n=(x*317+y*191)%47;
    if(n%4===0){
     const phase=reduced.matches?0:Math.sin(G.time*.9+n);
     const sx=X+13+n,sy=Y+31+n/2+(ratio?0:9);
     cx.fillStyle='rgba(96,165,157,'+(.12+phase*.07)+')';
     cx.fillRect(sx,sy,14+n%11,2);cx.fillRect(sx+5,sy+4,10,1);
    }
    if(haze>0&&(x*7+y*3)%5===0){
     const drift=reduced.matches?0:Math.sin(G.time*.11+x*.7+y)*38;
     cx.save();cx.globalAlpha=haze*(.55+.45*Math.sin(G.time*.2+x+y*.3));
     cx.drawImage(mist(),X-80+drift,Y-10,256,128);cx.restore();
    }
   }
  }
 }
 return {image,cell,draw,icon,portrait,prop,lantern,prepare,water,frame,reduced};
})();
