/* Teo's generated four-direction idle + eight-step walk, synchronized to travel. */
const TEO_SPRITE=(()=>{
 const key='teo_walk_v2',cell=[96,128],anchor=[48,120],scale=.5,stride=32;
 UPDATE_ART.register(key,cell,[9,4],'assets/village_life/teo_walk_v2.png');
 function frame(n){const distance=(Number.isFinite(n.walk)?n.walk:0)*12/Math.PI;return{col:n.moving?1+Math.floor((distance%stride+stride)%stride/stride*8):0,row:heroDir(n.face)}}
 function draw(n,g=cx){if(!UPDATE_ART.has(key))return false;const f=frame(n);g.save();g.imageSmoothingEnabled=false;g.drawImage(UPDATE_ART.images[key],f.col*cell[0],f.row*cell[1],...cell,Math.round(n.x-anchor[0]*scale),Math.round(n.y-anchor[1]*scale),cell[0]*scale,cell[1]*scale);g.restore();return true}
 return{key,cell,anchor,scale,stride,frame,draw,ready:()=>UPDATE_ART.has(key)};
})();
