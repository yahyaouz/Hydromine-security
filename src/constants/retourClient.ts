// Retours oraux du client / donneur d'ordre (ISO 9001:2026 §9.1.2 : surveiller la perception du client).
export const CONTEXTES_RETOUR_CLIENT: Record<'COMITE_SECURITE' | 'COMITE_CLIENT' | 'VISITE' | 'APPEL' | 'AUTRE', string> = {
  COMITE_SECURITE: 'Comité de sécurité Hydromines',
  COMITE_CLIENT: 'Comité du client (sous-traitants)',
  VISITE: 'Visite de chantier',
  APPEL: 'Appel ou message',
  AUTRE: 'Autre',
};

export const APPRECIATIONS_RETOUR_CLIENT: Record<'POSITIF' | 'NEUTRE' | 'A_AMELIORER', string> = {
  POSITIF: 'Positif',
  NEUTRE: 'Neutre',
  A_AMELIORER: 'À améliorer',
};
