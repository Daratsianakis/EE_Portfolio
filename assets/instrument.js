(() => {
"use strict";
const root=document.documentElement;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const copper="#d89b75",blue="#8bb0c4",ink="#c9c5b8";
const canvas=document.getElementById("scope-art");
const gauge=document.getElementById("nav-readout");
function surface(node) {
 const w=node.clientWidth,h=node.clientHeight;if(w<1||h<1)return null;
 const ratio=Math.min(devicePixelRatio||1,node===canvas&&portrait.matches?1.5:2);const pw=Math.round(w*ratio),ph=Math.round(h*ratio);
 if(node.width!==pw||node.height!==ph){node.width=pw;node.height=ph}
 const ctx=node.getContext("2d");if(!ctx)return null;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);ctx.lineCap="round";ctx.lineJoin="round";return {ctx,w,h};
}
function stroke(c,pts,color,width=1.2) {if(!pts.length)return;c.strokeStyle=color;c.lineWidth=width;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()}
function path(c,color,fn,width=1.4){c.strokeStyle=color;c.lineWidth=width;c.beginPath();fn(c);c.stroke()}
function circle(c,x,y,r,color){path(c,color,c=>c.arc(x,y,r,0,Math.PI*2))}
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function sample(points,n=180){
 const d=[0];for(let i=1;i<points.length;i++)d.push(d[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 const len=d[d.length-1];let at=1;
 return Array.from({length:n},(_,i)=>{const q=i*len/(n-1);while(at<d.length-1&&d[at]<q)at++;const p=points[at-1],r=points[at],t=(q-d[at-1])/(d[at]-d[at-1]||1);return [lerp(p[0],r[0],t),lerp(p[1],r[1],t)]});
}
let shown=0,target=0,raf=0,bootAt=0,layout=null;
const nodes=Array.from(document.querySelectorAll(".hero-copy,.section-heading,.project-card,.about>div,.contact>h2,.links-grid"));
const artNodes=Array.from(document.querySelectorAll(".sketch-frame"));
const bootY=scrollY;
root.classList.add("instrument-ready");
for (const img of document.querySelectorAll(".project-media img")) {
 const removeBrokenImage = () => img.parentElement?.remove();
 img.addEventListener("error", removeBrokenImage, {once:true});
 if (img.complete && !img.naturalWidth) removeBrokenImage();
}

const benchLayers = [...document.querySelectorAll(".bench-frame")];
const portrait = matchMedia("(max-width: 700px)");
const benchFrames = new Map();
const assetBase = new URL("bench/", document.currentScript.src);
let benchPosition = 0;

function requestBenchFrame(index) {
 const orientation = portrait.matches ? "tall" : "wide";
 const key = orientation + "-" + index;
 if (!benchFrames.has(key)) {
  const image = new Image();
  const frame = { image, ready: false };
  benchFrames.set(key, frame);
  image.src = new URL(key + ".webp", assetBase).href;
  image.decode().then(() => {
   frame.ready = true;
   if (!reduced.matches) drawBench(benchPosition);
  }).catch(() => { /* The CSS poster stays visible if a frame cannot load. */ });
 }
 return benchFrames.get(key);
}

function drawBench(position) {
 benchPosition = position;
 const last = 8;
 const frame = position * last;
 const lower = Math.floor(frame);
 const upper = Math.min(last, lower + 1);
 const a = requestBenchFrame(lower);
 const b = requestBenchFrame(upper);
 if (lower > 0) requestBenchFrame(lower - 1);
 if (!a.ready && !b.ready) return;
 const blend = a.ready && b.ready ? frame - lower : Number(b.ready);
 const [base, overlay] = benchLayers;
 base.style.backgroundImage = `url("${(a.ready ? a : b).image.src}")`;
 base.style.opacity = position === 0 ? 0 : 1;
 overlay.style.backgroundImage = b.ready ? `url("${b.image.src}")` : "";
 overlay.style.opacity = blend;
}
const artProgress=new Map();
function bounds(node){
 const r=node.getBoundingClientRect();return {x:r.left,y:r.top+scrollY,w:r.width,h:r.height};
}
function measure(){
 root.classList.remove("camera-active");
 const box=canvas.getBoundingClientRect(),hero=bounds(document.querySelector(".hero")),workRule=bounds(document.querySelector(".section-heading .rule")),about=bounds(document.querySelector(".about")),contact=bounds(document.querySelector(".contact"));
 const cards=artNodes.map(n=>bounds(n.parentElement));
 layout={box,hero,workRule,about,contact,cards,nodes:nodes.map(node=>({node,...bounds(node)}))};
 if(!reduced.matches)root.classList.add("camera-active");
}
function makeRoute(w){
 if(!layout)return [];
 const {box,hero,workRule,about,contact,cards}=layout;
 const left=hero.x-box.left,right=left+hero.w;
 const mobile=w<690;
 const lane=Math.min(w-7,right+12),leftLane=Math.max(7,left-12);
 if(!cards.length)return [];
 // The continuous conductor starts at the work divider and follows the page edges.
 const startY=workRule.y+workRule.h/2;
 const points=[[Math.min(lane-12,workRule.x-box.left),startY],[lane,startY]];
 const rows=[];
 for(const card of cards){let row=rows.find(r=>Math.abs(r[0].y-card.y)<12);if(!row){row=[];rows.push(row)}row.push(card)}
 for(const row of rows){
  const top=row[0].y-6,bottom=Math.max(...row.map(c=>c.y+c.h))+6;
  if(mobile){points.push([lane,top],[row[0].x-box.left+row[0].w*.76,top],[lane,top+9],[lane,bottom])}
  else{points.push([lane,top],[leftLane,top]);for(const card of row){const cx=card.x-box.left+card.w*.5;points.push([cx,top],[cx,top+8],[cx,top])}points.push([lane,top],[lane,bottom])}
 }
 points.push([lane,about.y+4],[right-18,about.y+4],[lane,about.y+13],[lane,contact.y+4],[right-28,contact.y+4],[lane,contact.y+14],[lane,contact.y+contact.h]);
 return points;
}
function drawScope(progress=1){
 const s=surface(canvas);if(!s||!layout)return;const {ctx:c,w,h}=s;
 const small=w<690,top=layout.box.top+scrollY;
 for(let i=0;i<3;i++){let x=8+i*5,X=w-x;stroke(c,[[x,0],[x,h]],"#7195ad20",.65);stroke(c,[[X,0],[X,h]],"#7195ad18",.65)}
 const original=makeRoute(w);
 if(original.length<2)return;
 const pts=original.map(v=>[v[0],v[1]-top]);
 const rs=sample(pts,Math.max(220,Math.min(900,pts.length*3)));
 const end=Math.max(2,Math.floor(rs.length*progress));
 c.save();c.globalAlpha=small?.45:.72;
 stroke(c,rs.slice(0,end),blue,.85);
 c.shadowColor=copper;c.shadowBlur=small?3:8;
 // Draw a single phosphor trace with a viewport-centered exposure gradient.
 const exposure=c.createLinearGradient(0,0,0,h);
 exposure.addColorStop(0,"#d89b7530");exposure.addColorStop(.42,"#d89b75e6");exposure.addColorStop(1,"#d89b7530");
 c.globalAlpha=small?.52:.84;stroke(c,rs.slice(0,end),exposure,small?1.1:1.65);
 c.shadowBlur=0;c.restore();

}
function camera(p){
 if(!layout)return;
 drawBench(p);
 const small=portrait.matches,view=innerHeight;
 root.style.setProperty("--world-x",(-p*(small?9:35))+"px");
 root.style.setProperty("--world-y",(p*(small?17:75))+"px");
 root.style.setProperty("--world-rotate",(p*(small?.2:1.7))+"deg");
 root.style.setProperty("--world-scale",String(1+p*.12));
 root.style.setProperty("--beam-x",(72-p*31)+"%");
 root.style.setProperty("--beam-y",(12+p*62)+"%");
 const max=Math.max(0,root.scrollHeight-innerHeight),cameraY=p*max;
 for(const item of layout.nodes){
  const {node,y,h}=item;
  const pos=(y+Math.min(h,190)/2-cameraY)/view;
  const entering=smooth(clamp((pos-.63)/.45,0,1)),leaving=smooth(clamp((.13-pos)/.5,0,1));
  const isCard=node.classList.contains("project-card");
  const firstScreen=y<bootY+view*.88;
  const enter=firstScreen&&cameraY<40?0:entering;
  const distance=(enter*(small?9:25)-leaving*(small?4:17));
  const x=isCard?(enter*(small?2:8)-leaving*(small?1:4)):enter*(small?0:5);
  node.style.setProperty("--scene-y",distance+"px");
  node.style.setProperty("--scene-x",x+"px");
  node.style.setProperty("--scene-z",(enter*4-leaving*1.6)+"deg");
  node.style.setProperty("--scene-scale",String(1-enter*(small?.006:.018)));
  node.style.setProperty("--scene-light",String(clamp(1-Math.abs(pos-.44)*1.6,0,1)));
 }
 // Draw the project artwork as the conductor approaches each panel; already-visible work is immediate.
 for(let i=0;i<artNodes.length;i++){
  const node=artNodes[i],rect=layout.cards[i];if(!rect)continue;
  const enter=rect.y<bootY+view*.88?1:smooth(clamp((cameraY+view-rect.y)/(view*.32),0,1));
  const draw=Math.max(.18,enter);
  const old=artProgress.get(node);
  if(old===undefined||Math.abs(old-draw)>.012||draw===1&&old!==1){drawCard(node,draw);artProgress.set(node,draw)}
 }
}
function sketchFPGA(c,x,y,w,h){
 const sx=w/180,sy=h/80;c.save();c.translate(x,y);c.scale(sx,sy);
 const col=blue;
 // Isometric integrated circuit body, with individual etched leads.
 stroke(c,[[46,19],[121,6],[158,27],[80,43],[46,19],[46,35],[80,58],[158,42],[158,27]],col,1.3);
 stroke(c,[[80,43],[80,58]],col,1.2);
 for(let i=0;i<7;i++){const x=49+i*10,y=36+i*3.25;stroke(c,[[x,y],[x-6,y+9],[x-14,y+9]],copper,1.1)}
 for(let i=0;i<7;i++){const x=84+i*10,y=57-i*2;stroke(c,[[x,y],[x+1,y+7],[x+9,y+12]],copper,1.1)}
 for(let i=0;i<6;i++){const x=55+i*10,y=17-i*1.7;stroke(c,[[x,y],[x-6,y-6],[x-12,y-6]],col,1)}
 stroke(c,[[79,23],[115,16],[135,27],[99,34],[79,23]],ink,.8);
 stroke(c,[[99,34],[99,37]],ink,.8);circle(c,65,24,2.5,copper);
 stroke(c,[[13,62],[30,62],[39,52]],col,.8);dot(c,13,62,1.6,col);
 stroke(c,[[148,66],[169,66],[169,54]],col,.8);dot(c,169,54,1.6,col);
 c.restore();
}
function sketchRecipe(c,x,y,w,h){
 c.save();c.translate(x,y);c.scale(w/220,h/82);
 // Drumstick, lemon, potato and bread, as simple notebook outlines.
 path(c,copper,c=>{c.moveTo(15,24);c.bezierCurveTo(17,5,46,2,57,20);c.bezierCurveTo(67,36,49,45,37,49);c.lineTo(25,64);c.bezierCurveTo(28,71,19,78,15,69);c.bezierCurveTo(6,72,2,61,11,58);c.lineTo(22,44);c.bezierCurveTo(13,40,9,31,15,24)});
 path(c,ink,c=>{c.moveTo(23,18);c.quadraticCurveTo(35,10,46,19);c.moveTo(28,24);c.quadraticCurveTo(30,19,37,18)},.8);
 path(c,copper,c=>{c.moveTo(70,24);c.bezierCurveTo(84,13,101,16,108,29);c.bezierCurveTo(111,42,98,52,83,48);c.bezierCurveTo(70,45,64,34,70,24)});path(c,blue,c=>{c.ellipse(88,33,13,10,-.2,0,Math.PI*2)});for(let i=0;i<7;i++){const t=i*Math.PI*2/7;stroke(c,[[88,33],[88+12*Math.cos(t),33+9*Math.sin(t)]],blue,.6)}
 path(c,ink,c=>{c.moveTo(122,49);c.bezierCurveTo(106,40,114,19,130,18);c.bezierCurveTo(146,15,154,26,151,40);c.bezierCurveTo(148,51,133,55,122,49)});for(const [a,b] of [[125,27],[140,34],[130,45]]){path(c,blue,c=>c.arc(a,b,2,0,Math.PI),.75)}
 path(c,copper,c=>{c.moveTo(161,46);c.bezierCurveTo(155,30,168,14,185,16);c.bezierCurveTo(203,14,215,30,214,43);c.quadraticCurveTo(200,54,182,50);c.quadraticCurveTo(168,53,161,46)});for(let i=0;i<3;i++){const a=174+i*11;path(c,ink,c=>{c.moveTo(a,23+i);c.quadraticCurveTo(a+5,29+i,a+1,36+i)},1)}
 stroke(c,[[12,75],[207,75]],"#83958d70",.75);c.restore();
}
function sketchFeral(c,x,y,w,h){
 c.save();c.translate(x,y);c.scale(w/180,h/82);
 // Original bear-fighter silhouette motif; not traced from game art.
 path(c,blue,c=>{c.moveTo(38,74);c.lineTo(45,49);c.quadraticCurveTo(52,38,66,35);c.quadraticCurveTo(60,24,65,15);c.bezierCurveTo(58,2,77,-2,82,12);c.quadraticCurveTo(90,8,101,12);c.bezierCurveTo(110,-3,125,5,119,18);c.quadraticCurveTo(126,28,122,39);c.quadraticCurveTo(143,43,149,58);c.lineTo(151,74);c.lineTo(130,74);c.lineTo(126,56);c.lineTo(119,76);c.lineTo(62,76);c.lineTo(59,56);c.lineTo(51,74);c.closePath()},1.4);
 path(c,copper,c=>{c.moveTo(78,35);c.quadraticCurveTo(89,27,104,35);c.quadraticCurveTo(106,44,94,45);c.quadraticCurveTo(81,45,78,35)});stroke(c,[[74,25],[81,23]],ink,1.1);stroke(c,[[100,23],[107,25]],ink,1.1);dot(c,91,35,2,copper);
 stroke(c,[[63,42],[82,52],[92,45],[100,52],[119,42]],blue,1.2);stroke(c,[[92,45],[88,58],[95,68],[101,58],[96,49]],copper,1.2);
 // Motion-study strokes as the character frame.
 stroke(c,[[19,30],[32,25],[47,25]],copper,1);stroke(c,[[24,36],[43,36]],blue,.8);stroke(c,[[136,18],[158,11],[169,14]],blue,.9);stroke(c,[[148,25],[167,25]],copper,.8);
 c.restore();
}
function sketchCircuit(c,x,y,w,h){
 c.save();c.translate(x,y);c.scale(w/180,h/80);
 stroke(c,[[7,34],[42,34],[50,25],[58,43],[66,25],[74,43],[82,25],[90,34],[132,34],[173,34]],blue,1.6);
 stroke(c,[[132,34],[132,52],[119,52],[145,52]],copper,1.3);stroke(c,[[119,60],[145,60],[132,60],[132,70],[122,70],[142,70]],copper,1.3);dot(c,132,34,2.5,blue);c.restore();
}
const cardArt={fpga:sketchFPGA,recipe:sketchRecipe,feral:sketchFeral,circuit:sketchCircuit};
function drawCard(node,progress=1){
 const s=surface(node);if(!s)return;const {ctx:c,w,h}=s;
 const type=node.parentElement.dataset.sketch||"circuit";const color=type==="recipe"?copper:blue;
 c.save();c.globalAlpha=.45+.45*progress;
 // Different sketchy frame contours, connected to the drawing above the title.
 if(type==="fpga"){stroke(c,[[2,11],[11,2],[w-45,2],[w-34,13],[w-3,13],[w-3,h-13],[w-15,h-2],[2,h-2],[2,11]],color,1.1);for(let i=0;i<4;i++){stroke(c,[[w-12,22+i*10],[w-3,22+i*10]],copper,.8)}}
 else if(type==="recipe"){stroke(c,[[5,16],[12,5],[w-5,5],[w-5,h-22]],color,1);stroke(c,[[w-5,h-22],[w-19,h-5],[12,h-5],[5,h-14],[5,16]],"#83958d8c",.8);stroke(c,[[10,11],[w-12,11]],"#d89b754a",.7)}
 else {stroke(c,[[3,10],[10,3],[w-3,3],[w-3,h-16],[w-17,h-3],[3,h-3]],color,1);stroke(c,[[3,10],[3,39],[12,48],[3,57],[3,h-3]],copper,1)}
 c.globalAlpha=1;
 const mobile=w<460&&matchMedia("(max-width: 700px)").matches;
 const artH=mobile?65:80;const artW=Math.min(w-30,type==="recipe"?225:186);
 const px=(w-artW)/2,py=mobile?3:7;
 // Reveal the motif as if it is being drawn across the page.
 c.save();c.beginPath();c.rect(px-4,py-4,(artW+8)*progress,artH+8);c.clip();
 (cardArt[type]||sketchCircuit)(c,px,py,artW,artH);c.restore();
 stroke(c,[[13,artH+8],[w-13,artH+8]],"#7195ad42",.65);c.restore();
}
function sync(){
 const max=Math.max(0,root.scrollHeight-innerHeight);
 target=max?clamp(scrollY/max,0,1):0;
 root.style.setProperty("--turn",(-135+270*target)+"deg");
 gauge.textContent=String(Math.round(target*100)).padStart(2,"0")+"%";
 if(reduced.matches){shown=target;drawScope();return}
 if(!raf)raf=requestAnimationFrame(tick);
}
function tick(now){
 raf=0;
 if(!bootAt)bootAt=now;
 const progress=bootY>=40?1:clamp((now-bootAt)/780,0,1);
 shown=lerp(shown,target,.16);
 if(Math.abs(shown-target)<.0008)shown=target;
 camera(shown);drawScope(smooth(progress));
 if(progress<1||shown!==target)raf=requestAnimationFrame(tick);
}
let resizeId=0;
function redraw(){if(resizeId)cancelAnimationFrame(resizeId);resizeId=requestAnimationFrame(()=>{resizeId=0;measure();artProgress.clear();artNodes.forEach(n=>drawCard(n));if(!reduced.matches)camera(shown);drawScope();sync()})}
measure();
artNodes.forEach(node=>drawCard(node));
if(!reduced.matches && bootY<40){root.classList.add("booting");setTimeout(()=>root.classList.remove("booting"),850)}
addEventListener("scroll",sync,{passive:true});addEventListener("resize",redraw,{passive:true});
if(document.fonts?.ready)document.fonts.ready.then(redraw);
if("ResizeObserver" in window){const observer=new ResizeObserver(redraw);observer.observe(document.getElementById("main"));}
reduced.addEventListener?.("change",()=>{if(raf){cancelAnimationFrame(raf);raf=0}root.classList.remove("booting");shown=target;redraw()});
sync();
})();
