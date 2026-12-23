export const CHARACTER_ROSTER = [
  { id: "butcher", name: "Le Boucher", role: "Boucher", portrait: "../../boucher.jpg", bio: "Il connaît la viande, les réserves et les gestes qui sauvent.", skill: "À chaque nuit terminée, il peut récupérer une ration supplémentaire.", trait: "mains" },
  { id: "explorer", name: "L'Explorateur", role: "Explorateur", portrait: "../../explorateur.jpg", bio: "Il connaît les routes autour du motel et repère les mouvements dehors.", skill: "Ses observations nocturnes donnent un indice supplémentaire.", trait: "yeux" },
  { id: "electrician", name: "L'Électricien", role: "Électricien", portrait: "../../electricien.jpg", bio: "Il maintient le générateur et les caméras en état.", skill: "Il économise une unité d'énergie lors de la première inspection du jour.", trait: "aisselles" },
  { id: "explorer_alt", name: "L'Éclaireur", role: "Éclaireur", portrait: "../../explorateur1.jpg", bio: "Il a passé plusieurs nuits dehors. Il sait lire les traces.", skill: "Il augmente les chances de repérer un visiteur à la fenêtre.", trait: "dents" }
];

export const VISITOR_POOL = [
  { id: "traveler", name: "Le Voyageur", story: "Il dit avoir marché depuis la station-service. Il cherche seulement un endroit sec.", humanChance: 0.55 },
  { id: "nurse", name: "L'Infirmière", story: "Elle affirme avoir soigné des blessés dans un refuge qui n'existe plus.", humanChance: 0.62 },
  { id: "driver", name: "Le Routier", story: "Il propose des pièces détachées contre une chambre pour la nuit.", humanChance: 0.48 },
  { id: "woman", name: "La Femme au sac", story: "Elle ne répond pas tout de suite. Elle serre son sac contre elle.", humanChance: 0.52 },
  { id: "student", name: "L'Étudiant", story: "Il cherche son frère et prétend connaître un passage vers la ville.", humanChance: 0.58 },
  { id: "stranger", name: "L'Homme pâle", story: "Il demande si vous êtes seul. Il sourit sans quitter la porte des yeux.", humanChance: 0.28 }
];

export const CLUES = [
  { id: "teeth", label: "Dents", detail: "Des dents anormalement parfaites peuvent être un signe.", unlockDay: 1 },
  { id: "nails", label: "Ongles", detail: "De la terre incrustée sous les ongles peut trahir une sortie du sol.", unlockDay: 2 },
  { id: "eyes", label: "Yeux", detail: "Des yeux rouges ou irrités sont un indice inquiétant.", unlockDay: 3 },
  { id: "armpits", label: "Aisselles", detail: "Une absence anormale de pilosité peut signaler une anomalie.", unlockDay: 4 }
];