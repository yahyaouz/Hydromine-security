// Choix interne, la norme ne fixe pas de fréquence (ISO 14001 §7.4)
export const PERIODE_COMMUNICATION_ENV_MOIS = 12;

// Choix interne : la norme ne fixe pas de fréquence (ISO 45001 §7.4.3)
export const PERIODE_COMMUNICATION_SST_MOIS = 12;

export const TYPES_DESTINATAIRES_COMMUNICATION = [
  { id: 'DONNEUR_ORDRE', label: "Donneur d'ordre / Client minier" },
  { id: 'AUTORITE', label: "Autorité de tutelle / Administration" },
  { id: 'AUTRE', label: "Autre partie intéressée externe" },
] as const;
