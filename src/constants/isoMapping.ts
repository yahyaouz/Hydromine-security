export type IsoNorme = 'ISO_45001' | 'ISO_14001' | 'ISO_9001';
export type IsoScoreStatus = 'CRITICAL' | 'WARNING' | 'GOOD' | 'EXCELLENT' | 'AUDIT_READY';
export type Site = 'SMI' | 'OUMEJRANE' | 'KOUDIA' | 'OUANSIMI' | 'BOU-AZZER';

export interface IsoClause {
  id: string;
  norme: IsoNorme;
  clause: string;
  titre: string;
  description: string;
  points: number;
  collection: string;
  calcDescription: string;
  threshold: {
    excellent: number;
    acceptable: number;
    critique: number;
  };
  applicableSites: Site[] | 'ALL';
  objectifMensuel?: {
    parSite: number;
    unite: string;
  };
}

export const ISO_CLAUSES_MAP: IsoClause[] = [

  // ─── ISO 45001:2018 ─────────────────────────
  { id: '45001-4.1', norme: 'ISO_45001', clause: '4.1', titre: 'Contexte de l\'organisme', description: 'Enjeux internes et externes affectant le SST', points: 10, collection: 'documents_iso', calcDescription: 'Document d\'analyse du contexte en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-4.2', norme: 'ISO_45001', clause: '4.2', titre: 'Parties intéressées', description: 'Besoins et attentes des travailleurs et parties intéressées', points: 10, collection: 'documents_iso', calcDescription: 'Registre des parties intéressées en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-4.3', norme: 'ISO_45001', clause: '4.3', titre: 'Périmètre du système', description: 'Scope du système de management SST', points: 10, collection: 'documents_iso', calcDescription: 'Document de périmètre en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-4.4', norme: 'ISO_45001', clause: '4.4', titre: 'Système de management SST et ses processus', description: 'Cartographie des processus SST et de leurs interactions (cycle PDCA)', points: 10, collection: 'documents_iso', calcDescription: 'Cartographie des processus SST en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-5.1', norme: 'ISO_45001', clause: '5.1', titre: 'Leadership et engagement', description: 'Engagement actif de la direction', points: 15, collection: 'documents_iso', calcDescription: 'Preuve documentée d\'engagement direction en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-5.2', norme: 'ISO_45001', clause: '5.2', titre: 'Politique SST', description: 'Politique HSE signée, communiquée et affichée', points: 15, collection: 'documents_iso', calcDescription: 'Politique HSE en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-5.3', norme: 'ISO_45001', clause: '5.3', titre: 'Rôles et responsabilités', description: 'Organigramme des responsabilités SST', points: 10, collection: 'documents_iso', calcDescription: 'Organigramme des responsabilités en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  {
    id: '45001-5.4',
    norme: 'ISO_45001',
    clause: '5.4',
    titre: 'Consultation et participation des travailleurs',
    description: 'Participation active des mineurs et équipes : sensibilisations, dialogues de sécurité et remontée terrain',
    points: 15,
    collection: 'dialogues',
    calcDescription: 'Engagement des équipes fond : réalisation conjointe des dialogues de sécurité et taux de présence aux sensibilisations',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 8, unite: 'dialogues' }
  },
  {
    id: '45001-6.1.2',
    norme: 'ISO_45001',
    clause: '6.1.2',
    titre: 'Identification des dangers et évaluation des risques',
    description: 'Registre structuré des risques professionnels par site, avec évaluation initiale et résiduelle',
    points: 15,
    collection: 'registre_risques',
    calcDescription: 'Ratio de risques à jour (révision non dépassée) et couverture des risques résiduels critiques par un plan d\'action',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-6.1.3',
    norme: 'ISO_45001',
    clause: '6.1.3',
    titre: 'Détermination des exigences légales SST',
    description: 'Identification et évaluation de la conformité aux obligations légales de santé et sécurité au travail (registre légal)',
    points: 15,
    collection: 'laws_data',
    calcDescription: 'Ratio d\'obligations légales SST identifiées et conformes dans le registre légal',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-6.1.4',
    norme: 'ISO_45001',
    clause: '6.1.4',
    titre: 'Planification des actions',
    description: 'Traçabilité entre les dangers/risques identifiés (6.1.2) et les plans d\'action réels engagés pour les traiter',
    points: 15,
    collection: 'registre_risques',
    calcDescription: 'Ratio de risques sécurité actifs avec un plan d\'action réellement tracé',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-6.2',
    norme: 'ISO_45001',
    clause: '6.2',
    titre: 'Objectifs et planification',
    description: 'Objectifs SSE mesurables par site, avec suivi de progression et plans d\'action associés',
    points: 10,
    collection: 'objectifs_cibles',
    calcDescription: 'Ratio d\'objectifs actifs mis à jour récemment (3 mois) et taux d\'objectifs atteints ou en bonne voie',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-6.3',
    norme: 'ISO_45001',
    clause: '6.3',
    titre: 'Planification des changements',
    description: 'Gestion structurée des changements affectant le système de management SST (nouveaux procédés, équipements, organisation)',
    points: 15,
    collection: 'changements_sme',
    calcDescription: 'Ratio de changements correctement évalués avant mise en œuvre et vérifiés en efficacité après implémentation',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-8.1.3',
    norme: 'ISO_45001',
    clause: '8.1.3',
    titre: 'Gestion du changement',
    description: 'Processus de mise en œuvre et contrôle des changements SST, y compris les changements NON planifiés (accidentels, découverts après coup) nécessitant une action corrective sur leurs effets négatifs',
    points: 15,
    collection: 'changements_sme',
    calcDescription: 'Ratio de changements non planifiés correctement traités (effets négatifs analysés et action corrective engagée)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-7.1',
    norme: 'ISO_45001',
    clause: '7.1',
    titre: 'Ressources',
    description: 'Détermination et mise à disposition des ressources nécessaires au système de management SST',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document de planification des ressources SST en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-7.2',
    norme: 'ISO_45001',
    clause: '7.2',
    titre: 'Compétences',
    description: 'Formation et sensibilisation des agents aux risques de leur poste',
    points: 10,
    collection: 'sensibilisations',
    calcDescription: 'Ratio sensibilisations réalisées (statut FAIT) vs objectif 4/site/mois',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 4, unite: 'sensibilisations' }
  },
  {
    id: '45001-7.3',
    norme: 'ISO_45001',
    clause: '7.3',
    titre: 'Sensibilisation et droit de retrait',
    description: 'Connaissance par les travailleurs de la politique SST, des risques les concernant, et de leur droit de cesser le travail face à un danger grave et imminent sans représailles',
    points: 15,
    collection: 'sensibilisations',
    calcDescription: 'Ratio de sensibilisations réalisées incluant explicitement le droit de retrait, et traçabilité des situations de danger grave/imminent traitées sans représailles',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-7.4',
    norme: 'ISO_45001',
    clause: '7.4',
    titre: 'Communication',
    description: 'Dialogues de sécurité et communication terrain',
    points: 10,
    collection: 'dialogues',
    calcDescription: 'Ratio dialogues réalisés vs objectif 8/site/mois',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 8, unite: 'dialogues' }
  },
  {
    id: '45001-8.1',
    norme: 'ISO_45001',
    clause: '8.1',
    titre: 'Planification opérationnelle et maîtrise',
    description: 'Plans d\'action correctifs et préventifs (CAPA)',
    points: 10,
    collection: 'plan_actions',
    calcDescription: 'Ratio CAPA fermées dans délai vs total CAPA créées ce mois',
    threshold: { excellent: 85, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-8.1.4',
    norme: 'ISO_45001',
    clause: '8.1.4',
    titre: 'Achats et approvisionnements',
    description: 'Vérification que les achats de matériel, équipements et prestations n\'introduisent pas de nouveaux risques SST — évaluation sécurité des prestataires externes',
    points: 15,
    collection: 'fournisseurs',
    calcDescription: 'Ratio de prestataires SECURITE/MULTIPLE évalués à jour selon leur criticité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-8.2',
    norme: 'ISO_45001',
    clause: '8.2',
    titre: 'Préparation et réponse aux situations d\'urgence',
    description: 'Plans d\'urgence fond et surface à jour (évacuation, incendie galerie, éboulement, arsenic) et dispositifs d\'alerte',
    points: 15,
    collection: 'documents_iso',
    calcDescription: 'Disponibilité en vigueur des plans d\'urgence miniers et conformité des dispositifs de gestion de crise',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-9.1',
    norme: 'ISO_45001',
    clause: '9.1',
    titre: 'Surveillance, mesure, analyse et évaluation',
    description: 'KPIs sécurité renseignés : heures travaillées, TF1, TG',
    points: 10,
    collection: 'stats_heures',
    calcDescription: '10 pts si les stats heures du mois en cours sont complètes pour tous les sites',
    threshold: { excellent: 100, acceptable: 80, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-9.1.2',
    norme: 'ISO_45001',
    clause: '9.1.2',
    titre: 'Évaluation de la conformité réglementaire SST',
    description: 'Veille et évaluation périodique de conformité aux exigences légales minières (Code du travail, Règlements miniers, contrôles périodiques des compresseurs, treuils, installations)',
    points: 15,
    collection: 'documents_iso',
    calcDescription: 'Disponibilité et tenue à jour du Registre des exigences légales SST et conformité des contrôles réglementaires obligatoires',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-9.2',
    norme: 'ISO_45001',
    clause: '9.2',
    titre: 'Audit interne',
    description: 'Réalisation des audits terrain internes',
    points: 15,
    collection: 'audits',
    calcDescription: 'Ratio audits réalisés ce mois vs objectif 2/site/mois minimum',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 2, unite: 'audits' }
  },
  {
    id: '45001-10.2',
    norme: 'ISO_45001',
    clause: '10.2',
    titre: 'Non-conformités et actions correctives',
    description: 'Anomalies avec plan d\'action associé et clos',
    points: 10,
    collection: 'anomalies',
    calcDescription: 'Ratio anomalies avec planActionId renseigné vs total anomalies du mois',
    threshold: { excellent: 85, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-10.3',
    norme: 'ISO_45001',
    clause: '10.3',
    titre: 'Amélioration continue',
    description: 'Tendance d\'amélioration du système de management SST dans le temps, basée sur l\'évolution du score de conformité global sur plusieurs mois',
    points: 15,
    collection: 'iso_scores',
    calcDescription: 'Comparaison du score ISO 45001 global sur les 3 derniers mois glissants vs les 3 mois précédents',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-8.8',
    norme: 'ISO_45001',
    clause: '8.8',
    titre: 'Signalement des quasi-accidents',
    description: 'Culture du signalement volontaire - indicateur de maturité HSE',
    points: 10,
    collection: 'evenements',
    calcDescription: 'Au moins 1 quasi-accident signalé par site ce mois = 10 pts. 0 signalement = 0 pt (absence de signalement ≠ absence de risque)',
    threshold: { excellent: 100, acceptable: 60, critique: 0 },
    applicableSites: 'ALL'
  },

  // ─── ISO 14001:2015 ─────────────────────────
  {
    id: '14001-4.1',
    norme: 'ISO_14001',
    clause: '4.1',
    titre: 'Contexte de l\'organisme',
    description: 'Contexte de l\'organisme incluant les 5 conditions environnementales (pollution, ressources naturelles, climat, biodiversité, écosystèmes) — ISO 14001:2026',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document d\'analyse du contexte environnemental en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-4.2',
    norme: 'ISO_14001',
    clause: '4.2',
    titre: 'Parties intéressées',
    description: 'Besoins et attentes des parties intéressées environnementales',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Registre des parties intéressées environnementales en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-4.3',
    norme: 'ISO_14001',
    clause: '4.3',
    titre: 'Périmètre du système',
    description: 'Scope du système de management environnemental',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document de périmètre SME en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-4.4',
    norme: 'ISO_14001',
    clause: '4.4',
    titre: 'Système de management environnemental et ses processus',
    description: 'Cartographie des processus environnementaux et de leurs interactions',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Cartographie des processus SME en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-5.1',
    norme: 'ISO_14001',
    clause: '5.1',
    titre: 'Leadership et engagement',
    description: 'Engagement actif de la direction pour l\'environnement',
    points: 15,
    collection: 'documents_iso',
    calcDescription: 'Preuve documentée d\'engagement direction environnement en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-5.2',
    norme: 'ISO_14001',
    clause: '5.2',
    titre: 'Politique environnementale',
    description: 'Politique environnementale formelle signée par la direction, affichée et communiquée aux parties intéressées',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Disponibilité et validité de la Politique environnementale en vigueur signée par la Direction',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-5.3',
    norme: 'ISO_14001',
    clause: '5.3',
    titre: 'Rôles et responsabilités',
    description: 'Organigramme des responsabilités environnementales',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Organigramme des responsabilités environnementales en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-6.1.2',
    norme: 'ISO_14001',
    clause: '6.1.2',
    titre: 'Identification des risques environnementaux',
    description: 'Registre structuré des aspects et impacts environnementaux par site, avec évaluation initiale et résiduelle',
    points: 15,
    collection: 'registre_risques',
    calcDescription: 'Ratio de risques environnementaux à jour (révision non dépassée) et couverture des risques critiques par un plan d\'action',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-6.2',
    norme: 'ISO_14001',
    clause: '6.2',
    titre: 'Objectifs environnementaux',
    description: 'Objectifs environnementaux mesurables par site, avec suivi de progression et plans d\'action associés',
    points: 10,
    collection: 'objectifs_cibles',
    calcDescription: 'Ratio d\'objectifs environnementaux actifs mis à jour récemment (3 mois) et taux d\'objectifs atteints ou en bonne voie',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-6.3',
    norme: 'ISO_14001',
    clause: '6.3',
    titre: 'Planification des changements',
    description: 'Gestion structurée des changements environnementaux selon exigence ISO 14001:2026 (nouveaux procédés, équipements, organisation)',
    points: 15,
    collection: 'changements_sme',
    calcDescription: 'Ratio de changements environnementaux correctement évalués avant mise en œuvre et vérifiés en efficacité après implémentation',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-6.1.3',
    norme: 'ISO_14001',
    clause: '6.1.3',
    titre: 'Obligations de conformité réglementaire environnementale',
    description: 'Surveillance et conformité des exigences légales environnementales et seuils réglementaires miniers',
    points: 15,
    collection: 'env_monitoring',
    calcDescription: 'Taux de conformité des paramètres réglementaires mesurés (rejets, poussières, bruit) et régularité des contrôles',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 2, unite: 'relevés' }
  },
  {
    id: '14001-6.1.4',
    norme: 'ISO_14001',
    clause: '6.1.4',
    titre: 'Risques et opportunités environnementaux',
    description: 'Registre distinct et traçable des risques et opportunités environnementaux, avec traçabilité vers leur source (contexte 4.1, parties intéressées 4.2, aspects 6.1.2, obligations 6.1.3) — exigence ISO 14001:2026',
    points: 15,
    collection: 'registre_risques',
    calcDescription: 'Ratio de risques/opportunités environnementaux avec traçabilité de source documentée',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-8.1',
    norme: 'ISO_14001',
    clause: '8.1',
    titre: 'Maîtrise opérationnelle environnementale',
    description: 'Anomalies environnementales traitées — inclut la maîtrise des processus, produits et services fournis en externe (fournisseurs, sous-traitants) selon ISO 14001:2026',
    points: 15,
    collection: 'anomalies',
    calcDescription: 'Ratio anomalies type ENV traitées vs total anomalies ENV ce mois',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-8.2',
    norme: 'ISO_14001',
    clause: '8.2',
    titre: 'Préparation et réponse aux urgences environnementales',
    description: 'Plans d\'urgence environnementale (pollution exhaure, fuite hydrocarbures/arsenic, rupture digue) et protocoles de rétention',
    points: 15,
    collection: 'documents_iso',
    calcDescription: 'Disponibilité des plans d\'intervention d\'urgence environnementale et conformité des équipements de rétention/neutralisation',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-9.1',
    norme: 'ISO_14001',
    clause: '9.1',
    titre: 'Surveillance et mesure environnementale',
    description: 'Relevés réguliers des indicateurs environnementaux',
    points: 10,
    collection: 'env_monitoring',
    calcDescription: 'Score moyen de conformité des relevés (champ conforme === true) ce mois',
    threshold: { excellent: 95, acceptable: 80, critique: 60 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 4, unite: 'relevés' }
  },
  {
    id: '14001-9.1.2',
    norme: 'ISO_14001',
    clause: '9.1.2',
    titre: 'Évaluation de la conformité réglementaire environnementale',
    description: 'Évaluation périodique de conformité aux exigences légales environnementales (autorisation d\'exploitation, seuils rejets d\'eau d\'exhaure, émissions atmosphériques et gestion des stériles)',
    points: 15,
    collection: 'documents_iso',
    calcDescription: 'Disponibilité et révision à jour du Registre légal environnemental et conformité globale des déclarations environnementales',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-9.2',
    norme: 'ISO_14001',
    clause: '9.2',
    titre: 'Audit interne environnemental',
    description: 'Programme d\'audits internes du système de management environnemental, réalisés par des auditeurs indépendants du site audité',
    points: 20,
    collection: 'audits',
    calcDescription: 'Ratio quantité × qualité × impartialité des audits environnementaux réalisés',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 1, unite: 'audits' }
  },
  {
    id: '14001-10.1',
    norme: 'ISO_14001',
    clause: '10.1',
    titre: 'Amélioration continue',
    description: 'Tendance d\'amélioration du système de management environnemental dans le temps (clause fusionnée 10.1/10.3 selon ISO 14001:2026), basée sur l\'évolution du score de conformité global sur plusieurs mois',
    points: 15,
    collection: 'iso_scores',
    calcDescription: 'Comparaison du score ISO 14001 global sur les 3 derniers mois glissants vs les 3 mois précédents',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-10.2',
    norme: 'ISO_14001',
    clause: '10.2',
    titre: 'Non-conformités environnementales',
    description: 'Incidents environnementaux avec CAPA fermée',
    points: 10,
    collection: 'evenements',
    calcDescription: 'Ratio incidents INCIDENT_ENV avec CAPA associée et fermée vs total incidents ENV',
    threshold: { excellent: 90, acceptable: 75, critique: 50 },
    applicableSites: 'ALL'
  },

  // ─── ISO 9001:2015 ─────────────────────────
  {
    id: '9001-4.1',
    norme: 'ISO_9001',
    clause: '4.1',
    titre: 'Contexte de l\'organisme',
    description: 'Enjeux internes et externes affectant la qualité',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document d\'analyse du contexte qualité en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-4.2',
    norme: 'ISO_9001',
    clause: '4.2',
    titre: 'Parties intéressées',
    description: 'Besoins et attentes des clients et parties prenantes qualité',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Registre des parties intéressées qualité en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-4.3',
    norme: 'ISO_9001',
    clause: '4.3',
    titre: 'Périmètre du système',
    description: 'Scope du système de management de la qualité',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document de périmètre SMQ en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-4.4',
    norme: 'ISO_9001',
    clause: '4.4',
    titre: 'Système de management de la qualité et ses processus',
    description: 'Cartographie des processus SMQ et séquence de leurs interactions',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Cartographie des processus SMQ en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-5.1',
    norme: 'ISO_9001',
    clause: '5.1',
    titre: 'Leadership et engagement',
    description: 'Engagement de la direction et orientation client',
    points: 15,
    collection: 'documents_iso',
    calcDescription: 'Preuve documentée d\'engagement direction qualité en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-5.1.1',
    norme: 'ISO_9001',
    clause: '5.1.1',
    titre: 'Culture qualité et comportement éthique',
    description: 'Promotion et démonstration par la direction d\'une culture qualité et d\'un comportement éthique (ISO 9001:2026) — valeurs partagées, attitudes, comportements observés',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document de preuve de la culture qualité et de l\'engagement éthique de la direction en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-5.2',
    norme: 'ISO_9001',
    clause: '5.2',
    titre: 'Politique qualité',
    description: 'Politique qualité formelle signée par la direction, affichée et communiquée aux parties intéressées',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Disponibilité et validité de la Politique qualité en vigueur signée par la Direction',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-5.3',
    norme: 'ISO_9001',
    clause: '5.3',
    titre: 'Rôles et responsabilités',
    description: 'Organigramme des responsabilités qualité',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Organigramme des responsabilités qualité en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-6.1.2',
    norme: 'ISO_9001',
    clause: '6.1.2',
    titre: 'Actions face aux risques qualité',
    description: 'Détermination, analyse, évaluation des risques pouvant affecter la conformité et la satisfaction client, et actions proportionnées pour les traiter',
    points: 10,
    collection: 'registre_risques',
    calcDescription: 'Ratio de risques qualité à jour (révision non dépassée) et couverture des risques critiques par un plan d\'action',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-6.1.3',
    norme: 'ISO_9001',
    clause: '6.1.3',
    titre: 'Actions face aux opportunités qualité',
    description: 'Détermination et poursuite active des opportunités d\'amélioration de la performance qualité (ISO 9001:2026 — Opportunity Based Thinking), distinctement du traitement des risques',
    points: 10,
    collection: 'registre_risques',
    calcDescription: 'Ratio d\'opportunités qualité identifiées à jour et couverture des opportunités prioritaires par un plan d\'action',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-6.2',
    norme: 'ISO_9001',
    clause: '6.2',
    titre: 'Objectifs qualité',
    description: 'Objectifs qualité mesurables par site, avec suivi de progression et plans d\'action associés',
    points: 15,
    collection: 'objectifs_cibles',
    calcDescription: 'Ratio d\'objectifs qualité actifs mis à jour récemment (3 mois) et taux d\'objectifs atteints ou en bonne voie',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-6.3',
    norme: 'ISO_9001',
    clause: '6.3',
    titre: 'Planification des changements',
    description: 'Planification des modifications du SMQ garantissant son intégrité, l\'allocation des ressources et la réallocation des responsabilités',
    points: 15,
    collection: 'changements_sme',
    calcDescription: 'Ratio de modifications qualité correctement évaluées avant mise en œuvre et vérifiés en efficacité après implémentation',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.2',
    norme: 'ISO_9001',
    clause: '7.2',
    titre: 'Compétence',
    description: 'Sessions de sensibilisation et formation qualité réalisées par site',
    points: 15,
    collection: 'sensibilisations',
    calcDescription: 'Ratio de sensibilisations qualité réalisées sur l\'objectif mensuel',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.3',
    norme: 'ISO_9001',
    clause: '7.3',
    titre: 'Sensibilisation',
    description: 'Connaissance par le personnel de la politique qualité et de sa contribution à l\'efficacité du système',
    points: 15,
    collection: 'sensibilisations',
    calcDescription: 'Ratio de sensibilisations réalisées, niveau de traitement des non-conformités qualité signalées',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.4',
    norme: 'ISO_9001',
    clause: '7.4',
    titre: 'Communication',
    description: 'Communication interne et externe relative au système de management qualité',
    points: 15,
    collection: 'dialogues',
    calcDescription: 'Ratio de communications internes et externes tracées',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.1.4',
    norme: 'ISO_9001',
    clause: '7.1.4',
    titre: 'Environnement pour la mise en œuvre des processus',
    description: 'Environnement de travail couvrant les facteurs physiques (température, bruit, ergonomie), sociaux (non-discrimination) et psychologiques (prévention du stress et de l\'épuisement) — ISO 9001:2026',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document de politique d\'environnement de travail (physique/social/psychologique) en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.1.5',
    norme: 'ISO_9001',
    clause: '7.1.5',
    titre: 'Ressources pour la surveillance et la mesure',
    description: 'Maîtrise métrologique des équipements critiques de mesure (détecteurs de gaz, balances minérales, anémomètres) — étalonnage et vérification périodique',
    points: 15,
    collection: 'equipements_etalonnage',
    calcDescription: 'Ratio d\'équipements critiques de mesure étalonnés et conformes',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.1.6',
    norme: 'ISO_9001',
    clause: '7.1.6',
    titre: 'Connaissances organisationnelles',
    description: 'Identification et maintien des connaissances organisationnelles nécessaires au fonctionnement des processus qualité',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Registre des connaissances organisationnelles en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.5',
    norme: 'ISO_9001',
    clause: '8.5',
    titre: 'Maîtrise de la production et des opérations',
    description: 'Surveillance opérationnelle continue et maîtrise des processus miniers (teneurs, cadences, sécurité des procédés)',
    points: 20,
    collection: 'stats_heures',
    calcDescription: 'Taux de conformité des suivis journaliers de production et maîtrise des paramètres opératoires par chantier',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.6',
    norme: 'ISO_9001',
    clause: '8.6',
    titre: 'Libération des produits et services',
    description: 'Validation formelle par un responsable, distinct de l\'auditeur, avant clôture d\'un audit/intervention — preuve de conformité et traçabilité de l\'autorité de libération',
    points: 15,
    collection: 'audits',
    calcDescription: 'Ratio d\'audits clôturés avec validation formelle tracée (valideParUid distinct de l\'auditeur)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.4',
    norme: 'ISO_9001',
    clause: '8.4',
    titre: 'Maîtrise des prestataires externes',
    description: 'Sélection, évaluation et réévaluation périodique des fournisseurs et sous-traitants selon leur criticité',
    points: 20,
    collection: 'fournisseurs',
    calcDescription: 'Ratio de fournisseurs évalués à jour, pondéré par la criticité, avec traçabilité des non-conformités via CAPA',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.7',
    norme: 'ISO_9001',
    clause: '8.7',
    titre: 'Maîtrise des éléments de sortie non conformes',
    description: 'Anomalies opérationnelles détectées et traitées',
    points: 20,
    collection: 'anomalies',
    calcDescription: 'Ratio anomalies avec statut RESOLU vs total anomalies ce mois',
    threshold: { excellent: 85, acceptable: 70, critique: 55 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-9.1',
    norme: 'ISO_9001',
    clause: '9.1',
    titre: 'Surveillance des performances',
    description: 'Données de performance mensuelles renseignées par site',
    points: 15,
    collection: 'stats_heures',
    calcDescription: 'Ratio de sites ayant des données de stats heures saisies (heures > 0) pour le mois en cours',
    threshold: { excellent: 100, acceptable: 80, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-9.1.2',
    norme: 'ISO_9001',
    clause: '9.1.2',
    titre: 'Satisfaction client',
    description: 'Suivi et évaluation de la perception client/donneur d\'ordre quant à la satisfaction de leurs besoins et attentes',
    points: 20,
    collection: 'satisfaction_clients',
    calcDescription: 'Taux de satisfaction moyen déclaré par les clients/donneurs d\'ordre, absence d\'enquête = non-conformité',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-4.3-exclusion',
    norme: 'ISO_9001',
    clause: '4.3 (exclusion)',
    titre: 'Exclusions de périmètre justifiées',
    description: 'Déclaration formelle d\'exclusion des clauses 8.2 (détermination des exigences produits) et 8.3 (conception et développement) du périmètre du système de management qualité, Hydromines étant un prestataire de services de sous-traitance minière sans activité de conception ni de fabrication de produits physiques, conformément à la clause 4.3 qui autorise ce type d\'exclusion justifiée.',
    points: 5,
    collection: 'documents_iso',
    calcDescription: 'Document d\'exclusion de périmètre en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-9.2',
    norme: 'ISO_9001',
    clause: '9.2',
    titre: 'Audits internes qualité',
    description: 'Réalisation des audits internes qualité planifiés et niveau de conformité terrain',
    points: 20,
    collection: 'audits',
    calcDescription: 'Réalisation des audits qualité planifiés et score moyen terrain pondéré (quantité × qualité)',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 1, unite: 'audits' }
  },
  {
    id: '9001-10.3',
    norme: 'ISO_9001',
    clause: '10.3',
    titre: 'Amélioration continue',
    description: 'Plans d\'action avec amélioration documentée et clôturée',
    points: 20,
    collection: 'plan_actions',
    calcDescription: 'Ratio plans d\'action avec statut TERMINE et dateClôture renseignée vs total plans ce mois',
    threshold: { excellent: 85, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-7.5',
    norme: 'ISO_45001',
    clause: '7.5',
    titre: 'Informations documentées',
    description: 'Maintien des documents requis par la norme (politiques, procédures, plans d\'urgence, DIR)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Ratio documents EN_VIGUEUR / total documents ISO 45001 enregistrés',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-9.3',
    norme: 'ISO_45001',
    clause: '9.3',
    titre: 'Revue de direction',
    description: 'Revue périodique du système de management par la direction',
    points: 15,
    collection: 'revues_direction',
    calcDescription: 'Présence d\'une revue de direction réalisée dans les 12 derniers mois avec décisions suivies',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-7.5',
    norme: 'ISO_14001',
    clause: '7.5',
    titre: 'Informations documentées',
    description: 'Documents environnementaux requis (aspects env., procédures déchets, plan urgence env.)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Ratio documents EN_VIGUEUR / total documents ISO 14001 enregistrés',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-9.3',
    norme: 'ISO_14001',
    clause: '9.3',
    titre: 'Revue de direction',
    description: 'Revue périodique du système de management par la direction',
    points: 15,
    collection: 'revues_direction',
    calcDescription: 'Présence d\'une revue de direction réalisée dans les 12 derniers mois avec décisions suivies',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.5',
    norme: 'ISO_9001',
    clause: '7.5',
    titre: 'Informations documentées',
    description: 'Documents qualité requis (politique qualité, procédures opérationnelles, fiches NC)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Ratio documents EN_VIGUEUR / total documents ISO 9001 enregistrés',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-9.3',
    norme: 'ISO_9001',
    clause: '9.3',
    titre: 'Revue de direction',
    description: 'Revue périodique du système de management par la direction',
    points: 15,
    collection: 'revues_direction',
    calcDescription: 'Présence d\'une revue de direction réalisée dans les 12 derniers mois avec décisions suivies',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  }
];

export function getIsoScoreStatus(score: number): IsoScoreStatus {
  if (score >= 90) return 'AUDIT_READY';
  if (score >= 80) return 'EXCELLENT';
  if (score >= 70) return 'GOOD';
  if (score >= 55) return 'WARNING';
  return 'CRITICAL';
}

export function getIsoScoreColor(status: IsoScoreStatus): string {
  switch(status) {
    case 'AUDIT_READY': return '#D4AF37';
    case 'EXCELLENT':   return '#10B981';
    case 'GOOD':        return '#3B82F6';
    case 'WARNING':     return '#F59E0B';
    case 'CRITICAL':    return '#EF4444';
  }
}

export function getIsoScoreLabel(status: IsoScoreStatus): string {
  switch(status) {
    case 'AUDIT_READY': return 'PRÊT POUR AUDIT ✓';
    case 'EXCELLENT':   return 'EXCELLENT';
    case 'GOOD':        return 'BON';
    case 'WARNING':     return 'À AMÉLIORER';
    case 'CRITICAL':    return 'CRITIQUE';
  }
}
