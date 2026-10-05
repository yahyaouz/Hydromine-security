// Choix interne, la norme ne fixe pas de fréquence (ISO 45001 §7.2 c)
export const PERIODE_COMPETENCE_EFFICACITE_MOIS = 12;

// Choix interne, la norme ne fixe pas de fréquence (ISO 45001 §7.3)
export const PERIODE_COUVERTURE_SUJETS_73_MOIS = 12;

// Choix interne, la norme ne fixe pas de fréquence (ISO 14001 §7.3)
export const PERIODE_COUVERTURE_SUJETS_ENV_MOIS = 12;

export const SUJETS_73_CONFIG = [
  { id: 'POLITIQUE_OBJECTIFS', label: 'Politique et objectifs SST' },
  { id: 'CONTRIBUTION', label: "Importance de leur contribution à l'efficacité du système" },
  { id: 'CONSEQUENCES_NC', label: "Conséquences d'un non-respect des exigences du système" },
  { id: 'INCIDENTS_ENQUETES', label: 'Événements indésirables et résultats des analyses qui les concernent' },
  { id: 'DANGERS_RISQUES', label: 'Dangers, risques SST et actions décidées qui les concernent' },
  { id: 'DROIT_RETRAIT', label: 'Droit de retrait face à un danger grave et imminent, et protection contre les conséquences indues' },
] as const;

export const SUJETS_ENV_CONFIG = [
  { id: 'POLITIQUE_ENV', label: 'Politique environnementale' },
  { id: 'ASPECTS_IMPACTS', label: 'Aspects environnementaux significatifs et impacts liés à leur travail' },
  { id: 'CONTRIBUTION_SME', label: "Contribution à l'efficacité du système et bénéfices d'une meilleure performance" },
  { id: 'CONSEQUENCES_NC', label: "Conséquences d'un non-respect des exigences du système, y compris des obligations de conformité" },
] as const;

