import { DocumentIso, DocCategorie } from '../types';

// Clauses ISO 45001 dont l'article exige formellement une information documentée (selon la norme ISO 45001:2018) :
// Exigé (true) : 4.3, 5.2, 5.3, 6.1.1, 6.1.2 (et 6.1.2.2), 6.1.3, 6.2 (6.2.2), 7.2, 7.4 (7.4.1), 8.1 (8.1.1 c), 8.2, 9.1 (9.1.1), 9.1.2, 9.2 (9.2.2), 9.3, 10.2, 10.3
// Non exigé formellement (false, preuve recommandée) : 4.1, 4.2, 4.4, 5.1, 5.4, 7.1, 7.3
export const CLAUSES_ISO_45001_EXIGEES: readonly string[] = [
  '45001-4.3',
  '45001-5.2',
  '45001-5.3',
  '45001-6.1',
  '45001-6.1.1',
  '45001-6.1.2',
  '45001-6.1.2.2',
  '45001-6.1.3',
  '45001-6.2',
  '45001-6.2.2',
  '45001-7.2',
  '45001-7.4',
  '45001-7.4.1',
  '45001-8.1',
  '45001-8.1.1',
  '45001-8.2',
  '45001-9.1',
  '45001-9.1.1',
  '45001-9.1.2',
  '45001-9.2',
  '45001-9.2.2',
  '45001-9.3',
  '45001-10.2',
  '45001-10.3'
];

export const CLAUSES_ISO_45001_NON_EXIGEES: readonly string[] = [
  '45001-4.1',
  '45001-4.2',
  '45001-4.4',
  '45001-5.1',
  '45001-5.4',
  '45001-7.1',
  '45001-7.3'
];

export const CLAUSES_ISO_14001_EXIGEES: readonly string[] = [
  '14001-4.3',
  '14001-5.2',
  '14001-6.1.1',
  '14001-6.1.2',
  '14001-6.1.3',
  '14001-6.1.4',
  '14001-6.2',
  '14001-7.2',
  '14001-7.4',
  '14001-8.1',
  '14001-8.2',
  '14001-9.1',
  '14001-9.1.2',
  '14001-9.2',
  '14001-9.3',
  '14001-10.2'
];

export const CLAUSES_ISO_14001_NON_EXIGEES: readonly string[] = [
  '14001-4.1',
  '14001-4.2',
  '14001-4.4',
  '14001-5.1',
  '14001-5.3',
  '14001-7.1'
];

export function isClauseExigee(clauseId?: string): boolean {
  if (!clauseId) return false;
  if (clauseId.startsWith('45001')) {
    if (CLAUSES_ISO_45001_NON_EXIGEES.some(c => clauseId === c || clauseId.startsWith(c))) {
      return false;
    }
    return CLAUSES_ISO_45001_EXIGEES.some(c => clauseId === c || clauseId.startsWith(c));
  }
  if (clauseId.startsWith('14001')) {
    if (CLAUSES_ISO_14001_NON_EXIGEES.some(c => clauseId === c || clauseId.startsWith(c))) {
      return false;
    }
    return CLAUSES_ISO_14001_EXIGEES.some(c => clauseId === c || clauseId.startsWith(c));
  }
  return false;
}

export const isClause45001Exigee = isClauseExigee;

export function getDocumentExigenceLabel(doc: { clauseId?: string; exigeParNorme?: boolean }): string {
  const isExige = doc.exigeParNorme !== undefined ? doc.exigeParNorme : isClauseExigee(doc.clauseId);
  if (isExige) {
    if (doc.clauseId?.startsWith('45001')) return 'Exigé par ISO 45001';
    if (doc.clauseId?.startsWith('14001')) return 'Exigé par ISO 14001';
    if (doc.clauseId?.startsWith('9001')) return 'Exigé par ISO 9001';
    return 'Exigé par la norme';
  }
  return 'Preuve recommandée';
}

// Type partiel — sans id, dates, statut, fichier (générés dynamiquement)
export type DocumentTemplate = Omit<DocumentIso,
  'id' | 'statut' | 'dateCreation' | 'dateDerniereRevision' |
  'fichierUrl' | 'fichierNom' | 'synced'
> & {
  delaiRevisionMois: number; // Délai standard de révision en mois
};

export const DOCUMENTS_OBLIGATOIRES: DocumentTemplate[] = [

  // ─── ISO 45001:2018 ───────────────────────────────────────

  {
    titre: 'Analyse du Contexte de l\'Organisme (enjeux internes/externes)',
    categorie: 'AUTRE',
    normeLabel: 'ISO 45001:2018 — Clause 4.1',
    clauseId: '45001-4.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Identification des enjeux internes (structure, ressources, culture) et externes (réglementaire, marché, parties prenantes) affectant le système de management SST.',
    obligatoire: true,
    exigeParNorme: false,
    delaiRevisionMois: 24
  },
  {
    titre: 'Registre des Parties Intéressées et leurs Besoins/Attentes',
    categorie: 'REGISTRE',
    normeLabel: 'ISO 45001:2018 — Clause 4.2',
    clauseId: '45001-4.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Liste des parties intéressées (travailleurs, autorités, sous-traitants, communautés riveraines) et leurs exigences pertinentes pour le SST.',
    obligatoire: true,
    exigeParNorme: false,
    delaiRevisionMois: 24
  },
  {
    titre: 'Périmètre du Système de Management (Scope)',
    categorie: 'AUTRE',
    normeLabel: 'ISO 45001:2018 — Clause 4.3',
    clauseId: '45001-4.3',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Document définissant les limites et l\'applicabilité du système de management SST (sites, activités, processus couverts).',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Cartographie des Processus SST et leurs Interactions',
    categorie: 'AUTRE',
    normeLabel: 'ISO 45001:2018 — Clause 4.4',
    clauseId: '45001-4.4',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Cartographie documentée représentant l\'ensemble des processus SST (pilotage, opérationnels, support) et la matrice de leurs interactions selon le cycle PDCA.',
    obligatoire: true,
    exigeParNorme: false,
    delaiRevisionMois: 24
  },
  {
    titre: 'Preuve d\'Engagement de la Direction (Leadership)',
    categorie: 'AUTRE',
    normeLabel: 'ISO 45001:2018 — Clause 5.1',
    clauseId: '45001-5.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Document formalisant l\'engagement actif de la direction : allocation de ressources, intégration du SST dans les décisions business, communication de l\'importance du système.',
    obligatoire: true,
    exigeParNorme: false,
    delaiRevisionMois: 12
  },
  {
    titre: 'Politique HSE de l\'entreprise',
    categorie: 'POLITIQUE',
    normeLabel: 'ISO 45001:2018 — Clause 5.2',
    clauseId: '45001-5.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',   // Sera calculée à l'initialisation
    responsable: 'Direction Générale',
    description: 'Engagement écrit de la direction sur la politique HSE. Doit être signée, datée, diffusée à tous les agents et affichée sur les chantiers.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Organigramme des Rôles, Responsabilités et Autorités SST',
    categorie: 'AUTRE',
    normeLabel: 'ISO 45001:2018 — Clause 5.3',
    clauseId: '45001-5.3',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Organigramme définissant qui est responsable de quoi dans le système de management SST, communiqué à tout le personnel.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Méthode et critères d\'évaluation des risques S&ST',
    categorie: 'PROCEDURE',
    normeLabel: 'ISO 45001:2018 — Clause 6.1.2',
    clauseId: '45001-6.1.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Méthode de cotation (probabilité, gravité, criticité), seuils d\'acceptation, périodes de revue des risques et règles de priorisation. ISO 45001 §6.1.2.2 exige de conserver cette information documentée.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Document d\'Identification des Risques (DIR) — SMI',
    categorie: 'DIR',
    normeLabel: 'ISO 45001:2018 — Clause 8.1',
    clauseId: '45001-8.1',
    site: 'SMI',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Identification et évaluation de tous les risques professionnels spécifiques au chantier SMI : purge, boulonnage, explosifs, LHD, espaces confinés, circulation. À mettre à jour après chaque accident ou changement de méthode.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Document d\'Identification des Risques (DIR) — OUMEJRANE',
    categorie: 'DIR',
    normeLabel: 'ISO 45001:2018 — Clause 8.1',
    clauseId: '45001-8.1',
    site: 'OUMEJRANE',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'DIR spécifique au chantier OUMEJRANE : forage, minage, chargement, premiers secours prioritaires.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Document d\'Identification des Risques (DIR) — KOUDIA',
    categorie: 'DIR',
    normeLabel: 'ISO 45001:2018 — Clause 8.1',
    clauseId: '45001-8.1',
    site: 'KOUDIA',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'DIR spécifique au chantier KOUDIA : avancement et marinage (LHD), stabilité des fronts.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Document d\'Identification des Risques (DIR) — BOU-AZZER',
    categorie: 'DIR',
    normeLabel: 'ISO 45001:2018 — Clause 8.1',
    clauseId: '45001-8.1',
    site: 'BOU-AZZER',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'DIR critique BOU-AZZER : risque arsenic, foration sous eau obligatoire, décontamination, masques P3/FFP3, exhaure.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 6   // Révision semestrielle pour BOU-AZZER (arsenic)
  },
  {
    titre: 'Document d\'Identification des Risques (DIR) — OUANSIMI',
    categorie: 'DIR',
    normeLabel: 'ISO 45001:2018 — Clause 8.1',
    clauseId: '45001-8.1',
    site: 'OUANSIMI',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'DIR spécifique OUANSIMI : exhaure, soutènement, circulation engins.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Procédure de purge et soutènement',
    categorie: 'PROCEDURE',
    normeLabel: 'ISO 45001:2018 — Clause 8.1',
    clauseId: '45001-8.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Procédure détaillée de purge obligatoire avant toute reprise de chantier : techniques de purge à la pince (bec TYPE 2), zones à risque, EPI requis, interdictions absolues.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Procédure de manipulation des explosifs et tir',
    categorie: 'PROCEDURE',
    normeLabel: 'ISO 45001:2018 — Clause 8.1',
    clauseId: '45001-8.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Procédure complète pour la manipulation, le transport, la mise en place et le tir des explosifs. Inclut les distances de sécurité, les délais d\'attente post-tir, les vérifications de ratés.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Plan d\'urgence et d\'évacuation — SMI',
    categorie: 'PLAN_URGENCE',
    normeLabel: 'ISO 45001:2018 — Clause 8.2',
    clauseId: '45001-8.2',
    site: 'SMI',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Plan d\'urgence fond SMI : itinéraires d\'évacuation (Imiter 1/2/Est), points de rassemblement, numéros d\'urgence, rôles de chaque personne, procédure d\'appel des secours.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Plan d\'urgence et d\'évacuation — OUMEJRANE',
    categorie: 'PLAN_URGENCE',
    normeLabel: 'ISO 45001:2018 — Clause 8.2',
    clauseId: '45001-8.2',
    site: 'OUMEJRANE',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Plan d\'urgence fond OUMEJRANE : évacuation, premiers secours, contacts d\'urgence.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Plan d\'urgence et d\'évacuation — BOU-AZZER',
    categorie: 'PLAN_URGENCE',
    normeLabel: 'ISO 45001:2018 — Clause 8.2',
    clauseId: '45001-8.2',
    site: 'BOU-AZZER',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Plan d\'urgence BOU-AZZER incluant procédure de décontamination arsenic d\'urgence, douche de décontamination, référents médicaux.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Procédure de premiers secours en galerie',
    categorie: 'PROCEDURE',
    normeLabel: 'ISO 45001:2018 — Clause 8.2',
    clauseId: '45001-8.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Procédure de premiers secours adaptée au milieu souterrain : immobilisation blessé vertébral, brancardage en galerie étroite, protocole radio d\'appel des secours, gestes interdits.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Plan de prévention — SMI / Donneur d\'ordre',
    categorie: 'PLAN_PREVENTION',
    normeLabel: 'ISO 45001:2018 — Clause 8.1',
    clauseId: '45001-8.1',
    site: 'SMI',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Plan de prévention établi avec le donneur d\'ordre du chantier. Il définit les responsabilités et la coordination en matière de santé et de sécurité entre les deux parties (ISO 45001 §8.1.1 : coordonner avec les autres employeurs présents sur le lieu de travail).',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Procédure de gestion de l\'arsenic — BOU-AZZER',
    categorie: 'PROCEDURE',
    normeLabel: 'ISO 14001:2026 — Clause 8.1 / ISO 45001 — Clause 8.1',
    clauseId: '14001-8.1',
    site: 'BOU-AZZER',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Procédure spécifique BOU-AZZER : foration obligatoirement sous eau, port masque P3/FFP3, douche décontamination obligatoire à la remontée, interdiction manger/boire sans lavage mains. Valeur limite arsenic air : 0,01 mg/m³.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Registre de conformité légale et réglementaire SST',
    categorie: 'REGISTRE',
    normeLabel: 'ISO 45001:2018 — Clause 9.1.2',
    clauseId: '45001-9.1.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Registre complet des textes juridiques et exigences réglementaires SST applicables aux exploitations minières (textes applicables aux activités de l\'entreprise : Code du travail, droit minier, explosifs, vérifications périodiques des équipements).',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Registre des aspects environnementaux',
    categorie: 'REGISTRE',
    normeLabel: 'ISO 14001:2026 — Clause 6.1.2',
    clauseId: '14001-6.1.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Identification des aspects environnementaux significatifs de nos activités : poussières, déversements accidentels, déchets de chantier (huiles, batteries, explosifs), bruit, eau de foration. Évaluation de leur impact.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Critères de détermination des aspects environnementaux significatifs',
    categorie: 'PROCEDURE',
    normeLabel: 'ISO 14001:2026 — Clause 6.1.2',
    clauseId: '14001-6.1.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Critères établis pour décider quels aspects sont significatifs.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Procédure de planification : aspects, obligations, risques et opportunités',
    categorie: 'PROCEDURE',
    normeLabel: 'ISO 14001:2026 — Clause 6.1.1',
    clauseId: '14001-6.1.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Processus qui encadre la détermination des aspects, des obligations de conformité, des risques et opportunités, et la planification des actions.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Registre des obligations de conformité environnementales',
    categorie: 'REGISTRE',
    normeLabel: 'ISO 14001:2026 — Clause 6.1.3',
    clauseId: '14001-6.1.3',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Exigences légales et autres exigences applicables, y compris les exigences environnementales du donneur d\'ordre, avec leur applicabilité.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Registre de conformité réglementaire environnementale',
    categorie: 'REGISTRE',
    normeLabel: 'ISO 14001:2026 — Clause 9.1.2',
    clauseId: '14001-9.1.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Veille et évaluation annuelle de conformité aux exigences environnementales applicables : arrêtés miniers, conformité réglementaire et conventions de gestion des déchets dangereux.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Plan d\'urgence environnemental',
    categorie: 'PLAN_URGENCE',
    normeLabel: 'ISO 14001:2026 — Clause 8.2',
    clauseId: '14001-8.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Plan d\'intervention d\'urgence environnementale : fuites d\'hydrocarbures ou de produits chimiques en galerie, déversements accidentels, rétention et récupération immédiate.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Procédure de gestion des déchets dangereux',
    categorie: 'PROCEDURE',
    normeLabel: 'ISO 14001:2026 — Clause 8.1',
    clauseId: '14001-8.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Procédure de collecte, stockage et élimination des déchets dangereux de chantier : huiles usées, batteries de lampes frontales, emballages explosifs.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Critères opératoires et maîtrise des opérations à impact environnemental',
    categorie: 'PROCEDURE',
    normeLabel: 'ISO 14001:2026 — Clause 8.1',
    clauseId: '14001-8.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Critères de fonctionnement et dispositions de maîtrise sur chantier.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Plan de surveillance et de mesure environnementale',
    categorie: 'AUTRE',
    normeLabel: 'ISO 14001:2026 — Clause 9.1',
    clauseId: '14001-9.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Ce qui est mesuré, méthodes, critères d\'évaluation, indicateurs, fréquence, analyse.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Programme d\'audit interne environnemental',
    categorie: 'AUTRE',
    normeLabel: 'ISO 14001:2026 — Clause 9.2',
    clauseId: '14001-9.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Fréquence, méthodes, responsabilités, prise en compte de l\'importance environnementale des processus, des changements et des audits précédents.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Politique Environnementale',
    categorie: 'POLITIQUE',
    normeLabel: 'ISO 14001:2026 — Clause 5.2',
    clauseId: '14001-5.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Politique environnementale signée par la direction générale : engagements de prévention des pollutions minières, conformité réglementaire environnementale et amélioration continue.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },

  // ─── ISO 14001:2026 — Contexte & Leadership ────────────────
  {
    titre: 'Analyse du Contexte de l\'Organisme (enjeux internes/externes) — ISO 14001',
    categorie: 'AUTRE',
    normeLabel: 'ISO 14001:2026 — Clause 4.1',
    clauseId: '14001-4.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Identification des enjeux internes et externes affectant le système de management environnemental (conditions environnementales locales, climat, réglementation, biodiversité).',
    obligatoire: true,
    exigeParNorme: false,
    delaiRevisionMois: 24
  },
  {
    titre: 'Registre des Parties Intéressées et leurs Besoins/Attentes — ISO 14001',
    categorie: 'REGISTRE',
    normeLabel: 'ISO 14001:2026 — Clause 4.2',
    clauseId: '14001-4.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Liste des parties intéressées environnementales (autorités environnementales, riverains, ONG, donneurs d\'ordre) et leurs exigences applicables.',
    obligatoire: true,
    exigeParNorme: false,
    delaiRevisionMois: 24
  },
  {
    titre: 'Périmètre du Système de Management Environnemental (Scope)',
    categorie: 'AUTRE',
    normeLabel: 'ISO 14001:2026 — Clause 4.3',
    clauseId: '14001-4.3',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Document définissant les limites physiques et organisationnelles applicables au système de management environnemental (forage, marinage, déblais, déchets de chantier).',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Cartographie des Processus Environnementaux et leurs Interactions',
    categorie: 'AUTRE',
    normeLabel: 'ISO 14001:2026 — Clause 4.4',
    clauseId: '14001-4.4',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Cartographie des processus du SME et schéma d\'articulation démontrant les flux d\'entrées/sorties et la maîtrise des aspects environnementaux significatifs.',
    obligatoire: true,
    exigeParNorme: false,
    delaiRevisionMois: 24
  },
  {
    titre: 'Preuve d\'Engagement de la Direction — ISO 14001 (Leadership)',
    categorie: 'AUTRE',
    normeLabel: 'ISO 14001:2026 — Clause 5.1',
    clauseId: '14001-5.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Document formalisant l\'engagement de la direction sur la protection de l\'environnement, la prévention des pollutions et l\'allocation des ressources nécessaires.',
    obligatoire: true,
    exigeParNorme: false,
    delaiRevisionMois: 12
  },
  {
    titre: 'Organigramme des Rôles et Responsabilités Environnementales',
    categorie: 'AUTRE',
    normeLabel: 'ISO 14001:2026 — Clause 5.3',
    clauseId: '14001-5.3',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Organigramme et fiches de fonction définissant les responsabilités environnementales à tous les niveaux de l\'exploitation.',
    obligatoire: true,
    exigeParNorme: false,
    delaiRevisionMois: 24
  },
  {
    titre: 'Plan de ressources du système de management environnemental',
    categorie: 'AUTRE',
    normeLabel: 'ISO 14001:2026 — Clause 7.1',
    clauseId: '14001-7.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Document identifiant les ressources humaines, matérielles et financières allouées au système de management environnemental (forage, marinage, pompage local des venues d\'eau, gestion des déblais et déchets).',
    obligatoire: true,
    exigeParNorme: false,
    delaiRevisionMois: 24
  },

  // ─── ISO 9001:2026 ─────────────────────────────────────────
  {
    titre: 'Politique Qualité',
    categorie: 'POLITIQUE',
    normeLabel: 'ISO 9001:2026 — Clause 5.2',
    clauseId: '9001-5.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Politique qualité signée par la direction : engagements sur la qualité des opérations minières, objectifs de rendement sécurisé, amélioration continue.',
    obligatoire: true,
    delaiRevisionMois: 12
  },

  // ─── ISO 9001:2026 — Contexte & Leadership ──────────────────
  {
    titre: 'Analyse du Contexte de l\'Organisme (enjeux internes/externes) — ISO 9001',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 4.1',
    clauseId: '9001-4.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Identification des enjeux internes et externes influant sur la conformité des prestations minières et la satisfaction client.',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Registre des Parties Intéressées et leurs Exigences — ISO 9001',
    categorie: 'REGISTRE',
    normeLabel: 'ISO 9001:2026 — Clause 4.2',
    clauseId: '9001-4.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Identification des clients, donneurs d\'ordre, prestataires et régulateurs ainsi que leurs exigences qualité et contractuelles.',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Périmètre du Système de Management de la Qualité (Scope)',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 4.3',
    clauseId: '9001-4.3',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Définition du domaine d\'application du SMQ : processus d\'extraction, foration, transport et prestations de services miniers.',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Cartographie des Processus Qualité et Système de Management (SMQ)',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 4.4',
    clauseId: '9001-4.4',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Cartographie globale des processus qualité (processus de direction, réalisation opérationnelle minière, support) et séquence détaillée de leurs interactions.',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Preuve d\'Engagement de la Direction — ISO 9001 (Leadership)',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 5.1',
    clauseId: '9001-5.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Preuve d\'engagement de la direction envers la qualité, l\'orientation client, l\'approche processus et l\'amélioration continue.',
    obligatoire: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Culture Qualité et Éthique',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 5.1.1',
    clauseId: '9001-5.1.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Déclaration de la direction sur la culture qualité et le comportement éthique attendu (valeurs, exemples observés, communication).',
    obligatoire: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Revue des Exigences du Donneur d\'Ordre',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 5.1.2',
    clauseId: '9001-5.1.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Preuve de revue périodique par la direction des exigences contractuelles du donneur d\'ordre (Managem) par site — avancement attendu, standards de foration, délais.',
    obligatoire: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Organigramme des Rôles, Responsabilités et Autorités Qualité',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 5.3',
    clauseId: '9001-5.3',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Définition des responsabilités et autorités pour garantir la conformité des processus et le fonctionnement du SMQ.',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Procédure de gestion des non-conformités',
    categorie: 'PROCEDURE',
    normeLabel: 'ISO 9001:2026 — Clause 8.7',
    clauseId: '9001-8.7',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Procédure de traitement des non-conformités opérationnelles : détection, enregistrement, analyse des causes, actions correctives, clôture et vérification d\'efficacité.',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Plan de Ressources SST (humaines, matérielles, financières)',
    categorie: 'AUTRE',
    normeLabel: 'ISO 45001:2018 — Clause 7.1',
    clauseId: '45001-7.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Document identifiant les ressources humaines, matérielles et financières allouées au système de management SST.',
    obligatoire: true,
    exigeParNorme: false,
    delaiRevisionMois: 24
  },
  {
    titre: 'Plan de Dotation en Personnel de Forage',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 7.1.2',
    clauseId: '9001-7.1.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction des Opérations',
    description: 'Plan de dotation en personnel (foreurs, chefs de chantier, topographes) permettant d\'atteindre les objectifs d\'avancement contractuels par site.',
    obligatoire: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Plan de Maintenance des Infrastructures de Forage',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 7.1.3',
    clauseId: '9001-7.1.3',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable Maintenance',
    description: 'Plan de maintenance et de disponibilité des infrastructures nécessaires aux opérations : foreuses, ventilation, alimentation électrique, réseaux de communication en galerie.',
    obligatoire: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Politique Environnement de Travail',
    categorie: 'POLITIQUE',
    normeLabel: 'ISO 9001:2026 — Clause 7.1.4',
    clauseId: '9001-7.1.4',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Politique couvrant les facteurs physiques, sociaux et psychologiques de l\'environnement de travail (ISO 9001:2026).',
    obligatoire: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Registre des Connaissances Organisationnelles Qualité',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 7.1.6',
    clauseId: '9001-7.1.6',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Document identifiant les connaissances organisationnelles nécessaires au fonctionnement des processus qualité (savoir-faire technique minier, retours d\'expérience, expertise interne critique).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Déclaration d\'Exclusion de Périmètre ISO 9001 (Clause 8.3)',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 4.3',
    clauseId: '9001-4.3-exclusion',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Déclaration formelle d\'exclusion de la clause 8.3 (conception et développement) du périmètre du système de management qualité, Hydromines étant un prestataire de services de sous-traitance minière sans activité de conception ni de fabrication de produits physiques, conformément à la clause 4.3 qui autorise ce type d\'exclusion justifiée. La clause 8.2 (exigences pour les produits ET SERVICES) est applicable et couverte par la clause 9001-8.2 du présent référentiel, la relation avec le donneur d\'ordre (Groupe Managem) constituant une prestation de service à part entière.',
    obligatoire: true,
    delaiRevisionMois: 36
  }
];

// Fonction utilitaire : calculer la date de prochaine révision
export function calculerDateRevision(dateBase: string, delaiMois: number): string {
  const date = new Date(dateBase);
  date.setMonth(date.getMonth() + delaiMois);
  return date.toISOString().split('T')[0];
}

// Fonction utilitaire : retourner les documents manquants pour un site donné
// (documents obligatoires qui ne sont pas encore dans la base de données)
export function getDocumentsManquants(
  docsExistants: { clauseId: string; site: string; statut: string }[],
  site: string
): DocumentTemplate[] {
  return DOCUMENTS_OBLIGATOIRES.filter(template => {
    // Le template concerne ce site ou tous les sites
    if (template.site !== 'TOUS' && template.site !== site) return false;
    // Vérifier s'il existe un document correspondant dans la base
    const existe = docsExistants.some(d =>
      d.clauseId === template.clauseId &&
      (d.site === site || d.site === 'TOUS') &&
      d.statut !== 'MANQUANT' &&
      d.statut !== 'OBSOLETE'
    );
    return !existe;
  });
}

// Nombre total de documents obligatoires par site
export function getNbDocumentsObligatoires(site: string): number {
  return DOCUMENTS_OBLIGATOIRES.filter(d =>
    d.obligatoire && (d.site === 'TOUS' || d.site === site)
  ).length;
}
