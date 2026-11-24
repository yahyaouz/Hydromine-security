// Constantes ISO 9001:2026 — choix Hydromines (la norme ne fixe ni fréquence ni seuil)

// §9.1.3 : la tendance du score ne donne tous ses points que si le score du mois atteint ce niveau (méthode Hydromines)
export const SEUIL_NIVEAU_TENDANCE_9001 = 60;

// §9.1 : fenêtres de lecture des sources de surveillance (méthode Hydromines)
export const PERIODE_SATISFACTION_9001_MOIS = 12;
export const PERIODE_SUIVI_OBJECTIF_9001_MOIS = 3;

// §8.2.1 : une communication qualité avec le donneur d'ordre est attendue au moins sur cette fenêtre (méthode Hydromines)
export const PERIODE_COMM_CLIENT_MOIS = 3;

// §8.5.3 : chaque bien du client doit avoir été vérifié dans cette fenêtre (méthode Hydromines)
export const PERIODE_VERIF_BIENS_CLIENT_MOIS = 12;

// §7.3 : fenêtre de couverture des thèmes de sensibilisation qualité (méthode Hydromines)
export const PERIODE_COUVERTURE_SUJETS_QUALITE_MOIS = 12;

// §8.5.1 g : une causerie sur les règles contre l'erreur humaine avant le tir est attendue par site sur cette fenêtre (décision Hydromines du 24 novembre 2026)
export const PERIODE_ERREUR_HUMAINE_MOIS = 3;

export const SUJETS_QUALITE_CONFIG = [
  { id: 'POLITIQUE_QUALITE', label: 'Politique qualité' },
  { id: 'CONTRIBUTION_SMQ', label: "Contribution à l'efficacité du système et bénéfices d'une meilleure performance qualité" },
  { id: 'CONSEQUENCES_NC', label: "Conséquences d'une non-satisfaction des exigences du système" },
  { id: 'OBJECTIFS_QUALITE', label: 'Objectifs qualité qui les concernent' },
  { id: 'CULTURE_ETHIQUE', label: 'Culture de la qualité et comportement éthique' },
  { id: 'ERREUR_HUMAINE', label: "Règles contre l'erreur humaine avant le tir : vérification du front et de la foration par le mineur (et le chef de poste s'il est dans la galerie), arrêt et annonce au chef de poste en cas de risque (§8.5.1 g, une fois par trimestre et par site)" },
] as const;

// Thèmes de §7.3 a à e (le thème ERREUR_HUMAINE relève de §8.5.1 g et ne compte pas en 7.3)
export const SUJETS_73_IDS: string[] = ['POLITIQUE_QUALITE', 'CONTRIBUTION_SMQ', 'CONSEQUENCES_NC', 'OBJECTIFS_QUALITE', 'CULTURE_ETHIQUE'];

export const CATEGORIES_COMM_CLIENT = [
  { id: 'INFORMATION', label: 'Information sur les services (§8.2.1 a)' },
  { id: 'COMMANDE', label: 'Consultation, contrat, commande ou avenant (§8.2.1 b)' },
  { id: 'RETOUR_RECLAMATION', label: 'Retour d\'information ou réclamation du client (§8.2.1 c)' },
  { id: 'BIENS_CLIENT', label: 'Biens du client (§8.2.1 d)' },
  { id: 'URGENCE', label: 'Mesures d\'urgence ou perturbation de la prestation (§8.2.1 e)' },
] as const;

export const ETATS_BIEN_CLIENT = [
  { id: 'BON', label: 'En bon état' },
  { id: 'ENDOMMAGE', label: 'Endommagé' },
  { id: 'PERDU', label: 'Perdu' },
  { id: 'IMPROPRE', label: "Impropre à l'utilisation" },
] as const;
