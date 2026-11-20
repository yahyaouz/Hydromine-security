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
    description: 'Enjeux internes et externes pertinents pour la capacité à atteindre les résultats attendus du SMQ, y compris ceux qui découlent des changements climatiques ; surveillance et revue de ces informations (ISO 9001:2026 §4.1)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document d\'analyse du contexte qualité en vigueur. Mesure la disponibilité du document, pas la qualité de l\'analyse',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-4.2',
    norme: 'ISO_9001',
    clause: '4.2',
    titre: 'Parties intéressées',
    description: 'Parties intéressées pertinentes, leurs exigences pertinentes (y compris, le cas échéant, relatives aux changements climatiques) et celles traitées par le SMQ ; surveillance et revue (ISO 9001:2026 §4.2)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Registre des parties intéressées qualité en vigueur. Mesure la disponibilité du document, pas son contenu',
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
    titre: 'Orientation client',
    description: 'La direction s\'assure que les exigences du client (actuellement Groupe Managem) et les exigences légales et réglementaires applicables sont déterminées, comprises et satisfaites en permanence, que les risques et opportunités pouvant affecter la conformité et la satisfaction du client sont traités, et que l\'amélioration de la satisfaction du client reste une priorité (ISO 9001:2026 §5.1.2 a à c)',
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
    calcDescription: 'Pondération des 7 critères a à g : 40 % évaluation préalable (conséquences/ressources), 20 % communication documentée, 40 % efficacité vérifiée et revue des résultats. L\'exigence 6.3 ne s\'applique que lorsqu\'un changement du SMQ est nécessaire : sans changement enregistré, la clause est sans objet et comptée conforme',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.2',
    norme: 'ISO_9001',
    clause: '7.2',
    titre: 'Compétence (indicateur de formation)',
    description: 'Compétences du personnel (ISO 9001:2026 §7.2). Indicateur actuel : sessions de sensibilisation et de formation qualité réalisées par chantier ; la détermination des compétences nécessaires est suivie par la clause 7.2 (matrice) et les habilitations par la rubrique Effectifs',
    points: 15,
    collection: 'sensibilisations',
    calcDescription: 'Pondération 40 % / 30 % / 30 % : personnel actif avec poste défini et habilitations non expirées ; sessions de compétence qualité du mois sur l\'objectif ; part des sessions de compétence des 12 derniers mois dont l\'efficacité a été évaluée (§7.2 c)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.3',
    norme: 'ISO_9001',
    clause: '7.3',
    titre: 'Sensibilisation',
    description: 'Sensibilisation du personnel à la politique qualité, aux objectifs, à sa contribution et aux conséquences d\'une non-conformité, ainsi qu\'à la culture qualité et au comportement éthique (ISO 9001:2026 §7.3 a–e)',
    points: 15,
    collection: 'sensibilisations',
    calcDescription: 'Indicateur de suivi : séances de sensibilisation qualité/éthique réalisées sur le mois + traitement des anomalies critiques signalées. Ne mesure pas la compréhension individuelle',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.4',
    norme: 'ISO_9001',
    clause: '7.4',
    titre: 'Communication',
    description: 'Détermination des communications internes et externes pertinentes pour le SMQ : quoi, quand, avec qui, comment (ISO 9001:2026 §7.4)',
    points: 15,
    collection: 'dialogues',
    calcDescription: 'Indicateur de suivi : dialogues internes tracés (70 %) + échanges externes officiels tracés (30 %) sur le mois. Ne vérifie pas que la détermination des besoins de communication est documentée',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.1.2',
    norme: 'ISO_9001',
    clause: '7.1.2',
    titre: 'Effectif (personnes)',
    description: 'Détermination et mise à disposition des ressources humaines nécessaires à la mise en œuvre efficace du SMQ et à la maîtrise des processus (ISO 9001:2026 §7.1.2) : chefs de poste, mineurs, boutefeux, conducteurs d\'engins, etc.',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Présence d\'un plan de dotation en personnel en vigueur (document non expiré, par chantier). Mesure la disponibilité du document, pas l\'effectif réel',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.1.3',
    norme: 'ISO_9001',
    clause: '7.1.3',
    titre: 'Infrastructure',
    description: 'Détermination, mise à disposition et maintien de l\'infrastructure nécessaire aux processus et à la conformité du service (ISO 9001:2026 §7.1.3) : perforateurs, chargeuses (scooptrams) et moyens propres à Hydromines. Les moyens fournis par le client (ex. ventilation, pompes à SMI) relèvent de §8.5.3',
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
    description: 'Environnement nécessaire à la mise en œuvre des processus et à la conformité du service : facteurs sociaux (non discriminatoire, calme, non conflictuel), psychologiques (réduction du stress, prévention du burnout) et physiques (température, chaleur, humidité, lumière, circulation d\'air, hygiène, bruit), certains pouvant être influencés par la culture qualité et l\'éthique (ISO 9001:2026 §7.1.4)',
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
    description: 'Ressources de surveillance et de mesure appartenant à Hydromines (ISO 9001:2026 §7.1.5) — étalonnage ou vérification. Les mesures des mètres avancés à SMI sont faites par le service géométrie du client : hors périmètre, voir déclaration d\'exclusion',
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
    description: 'Détermination des connaissances nécessaires aux processus et aux résultats attendus du SMQ ; conservation, application et partage ; prise en compte des connaissances actuelles et de la façon d\'acquérir les connaissances supplémentaires (ISO 9001:2026 §7.1.6)',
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
    description: 'Planification, mise en œuvre et maîtrise des processus nécessaires pour respecter les exigences du client, y compris la maîtrise des changements planifiés (ISO 9001:2026 §8.1 et §6.3)',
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
    description: 'Communication avec le client (ISO 9001:2026 §8.2.1) ; la détermination, la revue et les modifications des exigences sont suivies par §8.2.2, §8.2.3 et §8.2.4',
    points: 15,
    collection: 'objectifs_cibles',
    calcDescription: 'Indicateur indirect : objectifs qualité du chantier en cours ou atteints. Ne vérifie pas la communication avec le client ; la preuve des revues de commande est portée par §8.2.3',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.5',
    norme: 'ISO_9001',
    clause: '8.5',
    titre: 'Maîtrise des opérations de forage',
    description: 'Maîtrise de la prestation de service (ISO 9001:2026 §8.5.1) : suivi d\'activité du chantier et autorisation formelle des tirs de minage. Identification, biens du client, préservation et modifications : §8.5.2 à §8.5.6',
    points: 20,
    collection: 'stats_heures',
    calcDescription: 'Heures d\'activité déclarées par chantier sur le mois (70 %) + tirs de minage avec autorisation formelle (30 %). Ne mesure pas les mètres avancés',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.6',
    norme: 'ISO_9001',
    clause: '8.6',
    titre: 'Libération des produits et services',
    description: 'Dispositions planifiées pour vérifier que les exigences du service sont satisfaites avant libération au client (ISO 9001:2026 §8.6). Preuve d\'acceptation : attachement mensuel des mètres avancés signé par le client, saisi par chantier (Paramètres > Chantiers)',
    points: 15,
    collection: 'audits',
    calcDescription: 'Part des chantiers ayant un attachement mensuel signé par le client (date et signataire renseignés) pour le mois. Le mois en cours retient l\'attachement du mois précédent s\'il est déjà signé',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.1.1',
    norme: 'ISO_9001',
    clause: '7.1.1',
    titre: 'Généralités (ressources)',
    description: 'Détermination des ressources nécessaires, en tenant compte des capacités et contraintes des ressources internes et de ce qu\'il faut obtenir de prestataires externes (ISO 9001:2026 §7.1.1)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document de détermination des ressources internes/externes en vigueur (par chantier). Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.2.2',
    norme: 'ISO_9001',
    clause: '8.2.2',
    titre: 'Détermination des exigences relatives aux services',
    description: 'Exigences définies, y compris légales et réglementaires applicables et celles jugées nécessaires par l\'organisme ; capacité à répondre aux demandes (ISO 9001:2026 §8.2.2)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document de détermination des exigences du service en vigueur (par chantier). Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.2.3',
    norme: 'ISO_9001',
    clause: '8.2.3',
    titre: 'Revue des exigences relatives aux services',
    description: 'Revue avant engagement : exigences du client, non définies mais nécessaires, spécifiées par l\'organisme, légales, écarts avec les exigences antérieures ; informations documentées des résultats (ISO 9001:2026 §8.2.3)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Procédure/enregistrement de revue de commande ou de contrat en vigueur (par chantier). Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.2.4',
    norme: 'ISO_9001',
    clause: '8.2.4',
    titre: 'Modifications des exigences relatives aux services',
    description: 'Mise à jour et communication des informations documentées lorsque les exigences changent (ISO 9001:2026 §8.2.4)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Procédure de gestion des modifications de commande en vigueur (par chantier). Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.5.2',
    norme: 'ISO_9001',
    clause: '8.5.2',
    titre: 'Identification et traçabilité',
    description: 'Moyens d\'identification des éléments de sortie, état par rapport aux exigences de mesure, traçabilité lorsqu\'elle est exigée ; informations documentées (ISO 9001:2026 §8.5.2)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Procédure d\'identification et de traçabilité en vigueur (par chantier). Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.5.3',
    norme: 'ISO_9001',
    clause: '8.5.3',
    titre: 'Biens appartenant aux clients ou aux prestataires externes',
    description: 'Identifier, vérifier, protéger et sauvegarder les biens fournis par le client ; notifier toute perte, dégradation ou inaptitude (ISO 9001:2026 §8.5.3)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Registre des biens fournis par le client en vigueur (par chantier). Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.5.4',
    norme: 'ISO_9001',
    clause: '8.5.4',
    titre: 'Préservation',
    description: 'Préserver les éléments de sortie pendant la prestation (identification, manutention, stockage, protection) (ISO 9001:2026 §8.5.4)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Procédure de préservation en vigueur (par chantier). Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.5.6',
    norme: 'ISO_9001',
    clause: '8.5.6',
    titre: 'Maîtrise des modifications (prestation)',
    description: 'Revue et maîtrise des modifications de la prestation ; preuves des résultats de la revue, des personnes autorisant et des actions (ISO 9001:2026 §8.5.6)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Procédure de maîtrise des modifications de la prestation en vigueur. Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-9.1.1',
    norme: 'ISO_9001',
    clause: '9.1.1',
    titre: 'Généralités (surveillance et mesure)',
    description: 'Détermination de ce qu\'il faut surveiller et mesurer, des méthodes, du moment et de l\'analyse ; évaluation de la performance et de l\'efficacité du SMQ (ISO 9001:2026 §9.1.1)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Plan de surveillance et de mesure du SMQ en vigueur. Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.4',
    norme: 'ISO_9001',
    clause: '8.4',
    titre: 'Maîtrise des prestataires externes',
    description: 'Critères d\'évaluation, de sélection, de surveillance des performances et de réévaluation des prestataires externes, avec informations documentées des actions résultantes (ISO 9001:2026 §8.4.1). Type et étendue de la maîtrise, et informations transmises aux prestataires : §8.4.2 et §8.4.3',
    points: 20,
    collection: 'fournisseurs',
    calcDescription: 'Ratio de fournisseurs évalués à jour, pondéré par la criticité, avec traçabilité des non-conformités via CAPA',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.7.2',
    norme: 'ISO_9001',
    clause: '8.7.2',
    titre: 'Traitement et décision sur les non-conformités',
    description: 'Les non-conformités qualité sont traitées (correction, isolement, information du client, dérogation) et la décision est documentée avec son auteur (ISO 9001:2026 §8.7.2)',
    points: 10,
    collection: 'anomalies',
    calcDescription: 'Part des anomalies qualité du mois (Qualité, Production, Matériel, Équipement) avec traitement choisi et décision documentée ; sans anomalie qualité, la clause est sans objet et comptée conforme',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.7',
    norme: 'ISO_9001',
    clause: '8.7',
    titre: 'Maîtrise des éléments de sortie non conformes',
    description: 'Éléments de sortie non conformes identifiés et maîtrisés (ISO 9001:2026 §8.7.1). Indicateur actuel : anomalies opérationnelles du mois résolues ; le traitement (correction, isolement, information du client, dérogation) et les informations documentées de §8.7.2 sont suivis par la clause 8.7 (procédure)',
    points: 20,
    collection: 'anomalies',
    calcDescription: 'Ratio anomalies qualité avec statut RESOLU (ou en cours non échues, comptées à 90 %) vs total ce mois ; sans anomalie qualité, la clause est sans objet et comptée conforme',
    threshold: { excellent: 85, acceptable: 70, critique: 55 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-9.1',
    norme: 'ISO_9001',
    clause: '9.1',
    titre: 'Surveillance des performances',
    description: 'Surveillance, mesure, analyse et évaluation de la performance du SMQ (ISO 9001:2026 §9.1). Indicateur actuel : saisie mensuelle des heures par chantier',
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
    id: '9001-7.4-matrice',
    norme: 'ISO_9001',
    clause: '7.4',
    titre: 'Détermination des communications',
    description: 'Matrice de communication du SMQ : sur quoi, quand, avec qui, comment et qui communique, en interne et en externe (ISO 9001:2026 §7.4 a–e)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Matrice de communication en vigueur. Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-9.1.2-methodes',
    norme: 'ISO_9001',
    clause: '9.1.2',
    titre: 'Méthodes de suivi de la satisfaction client',
    description: 'Méthodes déterminées pour obtenir, surveiller et revoir les informations sur la satisfaction du client (ISO 9001:2026 §9.1.2)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Document des méthodes de suivi de la satisfaction client en vigueur. Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-10.2.1',
    norme: 'ISO_9001',
    clause: '10.2.1',
    titre: 'Causes des non-conformités et efficacité des actions correctives',
    description: 'Détermination des causes de la non-conformité et revue de l\'efficacité de toute action corrective mise en œuvre (ISO 9001:2026 §10.2.1 b et d)',
    points: 10,
    collection: 'plan_actions',
    calcDescription: 'Part des plans d\'action clôturés dans le mois avec cause et vérification d\'efficacité renseignées (15 caractères minimum chacune). Les plans clôturés sans ces champs comptent comme incomplets',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-9.3.2',
    norme: 'ISO_9001',
    clause: '9.3.2',
    titre: 'Éléments d\'entrée de la revue de direction',
    description: 'Éléments d\'entrée de la revue de direction : actions précédentes, changements des enjeux et des attentes, performance qualité (d 1 à d 7), opportunités, ressources, efficacité des actions face aux risques et aux opportunités (ISO 9001:2026 §9.3.2 a à h)',
    points: 10,
    collection: 'revues_direction',
    calcDescription: 'Part des 14 éléments d\'entrée renseignés (5 caractères minimum chacun) dans la dernière revue réalisée sur les 12 derniers mois',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-9.3.3',
    norme: 'ISO_9001',
    clause: '9.3.3',
    titre: 'Résultats de la revue de direction',
    description: 'Décisions relatives aux opportunités d\'amélioration, aux changements du SMQ et aux besoins en ressources, avec information documentée (ISO 9001:2026 §9.3.3)',
    points: 10,
    collection: 'revues_direction',
    calcDescription: 'Part des 4 résultats renseignés dans la dernière revue réalisée sur les 12 derniers mois (compte rendu joint ou décisions tracées pour la preuve documentée)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-6.2.2',
    norme: 'ISO_9001',
    clause: '6.2.2',
    titre: 'Planification de l\'atteinte des objectifs qualité',
    description: 'Pour chaque objectif qualité : ce qui sera fait, les ressources, le responsable, l\'échéance et la façon d\'évaluer les résultats ; objectifs communiqués (ISO 9001:2026 §6.2.1 e et §6.2.2 a à e)',
    points: 10,
    collection: 'objectifs_cibles',
    calcDescription: 'Part des 5 éléments de planification renseignés sur les objectifs qualité du chantier : plan d\'action lié, ressources, responsable, échéance avec indicateur, date de communication',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.2-matrice',
    norme: 'ISO_9001',
    clause: '7.2',
    titre: 'Détermination des compétences nécessaires',
    description: 'Matrice des compétences nécessaires par fonction (chef de poste, mineur, aide mineur, boutefeu, conducteur d\'engin, mécanicien, électricien, etc.) pour les travaux ayant une incidence sur la performance du SMQ (ISO 9001:2026 §7.2 a)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Matrice des compétences par fonction en vigueur. Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.4.2',
    norme: 'ISO_9001',
    clause: '8.4.2',
    titre: 'Type et étendue de la maîtrise des prestataires externes',
    description: 'Maîtrise définie pour chaque prestataire externe et son élément de sortie, impact sur la conformité du service, efficacité de sa propre maîtrise et vérifications nécessaires (ISO 9001:2026 §8.4.2)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Procédure de maîtrise des prestataires externes en vigueur. Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.4.3',
    norme: 'ISO_9001',
    clause: '8.4.3',
    titre: 'Informations à l\'attention des prestataires externes',
    description: 'Exigences communiquées aux prestataires externes : prestation à fournir, approbations, compétences, interactions, maîtrise et surveillance, vérifications chez le prestataire (ISO 9001:2026 §8.4.3)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Modèle ou preuve de communication des exigences aux prestataires en vigueur. Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.7-doc',
    norme: 'ISO_9001',
    clause: '8.7.1',
    titre: 'Maîtrise des éléments de sortie non conformes (procédure)',
    description: 'Procédure d\'identification et de traitement des éléments de sortie non conformes : correction, isolement, information du client, dérogation ; informations documentées sur la nature, les actions, les dérogations et l\'autorité décisionnaire (ISO 9001:2026 §8.7.1 et §8.7.2)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Procédure de maîtrise des éléments de sortie non conformes en vigueur. Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-9.2.2',
    norme: 'ISO_9001',
    clause: '9.2.2',
    titre: 'Programme d\'audit interne',
    description: 'Programme d\'audit : fréquence, méthodes, responsabilités, exigences de planification et compte rendu ; objectifs, critères et champ de chaque audit ; objectivité et impartialité des auditeurs (ISO 9001:2026 §9.2.2)',
    points: 10,
    collection: 'documents_iso',
    calcDescription: 'Programme d\'audit interne en vigueur. Mesure la disponibilité du document, pas son efficacité',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-4.3-exclusion',
    norme: 'ISO_9001',
    clause: '4.3 (exclusion)',
    titre: 'Exclusions de périmètre justifiées',
    description: 'Déclaration formelle d\'exclusion de la clause 8.3 (conception et développement) du périmètre du système de management qualité, Hydromines étant un prestataire de services de sous-traitance minière sans activité de conception ni de fabrication de produits physiques, conformément à la clause 4.3 qui autorise ce type d\'exclusion justifiée. La clause 8.2 (exigences pour les produits ET SERVICES) est applicable et couverte par les clauses 9001-8.2, 9001-8.2.2, 9001-8.2.3 et 9001-8.2.4 du présent référentiel, la relation avec le client (actuellement Groupe Managem) constituant une prestation de service à part entière. Sur le chantier SMI, les mètres avancés sont mesurés par le service géométrie du client avec ses propres appareils : la clause 7.1.5 ne s\'applique pas à cette mesure (ISO 9001:2026 §7.1.5.1) ; la preuve est l\'attachement mensuel signé. Activités après livraison (ISO 9001:2026 §8.5.5) : aucune n\'est requise à SMI, car les services du client suivent les travaux en continu et visitent les chantiers, et l\'attachement mensuel signé vaut acceptation ; aucune reprise ni garantie après signature.',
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
    description: 'Audits internes à intervalles planifiés pour déterminer la conformité du SMQ et sa mise en œuvre efficace (ISO 9001:2026 §9.2.1). Le programme d\'audit (fréquence, méthodes, responsabilités, impartialité) est suivi par §9.2.2',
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
    description: 'Amélioration continue de la pertinence, de l\'adéquation et de l\'efficacité du SMQ, en tenant compte des résultats de la surveillance, de la mesure, de l\'analyse et de la revue de direction (ISO 9001:2026 §10.1). Indicateur actuel : objectifs qualité atteints ou en cours',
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
    description: 'Réaction aux non-conformités, actions correctives et revue de leur efficacité (ISO 9001:2026 §10.2). Indicateur actuel : plans d\'action terminés avec date de clôture',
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
    description: 'Informations documentées exigées par ISO 9001:2026 §7.5 (politique qualité, procédures, enregistrements), en vigueur et non expirées',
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
