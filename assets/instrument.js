(() => {
"use strict";
const copper="#d89b75",blue="#8bb0c4",ink="#c9c5b8";
const root = document.documentElement;
const gauge = document.getElementById("nav-readout");
const video = document.getElementById("lab-video");
const motionButton = document.querySelector(".motion-toggle");
const portrait = matchMedia("(max-width: 700px)");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const bench = new URL("bench/", document.currentScript.src);
const artNodes = [...document.querySelectorAll(".sketch-frame")];

function surface(node) {
 const w=node.clientWidth,h=node.clientHeight;if(w<1||h<1)return null;
 const ratio=Math.min(devicePixelRatio||1,2);const pw=Math.round(w*ratio),ph=Math.round(h*ratio);
 if(node.width!==pw||node.height!==ph){node.width=pw;node.height=ph}
 const ctx=node.getContext("2d");if(!ctx)return null;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);ctx.lineCap="round";ctx.lineJoin="round";return {ctx,w,h};
}
function stroke(c,pts,color,width=1.2) {if(!pts.length)return;c.strokeStyle=color;c.lineWidth=width;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()}
function path(c,color,fn,width=1.4){c.strokeStyle=color;c.lineWidth=width;c.beginPath();fn(c);c.stroke()}
function circle(c,x,y,r,color){path(c,color,c=>c.arc(x,y,r,0,Math.PI*2))}
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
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
function drawCard(node){
 const s=surface(node);if(!s)return;const {ctx:c,w,h}=s;
 const type=node.parentElement.dataset.sketch||"circuit";const color=type==="recipe"?copper:blue;
 c.save();c.globalAlpha=.9;
 // Different sketchy frame contours, connected to the drawing above the title.
 if(type==="fpga"){stroke(c,[[2,11],[11,2],[w-45,2],[w-34,13],[w-3,13],[w-3,h-13],[w-15,h-2],[2,h-2],[2,11]],color,1.1);for(let i=0;i<4;i++){stroke(c,[[w-12,22+i*10],[w-3,22+i*10]],copper,.8)}}
 else if(type==="recipe"){stroke(c,[[5,16],[12,5],[w-5,5],[w-5,h-22]],color,1);stroke(c,[[w-5,h-22],[w-19,h-5],[12,h-5],[5,h-14],[5,16]],"#83958d8c",.8);stroke(c,[[10,11],[w-12,11]],"#d89b754a",.7)}
 else {stroke(c,[[3,10],[10,3],[w-3,3],[w-3,h-16],[w-17,h-3],[3,h-3]],color,1);stroke(c,[[3,10],[3,39],[12,48],[3,57],[3,h-3]],copper,1)}
 c.globalAlpha=1;
 const mobile=w<460&&matchMedia("(max-width: 700px)").matches;
 const artH=mobile?65:80;const artW=Math.min(w-30,type==="recipe"?225:186);
 const px=(w-artW)/2,py=mobile?3:7;
 (cardArt[type]||sketchCircuit)(c,px,py,artW,artH);
 stroke(c,[[13,artH+8],[w-13,artH+8]],"#7195ad42",.65);c.restore();
}

root.classList.add("instrument-ready");
for (const img of document.querySelectorAll(".project-media img")) {
 const removeBrokenImage = () => img.parentElement?.remove();
 img.addEventListener("error", removeBrokenImage, {once:true});
 if (img.complete && !img.naturalWidth) removeBrokenImage();
}

let motionEnabled = !navigator.connection?.saveData;
function showMotionState() {
 const playing = !video.paused;
 const label = playing ? "Pause background animation" : "Play background animation";
 motionButton.dataset.playing = String(playing);
 motionButton.setAttribute("aria-label", label);
 motionButton.title = label;
}

function updateMotion() {
 motionButton.hidden = reduced.matches;
 if (reduced.matches || !motionEnabled || document.hidden) {
  video.pause();
  showMotionState();
  return;
 }
 const source = new URL(portrait.matches ? "lab-tall.mp4" : "lab-wide.mp4", bench).href;
 if (video.src !== source) {
  video.classList.remove("is-playing");
  video.src = source;
 }
 video.play().catch(showMotionState);
}

motionButton.addEventListener("click", () => {
 motionEnabled = video.paused;
 updateMotion();
});
video.addEventListener("playing", () => {
 video.classList.add("is-playing");
 showMotionState();
});
video.addEventListener("pause", showMotionState);
video.addEventListener("error", () => video.classList.remove("is-playing"));
document.addEventListener("visibilitychange", updateMotion);
portrait.addEventListener("change", updateMotion);
reduced.addEventListener("change", updateMotion);

let target = 0;
let shown = 0;
let frame = 0;
function paintScroll() {
 frame = 0;
 const easing = .16;
 shown += (target - shown) * easing;
 if (Math.abs(target - shown) < .001) shown = target;
 // Push the desk and overlying graticule in different directions for depth.
 root.style.setProperty("--lab-x", `${shown * (portrait.matches ? -11 : -22)}px`);
 root.style.setProperty("--lab-y", `${shown * (portrait.matches ? 8 : 19)}px`);
 root.style.setProperty("--lab-zoom", String(1 + shown * .095));
 root.style.setProperty("--grid-offset", `${shown * -29}px`);
 // A small light response follows scroll progress over the baked lighting cues.
 const cool = .022 + shown * (.045 + .008 * Math.sin(shown * 18));
 const warm = .017 + shown * (.024 + .009 * Math.sin(shown * 12));
 root.style.setProperty("--lab-cool", String(cool));
 root.style.setProperty("--lab-warm", String(warm));
 if (shown !== target) frame = requestAnimationFrame(paintScroll);
}

function syncScroll() {
 const max = Math.max(0, root.scrollHeight - innerHeight);
 target = max ? Math.min(1, Math.max(0, scrollY / max)) : 0;
 const readout = String(Math.round(target * 100)).padStart(2, "0") + "%";
 if (gauge.textContent !== readout) gauge.textContent = readout;
 root.style.setProperty("--turn", `${-135 + 270 * target}deg`);
 if (!reduced.matches && !frame) frame = requestAnimationFrame(paintScroll);
}

function syncMotionPreference() {
 if (reduced.matches && frame) {
  cancelAnimationFrame(frame);
  frame = 0;
 }
 syncScroll();
}

reduced.addEventListener("change", syncMotionPreference);
addEventListener("scroll", syncScroll, {passive:true});
addEventListener("resize", syncScroll, {passive:true});
if ("ResizeObserver" in window) {
 const observer = new ResizeObserver(entries => {
  for (const {target} of entries) drawCard(target);
  syncScroll();
 });
 artNodes.forEach(node => observer.observe(node));
}
artNodes.forEach(drawCard);
syncScroll();
updateMotion();
})();
