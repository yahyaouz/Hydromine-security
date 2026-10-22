// Choix interne, la norme ne fixe pas de fréquence mais dit « à des intervalles planifiés » (ISO 45001 §9.3 & ISO 14001 §9.3)
export const PERIODE_REVUE_DIRECTION_MOIS = 12;

// Choix interne, nombre minimal de caractères pour considérer une entrée comme renseignée (ISO 45001 §9.3 & ISO 14001 §9.3)
export const MIN_TEXTE_REVUE = 5;

// Choix interne : un compte rendu en vigueur prouve la tenue de la revue (9.3, informations documentées) mais pas la prise en compte des entrées et sorties exigées ; part volontairement plafonnée
export const PART_CR_ARCHIVE_SANS_REVUE = 0.5;
