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
  { id: '45001-4.1', norme: 'ISO_45001', clause: '4.1', titre: 'Compréhension de l\'organisme et de son contexte', description: 'Enjeux internes et externes affectant le SST', points: 10, collection: 'documents_iso', calcDescription: 'Document d\'analyse du contexte en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-4.2', norme: 'ISO_45001', clause: '4.2', titre: 'Compréhension des besoins et attentes des travailleurs et autres parties intéressées', description: 'Besoins et attentes des travailleurs et parties intéressées', points: 10, collection: 'documents_iso', calcDescription: 'Registre des parties intéressées en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-4.3', norme: 'ISO_45001', clause: '4.3', titre: 'Détermination du périmètre d\'application du système de management de la S&ST', description: 'Scope du système de management SST', points: 10, collection: 'documents_iso', calcDescription: 'Document de périmètre en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-4.4', norme: 'ISO_45001', clause: '4.4', titre: 'Système de management de la S&ST', description: 'Cartographie des processus SST et de leurs interactions (cycle PDCA)', points: 10, collection: 'documents_iso', calcDescription: 'Cartographie des processus SST en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-5.1', norme: 'ISO_45001', clause: '5.1', titre: 'Leadership et engagement', description: 'Engagement actif de la direction', points: 15, collection: 'documents_iso', calcDescription: 'Preuve documentée d\'engagement direction en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-5.2', norme: 'ISO_45001', clause: '5.2', titre: 'Politique de S&ST', description: 'Politique HSE signée, communiquée et affichée', points: 15, collection: 'documents_iso', calcDescription: 'Politique HSE en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-5.3', norme: 'ISO_45001', clause: '5.3', titre: 'Rôles, responsabilités et autorités au sein de l\'organisme', description: 'Organigramme des responsabilités SST', points: 10, collection: 'documents_iso', calcDescription: 'Organigramme des responsabilités en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  {
    id: '45001-5.4',
    norme: 'ISO_45001',
    clause: '5.4',
    titre: 'Consultation et participation des travailleurs',
    description: 'Participation active des mineurs et équipes : sensibilisations, dialogues de sécurité et remontée terrain',
    points: 15,
    collection: 'dialogues',
    calcDescription: '60 % dialogues de sécurité (quantité + boucle fermée avis/action) + 40 % part des risques SÉCURITÉ actifs avec travailleurs consultés (aucun risque → 0)',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 8, unite: 'dialogues' }
  },
  {
    id: '45001-6.1.2',
    norme: 'ISO_45001',
    clause: '6.1.2',
    titre: 'Identification des dangers et évaluation des risques et opportunités',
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
    titre: 'Détermination des exigences légales et autres exigences',
    description: 'Détermination de l\'applicabilité des textes légaux SST (Droit minier, Santé-Sécurité, Explosifs, Équipements) et tenue à jour sous 12 mois',
    points: 15,
    collection: 'lois_evaluations',
    calcDescription: '% des textes légaux SST avec applicabilité déterminée (OUI/NON) et revue sous 12 mois',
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
    titre: 'Objectifs de S&ST et planification des actions pour les atteindre',
    description: 'Objectifs SSE mesurables par site, avec suivi de progression et plans d\'action associés',
    points: 10,
    collection: 'objectifs_cibles',
    calcDescription: '50 % mesurables et planifiés + 20 % communiqués + 15 % suivi récent + 15 % taux d\'atteinte',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-8.1.3',
    norme: 'ISO_45001',
    clause: '8.1.3',
    titre: 'Pilotage du changement',
    description: 'Processus de maîtrise des changements SST planifiés (temporaires et permanents) — évaluation préalable des conséquences et vérification d\'efficacité — et examen des changements non planifiés (effets négatifs analysés, action corrective engagée)',
    points: 15,
    collection: 'changements_sme',
    calcDescription: '60 % changements planifiés (évaluation préalable + efficacité vérifiée) + 40 % changements non planifiés traités (composante vide non applicable, sans changement = 0)',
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
    calcDescription: 'Score (40/30/30) : Habilitations valides (40%), sessions COMPETENCE FAIT vs cible (30%), part sessions COMPETENCE avec efficacité évaluée sur 12 mois (30%)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 4, unite: 'sensibilisations' }
  },
  {
    id: '45001-7.3',
    norme: 'ISO_45001',
    clause: '7.3',
    titre: 'Sensibilisation/prise de conscience',
    description: 'Connaissance par les travailleurs de la politique SST, des risques les concernant, et de leur droit de cesser le travail face à un danger grave et imminent sans représailles',
    points: 15,
    collection: 'sensibilisations',
    calcDescription: 'Score (50/50) : Sessions SENSIBILISATION_SST FAIT vs cible mensuelle (50%), couverture des 6 sujets normatifs §7.3 sur 12 mois glissants (50%)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 4, unite: 'sensibilisations' }
  },
  {
    id: '45001-7.4',
    norme: 'ISO_45001',
    clause: '7.4',
    titre: 'Communication',
    description: 'Dialogues de sécurité et communication terrain',
    points: 10,
    collection: 'dialogues',
    calcDescription: '70 % dialogues réalisés vs objectif mensuel (8 par site) + 30 % sites avec au moins une communication externe consignée sur 12 mois',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 8, unite: 'dialogues' }
  },
  {
    id: '45001-8.1',
    norme: 'ISO_45001',
    clause: '8.1',
    titre: 'Planification et maîtrise opérationnelles',
    description: 'Plans d\'action correctifs (CAPA), permis de travail à haut risque (PTW), contrôles d\'engins (VGP), et coordination des activités avec le donneur d\'ordre et les autres intervenants (§8.1.1)',
    points: 10,
    collection: 'plan_actions',
    calcDescription: 'Pondération : 40% CAPA, 25% PTW, 15% VGP, 20% coordination avec le donneur d\'ordre sur 12 mois (composantes vides non applicables, poids reporté)',
    threshold: { excellent: 85, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-8.1.2',
    norme: 'ISO_45001',
    clause: '8.1.2',
    titre: 'Élimination des dangers et réduction des risques pour la S&ST',
    description: 'Application de la hiérarchie des mesures de prévention (éliminer, substituer, protection collective, administratif, EPI) aux risques significatifs, avec justification documentée du recours aux niveaux inférieurs et réduction effective du risque résiduel',
    points: 15,
    collection: 'plan_actions',
    calcDescription: '40 % niveau de hiérarchie renseigné + 40 % niveau supérieur ou justifié + 20 % réduction du risque résiduel',
    threshold: { excellent: 85, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-8.1.4',
    norme: 'ISO_45001',
    clause: '8.1.4',
    titre: 'Acquisition de biens et services',
    description: 'Vérification que les achats de matériel, équipements et prestations n\'introduisent pas de nouveaux risques SST — évaluation sécurité des prestataires externes',
    points: 15,
    collection: 'fournisseurs',
    calcDescription: 'Composantes applicables pondérées : prestataires approuvés à jour de réévaluation (0% si aucun approuvé), sous-traitance travaux avec critère sécurité évalué, critiques suivis <12m, non-conformités avec CAPA',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-8.2',
    norme: 'ISO_45001',
    clause: '8.2',
    titre: 'Préparation et réponse aux situations d\'urgence',
    description: 'Processus et plans d\'urgence en vigueur, sensibilisations aux urgences, essais et exercices périodiques, révision après exercice/incident, et communication aux tiers et services de secours',
    points: 15,
    collection: 'exercices_urgence',
    calcDescription: 'Score (25/20/25/15/15) : Plans d\'urgence en vigueur non échus (25%), sensibilisations urgence FAIT (20%), exercices d\'urgence (25%), plans révisés ou CAPA suite exercice/urgence (15%), parties externes informées (15%)',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-9.1',
    norme: 'ISO_45001',
    clause: '9.1',
    titre: 'Surveillance, mesure, analyse et évaluation de la performance',
    description: 'KPIs sécurité renseignés : heures travaillées, TF1, TG',
    points: 10,
    collection: 'stats_heures',
    calcDescription: '60 % sites avec statistiques heures du mois renseignées + 40 % équipements de mesure étalonnés',
    threshold: { excellent: 100, acceptable: 80, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-9.1.2',
    norme: 'ISO_45001',
    clause: '9.1.2',
    titre: 'Évaluation de la conformité',
    description: 'Évaluation de la conformité aux exigences légales SST applicables (Droit minier, SST, Explosifs, Équipements), registre documentaire et aptitude médicale',
    points: 15,
    collection: 'lois_evaluations',
    calcDescription: '40 % conformité légale SST (0 % si aucune loi applicable) + 30 % registre documentaire + 30 % aptitude médicale des actifs',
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
    calcDescription: '40 % audits réalisés vs objectif (2 par site et par mois) + 25 % score moyen + 20 % impartialité de l\'auditeur + 15 % objectif d\'audit renseigné',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 2, unite: 'audits' }
  },
  {
    id: '45001-10.2',
    norme: 'ISO_45001',
    clause: '10.2',
    titre: 'Événement indésirable, non-conformité et actions correctives',
    description: 'Réaction aux incidents (accidents, incidents, quasi-accidents) et aux non-conformités : enquête avec les travailleurs, cause racine, revue du risque, action corrective et vérification d\'efficacité',
    points: 20,
    collection: 'anomalies',
    calcDescription: '55 % traitement anomalies/événements + 25 % efficacité CAPA clôturées + 20 % participation travailleurs et revue du risque (aucun événement → non applicable)',
    threshold: { excellent: 85, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-10.3',
    norme: 'ISO_45001',
    clause: '10.3',
    titre: 'Amélioration continue',
    description: 'Amélioration continue du système de management SST basée sur le taux de clôture des actions correctives et le score moyen des audits terrain (clause 10.3)',
    points: 15,
    collection: 'plan_actions',
    calcDescription: '50 % actions correctives terminées + 50 % score moyen des audits (sans donnée = 0)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },

  // ─── ISO 14001:2026 ─────────────────────────
  {
    id: '14001-4.1',
    norme: 'ISO_14001',
    clause: '4.1',
    titre: 'Contexte de l\'organisme',
    description: 'Contexte de l\'organisme incluant les 5 conditions environnementales (pollution, ressources naturelles, climat, biodiversité, écosystèmes) — ISO 14001:2026',
    points: 10,
    collection: 'documents_iso',
    calcDescription: '50 % analyse documentaire en vigueur + 50 % conditions environnementales déterminées (5 conditions, validité 12 mois)',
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
    description: 'Scope du système de management environnemental considérant le cycle de vie',
    points: 10,
    collection: 'documents_iso',
    calcDescription: '50 % périmètre documentaire en vigueur + 50 % perspective de cycle de vie déterminée (4 étapes, validité 12 mois)',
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
    points: 10,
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
    points: 15,
    collection: 'documents_iso',
    calcDescription: '70 % politique environnementale en vigueur signée par la direction + 30 % engagements formels documentés (3 engagements)',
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
    id: '14001-6.1.1',
    norme: 'ISO_14001',
    clause: '6.1.1',
    titre: 'Planification — Généralités',
    description: 'Processus de planification : détermination des aspects, obligations de conformité, risques et opportunités à prendre en compte',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Procédure de planification en vigueur, révision non dépassée',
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
    calcDescription: '30 % révision à jour + 25 % critiques couverts CAPA (reporté si 0) + 20 % significativité déterminée + 15 % conditions fonctionnement (3) + 10 % cycle de vie (4 étapes)',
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
    calcDescription: '50 % mesurables et planifiés + 20 % communiqués + 15 % suivi récent + 15 % atteinte',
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
    titre: 'Obligations de conformité',
    description: "Détermination des obligations de conformité environnementales : textes légaux applicables et exigences écrites du donneur d'ordre et du site.",
    points: 15,
    collection: 'lois_evaluations',
    calcDescription: "60 % textes légaux déterminés sous 12 mois ; 40 % exigences du donneur d'ordre et du site déterminées sous 12 mois (ou déclaration « aucune exigence écrite » valide).",
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-6.1.4',
    norme: 'ISO_14001',
    clause: '6.1.4',
    titre: 'Risques et opportunités',
    description: 'Registre distinct et traçable des risques et opportunités environnementaux, avec traçabilité vers leur source (contexte 4.1, parties intéressées 4.2, aspects 6.1.2, obligations 6.1.3) — exigence ISO 14001:2026',
    points: 15,
    collection: 'registre_risques',
    calcDescription: "45 % traçabilité de source + 30 % équilibre risques et opportunités + 25 % conditions environnementales pertinentes (4.1) reliées (reporté à 60/40 si 0 condition Oui).",
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-6.1.5',
    norme: 'ISO_14001',
    clause: '6.1.5',
    titre: 'Planification d\'actions',
    description: 'Actions planifiées face aux aspects significatifs, risques et opportunités et obligations de conformité',
    points: 15,
    collection: 'plan_actions',
    calcDescription: 'Couverture des risques actifs et obligations non conformes par plan (40%), responsable et échéance (30%), et efficacité clôturée (30%)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-7.1',
    norme: 'ISO_14001',
    clause: '7.1',
    titre: 'Ressources',
    description: 'Détermination et fourniture des ressources nécessaires au système de management environnemental',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Présence d\'un plan de ressources environnementales validé et en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-7.2',
    norme: 'ISO_14001',
    clause: '7.2',
    titre: 'Compétences',
    description: 'Compétences des personnes dont le travail influe sur la performance environnementale et évaluation de leur efficacité',
    points: 10,
    collection: 'sensibilisations',
    calcDescription: 'Sessions de formation aux compétences environnementales réalisées (50%) et part avec efficacité évaluée sur 12 mois (50%)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 1, unite: 'formations' }
  },
  {
    id: '14001-7.3',
    norme: 'ISO_14001',
    clause: '7.3',
    titre: 'Sensibilisation',
    description: 'Sensibilisation du personnel à la politique, aux aspects environnementaux significatifs et aux conséquences du non-respect',
    points: 15,
    collection: 'sensibilisations',
    calcDescription: 'Séances de sensibilisation environnementale réalisées (50%) et couverture des 4 thèmes normatifs sous 12 mois (50%)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 4, unite: 'séances' }
  },
  {
    id: '14001-7.4',
    norme: 'ISO_14001',
    clause: '7.4',
    titre: 'Communication',
    description: 'Processus de communication interne et externe sur les aspects environnementaux et décisions de communiquer consignées',
    points: 10,
    collection: 'communications_externes',
    calcDescription: 'Couverture des sites en messages officiels environnementaux (50%) et communications externes avec décision consignée (50%)',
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
    calcDescription: '40 % aspects avec mesures de maîtrise + 30 % prestataires environnementaux approuvés et informés + 30 % anomalies environnementales traitées',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-8.2',
    norme: 'ISO_14001',
    clause: '8.2',
    titre: 'Préparation et réponse aux urgences environnementales',
    description: 'Plans et organisation de réponse aux urgences environnementales : déversement accidentel d\'hydrocarbures, incendie d\'engin, venue d\'eau, pollution des eaux d\'exhaure, dispersion de poussières',
    points: 15,
    collection: 'documents_iso',
    calcDescription: '30 % plan par site + 20 % formation + 30 % exercices + 20 % révision',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-9.1',
    norme: 'ISO_14001',
    clause: '9.1',
    titre: 'Surveillance, mesure, analyse et évaluation',
    description: 'Surveillance et mesure des indicateurs environnementaux (eau, consommations, poussières, tri des déchets)',
    points: 10,
    collection: 'env_monitoring',
    calcDescription: '40 % conformité aux seuils validés + 20 % volume de relevés + 20 % traçabilité aspects AES + 20 % équipements étalonnés (composantes vides reportées)',
    threshold: { excellent: 95, acceptable: 80, critique: 60 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 4, unite: 'relevés' }
  },
  {
    id: '14001-9.1.2',
    norme: 'ISO_14001',
    clause: '9.1.2',
    titre: 'Évaluation de la conformité',
    description: 'Évaluation périodique de conformité aux exigences légales environnementales (autorisations et prescriptions applicables à nos activités, exhaure, poussières et gestion des déblais)',
    points: 15,
    collection: 'lois_evaluations',
    calcDescription: "40 % obligations de conformité (lois et exigences du donneur d'ordre et du site ; une obligation non déterminée compte 0) + 30 % registre documentaire + 30 % surveillance terrain sur 12 mois selon les seuils validés. Les composantes sans donnée sont reportées ; les obligations ne sont sans objet que si toutes les lois environnementales sont déterminées « non applicable » depuis moins de 12 mois.",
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
    calcDescription: '35 % audits vs objectif + 20 % score moyen + 20 % impartialité + 15 % objectifs renseignés + 10 % programme documenté (oui/non)',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 1, unite: 'audits' }
  },
  {
    id: '14001-10.1',
    norme: 'ISO_14001',
    clause: '10.1',
    titre: 'Amélioration continue',
    description: 'Amélioration continue du système de management environnemental démontrée par les audits, les actions correctives et les contrôles terrain',
    points: 15,
    collection: 'anomalies',
    calcDescription: "35 % CAPA environnementales résolues (anomalies et incidents des 12 derniers mois ; poids reporté s'il n'y en a aucun) + 35 % score moyen des audits environnementaux des 12 derniers mois (aucun audit = 0) + 30 % surveillance terrain conforme aux seuils validés sur 12 mois (poids reporté si aucun relevé évaluable).",
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-10.2',
    norme: 'ISO_14001',
    clause: '10.2',
    titre: 'Non-conformité et action corrective',
    description: 'Traitement des anomalies et incidents environnementaux, analyse des causes racines et efficacité des actions correctives',
    points: 10,
    collection: 'evenements',
    calcDescription: '70 % traitement des anomalies et incidents environnementaux (causes et plans) + 30 % efficacité des CAPA clôturées',
    threshold: { excellent: 90, acceptable: 75, critique: 50 },
    applicableSites: 'ALL'
  },

  // ─── ISO 9001:2026 ─────────────────────────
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
    id: '9001-5.1.2',
    norme: 'ISO_9001',
    clause: '5.1.2',
    titre: 'Orientation client (donneur d\'ordre)',
    description: 'Engagement de la direction à s\'assurer que les exigences du donneur d\'ordre (Groupe Managem) sont déterminées, comprises et respectées, et que les risques pouvant affecter la conformité du service sont traités',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document de preuve de la revue périodique des exigences contractuelles par la direction',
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
    id: '9001-6.1.1',
    norme: 'ISO_9001',
    clause: '6.1.1',
    titre: 'Détermination des risques et opportunités',
    description: 'Détermination systématique des risques et opportunités à prendre en compte lors de la planification du SMQ, en tenant compte du contexte (clause 4.1) et des parties intéressées (clause 4.2)',
    points: 10,
    collection: 'registre_risques',
    calcDescription: 'Existence d\'un registre de risques ET d\'opportunités qualité à jour, couvrant les deux catégories distinctement',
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
    description: 'Planification des modifications du SMQ garantissant les 7 critères ISO 9001:2026 : justification, conséquences, intégrité du SMQ, ressources, responsabilités, communication aux parties prenantes et revue des résultats',
    points: 15,
    collection: 'changements_sme',
    calcDescription: 'Pondération 7 critères : 40% évaluation préalable (conséquences/ressources), 20% communication documentée, 40% efficacité vérifiée et revue des résultats post-déploiement',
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
    id: '9001-7.1.2',
    norme: 'ISO_9001',
    clause: '7.1.2',
    titre: 'Effectif (personnes)',
    description: 'Détermination et mise à disposition de l\'effectif nécessaire (foreurs, chefs de chantier, topographes) pour la mise en œuvre effective du SMQ et l\'atteinte des objectifs d\'avancement contractuels',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document de plan de dotation en personnel de forage par site en vigueur',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.1.3',
    norme: 'ISO_9001',
    clause: '7.1.3',
    titre: 'Infrastructure',
    description: 'Détermination, mise à disposition et maintien de l\'infrastructure nécessaire aux opérations de forage : engins de foration, ventilation de galerie, alimentation électrique, réseaux de communication souterrains',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document de plan de maintenance et de disponibilité de l\'infrastructure de forage en vigueur',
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
    description: 'Maîtrise métrologique des équipements critiques de mesure (détecteurs de gaz, anémomètres, sonomètres) — étalonnage et vérification périodique',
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
    id: '9001-8.1',
    norme: 'ISO_9001',
    clause: '8.1',
    titre: 'Planification et maîtrise opérationnelle',
    description: 'Planification, mise en œuvre et maîtrise des processus de forage nécessaires pour respecter les exigences du donneur d\'ordre, incluant la maîtrise des changements planifiés et la revue des conséquences des changements non planifiés',
    points: 15,
    collection: 'changements_sme',
    calcDescription: 'Ratio de changements qualité planifiés avec conséquences et ressources documentées, et changements non planifiés analysés',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.2',
    norme: 'ISO_9001',
    clause: '8.2',
    titre: 'Exigences relatives aux services (donneur d\'ordre)',
    description: 'Communication avec le donneur d\'ordre, détermination et revue des exigences contractuelles avant engagement (avancement attendu, standards de foration, délais), gestion des évolutions de commande',
    points: 15,
    collection: 'objectifs_cibles',
    calcDescription: 'Ratio d\'objectifs qualité liés aux exigences contractuelles du donneur d\'ordre correctement planifiés et suivis',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.5',
    norme: 'ISO_9001',
    clause: '8.5',
    titre: 'Maîtrise des opérations de forage',
    description: 'Surveillance opérationnelle continue et maîtrise des processus de forage et d\'avancement (cadences d\'avancement, sécurité des processus spéciaux comme les tirs de minage)',
    points: 20,
    collection: 'stats_heures',
    calcDescription: 'Taux de conformité des suivis journaliers d\'avancement et maîtrise des paramètres opératoires de forage par chantier',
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
    id: '9001-9.1.3',
    norme: 'ISO_9001',
    clause: '9.1.3',
    titre: 'Analyse et évaluation',
    description: 'Analyse et évaluation des données et informations issues de la surveillance et de la mesure, pour évaluer la performance et l\'efficacité du SMQ dans le temps',
    points: 10,
    collection: 'iso_scores_history',
    calcDescription: 'Tendance du score global ISO 9001 sur les 3 derniers mois (stable ou en amélioration)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-4.3-exclusion',
    norme: 'ISO_9001',
    clause: '4.3 (exclusion)',
    titre: 'Exclusions de périmètre justifiées',
    description: 'Déclaration formelle d\'exclusion de la clause 8.3 (conception et développement) du périmètre du système de management qualité, Hydromines étant un prestataire de services de sous-traitance minière sans activité de conception ni de fabrication de produits physiques, conformément à la clause 4.3 qui autorise ce type d\'exclusion justifiée. La clause 8.2 (exigences pour les produits ET SERVICES) est applicable et couverte par la clause 9001-8.2 du présent référentiel, la relation avec le donneur d\'ordre (Groupe Managem) constituant une prestation de service à part entière.',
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
    id: '9001-10.1',
    norme: 'ISO_9001',
    clause: '10.1',
    titre: 'Amélioration continue',
    description: 'Détermination et sélection des opportunités d\'amélioration issues de la revue de direction et de l\'atteinte des objectifs qualité, pour améliorer en continu la pertinence, l\'adéquation et l\'efficacité du SMQ',
    points: 15,
    collection: 'objectifs_cibles',
    calcDescription: 'Ratio d\'objectifs qualité atteints ou en cours parmi les objectifs clôturés sur les 3 derniers mois',
    threshold: { excellent: 85, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-10.2',
    norme: 'ISO_9001',
    clause: '10.2',
    titre: 'Non-conformité et action corrective',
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
    description: 'Maintien et maîtrise des informations documentées SST (politiques, procédures, plans d\'urgence, DIR, registres)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: '60 % documents ISO 45001 non archivés en vigueur et non échus + 40 % avec version, responsable et fichierUrl renseignés',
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
    calcDescription: '30 % entrées + 30 % sorties + 15 % suivi des décisions + 15 % compte rendu conservé + 10 % communication aux travailleurs',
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
    calcDescription: '60 % documents ISO 14001 non archivés en vigueur et non échus + 40 % avec version, responsable et fichierUrl renseignés',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-9.3',
    norme: 'ISO_14001',
    clause: '9.3',
    titre: 'Revue de direction',
    description: 'Revue périodique du système de management environnemental par la direction',
    points: 15,
    collection: 'revues_direction',
    calcDescription: '35 % entrées + 35 % sorties (sorties n/5 ou n/6 [6 si au moins un objectif environnemental clos n\'est pas atteint]) + 15 % suivi des décisions + 15 % compte rendu conservé',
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
    case 'AUDIT_READY': return 'PREUVES COMPLÈTES ✓';
    case 'EXCELLENT':   return 'EXCELLENT';
    case 'GOOD':        return 'BON';
    case 'WARNING':     return 'À AMÉLIORER';
    case 'CRITICAL':    return 'CRITIQUE';
  }
}
