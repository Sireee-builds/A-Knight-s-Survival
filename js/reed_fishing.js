/* Four anglers share the southern dock. Score and reel behavior build on Willow Landing. */
const REED_FISHING=(()=>{
 const A=REEDHAVEN,{CELL,point}=REED_MAPS,{draw,icon,cell}=REED_ART;
 const names=['Reed Minnow','Marsh Perch','Teal Snapper','Mangrove Eel','Silver Mullet',
  'Pearl Bream','Moonveil Koi','Tidefin Tuna','Abyssal Angler','Golden Leviathan Fry'];
 const fish=names.map((name,i)=>({id:'reed_fish_'+i,name,index:i,tier:i===9?4:i>=6?3:i>=4?2:i>=2?1:0}));
 const opponents=['North Bank Angler','Marsh Angler','Ferry Angler'];
 const cupNames=['Beginner','River','Silverfin','Golden Tide','Grand Angler'];
 const score=[10,25,50,100,250],qualify=[0,250,400,600,800];
 const lane=point([16.1,26.05]);
 const rivals=[point([14.25,26.05]),point([17.35,26.05]),point([18.49,26.05])];
 const roundTime=180;
 const fishingRod=rank=>({...FISHING.RODS[1],window:rank===1?1.85:1.6,zone:rank===1?.43:.38});
 const makeRival=i=>({phase:'ready',left:1.6+i*1.35});
 const sorted=round=>round.score.map((s,i)=>({s,i})).sort((a,b)=>b.s-a.s||a.i-b.i);
 const ranks=['You',...opponents];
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
  const at=round?lane:point([16,25.17]),bob=[at.x+19,(round?27.16:27.06)*CELL];
  if(round&&!round.started){round.started=true;save()}
  FISHING.regionalCast({...at,id:'reed',name:'Reedhaven fishing dock',bob,spread:12},{
   scene:sc,rod:fishingRod(round?.rank),choose:chooseFish,onCatch:(f,perfect)=>catchFish(f,perfect,sc),
   drawRod:round?drawTournamentRod:null
  });
 }
 function start(rank){
  if(!A.complete(24)||G.fadeDir)return;
  transition(()=>{
   const sc=REED_TOWN.build('hub');
   sc.enc.tournament={rank,left:roundTime,score:[0,0,0,0],rivals:rivals.map((_,i)=>makeRival(i)),perfect:0,started:false};
   sc.enc.tournament.contract=VILLAGE_CONTRACTS.ticket('fishing');
   A.present(sc,[16.1,25.66]);save();
   banner(cupNames[rank-1]+' Cup','The clock starts with your first cast.',2.1);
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
   {label:quit?'Rejoin cup':'Play again',fn:()=>start(round.rank)},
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
  const pace=[.89,1,1.11][i]*(.78+round.rank*.074);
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
    ftext(p.x,p.y-65,'+'+points,'#afccbd',13);
    break;
   }
   case 'catch':rival.phase='ready';rival.left=rnd(.6,1.8)/pace;break;
  }
 }
 function tick(sc,dt){
  const round=sc.enc.tournament;
  if(!round)return;
  if(Math.hypot(P.x-lane.x,P.y-lane.y)>310){finish(sc,true);return}
  round.started??=true;
  round.rivals??=rivals.map((_,i)=>makeRival(i));
  if(!round.started)return;
  if(round.last){round.last.left-=dt;if(round.last.left<=0)delete round.last}
  round.left=Math.max(0,round.left-dt);
  if(!round.left){finish(sc);return}
  round.rivals.forEach((rival,i)=>advanceRival(round,rival,i,dt));
 }
 function drawDock(sc){
  FISHING.regionalFloat();
  const round=sc.enc.tournament;
  if(!round)return;
  rivals.forEach((p,i)=>{
   if(!inView(p.x,p.y,70))return;
   const rival=round.rivals?.[i],phase=rival?.phase??'ready';
   const pose=phase==='ready'?0:phase==='cast'?1:phase==='wait'?2:phase==='catch'?3:2+frameReel(i);
   draw('npc_angler_'+['a','b','c'][i]+'_fish',pose,p.x,p.y,54);
   if(phase==='ready'||phase==='catch')return;
   const flight=phase==='cast'?1-rival.left/.62:1;
   const x=p.x+36*flight,y=lerp(p.y-28,(27.08+i%2*.09)*CELL,flight)-Math.sin(Math.PI*flight)*26;
   cx.strokeStyle='rgba(229,222,191,.68)';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(p.x+19,p.y-28);cx.lineTo(x,y);cx.stroke();
   cx.fillStyle=i===1?'#e7ce81':'#ce814b';cx.fillRect(x-2,y-3,5,5);
  });
 }
 const frameReel=i=>REED_ART.frame(5,i)%2;
 const roundControls=document.createElement('div'),action=document.createElement('button'),feedback=document.createElement('div');
 roundControls.className='reed-round-controls';roundControls.hidden=true;
 action.type='button';action.className='ui-button';
 feedback.className='reed-round-feedback';feedback.setAttribute('aria-live','polite');
 roundControls.append(feedback,action);document.body.append(roundControls);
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
 drawHUD=function(){
  const result=hud.apply(this,arguments),sc=roundScene(),round=sc?.enc.tournament;
  syncControls(sc);
  if(!round||G.modal)return result;
  const small=W<590,w=small?148:216,x=W-w-12,y=small?76:82,lines=sorted(round);
  cx.save();hudPlate(x,y,w,129);cx.font='600 13px '+FONT_P;cx.textAlign='left';cx.fillStyle='#f4cc89';
  cell('mg_tourney_timer',0,cx,x+8,y+6,22,22);
  const time=Math.ceil(round.left);
  if(time<=15)cx.fillStyle='#ff9c79';
  cx.fillText(round.started?Math.floor(time/60)+':'+String(time%60).padStart(2,'0'):'Ready',x+34,y+21);cx.fillStyle='#f4cc89';
  cx.textAlign='right';cx.fillText(cupNames[round.rank-1],x+w-8,y+21);
  lines.forEach(({s,i},line)=>{
   const row=y+36+16*line;
   if(!i){cx.fillStyle='#245150';cx.fillRect(x+5,row-10,w-10,15)}
   cx.fillStyle=i?'#ded0b7':'#ffdd9c';cx.textAlign='left';
   cx.fillText(i&&small?'Angler '+i:ranks[i],x+10,row);
   cx.textAlign='right';cx.fillText(String(s),x+w-12,row);
  });
  cx.fillStyle='#c2b491';cx.font='600 '+(small?11:13)+'px '+FONT_P;cx.textAlign='left';
  const target=qualify[round.rank-1],criteria=(target?target+' pts target':'First place wins')+(round.rank===5?' · '+round.perfect+'/5 perfect':'');
  cx.fillText(criteria,x+10,y+111);
  cx.restore();return result;
 };
 function bagItems(){return fish.flatMap(f=>A.D().fish?.[f.index]?[{id:f.id,group:'farm',name:f.name,
  description:'Caught at Reedhaven.',html:icon('reed_fish_icons',f.index),qty:A.D().fish[f.index]}]:[])}
 return {menu,freeCast,tick,drawDock,bagItems,contractRound:()=>start(1)};
})();
