// The story-playtest harness, with every canvas call counted in CNT (used by drawcount.js).
// Loads the real game scripts into a fake browser and drives the game loop, to catch runtime errors without a browser.
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT=process.argv[2];
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split("?")[0]);

// ---- canvas 2d stub ----
const CNT={};function ctx2d(c){const grad={addColorStop(){}};const base={canvas:c,
  createRadialGradient:()=>grad,createLinearGradient:()=>grad,createPattern:()=>({}),measureText:t=>({width:String(t).length*7}),
  getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(Math.max(1,w*h*4)),width:w,height:h}),createImageData:(w,h)=>({data:new Uint8ClampedArray(Math.max(1,w*h*4)),width:w,height:h}),
  setLineDash(){},getLineDash:()=>[],isPointInPath:()=>false};
  return new Proxy(base,{get(t,k){if(k in t)return t[k];if(typeof k!=='string')return undefined;if(/^(drawImage|fill|stroke|fillRect|fillText|strokeText|strokeRect|putImageData)$/.test(k))return ()=>{CNT[k]=(CNT[k]||0)+1};return ()=>{}},set(t,k,v){t[k]=v;return true}})}
// ---- DOM stub ----
const byId={};
function el(tag='div',id){const e={tagName:tag.toUpperCase(),id:id||'',hidden:false,textContent:'',innerHTML:'',value:'',style:{setProperty(){}},dataset:{},children:[],childNodes:[],
  classList:{_s:new Set(),add(...a){a.forEach(x=>this._s.add(x))},remove(...a){a.forEach(x=>this._s.delete(x))},toggle(x,f){if(f===undefined?!this._s.has(x):f)this._s.add(x);else this._s.delete(x)},contains(x){return this._s.has(x)}},
  _l:{},addEventListener(t,f,o){const cap=o===true||!!(o&&o.capture);const L=(this._l[t]=this._l[t]||[]);if(cap){const i=L.findIndex(x=>!x.__cap);f.__cap=true;L.splice(i<0?L.length:i,0,f)}else L.push(f)},removeEventListener(){},dispatchEvent(){},
  setAttribute(k,v){this['_a_'+k]=v},getAttribute(k){return this['_a_'+k]},removeAttribute(){},hasAttribute(){return false},
  appendChild(c){this.children.push(c);reg(c);return c},prepend(c){this.children.unshift(c);reg(c)},append(c){this.children.push(c);reg(c)},insertBefore(c){this.children.push(c);reg(c);return c},
  insertAdjacentHTML(p,h){this.innerHTML+=h},insertAdjacentElement(p,c){reg(c);return c},replaceChildren(...c){this.children=c},scrollIntoView(){},getClientRects:()=>[1],matches:()=>false,
  className:'',title:'',type:'',disabled:false,checked:false,tabIndex:0,parentElement:null,nextSibling:null,previousSibling:null,lastChild:null,nextElementSibling:null,
  get firstElementChildX(){return null},toggleAttribute(){},animate:()=>({finished:Promise.resolve(),cancel(){}}),setPointerCapture(){},releasePointerCapture(){},showModal(){},close(){},replaceWith(){},remove(){},after(c){reg(c)},before(c){reg(c)},cloneNode(){return el(tag)},contains(){return false},
  querySelector(q){return el('div')},querySelectorAll(){return[]},closest(){return null},focus(){},blur(){},click(){const ev={target:this,stopPropagation(){},preventDefault(){},stopImmediatePropagation(){this._stop=true}};for(const f of (this._l.click||[]).slice()){f(ev);if(ev._stop)break}},
  getBoundingClientRect:()=>({x:0,y:0,width:100,height:40,left:0,top:0,right:100,bottom:40}),offsetHeight:54,offsetWidth:232,scrollTop:0,
  get firstElementChild(){return this.children[0]||el('span')},get firstChild(){return this.children[0]||null}};
  if(tag==='tr'){e.children=[el('td'),el('td')];e.cells=e.children}
  e.rows=[];
  if(tag==='canvas'){e.width=300;e.height=150;let c2;e.getContext=()=>c2||(c2=ctx2d(e));e.toDataURL=()=>'data:,'}
  return e}
function reg(c){if(c&&c.id&&!byId[c.id])byId[c.id]=c;if(c&&c.innerHTML){for(const m of String(c.innerHTML).matchAll(/id="([\w-]+)"/g))if(!byId[m[1]])byId[m[1]]=el(/canvas/.test(c.innerHTML.slice(0,c.innerHTML.indexOf(m[0])+40).split('<').pop())?'canvas':'div',m[1])}}
for(const m of html.matchAll(/<(\w+)[^>]*\sid="([\w-]+)"/g))byId[m[2]]=el(m[1],m[2]);
const document={getElementById:id=>byId[id]||(byId[id]=el('div',id)),createElement:t=>el(t),querySelector:q=>el('div'),querySelectorAll:()=>[],
  body:el('body'),head:el('head'),documentElement:el('html'),addEventListener(){},hidden:false,activeElement:null,fonts:{ready:Promise.resolve()}};
byId.c=byId.c||el('canvas','c');if(!byId.c.getContext){const c=el('canvas','c');byId.c=c}
// ---- images load instantly with a plausible size ----
class Image{constructor(){this.naturalWidth=0;this.naturalHeight=0;this.complete=false;this._l={}}addEventListener(t,f){(this._l[t]=this._l[t]||[]).push(f)}
  set src(v){this._src=v;setImmediate(()=>{this.naturalWidth=this.width=1024;this.naturalHeight=this.height=1024;this.complete=true;this.onload&&this.onload();(this._l.load||[]).forEach(f=>f())})}get src(){return this._src}}
const store={};
const g={console,Math,Date,JSON,Promise,Set,Map,WeakMap,Array,Object,String,Number,Boolean,RegExp,Error,TypeError,Symbol,Proxy,Reflect,Uint8ClampedArray,Float32Array,Int32Array,parseInt,parseFloat,isNaN,isFinite,
  setTimeout,clearTimeout,setInterval:()=>0,clearInterval(){},setImmediate,queueMicrotask,structuredClone,
  document,Image,innerWidth:1280,innerHeight:800,devicePixelRatio:1,navigator:{userAgent:'node',maxTouchPoints:0},location:{search:'',hash:''},
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
  matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),requestAnimationFrame:()=>0,cancelAnimationFrame(){},performance:{now:()=>Date.now()},
  addEventListener(){},removeEventListener(){},dispatchEvent(){},visualViewport:null,URL,URLSearchParams,TextEncoder,TextDecoder,
  sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},scrollTo(){},getSelection:()=>null,CSS:{supports:()=>false,escape:s=>s},getComputedStyle:()=>({getPropertyValue:()=>''}),
  MutationObserver:class{observe(){}disconnect(){}},ResizeObserver:class{observe(){}},PointerEvent:class{},KeyboardEvent:class{},Event:class{},CustomEvent:class{},
  Audio:class{constructor(src){this.src=src;this.volume=1;this.preload='';this.loop=false}play(){return Promise.resolve()}pause(){}cloneNode(){return new this.constructor(this.src)}},
  AudioContext:undefined,webkitAudioContext:undefined,HTMLElement:class{},HTMLCanvasElement:class{},alert(){},
};
g.window=g;g.self=g;g.globalThis=g;
const ctx=vm.createContext(g);
for(const s of scripts){const code=fs.readFileSync(path.join(ROOT,s),'utf8');try{vm.runInContext(code,ctx,{filename:s})}catch(e){console.log('LOAD ERROR in',s,'\n',e.stack.split('\n').slice(0,4).join('\n'));process.exit(1)}}
module.exports={CNT,ctx,run:code=>vm.runInContext(code,ctx),byId};


