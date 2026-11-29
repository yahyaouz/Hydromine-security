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
  /** Collections réellement lues par le calcul de la clause (relevé dans le moteur, 29/11/2026) : affichées dans la salle d'audit */
  sourcesPreuve: string[];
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
  { id: '45001-4.1', norme: 'ISO_45001', clause: '4.1', titre: 'Compréhension de l\'organisme et de son contexte', description: 'Enjeux internes et externes affectant le SST', points: 10, collection: 'documents_iso', sourcesPreuve: ['documents_iso'], calcDescription: 'Document d\'analyse du contexte en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-4.2', norme: 'ISO_45001', clause: '4.2', titre: 'Compréhension des besoins et attentes des travailleurs et autres parties intéressées', description: 'Besoins et attentes des travailleurs et parties intéressées', points: 10, collection: 'documents_iso', sourcesPreuve: ['documents_iso'], calcDescription: 'Registre des parties intéressées en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-4.3', norme: 'ISO_45001', clause: '4.3', titre: 'Détermination du périmètre d\'application du système de management de la S&ST', description: 'Scope du système de management SST', points: 10, collection: 'documents_iso', sourcesPreuve: ['documents_iso'], calcDescription: 'Document de périmètre en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-4.4', norme: 'ISO_45001', clause: '4.4', titre: 'Système de management de la S&ST', description: 'Cartographie des processus SST et de leurs interactions (cycle PDCA)', points: 10, collection: 'documents_iso', sourcesPreuve: ['documents_iso'], calcDescription: 'Cartographie des processus SST en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-5.1', norme: 'ISO_45001', clause: '5.1', titre: 'Leadership et engagement', description: 'Engagement actif de la direction', points: 15, collection: 'documents_iso', sourcesPreuve: ['documents_iso'], calcDescription: 'Preuve documentée d\'engagement direction en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-5.2', norme: 'ISO_45001', clause: '5.2', titre: 'Politique de S&ST', description: 'Politique HSE signée, communiquée et affichée', points: 15, collection: 'documents_iso', sourcesPreuve: ['documents_iso'], calcDescription: 'Politique HSE en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  { id: '45001-5.3', norme: 'ISO_45001', clause: '5.3', titre: 'Rôles, responsabilités et autorités au sein de l\'organisme', description: 'Organigramme des responsabilités SST', points: 10, collection: 'documents_iso', sourcesPreuve: ['documents_iso'], calcDescription: 'Organigramme des responsabilités en vigueur', threshold: { excellent: 90, acceptable: 70, critique: 50 }, applicableSites: 'ALL' },
  {
    id: '45001-5.4',
    norme: 'ISO_45001',
    clause: '5.4',
    titre: 'Consultation et participation des travailleurs',
    description: 'Participation active des mineurs et équipes : sensibilisations, dialogues de sécurité et remontée terrain',
    points: 15,
    collection: 'dialogues', sourcesPreuve: ['dialogues', 'registre_risques', 'sensibilisations'],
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
    collection: 'registre_risques', sourcesPreuve: ['registre_risques'],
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
    collection: 'lois_evaluations', sourcesPreuve: ['lois_evaluations'],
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
    collection: 'registre_risques', sourcesPreuve: ['registre_risques'],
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
    collection: 'objectifs_cibles', sourcesPreuve: ['objectifs_cibles'],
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
    collection: 'changements_sme', sourcesPreuve: ['changements_sme'],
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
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
    collection: 'sensibilisations', sourcesPreuve: ['sensibilisations', 'travailleurs'],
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
    collection: 'sensibilisations', sourcesPreuve: ['sensibilisations'],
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
    collection: 'dialogues', sourcesPreuve: ['communications_externes', 'dialogues', 'sensibilisations'],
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
    collection: 'plan_actions', sourcesPreuve: ['anomalies', 'audits', 'coordinations_site', 'fournisseurs', 'permis_travail', 'plan_actions', 'vehicle_checks'],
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
    collection: 'plan_actions', sourcesPreuve: ['plan_actions', 'registre_risques'],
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
    collection: 'fournisseurs', sourcesPreuve: ['fournisseurs'],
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
    collection: 'exercices_urgence', sourcesPreuve: ['documents_iso', 'emergency_alerts', 'exercices_urgence', 'sensibilisations'],
    calcDescription: 'Score (25/20/25/15/15) : Plans d\'urgence en vigueur non échus (25%), sensibilisations urgence FAIT (20%), exercices d\'urgence (25%), plans révisés ou CAPA suite exercice/urgence (15%), parties externes informées (15%)',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-9.1',
    norme: 'ISO_45001',
    clause: '9.1',
    titre: 'Surveillance, mesure, analyse et évaluation de la performance',
    description: 'KPIs sécurité renseignés (heures, TF1, TG), inspections terrain et équipements de mesure',
    points: 10,
    collection: 'stats_heures', sourcesPreuve: ['audits', 'equipements_etalonnage', 'stats_heures'],
    calcDescription: '40 % sites avec statistiques heures du mois renseignées + 30 % équipements de mesure étalonnés + 30 % sites avec au moins une inspection terrain SST dans le mois (§9.1.1 a 4)',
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
    collection: 'lois_evaluations', sourcesPreuve: ['documents_iso', 'lois_evaluations', 'plan_actions', 'travailleurs'],
    calcDescription: '40 % conformité légale SST (0 % si aucune loi applicable) + 30 % registre documentaire (au prorata de son contenu vérifié) + 30 % aptitude médicale des actifs',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '45001-9.2',
    norme: 'ISO_45001',
    clause: '9.2',
    titre: 'Audit interne',
    description: 'Audits internes SST : programme, critères, impartialité et compte rendu',
    points: 15,
    collection: 'audits', sourcesPreuve: ['audits', 'programme_audits'],
    calcDescription: '15 % audits internes vs objectif (2 par site et par mois, méthode Hydromines) + 20 % programme respecté (§9.2.1) + 15 % score moyen + 15 % critères et périmètre définis (§9.2.2 b) + 15 % impartialité : auditeur différent du responsable de la zone auditée (§9.2.2 c) + 10 % résultats rapportés à l\'encadrement + 10 % résultats présentés aux travailleurs (§9.2.2 d). Seuls les audits internes comptent : les inspections terrain comptent en 9.1',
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
    collection: 'anomalies', sourcesPreuve: ['anomalies', 'audits', 'evenements', 'fournisseurs', 'plan_actions', 'registre_risques'],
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
    collection: 'plan_actions', sourcesPreuve: ['anomalies', 'audits', 'fournisseurs', 'iso_scores', 'plan_actions'],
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
    description: 'Contexte de l\'organisme incluant les conditions environnementales citées en exemple par ISO 14001:2026 §4.1 (pollution, ressources naturelles, climat, biodiversité, écosystèmes) ; le suivi de ces 5 conditions est une méthode Hydromines',
    points: 10,
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: '50 % analyse documentaire en vigueur + 50 % conditions environnementales déterminées (5 conditions suivies selon la méthode Hydromines, validité 12 mois) ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Registre des parties intéressées environnementales en vigueur ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: '50 % périmètre documentaire en vigueur + 50 % perspective de cycle de vie déterminée (cycle d\'un mètre de galerie Hydromines, 8 étapes : approvisionner, préparer, transporter, creuser, déblayer, remettre, éliminer, et entretenir tout au long du cycle ; elles reprennent les étapes de la note 1 de §6.1.2 et l\'annexe A.6.1.2 ; validité 12 mois) ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Cartographie des processus SME en vigueur ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Preuve documentée d\'engagement direction environnement en vigueur ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: '70 % politique environnementale en vigueur signée par la direction + 30 % engagements formels documentés (3 engagements par site, comptés seulement si la politique du site est en vigueur) ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Organigramme des responsabilités environnementales en vigueur ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Procédure de planification en vigueur, révision non dépassée ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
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
    collection: 'registre_risques', sourcesPreuve: ['plan_actions', 'registre_risques'],
    calcDescription: '30 % révision à jour + 25 % critiques couverts CAPA (reporté si 0) + 20 % aspects déterminés (critère de significativité et nature maîtrise/influence) + 15 % conditions fonctionnement (3) + 10 % cycle de vie (8 étapes du cycle d\'un mètre de galerie Hydromines)',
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
    collection: 'objectifs_cibles', sourcesPreuve: ['objectifs_cibles', 'registre_risques'],
    calcDescription: '40 % mesurables et planifiés (7 critères, dont l\'intégration des actions aux processus du site, §6.2.2) + 20 % cohérence (§6.2.1 : engagement de la politique choisi, et aspect significatif du registre ou texte légal environnemental lié ; méthode Hydromines) + 15 % communiqués + 15 % suivi récent + 10 % atteinte (indicateur Hydromines, non exigé par §6.2)',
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
    collection: 'changements_sme', sourcesPreuve: ['changements_sme'],
    calcDescription: 'Ratio de changements environnementaux évalués avant mise en œuvre (conséquences, ressources, aspects et risques revus §6.1.2 b) et vérifiés en efficacité après implémentation (changements annulés exclus) ; sans changement enregistré, la clause est sans objet et comptée conforme',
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
    collection: 'lois_evaluations', sourcesPreuve: ['exigences_conformite', 'lois_evaluations'],
    calcDescription: "60 % textes légaux déterminés sous 12 mois ; 40 % exigences du donneur d'ordre et du site déterminées sous 12 mois (ou déclaration « aucune exigence écrite » valide).",
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-6.1.4',
    norme: 'ISO_14001',
    clause: '6.1.4',
    titre: 'Risques et opportunités',
    description: 'Risques et opportunités environnementaux déterminés (§6.1.4), avec traçabilité vers leur source (contexte 4.1, parties intéressées 4.2, aspects 6.1.2, obligations 6.1.3) ; la traçabilité et l\'équilibre risques/opportunités sont des méthodes Hydromines, non exigées mot à mot par la norme',
    points: 15,
    collection: 'registre_risques', sourcesPreuve: ['registre_risques'],
    calcDescription: "45 % traçabilité de source + 30 % équilibre risques et opportunités (méthode Hydromines) + 25 % conditions environnementales pertinentes (4.1) reliées (reporté à 60/40 si 0 condition Oui).",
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
    collection: 'plan_actions', sourcesPreuve: ['exigences_conformite', 'lois_evaluations', 'plan_actions', 'registre_risques'],
    calcDescription: 'Couverture des risques et opportunités actifs et des obligations non conformes par plan (35%), responsable et échéance (25%), vérification de l\'efficacité à la clôture (25%), options technologiques, financières, opérationnelles et métier considérées (15%, Plans d\'Actions)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Présence d\'un plan de ressources environnementales validé et en vigueur ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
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
    collection: 'sensibilisations', sourcesPreuve: ['sensibilisations', 'travailleurs'],
    calcDescription: 'Formations aux compétences environnementales du mois (35%), part avec efficacité évaluée sur 12 mois (35%), travailleurs actifs des postes à impact environnemental (déterminés dans Contexte environnemental) cochés présents à une formation environnementale sur 12 mois (30%, §7.2 a et b ; aucun poste déterminé = 0)',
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
    collection: 'sensibilisations', sourcesPreuve: ['sensibilisations', 'travailleurs'],
    calcDescription: 'Séances de sensibilisation environnementale réalisées (35%), couverture des 4 thèmes normatifs sous 12 mois (35%), part des travailleurs actifs cochés présents à au moins une séance environnementale sur 12 mois (30% ; aucun travailleur enregistré = 0)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 4, unite: 'séances' }
  },
  {
    id: '14001-7.4',
    norme: 'ISO_14001',
    clause: '7.4',
    titre: 'Communication',
    description: 'Communication interne et externe sur les aspects environnementaux, avec preuve des communications (ISO 14001:2026 §7.4.1)',
    points: 10,
    collection: 'communications_externes', sourcesPreuve: ['communications_externes', 'messages_officiels', 'sensibilisations'],
    calcDescription: 'Messages officiels environnementaux par site (40%), communications externes envoyées (40% ; une communication à l\'autorité ne compte que si le texte légal qui l\'impose est indiqué, §7.4.3), contribution du personnel : séances environnementales avec avis des travailleurs et suite donnée (20%, §7.4.2 b). Si des communications reçues existent sous 12 mois : 30 / 25 / 25 % réponse documentée (§7.4.1) / 20 %',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-8.1',
    norme: 'ISO_14001',
    clause: '8.1',
    titre: 'Maîtrise opérationnelle environnementale',
    description: 'Anomalies environnementales traitées — inclut la maîtrise des processus, produits et services fournis en externe (fournisseurs, sous-traitants) selon ISO 14001:2026 ; les documents de processus sont suivis par la clause 8.1-doc',
    points: 15,
    collection: 'anomalies', sourcesPreuve: ['anomalies', 'changements_sme', 'enlevements_dechets', 'fournisseurs', 'registre_risques'],
    calcDescription: '40 % aspects avec mesures de maîtrise + 30 % prestataires environnementaux approuvés et informés (aucun enregistré = 0, décision Hydromines) + 30 % anomalies environnementales traitées + 20 % changements non prévus revus et traités sur 12 mois + 20 % enlèvements de déchets dangereux des 12 mois avec n° de bordereau et scan (aucun enlèvement = 0, méthode Hydromines) (pondérations relatives ; sans anomalie ni changement non prévu, ces deux parts sont reportées)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso', 'emergency_alerts', 'exercices_urgence', 'sensibilisations'],
    calcDescription: '30 % plan par site (au prorata de son contenu vérifié) + 20 % formation et information (moitié : séance d\'urgence par site ; moitié : parties externes informées lors d\'un exercice ou d\'une urgence, §8.2 f) + 30 % exercices + 20 % révision ; avec une urgence réelle sur 12 mois : 25 / 15 / 25 / 15 + 20 % réponse et atténuation documentées (§8.2 b et c)',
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
    collection: 'env_monitoring', sourcesPreuve: ['env_monitoring', 'equipements_etalonnage', 'messages_officiels', 'registre_risques', 'seuils_env'],
    calcDescription: '35 % relevés conformes aux seuils validés (seuil comparé seulement dans l\'unité du relevé : mg/m³, m³, L, kg ; un relevé sans seuil validé compte non conforme, décision Hydromines) + 20 % volume de relevés + 15 % relevés rattachés à un aspect environnemental du registre du site + 10 % résultats de performance communiqués (message officiel environnemental marqué « résultats de performance » ce mois ou le mois précédent, §9.1.1, méthode Hydromines) + 20 % équipements étalonnés (reporté s\'il n\'y a aucun équipement Hydromines : mesures faites avec les appareils du donneur d\'ordre, voir Applicabilité)',
    threshold: { excellent: 95, acceptable: 80, critique: 60 },
    applicableSites: 'ALL',
    objectifMensuel: { parSite: 4, unite: 'relevés' }
  },
  {
    id: '14001-9.1.2',
    norme: 'ISO_14001',
    clause: '9.1.2',
    titre: 'Évaluation de la conformité',
    description: 'Évaluation périodique de conformité (fréquence annuelle déterminée par Hydromines, §9.1.2 a) aux exigences légales environnementales (autorisations et prescriptions applicables à nos activités, exhaure, poussières et gestion des déblais)',
    points: 15,
    collection: 'lois_evaluations', sourcesPreuve: ['documents_iso', 'env_monitoring', 'exigences_conformite', 'lois_evaluations', 'plan_actions', 'seuils_env'],
    calcDescription: "40 % obligations de conformité (lois et exigences du donneur d'ordre et du site ; une obligation non déterminée ou décidée il y a plus de 12 mois compte 0) + 30 % registre d'évaluation de la conformité (document 14001-9.1.2 en vigueur et non échu, par site, au prorata de son contenu vérifié) + 30 % surveillance terrain sur 12 mois selon les seuils validés (un relevé sans seuil validé compte non conforme, décision Hydromines). Sans registre en vigueur, ses 30 % valent 0 (document obligatoire, décision Hydromines). Les obligations et la surveillance sans donnée sont reportées ; les obligations ne sont sans objet que si toutes les lois environnementales sont déterminées « non applicable » depuis moins de 12 mois.",
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-9.2',
    norme: 'ISO_14001',
    clause: '9.2',
    titre: 'Audit interne environnemental',
    description: 'Programme d\'audits internes du système de management environnemental, réalisés par un auditeur différent du responsable de la zone auditée (méthode Hydromines pour satisfaire l\'objectivité et l\'impartialité de §9.2.2 b) ; seuls les audits internes comptent',
    points: 20,
    collection: 'audits', sourcesPreuve: ['audits', 'documents_iso', 'programme_audits'],
    calcDescription: '15 % audits vs objectif mensuel (indicateur Hydromines) + 20 % programme respecté (audits environnementaux prévus des 12 derniers mois réalisés dans le mois prévu, §9.2.1 ; aucun audit prévu = 0) + 20 % score moyen + 20 % impartialité (méthode Hydromines : auditeur différent du responsable de la zone auditée) + 15 % audits définis (objectif, périmètre, critères) + 10 % programme documenté (par site, au prorata de son contenu vérifié ; vue TOUS = moyenne des 5 sites). Seuls les audits internes comptent (pas les inspections terrain)',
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
    collection: 'anomalies', sourcesPreuve: ['anomalies', 'audits', 'env_monitoring', 'evenements', 'iso_scores', 'plan_actions', 'registre_risques', 'seuils_env'],
    calcDescription: "30 % CAPA environnementales résolues (anomalies et incidents des 12 derniers mois ; poids reporté s'il n'y en a aucun) + 25 % score moyen des audits environnementaux des 12 derniers mois (aucun audit = 0) + 25 % surveillance terrain conforme aux seuils validés sur 12 mois (un relevé sans seuil validé compte non conforme ; poids reporté seulement s'il n'y a aucun relevé) + 20 % opportunités d'amélioration environnementales déterminées dans le registre (50 %) et mises en œuvre avec un plan clôturé (50 %) ; aucune opportunité = 0 (§10.1, méthode Hydromines).",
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
    collection: 'evenements', sourcesPreuve: ['anomalies', 'evenements', 'plan_actions'],
    calcDescription: '70 % traitement des anomalies et incidents environnementaux (une anomalie résolue compte 100 % avec cause documentée sur l\'anomalie ou son plan ET atténuation des impacts documentée, §10.2 a 2 et b ; sinon 90 %) + 30 % revue d\'efficacité, recherche de non-conformités similaires et décision sur la modification du SME documentées des CAPA clôturées (§10.2 b 3, d et e)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso', 'revues_direction'],
    calcDescription: 'Méthode Hydromines : 70 % document d\'analyse du contexte au prorata de son contenu vérifié (enjeux externes, internes, changements climatiques, surveillance) + 30 % revue de direction des 12 derniers mois traitant les changements des enjeux (§4.1 : surveiller et revoir)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso', 'revues_direction'],
    calcDescription: 'Méthode Hydromines : 70 % registre des parties intéressées au prorata de son contenu vérifié (§4.2 a, b, c) + 30 % revue de direction des 12 derniers mois traitant l\'évolution de leurs besoins et attentes (§4.2 : surveiller et revoir)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Document de périmètre en vigueur, au prorata de son contenu vérifié (§4.3 a, b, c, limites, types de services, justification des exigences non applicables)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Cartographie des processus en vigueur, au prorata de son contenu vérifié (§4.4.1 a à i et §4.4.2 a, b)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-5.1',
    norme: 'ISO_9001',
    clause: '5.1.1',
    titre: 'Leadership et engagement (5.1.1 a à l)',
    description: 'La direction démontre son leadership et son engagement vis-à-vis du SMQ (ISO 9001:2026 §5.1.1 a à l) : politique et objectifs qualité, intégration aux processus métier, ressources, communication, résultats attendus, soutien des personnes, amélioration continue, approche processus, approche par les risques et les opportunités, responsabilité de l\'efficacité du SMQ. L\'orientation client est suivie en 5.1.2',
    points: 15,
    collection: 'documents_iso', sourcesPreuve: ['documents_iso', 'messages_officiels', 'objectifs_cibles', 'revues_direction'],
    calcDescription: 'Méthode Hydromines : 50 % document au prorata de son contenu (5.1.1 a à h, j à l) + 50 % actes de la direction : politique en vigueur et objectifs établis (a), message officiel qualité sous 12 mois (d), revue de direction sous 12 mois (e, l)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-5.1.1',
    norme: 'ISO_9001',
    clause: '5.1.1 i',
    titre: 'Culture qualité et comportement éthique',
    description: 'La direction promeut une culture de la qualité et un comportement éthique (ISO 9001:2026 §5.1.1 i) ; ils se reflètent dans les valeurs partagées, les attitudes, les pratiques et les actions (§5.1.1 NOTE 2)',
    points: 10,
    collection: 'documents_iso', sourcesPreuve: ['documents_iso', 'sensibilisations'],
    calcDescription: 'Méthode Hydromines : 60 % document au prorata de son contenu (5.1.1 i, NOTE 2) + 40 % sites où la culture qualité et l\'éthique ont été traitées en sensibilisation sous 12 mois',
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
    collection: 'documents_iso', sourcesPreuve: ['attachements_mensuels', 'documents_iso', 'registre_risques', 'satisfaction_clients'],
    calcDescription: 'Méthode Hydromines : 50 % document au prorata de son contenu (5.1.2 a, b, c) + 50 % preuves : attachements signés sous 3 mois (a), risque qualité venant d\'une exigence 4.2 (b), satisfaction mesurée sous 12 mois (c)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso', 'sensibilisations'],
    calcDescription: 'Méthode Hydromines : 60 % politique qualité au prorata de son contenu vérifié (§5.2.1 a à e, §5.2.2 a, c) + 40 % thème « Politique qualité » traité en sensibilisation qualité sur le site sous 12 mois (§5.2.2 b et d : communiquée, comprise et appliquée)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Organigramme des rôles en vigueur, au prorata de son contenu vérifié (§5.3 attribution et communication, a à f)',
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
    collection: 'registre_risques', sourcesPreuve: ['registre_risques'],
    calcDescription: 'Méthode Hydromines : 50 % risques ET opportunités qualité déterminés + 50 % part des éléments dont l\'origine est tracée vers un enjeu (4.1) ou une exigence de partie intéressée (4.2) (§6.1.1)',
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
    collection: 'registre_risques', sourcesPreuve: ['registre_risques', 'revues_direction'],
    calcDescription: 'Méthode Hydromines : 20 % risques qualité à jour + 20 % mesures de maîtrise écrites (intégration aux processus, 6.1.2 b 1) + 40 % risques critiques (criticité ≥ 9, choix Hydromines) couverts par un plan + 20 % efficacité évaluée en revue de direction sous 12 mois (6.1.2 b 2)',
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
    collection: 'registre_risques', sourcesPreuve: ['registre_risques', 'revues_direction'],
    calcDescription: 'Méthode Hydromines : 20 % opportunités qualité à jour + 20 % actions écrites (intégration aux processus, 6.1.3 b 1) + 40 % opportunités prioritaires couvertes par un plan + 20 % efficacité évaluée en revue de direction sous 12 mois (6.1.3 b 2)',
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
    collection: 'objectifs_cibles', sourcesPreuve: ['objectifs_cibles'],
    calcDescription: 'Méthode Hydromines : 30 % mesurables (6.2.1 b) + 25 % surveillés sous 3 mois (d) + 15 % communiqués (e) + 15 % pertinents : reliés à la conformité du service ou à la satisfaction du client (a, c, h) + 15 % objectifs clos atteints (choix Hydromines)',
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
    collection: 'changements_sme', sourcesPreuve: ['changements_sme', 'revues_direction'],
    calcDescription: 'Pondération des 7 critères a à g : 40 % évaluation préalable (conséquences/ressources), 20 % communication documentée, 40 % efficacité vérifiée et revue des résultats. L\'exigence 6.3 ne s\'applique que lorsqu\'un changement du SMQ est nécessaire : sans changement enregistré, la clause est sans objet et comptée conforme',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.2',
    norme: 'ISO_9001',
    clause: '7.2',
    titre: 'Compétence (indicateur de formation)',
    description: 'Compétences du personnel (ISO 9001:2026 §7.2). Indicateur actuel : sessions de sensibilisation et de formation qualité réalisées par site ; la détermination des compétences nécessaires est suivie par la clause 7.2 (matrice) et les habilitations par la rubrique Effectifs',
    points: 15,
    collection: 'sensibilisations', sourcesPreuve: ['sensibilisations', 'travailleurs'],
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
    collection: 'sensibilisations', sourcesPreuve: ['sensibilisations', 'travailleurs'],
    calcDescription: 'Méthode Hydromines (comme ISO 14001) : 35 % séances qualité du mois (1 par site) + 35 % les 5 thèmes a à e couverts sous 12 mois + 30 % part des travailleurs actifs cochés présents par leur nom sous 12 mois. Ne mesure pas la compréhension individuelle',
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
    collection: 'dialogues', sourcesPreuve: ['communications_externes', 'dialogues', 'sensibilisations'],
    calcDescription: 'Indicateur de suivi : dialogues qualité tracés (70 %) + communications externes qualité envoyées et consignées dans Paramètres › Messagerie (30 %) sur le mois ; objectifs de 8 dialogues et 1 communication externe par site : choix Hydromines. La détermination des communications est suivie par la clause 7.4 (matrice)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso', 'travailleurs'],
    calcDescription: 'Méthode Hydromines : 50 % plan de dotation au prorata de son contenu + 50 % sites avec un effectif actif enregistré dans Gestion Effectifs (7.1.2 : fournir)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso', 'vehicle_checks'],
    calcDescription: 'Méthode Hydromines : 60 % document infrastructure au prorata de son contenu vérifié (§7.1.3 et NOTE a à d) + 40 % part des sites avec au moins un contrôle d\'engin dans le mois (§7.1.3 : maintenir l\'infrastructure)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Document environnement de travail en vigueur, au prorata de son contenu vérifié (§7.1.4 NOTE a, b, c : facteurs sociaux, psychologiques, physiques)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-7.1.5',
    norme: 'ISO_9001',
    clause: '7.1.5',
    titre: 'Ressources pour la surveillance et la mesure',
    description: 'Non applicable (décision Hydromines du 23 novembre 2026) : Hydromines n\'utilise aucun appareil à elle pour vérifier la conformité de la galerie ; les mètres sont mesurés par le service géométrie du donneur d\'ordre (ISO 9001:2026 §7.1.5.1 ne vise que les ressources servant à vérifier la conformité). Les détecteurs de gaz et anémomètres relèvent de la sécurité (ISO 45001 §9.1.1)',
    points: 15,
    collection: 'equipements_etalonnage', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Exigence non applicable : la clause vaut ses points si sa justification est écrite dans le document d\'applicabilité ISO 9001 en vigueur (§4.3 : toute exigence non applicable doit être justifiée et documentée), au prorata de son contenu vérifié ; sans ce document, 0',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso', 'sensibilisations'],
    calcDescription: 'Méthode Hydromines : 60 % registre au prorata de son contenu + 40 % sites avec au moins une session de compétence qualité sous 12 mois (7.1.6 : connaissances appliquées et partagées)',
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
    collection: 'changements_sme', sourcesPreuve: ['changements_sme', 'documents_iso'],
    calcDescription: 'Méthode Hydromines : 50 % Plan de maîtrise du forage au prorata de son contenu vérifié (§8.1 a à e, §8.5.1 g) + 50 % changements qualité avec conséquences et ressources documentées (sans changement : sans objet, compté conforme)',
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
    collection: 'objectifs_cibles', sourcesPreuve: ['biens_client', 'communications_externes', 'contrats_client', 'documents_iso'],
    calcDescription: 'Moyenne des sous-clauses 8.2.1 à 8.2.4 (8.2 n\'a pas de preuve propre)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.5',
    norme: 'ISO_9001',
    clause: '8.5',
    titre: 'Maîtrise des opérations de forage',
    description: 'Maîtrise de la prestation de service (ISO 9001:2026 §8.5.1) : suivi d\'activité du site et autorisation formelle des tirs de minage. Identification, biens du client, préservation et modifications : §8.5.2 à §8.5.6',
    points: 20,
    collection: 'stats_heures', sourcesPreuve: ['sensibilisations', 'stats_heures'],
    calcDescription: 'Méthode Hydromines : 70 % part des sites ayant déclaré leurs heures d\'activité du mois + 30 % part des sites avec une causerie « règles contre l\'erreur humaine avant le tir » sous 3 mois (§8.5.1 g). Le permis de tir n\'est pas utilisé sur le terrain et ne compte pas',
    threshold: { excellent: 90, acceptable: 75, critique: 60 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.6',
    norme: 'ISO_9001',
    clause: '8.6',
    titre: 'Libération des produits et services',
    description: 'Dispositions planifiées pour vérifier que les exigences du service sont satisfaites avant libération au client (ISO 9001:2026 §8.6). Preuve d\'acceptation : attachement mensuel des mètres avancés signé par le client, saisi par site (Paramètres > Sites)',
    points: 15,
    collection: 'audits', sourcesPreuve: ['attachements_mensuels'],
    calcDescription: 'Part des sites ayant un attachement mensuel signé par le client (date et signataire renseignés) pour le mois. Le mois en cours retient l\'attachement du mois précédent s\'il est déjà signé ; un attachement sans scan joint compte pour moitié (méthode Hydromines)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Document de détermination des ressources en vigueur, au prorata de son contenu vérifié (§7.1.1 a et b)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-8.2.1',
    norme: 'ISO_9001',
    clause: '8.2.1',
    titre: 'Communication avec les clients',
    description: 'Communication avec le client : informations sur les services, consultations et commandes, retours et réclamations, biens du client, mesures d\'urgence (ISO 9001:2026 §8.2.1 a à e)',
    points: 10,
    collection: 'communications_externes', sourcesPreuve: ['biens_client', 'communications_externes'],
    calcDescription: 'Méthode Hydromines : 40 % sites avec un échange qualité consigné avec le donneur d\'ordre sous 3 mois + 30 % catégories 8.2.1 a, b, c (et d s\'il y a des biens du client) couvertes sous 12 mois + 30 % retours et réclamations avec réponse datée (sans retour reçu : 70 % / 30 %)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Document des exigences du service en vigueur, au prorata de son contenu vérifié (§8.2.2 a 1, a 2, b)',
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
    collection: 'documents_iso', sourcesPreuve: ['contrats_client', 'documents_iso'],
    calcDescription: 'Méthode Hydromines : 50 % procédure de revue au prorata de son contenu (8.2.3.1 a à e, 8.2.3.2) + 50 % contrats et avenants des 36 derniers mois revus avant l\'engagement, avec les 5 points et les écarts résolus (Paramètres › Configuration › Contrats et avenants) ; aucun enregistré = 0',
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
    collection: 'documents_iso', sourcesPreuve: ['contrats_client', 'documents_iso'],
    calcDescription: 'Méthode Hydromines : 50 % procédure au prorata de son contenu + 50 % avenants des 36 derniers mois avec documents mis à jour et communication datée (8.2.4) ; aucun avenant : sans objet',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Procédure d\'identification et de traçabilité en vigueur, au prorata de son contenu vérifié (§8.5.2 a à d)',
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
    collection: 'biens_client', sourcesPreuve: ['biens_client', 'documents_iso'],
    calcDescription: '50 % registre documentaire en vigueur (par site) + 50 % inventaire des biens du client (Paramètres › Configuration) : chaque bien vérifié sous 12 mois (méthode Hydromines) et toute perte, dégât ou inaptitude notifiée au client (date et résumé). Sans bien inventorié, la composante inventaire vaut 0',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Procédure de préservation en vigueur, au prorata de son contenu vérifié (§8.5.4)',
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
    collection: 'documents_iso', sourcesPreuve: ['changements_sme', 'documents_iso'],
    calcDescription: 'Méthode Hydromines : 50 % procédure au prorata de son contenu vérifié + 50 % modifications de procédé ou d\'équipement avec revue des conséquences, personne qui autorise et actions (sans modification : sans objet)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Plan de surveillance et de mesure en vigueur, au prorata de son contenu vérifié (§9.1.1 a à d)',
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
    collection: 'fournisseurs', sourcesPreuve: ['fournisseurs'],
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
    collection: 'anomalies', sourcesPreuve: ['anomalies'],
    calcDescription: 'Part des anomalies qualité du mois (Qualité, Production, Matériel, Équipement) avec traitement choisi et décision documentée ; sans anomalie qualité, la clause est sans objet et comptée conforme ; sans objet compté conforme seulement au prorata des sites ayant eu une visite de terrain dans le mois (méthode Hydromines)',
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
    collection: 'anomalies', sourcesPreuve: ['anomalies'],
    calcDescription: 'Ratio anomalies qualité (Qualité, Production, Matériel, Équipement) résolues vs total ce mois ; une correction résolue sans vérification de conformité documentée (§8.7.1) et une anomalie en cours non échue comptent 90 % ; sans anomalie qualité, la clause est sans objet et comptée conforme ; sans anomalie qualité, sans objet compté conforme seulement au prorata des sites ayant eu une visite de terrain dans le mois (méthode Hydromines)',
    threshold: { excellent: 85, acceptable: 70, critique: 55 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-9.1',
    norme: 'ISO_9001',
    clause: '9.1',
    titre: 'Surveillance des performances',
    description: 'Surveillance, mesure, analyse et évaluation de la performance du SMQ (ISO 9001:2026 §9.1.1)',
    points: 15,
    collection: 'stats_heures', sourcesPreuve: ['attachements_mensuels', 'objectifs_cibles', 'satisfaction_clients', 'stats_heures'],
    calcDescription: 'Part des 4 sources de surveillance présentes par site (méthode Hydromines) : attachement signé du mois, heures du mois, satisfaction client sous 12 mois, objectif qualité suivi sous 3 mois',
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
    collection: 'satisfaction_clients', sourcesPreuve: ['anomalies', 'satisfaction_clients'],
    calcDescription: 'Méthode Hydromines : 70 % couverture (mois des 12 derniers avec au moins un retour du client enregistré ; un mois sans trace écrite PV, email ou scan compte pour moitié) + 30 % traitement des retours « à améliorer » (action résolue = 1, action en cours = 0,5). Aucun retour sur 12 mois = 0. La norme exige de surveiller la perception du client et d\'en déterminer les méthodes (§9.1.2), sans imposer d\'enquête chiffrée',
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
    collection: 'iso_scores_history', sourcesPreuve: ['iso_scores', 'revues_direction'],
    calcDescription: 'Méthode Hydromines : 40 % tendance du score global (stable ou en hausse, pondérée par le niveau rapporté à 60 %) + 60 % part des 8 évaluations §9.1.3 a à h renseignées dans la dernière revue de direction sous 12 mois',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Matrice de communication en vigueur, au prorata de son contenu vérifié (§7.4 a à e)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Méthodes de suivi de la satisfaction en vigueur, au prorata de leur contenu vérifié (§9.1.2 : obtenir, surveiller, revoir)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-10.2.1',
    norme: 'ISO_9001',
    clause: '10.2.1',
    titre: 'Causes des non-conformités et efficacité des actions correctives',
    description: 'Causes de la non-conformité, revue de l\'efficacité, mise à jour des risques et modification du SMQ si nécessaire (ISO 9001:2026 §10.2.1 b, d, e, f)',
    points: 10,
    collection: 'plan_actions', sourcesPreuve: ['plan_actions'],
    calcDescription: 'Part des plans d\'action qualité clôturés dans le mois avec cause (b 2), recherche de non-conformités similaires (b 3), vérification d\'efficacité (d), décision sur la mise à jour des risques (e) et décision sur la modification du SMQ (f), chacune justifiée en 15 caractères minimum ; sans objet compté conforme seulement au prorata des sites ayant eu une visite de terrain dans le mois (méthode Hydromines)',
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
    collection: 'revues_direction', sourcesPreuve: ['revues_direction'],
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
    collection: 'revues_direction', sourcesPreuve: ['revues_direction'],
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
    collection: 'objectifs_cibles', sourcesPreuve: ['objectifs_cibles'],
    calcDescription: 'Part des 5 éléments de §6.2.2 renseignés sur les objectifs qualité : a) plan d\'action lié, b) ressources, c) responsable, d) échéance, e) indicateur d\'évaluation',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Matrice des compétences en vigueur, au prorata de son contenu vérifié (§7.2 a, b, c et preuves)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Procédure de maîtrise des prestataires en vigueur, au prorata de son contenu vérifié (§8.4.2 a à d)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso', 'fournisseurs'],
    calcDescription: 'Méthode Hydromines : 50 % document au prorata de son contenu (8.4.3 a à f) + 50 % prestataires qualité approuvés avec exigences qualité communiquées et datées',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Procédure des non-conformités en vigueur, au prorata de son contenu vérifié (§8.7.1, §8.7.2)',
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
    collection: 'documents_iso', sourcesPreuve: ['audits', 'documents_iso'],
    calcDescription: 'Méthode Hydromines : 50 % programme d\'audit au prorata de son contenu vérifié (§9.2.2 a à d) + 50 % audits qualité du mois dont les résultats sont rapportés à la direction (validation tracée, §9.2.2 c)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-4.3-exclusion',
    norme: 'ISO_9001',
    clause: '4.3 (non applicables)',
    titre: 'Exigences non applicables justifiées',
    description: 'Partie du domaine d\'application qui justifie chaque exigence ISO 9001 jugée non applicable (ISO 9001:2026 §4.3 : le domaine d\'application doit fournir une justification pour toute exigence non applicable, sous forme d\'information documentée). §8.3 Conception et développement : non applicable. Hydromines creuse les galeries selon les plans et les exigences du donneur d\'ordre (actuellement Groupe Managem) ; elle ne conçoit ni ne développe aucun produit ni service. La clause 8.2 (exigences relatives aux services) reste applicable et couverte par 9001-8.2, 9001-8.2.2, 9001-8.2.3 et 9001-8.2.4. §7.1.5 Ressources pour la surveillance et la mesure : non applicable. Hydromines n\'utilise aucun appareil à elle pour vérifier la conformité de la galerie (section, direction, longueur) : les mètres sont mesurés par le service géométrie du donneur d\'ordre avec ses propres appareils, et la preuve est l\'attachement mensuel signé (décision Hydromines du 23 novembre 2026). §8.5.5 Activités après livraison : applicable selon le contrat. La galerie est remise à la fin des travaux, après vérification du site par les équipes du donneur d\'ordre ; le plus souvent, aucune activité n\'est demandée ensuite. Une reprise demandée après la remise est traitée comme retour du client et non-conformité détectée après la livraison (§8.2.1 c et §8.7.1). La conformité ne peut être déclarée que si ces exigences non applicables n\'ont pas d\'incidence sur la conformité du service et la satisfaction du client (§4.3). À confirmer site par site (chaque mine et son donneur d\'ordre).',
    points: 5,
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Document d\'applicabilité ISO 9001 (justification des exigences non applicables, §4.3) en vigueur',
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
    collection: 'audits', sourcesPreuve: ['audits', 'programme_audits'],
    calcDescription: 'Méthode Hydromines (comme ISO 14001 §9.2) : 15 % volume du mois + 25 % programme respecté (audits prévus sous 12 mois réalisés, §9.2.1) + 20 % score terrain + 20 % impartialité (auditeur différent du responsable de la zone auditée, §9.2.2 b) + 20 % audits définis (§9.2.2 a). Seuls les audits internes comptent (pas les inspections terrain)',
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
    collection: 'objectifs_cibles', sourcesPreuve: ['objectifs_cibles', 'plan_actions', 'registre_risques', 'revues_direction'],
    calcDescription: 'Méthode Hydromines : 40 % opportunités qualité traitées (plan d\'action terminé) + 30 % décisions d\'amélioration de la dernière revue terminées ou en cours + 30 % objectifs clos atteints (choix Hydromines) (§10.1)',
    threshold: { excellent: 85, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '9001-10.2',
    norme: 'ISO_9001',
    clause: '10.2',
    titre: 'Non-conformité et action corrective',
    description: 'Réaction aux non-conformités, actions correctives et revue de leur efficacité (ISO 9001:2026 §10.2)',
    points: 20,
    collection: 'plan_actions', sourcesPreuve: ['plan_actions'],
    calcDescription: 'Plans d\'action qualité du mois (issus d\'une anomalie, d\'un audit ou d\'un fournisseur qualité) terminés avec commentaire de clôture (en cours dans les délais : 90 %) ; sans plan qualité, la clause est sans objet et comptée conforme (comme §8.7) ; sans objet compté conforme seulement au prorata des sites ayant eu une visite de terrain dans le mois (méthode Hydromines)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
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
    collection: 'revues_direction', sourcesPreuve: ['documents_iso', 'revues_direction'],
    calcDescription: '30 % entrées + 30 % sorties + 15 % suivi des décisions + 15 % compte rendu conservé + 10 % communication aux travailleurs',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-6.1.2-doc',
    norme: 'ISO_14001',
    clause: '6.1.2',
    titre: 'Documents des aspects environnementaux',
    description: 'Registre des aspects et impacts et critères de significativité conservés en information documentée (ISO 14001:2026 §6.1.2)',
    points: 10,
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Part des documents obligatoires 6.1.2 en vigueur, non échus, pour le site ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-6.1.2-comm',
    norme: 'ISO_14001',
    clause: '6.1.2',
    titre: 'Communication des aspects significatifs',
    description: 'Les aspects environnementaux significatifs sont communiqués entre les différents niveaux et fonctions (ISO 14001:2026 §6.1.2)',
    points: 5,
    collection: 'registre_risques', sourcesPreuve: ['registre_risques'],
    calcDescription: 'Part des aspects significatifs actifs avec date de communication et destinataires renseignés ; sans aspect significatif déterminé, 0 (non démontré)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-6.1.3-doc',
    norme: 'ISO_14001',
    clause: '6.1.3',
    titre: 'Documents des obligations de conformité',
    description: 'Obligations de conformité conservées en information documentée (ISO 14001:2026 §6.1.3)',
    points: 5,
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Part des documents obligatoires 6.1.3 en vigueur, non échus, pour le site ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-7.2-matrice',
    norme: 'ISO_14001',
    clause: '7.2',
    titre: 'Compétence environnementale (preuve documentée)',
    description: 'Compétences nécessaires déterminées et preuve conservée en information documentée (ISO 14001:2026 §7.2)',
    points: 5,
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Matrice des compétences environnementales en vigueur et non échue pour le site ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-8.1-doc',
    norme: 'ISO_14001',
    clause: '8.1',
    titre: 'Documents de maîtrise opérationnelle',
    description: 'Processus de maîtrise opérationnelle disponibles en information documentée dans la mesure nécessaire (ISO 14001:2026 §8.1) ; applicabilité des points a et d justifiée',
    points: 10,
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Part des documents obligatoires 8.1 en vigueur, non échus, pour le site (la procédure arsenic ne concerne que BOU-AZZER) ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-7.4-doc',
    norme: 'ISO_14001',
    clause: '7.4',
    titre: 'Processus de communication',
    description: 'Processus de communication interne et externe : quoi, quand, avec qui, comment (ISO 14001:2026 §7.4.1)',
    points: 5,
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Document « Processus de communication environnementale » en vigueur et non échu pour le site ; il compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-9.1-doc',
    norme: 'ISO_14001',
    clause: '9.1',
    titre: 'Plan de surveillance et de mesure',
    description: 'Méthodes, critères, fréquences de surveillance et de mesure documentés (ISO 14001:2026 §9.1.1)',
    points: 5,
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: 'Plan de surveillance en vigueur et non échu pour le site ; chaque document compte au prorata des points de contenu exigés par la norme qu\'il couvre (liste de contrôle de la Gestion Documentaire)',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: '40 % documents ISO 14001 actuels (hors versions obsolètes conservées et fiches manquantes) en vigueur et non échus + 20 % avec version, responsable et fichier (§7.5.2 a) + 20 % avec approbateur et date d\'approbation (§7.5.2 c) + 20 % avec diffusion et conservation renseignées, et source pour un document d\'origine externe (§7.5.3)',
    threshold: { excellent: 90, acceptable: 70, critique: 50 },
    applicableSites: 'ALL'
  },
  {
    id: '14001-9.2.2-rapport',
    norme: 'ISO_14001',
    clause: '9.2.2',
    titre: 'Rapport des résultats d\'audit à la direction',
    description: 'Les résultats des audits internes environnementaux sont rapportés à la direction concernée (ISO 14001:2026 §9.2.2 c)',
    points: 5,
    collection: 'audits', sourcesPreuve: ['audits'],
    calcDescription: 'Part des audits environnementaux du mois validés (nom et date de validation tracés) ; sans audit, 0 (non démontré)',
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
    collection: 'revues_direction', sourcesPreuve: ['documents_iso', 'objectifs_cibles', 'revues_direction'],
    calcDescription: '35 % entrées + 35 % sorties (sorties n/5 ou n/6 [6 si au moins un objectif environnemental clos n\'est pas atteint]) + 15 % suivi des décisions + 15 % compte rendu conservé. Sans revue saisie mais avec un compte rendu 14001 en vigueur des 12 derniers mois : 50 % des points (entrées et sorties non tracées). Rien : 0',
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
    collection: 'documents_iso', sourcesPreuve: ['documents_iso'],
    calcDescription: '40 % documents ISO 9001 non archivés en vigueur et non échus + 20 % avec version, responsable et fichier joint (§7.5.2 a) + 20 % avec approbateur et date d\'approbation (§7.5.2 c) + 20 % avec diffusion et conservation renseignées, et source pour un document d\'origine externe (§7.5.3.2)',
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
    collection: 'revues_direction', sourcesPreuve: ['documents_iso', 'revues_direction'],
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
