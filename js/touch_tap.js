// Ravenmoor: tap-to-strike touch controls.
// On touch screens there is no Strike button. Tap anywhere on the screen to strike;
// hold a finger down to keep swinging (three-hit combo). Drag on the left side to move.
// A quick tap on the left side also strikes, and a second finger strikes while you move.
(function(){
  const TAP_MS=230,TAP_PX=14;
  const holds=new Set();          // touch pointers that are holding a strike
  let stick=null;                 // {id,x,y,t} of the finger that started the joystick
  let pulse=0;                    // a quick tap's strike, kept until the swing starts (max 0.4s)
  function face(sx,sy){           // without a foe nearby, swing toward the tapped spot
    if(typeof P==='undefined'||!P)return;
    if(typeof nearestEnemy==='function'&&nearestEnemy(P.x,P.y,190))return;
    const w=screenToWorld(sx,sy);P.face=Math.atan2(w.y-(P.y-14),w.x-P.x)}
  function sync(){IN.touchAtk=holds.size>0||pulse>0}
  cv.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
    if(e.pointerId===IN.jid){stick={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};return}
    holds.add(e.pointerId);face(e.clientX,e.clientY);sync()});
  const end=e=>{
    if(holds.delete(e.pointerId)){sync();return}
    if(stick&&stick.id===e.pointerId){
      const quick=performance.now()-stick.t<TAP_MS&&Math.hypot(e.clientX-stick.x,e.clientY-stick.y)<TAP_PX;
      stick=null;
      if(quick&&e.type==='pointerup'){face(e.clientX,e.clientY);pulse=0.4;sync()}}};
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  const _update=update;
  update=function(dt){const before=P?P.atkT:0;const r=_update.apply(this,arguments);
    if(pulse>0){pulse-=dt;if(P&&P.atkT>before)pulse=0;if(pulse<=0){pulse=0;sync()}}return r};
  const _clear=clearKeys;
  clearKeys=function(){holds.clear();pulse=0;stick=null;return _clear.apply(this,arguments)};
})();
