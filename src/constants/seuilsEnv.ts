import { SeuilEnv } from '../types';

// Choix interne, la norme ne fixe pas de fréquence (ISO 14001 §9.1.2 — « périodiquement »)
export const PERIODE_REFERENCE_SURVEILLANCE_ENV_MOIS = 12;

// Seuils environnementaux de référence applicables aux activités de forage et marinage souterrains
export const DEFAULT_SEUILS_ENV: SeuilEnv[] = [
  {
    id: 'seuil-env-1',
    site: 'TOUS',
    parametre: 'poussieres',
    nomParametre: 'Poussières totales TSP en suspension (galeries et chantiers)',
    seuilMax: 5.0,
    unite: 'mg/m³',
    nature: 'INTERNE',
    referenceLegale: 'Valeur de référence interne, à confirmer avec le donneur d\'ordre',
    actif: true,
    createdAt: '2026-01-01'
  },
  {
    id: 'seuil-env-2',
    site: 'TOUS',
    parametre: 'consommationEau',
    nomParametre: 'Consommation d\'eau de forage et abattage poussières fond',
    seuilMax: 2000,
    unite: 'm³',
    nature: 'INTERNE',
    referenceLegale: 'Objectif interne de consommation d\'eau de foration',
    actif: true,
    createdAt: '2026-01-01'
  },
  {
    id: 'seuil-env-3',
    site: 'TOUS',
    parametre: 'consommationGasoil',
    nomParametre: 'Consommation mensuelle de carburant engins de fond (jumbos, dumpers, chargeuses)',
    seuilMax: 15000,
    unite: 'L',
    nature: 'INTERNE',
    referenceLegale: 'Politique Décarbonation et Efficacité Énergétique HydroMines',
    actif: true,
    createdAt: '2026-01-01'
  },
  {
    id: 'seuil-env-4',
    site: 'TOUS',
    parametre: 'dechetsProduits',
    nomParametre: 'Taux de tri et valorisation des déchets de maintenance et chantiers',
    seuilMax: 100,
    seuilMin: 70,
    unite: '%',
    nature: 'INTERNE',
    referenceLegale: 'Loi 28-00 relative à la gestion des déchets / Procédure interne POP-ENV',
    actif: true,
    createdAt: '2026-01-01'
  }
];
