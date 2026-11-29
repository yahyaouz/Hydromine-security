import type { TypeEngin } from "../types";

export const TYPE_ENGIN_LABELS: Record<TypeEngin, string> = {
  SCOOPTRAM: "Scooptram",
  PERFORATEUR: "Perforateur",
  VEHICULE_LEGER: "Véhicule léger",
};

export interface PointControleEngin {
  label: string;
  /** Point dont la non-conformité impose l'arrêt de l'engin et l'information du chef de poste */
  critique?: boolean;
}

// Points de contrôle par type d'engin. Aucun n'est présélectionné : l'opérateur répond à chacun.
export const CHECKLIST_PAR_TYPE: Record<TypeEngin, PointControleEngin[]> = {
  SCOOPTRAM: [
    { label: "Niveaux huile moteur, huile hydraulique et eau" },
    { label: "Pneus et jantes" },
    { label: "Freinage de service et de stationnement", critique: true },
    { label: "Direction et articulation", critique: true },
    { label: "Éclairage et gyrophare" },
    { label: "Alarme de recul et klaxon" },
    { label: "Flexibles et raccords hydrauliques (fuites)" },
    { label: "Godet, bras et goupilles (fissures, jeu)" },
    { label: "Protection de l'opérateur et ceinture" },
    { label: "Extincteur présent et vérifié", critique: true },
  ],
  PERFORATEUR: [
    { label: "Flexibles d'air et d'eau (état, raccords, colliers de sécurité)" },
    { label: "Fixation et état du perforateur (jeu, fuites)" },
    { label: "Graissage / lubrification" },
    { label: "Pousseur ou jambe d'avance (stabilité, blocage)" },
    { label: "Barres, taillants et manchons (usure, état)" },
    { label: "Vannes d'arrêt d'air et d'eau" },
  ],
  VEHICULE_LEGER: [
    { label: "Niveaux huile et eau" },
    { label: "Pneus et train roulant" },
    { label: "Klaxon et signalisation sonore" },
    { label: "Éclairage et gyrophare" },
    { label: "Freinage", critique: true },
    { label: "Direction", critique: true },
    { label: "Ceintures de sécurité" },
    { label: "Extincteur présent et vérifié", critique: true },
  ],
};
