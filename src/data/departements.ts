export interface DepartementData {
  slug: string;
  nom: string;
  nomComplet: string;
  code: string;
  villeChef: string;
  codeInseeChef: string;
  region: string;
  population: number;
  tauxCommunalMin: number;
  tauxCommunalMax: number;
  tauxExemple: number;
  tauxTEOMExemple: number;
  descriptionLocale: string;
  contexteFiscal: string;
  exemplePrix: number;
  exempleSurface: number;
  faqLocale: { question: string; answer: string }[];
}

export const DEPARTEMENTS: DepartementData[] = [
  {
    slug: "paris",
    nom: "Paris",
    nomComplet: "Paris (75)",
    code: "75",
    villeChef: "Paris",
    codeInseeChef: "75056",
    region: "Île-de-France",
    population: 2161000,
    tauxCommunalMin: 13.5,
    tauxCommunalMax: 13.5,
    tauxExemple: 13.5,
    tauxTEOMExemple: 7.0,
    descriptionLocale: "Paris applique l'un des taux de taxe foncière les plus bas de France (~13,5%), mais les valeurs locatives cadastrales élevées compensent cette faiblesse de taux.",
    contexteFiscal: "À Paris, la taxe foncière reste modérée en taux mais les bases cadastrales (VLC) établies en 1970 reflètent des loyers de référence élevés pour les quartiers centraux. Une erreur cadastrale peut représenter plusieurs centaines d'euros par an compte tenu des prix immobiliers locaux.",
    exemplePrix: 650000,
    exempleSurface: 55,
    faqLocale: [
      {
        question: "Le taux de taxe foncière est-il le même dans tous les arrondissements de Paris ?",
        answer: "Oui. Paris étant une commune unique, le taux communal est uniforme sur l'ensemble des arrondissements (~13,5%). En revanche, les valeurs locatives cadastrales (VLC) varient selon les quartiers, reflétant les différences de loyers en 1970."
      },
      {
        question: "La taxe foncière à Paris est-elle faible ?",
        answer: "Le taux communal parisien (~13,5%) est parmi les plus bas de France. Cependant, les bases cadastrales parisiennes sont élevées. Une erreur de catégorie cadastrale ou de surface pondérée peut tout de même générer une surtaxe significative."
      },
      {
        question: "Paris a-t-il augmenté sa taxe foncière récemment ?",
        answer: "En 2023, la Ville de Paris a voté une forte hausse de son taux de taxe foncière (+52%), ramenant le taux à environ 13,5% après des décennies à ~5%. Cette hausse s'est ajoutée à la revalorisation nationale des bases (+7,1% en 2023)."
      }
    ]
  },
  {
    slug: "rhone",
    nom: "Rhône",
    nomComplet: "Rhône (69)",
    code: "69",
    villeChef: "Lyon",
    codeInseeChef: "69123",
    region: "Auvergne-Rhône-Alpes",
    population: 1870000,
    tauxCommunalMin: 20,
    tauxCommunalMax: 55,
    tauxExemple: 36.5,
    tauxTEOMExemple: 8.5,
    descriptionLocale: "Le Rhône présente une forte disparité de taux entre Lyon (taux modéré ~36%) et les communes périphériques ou rurales qui peuvent dépasser 50%.",
    contexteFiscal: "Dans la métropole de Lyon, le taux global (commune + métropole) atteint environ 36 à 40%. Des communes comme Vénissieux, Vaulx-en-Velin ou Saint-Priest appliquent des taux plus élevés. Les bases cadastrales lyonnaises datent de 1970 et présentent fréquemment des erreurs de catégorie.",
    exemplePrix: 280000,
    exempleSurface: 65,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Lyon ?",
        answer: "À Lyon, le taux global de taxe foncière (commune + Métropole de Lyon) est d'environ 36 à 40% selon les arrondissements. Il s'y ajoute la TEOM (environ 8-10%) et la GEMAPI."
      },
      {
        question: "Les taux varient-ils selon les communes du Rhône ?",
        answer: "Oui, significativement. Les communes rurales du Rhône peuvent avoir des taux communaux supérieurs à 50%, tandis que Lyon (commune dense avec forte assiette fiscale) applique un taux plus bas. Chaque commune vote son propre taux annuellement."
      },
      {
        question: "Comment contester ma taxe foncière dans le Rhône ?",
        answer: "Même procédure nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) de votre arrondissement fiscal, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre simulateur automatise le calcul et la génération du dossier."
      }
    ]
  },
  {
    slug: "bouches-du-rhone",
    nom: "Bouches-du-Rhône",
    nomComplet: "Bouches-du-Rhône (13)",
    code: "13",
    villeChef: "Marseille",
    codeInseeChef: "13055",
    region: "Provence-Alpes-Côte d'Azur",
    population: 2058000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 60,
    tauxExemple: 42.0,
    tauxTEOMExemple: 12.0,
    descriptionLocale: "Marseille applique l'un des taux de taxe foncière les plus élevés des grandes villes françaises, combiné à une forte TEOM. Le département présente d'importants écarts entre littoral et arrière-pays.",
    contexteFiscal: "À Marseille, le taux global dépasse souvent 45% (commune + métropole Aix-Marseille + TEOM). Le département des Bouches-du-Rhône est l'un de ceux où le potentiel d'économies via la contestation cadastrale est le plus élevé, en raison de bases de 1970 parfois très surévaluées pour les biens en périphérie.",
    exemplePrix: 200000,
    exempleSurface: 70,
    faqLocale: [
      {
        question: "La taxe foncière est-elle élevée à Marseille ?",
        answer: "Oui, Marseille est parmi les villes françaises à taux élevé. Le taux global (commune + métropole + TEOM) dépasse souvent 55%. À cela s'ajoute la revalorisation annuelle des bases. Marseille est l'une des villes où la contestation cadastrale génère les économies les plus significatives."
      },
      {
        question: "Puis-je contester ma taxe foncière à Marseille ?",
        answer: "Oui, la procédure est identique sur tout le territoire national. Vous avez jusqu'au 31 décembre N+1 pour déposer une réclamation contentieuse auprès du SIP dont dépend votre bien. Notre simulateur détecte automatiquement les erreurs cadastrales fréquentes dans les Bouches-du-Rhône."
      },
      {
        question: "Quelle est la TEOM à Marseille ?",
        answer: "La TEOM (Taxe d'Enlèvement des Ordures Ménagères) dans la métropole d'Aix-Marseille-Provence est d'environ 10 à 13%. Elle est calculée sur la même base VLC que la taxe foncière et peut également être contestée si la base est erronée."
      }
    ]
  },
  {
    slug: "haute-garonne",
    nom: "Haute-Garonne",
    nomComplet: "Haute-Garonne (31)",
    code: "31",
    villeChef: "Toulouse",
    codeInseeChef: "31555",
    region: "Occitanie",
    population: 1400000,
    tauxCommunalMin: 22,
    tauxCommunalMax: 50,
    tauxExemple: 38.0,
    tauxTEOMExemple: 9.5,
    descriptionLocale: "Toulouse et la Haute-Garonne ont connu des hausses importantes de la taxe foncière ces dernières années, liées à la croissance démographique et aux investissements d'infrastructures.",
    contexteFiscal: "À Toulouse, le taux global est d'environ 38 à 42% (commune + Toulouse Métropole). La forte croissance de la ville a conduit à plusieurs révisions de taux à la hausse. Les bases cadastrales de 1970 restent la principale source d'erreurs à corriger.",
    exemplePrix: 250000,
    exempleSurface: 75,
    faqLocale: [
      {
        question: "La taxe foncière augmente-t-elle à Toulouse ?",
        answer: "Oui, comme dans la plupart des grandes métropoles françaises, la taxe foncière à Toulouse a augmenté régulièrement. La revalorisation nationale des bases (+3,9% en 2025) s'ajoute aux hausses de taux votées localement. La contestation de la base cadastrale reste la seule voie pour réduire sa facture."
      },
      {
        question: "Quel est le taux de taxe foncière à Toulouse ?",
        answer: "Le taux global à Toulouse (commune + Toulouse Métropole) est d'environ 38 à 42% selon les années. La TEOM s'ajoute à ce taux, représentant environ 9 à 10% supplémentaires sur la même base VLC."
      },
      {
        question: "Comment trouver le SIP compétent pour ma propriété en Haute-Garonne ?",
        answer: "Le SIP compétent dépend de la localisation de votre bien (et non de votre domicile). Pour Toulouse, plusieurs SIP coexistent selon les quartiers. Notre plateforme identifie automatiquement le SIP compétent et adresse la réclamation au bon service."
      }
    ]
  },
  {
    slug: "gironde",
    nom: "Gironde",
    nomComplet: "Gironde (33)",
    code: "33",
    villeChef: "Bordeaux",
    codeInseeChef: "33063",
    region: "Nouvelle-Aquitaine",
    population: 1620000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 50,
    tauxExemple: 35.5,
    tauxTEOMExemple: 10.0,
    descriptionLocale: "Bordeaux applique un taux communal modéré par rapport aux autres métropoles, mais la forte valorisation immobilière des années 2010 a amplifié l'impact des erreurs cadastrales de 1970.",
    contexteFiscal: "Dans la Gironde, le taux global (commune + Bordeaux Métropole) varie de 30 à 42%. Les zones viticoles du Médoc et du Saint-Émilionais présentent des configurations cadastrales particulières. Les bases de 1970 reflètent parfois des états antérieurs à de nombreuses rénovations.",
    exemplePrix: 280000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Bordeaux ?",
        answer: "Le taux global à Bordeaux (commune + Bordeaux Métropole) est d'environ 34 à 38%. La TEOM s'ajoute (environ 10%). Ce taux est légèrement inférieur à celui de Lyon ou Marseille, mais les valeurs immobilières bordelaises élevées amplifient l'impact des erreurs cadastrales."
      },
      {
        question: "Peut-on contester la taxe foncière d'une résidence secondaire en Gironde ?",
        answer: "Oui. La contestation porte sur la base cadastrale, indépendamment de l'usage du bien (résidence principale ou secondaire). La procédure est identique. En revanche, la taxe d'habitation sur résidence secondaire est un impôt distinct, soumis à ses propres règles de contestation."
      },
      {
        question: "Ma maison bordelaise a été rénovée — cela change-t-il ma taxe foncière ?",
        answer: "Non, sauf si les travaux ont ajouté de la surface ou des équipements non déclarés. La base cadastrale (VLC) est basée sur l'état du bien en 1970. Une rénovation récente ne doit pas modifier votre taxe foncière à la hausse. En revanche, si les données de 1970 surévaluaient déjà votre bien, vous pouvez contester."
      }
    ]
  },
  {
    slug: "loire-atlantique",
    nom: "Loire-Atlantique",
    nomComplet: "Loire-Atlantique (44)",
    code: "44",
    villeChef: "Nantes",
    codeInseeChef: "44109",
    region: "Pays de la Loire",
    population: 1430000,
    tauxCommunalMin: 20,
    tauxCommunalMax: 52,
    tauxExemple: 37.0,
    tauxTEOMExemple: 9.0,
    descriptionLocale: "Nantes Métropole applique un taux global modéré, mais la forte croissance démographique de la métropole nantaise a entraîné des hausses de taux régulières ces dernières années.",
    contexteFiscal: "Le taux global à Nantes (commune + Nantes Métropole) est d'environ 36 à 40%. Les communes périphériques comme Saint-Nazaire, La Baule ou Saint-Herblain ont des taux variables. La Loire-Atlantique est un département où les biens côtiers ont des profils cadastraux parfois atypiques.",
    exemplePrix: 220000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Nantes ?",
        answer: "Le taux global à Nantes (commune + Nantes Métropole) est d'environ 36 à 40%. La TEOM est d'environ 9 à 10%. Nantes a connu plusieurs hausses de taux depuis la suppression de la taxe d'habitation sur les résidences principales."
      },
      {
        question: "La contestation cadastrale est-elle possible pour une maison en Loire-Atlantique ?",
        answer: "Oui, pour tout bien soumis à la TFPB. La procédure est nationale et identique dans tous les départements. Vous avez jusqu'au 31 décembre N+1 pour contester. Notre simulateur analyse les données cadastrales spécifiques à votre commune en Loire-Atlantique."
      },
      {
        question: "Les taux de taxe foncière varient-ils beaucoup en Loire-Atlantique ?",
        answer: "Oui. Entre Nantes (taux modéré) et les communes rurales de Loire-Atlantique (jusqu'à 52%), les disparités sont significatives. Les communes côtières (La Baule, Saint-Brévin) ont leurs propres taux. Notre simulateur récupère le taux exact de votre commune via l'API DGFIP."
      }
    ]
  },
  {
    slug: "nord",
    nom: "Nord",
    nomComplet: "Nord (59)",
    code: "59",
    villeChef: "Lille",
    codeInseeChef: "59350",
    region: "Hauts-de-France",
    population: 2609000,
    tauxCommunalMin: 25,
    tauxCommunalMax: 65,
    tauxExemple: 44.0,
    tauxTEOMExemple: 13.0,
    descriptionLocale: "Le Nord est l'un des départements avec les taux de taxe foncière les plus élevés de France, notamment dans les communes ex-industrielles où les taux communaux dépassent souvent 50%.",
    contexteFiscal: "À Lille, le taux global (commune + MEL Métropole Européenne de Lille) dépasse 44%. Des communes comme Roubaix, Tourcoing ou Douai appliquent des taux encore supérieurs. Le Nord est aussi le département avec le plus grand nombre de biens en catégorie cadastrale élevée pour des logements qui ne correspondent plus à cette classification.",
    exemplePrix: 150000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Le Nord a-t-il des taux de taxe foncière parmi les plus élevés de France ?",
        answer: "Oui. Le Nord est un des départements avec les taux communaux les plus élevés, notamment dans les communes ex-industrielles (Roubaix, Tourcoing, Douai). À Lille, le taux global dépasse 44%. Ces taux élevés amplifient l'impact financier des erreurs cadastrales."
      },
      {
        question: "La contestation peut-elle m'économiser beaucoup dans le Nord ?",
        answer: "Potentiellement davantage que dans d'autres régions, justement parce que les taux sont élevés. Une erreur de catégorie cadastrale qui génère une surévaluation de VLC de 10% représente une surtaxe proportionnellement plus importante avec un taux global de 44% qu'avec un taux de 20%."
      },
      {
        question: "Quel est le taux de TEOM dans le Nord ?",
        answer: "La TEOM dans la Métropole Européenne de Lille est d'environ 12 à 14%. Dans les autres communes du Nord, elle varie entre 8 et 18%. C'est une des TEOM les plus élevées de France, ce qui renforce l'intérêt d'une correction de la base VLC."
      }
    ]
  },
  {
    slug: "alpes-maritimes",
    nom: "Alpes-Maritimes",
    nomComplet: "Alpes-Maritimes (06)",
    code: "06",
    villeChef: "Nice",
    codeInseeChef: "06088",
    region: "Provence-Alpes-Côte d'Azur",
    population: 1094000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 45,
    tauxExemple: 28.0,
    tauxTEOMExemple: 8.0,
    descriptionLocale: "Nice et les Alpes-Maritimes présentent des taux communaux modérés par rapport à d'autres grandes villes, mais des valeurs immobilières élevées qui amplifient les enjeux fiscaux cadastraux.",
    contexteFiscal: "Nice applique un taux global modéré (environ 26 à 30%). Les communes du littoral (Cannes, Antibes, Monaco limitrophe) ont leurs propres profils. Les résidences secondaires nombreuses dans ce département peuvent faire l'objet de la TH résidence secondaire en plus de la taxe foncière.",
    exemplePrix: 350000,
    exempleSurface: 60,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Nice ?",
        answer: "À Nice, le taux global (commune + Métropole Nice Côte d'Azur) est d'environ 26 à 30%. C'est un taux modéré par rapport aux grandes métropoles françaises. La TEOM est d'environ 7 à 9%."
      },
      {
        question: "Ma résidence secondaire sur la Côte d'Azur est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. Si votre bien est soumis à la majoration TH résidence secondaire, celle-ci est un impôt distinct contestable séparément."
      },
      {
        question: "La forte valorisation immobilière de la Côte d'Azur influence-t-elle la taxe foncière ?",
        answer: "Indirectement. La taxe foncière est basée sur la VLC de 1970, pas sur la valeur marchande actuelle. Un appartement valant 500 000 € aujourd'hui peut avoir une VLC de 1970 modeste si sa catégorie cadastrale reflète l'état modeste du bien à cette époque. L'inverse est aussi vrai : un bien surévalué en 1970 reste surtaxé indépendamment de sa valeur actuelle."
      }
    ]
  },
  {
    slug: "herault",
    nom: "Hérault",
    nomComplet: "Hérault (34)",
    code: "34",
    villeChef: "Montpellier",
    codeInseeChef: "34172",
    region: "Occitanie",
    population: 1190000,
    tauxCommunalMin: 20,
    tauxCommunalMax: 55,
    tauxExemple: 40.0,
    tauxTEOMExemple: 11.0,
    descriptionLocale: "Montpellier est l'une des métropoles françaises à taux de taxe foncière élevé, avec une forte croissance démographique ayant conduit à des hausses de taux répétées.",
    contexteFiscal: "À Montpellier, le taux global (commune + Montpellier Méditerranée Métropole) dépasse 40%. La ville a connu plusieurs augmentations de taux depuis 2010. Les bases cadastrales héritées de 1970 ne reflètent pas la transformation rapide de la métropole.",
    exemplePrix: 230000,
    exempleSurface: 70,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Montpellier ?",
        answer: "Le taux global à Montpellier (commune + métropole + TEOM) dépasse souvent 50%. Le taux communal seul est d'environ 35 à 40%. Montpellier est parmi les métropoles françaises les plus taxées, ce qui renforce l'enjeu financier d'une correction cadastrale."
      },
      {
        question: "La taxe foncière est-elle la même dans les communes périphériques de Montpellier ?",
        answer: "Non. Chaque commune vote son propre taux. Les communes périphériques de la métropole montpelliéraine (Castelnau-le-Lez, Clapiers, Lattes) peuvent avoir des taux très différents. Notre simulateur récupère le taux exact de votre commune."
      },
      {
        question: "Comment contester la taxe foncière à Montpellier ?",
        answer: "La procédure est nationale et identique : réclamation contentieuse au SIP de Montpellier avant le 31 décembre N+1. Notre plateforme automatise l'analyse des données cadastrales héraultaises et la constitution du dossier complet."
      }
    ]
  },
  {
    slug: "bas-rhin",
    nom: "Bas-Rhin",
    nomComplet: "Bas-Rhin (67)",
    code: "67",
    villeChef: "Strasbourg",
    codeInseeChef: "67482",
    region: "Grand Est",
    population: 1145000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 48,
    tauxExemple: 32.0,
    tauxTEOMExemple: 8.5,
    descriptionLocale: "Strasbourg et le Bas-Rhin présentent des taux modérés, avec des particularités liées au droit local alsacien-mosellan qui influe sur certaines configurations fiscales.",
    contexteFiscal: "À Strasbourg, le taux global (commune + Eurométropole de Strasbourg) est d'environ 30 à 35%. Le Bas-Rhin bénéficie historiquement d'une culture administrative rigoureuse qui se reflète dans la qualité des données cadastrales, mais les erreurs persistent notamment pour les biens rénovés ou atypiques.",
    exemplePrix: 220000,
    exempleSurface: 75,
    faqLocale: [
      {
        question: "Le droit local alsacien affecte-t-il la taxe foncière dans le Bas-Rhin ?",
        answer: "Non, la taxe foncière est régie par le Code Général des Impôts, qui s'applique de façon uniforme sur tout le territoire national, y compris en Alsace-Moselle. Le droit local alsacien-mosellan concerne d'autres domaines (registre foncier, cultes, assurances) mais pas la fiscalité locale."
      },
      {
        question: "Quel est le taux de taxe foncière à Strasbourg ?",
        answer: "Le taux global à Strasbourg (commune + Eurométropole de Strasbourg) est d'environ 30 à 35%. C'est un taux modéré par rapport aux grandes villes françaises. La TEOM est d'environ 8 à 9%."
      },
      {
        question: "Comment accéder aux données cadastrales de mon bien à Strasbourg ?",
        answer: "Les données cadastrales sont consultables auprès du Service des Impôts des Particuliers (SIP) de Strasbourg ou via le service de publicité foncière. Notre plateforme récupère automatiquement les données pertinentes via les APIs DGFIP pour effectuer le recalcul de votre VLC."
      }
    ]
  },
  {
    slug: "var",
    nom: "Var",
    nomComplet: "Var (83)",
    code: "83",
    villeChef: "Toulon",
    codeInseeChef: "83137",
    region: "Provence-Alpes-Côte d'Azur",
    population: 1085000,
    tauxCommunalMin: 20,
    tauxCommunalMax: 58,
    tauxExemple: 43.0,
    tauxTEOMExemple: 11.0,
    descriptionLocale: "Toulon et le Var cumulent des taux de taxe foncière élevés avec une pression foncière touristique et résidentielle forte. Le département compte de nombreuses résidences secondaires sur le littoral, soumises à des règles fiscales spécifiques.",
    contexteFiscal: "À Toulon, le taux global (commune + Métropole TPM) dépasse 43%. Les communes littorales du Var (Saint-Tropez, Fréjus, Hyères) appliquent des taux variables. Les bases cadastrales de 1970 reflètent rarement les transformations du littoral varois, générant fréquemment des erreurs exploitables.",
    exemplePrix: 280000,
    exempleSurface: 70,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Toulon ?",
        answer: "À Toulon, le taux global (commune + Métropole Toulon Provence Méditerranée) dépasse 43%. La TEOM est d'environ 10 à 12%. Ces taux font de Toulon l'une des grandes villes méditerranéennes les plus taxées, amplifiant l'impact financier des erreurs cadastrales."
      },
      {
        question: "Ma résidence secondaire dans le Var est-elle contestable ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, quelle que soit son affectation. Vous pouvez contester la base VLC de votre résidence secondaire varoise dans les mêmes conditions. La majoration de taxe d'habitation sur résidence secondaire est un impôt distinct, également contestable si la base est erronée."
      },
      {
        question: "Les communes littorales du Var ont-elles des taux différents ?",
        answer: "Oui, chaque commune vote son propre taux. Les communes touristiques (Saint-Tropez, Grimaud, Ramatuelle) ont des taux variables selon leur politique fiscale. Notre simulateur récupère le taux exact de votre commune via l'API DGFIP pour un calcul précis."
      }
    ]
  },
  {
    slug: "isere",
    nom: "Isère",
    nomComplet: "Isère (38)",
    code: "38",
    villeChef: "Grenoble",
    codeInseeChef: "38185",
    region: "Auvergne-Rhône-Alpes",
    population: 1270000,
    tauxCommunalMin: 22,
    tauxCommunalMax: 65,
    tauxExemple: 52.0,
    tauxTEOMExemple: 12.0,
    descriptionLocale: "Grenoble est l'une des villes françaises avec le taux de taxe foncière le plus élevé parmi les grandes métropoles. Le département présente de forts contrastes entre le bassin grenoblois et les communes alpines.",
    contexteFiscal: "À Grenoble, le taux global (commune + Grenoble-Alpes Métropole) dépasse 52%. La ville a subi des hausses répétées depuis 2010. Dans les communes alpines de l'Isère (Chartreuse, Belledonne, Vercors), les bases cadastrales de 1970 présentent souvent des anomalies liées à la transformation de l'habitat montagnard.",
    exemplePrix: 200000,
    exempleSurface: 72,
    faqLocale: [
      {
        question: "Grenoble a-t-elle l'un des taux de taxe foncière les plus élevés de France ?",
        answer: "Oui. Grenoble figure régulièrement dans le top 5 des grandes villes françaises par taux de taxe foncière, avec un taux global (commune + métropole + TEOM) dépassant 60%. Ce niveau élevé rend particulièrement rentable toute correction d'erreur cadastrale."
      },
      {
        question: "Quel est le taux de TEOM à Grenoble ?",
        answer: "La TEOM dans la Métropole Grenoble-Alpes Métropole est d'environ 11 à 13%. Elle est calculée sur la même base VLC que la taxe foncière. Une correction de la VLC réduit donc simultanément la TFPB et la TEOM."
      },
      {
        question: "Les propriétés en station de ski de l'Isère peuvent-elles être contestées ?",
        answer: "Oui. Les stations de ski de l'Isère (Les Deux Alpes, Chamrousse, L'Alpe d'Huez) ont des communes avec leurs propres taux. Les appartements en résidence de tourisme ou les chalets présentent souvent des configurations cadastrales spécifiques. Notre simulateur traite tous les types de biens bâtis."
      }
    ]
  },
  {
    slug: "seine-maritime",
    nom: "Seine-Maritime",
    nomComplet: "Seine-Maritime (76)",
    code: "76",
    villeChef: "Rouen",
    codeInseeChef: "76540",
    region: "Normandie",
    population: 1285000,
    tauxCommunalMin: 22,
    tauxCommunalMax: 62,
    tauxExemple: 47.0,
    tauxTEOMExemple: 11.5,
    descriptionLocale: "La Seine-Maritime, avec Rouen et Le Havre, présente des taux parmi les plus élevés de Normandie. Le tissu urbain industriel du département comporte de nombreux logements anciens aux configurations cadastrales complexes.",
    contexteFiscal: "À Rouen, le taux global (commune + Métropole Rouen Normandie) avoisine 47 à 50%. Le Havre applique des taux similaires. Les logements normands anciens (maisons à colombages, appartements haussmanniens) présentent souvent des surfaces pondérées mal évaluées dans les données de 1970.",
    exemplePrix: 160000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Rouen ?",
        answer: "À Rouen, le taux global (commune + Métropole Rouen Normandie) avoisine 47 à 50%. La TEOM est d'environ 10 à 13%. Ces taux élevés sont typiques des villes post-industrielles normandes, où la base fiscale doit compenser un parc immobilier ancien."
      },
      {
        question: "La taxe foncière est-elle la même au Havre et à Rouen ?",
        answer: "Non, chaque commune vote son taux. Le Havre a un taux communal différent de Rouen, bien que les deux villes soient dans une fourchette similaire. Notre simulateur récupère le taux exact de votre commune pour un calcul précis."
      },
      {
        question: "Les logements normands anciens ont-ils souvent des erreurs cadastrales ?",
        answer: "Oui, c'est une des particularités de la Seine-Maritime. Les maisons à colombages, les pavillons d'avant-guerre et les immeubles haussmanniens présentent souvent des surfaces pondérées et des catégories cadastrales mal renseignées dans les fichiers de 1970. Notre simulateur détecte ces anomalies automatiquement."
      }
    ]
  },
  {
    slug: "ille-et-vilaine",
    nom: "Ille-et-Vilaine",
    nomComplet: "Ille-et-Vilaine (35)",
    code: "35",
    villeChef: "Rennes",
    codeInseeChef: "35238",
    region: "Bretagne",
    population: 1050000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 52,
    tauxExemple: 38.0,
    tauxTEOMExemple: 9.5,
    descriptionLocale: "Rennes et l'Ille-et-Vilaine connaissent une forte croissance démographique depuis 2010, avec des hausses de taux de taxe foncière régulières. La métropole rennaise est devenue l'une des plus dynamiques de l'Ouest.",
    contexteFiscal: "À Rennes, le taux global (commune + Rennes Métropole) est d'environ 36 à 42%. La forte attractivité de la métropole rennaise (premier marché immobilier de l'Ouest après Nantes) génère des enjeux cadastraux importants. Les communes périphériques (Bruz, Cesson-Sévigné, Saint-Malo) ont leurs propres profils fiscaux.",
    exemplePrix: 230000,
    exempleSurface: 78,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Rennes ?",
        answer: "Le taux global à Rennes (commune + Rennes Métropole) est d'environ 36 à 42%. La TEOM est d'environ 9 à 10%. Rennes est dans la moyenne des grandes métropoles françaises, mais les hausses récentes liées à la croissance de la ville renforcent l'intérêt d'une vérification cadastrale."
      },
      {
        question: "La taxe foncière a-t-elle augmenté à Rennes ces dernières années ?",
        answer: "Oui. Rennes a voté plusieurs hausses de taux communal depuis 2010 pour financer le développement de la métropole (ligne B du métro, tramway, équipements). Ces hausses s'ajoutent à la revalorisation nationale annuelle des bases. La contestation de la base cadastrale reste la seule voie légale pour réduire sa facture."
      },
      {
        question: "Saint-Malo est-il dans la zone de couverture de votre service ?",
        answer: "Oui. Notre service couvre l'ensemble de l'Ille-et-Vilaine, y compris Saint-Malo, Dinard, Fougères et toutes les communes bretonnes du département. Notre simulateur récupère les taux et données cadastrales spécifiques à chaque commune via l'API DGFIP."
      }
    ]
  },
  {
    slug: "haut-rhin",
    nom: "Haut-Rhin",
    nomComplet: "Haut-Rhin (68)",
    code: "68",
    villeChef: "Colmar",
    codeInseeChef: "68066",
    region: "Grand Est",
    population: 766000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 45,
    tauxExemple: 28.0,
    tauxTEOMExemple: 8.0,
    descriptionLocale: "Le Haut-Rhin (rattaché à la Collectivité Européenne d'Alsace depuis 2021) présente des taux modérés, avec une culture administrative rigoureuse héritée du droit local alsacien. Mulhouse se distingue par des taux plus élevés que Colmar.",
    contexteFiscal: "À Colmar, le taux global est d'environ 26 à 30%. Mulhouse applique des taux nettement plus élevés (autour de 40 à 45%). Malgré la rigueur administrative alsacienne, des erreurs cadastrales persistent notamment pour les maisons vigneronnes, les propriétés transfrontalières et les logements collectifs des années 1960-1970.",
    exemplePrix: 190000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Le droit local alsacien affecte-t-il la taxe foncière dans le Haut-Rhin ?",
        answer: "Non. Comme dans le Bas-Rhin, la taxe foncière relève du Code Général des Impôts, qui s'applique uniformément sur tout le territoire national. Le droit local alsacien-mosellan ne concerne pas la fiscalité locale."
      },
      {
        question: "La taxe foncière est-elle plus élevée à Mulhouse qu'à Colmar ?",
        answer: "Oui, significativement. Mulhouse applique un taux communal bien plus élevé que Colmar, en raison de contraintes budgétaires différentes. Notre simulateur récupère le taux exact de votre commune pour éviter toute confusion entre les deux villes."
      },
      {
        question: "Les maisons vigneronnes alsaciennes ont-elles des spécificités cadastrales ?",
        answer: "Oui. Les maisons à colombages ou à usage mixte (habitation + cave viticole) de la Route des Vins peuvent avoir des classifications cadastrales complexes, parfois mal renseignées dans les fichiers de 1970. Notre simulateur analyse la surface pondérée réelle de votre bien selon la méthode VLC 1970."
      }
    ]
  },
  // --- Couverture nationale : entrées générées (valeurs indicatives, taux réels via API DGFiP) ---
  {
    slug: "ain",
    nom: "Ain",
    nomComplet: "Ain (01)",
    code: "01",
    villeChef: "Bourg-en-Bresse",
    codeInseeChef: "01053",
    region: "Auvergne-Rhône-Alpes",
    population: 660000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 38,
    tauxTEOMExemple: 9,
    descriptionLocale: "Bourg-en-Bresse applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~38%). Département largement rural (plaine de la Bresse, Bugey et Pays de Gex frontalier), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Bourg-en-Bresse, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 35 à 41%. Les communes de Oyonnax, Ambérieu-en-Bugey et Gex présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 240000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Bourg-en-Bresse ?",
        answer: "À Bourg-en-Bresse, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 38%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Bourg-en-Bresse ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Bourg-en-Bresse — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (01) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "aisne",
    nom: "Aisne",
    nomComplet: "Aisne (02)",
    code: "02",
    villeChef: "Laon",
    codeInseeChef: "02408",
    region: "Hauts-de-France",
    population: 530000,
    tauxCommunalMin: 20,
    tauxCommunalMax: 60,
    tauxExemple: 45,
    tauxTEOMExemple: 11,
    descriptionLocale: "Laon applique un taux global de taxe foncière élevé (~45%). Le parc de logements anciens hérité de l'histoire industrielle (bassin textile et agro-industriel de Saint-Quentin et de la Thiérache) est fréquemment classé dans des catégories cadastrales qui ne correspondent plus à l'état réel des biens. Les taux communaux varient de 20% à 60% selon les communes.",
    contexteFiscal: "À Laon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42 à 48%. Les communes de Saint-Quentin, Soissons et Château-Thierry présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 130000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Laon ?",
        answer: "À Laon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 45%, auquel s'ajoute la TEOM (environ 11%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les logements anciens du département sont-ils souvent surclassés ?",
        answer: "C'est un cas de figure récurrent. Bassin textile et agro-industriel de Saint-Quentin et de la Thiérache : de nombreux logements ont été classés en 1970 dans des catégories cadastrales qui ne reflètent plus leur état réel. Un bien classé en catégorie 4 ou 5 qui relèverait de la catégorie 6 paie une surtaxe chaque année — d'autant plus lourde que les taux locaux sont élevés."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (02) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "allier",
    nom: "Allier",
    nomComplet: "Allier (03)",
    code: "03",
    villeChef: "Moulins",
    codeInseeChef: "03190",
    region: "Auvergne-Rhône-Alpes",
    population: 335000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Moulins applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Département largement rural (bocage bourbonnais), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Moulins, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Montluçon et Vichy présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 130000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Moulins ?",
        answer: "À Moulins, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Moulins ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Moulins — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (03) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "alpes-de-haute-provence",
    nom: "Alpes-de-Haute-Provence",
    nomComplet: "Alpes-de-Haute-Provence (04)",
    code: "04",
    villeChef: "Digne-les-Bains",
    codeInseeChef: "04070",
    region: "Provence-Alpes-Côte d'Azur",
    population: 165000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 43,
    tauxTEOMExemple: 10,
    descriptionLocale: "Digne-les-Bains applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~43%). L'habitat de montagne (villages perchés de haute Provence et vallées alpines) présente des configurations cadastrales souvent mal retranscrites dans les fichiers de 1970. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Digne-les-Bains, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40 à 46%. Les communes de Manosque et Sisteron présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 190000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Digne-les-Bains ?",
        answer: "À Digne-les-Bains, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 43%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les biens en altitude ou en station ont-ils des spécificités cadastrales ?",
        answer: "Oui. Chalets, appartements en résidence de tourisme et bâtiments agricoles transformés en habitation (villages perchés de haute Provence et vallées alpines) ont souvent été évalués en 1970 sur des bases qui ne correspondent plus à la réalité du bien : surfaces pondérées approximatives, dépendances mal classées, éléments de confort fictifs. Notre simulateur recalcule la VLC selon la méthode officielle pour tout type de bien bâti."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (04) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "hautes-alpes",
    nom: "Hautes-Alpes",
    nomComplet: "Hautes-Alpes (05)",
    code: "05",
    villeChef: "Gap",
    codeInseeChef: "05061",
    region: "Provence-Alpes-Côte d'Azur",
    population: 141000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 50,
    tauxExemple: 35,
    tauxTEOMExemple: 9,
    descriptionLocale: "Gap applique un taux global de taxe foncière modéré (~35%). L'habitat de montagne (stations des Écrins et du Queyras) présente des configurations cadastrales souvent mal retranscrites dans les fichiers de 1970. Les taux communaux varient de 15% à 50% selon les communes.",
    contexteFiscal: "À Gap, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 32 à 38%. Les communes de Briançon et Embrun présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 230000,
    exempleSurface: 75,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Gap ?",
        answer: "À Gap, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 35%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les biens en altitude ou en station ont-ils des spécificités cadastrales ?",
        answer: "Oui. Chalets, appartements en résidence de tourisme et bâtiments agricoles transformés en habitation (stations des Écrins et du Queyras) ont souvent été évalués en 1970 sur des bases qui ne correspondent plus à la réalité du bien : surfaces pondérées approximatives, dépendances mal classées, éléments de confort fictifs. Notre simulateur recalcule la VLC selon la méthode officielle pour tout type de bien bâti."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (05) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "ardeche",
    nom: "Ardèche",
    nomComplet: "Ardèche (07)",
    code: "07",
    villeChef: "Privas",
    codeInseeChef: "07186",
    region: "Auvergne-Rhône-Alpes",
    population: 330000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Privas applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Département largement rural (plateaux ardéchois et vallée du Rhône), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Privas, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Annonay et Aubenas présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 180000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Privas ?",
        answer: "À Privas, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Privas ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Privas — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (07) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "ardennes",
    nom: "Ardennes",
    nomComplet: "Ardennes (08)",
    code: "08",
    villeChef: "Charleville-Mézières",
    codeInseeChef: "08105",
    region: "Grand Est",
    population: 270000,
    tauxCommunalMin: 20,
    tauxCommunalMax: 60,
    tauxExemple: 45,
    tauxTEOMExemple: 11,
    descriptionLocale: "Charleville-Mézières applique un taux global de taxe foncière élevé (~45%). Le parc de logements anciens hérité de l'histoire industrielle (vallée de la Meuse, marquée par la métallurgie) est fréquemment classé dans des catégories cadastrales qui ne correspondent plus à l'état réel des biens. Les taux communaux varient de 20% à 60% selon les communes.",
    contexteFiscal: "À Charleville-Mézières, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42 à 48%. Les communes de Sedan et Rethel présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 110000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Charleville-Mézières ?",
        answer: "À Charleville-Mézières, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 45%, auquel s'ajoute la TEOM (environ 11%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les logements anciens du département sont-ils souvent surclassés ?",
        answer: "C'est un cas de figure récurrent. Vallée de la Meuse, marquée par la métallurgie : de nombreux logements ont été classés en 1970 dans des catégories cadastrales qui ne reflètent plus leur état réel. Un bien classé en catégorie 4 ou 5 qui relèverait de la catégorie 6 paie une surtaxe chaque année — d'autant plus lourde que les taux locaux sont élevés."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (08) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "ariege",
    nom: "Ariège",
    nomComplet: "Ariège (09)",
    code: "09",
    villeChef: "Foix",
    codeInseeChef: "09122",
    region: "Occitanie",
    population: 153000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Foix applique un taux global de taxe foncière modéré (~36%). L'habitat de montagne (vallées pyrénéennes et villages de caractère) présente des configurations cadastrales souvent mal retranscrites dans les fichiers de 1970. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Foix, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Pamiers et Saint-Girons présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 140000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Foix ?",
        answer: "À Foix, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les biens en altitude ou en station ont-ils des spécificités cadastrales ?",
        answer: "Oui. Chalets, appartements en résidence de tourisme et bâtiments agricoles transformés en habitation (vallées pyrénéennes et villages de caractère) ont souvent été évalués en 1970 sur des bases qui ne correspondent plus à la réalité du bien : surfaces pondérées approximatives, dépendances mal classées, éléments de confort fictifs. Notre simulateur recalcule la VLC selon la méthode officielle pour tout type de bien bâti."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (09) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "aube",
    nom: "Aube",
    nomComplet: "Aube (10)",
    code: "10",
    villeChef: "Troyes",
    codeInseeChef: "10387",
    region: "Grand Est",
    population: 310000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Troyes applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Les biens de caractère (maisons à pans de bois du centre historique troyen et corps de ferme champenois) présentent des surfaces pondérées et des dépendances souvent mal évaluées en 1970. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Troyes, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Romilly-sur-Seine et Bar-sur-Aube présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 160000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Troyes ?",
        answer: "À Troyes, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les maisons anciennes ou de caractère sont-elles souvent mal évaluées ?",
        answer: "Oui. Maisons à pans de bois du centre historique troyen et corps de ferme champenois : ces biens cumulent les sources d'erreur — dépendances comptées avec de mauvais coefficients, catégorie surestimée par rapport à l'état de 1970, éléments de confort fictifs. Le recalcul complet de la surface pondérée révèle fréquemment des écarts significatifs."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (10) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "aude",
    nom: "Aude",
    nomComplet: "Aude (11)",
    code: "11",
    villeChef: "Carcassonne",
    codeInseeChef: "11069",
    region: "Occitanie",
    population: 375000,
    tauxCommunalMin: 20,
    tauxCommunalMax: 58,
    tauxExemple: 45,
    tauxTEOMExemple: 11,
    descriptionLocale: "Carcassonne applique un taux global de taxe foncière élevé (~45%). Entre communes littorales prisées (Narbonne, Gruissan et le littoral audois) et arrière-pays, les profils fiscaux varient fortement, avec une part importante de résidences secondaires. Les taux communaux varient de 20% à 58% selon les communes.",
    contexteFiscal: "À Carcassonne, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42 à 48%. Les communes de Narbonne, Castelnaudary et Limoux présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 160000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Carcassonne ?",
        answer: "À Carcassonne, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 45%, auquel s'ajoute la TEOM (environ 11%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Ma résidence secondaire est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. La majoration de taxe d'habitation sur les résidences secondaires, appliquée dans plusieurs communes du littoral, est un impôt distinct — lui aussi assis sur la même valeur locative cadastrale."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (11) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "aveyron",
    nom: "Aveyron",
    nomComplet: "Aveyron (12)",
    code: "12",
    villeChef: "Rodez",
    codeInseeChef: "12202",
    region: "Occitanie",
    population: 279000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Rodez applique un taux global de taxe foncière modéré (~36%). Département largement rural (causses et villages de l'Aubrac), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Rodez, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Millau et Villefranche-de-Rouergue présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 160000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Rodez ?",
        answer: "À Rodez, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Rodez ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Rodez — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (12) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "calvados",
    nom: "Calvados",
    nomComplet: "Calvados (14)",
    code: "14",
    villeChef: "Caen",
    codeInseeChef: "14118",
    region: "Normandie",
    population: 694000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 58,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Caen applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Entre communes littorales prisées (Côte Fleurie (Deauville, Cabourg) et Côte de Nacre) et arrière-pays, les profils fiscaux varient fortement, avec une part importante de résidences secondaires. Les taux communaux varient de 18% à 58% selon les communes.",
    contexteFiscal: "À Caen, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Lisieux, Bayeux et Deauville présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 220000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Caen ?",
        answer: "À Caen, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Ma résidence secondaire est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. La majoration de taxe d'habitation sur les résidences secondaires, appliquée dans plusieurs communes du littoral, est un impôt distinct — lui aussi assis sur la même valeur locative cadastrale."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (14) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "cantal",
    nom: "Cantal",
    nomComplet: "Cantal (15)",
    code: "15",
    villeChef: "Aurillac",
    codeInseeChef: "15014",
    region: "Auvergne-Rhône-Alpes",
    population: 145000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 9,
    descriptionLocale: "Aurillac applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). L'habitat de montagne (burons et maisons de pays des monts du Cantal) présente des configurations cadastrales souvent mal retranscrites dans les fichiers de 1970. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Aurillac, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Saint-Flour et Mauriac présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 120000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Aurillac ?",
        answer: "À Aurillac, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les biens en altitude ou en station ont-ils des spécificités cadastrales ?",
        answer: "Oui. Chalets, appartements en résidence de tourisme et bâtiments agricoles transformés en habitation (burons et maisons de pays des monts du Cantal) ont souvent été évalués en 1970 sur des bases qui ne correspondent plus à la réalité du bien : surfaces pondérées approximatives, dépendances mal classées, éléments de confort fictifs. Notre simulateur recalcule la VLC selon la méthode officielle pour tout type de bien bâti."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (15) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "charente",
    nom: "Charente",
    nomComplet: "Charente (16)",
    code: "16",
    villeChef: "Angoulême",
    codeInseeChef: "16015",
    region: "Nouvelle-Aquitaine",
    population: 352000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 42,
    tauxTEOMExemple: 10,
    descriptionLocale: "Angoulême applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~42%). Département largement rural (vignoble de Cognac et logis charentais), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Angoulême, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 39 à 45%. Les communes de Cognac et Confolens présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 150000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Angoulême ?",
        answer: "À Angoulême, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Angoulême ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Angoulême — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (16) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "charente-maritime",
    nom: "Charente-Maritime",
    nomComplet: "Charente-Maritime (17)",
    code: "17",
    villeChef: "La Rochelle",
    codeInseeChef: "17300",
    region: "Nouvelle-Aquitaine",
    population: 655000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 35,
    tauxTEOMExemple: 9,
    descriptionLocale: "La Rochelle applique un taux global de taxe foncière modéré (~35%). Entre communes littorales prisées (La Rochelle, Royan, l'île de Ré et l'île d'Oléron) et arrière-pays, les profils fiscaux varient fortement, avec une part importante de résidences secondaires. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À La Rochelle, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 32 à 38%. Les communes de Royan, Saintes et Rochefort présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 280000,
    exempleSurface: 75,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à La Rochelle ?",
        answer: "À La Rochelle, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 35%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Ma résidence secondaire est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. La majoration de taxe d'habitation sur les résidences secondaires, appliquée dans plusieurs communes du littoral, est un impôt distinct — lui aussi assis sur la même valeur locative cadastrale."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (17) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "cher",
    nom: "Cher",
    nomComplet: "Cher (18)",
    code: "18",
    villeChef: "Bourges",
    codeInseeChef: "18033",
    region: "Centre-Val de Loire",
    population: 302000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Bourges applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Département largement rural (Champagne berrichonne et Sancerrois), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Bourges, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Vierzon et Saint-Amand-Montrond présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 140000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Bourges ?",
        answer: "À Bourges, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Bourges ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Bourges — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (18) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "correze",
    nom: "Corrèze",
    nomComplet: "Corrèze (19)",
    code: "19",
    villeChef: "Tulle",
    codeInseeChef: "19272",
    region: "Nouvelle-Aquitaine",
    population: 240000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Tulle applique un taux global de taxe foncière modéré (~36%). Département largement rural (plateau de Millevaches et vallée de la Dordogne), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Tulle, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Brive-la-Gaillarde et Ussel présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 140000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Tulle ?",
        answer: "À Tulle, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Tulle ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Tulle — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (19) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "corse-du-sud",
    nom: "Corse-du-Sud",
    nomComplet: "Corse-du-Sud (2A)",
    code: "2A",
    villeChef: "Ajaccio",
    codeInseeChef: "2A004",
    region: "Corse",
    population: 160000,
    tauxCommunalMin: 12,
    tauxCommunalMax: 50,
    tauxExemple: 30,
    tauxTEOMExemple: 9,
    descriptionLocale: "Ajaccio applique un taux global de taxe foncière modéré (~30%). Entre communes littorales prisées (golfe d'Ajaccio, Porto-Vecchio et l'extrême sud) et arrière-pays, les profils fiscaux varient fortement, avec une part importante de résidences secondaires. Les taux communaux varient de 12% à 50% selon les communes.",
    contexteFiscal: "À Ajaccio, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 27 à 33%. Les communes de Porto-Vecchio et Propriano présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 300000,
    exempleSurface: 70,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Ajaccio ?",
        answer: "À Ajaccio, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 30%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Ma résidence secondaire est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. La majoration de taxe d'habitation sur les résidences secondaires, appliquée dans plusieurs communes du littoral, est un impôt distinct — lui aussi assis sur la même valeur locative cadastrale."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (2A) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "haute-corse",
    nom: "Haute-Corse",
    nomComplet: "Haute-Corse (2B)",
    code: "2B",
    villeChef: "Bastia",
    codeInseeChef: "2B033",
    region: "Corse",
    population: 182000,
    tauxCommunalMin: 12,
    tauxCommunalMax: 50,
    tauxExemple: 30,
    tauxTEOMExemple: 9,
    descriptionLocale: "Bastia applique un taux global de taxe foncière modéré (~30%). Entre communes littorales prisées (Bastia, la Balagne (Calvi, L'Île-Rousse) et le Cap Corse) et arrière-pays, les profils fiscaux varient fortement, avec une part importante de résidences secondaires. Les taux communaux varient de 12% à 50% selon les communes.",
    contexteFiscal: "À Bastia, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 27 à 33%. Les communes de Calvi et Corte présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 250000,
    exempleSurface: 70,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Bastia ?",
        answer: "À Bastia, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 30%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Ma résidence secondaire est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. La majoration de taxe d'habitation sur les résidences secondaires, appliquée dans plusieurs communes du littoral, est un impôt distinct — lui aussi assis sur la même valeur locative cadastrale."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (2B) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "cote-d-or",
    nom: "Côte-d'Or",
    nomComplet: "Côte-d'Or (21)",
    code: "21",
    villeChef: "Dijon",
    codeInseeChef: "21231",
    region: "Bourgogne-Franche-Comté",
    population: 534000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 35,
    tauxTEOMExemple: 9,
    descriptionLocale: "Dijon applique un taux global de taxe foncière modéré (~35%). Les biens de caractère (hôtels particuliers dijonnais et maisons vigneronnes de la côte viticole) présentent des surfaces pondérées et des dépendances souvent mal évaluées en 1970. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Dijon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 32 à 38%. Les communes de Beaune et Montbard présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 220000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Dijon ?",
        answer: "À Dijon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 35%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les maisons anciennes ou de caractère sont-elles souvent mal évaluées ?",
        answer: "Oui. Hôtels particuliers dijonnais et maisons vigneronnes de la côte viticole : ces biens cumulent les sources d'erreur — dépendances comptées avec de mauvais coefficients, catégorie surestimée par rapport à l'état de 1970, éléments de confort fictifs. Le recalcul complet de la surface pondérée révèle fréquemment des écarts significatifs."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (21) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "cotes-d-armor",
    nom: "Côtes-d'Armor",
    nomComplet: "Côtes-d'Armor (22)",
    code: "22",
    villeChef: "Saint-Brieuc",
    codeInseeChef: "22278",
    region: "Bretagne",
    population: 600000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Saint-Brieuc applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Entre communes littorales prisées (Côte de Granit rose et baie de Saint-Brieuc) et arrière-pays, les profils fiscaux varient fortement, avec une part importante de résidences secondaires. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Saint-Brieuc, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Lannion, Dinan et Perros-Guirec présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 180000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Saint-Brieuc ?",
        answer: "À Saint-Brieuc, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Ma résidence secondaire est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. La majoration de taxe d'habitation sur les résidences secondaires, appliquée dans plusieurs communes du littoral, est un impôt distinct — lui aussi assis sur la même valeur locative cadastrale."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (22) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "creuse",
    nom: "Creuse",
    nomComplet: "Creuse (23)",
    code: "23",
    villeChef: "Guéret",
    codeInseeChef: "23096",
    region: "Nouvelle-Aquitaine",
    population: 116000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 9,
    descriptionLocale: "Guéret applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Département largement rural (bocage creusois, département aux prix immobiliers parmi les plus bas de France), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Guéret, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de La Souterraine et Aubusson présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 90000,
    exempleSurface: 95,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Guéret ?",
        answer: "À Guéret, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Guéret ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Guéret — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (23) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "dordogne",
    nom: "Dordogne",
    nomComplet: "Dordogne (24)",
    code: "24",
    villeChef: "Périgueux",
    codeInseeChef: "24322",
    region: "Nouvelle-Aquitaine",
    population: 413000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 42,
    tauxTEOMExemple: 10,
    descriptionLocale: "Périgueux applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~42%). Les biens de caractère (demeures périgourdines en pierre, séchoirs à tabac et dépendances agricoles du Périgord) présentent des surfaces pondérées et des dépendances souvent mal évaluées en 1970. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Périgueux, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 39 à 45%. Les communes de Bergerac et Sarlat-la-Canéda présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 170000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Périgueux ?",
        answer: "À Périgueux, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les maisons anciennes ou de caractère sont-elles souvent mal évaluées ?",
        answer: "Oui. Demeures périgourdines en pierre, séchoirs à tabac et dépendances agricoles du Périgord : ces biens cumulent les sources d'erreur — dépendances comptées avec de mauvais coefficients, catégorie surestimée par rapport à l'état de 1970, éléments de confort fictifs. Le recalcul complet de la surface pondérée révèle fréquemment des écarts significatifs."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (24) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "doubs",
    nom: "Doubs",
    nomComplet: "Doubs (25)",
    code: "25",
    villeChef: "Besançon",
    codeInseeChef: "25056",
    region: "Bourgogne-Franche-Comté",
    population: 545000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Besançon applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). L'agglomération concentre l'essentiel des enjeux fiscaux du département, avec des hausses de taux régulières ces dernières années. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Besançon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Montbéliard et Pontarlier présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 200000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Besançon ?",
        answer: "À Besançon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "La taxe foncière a-t-elle augmenté récemment à Besançon ?",
        answer: "Comme dans la plupart des villes françaises, la facture augmente sous le double effet des hausses de taux votées localement et de la revalorisation annuelle nationale des bases (Art. 1518 bis CGI : +7,1% en 2023, +3,9% en 2024 puis 2025). La contestation de la base cadastrale reste la seule voie légale pour réduire durablement le montant."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (25) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "drome",
    nom: "Drôme",
    nomComplet: "Drôme (26)",
    code: "26",
    villeChef: "Valence",
    codeInseeChef: "26362",
    region: "Auvergne-Rhône-Alpes",
    population: 520000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Valence applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Département largement rural (Drôme provençale et vallée du Rhône), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Valence, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Montélimar et Romans-sur-Isère présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 210000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Valence ?",
        answer: "À Valence, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Valence ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Valence — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (26) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "eure",
    nom: "Eure",
    nomComplet: "Eure (27)",
    code: "27",
    villeChef: "Évreux",
    codeInseeChef: "27229",
    region: "Normandie",
    population: 600000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 58,
    tauxExemple: 42,
    tauxTEOMExemple: 10,
    descriptionLocale: "Évreux applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~42%). Département largement rural (vallée de la Seine et bocage normand, sous influence francilienne), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 18% à 58% selon les communes.",
    contexteFiscal: "À Évreux, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 39 à 45%. Les communes de Vernon et Louviers présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 180000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Évreux ?",
        answer: "À Évreux, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Évreux ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Évreux — jusqu'à 58% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (27) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "eure-et-loir",
    nom: "Eure-et-Loir",
    nomComplet: "Eure-et-Loir (28)",
    code: "28",
    villeChef: "Chartres",
    codeInseeChef: "28085",
    region: "Centre-Val de Loire",
    population: 431000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Chartres applique un taux global de taxe foncière modéré (~36%). Département largement rural (plaine céréalière de la Beauce, sous influence francilienne), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Chartres, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Dreux et Châteaudun présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 190000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Chartres ?",
        answer: "À Chartres, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Chartres ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Chartres — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (28) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "finistere",
    nom: "Finistère",
    nomComplet: "Finistère (29)",
    code: "29",
    villeChef: "Quimper",
    codeInseeChef: "29232",
    region: "Bretagne",
    population: 915000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 42,
    tauxTEOMExemple: 10,
    descriptionLocale: "Quimper applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~42%). Entre communes littorales prisées (littoral léonard et cornouaillais, de Brest à Concarneau) et arrière-pays, les profils fiscaux varient fortement, avec une part importante de résidences secondaires. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Quimper, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 39 à 45%. Les communes de Brest, Concarneau et Morlaix présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 190000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Quimper ?",
        answer: "À Quimper, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Ma résidence secondaire est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. La majoration de taxe d'habitation sur les résidences secondaires, appliquée dans plusieurs communes du littoral, est un impôt distinct — lui aussi assis sur la même valeur locative cadastrale."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (29) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "gard",
    nom: "Gard",
    nomComplet: "Gard (30)",
    code: "30",
    villeChef: "Nîmes",
    codeInseeChef: "30189",
    region: "Occitanie",
    population: 748000,
    tauxCommunalMin: 20,
    tauxCommunalMax: 58,
    tauxExemple: 45,
    tauxTEOMExemple: 11,
    descriptionLocale: "Nîmes applique un taux global de taxe foncière élevé (~45%). L'agglomération concentre l'essentiel des enjeux fiscaux du département, avec des hausses de taux régulières ces dernières années. Les taux communaux varient de 20% à 58% selon les communes.",
    contexteFiscal: "À Nîmes, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42 à 48%. Les communes de Alès et Bagnols-sur-Cèze présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 200000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Nîmes ?",
        answer: "À Nîmes, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 45%, auquel s'ajoute la TEOM (environ 11%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "La taxe foncière a-t-elle augmenté récemment à Nîmes ?",
        answer: "Comme dans la plupart des villes françaises, la facture augmente sous le double effet des hausses de taux votées localement et de la revalorisation annuelle nationale des bases (Art. 1518 bis CGI : +7,1% en 2023, +3,9% en 2024 puis 2025). La contestation de la base cadastrale reste la seule voie légale pour réduire durablement le montant."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (30) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "gers",
    nom: "Gers",
    nomComplet: "Gers (32)",
    code: "32",
    villeChef: "Auch",
    codeInseeChef: "32013",
    region: "Occitanie",
    population: 191000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 9,
    descriptionLocale: "Auch applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Département largement rural (coteaux de Gascogne et fermes gersoises), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Auch, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Condom et L'Isle-Jourdain présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 150000,
    exempleSurface: 95,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Auch ?",
        answer: "À Auch, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Auch ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Auch — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (32) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "indre",
    nom: "Indre",
    nomComplet: "Indre (36)",
    code: "36",
    villeChef: "Châteauroux",
    codeInseeChef: "36044",
    region: "Centre-Val de Loire",
    population: 219000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Châteauroux applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Département largement rural (Berry rural et parc de la Brenne), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Châteauroux, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Issoudun et Le Blanc présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 100000,
    exempleSurface: 95,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Châteauroux ?",
        answer: "À Châteauroux, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Châteauroux ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Châteauroux — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (36) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "indre-et-loire",
    nom: "Indre-et-Loire",
    nomComplet: "Indre-et-Loire (37)",
    code: "37",
    villeChef: "Tours",
    codeInseeChef: "37261",
    region: "Centre-Val de Loire",
    population: 610000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Tours applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Les biens de caractère (longères tourangelles, maisons en tuffeau et biens troglodytiques du Val de Loire) présentent des surfaces pondérées et des dépendances souvent mal évaluées en 1970. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Tours, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Amboise, Chinon et Loches présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 230000,
    exempleSurface: 78,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Tours ?",
        answer: "À Tours, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les maisons anciennes ou de caractère sont-elles souvent mal évaluées ?",
        answer: "Oui. Longères tourangelles, maisons en tuffeau et biens troglodytiques du Val de Loire : ces biens cumulent les sources d'erreur — dépendances comptées avec de mauvais coefficients, catégorie surestimée par rapport à l'état de 1970, éléments de confort fictifs. Le recalcul complet de la surface pondérée révèle fréquemment des écarts significatifs."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (37) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "jura",
    nom: "Jura",
    nomComplet: "Jura (39)",
    code: "39",
    villeChef: "Lons-le-Saunier",
    codeInseeChef: "39300",
    region: "Bourgogne-Franche-Comté",
    population: 260000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Lons-le-Saunier applique un taux global de taxe foncière modéré (~36%). L'habitat de montagne (haut Jura et vignoble jurassien) présente des configurations cadastrales souvent mal retranscrites dans les fichiers de 1970. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Lons-le-Saunier, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Dole et Saint-Claude présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 160000,
    exempleSurface: 88,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Lons-le-Saunier ?",
        answer: "À Lons-le-Saunier, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les biens en altitude ou en station ont-ils des spécificités cadastrales ?",
        answer: "Oui. Chalets, appartements en résidence de tourisme et bâtiments agricoles transformés en habitation (haut Jura et vignoble jurassien) ont souvent été évalués en 1970 sur des bases qui ne correspondent plus à la réalité du bien : surfaces pondérées approximatives, dépendances mal classées, éléments de confort fictifs. Notre simulateur recalcule la VLC selon la méthode officielle pour tout type de bien bâti."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (39) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "landes",
    nom: "Landes",
    nomComplet: "Landes (40)",
    code: "40",
    villeChef: "Mont-de-Marsan",
    codeInseeChef: "40192",
    region: "Nouvelle-Aquitaine",
    population: 418000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Mont-de-Marsan applique un taux global de taxe foncière modéré (~36%). Entre communes littorales prisées (côte landaise (Hossegor, Capbreton, Biscarrosse) et forêt des Landes) et arrière-pays, les profils fiscaux varient fortement, avec une part importante de résidences secondaires. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Mont-de-Marsan, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Dax, Biscarrosse et Capbreton présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 230000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Mont-de-Marsan ?",
        answer: "À Mont-de-Marsan, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Ma résidence secondaire est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. La majoration de taxe d'habitation sur les résidences secondaires, appliquée dans plusieurs communes du littoral, est un impôt distinct — lui aussi assis sur la même valeur locative cadastrale."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (40) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "loir-et-cher",
    nom: "Loir-et-Cher",
    nomComplet: "Loir-et-Cher (41)",
    code: "41",
    villeChef: "Blois",
    codeInseeChef: "41018",
    region: "Centre-Val de Loire",
    population: 330000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Blois applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Département largement rural (Sologne et Val de Loire), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Blois, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Vendôme et Romorantin-Lanthenay présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 170000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Blois ?",
        answer: "À Blois, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Blois ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Blois — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (41) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "loire",
    nom: "Loire",
    nomComplet: "Loire (42)",
    code: "42",
    villeChef: "Saint-Étienne",
    codeInseeChef: "42218",
    region: "Auvergne-Rhône-Alpes",
    population: 765000,
    tauxCommunalMin: 20,
    tauxCommunalMax: 60,
    tauxExemple: 42,
    tauxTEOMExemple: 11,
    descriptionLocale: "Saint-Étienne applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~42%). Le parc de logements anciens hérité de l'histoire industrielle (bassin stéphanois, hérité du textile et de la métallurgie) est fréquemment classé dans des catégories cadastrales qui ne correspondent plus à l'état réel des biens. Les taux communaux varient de 20% à 60% selon les communes.",
    contexteFiscal: "À Saint-Étienne, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 39 à 45%. Les communes de Roanne, Montbrison et Firminy présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 140000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Saint-Étienne ?",
        answer: "À Saint-Étienne, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42%, auquel s'ajoute la TEOM (environ 11%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les logements anciens du département sont-ils souvent surclassés ?",
        answer: "C'est un cas de figure récurrent. Bassin stéphanois, hérité du textile et de la métallurgie : de nombreux logements ont été classés en 1970 dans des catégories cadastrales qui ne reflètent plus leur état réel. Un bien classé en catégorie 4 ou 5 qui relèverait de la catégorie 6 paie une surtaxe chaque année — d'autant plus lourde que les taux locaux sont élevés."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (42) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "haute-loire",
    nom: "Haute-Loire",
    nomComplet: "Haute-Loire (43)",
    code: "43",
    villeChef: "Le Puy-en-Velay",
    codeInseeChef: "43157",
    region: "Auvergne-Rhône-Alpes",
    population: 227000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Le Puy-en-Velay applique un taux global de taxe foncière modéré (~36%). Département largement rural (plateaux du Velay et gorges de l'Allier), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Le Puy-en-Velay, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Monistrol-sur-Loire et Brioude présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 130000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Le Puy-en-Velay ?",
        answer: "À Le Puy-en-Velay, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Le Puy-en-Velay ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Le Puy-en-Velay — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (43) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "loiret",
    nom: "Loiret",
    nomComplet: "Loiret (45)",
    code: "45",
    villeChef: "Orléans",
    codeInseeChef: "45234",
    region: "Centre-Val de Loire",
    population: 680000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 42,
    tauxTEOMExemple: 10,
    descriptionLocale: "Orléans applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~42%). L'agglomération concentre l'essentiel des enjeux fiscaux du département, avec des hausses de taux régulières ces dernières années. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Orléans, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 39 à 45%. Les communes de Montargis, Gien et Pithiviers présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 210000,
    exempleSurface: 82,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Orléans ?",
        answer: "À Orléans, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "La taxe foncière a-t-elle augmenté récemment à Orléans ?",
        answer: "Comme dans la plupart des villes françaises, la facture augmente sous le double effet des hausses de taux votées localement et de la revalorisation annuelle nationale des bases (Art. 1518 bis CGI : +7,1% en 2023, +3,9% en 2024 puis 2025). La contestation de la base cadastrale reste la seule voie légale pour réduire durablement le montant."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (45) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "lot",
    nom: "Lot",
    nomComplet: "Lot (46)",
    code: "46",
    villeChef: "Cahors",
    codeInseeChef: "46042",
    region: "Occitanie",
    population: 174000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 9,
    descriptionLocale: "Cahors applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Les biens de caractère (maisons quercynoises en pierre, granges et pigeonniers des causses du Quercy) présentent des surfaces pondérées et des dépendances souvent mal évaluées en 1970. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Cahors, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Figeac et Gourdon présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 150000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Cahors ?",
        answer: "À Cahors, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les maisons anciennes ou de caractère sont-elles souvent mal évaluées ?",
        answer: "Oui. Maisons quercynoises en pierre, granges et pigeonniers des causses du Quercy : ces biens cumulent les sources d'erreur — dépendances comptées avec de mauvais coefficients, catégorie surestimée par rapport à l'état de 1970, éléments de confort fictifs. Le recalcul complet de la surface pondérée révèle fréquemment des écarts significatifs."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (46) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "lot-et-garonne",
    nom: "Lot-et-Garonne",
    nomComplet: "Lot-et-Garonne (47)",
    code: "47",
    villeChef: "Agen",
    codeInseeChef: "47001",
    region: "Nouvelle-Aquitaine",
    population: 331000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 42,
    tauxTEOMExemple: 10,
    descriptionLocale: "Agen applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~42%). Département largement rural (vallée de la Garonne et coteaux du Pays de Serres), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Agen, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 39 à 45%. Les communes de Villeneuve-sur-Lot et Marmande présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 150000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Agen ?",
        answer: "À Agen, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Agen ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Agen — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (47) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "lozere",
    nom: "Lozère",
    nomComplet: "Lozère (48)",
    code: "48",
    villeChef: "Mende",
    codeInseeChef: "48095",
    region: "Occitanie",
    population: 76000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Mende applique un taux global de taxe foncière modéré (~36%). Département largement rural (Margeride, Aubrac et gorges du Tarn — département le moins peuplé de France), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Mende, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Marvejols et Florac présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 130000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Mende ?",
        answer: "À Mende, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Mende ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Mende — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (48) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "maine-et-loire",
    nom: "Maine-et-Loire",
    nomComplet: "Maine-et-Loire (49)",
    code: "49",
    villeChef: "Angers",
    codeInseeChef: "49007",
    region: "Pays de la Loire",
    population: 820000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Angers applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). L'agglomération concentre l'essentiel des enjeux fiscaux du département, avec des hausses de taux régulières ces dernières années. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Angers, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Cholet et Saumur présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 220000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Angers ?",
        answer: "À Angers, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "La taxe foncière a-t-elle augmenté récemment à Angers ?",
        answer: "Comme dans la plupart des villes françaises, la facture augmente sous le double effet des hausses de taux votées localement et de la revalorisation annuelle nationale des bases (Art. 1518 bis CGI : +7,1% en 2023, +3,9% en 2024 puis 2025). La contestation de la base cadastrale reste la seule voie légale pour réduire durablement le montant."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (49) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "manche",
    nom: "Manche",
    nomComplet: "Manche (50)",
    code: "50",
    villeChef: "Saint-Lô",
    codeInseeChef: "50502",
    region: "Normandie",
    population: 495000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Saint-Lô applique un taux global de taxe foncière modéré (~36%). Entre communes littorales prisées (Cotentin, baie du Mont-Saint-Michel et côte des Havres) et arrière-pays, les profils fiscaux varient fortement, avec une part importante de résidences secondaires. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Saint-Lô, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Cherbourg-en-Cotentin, Granville et Avranches présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 160000,
    exempleSurface: 88,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Saint-Lô ?",
        answer: "À Saint-Lô, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Ma résidence secondaire est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. La majoration de taxe d'habitation sur les résidences secondaires, appliquée dans plusieurs communes du littoral, est un impôt distinct — lui aussi assis sur la même valeur locative cadastrale."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (50) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "marne",
    nom: "Marne",
    nomComplet: "Marne (51)",
    code: "51",
    villeChef: "Châlons-en-Champagne",
    codeInseeChef: "51108",
    region: "Grand Est",
    population: 566000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Châlons-en-Champagne applique un taux global de taxe foncière modéré (~36%). Les biens de caractère (maisons vigneronnes de la Montagne de Reims et de la vallée de la Marne) présentent des surfaces pondérées et des dépendances souvent mal évaluées en 1970. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Châlons-en-Champagne, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Reims, Épernay et Vitry-le-François présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 170000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Châlons-en-Champagne ?",
        answer: "À Châlons-en-Champagne, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les maisons anciennes ou de caractère sont-elles souvent mal évaluées ?",
        answer: "Oui. Maisons vigneronnes de la Montagne de Reims et de la vallée de la Marne : ces biens cumulent les sources d'erreur — dépendances comptées avec de mauvais coefficients, catégorie surestimée par rapport à l'état de 1970, éléments de confort fictifs. Le recalcul complet de la surface pondérée révèle fréquemment des écarts significatifs."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (51) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "haute-marne",
    nom: "Haute-Marne",
    nomComplet: "Haute-Marne (52)",
    code: "52",
    villeChef: "Chaumont",
    codeInseeChef: "52121",
    region: "Grand Est",
    population: 172000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 58,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Chaumont applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Département largement rural (plateau de Langres et vallées métallurgiques), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 58% selon les communes.",
    contexteFiscal: "À Chaumont, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Saint-Dizier et Langres présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 90000,
    exempleSurface: 95,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Chaumont ?",
        answer: "À Chaumont, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Chaumont ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Chaumont — jusqu'à 58% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (52) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "mayenne",
    nom: "Mayenne",
    nomComplet: "Mayenne (53)",
    code: "53",
    villeChef: "Laval",
    codeInseeChef: "53130",
    region: "Pays de la Loire",
    population: 307000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Laval applique un taux global de taxe foncière modéré (~36%). Département largement rural (bocage mayennais), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Laval, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Château-Gontier et Mayenne présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 160000,
    exempleSurface: 88,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Laval ?",
        answer: "À Laval, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Laval ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Laval — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (53) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "meurthe-et-moselle",
    nom: "Meurthe-et-Moselle",
    nomComplet: "Meurthe-et-Moselle (54)",
    code: "54",
    villeChef: "Nancy",
    codeInseeChef: "54395",
    region: "Grand Est",
    population: 733000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 58,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Nancy applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). L'agglomération concentre l'essentiel des enjeux fiscaux du département, avec des hausses de taux régulières ces dernières années. Les taux communaux varient de 18% à 58% selon les communes.",
    contexteFiscal: "À Nancy, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Lunéville, Toul et Longwy présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 180000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Nancy ?",
        answer: "À Nancy, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "La taxe foncière a-t-elle augmenté récemment à Nancy ?",
        answer: "Comme dans la plupart des villes françaises, la facture augmente sous le double effet des hausses de taux votées localement et de la revalorisation annuelle nationale des bases (Art. 1518 bis CGI : +7,1% en 2023, +3,9% en 2024 puis 2025). La contestation de la base cadastrale reste la seule voie légale pour réduire durablement le montant."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (54) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "meuse",
    nom: "Meuse",
    nomComplet: "Meuse (55)",
    code: "55",
    villeChef: "Bar-le-Duc",
    codeInseeChef: "55029",
    region: "Grand Est",
    population: 184000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 58,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Bar-le-Duc applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Département largement rural (vallée de la Meuse et Argonne), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 58% selon les communes.",
    contexteFiscal: "À Bar-le-Duc, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Verdun et Commercy présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 90000,
    exempleSurface: 95,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Bar-le-Duc ?",
        answer: "À Bar-le-Duc, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Bar-le-Duc ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Bar-le-Duc — jusqu'à 58% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (55) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "morbihan",
    nom: "Morbihan",
    nomComplet: "Morbihan (56)",
    code: "56",
    villeChef: "Vannes",
    codeInseeChef: "56260",
    region: "Bretagne",
    population: 760000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 32,
    tauxTEOMExemple: 9,
    descriptionLocale: "Vannes applique un taux global de taxe foncière modéré (~32%). Entre communes littorales prisées (golfe du Morbihan, presqu'île de Quiberon et Belle-Île) et arrière-pays, les profils fiscaux varient fortement, avec une part importante de résidences secondaires. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Vannes, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 29 à 35%. Les communes de Lorient, Auray et Carnac présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 250000,
    exempleSurface: 78,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Vannes ?",
        answer: "À Vannes, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 32%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Ma résidence secondaire est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. La majoration de taxe d'habitation sur les résidences secondaires, appliquée dans plusieurs communes du littoral, est un impôt distinct — lui aussi assis sur la même valeur locative cadastrale."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (56) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "moselle",
    nom: "Moselle",
    nomComplet: "Moselle (57)",
    code: "57",
    villeChef: "Metz",
    codeInseeChef: "57463",
    region: "Grand Est",
    population: 1046000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 32,
    tauxTEOMExemple: 9,
    descriptionLocale: "Metz applique un taux global de taxe foncière modéré (~32%). Le parc de logements anciens hérité de l'histoire industrielle (vallées sidérurgiques (Thionville, Hagondange) et bassin houiller (Forbach)) est fréquemment classé dans des catégories cadastrales qui ne correspondent plus à l'état réel des biens. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Metz, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 29 à 35%. Les communes de Thionville, Forbach et Sarreguemines présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 180000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Metz ?",
        answer: "À Metz, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 32%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les logements anciens du département sont-ils souvent surclassés ?",
        answer: "C'est un cas de figure récurrent. Vallées sidérurgiques (Thionville, Hagondange) et bassin houiller (Forbach) : de nombreux logements ont été classés en 1970 dans des catégories cadastrales qui ne reflètent plus leur état réel. Un bien classé en catégorie 4 ou 5 qui relèverait de la catégorie 6 paie une surtaxe chaque année — d'autant plus lourde que les taux locaux sont élevés."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (57) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "nievre",
    nom: "Nièvre",
    nomComplet: "Nièvre (58)",
    code: "58",
    villeChef: "Nevers",
    codeInseeChef: "58194",
    region: "Bourgogne-Franche-Comté",
    population: 204000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 58,
    tauxExemple: 44,
    tauxTEOMExemple: 10,
    descriptionLocale: "Nevers applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~44%). Département largement rural (Morvan et val de Loire nivernais), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 58% selon les communes.",
    contexteFiscal: "À Nevers, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 41 à 47%. Les communes de Cosne-Cours-sur-Loire et Decize présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 100000,
    exempleSurface: 95,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Nevers ?",
        answer: "À Nevers, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 44%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Nevers ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Nevers — jusqu'à 58% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (58) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "oise",
    nom: "Oise",
    nomComplet: "Oise (60)",
    code: "60",
    villeChef: "Beauvais",
    codeInseeChef: "60057",
    region: "Hauts-de-France",
    population: 830000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 58,
    tauxExemple: 44,
    tauxTEOMExemple: 11,
    descriptionLocale: "Beauvais applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~44%). Département largement rural (sud francilien (Chantilly, Senlis) et plateau picard), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 18% à 58% selon les communes.",
    contexteFiscal: "À Beauvais, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 41 à 47%. Les communes de Compiègne, Creil et Senlis présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 200000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Beauvais ?",
        answer: "À Beauvais, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 44%, auquel s'ajoute la TEOM (environ 11%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Beauvais ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Beauvais — jusqu'à 58% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (60) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "orne",
    nom: "Orne",
    nomComplet: "Orne (61)",
    code: "61",
    villeChef: "Alençon",
    codeInseeChef: "61001",
    region: "Normandie",
    population: 279000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 58,
    tauxExemple: 44,
    tauxTEOMExemple: 10,
    descriptionLocale: "Alençon applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~44%). Département largement rural (bocage ornais, Perche et pays d'Auge), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 58% selon les communes.",
    contexteFiscal: "À Alençon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 41 à 47%. Les communes de Flers et Argentan présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 110000,
    exempleSurface: 95,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Alençon ?",
        answer: "À Alençon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 44%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Alençon ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Alençon — jusqu'à 58% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (61) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "pas-de-calais",
    nom: "Pas-de-Calais",
    nomComplet: "Pas-de-Calais (62)",
    code: "62",
    villeChef: "Arras",
    codeInseeChef: "62041",
    region: "Hauts-de-France",
    population: 1465000,
    tauxCommunalMin: 22,
    tauxCommunalMax: 62,
    tauxExemple: 46,
    tauxTEOMExemple: 12,
    descriptionLocale: "Arras applique un taux global de taxe foncière élevé (~46%). Le parc de logements anciens hérité de l'histoire industrielle (ancien bassin minier (Lens, Liévin, Béthune) et corons requalifiés) est fréquemment classé dans des catégories cadastrales qui ne correspondent plus à l'état réel des biens. Les taux communaux varient de 22% à 62% selon les communes.",
    contexteFiscal: "À Arras, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 43 à 49%. Les communes de Calais, Boulogne-sur-Mer, Lens et Béthune présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 140000,
    exempleSurface: 88,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Arras ?",
        answer: "À Arras, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 46%, auquel s'ajoute la TEOM (environ 12%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les logements anciens du département sont-ils souvent surclassés ?",
        answer: "C'est un cas de figure récurrent. Ancien bassin minier (Lens, Liévin, Béthune) et corons requalifiés : de nombreux logements ont été classés en 1970 dans des catégories cadastrales qui ne reflètent plus leur état réel. Un bien classé en catégorie 4 ou 5 qui relèverait de la catégorie 6 paie une surtaxe chaque année — d'autant plus lourde que les taux locaux sont élevés."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (62) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "puy-de-dome",
    nom: "Puy-de-Dôme",
    nomComplet: "Puy-de-Dôme (63)",
    code: "63",
    villeChef: "Clermont-Ferrand",
    codeInseeChef: "63113",
    region: "Auvergne-Rhône-Alpes",
    population: 660000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 35,
    tauxTEOMExemple: 9,
    descriptionLocale: "Clermont-Ferrand applique un taux global de taxe foncière modéré (~35%). L'agglomération concentre l'essentiel des enjeux fiscaux du département, avec des hausses de taux régulières ces dernières années. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Clermont-Ferrand, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 32 à 38%. Les communes de Riom, Issoire et Thiers présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 200000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Clermont-Ferrand ?",
        answer: "À Clermont-Ferrand, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 35%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "La taxe foncière a-t-elle augmenté récemment à Clermont-Ferrand ?",
        answer: "Comme dans la plupart des villes françaises, la facture augmente sous le double effet des hausses de taux votées localement et de la revalorisation annuelle nationale des bases (Art. 1518 bis CGI : +7,1% en 2023, +3,9% en 2024 puis 2025). La contestation de la base cadastrale reste la seule voie légale pour réduire durablement le montant."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (63) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "pyrenees-atlantiques",
    nom: "Pyrénées-Atlantiques",
    nomComplet: "Pyrénées-Atlantiques (64)",
    code: "64",
    villeChef: "Pau",
    codeInseeChef: "64445",
    region: "Nouvelle-Aquitaine",
    population: 690000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Pau applique un taux global de taxe foncière modéré (~36%). Entre communes littorales prisées (côte basque (Biarritz, Bayonne, Saint-Jean-de-Luz) et Béarn) et arrière-pays, les profils fiscaux varient fortement, avec une part importante de résidences secondaires. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Pau, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Bayonne, Biarritz et Anglet présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 260000,
    exempleSurface: 78,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Pau ?",
        answer: "À Pau, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Ma résidence secondaire est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. La majoration de taxe d'habitation sur les résidences secondaires, appliquée dans plusieurs communes du littoral, est un impôt distinct — lui aussi assis sur la même valeur locative cadastrale."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (64) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "hautes-pyrenees",
    nom: "Hautes-Pyrénées",
    nomComplet: "Hautes-Pyrénées (65)",
    code: "65",
    villeChef: "Tarbes",
    codeInseeChef: "65440",
    region: "Occitanie",
    population: 229000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Tarbes applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). L'habitat de montagne (vallées pyrénéennes, stations thermales et de ski (Cauterets, Saint-Lary)) présente des configurations cadastrales souvent mal retranscrites dans les fichiers de 1970. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Tarbes, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Lourdes et Bagnères-de-Bigorre présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 130000,
    exempleSurface: 88,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Tarbes ?",
        answer: "À Tarbes, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les biens en altitude ou en station ont-ils des spécificités cadastrales ?",
        answer: "Oui. Chalets, appartements en résidence de tourisme et bâtiments agricoles transformés en habitation (vallées pyrénéennes, stations thermales et de ski (Cauterets, Saint-Lary)) ont souvent été évalués en 1970 sur des bases qui ne correspondent plus à la réalité du bien : surfaces pondérées approximatives, dépendances mal classées, éléments de confort fictifs. Notre simulateur recalcule la VLC selon la méthode officielle pour tout type de bien bâti."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (65) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "pyrenees-orientales",
    nom: "Pyrénées-Orientales",
    nomComplet: "Pyrénées-Orientales (66)",
    code: "66",
    villeChef: "Perpignan",
    codeInseeChef: "66136",
    region: "Occitanie",
    population: 480000,
    tauxCommunalMin: 20,
    tauxCommunalMax: 58,
    tauxExemple: 45,
    tauxTEOMExemple: 11,
    descriptionLocale: "Perpignan applique un taux global de taxe foncière élevé (~45%). Entre communes littorales prisées (côte Vermeille (Collioure) et stations balnéaires du Roussillon) et arrière-pays, les profils fiscaux varient fortement, avec une part importante de résidences secondaires. Les taux communaux varient de 20% à 58% selon les communes.",
    contexteFiscal: "À Perpignan, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42 à 48%. Les communes de Canet-en-Roussillon, Argelès-sur-Mer et Céret présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 180000,
    exempleSurface: 78,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Perpignan ?",
        answer: "À Perpignan, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 45%, auquel s'ajoute la TEOM (environ 11%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Ma résidence secondaire est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. La majoration de taxe d'habitation sur les résidences secondaires, appliquée dans plusieurs communes du littoral, est un impôt distinct — lui aussi assis sur la même valeur locative cadastrale."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (66) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "haute-saone",
    nom: "Haute-Saône",
    nomComplet: "Haute-Saône (70)",
    code: "70",
    villeChef: "Vesoul",
    codeInseeChef: "70550",
    region: "Bourgogne-Franche-Comté",
    population: 235000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 58,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Vesoul applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Département largement rural (plateaux comtois et vallée de la Saône), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 58% selon les communes.",
    contexteFiscal: "À Vesoul, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Héricourt, Gray et Lure présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 110000,
    exempleSurface: 95,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Vesoul ?",
        answer: "À Vesoul, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Vesoul ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Vesoul — jusqu'à 58% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (70) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "saone-et-loire",
    nom: "Saône-et-Loire",
    nomComplet: "Saône-et-Loire (71)",
    code: "71",
    villeChef: "Mâcon",
    codeInseeChef: "71270",
    region: "Bourgogne-Franche-Comté",
    population: 551000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Mâcon applique un taux global de taxe foncière modéré (~36%). Les biens de caractère (maisons vigneronnes du Mâconnais et de la côte chalonnaise, fermes bressanes) présentent des surfaces pondérées et des dépendances souvent mal évaluées en 1970. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Mâcon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Chalon-sur-Saône, Le Creusot et Autun présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 150000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Mâcon ?",
        answer: "À Mâcon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les maisons anciennes ou de caractère sont-elles souvent mal évaluées ?",
        answer: "Oui. Maisons vigneronnes du Mâconnais et de la côte chalonnaise, fermes bressanes : ces biens cumulent les sources d'erreur — dépendances comptées avec de mauvais coefficients, catégorie surestimée par rapport à l'état de 1970, éléments de confort fictifs. Le recalcul complet de la surface pondérée révèle fréquemment des écarts significatifs."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (71) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "sarthe",
    nom: "Sarthe",
    nomComplet: "Sarthe (72)",
    code: "72",
    villeChef: "Le Mans",
    codeInseeChef: "72181",
    region: "Pays de la Loire",
    population: 566000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 43,
    tauxTEOMExemple: 10,
    descriptionLocale: "Le Mans applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~43%). L'agglomération concentre l'essentiel des enjeux fiscaux du département, avec des hausses de taux régulières ces dernières années. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Le Mans, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40 à 46%. Les communes de La Flèche et Sablé-sur-Sarthe présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 170000,
    exempleSurface: 88,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Le Mans ?",
        answer: "À Le Mans, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 43%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "La taxe foncière a-t-elle augmenté récemment à Le Mans ?",
        answer: "Comme dans la plupart des villes françaises, la facture augmente sous le double effet des hausses de taux votées localement et de la revalorisation annuelle nationale des bases (Art. 1518 bis CGI : +7,1% en 2023, +3,9% en 2024 puis 2025). La contestation de la base cadastrale reste la seule voie légale pour réduire durablement le montant."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (72) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "savoie",
    nom: "Savoie",
    nomComplet: "Savoie (73)",
    code: "73",
    villeChef: "Chambéry",
    codeInseeChef: "73065",
    region: "Auvergne-Rhône-Alpes",
    population: 436000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 32,
    tauxTEOMExemple: 9,
    descriptionLocale: "Chambéry applique un taux global de taxe foncière modéré (~32%). L'habitat de montagne (grandes stations de Tarentaise et de Maurienne (Courchevel, Val-d'Isère, Les Menuires)) présente des configurations cadastrales souvent mal retranscrites dans les fichiers de 1970. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Chambéry, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 29 à 35%. Les communes de Aix-les-Bains et Albertville présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 280000,
    exempleSurface: 70,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Chambéry ?",
        answer: "À Chambéry, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 32%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les biens en altitude ou en station ont-ils des spécificités cadastrales ?",
        answer: "Oui. Chalets, appartements en résidence de tourisme et bâtiments agricoles transformés en habitation (grandes stations de Tarentaise et de Maurienne (Courchevel, Val-d'Isère, Les Menuires)) ont souvent été évalués en 1970 sur des bases qui ne correspondent plus à la réalité du bien : surfaces pondérées approximatives, dépendances mal classées, éléments de confort fictifs. Notre simulateur recalcule la VLC selon la méthode officielle pour tout type de bien bâti."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (73) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "haute-savoie",
    nom: "Haute-Savoie",
    nomComplet: "Haute-Savoie (74)",
    code: "74",
    villeChef: "Annecy",
    codeInseeChef: "74010",
    region: "Auvergne-Rhône-Alpes",
    population: 830000,
    tauxCommunalMin: 12,
    tauxCommunalMax: 50,
    tauxExemple: 26,
    tauxTEOMExemple: 8,
    descriptionLocale: "Annecy applique un taux global de taxe foncière parmi les plus bas de France (~26%). L'habitat de montagne (lac d'Annecy, Genevois frontalier et vallée de Chamonix) présente des configurations cadastrales souvent mal retranscrites dans les fichiers de 1970. Les taux communaux varient de 12% à 50% selon les communes.",
    contexteFiscal: "À Annecy, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 23 à 29%. Les communes de Annemasse, Thonon-les-Bains et Chamonix présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 380000,
    exempleSurface: 68,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Annecy ?",
        answer: "À Annecy, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 26%, auquel s'ajoute la TEOM (environ 8%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les biens en altitude ou en station ont-ils des spécificités cadastrales ?",
        answer: "Oui. Chalets, appartements en résidence de tourisme et bâtiments agricoles transformés en habitation (lac d'Annecy, Genevois frontalier et vallée de Chamonix) ont souvent été évalués en 1970 sur des bases qui ne correspondent plus à la réalité du bien : surfaces pondérées approximatives, dépendances mal classées, éléments de confort fictifs. Notre simulateur recalcule la VLC selon la méthode officielle pour tout type de bien bâti."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (74) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "seine-et-marne",
    nom: "Seine-et-Marne",
    nomComplet: "Seine-et-Marne (77)",
    code: "77",
    villeChef: "Melun",
    codeInseeChef: "77288",
    region: "Île-de-France",
    population: 1420000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 44,
    tauxTEOMExemple: 10,
    descriptionLocale: "Melun applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~44%). En Île-de-France, les écarts de taux entre communes voisines sont parmi les plus marqués du pays : changer de rue peut faire varier la facture du simple au double à valeur locative égale. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Melun, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 41 à 47%. Les communes de Meaux, Chelles et Fontainebleau présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 260000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Melun ?",
        answer: "À Melun, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 44%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Pourquoi deux communes voisines ont-elles des taxes foncières si différentes ?",
        answer: "Parce que le taux communal est voté par chaque conseil municipal. En Île-de-France, les écarts entre communes limitrophes sont parmi les plus importants de France (de 15% à 55% dans le département). La base cadastrale (VLC), elle, dépend des caractéristiques du bien : c'est sur elle que porte la contestation, quel que soit le taux de votre commune."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (77) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "yvelines",
    nom: "Yvelines",
    nomComplet: "Yvelines (78)",
    code: "78",
    villeChef: "Versailles",
    codeInseeChef: "78646",
    region: "Île-de-France",
    population: 1450000,
    tauxCommunalMin: 10,
    tauxCommunalMax: 45,
    tauxExemple: 20,
    tauxTEOMExemple: 7,
    descriptionLocale: "Versailles applique un taux global de taxe foncière parmi les plus bas de France (~20%). En Île-de-France, les écarts de taux entre communes voisines sont parmi les plus marqués du pays : changer de rue peut faire varier la facture du simple au double à valeur locative égale. Les taux communaux varient de 10% à 45% selon les communes.",
    contexteFiscal: "À Versailles, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 17 à 23%. Les communes de Saint-Germain-en-Laye, Mantes-la-Jolie et Rambouillet présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 420000,
    exempleSurface: 70,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Versailles ?",
        answer: "À Versailles, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 20%, auquel s'ajoute la TEOM (environ 7%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Pourquoi deux communes voisines ont-elles des taxes foncières si différentes ?",
        answer: "Parce que le taux communal est voté par chaque conseil municipal. En Île-de-France, les écarts entre communes limitrophes sont parmi les plus importants de France (de 10% à 45% dans le département). La base cadastrale (VLC), elle, dépend des caractéristiques du bien : c'est sur elle que porte la contestation, quel que soit le taux de votre commune."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (78) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "deux-sevres",
    nom: "Deux-Sèvres",
    nomComplet: "Deux-Sèvres (79)",
    code: "79",
    villeChef: "Niort",
    codeInseeChef: "79191",
    region: "Nouvelle-Aquitaine",
    population: 374000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 9,
    descriptionLocale: "Niort applique un taux global de taxe foncière modéré (~36%). Département largement rural (Marais poitevin et bocage bressuirais), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Niort, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Bressuire et Parthenay présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 160000,
    exempleSurface: 90,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Niort ?",
        answer: "À Niort, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Niort ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Niort — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (79) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "somme",
    nom: "Somme",
    nomComplet: "Somme (80)",
    code: "80",
    villeChef: "Amiens",
    codeInseeChef: "80021",
    region: "Hauts-de-France",
    population: 570000,
    tauxCommunalMin: 20,
    tauxCommunalMax: 60,
    tauxExemple: 50,
    tauxTEOMExemple: 12,
    descriptionLocale: "Amiens applique un taux global de taxe foncière élevé (~50%). Le parc de logements anciens hérité de l'histoire industrielle (amiénoises typiques (maisons en rang étroites) et logements ouvriers du textile) est fréquemment classé dans des catégories cadastrales qui ne correspondent plus à l'état réel des biens. Les taux communaux varient de 20% à 60% selon les communes.",
    contexteFiscal: "À Amiens, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 47 à 53%. Les communes de Abbeville et Albert présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 160000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Amiens ?",
        answer: "À Amiens, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 50%, auquel s'ajoute la TEOM (environ 12%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les logements anciens du département sont-ils souvent surclassés ?",
        answer: "C'est un cas de figure récurrent. Amiénoises typiques (maisons en rang étroites) et logements ouvriers du textile : de nombreux logements ont été classés en 1970 dans des catégories cadastrales qui ne reflètent plus leur état réel. Un bien classé en catégorie 4 ou 5 qui relèverait de la catégorie 6 paie une surtaxe chaque année — d'autant plus lourde que les taux locaux sont élevés."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (80) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "tarn",
    nom: "Tarn",
    nomComplet: "Tarn (81)",
    code: "81",
    villeChef: "Albi",
    codeInseeChef: "81004",
    region: "Occitanie",
    population: 389000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 42,
    tauxTEOMExemple: 10,
    descriptionLocale: "Albi applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~42%). Les biens de caractère (maisons de brique foraine albigeoises et bastides du pays de Cocagne) présentent des surfaces pondérées et des dépendances souvent mal évaluées en 1970. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Albi, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 39 à 45%. Les communes de Castres et Gaillac présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 170000,
    exempleSurface: 88,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Albi ?",
        answer: "À Albi, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les maisons anciennes ou de caractère sont-elles souvent mal évaluées ?",
        answer: "Oui. Maisons de brique foraine albigeoises et bastides du pays de Cocagne : ces biens cumulent les sources d'erreur — dépendances comptées avec de mauvais coefficients, catégorie surestimée par rapport à l'état de 1970, éléments de confort fictifs. Le recalcul complet de la surface pondérée révèle fréquemment des écarts significatifs."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (81) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "tarn-et-garonne",
    nom: "Tarn-et-Garonne",
    nomComplet: "Tarn-et-Garonne (82)",
    code: "82",
    villeChef: "Montauban",
    codeInseeChef: "82121",
    region: "Occitanie",
    population: 262000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Montauban applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Département largement rural (vallées de la Garonne et de l'Aveyron, vergers du Quercy), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Montauban, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Castelsarrasin et Moissac présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 170000,
    exempleSurface: 88,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Montauban ?",
        answer: "À Montauban, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Montauban ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Montauban — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (82) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "vaucluse",
    nom: "Vaucluse",
    nomComplet: "Vaucluse (84)",
    code: "84",
    villeChef: "Avignon",
    codeInseeChef: "84007",
    region: "Provence-Alpes-Côte d'Azur",
    population: 560000,
    tauxCommunalMin: 20,
    tauxCommunalMax: 58,
    tauxExemple: 45,
    tauxTEOMExemple: 11,
    descriptionLocale: "Avignon applique un taux global de taxe foncière élevé (~45%). Les biens de caractère (mas provençaux du Luberon et du Ventoux, biens de caractère très recherchés) présentent des surfaces pondérées et des dépendances souvent mal évaluées en 1970. Les taux communaux varient de 20% à 58% selon les communes.",
    contexteFiscal: "À Avignon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42 à 48%. Les communes de Carpentras, Orange et Cavaillon présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 220000,
    exempleSurface: 78,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Avignon ?",
        answer: "À Avignon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 45%, auquel s'ajoute la TEOM (environ 11%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les maisons anciennes ou de caractère sont-elles souvent mal évaluées ?",
        answer: "Oui. Mas provençaux du Luberon et du Ventoux, biens de caractère très recherchés : ces biens cumulent les sources d'erreur — dépendances comptées avec de mauvais coefficients, catégorie surestimée par rapport à l'état de 1970, éléments de confort fictifs. Le recalcul complet de la surface pondérée révèle fréquemment des écarts significatifs."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (84) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "vendee",
    nom: "Vendée",
    nomComplet: "Vendée (85)",
    code: "85",
    villeChef: "La Roche-sur-Yon",
    codeInseeChef: "85191",
    region: "Pays de la Loire",
    population: 685000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 50,
    tauxExemple: 34,
    tauxTEOMExemple: 9,
    descriptionLocale: "La Roche-sur-Yon applique un taux global de taxe foncière modéré (~34%). Entre communes littorales prisées (côte de Lumière (Les Sables-d'Olonne, Saint-Jean-de-Monts) et île de Noirmoutier) et arrière-pays, les profils fiscaux varient fortement, avec une part importante de résidences secondaires. Les taux communaux varient de 15% à 50% selon les communes.",
    contexteFiscal: "À La Roche-sur-Yon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 31 à 37%. Les communes de Les Sables-d'Olonne, Challans et Saint-Gilles-Croix-de-Vie présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 220000,
    exempleSurface: 82,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à La Roche-sur-Yon ?",
        answer: "À La Roche-sur-Yon, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 34%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Ma résidence secondaire est-elle concernée par la contestation ?",
        answer: "Oui. La taxe foncière (TFPB) est due sur tout bien bâti, résidence principale ou secondaire. Vous pouvez contester la base cadastrale de votre résidence secondaire dans les mêmes conditions. La majoration de taxe d'habitation sur les résidences secondaires, appliquée dans plusieurs communes du littoral, est un impôt distinct — lui aussi assis sur la même valeur locative cadastrale."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (85) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "vienne",
    nom: "Vienne",
    nomComplet: "Vienne (86)",
    code: "86",
    villeChef: "Poitiers",
    codeInseeChef: "86194",
    region: "Nouvelle-Aquitaine",
    population: 438000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 10,
    descriptionLocale: "Poitiers applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Département largement rural (seuil du Poitou et vallée de la Vienne), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Poitiers, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Châtellerault et Montmorillon présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 160000,
    exempleSurface: 88,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Poitiers ?",
        answer: "À Poitiers, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Poitiers ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Poitiers — jusqu'à 55% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (86) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "haute-vienne",
    nom: "Haute-Vienne",
    nomComplet: "Haute-Vienne (87)",
    code: "87",
    villeChef: "Limoges",
    codeInseeChef: "87085",
    region: "Nouvelle-Aquitaine",
    population: 372000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 42,
    tauxTEOMExemple: 10,
    descriptionLocale: "Limoges applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~42%). L'agglomération concentre l'essentiel des enjeux fiscaux du département, avec des hausses de taux régulières ces dernières années. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Limoges, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 39 à 45%. Les communes de Saint-Junien et Panazol présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 150000,
    exempleSurface: 88,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Limoges ?",
        answer: "À Limoges, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "La taxe foncière a-t-elle augmenté récemment à Limoges ?",
        answer: "Comme dans la plupart des villes françaises, la facture augmente sous le double effet des hausses de taux votées localement et de la revalorisation annuelle nationale des bases (Art. 1518 bis CGI : +7,1% en 2023, +3,9% en 2024 puis 2025). La contestation de la base cadastrale reste la seule voie légale pour réduire durablement le montant."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (87) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "vosges",
    nom: "Vosges",
    nomComplet: "Vosges (88)",
    code: "88",
    villeChef: "Épinal",
    codeInseeChef: "88160",
    region: "Grand Est",
    population: 364000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 58,
    tauxExemple: 38,
    tauxTEOMExemple: 10,
    descriptionLocale: "Épinal applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~38%). L'habitat de montagne (vallées textiles vosgiennes et stations du massif (Gérardmer, La Bresse)) présente des configurations cadastrales souvent mal retranscrites dans les fichiers de 1970. Les taux communaux varient de 15% à 58% selon les communes.",
    contexteFiscal: "À Épinal, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 35 à 41%. Les communes de Saint-Dié-des-Vosges, Gérardmer et Remiremont présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 120000,
    exempleSurface: 92,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Épinal ?",
        answer: "À Épinal, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 38%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les biens en altitude ou en station ont-ils des spécificités cadastrales ?",
        answer: "Oui. Chalets, appartements en résidence de tourisme et bâtiments agricoles transformés en habitation (vallées textiles vosgiennes et stations du massif (Gérardmer, La Bresse)) ont souvent été évalués en 1970 sur des bases qui ne correspondent plus à la réalité du bien : surfaces pondérées approximatives, dépendances mal classées, éléments de confort fictifs. Notre simulateur recalcule la VLC selon la méthode officielle pour tout type de bien bâti."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (88) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "yonne",
    nom: "Yonne",
    nomComplet: "Yonne (89)",
    code: "89",
    villeChef: "Auxerre",
    codeInseeChef: "89024",
    region: "Bourgogne-Franche-Comté",
    population: 335000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 58,
    tauxExemple: 42,
    tauxTEOMExemple: 10,
    descriptionLocale: "Auxerre applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~42%). Département largement rural (vignoble de Chablis et Puisaye), il compte de nombreuses petites communes dont les taux votés compensent une base fiscale étroite. Les taux communaux varient de 15% à 58% selon les communes.",
    contexteFiscal: "À Auxerre, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 39 à 45%. Les communes de Sens et Avallon présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 130000,
    exempleSurface: 92,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Auxerre ?",
        answer: "À Auxerre, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les petites communes du département ont-elles des taux plus élevés que Auxerre ?",
        answer: "C'est fréquent. Les communes rurales, dont la base fiscale est étroite, votent souvent des taux communaux supérieurs à ceux de Auxerre — jusqu'à 58% dans le département. À l'inverse, les valeurs locatives y sont généralement plus faibles. Seul un recalcul complet de la base (VLC) croisé avec le taux réel de votre commune permet de savoir si vous payez trop."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (89) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "territoire-de-belfort",
    nom: "Territoire de Belfort",
    nomComplet: "Territoire de Belfort (90)",
    code: "90",
    villeChef: "Belfort",
    codeInseeChef: "90010",
    region: "Bourgogne-Franche-Comté",
    population: 141000,
    tauxCommunalMin: 18,
    tauxCommunalMax: 55,
    tauxExemple: 42,
    tauxTEOMExemple: 10,
    descriptionLocale: "Belfort applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~42%). Le parc de logements anciens hérité de l'histoire industrielle (bassin industriel Belfort-Montbéliard (énergie, ferroviaire)) est fréquemment classé dans des catégories cadastrales qui ne correspondent plus à l'état réel des biens. Les taux communaux varient de 18% à 55% selon les communes.",
    contexteFiscal: "À Belfort, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 39 à 45%. Les communes de Delle et Valdoie présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 140000,
    exempleSurface: 85,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Belfort ?",
        answer: "À Belfort, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 42%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Les logements anciens du département sont-ils souvent surclassés ?",
        answer: "C'est un cas de figure récurrent. Bassin industriel Belfort-Montbéliard (énergie, ferroviaire) : de nombreux logements ont été classés en 1970 dans des catégories cadastrales qui ne reflètent plus leur état réel. Un bien classé en catégorie 4 ou 5 qui relèverait de la catégorie 6 paie une surtaxe chaque année — d'autant plus lourde que les taux locaux sont élevés."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (90) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "essonne",
    nom: "Essonne",
    nomComplet: "Essonne (91)",
    code: "91",
    villeChef: "Évry-Courcouronnes",
    codeInseeChef: "91228",
    region: "Île-de-France",
    population: 1300000,
    tauxCommunalMin: 12,
    tauxCommunalMax: 50,
    tauxExemple: 40,
    tauxTEOMExemple: 9,
    descriptionLocale: "Évry-Courcouronnes applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). En Île-de-France, les écarts de taux entre communes voisines sont parmi les plus marqués du pays : changer de rue peut faire varier la facture du simple au double à valeur locative égale. Les taux communaux varient de 12% à 50% selon les communes.",
    contexteFiscal: "À Évry-Courcouronnes, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Massy, Corbeil-Essonnes et Palaiseau présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 280000,
    exempleSurface: 75,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Évry-Courcouronnes ?",
        answer: "À Évry-Courcouronnes, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Pourquoi deux communes voisines ont-elles des taxes foncières si différentes ?",
        answer: "Parce que le taux communal est voté par chaque conseil municipal. En Île-de-France, les écarts entre communes limitrophes sont parmi les plus importants de France (de 12% à 50% dans le département). La base cadastrale (VLC), elle, dépend des caractéristiques du bien : c'est sur elle que porte la contestation, quel que soit le taux de votre commune."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (91) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "hauts-de-seine",
    nom: "Hauts-de-Seine",
    nomComplet: "Hauts-de-Seine (92)",
    code: "92",
    villeChef: "Nanterre",
    codeInseeChef: "92050",
    region: "Île-de-France",
    population: 1620000,
    tauxCommunalMin: 8,
    tauxCommunalMax: 40,
    tauxExemple: 24,
    tauxTEOMExemple: 6,
    descriptionLocale: "Nanterre applique un taux global de taxe foncière parmi les plus bas de France (~24%). En Île-de-France, les écarts de taux entre communes voisines sont parmi les plus marqués du pays : changer de rue peut faire varier la facture du simple au double à valeur locative égale. Les taux communaux varient de 8% à 40% selon les communes.",
    contexteFiscal: "À Nanterre, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 21 à 27%. Les communes de Boulogne-Billancourt, Courbevoie et Neuilly-sur-Seine présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 450000,
    exempleSurface: 60,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Nanterre ?",
        answer: "À Nanterre, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 24%, auquel s'ajoute la TEOM (environ 6%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Pourquoi deux communes voisines ont-elles des taxes foncières si différentes ?",
        answer: "Parce que le taux communal est voté par chaque conseil municipal. En Île-de-France, les écarts entre communes limitrophes sont parmi les plus importants de France (de 8% à 40% dans le département). La base cadastrale (VLC), elle, dépend des caractéristiques du bien : c'est sur elle que porte la contestation, quel que soit le taux de votre commune."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (92) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "seine-saint-denis",
    nom: "Seine-Saint-Denis",
    nomComplet: "Seine-Saint-Denis (93)",
    code: "93",
    villeChef: "Bobigny",
    codeInseeChef: "93008",
    region: "Île-de-France",
    population: 1650000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 38,
    tauxTEOMExemple: 9,
    descriptionLocale: "Bobigny applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~38%). En Île-de-France, les écarts de taux entre communes voisines sont parmi les plus marqués du pays : changer de rue peut faire varier la facture du simple au double à valeur locative égale. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Bobigny, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 35 à 41%. Les communes de Saint-Denis, Montreuil et Aulnay-sous-Bois présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 250000,
    exempleSurface: 65,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Bobigny ?",
        answer: "À Bobigny, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 38%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Pourquoi deux communes voisines ont-elles des taxes foncières si différentes ?",
        answer: "Parce que le taux communal est voté par chaque conseil municipal. En Île-de-France, les écarts entre communes limitrophes sont parmi les plus importants de France (de 15% à 55% dans le département). La base cadastrale (VLC), elle, dépend des caractéristiques du bien : c'est sur elle que porte la contestation, quel que soit le taux de votre commune."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (93) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "val-de-marne",
    nom: "Val-de-Marne",
    nomComplet: "Val-de-Marne (94)",
    code: "94",
    villeChef: "Créteil",
    codeInseeChef: "94028",
    region: "Île-de-France",
    population: 1400000,
    tauxCommunalMin: 12,
    tauxCommunalMax: 50,
    tauxExemple: 36,
    tauxTEOMExemple: 8,
    descriptionLocale: "Créteil applique un taux global de taxe foncière modéré (~36%). En Île-de-France, les écarts de taux entre communes voisines sont parmi les plus marqués du pays : changer de rue peut faire varier la facture du simple au double à valeur locative égale. Les taux communaux varient de 12% à 50% selon les communes.",
    contexteFiscal: "À Créteil, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 33 à 39%. Les communes de Vitry-sur-Seine, Champigny-sur-Marne et Saint-Maur-des-Fossés présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 320000,
    exempleSurface: 65,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Créteil ?",
        answer: "À Créteil, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 8%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Pourquoi deux communes voisines ont-elles des taxes foncières si différentes ?",
        answer: "Parce que le taux communal est voté par chaque conseil municipal. En Île-de-France, les écarts entre communes limitrophes sont parmi les plus importants de France (de 12% à 50% dans le département). La base cadastrale (VLC), elle, dépend des caractéristiques du bien : c'est sur elle que porte la contestation, quel que soit le taux de votre commune."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (94) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "val-d-oise",
    nom: "Val-d'Oise",
    nomComplet: "Val-d'Oise (95)",
    code: "95",
    villeChef: "Cergy",
    codeInseeChef: "95127",
    region: "Île-de-France",
    population: 1250000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 9,
    descriptionLocale: "Cergy applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). En Île-de-France, les écarts de taux entre communes voisines sont parmi les plus marqués du pays : changer de rue peut faire varier la facture du simple au double à valeur locative égale. Les taux communaux varient de 15% à 55% selon les communes.",
    contexteFiscal: "À Cergy, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 37 à 43%. Les communes de Argenteuil, Sarcelles et Pontoise présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 280000,
    exempleSurface: 72,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Cergy ?",
        answer: "À Cergy, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 9%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "Pourquoi deux communes voisines ont-elles des taxes foncières si différentes ?",
        answer: "Parce que le taux communal est voté par chaque conseil municipal. En Île-de-France, les écarts entre communes limitrophes sont parmi les plus importants de France (de 15% à 55% dans le département). La base cadastrale (VLC), elle, dépend des caractéristiques du bien : c'est sur elle que porte la contestation, quel que soit le taux de votre commune."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (95) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "guadeloupe",
    nom: "Guadeloupe",
    nomComplet: "Guadeloupe (971)",
    code: "971",
    villeChef: "Basse-Terre",
    codeInseeChef: "97105",
    region: "Guadeloupe",
    population: 384000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 12,
    descriptionLocale: "Basse-Terre applique un taux global de taxe foncière modéré (~36%). Les taux communaux varient de 15% à 55% selon les communes du département.",
    contexteFiscal: "La taxe foncière s'applique en Guadeloupe selon le même Code Général des Impôts qu'en métropole, avec des exonérations spécifiques à l'outre-mer pour certains logements sociaux et constructions neuves. Les communes de Pointe-à-Pitre, Les Abymes et Le Gosier présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 200000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Basse-Terre ?",
        answer: "À Basse-Terre, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 12%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "La taxe foncière fonctionne-t-elle différemment en outre-mer ?",
        answer: "Le cadre légal est le même : Code Général des Impôts et Livre des Procédures Fiscales s'appliquent, et la réclamation suit la même procédure qu'en métropole (SIP compétent, délai au 31 décembre N+1). S'y ajoutent des exonérations spécifiques à l'outre-mer pour certains logements. Les bases cadastrales y comportent également des imprécisions contestables."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (971) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "martinique",
    nom: "Martinique",
    nomComplet: "Martinique (972)",
    code: "972",
    villeChef: "Fort-de-France",
    codeInseeChef: "97209",
    region: "Martinique",
    population: 360000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 12,
    descriptionLocale: "Fort-de-France applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Les taux communaux varient de 15% à 55% selon les communes du département.",
    contexteFiscal: "La taxe foncière s'applique en Martinique selon le même Code Général des Impôts qu'en métropole, avec des dispositifs d'exonération propres à l'outre-mer pour certaines constructions. Les communes de Le Lamentin et Schoelcher présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 210000,
    exempleSurface: 78,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Fort-de-France ?",
        answer: "À Fort-de-France, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 12%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "La taxe foncière fonctionne-t-elle différemment en outre-mer ?",
        answer: "Le cadre légal est le même : Code Général des Impôts et Livre des Procédures Fiscales s'appliquent, et la réclamation suit la même procédure qu'en métropole (SIP compétent, délai au 31 décembre N+1). S'y ajoutent des exonérations spécifiques à l'outre-mer pour certains logements. Les bases cadastrales y comportent également des imprécisions contestables."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (972) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "guyane",
    nom: "Guyane",
    nomComplet: "Guyane (973)",
    code: "973",
    villeChef: "Cayenne",
    codeInseeChef: "97302",
    region: "Guyane",
    population: 295000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 40,
    tauxTEOMExemple: 12,
    descriptionLocale: "Cayenne applique un taux global de taxe foncière dans la moyenne haute des villes françaises (~40%). Les taux communaux varient de 15% à 55% selon les communes du département.",
    contexteFiscal: "La taxe foncière s'applique en Guyane selon le même Code Général des Impôts qu'en métropole ; le cadastre guyanais, plus récent et parfois incomplet, génère des situations d'évaluation atypiques. Les communes de Matoury, Saint-Laurent-du-Maroni et Kourou présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 220000,
    exempleSurface: 80,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Cayenne ?",
        answer: "À Cayenne, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 40%, auquel s'ajoute la TEOM (environ 12%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "La taxe foncière fonctionne-t-elle différemment en outre-mer ?",
        answer: "Le cadre légal est le même : Code Général des Impôts et Livre des Procédures Fiscales s'appliquent, et la réclamation suit la même procédure qu'en métropole (SIP compétent, délai au 31 décembre N+1). S'y ajoutent des exonérations spécifiques à l'outre-mer pour certains logements. Les bases cadastrales y comportent également des imprécisions contestables."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (973) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "la-reunion",
    nom: "La Réunion",
    nomComplet: "La Réunion (974)",
    code: "974",
    villeChef: "Saint-Denis",
    codeInseeChef: "97411",
    region: "La Réunion",
    population: 860000,
    tauxCommunalMin: 15,
    tauxCommunalMax: 55,
    tauxExemple: 36,
    tauxTEOMExemple: 12,
    descriptionLocale: "Saint-Denis applique un taux global de taxe foncière modéré (~36%). Les taux communaux varient de 15% à 55% selon les communes du département.",
    contexteFiscal: "La taxe foncière s'applique à La Réunion selon le même Code Général des Impôts qu'en métropole, avec des exonérations spécifiques à l'outre-mer pour certains logements. Les communes de Saint-Paul, Saint-Pierre et Le Tampon présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 250000,
    exempleSurface: 75,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Saint-Denis ?",
        answer: "À Saint-Denis, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 36%, auquel s'ajoute la TEOM (environ 12%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "La taxe foncière fonctionne-t-elle différemment en outre-mer ?",
        answer: "Le cadre légal est le même : Code Général des Impôts et Livre des Procédures Fiscales s'appliquent, et la réclamation suit la même procédure qu'en métropole (SIP compétent, délai au 31 décembre N+1). S'y ajoutent des exonérations spécifiques à l'outre-mer pour certains logements. Les bases cadastrales y comportent également des imprécisions contestables."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (974) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  },
  {
    slug: "mayotte",
    nom: "Mayotte",
    nomComplet: "Mayotte (976)",
    code: "976",
    villeChef: "Mamoudzou",
    codeInseeChef: "97611",
    region: "Mayotte",
    population: 310000,
    tauxCommunalMin: 10,
    tauxCommunalMax: 50,
    tauxExemple: 26,
    tauxTEOMExemple: 10,
    descriptionLocale: "Mamoudzou applique un taux global de taxe foncière parmi les plus bas de France (~26%). Les taux communaux varient de 10% à 50% selon les communes du département.",
    contexteFiscal: "À Mayotte, département depuis 2011, la fiscalité foncière de droit commun s'applique progressivement ; le cadastre, récent, comporte encore de nombreuses imprécisions d'évaluation. Les communes de Koungou et Dzaoudzi présentent chacune leur propre profil de taux. Comme partout en France, les bases cadastrales établies en 1970 n'ont jamais fait l'objet d'une révision générale : les erreurs de surface pondérée, de catégorie ou d'éléments de confort restent fréquentes — et contestables.",
    exemplePrix: 180000,
    exempleSurface: 75,
    faqLocale: [
      {
        question: "Quel est le taux de taxe foncière à Mamoudzou ?",
        answer: "À Mamoudzou, le taux global de taxe foncière (commune + intercommunalité) est de l'ordre de 26%, auquel s'ajoute la TEOM (environ 10%). Chaque commune vote son taux annuellement : notre simulateur récupère le taux exact de votre commune via l'API DGFiP (data.economie.gouv.fr)."
      },
      {
        question: "La taxe foncière fonctionne-t-elle différemment en outre-mer ?",
        answer: "Le cadre légal est le même : Code Général des Impôts et Livre des Procédures Fiscales s'appliquent, et la réclamation suit la même procédure qu'en métropole (SIP compétent, délai au 31 décembre N+1). S'y ajoutent des exonérations spécifiques à l'outre-mer pour certains logements. Les bases cadastrales y comportent également des imprécisions contestables."
      },
      {
        question: "Comment contester ma taxe foncière dans le département (976) ?",
        answer: "La procédure est nationale : réclamation contentieuse auprès du SIP (Service des Impôts des Particuliers) dont dépend votre bien, avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Notre plateforme recalcule votre VLC selon la méthode officielle DGFiP, quantifie l'écart éventuel et génère automatiquement le dossier complet."
      }
    ]
  }
];

export function getDepartementBySlug(slug: string): DepartementData | undefined {
  return DEPARTEMENTS.find((d) => d.slug === slug);
}
