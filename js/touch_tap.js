/* Touch pointers are independent: one floating stick, plus any held action. */
const MOBILE_INPUT=(()=>{
  const host=$('touch'), actions=$('touchActions'), stick=$('touchStick'), knob=$('touchKnob');
  const strike=$('bAtk'), roll=$('bDodge'), spin=$('bSkill'), heal=$('bPot'), interact=$('bAct');
  const interactionLabel=interact.querySelector('.touch-label'), count=$('potN');
  const spinShade=spin.querySelector('.cd'), rollShade=roll.querySelector('.cd');
  const wallet=$('mobileWallet'),clock=$('mobileClock'),gold=$('mobileCrowns'),shards=$('mobileShards');
  const amount=new Intl.NumberFormat('en-US');
  const pointers=new Map(), striking=new Set();
  const STICK_LIMIT=39, DEAD_ZONE=9;
  let strikeUntil=0, queuedWasCombat=false, lastPrompt='';

  const ready=()=>G.started&&!G.modal&&!G.fadeDir&&!!P&&!P.dead&&!!G.scene;
  const isTouch=e=>e.pointerType==='touch'||e.pointerType==='pen';
  const radius=()=>H<440?33:STICK_LIMIT;
  const setText=(node,value)=>{if(node.textContent!==value)node.textContent=value};
  const setHidden=(node,value)=>{if(node.hidden!==value)node.hidden=value};
  function capture(node,id){
    pointers.set(id,node);
    try{node.setPointerCapture(id)}catch{}
  }
  function placeStick(dx=0,dy=0){
    stick.style.transform=`translate3d(${Math.round(IN.jox)}px,${Math.round(IN.joy)}px,0)`;
    knob.style.transform=`translate3d(${Math.round(dx)}px,${Math.round(dy)}px,0)`;
  }
  function startStrike(id){
    if(id!==undefined)striking.add(id);
    IN.touchAtk=striking.size>0;
    if(G.scene?.combat){strikeUntil=G.time+.27;queuedWasCombat=true}
  }
  function consumeStrike(){strikeUntil=0;queuedWasCombat=false}
  function endStick(){
    IN.jid=null;IN.jActive=false;IN.jx=IN.jy=0;
    setHidden(stick,true);
  }
  function reset(){
    endStick();
    striking.clear();IN.touchAtk=false;consumeStrike();
    for(const [id,node] of [...pointers]){
      pointers.delete(id);
      node.classList.remove('on');
      if(node.hasPointerCapture(id))node.releasePointerCapture(id);
    }
  }
  function end(event){
    const id=event.pointerId,node=pointers.get(id);
    if(!node)return;
    pointers.delete(id);
    node.classList.remove('on');
    if(id===IN.jid)endStick();
    if(striking.delete(id)){
      IN.touchAtk=striking.size>0;
      if(event.type!=='pointerup'&&!IN.touchAtk)consumeStrike();
    }
  }

  cv.addEventListener('pointerdown',event=>{
    if(!isTouch(event)||!ready())return;
    if(!G.touch)enableTouch();
    if(event.clientX<W*.55){
      if(IN.jid!==null)return;
      event.preventDefault();
      capture(cv,event.pointerId);
      IN.jid=event.pointerId;IN.jActive=true;IN.jx=IN.jy=0;
      IN.jox=event.clientX;IN.joy=event.clientY;
      placeStick();setHidden(stick,false);
    }else if(G.scene.combat){
      event.preventDefault();
      capture(cv,event.pointerId);
      startStrike(event.pointerId);
    }
  });
  addEventListener('pointermove',event=>{
    if(event.pointerId!==IN.jid)return;
    if(!ready()){reset();return}
    const dx=event.clientX-IN.jox,dy=event.clientY-IN.joy,n=Math.hypot(dx,dy),r=radius();
    const x=n?dx/n:0,y=n?dy/n:0;
    if(n>r){IN.jox=event.clientX-x*r;IN.joy=event.clientY-y*r}
    const force=clamp((n-DEAD_ZONE)/(r-DEAD_ZONE),0,1);
    IN.jx=x*force;IN.jy=y*force;
    placeStick(x*Math.min(n,r),y*Math.min(n,r));
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])addEventListener(type,end,true);
  addEventListener('resize',reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});

  function bind(button,activate){
    button.addEventListener('pointerdown',event=>{
      if(!ready()||button.hidden||button.disabled||event.button!==0)return;
      if([...pointers.values()].includes(button))return;
      event.preventDefault();event.stopPropagation();auInit();
      capture(button,event.pointerId);button.classList.add('on');activate(event.pointerId);
    });
    button.addEventListener('click',event=>{
      if(event.detail===0&&ready()&&!button.hidden&&!button.disabled){auInit();activate()}
    });
    button.addEventListener('contextmenu',event=>event.preventDefault());
  }
  bind(strike,startStrike);
  bind(roll,()=>press('dodge'));
  bind(spin,()=>press('skill'));
  bind(heal,()=>press('pot'));
  bind(interact,()=>press('act'));

  function sync(){
    const available=ready();
    document.body.classList.toggle('mobile-modal',!!G.modal);
    if(!available&&(pointers.size||IN.jActive||strikeUntil))reset();
    setHidden(host,!available);
    setHidden(wallet,!available);
    setHidden(clock,!available||!!G.scene?.combat);
    if(!available)return;
    setText(gold,amount.format(RUN?Math.floor(RUN.gold):SAVE.gold));
    setText(shards,amount.format(RUN?RUN.shards:SAVE.shards));
    const combat=G.scene.combat,prompt=G.prompt;
    if(queuedWasCombat&&!combat)consumeStrike();
    actions.classList.toggle('in-combat',!!combat);
    for(const btn of [strike,roll,spin,heal])setHidden(btn,!combat);
    setHidden(interact,!prompt);
    if(prompt){
      const label=prompt.label||'Use', full=prompt.name?label+' '+prompt.name:label;
      if(lastPrompt!==full){
        setText(interactionLabel,label);
        interact.setAttribute('aria-label',full);lastPrompt=full;
      }
    }
    if(!combat)return;
    heal.disabled=SAVE.potions<=0;
    setText(count,'×'+SAVE.potions);
    for(const [button,shade,remaining,total] of [[spin,spinShade,P.skillCD,P.st.skillCD],[roll,rollShade,P.dodgeCD,P.st.dodgeCD]]){
      button.disabled=remaining>0;
      const cover=clamp(remaining/(total||1),0,1).toFixed(2);
      if(shade.dataset.cover!==cover){shade.dataset.cover=cover;shade.style.transform='scaleY('+cover+')'}
    }
  }
  function showClock(title,night){
    setText(clock,title);
    if(clock.dataset.night!==String(night))clock.dataset.night=String(night);
  }
  return {sync,reset,consumeStrike,showClock,strikeQueued:()=>queuedWasCombat&&G.time<strikeUntil};
})();
