/* Complete original-style knight+weapon sprites. No detached inventory art is drawn. */
const EQUIPPED_KNIGHT=(()=>{
 const weapons=['spear','daggers','hammer','axe','lantern_sabre','thorn_pike','raven_talons','hearthbreaker'],states=['walk','attack','roll'];
 for(const id of weapons)for(const state of states)UPDATE_ART.register('equipped_'+id+'_'+state,[448,384],[3,4],'assets/equipped_knight/'+id+'_'+state+'.png');
 function weaponKey(){const w=GEAR.worn('w');return weapons.includes(w.pattern)?w.pattern:weapons.includes(w.b)?w.b:'sword'}
 function ready(id=weaponKey()){return id!=='sword'&&states.every(state=>UPDATE_ART.has('equipped_'+id+'_'+state))}
 function frame(sheet,dir,col,white=false,id=weaponKey()){
  if(!ready(id))return null;const key='equipped_'+id+'_'+states[sheet];return{im:white?UPDATE_ART.white[key]:UPDATE_ART.images[key],key,col,dir,cw:448,ch:384,ax:224,ay:288};
 }
 /* Corrections for the generated sheets, so they match the original knight (measured from the art, in source pixels):
    - WALK_DX: the knight is not in the same spot in every walk frame, so walking jerked sideways. Each frame is shifted
      so the head stays put. 12 values per weapon: direction (down, left, right, up) x frame (0, 1, 2).
    - ATTACK_SCALE: the attack sheets draw the knight about 25% bigger than the walk sheets; 0.8 matches them, feet anchored. */
 const WALK_DX={spear:[0,15,6,0,-5,-15,0,-8,1,0,-11,-12],daggers:[0,6,-10,0,-1,-5,0,-2,1,0,-10,-10],hammer:[0,-5,-6,0,-7,-7,0,-14,-7,0,5,-3],
  axe:[0,-6,-2,0,5,9,0,-22,-2,0,12,-6],lantern_sabre:[0,-6,-8,0,-4,-4,0,-11,-1,0,-2,-7],thorn_pike:[0,-1,-4,0,-1,-9,0,-5,8,0,4,5],
  raven_talons:[0,9,10,0,1,2,0,-8,-6,0,5,-4],hearthbreaker:[0,-4,0,0,-5,-5,0,-7,1,0,-7,-8]};
 const ATTACK_SCALE=0.8;
 function draw(f,g=cx,scale=.5){if(!f?.im)return false;
  const id=f.key.slice(9,f.key.lastIndexOf('_')),state=f.key.slice(f.key.lastIndexOf('_')+1);
  const k=state==='attack'?ATTACK_SCALE:1,dx=state==='walk'?Math.round((WALK_DX[id]?.[f.dir*3+f.col]||0)*scale):0,s=scale*k;
  g.drawImage(f.im,f.col*f.cw,f.dir*f.ch,f.cw,f.ch,dx-f.ax*s,-f.ay*s,f.cw*s,f.ch*s);return true}
 const previewBounds={};
 function drawPreview(c){const f=frame(0,0,0);if(!f)return false;const g=c.getContext('2d');let b=previewBounds[f.key];
  if(!b){// crop to the drawn knight. Reading pixels back is refused when the game is opened as a local file (a "tainted" canvas),
   // so then the whole first frame is used instead of failing (that failure used to leave the Equipment screen unopened and the game locked)
   try{const scratch=mk(448,384),s=scratch.getContext('2d');s.drawImage(f.im,0,0,448,384,0,0,448,384);const a=s.getImageData(0,0,448,384).data;let x0=448,y0=384,x1=0,y1=0;for(let y=0;y<384;y++)for(let x=0;x<448;x++)if(a[(y*448+x)*4+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1)}b=x1>x0&&y1>y0?[x0,y0,x1,y1]:[0,0,f.cw,f.ch]}
   catch(e){b=[0,0,Math.min(448,f.cw||448),Math.min(384,f.ch||384)]}
   previewBounds[f.key]=b}
  const[x0,y0,x1,y1]=b,s=Math.min((c.width-12)/(x1-x0),(c.height-12)/(y1-y0));g.clearRect(0,0,c.width,c.height);g.save();g.imageSmoothingEnabled=false;g.drawImage(f.im,x0,y0,x1-x0,y1-y0,(c.width-(x1-x0)*s)/2,(c.height-(y1-y0)*s)/2,(x1-x0)*s,(y1-y0)*s);g.restore();return true;
 }
 return{weapons,states,weaponKey,ready,frame,draw,drawPreview};
})();
