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
      accepted: 0, refused: 0, expelled: 0, disappearances: 0
    };
    this.roster = CHARACTER_ROSTER;
    this.spawnStartingSurvivors();
    this.unlockClues();
    return this.state;
  }

  spawnStartingSurvivors() {
    const chosen = CHARACTER_ROSTER;
    this.state.survivors = chosen.map((c, i) => this.makePerson(c, i === 0 ? true : false, true));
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
      suspicious, checked: [], alive: true, trust: 0
    };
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
    const count = this.state.day === 1 ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const t = pick(VISITOR_POOL);
      this.state.visitorQueue.push(this.makePerson(t, Math.random() < t.humanChance));
    }
    this.state.nightIndex = 0;
    this.state.outsideReport = this.getOutsideReport();
    this.addLog("20:00 — Le soleil disparaît. Quelqu'un frappe à l'entrée.");
    return { ok:true };
  }

  getOutsideReport() {
    const explorer = this.state.survivors.some(p => p.alive && (p.templateId === "explorer" || p.templateId === "explorer_alt"));
    const reports = explorer
      ? ["L'Explorateur distingue deux silhouettes près du parking. L'une semble boiter.", "Une lumière bouge derrière les arbres. Quelqu'un observe le motel.", "Des traces fraîches conduisent vers la route, mais aucune ne revient."]
      : ["La pluie masque presque tout. Une silhouette traverse le parking.", "Un bruit métallique vient de la station-service.", "La route est vide. Vous entendez pourtant frapper au loin."];
    return pick(reports);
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
    if (!visitor) return { ok:false, message:"La porte est silencieuse." };
    let message;
    if (accept) {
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
    return { ok:true, message, remaining:this.state.visitorQueue.length };
  }

  finishNight() {
    if (this.state.phase !== "night" || this.state.visitorQueue.length) return { ok:false, message:"Répondez d'abord à toutes les personnes qui frappent." };
    const infiltrators = this.state.survivors.filter(p => p.alive && !p.human);
    if (infiltrators.length >= 2) {
      const victims = this.state.survivors.filter(p => p.alive && p.human);
      if (victims.length) {
        const victim = pick(victims);
        this.state.survivors = this.state.survivors.filter(p => p.id !== victim.id);
        this.state.disappearances++;
        this.addLog("ALERTE — " + victim.name + " a disparu pendant la nuit. Des traces de lutte restent dans sa chambre.");
      }
    }
    const butcherAlive = this.state.survivors.some(p => p.alive && p.templateId === "butcher");
    this.state.food = clamp(this.state.food - Math.max(1, Math.ceil(this.state.survivors.length / 3)) + (butcherAlive ? 1 : 0), 0, 30);
    this.state.power = clamp(this.state.power - 1, 0, 10);
    if (this.state.food <= 0) {
      this.addLog("Les réserves sont vides. La faim affaiblit tout le monde.");
      this.state.energy = Math.max(1, this.state.energy - 1);
    }
    this.state.day++;
    if (this.state.survivors.length === 0) {
      this.state.gameOver = true;
      this.state.outcome = "lost";
      this.addLog("06:00 — Plus personne ne répond à l'appel. Le motel est tombé.");
      return { ok:true };
    }
    this.state.phase = "day";
    this.state.energy = this.state.maxEnergy;
    this.state.electricianBonusUsed = false;
    this.state.survivors.forEach(p => { p.checked = []; });
    this.state.visitorsTonight = [];
    if (this.state.day > 10) {
      this.state.gameOver = true;
      this.state.outcome = "win";
      this.addLog("10e nuit terminée. Au loin, les sirènes des secours percent enfin le silence.");
    } else {
      this.unlockClues();
      this.addLog("06:00 — Aube. Jour " + this.state.day + ". Il reste " + this.state.survivors.length + " personnes au motel.");
    }
    return { ok:true };
  }

  getCurrentVisitor() { return this.state.visitorQueue[0] || null; }
}