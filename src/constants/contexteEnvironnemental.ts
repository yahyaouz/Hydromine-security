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

// Cycle de vie d'un mètre de galerie Hydromines (ISO 14001:2026 §4.3 e, §6.1.2 note 1, annexe A.6.1.2).
// Méthode Hydromines du 23 novembre 2026. Les textes d'aide décrivent qui fournit quoi ; le niveau
// (maîtrise / influence) est choisi et justifié chantier par chantier.
export const ETAPES_CYCLE_VIE_CONFIG = [
  {
    etape: 'APPROVISIONNER' as const,
    libelle: '1. Approvisionner — matières premières',
    aide: "Explosifs et gasoil achetés au donneur d'ordre et livrés sur site (dépôt central du donneur d'ordre) ; boulons, grillage, air comprimé, eau et électricité fournis par lui ; huiles, graisses, filtres, pièces de rechange, taillants et barres achetés à nos fournisseurs"
  },
  {
    etape: 'PREPARER' as const,
    libelle: '2. Préparer — conception',
    aide: "Plans de tir et de foration établis par Hydromines, choix des méthodes de travail (quantité d'explosif, poussières, vibrations, hors-profil)"
  },
  {
    etape: 'TRANSPORTER' as const,
    libelle: '3. Transporter',
    aide: "Transport des explosifs du dépôt central jusqu'au front par Hydromines, ravitaillement des engins en gasoil, déplacement des engins et des équipes"
  },
  {
    etape: 'CREUSER' as const,
    libelle: '4. Creuser — production',
    aide: "Foration, chargement et tir, aérage après le tir, purge, boulonnage, pompage des eaux d'exhaure (consommation d'air, d'eau et d'électricité)"
  },
  {
    etape: 'DEBLAYER' as const,
    libelle: '5. Déblayer',
    aide: "Marinage par les engins Hydromines vers les cheminées ou les anciennes galeries désignées par le donneur d'ordre (la destination est décidée par lui)"
  },
  {
    etape: 'REMETTRE' as const,
    libelle: '6. Remettre — livraison',
    aide: "Galerie remise au donneur d'ordre à la fin des travaux (selon le chantier : 2, 3, 6 mois ou plus), propre : sans déchets, sans fuite, sans explosif non tiré"
  },
  {
    etape: 'ELIMINER' as const,
    libelle: '7. Éliminer — fin de vie',
    aide: "Huiles usagées, filtres, chiffons souillés, emballages d'explosifs (éliminés par Hydromines), ferrailles, pneus, batteries, matériel réformé ; en quittant un site, Hydromines reprend son matériel"
  },
  {
    etape: 'ENTRETENIR' as const,
    libelle: '↻ Entretenir — tout au long du cycle',
    aide: "Atelier (vidanges, lavage, fosse des engins) et parking Hydromines en surface (administration, véhicules, espace des équipes, cuve de gasoil, douches, placards, magasin, eaux usées)"
  }
];

// Unités fixées par le formulaire de relevé environnemental (Paramètres > Données environnement).
// Un seuil n'est comparé à un relevé que s'il est exprimé dans la même unité.
export const UNITE_MESURE_ENV: Record<'poussieres' | 'consommationEau' | 'consommationGasoil' | 'dechetsProduits', string> = {
  poussieres: 'mg/m³',
  consommationEau: 'm³',
  consommationGasoil: 'L',
  dechetsProduits: 'kg',
};

export const uniteSeuilCompatible = (parametre: string, unite: string | undefined): boolean => {
  const attendue = (UNITE_MESURE_ENV as Record<string, string>)[parametre];
  return Boolean(attendue && unite && unite.trim().toLowerCase() === attendue.toLowerCase());
};
