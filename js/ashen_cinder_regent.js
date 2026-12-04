/* The Forge Cathedral and Grand Arena use the same two-phase Regent fight. */
(()=>{
 const TYPE='cinder_regent',A=ASHENHOLD;
 const gates=[{at:.5}],transitionTime=1.05,exposureTime=13;
 const body={cellWidth:320,cellHeight:320,anchorX:160,anchorY:308,scale:.88};
 const chainBody={...body,cellWidth:448,anchorX:224};
 const fx={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 const load=(name,version='20261204cr1')=>BOSS_ANIMATION.load('assets/ashenhold/cinder_regent_'+name+'.webp?v='+version);
 const art={
  moves:[load('chained'),load('released')],cast:[load('cast_chained'),load('cast_released')],
  lifecycle:load('lifecycle'),effects:load('effects'),
  chainMoves:['chain_sweep','chain_cleave'].map(name=>load(name,'20261204chain')),
  links:load('chain_links','20261204chain')
 };
 /* Feet pivots: the generated poses don't all stand on the same spot inside their cells, so each cell is
    measured once (mid-point of the lowest opaque rows) and drawn from its own feet. Without this the Regent
    slid up to 20px sideways on every step and popped when a chain attack began. */
 const feet=new Map();
 function measure(sheet,cellWidth,cellHeight){
  if(feet.has(sheet))return feet.get(sheet);
  if(!sheet.naturalWidth)return null;
  let table=null;
  try{
   const canvas=document.createElement('canvas');canvas.width=sheet.naturalWidth;canvas.height=sheet.naturalHeight;
   const g=canvas.getContext('2d',{willReadFrequently:true});g.drawImage(sheet,0,0);
   const data=g.getImageData(0,0,canvas.width,canvas.height).data,cols=Math.floor(canvas.width/cellWidth),rows=Math.floor(canvas.height/cellHeight);
   const solid=(x,y)=>data[(y*canvas.width+x)*4+3]>40;
   table=[];
   for(let row=0;row<rows;row++){
    table[row]=[];
    for(let column=0;column<cols;column++){
     const x0=column*cellWidth,y0=row*cellHeight;let bottom=-1;
     for(let y=cellHeight-1;y>=0&&bottom<0;y--)for(let x=0;x<cellWidth;x+=2)if(solid(x0+x,y0+y)){bottom=y;break}
     let left=cellWidth,right=-1;
     for(let y=Math.max(0,bottom-10);y<=bottom;y++)for(let x=0;x<cellWidth;x++)if(solid(x0+x,y0+y)){left=Math.min(left,x);right=Math.max(right,x)}
     table[row][column]=right<0?null:(left+right)/2;
    }
   }
  }catch(error){table=null}
  feet.set(sheet,table);
  return table;
 }
 // how far (in world pixels) a cell's feet sit from the frame's default anchor
 function footShift(sheet,frame){
  const foot=measure(sheet,frame.cellWidth,frame.cellHeight)?.[frame.row]?.[frame.column];
  return foot==null?0:(foot-frame.anchorX)*frame.scale;
 }
 function drawCell(sheet,frame,x,y){
  const shift=footShift(sheet,frame);
  return BOSS_ANIMATION.draw(sheet,{...frame,anchorX:frame.anchorX+shift/frame.scale},x,y);
 }
 // facing that doesn't flicker between two rows when the knight stands on a diagonal
 function facingRow(angle,previous){
  const c=Math.cos(angle),s=Math.sin(angle);
  if(previous===1&&c<0&&-c>Math.abs(s)*.72||previous===2&&c>0&&c>Math.abs(s)*.72)return previous;
  if(previous===0&&s>0&&s>Math.abs(c)*.72||previous===3&&s<0&&-s>Math.abs(c)*.72)return previous;
  return heroDir(angle);
 }
 const STRIDE=24;   // world pixels per footfall
 const sequences=[['sweep','volley','rush'],['cleave','furnace','rush']];
 const chainDirections=[-1,-1,1,-1];
 const castingHands=[[-37,-107],[-81,-102],[84,-102],[51,-129]];
 const attacks={
  sweep:{wind:.54,active:.39,recover:.47,range:110,arc:.68,damage:1},
  cleave:{wind:.47,active:.57,recover:.40,range:142,arc:.88,damage:1.17,returnSwing:true},
  rush:{wind:.54,active:.41,recover:.67,range:160},
  volley:{wind:.72,active:.24,recover:.58,range:285,shots:3},
  furnace:{wind:.63,active:.36,recover:.61,range:320,shots:5}
 };
 const isRegent=e=>e?.type===TYPE&&(e.ashenFoe||e.arenaFoe);
 const round=e=>e.regent??={mode:'entrance',time:1.35,total:1.35,move:0,angle:e.face,vents:[],until:0};
 const phase=e=>e.phaseSequence?.index??0;
 const progress=r=>clamp(1-r.time/r.total,0,1);
 const timeFrame=r=>Math.min(3,Math.floor(progress(r)*4));
 const alive=e=>!e.dead&&enemies.includes(e);
 const currentAttack=e=>sequences[phase(e)][round(e).move%sequences[phase(e)].length];
 function enter(r,mode,time){
  Object.assign(r,{mode,time,total:time});
 }
 function effect(row,column,x,y,scale,angle=0){
  cx.save();cx.translate(x,y);cx.rotate(angle);
  BOSS_ANIMATION.draw(art.effects,{...fx,row,column,scale},0,0);
  cx.restore();
 }
 function play(sc,y,duration,draw){
  const start=G.time,item={y,draw(){
   const progress=clamp((G.time-start)/duration,0,1);
   if(progress===1){sc.props=sc.props.filter(prop=>prop!==item);return;}
   draw(Math.floor(progress*4),progress);
  }};
  sc.props.push(item);
 }
 function ventTime(e){
  return e.arenaFoe?round(e).until:G.scene.enc.until??0;
 }
 function expose(e){
  if(e.arenaFoe)round(e).until=G.time+exposureTime;
  else G.scene.enc.until=G.time+exposureTime;
 }
 function arenaVent(e,index){
  const r=round(e);
  if(r.vents.includes(index)){banner('Vent redirected','Redirect the other vent to expose the core.',1.7);return;}
  r.vents.push(index);
  if(r.vents.length===2){
   r.vents=[];expose(e);sfx('door');
   banner('The core is exposed','Strike while the Regent’s core is open.',1.8);return;
  }
  sfx('blip');banner('Vent redirected','Redirect the other vent to expose the core.',1.7);
 }
 function attachArenaVents(sc,e){
  if(sc.regentVents?.enemy===e)return;
  const vents=[[408,553,'West arena vent'],[832,553,'East arena vent']];
  const item={y:-32,enemy:e,draw(){
   if(!alive(e)){sc.props=sc.props.filter(prop=>prop!==item);return;}
   for(const [x,y] of vents)ASHEN_ART.draw('cathedral_forge_props',0,x,y,58);
  }};
  sc.regentVents=item;sc.props.push(item);
  for(const [index,[x,y,name]] of vents.entries()){
   sc.inter.push({x,y,range:67,label:'Redirect',name,regentVent:e.id,fn:()=>{if(alive(e))arenaVent(e,index);}});
  }
 }
 function chainSwing(attack,t,side){
  const returning=!!attack.returnSwing&&t>=.5,turn=attack.returnSwing?t*2-Number(returning):t;
  const lash=clamp((turn-.12)/.78,0,1),direction=returning?-side:side;
  return {
   index:Number(returning),direction,
   angle:lerp(-attack.arc,attack.arc,lash)*direction,
   reach:attack.range*lerp(.76,1,Math.sin(Math.PI*turn)),
   height:18+24*Math.sin(Math.PI*turn),live:turn>=.12&&turn<=.90
  };
 }
 function hitWithChain(e,r,attack,dt){
  const end=progress(r),start=clamp(1-(r.time+dt)/r.total,0,1);
  const slices=Math.max(1,Math.ceil((end-start)/.045));
  const d=dist(e,P),bearing=angDiff(Math.atan2(P.y-e.y,P.x-e.x),r.angle);
  const side=chainDirections[r.attackRow??heroDir(r.angle)];
  for(let i=0;i<=slices;i++){
   const swing=chainSwing(attack,lerp(start,end,i/slices),side),bit=1<<swing.index;
   if(!swing.live)continue;
   if(!(r.chainSound&bit)){
    r.chainSound|=bit;sfx('swing');
   }
   if((r.chainHit&bit)||d>swing.reach+P.r||Math.abs(angDiff(bearing,swing.angle))>Math.atan2(P.r+10,d))continue;
   r.chainHit|=bit;
   hitTarget(e,P,e.dmg*attack.damage);
   shake(attack.returnSwing?5:3);
  }
 }
 function cast(e,count){
  const r=round(e),heavy=count===5,speed=heavy?318:260;
  const x=e.x+Math.cos(r.angle)*36,y=e.y+Math.sin(r.angle)*25-15;
  const [hx,hy]=castingHands[r.attackRow??heroDir(r.angle)],handX=e.x+hx,handY=e.y+hy;
  play(G.scene,y,.3,column=>effect(2,column,handX,handY,heavy?.31:.24));
  for(let i=0;i<count;i++){
   const angle=r.angle+(i-(count-1)/2)*(heavy?.21:.28);
   projs.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r:heavy?10:8,
    life:2.45,dmg:e.dmg*(heavy?.68:.74),kind:'regent-ember',from:'e',sourceType:TYPE,
    col:'#fba24e',born:G.time,heavy,handDX:handX-x,handDY:handY-y});
  }
  sfx('orb');
 }
 function active(e,id){
  const r=round(e);
  r.hit=false;r.chainSound=0;r.chainHit=0;
  if(id==='rush'){sfx('dash');return;}
  if(attacks[id].shots)cast(e,attacks[id].shots);
 }
 // distance-driven gait: one footfall per STRIDE of ground covered, with a puff of ash where the foot lands
 function stride(e,r,x,y,running){
  const moved=Math.hypot(e.x-x,e.y-y);
  if(!moved)return;
  const before=Math.floor((r.stride??0)/STRIDE);
  r.stride=(r.stride??0)+moved;r.walkedAt=G.time;
  if(Math.floor(r.stride/STRIDE)===before)return;
  const side=Math.floor(r.stride/STRIDE)%2?1:-1,n=Math.cos(e.face+Math.PI/2)*side*13,m=Math.sin(e.face+Math.PI/2)*side*7;
  for(let i=0;i<(running?4:2);i++)part(e.x+n+rnd(-6,6),e.y+m+rnd(-2,3),
   {vx:rnd(-30,30)-Math.cos(e.face)*(running?60:15),vy:rnd(-22,-6),col:i%2?'#6b5a50':'#8c7766',size:running?4:3,life:.45});
  if(running)shake(1.2);
 }
 function followThrough(e,r,id,dt){
  if(id==='rush'){
   // a charge that starts hard and slows as he plants his feet, instead of a constant-speed glide
   const speed=(phase(e)?420:343)*lerp(1.25,.55,progress(r)),x=e.x,y=e.y;
   step(e,Math.cos(r.angle),Math.sin(r.angle),speed,dt);
   stride(e,r,x,y,true);
   if(!r.hit&&dist(e,P)<e.r+P.r+19){
    r.hit=true;hitTarget(e,P,e.dmg*(phase(e)?1.22:1.06));
    const x=e.x,y=e.y;
    play(G.scene,y,.34,column=>effect(2,column,x,y-12,.28));
   }
  }
  if(attacks[id].arc)hitWithChain(e,r,attacks[id],dt);
 }
 function updateRegent(e,dt){
  if(e.dead||P.dead)return;
  const sc=G.scene,r=round(e);
  e.nameplate=true;e.anim+=dt;e.flash-=dt;e.moving=false;
  e.state=r.mode==='entrance'?'spawn':'move';
  if(e.arenaFoe)attachArenaVents(sc,e);
  else if(sc.enc.mode==='boss'){
   sc.enc.regentKit??={potions:SAVE.potions,ward:SAVE.ward};
   if(r.mode==='entrance')sc.bossEntranceFocus??={x:e.x,y:e.y-78};
   else if(sc.bossEntranceFocus)delete sc.bossEntranceFocus;
   if(!sc.regentPromptCleared){
    sc.inter=sc.inter.filter(it=>it.name!=='Challenge the Regent');sc.regentPromptCleared=true;
   }
  }
  const change=BOSS_PHASES.tick(e,gates,dt,transitionTime);
  if(change==='started'){
   e.face=Math.PI/2;r.angle=e.face;r.move=0;
   const x=e.x,y=e.y-45;
   play(sc,y,transitionTime,column=>effect(3,column,x,y,.62));
   banner('The Regent breaks his chains','His gauntlets burn with molten fire.',1.7);sfx('wave');return;
  }
  if(change==='ready'){enter(r,'approach',.46);return;}
  if(change)return;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);}
   if(e.dead||e.hp<=e.healthFloor)return;
  }
  r.time-=dt;
  const id=currentAttack(e),attack=attacks[id];
  if(r.mode==='approach'){
   const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;
   // turn toward the knight at a heavy but steady rate rather than snapping
   const turn=angDiff(e.face,Math.atan2(dy,dx));   // how far he still has to turn (target minus facing)
   e.face+=clamp(turn,-7*dt,7*dt);
   const walking=d>attack.range*.74;
   r.pace=clamp((r.pace??0)+(walking?3.2:-5)*dt,0,1);
   if(walking||r.pace>.05){
    // he only strides forward once he's roughly facing the knight, so he never walks off the wrong way
    const x=e.x,y=e.y,ease=r.pace*(2-r.pace)*clamp(Math.cos(turn),0,1);
    step(e,Math.cos(e.face),Math.sin(e.face),e.spd*(phase(e)?1.22:1)*ease,dt);
    stride(e,r,x,y,false);
   }
   if(d<=attack.range&&r.time<=0){
    r.angle=Math.atan2(dy,dx);e.face=r.angle;r.pace=0;
    r.attackRow=r.row=facingRow(r.angle,r.row);
    enter(r,'windup',attack.wind);sfx(attack.shots?'orb':'blip');
   }
  }else if(r.mode==='strike')followThrough(e,r,id,dt);
  else r.pace=0;
  collideRects(e,sc.walls);
  if(r.time>0)return;
  switch(r.mode){
   case 'entrance':
    expose(e);
    if(e.arenaFoe)banner(e.name,'Redirect the two arena vents when his core closes.',2.2);
    enter(r,'approach',.42);break;
   case 'windup':enter(r,'strike',attack.active);active(e,id);break;
   case 'strike':enter(r,'recover',attack.recover);break;
   case 'recover':r.move++;enter(r,'approach',.27);break;
  }
 }
 const previousUpdate=updateEnemy;
 updateEnemy=function(e,dt){
  return isRegent(e)?updateRegent(e,dt):previousUpdate.apply(this,arguments);
 };
 const previousHit=hurtEnemy;
 hurtEnemy=function(e){
  if(isRegent(e)){
   const state=BOSS_PHASES.prepare(e,gates);
   if(round(e).mode==='entrance'||state.transition>0||e.hp<=e.healthFloor)return false;
   if(ventTime(e)<=G.time){
    if((e.armorText??0)<=G.time){
     e.armorText=G.time+1.2;ftext(e.x,e.y-118,'Redirect both vents','#f2bc7e',15);
    }
    return false;
   }
  }
  return previousHit.apply(this,arguments);
 };
 function paint(e,sheet,column,row,lift=0){
  const r=round(e);
  if(row==null)row=r.row=facingRow(e.face,r.row);
  return drawCell(sheet,{...body,column,row},e.x,e.y-lift);
 }
 // walking: idle and stepping poses alternate per footfall, and the body dips as each foot lands
 function gait(e,r){
  const recent=G.time-(r.walkedAt??-9)<.14;
  if(!recent)return {column:0,lift:0};
  const t=(r.stride??0)/STRIDE,beat=Math.floor(t),swing=t-beat;
  return {column:beat%2?1:0,lift:Math.sin(swing*Math.PI)*3.2};
 }
 function chainMotion(r,attack,row){
  const t=progress(r),side=chainDirections[row];
  if(r.mode==='windup'){
   return {column:0,angle:side*lerp(-.18,-attack.arc,t),reach:attack.range*lerp(.34,.76,t),
    height:lerp(68,18,t),bend:side*lerp(32,18,t)};
  }
  if(r.mode==='strike'){
   const swing=chainSwing(attack,t,side);
   const snapping=t<(attack.returnSwing?.26:.48)||swing.index===1&&t>.77;
   const pull=clamp((swing.reach/attack.range-.76)/.24,0,1);
   return {...swing,column:snapping?1:2,bend:swing.direction*lerp(18,46,pull)};
  }
  const direction=attack.returnSwing?-side:side;
  return {column:3,angle:direction*lerp(attack.arc,.25,t),reach:attack.range*lerp(.76,.30,t),
   height:lerp(18,64,t),bend:direction*lerp(18,32,t)};
 }
 // Shackle centers measured from each generated pose's foot pivot.
 const chainHands=[
  [
   [[-56,-124],[-102,-111],[25,-57],[-52,-57]],
   [[-54,-141],[-115,-116],[39,-77],[-64,-62]],
   [[47,-141],[110,-117],[87,-78],[40,-68]],
   [[49,-146],[99,-120],[81,-90],[79,-69]]
  ],
  [
   [[-71,-133],[-93,-123],[40,-51],[-80,-54]],
   [[-50,-150],[-106,-136],[40,-59],[-75,-57]],
   [[43,-146],[87,-135],[75,-70],[27,-56]],
   [[63,-146],[89,-141],[81,-76],[71,-59]]
  ]
 ];
 function drawLink(column,row,x,y,angle,width){
  cx.save();cx.translate(x,y);cx.rotate(angle);
  cx.drawImage(art.links,column*128,row*64,128,64,-width/2,-width/4,width,width/2);
  cx.restore();
 }
 /* The chain is a simulated rope: the root is held in the gauntlet, every link is pulled toward the
    swing's ideal curve, links nearer the end follow more loosely, and slack links sag. So the chain
    trails behind a swing, whips through at the end, overshoots, and dangles while it's reeled back in.
    Hits are still judged by chainSwing(), so the damage timing is unchanged. */
 const LINKS=14,PULL=[4200,1500],SAG=[520,120];
 const curve=(a,b,c,t)=>lerp(lerp(a,b,t),lerp(b,c,t),t);
 function ideal(e,r,form,row,motion,shift){
  const [hx,hy]=chainHands[form][row][motion.column],handX=e.x+hx-shift,handY=e.y+hy;
  const angle=r.angle+motion.angle,dx=Math.cos(angle),dy=Math.sin(angle);
  const tipX=e.x+dx*motion.reach,tipY=e.y+dy*motion.reach-motion.height;
  const controlX=lerp(handX,tipX,.52)-dy*motion.bend,controlY=lerp(handY,tipY,.52)+dx*motion.bend;
  const length=Math.hypot(controlX-handX,controlY-handY)+Math.hypot(tipX-controlX,tipY-controlY);
  return {length,at:t=>({x:curve(handX,controlX,tipX,t),y:curve(handY,controlY,tipY,t)})};
 }
 function simulate(r,path,slack){
  const key=r.move+':'+(r.attackRow??0)+':'+(r.form??0);
  let rope=r.rope;
  if(!rope||rope.key!==key){
   rope=r.rope={key,time:G.time,trail:[],snapped:0,points:Array.from({length:LINKS},(_,i)=>{
    const p=path.at(i/(LINKS-1));return {x:p.x,y:p.y,px:p.x,py:p.y};
   })};
  }
  const points=rope.points,hand=path.at(0);
  rope.root??={x:hand.x,y:hand.y};
  let left=clamp(G.time-rope.time,0,1/20);rope.time=G.time;
  while(left>1e-4){
   const h=Math.min(1/120,left);left-=h;
   // the gauntlet jumps between the four drawn poses; the chain's root glides after it over a few frames
   // so a pose change doesn't fling the whole chain
   const follow=1-Math.exp(-h/.035),root=rope.root;
   root.x+=(hand.x-root.x)*follow;root.y+=(hand.y-root.y)*follow;
   const offX=root.x-hand.x,offY=root.y-hand.y,segment=(path.length+Math.hypot(offX,offY))/(LINKS-1)*1.04;
   points[0].x=points[0].px=root.x;points[0].y=points[0].py=root.y;
   for(let i=1;i<LINKS;i++){
    const p=points[i],k=i/(LINKS-1),ideal=path.at(k),goal={x:ideal.x+offX*(1-k),y:ideal.y+offY*(1-k)};
    const pull=lerp(PULL[0],PULL[1],k),sag=lerp(SAG[1],SAG[0],k)*slack;
    const ax=(goal.x-p.x)*pull,ay=(goal.y-p.y)*pull+sag;
    const vx=(p.x-p.px)*.93,vy=(p.y-p.py)*.93;
    p.px=p.x;p.py=p.y;p.x+=vx+ax*h*h;p.y+=vy+ay*h*h;
   }
   // links can bunch up but never stretch: pull each one back to its neighbour, root first
   for(let pass=0;pass<3;pass++)for(let i=1;i<LINKS;i++){
    const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d<=segment||!d)continue;
    const over=(d-segment)/d;
    if(i===1){b.x-=dx*over;b.y-=dy*over}
    else{a.x+=dx*over*.35;a.y+=dy*over*.35;b.x-=dx*over*.65;b.y-=dy*over*.65}
   }
  }
  return rope;
 }
 function drawTrail(rope,form){
  const trail=rope.trail.filter(p=>G.time-p.t<.2);rope.trail=trail;
  if(trail.length<2)return;
  cx.save();cx.globalCompositeOperation='lighter';cx.lineCap='round';cx.lineJoin='round';
  for(let i=1;i<trail.length;i++){
   const a=trail[i-1],b=trail[i],fade=1-(G.time-b.t)/.2,width=(form?11:8)*fade*(i/trail.length);
   cx.strokeStyle=`rgba(255,${form?150:118},${form?70:52},${.42*fade})`;cx.lineWidth=width;
   cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke();
  }
  cx.restore();
 }
 function drawChain(e,r,form,row,motion,attack,shift){
  if(!art.links.naturalWidth)return;
  r.form=form;
  const path=ideal(e,r,form,row,motion,shift);
  const slack=r.mode==='strike'?(motion.live?.12:.45):1;
  const rope=simulate(r,path,slack),points=rope.points,tip=points[LINKS-1];
  if(r.mode==='strike'&&motion.live)rope.trail.push({x:tip.x,y:tip.y,t:G.time});
  // a burst of sparks when the chain snaps taut at full reach, once per swing
  const bit=1<<(motion.index??0);
  if(r.mode==='strike'&&motion.live&&motion.reach>=attack.range*.97&&!(rope.snapped&bit)){
   rope.snapped|=bit;burst(tip.x,tip.y,form?'#ffb35a':'#f39a4a',form?12:8,150,3,.3);
  }
  drawTrail(rope,form);
  // links laid evenly along the simulated rope, each turned to follow it
  const lengths=[0];
  for(let i=1;i<LINKS;i++)lengths[i]=lengths[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y);
  const total=lengths[LINKS-1],count=Math.max(2,Math.round(total/14));
  cx.save();cx.imageSmoothingEnabled=true;
  let j=1;
  for(let n=0;n<count;n++){
   const at=(n+.45)/count*total;
   while(j<LINKS-1&&lengths[j]<at)j++;
   const a=points[j-1],b=points[j],span=lengths[j]-lengths[j-1]||1,f=clamp((at-lengths[j-1])/span,0,1);
   drawLink(n%2,form,lerp(a.x,b.x,f),lerp(a.y,b.y,f),Math.atan2(b.y-a.y,b.x-a.x),29);
  }
  const before=points[LINKS-2];
  drawLink(2,form,tip.x,tip.y,Math.atan2(tip.y-before.y,tip.x-before.x),form?48:43);
  cx.restore();
 }
 function paintChainAttack(e,r,form,attack){
  const sheet=art.chainMoves[form];
  if(!sheet.naturalWidth)return false;
  const row=r.attackRow??heroDir(r.angle),motion=chainMotion(r,attack,row);
  const frame={...chainBody,column:motion.column,row},shift=footShift(sheet,frame);
  if(row===3)drawChain(e,r,form,row,motion,attack,shift);
  drawCell(sheet,frame,e.x,e.y);
  if(row!==3)drawChain(e,r,form,row,motion,attack,shift);
  return true;
 }
 const previousDraw=drawEnemy;
 drawEnemy=function(e){
  if(!isRegent(e))return previousDraw.apply(this,arguments);
  if(e.dead)return;
  const r=round(e),form=phase(e),changing=e.phaseSequence?.transition??0,id=currentAttack(e);
  let shown;
  shadow(e.x,e.y+1,30,5,.3);
  cx.save();
  if(e.flash>0)cx.filter='brightness(1.25)';
  if(changing>0){
   const column=Math.min(3,Math.floor((1-changing/transitionTime)*4));
   shown=paint(e,art.lifecycle,column,2);
  }else if(r.mode==='entrance'){
   shown=paint(e,art.lifecycle,timeFrame(r),0);
  }else if(attacks[id].arc&&r.mode!=='approach'&&paintChainAttack(e,r,form,attacks[id])){
   shown=true;
  }else if(attacks[id].shots&&r.mode!=='approach'){
   const column=r.mode==='windup'?Math.floor(timeFrame(r)/2):r.mode==='strike'?2:3;
   shown=paint(e,art.cast[form],column,r.attackRow);
  }else if(id==='rush'&&r.mode==='strike'){
   // the charge runs: stepping poses per footfall with a forward lean, then the punch pose for the last third
   const t=progress(r),row=r.attackRow??heroDir(r.angle);
   if(t>.68)shown=paint(e,art.moves[form],3,row);
   else{
    const {column,lift}=gait(e,r),lean=Math.cos(r.angle)*.07;
    cx.translate(e.x,e.y);cx.rotate(lean);cx.translate(-e.x,-e.y);
    shown=paint(e,art.moves[form],column,row,lift*1.4);
   }
  }else{
   const attacking=r.mode==='windup'||r.mode==='strike'||r.mode==='recover'&&timeFrame(r)<2;
   const step=attacking?null:gait(e,r);
   const column=r.mode==='windup'?2:r.mode==='strike'?3:attacking?2:step.column;
   shown=paint(e,art.moves[form],column,attacking?r.attackRow:null,step?.lift??0);
  }
  cx.restore();
  if(!shown)previousDraw.apply(this,arguments);
 };
 const previousProjectile=drawProj;
 drawProj=function(p){
  if(p.kind!=='regent-ember')return previousProjectile.apply(this,arguments);
  const age=G.time-p.born,hand=1-clamp(age/.27,0,1);
  effect(0,Math.floor(age*16)%4,p.x+p.handDX*hand,p.y+p.handDY*hand,p.heavy?.21:.17,Math.atan2(p.vy,p.vx));
 };
 const previousCombat=updateCombat;
 updateCombat=function(){
  const sc=G.scene,embers=projs.filter(p=>p.kind==='regent-ember');
  const result=previousCombat.apply(this,arguments);
  for(const p of embers)if(p.life<=0){
   play(sc,p.y,.32,column=>effect(2,column,p.x,p.y,.22));
  }
  return result;
 };
 const previousKill=killEnemy;
 killEnemy=function(e,silent){
  const shouldAnimate=isRegent(e)&&!e.dead&&!silent;
  const sc=G.scene,result=previousKill.apply(this,arguments);
  if(!shouldAnimate||!e.dead)return result;
  sc.inter=sc.inter.filter(it=>it.regentVent!==e.id);
  const row=phase(e)?3:1,x=e.x,y=e.y;
  play(sc,y,1.38,(column,progress)=>{
   cx.save();
   if(progress>.82)cx.globalAlpha=(1-progress)/.18;
   paint(e,art.lifecycle,column,row);cx.restore();
   effect(3,column,x,y-34,.5);
  });
  return result;
 };
 const previousEnd=endRun;
 endRun=function(){
  const sc=G.scene;
  if(!P?.dead||RUN?.ashen!==20||sc?.enc.mode!=='boss'||sc.map.boss!==TYPE||G.fadeDir)
   return previousEnd.apply(this,arguments);
  const kit=sc.enc.regentKit;
  transition(()=>{
   if(kit){SAVE.potions=kit.potions;SAVE.ward=kit.ward;}
   A.present(A.build(20),sc.map.regentCheckpoint);
   G.hitstop=0;G.hurt=0;G.prompt=null;
   A.say('Cathedral checkpoint','Challenge the Regent when you are ready.');
   save();
  });
 };
})();
