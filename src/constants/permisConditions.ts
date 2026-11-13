import { PermisTravail } from '../types';

export type ReponseCondition = 'OUI' | 'NON' | 'SANS_OBJET';

export interface ConditionPermisDef {
  cle: string;
  libelle: string;
}

export const CONDITIONS_PERMIS: readonly ConditionPermisDef[] = [
  {
    cle: 'atmosphereTestee',
    libelle: "Test d'atmosphère préalable certifié (valeurs limites de la réglementation applicable et de la procédure du site : oxygène, gaz toxiques, gaz explosifs)",
  },
  {
    cle: 'isolationEnergieVerifiee',
    libelle: "Consignation et cadenassage (LOTO) avec vérification d'absence de tension (VAT)",
  },
  {
    cle: 'surveillanceIncendie',
    libelle: "Bâche anti-étincelles en place, extincteur à proximité et surveillance incendie après les travaux (durée selon la procédure du site)",
  },
  {
    cle: 'protectionChute',
    libelle: "Harnais vérifié, longe avec absorbeur et point d'ancrage conforme",
  },
  {
    cle: 'perimetreBalise',
    libelle: "Périmètre d'exclusion balisé, purge mécanique vérifiée et sirène d'alerte opérationnelle",
  },
];

export const CONDITION_REQUISE_PAR_TYPE: Record<PermisTravail['typePermis'], string> = {
  ESPACE_CONFINE: 'atmosphereTestee',
  CONSIGNATION_ELECTRIQUE: 'isolationEnergieVerifiee',
  TRAVAIL_CHAUD: 'surveillanceIncendie',
  TRAVAIL_HAUTEUR: 'protectionChute',
  EXCAVATION: 'perimetreBalise',
  TIR_MINAGE: 'perimetreBalise',
};

/**
 * Détermine si un permis de travail est conforme aux exigences de sécurité (ISO 45001 §8.1) :
 * 1. Autorisé formellement par un signataire qualifié (autorisePar non vide)
 * 2. La condition requise spécifique au type de travaux vaut 'OUI' (ou true pour l'ancien format)
 *    (avec rétrocompatibilité sur isolationEnergieVerifiee pour les anciens permis TIR/EXCAVATION)
 * 3. Aucune condition n'a reçu la mention explicite 'NON'
 * 4. Chaque condition est renseignée ('OUI', 'NON', 'SANS_OBJET' ou true/false ancien format).
 *    Une condition undefined rend le permis non conforme (sauf cas hérités tolérés).
 */
export function isPermisConforme(p: PermisTravail): boolean {
  if (!p.autorisePar || p.autorisePar.trim().length === 0) {
    return false;
  }

  const conds = (p.conditionsVerifiees || {}) as Record<string, ReponseCondition | boolean | undefined>;
  const reqKey = CONDITION_REQUISE_PAR_TYPE[p.typePermis];

  // 1. Vérification de la condition requise
  let reqVal = conds[reqKey];
  // Rétrocompatibilité données historiques pour EXCAVATION et TIR_MINAGE si perimetreBalise non défini
  if (reqVal === undefined && reqKey === 'perimetreBalise' && (p.typePermis === 'EXCAVATION' || p.typePermis === 'TIR_MINAGE')) {
    reqVal = conds.isolationEnergieVerifiee;
  }

  const isReqOk = reqVal === 'OUI' || reqVal === true;
  if (!isReqOk) {
    return false;
  }

  // 2. Aucune condition ne doit être refusée ('NON')
  for (const v of Object.values(conds)) {
    if (v === 'NON') {
      return false;
    }
  }

  // 3. Toutes les conditions doivent être renseignées
  for (const c of CONDITIONS_PERMIS) {
    const val = conds[c.cle];
    const isValRenseignee = val === 'OUI' || val === 'NON' || val === 'SANS_OBJET' || val === true || val === false;
    if (!isValRenseignee) {
      // Cas toléré hérité 1 : perimetreBalise sur anciens permis hors EXCAVATION et TIR_MINAGE
      if (c.cle === 'perimetreBalise' && p.typePermis !== 'EXCAVATION' && p.typePermis !== 'TIR_MINAGE') {
        continue;
      }
      // Cas toléré hérité 2 : isolationEnergieVerifiee sur anciens EXCAVATION / TIR_MINAGE
      if (c.cle === 'isolationEnergieVerifiee' && (p.typePermis === 'EXCAVATION' || p.typePermis === 'TIR_MINAGE')) {
        continue;
      }
      // Cas toléré hérité 3 : perimetreBalise sur anciens EXCAVATION / TIR_MINAGE où isolationEnergieVerifiee est renseignée
      if (c.cle === 'perimetreBalise' && (p.typePermis === 'EXCAVATION' || p.typePermis === 'TIR_MINAGE') && (conds.isolationEnergieVerifiee === true || conds.isolationEnergieVerifiee === false)) {
        continue;
      }
      return false;
    }
  }

  return true;
}
