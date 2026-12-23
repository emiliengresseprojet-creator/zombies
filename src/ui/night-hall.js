const W = 900, H = 500;

// Plan du motel : un couloir vertical rejoint une galerie horizontale.
// Les zones sombres derrière les portes sont les futures scènes de chambres.
const DOORS = [
  { id:"chambre-01", name:"CHAMBRE 01", x:365, y:285, side:"left" },
  { id:"chambre-02", name:"CHAMBRE 02", x:535, y:285, side:"right" },
  { id:"chambre-03", name:"CHAMBRE 03", x:365, y:390, side:"left" },
  { id:"chambre-04", name:"CHAMBRE 04", x:535, y:390, side:"right" },
  { id:"chambre-05", name:"CHAMBRE 05", x:235, y:240, side:"top" },
  { id:"chambre-06", name:"CHAMBRE 06", x:665, y:240, side:"top" }
];

export class NightHall {
  constructor(canvas, { onDoor, onWindow, onHint, onRoom, onDesk } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onDoor = onDoor || (() => {});
    this.onWindow = onWindow || (() => {});
    this.onHint = onHint || (() => {});
    this.onRoom = onRoom || ((room) => this.onHint(room.name + " — cette chambre est verrouillée pour le moment."));
    this.onDesk = onDesk || (() => this.onHint("La réception est déserte."));
    this.player = { x: 450, y: 430, dir: "up", moving: false };
    this.companions = [];
    this.isNight = false;
    this.keys = new Set();
    this.active = false;
    this.last = 0;
    this.message = "";
    this.messageUntil = 0;
    this.bind();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  bind() {
    window.addEventListener("keydown", e => {
      if (!this.active) return;
      const key = e.key.toLowerCase();
      if (["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d","z","q"," "].includes(key)) e.preventDefault();
      if ((key === "e" || key === "enter" || key === " ") && !e.repeat) this.interact();
      this.keys.add(key);
    });
    window.addEventListener("keyup", e => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener("blur", () => this.keys.clear());
    document.querySelectorAll("[data-move]").forEach(button => {
      const [dx,dy] = button.dataset.move.split(",").map(Number);
      const move = e => { e.preventDefault(); this.move(dx,dy,18); };
      button.addEventListener("pointerdown", move);
    });
    document.getElementById("hall-interact")?.addEventListener("click", () => this.interact());
  }

  setCompanions(people = []) { this.companions = people; }
  showMessage(message, duration = 5200) {
    this.message = String(message || "");
    this.messageUntil = performance.now() + duration;
  }
  setNight(value) { this.isNight = value; }

  setActive(active) {
    if (active && !this.active) {
      this.player = { x: 450, y: 430, dir: "up", moving: false };
      this.canvas.focus?.();
    }
    this.active = active;
    if (!active) this.keys.clear();
  }

  // Hitbox rectangulaire aux pieds : le décor et les collisions utilisent les mêmes limites.
  isWalkable(x,y) {
    const halfW = 7, front = 5, back = 13;
    const insideVertical = x-halfW >= 374 && x+halfW <= 526 && y-back >= 88 && y+front <= 472;
    const insideCross = x-halfW >= 92 && x+halfW <= 808 && y-back >= 108 && y+front <= 242;
    if (!insideVertical && !insideCross) return false;

    // Obstacles solides de la réception : comptoir, retours latéraux et montants.
    // Les rectangles sont volontairement un peu plus larges que le dessin pour éviter le clipping du sprite.
    const obstacles = [
      { left: 382, right: 518, top: 143, bottom: 190 }, // comptoir
      { left: 368, right: 393, top: 98, bottom: 151 },  // retour gauche
      { left: 507, right: 532, top: 98, bottom: 151 }   // retour droit
    ];
    const player = { left:x-halfW, right:x+halfW, top:y-back, bottom:y+front };
    return !obstacles.some(o =>
      player.right > o.left && player.left < o.right &&
      player.bottom > o.top && player.top < o.bottom
    );
  }

  move(dx,dy,amount) {
    if (!this.active) return;
    const p = this.player;
    if (Math.abs(dx) > Math.abs(dy)) p.dir = dx < 0 ? "left" : "right";
    else if (dy) p.dir = dy < 0 ? "up" : "down";

    // Déplacement balayé : les commandes tactiles font des bonds de 18 px.
    // On découpe chaque mouvement en petits pas pour qu'aucun ne puisse traverser un mur.
    const distance = Math.max(Math.abs(dx * amount), Math.abs(dy * amount));
    const steps = Math.max(1, Math.ceil(distance / 2));
    const stepX = dx * amount / steps;
    const stepY = dy * amount / steps;
    for (let i=0; i<steps; i++) {
      const nextX = p.x + stepX;
      if (this.isWalkable(nextX,p.y)) p.x = nextX;
      const nextY = p.y + stepY;
      if (this.isWalkable(p.x,nextY)) p.y = nextY;
    }
  }

  nearby() {
    const p = this.player;
    let closest = null, best = 31;
    for (const door of DOORS) {
      const d = Math.hypot(p.x-door.x,p.y-door.y);
      const facing = (door.side === "left" && p.dir === "left") || (door.side === "right" && p.dir === "right") || (door.side === "top" && p.dir === "up");
      if (d < best && facing) { best=d; closest=door; }
    }
    if (closest) return { type:"room", room:closest };
    if (Math.hypot(p.x-450,p.y-104) < 43 && p.dir === "up") return { type:"exit" };
    if ((Math.hypot(p.x-116,p.y-158) < 38 && p.dir === "left") || (Math.hypot(p.x-784,p.y-158) < 38 && p.dir === "right")) return { type:"window" };
    if (this.isNight && Math.hypot(p.x-450,p.y-201) < 48 && p.dir === "up") return { type:"desk" };
    return null;
  }

  interact() {
    if (!this.active) return;
    const target = this.nearby();
    if (!target) { this.onHint(this.isNight ? "La réception est fermée : les résidents dorment. La nuit, dirigez-vous vers l’entrée pour accueillir les visiteurs." : "Le couloir est silencieux. Approchez-vous d’une porte, d’une fenêtre ou de la réception."); return; }
    if (target.type === "exit") this.onDoor();
    else if (target.type === "window") this.onWindow();
    else if (target.type === "desk") this.onDesk();
    /* desk text moved to callback */
    else if (false) this.onHint("Le registre de la réception est couvert de noms. Certains ont été rayés à l'ongle.");
    else this.onRoom(target.room);
  }

  loop(time) {
    const dt = Math.min(32, time - (this.last || time));
    this.last = time;
    if (this.active) {
      let dx=0,dy=0;
      if (this.keys.has("arrowleft") || this.keys.has("a") || this.keys.has("q")) dx--;
      if (this.keys.has("arrowright") || this.keys.has("d")) dx++;
      if (this.keys.has("arrowup") || this.keys.has("w") || this.keys.has("z")) dy--;
      if (this.keys.has("arrowdown") || this.keys.has("s")) dy++;
      if (dx || dy) {
        const length=Math.hypot(dx,dy);
        this.move(dx/length,dy/length,dt*.19);
        this.player.moving=true;
      } else this.player.moving=false;
    }
    this.draw(time);
    requestAnimationFrame(this.loop);
  }

  draw(time) {
    const c=this.ctx,p=this.player,t=time/1000;
    c.clearRect(0,0,W,H);
    c.fillStyle="#080b0a";c.fillRect(0,0,W,H);
    // Grain du lino, poussière et petites marques d'humidité.
    for(let i=0;i<95;i++){const x=(i*173)%W,y=(i*97)%H;c.fillStyle=i%3?"rgba(177,157,117,.035)":"rgba(0,0,0,.12)";c.fillRect(x,y,2+(i%5),1+(i%3));}

    // Les pièces sont visibles derrière les murs : elles seront détaillées ensuite.
    const rooms=[
      [28,95,330,135],[542,95,330,135],
      [28,260,330,100],[542,260,330,100],
      [28,365,330,105],[542,365,330,105]
    ];
    rooms.forEach((r,i)=>{
      c.fillStyle=i%2?"#171311":"#121613";c.fillRect(...r);
      c.fillStyle="#302821";c.fillRect(r[0]+12,r[1]+12,r[2]-24,r[3]-24);
      c.strokeStyle="#574638";c.lineWidth=5;c.strokeRect(...r);
      c.fillStyle="rgba(164,126,77,.10)";c.fillRect(r[0]+18,r[1]+18,r[2]-36,r[3]-36);
      c.fillStyle="#090d0c";c.fillRect(r[0]+34,r[1]+28,112,58);
      c.fillStyle="#6a5545";c.fillRect(r[0]+39,r[1]+32,102,49);
      c.fillStyle="#b8aa8d";c.fillRect(r[0]+44,r[1]+36,27,17);
      c.fillStyle="#514b43";c.fillRect(r[0]+44,r[1]+55,91,22);
      c.fillStyle="#77604c";c.fillRect(r[0]+44,r[1]+55,91,5);
      c.fillStyle="#684b35";c.fillRect(r[0]+164,r[1]+34,32,28);
      c.fillStyle="#c2a16b";c.fillRect(r[0]+175,r[1]+26,10,8);
      c.fillStyle="rgba(209,166,91,.16)";c.fillRect(r[0]+151,r[1]+22,58,50);
      c.fillStyle="#82704f";c.font="10px monospace";c.textAlign="left";
      c.fillText("CHAMBRE "+String(i+1).padStart(2,"0"),r[0]+18,r[1]+r[3]-14);
      c.fillStyle="rgba(130,20,30,.08)";c.fillRect(...r);
    });

    // Couloirs du T : dallage continu.
    const tile=(x,y)=>{c.fillStyle=((Math.floor(x/36)+Math.floor(y/36))%2===0)?"#252a25":"#1d231f";c.fillRect(x,y,36,36);};
    for(let y=90;y<480;y+=36)for(let x=360;x<540;x+=36)tile(x,y);
    for(let y=90;y<252;y+=36)for(let x=80;x<820;x+=36)tile(x,y);
    // Joints irréguliers et carreaux tachés.
    c.save();c.globalAlpha=.22;for(let y=108;y<465;y+=36)for(let x=92;x<810;x+=36){c.strokeStyle="#080b09";c.lineWidth=1;c.strokeRect(x+1,y+1,34,34);if((x+y)%5===0){c.fillStyle="#5b4938";c.fillRect(x+7,y+25,12,2);}if((x*3+y)%7===0){c.fillStyle="#070908";c.fillRect(x+25,y+8,4,3);}}c.restore();

    // Murs épais, angles et plinthes.
    c.fillStyle="#514238";
    c.fillRect(80,82,740,18);c.fillRect(80,82,18,178);c.fillRect(802,82,18,178);
    c.fillRect(80,242,276,15);c.fillRect(544,242,276,15);
    c.fillRect(356,82,18,390);c.fillRect(526,82,18,390);
    c.fillRect(356,472,188,16);
    c.fillStyle="#171b18";
    c.fillRect(84,100,268,7);c.fillRect(548,100,268,7);
    c.fillRect(84,250,268,5);c.fillRect(548,250,268,5);

    // Fenêtres encastrées dans les murs extérieurs : deux baies verticales symétriques.
    for(const x of [82,800]){
      c.fillStyle="#080d10";c.fillRect(x,126,18,64);
      c.fillStyle="#20343b";c.fillRect(x+3,130,12,56);
      c.fillStyle="rgba(179,43,51,.22)";c.fillRect(x+3,130,12,56);
      c.strokeStyle="#a58a61";c.lineWidth=3;c.strokeRect(x+1,127,16,62);
      c.fillStyle="#b18d5d";c.fillRect(x+8,130,2,56);
      c.fillRect(x+3,157,12,2);
      c.fillStyle="rgba(190,55,48,.55)";c.fillRect(x+4,139,10,2);
    }

    // Réception au centre du croisement du T.
    // Sas d’entrée : murs latéraux reliant la porte au comptoir.
    c.fillStyle="#514238";c.fillRect(374,101,16,46);c.fillRect(510,101,16,46);
    c.fillStyle="#171b18";c.fillRect(377,104,10,40);c.fillRect(513,104,10,40);
    c.fillStyle="rgba(0,0,0,.5)";c.fillRect(380,183,140,10);
    c.fillStyle="#49352a";c.fillRect(385,151,130,35);
    c.fillStyle="#806044";c.fillRect(390,146,120,8);
    c.fillStyle="#201a17";c.fillRect(405,160,90,18);
    c.fillStyle="#a7895e";c.fillRect(397,154,10,5);c.fillRect(493,154,10,5);
    c.fillStyle="#c6a36a";c.font="9px monospace";c.textAlign="center";c.fillText("ACCUEIL / ENTRÉE",450,139);

    // Portes : chaque seuil est identifié et interactif.
    DOORS.forEach((d,i)=>{
      c.fillStyle="#090b0a";
      if(d.side==="left"||d.side==="right"){
        const x=d.side==="left"?348:534;
        c.fillRect(x,d.y-22,20,44);
        c.fillStyle="#76563d";c.fillRect(x+3,d.y-19,14,38);
        c.fillStyle="#c4a16b";c.fillRect(d.side==="left"?x+14:x+3,d.y,3,3);
      }else{
        c.fillRect(d.x-23,242,46,16);
        c.fillStyle="#76563d";c.fillRect(d.x-20,244,40,12);
        c.fillStyle="#c4a16b";c.fillRect(d.x+12,248,3,3);
      }
      c.fillStyle="#c6a36a";c.font="8px monospace";c.textAlign="center";
      c.fillText(d.id.replace("chambre-","CH. "),d.x,d.side==="top"?276:d.y+34);
    });

    // Porte principale au sommet du couloir vertical.
    c.fillStyle="#090d0b";c.fillRect(398,84,104,22);
    c.fillStyle="#7d4938";c.fillRect(402,86,96,17);
    c.fillStyle="#c5a36b";c.fillRect(482,92,4,4);
    c.fillStyle="#c6a36a";c.font="9px monospace";c.fillText("SORTIE / ENTRÉE",450,76);

    // Éclairage instable et nappes colorées psychédéliques.
    for(const [x,y] of [[450,125],[450,300],[450,430],[220,180],[680,180]]){
      const pulse=.10+.07*Math.sin(t*4+x)+(Math.sin(t*19+y)>.94?.22:0);
      const g=c.createRadialGradient(x,y,2,x,y,145);
      g.addColorStop(0,"rgba(202,167,100,"+pulse+")");
      g.addColorStop(1,"rgba(202,167,100,0)");
      c.fillStyle=g;c.fillRect(x-145,y-145,290,290);
      c.fillStyle="#a18b64";c.fillRect(x-10,y-4,20,4);
    }

    if(this.isNight) this.companions.slice(0,2).forEach((pet,i)=>{
      const ox=i===0?405:495,oy=208+Math.sin(t*1.5+i)*.8;
      const px=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(ox+x,oy+y,w,h);};
      c.save();c.fillStyle="rgba(0,0,0,.62)";c.beginPath();c.ellipse(ox,oy+9,23,7,0,0,Math.PI*2);c.fill();
      if(pet.nightRole==="dog"){
        px(-15,-7,25,12,"#9a7049");px(-8,-11,15,7,"#b4875a");
        px(7,-8,12,8,"#9a7049");px(16,-5,8,5,"#c49a6c");
        px(8,-13,5,8,"#63442f");px(14,-12,5,7,"#63442f");
        px(19,-4,3,3,"#171512");px(10,-6,2,2,"#f0d7a1");
        px(-12,4,8,4,"#6e4b32");px(1,3,9,5,"#6e4b32");px(-20,-3,7,4,"#6e4b32");
      }else{
        px(-12,-7,22,13,"#99917f");px(-7,-11,15,6,"#b4aa95");
        px(5,-13,7,8,"#99917f");px(12,-13,7,8,"#99917f");
        px(7,-17,5,7,"#99917f");px(15,-17,5,7,"#99917f");
        px(9,-10,3,3,"#d4a0a0");px(17,-10,3,3,"#d4a0a0");
        px(11,-5,2,2,"#171512");px(18,-5,2,2,"#171512");px(13,-2,4,2,"#d9b6a4");
        px(-18,-1,7,4,"#99917f");px(-19,-5,5,5,"#b4aa95");px(-7,4,7,4,"#99917f");
      }
      c.fillStyle="#c6a36a";c.font="10px monospace";c.fillText("z",ox+22,oy-13-i*4);c.restore();
    });
    // Joueur, ombre et lampe torche.
    c.fillStyle="rgba(0,0,0,.62)";c.beginPath();c.ellipse(p.x,p.y+5,12,5,0,0,Math.PI*2);c.fill();
    const bob=p.moving?Math.sin(t*18)*2:0;
    c.fillStyle="#17191a";c.fillRect(p.x-8,p.y-22+bob,16,24);
    c.fillStyle="#b6a17b";c.fillRect(p.x-6,p.y-32+bob,12,12);
    c.fillStyle="#718b72";c.fillRect(p.x-9,p.y-20+bob,18,14);
    const stride=p.moving?Math.sin(t*18)*4:0;
    c.fillStyle="#202528";
    c.save();c.translate(p.x-4,p.y-5+bob);c.rotate(p.moving?stride*.035:0);c.fillRect(-3,0,6,10);c.restore();
    c.save();c.translate(p.x+4,p.y-5+bob);c.rotate(p.moving?-stride*.035:0);c.fillRect(-3,0,6,10);c.restore();
    c.fillStyle="#718b72";
    c.save();c.translate(p.x-8,p.y-17+bob);c.rotate(p.moving?-stride*.045:0);c.fillRect(-2,0,4,11);c.restore();
    c.save();c.translate(p.x+8,p.y-17+bob);c.rotate(p.moving?stride*.045:0);c.fillRect(-2,0,4,11);c.restore();
    c.fillStyle="#e0c99a";c.fillRect(p.x-5,p.y-29+bob,2,2);c.fillRect(p.x+3,p.y-29+bob,2,2);
    const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},d=dirs[p.dir];
    const beam=c.createRadialGradient(p.x,p.y-8,5,p.x+d[0]*100,p.y-8+d[1]*100,155);
    beam.addColorStop(0,"rgba(226,211,164,.22)");beam.addColorStop(1,"rgba(226,211,164,0)");
    c.fillStyle=beam;c.fillRect(0,0,W,H);

    // Effets CRT, aberration chromatique et vignette.
    c.fillStyle="rgba(145,20,45,.045)";c.fillRect(0,0,W,H);
    c.fillStyle="rgba(20,120,105,.025)";c.fillRect(Math.sin(t)*7,0,W,H);
    for(let y=0;y<H;y+=4){c.fillStyle="rgba(0,0,0,.13)";c.fillRect(0,y,W,1);}
    const v=c.createRadialGradient(W/2,H/2,120,W/2,H/2,540);
    v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.78)");
    c.fillStyle=v;c.fillRect(0,0,W,H);
    if(Math.sin(t*23)>.985){c.fillStyle="rgba(190,35,50,.14)";c.fillRect(0,0,W,H);}

    const near=this.nearby();
    if(near){
      const label=near.type==="room"?"[ E ]  ENTRER — "+near.room.name:
        near.type==="exit"?"[ E ]  RÉPONDRE À LA PORTE":
        near.type==="window"?"[ E ]  REGARDER DEHORS":"[ E ]  ACCUEILLIR À L’ENTRÉE";
      c.fillStyle="rgba(8,10,9,.92)";c.fillRect(245,450,410,30);
      c.fillStyle="#e0cda6";c.font="12px monospace";c.textAlign="center";c.fillText(label,450,470);
    }
    // Sous-titres narratifs directement dans la scène, en plus du journal en bas de page.
    if(this.message && performance.now() < this.messageUntil){
      c.fillStyle="rgba(5,8,7,.94)";c.fillRect(82,365,736,66);
      c.strokeStyle="rgba(190,154,99,.75)";c.lineWidth=1;c.strokeRect(82,365,736,66);
      c.fillStyle="#c6a36a";c.font="10px monospace";c.textAlign="left";c.fillText("OBSERVATION // MOTEL 09",98,382);
      c.fillStyle="#e4dcc7";c.font="12px monospace";
      const words=this.message.split(" ");let line="",lines=[];
      for(const word of words){const test=line?line+" "+word:word;if(c.measureText(test).width>690){lines.push(line);line=word;}else line=test;}
      if(line)lines.push(line);
      lines.slice(0,2).forEach((value,i)=>c.fillText(value,98,402+i*16));
    }
  }
}
