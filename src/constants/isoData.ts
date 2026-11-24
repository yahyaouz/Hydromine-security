import type { EtapeCycleDeVie, EtapeCycleDeVieAncienne } from '../types';

export interface IsoSiteDetail {
  text: string;
  badge?: "CRITIQUE" | "PRIORITAIRE" | "NORMAL";
}

export interface IsoDetail {
  id: string;
  title: string;
  subtitle: string;
  desc: string;
  badgeColor: string;
  sites: string;
  cestQuoi: string;
  exigences: string[];
  parChantier: {
    SMI: IsoSiteDetail;
    OUMEJRANE: IsoSiteDetail;
    KOUDIA: IsoSiteDetail;
    "BOU-AZZER": IsoSiteDetail;
    OUANSIMI: IsoSiteDetail;
  };
  documentations: string[];
  kpis: string[];
  modulesPlatforme: string[];
}

export const ISO_DETAILS: IsoDetail[] = [
  {
    id: "iso-45001",
    title: "ISO 45001",
    subtitle: "Santé & Sécurité au Travail",
    desc: "Structure clé intégrée pour le management des risques géotechniques, foration sous eau et contrôle de l'empoussièrement en milieu confiné.",
    badgeColor: "bg-[#1a7abe] text-white",
    sites: "Tous les sites Excellence",
    cestQuoi: "La norme internationale de référence pour le management de la santé et de la sécurité au travail : elle fixe les exigences d'un système de management de la S&ST. Elle impose une approche systématique : identifier les dangers AVANT les accidents, pas après. Excellence l'utilise pour structurer et prouver sa maîtrise des risques sur ses chantiers souterrains.",
    exigences: [
      "Établir un processus continu et proactif d'identification des dangers et d'évaluation des risques (6.1.2)",
      "Déterminer les exigences légales et autres exigences applicables et y avoir accès (6.1.3)",
      "Consulter les travailleurs non encadrants et les faire participer ; lever les obstacles à la participation, dont les représailles (5.4)",
      "Définir les compétences, assurer la sensibilisation des travailleurs, y compris leur capacité à se retirer d'une situation dangereuse (7.2, 7.3)",
      "Préparer les situations d'urgence et s'exercer périodiquement (8.2)",
      "Maîtriser les achats et la sous-traitance et coordonner avec les autres employeurs présents sur le lieu de travail (8.1.1, 8.1.4)",
      "Réaliser des audits internes à des intervalles planifiés (9.2) et une revue de direction à des intervalles planifiés (9.3)",
      "Traiter les événements et non-conformités : cause, action corrective, vérification de l'efficacité (10.2)"
    ],
    parChantier: {
      SMI: {
        text: "DIR obligatoire pour purge (secteurs Imiter 1/2/Est), boulonnage Split Set, tir à l'explosif, LHD ST2D/ST2G. Permis de travail pour espaces confinés et travaux en hauteur.",
        badge: "PRIORITAIRE"
      },
      OUMEJRANE: {
        text: "DIR pour foration, minage, chargement. Procédure premiers secours renforcée (protocole blessé au fond). Plan d'évacuation sur fond de carte galeries.",
        badge: "NORMAL"
      },
      KOUDIA: {
        text: "DIR pour le marinage (LHD), la stabilité des fronts d'avancement et la circulation des engins. Indicateurs d'avancement sécurisé.",
        badge: "NORMAL"
      },
      "BOU-AZZER": {
        text: "DIR arsenic OBLIGATOIRE. Procédure de décontamination formalisée. Surveillance médicale annuelle de chaque agent (arsenic urinaire). Foration sous eau systématique documentée. Soutènement continu des galeries (pansements).",
        badge: "NORMAL"
      },
      OUANSIMI: {
        text: "DIR exhaure et pompage, soutènement galeries, circulation engins. Procédure inondation et gestion des eaux.",
        badge: "NORMAL"
      }
    },
    documentations: [
      "Registre d'accidents/incidents/quasi-accidents (module Événements ✓)",
      "Registre de sensibilisations avec signatures présents (module Culture & Formations ✓)",
      "Rapports d'audits internes (module Audits HSE ✓)",
      "Plans d'actions correctives avec délais et responsables (module CAPA ✓)",
      "Fiches d'identification des risques par poste",
      "Permis de travaux spéciaux (espaces confinés, hauteur, explosifs)",
      "Rapports mensuels HSE avec KPIs (module Présentations ✓)"
    ],
    kpis: [
      "TF1 (Taux de Fréquence des accidents avec arrêt) → objectif interne < 5",
      "TF2 (Taux de Fréquence tous accidents) → objectif interne < 10",
      "TG (Taux de Gravité) → objectif interne < 0,5",
      "Taux de réalisation des sensibilisations → objectif interne ≥ 90%",
      "Taux de clôture des CAPA dans les délais → objectif interne ≥ 80%",
      "Nombre d'audits réalisés vs planifiés → objectif interne 100%",
      "Jours sans accident (compteur) → maximum possible"
    ],
    modulesPlatforme: [
      "Audits HSE ✓",
      "Événements & Accidents ✓",
      "Sensibilisations ✓",
      "Plans d'Actions ✓",
      "Présentations Mensuelles ✓",
      "Score Sécurité ✓"
    ]
  },
  {
    id: "iso-14001",
    title: "ISO 14001",
    subtitle: "Management Environnemental",
    desc: "Gestion des déblais issus du marinage, des déchets de chantier, des déversements accidentels et des poussières ; réduction de l'impact environnemental de nos activités.",
    badgeColor: "bg-emerald-600 text-white",
    sites: "Priorité BOU-AZZER, OUANSIMI — Tous sites",
    cestQuoi: "La norme internationale pour gérer l'impact de nos activités sur l'environnement. En mine souterraine, nos activités génèrent des poussières, des déchets de chantier (huiles usées, batteries, emballages), des risques de déversement et une consommation d'eau de foration. L'ISO 14001 demande d'identifier ces aspects, de les maîtriser et de les améliorer.",
    exigences: [
      "Identification de tous les aspects environnementaux significatifs : eau, air, sol, déchets, énergie",
      "Eaux rencontrées en galerie : pompage vers le point de collecte désigné par le donneur d'ordre ; aucun traitement ni rejet par Hydromines",
      "Gestion des déchets de chantier : huiles usées, batteries, emballages d'explosifs ; destination des déblais du marinage fixée par le donneur d'ordre",
      "Contrôle des émissions de poussières : foration sous eau, brumisateurs, masques P3",
      "Suivi de consommation des carburants et lubrifiants (liaison avec plateforme Carburants)",
      "Procédure de gestion des déversements accidentels (fuel, huile hydraulique ISO 68)",
      "Sensibilisation environnementale obligatoire pour tous les agents"
    ],
    parChantier: {
      SMI: {
        text: "Poussières lors de la foration (buse d'eau sur foreuse), collecte des huiles usées des engins de marinage, pompage local des venues d'eau vers le point désigné par le donneur d'ordre.",
        badge: "NORMAL"
      },
      OUMEJRANE: {
        text: "Déchets de forage, poussières en galerie, pompage local des venues d'eau vers le point désigné par le donneur d'ordre.",
        badge: "NORMAL"
      },
      KOUDIA: {
        text: "Gestion des déblais du marinage selon les consignes du donneur d'ordre, prévention des fuites d'huile, poussières.",
        badge: "NORMAL"
      },
      "BOU-AZZER": {
        text: "Maîtrise de l'exposition à l'arsenic (foration sous eau systématique documentée à chaque poste, décontamination, EPI), déchets dangereux de chantier, pompage local des eaux vers le réseau du donneur d'ordre sans traitement ni rejet par Hydromines.",
        badge: "CRITIQUE"
      },
      OUANSIMI: {
        text: "À Ouansimi, Hydromines assure l'exhaure (pompage des venues d'eau) ; prévention des fuites d'huile et de carburant, déchets de chantier.",
        badge: "NORMAL"
      }
    },
    documentations: [
      "Registre des aspects environnementaux significatifs",
      "Bordereaux de suivi des déchets dangereux (huiles, batteries, emballages explosifs)",
      "Relevés de consommation eau/carburant/énergie mensuels",
      "Registre des interventions d'arrosage et foration sous eau",
      "Rapports déversements accidentels et actions correctives",
      "Registre de sensibilisation environnementale"
    ],
    kpis: [
      "Taux de foration sous eau documentée → objectif interne 100%",
      "Taux de collecte des déchets dangereux de chantier → objectif interne 100%",
      "Nombre de déversements accidentels d'hydrocarbures → objectif interne 0",
      "Contrôle exposition arsenic BOU-AZZER : 100% des postes sous eau",
      "Consommation carburant par mètre foré (efficience)",
      "Sensibilisations environnementales réalisées vs planifiées → objectif interne 100%"
    ],
    modulesPlatforme: [
      "Environnement & Monitoring ✓",
      "Carburants & Lubrifiants (liaison) ✓",
      "Sensibilisations Culture ✓",
      "Audits HSE ✓"
    ]
  },
  {
    id: "iso-9001",
    title: "ISO 9001",
    subtitle: "Gestion de la Qualité",
    desc: "Traçabilité rigoureuse des caractéristiques géologiques rencontrées, des mètres linéaires avancés et de la conformité des galeries au profil et au soutènement prescrits.",
    badgeColor: "bg-amber-600 text-white",
    sites: "Tous les sites Excellence",
    cestQuoi: "La norme de gestion de la qualité des processus. En exploitation minière sous-traitée, elle garantit que nos opérations (forage, minage, boulonnage, chargement) sont réalisées de manière reproductible, traçable et conforme aux exigences du donneur d'ordre. C'est la norme qui répond à la question : \"Est-ce qu'Excellence travaille toujours de la même façon, avec les mêmes standards, sur tous ses sites ?\"",
    exigences: [
      "Procédures opérationnelles standardisées pour chaque tâche critique (forage, minage, purge, boulonnage)",
      "Contrôle qualité des matériaux utilisés (explosifs, boulons Split Set, résine, EPI)",
      "Traçabilité des interventions : qui a foré quoi, quand, avec quelle machine",
      "Gestion des non-conformités : si un trou de forage n'est pas aux cotes, procédure de correction",
      "Étalonnage et vérification des équipements de mesure (sonomètre, analyseur air, débitmètre exhaure)",
      "Revue des exigences du donneur d'ordre avant démarrage : est-ce qu'on a bien compris ce qu'on doit faire ?",
      "Retour d'expérience : après chaque incident ou non-conformité, analyse des causes et actions"
    ],
    parChantier: {
      SMI: {
        text: "Conformité des plans de tir (maillage, profondeur, bourrage), rendement boulon (traction > 8 tonnes), qualité purge (100% du front avant reprise).",
        badge: "NORMAL"
      },
      OUMEJRANE: {
        text: "Qualité du forage (déviation < 5%), conformité minage (fragmentation cible), compte-rendu chargement.",
        badge: "NORMAL"
      },
      KOUDIA: {
        text: "Traçabilité des mètres linéaires avancés vs objectif planifié, qualité de fragmentation, rapports d'écarts.",
        badge: "NORMAL"
      },
      "BOU-AZZER": {
        text: "Conformité foration sous eau (documented), qualité des EPI P3 (date péremption, certification), traçabilité décontamination agents.",
        badge: "NORMAL"
      },
      OUANSIMI: {
        text: "Conformité soutènement, qualité pompage exhaure, rapports réalisation journalière.",
        badge: "NORMAL"
      }
    },
    documentations: [
      "Fiches de poste journalières (qui, quoi, où, combien)",
      "Rapports de non-conformité avec actions correctives",
      "Registre étalonnage équipements",
      "Comptes-rendus de réunion de performance",
      "Rapports de réalisation vs planification (lien plateforme Production)"
    ],
    kpis: [
      "Taux de réalisation objectives de forage (m forés / m planifiés) → objectif ≥ 95%",
      "Taux de non-conformités détectées → suivi mensuel",
      "Délai moyen clôture non-conformités → objectif < 15 jours",
      "Taux de traçabilité des interventions → objectif 100%"
    ],
    modulesPlatforme: [
      "Présentations Mensuelles ✓",
      "Audits HSE ✓",
      "Plans d'Actions CAPA ✓",
      "Plateforme Production (liaison future) ✓"
    ]
  },
  {
    id: "oit-c176",
    title: "OIT C176",
    subtitle: "Convention Internationale Minière",
    desc: "Convention internationale de l'OIT sur la sécurité et la santé dans les mines (1995), utilisée ici comme référence internationale de bonnes pratiques.",
    badgeColor: "bg-purple-600 text-white",
    sites: "Tous les sites Excellence",
    cestQuoi: "Convention de l'Organisation internationale du Travail consacrée aux mines (1995). Sa force juridique au Maroc dépend de sa ratification, à confirmer par le responsable juridique ; elle sert ici de référence internationale de bonnes pratiques.",
    exigences: [
      "Se retirer d'une situation dangereuse : principe repris par l'ISO 45001 §7.3 e) (sensibilisation) et §5.4 (participation)",
      "Équipements de protection individuelle mis à disposition selon l'évaluation des risques (ISO 45001 §6.1.2, §8.1.2)",
      "Compétences et formation avant l'affectation (ISO 45001 §7.2)",
      "Plan d'urgence et exercices périodiques (ISO 45001 §8.2)",
      "Déclaration et enquête des événements (ISO 45001 §10.2)",
      "Surveillance de l'exposition et suivi de santé selon l'évaluation des risques (ISO 45001 §6.1.2, §9.1.1)"
    ],
    parChantier: {
      SMI: {
        text: "Auto-sauveteurs CO (gaz de tir), plan d'évacuation par niveau, point de rassemblement fond identifié.",
        badge: "NORMAL"
      },
      OUMEJRANE: {
        text: "Plan premiers secours fond (secouriste désigné par poste), auto-sauveteurs, numéro d'urgence surface affiché.",
        badge: "NORMAL"
      },
      KOUDIA: {
        text: "Plan d'évacuation des galeries d'avancement, signalisation des itinéraires de secours, extincteurs aux points stratégiques.",
        badge: "NORMAL"
      },
      "BOU-AZZER": {
        text: "Surveillance de l'exposition (arsenic), auto-sauveteurs et masques P3, douche et vestiaires après le poste.",
        badge: "CRITIQUE"
      },
      OUANSIMI: {
        text: "Plan d'urgence venue d'eau (pompage d'urgence), procédure d'alerte, auto-sauveteurs.",
        badge: "NORMAL"
      }
    },
    documentations: [
      "Registre des formations induction (signé par chaque agent)",
      "Attestations remise EPI (agent signe à chaque remise)",
      "Registre des auto-sauveteurs (vérification mensuelle, date péremption)",
      "Comptes-rendus exercices d'évacuation annuels",
      "Fiches de visite médicale annuelle par agent",
      "Déclarations d'événements selon la procédure du site et la réglementation applicable",
      "Registre des inspections terrain (visite HSE hebdomadaire documentée)"
    ],
    kpis: [
      "Taux de couverture EPI → objectif interne 100% des agents équipés",
      "Taux de formation induction → objectif interne 100% des nouvelles recrues",
      "Délai de déclaration des événements → objectif interne",
      "Taux de réalisation visites médicales annuelles → objectif interne 100%",
      "Vérification auto-sauveteurs → objectif interne 100% fonctionnels chaque mois"
    ],
    modulesPlatforme: [
      "Effectifs & Travailleurs ✓",
      "Événements & Accidents ✓",
      "Culture & Formations (induction) ✓",
      "Référentiel Légal ✓"
    ]
  },
  {
    id: "iso-11612",
    title: "ISO 11612",
    subtitle: "Protection Chaleur & Flamme",
    desc: "Normes de conformité des combinaisons de protection thermique portées par les boutefeux lors des tirs et des opérations à proximité des fronts chauds.",
    badgeColor: "bg-orange-600 text-white",
    sites: "Tous sites — Priorité SMI, OUMEJRANE, BOU-AZZER",
    cestQuoi: "Norme internationale sur les vêtements de protection contre la chaleur et les flammes. En mine souterraine, le principal risque thermique lié à cette norme concerne les boutefeux lors des opérations de tir, et les agents travaillant à proximité immédiate d'un front chaud après abattage (roches à haute température dans certains gisements). Elle définit les niveaux de protection A1/A2/B/C/D/E/F selon le type de risque thermique.",
    exigences: [
      "Combinaisons des boutefeux doivent être certifiées ISO 11612 ou EN 11612 (niveau minimum A1+B1+C1)",
      "Vérification de la certification sur l'étiquette de chaque combinaison avant achat",
      "Remplacement obligatoire si dommage thermique visible (brûlure, déchirure, décoloration)",
      "Formation du boutefeu sur les limites de protection de sa combinaison",
      "Stockage correct des combinaisons (pas de contact avec solvants ou hydrocarbures qui dégradent le traitement ignifuge)",
      "Lavage selon instructions fabricant (détergents incorrects détruisent le traitement)"
    ],
    parChantier: {
      SMI: {
        text: "Boutefeux secteurs Imiter 1/2/Est — combinaisons ISO 11612 vérifiées à chaque prise de poste. Pas de travail au front dans les 30 minutes post-tir sans EPI thermique.",
        badge: "PRIORITAIRE"
      },
      OUMEJRANE: {
        text: "Même exigence boutefeux. Vérification combinaisons dans registre EPI.",
        badge: "NORMAL"
      },
      KOUDIA: {
        text: "Boutefeux foration et tir — combinaisons certifiées. Zones chaudes près des fronts d'avancement.",
        badge: "NORMAL"
      },
      "BOU-AZZER": {
        text: "Combinaisons doivent être ÉGALEMENT résistantes aux poussières arsenicales (double protection) — chercher combinaisons certifiées ISO 11612 + barrière chimique.",
        badge: "NORMAL"
      },
      OUANSIMI: {
        text: "Même exigence boutefeux standard.",
        badge: "NORMAL"
      }
    },
    documentations: [
      "Registre EPI avec numéro de série et date de mise en service de chaque combinaison",
      "Copie certificat ISO 11612 du fournisseur pour chaque lot acheté",
      "Registre de lavage et d'inspection des combinaisons",
      "Rapport de remplacement avec justification"
    ],
    kpis: [
      "Taux de combinaisons certifiées ISO 11612 → objectif 100% boutefeux",
      "Taux d'inspection mensuelle des combinaisons → objectif 100%",
      "Nombre de combinaisons remplacées pour dommage → suivi mensuel"
    ],
    modulesPlatforme: [
      "Capital Technique & VGP ✓",
      "Effectifs (registre EPI) ✓",
      "Audits HSE (vérification terrain) ✓"
    ]
  },
  {
    id: "iso-16972",
    title: "ISO 16972 / EN 149",
    subtitle: "Protection Respiratoire P3/FFP3",
    desc: "Standardisation des demi-masques filtrants P3/FFP3 obligatoires face aux poussières d'arsenic et de silice. Le FFP2 est strictement insuffisant sur BOU-AZZER.",
    badgeColor: "bg-red-700 text-white",
    sites: "Priorité absolue BOU-AZZER — Applicable tous sites",
    cestQuoi: "La norme internationale sur les appareils de protection respiratoire. EN 149 est la norme européenne pour les masques filtrants (FFP1/FFP2/FFP3). ISO 16972 est le cadre international de terminologie et exigences. En mine souterraine, la protection respiratoire est une question de vie ou de mort à long terme — silicose, arsenicose, pneumoconiose sont des maladies professionnelles irréversibles qui tuent lentement. Le choix du bon masque est critique.",
    exigences: [
      "FFP1 : protection basique, poussières non toxiques. Insuffisant pour mines souterraines.",
      "FFP2 : protection 94% des particules. Insuffisant pour BOU-AZZER (arsenic).",
      "FFP3 : protection 99% des particules. OBLIGATOIRE sur BOU-AZZER et lors de toute foration sans eau.",
      "Masque demi-face P3 (réutilisable avec filtre P3) : recommandé pour exposition longue durée",
      "Vérification d'étanchéité du masque à chaque mise en place (test pression positive/négative)",
      "Rasage obligatoire pour les porteurs de masque (barbe = fuite)",
      "Date de péremption des filtres P3 à respecter (6 mois maximum après ouverture)",
      "Formation obligatoire sur la mise en place, le retrait et le nettoyage des masques",
      "Stockage masques et filtres dans un endroit propre, sec, à l'abri de la chaleur"
    ],
    parChantier: {
      SMI: {
        text: "FFP2 minimum en permanence au fond, FFP3 lors de la foration et du minage. Auto-sauveteurs CO en plus pour les gaz de tir.",
        badge: "NORMAL"
      },
      OUMEJRANE: {
        text: "FFP2 minimum, FFP3 lors foration. Silice présente dans certains faciès.",
        badge: "NORMAL"
      },
      KOUDIA: {
        text: "FFP2 minimum, FFP3 lors foration et chargement (poussières d'abattage).",
        badge: "NORMAL"
      },
      "BOU-AZZER": {
        text: "FFP3 ou demi-masque P3 OBLIGATOIRE EN PERMANENCE au fond. FFP2 INTERDIT comme seule protection. Foration UNIQUEMENT sous eau (réduit poussières à la source). Filtre P3 à changer dès coloration ou difficulté respiratoire. Surveillance arsenic urinaire semestrielle.",
        badge: "CRITIQUE"
      },
      OUANSIMI: {
        text: "FFP2 minimum, FFP3 lors foration.",
        badge: "NORMAL"
      }
    },
    documentations: [
      "Registre de distribution des masques et filtres par agent et par poste",
      "Fiche de formation \"port du masque\" signée par chaque agent",
      "Registre de vérification des dates de péremption des filtres",
      "Résultats analyses arsenic urinaire agents BOU-AZZER (confidentiel médical)",
      "Rapport de contrôle de qualité de l'air (concentration poussières en mg/m³)"
    ],
    kpis: [
      "Taux d'agents équipés de la protection respiratoire adaptée → objectif 100%",
      "Mesures d'exposition (poussières, arsenic) reçues du donneur d'ordre et comparées à la limite réglementaire applicable",
      "Taux de renouvellement filtres P3 dans les délais → objectif 100%",
      "Taux de formation \"port du masque\" → objectif 100% des agents fond"
    ],
    modulesPlatforme: [
      "Culture & Formations (ET21 Arsenic, ET24 Surdité) ✓",
      "Effectifs (registre EPI) ✓",
      "Audits HSE ✓",
      "Capital Technique ✓"
    ]
  }
];

// Cycle de vie d'un mètre de galerie Hydromines : 7 étapes + l'entretien tout au long du cycle
// (ISO 14001:2026 §6.1.2 note 1 : matières premières, conception, production, transport/livraison, utilisation, fin de vie ;
//  annexe A.6.1.2 : exploitation et maintenance des installations). Méthode Hydromines du 23 novembre 2026.
export const ETAPES_CYCLE_DE_VIE: readonly EtapeCycleDeVie[] = [
  'APPROVISIONNER',
  'PREPARER',
  'TRANSPORTER',
  'CREUSER',
  'DEBLAYER',
  'REMETTRE',
  'ELIMINER',
  'ENTRETENIR'
] as const;

export const ETAPES_CYCLE_DE_VIE_LABELS: Record<EtapeCycleDeVie, string> = {
  APPROVISIONNER: "1. Approvisionner (matières premières) : explosifs et gasoil achetés au donneur d'ordre ; boulons, grillage, air, eau et électricité fournis par lui ; huiles, graisses, filtres, pièces, taillants et barres achetés à nos fournisseurs",
  PREPARER: '2. Préparer (conception) : plans de tir et de foration, méthodes de travail',
  TRANSPORTER: "3. Transporter : explosifs du dépôt central du donneur d'ordre jusqu'au front, gasoil jusqu'aux engins, déplacement des engins et des équipes",
  CREUSER: "4. Creuser (production) : foration, chargement et tir, aérage après le tir, purge, boulonnage, pompage de l'exhaure",
  DEBLAYER: "5. Déblayer : marinage par nos engins vers les cheminées ou anciennes galeries désignées par le donneur d'ordre",
  REMETTRE: '6. Remettre (livraison) : galerie remise propre à la fin des travaux (sans déchets, sans fuite, sans explosif non tiré)',
  ELIMINER: "7. Éliminer (fin de vie) : huiles usagées, filtres, chiffons souillés, emballages d'explosifs, ferrailles, pneus, batteries, matériel réformé",
  ENTRETENIR: "↻ Entretenir (tout au long du cycle) : atelier (vidanges, lavage, fosse des engins) et parking Hydromines (cuve de gasoil, douches, eaux usées, magasin, bureaux)"
};

export const ETAPES_CYCLE_DE_VIE_COURT: Record<EtapeCycleDeVie, string> = {
  APPROVISIONNER: 'Approvisionner',
  PREPARER: 'Préparer',
  TRANSPORTER: 'Transporter',
  CREUSER: 'Creuser',
  DEBLAYER: 'Déblayer',
  REMETTRE: 'Remettre',
  ELIMINER: 'Éliminer',
  ENTRETENIR: 'Entretenir'
};

export const ETAPES_ANCIENNES_LABELS: Record<EtapeCycleDeVieAncienne, string> = {
  ACHATS_APPROVISIONNEMENT: 'Achats & Approvisionnement',
  ACTIVITE_GALERIE: 'Activités minières en galerie',
  LOGISTIQUE_MATERIEL: 'Logistique & Maintenance du matériel',
  FIN_DE_VIE_DECHETS: 'Fin de vie & Déchets',
  INSTALLATIONS_SURFACE: 'Parking Hydromines (surface)'
};

// Correspondance des anciennes étapes : null quand l'ancienne étape couvre plusieurs nouvelles (à reclasser à la main)
const ETAPES_ANCIENNES_VERS_NOUVELLES: Record<EtapeCycleDeVieAncienne, EtapeCycleDeVie | null> = {
  ACHATS_APPROVISIONNEMENT: 'APPROVISIONNER',
  ACTIVITE_GALERIE: 'CREUSER',
  LOGISTIQUE_MATERIEL: null,
  FIN_DE_VIE_DECHETS: 'ELIMINER',
  INSTALLATIONS_SURFACE: 'ENTRETENIR'
};

export const estEtapeAncienne = (code?: string | null): code is EtapeCycleDeVieAncienne =>
  Boolean(code) && Object.prototype.hasOwnProperty.call(ETAPES_ANCIENNES_LABELS, code as string);

// Ramène une étape (nouvelle ou ancienne) à une étape du cycle actuel, ou null si elle est à reclasser
export const normaliserEtapeCycleDeVie = (code?: string | null): EtapeCycleDeVie | null => {
  if (!code) return null;
  if ((ETAPES_CYCLE_DE_VIE as readonly string[]).includes(code)) return code as EtapeCycleDeVie;
  if (estEtapeAncienne(code)) return ETAPES_ANCIENNES_VERS_NOUVELLES[code];
  return null;
};

