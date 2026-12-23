const W = 900, H = 500;

export class NightHall {
  constructor(canvas, { onDoor, onWindow, onHint } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onDoor = onDoor || (() => {});
    this.onWindow = onWindow || (() => {});
    this.onHint = onHint || (() => {});
    this.player = { x: 450, y: 390, dir: "up", moving: false };
    this.keys = new Set();
    this.active = false;
    this.last = 0;
    this.frame = 0;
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
      button.addEventListener("pointerdown", e => { e.preventDefault(); this.step(dx,dy); });
    });
    const interact = document.getElementById("hall-interact");
    interact?.addEventListener("click", () => this.interact());
  }

  setActive(active) {
    if (active && !this.active) {
      this.player = { x: 450, y: 390, dir: "up", moving: false };
      this.canvas.focus?.();
    }
    this.active = active;
    if (!active) this.keys.clear();
  }

  step(dx,dy) {
    if (!this.active) return;
    this.move(dx,dy, 18);
  }

  move(dx,dy,amount) {
    const p = this.player;
    if (Math.abs(dx) > Math.abs(dy)) p.dir = dx < 0 ? "left" : "right";
    else if (dy) p.dir = dy < 0 ? "up" : "down";
    const nx = p.x + dx * amount, ny = p.y + dy * amount;
    const blocked = (x,y) => (
      x < 42 || x > 858 || y < 72 || y > 462 ||
      (x > 110 && x < 285 && y > 190 && y < 315) ||
      (x > 615 && x < 790 && y > 190 && y < 315) ||
      (x > 345 && x < 555 && y > 205 && y < 280)
    );
    if (!blocked(nx,p.y)) p.x = nx;
    if (!blocked(p.x,ny)) p.y = ny;
  }

  nearby() {
    const p = this.player;
    const dist = (x,y) => Math.hypot(p.x-x,p.y-y);
    if (dist(450,104) < 82) return "door";
    if (dist(120,115) < 85 || dist(780,115) < 85) return "window";
    if (dist(450,245) < 90) return "desk";
    return "";
  }

  interact() {
    if (!this.active) return;
    const target = this.nearby();
    if (target === "door") this.onDoor();
    else if (target === "window") this.onWindow();
    else if (target === "desk") this.onHint("Le registre est couvert de noms. Certains ont été rayés à l'ongle.");
    else this.onHint("Rien à portée. Approchez-vous de la porte, des fenêtres ou du comptoir.");
  }

  loop(time) {
    const dt = Math.min(32, time - (this.last || time));
    this.last = time;
    if (this.active) {
      let dx = 0, dy = 0;
      if (this.keys.has("arrowleft") || this.keys.has("a") || this.keys.has("q")) dx--;
      if (this.keys.has("arrowright") || this.keys.has("d")) dx++;
      if (this.keys.has("arrowup") || this.keys.has("w") || this.keys.has("z")) dy--;
      if (this.keys.has("arrowdown") || this.keys.has("s")) dy++;
      if (dx || dy) {
        const length = Math.hypot(dx,dy) || 1;
        this.move(dx/length,dy/length,dt*0.19);
        this.player.moving = true;
      } else this.player.moving = false;
    }
    this.draw(time);
    requestAnimationFrame(this.loop);
  }

  draw(time) {
    const c = this.ctx, p = this.player, t = time/1000;
    c.clearRect(0,0,W,H);
    c.fillStyle = "#090d0d"; c.fillRect(0,0,W,H);
    // Checker-tile floor
    for (let y=65;y<H;y+=42) for (let x=25;x<W;x+=42) {
      c.fillStyle = ((x/42+y/42)%2<1) ? "#18201d" : "#121916";
      c.fillRect(x,y,42,42);
    }
    // Back wall and windows
    c.fillStyle="#171b18"; c.fillRect(0,0,W,82);
    c.fillStyle="#3a3028"; c.fillRect(0,78,W,9);
    for (const x of [70,730]) {
      c.fillStyle="#090d12"; c.fillRect(x,18,100,58);
      c.fillStyle="#253943"; c.fillRect(x+5,23,90,48);
      c.fillStyle="rgba(182,48,55,.18)"; c.fillRect(x+5,23,90,48);
      c.strokeStyle="#78654b"; c.lineWidth=5; c.strokeRect(x,18,100,58);
      c.fillStyle="#b84a3e"; c.globalAlpha=.4+Math.sin(t*2+x)*.2; c.fillRect(x+8,26,84,3); c.globalAlpha=1;
    }
    // Entrance door
    c.fillStyle="#30251d"; c.fillRect(390,8,120,72);
    c.fillStyle="#171c19"; c.fillRect(400,14,100,62);
    c.fillStyle="#bd493d"; c.fillRect(445,15,10,60);
    c.fillStyle="#c49b62"; c.beginPath(); c.arc(484,48,4,0,Math.PI*2); c.fill();
    c.fillStyle="#d3b77b"; c.font="10px monospace"; c.textAlign="center"; c.fillText("ENTRÉE",450,98);
    // Furniture / reception counter
    c.fillStyle="#49352a"; c.fillRect(340,190,220,72);
    c.fillStyle="#70513a"; c.fillRect(350,184,200,12);
    c.fillStyle="#241c18"; c.fillRect(370,207,160,40);
    c.fillStyle="#b18c57"; c.fillRect(435,193,30,7);
    c.fillStyle="#c7a86c"; c.font="10px monospace"; c.fillText("RÉCEPTION",450,178);
    // sofas, plants, vending machine
    for (const x of [115,625]) {
      c.fillStyle="#44312c"; c.fillRect(x,210,165,85);
      c.fillStyle="#725046"; c.fillRect(x+8,202,149,58);
      c.fillStyle="#2a211e"; c.fillRect(x+12,265,141,25);
      c.fillStyle="#a18b62"; c.fillRect(x+22,220,4,34);
    }
    c.fillStyle="#293b34"; c.fillRect(45,340,65,90); c.fillStyle="#557052";
    c.beginPath(); c.arc(77,337,32,0,Math.PI*2); c.fill();
    c.fillStyle="#263a34"; c.fillRect(790,330,58,108); c.fillStyle="#b8433c"; c.fillRect(798,340,42,32);
    c.fillStyle="#d1b987"; c.font="9px monospace"; c.fillText("SODA",819,355);
    // Flickering ceiling lights and their pools
    for (const x of [220,450,680]) {
      const pulse=.10+.06*Math.sin(t*5+x)+(Math.sin(t*17+x)>0.92?.16:0);
      const g=c.createRadialGradient(x,112,3,x,112,170);
      g.addColorStop(0,"rgba(201,169,102,"+pulse+")"); g.addColorStop(1,"rgba(201,169,102,0)");
      c.fillStyle=g; c.fillRect(x-175,80,350,240);
      c.fillStyle="#9e8d65"; c.fillRect(x-18,80,36,5);
    }
    // Exit mat and ominous shadow
    c.fillStyle="#332824"; c.fillRect(398,112,104,30);
    c.fillStyle="rgba(0,0,0,.45)"; c.beginPath(); c.ellipse(450,145+Math.sin(t*1.7)*3,48,11,0,0,Math.PI*2); c.fill();
    // Player shadow and pixel adventurer
    c.fillStyle="rgba(0,0,0,.5)"; c.beginPath(); c.ellipse(p.x,p.y+13,13,6,0,0,Math.PI*2); c.fill();
    const bob=p.moving?Math.sin(t*18)*2:0;
    c.fillStyle="#17191a"; c.fillRect(p.x-8,p.y-22+bob,16,24);
    c.fillStyle="#b6a17b"; c.fillRect(p.x-6,p.y-32+bob,12,12);
    c.fillStyle="#6d8b72"; c.fillRect(p.x-9,p.y-20+bob,18,14);
    c.fillStyle="#202528"; c.fillRect(p.x-8,p.y-6+bob,6,9); c.fillRect(p.x+2,p.y-6+bob,6,9);
    c.fillStyle="#d4c39d"; c.fillRect(p.x-5,p.y-29+bob,2,2); c.fillRect(p.x+3,p.y-29+bob,2,2);
    // Flashlight cone
    const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}, d=dirs[p.dir];
    const gx=p.x+d[0]*110, gy=p.y-8+d[1]*110;
    const beam=c.createRadialGradient(p.x,p.y-8,8,gx,gy,185);
    beam.addColorStop(0,"rgba(220,207,158,.18)"); beam.addColorStop(1,"rgba(220,207,158,0)");
    c.fillStyle=beam; c.fillRect(0,0,W,H);
    // Chromatic aberration / scanlines / vignette
    c.fillStyle="rgba(145,20,45,.035)"; c.fillRect(0,0,W,H);
    c.fillStyle="rgba(20,120,105,.025)"; c.fillRect(Math.sin(t)*8,0,W,H);
    for(let y=0;y<H;y+=4){c.fillStyle="rgba(0,0,0,.12)";c.fillRect(0,y,W,1);}
    const v=c.createRadialGradient(W/2,H/2,120,W/2,H/2,540);
    v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.72)");
    c.fillStyle=v;c.fillRect(0,0,W,H);
    // Interaction prompt
    const near=this.nearby();
    if(near){
      c.fillStyle="rgba(8,10,9,.88)";c.fillRect(315,450,270,30);
      c.fillStyle="#d8c8a4";c.font="12px monospace";c.textAlign="center";
      c.fillText(near==="door"?"[ E ]  RÉPONDRE À LA PORTE":near==="window"?"[ E ]  REGARDER DEHORS":"[ E ]  EXAMINER LE COMPTOIR",450,470);
    }
    if(Math.sin(t*23)>0.985){c.fillStyle="rgba(190,35,50,.12)";c.fillRect(0,0,W,H);}
  }
}
