/* Three anglers fish from their own pier stands off the southern dock. You fish as the straw-hat angler,
   drawn from the same sheet set as your rivals. Score and reel behavior build on Willow Landing. */
const REED_FISHING=(()=>{
 const A=REEDHAVEN,{CELL,point}=REED_MAPS,{draw,icon,cell}=REED_ART;
 const names=['Reed Minnow','Marsh Perch','Teal Snapper','Mangrove Eel','Silver Mullet',
  'Pearl Bream','Moonveil Koi','Tidefin Tuna','Abyssal Angler','Golden Leviathan Fry'];
 const fish=names.map((name,i)=>({id:'reed_fish_'+i,name,index:i,tier:i===9?4:i>=6?3:i>=4?2:i>=2?1:0}));
 const opponents=['North Bank Angler','Marsh Angler'];
 const cupNames=['Beginner','River','Silverfin','Golden Tide','Grand Angler'];
 const score=[10,25,50,100,250],qualify=[0,250,400,600,800];
 // Pier stands out on the water, in a row off the south dock. Every angler uses the same sprite size.
 const STAND=96,lane=point([15.35,27.62]);
 const rivals=[point([13.45,27.62]),point([17.25,27.62])];
 const sheets=['a','b','c'].map(k=>'npc_angler_'+k+'_fish');   // 0 is you, then the two rivals
 const PACE=[1,1.11];
 // Where each sheet's baked bobber sits on its stand, relative to the stand's base.
 const baitAt=p=>[p.x+STAND*.36,p.y+STAND*.07];
 const inRound=()=>!!G.scene?.enc?.tournament;
 const roundTime=180;
 const fishingRod=rank=>({...FISHING.RODS[1],window:rank===1?1.85:1.6,zone:rank===1?.43:.38});
 const makeRival=i=>({phase:'ready',left:1.6+i*1.35});
 const fishFor=points=>points>=100?6+Math.floor(Math.random()*3):points>=50?4+Math.floor(Math.random()*2):points>=25?2+Math.floor(Math.random()*2):Math.floor(Math.random()*2);
 const sorted=round=>round.score.map((s,i)=>({s,i})).sort((a,b)=>b.s-a.s||a.i-b.i);
 const ranks=['You',...opponents],short=['You','North Bank','Marsh'];
 function chooseFish(){
  let chance=Math.random()*100,tier=0;
  for(const weight of [25,28,28,15,4]){chance-=weight;if(chance<0)break;tier++}
  const eligible=fish.filter(f=>f.tier===tier);
  return eligible[Math.floor(Math.random()*eligible.length)]??fish[0];
 }
 function catchFish(f,perfect,sc){
  if(G.scene!==sc)return;
  const d=A.D(),items=d.fish??={};
  items[f.index]=(items[f.index]??0)+1;d.fishCount=(d.fishCount??0)+1;
  const earned=Math.round(score[f.tier]*(perfect?1.2:1)),round=sc.enc.tournament;
  if(round){

   round.score[0]+=earned;
   if(perfect)round.perfect++;
   round.last={fish:f.index,earned,perfect,left:3.8};
   cheer(round,lane,earned,f.index,perfect);
  }else ftext(P.x,P.y-65,f.name+(perfect?' · Perfect catch':''),'#a8e5d4',16);
  if(f.index===6&&VILLAGE_LIFE.isNight())d.nightKoi=true;
  if(f.tier>=2)d.pearls=(d.pearls??0)+(f.tier>=4?3:1);
  save();
 }
 function drawTournamentRod(x,y,angle){
  const hand=[15,109],tip=[115,9],length=50;
  const dx=tip[0]-hand[0],dy=tip[1]-hand[1],scale=length/Math.hypot(dx,dy);
  cx.save();cx.translate(x,y);cx.rotate(angle-Math.atan2(dy,dx));cx.imageSmoothingEnabled=false;
  // The cast has its own bobber, so keep the rod and ribbon from the display sprite.
  cx.beginPath();cx.rect(-hand[0]*scale,-hand[1]*scale,108*scale,128*scale);
  cx.rect((108-hand[0])*scale,-hand[1]*scale,20*scale,16*scale);cx.clip();
  const shown=cell('mg_tourney_rod',0,cx,-hand[0]*scale,-hand[1]*scale,128*scale,128*scale);
  cx.restore();
  if(shown)return {x:x+Math.cos(angle)*length,y:y+Math.sin(angle)*length};
 }
 function freeCast(sc){
  if(sc!==G.scene||FISHING.state)return;
  if(!sc.enc.tournament&&sc.id!=='hub')return;

  const round=sc.enc.tournament;
  const at=round?lane:point([16,25.17]),bob=round?baitAt(lane):[at.x+19,27.06*CELL];
  if(round&&!round.started){round.started=true;save()}
  FISHING.regionalCast({...at,id:'reed',name:'Reedhaven fishing dock',bob,spread:round?0:12},{
   scene:sc,rod:fishingRod(round?.rank),choose:chooseFish,onCatch:(f,perfect)=>catchFish(f,perfect,sc),
   drawRod:round?drawTournamentRod:null
  });
 }
 function start(rank){
  if(!A.complete(24)||G.fadeDir)return;
  transition(()=>{
   const sc=REED_TOWN.build('hub');
   sc.enc.tournament={rank,left:roundTime,score:[0,0,0],rivals:rivals.map((_,i)=>makeRival(i)),perfect:0,started:false,pops:[]};
   sc.enc.tournament.contract=VILLAGE_CONTRACTS.ticket('fishing');
   A.present(sc,[15.35,27.62]);save();
   banner(cupNames[rank-1]+' Cup','Take your stand. The clock starts with your first cast.',2.1);
  });
 }
 function menu(){
  const d=A.D(),max=Math.min(5,(d.tourneyRank??0)+1);
  A.dialogue('marla','Fisherman’s Tournament',A.complete(24)?
   'Cast to start the three-minute clock. Hook when the bobber dips, then hold and release to keep the fish in the green zone. Rare fish score more, and a perfect catch adds 20%.':
   'The tournament opens once Olan and the ferry are back.',cupNames.map((name,i)=>({
    label:name+' Cup',cost:i===0?'First place':'First place · '+qualify[i]+' pts'+(i===4?' · 5 perfect':''),
    disabled:!A.complete(24)||i>=max,fn:()=>start(i+1)
   })));
  A.displayArt(cupNames.map((name,index)=>({sheet:'mg_tourney_cups',index,name:name+' Cup',
   detail:(d.tourneyRank??0)>index?'Won':A.complete(24)&&index<max?'Available':'Locked'})));
 }
 function finish(sc,quit=false){
  const round=sc.enc.tournament;if(!round)return;
  delete sc.enc.tournament;FISHING.stopRegional();
  // Step back onto the dock behind the stands.
  if(G.scene===sc)Object.assign(P,{...point([15.35,25.7]),vx:0,vy:0,face:-Math.PI/2});
  const d=A.D(),won=!quit&&round.score[0]>Math.max(...round.score.slice(1))&&round.score[0]>=qualify[round.rank-1]&&
   (round.rank<5||round.perfect>=5);
  const best=d.tourneyBest??={};
  if(!quit)best[round.rank]=Math.max(best[round.rank]??0,round.score[0]);
  if(won&&round.rank>(d.tourneyRank??0)){
   d.tourneyRank=round.rank;SAVE.gold+=round.rank*110;d.pearls=(d.pearls??0)+round.rank*2;
   if(round.rank===5)d.goldenAngler=true;
   EQUIPMENT.gainXp(round.rank*180);
  }
  save();sfx(won?'win':'blip');
  const standing=sorted(round),place=1+round.score.slice(1).filter(points=>points>round.score[0]).length;
  const tie=round.score.slice(1).includes(round.score[0]);
  const podium=place===1&&tie?'Tied for first':(['','First','Second','Third','Fourth'][place]+' place');
  const headline=quit?'Tournament ended':won?'Cup won':'Round complete';
  const ready=!quit&&VILLAGE_CONTRACTS.result(round.contract,{score:round.score[0],perfect:round.perfect});
  const summary=quit?'You left the round.':podium+' · '+round.score[0]+' points · '+round.perfect+' perfect catches.'+
   (ready?' Contract ready to claim at the Reedhaven bounty board.':'');
  const requirement=!quit&&!won&&place===1&&!tie
   ?(round.score[0]<qualify[round.rank-1]?' Reach '+qualify[round.rank-1]+' points to win this cup.':' Land five perfect catches to win this cup.'):'';
  A.dialogue('marla',headline,summary+requirement,[
   {label:quit?'Rejoin cup':'Fish again',fn:()=>start(round.rank)},
   {label:'See the cups',fn:menu}
  ]);
  if(won)A.displayArt([{sheet:'mg_tourney_cups',index:round.rank-1,name:cupNames[round.rank-1]+' Cup'}]);
  const list=document.createElement('ol');list.className='reed-results';
  for(const {s,i} of standing){
   const row=document.createElement('li');row.textContent=ranks[i]+' · '+s+' pts';
   if(i===0)row.className='reed-chart-done';
   list.append(row);
  }
  $('dlgTxt').append(list);
 }
 function advanceRival(round,rival,i,dt){
  rival.left-=dt;
  if(rival.left>0)return;
  const pace=PACE[i]*(.78+round.rank*.074);
  switch(rival.phase){
   case 'ready':rival.phase='cast';rival.left=.62;break;
   case 'cast':rival.phase='wait';rival.left=rnd(1.9,4.8)/pace;break;
   case 'wait':rival.phase='reel';rival.left=rnd(1.8,3.8)/pace;break;
   case 'reel':{
    const luck=Math.random()*pace;
    const points=luck>.96?100:luck>.75?50:luck>.4?25:10;
    const p=rivals[i];
    rival.phase='catch';rival.left=1.05;
    round.score[i+1]+=points;
    cheer(round,p,points,fishFor(points),false);
    break;
   }
   case 'catch':rival.phase='ready';rival.left=rnd(.6,1.8)/pace;break;
  }
 }
 function tick(sc,dt){
  const round=sc.enc.tournament;
  if(!round)return;
  // You stay on your stand for the round: leave from the cup controls or the pause menu.
  Object.assign(P,{x:lane.x,y:lane.y,vx:0,vy:0,face:Math.PI/2,moving:false});
  if(IN.press.act&&castPhase(sc)==='ready'&&!G.modal&&!G.fadeDir)freeCast(sc);
  round.pops=(round.pops??[]).filter(p=>G.time-p.at<1.6);
  round.started??=true;
  round.rivals??=rivals.map((_,i)=>makeRival(i));
  if(!round.started)return;
  if(round.last){round.last.left-=dt;if(round.last.left<=0)delete round.last}
  round.left=Math.max(0,round.left-dt);
  if(!round.left){finish(sc);return}
  round.rivals.forEach((rival,i)=>advanceRival(round,rival,i,dt));
 }
 function cheer(round,at,points,fishIndex,perfect){
  (round.pops??=[]).push({x:at.x,y:at.y-STAND*1.38,points,fish:fishIndex,perfect,at:G.time});
 }
 function stand(sheet,pose,at){
  // Soft ripple ring under each stand so it reads as sitting in the water.
  if(!reduced()){
   const k=(G.time*.6+at.x*.01)%1;
   cx.strokeStyle='rgba(178,224,214,'+(.22*(1-k))+')';cx.lineWidth=1.5;
   cx.beginPath();cx.ellipse(at.x,at.y+STAND*.02,STAND*(.42+k*.18),STAND*(.1+k*.04),0,0,Math.PI*2);cx.stroke();
  }
  draw(sheet,pose,at.x,at.y+STAND*.12,STAND);
 }
 const reduced=()=>REED_ART.reduced.matches;
 function playerPose(){
  const round=G.scene?.enc?.tournament,phase=FISHING.state?.phase;
  if(round?.last&&round.last.left>3.25)return 3;
  return phase==='cast'?1:phase==='wait'||phase==='bite'?2:phase==='reel'?2+frameReel(0):0;
 }
 function drawDock(sc){
  const round=sc.enc.tournament;
  if(!round){FISHING.regionalFloat();return}
  rivals.forEach((p,i)=>{
   if(!inView(p.x,p.y,120))return;
   const rival=round.rivals?.[i],phase=rival?.phase??'ready';
   const pose=phase==='ready'?0:phase==='cast'?1:phase==='wait'?2:phase==='catch'?3:2+frameReel(i+1);
   stand(sheets[i+1],pose,p);
  });
  FISHING.regionalFloat();
  for(const p of round.pops??[]){
   const t=(G.time-p.at)/1.6,y=p.y-t*30;
   cx.save();cx.globalAlpha=t<.75?1:1-(t-.75)/.25;
   cx.fillStyle='rgba(16,34,38,.72)';cx.beginPath();cx.roundRect(p.x-34,y-17,68,26,8);cx.fill();
   cx.strokeStyle=p.perfect?'#f3cf6d':'rgba(150,205,190,.7)';cx.lineWidth=1.5;cx.stroke();
   cell('reed_fish_icons',p.fish,cx,p.x-33,y-19,30,30);
   cx.font='700 14px '+FONT_P;cx.textAlign='left';cx.fillStyle=p.perfect?'#ffe08a':'#dff3e9';
   cx.fillText('+'+p.points,p.x-1,y+1);
   cx.restore();
  }
 }
 // During a cup you fish as the straw-hat angler on your own stand instead of the knight.
 const knight=drawPlayer;
 drawPlayer=function(){
  if(!inRound()||G.scene?.type!=='reed')return knight.apply(this,arguments);
  stand(sheets[0],playerPose(),P);
 };
 const frameReel=i=>REED_ART.frame(5,i)%2;
 const roundControls=document.createElement('div'),action=document.createElement('button'),feedback=document.createElement('div');
 roundControls.className='reed-round-controls';roundControls.hidden=true;
 action.type='button';action.className='ui-button';
 feedback.className='reed-round-feedback';feedback.setAttribute('aria-live','polite');
 const quitCup=document.createElement('button');quitCup.type='button';quitCup.className='ghost';quitCup.textContent='Leave cup';
 roundControls.append(feedback,action,quitCup);document.body.append(roundControls);
 quitCup.addEventListener('click',()=>{const sc=roundScene();if(sc&&!G.modal)finish(sc,true)});
 const roundScene=()=>G.scene?.enc?.tournament?G.scene:null;
 const castPhase=sc=>FISHING.state?.region?.scene===sc?FISHING.state.phase:'ready';
 const release=()=>{FISHING.hold=false};
 action.addEventListener('click',()=>{
  const sc=roundScene();if(!sc||G.modal||G.fadeDir)return;
  const phase=castPhase(sc);
  if(phase==='ready')freeCast(sc);
  else if(phase==='bite')IN.press.act=true;
 });
 action.addEventListener('pointerdown',event=>{
  if(castPhase(roundScene())!=='reel')return;
  FISHING.hold=true;action.setPointerCapture(event.pointerId);
 });
 action.addEventListener('keydown',event=>{
  if(castPhase(roundScene())==='reel'&&['Space','Enter'].includes(event.code)){event.preventDefault();FISHING.hold=true}
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture','keyup','blur'])action.addEventListener(name,release);
 const leaveCup=document.createElement('button');
 leaveCup.type='button';leaveCup.className='ghost';leaveCup.hidden=true;leaveCup.textContent='Leave fishing cup';
 $('resumeBtn').insertAdjacentElement('afterend',leaveCup);
 leaveCup.addEventListener('click',()=>{
  const sc=roundScene();if(!sc)return;
  $('pause').hidden=true;G.modal=false;finish(sc,true);
 });
 new MutationObserver(()=>{leaveCup.hidden=!roundScene()}).observe($('pause'),{attributes:true,attributeFilter:['hidden']});
 function syncControls(sc){
  const hide=!sc||G.modal||G.fadeDir!==0;
  if(hide&&!roundControls.hidden)release();
  roundControls.hidden=hide;
  if(hide)return;
  const phase=castPhase(sc),last=sc.enc.tournament.last;
  if(roundControls.dataset.phase!==phase){
   roundControls.dataset.phase=phase;
   action.textContent={ready:'Cast line',cast:'Casting…',wait:'Wait for a bite',bite:'Hook fish',reel:'Hold to reel'}[phase];
   action.disabled=phase==='cast'||phase==='wait';
  }
  const key=last?last.fish+':'+last.earned+':'+last.perfect:'';
  if(feedback.dataset.catch!==key){
   feedback.dataset.catch=key;
   feedback.innerHTML=last?icon('reed_fish_icons',last.fish,'reed-catch-icon')+
    fish[last.fish].name+' · +'+last.earned+' pts'+(last.perfect?' · Perfect!':''):'';
  }
 }
 const hud=drawHUD;
 const ROWS=[[170,214],[226,270],[280,322],[332,374]],ROW_X=[168,470];
 function avatar(sheet,x,y,size){
  // Head and hat from the angler's ready pose.
  const spec=REED_ASSETS[sheet],im=REED_ART.image(sheet);
  if(!spec||!im?.complete||!im.naturalWidth)return;
  cx.save();cx.beginPath();cx.arc(x+size/2,y+size/2,size/2,0,Math.PI*2);cx.fillStyle='#1f3a3c';cx.fill();cx.clip();
  cx.drawImage(im,26,24,76,76,x-1,y+1,size+2,size+2);cx.restore();
  cx.strokeStyle='#c99a52';cx.lineWidth=1.5;cx.beginPath();cx.arc(x+size/2,y+size/2,size/2,0,Math.PI*2);cx.stroke();
 }
 drawHUD=function(){
  const result=hud.apply(this,arguments),sc=roundScene(),round=sc?.enc.tournament;
  syncControls(sc);
  if(!round||G.modal)return result;
  const small=W<760,bw=small?250:372,bh=bw*512/640,x=W-bw-10,y=small?70:76,k=bw/640,lines=sorted(round);
  cx.save();
  if(!cell('mg_tourney_board',0,cx,x,y,bw,bh)){hudPlate(x,y,bw,bh*.8)}
  cx.textBaseline='middle';
  lines.forEach(({s,i},line)=>{
   const [top,bottom]=ROWS[line],ry=y+(top+bottom)/2*k,rh=(bottom-top)*k,left=x+ROW_X[0]*k,right=x+ROW_X[1]*k;
   const you=!i,size=rh*.86;
   if(you){cx.fillStyle='rgba(243,205,120,.16)';cx.fillRect(left+3,ry-rh/2+3,right-left-6,rh-6)}
   avatar(sheets[i],left+5,ry-size/2,size);
   cx.font='600 '+(small?11:14)+'px '+FONT_P;cx.textAlign='left';
   cx.fillStyle=you?'#ffe09c':'#efe1c4';
   cx.fillText(short[i],left+size+9,ry+1);
   cx.textAlign='right';cx.font='700 '+(small?12:15)+'px '+FONT_P;cx.fillText(String(s),right-8,ry+1);
  });
  // Fourth plank: the cup and what it takes to win.
  const [top,bottom]=ROWS[3],ry=y+(top+bottom)/2*k,left=x+ROW_X[0]*k,cupSize=(bottom-top)*k*.95;
  cell('mg_tourney_cups',round.rank-1,cx,left+4,ry-cupSize/2,cupSize,cupSize);
  const target=qualify[round.rank-1];
  cx.textAlign='left';cx.font='600 '+(small?10:12)+'px '+FONT_P;cx.fillStyle='#d9c79f';
  cx.fillText(cupNames[round.rank-1]+' Cup',left+cupSize+9,ry+1);
  cx.textAlign='right';cx.fillText(round.rank===5?round.perfect+'/5 perfect':target?target+' pts':'1st wins',x+ROW_X[1]*k-8,ry+1);
  // Brass stopwatch beside the board, with the remaining time as a sweep.
  const tw=small?74:100,tx=x-tw+8,ty=y+bh*.14,cxr=tx+tw/2,cyr=ty+tw*.48,rad=tw*.24;
  const frac=round.started?round.left/roundTime:1;
  cx.fillStyle='rgba(20,40,42,.9)';cx.beginPath();cx.arc(cxr,cyr,rad+3,0,Math.PI*2);cx.fill();
  cx.fillStyle=round.left<=15&&round.started?'rgba(230,120,90,.75)':'rgba(86,178,160,.7)';
  cx.beginPath();cx.moveTo(cxr,cyr);cx.arc(cxr,cyr,rad,-Math.PI/2,-Math.PI/2+Math.PI*2*frac);cx.closePath();cx.fill();
  cell('mg_tourney_timer',0,cx,tx,ty,tw,tw);
  const time=Math.ceil(round.left);
  cx.textAlign='center';cx.font='700 '+(small?12:14)+'px '+FONT_P;
  cx.lineWidth=3;cx.strokeStyle='rgba(12,20,22,.9)';
  const label=round.started?Math.floor(time/60)+':'+String(time%60).padStart(2,'0'):'Ready';
  cx.strokeText(label,cxr,ty+tw+6);cx.fillStyle=time<=15&&round.started?'#ff9c79':'#f4dfae';cx.fillText(label,cxr,ty+tw+6);
  cx.restore();return result;
 };
 function bagItems(){return fish.flatMap(f=>A.D().fish?.[f.index]?[{id:f.id,group:'farm',name:f.name,
  description:'Caught at Reedhaven.',html:icon('reed_fish_icons',f.index),qty:A.D().fish[f.index]}]:[])}
 return {menu,freeCast,tick,drawDock,bagItems,contractRound:()=>start(1)};
})();
