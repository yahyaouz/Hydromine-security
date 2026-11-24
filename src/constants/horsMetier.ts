// Exigences hors métier ou non applicables à Hydromines, avec leur justification.
// Hydromines est un sous-traitant de travaux miniers souterrains : forage de galeries, tir, marinage et soutènement,
// exécutés pour le donneur d'ordre (aujourd'hui Managem). Elle ne conçoit, ne vend et ne livre aucun produit ;
// le minerai et les déblais restent la propriété du donneur d'ordre.
// Ces justifications doivent aussi figurer dans les documents cités en « preuve » (la plateforme ne les invente pas).

export type DecisionApplicabilite = 'HORS_METIER' | 'NON_APPLICABLE' | 'SELON_CONTRAT';

export interface ExigenceHorsMetier {
  norme: 'ISO 14001:2026' | 'ISO 9001:2026';
  clause: string;
  exigence: string;
  decision: DecisionApplicabilite;
  explication: string;
  preuve: string;            // document de la Gestion Documentaire qui porte la justification
  aConfirmerParChantier: boolean;
}

export const LIBELLE_DECISION: Record<DecisionApplicabilite, string> = {
  HORS_METIER: 'Hors métier',
  NON_APPLICABLE: 'Non applicable',
  SELON_CONTRAT: 'Applicable selon le contrat',
};

export const EXIGENCES_HORS_METIER: ExigenceHorsMetier[] = [
  // ── ISO 14001:2026 ─────────────────────────────────────────
  {
    norme: 'ISO 14001:2026',
    clause: '§8.1 d',
    exigence: "Examiner le besoin d'informer sur les impacts environnementaux significatifs potentiels liés au transport ou à la livraison, à l'utilisation, au traitement en fin de vie et à l'élimination finale des produits et services",
    decision: 'NON_APPLICABLE',
    explication: "La norme demande d'examiner ce besoin (« prendre en considération ») ; seule la conclusion peut être « pas nécessaire ». Hydromines ne vend aucun produit, mais elle remet au donneur d'ordre des galeries creusées et laisse des déblais sur site (résidus d'explosifs, déblais arséniés à Bou-Azzer). L'examen écrit doit couvrir ces éléments et conclure, par exemple, que le donneur d'ordre dispose déjà de l'information.",
    preuve: 'Applicabilité des exigences de cycle de vie (§8.1 a et d)',
    aConfirmerParChantier: false,
  },
  {
    norme: 'ISO 14001:2026',
    clause: '§4.3 e et §6.1.2',
    exigence: "Ce que le donneur d'ordre fait de la galerie remise et des déblais après les travaux d'Hydromines (utilisation de la galerie, destination finale des déblais)",
    decision: 'HORS_METIER',
    explication: "Hydromines ne vend aucun produit : son service est de creuser des galeries. Son cycle de vie est suivi du premier achat au dernier déchet, en 7 étapes et l'entretien tout au long du cycle (Contexte environnemental › Perspective de cycle de vie) : approvisionner, préparer, transporter, creuser, déblayer, remettre, éliminer, entretenir. Ce que le donneur d'ordre fait ensuite de la galerie remise et des déblais relève de lui (méthode Hydromines du 23 novembre 2026). Si un jour Hydromines quitte une mine, elle reprend son propre matériel et laisse les biens du client.",
    preuve: 'Périmètre du Système de Management Environnemental (Scope) et Registre des aspects environnementaux',
    aConfirmerParChantier: false,
  },
  {
    norme: 'ISO 14001:2026',
    clause: '§9.1.1',
    exigence: "S'assurer que des équipements de surveillance et de mesure étalonnés ou vérifiés sont utilisés et entretenus, selon le cas",
    decision: 'NON_APPLICABLE',
    explication: "Hydromines ne possède pas d'appareil de mesure environnementale : les mesures (poussières, débits) sont faites avec les appareils du donneur d'ordre (décision Hydromines du 23 novembre 2026). La norme dit « selon le cas ». Si un appareil Hydromines est utilisé un jour (par exemple un compteur sur la cuve de gasoil du parking), l'enregistrer dans Paramètres › Configuration : son étalonnage sera alors noté.",
    preuve: 'Plan de surveillance et de mesure environnementale',
    aConfirmerParChantier: true,
  },

  // ── ISO 9001:2026 ──────────────────────────────────────────
  {
    norme: 'ISO 9001:2026',
    clause: '§8.3',
    exigence: 'Conception et développement de produits et services (8.3.1 à 8.3.6)',
    decision: 'NON_APPLICABLE',
    explication: "Hydromines creuse les galeries selon les plans et les exigences du donneur d'ordre : elle ne conçoit ni ne développe aucun produit ni service. ISO 9001:2026 §4.3 demande que toute exigence non applicable soit justifiée dans le domaine d'application, et n'admet la conformité que si cela n'a pas d'incidence sur la conformité du service et la satisfaction du client.",
    preuve: "Applicabilité des exigences ISO 9001 (domaine d'application)",
    aConfirmerParChantier: true,
  },
  {
    norme: 'ISO 9001:2026',
    clause: '§7.1.5',
    exigence: 'Ressources de surveillance et de mesure servant à vérifier la conformité du service (galerie : section, direction, longueur)',
    decision: 'NON_APPLICABLE',
    explication: "Hydromines n'utilise aucun appareil à elle pour vérifier que la galerie est conforme : les mètres sont mesurés par le service géométrie du donneur d'ordre avec ses propres appareils, et la preuve est l'attachement mensuel signé (décision Hydromines du 23 novembre 2026). ISO 9001:2026 §7.1.5.1 ne vise que les ressources utilisées pour vérifier la conformité des produits et services. Les détecteurs de gaz et anémomètres relèvent de la sécurité et restent suivis en ISO 45001 §9.1.1.",
    preuve: "Applicabilité des exigences ISO 9001 (domaine d'application)",
    aConfirmerParChantier: false,
  },
  {
    norme: 'ISO 9001:2026',
    clause: '§8.5.5',
    exigence: "Activités après livraison : en déterminer l'étendue et y satisfaire",
    decision: 'SELON_CONTRAT',
    explication: "La galerie est remise à la fin des travaux, après vérification du chantier par les équipes du donneur d'ordre : le plus souvent, aucune activité n'est demandée ensuite. Quand le donneur d'ordre demande une reprise après la remise, l'enregistrer comme retour du client (Paramètres › Messagerie, catégorie §8.2.1 c) et comme anomalie qualité : §8.7.1 couvre les non-conformités détectées après la livraison (méthode Hydromines du 23 novembre 2026).",
    preuve: "Applicabilité des exigences ISO 9001 (domaine d'application)",
    aConfirmerParChantier: true,
  },
];
