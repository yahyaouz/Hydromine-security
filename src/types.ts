export type Site = 'SMI' | 'OUMEJRANE' | 'KOUDIA' | 'OUANSIMI' | 'BOU-AZZER';

export interface MessageOfficiel {
  id: string;
  titre: string;
  contenu: string;
  importance: 'INFO' | 'URGENT' | 'CRITIQUE';
  norme?: 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE';
  resultatsPerformance?: boolean; // ISO 14001:2026 §9.1.1 : communique les résultats de performance environnementale
  auteur: string; // name
  auteurUid: string;
  destinataires: 'TOUS' | Site | string; // Can be a site name or a specific user's email/UID
  dateEnvoi: string; // ISO date string
  lu: string[]; // list of user uids who read it
}

export interface CommunicationExterne {
  id: string;
  site: Site;
  date: string;
  norme: 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE';
  destinataire: 'DONNEUR_ORDRE' | 'AUTORITE' | 'AUTRE';
  objet: string;
  resume: string;
  decisionConsignee: boolean; // « décision de communiquer ou non, consignée »
  sens?: 'ENVOYEE' | 'RECUE'; // absent = communication envoyée (anciens enregistrements)
  reponseDate?: string;       // ISO 14001:2026 §7.4.1 : réponse aux communications pertinentes reçues
  reponseResume?: string;
  categorieClient?: 'INFORMATION' | 'COMMANDE' | 'RETOUR_RECLAMATION' | 'BIENS_CLIENT' | 'URGENCE'; // ISO 9001:2026 §8.2.1 a à e
  obligationLieeId?: string;  // ISO 14001:2026 §7.4.3 : texte légal qui impose la communication (Référentiel Légal)
  auteur?: string;
  synced?: boolean;
  createdAt?: string;
}

export interface MessageReponse {
  id: string;
  messageId: string;
  messageTitre: string;
  userId: string;
  userName: string;
  userSite: string;
  contenu: string;
  dateReponse: string;
}

export interface PendingRequest {
  uid: string;
  name: string;
  email: string;
  role: string;
  fonction?: string;
  site: Site;
  requestedAt: string;
  status: 'PENDING';
}

export interface ChecklistItemConfig {
  id: string;
  category: string;
  label: string;
  conformeDefault: string;
  ecartDefault: string;
}

export type TypeEngin = 'SCOOPTRAM' | 'PERFORATEUR' | 'VEHICULE_LEGER';

export interface EnginConfig {
  id: string;
  type: TypeEngin;
}

export interface CollecteurConfig { nom: string; autorisation?: string; }

export interface SiteConfig {
  site: Site;
  secteurs: string[];
  clients?: string[]; // Clients / donneurs d'ordre connus du site (attachements)
  collecteurs?: CollecteurConfig[]; // Collecteurs de déchets connus du site
  engins?: EnginConfig[]; // Engins du site (contrôle d'engin) : liste fermée, évite les fautes de saisie
  checklist: ChecklistItemConfig[]; // conservé tel quel = alias historique de la checklist SÉCURITÉ, ne pas supprimer (rétrocompatibilité)
  checklistQualite?: ChecklistItemConfig[]; // NOUVEAU
  checklistEnvironnement?: ChecklistItemConfig[]; // NOUVEAU
}

export interface UserProfile {
  id: string;
  name: string;
  role: 'ADMIN_HSE' | 'CHEF_SITE' | 'INSPECTEUR';
  site: Site | 'TOUS';
  avatar?: string;
}

export interface LoiEvaluation {
  id: string;
  lawId: string;
  site: Site;
  applicable: 'OUI' | 'NON' | 'A_DETERMINER';
  dateDetermination?: string;
  statutConformite: 'CONFORME' | 'NON_CONFORME' | 'NON_EVALUE';
  dateEvaluation?: string;
  preuve?: string;
  planActionId?: string;
  evaluePar?: string;
  synced?: boolean;
}

export type SourceExigence =
  | 'DONNEUR_ORDRE'          // exigence écrite du donneur d'ordre
  | 'SITE'                   // exigence propre au chantier / au site
  | 'AUTORITE_CLIENT'        // autre autorité ou autre client
  | 'ENGAGEMENT_VOLONTAIRE'; // engagement que Hydromines a choisi de respecter

export interface ExigenceConformite {
  id: string;
  kind: 'EXIGENCE' | 'DECLARATION_AUCUNE';
  site: Site | 'TOUS';
  actif: boolean;                       // false = retirée (jamais supprimée)
  // --- kind === 'EXIGENCE' ---
  source?: SourceExigence;
  documentSource?: string;              // texte libre : nom ou référence du document d'origine
  intitule?: string;                    // ≥ 5 caractères
  description?: string;                 // l'exigence reformulée par l'utilisateur
  theme?: string;                       // un libellé de THEMES_EXIGENCES
  seuilEnvId?: string;                  // lien facultatif vers un seuil de seuils_env
  applicable?: 'OUI' | 'NON' | 'A_DETERMINER';
  dateDetermination?: string;           // AAAA-MM-JJ
  statutConformite?: 'CONFORME' | 'NON_CONFORME' | 'NON_EVALUE';
  dateEvaluation?: string;              // AAAA-MM-JJ
  preuve?: string;                      // ≥ 15 caractères pour CONFORME
  planActionId?: string;
  responsable?: string;
  // --- kind === 'DECLARATION_AUCUNE' ---
  dateDeclaration?: string;             // AAAA-MM-JJ
  justification?: string;               // ≥ 15 caractères
  declarePar?: string;
  createdAt?: string;
  synced?: boolean;
}

// Hiérarchie des mesures ISO 45001:2018 §8.1.2 : ELIMINATION = 8.1.2 a) ; SUBSTITUTION = b) ; INGENIERIE_COLLECTIVE = c) contrôles techniques et réorganisation du travail ; ORGANISATIONNELLE = d) contrôles administratifs y compris formation ; EPI = e).
export type TypeMesurePrevention = 
  | 'ELIMINATION'
  | 'SUBSTITUTION'
  | 'INGENIERIE_COLLECTIVE'
  | 'ORGANISATIONNELLE'
  | 'EPI';

// Cycle de vie d'un mètre de galerie Hydromines (ISO 14001:2026 §4.3 e, §6.1.2 note 1, annexe A.6.1.2)
export type EtapeCycleDeVie =
  | 'APPROVISIONNER'
  | 'PREPARER'
  | 'TRANSPORTER'
  | 'CREUSER'
  | 'DEBLAYER'
  | 'REMETTRE'
  | 'ELIMINER'
  | 'ENTRETENIR';

// Anciennes étapes (avant le 23 novembre 2026) : lues seulement pour reprendre les saisies, jamais proposées
export type EtapeCycleDeVieAncienne =
  | 'ACHATS_APPROVISIONNEMENT'
  | 'ACTIVITE_GALERIE'
  | 'LOGISTIQUE_MATERIEL'
  | 'FIN_DE_VIE_DECHETS'
  | 'INSTALLATIONS_SURFACE';

export type PertinenceCondition = 'OUI' | 'NON' | 'A_DETERMINER';
export type NiveauMaitriseCycleVie = 'MAITRISE' | 'INFLUENCE' | 'HORS_PERIMETRE' | 'A_DETERMINER';

export interface ConditionEnv {
  code: 'POLLUTION' | 'RESSOURCES_NATURELLES' | 'CLIMAT' | 'BIODIVERSITE' | 'SANTE_ECOSYSTEMES';
  libelle?: string;
  pertinence: PertinenceCondition;
  analyse: string;
  dateDetermination?: string;
  responsable?: string;
  auteur?: string;
}

export interface EtapeCycleVieEnv {
  etape: EtapeCycleDeVie | EtapeCycleDeVieAncienne;
  libelle?: string;
  repriseDe?: string; // libellé de l'ancienne étape dont le texte a été repris (à relire et confirmer)
  auteur?: string;
  niveau: NiveauMaitriseCycleVie;
  justification: string;
  dateDetermination?: string;
  responsable?: string;
}

export interface EngagementPolitique {
  code: 'PROTECTION_PREVENTION_POLLUTION' | 'CONFORMITE_OBLIGATIONS' | 'AMELIORATION_CONTINUE';
  libelle?: string;
  reference: string;
  dateRevue?: string;
}

export interface ContexteEnvironnemental {
  id: string; // ctx-<chantier>
  site: Site; // jamais 'TOUS'
  conditions: ConditionEnv[];
  cycleVie: EtapeCycleVieEnv[];
  engagements: EngagementPolitique[];
  postesFormationEnv?: string[]; // ISO 14001 §7.2 a : postes dont le travail a un impact environnemental (formation exigée)
  updatedAt: string;
  synced?: boolean;
}

export type UrgenceType = 'SST' | 'ENVIRONNEMENT' | 'MIXTE';

export interface SuiviMedicalTravailleur {
  dateDerniereVisite: string;
  dateProchaineVisite: string;
  statutAptitude: 'APTE' | 'APTE_AVEC_RESTRICTION' | 'INAPTE_TEMPORAIRE' | 'INAPTE_DEFINITIF';
  medecinTravail?: string;
  posteRisqueRenforce?: boolean; // Boutefeu, treuilliste, conducteur fond, etc.
}

export interface EquipementCritiqueEtalonnage {
  id: string;
  nom: string;
  type: 'DETECTEUR_4GAZ' | 'ANEMOMETRE' | 'POUSSIEROMETRE' | 'SONOMÈTRE' | 'AUTRE';
  site: Site | 'TOUS';
  dateDernierEtalonnage: string;
  dateProchainEtalonnage: string;
  certificatUrl?: string;
  conforme: boolean;
  usageEnvironnemental?: boolean;
}

export interface SatisfactionClientDonneurOrdre {
  id: string;
  site: Site | 'TOUS';
  client: string; // ex: Managem
  periode: string; // YYYY-MM
  // Retour oral du client (ISO 9001:2026 §9.1.2) ; absent = ancien relevé en pourcentage
  typeSaisie?: 'RETOUR' | 'AUCUN_RETOUR';
  dateRetour?: string; // YYYY-MM-DD
  contexte?: 'COMITE_SECURITE' | 'COMITE_CLIENT' | 'VISITE' | 'APPEL' | 'AUTRE';
  donnePar?: string; // personne du client qui a formulé le retour
  fonctionDonnePar?: string;
  recuPar?: string; // personne de Hydromines qui l'a reçu
  contenu?: string; // remarques du client, avec ses mots
  appreciation?: 'POSITIF' | 'NEUTRE' | 'A_AMELIORER';
  pvReference?: string; // référence du PV, email ou message (facultatif)
  scanUrl?: string;
  scanNom?: string;
  anomalyId?: string; // action créée pour un retour « à améliorer »
  createdBy?: string;
  createdAt?: string;
  synced?: boolean;
  // Anciens relevés en pourcentage (conservés en lecture, plus utilisés dans le calcul)
  tauxSatisfaction?: number;
  nbReclamations?: number;
  tauxConformiteLots?: number;
  commentaires?: string;
  source?: string;
}

// Attachement mensuel signé par le client : preuve d'acceptation des mètres avancés (ISO 9001:2026 §8.6)
export interface AttachementMensuel {
  id: string;
  site: Site;
  client: string;          // client qui signe (saisi, aucune valeur par défaut)
  periode: string;         // YYYY-MM : mois couvert par l'attachement
  statut?: 'EN_ATTENTE' | 'SIGNE'; // absent = signé (anciens enregistrements)
  dateEnvoi?: string;      // YYYY-MM-DD : envoi au client pour signature
  dateSignature?: string;  // YYYY-MM-DD (absent tant que l'attachement n'est pas signé)
  signataire?: string;     // nom de la personne du client qui a signé
  fonctionSignataire?: string; // fonction du signataire côté client
  reserves?: string;       // réserves éventuelles formulées par le client
  reservesAnomalyId?: string; // anomalie créée pour traiter les réserves
  synced?: boolean;
  scanUrl?: string;        // scan ou photo de l'attachement signé (facultatif)
  scanNom?: string;
  createdBy?: string;
  createdAt?: string;
}

// Audit prévu au programme d'audit interne (ISO 14001:2026 §9.2.1 « à intervalles planifiés », §9.2.2)
export interface AuditProgramme {
  id: string;
  site: Site;
  datePrevue: string;   // AAAA-MM-JJ
  portee: 'ENVIRONNEMENT' | 'SECURITE' | 'QUALITE' | 'MULTIPLE';
  processus: string;    // processus ou zone à auditer (ex. galerie, parking, magasin)
  createdBy: string;
  createdAt: string;
  synced?: boolean;
}

// Enlèvement de déchets dangereux avec son bordereau (ISO 14001:2026 §8.1, maîtrise opérationnelle et preuve)
export interface EnlevementDechet {
  id: string;
  site: Site;
  date: string;             // date d'enlèvement AAAA-MM-JJ
  typeDechet: string;       // ex. huiles usagées, chiffons souillés, filtres, emballages d'explosifs
  quantiteKg?: number;      // anciens enregistrements (kg uniquement)
  quantite?: number;        // quantité dans l'unité choisie
  unite?: 'KG' | 'L' | 'UNITE';
  dangereux?: boolean;      // classement du type de déchet (liste fermée)
  collecteur: string;       // prestataire qui enlève
  autorisationCollecteur?: string; // n° d'autorisation du collecteur
  destination?: 'RECYCLAGE' | 'VALORISATION' | 'TRAITEMENT' | 'ELIMINATION' | 'DONNEUR_ORDRE';
  origine?: string;         // atelier, chantier, base vie…
  numeroBordereau: string;
  scanUrl?: string;         // scan ou photo du bordereau signé
  scanNom?: string;
  createdBy: string;
  createdAt: string;
  synced?: boolean;
}

// Bien fourni par le client et utilisé par Hydromines (ISO 9001:2026 §8.5.3)
// Contrat ou avenant du donneur d'ordre, revu avant l'engagement (ISO 9001:2026 §8.2.3 et §8.2.4)
export interface ContratClient {
  id: string;
  site: Site;
  type: 'CONTRAT' | 'AVENANT';
  client: string;
  reference: string;
  objet: string;
  dateRevue: string;          // YYYY-MM-DD, avant l'engagement
  revuePar: string;
  pointsRevus: ('A' | 'B' | 'C' | 'D' | 'E')[]; // §8.2.3.1 a à e
  ecartsResolus: string;
  dateEngagement: string;     // signature ou engagement
  documentsMisAJour?: string; // avenant : §8.2.4
  dateCommunication?: string; // avenant : §8.2.4
  communiqueA?: string;       // avenant : §8.2.4
  createdBy?: string;
  createdAt?: string;
  synced?: boolean;
}

export interface BienClient {
  id: string;
  site: Site;
  client: string;            // propriétaire (saisi, aucune valeur par défaut)
  designation: string;       // ex. ventilateur, pompe à eau, colliers métalliques
  identifiant?: string;      // n° de série ou d'identification (facultatif)
  emplacement?: string;      // galerie, chantier, magasin…
  quantite: number;
  unite?: 'unités' | 'mètres' | 'lots'; // absent = unités
  dateVerification: string;  // YYYY-MM-DD : dernière vérification (identification, état, protection)
  verifiePar?: string;       // personne de l'effectif qui a vérifié le bien
  restitueLe?: string;       // YYYY-MM-DD : bien repris par le client (sort de la vérification périodique)
  anomalyId?: string;        // anomalie créée pour un bien endommagé, perdu ou impropre
  etat: 'BON' | 'ENDOMMAGE' | 'PERDU' | 'IMPROPRE';
  dateNotificationClient?: string; // obligatoire si l'état n'est pas BON
  notificationResume?: string;
  createdBy?: string;
  createdAt?: string;
  synced?: boolean;
}

export interface PlanAction {
  id: string;
  description: string;
  responsable: string;
  delai: string;
  statut: 'A FAIRE' | 'EN COURS' | 'TERMINE';
  originId: string;
  originType: 'INCIDENT' | 'AVERTISSEMENT' | 'AUDIT' | 'ANOMALIE' | 'MANUEL' | 'VGP' | 'FOURNISSEUR' | 'URGENCE' | 'COORDINATION';
  normeConstat?: IsoNorme; // action issue d'un constat de la salle d'audit (originId = id du constat) : norme du constat
  site: Site;
  typeMesure?: TypeMesurePrevention;
  justificationHierarchie?: string;
  commentaireCloture?: string;
  causeRacine?: string;            // ISO 9001:2026 §10.2.1 b) : cause de la non-conformité, saisie à la clôture
  verificationEfficacite?: string; // ISO 9001:2026 §10.2.1 d) : revue de l'efficacité de l'action, saisie à la clôture
  nonConformitesSimilaires?: string; // ISO 14001:2026 §10.2 b 3) : recherche de non-conformités similaires existantes ou potentielles, saisie à la clôture
  miseAJourRisques?: 'MIS_A_JOUR' | 'NON_NECESSAIRE';     // ISO 9001:2026 §10.2.1 e
  miseAJourRisquesDetail?: string;
  modificationSysteme?: 'MODIFIE' | 'NON_NECESSAIRE';     // ISO 9001:2026 §10.2.1 f / ISO 14001:2026 §10.2 e
  modificationSystemeDetail?: string;
  verificationApresCorrection?: string; // ISO 9001:2026 §8.7.1 : reportée sur l'anomalie d'origine à la clôture
  optionsConsiderees?: string;  // ISO 14001:2026 §6.1.5 : options technologiques et exigences financières, opérationnelles et métier considérées
  cloturePar?: string;
  clotureDate?: string;
  createdAt?: string;
}

export type AuditStatut = 'CONFORME' | 'ECART' | 'NA' | 'NON_EVALUE';

export interface AuditSection {
  title: string;
  items: {
    label: string;
    conforme: boolean; // dérivé : true s'il n'y a aucun écart (compatibilité anciens rapports)
    statut?: AuditStatut; // statut global dérivé (rapports récents)
    commentaire?: string;
    conformeDefault?: string;
    ecartDefault?: string;
    chantiersStatuses?: {
      [chantier: string]: {
        conforme: boolean;
        statut?: AuditStatut; // absent = ancien rapport (conforme true/false)
        commentaire?: string;
      };
    };
  }[];
}

export interface AuditEditLog {
  id: string;
  auditId: string;
  modifiedAt: string;
  modifiedBy: string;
  site: string;
  chantier: string;
  changes: {
    field: string;
    oldVal: string | number;
    newVal: string | number;
  }[];
  synced?: boolean;
}

export interface AuditPointage {
  travailleurId: string;
  nomComplet: string;
  matricule: string;
  rating: string; // 'Excellent' | 'Moyen' | 'Avertissement verbal' | 'Avertissement écrit'
  point: number;
  explanation: string;
}

export interface Audit {
  id: string;
  site: Site;
  date: string;
  auditeur: string;
  score: number;
  sections: AuditSection[];
  planActionId?: string;
  synced: boolean;
  secteur?: string;
  chantier?: string;
  personnesRencontrees?: string;
  objetVisite?: string;
  typeTravaux?: string;
  portee?: 'SECURITE' | 'QUALITE' | 'ENVIRONNEMENT' | 'MULTIPLE';
  poste?: string;
  objectifAudit?: string;
  typeVisite?: 'INSPECTION' | 'AUDIT_INTERNE'; // ISO 45001 §9.1.1 (inspection) / §9.2 (audit interne du système) ; absent = ancien rapport
  responsableZone?: string; // responsable de la zone auditée (§9.2.2 c)
  resultatsTravailleursDate?: string; // AAAA-MM-JJ : résultats présentés aux travailleurs (§9.2.2 d)
  resultatsTravailleursMoyen?: string; // moyen utilisé (ex. causerie)
  pointages?: AuditPointage[];
  createurUid?: string;
  createurSite?: Site | 'TOUS';
  deleteRequested?: boolean;
  deleteRequestedBy?: string;
  deleteRequestedAt?: string;
  deleted?: boolean;
  deletedBy?: string;
  deletedAt?: string;
  valideParUid?: string;
  valideParNom?: string;
  dateValidation?: string;
}

export interface Anomaly {
  id: string;
  ref: string;
  site: Site;
  date: string;
  heure: string;
  description: string;
  photo?: string;
  zone: string;
  categorie: 'Électricité' | 'Incendie' | 'Engins' | 'Chute de blocs' | 'Explosifs' | 'Ventilation' | 'Soutènement' | 'Environnement' | 'ENV' | string;
  criticite: 'Faible' | 'Moyenne' | 'Haute' | 'CRITIQUE';
  responsable: string;
  actionCorrective: string;
  delai: string;
  statut: 'A FAIRE' | 'EN COURS' | 'RESOLU';
  gps?: { lat: number; lng: number };
  synced: boolean;
  planActionId?: string;
  actionImmediate?: string;
  typeMesure?: TypeMesurePrevention;
  justificationHierarchie?: string;
  detecteur?: string; // qui a détecté / signalé l'anomalie (participation des travailleurs, ISO 45001 §5.4)
  aspectEnvironnemental?: 'SOL' | 'EAU' | 'AIR' | 'DECHETS' | 'BRUIT' | 'AUTRE'; // aspect ISO 14001 concerné (anomalie environnementale)
  commentaireResolution?: string;
  dateResolution?: string;
  resoluPar?: string;
  vgpCheckId?: string; // contrôle VGP à l'origine de l'anomalie
  traitementNonConformite?: 'CORRECTION' | 'ISOLEMENT' | 'INFORMATION_CLIENT' | 'DEROGATION'; // ISO 9001 §8.7.2
  decisionNonConformite?: string; // auteur de la décision (§8.7.2 d)
  causeRacine?: string; // cause de la non-conformité (ISO 14001/9001 §10.2 b), saisie au passage à RÉSOLU
  verificationApresCorrection?: string; // ISO 9001:2026 §8.7.1 : vérification de la conformité après correction
  // ISO 9001:2026 §10.2.1 b 3, d, e, f : saisis à la clôture (fiche anomalie ou fenêtre de clôture du plan d'actions)
  verificationEfficacite?: string;
  nonConformitesSimilaires?: string;
  miseAJourRisques?: 'MIS_A_JOUR' | 'NON_NECESSAIRE';
  miseAJourRisquesDetail?: string;
  modificationSysteme?: 'MODIFIE' | 'NON_NECESSAIRE';
  modificationSystemeDetail?: string;
}

export interface EvenementLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  changes: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
}

export interface Evenement {
  id: string;
  travailleurId?: string;
  type: 'ACCIDENT' | 'INCIDENT' | 'QUASI ACCIDENT' | 'QUASI_ACCIDENT' | 'SOIN' | 'INCIDENT_ENV' | string;
  site: Site;
  nom: string;
  prenom: string;
  localisation: string;
  date: string;
  heure: string;
  gravite: number;
  equipement: string;
  causeDirecte: string;
  causeRacine: string;
  description?: string;
  photo?: string;
  descriptionAudio?: string;
  temoins?: Witness[];
  statut: 'OUVERT' | 'CLOTURE';
  estLTA: boolean;
  joursPerdus?: number;
  planAction?: PlanAction;
  typeLesion?: string;
  partieCorps?: string;
  ishikawaMatiere?: string;
  ishikawaMateriel?: string;
  ishikawaMilieu?: string;
  ishikawaMethode?: string;
  travailleursConsultes?: string; // Travailleurs ayant participé à l'analyse (Clause 10.2 b)
  risqueReevalueId?: string;      // Risque réévalué suite à l'événement (Clause 10.2 c)
  aucunePersonne?: boolean;       // Incident/quasi-accident sans personne concernée (aucun nom inventé)
  mesuresImmediates?: string;     // Réaction immédiate et maîtrise (Clause 10.2 a)
  travailleursConsultesIds?: string[]; // Travailleurs de l'effectif ayant participé à l'analyse (10.2 b)
  travailleursConsultesAutres?: string; // Participants hors effectif (texte libre)
  donneurOrdreInformeLe?: string; // Date d'information du donneur d'ordre (facultatif)
  planActionsSupplementaires?: PlanAction[]; // Actions 2..n du plan d'actions (la 1re reste dans planAction)
  etudeDonneurOrdre?: {
    statut: 'NON_DEMANDEE' | 'EN_ATTENTE' | 'RECUE';
    dateReception?: string;
    reference?: string;
    fichierUrl?: string;
    fichierNom?: string;
    conclusions?: string;
  };
  synced: boolean;
  history?: EvenementLog[];
  createdAt?: string;
}

export interface Sensibilisation {
  id: string;
  site: Site;
  date: string;
  theme: string;
  norme?: 'SECURITE' | 'QUALITE' | 'ENVIRONNEMENT' | 'MULTIPLE'; // NOUVEAU — détermine quelle(s) norme(s) ISO cette séance alimente
  duree: number;
  presents: number;
  photo?: string;
  synced: boolean;
  statut: 'A FAIRE' | 'EN COURS' | 'FAIT';
  details?: {
    esprit: string; // 1. Esprit de sécurité
    risques: string; // 2. Les Risques
    prevention: string; // 3. Prévention
    urgence: string; // 4. Cas d'exposition/Urgence
  };
  objet?: 'COMPETENCE' | 'SENSIBILISATION_SST' | 'URGENCE' | 'SENSIBILISATION_ENV' | 'SENSIBILISATION_QUALITE';
  sujets73?: ('POLITIQUE_OBJECTIFS' | 'CONTRIBUTION' | 'CONSEQUENCES_NC' | 'INCIDENTS_ENQUETES' | 'DANGERS_RISQUES' | 'DROIT_RETRAIT')[];
  sujetsEnv?: ('POLITIQUE_ENV' | 'ASPECTS_IMPACTS' | 'CONTRIBUTION_SME' | 'CONSEQUENCES_NC')[];
  sujetsQualite?: ('POLITIQUE_QUALITE' | 'CONTRIBUTION_SMQ' | 'CONSEQUENCES_NC' | 'OBJECTIFS_QUALITE' | 'CULTURE_ETHIQUE' | 'ERREUR_HUMAINE')[]; // ISO 9001:2026 §7.3 a à e ; ERREUR_HUMAINE = §8.5.1 g
  efficaciteEvaluee?: boolean;
  sujetConsultation?: SujetConsultationSST;
  animateur?: string;              // Animateur de la séance (obligatoire à la saisie)
  secteur?: string;                // Secteur / zone (issu de Paramètres > secteurs du site)
  participantsIds?: string[];      // Travailleurs présents (liste nominative) — ISO 45001 / 14001 §7.2 et §7.3
  presentsHorsEffectif?: string;   // Présents hors effectif (ex. représentant client / donneur d'ordre), noms libres
  commentairesSalaries?: string;   // Avis / remarques des travailleurs (ISO 45001 §5.4, boucle fermée)
  actionsRetenues?: string;        // Suite donnée aux remarques (ISO 45001 §5.4, boucle fermée)
  createdBy?: string;              // Auteur de la saisie
  createdAt?: string;
}

export type SujetConsultationSST =
  | 'POLITIQUE'
  | 'ROLES'
  | 'EXIGENCES_LEGALES'
  | 'OBJECTIFS'
  | 'SOUS_TRAITANTS'
  | 'SURVEILLANCE'
  | 'AUDIT'
  | 'AMELIORATION'
  | 'AUTRE';

export interface DialogueSecurite {
  id: string;
  site: Site;
  date: string;
  animateur: string;
  chantier?: string;
  secteur?: string;
  theme: string;
  pointsAbordes?: string;
  commentairesSalaries?: string;
  actionsRetenues?: string;
  participantsCount: number;
  dureeMinutes: number;
  statut: "FAIT" | "EN_COURS" | "PLANIFIE";
  synced?: boolean;
  createdAt?: string;
  sujetConsultation?: SujetConsultationSST;
}

export interface DialogueEditLog {
  id: string;
  dialogueId: string;
  modifiedAt: string;
  modifiedBy: string;
  site: string;
  theme: string;
  changes: {
    field: string;
    oldVal: string | number;
    newVal: string | number;
  }[];
  synced?: boolean;
}

export type AvertissementNiveau = 'VERBAL' | 'ECRIT' | 'MISE_A_PIED' | 'AUTRE';
export type AvertissementStatut = 'EMIS' | 'NOTIFIE' | 'SIGNE' | 'REFUS_SIGNATURE' | 'ANNULE';
export type AvertissementNotificationMode = 'MAIN_PROPRE' | 'AFFICHAGE' | 'RECOMMANDE';

// Ligne du journal d'un rappel à l'ordre : ajout seul, jamais modifiée ni supprimée
export interface AvertissementLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: 'EMISSION' | 'NOTIFICATION' | 'SIGNATURE' | 'REFUS_SIGNATURE' | 'ANNULATION' | 'TELECHARGEMENT_PDF' | 'PLAN_REMEDIATION';
  details?: string;
}

export interface Avertissement {
  id: string;
  ref?: string; // RAO-<chantier>-<année>-NNN
  nom: string;
  travailleurId?: string;
  matricule?: string;
  poste?: string;
  site: Site;
  manquement: string;
  description?: string; // faits détaillés
  lieu?: string;
  date: string;
  niveau?: AvertissementNiveau;
  joursMiseAPied?: number;
  dateDebutMiseAPied?: string;
  sanction: string;
  planAction?: PlanAction | null;
  statut?: AvertissementStatut; // absent sur les anciens enregistrements = Émis
  emisPar?: string;
  emisParRole?: string;
  createdAt?: string;
  notification?: { date: string; mode: AvertissementNotificationMode; par: string };
  signature?: { resultat: 'SIGNE' | 'REFUS'; date: string; temoin?: string; observations?: string; par: string };
  annulation?: { date: string; motif: string; par: string };
  historique?: AvertissementLog[];
  synced: boolean;
}

export interface Habilitation {
  type: 'ÉLECTRIQUE' | 'TRAVAIL EN HAUTEUR' | 'CONDUITE ENGINS' | 'ESPACE CONFINÉ' | 'PREMIERS SECOURS';
  dateObtention: string;
  dateExpiration: string;
}

export interface EPI {
  type: string;
  dotationDate: string;
  etat: 'BON' | 'USÉ' | 'À RÉFORMER';
}

export interface PointageExplanation {
  date: string;
  point: number;
  rating: string; // 'Excelente' | 'Moyen' | 'Avertissement verbal' | 'Avertissement écrit'
  explanation: string;
  auditId?: string;
  auditeur?: string;
}

export interface Travailleur {
  id: string;
  nom: string;
  prenom: string;
  poste: string;
  site: Site;
  matricule: string;
  actif: boolean;
  secteur?: string;
  points?: number;
  pointsExplanations?: PointageExplanation[];
  habilitations?: Habilitation[];
  epis?: EPI[];
  suiviMedical?: SuiviMedicalTravailleur;
  categoryId?: string;
  synced?: boolean;
}

export interface HierarchyCategory {
  id: string;
  name: string;
  parentId: string | null;
  site: Site;
}

export interface ExerciceUrgence {
  id: string;
  site: Site;
  date: string;
  type: 'SUR_TABLE' | 'SIMULATION' | 'EVACUATION' | 'URGENCE_REELLE';
  scenario: string;
  participants: number;
  observations: string;
  planRevise: boolean;
  partiesExternesInformees: boolean;
  planActionId?: string;
  typeUrgence?: UrgenceType;
  reponseApportee?: string;    // urgence réelle : réponse apportée (ISO 14001 §8.2 b)
  attenuationImpacts?: string; // urgence réelle : atténuation des conséquences, proportionnée (ISO 14001 §8.2 c)
  createdAt: string;
  synced?: boolean;
}

export interface CoordinationSite {
  id: string;
  site: Site;
  date: string;
  partie: 'DONNEUR_ORDRE' | 'AUTRE_ENTREPRISE';
  objet: 'PLAN_PREVENTION' | 'REUNION_COORDINATION' | 'PLAN_URGENCE_SITE' | 'PERMIS_INTERVENTION' | 'AUTRE';
  interlocuteur: string;
  observations: string;
  planActionId?: string;
  createdAt: string;
  synced?: boolean;
}

export interface VehicleCheck {
  id: string;
  site: Site;
  date: string;
  inspecteur: string;
  vehiculeId: string;
  kilometrage?: number; // plus saisi (suivi des heures dans une autre plateforme) ; conservé pour les anciens contrôles
  typeEngin?: TypeEngin;
  controlePar?: string;
  engArretePrevenu?: boolean; // point critique non conforme : engin arrêté et chef de poste prévenu
  items: {
    label: string;
    conforme: boolean;
  }[];
  anomalyId?: string; // anomalie créée automatiquement si au moins un point est non conforme
  synced: boolean;
}

export interface EmergencyAlert {
  id: string;
  site: Site | 'TOUS';
  message: string;
  date: string;
  emetteur: string;
  niveau: 'INFO' | 'URGENT' | 'CRITIQUE';
  typeUrgence?: UrgenceType; // SST, ENVIRONNEMENT, MIXTE
}

export interface EnvMonitoring {
  id: string;
  site: Site;
  date: string;
  periode?: string; // AAAA-MM : mois couvert par les consommations (anciens relevés : voir date)
  consommationEau: number; // m3
  consommationGasoil: number; // L
  sourceConsommations?: string; // compteur, bon de livraison, facture…
  poussieres?: number; // mg/m3 : seulement si le donneur d'ordre communique une mesure
  poussieresSource?: string; // référence du rapport du donneur d'ordre
  arrosage?: 'OUI' | 'PARTIEL' | 'NON'; // maîtrise opérationnelle des poussières (arrosage des galeries)
  poussiereConstatee?: 'AUCUNE' | 'PONCTUELLE' | 'PERMANENTE'; // constat visuel du mois
  dechetsProduits: number; // kg
  anomalyId?: string; // anomalie créée automatiquement en cas de dépassement ou d'arrosage insuffisant
  conforme?: boolean;
  aspectEnvironnementalLie?: string; // référence id de RisqueRegistre (typeRisque === 'ENVIRONNEMENT')
  synced?: boolean;
}

export interface LockedMonth {
  periode: string; // YYYY-MM
  lockedAt: string;
  lockedBy: string;
}

export interface StatsHeures {
  id: string;
  site: Site;
  periode: string; // YYYY-MM
  heures: number;
  joursPerdus: number;
}

export type LawCategory = 'Droit Minier' | 'Substances Explosives' | 'Santé et Sécurité' | 'Équipements' | 'Normes Internationales' | 'Environnement & Eau';

export interface LegalReference {
  id: string;
  category: LawCategory;
  title: string;
  officialName: string;
  date?: string;
  keyPoints: string[];
  decisionSummary: string;
  referenceAConfirmer?: boolean;
  noteStatut?: string;
}

export interface SafetyQuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface EnrichedSafetyTheme {
  id: string;
  category: string;
  title: string;
  introduction: string;
  fullSensitisation: {
    risks: string[];
    prevention: string[];
    kpis: { label: string; value: string }[];
    speech?: string;
    speechDarija?: string;
  };
  summary: string;
  technology: string[];
  laws: string[];
  criticalRisks: { title: string; description: string }[];
  goldenRules: string[];
  didYouKnow: string;
  motsCles?: string[];
  conclusion?: string;
  legalBaseIds: string[];
  quiz: SafetyQuizQuestion[];
  sites?: Site[];
  duree?: number;
}

export interface Witness {
  id: string;
  nomComplet: string;
  fonction: string;
  matricule: string;
  telephone: string;
  statut: 'Déclaration recueillie' | 'En attente';
  audioDescription?: string;
}

export interface VLEP {
  id: string;
  gaz: string;
  formule: string;
  vlep_ppm: number;
  vlep_mgm3: number;
  effetsSante: string;
  referenceReglementaire: string;
}

export interface PlannedDay {
  id: string; // e.g., 'monday', 'tuesday' or 'Lundi', 'Mardi'
  dayName: string; // "Lundi", "Mardi", ...
  site: Site | 'PARC_EXCELLENCE' | 'PAS_DE_VISITE';
  secteur?: string;
  customZone?: string;
  note?: string;
  synced?: boolean;
}

export type IsoNorme = 'ISO_45001' | 'ISO_14001' | 'ISO_9001';
export type IsoScoreStatus = 'CRITICAL' | 'WARNING' | 'GOOD' | 'EXCELLENT' | 'AUDIT_READY';

export interface IsoClauseScore {
  clauseId: string;
  clause: string;
  titre: string;
  scoreObtenu: number;
  pointsMax: number;
  pourcentage: number;
  status: IsoScoreStatus;
  detail: string;
  preuves: string[];
}

// ─── Salle d'audit ISO (Direction et Superadmin) ───────────────────────────
export type ContexteAudit = 'AUDIT_BLANC' | 'ETAPE_1' | 'ETAPE_2' | 'SURVEILLANCE' | 'RENOUVELLEMENT';
export type TypeConstat = 'NC_MAJEURE' | 'NC_MINEURE' | 'OBSERVATION' | 'PISTE';

/** Constat noté pendant un audit (ou un audit blanc). Ni modifié ni supprimé : un constat erroné est remplacé par un nouveau. */
export interface ConstatAudit {
  id: string;
  site: Site | 'TOUS';
  date: string;            // AAAA-MM-JJ
  contexte: ContexteAudit;
  type: TypeConstat;
  norme: IsoNorme;
  clauseId: string;        // id d'une entrée de ISO_CLAUSES_MAP
  description: string;     // au moins 10 caractères
  auteur: string;
  auteurRole: string;
  remplaceId?: string;     // constat corrigé par celui-ci
  planActionId?: string;   // action corrective (NC), ajoutée une seule fois par le Superadmin
  createdAt: string;
  synced?: boolean;
}

/** Journal de la salle d'audit : tirages d'échantillons, noms démasqués, étape du cycle. Création seulement. */
export interface JournalSalleAudit {
  id: string;
  site: 'TOUS';
  type: 'TIRAGE' | 'DEMASQUAGE' | 'ETAPE_CYCLE';
  date: string;            // horodatage ISO
  par: string;
  parRole: string;
  registre?: string;
  siteCible?: Site;
  periodeDebut?: string;
  periodeFin?: string;
  tailleDemandee?: number;
  population?: number;
  idsTires?: string[];
  refId?: string;          // enregistrement démasqué
  etape?: ContexteAudit;
  synced?: boolean;
}

/** Visite d'audit (plan de visite de la salle d'audit) : créée et mise à jour par la Direction ou le Superadmin, jamais supprimée. */
export interface VisiteAudit {
  id: string;
  site: 'TOUS';
  titre: string;
  contexte: ContexteAudit;
  dateDebut: string;       // AAAA-MM-JJ
  dateFin: string;
  auditeurs: string;       // nom(s) de l'auditeur ou de l'organisme
  sites: Site[];           // sites visités
  normes: IsoNorme[];
  creePar: string;
  createdAt: string;
  synced?: boolean;
}

/** Pointage d'une clause pendant la visite. Jamais modifié : l'état d'une clause est son dernier pointage. */
export interface PointageVisite {
  id: string;
  site: 'TOUS';
  visiteId: string;
  cleClause: string;       // « ISO_9001|8.5.3 »
  statut: 'VUE' | 'A_REVOIR' | 'HORS_PERIMETRE' | 'A_FAIRE';
  note?: string;
  date: string;            // horodatage ISO
  par: string;
  parRole: string;
  synced?: boolean;
}

export interface IsoScoreResult {
  site: Site | 'TOUS';
  norme: IsoNorme;
  scoreTotal: number;
  pointsMax: number;
  pourcentage: number;
  status: IsoScoreStatus;
  byClause: IsoClauseScore[];
  calculatedAt: string;
  period: string;
  moisAnnee: string;
}

// HSE Analytics Types (Session 3)
export type SignalNiveau = 'INFORMATION' | 'ATTENTION' | 'ALERTE' | 'CRITIQUE';
export type SignalCategorie = 'GEOTECHNIQUE' | 'COMPORTEMENTAL' | 'CONFORMITE' | 'ENVIRONNEMENTAL' | 'PERFORMANCE';

export interface HsePreuve {
  source: string;       // Ex: "Visite terrain du 22/07/2026"
  observation: string;  // Ce qui a été constaté textuellement
  date: string;         // ISO date de l'observation
  collection: string;   // Collection Firestore source
  docId?: string;       // ID du document si disponible (pour le lien cliquable)
  targetTab?: string;   // Onglet de la plateforme à ouvrir au clic
}

export interface HseSignal {
  id: string;
  chantier: Site | 'TOUS';
  niveau: SignalNiveau;
  categorie: SignalCategorie;
  titre: string;
  description: string;
  preuves: HsePreuve[];     // MINIMUM 2 preuves obligatoires
  recommendation: string;
  generatedAt: string;
}

export interface HseTendance {
  indicateur: string;       // Ex: "Anomalies signalées"
  valeurActuelle: number;
  valeurPrecedente: number;
  unite: string;
  tendance: 'HAUSSE' | 'BAISSE' | 'STABLE';
  commentaire: string;
}

export interface HsePointPositif {
  chantier: Site | 'TOUS';
  titre: string;
  detail: string;
  valeur: string;
}

export interface HseWeeklyReport {
  dateGeneration: string;        // ISO date
  periodeDebut: string;          // ISO date début de la semaine analysée
  periodeFin: string;            // ISO date fin de la semaine analysée
  nbSaisiesAnalysees: number;    // Nb total de documents analysés
  signaux: HseSignal[];          // Triés par niveau DESC (CRITIQUE en premier)
  pointsPositifs: HsePointPositif[];
  tendances: HseTendance[];
  scoreIsoSemaine: {             // Snapshot des scores ISO du moment
    iso45001: number;
    iso14001: number;
    iso9001: number;
  } | null;
  dataInsuffisante: boolean;     // true si moins de 5 documents trouvés au total
}

export type ObligationFrequence = 'MENSUELLE' | 'TRIMESTRIELLE' | 'SEMESTRIELLE' | 'ANNUELLE';
export type ObligationStatut = 'A_VENIR' | 'URGENT' | 'EN_RETARD' | 'REALISE';

export interface IsoObligation {
  id: string;
  norme: string;           // "ISO 45001" / "ISO 14001" / "ISO 9001"
  clause: string;          // "7.2" / "9.2" etc.
  titre: string;
  description: string;
  frequence: ObligationFrequence;
  moduleExcellence: string;  // Quel module génère la preuve
  targetTab: string;         // Onglet à ouvrir au clic
}

export interface ObligationEcheance {
  obligation: IsoObligation;
  site: Site | 'TOUS';
  statut: ObligationStatut;
  prochainEcheance: string;   // ISO date
  dernierRealise: string | null;  // ISO date ou null
  joursRestants: number;          // Négatif si en retard
  detail: string;                 // Ex: "2 audits réalisés sur 2 ce mois"
}

export type DocCategorie =
  | 'POLITIQUE'
  | 'PROCEDURE'
  | 'PLAN_URGENCE'
  | 'DIR'
  | 'REGISTRE'
  | 'PLAN_PREVENTION'
  | 'FICHE_POSTE'
  | 'REVUE_DIRECTION'
  | 'COMPTE_RENDU'
  | 'AUTRE';

export type DocStatut =
  | 'EN_VIGUEUR'
  | 'OBSOLETE'
  | 'EN_REVISION'
  | 'MANQUANT';

export interface DocumentIso {
  id: string;
  titre: string;
  categorie: DocCategorie;
  normeLabel: string;        // Texte lisible ex: "ISO 45001:2018 — Clause 7.5"
  clauseId: string;          // Lien vers ISO_CLAUSES_MAP ex: "45001-7.5"
  site: Site | 'TOUS';
  version: string;           // ex: "v1.0", "v2.3"
  statut: DocStatut;
  dateCreation: string;      // ISO date string
  dateDerniereRevision: string | null;
  dateProchRevision: string; // ISO date string — date limite de révision
  responsable: string;       // Nom du responsable du document
  fichierUrl: string | null; // URL Firebase Storage
  fichierNom: string | null; // Nom original du fichier uploadé
  description: string;
  obligatoire: boolean;      // true = exigé par la norme ISO
  exigeParNorme?: boolean;   // true = exigé formellement par un article de la norme, false = preuve recommandée
  approuvePar?: string;      // ISO 14001:2026 §7.5.2 c : revue et approbation
  dateApprobation?: string;  // YYYY-MM-DD
  contenuCoche?: string[];   // points de la liste de contrôle du contenu vérifiés dans le document
  diffusion?: string;        // §7.5.3 : où et à qui le document est disponible
  conservation?: string;     // §7.5.3 : durée de conservation et mode d'élimination
  origineExterne?: boolean;  // §7.5.3 : document d'origine externe (donneur d'ordre, administration…)
  sourceExterne?: string;
  synced: boolean;
}

export interface DecisionRevueDirection {
  texte: string;
  responsable: string;
  delai: string;
  statut: 'EN_COURS' | 'TERMINE';
}

export interface RevueDirection {
  id: string;
  site: Site | 'TOUS';
  periode: string;
  dateRevue: string;
  participants: string[];
  suiviActionsRevuePrecedente: string;
  changementsContexteInterneExterne: string;
  performanceIndicateurs: string;
  resultatsAudits: string;
  satisfactionPartiesInteressees: string;
  adequationRessources: string;
  // Entrées spécifiques ISO 45001 §9.3 c, d.1, d.3, d.5, d.6 & ISO 14001 §9.3
  atteintePolitiqueObjectifs?: string;
  tendancesEvenementsNC?: string;
  resultatsConformiteLegale?: string;
  consultationParticipation?: string;
  risquesOpportunites?: string;
  evolutionObligationsPartiesInteressees?: string; // Entrée ISO 14001 §9.3 b 2
  evolutionAspectsSignificatifs?: string;          // Entrée ISO 14001 §9.3 b 3
  communicationsPartiesInteressees?: string;       // Entrée ISO 14001 §9.3 b 4 (plaintes comprises)
  evolutionBesoinsAttentesQualite?: string;  // Entrée ISO 9001:2026 §9.3.2
  realisationObjectifsQualite?: string;  // Entrée ISO 9001:2026 §9.3.2
  performanceProcessusConformiteService?: string;  // Entrée ISO 9001:2026 §9.3.2
  performancePrestatairesExternes?: string;  // Entrée ISO 9001:2026 §9.3.2
  efficaciteActionsRisques?: string;  // Entrée ISO 9001:2026 §9.3.2
  efficaciteActionsOpportunites?: string;  // Entrée ISO 9001:2026 §9.3.2
  decisions: DecisionRevueDirection[];
  entreeOpportunitesAmelioration?: string;
  opportunitesAmelioration: string;
  besoinsChangementSMQSE: string;
  // Sorties spécifiques ISO 45001 §9.3 a, d, f, g & ISO 14001 §9.3
  conclusionAdequationEfficacite?: string;
  besoinsRessources?: string;
  actionsObjectifsNonAtteints?: string;           // Sortie ISO 14001 §9.3 c
  integrationProcessus?: string;
  implicationsStrategiques?: string;
  dateCommunicationSorties?: string;
  responsable: string;
  statut: 'PLANIFIEE' | 'REALISEE' | 'CLOTUREE';
  fichierCompteRenduUrl: string | null;
  fichierCompteRenduNom: string | null;
  clauseIds: string[];
  createdAt: string;
  synced?: boolean;
}

export type NiveauProbabilite = 1 | 2 | 3 | 4;
export type NiveauGravite = 1 | 2 | 3 | 4;

export interface RisqueRegistre {
  id: string;
  site: Site;
  typeRisque: 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE';
  categorie: string;
  activiteConcernee: string;
  dangerIdentifie: string;
  consequencePotentielle: string;
  probabiliteInitiale: NiveauProbabilite;
  graviteInitiale: NiveauGravite;
  criticiteInitiale: number;
  mesuresMaitrise: string[];
  planActionId?: string;
  probabiliteResiduelle: NiveauProbabilite;
  graviteResiduelle: NiveauGravite;
  criticiteResiduelle: number;
  responsable: string;
  dateEvaluation: string;
  dateProchaineRevision: string;
  statut: 'ACTIF' | 'MAITRISE' | 'OBSOLETE';
  etapeCycleDeVie?: EtapeCycleDeVie | EtapeCycleDeVieAncienne;
  aspectSignificatif?: boolean;
  critereSignificativite?: string;
  conditionFonctionnement?: 'NORMALE' | 'ANORMALE' | 'URGENCE';
  maitriseOuInfluence?: 'MAITRISE' | 'INFLUENCE';
  dateCommunicationAspect?: string; // ISO 14001 §6.1.2 : date de communication de l'aspect significatif
  destinatairesCommunicationAspect?: string; // niveaux et fonctions destinataires
  documentDirLie?: string;
  sourceTracable?: {
    clauseOrigine: '4.1' | '4.2' | '6.1.2' | '6.1.3';
    reference: string;
  };
  natureRisqueOpportunite?: 'RISQUE' | 'OPPORTUNITE';
  travailleursConsultes?: string; // Travailleurs consultés sur l'évaluation (Clause 5.4 e 2)
  situationTravail?: 'HABITUELLE' | 'INHABITUELLE' | 'URGENCE_POTENTIELLE'; // ISO 45001 §6.1.2.1 b) et d)
  personnesExposees?: ('TRAVAILLEURS' | 'INTERVENANTS_EXTERIEURS' | 'VISITEURS' | 'VOISINAGE')[]; // §6.1.2.1 e)
  origineContexte?: string; // Sécurité : origine / contexte du danger ou de l'opportunité
  impactAttendu?: string; // Qualité : impact attendu
  createdAt: string;
  synced?: boolean;
}

export interface RisqueEditLog {
  id: string;
  risqueId: string;
  site: string;
  libelle: string;
  modifiedAt: string;
  modifiedBy: string;
  changes: {
    field: string;
    oldVal: string | number;
    newVal: string | number;
  }[];
  synced?: boolean;
}

export interface ObjectifEditLog {
  id: string;
  objectifId: string;
  site: string;
  libelle: string;
  modifiedAt: string;
  modifiedBy: string;
  changes: {
    field: string;
    oldVal: string | number;
    newVal: string | number;
  }[];
  synced?: boolean;
}

export interface ChangementEditLog {
  id: string;
  changementId: string;
  site: string;
  libelle: string;
  modifiedAt: string;
  modifiedBy: string;
  changes: {
    field: string;
    oldVal: string | number;
    newVal: string | number;
  }[];
  synced?: boolean;
}

export interface FournisseurEditLog {
  id: string;
  fournisseurId: string;
  site: string;
  libelle: string;
  modifiedAt: string;
  modifiedBy: string;
  changes: {
    field: string;
    oldVal: string | number;
    newVal: string | number;
  }[];
  synced?: boolean;
}

export interface LoiEditLog {
  id: string;
  refType: 'LOI' | 'EXIGENCE' | 'DECLARATION';
  refId: string;
  site: string;
  libelle: string;
  modifiedAt: string;
  modifiedBy: string;
  changes: {
    field: string;
    oldVal: string | number;
    newVal: string | number;
  }[];
  synced?: boolean;
}

export interface ParametreEditLog {
  id: string;
  refType: 'HEURES' | 'SEUIL' | 'EQUIPEMENT' | 'CONFIG_SITE' | 'COMMUNICATION' | 'ENVIRONNEMENT' | 'SATISFACTION' | 'ATTACHEMENT' | 'BIEN_CLIENT' | 'CONTRAT_CLIENT' | 'PROGRAMME_AUDIT' | 'ENLEVEMENT_DECHET';
  refId: string;
  site: string;
  libelle: string;
  modifiedAt: string;
  modifiedBy: string;
  changes: {
    field: string;
    oldVal: string | number;
    newVal: string | number;
  }[];
  synced?: boolean;
}

export interface ObjectifCible {
  id: string;
  site: Site | 'TOUS';
  typeRisque: 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE';
  intitule: string;
  clauseLiee: string;
  indicateur: string;
  valeurCible: number;
  uniteCible: string;
  valeurActuelle: number;
  dateDebut: string;
  dateEcheance: string;
  planActionIds: string[];
  responsable: string;
  statut: 'EN_COURS' | 'ATTEINT' | 'NON_ATTEINT' | 'ABANDONNE';
  sens?: 'AUGMENTER' | 'REDUIRE'; // absent sur les anciens objectifs : traité comme AUGMENTER
  motifCloture?: string; // obligatoire pour NON_ATTEINT / ABANDONNE
  ressourcesNecessaires?: string;
  dateCommunication?: string;
  // ISO 14001 §6.2.1 : cohérence avec la politique et prise en compte des aspects significatifs et des obligations
  engagementPolitique?: 'PROTECTION_PREVENTION_POLLUTION' | 'CONFORMITE_OBLIGATIONS' | 'AMELIORATION_CONTINUE';
  aspectLieId?: string;      // aspect environnemental significatif du registre
  obligationLieeId?: string; // texte légal environnemental (Référentiel Légal)
  integrationProcessus?: string; // ISO 14001 §6.2.2 / ISO 9001 §6.2.2 : intégration des actions aux processus métier
  lienQualite?: 'CONFORMITE_SERVICE' | 'SATISFACTION_CLIENT'; // ISO 9001:2026 §6.2.1 h : ce que l'objectif qualité améliore
  createdAt: string;
  dateDerniereMaj?: string;
  synced?: boolean;
}

export interface ChangementSME {
  id: string;
  site: Site | 'TOUS';
  typeRisque: 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE';
  typeChangement: 'PLANIFIE' | 'NON_PLANIFIE';
  intitule: string;
  motif: string;
  natureChangement: 'PROCEDE' | 'EQUIPEMENT' | 'ORGANISATION' | 'REGLEMENTAIRE' | 'AUTRE';
  consequencesPotentielles: string;
  ressourcesNecessaires: string;
  responsabilitesRealloques: string;
  risquesOpportunitesLies?: string;
  communicationChangement?: string;
  dateEvaluation: string;
  dateMiseEnOeuvre: string;
  statut: 'PLANIFIE' | 'EN_COURS' | 'MIS_EN_OEUVRE' | 'ANNULE';
  efficaciteVerifiee: boolean;
  revueResultats?: string;
  planActionId?: string;
  responsable: string;
  createdAt: string;
  synced?: boolean;
}

export interface Fournisseur {
  id: string;
  raisonSociale: string;
  typeRisque: 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE';
  typePrestation: 'FOURNITURE_MATERIEL' | 'SOUS_TRAITANCE_TRAVAUX' | 'SERVICE_EXTERNE' | 'TRANSPORT' | 'AUTRE';
  site: Site | 'TOUS';
  criticite: 'FAIBLE' | 'MOYENNE' | 'CRITIQUE';
  dateEvaluation: string;
  criteresEvaluation: {
    delaiLivraison: number;
    qualitePrestation: number;
    conformiteSecurite: number;
    prixCompetitivite: number;
  };
  scoreGlobal: number;
  statut: 'APPROUVE' | 'APPROUVE_SOUS_CONDITION' | 'REJETE' | 'A_REEVALUER';
  dateProchaineReevaluation: string;
  planActionId?: string;
  responsable: string;
  exigencesEnvCommuniquees?: boolean;
  dateCommunicationExigencesEnv?: string;
  exigencesQualiteCommuniquees?: boolean;        // ISO 9001:2026 §8.4.3 : exigences qualité communiquées au prestataire
  dateCommunicationExigencesQualite?: string;
  createdAt: string;
  synced?: boolean;
}

export interface PermisTravail {
  id: string;
  site: Site;
  typePermis: 'ESPACE_CONFINE' | 'TRAVAIL_CHAUD' | 'CONSIGNATION_ELECTRIQUE' | 'TRAVAIL_HAUTEUR' | 'EXCAVATION' | 'TIR_MINAGE';
  chantier: string;
  descriptionTravaux: string;
  demandeur: string;
  autorisePar: string;
  dateEmission: string;
  dateExpiration: string;
  conditionsVerifiees: {
    atmosphereTestee?: boolean | 'OUI' | 'NON' | 'SANS_OBJET';
    isolationEnergieVerifiee?: boolean | 'OUI' | 'NON' | 'SANS_OBJET';
    surveillanceIncendie?: boolean | 'OUI' | 'NON' | 'SANS_OBJET';
    protectionChute?: boolean | 'OUI' | 'NON' | 'SANS_OBJET';
    perimetreBalise?: boolean | 'OUI' | 'NON' | 'SANS_OBJET';
    [key: string]: boolean | 'OUI' | 'NON' | 'SANS_OBJET' | undefined;
  };
  planSauvetageLie?: string;
  statut: 'EMIS' | 'EN_COURS' | 'CLOTURE' | 'ANNULE' | 'EXPIRE';
  incidentLie?: string;
  responsable: string;
  /** Motif obligatoire lorsque le permis est annulé */
  motifAnnulation?: string;
  /** Clôture : qui et quand (date locale AAAA-MM-JJ) */
  cloturePar?: string;
  clotureLe?: string;
  createdAt: string;
  synced?: boolean;
}

export interface PermisEditLog {
  id: string;
  permisId: string;
  site: string;
  libelle: string;
  modifiedAt: string;
  modifiedBy: string;
  changes: {
    field: string;
    oldVal: string | number;
    newVal: string | number;
  }[];
  synced?: boolean;
}

export interface CommunicationExterne {
  id: string;
  site: Site;
  date: string;
  norme: 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE';
  destinataire: 'DONNEUR_ORDRE' | 'AUTORITE' | 'AUTRE';
  objet: string;
  resume: string;
  decisionConsignee: boolean;
  synced?: boolean;
  createdAt?: string;
}

export type SeuilParametre = 'consommationEau' | 'consommationGasoil' | 'poussieres' | 'dechetsProduits';
export type SeuilNature = 'REGLEMENTAIRE' | 'INTERNE' | 'CLIENT';

export interface SeuilEnv {
  id: string;
  site: Site | 'TOUS';
  parametre: SeuilParametre;
  nomParametre: string;
  seuilMax: number;
  seuilMin?: number;
  unite: string;
  nature: SeuilNature;
  referenceLegale?: string;
  actif: boolean;
  valide?: boolean;
  dateValidation?: string;
  createdAt?: string;
  synced?: boolean;
}

export interface DemandeSuppression {
  id: string;
  collection: string;
  recordId: string;
  libelle: string;
  site: Site | 'TOUS';
  motif: string;
  demandeParNom: string;
  demandeParUid: string;
  dateDemande: string;
  statut: 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE';
  decideParNom?: string;
  dateDecision?: string;
  motifRefus?: string;
  synced?: boolean;
}

export function isSuperAdminUser(user?: UserProfile | null): boolean {
  if (!user) return false;
  return !!(
    (user as any).actualRole === 'SUPER_ADMIN' ||
    (user.role as string) === 'SUPER_ADMIN' ||
    (user as any).email === 'yahyaouzrirou@gmail.com'
  );
}


