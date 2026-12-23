export class Game {
  constructor() {
    this.s = {
      people: 0,
      food: 6,
      day: 1,
      history: [],
      visitorIndex: 0
    };
    this.visitors = [
      { name: "L'homme au manteau", text: "Un homme en manteau trempé demande une chambre. Il garde une main dans sa poche.", accepted: "L'homme entre. Il semble épuisé, mais reste silencieux.", refused: "L'homme repart sous la pluie. Vous ignorez s'il était dangereux." },
      { name: "La femme blessée", text: "Une femme blessée frappe à la porte. Elle dit avoir perdu son frère sur la route.", accepted: "Vous lui donnez une chambre et utilisez une ration.", refused: "La femme disparaît dans la nuit. Son sort est incertain." },
      { name: "Le routier", text: "Un routier affirme avoir de l'essence et propose un échange contre un abri.", accepted: "Le routier entre. Il promet de vous aider demain.", refused: "Le routier repart avec son camion." }
    ];
  }

  start() {
    this.s.people = 0;
    this.s.food = 6;
    this.s.day = 1;
    this.s.visitorIndex = 0;
    this.s.history = [{ message: "SYSTÈME INITIALISÉ — PREMIER VISITEUR EN ATTENTE." }];
  }

  decide(accept) {
    const visitor = this.visitors[this.s.visitorIndex % this.visitors.length];
    if (accept) {
      this.s.people += 1;
      this.s.food = Math.max(0, this.s.food - 1);
    }
    const message = accept ? visitor.accepted : visitor.refused;
    this.s.history.unshift({ message });
    this.s.visitorIndex += 1;
    if (this.s.visitorIndex % 3 === 0) this.s.day = Math.min(10, this.s.day + 1);
    return { accepted: accept, message };
  }
}