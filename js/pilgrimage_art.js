/* Continuous P1 terrain clipped to the walkable plan, with built-up walls and
   contact shadows at the same feet position used by collision and sorting. */
const PILGRIMAGE_ART=(()=>{
 const CELL=96,images={};
 const solid=t=>t==='#'||t==='~';
 let residentMaterial=null;
 const specials=['ch7_mirror_rotate','ch7_great_bell','ch8_waystation_gate','ch9_timed_door','ch9_rune_gate','first_gate','ward_compass_needle','route_props','flame_cycles','flame_fixtures','scenery_motion','gate_motion','echo_ward_inlay','waystation_footprints'];
 const names=PILGRIMAGE_MAPS.flatMap(m=>[m.art+'_tiles',m.art+'_props',...['walk','attack','death'].map(a=>'boss_'+m.boss[0]+'_'+a)]);
 function load(name){
  const im=new Image();
  im.onload=()=>{
   const sc=G.scene;
   const terrain=['_tiles','_materials'].some(s=>name===sc?.map?.art+s);
   const groundDetail=name==='echo_ward_inlay'&&sc?.map?.n===6||name==='waystation_footprints'&&sc?.map?.n===8;
   if(images[name]===im&&(terrain||groundDetail))sc.bg=background(sc.map);
  };
  im.onerror=()=>{if(images[name]===im)delete images[name]};
  const version=name.endsWith('_materials')?'?v=20261202zb':name==='route_props'?'?v=20261202n':name==='echo_ward_inlay'?'?v=20261202m':
   /(?:_motion|^ch8_waystation_gate$)/.test(name)?'?v=20261202k':
   name.startsWith('flame_')?'?v=20261202j':/_(tiles|gate|props)$/.test(name)?'?v=20261202f':'';
  images[name]=im;im.src='assets/pilgrimage/'+name+'.webp'+version;
 }
 // only the current chapter's art loads, when its map is prepared (not all five chapters on the title screen)
 let shared=false;
 function prepare(map){
  if(!shared){shared=true;for(const name of specials)if(!images[name])load(name)}
  for(const name of [map.art+'_tiles',map.art+'_props',...['walk','attack','death'].map(a=>'boss_'+map.boss[0]+'_'+a)])if(!images[name])load(name);
  const name=map.art+'_materials';
  if(name===residentMaterial)return;
  if(residentMaterial)delete images[residentMaterial];
  residentMaterial=name;load(name);
 }
 const ready=name=>images[name]?.complete&&images[name].naturalWidth?images[name]:null;
 function sprite(name,frame,x,y,width,rows=1,row=0,flip=false){
  const im=ready(name);if(!im)return false;
  const cell=im.naturalHeight/rows;
  cx.save();cx.translate(x,y+width*6/cell);if(flip)cx.scale(-1,1);
  cx.imageSmoothingEnabled=true;
  cx.drawImage(im,frame*cell,row*cell,cell,cell,-width/2,-width,width,width);
  cx.restore();return true;
 }
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const sceneryLoops={
  'ch6_echo_props:1':[0,7],
  'ch6_echo_props:2':[1,7],
  'ch7_crypt_props:4':[2,5],
  'ch8_waystation_props:0':[3,8],
  'ch8_waystation_props:1':[4,5],
  'ch8_waystation_props:5':[5,7],
  'ch9_underroad_props:5':[6,9],
  'ch9_underroad_props:1':[7,7]
 };
 function drawLoop(name,row,rows,fps,x,y,width,flip=false){
  if(reduceMotion.matches)return false;
  const frame=Math.floor(G.time*fps+x*.037+y*.013)%12;
  return sprite(name,frame,x,y,width,rows,row,flip);
 }
 function scenerySprite(name,frame,x,y,width,flip){
  const loop=sceneryLoops[name+':'+frame];
  if(loop)return drawLoop('scenery_motion',loop[0],8,loop[1],x,y,width,flip);
  if(name==='ch10_gate_props'&&frame===7)return drawLoop('gate_motion',0,2,7,x,y,width,flip);
  return false;
 }
 function portalLight(name,frame,x,y,width,flip){
  if(name==='first_gate'&&frame===3)drawLoop('gate_motion',1,2,8,x,y,width,flip);
 }
 function compassFrame(){
  if(reduceMotion.matches)return 0;
  // Search briefly before settling onto the ward again.
  const poses=[0,0,0,1,2,1,0,7,6,7,0,0];
  return poses[Math.floor(G.time*7)%poses.length];
 }
 function mirrorFrame(orientation,turnedAt){
  const next=2*orientation,age=G.time-(turnedAt??-Infinity);
  if(reduceMotion.matches||age>=.24)return next;
  return (next+(age<.065?6:7))%8;
 }
 // Fixture slots are packed by tools/pack_pilgrimage_flames.py. Each wick is
 // placed in the original sheet's coordinates so it follows the existing prop.
 const fireFixtures={
  'ch6_echo_props:6':{slot:0,cell:176,wicks:[[89,86,0,69]]},
  'ch10_gate_props:5':{slot:1,cell:256,wicks:[[128,116,1,93]]},
  'ch8_waystation_props:6':{slot:2,cell:176,wicks:[[88,119,1,32,[76,87,100,120]]]},
  'ch8_waystation_props:7':{slot:3,cell:176,wicks:[[60,107,0,20],[119,107,0,19]]},
  'ch7_crypt_props:5':{slot:4,cell:176,wicks:[[46,96,1,24],[131,98,1,22]]},
  ch7_great_bell:{slot:5,cell:256,wicks:[[56,185,0,21],[199,185,0,20]]},
  first_gate:{slot:9,cell:256,wicks:[[45,171,0,27],[212,171,0,25]]},
  'ch7_crypt_props:2':{slot:13,cell:176,wicks:[[87,132,1,24,[76,106,99,133]]]}
 };
 const fireColors=['#72ded1','#ffae53'];
 function paintFixture(name,frame,x,y,width,flip=false){
  const states=fireFixtures[name],fixture=states??fireFixtures[name+':'+frame];
  if(!fixture||!ready('flame_cycles')||!ready('flame_fixtures'))return false;
  const {cell,wicks}=fixture,scale=width/cell;
  const slot=fixture.slot+(states?frame:0);
  sprite('flame_fixtures',slot%5,x,y+(6/cell-6/256)*width,width,3,Math.floor(slot/5),flip);
  const sx=v=>x+(v-cell/2)*scale*(flip?-1:1),sy=v=>y+(v+6-cell)*scale;
  for(const [wickX,wickY,color,height,pane] of wicks){
   const fx=sx(wickX),fy=sy(wickY),h=height*scale;
   const t=reduceMotion.matches?0:G.time+((x*.17+y*.11+wickX*.39)%41)/7;
   cx.save();
   if(pane){
    const [left,top,right,bottom]=pane;
    cx.beginPath();cx.rect(Math.min(sx(left),sx(right)),sy(top),(right-left)*scale,(bottom-top)*scale);
    cx.clip();cx.globalAlpha=.72;
   }
   sprite('flame_cycles',Math.floor(t*9)%6,fx,fy,h*128/106,2,color,flip);
   cx.restore();
   cx.save();cx.globalCompositeOperation='lighter';
   const pulse=.105+.025*Math.sin(t*9)+.018*Math.sin(t*17);
   glow(fx,fy-h*.32,h*(pane?1.45:1.65)+10,fireColors[color],pulse);
   cx.restore();
  }
  return true;
 }
 const stoneColors={
  6:['#4b4d56','#30313d'],7:['#535056','#303036'],8:['#595344','#3a362b'],
  9:['#4e5142','#2e342c'],10:['#655f52','#3c3a34']
 };
 const edges={
  abbey:{cap:'#151925',void:'#10131b',height:48,water:'#203e3d',trim:'#626475'},
  crypt:{cap:'#1b2027',void:'#11141a',height:59,water:'#24383e',trim:'#777260'},
  woods:{cap:'#25331d',void:'#151b13',height:27,water:'#405044',trim:'#766b51'},
  quarry:{cap:'#20251e',void:'#101411',height:62,water:'#181d1c',trim:'#5e6351'},
  temple:{cap:'#2d2826',void:'#18151a',height:64,water:'#333943',trim:'#a08252'}
 };
 const masonry={
  abbey:[46,34,52,38,61,33],
  crypt:[65,47,71,52,54],
  temple:[60,69,50,65]
 };
 // Stone interiors in the 320 px cap tile. Keep the samples inside a single
 // stone so carved figures, timber and grout stay out of the wall faces.
 const stoneSwatches={
  6:[[100,9,92,42],[130,75,66,91],[169,197,71,47],[104,270,97,42]],
  7:[[58,66,90,90],[174,63,84,47],[126,195,101,60]],
  8:[[143,58,69,49],[92,123,120,39],[23,195,91,45],[108,254,76,44]],
  9:[[57,67,66,68],[145,93,66,53],[169,226,104,53],[254,93,59,45]],
  10:[[145,43,105,46],[143,149,66,90],[46,137,47,101]]
 };
 function sampleStone(g,sheet,chapter,variant,x,y,width,height,alpha){
  if(!sheet)return;
  const swatches=stoneSwatches[chapter];
  const [sx,sy,w,h]=swatches[variant%swatches.length];
  const s=sheet.naturalHeight,ratio=s/320;
  const scale=Math.min(2.15,w/width,h/height),sw=width*scale,sh=height*scale;
  const left=sx+(w-sw)*((variant*37+13)%83)/82;
  const top=sy+(h-sh)*((variant*23+17)%61)/60;
  g.globalAlpha=alpha;
  g.drawImage(sheet,4*s+left*ratio,top*ratio,sw*ratio,sh*ratio,x,y,width,height);
  g.globalAlpha=1;
 }
 const bakedWidth=(map,material)=>Math.round(map.grid[0].length*CELL*
  (material&&GFX.dprCap>1?Math.min(1.25,4480/(map.grid[0].length*CELL)):1));
 function wallFace(g,sheet,map,x,y,width){
  const profile=edges[map.edge],base=y+CELL,top=base-profile.height,[lit,dark]=stoneColors[map.n];
  const courses=3,step=(profile.height-9)/courses;
  g.save();g.beginPath();g.rect(x,top-7,width,base-top+7);g.clip();
  g.fillStyle='#14151b';g.fillRect(x,top-7,width,base-top+7);
  // Vary the widths while aligning the courses across tile edges.
  const widths=masonry[map.edge];
  for(let row=0;row<courses;row++){
   const by=top+4+row*step;
   for(let bx=-44+row*22,brick=0;bx<x+width;brick++){
    const span=widths[(brick+row*2)%widths.length],left=bx+1,wide=span-2,high=step-2;
    bx+=span;
    if(bx<x)continue;
    const wobble=2+(brick*7+row*3)%6;
    g.save();g.beginPath();g.moveTo(left+3,by);g.lineTo(left+wide-4,by);
    g.lineTo(left+wide,by+3);g.lineTo(left+wide-1,by+high-2);
    g.lineTo(left+wide-wobble,by+high);g.lineTo(left+3,by+high);
    g.lineTo(left,by+high-3);g.lineTo(left,by+3);g.closePath();g.clip();
    const shade=g.createLinearGradient(left,by,left,by+high);
    shade.addColorStop(0,lit);shade.addColorStop(1,dark);
    g.fillStyle=shade;g.fillRect(left,by,wide,high);
    sampleStone(g,sheet,map.n,brick+row*11+Math.floor(y/CELL)*7,left,by,wide,high,.54);
    g.fillStyle='rgba(194,189,164,.15)';g.fillRect(left+3,by+1,wide-11-wobble,1.5);
    g.fillStyle='rgba(11,12,17,.36)';g.fillRect(left,by+high-3,wide,3);
    g.restore();
   }
  }
  // Break the coping into stones at the same scale as the façade.
  g.fillStyle=dark;g.fillRect(x,top-7,width,5);
  for(let left=x,i=0;left<x+width;i++){
   const span=Math.min(widths[(i+3)%widths.length],x+width-left);
   g.fillStyle=lit;g.fillRect(left,top-7+i%2,Math.max(0,span-1.5),5);
   g.fillStyle=profile.trim;g.fillRect(left,top-7+i%2,Math.max(0,span-2.5),map.edge==='temple'?2.2:1.2);
   left+=span;
  }
  g.fillStyle=dark;g.fillRect(x,top-2,width,6);
  g.fillStyle='#14161a';g.fillRect(x,top+3,width,3);
  g.fillStyle=dark;g.fillRect(x,base-9,width,7);
  g.fillStyle='rgba(8,9,14,.72)';g.fillRect(x,base-2,width,2);
  g.restore();
 }
 function quarryLedge(g,sheet,x,y,width){
  const [lit]=stoneColors[9],random=mulberry((x*43+y*37+9)|0);
  for(let left=x;left<x+width;){
   const w=Math.min(x+width-left,34+random()*42),rise=random()*10;
   const top=y-10+rise,depth=25+random()*19,base=top+depth,r=left+w;
   g.save();g.beginPath();g.moveTo(left,top+9);
   g.lineTo(left+w*.23,top+2);g.lineTo(left+w*.61,top);
   g.lineTo(r-3,top+6);g.lineTo(r-1,top+depth*.65);
   g.lineTo(left+w*.69,base-4);g.lineTo(left+w*.24,base);
   g.lineTo(left+3,top+depth*.71);g.closePath();g.clip();
   g.fillStyle=lit;g.fillRect(left,top,w,depth);
   sampleStone(g,sheet,9,Math.floor(random()*997),left,top,w,depth,.82);
   const shade=g.createLinearGradient(left,top,left+w*.12,base);
   shade.addColorStop(0,'rgba(17,18,18,.12)');
   shade.addColorStop(.63,'rgba(14,15,14,.33)');
   shade.addColorStop(1,'rgba(12,13,12,.79)');
   g.fillStyle=shade;g.fillRect(left,top,w,depth);
   g.fillStyle='rgba(11,12,11,.25)';g.beginPath();
   g.moveTo(left+w*.71,top+2);g.lineTo(r,top+5);g.lineTo(r,base);
   g.lineTo(left+w*.65,base);g.closePath();g.fill();
   g.restore();left+=w;
  }
 }
 function waystationWall(g,sheet,x,base,width,west){
  const top=base-46,r=mulberry(west?8134:5292),[lit,dark]=stoneColors[8];
  const grounding=g.createLinearGradient(x,base-5,x,base+15);
  grounding.addColorStop(0,'rgba(18,23,15,.47)');grounding.addColorStop(1,'rgba(18,23,15,0)');
  g.fillStyle=grounding;g.fillRect(x+4,base-5,width-8,20);
  for(let row=0;row<2;row++){
   // Stagger the joints and step the upper course down into each bank.
   const inset=row?36:8,start=x+(west?inset:0),end=x+width-(west?0:inset);
   let left=start;
   for(let i=0;left<end;i++){
    const span=Math.min(end-left,29+r()*36),h=17+r()*7,bottom=base-row*20-r()*3;
    if(span<5)break;
    const right=left+span-2,y=bottom-h,chip=3+r()*4;
    g.save();g.beginPath();g.moveTo(left+chip,y);g.lineTo(right-4,y+1);
    g.lineTo(right,y+5);g.lineTo(right-1,bottom-4);
    g.lineTo(right-5,bottom);g.lineTo(left+2,bottom-1);
    g.lineTo(left,bottom-5);g.lineTo(left,y+6);g.closePath();g.clip();
    const tone=g.createLinearGradient(left,y,left,bottom);
    tone.addColorStop(0,lit);tone.addColorStop(1,dark);
    g.fillStyle=tone;g.fillRect(left,y,span,h);
    sampleStone(g,sheet,8,i+row*7+(west?0:19),left,y,span,h,.66);
    const weathering=g.createLinearGradient(left,y,left+span,y+h);
    weathering.addColorStop(0,'rgba(32,37,27,0)');weathering.addColorStop(1,'rgba(26,31,23,.31)');
    g.fillStyle=weathering;g.fillRect(left,y,span,h);
    g.fillStyle='rgba(28,29,22,.37)';g.fillRect(left,bottom-4,span,4);
    g.fillStyle='rgba(150,145,109,.24)';g.fillRect(left+chip,y+1,right-left-chip,2);
    if((i+row)%3===1){
     g.fillStyle='rgba(86,103,44,.52)';g.fillRect(left+chip,y+2,Math.min(19,span*.36),3);
     g.fillRect(left+chip+3,y+5,8,3);
    }
    g.restore();left+=span;
   }
  }
  // The original timber arch overlaps these end stones and shares their base.
  const jamb=west?x+width-21:x;
  g.fillStyle='rgba(29,35,22,.27)';g.fillRect(jamb,top+14,21,32);
 }
 const inlayCenters={
  6:[.50,.50],7:[.496,.515],8:[.518,.476],9:[.50,.50],10:[.544,.545]
 };
 function floorInlays(map){
  const forward=([x,y])=>[x,y+(map.n===6?20:36)/CELL];
  const objectives=map.landmark.map(forward);
  switch(map.n){
   case 6:return [map.arena,[18,22],...objectives];
   case 7:return [map.arena,forward(map.trial),...objectives];
   case 8:return [map.arena,map.trial,forward(map.event)];
   case 9:return [map.arena,forward(map.landmark[0]),forward(map.landmark[2])];
   case 10:return [map.arena,[18,26],forward(map.event),...objectives];
  }
 }
 // Trace the actual collision grid as connected contours. Right turns stay
 // on the same island when two solid cells touch only at one corner.
 function contours(grid,match){
  const limits=grid[0].length+1,links=new Map(),edges=[];
  const key=(x,y)=>y*limits+x;
  function add(x,y,ex,ey,dir){
   const start=key(x,y),edge={start,end:key(ex,ey),x,y,dir};
   if(!links.has(start))links.set(start,[]);
   links.get(start).push(edge);edges.push(edge);
  }
  const at=(x,y)=>grid[y]?.[x];
  for(let y=0;y<grid.length;y++)for(let x=0;x<grid[0].length;x++){
   if(!match(at(x,y)))continue;
   if(!match(at(x,y-1)))add(x,y,x+1,y,0);
   if(!match(at(x+1,y)))add(x+1,y,x+1,y+1,1);
   if(!match(at(x,y+1)))add(x+1,y+1,x,y+1,2);
   if(!match(at(x-1,y)))add(x,y+1,x,y,3);
  }
  const visited=new Set(),loops=[];
  for(const first of edges){
   if(visited.has(first))continue;
   const path=[];
   let edge=first;
   while(edge&&!visited.has(edge)){
    visited.add(edge);path.push(edge);
    if(edge.end===first.start)break;
    const candidates=links.get(edge.end)??[];
    const preference=[1,0,3,2].map(turn=>(edge.dir+turn)%4);
    edge=preference.map(dir=>candidates.find(e=>e.dir===dir&&!visited.has(e))).find(Boolean);
   }
   const corners=path.filter((e,i)=>path[(i+path.length-1)%path.length].dir!==e.dir);
   if(corners.length)loops.push(corners);
  }
  return loops;
 }
 function outline(g,loops,r){
  const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
  g.beginPath();
  for(const loop of loops){
   loop.forEach((point,i)=>{
    const x=point.x*CELL,y=point.y*CELL,[px,py]=dirs[loop[(i+loop.length-1)%loop.length].dir],[nx,ny]=dirs[point.dir];
    if(i===0)g.moveTo(x-px*r,y-py*r);else g.lineTo(x-px*r,y-py*r);
    g.quadraticCurveTo(x,y,x+nx*r,y+ny*r);
   });
   g.closePath();
  }
 }
 function quarryBridge(g,sheet,x,y,width,length){
  const end=y+length,random=mulberry(9181),deckX=x+6,deckW=width-12;
  // Sample the wood from inside the source tile, leaving its baked stone
  // frame behind. Lay individual planks across one continuous deck.
  const sourceRows=[26,77,135,190,249];
  g.fillStyle='#26201d';g.fillRect(deckX,y,deckW,length);
  for(let top=y,i=0;top<end;i++){
   const plank=Math.min(end-top,15+random()*4),row=sourceRows[(i*3+Math.floor(i/3))%sourceRows.length];
   if(sheet){
    const s=sheet.naturalHeight,mirror=i%3===2;
    g.save();g.translate(deckX+(mirror?deckW:0),top);if(mirror)g.scale(-1,1);
    g.drawImage(sheet,2*s+s*.156,s*row/320,s*.688,s*.131,0,0,deckW,plank-1);
    g.restore();
   }else{
    g.fillStyle=i%2?'#685041':'#614639';g.fillRect(deckX,top,deckW,plank-1);
   }
   top+=plank;
  }
  for(const side of [x+4,x+width-10]){
   g.fillStyle='#271d15';g.fillRect(side,y,6,length);
   g.fillStyle='#735746';g.fillRect(side+1,y,2,length);
   for(let top=y+12;top<end-5;top+=48){
    g.fillStyle='#473a31';g.fillRect(side-1,top,8,5);
    g.fillStyle='#9b8572';g.fillRect(side+2,top+1,2,2);
   }
  }
  if(sheet){
   const steps=Math.ceil(width/36),span=(width-6)/steps;
   for(const edge of [y-5,end-6])for(let i=0;i<steps;i++)
    sampleStone(g,sheet,9,i,x+3+i*span,edge,span-1.5,12,.91);
  }
  g.fillStyle='rgba(14,13,17,.44)';g.fillRect(x+4,y+7,CELL-8,2);
 }
 function relayLanding(g,sheet,x,y){
  const slope=g.createLinearGradient(x,y,x,y+CELL);
  slope.addColorStop(0,'rgba(102,85,63,.28)');slope.addColorStop(1,'rgba(102,85,63,0)');
  g.fillStyle=slope;g.fillRect(x+8,y,CELL-16,55);
  for(let i=0;i<3;i++)sampleStone(g,sheet,9,i+7,x+7+i*27,y+1,25,10,.61);
 }
 function quarryTrails(g,map){
  g.save();g.lineCap=g.lineJoin='round';
  for(const [x,y] of map.places){
   const wx=(x+.5)*CELL,wy=(y+.5)*CELL,r=190;
   const patch=g.createRadialGradient(wx,wy,0,wx,wy,r);
   patch.addColorStop(0,'rgba(138,112,77,.16)');
   patch.addColorStop(1,'rgba(120,100,64,0)');
   g.fillStyle=patch;g.fillRect(wx-r,wy-r,2*r,2*r);
  }
  for(const [width,points] of map.trails){
   g.beginPath();g.moveTo((points[0][0]+.5)*CELL,(points[0][1]+.5)*CELL);
   for(let i=1;i<points.length-1;i++){
    const [x,y]=points[i],[nx,ny]=points[i+1];
    g.quadraticCurveTo((x+.5)*CELL,(y+.5)*CELL,((x+nx)/2+.5)*CELL,((y+ny)/2+.5)*CELL);
   }
   const [x,y]=points.at(-1);g.lineTo((x+.5)*CELL,(y+.5)*CELL);
   const spread=width*CELL;
   g.filter='blur(13px)';
   g.strokeStyle='rgba(64,48,35,.30)';
   g.lineWidth=spread*1.44;g.stroke();
   g.strokeStyle='rgba(151,117,79,.24)';
   g.lineWidth=spread*.78;g.stroke();
  }
  g.restore();
 }
 function background(map){
  prepare(map);
  const sheet=ready(map.art+'_tiles'),size=sheet?.naturalHeight,material=ready(map.art+'_materials');
  const h=map.grid.length,w=map.grid[0].length,worldW=w*CELL,worldH=h*CELL;
  const bw=bakedWidth(map,material),density=bw/worldW;
  const c=mk(bw,Math.round(worldH*density)),g=c.getContext('2d'),profile=edges[map.edge];
  g.scale(density,density);
  const at=(x,y)=>map.grid[y]?.[x]??'#';
  const woods=map.edge==='woods',outdoors=woods||map.edge==='quarry';
  const capShape=contours(map.grid,t=>t==='#'),poolShape=contours(map.grid,t=>t==='~'),
   floorShape=contours(map.grid,t=>!!t&&!solid(t));
  const radius=outdoors?26:map.edge==='abbey'?11:7;
  const clip=(shape,rounding=radius)=>{outline(g,shape,rounding);g.clip()};
  const paint=color=>{g.fillStyle=color;g.fillRect(0,0,worldW,worldH)};
  function field(index,span){
   if(!material)return;
   if(woods)span*=.93; // Match the cobble scale after the overlap was trimmed.
   const s=material.naturalHeight;
   for(let j=0;j*span<worldH;j++)for(let i=0;i*span<worldW;i++){
    const fx=woods?0:i%2,fy=woods?0:j%2;
    g.save();g.translate((i+fx)*span,(j+fy)*span);g.scale(fx?-1:1,fy?-1:1);
    g.drawImage(material,index*s,0,s,s,0,0,span,span);g.restore();
   }
  }
  function accent(tile,x,y,width,opacity,anchorX=.5,anchorY=.5){
   if(!sheet)return;
   g.globalAlpha=opacity;g.drawImage(sheet,tile*size,0,size,size,x-width*anchorX,y-width*anchorY,width,width);g.globalAlpha=1;
  }
  // The cap fades continuously into the terrain beyond the visible wall.
  paint(profile.void);
  g.save();clip(capShape);paint(profile.cap);
  field(outdoors?0:1,woods?1584:map.edge==='quarry'?1730:1752);
  paint(map.edge==='woods'?'rgba(25,45,16,.45)':map.edge==='quarry'?'rgba(26,23,19,.49)':'rgba(20,19,23,.31)');
  const mask=mk(w,h),m=mask.getContext('2d'),pixels=m.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   let nearest=4.5;
   for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++)
    if(!solid(at(i+dx,j+dy)))nearest=Math.min(nearest,Math.hypot(dx,dy));
   const p=(j*w+i)*4;
   pixels.data[p]=10;pixels.data[p+1]=map.edge==='woods'?23:12;pixels.data[p+2]=map.edge==='woods'?10:17;
   pixels.data[p+3]=Math.round(Math.min(.90,.06+Math.max(0,nearest-1)*.255)*255);
  }
  m.putImageData(pixels,0,0);g.imageSmoothingEnabled=true;g.drawImage(mask,0,0,worldW,worldH);
  g.restore();

  g.save();clip(poolShape,outdoors?radius:24);paint(profile.water);field(0,1680);
  paint(map.edge==='quarry'?'rgba(9,12,12,.90)':map.edge==='crypt'?'rgba(19,39,45,.75)':'rgba(27,52,44,.68)');
  const splash=mulberry(map.n*193);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(at(i,j)==='~'){
   for(let k=0;k<4;k++){
    const px=(i+splash())*CELL,py=(j+splash())*CELL;
    g.fillStyle=map.edge==='quarry'?'rgba(121,126,102,.11)':'rgba(146,178,183,.15)';
    g.fillRect(px,py,7+splash()*23,1.25);
   }
  }
  if(woods){
   outline(g,poolShape,radius);
   g.lineWidth=24;g.strokeStyle='rgba(96,128,96,.16)';g.stroke();
   g.lineWidth=8;g.strokeStyle='rgba(134,160,125,.13)';g.stroke();
  }else if(map.edge==='quarry'){
   const shelf=(i,j)=>at(i,j)==='~'&&!solid(at(i,j-1));
   for(let j=0;j<h;j++)for(let i=0;i<w;){
    if(!shelf(i,j)){i++;continue}
    const start=i;
    while(i<w&&shelf(i,j))i++;
    quarryLedge(g,sheet,start*CELL,j*CELL,(i-start)*CELL);
   }
  }
  g.restore();

  g.save();clip(floorShape);paint(map.base);
  field(0,map.edge==='woods'?1540:1730);
  paint(map.edge==='woods'?'rgba(40,36,18,.06)':'rgba(10,14,24,.13)');
  if(map.trails)quarryTrails(g,map);
  const tracks=map.footprints&&ready('waystation_footprints');
  if(tracks){
   g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.63;
   for(const [x,y,angle] of map.footprints){
    g.save();g.translate((x+.5)*CELL,(y+.5)*CELL);g.rotate(angle);
    g.drawImage(tracks,-38,-38,76,76);
    g.restore();
   }
   g.restore();
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const t=at(i,j);if(solid(t))continue;
   const x=i*CELL,y=j*CELL,xc=x+CELL/2,yc=y+CELL/2;
   if(t==='+'&&!outdoors){
    const glow=g.createRadialGradient(xc,yc,3,xc,yc,68);
    glow.addColorStop(0,'rgba(155,133,91,.13)');
    glow.addColorStop(1,'rgba(22,20,20,0)');g.fillStyle=glow;g.fillRect(xc-86,yc-86,172,172);
   }
   if(t==='='&&map.edge!=='quarry'){
    g.fillStyle='#4a4536';g.fillRect(x,y,CELL,CELL);
    accent(0,xc,yc,CELL,.92);
    const vertical=at(i,j-1)==='='||at(i,j+1)==='=';
    g.fillStyle='rgba(14,15,12,.6)';
    if(vertical){g.fillRect(x,y,5,CELL);g.fillRect(x+CELL-5,y,5,CELL)}
    else{g.fillRect(x,y,CELL,5);g.fillRect(x,y+CELL-5,CELL,5)}
   }
  }
  const engraving=map.n===6&&ready('echo_ward_inlay');
  for(const [x,y] of floorInlays(map)){
   const wx=(x+.5)*CELL,wy=(y+.5)*CELL;
   if(engraving){
    g.drawImage(engraving,wx-53,wy-53,106,106);
   }else{
    const opacity=map.n===6||map.n===9?.52:map.n===8?.74:.88;
    accent(map.n===6?2:1,wx,wy,113,opacity,...inlayCenters[map.n]);
   }
  }
  if(map.edge==='quarry'){
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    if(at(i,j)==='T')relayLanding(g,sheet,i*CELL,j*CELL);
    if(at(i,j)!=='='||at(i,j-1)==='='||at(i-1,j)==='=')continue;
    let end=j+1,right=i+1;
    while(at(i,end)==='=')end++;
    while(at(right,j)==='=')right++;
    quarryBridge(g,sheet,i*CELL,j*CELL,(right-i)*CELL,(end-j)*CELL);
   }
  }
  if(map.carpet)accent(1,(map.carpet[0]+.5)*CELL,(map.carpet[1]+.5)*CELL,178,.85);
  // Layer narrow contact shadows inside the same continuous outline.
  outline(g,floorShape,radius);
  for(const [width,alpha] of [[60,.09],[38,.13],[22,.17],[9,.24]]){
   g.lineWidth=width;g.lineJoin='round';
   g.strokeStyle=map.edge==='woods'?'rgba(23,37,16,'+alpha+')':'rgba(7,10,15,'+alpha+')';
   g.stroke();
  }
  g.restore();

  if(map.edge==='woods'){
   for(let i=7;i<=13;){
    if(at(i,8)!=='#'||solid(at(i,9))){i++;continue}
    const start=i;
    while(i<=13&&at(i,8)==='#'&&!solid(at(i,9)))i++;
    waystationWall(g,sheet,start*CELL,9*CELL,(i-start)*CELL,i<=10);
   }
   return c;
  }
  const hasFace=(i,j)=>at(i,j)==='#'&&!solid(at(i,j+1));
  g.save();clip(capShape);
  for(let j=0;j<h;j++)for(let i=0;i<w;){
   if(!hasFace(i,j)){i++;continue}
   const start=i;
   while(i<w&&hasFace(i,j))i++;
   if(map.edge==='quarry')quarryLedge(g,sheet,start*CELL,(j+1)*CELL-31,(i-start)*CELL);
   else wallFace(g,sheet,map,start*CELL,j*CELL,(i-start)*CELL);
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   if(at(i,j)!=='#')continue;
   for(const dir of [-1,1]){
    if(solid(at(i+dir,j)))continue;
    const edge=(i+(dir===1?1:0))*CELL,y=j*CELL,depth=map.edge==='woods'?34:18,inside=edge-dir*depth;
    const bevel=g.createLinearGradient(edge,y,inside,y);
    bevel.addColorStop(0,map.edge==='woods'?'rgba(13,24,11,.58)':'rgba(4,5,10,.68)');
    bevel.addColorStop(1,'rgba(8,9,13,0)');g.fillStyle=bevel;g.fillRect(Math.min(edge,inside),y,depth,CELL);
   }
  }
  g.restore();
  return c;
 }
 function woodland(sc){
  const {map}=sc,grid=map.grid,r=mulberry(8763);
  const at=(x,y)=>grid[y]?.[x]??'#';
  const sites=[map.entry,map.exit,[10,8.5],map.arena,map.trial,map.relic,map.event,
   ...map.landmark,...map.scenery,...map.accents,...map.waves.flat().map(([,x,y])=>[x,y])];
  function tree(tx,ty,live){
   const x=(tx+.5)*CELL,y=(ty+.5)*CELL,pine=r()>.51,variant=Math.floor(r()*(pine?3:2)),width=96+r()*56;
   if(live){
    sites.push([tx,ty]);
    sc.circles.push({x,y:y-6,r:width*.10});
   }
   sc.props.push({y,draw(){
    if(!inView(x,y,width*1.6))return;
    if(!UPDATE_ART.has(pine?'tw_pines':'tw_oaks'))return;
    shadow(x,y-2,width*.34,width*.10,.36);
    UPDATE_ART.draw(pine?'tw_pines':'tw_oaks',variant,0,x,y,width,cx,tx%2<1);
   }});
  }
  for(let j=0;j<grid.length;j++)for(let i=0;i<grid[0].length;i++){
   if(at(i,j)!=='#'||r()>.44||j===8&&i>=7&&i<=13)continue;
   if([at(i-1,j),at(i+1,j),at(i,j-1),at(i,j+1)].some(t=>!solid(t))){
    tree(i+(r()-.5)*.32,j+(r()-.5)*.34,false);
   }
  }
  for(const [gx,gy] of map.groves)for(let k=0;k<5;k++){
   const tx=gx+(r()-.5)*2.7,ty=gy+(r()-.5)*2.2;
   if(at(Math.round(tx),Math.round(ty))!=='.'||sites.some(([sx,sy])=>Math.hypot(tx-sx,ty-sy)<.72))continue;
   tree(tx,ty,true);
  }
 }
 function gate(sc,name,state,x,base){
  const waystation=name==='ch8_waystation_gate',width=waystation?144:130;
  function sill(){
   if(!inView(x,base,115))return;
   const [,dark]=stoneColors[sc.map.n],half=CELL/2;
   const terrain=ready(sc.map.art+'_tiles');
   // The step touches both jambs and runs along the front of the wall.
   shadow(x,base+2,half+9,8,.42);
   if(waystation)return; // The native gate already includes stone feet.
   cx.fillStyle=dark;cx.fillRect(x-half,base-7,CELL,10);
   for(let i=0;i<3;i++)sampleStone(cx,terrain,sc.map.n,i,x-half+i*32,base-7,31,8,.76);
   cx.fillStyle='rgba(15,16,20,.37)';cx.fillRect(x-half,base-1,CELL,4);
  }
  sc.props.push({y:base-CELL,draw:sill});
  sc.props.push({y:base,draw(){
   if(!inView(x,base,width))return;
   const target=state.open?(waystation||name==='ch9_rune_gate'?1:3):0;
   const age=G.time-(state.changedAt??-Infinity);
   let frame=target;
   if(name==='ch9_timed_door'&&!reduceMotion.matches&&age<.32){
    const step=Math.floor(Math.max(0,age)*3/.32);
    frame=state.open?step:3-step;
   }
   const painted=paintFixture(name,frame,x,base,width)||sprite(name,frame,x,base,width)||
    (waystation&&artCell(GAME_ART.dungeon_gate,state.open?3:0,0,96,112,x,base,1.33));
   if(painted)portalLight(name,frame,x,base,width);
   if(waystation&&ready(name)&&!reduceMotion.matches){
    const lx=x-width*.36,ly=base-width*.42,t=G.time;
    cx.save();cx.beginPath();cx.rect(lx-4,ly-5,8,7);cx.clip();cx.globalAlpha=.78;
    sprite('flame_cycles',Math.floor(t*9)%6,lx,ly+1,8,2,1);
    cx.restore();
    cx.save();cx.globalCompositeOperation='lighter';
    glow(lx,ly,22,fireColors[1],.08+Math.sin(t*12)*.024);
    cx.restore();
   }
   if(!painted&&!state.open){
    cx.fillStyle=stoneColors[sc.map.n][1];cx.fillRect(x-40,base-77,80,75);
    cx.fillStyle='#1d1c24';cx.fillRect(x-27,base-60,54,58);
   }
  }});
 }
 function prop(sc,name,frame,x,y,width,foot=0,light=false,flip=false){
  if(foot){
   const depth=name==='route_props'?Math.round(foot*.44):14;
   sc.walls.push({x:x-foot/2,y:y-depth+2,w:foot,h:depth});
  }
  sc.props.push({y,draw(){
   if(!inView(x,y,width))return;
   const cell=typeof frame==='function'?frame():frame;
   if(name==='route_props')shadow(x,y-2,width*.31,width*.052,.22);
   else if(name==='ch6_echo_props'&&cell<=1){
    shadow(x,y-2,width*.32,7,.27);
    shadow(x,y-2,width*.24,3.5,.49);
   }
   else shadow(x,y+2,Math.max(10,width*.27),Math.max(4,width*.055),.41);
   const fires=paintFixture(name,cell,x,y,width,flip);
   if(fires||scenerySprite(name,cell,x,y,width,flip)||sprite(name,cell,x,y,width,1,0,flip)){
    portalLight(name,cell,x,y,width,flip);
   }else{
    cx.fillStyle='#37383c';cx.fillRect(x-width*.17,y-width*.35,width*.34,width*.35);
    cx.fillStyle=sc.map.color;cx.fillRect(x-3,y-width*.27,6,6);
   }
   if(light&&!fires){const alpha=typeof light==='function'?light():.2;if(alpha){
    cx.globalCompositeOperation='lighter';glow(x,y-width*.32,width*.96,sc.map.color,alpha);
    cx.globalCompositeOperation='source-over';
   }}
  }});
 }
 function boss(e){
  const map=PILGRIMAGE_MAPS[e.pilgrimage-6],asset='boss_'+map.boss[0],width=map.boss[6];
  const striking=e.state==='pWind'||e.state==='pStrike'||e.state==='pRecover';
  const dir=heroDir(e.face),row=({'sweep':0,'slam':1,'ring':1,'volley':1,'charge':1})[e.move]??0;
  const frame=e.state==='pWind'?(e.t>e.windTotal*.5?0:1):e.state==='pStrike'?2:3;
  shadow(e.x,e.y+2,e.r*1.09,e.r*.24,.53);
  cx.save();if(e.state==='spawn')cx.globalAlpha=clamp(1-e.t/1.4,.18,1);
  if(e.flash>0)cx.filter='brightness(1.35)';
  const ok=striking?sprite(asset+'_attack',frame,e.x,e.y,width,2,row,dir===2):
   sprite(asset+'_walk',e.moving?Math.floor(e.anim*7)%3:0,e.x,e.y,width,4,dir);
  if(!ok)human(e.x,e.y,{face:e.face,walk:e.anim*7,moving:e.moving,scale:1.8,coat:map.color});
  cx.restore();
 }
 function fallen(sc,x,y){
  const n=sc.map.n,w=sc.map.boss[6],start=G.time,asset='boss_'+sc.map.boss[0]+'_death';
  sc.props.push({y,draw:()=>{
   const age=G.time-start;
   if(age>=1.22||G.scene?.map?.n!==n)return;
   sprite(asset,Math.min(5,Math.floor(age*6)),x,y,w);
  }});
 }
 // Use the display's native buffer for these maps on the higher quality presets.
 const drawScene=render;render=function(){
  const sc=G.scene;
  if(sc?.type!=='pilgrimage')return drawScene.apply(this,arguments);
  const width=bakedWidth(sc.map,ready(sc.map.art+'_materials'));
  if(sc.bg.width!==width)sc.bg=background(sc.map);
  if(GFX.dprCap===1)return drawScene.apply(this,arguments);
  const previous=PXU;
  const pixelRatio=Math.min(DPR,Math.sqrt(3200000/(W*H)));
  PXU=Math.min(previous,1/(S*pixelRatio));
  try{return drawScene.apply(this,arguments)}finally{PXU=previous}
 };
 return{CELL,solid,background,prepare,prop,gate,woodland,boss,fallen,sprite,compassFrame,mirrorFrame,contours,outline};
})();
