/* Equipment appearances and purchased weaponless armor. */
const HERO_APPEARANCE=(()=>{
  const armorPrice=69969;
  const elemental=[
    ['thornwick','Thornwick Armor'],['ashenhold','Ashenhold Armor'],
    ['reedhaven','Reedhaven Armor'],['astravale','Astravale Armor'],
    ['aurelhaven','Aurelhaven Armor']
  ].map(([region,name])=>({id:'elemental-'+region,region,name,cost:armorPrice}));
  const outfits=[
    {id:'thornwick',name:'Thornwick Knight',hint:'Starting outfit',available:()=>true},
    {id:'ashenhold',name:'Ashenhold Emberplate',hint:'Unlock Ashenhold in Chapter 10',available:()=>ASHENHOLD.unlocked()},
    {id:'reedhaven',name:'Reedhaven Riverguard',hint:'Unlock Reedhaven in Chapter 20',available:()=>REEDHAVEN.unlocked()},
    {id:'astravale',name:'Astravale Starforged',hint:'Unlock Astravale with the chart in Chapter 30',available:()=>ASTRAVALE.unlocked()},
    {id:'aurelhaven',name:'Aurelhaven Dawnplate',hint:'Unlock Aurelhaven in Chapter 40',available:()=>AURELHAVEN.unlocked()},
    ...elemental
  ];
  const findOutfit=id=>outfits.find(outfit=>outfit.id===id);
  const wingCycle=[0,0,0,0,1,1,2,3,3,0,0,0,0,0,0,1,2,3];
  const reedCycle=[0,1,2,2,3,0];
  const sunCrown=[
    [128,34,80,87],[142,35,50,84],[114,35,50,84],[128,34,80,87]
  ];
  const starGlints=[
    [[111,108],[146,108]],[[120,109],[137,129]],
    [[136,109],[119,129]],[[111,109],[145,109]]
  ];
  const images=new Map();
  const actions=['walk','attack','roll','spin'];
  const cellW=256,cellH=224,footX=128,footY=176,scale=.5;
  const spinUnit=Math.PI/4;
  const thornwickRearDaggers='equipped/thornwick/daggers_rear_attack';
  function load(name){
    if(!images.has(name)){
      const im=new Image();
      images.set(name,im);
      im.addEventListener('load',()=>window.dispatchEvent(new Event('heroappearanceload')));
      const revision=name.endsWith('_attack')?'?v=white-trails':'';
      im.src='assets/hero_appearance/'+name+'.webp'+revision;
    }
    const im=images.get(name);
    return im.naturalWidth?im:null;
  }
  function purchases(){return Array.isArray(SAVE.cosmeticPurchases)?SAVE.cosmeticPurchases:[]}
  function unlocked(id){
    const outfit=findOutfit(id);
    return !!outfit&&(outfit.cost?purchases().includes(id):outfit.available());
  }
  function selected(){
    const id=SAVE.cosmeticChoice;
    return id&&unlocked(id)?id:'thornwick';
  }
  function family(item=GEAR.worn('w')){
    return Object.hasOwn(GEAR.WEAPONS,item?.b)?item.b:'sword';
  }
  function sprite(id,weapon,action){
    return load('equipped/'+id+'/'+weapon+'_'+action);
  }
  function armorAsset(region,name){return load('elemental/'+region+'/'+name)}
  function armorIdle(region){return region==='reedhaven'?'idle-left':'idle'}
  function warm(id=selected()){
    const region=findOutfit(id)?.region;
    if(region){
      for(const name of [armorIdle(region),'walk','punch'])armorAsset(region,name);
      if(region==='reedhaven')armorAsset(region,'idle-right');
      if(region==='astravale')for(const name of ['star-ring','star-glints','armor-glow'])armorAsset(region,name);
      if(region==='aurelhaven')for(const name of ['wings','sun-halo','armor-glow'])armorAsset(region,name);
      load('spin_effect');
      return;
    }
    const weapon=family();
    for(const action of actions)sprite(id,weapon,action);
    if(id==='thornwick'&&weapon==='daggers')load(thornwickRearDaggers);
    load('spin_effect');
  }
  function choose(id){
    if(!unlocked(id))return false;
    SAVE.cosmeticChoice=id;
    warm(id);
    save();
    return true;
  }
  function buy(id){
    const outfit=findOutfit(id);
    if(!outfit?.cost||unlocked(id)||!(SAVE.gold>=outfit.cost))return false;
    SAVE.gold-=outfit.cost;
    SAVE.cosmeticPurchases=[...purchases(),id];
    choose(id);
    sfx('buy');
    return true;
  }
  function frame(g,im,col,row,offset=[0,0],factor=1){
    const size=scale*factor;
    g.drawImage(im,col*cellW,row*cellH,cellW,cellH,
      snapPx((offset[0]-footX)*size),snapPx((offset[1]-footY)*size),cellW*size,cellH*size);
  }
  function walkColumn(p){
    if(!p.walking)return 0;
    // Each foot gets a stride and a brief passing pose before the other foot leads.
    const phase=p.walk/Math.PI/2;
    if(phase%1>=.78)return 0;
    return Math.floor(phase)%2===0?1:2;
  }
  function effect(g,im,col,srcW,srcH,x,y,w,h){
    if(im)g.drawImage(im,col*srcW,0,srcW,srcH,
      snapPx((x-footX)*scale),snapPx((y-footY)*scale),w*scale,h*scale);
  }
  function armorDraw(g,region,im,dir,col,action,time,idleTime){
    const phase=Math.floor(time/.115)%8;
    const bob=action==='walk'?-(col%2):0;
    if(region==='aurelhaven'){
      // The head-mounted sun shows its narrow profile from either side.
      const [x,y,w,h]=sunCrown[dir];
      effect(g,armorAsset(region,'sun-halo'),phase,84,92,x-w/2,y+bob,w,h);
      const wings=armorAsset(region,'wings');
      if(wings){
        const wingCol=action==='idle'?wingCycle[Math.floor(idleTime/.17)%wingCycle.length]:0;
        frame(g,wings,wingCol,dir);
      }
    }
    frame(g,im,col,dir);
    if(region==='astravale'||region==='aurelhaven'){
      const emission=armorAsset(region,'armor-glow');
      if(emission){
        const bank=action==='walk'?1:action==='punch'?2:0;
        const alpha=g.globalAlpha;
        g.globalAlpha*=.65+.32*Math.sin(time*3.75);
        frame(g,emission,bank*4+col,dir);
        g.globalAlpha=alpha;
      }
    }
    if(region==='astravale'){
      effect(g,armorAsset(region,'star-ring'),phase,96,50,[86,82,90,86][dir],13+bob,84,42);
      const glint=armorAsset(region,'star-glints');
      starGlints[dir].forEach(([x,y],i)=>effect(g,glint,(phase+i*4)%8,40,40,x-11,y-11+bob,22,22));
    }
  }
  let idlePlayer=null,idleRegion=null,idleStarted=0,reedMotion=null,nextReedMotion=0;
  function armorIdleTime(p,region,idle){
    if(!idle){idlePlayer=null;return 0}
    if(idlePlayer!==p||idleRegion!==region||G.time<idleStarted){
      idlePlayer=p;
      idleRegion=region;
      idleStarted=G.time;
      reedMotion=null;
      nextReedMotion=.75+Math.random()*.7;
    }
    return G.time-idleStarted;
  }
  function armorIdlePose(region,time){
    if(region!=='reedhaven')return ['idle',Math.floor(time/.23)%4];
    if(reedMotion&&time>=reedMotion.start+reedMotion.step*reedCycle.length){
      reedMotion=null;
      nextReedMotion=time+.62+Math.random()*1.65;
    }
    if(!reedMotion&&time>=nextReedMotion){
      reedMotion={name:Math.random()<.5?'idle-left':'idle-right',start:time,step:.108+Math.random()*.038};
    }
    if(!reedMotion)return ['idle-left',0];
    const col=reedCycle[Math.floor((time-reedMotion.start)/reedMotion.step)];
    return [col===0?'idle-left':reedMotion.name,col];
  }
  function rollPose(g,dir,progress){
    const tuck=Math.sin(Math.PI*progress);
    const tilt=(dir===1?-1:1)*Math.sin(Math.PI*2*progress)*.75;
    g.translate(0,-20);
    g.rotate(tilt);
    g.scale(1,1-.4*tuck);
    g.translate(0,20);
  }
  function drawArmor(g,p,region,dir,sheet){
    const spin=sheet===0&&p.skillT>0;
    const walking=p.walking??p.moving;
    const idle=sheet===0&&!spin&&!p.moving&&!walking;
    const idleTime=armorIdleTime(p,region,idle);
    const windup=p.atkT>0?1-p.atkT/p.atkDur:0;
    let [action,col]=idle?armorIdlePose(region,idleTime):['walk',walking?Math.floor(p.walk/(Math.PI/2))%4:0];
    if(sheet===1){
      action='punch';
      col=windup<.12?0:!p.swingDone?1:windup<.57?2:3;
    }
    if(sheet===2||spin){action='punch';col=spin?2:0}
    const im=armorAsset(region,action);
    if(!im)return false;
    g.save();
    g.imageSmoothingEnabled=false;
    if(p.flash>0)g.filter='brightness(0) invert(1)';
    if(sheet===2)rollPose(g,dir,clamp(1-p.dodgeT/.24,0,1));
    if(spin){
      const step=Math.floor(clamp(1-p.skillT/(p.skillDur||.55),0,.9999)*8);
      const startingDir=heroDir(p.spinFacing??p.face);
      const turn=[0,1,3,2];
      dir=turn[(turn.indexOf(startingDir)+Math.floor(step/2))%4];
      const fx=load('spin_effect'),radius=p.st.reach*1.45;
      spinEffect(g,fx,step,radius,false);
      armorDraw(g,region,im,dir,col,action,G.time,0);
      spinEffect(g,fx,step,radius,true);
    }else armorDraw(g,region,im,dir,col,action,G.time,idleTime);
    g.restore();
    renderedAttack=sheet===1;
    return true;
  }
  function spinEffect(g,im,phase,r,near){
    if(!im)return;
    const w=192,h=128,half=h/2,dh=r*.46;
    // Draw the far edge behind the knight and the near edge over the boots.
    g.drawImage(im,phase%4*w,Math.floor(phase/4)*h+(near?half:0),w,half,-r,(near?0:-dh)-9,r*2,dh);
  }
  function drawSpin(g,im,p){
    const progress=clamp(1-p.skillT/(p.skillDur||.55),0,.9999);
    const phase=Math.floor(progress*8);
    const start=Math.round(((p.spinFacing??p.face)-Math.PI/2)/spinUnit);
    const pose=((start+phase)%8+8)%8;
    const fx=load('spin_effect'),radius=p.st.reach*1.45;
    spinEffect(g,fx,phase,radius,false);
    frame(g,im,pose%4,Math.floor(pose/4));
    spinEffect(g,fx,phase,radius,true);
  }
  let renderedAttack=false;
  function draw(g,p,dir,col,sheet){
    renderedAttack=false;
    const action=sheet===0&&p.skillT>0?'spin':actions[sheet];
    const id=selected(),region=findOutfit(id)?.region;
    if(region)return drawArmor(g,p,region,dir,sheet);
    idlePlayer=null;
    const weapon=family();
    const rear=action==='attack'&&dir===3&&id==='thornwick'&&weapon==='daggers'&&load(thornwickRearDaggers);
    const im=rear||sprite(id,weapon,action);
    if(!im)return false;
    const alignment=HERO_FRAME_ALIGNMENT[id]?.[weapon];
    if(action==='walk')col=walkColumn(p);
    g.save();
    g.imageSmoothingEnabled=false;
    if(p.flash>0)g.filter='brightness(0) invert(1)';
    if(action==='spin')drawSpin(g,im,p);
    else if(rear)frame(g,im,col,0);
    else frame(g,im,col,dir,alignment?.[action]?.[dir]?.[col],action==='attack'?alignment?.attackScale:1);
    g.restore();
    renderedAttack=action==='attack';
    return true;
  }
  function trail(g,pose){
    const region=findOutfit(pose.cosmetic)?.region;
    if(region){
      const armor=armorAsset(region,'punch');
      if(!armor)return false;
      g.filter='brightness(0) invert(1)';
      rollPose(g,pose.d,[.14,.50,.86][pose.col]);
      frame(g,armor,0,pose.d);
      return true;
    }
    const im=pose.cosmetic&&sprite(pose.cosmetic,pose.family,'roll');
    if(!im)return false;
    g.filter='brightness(0) invert(1)';
    frame(g,im,pose.col,pose.d);
    return true;
  }
  function preview(canvas,id=selected(),equipped=false){
    const region=findOutfit(id)?.region;
    const im=region?armorAsset(region,armorIdle(region)):equipped?sprite(id,family(),'walk'):load(id+'_preview');
    if(!im)return false;
    const height=region==='astravale'?84:region==='aurelhaven'?74:64;
    const g=canvas.getContext('2d'),s=Math.min(canvas.width/94,canvas.height/(region?height+14:80));
    g.clearRect(0,0,canvas.width,canvas.height);
    g.save();
    g.imageSmoothingEnabled=false;
    g.translate(canvas.width/2,canvas.height/2+(region?height/2:27)*s);
    g.scale(s,s);
    if(region)armorDraw(g,region,im,0,0,armorIdle(region),0,0);
    else if(equipped)frame(g,im,0,0,HERO_FRAME_ALIGNMENT[id]?.[family()]?.walk[0][0]);
    else g.drawImage(im,-40,-72.5,80,80);
    g.restore();
    return true;
  }
  warm();
  return {outfits,unlocked,selected,choose,buy,family,draw,trail,preview,warm,get renderedAttack(){return renderedAttack}};
})();
