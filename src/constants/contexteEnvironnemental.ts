// Constantes ISO 14001:2026 — Contexte environnemental (§4.1), Cycle de vie (§4.3) et Politique (§5.2)

export const PERIODE_REVUE_CONTEXTE_MOIS = 12;
export const MIN_TEXTE_CONTEXTE = 15;

export interface ConditionEnvConfig {
  code: 'POLLUTION' | 'RESSOURCES_NATURELLES' | 'CLIMAT' | 'BIODIVERSITE' | 'SANTE_ECOSYSTEMES';
  libelle: string;
  aide: string;
}

export const CONDITIONS_ENVIRONNEMENTALES: ConditionEnvConfig[] = [
  {
    code: 'POLLUTION',
    libelle: 'Niveaux de pollution (air, eau, sol)',
    aide: 'Poussières et fumées de tir dans les galeries, eau d\'exhaure, huiles usagées, déchets'
  },
  {
    code: 'RESSOURCES_NATURELLES',
    libelle: 'Disponibilité des ressources naturelles (eau, énergie)',
    aide: 'Eau de foration, gasoil'
  },
  {
    code: 'CLIMAT',
    libelle: 'Changement climatique',
    aide: 'Conditions climatiques locales (fortes chaleurs, crues ou intempéries) qui peuvent affecter vos activités ou être affectées par elles'
  },
  {
    code: 'BIODIVERSITE',
    libelle: 'Biodiversité',
    aide: 'Faune et flore locales à proximité des installations de surface qui peuvent affecter vos activités ou être affectées par elles'
  },
  {
    code: 'SANTE_ECOSYSTEMES',
    libelle: 'Santé des écosystèmes',
    aide: 'Sensibilité du milieu naturel récepteur, qualité des sols et des eaux souterraines ou de surface environnantes'
  }
];

export interface EngagementPolitiqueConfig {
  code: 'PROTECTION_PREVENTION_POLLUTION' | 'CONFORMITE_OBLIGATIONS' | 'AMELIORATION_CONTINUE';
  libelle: string;
}

export const ENGAGEMENTS_POLITIQUE: EngagementPolitiqueConfig[] = [
  {
    code: 'PROTECTION_PREVENTION_POLLUTION',
    libelle: 'Protection de l\'environnement, dont la prévention de la pollution'
  },
  {
    code: 'CONFORMITE_OBLIGATIONS',
    libelle: 'Respect des obligations de conformité'
  },
  {
    code: 'AMELIORATION_CONTINUE',
    libelle: 'Amélioration continue du système de management environnemental'
  }
];

export const ETAPES_CYCLE_VIE_CONFIG = [
  {
    etape: 'ACHATS_APPROVISIONNEMENT' as const,
    libelle: 'Achats & Approvisionnement',
    aide: 'Achat et livraison des explosifs, du gasoil, des pièces de rechange et matériels de foration'
  },
  {
    etape: 'ACTIVITE_GALERIE' as const,
    libelle: 'Activités minières en galerie',
    aide: 'Foration, tir à l\'explosif, marinage, boulonnage et purge, pompage des eaux d\'exhaure'
  },
  {
    etape: 'LOGISTIQUE_MATERIEL' as const,
    libelle: 'Logistique & Maintenance du matériel',
    aide: 'Entretien des engins de foration, maintenance en atelier surface/fond, manutention'
  },
  {
    etape: 'FIN_DE_VIE_DECHETS' as const,
    libelle: 'Fin de vie & Déchets',
    aide: 'Déchets de chantier, huiles usagées de vidange, emballages et déchets d\'explosifs'
  }
];
