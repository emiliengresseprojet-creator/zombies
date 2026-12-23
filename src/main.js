import { Game } from "./systems/game.js";
import { CHARACTER_ROSTER, CLUES } from "./data/characters.js";
import { NightHall } from "./ui/night-hall.js";

const game = new Game();
const $ = id => document.getElementById(id);
let selectedId = null;
let toastTimer = null;
let nightHall;

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("active", s.id === id));
}
function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("visible"), 3200);
}
function openVisitor() {
  if (game.state.phase !== "night") {
    toast("La porte est verrouillée pendant la journée. Les visiteurs ne frappent qu'à la nuit tombée.");
    nightHall?.showMessage("La porte d'entrée est verrouillée. Attendez la nuit pour accueillir les visiteurs.");
    return;
  }
  const visitor = game.getCurrentVisitor();
  if (!visitor) { const message = "Il n'y a plus personne à la porte cette nuit. Vous pouvez attendre l'aube."; toast(message); nightHall?.showMessage(message); return; }
  $("visitor-panel").classList.remove("hidden");
  $("visitor-name").textContent = visitor.name;
  $("visitor-story").textContent = (visitor.story || visitor.bio) + (visitor.roomId ? "\n\nCHAMBRE ATTRIBUÉE : " + visitor.roomId.toUpperCase() : "");
  $("visitor-portrait").src = visitor.portrait || "";
  $("visitor-portrait").style.display = visitor.portrait ? "block" : "none";
}
function startGame() {
  $("ending").classList.add("hidden");
  game.start();
  selectedId = null;
  showScreen("game");
  render();
  $("intro-overlay").classList.remove("hidden");
}
function render() {
  const s = game.state;
  $("day-label").textContent = String(Math.min(s.day,10)).padStart(2,"0") + " / 10";
  $("phase-label").textContent = s.phase === "day" ? "JOUR — INSPECTION" : "NUIT — ACCUEIL";
  $("energy").textContent = s.energy + " / " + s.maxEnergy;
  $("food").textContent = s.food;
  $("medicine").textContent = s.medicine;
  $("power").textContent = s.power;
  $("survivor-count").textContent = s.survivors.length;
  const deathReport = $("death-report");
  const deathList = $("death-list");
  deathReport.classList.toggle("hidden", s.deaths.length === 0);
  $("death-count-label").textContent = s.deaths.length + (s.deaths.length === 1 ? " MORT" : " MORTS");
  deathList.innerHTML = "";
  s.deaths.forEach(death => {
    const item = document.createElement("p");
    item.className = "death-entry";
    const place = death.roomId ? " · " + death.roomId.toUpperCase() : "";
    item.textContent = "JOUR " + death.day + " — " + death.name + place + " — " + death.cause;
    deathList.append(item);
  });
  $("log").innerHTML = s.log.map(line => "<p></p>").join("");
  [...$("log").children].forEach((el,i) => el.textContent = s.log[i]);
  $("clue-list").innerHTML = "";
  game.getClues().forEach(clue => {
    const li = document.createElement("div");
    li.className = "clue";
    li.innerHTML = "<b></b><small></small>";
    li.querySelector("b").textContent = clue.label;
    li.querySelector("small").textContent = clue.detail;
    $("clue-list").append(li);
  });
  $("people-list").innerHTML = "";
  if (s.survivors.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted empty-register";
    empty.textContent = s.phase === "day" ? "Aucun résident pour le moment. Les premiers visiteurs arriveront à la nuit tombée." : "Aucun résident dans le motel. Le registre est vide.";
    $("people-list").append(empty);
  }
  s.survivors.forEach(person => {
    const card = document.createElement("button");
    card.className = "person-card" + (selectedId === person.id ? " selected" : "");
    const portrait = document.createElement("img");
    portrait.src = person.portrait ? person.portrait.replace("../../","") : "";
    portrait.alt = "";
    portrait.onerror = () => { portrait.style.display = "none"; };
    const copy = document.createElement("span");
    const name = document.createElement("b");
    name.textContent = person.name;
    const role = document.createElement("small");
    role.textContent = "RÉSIDENT";
    copy.append(name,role);
    card.append(portrait,copy);
    card.onclick = () => { selectedId = person.id; render(); };
    $("people-list").append(card);
  });
  const selected = s.survivors.find(p => p.id === selectedId);
  $("selected-name").textContent = selected ? selected.name : "AUCUN SURVIVANT SÉLECTIONNÉ";
  $("selected-bio").textContent = selected ? selected.bio : "Sélectionnez une personne pour agir.";
  $("profile-portrait").src = selected ? selected.portrait : "";
  $("profile-portrait").style.display = selected && selected.portrait ? "block" : "none";
  $("profile-story").textContent = selected ? (selected.story || selected.bio) : "Aucune histoire disponible.";
  $("profile-dialogue").textContent = selected?.lastDialogue || "Aucun échange enregistré.";
  $("profile-assessment").textContent = selected ? selected.assessment : "Aucun examen effectué.";
  $("profile-assessment").className = "assessment " + (selected && selected.assessment.startsWith("SUSPECT") ? "suspicious" : selected && selected.assessment.startsWith("RIEN") ? "clear" : "unknown");
  $("inspection-actions").innerHTML = "";
  if (selected && s.phase === "day") {
    game.getClues().forEach(clue => {
      const btn = document.createElement("button");
      btn.className = "small-action";
      btn.textContent = (selected.checked.includes(clue.id) ? "✓ " : "EXAMINER : ") + clue.label;
      btn.disabled = selected.checked.includes(clue.id) || s.energy <= 0;
      btn.onclick = () => { const r = game.inspect(selected.id,clue.id); toast(r.message); render(); };
      $("inspection-actions").append(btn);
    });
    const talk = document.createElement("button");
    talk.className = "small-action";
    talk.textContent = "INTERROGER — 1 ÉNERGIE";
    talk.disabled = s.energy <= 0;
    talk.onclick = () => { const r=game.talk(selected.id); toast(r.message); render(); };
    $("inspection-actions").append(talk);
    const quarantine = document.createElement("button");
    quarantine.className = "small-action danger";
    quarantine.textContent = "EXPULSER DU MOTEL";
    quarantine.onclick = () => { const r=game.removePerson(selected.id); selectedId=null; toast(r.message); render(); };
    $("inspection-actions").append(quarantine);
  }
  $("day-controls").classList.toggle("hidden",s.phase !== "day");
  $("night-controls").classList.toggle("hidden",s.phase !== "night");
  $("night-exploration").classList.toggle("hidden",s.gameOver);
  $("day-layout").classList.toggle("hidden",s.phase !== "day");
  document.body.classList.toggle("night-mode", s.phase === "night" && !s.gameOver);
  nightHall?.setActive(!s.gameOver);
  nightHall?.setCompanions(s.survivors.filter(p => p.nightRole === "dog" || p.nightRole === "cat"));
  nightHall?.setNight(s.phase === "night");
  if (s.phase === "night") {
    const v = game.getCurrentVisitor();
    $("outside-report").textContent = s.outsideReport;
    $("accept-visitor").disabled = !v;
    $("refuse-visitor").disabled = !v;
    $("finish-night").disabled = !!v;
    $("visitor-status").textContent = v ? (s.visitorQueue.length + (s.visitorQueue.length === 1 ? " VISITEUR RESTANT À ACCUEILLIR" : " VISITEURS RESTANTS À ACCUEILLIR")) : "PLUS PERSONNE À LA PORTE — LA NUIT EST CALME POUR LE MOMENT.";
    $("finish-night").textContent = v ? "RÉPONDEZ À LA PORTE POUR CONTINUER" : "TERMINER LA NUIT — 06:00";
    $("finish-night").disabled = !!v || s.gameOver;
  }
  if (s.gameOver) {
    $("ending").classList.remove("hidden");
    const rescued = s.survivors.length;
    $("ending-title").textContent = s.outcome === "win" ? (rescued >= 3 ? "ILS ONT ENTENDU NOS SIGNAUX" : "L'AUBE, ENFIN") : "LE MOTEL EST TOMBÉ";
    $("ending-copy").textContent = s.outcome === "win"
      ? "Après dix jours, les secours atteignent enfin le secteur 09. Vous quittez le motel avec " + rescued + " survivant(s). Mais personne ne saura jamais combien de ceux qui ont frappé à la porte étaient réellement humains."
      : "Le silence a gagné le motel. Il ne reste personne pour répondre aux secours — s'ils viennent un jour.";
    $("ending-stats").textContent = "BILAN — " + rescued + " survivant(s) présent(s) · " + s.accepted + " visiteur(s) accueilli(s) · " + s.refused + " refus · " + s.expelled + " expulsion(s) · " + s.disappearances + " disparition(s) · " + s.deaths.length + " décès enregistrés.";
    $("ending-epilogue").textContent = s.outcome === "win"
      ? (s.food > 0 ? "Dernier relevé : " + s.food + " ration(s) restante(s). " : "Les réserves sont épuisées. ") + (s.power > 0 ? "Le générateur tient encore." : "Le motel est plongé dans le noir.")
      : "Le registre est fermé. FIN DU RAPPORT.";
  }
}
$("start").onclick = startGame;
$("intro-continue").onclick = () => { $("intro-overlay").classList.add("hidden"); toast("08:00 — Le motel est vide. La première journée commence."); };
$("sleep").onclick = () => { const r=game.sleep(); if(r.ok) toast(r.visitorCount ? "20:00 — La nuit tombe. " + r.visitorCount + (r.visitorCount === 1 ? " visiteur attend à la porte." : " visiteurs attendent à la porte.") : "20:00 — La nuit tombe. Aucun visiteur ne se présente."); else toast(r.message); render(); };
$("accept-visitor").onclick = () => { const r=game.answerVisitor(true); $("visitor-panel").classList.add("hidden"); toast(r.ok ? r.message + (r.remaining ? " D'autres coups retentissent bientôt." : " Il n'y a plus personne à la porte.") : r.message); render(); };
$("refuse-visitor").onclick = () => { const r=game.answerVisitor(false); $("visitor-panel").classList.add("hidden"); toast(r.ok ? r.message + (r.remaining ? " D'autres coups retentissent bientôt." : " Il n'y a plus personne à la porte.") : r.message); render(); };
$("finish-night").onclick = () => { const r=game.finishNight(); toast(r.ok ? (game.state.gameOver ? "06:00 — " + (r.message || "La partie est terminée.") : "06:00 — Le jour se lève. Une nouvelle journée commence.") : r.message); render(); };
$("restart").onclick = startGame;
$("menu").onclick = () => { nightHall?.setActive(false); showScreen("title"); };
nightHall = new NightHall($("hall-canvas"), {
  onDoor: () => {
    if (game.state.phase !== "night") {
      const message = "La porte reste verrouillée pendant la journée. Les visiteurs ne frappent qu'à la nuit tombée.";
      nightHall?.showMessage(message);
      toast(message);
      return;
    }
    openVisitor();
  },
  onWindow: () => { const r=game.observeWindow(); nightHall?.showMessage(r.message); toast(r.message); },
  onHint: message => { nightHall?.showMessage(message); toast(message); },
  onDesk: () => { if (game.state.phase === "night") { openVisitor(); return; } toast("L’accueil ouvre uniquement la nuit. Le jour, sélectionnez un résident dans le registre en bas pour l’interroger."); },
  onRoom: room => toast("La porte de " + room.name + " est fermée. Il faudra trouver la clé.")
});
showScreen("title");
$("radio").onclick = () => toast(game.state.phase === "day" ? "RADIO : " + (game.getClues().at(-1)?.detail || "Parasites. Aucun signal stable.") : "La radio grésille dans le noir.");
$("tv").onclick = () => toast("TÉLÉVISION : « Restez à l'intérieur. N'ouvrez à personne après le coucher du soleil. »");
$("window-action").onclick = () => { const r=game.observeWindow(); toast(r.message); };
showScreen("title");