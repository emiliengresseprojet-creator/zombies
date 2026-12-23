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
{id:"alien_electrician",name:"Le Technicien",role:"Électricien",kind:"saboteur",humanChance:.15,room:"chambre-02",story:"Il propose de réparer l'antenne. Son boîtier radio émet une suite de chiffres inconnus."},
{id:"night_butcher",name:"Le Boucher de nuit",role:"Boucher",kind:"killer",humanChance:.12,room:"chambre-04",story:"Il propose de préparer à manger. Son tablier est étrangement propre malgré la pluie."},
{id:"assassin",name:"L'Homme au manteau",role:"Assassin",kind:"assassin",humanChance:.03,room:"chambre-06",story:"Il connaît votre nom et exige que vous ouvriez immédiatement."},
{id:"enchanter",name:"L'Enchanteur",role:"Enchanteur",kind:"enchanter",humanChance:.08,room:"chambre-05",story:"Sa voix calme vous pousse à abandonner. Il répète que tout serait plus simple si vous cessiez de lutter."},
{id:"food_thief",name:"Le Randonneur affamé",role:"Explorateur",kind:"thief",humanChance:.55,room:"chambre-01",story:"Il dit avoir perdu son sac. Ses yeux suivent les réserves derrière vous."},
{id:"poisoner",name:"Le Fournisseur",role:"Explorateur",kind:"spoiled_food",humanChance:.42,room:"chambre-03",story:"Il offre des conserves récupérées dans une cave. Les étiquettes ont été décollées."},
{id:"fake_healer",name:"La Guérisseuse",role:"Soigneuse",kind:"fake_healer",humanChance:.45,room:"chambre-05",story:"Elle promet des soins avec une méthode apprise dans un refuge."},
{id:"healer",name:"L'Infirmière",role:"Soigneuse",kind:"healer",humanChance:.92,room:"chambre-01",story:"Sa trousse est presque vide, mais ses gestes sont sûrs. Elle peut soigner deux fois."},
{id:"kind",name:"La Femme au manteau bleu",role:"Gentille",kind:"kind",humanChance:.98,room:"chambre-02",story:"Elle propose de surveiller le couloir et de partager sa couverture."},
{id:"butcher_helper",name:"Le Cuisinier",role:"Boucher",kind:"food_helper",humanChance:.96,room:"chambre-04",story:"Il a récupéré des provisions emballées. Il peut nourrir le motel pendant deux jours."},
{id:"injured_woman",name:"La Femme blessée",role:"Blessée",kind:"injured",humanChance:.9,room:"chambre-03",story:"Elle tient son flanc et laisse une trace sombre sur le seuil. Elle demande de l'aide."},
{id:"dog",name:"Le Chien",role:"Animal",kind:"dog",humanChance:1,room:"chambre-06",story:"Un chien trempé gratte la porte et grogne vers les chambres vides."},
{id:"cat",name:"Le Chat",role:"Animal",kind:"cat",humanChance:1,room:"chambre-05",story:"Un chat maigre se glisse sous la porte. Il refuse d'approcher certaines personnes."},
{id:"baker",name:"Le Boulanger",role:"Boulanger",kind:"baker",humanChance:.95,room:"chambre-01",story:"Il transporte un sac de farine humide et propose de faire durer les réserves."},
{id:"wrestler",name:"Le Catcheur",role:"Catcheur",kind:"guard",humanChance:.94,room:"chambre-02",story:"Il propose de monter la garde si vous lui donnez un endroit où dormir."},
{id:"footballer",name:"Le Footballeur",role:"Joueur de foot",kind:"scavenger",humanChance:.9,room:"chambre-03",story:"Il connaît les parkings du secteur et a trouvé du matériel utile."},
{id:"scout",name:"L'Explorateur",role:"Explorateur",kind:"scavenger",humanChance:.93,room:"chambre-04",story:"Il rapporte nourriture, soins et piles récupérés dans une pharmacie abandonnée."},
{id:"zombie",name:"Le Visiteur qui ne respire pas",role:"Zombie",kind:"zombie",humanChance:0,room:"chambre-06",story:"Il reste immobile sous la pluie. Sa voix semble venir de très loin."},
{id:"zombie_child",name:"La Petite Silhouette",role:"Zombie",kind:"zombie",humanChance:0,room:"chambre-05",story:"Une petite silhouette demande à entrer. D'autres formes bougent derrière elle."}
];

export const CLUES = [
  { id:"receipt", label:"Ticket de caisse", detail:"Une heure imprimée ne correspond pas à la version racontée. Le ticket peut aussi avoir été récupéré.", unlockDay:1 },
  { id:"mud", label:"Boue séchée", detail:"La terre contient des aiguilles de pin et du gravier rouge, absents autour du motel.", unlockDay:2 },
  { id:"radio", label:"Fréquence radio", detail:"Un grésillement revient par séquences de neuf impulsions. Quelqu’un semble répondre.", unlockDay:3 },
  { id:"map", label:"Plan annoté", detail:"Un trajet a été corrigé au crayon. L’encre sous la rature est encore humide.", unlockDay:4 }
];