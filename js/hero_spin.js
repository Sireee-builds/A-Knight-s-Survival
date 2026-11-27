/* Dedicated complete knight+weapon spin frames, one generated sheet per equipment variant. */
const HERO_SPIN=(()=>{
 const weapons=['sword',...EQUIPPED_KNIGHT.weapons],cell=[448,384],anchor=[224,288];
 for(const id of weapons)UPDATE_ART.register('spin_'+id,cell,[4,2],'assets/hero_spin/'+id+'.png');
 const ready=(id=EQUIPPED_KNIGHT.weaponKey())=>UPDATE_ART.has('spin_'+id);
 function frame(p=P,id=EQUIPPED_KNIGHT.weaponKey(),flash=p.flash>0){if(!ready(id))return null;const base=((Math.round(((p.spinFacing??p.face)-Math.PI/2)/(Math.PI/4))%8)+8)%8,k=Math.min(7,Math.floor(clamp(1-p.skillT/(p.skillDur||.55),0,.99999)*8)),pose=(base+k)%8,key='spin_'+id;return{key,pose,col:pose%4,row:Math.floor(pose/4),im:flash?UPDATE_ART.white[key]:UPDATE_ART.images[key]}}
 function draw(f,g=cx,scale=.5){if(!f?.im)return false;g.drawImage(f.im,f.col*cell[0],f.row*cell[1],...cell,-anchor[0]*scale,-anchor[1]*scale,cell[0]*scale,cell[1]*scale);return true}
 return{weapons,cell,anchor,ready,frame,draw};
})();
