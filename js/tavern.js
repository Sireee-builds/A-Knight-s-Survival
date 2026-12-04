/* The Drowsy Wyvern: saved crown wagers and generated dice rolling on the actual room table. */
const TAVERN=(()=>{
 const COLORS=[['Red','#9d333b'],['Ivory','#ded3ab'],['Gold','#c69032'],['Green','#647c3d'],['Rose','#b26c83'],['Blue','#536f95']],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const GUESTS=[{id:'gorm',name:'Gorm the Drunk',short:'Gorm',portrait:7},{id:'pell',name:'Pell the Shepherd',short:'Pell',portrait:2},{id:'brannoc',name:'Brannoc',short:'Brannoc',portrait:4},{id:'mira',name:'Mira',short:'Mira',portrait:5},{id:'hale',name:'Captain Hale',short:'Hale',portrait:1}];
 if(typeof EASTWARD_RESIDENTS!=='undefined')GUESTS.push(...EASTWARD_RESIDENTS.map(n=>({id:n.id,name:n.name,short:n.short,portraitSrc:'assets/eastward/portrait_'+n.id+'.png'})));
 const MAX_WAGER=Math.floor(Number.MAX_SAFE_INTEGER/4),ROLL_MS=2400;
 let worldResult=null;let mode='color',selection=0,stake=5,wagerMode='fixed',rolling=false,tipsy=0,until=0,rollMotion=null,ambient=null,ambientFaces=[0,2,5],nextAmbient=performance.now()+9000,guestSince=performance.now(),rotationRound=3;
 function data(){
  const t=SAVE.tavern??={};for(const k of ['rounds','won','lost','drinks','rotation'])if(!Number.isFinite(t[k])||t[k]<0)t[k]=0;
  t.npcs=Array.isArray(t.npcs)?t.npcs:[100,100];t.banks??={};for(const [i,id]of ['gorm','tobin'].entries())if(!Number.isFinite(t.banks[id]))t.banks[id]=Math.max(0,t.npcs[i]||0);
  for(const g of GUESTS)if(!Number.isFinite(t.banks[g.id]))t.banks[g.id]=100;
  if(!Array.isArray(t.guestIds)||t.guestIds.length!==2||t.guestIds.some(id=>!GUESTS.some(g=>g.id===id))||t.guestIds[0]===t.guestIds[1])t.guestIds=['gorm','pell'];
  return t;
 }
 function guests(){return data().guestIds.map(id=>GUESTS.find(g=>g.id===id))}
 function payout(kind,pick,faces,bet){if(kind==='color'){const matches=faces.filter(f=>f===pick).length;return matches?bet*(matches+1):0}const high=faces.reduce((s,f)=>s+f+1,0)>=11;return (pick===1)===high?bet*2:0}
 function validBet(n,zero=false){return Number.isSafeInteger(n)&&n>=(zero?0:1)&&n<=MAX_WAGER}
 function settle(){
  const t=data(),p=t.pending;if(!p)return t.last;
  const choices=p.mode==='color'?6:2;
  if(!['color','bones'].includes(p.mode)||!validBet(p.bet)||!Number.isInteger(p.choice)||p.choice<0||p.choice>=choices||!Array.isArray(p.faces)||p.faces.length!==3||p.faces.some(f=>!Number.isInteger(f)||f<0||f>5)||!Array.isArray(p.rivals)||p.rivals.length!==2||p.rivals.some(r=>!validBet(r.bet,true)||!Number.isInteger(r.choice)||r.choice<0||r.choice>=choices)){t.pending=null;save();return null}
  const returned=payout(p.mode,p.choice,p.faces,p.bet),net=returned-p.bet;SAVE.gold+=returned;t.rounds++;t.won+=Math.max(0,net);t.lost+=Math.max(0,-net);
  const rivals=p.rivals.map((r,i)=>{const id=r.id||['gorm','tobin'][i],win=payout(p.mode,r.choice,p.faces,r.bet);t.banks[id]=(t.banks[id]||0)+win;return{...r,id,net:win-r.bet}});
  t.npcs=[t.banks.gorm,t.banks.tobin];t.last={mode:p.mode,faces:p.faces,choice:p.choice,bet:p.bet,net,rivals};t.pending=null;save();return t.last;
 }
 // Paid throws survive reloads. The committed result is credited exactly once.
 settle();rotationRound=data().rounds+3;worldResult=data().last?{mode:data().last.mode,faces:data().last.faces}:{mode:'color',faces:ambientFaces};
 const ov=document.createElement('div');ov.id='tavernGame';ov.className='overlay';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','tavernGameTitle');
 ov.innerHTML=`<div class="box plaque tavern-box"><header><div><span class="tavern-kicker">The Drowsy Wyvern</span><h2 id="tavernGameTitle">At the dice table</h2></div><button id="tavernGameClose" class="ghost" type="button">Back</button></header><div class="tavern-body"><div class="tavern-modes" role="group" aria-label="Game"><button type="button" data-mode="color">Color game</button><button type="button" id="tavernScatterTab">Scatter</button><button type="button" data-mode="bones">High &amp; low</button></div><p id="tavernRules"></p><div class="tavern-dice-tray"><div class="tavern-table-art" aria-hidden="true"></div><div id="tavernDice" aria-label="Last dice result"></div></div><div id="tavernChoices" class="tavern-choices" role="group" aria-label="Your prediction"></div><div class="tavern-wager"><span>Stake</span><div id="tavernStakes" role="group" aria-label="Crowns to wager"></div><strong id="tavernPurse"></strong></div><div class="tavern-custom"><label for="tavernCustomStake">Your amount</label><input id="tavernCustomStake" type="text" inputmode="numeric" autocomplete="off" maxlength="16" placeholder="Whole crowns" aria-describedby="tavernWagerHelp"><span id="tavernWagerHelp" role="status"></span></div><div class="tavern-rivals" id="tavernRivals"></div><p id="tavernResult" role="status" aria-live="polite"></p></div><footer><button id="tavernRoll" type="button">Roll the dice</button><span id="tavernRecord"></span></footer></div>`;document.body.append(ov);
 const rollView=document.createElement('div');rollView.id='tavernRollView';rollView.hidden=true;rollView.className='plaque';rollView.setAttribute('role','status');rollView.setAttribute('aria-live','polite');document.body.append(rollView);
 function describe(kind,pick){return kind==='color'?COLORS[pick][0]:pick?'High (11–18)':'Low (3–10)'}
 function dice(faces){$('tavernDice').innerHTML=faces.map((f,i)=>`<span class="tavern-die" role="img" aria-label="Die ${i+1}: ${mode==='color'?COLORS[f][0]:f+1}" style="background-image:url(assets/features/${mode==='color'?'tavern_dice':'tavern_bone_dice'}.png);background-position:${f*20}% 0"></span>`).join('')}
 function wager(){
  const bank=Math.max(0,Math.floor(SAVE.gold));if(wagerMode==='half')return Math.floor(bank/2);if(wagerMode==='all')return bank;
  if(wagerMode==='custom'){const raw=$('tavernCustomStake').value.trim();if(!/^\d+$/.test(raw))return null;return Number(raw)}return stake;
 }
 function renderWager(){
  const bet=wager(),bank=Math.max(0,Math.floor(SAVE.gold)),valid=validBet(bet)&&bet<=bank;
  ov.querySelectorAll('[data-stake]').forEach(b=>{b.setAttribute('aria-pressed',String(wagerMode==='fixed'&&+b.dataset.stake===stake));b.disabled=rolling});$('tavernScatterTab').disabled=rolling;
  ov.querySelectorAll('[data-share]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.share===wagerMode));b.disabled=rolling});
  $('tavernCustomStake').disabled=rolling;$('tavernCustomStake').setAttribute('aria-invalid',String(wagerMode==='custom'&&!valid));
  $('tavernPurse').textContent=bank.toLocaleString()+' crowns';$('tavernRoll').disabled=rolling||!valid;$('tavernRoll').textContent=rolling?'Rolling…':valid?'Wager '+bet.toLocaleString()+' crowns':'Choose your stake';$('tavernGameClose').disabled=rolling;
  $('tavernWagerHelp').textContent=bank<1?'Your purse is empty.':!valid?`Enter whole crowns from 1 to ${Math.min(bank,MAX_WAGER).toLocaleString()}.`:`${bet.toLocaleString()} crowns on ${describe(mode,selection).toLowerCase()}.`;
 }
 function render(){
  const t=data(),last=t.last?.mode===mode?t.last:null;ov.querySelectorAll('[data-mode]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.mode===mode));b.disabled=rolling});
  $('tavernRules').textContent=mode==='color'?'Choose a color. Three dice roll onto the table. Each match pays one stake in profit, with your stake returned. No match loses the stake.':'Predict three bone dice: low is 3–10, high is 11–18. A correct call pays one stake in profit, with your stake returned.';
  const choices=mode==='color'?COLORS.map((c,i)=>[c[0],i,c[1]]):[['Low · 3–10',0,'#647c3d'],['High · 11–18',1,'#9d333b']];
  $('tavernChoices').innerHTML=choices.map(([name,i,color])=>`<button type="button" data-choice="${i}" aria-pressed="${i===selection}" style="--bet-color:${color}"${rolling?' disabled':''}>${UPDATE_ART.icon(mode==='color'?'tavern_dice':'tavern_bone_dice',mode==='color'?i:i?5:0,'tavern-choice-art')}<span class="choice-label">${name}</span></button>`).join('');
  $('tavernStakes').innerHTML=[5,10,25].map(n=>`<button type="button" data-stake="${n}">${UPDATE_ART.icon('coin_spin',0,'tavern-stake-art')}<span>${n}</span></button>`).join('')+'<button type="button" data-share="half">50%</button><button type="button" data-share="all">All in</button>';
  renderWager();$('tavernRivals').innerHTML=guests().map(g=>{const r=(rolling?t.pending?.rivals:last?.rivals)?.find(r=>r.id===g.id);return `<div><span class="tavern-portrait" aria-hidden="true" style="${g.portraitSrc?'background-image:url('+g.portraitSrc+');background-size:100% 100%;background-position:0 0':'background-position:'+g.portrait*12.5+'% 0'}"></span><div><b>${g.short}</b><small>${r?describe(mode,r.choice)+' · '+r.bet.toLocaleString()+' crowns':'Ready for the next throw'}</small><small>${Math.floor(t.banks[g.id]).toLocaleString()} crowns at the table</small></div></div>`}).join('');
  if(!rolling){dice(last?.faces||ambientFaces);$('tavernResult').textContent=last?(last.net>0?'You won '+last.net.toLocaleString()+' crowns.':'You lost '+last.bet.toLocaleString()+' crowns.')+' Tobin gathers the dice. “Another throw?”':guests().map(g=>g.short).join(' and ')+' are waiting at the felt table.'}
  $('tavernRecord').textContent=t.rounds+' rounds · '+Math.floor(t.won).toLocaleString()+' won · '+Math.floor(t.lost).toLocaleString()+' lost';
 }
 function rotateGuests(){
  if(rolling)return false;const t=data();t.rotation++;t.guestIds=[GUESTS[t.rotation%GUESTS.length].id,GUESTS[(t.rotation+2)%GUESTS.length].id];for(const id of t.guestIds)if(t.banks[id]<1)t.banks[id]=100;
  guestSince=performance.now();rotationRound=t.rounds+3;save();if(G.scene?.id==='tavern')syncGuests(G.scene);if(!ov.hidden)render();return true;
 }
 function maybeRotate(){if(!rolling&&(performance.now()-guestSince>=75000||data().rounds>=rotationRound))rotateGuests()}
 function open(){if(G.scene?.id!=='tavern'||rolling)return;if(!$('dlg').hidden)closeDialog();if(G.modal)return;maybeRotate();G.modal=true;clearKeys();ov.hidden=false;render();$('tavernGameClose').focus({preventScroll:true});sfx('blip')}
 function close(){if(rolling)return;ov.hidden=true;G.modal=false;clearKeys()}
 function roll(){
  if(rolling||ov.hidden||G.scene?.id!=='tavern')return;const bet=wager();if(!validBet(bet)||bet>Math.floor(SAVE.gold)){renderWager();return}maybeRotate();
  const t=data(),rivals=guests().map(g=>({id:g.id,name:g.short,choice:Math.floor(Math.random()*(mode==='color'?6:2)),bet:Math.min(Math.floor(t.banks[g.id]),bet)}));
  pay(bet);rivals.forEach(r=>t.banks[r.id]-=r.bet);t.pending={mode,choice:selection,bet,faces:Array.from({length:3},()=>Math.floor(Math.random()*6)),rivals};save();rolling=true;ambient=null;render();
  rollMotion={start:performance.now(),duration:ROLL_MS,mode,faces:t.pending.faces,camera:{x:G.cam.x,y:G.cam.y}};ov.hidden=true;rollView.hidden=false;rollView.textContent=`Tobin rolls the dice · ${bet.toLocaleString()} crowns on ${describe(mode,selection).toLowerCase()}`;clearKeys();
  setTimeout(()=>{const camera=rollMotion?.camera;settle();ambientFaces=data().last.faces;worldResult={mode:data().last.mode,faces:ambientFaces};rolling=false;rollMotion=null;rollView.hidden=true;if(camera){G.cam.x=camera.x;G.cam.y=camera.y}nextAmbient=performance.now()+12000;ov.hidden=false;render();$('tavernRoll').focus({preventScroll:true});sfx(data().last.net>0?'coin':'blip')},ROLL_MS);
 }
 ov.addEventListener('click',e=>{if(e.target===ov)return close();if(e.target.closest('#tavernGameClose'))return close();if(e.target.closest('#tavernScatterTab')&&!rolling)return TAVERN_SCATTER.open(true);if(e.target.closest('#tavernRoll'))return roll();if(rolling)return;const m=e.target.closest('[data-mode]'),c=e.target.closest('[data-choice]'),s=e.target.closest('[data-stake]'),share=e.target.closest('[data-share]');if(m){mode=m.dataset.mode;selection=0}else if(c)selection=+c.dataset.choice;else if(s){stake=+s.dataset.stake;wagerMode='fixed';$('tavernCustomStake').value=''}else if(share){wagerMode=share.dataset.share;$('tavernCustomStake').value=''}else return;render()});
 $('tavernCustomStake').addEventListener('input',()=>{wagerMode='custom';renderWager()});$('tavernCustomStake').addEventListener('focus',clearKeys);$('tavernCustomStake').addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Enter'){e.preventDefault();roll()}if(e.code==='Escape'){e.preventDefault();close()}});
 addEventListener('keydown',e=>{if((rolling||!ov.hidden)&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!rolling)close()}},true);
 function guestMenu(g){dialog(g.name,'“Sit down, knight. Color dice, or a throw of high and low?”',[{label:'Play at the table',fn:open},{label:'Talk with '+g.short,fn:()=>NPCX.hub(g.id)},{label:'Step away'}],'At the dice table')}
 function syncGuests(sc){
  const signature=data().guestIds.join('|');if(sc._tavernGuests===signature)return;sc._tavernGuests=signature;
  sc.npcs=sc.npcs.filter(n=>!n.tavernGuest&&n.name!=='Gorm the Drunk');sc.inter=sc.inter.filter(i=>!i.npc?.tavernGuest&&i.name!=='Gorm the Drunk');
  guests().forEach((g,i)=>{const n=mkNpc({id:'tavern_guest_'+g.id,name:g.name,x:460+i*60,y:g.id==='gorm'?220:445,face:g.id==='gorm'?Math.PI/2:-Math.PI/2,look:INTERIORS.tavern.extra.look});n.tavernGuest=true;n.seat={x:460+i*60,y:g.id==='gorm'?220:356};n.moving=true;sc.npcs.push(n);sc.inter.push({npc:n,name:g.name,label:'Join',range:64,fn:()=>guestMenu(g)})});
 }
 function drawTableDice(){
  const motion=rollMotion||ambient,kind=motion?.mode||worldResult.mode,faces=motion?.faces||worldResult.faces,elapsed=motion?Math.max(0,(performance.now()-motion.start)/motion.duration):1;
  for(let i=0;i<3;i++){
   const u=reduced.matches?1:clamp((elapsed-i*.045)/(1-i*.045),0,1),endX=462+i*30,endY=[280,289,281][i],ease=1-Math.pow(1-u,3),x=427+i*7+(endX-427-i*7)*ease,bounce=Math.abs(Math.sin(u*Math.PI*3.2))*(1-u)*11,y=240+(endY-240)*ease-bounce;
   // drawn at the die's real position (rotating about it), so the art's off-screen check sees where it really is
   cx.save();if(u<.86&&!reduced.matches){cx.translate(x,y);cx.rotate(Math.sin(u*14+i)*.2*(1-u));cx.translate(-x,-y)}
   if(motion&&u<.86&&!reduced.matches)UPDATE_ART.draw(kind==='color'?'tavern_color_roll':'tavern_bone_roll',Math.floor(u*18+i*2)%8,0,x,y,15,cx,false,true);
   else UPDATE_ART.draw(kind==='color'?'tavern_dice':'tavern_bone_dice',faces[i],0,x,y,15,cx,false,true);cx.restore();
  }
 }
 const updateGame=update;update=function(dt){const result=updateGame.apply(this,arguments);if(!G.started||G.scene?.id!=='tavern')return result;maybeRotate();syncGuests(G.scene);
  for(const n of G.scene.npcs)if(n.tavernGuest){const d=n.seat.y-n.y;if(Math.abs(d)>1){n.y+=Math.sign(d)*Math.min(Math.abs(d),dt*38);n.face=-Math.PI/2;n.moving=true;n.walk+=dt*7}else n.moving=false}
  if(ambient&&performance.now()-ambient.start>=ambient.duration){ambientFaces=ambient.faces;worldResult={mode:ambient.mode,faces:ambientFaces};ambient=null;nextAmbient=performance.now()+14000}
  if(!G.modal&&!rolling&&!ambient&&performance.now()>=nextAmbient)ambient={start:performance.now(),duration:1900,mode:'color',faces:Array.from({length:3},()=>Math.floor(Math.random()*6))};return result;
 };
 const renderGame=window.render;window.render=function(){const previousS=S;if(rolling&&G.scene?.id==='tavern'){S=Math.max(.5,Math.min(2.8,(W-36)/200,(H-180)/190));G.cam.x=490;G.cam.y=285}try{return renderGame.apply(this,arguments)}finally{S=previousS}};

 function drink(strength,cost){if(G.scene?.id!=='tavern'||!canPay(cost))return;pay(cost);data().drinks++;tipsy=Math.min(3,tipsy+strength);until=G.time+60+tipsy*20;save();sfx('drink');drinkMenu()}
 function water(){tipsy=0;until=0;sfx('drink');drinkMenu()}
 function drinkMenu(){dialog('The Drowsy Wyvern',tipsy?'The room has a pleasant wobble. A cup of water will clear your head.':'Tobin sets a tankard on the oak counter. “Ale, cider, or something for the road?”',[
  {label:'House ale · a foaming tankard',cost:'8 crowns',disabled:!canPay(8),fn:()=>drink(1,8)},
  {label:'Spiced cider · stronger than it looks',cost:'12 crowns',disabled:!canPay(12),fn:()=>drink(2,12)},
  {label:'Water · clear your head',fn:water},{label:'Join the dice table',fn:open},{label:'Ask to play Scatter',fn:()=>TAVERN_SCATTER.open()},...(window.FARM_KITCHEN?[window.FARM_KITCHEN()]:[]),{label:'Stew and village rumors',fn:talkTavern},{label:'Talk with Tobin',fn:()=>NPCX.hub('tobin')},{label:'Step away'}],'Tobin’s bar');$('dlgName').insertAdjacentHTML('afterbegin',UPDATE_ART.icon('tavern_mugs',tipsy?1:0,'tavern-menu-mug'))}
 function gormMenu(){dialog('Gorm the Drunk','“Color dice, or high and low? Sit down. Tobin promises these dice are honest.”',[{label:'Play at the table',fn:open},{label:'Talk with Gorm',fn:()=>NPCX.hub('gorm')},{label:'Not this round.'}],'At the dice table')}
 INTERIORS.tavern.furn=INTERIORS.tavern.furn.filter(f=>!(f[0]==='table'&&f[1]===470&&f[2]===290));
 const originalFurn=furn;furn=function(k,x,y){if(k==='hearth'&&G.scene?.id==='tavern'&&COTTAGE_ART.hearth(x,y))return;return originalFurn.apply(this,arguments)};
 const build=buildInterior;buildInterior=function(id){const sc=build.apply(this,arguments);if(id!=='tavern')return sc;
  sc.props=sc.props.filter(p=>p.y!==212);sc.walls=sc.walls.filter(w=>!(w.x===150&&w.y===182&&w.w===110&&w.h===30));
  sc.props.push({y:212,draw:()=>UPDATE_ART.draw('tavern_bar',0,0,205,212,190)});sc.walls.push({x:120,y:188,w:170,h:24});
  sc.props.push({y:330,draw:()=>UPDATE_ART.draw('tavern_color_table',0,0,490,330,164)});sc.walls.push({x:425,y:285,w:130,h:45});
  sc.props.push({y:72,draw:()=>UPDATE_ART.draw('tavern_sign',0,0,330,72,44)});   // on the open wall right of the bar, clear of Tobin's name and quest mark
  for(const[x,y,c]of [[152,250,0],[250,250,0],[460,355,1],[520,355,1]]){sc.props.push({y,draw:()=>UPDATE_ART.draw('tavern_stools',c,0,x,y,25)});sc.walls.push({x:x-8,y:y-7,w:16,h:7})}
  for(const it of sc.inter){if(it.name==='Old Tobin')it.fn=drinkMenu;if(it.name==='Gorm the Drunk')it.fn=gormMenu}
  sc.inter.push({x:205,y:235,label:'Order',name:'Tobin’s bar',fn:drinkMenu,range:78},{x:490,y:385,label:'Play',name:'The dice table',fn:open,range:78});sc.props.push({y:331,draw:drawTableDice});TAVERN_SCATTER.addCabinet(sc);syncGuests(sc);return sc};
 const playerUpdate=updatePlayer;updatePlayer=function(dt){if(tipsy&&G.time>=until)tipsy=0;const active=tipsy&&!G.scene.combat,st=P.st,speed=st.move;if(active)st.move*=1-tipsy*.04;let r;try{r=playerUpdate.apply(this,arguments)}finally{st.move=speed}if(active&&P.moving&&!reduced.matches){const sway=Math.sin(G.time*3.1)*tipsy*7*dt;P.x-=Math.sin(P.face)*sway;P.y+=Math.cos(P.face)*sway;collideRects(P,G.scene.walls)}return r};
 const draw=drawPlayer;drawPlayer=function(){const active=tipsy&&G.time<until&&!G.scene.combat;if(active&&!reduced.matches){cx.save();cx.translate(P.x,P.y);cx.rotate(Math.sin(G.time*2.3)*tipsy*.012);cx.translate(-P.x,-P.y);draw.apply(this,arguments);cx.restore()}else draw.apply(this,arguments);if(active)UPDATE_ART.draw('tavern_dizzy',reduced.matches?0:Math.floor(G.time*7)%6,0,P.x,P.y-55,40)};
 function snapshot(){return{tipsy:tipsy&&G.time<until?tipsy:0,remaining:Math.max(0,until-G.time)}}
 function restore(s){tipsy=Math.max(0,Math.min(3,s?.tipsy||0));until=G.time+Math.max(0,s?.remaining||0)}
 return{snapshot,restore,open,close,roll,drink,water,drinkMenu,gormMenu,payout,settle,data,rotateGuests,guests,wager,drawTableDice,get rollMotion(){return rollMotion},get tipsy(){return G.time<until?tipsy:0},get rolling(){return rolling}};
})();
