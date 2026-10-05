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
    sites: "Tous les chantiers Excellence",
    cestQuoi: "La norme internationale de référence pour le management de la santé et sécurité au travail. Elle remplace OHSAS 18001 depuis 2018. Elle impose une approche systématique : identifier les risques AVANT les accidents, pas après. Pour Excellence sous-traitant minier, c'est notre certificat de sérieux — sans elle, pas d'accès aux grands donneurs d'ordre comme Managem, CMG, ou SMI.",
    exigences: [
      "Identification et évaluation de TOUS les risques au fond avant chaque poste (Document d'Identification des Risques — DIR)",
      "Plan de prévention signé par le donneur d'ordre et Excellence avant démarrage des travaux",
      "Revue de direction mensuelle avec les indicateurs TF1, TG, nombre d'accidents, quasi-accidents, audits",
      "Programme de formation obligatoire pour TOUS les nouveaux entrants (induction HSE ≥ 8h)",
      "Audit interne HSE minimum 1 fois par trimestre par chantier",
      "Procédures d'urgence affichées et connues de tous les agents (plan d'évacuation fond)",
      "Consultation et participation des travailleurs : le mineur doit pouvoir signaler un danger SANS CRAINTE",
      "Droit de retrait : tout travailleur peut quitter une zone dangereuse sans sanction — c'est un DROIT légal",
      "Sous-traitants : Excellence est responsable de la sécurité de ses propres agents même chez le donneur d'ordre"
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
        text: "DIR pour extraction LHD haute capacité, stabilité des fronts d'abattage, circulation engins. Indicateurs de rendement sécurisé.",
        badge: "NORMAL"
      },
      "BOU-AZZER": {
        text: "DIR arsenic OBLIGATOIRE. Procédure de décontamination formalisée. Surveillance médicale annuelle de chaque agent (arsenic urinaire). Foration sous eau systématique documentée.",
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
      "TF1 (Taux de Fréquence des accidents avec arrêt) → objectif < 5",
      "TF2 (Taux de Fréquence tous accidents) → objectif < 10",
      "TG (Taux de Gravité) → objectif < 0,5",
      "Taux de réalisation des sensibilisations → objectif ≥ 90%",
      "Taux de clôture des CAPA dans les délais → objectif ≥ 80%",
      "Nombre d'audits réalisés vs planifiés → objectif 100%",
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
    desc: "Normes de gestion des déblais issus du marinage et des eaux d'exhaure de chantier et réduction de l'éco-impact.",
    badgeColor: "bg-emerald-600 text-white",
    sites: "Priorité BOU-AZZER, OUANSIMI — Tous sites",
    cestQuoi: "La norme internationale pour gérer l'impact de nos activités sur l'environnement. En mine souterraine, on produit des déchets toxiques (eaux arsenicales à BOU-AZZER), on consomme de l'eau souterraine (exhaure), on génère des poussières. ISO 14001 impose de mesurer, contrôler et réduire ces impacts. Managem l'exige déjà pour tous ses sous-traitants sur BOU-AZZER.",
    exigences: [
      "Identification de tous les aspects environnementaux significatifs : eau, air, sol, déchets, énergie",
      "Plan de gestion des eaux d'exhaure : où vont les eaux pompées ? Traitement avant rejet ?",
      "Gestion des déchets miniers : stériles, huiles usées, batteries, emballages explosifs",
      "Contrôle des émissions de poussières : foration sous eau, brumisateurs, masques P3",
      "Suivi de consommation des carburants et lubrifiants (liaison avec plateforme Carburants)",
      "Procédure de gestion des déversements accidentels (fuel, huile hydraulique ISO 68)",
      "Sensibilisation environnementale obligatoire pour tous les agents"
    ],
    parChantier: {
      SMI: {
        text: "Gestion des eaux de mine (exhaure vers bassin de décantation), poussières lors foration (buse d'eau sur foreuse), huiles LHD ST2D/ST2G (collecte huiles usées).",
        badge: "NORMAL"
      },
      OUMEJRANE: {
        text: "Gestion des eaux souterraines, déchets de forage, poussières galeries.",
        badge: "NORMAL"
      },
      KOUDIA: {
        text: "Impact de l'avancement des galeries sur la stabilité du terrain, gestion des déblais, eaux de ruissellement.",
        badge: "NORMAL"
      },
      "BOU-AZZER": {
        text: "Eaux d'exhaure arsenicales interdites de rejet direct. Bassin de traitement obligatoire. Contrôle arsenic dans l'air (valeur limite : 0,01 mg/m³). Poussières arsenicales = déchets dangereux classe 1. Foration SOUS EAU documentée à chaque poste.",
        badge: "CRITIQUE"
      },
      OUANSIMI: {
        text: "Gestion exhaure, prévention pollution nappe phréatique, déchets solides.",
        badge: "NORMAL"
      }
    },
    documentations: [
      "Registre des aspects environnementaux significatifs",
      "Bordereaux de suivi des déchets dangereux (huiles, batteries, emballages explosifs)",
      "Relevés de consommation eau/carburant/énergie mensuels",
      "Résultats analyses eau d'exhaure (pH, arsenic, métaux lourds) pour BOU-AZZER",
      "Rapports déversements accidentels et actions correctives",
      "Registre de sensibilisation environnementale"
    ],
    kpis: [
      "Volume eau d'exhaure pompée et traitée (m³/mois) par site",
      "Taux de collecte des déchets dangereux → objectif 100%",
      "Nombre de déversements accidentels → objectif 0",
      "Concentration arsenic air BOU-AZZER → < 0,01 mg/m³",
      "Consommation carburant par mètre foré (efficience)",
      "Nombre de sensibilisations environnementales réalisées/mois"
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
    sites: "Tous les chantiers Excellence",
    cestQuoi: "La norme de gestion de la qualité des processus. En exploitation minière sous-traitée, elle garantit que nos opérations (forage, minage, boulonnage, chargement) sont réalisées de manière reproductible, traçable et conforme aux exigences du donneur d'ordre. C'est la norme qui répond à la question : \"Est-ce qu'Excellence travaille toujours de la même façon, avec les mêmes standards, sur tous ses chantiers ?\"",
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
    desc: "Code de loi de l'Organisation Internationale du Travail régissant les droits aux retraits d'urgence et à la double protection active au fond.",
    badgeColor: "bg-purple-600 text-white",
    sites: "Tous les chantiers Excellence",
    cestQuoi: "La convention internationale de l'Organisation Internationale du Travail spécifiquement dédiée aux mines. Ratifiée par le Maroc en 2013. C'est la loi internationale au-dessus de tout — elle définit les droits fondamentaux du mineur marocain. Contrairement aux normes ISO (volontaires), la C176 est un engagement d'État que le Maroc a signé. Tout employeur minier marocain est légalement tenu de la respecter.",
    exigences: [
      "Droit de retrait : Tout mineur qui estime sa vie en danger peut quitter le front SANS SANCTION. Excellence ne peut jamais pénaliser un agent qui a exercé ce droit. C'est ILLÉGAL.",
      "EPI obligatoires fournis GRATUITEMENT par l'employeur : casque, bottes, combinaison, gants, lunettes, bouchons, masque",
      "Formation obligatoire avant affectation : aucun nouveau mineur ne peut descendre au fond sans avoir reçu une formation HSE (induction minimale)",
      "Appareils respiratoires de sauvetage individuels dans toutes les mines souterraines (auto-sauveteurs CO)",
      "Plan de sauvetage minier : plan d'urgence fond formalisé, équipe de sauvetage identifiée, exercice annuel",
      "Déclaration obligatoire de tout accident, maladie professionnelle, situation dangereuse",
      "Inspection régulière des lieux de travail par une personne compétente",
      "Registre médical : suivi médical annuel de chaque mineur (visite médicale annuelle obligatoire)",
      "Interdiction d'alcool/drogues au fond — test possible si suspicion"
    ],
    parChantier: {
      SMI: {
        text: "Auto-sauveteurs CO obligatoires (gaz de tir), plan d'évacuation par niveau (Imiter 1/2/Est), point de rassemblement fond identifié, cache étalonnage mensuel.",
        badge: "NORMAL"
      },
      OUMEJRANE: {
        text: "Plan premiers secours fond (infirmier ou secouriste désigné par poste), auto-sauveteurs, numéro d'urgence surface affiché.",
        badge: "NORMAL"
      },
      KOUDIA: {
        text: "Plan évacuation galeries extraction, signalisation itinéraires de secours, extincteurs aux points stratégiques.",
        badge: "NORMAL"
      },
      "BOU-AZZER": {
        text: "Surveillance médicale RENFORCÉE (arsenic urinaire semestriel, radio pulmonaire annuelle), auto-sauveteurs + masques P3, douche de décontamination obligatoire à la remontée.",
        badge: "CRITIQUE"
      },
      OUANSIMI: {
        text: "Plan anti-inondation (exhaure de secours), procédure alarme montée des eaux, auto-sauveteurs.",
        badge: "NORMAL"
      }
    },
    documentations: [
      "Registre des formations induction (signé par chaque agent)",
      "Attestations remise EPI (agent signe à chaque remise)",
      "Registre des auto-sauveteurs (vérification mensuelle, date péremption)",
      "Comptes-rendus exercices d'évacuation annuels",
      "Fiches de visite médicale annuelle par agent",
      "Déclarations d'accidents au Ministère de l'Emploi (formulaire AT)",
      "Registre des inspections terrain (visite HSE hebdomadaire documentée)"
    ],
    kpis: [
      "Taux de couverture EPI → objectif 100% des agents équipés",
      "Taux de formation induction → objectif 100% des nouvelles recrues",
      "Délai déclaration accident → < 24h légalement",
      "Taux de réalisation visites médicales annuelles → objectif 100%",
      "Vérification auto-sauveteurs → 100% fonctionnels chaque mois"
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
      "Concentration poussières BOU-AZZER (arsenic) → < 0,01 mg/m³",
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
