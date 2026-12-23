import { Game } from './systems/game.js';
const $ = id => document.getElementById(id);
const game = new Game();
let screen = 'title', yaw = Math.PI / 2, player = {x:1.5,y:2.5}, keys = {}, frame = 0, room = 101;
const map = [
[1,1,1,1,1,1,1,1,1,1,1,1,1],
[1,0,0,0,0,0,0,0,0,0,0,0,1],
[1,0,0,0,0,0,0,0,0,0,0,0,1],
[1,2,1,1,1,2,1,1,1,2,1,1,1],
[1,0,0,0,0,0,0,0,0,0,0,0,1],
[1,0,0,0,0,0,0,0,0,0,0,0,1],
[1,1,1,1,1,1,1,1,1,1,1,1,1]
];
const doors = [{x:1.5,y:3.5,id:101},{x:5.5,y:3.5,id:102},{x:9.5,y:3.5,id:103}];
function show(id) {
 screen=id;
 document.querySelectorAll('.screen').forEach(el=>el.classList.toggle('active',el.id===id || el.id===('screen-'+id)));
 cancelAnimationFrame(frame);
 if(id==='corridor') runCorridor();
 if(id==='room') runRoom();
}
function solid(x,y){const row=map[Math.floor(y)];return !row||row[Math.floor(x)]!==0&&row[Math.floor(x)]!==2;}
function nearestDoor(){
 let found=null,distBest=2;
 for(const d of doors){const dx=d.x-player.x,dy=d.y-player.y,dist=Math.hypot(dx,dy);let angle=Math.atan2(dy,dx)-yaw;while(angle>Math.PI)angle-=Math.PI*2;while(angle< -Math.PI)angle+=Math.PI*2;if(dist<distBest&&Math.abs(angle)<.35){found=d;distBest=dist;}}
 return found;
}
function renderCorridor(){
 const c=$('corridor-canvas'),ctx=c.getContext('2d'),w=c.width,h=c.height;
 const img=ctx.createImageData(w,h),p=img.data;
 for(let x=0;x<w;x++){
  const angle=yaw+Math.atan((x-w/2)/(w*.72)),dx=Math.cos(angle),dy=Math.sin(angle);let dist=0,hit=0,side=0;
  while(dist<16&&!hit){dist+=.035;const mx=Math.floor(player.x+dx*dist),my=Math.floor(player.y+dy*dist);if(!map[my]||map[my][mx]===undefined||map[my][mx]===1){hit=1;side=Math.abs(dx)>Math.abs(dy)?0:1;}else if(map[my][mx]===2){hit=2;side=0;}}
  const corrected=dist*Math.cos(angle-yaw),wall=Math.min(h*2,h/(corrected||.01)),top=(h-wall)/2;
  for(let y=0;y<h;y++){const i=(y*w+x)*4;if(y<top){p[i]=10;p[i+1]=15;p[i+2]=13;}else if(y>h-top){p[i]=20;p[i+1]=22;p[i+2]=18;}else{const shade=Math.max(.12,1-corrected/12)*(side?.72:1);if(hit===2){const u=(player.y+dy*dist)%1,frame=u<.1||u>.9;p[i]=(frame?65:38)*shade;p[i+1]=(frame?53:43)*shade;p[i+2]=32*shade;}else{const stripe=(Math.floor(y/18)%2)*3;p[i]=(46+stripe)*shade;p[i+1]=(49+stripe)*shade;p[i+2]=42*shade;}}p[i+3]=255;}
 }
 ctx.putImageData(img,0,0);
 const d=nearestDoor();$('door-prompt').textContent=d?'[ E / CLIC ] OUVRIR CHAMBRE '+d.id:'ZQSD POUR EXPLORER — APPROCHEZ-VOUS DES PORTES';
 $('world-position').textContent='AILE EST / COULOIR PRINCIPAL';
}
function runCorridor(){
 let previous=performance.now();
 function tick(now){if(screen!=='corridor')return;const dt=Math.min(.05,(now-previous)/1000);previous=now;const speed=2.1*dt,fx=Math.cos(yaw),fy=Math.sin(yaw),sx=Math.cos(yaw+Math.PI/2),sy=Math.sin(yaw+Math.PI/2);let x=player.x,y=player.y;
 if(keys.w||keys.z||keys.ArrowUp){x+=fx*speed;y+=fy*speed;}if(keys.s||keys.ArrowDown){x-=fx*speed;y-=fy*speed;}if(keys.a||keys.q||keys.ArrowLeft){x-=sx*speed;y-=sy*speed;}if(keys.d||keys.ArrowRight){x+=sx*speed;y+=sy*speed;}
 if(!solid(x,player.y))player.x=x;if(!solid(player.x,y))player.y=y;renderCorridor();frame=requestAnimationFrame(tick);
 }frame=requestAnimationFrame(tick);
}
let actors=[];
function runRoom(){
 $('room-heading').textContent='CHAMBRE '+room;
 $('room-status').textContent='2 FORMES DÉTECTÉES — OBSERVATION ACTIVE';
 actors=[{x:.25,y:.46,dx:.15,dy:.11,color:'#b2a58a',name:'SURVIVANT'},{x:.72,y:.63,dx:-.12,dy:.1,color:'#8d4037',name:'INCONNU'}];
 let previous=performance.now();
 function tick(now){if(screen!=='room')return;const dt=Math.min(.05,(now-previous)/1000);previous=now;drawRoom(dt);frame=requestAnimationFrame(tick);}
 frame=requestAnimationFrame(tick);
}
function drawRoom(dt){
 const c=$('room-canvas'),ctx=c.getContext('2d'),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);
 const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#1c2721');grad.addColorStop(1,'#080c0a');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#30372c';ctx.beginPath();ctx.moveTo(100,80);ctx.lineTo(860,80);ctx.lineTo(960,540);ctx.lineTo(0,540);ctx.closePath();ctx.fill();
 ctx.fillStyle='#171c18';ctx.fillRect(0,0,w,85);ctx.fillStyle='#514a39';ctx.fillRect(350,170,260,155);ctx.fillStyle='#18221d';ctx.fillRect(365,184,230,126);ctx.fillStyle='#332d25';ctx.fillRect(100,390,300,90);ctx.fillStyle='#675a46';ctx.fillRect(120,370,260,30);ctx.fillStyle='#9a8b6a';ctx.fillRect(690,245,120,190);ctx.fillStyle='#252b25';ctx.fillRect(705,260,90,160);
 ctx.fillStyle='#c13a32';ctx.fillRect(450,90,60,5);ctx.fillStyle='#b3a68a';ctx.font='16px monospace';ctx.fillText('MOTEL 09 / ROOM '+room,30,40);
 for(const a of actors){a.x+=a.dx*dt;a.y+=a.dy*dt;if(a.x<.12||a.x>.88)a.dx*=-1;if(a.y<.34||a.y>.78)a.dy*=-1;const x=a.x*w,y=a.y*h,scale=.7+a.y*.7;ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.fillStyle='#0009';ctx.beginPath();ctx.ellipse(0,36,23,9,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=a.color;ctx.fillRect(-13,-12,26,48);ctx.fillStyle='#b6a98b';ctx.beginPath();ctx.arc(0,-24,13,0,Math.PI*2);ctx.fill();ctx.fillStyle='#17110f';ctx.fillRect(-7,-27,4,3);ctx.fillRect(4,-27,4,3);ctx.fillStyle='#d2c5a5';ctx.font='11px monospace';ctx.fillText(a.name,-40,60);ctx.restore();}
 ctx.fillStyle='#0005';ctx.fillRect(0,0,w,h);ctx.fillStyle='#d7cfb5';ctx.font='12px monospace';ctx.fillText('CAMÉRA INTÉRIEURE // MOUVEMENT AUTONOME',25,h-24);
}
function enterDoor(d){room=d.id;show('room');}
function startGame(){game.start();$('people').textContent='0';$('food').textContent='6';show('reception');}
window.show=show;window.startGame=startGame;window.decide=accept=>{game.decide(accept);$('people').textContent=game.s.people;$('food').textContent=game.s.food;$('day').textContent=String(game.s.day).padStart(2,'0')+' / 10';$('clock').textContent='JOUR '+String(game.s.day).padStart(2,'0')+' — 08:00';$('log').textContent=game.s.history[0]?.message||'';const visitor=game.visitors[game.s.visitorIndex%game.visitors.length];$('visitor').textContent=visitor.text;$('decision').textContent='Vous devez décider si cette personne peut entrer.';};
document.addEventListener('keydown',e=>{keys[e.key]=true;if(e.key.toLowerCase()==='e'&&screen==='corridor'){const d=nearestDoor();if(d)enterDoor(d);}if(e.key==='Escape'){if(screen==='room')show('corridor');else if(screen==='corridor')show('reception');}});
document.addEventListener('keyup',e=>keys[e.key]=false);
$('corridor-canvas').addEventListener('click',()=>{const d=nearestDoor();if(d)enterDoor(d);else if(document.pointerLockElement!==$('corridor-canvas'))$('corridor-canvas').requestPointerLock?.();});
document.addEventListener('mousemove',e=>{if(screen==='corridor'&&document.pointerLockElement===$('corridor-canvas')){yaw+=e.movementX*.003;}});
$('leave-corridor').onclick=()=>show('reception');$('leave-room').onclick=()=>show('corridor');
