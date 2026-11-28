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
 // First front-facing walk frame bounds from the equipped-knight atlas manifest.
 // Fixed bounds keep the preview full-sized even when local-file canvas reads are blocked.
 const PREVIEW_BOUNDS={spear:[192,169,272,290],daggers:[183,171,261,290],hammer:[172,172,262,291],axe:[185,172,276,290],
  lantern_sabre:[169,171,265,291],thorn_pike:[190,168,273,289],raven_talons:[178,172,269,291],hearthbreaker:[166,171,265,291]};
 function drawPreview(c){const id=weaponKey(),f=frame(0,0,0);if(!f)return false;const g=c.getContext('2d');
  const b=PREVIEW_BOUNDS[id]||[0,0,f.cw,f.ch],pad=8,x0=Math.max(0,b[0]-pad),y0=Math.max(0,b[1]-pad),x1=Math.min(f.cw,b[2]+pad),y1=Math.min(f.ch,b[3]+pad);
  const w=x1-x0,h=y1-y0,s=Math.min((c.width-12)/w,(c.height-12)/h);g.clearRect(0,0,c.width,c.height);g.save();g.imageSmoothingEnabled=false;
  g.drawImage(f.im,x0,y0,w,h,(c.width-w*s)/2,(c.height-h*s)/2,w*s,h*s);g.restore();return true;
 }
 return{weapons,states,weaponKey,ready,frame,draw,drawPreview};
})();
