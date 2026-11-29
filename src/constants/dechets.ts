// Types de déchets du registre d'enlèvements (ISO 14001:2026 §8.1).
// Classement dangereux / non dangereux à confirmer avec le responsable environnement.
export interface TypeDechet { id: string; label: string; dangereux: boolean; uniteDefaut: 'KG' | 'L' | 'UNITE'; }

export const TYPES_DECHETS: TypeDechet[] = [
  { id: 'HUILES', label: 'Huiles usagées', dangereux: true, uniteDefaut: 'L' },
  { id: 'FILTRES', label: 'Filtres à huile ou à gasoil', dangereux: true, uniteDefaut: 'KG' },
  { id: 'CHIFFONS', label: 'Chiffons et absorbants souillés', dangereux: true, uniteDefaut: 'KG' },
  { id: 'EMB_EXPLOSIFS', label: "Emballages d'explosifs", dangereux: true, uniteDefaut: 'KG' },
  { id: 'BATTERIES', label: 'Batteries usagées', dangereux: true, uniteDefaut: 'UNITE' },
  { id: 'PNEUS', label: 'Pneus usagés', dangereux: false, uniteDefaut: 'UNITE' },
  { id: 'FERRAILLE', label: 'Ferraille et câbles', dangereux: false, uniteDefaut: 'KG' },
  { id: 'MENAGERS', label: 'Déchets ménagers', dangereux: false, uniteDefaut: 'KG' },
];
export const TYPE_DECHET_AUTRE = 'AUTRE';

export const UNITES_DECHET: Record<'KG' | 'L' | 'UNITE', string> = { KG: 'kg', L: 'litres', UNITE: 'unités' };
export const SEUIL_CONFIRMATION: Record<'KG' | 'L' | 'UNITE', number> = { KG: 2000, L: 1000, UNITE: 100 };

export const DESTINATIONS_DECHET: Record<'RECYCLAGE' | 'VALORISATION' | 'TRAITEMENT' | 'ELIMINATION' | 'DONNEUR_ORDRE', string> = {
  RECYCLAGE: 'Recyclage',
  VALORISATION: 'Valorisation',
  TRAITEMENT: 'Traitement',
  ELIMINATION: 'Élimination (décharge autorisée)',
  DONNEUR_ORDRE: 'Pris en charge par le donneur d\'ordre',
};

export const COLLECTEUR_DONNEUR_ORDRE = '__DONNEUR__';
