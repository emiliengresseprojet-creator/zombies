export const CHARACTER_ROSTER = [
  {
    id:"butcher", name:"Le Boucher", role:"Boucher", portrait:"boucher.jpg",
    bio:"Ancien propriétaire d'une boucherie sur la nationale. Il a rejoint le motel avec son tablier roulé dans un sac plastique.",
    stories:[
      "« Ma boutique était à trois kilomètres d'ici. Le premier jour, les gens sont venus chercher de la viande. Le lendemain, ils ne demandaient plus de viande. Ils voulaient entrer dans l'arrière-boutique. J'ai fermé les rideaux et je suis parti avec ce que je pouvais porter. Je sais découper, conserver et rationner. Je ne prétends pas être un héros. Je veux juste que personne ne meure de faim. »",
      "« J'ai tenu un petit abattoir avant d'ouvrir ma boutique. Quand les routes ont été coupées, j'ai essayé d'aider les voisins. Ils sont revenus en groupe, la nuit. J'ai reconnu leurs voix, mais pas leurs visages. Depuis, je ne dors presque plus. Si vous avez besoin de quelqu'un pour gérer les réserves, je peux le faire. Ne me demandez pas ce qui s'est passé dans la chambre froide. »",
      "« J'ai trouvé un camion frigorifique abandonné près du pont. Il était encore branché, mais quelque chose cognait de l'intérieur. J'ai pris les caisses qui étaient dehors et j'ai couru. Je sais que vous allez me demander pourquoi mes mains tremblent. C'est le froid. Ou le manque de sommeil. Choisissez l'explication qui vous arrange. »"
    ],
    skill:"À chaque nuit terminée, il peut récupérer une ration supplémentaire.", trait:"boucherie"
  },
  {
    id:"explorer", name:"L'Explorateur", role:"Explorateur", portrait:"explorateur.jpg",
    bio:"Cartographe amateur et habitué des chemins forestiers. Il connaît les pistes qui contournent la route principale.",
    stories:[
      "« Je faisais des relevés pour une association de randonnée. J'ai vu les premiers barrages avant les annonces à la radio. Les routes officielles étaient déjà condamnées, alors j'ai suivi les sentiers. J'ai dormi dans des granges, des voitures, une station météo. Je peux vous montrer où trouver de l'eau, mais je vous déconseille de sortir après le coucher du soleil. »",
      "« J'étais parti photographier les anciennes bornes kilométriques. Quand le réseau est tombé, j'ai continué à pied. Au troisième soir, j'ai aperçu des gens immobiles au bord d'un champ. Ils ne bougeaient pas, même quand je les éclairais. J'ai perdu mon sac en courant. J'ai encore la carte dans ma veste. Elle est tachée, mais lisible. »",
      "« Mon frère conduisait le convoi qui devait évacuer le village. Je l'ai attendu au point de rendez-vous jusqu'à l'aube. Personne n'est venu. J'ai pris les chemins de traverse pour arriver ici. Je connais les environs mieux que les militaires, mais je ne sais pas si mon frère est encore vivant. Si vous entendez un moteur diesel, prévenez-moi. »"
    ],
    skill:"Ses observations nocturnes donnent un indice supplémentaire.", trait:"cartographie"
  },
  {
    id:"electrician", name:"L'Électricien", role:"Électricien", portrait:"electricien.jpg",
    bio:"Technicien de maintenance. Il a déjà ouvert le tableau électrique du motel et connaît le générateur.",
    stories:[
      "« J'entretenais les enseignes lumineuses et les groupes électrogènes des commerces du secteur. Le motel m'a appelé pour une panne, juste avant que tout s'écroule. Je suis resté parce que le générateur fonctionnait encore. Tant qu'il y aura du carburant, je peux maintenir les lumières et les caméras. Mais ne surchargez pas le circuit. »",
      "« J'étais de garde à l'hôpital quand les coupures ont commencé. Les groupes de secours ont tenu vingt minutes. Après, les couloirs étaient noirs et les alarmes ne s'arrêtaient plus. J'ai quitté le bâtiment par la chaufferie. Je n'ai pas pu emmener tout le monde. Ici, au moins, je peux réparer quelque chose. »",
      "« Mon père m'a appris à réparer les radios avant même que je sache conduire. J'ai bricolé un récepteur avec des pièces récupérées dans une voiture. J'ai entendu une voix qui répétait le numéro neuf, encore et encore. Peut-être un message automatique. Peut-être quelqu'un qui sait que ce motel existe. Je n'ai pas réussi à retrouver la fréquence. »"
    ],
    skill:"Il économise une unité d'énergie lors de la première inspection du jour.", trait:"radio"
  },
  {
    id:"explorer_alt", name:"L'Éclaireur", role:"Éclaireur", portrait:"explorateur1.jpg",
    bio:"Il a passé plusieurs nuits dehors et affirme savoir lire les traces laissées autour des bâtiments.",
    stories:[
      "« J'ai travaillé comme garde forestier saisonnier. Je sais reconnaître une trace fraîche, un animal affolé et un passage utilisé plusieurs fois. Depuis le début, je vois des empreintes qui s'arrêtent au milieu des chemins. Pas de retour, pas de lutte. Juste des pas qui s'interrompent. Je préfère rester près des fenêtres. »",
      "« J'étais livreur de nuit. Je connaissais toutes les petites routes entre les villages. Une nuit, j'ai vu une femme marcher au milieu de la chaussée. J'ai freiné. Elle n'avait pas de chaussures et ne regardait pas les phares. Quand j'ai relevé la tête, elle était contre ma vitre. Je n'ai plus repris le volant depuis. »",
      "« J'ai survécu trois semaines dans un relais routier. Je sortais uniquement quand il pleuvait, parce que les bruits se perdaient dans l'eau. J'ai appris à compter les silhouettes derrière les grillages. Il y en avait toujours une de plus au retour. Je ne sais pas pourquoi elles suivent les bâtiments éclairés. »"
    ],
    skill:"Il augmente les chances de repérer un visiteur à la fenêtre.", trait:"traces"
  }
];

export const VISITOR_POOL = [
  { id:"traveler", name:"Le Voyageur", story:"Il dit avoir marché depuis la station-service. Il cherche seulement un endroit sec.", humanChance:.55 },
  { id:"nurse", name:"L'Infirmière", story:"Elle affirme avoir soigné des blessés dans un refuge qui n'existe plus.", humanChance:.62 },
  { id:"driver", name:"Le Routier", story:"Il propose des pièces détachées contre une chambre pour la nuit.", humanChance:.48 },
  { id:"woman", name:"La Femme au sac", story:"Elle ne répond pas tout de suite. Elle serre son sac contre elle.", humanChance:.52 },
  { id:"student", name:"L'Étudiant", story:"Il cherche son frère et prétend connaître un passage vers la ville.", humanChance:.58 },
  { id:"stranger", name:"L'Homme pâle", story:"Il demande si vous êtes seul. Il sourit sans quitter la porte des yeux.", humanChance:.28 }
];

export const CLUES = [
  { id:"receipt", label:"Ticket de caisse", detail:"Une heure imprimée ne correspond pas à la version racontée. Le ticket peut aussi avoir été récupéré.", unlockDay:1 },
  { id:"mud", label:"Boue séchée", detail:"La terre contient des aiguilles de pin et du gravier rouge, absents autour du motel.", unlockDay:2 },
  { id:"radio", label:"Fréquence radio", detail:"Un grésillement revient par séquences de neuf impulsions. Quelqu’un semble répondre.", unlockDay:3 },
  { id:"map", label:"Plan annoté", detail:"Un trajet a été corrigé au crayon. L’encre sous la rature est encore humide.", unlockDay:4 }
];