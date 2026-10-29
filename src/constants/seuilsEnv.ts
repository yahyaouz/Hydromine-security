import { SeuilEnv } from '../types';

// Choix interne, la norme ne fixe pas de fréquence (ISO 14001 §9.1.2 — « périodiquement »)
export const PERIODE_REFERENCE_SURVEILLANCE_ENV_MOIS = 12;

// Choix interne : la norme ne fixe pas de période de référence pour les non-conformités (ISO 14001 §10.2)
export const PERIODE_REFERENCE_NC_ENV_MOIS = 12;

// Aucun seuil par défaut : chaque chantier saisit les seuils validés avec le donneur d'ordre
export const DEFAULT_SEUILS_ENV: SeuilEnv[] = [];
