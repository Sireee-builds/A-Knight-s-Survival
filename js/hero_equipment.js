/* Real generated outfit sheets. Saved items and combat values remain authoritative. */
const HERO_GEAR=(()=>{
 UPDATE_ART.register('beginner_clothes',[96,96],[1,1],'assets/hero_equipment/beginner_clothes.png');
 for(const name of ['held_dagger','held_raven_dagger'])UPDATE_ART.register(name,[96,96],[1,1],'assets/hero_equipment/'+name+'.png');
 const families=['beginner','plate','heavy','leather','robe','thorn'],states=['walk','attack','roll'];
 for(const f of families)for(const s of states)UPDATE_ART.register('outfit_'+f+'_'+s,[128,128],[3,4],'assets/hero_equipment/'+f+'_'+s+'.png');
 function family(){const a=GEAR.worn('a');return !a.uid&&!(SAVE.armor|0)?'beginner':families.includes(a.b)?a.b:'plate'}
 function pose(){let state='walk',dir=heroDir(P.face),col=0,progress=0;
  if(P.dodgeT>0){state='roll';dir=heroDir(Math.atan2(P.dvy,P.dvx));progress=1-P.dodgeT/.24;col=progress<.25?0:progress<.75?1:2}
  else if(P.atkT>0){state='attack';dir=heroDir(P.swingAng);progress=1-P.atkT/P.atkDur;col=progress<.3?0:progress<.72?1:2}
  else if(P.skillT>0)dir=[0,2,3,1][Math.floor(P.spin/1.3)%4];
  else if(P.moving)col=[1,0,2,0][Math.floor(P.walk/Math.PI)%4];
  return{state,dir,col,progress,spinning:P.skillT>0&&state==='walk',spinAngle:P.spin};
 }
 function ready(){return states.every(s=>UPDATE_ART.has('outfit_'+family()+'_'+s))}
 // Grip coordinates are measured in the actual generated 96px item artwork.
 const grips={sword:[22,68,-.785,43],spear:[26,66,-.785,60],daggers:[24,69,-.785,30],hammer:[23,70,-.785,48],axe:[26,70,-1.08,45]};
 const named={lantern_sabre:[77,18,2.36,44],thorn_pike:[28,69,-.785,64],raven_talons:[24,69,-.785,32],hearthbreaker:[74,74,-2.36,49]};
 const idleAngles=[2.0,2.15,1.0,.9];
 const strikeAngles=[[-2.0,2.0,2.2],[-2.5,Math.PI,2.15],[-.6,0,1.0],[-.2,-Math.PI/2,.9]];
 function attachment(f,p){return HERO_HANDS[f][p.state==='attack'?'attack':'walk'][p.dir*3+p.col]}
 function weapon(g,it,p,f,secondary=false){if(p.state==='roll')return;
  const hand=attachment(f,p),point=secondary?hand.left:hand.right;if(!point)return;
  const daggers=it.b==='daggers',key=it.pattern==='raven_talons'?'held_raven_dagger':'held_dagger';
  const icon=daggers&&UPDATE_ART.has(key)?UPDATE_ART.images[key]:GEAR.icon(it);
  const data=daggers&&UPDATE_ART.has(key)?[48,76,-Math.PI/2,it.pattern==='raven_talons'?30:26]:named[it.pattern]||grips[it.b]||grips.sword;
  let ang=p.state==='attack'?strikeAngles[p.dir][p.col]:idleAngles[p.dir];
  if(it.b==='spear'&&p.state==='attack')ang=[Math.PI/2,Math.PI,0,-Math.PI/2][p.dir];
  if(p.spinning)ang=p.spinAngle;
  if(secondary)ang=p.dir===0?1.1:ang+.25;
  // Both translation and pose timing come from this exact body frame, including preview.
  const hx=(point[0]-64)*.7,hy=(point[1]-116)*.7;
  g.save();g.translate(hx,hy);g.rotate(ang-data[2]);g.scale(data[3]/96,data[3]/96);g.drawImage(icon,-data[0],-data[1],96,96);g.restore();
 }
 function body(g,f,p,white=false){const key='outfit_'+f+'_'+p.state,im=white?UPDATE_ART.white[key]:UPDATE_ART.images[key];g.drawImage(im,p.col*128,p.dir*128,128,128,-64*.7,-116*.7,128*.7,128*.7)}
 function palm(g,f,p,flash,box){if(!box)return;const key='outfit_'+f+'_'+p.state,im=flash?UPDATE_ART.white[key]:UPDATE_ART.images[key],[x,y,r,b]=box;g.drawImage(im,p.col*128+x,p.dir*128+y,r-x,b-y,(x-64)*.7,(y-116)*.7,(r-x)*.7,(b-y)*.7)}
 function avatar(g,f,p,flash=false){const it=GEAR.worn('w'),hand=attachment(f,p),paired=it.b==='daggers';
  if(p.dir===3){weapon(g,it,p,f);if(paired)weapon(g,it,p,f,true)}
  body(g,f,p,flash);
  if(p.dir!==3){weapon(g,it,p,f);if(paired)weapon(g,it,p,f,true);if(p.state!=='roll'){palm(g,f,p,flash,hand.box);if(paired)palm(g,f,p,flash,hand.leftBox)}}
 }
 function drawWorld(){if(!P||!ready())return false;const f=family(),p=pose(),t=G.time;
  P.outfitTrail=P.outfitTrail||[];if(p.state==='roll'&&(!P.outfitTrailT||t-P.outfitTrailT>.04)){P.outfitTrailT=t;P.outfitTrail.push({x:P.x,y:P.y,t,f,p:{...p}})}
  P.outfitTrail=P.outfitTrail.filter(v=>t-v.t<.22);
  for(const v of P.outfitTrail){cx.save();cx.translate(v.x,v.y+2);cx.globalAlpha=.2*(1-(t-v.t)/.22);body(cx,v.f,v.p,true);cx.restore()}
  shadow(P.x,P.y+1,12,4.5);cx.save();cx.imageSmoothingEnabled=false;cx.translate(Math.round(P.x),Math.round(P.y+2));
  if(P.inv>0&&P.dodgeT<=0&&Math.floor(t*20)%2===0&&RUN)cx.globalAlpha=.45;
  avatar(cx,f,p,P.flash>0);cx.restore();return true;
 }
 function drawPreview(c){if(!ready())return false;const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.save();g.imageSmoothingEnabled=false;g.translate(c.width/2,c.height-12);g.scale(3.5,3.5);avatar(g,family(),{state:'walk',dir:0,col:0,progress:0});g.restore();return true}
 return{family,pose,ready,drawWorld,drawPreview,attachment};
})();
