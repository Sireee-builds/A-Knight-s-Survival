/* Lazy-loaded Phase 2 artwork, the basalt terrain baker and depth-sorted scenery. */
const ASHEN_ART=(()=>{
 const {CELL,contours,outline}=PILGRIMAGE_ART,images={};
 const path=n=>'assets/ashenhold/'+n+'.webp?v=20261202u';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const time=(rate,offset=0)=>reduced.matches?0:Math.floor(G.time*rate+offset);
 function image(name){
  if(images[name])return images[name];
  const im=images[name]=new Image();
  im.src=path(name);
  return im;
 }
 const available=im=>im.complete&&im.naturalWidth;
 const blocked=t=>t==='#'||t==='~';
 const point=([x,y])=>({x:(x+.5)*CELL,y:(y+.5)*CELL});
 function draw(name,frame,x,y,width,g=cx,flip=false,center=false){
  const spec=ASHEN_ASSETS[name];if(!spec)return false;
  const im=image(name);if(!available(im))return false;
  const [cw,ch,cols,rows]=spec,index=clamp(frame,0,cols*rows-1),h=width*ch/cw;
  g.save();g.translate(x,y+4*width/cw);if(flip)g.scale(-1,1);
  g.imageSmoothingEnabled=true;
  const sx=index%cols*cw,sy=Math.floor(index/cols)*ch,dy=center?-h/2:-h;
  if(!ASHEN_AMBIENT.paint(g,name,index,im,sx,sy,cw,ch,-width/2,dy,width,h,x*.011+y*.017))
   g.drawImage(im,sx,sy,cw,ch,-width/2,dy,width,h);
  g.restore();return true;
 }
 function icon(name,index,extra='bag-item-icon'){
  const [,,cols,rows]=ASHEN_ASSETS[name];
  const x=cols>1?100*(index%cols)/(cols-1):0,y=rows>1?100*Math.floor(index/cols)/(rows-1):0;
  return '<span class="update-art-icon '+extra+'" style="background-image:url('+path(name)+');background-size:'+
   100*cols+'% '+100*rows+'%;background-position:'+x+'% '+y+'%" aria-hidden="true"></span>';
 }
 const contactShadows=new Map();
 let landingTile;
 function contactShadow(name,index){
  const key=name+':'+index;
  if(contactShadows.has(key))return contactShadows.get(key);
  const im=image(name),spec=ASHEN_ASSETS[name];
  if(!spec||!available(im))return null;
  const [w,h,cols,rows]=spec,i=clamp(index,0,cols*rows-1),top=Math.floor(h*.54),depth=h-top;
  const canvas=mk(w,depth+18),g=canvas.getContext('2d',{willReadFrequently:true});
  g.drawImage(im,(i%cols)*w,Math.floor(i/cols)*h+top,w,depth,0,0,w,depth);
  const rgba=g.getImageData(0,0,w,depth).data;
  const shade=g.createImageData(w,depth+18),s=shade.data;
  for(let x=0;x<w;x++){
   let y=depth-1;
   while(y>=0&&rgba[(y*w+x)*4+3]<135)y--;
   if(y<0)continue;
   for(let d=0;d<16;d++){
    const offset=((y+d)*w+x)*4;
    s[offset]=18;s[offset+1]=11;s[offset+2]=20;s[offset+3]=Math.round(154*(1-d/16)**1.8);
   }
  }
  g.clearRect(0,0,w,depth+18);g.putImageData(shade,0,0);
  const result={canvas,depth};
  contactShadows.set(key,result);
  return result;
 }
 function foundation(name,frame,x,y,width,flip,landing){
  const contact=contactShadow(name,frame);
  if(landing){
   const stone=image('ash_tiles');
   if(!landingTile&&available(stone)){
    landingTile=mk(192,58);
    const g=landingTile.getContext('2d');
    g.drawImage(stone,13,100,217,66,0,0,192,58);
    g.fillStyle='rgba(30,21,28,.16)';g.fillRect(0,0,192,58);
    g.globalCompositeOperation='destination-in';
    g.translate(96,29);g.scale(1,.30);
    const fade=g.createRadialGradient(0,0,48,0,0,96);
    fade.addColorStop(0,'rgba(0,0,0,.82)');fade.addColorStop(.6,'rgba(0,0,0,.56)');fade.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=fade;g.fillRect(-96,-97,192,194);
   }
   if(landingTile){
    const span=Math.min(210,width*.76),depth=span*58/192;
    cx.drawImage(landingTile,x-span/2,y-depth*.34,span,depth);
   }
  }
  if(contact){
   const {canvas,depth}=contact,scale=width/canvas.width;
   cx.save();cx.translate(x,y);if(flip)cx.scale(-1,1);
   cx.drawImage(canvas,-width/2,(4-depth)*scale,width,canvas.height*scale);
   cx.restore();
  }
 }
 function prop(sc,asset,index,position,width,foot=0,opt={}){
  const {x,y}=point(position);
  if(foot)sc.walls.push({x:x-foot/2,y:y-12,w:foot,h:14});
  sc.props.push({y,draw(){
   if(!inView(x,y,width*1.35))return;
   const frame=typeof index==='function'?index():index;
   const sheet=typeof asset==='function'?asset():asset;
   if(opt.foundation)foundation(sheet,frame,x,y,width,opt.flip,opt.landing);
   else if(!opt.flat)shadow(x,y-1,width*.28,Math.max(4,width*.052),.36);
   draw(sheet,frame,x,y,width,cx,opt.flip);
   if(opt.glow){
    cx.save();cx.globalCompositeOperation='lighter';
    glow(x,y-width*.24,width*.77,opt.glow,.14+(reduced.matches?0:Math.sin(G.time*3+x)*.027));
    cx.restore();
   }
  }});
 }
 const hubBackdrops=new Map();
 // corner radius of the ground's outline: wider than a cell's quarter, so the stepped grid reads as worn rock
 const ROUND=30;
 function prepare(sc){
  const floor=image(sc.map.art+'_floor'),tiles=image(sc.map.art+'_tiles');
  const textures=[floor,tiles];
  if(sc.map.interior)textures.push(image('emberguard_tiles'),image('ash_cottage_room'),VIMG.door,VIMG.window,image('mines_props'));
  if(sc.map.art==='ash'&&(sc.id==='cottage'||sc.id.startsWith('home_')))textures.push(image('ash_cottage_room'));
  if(sc.map.art!=='mines'&&sc.map.grid.some(row=>row.includes('~')))textures.push(image('molten_basalt'));
  if(sc.map.turn||sc.map.tracks?.some(route=>route.deck))textures.push(image('riveted_grate_deck'));
  if(sc.map.tracks)textures.push(image('obsidian_rail_bed'));
  if(!sc.map.interior)textures.push(...pavingSheets(sc.map));
  if(!sc.map.interior&&sc.id!=='hub'&&ASHEN_ASSETS[sc.map.art+'_props'])textures.push(image(sc.map.art+'_props'));
  function bake(){
   if(sc.id!=='hub'||!textures.every(available))return background(sc.map);
   const quality=GFX.dprCap>1;
   if(!hubBackdrops.has(quality))hubBackdrops.set(quality,background(sc.map));
   return hubBackdrops.get(quality);
  }
  const repaint=()=>{if(G.scene===sc&&(sc.id!=='hub'||textures.every(available)))sc.bg=bake()};
  for(const im of textures)if(!available(im))im.addEventListener('load',repaint,{once:true});
  const vents=[];
  if(sc.map.art!=='mines')sc.map.grid.forEach((row,y)=>{
   for(let x=1;x<row.length-1;x++)if(row[x]==='~'&&(x*3+y*7)%5<2)vents.push(point([x,y]));
  });
  if(vents.length)sc.props.push({y:-170,draw(){
   if(reduced.matches)return;
   for(const {x,y} of vents){
    if(!inView(x,y,38))continue;
    const phase=(G.time*.57+x*.013+y*.021)%1;
    if(phase>.62)continue;
    const dx=Math.sin(x*.034)*17+phase*11,dy=Math.cos(y*.072)*13-phase*29;
    cx.fillStyle='rgba(255,133,54,'+(.64*(1-phase/.62))+')';
    cx.fillRect(Math.round(x+dx),Math.round(y+dy),phase<.24?3:2,2);
   }
  }});
  return bake();
 }
 function strip(g,material,x,top,bottom,width,offset){
  const sourceWidth=material.naturalWidth||material.width,sourceHeight=material.naturalHeight||material.height;
  if(!sourceWidth)return;
  const height=width*sourceHeight/sourceWidth;
  const phase=(offset%height+height)%height;
  g.save();g.beginPath();g.rect(x-width/2,top,width,bottom-top);g.clip();
  for(let y=top-phase;y<bottom;y+=height)g.drawImage(material,x-width/2,y,width,height+.55);
  g.restore();
 }
 function deck(g,x,top,bottom,width,offset=top,hinged=false){
  const left=x-width/2,depth=bottom-top;
  g.fillStyle='rgba(19,13,19,.52)';g.fillRect(left-3,top,width+6,depth);
  strip(g,image('riveted_grate_deck'),x,top,bottom,width,offset);
  if(hinged){g.fillStyle='rgba(19,13,19,.67)';g.fillRect(left,top,width,2);g.fillRect(left,bottom-2,width,2)}
 }
 function track(g,route,width,material=image('obsidian_rail_bed')){
  const parts=route.line.map(point);
  const segments=parts.slice(1).map((p,i)=>{
   const a=parts[i],dx=p.x-a.x,dy=p.y-a.y,len=Math.hypot(dx,dy);
   return {u:dx/len,v:dy/len,len};
  });
  const edge=parts.map((p,i)=>{
   const before=segments[i-1]??segments[i],after=segments[i]??segments[i-1];
   const dot=1+before.u*after.u+before.v*after.v;
   return {x:(before.v+after.v)*width/(2*dot),y:-(before.u+after.u)*width/(2*dot)};
  });
  let distance=0;
  for(const [i,{u,v,len}] of segments.entries()){
   const a=parts[i],b=parts[i+1],l=edge[i],r=edge[i+1];
   g.save();g.beginPath();g.moveTo(a.x-l.x-u,a.y-l.y-v);
   g.lineTo(a.x+l.x-u,a.y+l.y-v);g.lineTo(b.x+r.x+u,b.y+r.y+v);
   g.lineTo(b.x-r.x+u,b.y-r.y+v);g.closePath();g.clip();
   g.transform(v,-u,u,v,a.x,a.y);
   strip(g,material,0,-22,len+22,width,distance-22);
   g.restore();distance+=len;
  }
  if(route.deck){
   const [x,a,b]=route.deck,top=point([x,a]),bottom=point([x,b]);
   deck(g,top.x,top.y,bottom.y,width,top.y);
  }
  return {parts,edge};
 }
 let railBallast;
 function villageTracks(g,routes){
  const rails=image('obsidian_rail_bed');
  if(!available(rails))return;
  if(!railBallast){
   const w=rails.naturalWidth,h=rails.naturalHeight;
   railBallast=mk(w,h);
   const ground=railBallast.getContext('2d');
   ground.drawImage(rails,0,0);
   for(const [source,target] of [[82,50],[111,149]])ground.drawImage(rails,source,0,17,h,target,0,17,h);
  }
  const width=78,laid=routes.map(route=>track(g,route,width,railBallast));
  function pathForRails(){
   g.beginPath();
   for(const {parts,edge} of laid)for(const side of [-.47,.47])parts.forEach((p,i)=>{
    const x=p.x+edge[i].x*side,y=p.y+edge[i].y*side;
    if(i===0)g.moveTo(x,y);else g.lineTo(x,y);
   });
  }
  g.save();g.lineJoin='round';g.lineCap='butt';
  for(const [width,stroke] of [[6.6,'#201920'],[4.5,'#6a5a57'],[1.35,'#a08a7e']]){
   g.lineWidth=width;g.strokeStyle=stroke;pathForRails();g.stroke();
  }
  g.restore();
 }
 function rotationDeck(g,center,open){
  const {x,y}=center;
  g.save();g.translate(x,y);
  for(const [radius,color] of [[42,'#211920'],[39,'#755346'],[35,'#3f2d30'],[30,'#2c222a']]){
   g.fillStyle=color;g.beginPath();g.arc(0,0,radius,0,TAU);g.fill();
  }
  if(!open)g.rotate(Math.PI/2);
  deck(g,0,-CELL/2,CELL/2,open?84:72,y-CELL/2,!open);
  g.restore();
 }
 function crossings(g,map,ground){
  if(map.turn){
   const center=point(map.turn);
   let first=map.turn[1],last=first;
   while(map.grid[first-1]?.[map.turn[0]]==='=')first--;
   while(map.grid[last+1]?.[map.turn[0]]==='=')last++;
   deck(g,center.x,first*CELL-20,center.y-CELL/2,84);
   deck(g,center.x,center.y+CELL/2,(last+1)*CELL+20,84);
  }
  if(map.id==='hub')villageTracks(g,map.tracks);
  else if(map.tracks){
   g.save();outline(g,ground,12);g.clip();
   for(const route of map.tracks)track(g,route,map.art==='glassroad'?86:78);
   g.restore();
  }
 }
 // Dedicated inserts keep lamps, timber supports and windows spaced along a wall.
 const masonry={
  emberguard:[4,5,[70,55,110,118]],
  cathedral_forge:[4,4,[50,13,152,180]],
  mines:[4,5,[53,20,158,128]],
  burntarchive:[4,5,[29,43,158,138]]
 };
 function wallInsert(tiles,cell,crop){
  const [x,y,w,h]=crop,canvas=mk(w,h),g=canvas.getContext('2d');
  g.drawImage(tiles,3*cell+x,y,w,h,0,0,w,h);
  g.globalCompositeOperation='destination-in';
  const fade=g.createLinearGradient(0,0,w,0);
  for(const [at,alpha] of [[0,0],[.14,1],[.86,1],[1,0]])fade.addColorStop(at,'rgba(0,0,0,'+alpha+')');
  g.fillStyle=fade;g.fillRect(0,0,w,h);
  return canvas;
 }
 function walls(g,map,tiles,cell,cap,at){
  const w=map.grid[0].length,h=map.grid.length;
  const [base=3,spacing,crop]=masonry[map.art]??[];
  const ready=available(tiles)&&cell;
  const insert=ready&&crop?wallInsert(tiles,cell,crop):null;
  const face=['hub','hall','cottage','memory'].includes(map.id)?44:58;
  const isFace=(x,y)=>at(x,y)==='#'&&!blocked(at(x,y+1));
  g.save();outline(g,cap,ROUND);g.clip();
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;){
   if(!isFace(x,y)){x++;continue}
   const from=x,b=(y+1)*CELL;
   while(x<w-1&&isFace(x,y))x++;
   const start=from*CELL,end=x*CELL;
   g.fillStyle='#241d25';g.fillRect(start,b-face,end-start,face);
   if(ready){
    const step=map.art==='burntarchive'?128:208;
    for(let a=start,j=0;a<end;a+=step,j++){
     const width=Math.min(step,end-a),sx=(map.art==='burntarchive'?58:16)+(j*11+y*7+from*3)%23;
     g.drawImage(tiles,base*cell+sx,80+(y%3)*7,width,face,a,b-face,width,face);
    }
   }
   const shade=g.createLinearGradient(0,b-face,0,b);
   shade.addColorStop(0,'rgba(28,21,29,.19)');shade.addColorStop(.66,'rgba(26,20,26,.16)');
   shade.addColorStop(1,'rgba(22,17,24,.78)');
   g.fillStyle=shade;g.fillRect(start,b-face,end-start,face);
   if(insert&&x-from>=3){
    const inset=spacing*CELL,first=start+Math.min((end-start)/2,CELL*(1.3+(from+y)%3*.18));
    for(let a=first,j=0;a<end-35;a+=inset+(j%2?23:-15),j++){
     const height=face-5,width=height*insert.width/insert.height;
     g.drawImage(insert,a-width/2,b-face+1,width,height);
    }
   }
  }
  g.restore();
 }
 function roomWalls(g,map,w,h){
  const left=CELL,right=w-CELL,x=w/2,back=CELL-32,south=h-CELL;
  const wood=map.art==='hall_interior',wall=image(wood?'hall_interior_tiles':'emberguard_tiles');
  const column=wood?3:4,stone=wood?'#493027':'#423843';
  function span(x,y,width,height,offset=0){
   g.fillStyle=stone;g.fillRect(x,y,width,height);
   if(available(wall))for(let a=x;a<x+width;a+=176){
    const len=Math.min(176,x+width-a);
    g.drawImage(wall,column*256+22+(offset+a)%28,51,len,height,a,y,len,height);
   }
   const shade=g.createLinearGradient(0,y,0,y+height);
   shade.addColorStop(0,'rgba(18,13,21,.13)');shade.addColorStop(1,'rgba(18,13,21,.64)');
   g.fillStyle=shade;g.fillRect(x,y,width,height);
   g.fillStyle=wood?'#755047':'#68606b';g.fillRect(x,y,width,3);
  }
  for(const side of [left-37,right]){
   g.fillStyle='#231c25';g.fillRect(side,back,37,south-back+56);
   if(available(wall))for(let y=back;y<south+56;y+=94){
    const height=Math.min(94,south+56-y);
    g.drawImage(wall,column*256+105,72,37,height,side,y,37,height);
   }
   g.fillStyle='rgba(19,13,22,.40)';g.fillRect(side,back,37,south-back+56);
   g.fillStyle='#57505b';g.fillRect(side+(side===right?0:34),back+29,3,south-back-26);
  }
  span(left-37,back,right-left+74,62);
  const windowSize=53,fixtureY=back+54;
  for(const position of [w*.24,w*.76])vspr('window',position,fixtureY,windowSize,false,g);
  draw('mines_props',3,x,fixtureY+2,49,g);
  const shadow=g.createLinearGradient(0,back+62,0,back+82);
  shadow.addColorStop(0,'rgba(20,14,20,.68)');shadow.addColorStop(1,'rgba(20,14,20,0)');
  g.fillStyle=shadow;g.fillRect(left,back+62,right-left,20);
  const half=36;
  span(left-37,south-4,x-half-left+37,61,8);
  span(x+half,south-4,right+37-x-half,61,8);
  g.fillStyle='#211820';g.fillRect(x-half,south-10,2*half,67);
  g.fillStyle='#7d6d6b';g.fillRect(x-half,south-10,2*half,5);
  g.fillStyle='#53424a';g.fillRect(x-half,south-5,2*half,5);
  vspr('door',x,south+57,80,false,g);
 }
 function hallRunner(g,tiles){
  const mid=9.5*CELL,left=mid-82,top=3.6*CELL,bottom=14.85*CELL,width=164;
  const rugX=314,rugWidth=147,cap=32;
  // Keep the woven ends, then mirror a strip of plain fabric so its tile edges meet.
  g.fillStyle='rgba(27,14,17,.5)';
  g.fillRect(left+2,top+2,width,bottom-top+1);
  g.drawImage(tiles,rugX,0,rugWidth,cap,left,top,width,cap);
  const middle=bottom-top-cap*2;
  const bands=Math.ceil(middle/62),bandHeight=middle/bands;
  for(let i=0;i<bands;i++){
   const flip=i%2===1;
   g.save();g.translate(left,top+cap+(i+Number(flip))*bandHeight);
   g.scale(1,flip?-1:1);
   g.drawImage(tiles,rugX,46,rugWidth,51,0,0,width,bandHeight+.12);g.restore();
  }
  g.drawImage(tiles,rugX,224,rugWidth,cap,left,bottom-cap,width,cap);
  // A recessed medallion lets the pedestal meet the floor and interrupts the runner naturally.
  const centerY=7.5*CELL-5;
  g.save();
  g.beginPath();g.ellipse(mid,centerY,112,60,0,0,TAU);
  g.fillStyle='#44323a';g.fill();g.lineWidth=7;g.strokeStyle='#372425';g.stroke();g.clip();
  g.drawImage(tiles,516,4,248,248,mid-113,centerY-66,226,132);
  g.fillStyle='rgba(38,24,26,.23)';g.fillRect(mid-113,centerY-64,226,128);
  g.restore();
  g.beginPath();g.ellipse(mid,centerY,111,59,0,0,TAU);g.lineWidth=3;
  g.strokeStyle='#8b6b4e';g.stroke();
 }
 function hallSign(g,w){
  const x=w/2-110,y=77,span=220;
  g.fillStyle='#1f1519';g.fillRect(x,y+4,span,36);
  g.fillStyle='#493026';g.fillRect(x,y,span,33);
  g.strokeStyle='#957047';g.lineWidth=2;g.strokeRect(x+2,y+2,span-4,29);
  g.fillStyle='#d4aa66';
  for(const bolt of [x+10,x+span-10])g.fillRect(bolt-1,y+14,3,3);
  g.font='700 24px Georgia';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#edce98';g.fillText('Hall of Legends',w/2,y+17,span-32);
 }
 function shore(g,loops){
  g.beginPath();
  for(const loop of loops){
   for(let i=0;i<loop.length;i++){
    const a=loop[i],b=loop[(i+1)%loop.length],dx=(b.x-a.x)*CELL,dy=(b.y-a.y)*CELL;
    const length=Math.hypot(dx,dy),steps=Math.max(2,Math.round(length/24));
    for(let j=0;j<steps;j++){
     const t=(j+.33)/steps,x=a.x*CELL+dx*t,y=a.y*CELL+dy*t;
     const inset=7+4*Math.sin(x*.081+y*.057)+3*Math.cos(y*.112-x*.051);
     const px=x-dy/length*inset,py=y+dx/length*inset;
     if(i===0&&j===0)g.moveTo(px,py);else g.lineTo(px,py);
    }
   }
   g.closePath();
  }
 }
 // Worn trails ('+') and paved squares ('p'), painted from each region's own tiles with soft edges.
 const TRAIL={ash:['ash_tiles',0,104],ashfall:['ash_tiles',0,196],glassroad:['glassroad_tiles',4,230],peaks:['peaks_tiles',4,230],
  gorvath:['gorvath_tiles',4,230],emberguard:['emberguard_tiles',4,220],mines:['mines_tiles',2,192],embervault:['embervault_tiles',4,220],
  foundry:['foundry_tiles',4,220],burntarchive:['burntarchive_tiles',1,200],cathedral_forge:['cathedral_forge_tiles',1,230],
  obsidianvault:['obsidianvault_tiles',4,220]};
 const PLAZA=['ash_tiles',4,72];
 // Scenery baked onto the rock around each chapter route, so the edges read as woods, slag and ruins rather than black.
 const SCENERY={ashfall:[0,1,2,6,3],glassroad:[3,6,7],emberguard:[5,6,7],mines:[2,4,5,3,0],embervault:[2,6,7,5],
  foundry:[4,6,7,5],burntarchive:[0,1,5,7],peaks:[2,4,5,6],cathedral_forge:[2,6,1],emberpocket:[1,3],gorvath:[2,4,5,7],obsidianvault:[2,0,7,6]};
 function scenery(g,map){
  const frames=SCENERY[map.art],sheet=map.art+'_props';
  if(!frames||map.interior||map.id==='hub'||!ASHEN_ASSETS[sheet])return;
  const grid=map.grid,h=grid.length,w=grid[0].length,open=(x,y)=>grid[y]?.[x]&&grid[y][x]!=='#';
  const hash=(x,y,k)=>{const v=Math.sin(x*127.1+y*311.7+k*74.7+map.art.length*13.3)*43758.5453;return v-Math.floor(v)};
  const spots=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(open(x,y)||open(x,y+1))continue; // keep the cliff face just above each floor clear
   let near=9;
   for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(open(x+i,y+j))near=Math.min(near,Math.max(Math.abs(i),Math.abs(j)));
   if(near>3||hash(x,y,1)>(near===1?.55:near===2?.4:.2))continue;
   spots.push([x,y,near]);
  }
  spots.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,near] of spots){
   const frame=frames[Math.floor(hash(x,y,2)*frames.length)],width=CELL*(.85+hash(x,y,3)*.55)*(near===1?.9:1.1);
   const px=(x+.15+hash(x,y,4)*.7)*CELL,py=(y+.6+hash(x,y,5)*.35)*CELL;
   g.save();g.globalAlpha=near===1?.95:near===2?.82:.62;
   g.fillStyle='rgba(8,6,10,.35)';g.beginPath();g.ellipse(px,py-2,width*.3,width*.07,0,0,Math.PI*2);g.fill();
   draw(sheet,frame,px,py,width,g,hash(x,y,6)>.5);
   g.restore();
  }
 }
 const pavingSheets=map=>[TRAIL[map.art],map.id==='hub'&&PLAZA].filter(Boolean).map(([name])=>image(name));
 function paving(g,map,W0,H0){
  const layer=(match,[name,col,span],alpha,blur,tint,edge)=>{
   const shape=contours(map.grid,match),img=image(name);
   if(!shape.length||!available(img))return;
   const canvas=mk(W0,H0),l=canvas.getContext('2d'),s=img.naturalHeight;
   for(let y=0,j=0;y<H0;y+=span,j++)for(let x=0,i=0;x<W0;x+=span,i++){
    l.save();l.translate(x+(i%2)*span,y+(j%2)*span);l.scale(i%2?-1:1,j%2?-1:1);
    l.drawImage(img,col*s,0,s,s,0,0,span,span);l.restore();
   }
   for(const [op,colour] of tint){l.globalCompositeOperation=op;l.fillStyle=colour;l.fillRect(0,0,W0,H0)}
   l.globalCompositeOperation='source-over';
   l.globalCompositeOperation='destination-in';l.filter='blur('+blur+'px)';
   outline(l,shape,40);l.fillStyle='rgba(0,0,0,'+alpha+')';l.fill();
   g.drawImage(canvas,0,0,W0,H0);
   if(edge){
    g.save();outline(g,shape,40);
    for(const [width,colour] of edge){g.lineWidth=width;g.strokeStyle=colour;g.stroke()}
    g.restore();
   }
  };
  const trail=TRAIL[map.art];
  // the village's streets are lighter and warmer than the rock, with a curb; trails out in the wilds stay soft
  if(trail)layer(t=>t==='+',trail,map.id==='hub'?1:.8,map.id==='hub'?2:9,
   map.id==='hub'?[['screen','rgba(92,66,52,.55)']]:[['source-atop','rgba(24,16,22,.12)']],
   map.id==='hub'&&[[8,'rgba(18,12,17,.45)'],[2.5,'rgba(176,138,104,.32)']]);
  if(map.id==='hub')layer(t=>t==='p',PLAZA,1,2,[['screen','rgba(104,76,58,.45)']],[[10,'rgba(20,13,18,.5)'],[3.5,'rgba(190,150,108,.42)']]);
 }
 function background(map){
  const w=map.grid[0].length,h=map.grid.length,W0=w*CELL,H0=h*CELL,px=GFX.dprCap>1?1.35:1;
  const canvas=mk(Math.round(W0*px),Math.round(H0*px)),g=canvas.getContext('2d');
  const base=image(map.art+'_floor'),tiles=image(map.art+'_tiles'),tile=ASHEN_ASSETS[map.art+'_tiles']?.[0];
  const sky='#17151b',stone='#39323b';
  const at=(x,y)=>map.grid[y]?.[x]??'#';
  g.scale(px,px);g.imageSmoothingEnabled=true;g.fillStyle=sky;g.fillRect(0,0,W0,H0);
  const shaft=map.art==='mines';
  const cap=contours(map.grid,t=>t==='#'),ground=contours(map.grid,t=>t&&(shaft?!blocked(t):t!=='#'));
  const heat=contours(map.grid,t=>t==='~');
  const clip=shape=>{outline(g,shape,ROUND);g.clip()};
  function field(img,col,span,sx=0,sy=0,crop=0,ctx=g){
   if(!available(img))return;
   const s=img.naturalHeight;
   for(let y=0,j=0;y<H0;y+=span,j++)for(let x=0,i=0;x<W0;x+=span,i++){
    ctx.save();ctx.translate(x+(i%2)*span,y+(j%2)*span);ctx.scale(i%2?-1:1,j%2?-1:1);
    ctx.drawImage(img,col*s+sx,sy,crop||s,crop||s,0,0,span,span);ctx.restore();
   }
  }
  // Ground stones drawn at a finer grain than before, so the knight reads at the same scale as in the other villages.
  const grain=map.interior?792:map.id==='hub'?340:420;
  g.save();clip(cap);
  field(base,0,grain);g.fillStyle=map.interior||map.id==='hub'?'rgba(15,13,18,.74)':'rgba(15,13,18,.6)';g.fillRect(0,0,W0,H0);
  g.restore();
  if(shaft&&heat.length){
   g.save();outline(g,heat,34);g.clip();g.fillStyle='#18151b';g.fillRect(0,0,W0,H0);
   g.globalAlpha=.25;field(tiles,4,238);g.globalAlpha=1;
   g.fillStyle='rgba(14,11,16,.57)';g.fillRect(0,0,W0,H0);
   g.restore();
  }
  g.save();clip(ground);
  g.fillStyle=stone;g.fillRect(0,0,W0,H0);
  field(base,0,grain);
  if(map.art==='ash'&&(map.id==='cottage'||map.id?.startsWith('home_')))field(image('ash_cottage_room'),0,192);
  g.fillStyle=map.id==='hub'?'rgba(20,11,20,.11)':map.interior?'rgba(17,12,22,.18)':'rgba(17,12,22,.07)';
  g.fillRect(0,0,W0,H0);
  if(map.id==='hall'&&available(tiles))hallRunner(g,tiles);
  if(!map.interior)paving(g,map,W0,H0);
  outline(g,ground,ROUND);
  for(const [width,alpha] of [[37,.12],[17,.20],[6,.30]]){
   g.lineWidth=width;g.strokeStyle='rgba(16,12,16,'+alpha+')';g.stroke();
  }
  g.restore();
  if(!shaft&&heat.length){
   const pool=mk(W0,H0),layer=pool.getContext('2d');
   layer.fillStyle='#54271f';layer.fillRect(0,0,W0,H0);
   field(image('molten_basalt'),0,716,0,0,0,layer);
   layer.fillStyle='rgba(38,15,20,.17)';layer.fillRect(0,0,W0,H0);
   layer.globalCompositeOperation='destination-in';layer.filter='blur(6px)';
   shore(layer,heat);layer.fillStyle='#fff';layer.fill();
   g.drawImage(pool,0,0);
  }
  scenery(g,map);
  if(map.interior){
   roomWalls(g,map,W0,H0);
   if(map.id==='hall')hallSign(g,W0);
  }else walls(g,map,tiles,tile,cap,at);
  crossings(g,map,ground);
  return canvas;
 }
 function portrait(name){
  if(!ASHEN_ASSETS['portrait_'+name])return;
  const el=document.querySelector('#dlg .npcPortrait');
  if(!el)return;
  el.style.backgroundImage='url("'+path('portrait_'+name)+'")';
  el.style.backgroundSize='100% 100%';el.style.backgroundPosition='center';el.hidden=false;
 }
 function humanSprite(n){
  const row=heroDir(n.face??Math.PI/2),col=n.moving?[0,1,0,2][Math.floor(n.walk*3.4)%4]:0;
  shadow(n.x,n.y,14,4,.44);
  return draw('npc_'+n.ashenNpc,col+3*row,n.x,n.y,n.width??51);
 }
 const drawOld=drawNpc;
 drawNpc=function(n){
  if(!n.ashenNpc)return drawOld.apply(this,arguments);
  if(!humanSprite(n))return;
  if(Math.hypot(P.x-n.x,P.y-n.y)<132&&G.prompt?.npc!==n)
   label(n.name,n.x,n.y-68,'rgba(240,220,180,.92)',true);
  if(n.barkUntil>G.time&&!G.modal&&G.prompt?.npc!==n)label(n.bark,n.x,n.y-86,'#f1dfb7');
 };
 return{CELL,point,blocked,path,available,image,draw,icon,prop,time,prepare,background,portrait,rotationDeck};
})();
