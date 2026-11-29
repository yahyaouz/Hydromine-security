import type { EtapeCycleDeVie, EtapeCycleDeVieAncienne } from '../types';

// Cycle de vie d'un mètre de galerie Hydromines : 7 étapes + l'entretien tout au long du cycle
// (ISO 14001:2026 §6.1.2 note 1 : matières premières, conception, production, transport/livraison, utilisation, fin de vie ;
//  annexe A.6.1.2 : exploitation et maintenance des installations). Méthode Hydromines du 23 novembre 2026.
export const ETAPES_CYCLE_DE_VIE: readonly EtapeCycleDeVie[] = [
  'APPROVISIONNER',
  'PREPARER',
  'TRANSPORTER',
  'CREUSER',
  'DEBLAYER',
  'REMETTRE',
  'ELIMINER',
  'ENTRETENIR'
] as const;

export const ETAPES_CYCLE_DE_VIE_LABELS: Record<EtapeCycleDeVie, string> = {
  APPROVISIONNER: "1. Approvisionner (matières premières) : explosifs et gasoil achetés au donneur d'ordre ; boulons, grillage, air, eau et électricité fournis par lui ; huiles, graisses, filtres, pièces, taillants et barres achetés à nos fournisseurs",
  PREPARER: '2. Préparer (conception) : plans de tir et de foration, méthodes de travail',
  TRANSPORTER: "3. Transporter : explosifs du dépôt central du donneur d'ordre jusqu'au front, gasoil jusqu'aux engins, déplacement des engins et des équipes",
  CREUSER: "4. Creuser (production) : foration, chargement et tir, aérage après le tir, purge, boulonnage, pompage de l'exhaure",
  DEBLAYER: "5. Déblayer : marinage par nos engins vers les cheminées ou anciennes galeries désignées par le donneur d'ordre",
  REMETTRE: '6. Remettre (livraison) : galerie remise propre à la fin des travaux (sans déchets, sans fuite, sans explosif non tiré)',
  ELIMINER: "7. Éliminer (fin de vie) : huiles usagées, filtres, chiffons souillés, emballages d'explosifs, ferrailles, pneus, batteries, matériel réformé",
  ENTRETENIR: "↻ Entretenir (tout au long du cycle) : atelier (vidanges, lavage, fosse des engins) et parking Hydromines (cuve de gasoil, douches, eaux usées, magasin, bureaux)"
};

export const ETAPES_CYCLE_DE_VIE_COURT: Record<EtapeCycleDeVie, string> = {
  APPROVISIONNER: 'Approvisionner',
  PREPARER: 'Préparer',
  TRANSPORTER: 'Transporter',
  CREUSER: 'Creuser',
  DEBLAYER: 'Déblayer',
  REMETTRE: 'Remettre',
  ELIMINER: 'Éliminer',
  ENTRETENIR: 'Entretenir'
};

export const ETAPES_ANCIENNES_LABELS: Record<EtapeCycleDeVieAncienne, string> = {
  ACHATS_APPROVISIONNEMENT: 'Achats & Approvisionnement',
  ACTIVITE_GALERIE: 'Activités minières en galerie',
  LOGISTIQUE_MATERIEL: 'Logistique & Maintenance du matériel',
  FIN_DE_VIE_DECHETS: 'Fin de vie & Déchets',
  INSTALLATIONS_SURFACE: 'Parking Hydromines (surface)'
};

// Correspondance des anciennes étapes : null quand l'ancienne étape couvre plusieurs nouvelles (à reclasser à la main)
const ETAPES_ANCIENNES_VERS_NOUVELLES: Record<EtapeCycleDeVieAncienne, EtapeCycleDeVie | null> = {
  ACHATS_APPROVISIONNEMENT: 'APPROVISIONNER',
  ACTIVITE_GALERIE: 'CREUSER',
  LOGISTIQUE_MATERIEL: null,
  FIN_DE_VIE_DECHETS: 'ELIMINER',
  INSTALLATIONS_SURFACE: 'ENTRETENIR'
};

export const estEtapeAncienne = (code?: string | null): code is EtapeCycleDeVieAncienne =>
  Boolean(code) && Object.prototype.hasOwnProperty.call(ETAPES_ANCIENNES_LABELS, code as string);

// Ramène une étape (nouvelle ou ancienne) à une étape du cycle actuel, ou null si elle est à reclasser
export const normaliserEtapeCycleDeVie = (code?: string | null): EtapeCycleDeVie | null => {
  if (!code) return null;
  if ((ETAPES_CYCLE_DE_VIE as readonly string[]).includes(code)) return code as EtapeCycleDeVie;
  if (estEtapeAncienne(code)) return ETAPES_ANCIENNES_VERS_NOUVELLES[code];
  return null;
};

