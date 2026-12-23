import { CHARACTER_ROSTER, VISITOR_POOL, CLUES } from "../data/characters.js";

const pick = list => list[Math.floor(Math.random() * list.length)];
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export class Game {
  constructor() { this.start(); }

  start() {
    this.state = {
      phase: "day", day: 1, energy: 3, maxEnergy: 3,
      food: 8, medicine: 3, power: 5, trust: 0,
      survivors: [], visitorsTonight: [], visitorQueue: [],
      log: ["08:00 — Le générateur tousse. Une nouvelle journée commence."],
      clueIds: [], inspected: {}, nightIndex: 0,
      outsideReport: "La route est silencieuse. La pluie couvre les bruits lointains.",
      gameOver: false, outcome: null, electricianBonusUsed: false,
      accepted: 0, refused: 0, expelled: 0, disappearances: 0, deaths: [], playerAlive: true
    };
    this.roster = CHARACTER_ROSTER;
    this.state.survivors = [];
    this.unlockClues();
    return this.state;
  }

  spawnStartingSurvivors() {
    this.state.survivors = [];
    this.state.survivors.forEach((p,i) => { p.roomId = "chambre-0" + (i+1); });
  }

  makePerson(template, human, isRole = false) {
    const suspicious = {};
    for (const clue of CLUES) {
      const chance = human ? 0.18 : 0.66;
      suspicious[clue.id] = Math.random() < chance;
    }
    return {
      id: template.id + "-" + Math.random().toString(36).slice(2, 8),
      templateId: template.id, name: template.name, role: template.role || "Visiteur",
      portrait: template.portrait || "", bio: template.bio || template.story,
      story: template.stories ? pick(template.stories) : (template.story || template.bio || ""), assessment: "Aucun examen effectué. Son état reste inconnu.",
      skill: template.skill || "", human, isRole,
      suspicious, checked: [], alive: true, trust: 0,
      roomId: template.room || ("chambre-0" + (1 + Math.floor(Math.random()*6))),
      nightRole: template.kind || "resident", healedUses: template.kind === "healer" ? 2 : 0
    };
  }

  recordDeath(person, cause, detail = "") {
    if (!person || !person.alive) return;
    person.alive = false;
    person.deathCause = cause;
    person.deathDay = this.state.day;
    this.state.deaths.push({ id:person.id, name:person.name, role:person.role, roomId:person.roomId, day:this.state.day, cause, detail });
    this.state.survivors = this.state.survivors.filter(p => p.id !== person.id);
    this.state.disappearances++;
    this.addLog("DÉCÈS — " + person.name + " (" + person.roomId + ") : " + cause + (detail ? " — " + detail : ""));
  }

  addLog(message) {
    this.state.log.unshift(message);
    this.state.log = this.state.log.slice(0, 14);
  }

  unlockClues() {
    for (const clue of CLUES) {
      if (clue.unlockDay <= this.state.day && !this.state.clueIds.includes(clue.id)) {
        this.state.clueIds.push(clue.id);
        this.addLog("RADIO — Nouvel indice disponible : " + clue.label + ".");
      }
    }
  }

  dayActions() {
    return this.state.phase === "day" && !this.state.gameOver;
  }

  getClues() { return CLUES.filter(c => this.state.clueIds.includes(c.id)); }

  costForInspection() {
    const electricianAlive = this.state.survivors.some(p => p.alive && p.templateId === "electrician");
    if (electricianAlive && !this.state.electricianBonusUsed) {
      this.state.electricianBonusUsed = true;
      return 0;
    }
    return 1;
  }

  inspect(personId, clueId) {
    if (!this.dayActions()) return { ok:false, message:"Les inspections sont possibles uniquement le jour." };
    const person = this.state.survivors.find(p => p.id === personId && p.alive);
    const clue = this.getClues().find(c => c.id === clueId);
    if (!person || !clue) return { ok:false, message:"Inspection impossible." };
    if (person.checked.includes(clueId)) return { ok:false, message:"Cet indice a déjà été examiné aujourd'hui." };
    const cost = this.costForInspection();
    if (this.state.energy < cost) return { ok:false, message:"Plus assez d'énergie. Il faut se reposer jusqu'à la nuit." };
    this.state.energy -= cost;
    person.checked.push(clueId);
    const suspicious = person.suspicious[clueId];
    const message = suspicious
      ? person.name + " présente un signe inquiétant : " + clue.label.toLowerCase() + ". Ce n'est pas une preuve."
      : person.name + " ne présente rien d'anormal lors de l'examen : " + clue.label.toLowerCase() + ".";
    person.assessment = suspicious ? "SUSPECT — " + clue.label + " : un détail paraît anormal. Cela ne constitue pas une preuve." : "RIEN D'ANORMAL — " + clue.label + " : aucun signe particulier observé.";
    this.addLog(message);
    return { ok:true, suspicious, message, cost };
  }

  talk(personId) {
    if (!this.dayActions() || this.state.energy < 1) return { ok:false, message:"Vous n'avez plus assez d'énergie." };
    const person = this.state.survivors.find(p => p.id === personId && p.alive);
    if (!person) return { ok:false, message:"Personne à interroger." };
    this.state.energy--;
    const interviews = {
      butcher: ["Il décrit la chambre froide de son ancienne boutique, puis se reprend : le courant y était coupé depuis deux jours.", "Il se souvient du nom de son fournisseur, mais pas de la rue où se trouvait sa boucherie.", "Il demande si les réserves sont comptées au poids ou à la pièce."],
      explorer: ["Il dessine de mémoire un détour derrière la station météo. Le sentier n’apparaît sur aucune carte récente.", "Il affirme avoir entendu trois coups sous un pont, espacés comme un signal.", "Il parle d’un vieux panneau de randonnée déplacé de l’autre côté de la route."],
      electrician: ["Il explique que le générateur ne devrait pas tenir avec cette pression. Pourtant, quelqu’un l’a réglé avant son arrivée.", "Il reconnaît le bourdonnement d’un relais qui n’existe plus dans ce modèle de tableau.", "Il note une baisse de tension à 02:17. Personne n’était censé toucher au circuit."],
      explorer_alt: ["Il a trouvé une empreinte de chaussure au milieu du toit du local technique. La pluie n’a pas effacé le talon.", "Il décrit un passage dans le grillage assez étroit pour un enfant, mais les fils sont pliés vers l’extérieur.", "Il a compté des pas autour du motel : le dernier jeu repart avec une semelle différente."]
    };
    const common = person.human ? ["Il répond sans détour, mais garde un détail pour lui.", "Il se souvient d’un bruit précis plutôt que des visages."] : ["Il donne une heure impossible à vérifier.", "Il revient sans cesse sur les habitudes des autres résidents."];
    const lines = interviews[person.templateId] || common;
    const message = pick(lines);
    person.lastDialogue = message;
    this.addLog(person.name + " : « " + message + " »");
    return { ok:true, message };
  }

  removePerson(personId, quarantine = false) {
    if (!this.dayActions()) return { ok:false, message:"Cette décision doit être prise le jour." };
    const index = this.state.survivors.findIndex(p => p.id === personId && p.alive);
    if (index < 0) return { ok:false, message:"Personne introuvable." };
    const person = this.state.survivors[index];
    this.state.survivors.splice(index, 1);
    this.state.expelled++;
    const message = quarantine
      ? person.name + " est enfermé dans une chambre condamnée. Vous perdez une ration."
      : person.name + " est expulsé du motel. Impossible de revenir en arrière.";
    if (quarantine) this.state.food = Math.max(0, this.state.food - 1);
    this.addLog(message);
    return { ok:true, message };
  }

  sleep() {
    if (!this.dayActions()) return { ok:false, message:"La nuit est déjà tombée." };
    this.state.phase = "night";
    this.state.energy = 0;
    this.state.visitorQueue = [];
    const scripted = {1:["injured_woman","dog"],2:["alien_electrician"],3:["healer","zombie"],4:["butcher_helper","cat"],5:["assassin"],6:["scout","zombie_child"],7:["enchanter"],8:["fake_healer"],9:["night_butcher"],10:["wrestler","footballer"]};
    const byId = new Map(VISITOR_POOL.map(v=>[v.id,v]));
    for(const id of (scripted[this.state.day]||[])){const t=byId.get(id);if(t)this.state.visitorQueue.push(this.makePerson(t,Math.random()<t.humanChance));}
    // Visiteurs programmés + arrivées aléatoires sans doublons.
    const scheduled = scripted[this.state.day] || [];
    const used = new Set(scheduled);
    const extra = this.state.day <= 2 ? 1 : 2;
    const weightedPool = VISITOR_POOL.filter(t => {
      if (used.has(t.id)) return false;
      if (["assassin","enchanter","night_butcher"].includes(t.id) && this.state.day < 5) return false;
      if (["dog","cat"].includes(t.id) && this.state.day < 2) return false;
      return true;
    });
    const drawWeighted = pool => {
      const weights = pool.map(t => {
        if (["kind","healer","butcher_helper","baker","wrestler","footballer","scout","injured_woman"].includes(t.id)) return 3;
        if (["food_thief","poisoner","fake_healer","alien_electrician","zombie","zombie_child"].includes(t.id)) return this.state.day < 4 ? 1 : 2;
        return 1;
      });
      const total = weights.reduce((a,b)=>a+b,0);
      let roll = Math.random()*total;
      for(let i=0;i<pool.length;i++){roll-=weights[i];if(roll<=0)return pool[i];}
      return pool[pool.length-1];
    };
    for(let i=0;i<extra && weightedPool.length;i++){
      const t=drawWeighted(weightedPool);
      this.state.visitorQueue.push(this.makePerson(t,Math.random()<t.humanChance));
      used.add(t.id);
      weightedPool.splice(weightedPool.indexOf(t),1);
    }
    const rooms = ["chambre-01","chambre-02","chambre-03","chambre-04","chambre-05","chambre-06"];
    const shuffledRooms = rooms.slice().sort(()=>Math.random()-.5);
    this.state.visitorQueue.forEach((visitor,i)=>{visitor.roomId=shuffledRooms[i%shuffledRooms.length];});
    this.state.nightIndex = 0;
    this.state.outsideReport = this.getOutsideReport();
    const visitorCount = this.state.visitorQueue.length;
    this.addLog(visitorCount ? "20:00 — Le soleil disparaît. " + visitorCount + (visitorCount === 1 ? " personne frappe" : " personnes frappent") + " à l'entrée." : "20:00 — Le soleil disparaît. La nuit est étrangement silencieuse.");
    return { ok:true, visitorCount };
  }

  getOutsideReport() {
    const explorer = this.state.survivors.some(p => p.alive && (p.templateId === "explorer" || p.templateId === "explorer_alt"));
    const chapters = {
      1: ["Une silhouette longe le fossé. Elle s'arrête sous le panneau MOTEL 09, puis disparaît quand le néon clignote.", "Au bord de la route, une voiture tourne au ralenti. Ses phares s'éteignent sans que le moteur s'arrête.", "Dans la boue, une empreinte fraîche pointe vers l'entrée. Aucune ne repart dans l'autre sens."],
      2: ["Quelqu'un a écrit « NE RÉPONDEZ PAS AU SIGNAL » sur la vitre embuée de l'ancienne station-service.", "Une radio portative abandonnée diffuse votre propre voix, avec quelques secondes d'avance.", "Le combiné extérieur est décroché. Une voix y récite les noms des chambres, dans le mauvais ordre."],
      3: ["Trois lumières rouges apparaissent au-dessus des arbres. Elles s'éteignent l'une après l'autre, comme si elles comptaient les chambres.", "Le téléphone extérieur sonne. Quand vous décrochez, une voix murmure le numéro de votre chambre.", "Une carte routière est clouée au panneau. Le motel y est entouré, mais la route qui y mène n'existe pas."],
      4: ["Des empreintes encerclent le motel. Elles commencent et se terminent devant la porte d'entrée.", "Une forme frappe doucement à la fenêtre de la chambre 06. De l'autre côté, le parking est vide.", "Une traînée d'eau traverse le parking jusqu'à la porte. Elle s'arrête net sur le paillasson, comme si quelqu'un avait disparu."],
      5: ["La route est barrée par des véhicules militaires. Sur l'un d'eux, le sigle du secteur 09 a été gratté.", "Une voix dans les haut-parleurs de la station répète : « Le transfert a déjà eu lieu. »", "Un vieux journal trempé annonce la fermeture du motel en 1987. La date imprimée est celle de demain."],
      6: ["Une lumière blanche balaie les chambres depuis le ciel. Pendant un instant, toutes les ombres pointent vers le haut.", "Une silhouette immobile se tient au milieu de la route. Elle porte votre veste.", "La radio annonce une évacuation terminée. Puis elle donne votre nom comme dernier passager."],
      7: ["Le panneau du motel affiche maintenant 10 chambres, alors qu'il n'y en a que six.", "Des coups résonnent sous le plancher. Ils suivent le rythme de votre cœur.", "Sur la vitre, la buée dessine un plan du motel. Une pièce est dessinée sous la réception."],
      8: ["La pluie s'arrête net. Au loin, des dizaines de personnes se tiennent face au motel sans bouger.", "Le néon clignote neuf fois. À chaque éclair, une silhouette se rapproche.", "Toutes les voitures du parking ont leurs portières ouvertes. Sur chaque siège passager : une photo de vous."],
      9: ["La radio capte un message de secours : « Ne récupérez personne au motel 09. Le personnel a été évacué en 1987. »", "Derrière la vitre, votre reflet reste immobile alors que vous reculez.", "Le registre de la réception contient une liste d'arrivées datée de 1987. Votre nom est le premier."],
      10: ["À l'horizon, les gyrophares approchent. Mais les sirènes jouent la même mélodie que le signal extraterrestre.", "Le jour se lève sur une route déserte. Sur le registre, une nouvelle signature apparaît : la vôtre.", "Le panneau MOTEL 09 s'éteint. Dans le noir, une dernière chambre s'allume sous le bâtiment."]
    };
    const chapter = chapters[this.state.day] || chapters[10];
    const report = pick(chapter);
    return explorer ? report + " L'Explorateur confirme qu'aucune trace ne mène vers un abri." : report;
  }

  observeWindow() {
    if (this.state.phase !== "night") return { ok:false, message:"Les fenêtres ne sont observables que la nuit." };
    const message = this.state.outsideReport;
    this.addLog("FENÊTRE — " + message);
    return { ok:true, message };
  }

  answerVisitor(accept) {
    if (this.state.phase !== "night" || this.state.gameOver) return { ok:false, message:"Aucun visiteur n'attend." };
    const visitor = this.state.visitorQueue.shift();
    if (!visitor) return { ok:false, message:"Il n'y a plus personne à la porte cette nuit. Attendez l'aube.", remaining:0 };
    let message;
    if (accept) {
      visitor.roomId = visitor.roomId || ("chambre-0"+(1+Math.floor(Math.random()*6)));
      this.state.survivors.push(visitor);
      this.state.accepted++;
      this.state.food = Math.max(0, this.state.food - 1);
      this.state.visitorsTonight.push(visitor);
      message = visitor.name + " entre. Vous ne savez toujours pas s'il est humain.";
    } else {
      this.state.refused++;
      message = visitor.name + " repart dans la nuit. Vous ne saurez jamais qui il était.";
    }
    this.state.nightIndex++;
    this.addLog(message);
    const remaining = this.state.visitorQueue.length;
    if (remaining === 0) this.addLog("PORTE — Plus aucun visiteur n'attend. Le motel peut enfin passer le reste de la nuit.");
    return { ok:true, message, remaining };
  }

  finishNight() {
    if(this.state.gameOver)return {ok:false,message:"La partie est terminée."};
    if(this.state.phase!=="night")return {ok:false,message:"La nuit n'est pas en cours."};
    if(this.state.visitorQueue.length)return {ok:false,message:"Il reste encore quelqu'un à la porte. Répondez avant d'attendre l'aube."};
    const alive=this.state.survivors.filter(p=>p.alive), roles=k=>alive.filter(p=>p.nightRole===k);
    if(roles("saboteur").length){this.state.power=Math.max(0,this.state.power-2);this.state.outsideReport="La radio ne capte plus qu'un sifflement aigu. Le câble d'antenne a été sectionné.";this.addLog("SABOTAGE — L'Électricien a coupé les communications avec le signal extraterrestre.");}
    if(roles("killer").length){const vs=alive.filter(p=>p.nightRole!=="killer");if(vs.length){const v=pick(vs);this.recordDeath(v,"Assassiné pendant la nuit","La porte de sa chambre est restée ouverte.");}}
    if(roles("assassin").length){this.state.gameOver=true;this.state.outcome="lost";this.state.playerAlive=false;this.addLog("FIN BRUTALE — L'Assassin vous a atteint avant le déclenchement de l'alarme.");return {ok:true};}
    if(roles("enchanter").length){const v=this.state.survivors.find(p=>p.human&&p.nightRole!=="enchanter");if(v){this.recordDeath(v,"Tragédie inexpliquée","L’emprise de l’Enchanteur a été fatale.");}}
    if(roles("thief").length){this.state.food=Math.max(0,this.state.food-3);this.addLog("VOL — Des réserves ont disparu de la cuisine.");}
    if(roles("spoiled_food").length){this.state.food=Math.max(0,this.state.food-2);this.state.survivors.forEach(p=>p.sick=true);this.addLog("INTOXICATION — Les provisions étaient avariées. Plusieurs personnes sont malades.");}
    if(roles("fake_healer").length){this.state.medicine=Math.max(0,this.state.medicine-1);this.addLog("FAUSSE AIDE — La prétendue soigneuse a gaspillé des médicaments.");}
    if(roles("healer").length){const h=roles("healer")[0],v=this.state.survivors.find(p=>p.sick);if(v&&h.healedUses>0){v.sick=false;h.healedUses--;this.addLog("SOINS — "+h.name+" a stabilisé "+v.name+". Il lui reste "+h.healedUses+" soin(s).");}}
    if(roles("food_helper").length){this.state.food+=4;this.addLog("RAVITAILLEMENT — Le Boucher a préparé des repas pour deux jours.");}
    if(roles("scavenger").length){this.state.food+=3;this.state.medicine+=1;this.state.power+=1;this.addLog("RÉCOLTE — L'Explorateur rapporte nourriture, soins et piles.");}
    if(roles("baker").length){this.state.food+=2;this.addLog("FOUR — Le Boulanger a préparé du pain pour le lendemain.");}
    if(roles("guard").length)this.addLog("GARDE — Le Catcheur a monté la garde. Aucun rôdeur n'a franchi le couloir.");
    if(roles("zombie").length){const vs=this.state.survivors.filter(p=>p.human);if(vs.length){const v=pick(vs);this.recordDeath(v,"Attaque de zombie","Un rôdeur a pénétré dans la chambre.");}}
    const infiltrators=this.state.survivors.filter(p=>p.alive&&!p.human);
    if(infiltrators.length>=2){const vs=this.state.survivors.filter(p=>p.human);if(vs.length){const v=pick(vs);this.recordDeath(v,"Disparition nocturne","Des traces mènent à sa chambre.");}}
    const butcher=this.state.survivors.some(p=>p.templateId==="butcher");
    this.state.food=clamp(this.state.food-Math.max(1,Math.ceil(this.state.survivors.length/3))+(butcher?1:0),0,99);
    this.state.power=clamp(this.state.power-1,0,20);
    if(this.state.food<=0){this.addLog("FAIM — Les réserves sont vides.");const victim=this.state.survivors.find(p=>p.human);if(victim)this.recordDeath(victim,"Famine","Les réserves du motel sont épuisées.");}
    this.state.day++;
    if(this.state.survivors.length===0){this.state.gameOver=true;this.state.outcome="lost";this.addLog("06:00 — Plus personne ne répond à l'appel.");return {ok:true};}
    this.state.phase="day";this.state.energy=this.state.maxEnergy;this.state.electricianBonusUsed=false;this.state.survivors.forEach(p=>p.checked=[]);this.state.visitorsTonight=[];
    if(this.state.day>10){this.state.gameOver=true;this.state.outcome="win";this.addLog("10e nuit terminée. Les secours approchent.");}
    else{this.unlockClues();this.addLog("06:00 — Aube. Jour "+this.state.day+". Il reste "+this.state.survivors.length+" personne(s) au motel.");}
    return {ok:true};
  }

  talkAtNight() {
    if(this.state.phase!=="day")return {ok:false,message:"La réception est fermée aux conversations la nuit : tout le monde dort."};
    const people=this.state.survivors.filter(p=>p.alive);
    if(!people.length)return {ok:false,message:"Personne ne répond depuis les chambres."};
    const person=pick(people);
    const lines={
      butcher:["« J'ai entendu le verrou de la réserve tourner tout seul. »","« Quelqu'un a déplacé les conserves. Je n'ai pas touché aux stocks. »"],
      explorer:["« Il y a des pas dehors, mais ils s'arrêtent toujours devant la chambre 06. »","« J'ai vu une lumière bouger dans une chambre pourtant vide. »"],
      electrician:["« La radio reçoit un signal qui n'utilise aucune fréquence connue. »","« Le tableau électrique a été touché. Ce n'est pas une panne normale. »"],
      explorer_alt:["« Le chien refuse de passer devant la porte du fond. »","« Les traces dans le couloir ne correspondent pas aux chaussures des résidents. »"]
    };
    const dialogue=pick(lines[person.templateId]||["« Je n'arrive pas à dormir. J'entends quelqu'un marcher dans le couloir. »","« Ne laissez pas la lumière de la réception s'éteindre. »"]);
    person.lastDialogue=dialogue;
    this.addLog("RÉCEPTION — "+person.name+" : "+dialogue);
    return {ok:true,message:person.name+" ("+person.roomId+") : "+dialogue};
  }

  getCurrentVisitor() { return this.state.visitorQueue[0] || null; }
}