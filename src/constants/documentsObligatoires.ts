import { DocumentIso } from '../types';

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
    description: 'Engagement écrit de la direction sur la politique HSE. Doit être signée, datée, diffusée à tous les agents et affichée sur les sites.',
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
    description: 'Identification et évaluation de tous les risques professionnels spécifiques au site SMI : purge, boulonnage, explosifs, LHD, espaces confinés, circulation. À mettre à jour après chaque accident ou changement de méthode.',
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
    description: 'DIR spécifique au site OUMEJRANE : forage, minage, chargement, premiers secours prioritaires.',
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
    description: 'DIR spécifique au site KOUDIA : avancement et marinage (LHD), stabilité des fronts.',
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
    description: 'Plan de prévention établi avec le donneur d\'ordre du site. Il définit les responsabilités et la coordination en matière de santé et de sécurité entre les deux parties (ISO 45001 §8.1.1 : coordonner avec les autres employeurs présents sur le lieu de travail).',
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
    description: 'Critères de fonctionnement et dispositions de maîtrise sur site.',
    obligatoire: true,
    exigeParNorme: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Processus de communication environnementale',
    categorie: 'PROCEDURE',
    normeLabel: 'ISO 14001:2026 — Clause 7.4',
    clauseId: '14001-7.4',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Ce qui est communiqué, quand, avec qui et comment, en interne et en externe ; prise en compte des obligations de conformité.',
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
    description: 'Identification des enjeux internes et externes influant sur la conformité des prestations et la satisfaction du client, avec la détermination explicite de ceux qui découlent des changements climatiques (ou la mention qu\'aucun n\'est pertinent), et leur revue périodique (ISO 9001:2026 §4.1).',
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
    description: 'Identification des parties intéressées pertinentes (client, prestataires, autorités), de leurs exigences pertinentes, y compris celles relatives aux changements climatiques le cas échéant, de celles traitées par le SMQ, et leur revue périodique (ISO 9001:2026 §4.2).',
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
    normeLabel: 'ISO 9001:2026 — Clause 5.1.1 a à l',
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
    normeLabel: 'ISO 9001:2026 — Clause 5.1.1 i',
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
    obligatoire: false, // doublon de « Procédure de Maîtrise des Éléments de Sortie Non Conformes » (9001-8.7-doc), seule exigée depuis le 24 novembre 2026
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
    titre: 'Détermination des Ressources Nécessaires',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 7.1.1',
    clauseId: '9001-7.1.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Document déterminant les ressources nécessaires, en considérant les capacités et contraintes internes et ce qui doit être obtenu auprès de prestataires externes (ISO 9001:2026 §7.1.1).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Exigences Applicables au Service de Forage',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 8.2.2',
    clauseId: '9001-8.2.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable de site',
    description: 'Document définissant les exigences du service (exigences légales et réglementaires applicables, exigences nécessaires jugées par Hydromines) et la capacité à y répondre (ISO 9001:2026 §8.2.2).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Revue de Commande ou de Contrat avant Engagement',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 8.2.3',
    clauseId: '9001-8.2.3',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable de site',
    description: 'Procédure et enregistrements de la revue avant engagement : exigences du client, écarts avec les exigences antérieures, résultats de la revue (ISO 9001:2026 §8.2.3).',
    obligatoire: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Gestion des Modifications de Commande',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 8.2.4',
    clauseId: '9001-8.2.4',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable de site',
    description: 'Procédure de mise à jour et de communication des informations documentées lorsque les exigences du client changent (ISO 9001:2026 §8.2.4).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Procédure d\'Identification et de Traçabilité',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 8.5.2',
    clauseId: '9001-8.5.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable de site',
    description: 'Moyens d\'identification des éléments de sortie de la prestation et informations de traçabilité nécessaires comme preuve (ISO 9001:2026 §8.5.2).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Registre des Biens Fournis par le Client',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 8.5.3',
    clauseId: '9001-8.5.3',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable de site',
    description: 'Registre des biens fournis par le client et utilisés sur le site : identification, vérification, protection, et notification en cas de perte ou de dégradation (ISO 9001:2026 §8.5.3).',
    obligatoire: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Procédure de Préservation des Éléments de Sortie',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 8.5.4',
    clauseId: '9001-8.5.4',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable de site',
    description: 'Mesures de préservation des éléments de sortie pendant la prestation : identification, manutention, stockage, protection (ISO 9001:2026 §8.5.4).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Plan de Maîtrise du Forage',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 8.1',
    clauseId: '9001-8.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable de site',
    description: 'Exigences du donneur d\'ordre, critères d\'acceptation de la galerie, critères du processus de forage et de tir, maîtrise sur le terrain, ressources, et actions pour prévenir l\'erreur humaine (ISO 9001:2026 §8.1 a à e et §8.5.1 g).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Procédure de Maîtrise des Modifications de la Prestation',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 8.5.6',
    clauseId: '9001-8.5.6',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable de site',
    description: 'Revue et maîtrise des modifications de la prestation, avec preuves des résultats de la revue, des personnes autorisant et des actions (ISO 9001:2026 §8.5.6).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Plan de Surveillance et de Mesure du SMQ',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 9.1.1',
    clauseId: '9001-9.1.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable Qualité',
    description: 'Détermination de ce qui est surveillé et mesuré, des méthodes, du moment, de l\'analyse et de l\'évaluation de la performance du SMQ (ISO 9001:2026 §9.1.1).',
    obligatoire: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Matrice de Communication du SMQ',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 7.4',
    clauseId: '9001-7.4-matrice',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable de site',
    description: 'Matrice déterminant les communications internes et externes pertinentes pour le SMQ : sur quoi, quand, avec qui, comment et qui communique (ISO 9001:2026 §7.4 a–e).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Méthodes de Suivi de la Satisfaction du Client',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 9.1.2',
    clauseId: '9001-9.1.2-methodes',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable Qualité',
    description: 'Méthodes déterminées pour obtenir, surveiller et revoir les informations sur la satisfaction du client, et leurs sources, par exemple les réunions avec le client et les retours lors de ses visites de chantier (géologues, géomètres, responsables, ingénieurs), les attachements signés, les réclamations et les compliments (ISO 9001:2026 §9.1.2, NOTE).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Matrice des compétences environnementales',
    categorie: 'AUTRE',
    normeLabel: 'ISO 14001:2026 — Clause 7.2',
    clauseId: '14001-7.2-matrice',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Compétences nécessaires par fonction pour les travaux ayant une incidence sur la performance environnementale et la capacité à respecter les obligations de conformité (chef de poste, mineur, boutefeu, conducteur d\'engin, mécanicien, etc.), avec la preuve de compétence conservée (ISO 14001:2026 §7.2).',
    obligatoire: true,
    exigeParNorme: false,
    delaiRevisionMois: 24
  },
  {
    titre: 'Applicabilité des exigences de cycle de vie (§8.1 a et d)',
    categorie: 'AUTRE',
    normeLabel: 'ISO 14001:2026 — Clause 8.1',
    clauseId: '14001-8.1',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable HSE',
    description: 'Justification, pour une activité de services miniers (forage de galeries, marinage, tir), de l\'applicabilité des points a (conception) et d (information sur les impacts du transport, de l\'utilisation, du traitement de fin de vie et de l\'élimination finale) de §8.1, et des points b et c (maîtrise des prestataires et fournisseurs, communication des exigences). Document à rédiger par Hydromines.',
    obligatoire: true,
    exigeParNorme: false,
    delaiRevisionMois: 24
  },
  {
    titre: 'Matrice des Compétences par Fonction',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 7.2',
    clauseId: '9001-7.2-matrice',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable de site',
    description: 'Matrice des compétences nécessaires par fonction (chef de poste, mineur, aide mineur, boutefeu, conducteur d\'engin, mécanicien, électricien, etc.) pour les travaux ayant une incidence sur la performance du SMQ (ISO 9001:2026 §7.2 a).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Procédure de Maîtrise des Prestataires Externes',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 8.4.2',
    clauseId: '9001-8.4.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable Achats',
    description: 'Maîtrise définie pour chaque prestataire externe et son élément de sortie, impact sur la conformité du service, efficacité de sa propre maîtrise et vérifications nécessaires (ISO 9001:2026 §8.4.2).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Exigences Communiquées aux Prestataires Externes',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 8.4.3',
    clauseId: '9001-8.4.3',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable Achats',
    description: 'Exigences communiquées aux prestataires externes : prestation à fournir, approbations, compétences, interactions, maîtrise et surveillance, vérifications chez le prestataire (ISO 9001:2026 §8.4.3).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Procédure de Maîtrise des Éléments de Sortie Non Conformes',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 8.7.2',
    clauseId: '9001-8.7-doc',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable Qualité',
    description: 'Procédure d\'identification et de traitement des éléments de sortie non conformes : correction, isolement, information du client, dérogation ; informations documentées sur la nature, les actions, les dérogations et l\'autorité décisionnaire (ISO 9001:2026 §8.7.1 et §8.7.2).',
    obligatoire: true,
    delaiRevisionMois: 24
  },
  {
    titre: 'Programme d\'Audit Interne',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 9.2.2',
    clauseId: '9001-9.2.2',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Responsable Qualité',
    description: 'Programme d\'audit : fréquence, méthodes, responsabilités, exigences de planification et compte rendu ; objectifs, critères et champ de chaque audit ; objectivité et impartialité des auditeurs (ISO 9001:2026 §9.2.2).',
    obligatoire: true,
    delaiRevisionMois: 12
  },
  {
    titre: 'Applicabilité des exigences ISO 9001 (domaine d\'application)',
    categorie: 'AUTRE',
    normeLabel: 'ISO 9001:2026 — Clause 4.3',
    clauseId: '9001-4.3-exclusion',
    site: 'TOUS',
    version: 'v1.0',
    dateProchRevision: '',
    responsable: 'Direction Générale',
    description: 'Partie du domaine d\'application qui justifie chaque exigence ISO 9001 jugée non applicable (ISO 9001:2026 §4.3 : le domaine d\'application doit fournir une justification pour toute exigence non applicable, sous forme d\'information documentée). §8.3 Conception et développement : non applicable. Hydromines creuse les galeries selon les plans et les exigences du donneur d\'ordre (actuellement Groupe Managem) ; elle ne conçoit ni ne développe aucun produit ni service. La clause 8.2 (exigences relatives aux services) reste applicable et couverte par 9001-8.2, 9001-8.2.2, 9001-8.2.3 et 9001-8.2.4. §7.1.5 Ressources pour la surveillance et la mesure : non applicable. Hydromines n\'utilise aucun appareil à elle pour vérifier la conformité de la galerie (section, direction, longueur) : les mètres sont mesurés par le service géométrie du donneur d\'ordre avec ses propres appareils, et la preuve est l\'attachement mensuel signé (décision Hydromines du 23 novembre 2026). §8.5.1 f Validation des processus : non applicable. Le résultat de chaque étape (foration, chargement, marinage, soutènement) est vérifié sur place par une observation et une mesure faites au moment des travaux ; aucun résultat ne reste invérifiable après coup (décision Hydromines du 25 novembre 2026). §8.5.5 Activités après livraison : applicable selon le contrat. La galerie est remise à la fin des travaux, après vérification du site par les équipes du donneur d\'ordre ; le plus souvent, aucune activité n\'est demandée ensuite. Une reprise demandée après la remise est traitée comme retour du client et non-conformité détectée après la livraison (§8.2.1 c et §8.7.1). La conformité ne peut être déclarée que si ces exigences non applicables n\'ont pas d\'incidence sur la conformité du service et la satisfaction du client (§4.3). À confirmer site par site (chaque mine et son donneur d\'ordre).',
    obligatoire: true,
    delaiRevisionMois: 36
  }
];

// Fonction utilitaire : calculer la date de prochaine révision
export function calculerDateRevision(dateBase: string, delaiMois: number): string {
  // Calcul en date locale ; le jour est ramené au dernier jour du mois cible (31 janv. + 1 mois = 28/29 févr.)
  const [y, m, d] = dateBase.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return '';
  const total = (m - 1) + delaiMois;
  const ty = y + Math.floor(total / 12);
  const tm = ((total % 12) + 12) % 12;
  const lastDay = new Date(ty, tm + 1, 0).getDate();
  const td = Math.min(d, lastDay);
  return `${ty}-${String(tm + 1).padStart(2, '0')}-${String(td).padStart(2, '0')}`;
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
