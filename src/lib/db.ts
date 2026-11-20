import {
  Site, Sensibilisation, DialogueSecurite, DialogueEditLog, AuditEditLog, RisqueEditLog,
  ObjectifEditLog, ChangementEditLog, FournisseurEditLog, LoiEditLog, ParametreEditLog,
  PermisEditLog, AuditPointage, Evenement, EvenementLog, Avertissement, AvertissementLog,
  AvertissementNotificationMode, StatsHeures, Travailleur, Audit, PlanAction, Anomaly,
  UserProfile, VehicleCheck, EmergencyAlert, EnvMonitoring, LockedMonth, SiteConfig,
  PlannedDay, HierarchyCategory, MessageOfficiel, MessageReponse,
  CommunicationExterne, IsoNorme, IsoClauseScore, IsoScoreResult, DocumentIso,
  RevueDirection, RisqueRegistre, ObjectifCible, ChangementSME, Fournisseur,
  PermisTravail, SatisfactionClientDonneurOrdre, AttachementMensuel, EquipementCritiqueEtalonnage,
  LoiEvaluation, ExerciceUrgence, CoordinationSite, SeuilEnv, DemandeSuppression,
  ExigenceConformite, ContexteEnvironnemental, ConditionEnv, EtapeCycleVieEnv,
  EngagementPolitique
} from '../types';
import { getTodayLocalDateString, getCurrentLocalTimeString, getCurrentLocalDateTimeString } from './dateUtils';
import { ISO_CLAUSES_MAP, getIsoScoreStatus } from '../constants/isoMapping';
import { DOCUMENTS_OBLIGATOIRES, DocumentTemplate } from '../constants/documentsObligatoires';
import { LAWS_DATA, PERIODE_REVUE_LEGALE_MOIS, CATEGORIES_LOIS_SST, CATEGORIES_LOIS_ENV } from '../constants/laws';
import { PERIODE_REVUE_EXIGENCES_MOIS, MIN_TEXTE_EXIGENCE } from '../constants/exigences';
import { PERIODE_REVUE_CONTEXTE_MOIS, MIN_TEXTE_CONTEXTE } from '../constants/contexteEnvironnemental';
import { PERIODE_REVUE_DIRECTION_MOIS, MIN_TEXTE_REVUE, PART_CR_ARCHIVE_SANS_REVUE } from '../constants/revueDirection';
import { DELAI_SUIVI_OBJECTIF_JOURS, MIN_TEXTE_RESSOURCES_OBJECTIF } from '../constants/objectifs';
import { PERIODE_COMPETENCE_EFFICACITE_MOIS, PERIODE_COUVERTURE_SUJETS_73_MOIS, PERIODE_COUVERTURE_SUJETS_ENV_MOIS } from '../constants/sensibilisation';
import { PERIODE_COMMUNICATION_ENV_MOIS, PERIODE_COMMUNICATION_SST_MOIS } from '../constants/communication';
import { PERIODE_REFERENCE_URGENCE_MOIS, PERIODE_REFERENCE_COORDINATION_MOIS } from '../constants/urgence';
import { PERIODE_EVALUATION_CRITIQUE_MOIS } from '../constants/fournisseurs';
import { DEFAULT_SEUILS_ENV, PERIODE_REFERENCE_SURVEILLANCE_ENV_MOIS, PERIODE_REFERENCE_NC_ENV_MOIS } from '../constants/seuilsEnv';
import { ETAPES_CYCLE_DE_VIE } from '../constants/isoData';
import { isPermisConforme } from '../constants/permisConditions';
import { db as firestore, auth } from './firebase';
import { canWriteData, canValidate, isSuperUser, sessionRoleOf, storedRoleFromFonction, READ_ONLY_MESSAGE } from './permissions';
import { collection, doc, setDoc, onSnapshot, updateDoc, deleteDoc, getDoc, query, where } from 'firebase/firestore';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged,
  signOut
} from 'firebase/auth';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

class DB {
  private prefix = 'excellence_v1_';
  private listeners: (() => void)[] = [];
  // >0 : une validation autorisée (Superadmin/Direction) est en cours, les écritures ne sont pas bloquées
  writeBypass = 0;

  /**
   * Exécute une action de validation (validation d'un audit, suppression approuvée…).
   * Réservé au Superadmin et à la Direction ; les autres rôles exécutent l'action avec leurs droits normaux.
   */
  async runValidation<T>(fn: () => Promise<T> | T): Promise<T> {
    const allowed = canValidate(this.getCurrentUser());
    if (allowed) this.writeBypass++;
    try {
      return await fn();
    } finally {
      if (allowed) this.writeBypass--;
    }
  }
  private memoryCache = new Map<string, any[]>();
  private isoScoreCalcCache = new Map<string, { iso45001: IsoScoreResult; iso14001: IsoScoreResult; iso9001: IsoScoreResult }>();

  constructor() {
    this.initMocks();
    this.initAuth();
    this.initNetworkMonitoring();
  }

  private initNetworkMonitoring() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        console.log("=== NETWORK === Retour en ligne détecté ! Lancement de la synchronisation intelligente...");
        this.syncAll();
        window.dispatchEvent(new CustomEvent("network-status", { detail: { online: true } }));
      });
      window.addEventListener('offline', () => {
        console.log("=== NETWORK === Mode hors-ligne détecté.");
        window.dispatchEvent(new CustomEvent("network-status", { detail: { online: false } }));
      });
    }
  }

  private async initAuth() {
    onAuthStateChanged(auth, async (user) => {
      this.notify();
    });
  }

  async login() {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      if (result.user) {
        console.log("Connexion Google réussie");
        await this.syncAndOnboardUser(result.user, result.user.displayName || 'Agent Excellence');
        await this.logAuditEvent('CONNEXION_GOOGLE', result.user.email || 'inconnu');
      }
    } catch (e) {
      console.error("Login failed:", e);
      throw e;
    }
  }

  async logout() {
    const email = auth.currentUser?.email || 'inconnu';
    await this.logAuditEvent('DÉCONNEXION', email);
    await signOut(auth);
  }

  // Mandatory Dynamic Account Sync & Onboard
  async syncAndOnboardUser(firebaseUser: any, name: string, assignedSite: Site = 'SMI') {
    const uid = firebaseUser.uid;
    const email = firebaseUser.email || '';
    
    try {
      // Security Ban Check
      const banId = email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
      const banRef = doc(firestore, 'banned_users', banId);
      const banSnap = await getDoc(banRef);
      if (banSnap.exists()) {
        await auth.signOut();
        throw new Error("Accès refusé. Votre compte a été banni. Raison: " + (banSnap.data().reason || "Non spécifiée"));
      }

      const accountRef = doc(firestore, 'accounts', uid);
      const docSnap = await getDoc(accountRef);
      
      let accountData;
      if (!docSnap.exists()) {
        const isDefaultSuper = email.toLowerCase() === 'yahyaouzrirou@gmail.com';
        accountData = {
          uid,
          email,
          name: isDefaultSuper ? 'Ouzrirou Yahya' : name,
          role: isDefaultSuper ? 'SUPER_ADMIN' : 'HSE_AGENT',
          active: isDefaultSuper ? true : false, // Changed from true to false for enhanced HSE security
          site: isDefaultSuper ? 'TOUS' : assignedSite,
          createdAt: new Date().toISOString()
        };
        await setDoc(accountRef, accountData);
      } else {
        accountData = docSnap.data();
      }
      
      // Update session locally for offline-safe roles caching
      const userProfile: UserProfile = {
        id: uid,
        name: accountData.name,
        role: sessionRoleOf(accountData.role),
        site: accountData.site,
        avatar: '',
      };
      // Keep actual original roles info attached
      (userProfile as any).actualRole = accountData.role;
      (userProfile as any).active = accountData.active;
      (userProfile as any).email = accountData.email;
      
      localStorage.setItem(this.prefix + 'session', JSON.stringify(userProfile));
      this.notify();
      return userProfile;
    } catch (e) {
      console.error('=== DIAGNOSTIC === Erreur de syncAndOnboardUser:', e);
      throw e;
    }
  }

  // Append-only Activity Logger
  async logAuditEvent(action: string, email: string) {
    const user = auth.currentUser;
    if (!user) {
      console.log(`=== DIAGNOSTIC === logAuditEvent - Aucun utilisateur connecté pour enregistrer l'action "${action}"`);
      return;
    }
    
    try {
      let role = 'VISITEUR';
      try {
        console.log(`=== DIAGNOSTIC === logAuditEvent - Tentative de récupération du rôle pour le compte utilisateur`);
        const accountSnap = await getDoc(doc(firestore, 'accounts', user.uid));
        if (accountSnap.exists()) {
          role = accountSnap.data().role;
        }
        console.log(`=== DIAGNOSTIC === logAuditEvent - Rôle récupéré: "${role}"`);
      } catch (err) {
        console.error(`=== DIAGNOSTIC === logAuditEvent - Échec de lecture du compte pour le rôle:`, err);
      }

      // Session tracking
      let localSessionId = sessionStorage.getItem("excellence_sec_session_id");
      if (!localSessionId) {
        localSessionId = crypto.randomUUID();
        sessionStorage.setItem("excellence_sec_session_id", localSessionId);
      }

      // Suspicious activity checks
      let suspiciousAlert: "NONE" | "LOW" | "MEDIUM" | "HIGH" = "NONE";
      let suspicionReason = "";
      
      try {
        const localTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (localTimezone && !localTimezone.includes("Africa") && !localTimezone.includes("Europe")) {
          suspiciousAlert = "LOW";
          suspicionReason = "Fuseau horaire inhabituel : " + localTimezone;
        }
      } catch (err) {}

      // Connection limit logins
      try {
        let loginTimestamps: number[] = [];
        const stored = localStorage.getItem("excellence_sec_logins");
        if (stored) {
          loginTimestamps = JSON.parse(stored);
        }
        const nowMs = Date.now();
        loginTimestamps = loginTimestamps.filter(t => nowMs - t < 5 * 60 * 1000); // 5 min window
        loginTimestamps.push(nowMs);
        localStorage.setItem("excellence_sec_logins", JSON.stringify(loginTimestamps));

        if (action === "CONNEXION" && loginTimestamps.length > 3) {
          suspiciousAlert = "HIGH";
          suspicionReason = "Tentatives de connexions multiples (>3 en 5 min)";
        }
      } catch (err) {}

      // Connection type check (avoid Safari/Firefox crash)
      let effectiveType = "unknown";
      try {
        if (navigator && 'connection' in navigator) {
          effectiveType = (navigator as any).connection?.effectiveType || "unknown";
        }
      } catch (err) {}
      
      const auditLog = {
        id: crypto.randomUUID(),
        userId: user.uid,
        email: email || user.email || '',
        role: role,
        action: action,
        timestamp: new Date().toISOString(),
        site: 'TOUS',
        deviceInfo: navigator.userAgent,
        
        // Enriched info
        screenResolution: `${window.screen.width}x${window.screen.height}`,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "unknown",
        language: navigator.language || "unknown",
        platform: navigator.platform || "unknown",
        cookiesEnabled: navigator.cookieEnabled || false,
        connectionType: effectiveType,
        sessionId: localSessionId,
        suspiciousAlert,
        suspicionReason
      };
      
      console.log(`=== DIAGNOSTIC === logAuditEvent - Tentative de création du document d'audit: auditLogs/${auditLog.id}`);
      await setDoc(doc(firestore, 'auditLogs', auditLog.id), this.clean(auditLog));
      console.log(`=== DIAGNOSTIC === logAuditEvent - Création réussie du document d'audit auditLogs/${auditLog.id}`);
    } catch (e) {
      console.error('=== DIAGNOSTIC === Échec de création d\'audit log:', e);
    }
  }

  private activeSyncUnsubscribes: (() => void)[] = [];

  // Set up realtime sync only when authenticated and authorized
  setupRealtimeSync() {
    const user = auth.currentUser;
    console.log(`=== DIAGNOSTIC === setupRealtimeSync appelé - État utilisateur:`, user ? 'connecté' : 'non connecté');
    if (!user) return;

    // Unsubscribe previous listeners to prevent duplicate or leaking listeners
    if (this.activeSyncUnsubscribes.length > 0) {
      this.activeSyncUnsubscribes.forEach(unsub => {
        try { unsub(); } catch (e) {}
      });
      this.activeSyncUnsubscribes = [];
    }

    // Load active session profile to dynamically capture user's site and role
    const profile = this.getCurrentUser();
    const userSite = profile?.site || 'SMI';
    const userRole = (profile as any)?.actualRole || 'HSE_AGENT';
    const isTous = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';

    console.log(`=== DIAGNOSTIC === setupRealtimeSync - Site utilisateur local: "${userSite}", Rôle: "${userRole}", Accès global (TOUS): ${isTous}`);

    const collections = [
      'anomalies', 'sensibilisations', 'evenements', 'stats_heures', 
      'plan_actions', 'audits', 'avertissements', 'travailleurs', 
      'vehicle_checks', 'locked_months', 'emergency_alerts', 'env_monitoring',
      'audit_schedules', 'dialogues', 'dialogue_edit_logs', 'audit_edit_logs', 'risque_edit_logs', 'objectif_edit_logs', 'changement_edit_logs', 'fournisseur_edit_logs', 'loi_edit_logs', 'parametres_edit_logs', 'iso_scores', 'documents_iso', 'revues_direction', 'registre_risques', 'objectifs_cibles', 'changements_sme', 'satisfaction_clients', 'attachements_mensuels', 'equipements_etalonnage', 'fournisseurs', 'permis_travail', 'permis_edit_logs', 'lois_evaluations', 'exercices_urgence', 'coordinations_site', 'demandes_suppression', 'exigences_conformite', 'contexte_environnemental'
    ];

    if (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN') {
      collections.push('accounts');
    }

    const siteFilteredCollections = [
      'anomalies', 'sensibilisations', 'evenements', 'stats_heures', 
      'plan_actions', 'audits', 'avertissements', 'travailleurs', 
      'vehicle_checks', 'env_monitoring', 'documents_iso', 'revues_direction', 'registre_risques', 'objectifs_cibles', 'changements_sme', 'satisfaction_clients', 'attachements_mensuels', 'equipements_etalonnage', 'fournisseurs', 'permis_travail', 'permis_edit_logs',
      'dialogues', 'dialogue_edit_logs', 'audit_edit_logs', 'risque_edit_logs', 'objectif_edit_logs', 'changement_edit_logs', 'fournisseur_edit_logs', 'loi_edit_logs', 'parametres_edit_logs', 'iso_scores', 'lois_evaluations', 'exercices_urgence', 'coordinations_site', 'demandes_suppression', 'exigences_conformite', 'contexte_environnemental'
    ];


    collections.forEach(col => {
      let isFirstSnapshot = true;
      let ref: any;

      if (siteFilteredCollections.includes(col) && !isTous) {
        console.log(`=== DIAGNOSTIC === setupRealtimeSync - Collection "${col}" filtrée par site: "${userSite}"`);
        ref = query(collection(firestore, col), where("site", "==", userSite));
      } else {
        console.log(`=== DIAGNOSTIC === setupRealtimeSync - Collection "${col}" chargée sans filtre global`);
        ref = collection(firestore, col);
      }

      const unsub = onSnapshot(ref, (snapshot) => {
        if (isFirstSnapshot) {
          console.log(`=== DIAGNOSTIC === setupRealtimeSync - Premier snapshot RÉUSSI pour la collection: "${col}" (nb documents reçus: ${snapshot.size})`);
          isFirstSnapshot = false;
        }
        if (snapshot.metadata.hasPendingWrites) return;

        const serverData = snapshot.docs.map(doc => {
          const d = doc.data();
          return { id: doc.id, ...d, synced: true };
        });

        const localData = this.get<any>(col);
        
        // Build map of pending local items (not yet pushed/synced to server)
        const unsyncedMap = new Map<string, any>();
        localData.forEach(item => {
          if (item && item.synced === false) {
            const key = item.id || item.matricule || `${item.site}_${item.periode}`;
            if (key) {
              unsyncedMap.set(key, item);
            }
          }
        });

        // Merge: take server item unless a local unsynced pending modification exists
        const merged = serverData.map(sItem => {
          const key = sItem.id || sItem.matricule || `${sItem.site}_${sItem.periode}`;
          if (key && unsyncedMap.has(key)) {
            return unsyncedMap.get(key);
          }
          return sItem;
        });

        // Prepend any new unsynced local items that don't exist on server yet
        const serverKeySet = new Set(serverData.map(item => item.id || item.matricule || `${item.site}_${item.periode}`));
        unsyncedMap.forEach((localItem, key) => {
          if (!serverKeySet.has(key)) {
            merged.unshift(localItem);
          }
        });

        this.save(col, merged);
      }, (error) => {
        console.warn(`=== DIAGNOSTIC === setupRealtimeSync - [AVERTISSEMENT FIRESTORE] Collection: "${col}" - Code: "${error.code}" - Message: "${error.message}"`);
        // Fallback gracefully to offline/local data without crashing the applet
      });

      if (typeof unsub === 'function') {
        this.activeSyncUnsubscribes.push(unsub);
      }
    });
  }

  onChange(cb: () => void) {
    this.listeners.push(cb);
    // Renvoie une fonction de désinscription (évite l'accumulation d'écouteurs au démontage d'un composant)
    return () => {
      this.listeners = this.listeners.filter(l => l !== cb);
    };
  }

  private notifyPending = false;
  // Regroupe les notifications rapprochées (ex. ~60 collections Firestore reçues au démarrage) :
  // les écrans ne se redessinent qu'une fois par lot et relisent alors les données à jour.
  private notify() {
    if (this.notifyPending) return;
    this.notifyPending = true;
    setTimeout(() => {
      this.notifyPending = false;
      this.listeners.forEach(cb => {
        try {
          cb();
        } catch (e) {
          console.error("Error in mock DB change listener callback:", e);
        }
      });
    }, 40);
  }

  private initMocks() {
    // Migration to replace old "Accès principal Imiter 1 (puit I)" label with "Accès principal et cage"
    const storedConfigs = localStorage.getItem(this.prefix + 'site_configs');
    if (storedConfigs && storedConfigs.includes('Accès principal Imiter 1 (puit I)')) {
      try {
        const parsed = JSON.parse(storedConfigs);
        const migrated = parsed.map((c: any) => {
          if (c.site === 'SMI') {
            c.checklist = c.checklist.map((item: any) => {
              if (item.label === 'Accès principal Imiter 1 (puit I)') {
                item.label = 'Accès principal et cage';
              }
              return item;
            });
          }
          return c;
        });
        localStorage.setItem(this.prefix + 'site_configs', JSON.stringify(migrated));
      } catch (e) {
        console.error('Migration error:', e);
      }
    }

    if (!localStorage.getItem(this.prefix + 'emergency_alerts')) {
      this.save('emergency_alerts', []);
      localStorage.setItem(this.prefix + 'alerts_seed_purged', '1');
    } else if (!localStorage.getItem(this.prefix + 'alerts_seed_purged')) {
      // Retire l'alerte de démonstration des anciennes versions, uniquement si elle n'a pas été modifiée
      const kept = this.get<EmergencyAlert>('emergency_alerts').filter(a => !(a.id === '1' && a.message.startsWith('Alerte : Maintenance préventive Galerie Nord')));
      this.save('emergency_alerts', kept);
      localStorage.setItem(this.prefix + 'alerts_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'travailleurs')) {
      this.save('travailleurs', []);
    }

    if (!localStorage.getItem(this.prefix + 'stats_heures')) {
      this.save('stats_heures', []);
      localStorage.setItem(this.prefix + 'stats_heures_seed_purged', '1');
    } else if (!localStorage.getItem(this.prefix + 'stats_heures_seed_purged')) {
      // Retire les heures d'initialisation fictives des anciennes versions, uniquement si elles n'ont pas été modifiées
      const demoHeures: Record<string, number[]> = {
        'SMI_Init': [21500, 450000, 320000], 'OUMEJRANE_Init': [18000, 450000, 320000], 'OUANSIMI_Init': [12000, 450000, 320000],
        'KOUDIA_Init': [11000, 450000, 320000], 'BOU-AZZER_Init': [15500, 450000, 320000],
      };
      const kept = this.get<StatsHeures>('stats_heures').filter(s => !(demoHeures[s.id] && demoHeures[s.id].includes(s.heures) && !s.joursPerdus));
      this.save('stats_heures', kept);
      localStorage.setItem(this.prefix + 'stats_heures_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'audits')) {
      this.save('audits', []);
      localStorage.setItem(this.prefix + 'audit_seed_purged', '1');
    } else if (!localStorage.getItem(this.prefix + 'audit_seed_purged')) {
      // Retire l'audit d'exemple des anciennes versions, uniquement s'il n'a jamais été modifié (aucune entrée de journal)
      const sampleId = 'audit-smi-17juillet2025';
      const touched = (this.get<any>('audit_edit_logs') || []).some((l: any) => l.auditId === sampleId);
      if (!touched) {
        this.save('audits', this.get<Audit>('audits').filter(a => !(a.id === sampleId && a.score === 83 && a.auditeur === 'Ouzrirou Yahya')));
      }
      localStorage.setItem(this.prefix + 'audit_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'site_configs')) {
      const initialConfigs: SiteConfig[] = [
        {
          site: 'SMI',
          secteurs: ['IMITER 1', 'IMITER 2', 'IMITER EST'],
          checklist: [
            { id: 'smi-1', category: 'Aérage & Environnement', label: 'Accès principal et cage', conformeDefault: 'Sain et fonctionnel', ecartDefault: "5 Fuites d'eau comprimée" },
            { id: 'smi-2', category: 'Aérage & Environnement', label: 'Ventilateur (Chantier aéré)', conformeDefault: 'Chantier aéré convenablement', ecartDefault: 'Ventilateur non fonctionnel ou débit insuffisant' },
            { id: 'smi-3', category: 'Aérage & Environnement', label: 'Vent-tube (Chantier aéré)', conformeDefault: 'Vent-tube bien raccordé', ecartDefault: 'Vent-tube déchiré ou mal positionné' },
            { id: 'smi-4', category: 'Aérage & Environnement', label: 'Lutte contre la poussière (arrosage)', conformeDefault: 'Galerie arrosée et absence de poussière', ecartDefault: 'Arrosage insuffisant, poussière en suspension' },
            { id: 'smi-5', category: 'Génie Minier & Soutènement', label: 'Chute de blocs (Purge)', conformeDefault: 'Purge suffisante effectuée', ecartDefault: 'Présence de blocs instables (Purge à refaire)' },
            { id: 'smi-6', category: 'Génie Minier & Soutènement', label: 'Carré four (Boulonné)', conformeDefault: 'Boulonné', ecartDefault: 'Boulonnage à planifier' },
            { id: 'smi-7', category: 'Matériels & Équipements de Sécurité', label: 'Équipements de protection individuelle (Lampes, Bottes, Masques, Gants, Casques)', conformeDefault: 'Remplis et conformes sans fissure', ecartDefault: "Manque d'EPI ou EPI endommagés" },
            { id: 'smi-8', category: 'Matériels & Équipements de Sécurité', label: 'Bec à purger', conformeDefault: 'En bon état', ecartDefault: 'Bec à purger endommagé ou manquant' },
            { id: 'smi-9', category: 'Matériels & Équipements de Sécurité', label: 'Pince à purger', conformeDefault: 'Bonne hauteur', ecartDefault: 'Pince à purger non conforme' },
            { id: 'smi-10', category: 'Matériels & Équipements de Sécurité', label: 'État des flexibles', conformeDefault: 'Flexibles en bon état', ecartDefault: 'Flexibles présentant des hernies ou usés' },
            { id: 'smi-11', category: 'Matériels & Équipements de Sécurité', label: "Conduites en P.E.H.D", conformeDefault: 'En bon état', ecartDefault: 'Conduites fuyardes ou mal suspendues' },
            { id: 'smi-12', category: 'Matériels & Équipements de Sécurité', label: "Manchons des conduites d'air comprimés", conformeDefault: "Sécurisés par colliers d'arrimage", ecartDefault: "Manque de colliers de sécurité d'arrimage" },
            { id: 'smi-13', category: 'Matériels & Équipements de Sécurité', label: 'État du perforateur', conformeDefault: 'Bon fonctionnement', ecartDefault: "Fuite d'huile ou dysfonctionnement" },
            { id: 'smi-14', category: 'Matériels & Équipements de Sécurité', label: 'Porteanole et flexible antistatique', conformeDefault: 'En bon état', ecartDefault: 'Dysfonctionnement ou flexible non antistatique' },
            { id: 'smi-15', category: 'Risques Généraux', label: 'Risques liés au glissement', conformeDefault: 'Maîtrisé', ecartDefault: 'Sol glissant ou présence de boue' },
            { id: 'smi-16', category: 'Risques Généraux', label: "Risques liés à l'inondation", conformeDefault: 'Sec', ecartDefault: 'Fuites recette Puit I / Accumulation d\'eau' },
            { id: 'smi-17', category: 'Risques Généraux', label: "Risques liés à l'électrisation", conformeDefault: 'Aucun câble dénudé', ecartDefault: 'Câble électrique endommagé ou non suspendu' }
          ],
          checklistQualite: [
            { id: 'smi-q1', category: 'Maîtrise des Processus', label: 'Respect des modes opératoires de production', conformeDefault: 'Procédure suivie et disponible au poste', ecartDefault: 'Mode opératoire absent ou non respecté' },
            { id: 'smi-q2', category: 'Maîtrise des Processus', label: 'Traçabilité des contrôles qualité', conformeDefault: 'Enregistrements de contrôle disponibles et à jour', ecartDefault: 'Absence ou incomplétude des enregistrements' },
            { id: 'smi-q3', category: 'Maîtrise Documentaire', label: 'Version des documents utilisés au poste', conformeDefault: 'Documents en vigueur, version à jour', ecartDefault: 'Document périmé ou version obsolète en usage' },
            { id: 'smi-q4', category: 'Non-conformités', label: 'Traitement des anomalies qualité signalées', conformeDefault: 'Anomalies traitées et clôturées dans les délais', ecartDefault: 'Anomalies en attente ou sans action corrective' },
            { id: 'smi-q5', category: 'Équipements de Mesure', label: 'Étalonnage des équipements de contrôle', conformeDefault: 'Étalonnage à jour, certificat disponible', ecartDefault: 'Étalonnage dépassé ou certificat absent' }
          ],
          checklistEnvironnement: [
            { id: 'smi-e1', category: 'Gestion des Déchets', label: 'Tri et stockage des déchets dangereux', conformeDefault: 'Tri conforme, zone de stockage sécurisée', ecartDefault: 'Mélange de déchets ou stockage non conforme' },
            { id: 'smi-e2', category: 'Gestion des Déchets', label: 'Gestion des huiles usagées', conformeDefault: 'Récupération et traçabilité conformes', ecartDefault: 'Rejet non maîtrisé ou traçabilité absente' },
            { id: 'smi-e3', category: 'Aspects Environnementaux', label: 'Vérification des bacs de rétention sous groupes et compresseurs', conformeDefault: 'Bacs en place, propres et sans fuite d\'huile', ecartDefault: 'Bac de rétention absent ou présence d\'huile non nettoyée' },
            { id: 'smi-e4', category: 'Conformité Réglementaire', label: 'Respect des autorisations environnementales', conformeDefault: 'Autorisations en cours de validité', ecartDefault: 'Autorisation expirée ou non détenue' },
            { id: 'smi-e5', category: 'Situations d\'urgence', label: 'Dispositifs de rétention et confinement', conformeDefault: 'Dispositifs en place et fonctionnels', ecartDefault: 'Absence ou dégradation des dispositifs de rétention' }
          ]
        },
        {
          site: 'OUMEJRANE',
          secteurs: ['ZONE A', 'ZONE B', 'RAMPE SUD'],
          checklist: [
            { id: 'oumj-1', category: 'Aérage & Environnement', label: 'Ventilation secondaire', conformeDefault: "Débit d'air conforme", ecartDefault: 'Ventilateur arrêté ou gaine décrochée' },
            { id: 'oumj-2', category: 'Génie Minier & Soutènement', label: 'Tenue des terrains', conformeDefault: 'Soutènement par boulonnage résine conforme', ecartDefault: 'Boulons non conformes ou plaques desserrées' },
            { id: 'oumj-3', category: 'Risques Généraux', label: 'Poches de Gaz toxiques (CO/NO2)', conformeDefault: 'Teneur en gaz inférieure aux VLEP', ecartDefault: 'Présence de gaz CO/NO2 détectée' }
          ],
          checklistQualite: [
            { id: 'oumj-q1', category: 'Maîtrise des Processus', label: 'Respect des gabarits de foration et schémas de tir', conformeDefault: 'Schéma de tir respecté, maille conforme', ecartDefault: 'Déviation de foration ou non-respect de la maille' },
            { id: 'oumj-q2', category: 'Maîtrise des Processus', label: 'Respect du plan d\'avancement et du linéaire foré', conformeDefault: 'Avancement conforme au planning contractuel', ecartDefault: 'Retard d\'avancement non justifié ou non signalé' },
            { id: 'oumj-q3', category: 'Maîtrise Documentaire', label: 'Fiches de suivi des engins et rapports de quart', conformeDefault: 'Rapports complétés et archivés', ecartDefault: 'Rapport de quart incomplet ou manquant' },
            { id: 'oumj-q4', category: 'Non-conformités', label: 'Gestion des réclamations du donneur d\'ordre (Managem)', conformeDefault: 'Actions correctives déployées sous 48h', ecartDefault: 'Non-conformité récurrente sans traitement' },
            { id: 'oumj-q5', category: 'Équipements de Mesure', label: 'Vérification métrologique des instruments de mesure du chantier', conformeDefault: 'Instruments de mesure étalonnés, vignette à jour', ecartDefault: 'Instrument de mesure sans étalonnage valide' }
          ],
          checklistEnvironnement: [
            { id: 'oumj-e1', category: 'Gestion des Déchets', label: 'Collecte sélective des filtres et huiles usées', conformeDefault: 'Bacs étanches identifiés et protégés', ecartDefault: 'Filtres usagés abandonnés au sol' },
            { id: 'oumj-e2', category: 'Aspects Environnementaux', label: 'Abattement des poussières sur pistes et convoyeurs', conformeDefault: 'Arrosage effectif et brumisateurs actifs', ecartDefault: 'Émission dense de poussières non maîtrisée' },
            { id: 'oumj-e3', category: 'Gestion de l\'Eau', label: 'Pompage des venues d\'eau vers le point de collecte donneur d\'ordre', conformeDefault: 'Pompes de galerie en service, refoulement raccordé au réseau du donneur d\'ordre sans fuite.', ecartDefault: 'Fuite sur tuyauterie de refoulement en galerie ; intervention d\'étanchéité demandée.' },
            { id: 'oumj-e4', category: 'Conformité Réglementaire', label: 'Registre des transferts de déchets dangereux', conformeDefault: 'Bordereaux BSD signés et disponibles', ecartDefault: 'Absence de bordereau de transfert' },
            { id: 'oumj-e5', category: 'Situations d\'urgence', label: 'Kits anti-pollution sur engins et cuves gasoil', conformeDefault: 'Kits complets (boudins, buvards) accessibles', ecartDefault: 'Kit anti-pollution manquant ou incomplet' }
          ]
        },
        {
          site: 'KOUDIA',
          secteurs: ['SECTEUR NORD', 'SECTEUR SUD'],
          checklist: [
            { id: 'koud-1', category: 'Soutènement', label: 'État du soutènement actif', conformeDefault: 'Soutènement adéquat', ecartDefault: 'À renforcer immédiatement' },
            { id: 'koud-2', category: 'Risques Généraux', label: 'État de la piste', conformeDefault: 'Piste sèche et sécurisée', ecartDefault: "Risque de glissement de terrain ou d'éboulement" }
          ],
          checklistQualite: [
            { id: 'koud-q1', category: 'Maîtrise des Processus', label: 'Conformité de l\'échantillonnage géologique', conformeDefault: 'Échantillonnage selon protocole géologique', ecartDefault: 'Échantillon non représentatif ou mal étiqueté' },
            { id: 'koud-q2', category: 'Maîtrise des Processus', label: 'Contrôle du profil des galeries et sur-cassures', conformeDefault: 'Profil conforme au plan d\'exécution', ecartDefault: 'Sur-cassure excessive générant dilution stérile' },
            { id: 'koud-q3', category: 'Maîtrise Documentaire', label: 'Affichage des consignes opérationnelles au front', conformeDefault: 'Consignes de tir et purge visibles et lisibles', ecartDefault: 'Absence d\'affichage des consignes au front' },
            { id: 'koud-q4', category: 'Non-conformités', label: 'Traçabilité des non-conformités d\'abattage', conformeDefault: 'Fiches d\'incident qualité renseignées', ecartDefault: 'Non-conformité passée sous silence' },
            { id: 'koud-q5', category: 'Équipements de Mesure', label: 'Contrôle des topographies et lasers de guidage', conformeDefault: 'Guidage laser calibré et vérifié', ecartDefault: 'Dérive topographique non corrigée' }
          ],
          checklistEnvironnement: [
            { id: 'koud-e1', category: 'Gestion des Déchets', label: 'Gestion des ferrailles et résidus miniers', conformeDefault: 'Ferrailles regroupées sur aire étanche dédiée', ecartDefault: 'Ferrailles dispersées dans les zones de roulage' },
            { id: 'koud-e2', category: 'Aspects Environnementaux', label: 'Contrôle des émissions sonores et vibrations', conformeDefault: 'Vibrations dans les tolérances du cahier des charges', ecartDefault: 'Vibrations excessives signalées' },
            { id: 'koud-e3', category: 'Gestion de l\'Eau', label: 'Séparateur d\'hydrocarbures station de lavage engins', conformeDefault: 'Bac débourbeur/séparateur vidé et fonctionnel', ecartDefault: 'Surcharge du séparateur ou fuite d\'hydrocarbures' },
            { id: 'koud-e4', category: 'Conformité Réglementaire', label: 'Surveillance de la qualité des sols périphériques', conformeDefault: 'Analyses annuelles conformes', ecartDefault: 'Absence de surveillance ou contamination' },
            { id: 'koud-e5', category: 'Situations d\'urgence', label: 'Bacs de rétention stockage lubrifiants atelier', conformeDefault: 'Capacité de rétention égale à 100% du volume', ecartDefault: 'Fûts stockés sans bac de rétention' }
          ]
        },
        {
          site: 'OUANSIMI',
          secteurs: ['RECETTE I', 'RECETTE II'],
          checklist: [
            { id: 'ouan-1', category: 'Soutènement', label: 'Soutènement mécanique', conformeDefault: 'Soutènement en règle', ecartDefault: 'Soutènement à réviser' },
            { id: 'ouan-2', category: 'Atmosphère', label: 'Gaz toxiques', conformeDefault: 'Sain', ecartDefault: 'Taux élevé de gaz' }
          ],
          checklistQualite: [
            { id: 'ouan-q1', category: 'Maîtrise des Processus', label: 'Respect des gabarits de foration et schémas de tir', conformeDefault: 'Schéma de tir respecté, maille conforme', ecartDefault: 'Déviation de foration ou non-respect de la maille' },
            { id: 'ouan-q2', category: 'Maîtrise des Processus', label: 'Respect du plan d\'avancement mensuel (mètres linéaires)', conformeDefault: 'Avancement conforme ou supérieur à l\'objectif contractuel', ecartDefault: 'Écart d\'avancement non justifié' },
            { id: 'ouan-q3', category: 'Maîtrise Documentaire', label: 'Rapports de quart et fiches d\'avancement journalier', conformeDefault: 'Rapports complétés, signés et archivés', ecartDefault: 'Rapport de quart incomplet ou manquant' },
            { id: 'ouan-q4', category: 'Non-conformités', label: 'Suivi des réserves et réclamations du donneur d\'ordre (Managem)', conformeDefault: 'Plan d\'action donneur d\'ordre tenu à 100%', ecartDefault: 'Retard sur les actions correctives demandées par le client' },
            { id: 'ouan-q5', category: 'Équipements de Mesure', label: 'Étalonnage des instruments de topographie (avancement)', conformeDefault: 'Certificats d\'étalonnage topo à jour', ecartDefault: 'Instrument de mesure topo non étalonné' }
          ],
          checklistEnvironnement: [
            { id: 'ouan-e1', category: 'Gestion des Déchets', label: 'Gestion des déblais et des boues de forage', conformeDefault: 'Déblais et boues de forage maintenus dans la zone prévue', ecartDefault: 'Déblais ou boues de forage répandus hors de la zone prévue' },
            { id: 'ouan-e2', category: 'Aspects Environnementaux', label: 'Gestion des poussières de foration et de marinage', conformeDefault: 'Pulvérisation d\'eau active à la foration et au chargement', ecartDefault: 'Poussières non abattues à la foration ou au chargement' },
            { id: 'ouan-e3', category: 'Gestion de l\'Eau', label: 'Contrôle visuel du pompage et absence de fuite', conformeDefault: 'Pompes de galerie en service, absence de fuite sur les raccords et tuyaux', ecartDefault: 'Fuite ou désamorçage de pompe en galerie' },
            { id: 'ouan-e4', category: 'Conformité Réglementaire', label: 'Plan de gestion environnementale du site (PGE)', conformeDefault: 'Actions PGE déployées et suivies', ecartDefault: 'Échéances PGE non respectées' },
            { id: 'ouan-e5', category: 'Situations d\'urgence', label: 'Vannes d\'isolement du réseau d\'eaux pluviales', conformeDefault: 'Vannes fonctionnelles et testées trimestriellement', ecartDefault: 'Vanne bloquée ou impraticable' }
          ]
        },
        {
          site: 'BOU-AZZER',
          secteurs: ['COBALT NORD', 'FILON 7', 'FILON 12'],
          checklist: [
            { id: 'bou-1', category: 'Aérage & Environnement', label: 'Mesure du Radon', conformeDefault: 'Inférieur aux seuils', ecartDefault: 'Taux critique de radon détecté' },
            { id: 'bou-2', category: 'Matériels & Équipements de Sécurité', label: 'Chariot élévateur de mine', conformeDefault: 'VGP à jour', ecartDefault: 'VGP dépassée' }
          ],
          checklistQualite: [
            { id: 'bou-q1', category: 'Maîtrise des Processus', label: 'Respect des gabarits de foration en zones Cobalt (Filons 7/12)', conformeDefault: 'Foration conforme au plan de tir, gabarit respecté', ecartDefault: 'Déviation de foration hors tolérance' },
            { id: 'bou-q2', category: 'Maîtrise des Processus', label: 'Respect du plan d\'avancement contractuel', conformeDefault: 'Mètres linéaires conformes à l\'objectif du mois', ecartDefault: 'Retard d\'avancement significatif non expliqué' },
            { id: 'bou-q3', category: 'Maîtrise Documentaire', label: 'Traçabilité des rapports de foration et journal de tir', conformeDefault: 'Journal de tir tenu à jour, numéros de tir tracés', ecartDefault: 'Rupture de traçabilité sur un tir réalisé' },
            { id: 'bou-q4', category: 'Non-conformités', label: 'Analyse causale des écarts d\'avancement vs planning', conformeDefault: 'Bilan mensuel d\'avancement validé par la direction', ecartDefault: 'Écart d\'avancement inexpliqué non analysé' },
            { id: 'bou-q5', category: 'Équipements de Mesure', label: 'Contrôle des instruments topographiques et de nivellement', conformeDefault: 'Étalonnages et vérifications périodiques à jour', ecartDefault: 'Instrument topo sans certificat de vérification' }
          ],
          checklistEnvironnement: [
            { id: 'bou-e1', category: 'Gestion des Déchets', label: 'Stockage sécurisé des résidus arséniés', conformeDefault: 'Cellules de confinement étanches et inspectées', ecartDefault: 'Fissure ou anomalie sur cellule de stockage' },
            { id: 'bou-e2', category: 'Aspects Environnementaux', label: 'Vérification des bacs de rétention sous groupes et compresseurs', conformeDefault: 'Bacs de rétention en place, étanches et entretenus', ecartDefault: 'Absence de bac ou présence d\'hydrocarbures non confinés' },
            { id: 'bou-e3', category: 'Gestion de l\'Eau', label: 'Pompage des venues d\'eau en galerie', conformeDefault: 'Pompage actif vers le point de collecte donneur d\'ordre', ecartDefault: 'Accumulation d\'eau ou fuite sur tuyauterie de refoulement' },
            { id: 'bou-e4', category: 'Conformité Réglementaire', label: 'Évacuation des déblais selon consignes du donneur d\'ordre', conformeDefault: 'Déblais transportés et déversés sur la zone désignée par le donneur d\'ordre', ecartDefault: 'Dépôt de déblais hors de la zone convenue' },
            { id: 'bou-e5', category: 'Situations d\'urgence', label: 'Plan d\'intervention d\'urgence pollution accidentelle', conformeDefault: 'Exercice annuel réalisé, moyens prêts', ecartDefault: 'Absence d\'exercice ou matériel d\'urgence absent' }
          ]
        }
      ];
      this.save('site_configs', initialConfigs);
    }

    if (!localStorage.getItem(this.prefix + 'hierarchy_categories')) {
      const defaultCategories: HierarchyCategory[] = [];
      const sites: Site[] = ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'];

      // SMI Default Hierarchy
      const smiCats: { id: string; name: string; parentId: string | null }[] = [
        { id: 'smi_resp_chantier', name: 'Responsable de chantier', parentId: null },
        { id: 'smi_sec_chantier', name: 'Secrétaire de chantier', parentId: 'smi_resp_chantier' },
        { id: 'smi_mag_chantier', name: 'Magasinier de chantier', parentId: 'smi_resp_chantier' },
        
        { id: 'smi_sect_imiter_1', name: 'Responsable secteur imiter 1', parentId: 'smi_resp_chantier' },
        { id: 'smi_sect_imiter_2', name: 'Responsable secteur imiter 2', parentId: 'smi_resp_chantier' },
        { id: 'smi_sect_imiter_est', name: 'Responsable secteur imiter est', parentId: 'smi_resp_chantier' },
        
        { id: 'smi_chefs', name: 'Chefs de poste', parentId: 'smi_resp_chantier' },
        
        { id: 'smi_mineurs', name: 'Mineurs', parentId: 'smi_chefs' },
        { id: 'smi_aides_mineurs', name: 'Aides mineurs', parentId: 'smi_chefs' },
        { id: 'smi_cond_engins', name: "Conducteurs d'engins", parentId: 'smi_chefs' },
        
        { id: 'smi_mecaniciens', name: 'Mécaniciens', parentId: 'smi_chefs' },
        { id: 'smi_chaudronniers', name: 'Chaudronniers', parentId: 'smi_chefs' },
        { id: 'smi_electriciens', name: 'Électriciens', parentId: 'smi_chefs' },
        { id: 'smi_ouvriers', name: 'Ouvriers', parentId: 'smi_chefs' },
      ];
      smiCats.forEach(c => defaultCategories.push({ ...c, site: 'SMI' }));

      // Other sites default hierarchies
      sites.filter(s => s !== 'SMI').forEach(site => {
        const idPrefix = site.toLowerCase() + '_';
        const siteCats: { id: string; name: string; parentId: string | null }[] = [
          { id: idPrefix + 'resp_chantier', name: 'Responsable de chantier', parentId: null },
          { id: idPrefix + 'sec_chantier', name: 'Secrétaire de chantier', parentId: idPrefix + 'resp_chantier' },
          { id: idPrefix + 'mag_chantier', name: 'Magasiniers', parentId: idPrefix + 'resp_chantier' },
          { id: idPrefix + 'chefs', name: 'Chefs de poste', parentId: idPrefix + 'resp_chantier' },
          { id: idPrefix + 'mineurs', name: 'Mineurs', parentId: idPrefix + 'chefs' },
          { id: idPrefix + 'aides_mineurs', name: 'Aides mineurs', parentId: idPrefix + 'chefs' },
          { id: idPrefix + 'cond_engins', name: "Conducteurs d'engins", parentId: idPrefix + 'chefs' },
          { id: idPrefix + 'ouvriers', name: 'Ouvriers', parentId: idPrefix + 'chefs' },
        ];
        siteCats.forEach(c => defaultCategories.push({ ...c, site }));
      });

      this.save('hierarchy_categories', defaultCategories);
    }

    if (!localStorage.getItem(this.prefix + 'changements_sme')) {
      this.save('changements_sme', []);
    } else if (!localStorage.getItem(this.prefix + 'changements_sme_seed_purged')) {
      // Retire les 4 changements de démonstration des anciennes versions, uniquement s'ils n'ont pas été modifiés
      const demoResponsables: Record<string, string> = {
        'chg-1': 'Yahya O.',
        'chg-2': 'Sara B.',
        'chg-3': 'Ahmed E.',
        'chg-4': 'Sara B.',
      };
      const kept = this.get<ChangementSME>('changements_sme').filter(c => !(demoResponsables[c.id] && c.responsable === demoResponsables[c.id]));
      this.save('changements_sme', kept);
      localStorage.setItem(this.prefix + 'changements_sme_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'equipements_etalonnage')) {
      this.save('equipements_etalonnage', []);
      localStorage.setItem(this.prefix + 'equipements_seed_purged', '1');
    } else if (!localStorage.getItem(this.prefix + 'equipements_seed_purged')) {
      // Retire les équipements de démonstration des anciennes versions, uniquement s'ils n'ont pas été modifiés
      const demo: Record<string, string> = { 'eq-1': 'Détecteur 4-Gaz Portatif MSA ALTAIR 4XR (CO/NO2/O2/H2S)', 'eq-2': 'Anémomètre à hélice Schiltknecht MiniAir20 (Aérage fond)', 'eq-3': 'Détecteur 4-Gaz Portatif Dräger X-am 5000', 'eq-5': 'Sonomètre Intégrateur Cirrus Optimus Red (Bruit galeries/ateliers)' };
      const kept = this.get<any>('equipements_etalonnage').filter((q: any) => !(q.id in demo && q.nom === demo[q.id]));
      this.save('equipements_etalonnage', kept);
      localStorage.setItem(this.prefix + 'equipements_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'permis_travail')) {
      this.save('permis_travail', []);
      localStorage.setItem(this.prefix + 'permis_seed_purged', '1');
    } else if (!localStorage.getItem(this.prefix + 'permis_seed_purged')) {
      // Retire les 5 permis de démonstration des anciennes versions, uniquement s'ils n'ont pas été modifiés
      const demo: Record<string, { chantier: string; autorisePar: string }> = {
        'ptw-1': { chantier: "1328 AC - Front d'avancement", autorisePar: 'Directeur HSE Ouzrirou Yahya' },
        'ptw-2': { chantier: "Recette Puit I - Cheminée d'exhaure", autorisePar: 'Responsable SMI' },
        'ptw-3': { chantier: 'Rampe Sud - Trémie 200', autorisePar: 'Chef Secteur Oumejrane' },
        'ptw-4': { chantier: 'Niveau 300 - Sous-station électrique', autorisePar: 'Directeur Technique Koudia' },
        'ptw-5': { chantier: "Imiter Est - Cheminée d'aérage secondaire", autorisePar: 'Expert HSE Yahya O.' },
      };
      const kept = this.get<PermisTravail>('permis_travail').filter(p => {
        const d = demo[p.id];
        return !(d && p.chantier === d.chantier && p.autorisePar === d.autorisePar);
      });
      this.save('permis_travail', kept);
      localStorage.setItem(this.prefix + 'permis_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'fournisseurs')) {
      this.save('fournisseurs', []);
    } else if (!localStorage.getItem(this.prefix + 'fournisseurs_seed_purged')) {
      // Retire les 4 fournisseurs de démonstration des anciennes versions, uniquement s'ils n'ont pas été modifiés
      const demo: Record<string, { raisonSociale: string; responsable: string }> = {
        'f-1': { raisonSociale: 'ATLAS FORAGE & DRILLING SARL', responsable: 'Yahya O.' },
        'f-2': { raisonSociale: 'MAGHREB EXPLOSIFS & MINAGE (CADEX)', responsable: 'Yahya O.' },
        'f-3': { raisonSociale: 'TRANS-MINES SUD TRANSPORT', responsable: 'Ahmed E.' },
        'f-4': { raisonSociale: 'ECO-DEPUR HYDRO MAROC', responsable: 'Sara B.' },
      };
      const kept = this.get<Fournisseur>('fournisseurs').filter(f => {
        const d = demo[f.id];
        return !(d && f.raisonSociale === d.raisonSociale && f.responsable === d.responsable);
      });
      this.save('fournisseurs', kept);
      localStorage.setItem(this.prefix + 'fournisseurs_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'attachements_mensuels')) {
      this.save('attachements_mensuels', []);
    }

    if (!localStorage.getItem(this.prefix + 'satisfaction_clients')) {
      this.save('satisfaction_clients', []);
      localStorage.setItem(this.prefix + 'satisfaction_seed_purged', '1');
    } else if (!localStorage.getItem(this.prefix + 'satisfaction_seed_purged')) {
      // Retire les 3 enregistrements de démonstration des anciennes versions, uniquement s'ils n'ont pas été modifiés
      const demo: Record<string, { client: string; taux: number }> = { 'sat-1': { client: 'GROUPE MANAGEM — Direction Exploitation SMI', taux: 95 }, 'sat-2': { client: 'GROUPE MANAGEM — Direction Exploitation Koudia Aïcha', taux: 90 }, 'sat-3': { client: 'GROUPE MANAGEM — Direction Exploitation Oumejrane', taux: 93 } };
      const kept = this.get<SatisfactionClientDonneurOrdre>('satisfaction_clients').filter(s => {
        const d = demo[s.id];
        return !(d && s.client === d.client && s.tauxSatisfaction === d.taux);
      });
      this.save('satisfaction_clients', kept);
      localStorage.setItem(this.prefix + 'satisfaction_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'env_monitoring')) {
      this.save('env_monitoring', []);
      localStorage.setItem(this.prefix + 'env_monitoring_seed_purged', '1');
    } else if (!localStorage.getItem(this.prefix + 'env_monitoring_seed_purged')) {
      // Retire les 6 mesures de démonstration des anciennes versions, uniquement si elles n'ont pas été modifiées
      const demo: Record<string, number> = { 'env-1': 1420, 'env-2': 1380, 'env-3': 950, 'env-4': 780, 'env-5': 640, 'env-6': 1100 };
      const kept = this.get<EnvMonitoring>('env_monitoring').filter(m => !(m.id in demo && m.consommationEau === demo[m.id]));
      this.save('env_monitoring', kept);
      localStorage.setItem(this.prefix + 'env_monitoring_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'seuils_env')) {
      const initialSeuils: SeuilEnv[] = DEFAULT_SEUILS_ENV;
      this.save('seuils_env', initialSeuils);
    }

    if (!localStorage.getItem(this.prefix + 'documents_iso')) {
      this.save('documents_iso', []);
      localStorage.setItem(this.prefix + 'documents_iso_seed_purged', '1');
    } else if (!localStorage.getItem(this.prefix + 'documents_iso_seed_purged')) {
      // Retire les enregistrements de démonstration des anciennes versions, uniquement si leur identifiant et leur libellé d'origine sont inchangés
      const demo: Record<string, string> = {"doc-iso-politique": "Politique Globale QHSE HydroMines (ISO 45001, 14001, 9001)", "doc-iso-pui": "Plan d'Urgence Minier & Procédures d'Évacuation Fond (PUI)", "doc-iso-purge": "Procédure Opérationnelle de Purge et Soutènement des Terrains (POP-FOND-01)", "doc-iso-boutefeu": "Protocole de Sécurité Boutefeu & Tirs de Mines (POP-TIR-02)", "doc-iso-aerage": "Procédure d'Aérage Secondaire et Détection 4-Gaz Fond (POP-AER-03)", "doc-iso-registre-legal": "Registre d'Évaluation de la Conformité Réglementaire SST & Arrêté Minier", "doc-iso-environnement": "Procédure opérationnelle : gestion des eaux en galerie et prévention des pollutions", "doc-iso-methode-risques": "Méthode et critères d'évaluation des risques S&ST"};
      const kept = this.get<any>('documents_iso').filter((x: any) => !(demo[x.id] !== undefined && x.titre === demo[x.id] && !(x.fichierUrl)));
      this.save('documents_iso', kept);
      localStorage.setItem(this.prefix + 'documents_iso_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'registre_risques')) {
      this.save('registre_risques', []);
    } else if (!localStorage.getItem(this.prefix + 'registre_risques_seed_purged')) {
      // Retire les 4 risques de démonstration des anciennes versions, uniquement s'ils n'ont pas été modifiés
      const demoResponsables: Record<string, string> = {
        'r-1': 'Superviseur Fond SMI',
        'r-2': 'Ingénieur Aérage Oumejrane',
        'r-3': 'Chef Parc Engins Bou-Azzer',
        'r-4': 'Responsable Environnement Groupe',
      };
      const kept = this.get<RisqueRegistre>('registre_risques').filter(r => !(demoResponsables[r.id] && r.responsable === demoResponsables[r.id]));
      this.save('registre_risques', kept);
      localStorage.setItem(this.prefix + 'registre_risques_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'revues_direction')) {
      this.save('revues_direction', []);
      localStorage.setItem(this.prefix + 'revues_direction_seed_purged', '1');
    } else if (!localStorage.getItem(this.prefix + 'revues_direction_seed_purged')) {
      // Retire les enregistrements de démonstration des anciennes versions, uniquement si leur identifiant et leur libellé d'origine sont inchangés
      const demo: Record<string, string> = {"revue-direction-2026-s1": "Directeur Général HydroMines"};
      const kept = this.get<any>('revues_direction').filter((x: any) => !(demo[x.id] !== undefined && x.responsable === demo[x.id] && !(x.fichierCompteRenduUrl)));
      this.save('revues_direction', kept);
      localStorage.setItem(this.prefix + 'revues_direction_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'sensibilisations')) {
      this.save('sensibilisations', []);
      localStorage.setItem(this.prefix + 'sensibilisations_seed_purged', '1');
    } else if (!localStorage.getItem(this.prefix + 'sensibilisations_seed_purged')) {
      // Retire les enregistrements de démonstration des anciennes versions, uniquement si leur identifiant et leur libellé d'origine sont inchangés
      const demo: Record<string, string> = {"sensi-1": "Gestion des parois et purge (Puits/Galeries)", "sensi-2": "Risques Gaz : CO, NO2 et ventilation au fond", "sensi-3": "Manipulation des explosifs et tirs de mine", "sensi-4": "Circulation des engins et priorité piéton fond", "sensi-5": "Soutènement des galeries et pose de grillage"};
      const kept = this.get<any>('sensibilisations').filter((x: any) => !(demo[x.id] !== undefined && x.theme === demo[x.id]));
      this.save('sensibilisations', kept);
      localStorage.setItem(this.prefix + 'sensibilisations_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'dialogues')) {
      this.save('dialogues', []);
      localStorage.setItem(this.prefix + 'dialogues_seed_purged', '1');
    } else if (!localStorage.getItem(this.prefix + 'dialogues_seed_purged')) {
      // Retire les enregistrements de démonstration des anciennes versions, uniquement si leur identifiant et leur libellé d'origine sont inchangés
      const demo: Record<string, string> = {"dial-1": "Purge manuelle et ergonomie des pinces à purger", "dial-2": "Qualité de l'aérage et visibilité au croisement de roulage", "dial-3": "Contrôle des câbles de suspension et signalisation cage"};
      const kept = this.get<any>('dialogues').filter((x: any) => !(demo[x.id] !== undefined && x.theme === demo[x.id]));
      this.save('dialogues', kept);
      localStorage.setItem(this.prefix + 'dialogues_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'anomalies')) {
      this.save('anomalies', []);
      localStorage.setItem(this.prefix + 'anomalies_seed_purged', '1');
    } else if (!localStorage.getItem(this.prefix + 'anomalies_seed_purged')) {
      // Retire les enregistrements de démonstration des anciennes versions, uniquement si leur identifiant et leur libellé d'origine sont inchangés
      const demo: Record<string, string> = {"anom-1": "Équipe Maintenance SMI", "anom-2": "Chef de Porion & Géotechnicien", "anom-3": "Responsable Sécurité Surface"};
      const kept = this.get<any>('anomalies').filter((x: any) => !(demo[x.id] !== undefined && x.responsable === demo[x.id]));
      this.save('anomalies', kept);
      localStorage.setItem(this.prefix + 'anomalies_seed_purged', '1');
    }

    if (!localStorage.getItem(this.prefix + 'evenements')) {
      this.save('evenements', []);
      localStorage.setItem(this.prefix + 'evenements_seed_purged', '1');
    } else if (!localStorage.getItem(this.prefix + 'evenements_seed_purged')) {
      // Retire les enregistrements de démonstration des anciennes versions, uniquement si leur identifiant et leur libellé d'origine sont inchangés
      const demo: Record<string, string> = {"ev-1": "EL HADDAD"};
      const kept = this.get<any>('evenements').filter((x: any) => !(demo[x.id] !== undefined && x.nom === demo[x.id]));
      this.save('evenements', kept);
      localStorage.setItem(this.prefix + 'evenements_seed_purged', '1');
    }

    // Mise à jour ou complétion des audits internes pour inclure des audits récents 2026
    const currentAudits = this.get<Audit>('audits');
    const has2026Audits = currentAudits.some(a => a.date && a.date.startsWith('2026'));
    if (!has2026Audits) {
      const audits2026: Audit[] = [
        {
          id: 'audit-smi-juin2026',
          site: 'SMI',
          date: '2026-06-22T08:30',
          auditeur: 'Ouzrirou Yahya (Expert HSE Senior)',
          secteur: 'IMITER 1 - Fond',
          chantier: 'Chantier Fond 1350',
          personnesRencontrees: 'Équipe de foration et boutefeu (Mr. Bentaher et Mr. Ait Ali)',
          objetVisite: 'Audit de conformité intégrée ISO 45001 / ISO 14001 : soutènement, aérage et purge',
          typeTravaux: 'Foration & Préparation de tir',
          portee: 'MULTIPLE',
          score: 91,
          synced: true,
          sections: [
            {
              title: 'Aérage & Atmosphère Fond',
              items: [
                { label: 'Ventilateur secondaire opérationnel', conforme: true, commentaire: 'Débit mesuré à 12 m3/s conforme au barème' },
                { label: 'Vent-tube continu jusqu\'au front (< 15m)', conforme: true, commentaire: 'Distance front-manche = 11m, conforme' },
                { label: 'Détecteurs 4-gaz personnels en dotation active', conforme: true, commentaire: 'Détecteurs étalonnés, alarmes vérifiées' },
                { label: 'Arrosage continu du chantier', conforme: true, commentaire: 'Poussière abattue efficacement à la lance' }
              ]
            },
            {
              title: 'Génie Minier & Soutènement des Terrains',
              items: [
                { label: 'Purge soignée préalable du toit et parements', conforme: true, commentaire: 'Purge validée à la pince, sonorité pleine' },
                { label: 'Boulonnage Split Set conforme au plan géotechnique', conforme: true, commentaire: 'Maillage 1m x 1m avec grillage serré' },
                { label: 'Contrôle des parements et absence de surplombs', conforme: true, commentaire: 'Profil de galerie régulier' }
              ]
            },
            {
              title: 'Gestion Environnementale & Produits Dangereux',
              items: [
                { label: 'Rétention étanche des huiles de perforation', conforme: true, commentaire: 'Bac de rétention en place sous les fûts' },
                { label: 'Tri des emballages et déchets miniers', conforme: true, commentaire: 'Conteneurs identifiés et tri respecté' }
              ]
            }
          ]
        },
        {
          id: 'audit-oumejrane-juin2026',
          site: 'OUMEJRANE',
          date: '2026-06-24T09:00',
          auditeur: 'Ouzrirou Yahya (Expert HSE Senior)',
          secteur: 'Extraction Fond Cuivre',
          chantier: 'Niveau -320 Galerie Sud',
          personnesRencontrees: 'Mineurs d\'abattage et porion de quart',
          objetVisite: 'Contrôle des rituels sécurité, gestion de la coactivité piétons/engins et permis de travail',
          typeTravaux: 'Marinage & Soutènement',
          portee: 'SECURITE',
          score: 88,
          synced: true,
          sections: [
            {
              title: 'Circulation & Maîtrise des Énergies',
              items: [
                { label: 'Éclairage et signalisation rétro-réfléchissante', conforme: true, commentaire: 'Carrefours balisés' },
                { label: 'Niches de refuge propres et dégagées', conforme: true, commentaire: 'Refuges opérationnels' },
                { label: 'Extincteurs révisés et plombés sur engins', conforme: true, commentaire: 'Extincteurs 9kg poudre ABC conformes' }
              ]
            },
            {
              title: 'Dispositifs de Sécurité Individuelle & Rituels',
              items: [
                { label: 'Port intégral des EPI de fond homologués', conforme: true, commentaire: 'Casques, lampes LED cap, gants, bottes S5' },
                { label: 'Pratique effective des rituels TBT en Darija', conforme: true, commentaire: 'Sensibilisation matinale tracée et comprise' }
              ]
            }
          ]
        }
      ];
      this.save('audits', [...audits2026, ...currentAudits]);
    }
  }

  public save<T>(key: string, data: T[]) {
    this.memoryCache.set(key, data);
    this.isoScoreCalcCache.clear();
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(data));
    } catch (e) {
      console.warn(`[DB] Error writing to localStorage key ${key}:`, e);
    }
    this.notify();
  }

  private get<T>(key: string): T[] {
    if (this.memoryCache.has(key)) {
      return this.memoryCache.get(key) as T[];
    }
    const data = localStorage.getItem(this.prefix + key);
    if (!data) {
      this.memoryCache.set(key, []);
      return [];
    }
    try {
      const parsed = JSON.parse(data);
      const result = Array.isArray(parsed) ? parsed : [];
      this.memoryCache.set(key, result);
      return result;
    } catch (e) {
      console.warn(`[DB] Error parsing localStorage key ${key}:`, e);
      this.memoryCache.set(key, []);
      return [];
    }
  }

  private clean(obj: any): any {
    if (obj === null || typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) return obj.map(v => this.clean(v));
    return Object.fromEntries(
      Object.entries(obj)
        .filter(([_, v]) => v !== undefined)
        .map(([k, v]) => [k, this.clean(v)])
    );
  }

  private async pushToFirebase(col: string, data: any): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.log(`=== DIAGNOSTIC === Hors-ligne : Enregistré localement mais en attente de synchronisation pour ${col}`);
      return false;
    }
    const id = data.id || data.matricule || `${data.site}_${data.periode}`;
    const cleanData = this.clean({ ...data, synced: true });
    try {
      await setDoc(doc(firestore, col, id), cleanData);
      return true;
    } catch (e) {
      console.warn(`=== DIAGNOSTIC === Échec de l'envoi pour ${col}, fallback local`, e);
      return false;
    }
  }

  // Session / User Profile (Dynamic)
  getCurrentUser(): UserProfile {
    const data = localStorage.getItem(this.prefix + 'session');
    if (data) {
      try {
        const u = JSON.parse(data);
        return u;
      } catch (e) {
        console.error("Session parse error:", e);
      }
    }
    return null as any;
  }

  setCurrentUser(user: UserProfile) {
    localStorage.setItem(this.prefix + 'session', JSON.stringify(user));
    this.pushToFirebase('users', user);
  }

  // Anomalies
  getAnomalies() { return this.get<Anomaly>('anomalies'); }
  async addAnomaly(a: Anomaly) {
    const data = this.getAnomalies();
    const withSync = { ...a, synced: false };
    this.save('anomalies', [withSync, ...data]);
    const success = await this.pushToFirebase('anomalies', a);
    if (success) {
      const updated = this.getAnomalies().map(item => item.id === a.id ? { ...item, synced: true } : item);
      this.save('anomalies', updated);
    }
  }
  async updateAnomaly(id: string, updates: Partial<Anomaly>) {
    const data = this.getAnomalies();
    const idx = data.findIndex(i => i.id === id);
    if (idx > -1) {
      const updated = { ...data[idx], ...updates, synced: false };
      data[idx] = updated;
      this.save('anomalies', data);

      // Si le statut de l'anomalie change, synchroniser également l'action CAPA liée si existante
      if (updates.statut || (updates as any).commentaireResolution !== undefined) {
        const manualActions = this.get<PlanAction>('plan_actions');
        const mIdx = manualActions.findIndex(p => p.originId === id || p.id === id || p.id === `capa-${id}`);
        if (mIdx > -1) {
          const statutFinal = updates.statut || updated.statut;
          const capaStatus = statutFinal === 'RESOLU' ? 'TERMINE' : (statutFinal === 'EN COURS' ? 'EN COURS' : 'A FAIRE');
          manualActions[mIdx].statut = capaStatus;
          if (capaStatus === 'TERMINE') {
            // Clôture tracée : date locale, commentaire et auteur repris de la résolution de l'anomalie
            manualActions[mIdx].clotureDate = (updates as any).dateResolution || (data[idx] as any).dateResolution || manualActions[mIdx].clotureDate || getTodayLocalDateString();
            const comm = (updates as any).commentaireResolution || (data[idx] as any).commentaireResolution;
            if (comm) (manualActions[mIdx] as any).commentaireCloture = comm;
            const par = (updates as any).resoluPar || (data[idx] as any).resoluPar;
            if (par) (manualActions[mIdx] as any).cloturePar = par;
          } else if ((manualActions[mIdx] as any).clotureDate) {
            // Réouverture : on retire seulement la date de clôture
            (manualActions[mIdx] as any).clotureDate = "";
          }
          // Marqué « non synchronisé » tant que le serveur n'a pas confirmé : le moteur de synchro le renverra si on est hors ligne
          (manualActions[mIdx] as any).synced = false;
          this.save('plan_actions', manualActions);
          const planId = manualActions[mIdx].id;
          this.pushToFirebase('plan_actions', manualActions[mIdx]).then((ok) => {
            if (ok) {
              const latest = this.get<PlanAction>('plan_actions').map(p => p.id === planId ? { ...p, synced: true } : p);
              this.save('plan_actions', latest);
            }
          }).catch(() => {});
        }
      }

      // Hors ligne : la modification reste en local (synced = false) et sera envoyée par le moteur de synchronisation.
      // Sans cette garde, updateDoc reste en attente indéfiniment et bloque l'appelant.
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;

      try {
        const cleanUpdates = this.clean(updates);
        await updateDoc(doc(firestore, 'anomalies', id), cleanUpdates);
        const dataLatest = this.getAnomalies();
        const latestIdx = dataLatest.findIndex(i => i.id === id);
        if (latestIdx > -1) {
          dataLatest[latestIdx].synced = true;
          this.save('anomalies', dataLatest);
        }
      } catch (e) {
        console.warn(`=== DIAGNOSTIC === Échec de updateAnomaly pour ${id}, fallback local`, e);
      }
    }
  }

  async deleteAnomaly(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer anomalies/${id}`);
      return false;
    }
    try {
      await deleteDoc(doc(firestore, 'anomalies', id));
      const data = this.getAnomalies().filter(a => a.id !== id);
      this.save('anomalies', data);

      // Supprimer également l'action CAPA associée si présente
      const manualActions = this.get<PlanAction>('plan_actions').filter(p => p.originId !== id && p.id !== id && p.id !== `capa-${id}`);
      this.save('plan_actions', manualActions);
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour anomalies/${id}:`, e);
      return false;
    }
  }

  // Hierarchy Categories
  getHierarchyCategories() { return this.get<HierarchyCategory>('hierarchy_categories'); }
  async updateHierarchyCategory(id: string, updates: Partial<HierarchyCategory>) {
    const data = this.getHierarchyCategories();
    const idx = data.findIndex(i => i.id === id);
    if (idx > -1) {
      data[idx] = { ...data[idx], ...updates };
      this.save('hierarchy_categories', data);
      try {
        const cleanUpdates = this.clean(updates);
        await updateDoc(doc(firestore, 'hierarchy_categories', id), cleanUpdates);
      } catch (e) {
        console.warn(`=== DIAGNOSTIC === Échec de updateHierarchyCategory pour ${id}`, e);
      }
    }
  }

  // Travailleurs
  getTravailleurs() { return this.get<Travailleur>('travailleurs'); }
  async addTravailleur(t: Travailleur) {
    const data = this.getTravailleurs();
    const withSync = { ...t, synced: false };
    this.save('travailleurs', [...data, withSync]);
    const success = await this.pushToFirebase('travailleurs', t);
    if (success) {
      const updated = this.getTravailleurs().map(item => item.id === t.id ? { ...item, synced: true } : item);
      this.save('travailleurs', updated);
    }
  }
  // Mise à jour locale d'abord, puis envoi en arrière-plan (document complet fusionné :
  // fonctionne même si le document n'est pas encore sur le serveur, ne bloque jamais hors ligne).
  async updateTravailleur(id: string, updates: Partial<Travailleur>) {
    const data = this.getTravailleurs();
    const idx = data.findIndex(i => i.id === id);
    if (idx === -1) return;
    const merged: Travailleur = { ...data[idx], ...updates, synced: false };
    data[idx] = merged;
    this.save('travailleurs', data);
    await this.pushWorkerLatest(id);
  }
  private async pushWorkerLatest(id: string) {
    const latest = this.getTravailleurs().find(i => i.id === id);
    if (!latest) return;
    try {
      const ok = await this.pushToFirebase('travailleurs', latest);
      if (ok) {
        const d2 = this.getTravailleurs();
        const i2 = d2.findIndex(i => i.id === id);
        if (i2 > -1) { d2[i2] = { ...d2[i2], synced: true }; this.save('travailleurs', d2); }
      }
    } catch (e) {
      console.warn(`Échec de synchronisation travailleurs/${id}, conservé localement`, e);
    }
  }
  // Ajustement manuel de points : lit toujours la dernière version du travailleur.
  async addWorkerPointage(id: string, entry: { date: string; point: number; rating: string; explanation: string; auditeur: string }) {
    const data = this.getTravailleurs();
    const idx = data.findIndex(i => i.id === id);
    if (idx === -1) return false;
    const w = data[idx];
    data[idx] = {
      ...w,
      points: (w.points || 0) + entry.point,
      pointsExplanations: [...(w.pointsExplanations || []), entry],
      synced: false
    };
    this.save('travailleurs', data);
    await this.pushWorkerLatest(id);
    return true;
  }
  async removeTravailleur(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer travailleurs/${id}`);
      return false;
    }
    try {
      await deleteDoc(doc(firestore, 'travailleurs', id));
      const data = this.getTravailleurs();
      this.save('travailleurs', data.filter(w => w.id !== id));
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour travailleurs/${id}:`, e);
      return false;
    }
  }

  // Vehicle Checks (VGP)
  getVehicleChecks() { return this.get<VehicleCheck>('vehicle_checks'); }
  // Prochaine référence d'anomalie : ANO-<chantier>-<année>-NNN (même convention que le registre des anomalies)
  getNextAnomalyRef(site: string): string {
    const year = new Date().getFullYear();
    const prefix = `ANO-${site}-${year}-`;
    let max = 0;
    this.getAnomalies().forEach(a => {
      if (typeof a.ref === 'string' && a.ref.startsWith(prefix)) {
        const num = parseInt(a.ref.slice(prefix.length), 10);
        if (!isNaN(num) && num > max) max = num;
      }
    });
    return `${prefix}${String(max + 1).padStart(3, '0')}`;
  }

  // Enregistre un contrôle VGP. L'enregistrement local (contrôle + anomalie éventuelle) est fait immédiatement ;
  // l'envoi serveur se poursuit en arrière-plan (`done`) et ne bloque jamais l'interface.
  // Si au moins un point est non conforme, `defect` (zone, responsable, délai) est obligatoire : aucune valeur inventée.
  addVehicleCheck(
    v: VehicleCheck,
    defect?: { zone: string; responsable: string; delai: string }
  ): { anomaly?: Anomaly; done: Promise<void> } {
    const existing = this.getVehicleChecks();
    if (existing.some(x => x.id === v.id)) return { done: Promise.resolve() }; // idempotent (double envoi)

    const nonConformities = (v.items || []).filter(i => !i.conforme);
    if (nonConformities.length > 0 && (!defect || !defect.zone || !defect.responsable || !defect.delai)) {
      throw new Error('VGP non conforme : zone, responsable et délai sont obligatoires');
    }

    let anomaly: Anomaly | undefined;
    if (nonConformities.length > 0 && defect) {
      const labels = nonConformities.map(i => i.label).join(', ');
      anomaly = {
        id: crypto.randomUUID(),
        ref: this.getNextAnomalyRef(v.site),
        site: v.site,
        date: v.date,
        heure: getCurrentLocalTimeString(),
        description: `Défaut VGP détecté sur ${v.vehiculeId} : ${labels}`,
        zone: defect.zone,
        categorie: 'Engins',
        criticite: 'Haute',
        responsable: defect.responsable,
        actionCorrective: `Réparation et contre-visite VGP de ${v.vehiculeId} : ${labels}`,
        delai: defect.delai,
        statut: 'A FAIRE',
        detecteur: v.inspecteur,
        vgpCheckId: v.id,
        synced: false
      };
    }

    const check: VehicleCheck = { ...v, synced: false };
    if (anomaly) check.anomalyId = anomaly.id;
    this.save('vehicle_checks', [check, ...existing]);
    if (anomaly) this.save('anomalies', [anomaly, ...this.getAnomalies()]);

    const done = (async () => {
      const okCheck = await this.pushToFirebase('vehicle_checks', check);
      if (okCheck) {
        this.save('vehicle_checks', this.getVehicleChecks().map(item => item.id === check.id ? { ...item, synced: true } : item));
      }
      if (anomaly) {
        const okAno = await this.pushToFirebase('anomalies', anomaly);
        if (okAno) {
          this.save('anomalies', this.getAnomalies().map(item => item.id === anomaly!.id ? { ...item, synced: true } : item));
        }
      }
    })();
    return { anomaly, done };
  }

  // Suppression d'un contrôle VGP (admin). L'anomalie liée est supprimée seulement si elle est encore « A FAIRE ».
  async removeVehicleCheck(id: string): Promise<{ ok: boolean; offline?: boolean; anomalyDeleted?: boolean; anomalyKept?: boolean }> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer vehicle_checks/${id}`);
      return { ok: false, offline: true };
    }
    const check = this.getVehicleChecks().find(c => c.id === id);
    if (!check) return { ok: false };
    try {
      await deleteDoc(doc(firestore, 'vehicle_checks', id));
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour vehicle_checks/${id}:`, e);
      return { ok: false };
    }
    this.save('vehicle_checks', this.getVehicleChecks().filter(c => c.id !== id));

    let anomalyDeleted = false;
    let anomalyKept = false;
    if (check.anomalyId) {
      const ano = this.getAnomalies().find(a => a.id === check.anomalyId);
      if (ano) {
        if (ano.statut === 'A FAIRE') {
          anomalyDeleted = await this.deleteAnomaly(ano.id);
          anomalyKept = !anomalyDeleted;
        } else {
          anomalyKept = true;
        }
      }
    }
    return { ok: true, anomalyDeleted, anomalyKept };
  }

  // Emergency Alerts
  getEmergencyAlerts() { return this.get<EmergencyAlert>('emergency_alerts'); }
  async addEmergencyAlert(a: EmergencyAlert) {
    const data = this.getEmergencyAlerts();
    const withSync = { ...a, synced: false };
    this.save('emergency_alerts', [withSync, ...data]);
    const success = await this.pushToFirebase('emergency_alerts', a);
    if (success) {
      const updated = this.getEmergencyAlerts().map(item => item.id === a.id ? { ...item, synced: true } : item);
      this.save('emergency_alerts', updated);
    }
  }

  // Crée ou met à jour une alerte par identifiant (évite les doublons quand un accident est ré-enregistré)
  async upsertEmergencyAlert(a: EmergencyAlert) {
    const data = this.getEmergencyAlerts();
    const withSync = { ...a, synced: false };
    const exists = data.some(x => x.id === a.id);
    this.save('emergency_alerts', exists ? data.map(x => x.id === a.id ? withSync : x) : [withSync, ...data]);
    const success = await this.pushToFirebase('emergency_alerts', a);
    if (success) {
      const updated = this.getEmergencyAlerts().map(item => item.id === a.id ? { ...item, synced: true } : item);
      this.save('emergency_alerts', updated);
    }
  }

  // Environmental Monitoring
  getEnvMonitoring() { return this.get<EnvMonitoring>('env_monitoring'); }
  async addEnvMonitoring(m: EnvMonitoring) {
    const evalResult = this.getEnvMonitoringEvaluation(m);
    const validated: EnvMonitoring = { ...m, conforme: evalResult.conforme };
    const data = this.getEnvMonitoring();
    const withSync = { ...validated, synced: false };
    this.save('env_monitoring', [withSync, ...data]);
    const success = await this.pushToFirebase('env_monitoring', validated);
    if (success) {
      const updated = this.getEnvMonitoring().map(item => item.id === validated.id ? { ...item, synced: true } : item);
      this.save('env_monitoring', updated);
    }
  }

  // Environmental Thresholds (Seuils environnementaux ISO 14001:2026)
  getSeuilsEnv(): SeuilEnv[] {
    const list = this.get<SeuilEnv>('seuils_env');
    if (!list || list.length === 0) {
      return DEFAULT_SEUILS_ENV;
    }
    return list;
  }

  async addSeuilEnv(seuil: SeuilEnv) {
    const data = this.getSeuilsEnv();
    const withSync = { ...seuil, synced: false };
    this.save('seuils_env', [withSync, ...data]);
    const success = await this.pushToFirebase('seuils_env', seuil);
    if (success) {
      const updated = this.getSeuilsEnv().map(item => item.id === seuil.id ? { ...item, synced: true } : item);
      this.save('seuils_env', updated);
    }
  }

  async updateSeuilEnv(seuil: SeuilEnv) {
    const data = this.getSeuilsEnv();
    const updated = data.map(item => item.id === seuil.id ? { ...seuil, synced: false } : item);
    this.save('seuils_env', updated);
    const success = await this.pushToFirebase('seuils_env', seuil);
    if (success) {
      const syncedList = this.getSeuilsEnv().map(item => item.id === seuil.id ? { ...item, synced: true } : item);
      this.save('seuils_env', syncedList);
    }
  }

  async deleteSeuilEnv(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer seuils_env/${id}`);
      return false;
    }
    try {
      await deleteDoc(doc(firestore, 'seuils_env', id));
      const data = this.getSeuilsEnv();
      const filtered = data.filter(item => item.id !== id);
      this.save('seuils_env', filtered);
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour seuils_env/${id}:`, e);
      return false;
    }
  }

  getEnvMonitoringEvaluation(record: EnvMonitoring): { conforme?: boolean; depassements: string[]; evaluable: boolean } {
    const seuils = this.getSeuilsEnv().filter(s => s.actif && s.valide === true && (s.site === 'TOUS' || s.site === record.site));
    const depassements: string[] = [];
    let hasApplicableThreshold = false;

    for (const s of seuils) {
      if (s.parametre === 'poussieres') {
        if (record.poussieres !== undefined) {
          hasApplicableThreshold = true;
          if (record.poussieres > s.seuilMax) {
            depassements.push(`Poussières TSP (${record.poussieres} ${s.unite}) > seuil max (${s.seuilMax} ${s.unite})`);
          }
        }
      } else if (s.parametre === 'consommationEau') {
        if (record.consommationEau !== undefined) {
          hasApplicableThreshold = true;
          if (record.consommationEau > s.seuilMax) {
            depassements.push(`Eau (${record.consommationEau} ${s.unite}) > seuil max (${s.seuilMax} ${s.unite})`);
          }
        }
      } else if (s.parametre === 'consommationGasoil') {
        if (record.consommationGasoil !== undefined) {
          hasApplicableThreshold = true;
          if (record.consommationGasoil > s.seuilMax) {
            depassements.push(`Gasoil (${record.consommationGasoil} ${s.unite}) > seuil max (${s.seuilMax} ${s.unite})`);
          }
        }
      } else if (s.parametre === 'dechetsProduits') {
        if (record.dechetsProduits !== undefined) {
          hasApplicableThreshold = true;
          if (s.seuilMin !== undefined && record.dechetsProduits < s.seuilMin) {
            depassements.push(`Déchets triés (${record.dechetsProduits}%) < seuil min (${s.seuilMin}%)`);
          } else if (s.seuilMax !== undefined && s.unite !== '%' && record.dechetsProduits > s.seuilMax) {
            depassements.push(`Déchets (${record.dechetsProduits} ${s.unite}) > seuil max (${s.seuilMax} ${s.unite})`);
          }
        }
      }
    }

    if (depassements.length > 0) {
      return { conforme: false, depassements, evaluable: true };
    }

    if (!hasApplicableThreshold) {
      return { depassements: [], evaluable: false };
    }

    return { conforme: true, depassements: [], evaluable: true };
  }

  isEnvMonitoringConforme(record: EnvMonitoring): boolean {
    const evalRes = this.getEnvMonitoringEvaluation(record);
    return evalRes.conforme === true;
  }

  // Sensibilisations (TBT / Dialogues de sécurité)
  getSensibilisations() { return this.get<Sensibilisation>('sensibilisations'); }

  /** Séances réellement réalisées (statut FAIT ; un statut absent = séance historique considérée réalisée). */
  getSensibilisationsRealisees(): Sensibilisation[] {
    return this.getSensibilisations().filter(s => !s.statut || s.statut === 'FAIT');
  }

  /**
   * Dialogues de sécurité consolidés pour le moteur ISO : séances réalisées de la collection `sensibilisations`
   * (norme concernée ou MULTIPLE) + anciens enregistrements de la collection `dialogues`.
   */
  getDialoguesConsolides(normes: Array<'SECURITE' | 'QUALITE' | 'ENVIRONNEMENT'> = ['SECURITE']): DialogueSecurite[] {
    const legacy = this.getDialogues();
    const fromSensibs: DialogueSecurite[] = this.getSensibilisationsRealisees()
      .filter(s => {
        const n = s.norme || 'SECURITE';
        return n === 'MULTIPLE' || (normes as string[]).includes(n);
      })
      .map(s => ({
        id: s.id,
        site: s.site,
        date: (s.date || '').slice(0, 10),
        animateur: s.animateur || '',
        secteur: s.secteur,
        theme: s.theme,
        commentairesSalaries: s.commentairesSalaries,
        actionsRetenues: s.actionsRetenues,
        participantsCount: Number(s.presents) || 0,
        dureeMinutes: Number(s.duree) || 0,
        statut: 'FAIT' as const,
        sujetConsultation: s.sujetConsultation,
      }));
    const legacyIds = new Set(legacy.map(d => d.id));
    return [...legacy, ...fromSensibs.filter(d => !legacyIds.has(d.id))];
  }

  async addSensibilisation(s: Sensibilisation) {
    const realisee = !s.statut || s.statut === 'FAIT';
    const validated: Sensibilisation = {
      ...s,
      presents: realisee ? Math.max(1, Number(s.presents) || 1) : Math.max(0, Number(s.presents) || 0),
      duree: Math.max(5, Number(s.duree) || 5),
      createdAt: s.createdAt || getCurrentLocalDateTimeString()
    };
    const data = this.getSensibilisations();
    const withSync = { ...validated, synced: false };
    // Enregistrement local immédiat (synchrone) ; l'envoi serveur se fait ensuite sans bloquer l'interface
    this.save('sensibilisations', [...data, withSync]);
    const success = await this.pushToFirebase('sensibilisations', validated);
    if (success) {
      const updated = this.getSensibilisations().map(item => item.id === validated.id ? { ...item, synced: true } : item);
      this.save('sensibilisations', updated);
    }
  }

  async updateSensibilisation(id: string, updates: Partial<Sensibilisation>) {
    const data = this.getSensibilisations();
    const idx = data.findIndex(i => i.id === id);
    if (idx === -1) return;
    const merged = { ...data[idx], ...updates, synced: false } as Sensibilisation;
    if (!merged.statut || merged.statut === 'FAIT') {
      merged.presents = Math.max(1, Number(merged.presents) || 1);
    }
    data[idx] = merged;
    // Enregistrement local immédiat (synchrone) ; l'envoi serveur ne bloque jamais l'interface (hors ligne compris)
    this.save('sensibilisations', data);
    const ok = await this.pushToFirebase('sensibilisations', merged);
    if (ok) {
      const latest = this.getSensibilisations().map(i => i.id === id ? { ...i, synced: true } : i);
      this.save('sensibilisations', latest);
    }
  }

  async deleteSensibilisation(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer sensibilisations/${id}`);
      return false;
    }
    try {
      await deleteDoc(doc(firestore, 'sensibilisations', id));
      const data = this.getSensibilisations().filter(s => s.id !== id);
      this.save('sensibilisations', data);
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour sensibilisations/${id}:`, e);
      return false;
    }
  }

  getDialogueEditLogs() {
    return this.get<DialogueEditLog>('dialogue_edit_logs');
  }
  /** Journal en ajout seul : enregistrement local immédiat, envoi serveur en arrière-plan (jamais bloquant). */
  async addDialogueEditLog(log: DialogueEditLog) {
    const entry: DialogueEditLog = { ...log, synced: false };
    const data = this.getDialogueEditLogs();
    this.save('dialogue_edit_logs', [entry, ...data]);
    const ok = await this.pushToFirebase('dialogue_edit_logs', entry);
    if (ok) {
      const latest = this.getDialogueEditLogs().map(l => l.id === entry.id ? { ...l, synced: true } : l);
      this.save('dialogue_edit_logs', latest);
    }
  }

  // Événements
  getEvenements() { return this.get<Evenement>('evenements'); }
  async addEvenement(e: Evenement) {
    const validated: Evenement = {
      ...e,
      joursPerdus: e.type === 'ACCIDENT' && e.estLTA ? Math.max(1, Number(e.joursPerdus) || 1) : (e.type === 'ACCIDENT' && !e.estLTA ? 0 : Math.max(0, Number(e.joursPerdus) || 0))
    };
    const data = this.getEvenements();
    const withSync = { ...validated, synced: false };
    this.save('evenements', [withSync, ...data]);
    const success = await this.pushToFirebase('evenements', validated);
    if (success) {
      const updated = this.getEvenements().map(item => item.id === validated.id ? { ...item, synced: true } : item);
      this.save('evenements', updated);
    }
  }
  async updateEvenement(id: string, updates: Partial<Evenement>) {
    const data = this.getEvenements();
    const index = data.findIndex(i => i.id === id);
    if (index > -1) {
      const oldVal = data[index];
      const user = this.getCurrentUser();

      // Vide = chaîne vide, null ou undefined : un champ optionnel qui reste vide n'est pas une modification
      const norm = (v: any) => (v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)) ? '' : JSON.stringify(v);
      const planSummary = (p: any) => p ? [p.description, p.responsable, p.delai, p.statut].filter(Boolean).join(' | ') : '';

      const changes: { field: string; oldValue: any; newValue: any }[] = Object.keys(updates).filter(key => {
        if (key === 'history' || key === 'synced' || key === 'statut' || key === 'planAction' || key === 'createdAt' || key === 'id') return false;
        return norm((oldVal as any)[key]) !== norm((updates as any)[key]);
      }).map(key => ({
        field: key,
        oldValue: (oldVal as any)[key],
        newValue: (updates as any)[key]
      }));
      // Le statut et le plan d'actions sont aussi tracés dans l'historique
      if ('statut' in updates && updates.statut !== oldVal.statut) {
        changes.push({ field: 'statut', oldValue: oldVal.statut, newValue: updates.statut });
      }
      if ('planAction' in updates && planSummary(oldVal.planAction) !== planSummary(updates.planAction)) {
        changes.push({ field: 'planAction', oldValue: planSummary(oldVal.planAction), newValue: planSummary(updates.planAction) });
      }

      const updated: Evenement = { ...oldVal, ...updates, synced: false };

      // Cohérence des jours perdus (même règle qu'à la création) : un accident avec arrêt compte au moins 1 jour
      if ('type' in updates || 'estLTA' in updates || 'joursPerdus' in updates) {
        if (updated.type === 'ACCIDENT') {
          updated.joursPerdus = updated.estLTA ? Math.max(1, Number(updated.joursPerdus) || 1) : 0;
        }
      }

      if (changes.length > 0) {
        const log: EvenementLog = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          userId: user?.id || 'inconnu',
          userName: user?.name || 'Utilisateur inconnu',
          changes
        };
        updated.history = [log, ...(updated.history || [])];
      }

      data[index] = updated;
      this.save('evenements', data);

      // Hors ligne : la modification reste en local (synced = false) et sera envoyée par le moteur de synchronisation.
      // Sans cette garde, updateDoc reste en attente indéfiniment et bloque l'appelant.
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;

      try {
        const cleanUpdated = this.clean(updated);
        await updateDoc(doc(firestore, 'evenements', id), cleanUpdated as any);
        const dataLatest = this.getEvenements();
        const latestIdx = dataLatest.findIndex(i => i.id === id);
        if (latestIdx > -1) {
          dataLatest[latestIdx].synced = true;
          this.save('evenements', dataLatest);
        }
      } catch (e) {
        console.warn(`=== DIAGNOSTIC === Échec de updateEvenement pour ${id}, fallback local`, e);
      }
    }
  }

  async deleteEvenement(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer evenements/${id}`);
      return false;
    }
    try {
      await deleteDoc(doc(firestore, 'evenements', id));
      const data = this.getEvenements().filter(e => e.id !== id);
      this.save('evenements', data);
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour evenements/${id}:`, e);
      return false;
    }
  }

  // Avertissements (rappels à l'ordre)
  // Tous les enregistrements, annulés compris : un rappel annulé n'est jamais supprimé (traçabilité).
  getAllAvertissements() { return this.get<Avertissement>('avertissements'); }
  // Rappels valides (hors annulés) : c'est cette liste que lisent les indicateurs, rapports et fiches effectif.
  getAvertissements() { return this.getAllAvertissements().filter(a => a.statut !== 'ANNULE'); }

  // Référence : RAO-<chantier>-<année>-NNN, séquentielle par chantier et par année
  getNextAvertissementRef(site: string): string {
    const year = new Date().getFullYear();
    const prefix = `RAO-${site}-${year}-`;
    let max = 0;
    this.getAllAvertissements().forEach(a => {
      if (typeof a.ref === 'string' && a.ref.startsWith(prefix)) {
        const num = parseInt(a.ref.slice(prefix.length), 10);
        if (!isNaN(num) && num > max) max = num;
      }
    });
    return `${prefix}${String(max + 1).padStart(3, '0')}`;
  }

  private newAvertissementLog(action: AvertissementLog['action'], details?: string): AvertissementLog {
    const user = this.getCurrentUser();
    const log: AvertissementLog = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      userId: user?.id || '',
      userName: user?.name || '',
      action,
    };
    if (details) log.details = details;
    return log;
  }

  // Envoi serveur en arrière-plan ; n'est marqué « synchronisé » que si rien n'a changé entre-temps
  private async pushAvertissement(id: string): Promise<void> {
    try {
      const pushed = this.getAllAvertissements().find(a => a.id === id);
      if (!pushed) return;
      const ok = await this.pushToFirebase('avertissements', pushed);
      if (!ok) return;
      const current = this.getAllAvertissements();
      const cur = current.find(a => a.id === id);
      if (cur && JSON.stringify({ ...cur, synced: false }) === JSON.stringify({ ...pushed, synced: false })) {
        this.save('avertissements', current.map(a => a.id === id ? { ...a, synced: true } : a));
      }
    } catch (e) {
      console.warn(`Envoi différé du rappel à l'ordre ${id} :`, e);
    }
  }

  private mutateAvertissement(id: string, fn: (a: Avertissement) => void): boolean {
    const all = this.getAllAvertissements();
    const idx = all.findIndex(a => a.id === id);
    if (idx < 0) return false;
    const item: Avertissement = { ...all[idx], historique: [...(all[idx].historique || [])] };
    fn(item);
    item.synced = false;
    all[idx] = item;
    this.save('avertissements', all);
    void this.pushAvertissement(id);
    return true;
  }

  // Émission : la référence, l'émetteur, l'horodatage et la première ligne du journal sont posés ici.
  addAvertissement(a: Avertissement): Avertissement {
    const all = this.getAllAvertissements();
    const dup = all.find(x => x.id === a.id);
    if (dup) return dup; // idempotent (double envoi)
    const user = this.getCurrentUser();
    const item: Avertissement = {
      ...a,
      ref: this.getNextAvertissementRef(a.site),
      statut: 'EMIS',
      emisPar: user?.name || '',
      emisParRole: user?.role,
      createdAt: new Date().toISOString(),
      historique: [this.newAvertissementLog('EMISSION', `${a.sanction} — ${a.manquement}`)],
      synced: false,
    };
    this.save('avertissements', [...all, item]);
    void this.pushAvertissement(item.id);
    return item;
  }

  notifierAvertissement(id: string, n: { date: string; mode: AvertissementNotificationMode }): boolean {
    const cur = this.getAllAvertissements().find(a => a.id === id);
    if (!cur || (cur.statut && cur.statut !== 'EMIS')) return false;
    const MODES: Record<AvertissementNotificationMode, string> = { MAIN_PROPRE: 'Remise en main propre', AFFICHAGE: 'Affichage', RECOMMANDE: 'Courrier recommandé' };
    const user = this.getCurrentUser();
    return this.mutateAvertissement(id, a => {
      a.statut = 'NOTIFIE';
      a.notification = { date: n.date, mode: n.mode, par: user?.name || '' };
      a.historique!.push(this.newAvertissementLog('NOTIFICATION', `${MODES[n.mode]} le ${n.date}`));
    });
  }

  enregistrerSignatureAvertissement(id: string, s: { resultat: 'SIGNE' | 'REFUS'; date: string; temoin?: string; observations?: string }): boolean {
    const cur = this.getAllAvertissements().find(a => a.id === id);
    if (!cur || cur.statut !== 'NOTIFIE') return false;
    const user = this.getCurrentUser();
    return this.mutateAvertissement(id, a => {
      a.statut = s.resultat === 'SIGNE' ? 'SIGNE' : 'REFUS_SIGNATURE';
      const sig: NonNullable<Avertissement['signature']> = { resultat: s.resultat, date: s.date, par: user?.name || '' };
      if (s.temoin) sig.temoin = s.temoin;
      if (s.observations) sig.observations = s.observations;
      a.signature = sig;
      a.historique!.push(this.newAvertissementLog(
        s.resultat === 'SIGNE' ? 'SIGNATURE' : 'REFUS_SIGNATURE',
        s.resultat === 'SIGNE' ? `Signé le ${s.date}` : `Refus de signer le ${s.date} — témoin : ${s.temoin || ''}`
      ));
    });
  }

  // Annulation (admin) avec motif obligatoire ; l'enregistrement reste consultable.
  annulerAvertissement(id: string, motif: string): boolean {
    const user = this.getCurrentUser();
    const isAdmin = isSuperUser(user);
    const clean = (motif || '').trim();
    const cur = this.getAllAvertissements().find(a => a.id === id);
    if (!isAdmin || clean.length < 15 || !cur || cur.statut === 'ANNULE') return false;
    return this.mutateAvertissement(id, a => {
      a.statut = 'ANNULE';
      a.annulation = { date: getTodayLocalDateString(), motif: clean, par: user?.name || '' };
      a.historique!.push(this.newAvertissementLog('ANNULATION', clean));
    });
  }

  journaliserTelechargementAvertissement(id: string): boolean {
    return this.mutateAvertissement(id, a => {
      a.historique!.push(this.newAvertissementLog('TELECHARGEMENT_PDF'));
    });
  }

  // Rappels antérieurs du même salarié dans les 12 mois précédant ce rappel (hors annulés).
  // Même salarié = même id si les deux en ont un, sinon même nom (anciens enregistrements).
  getAvertissementAntecedents(av: { id: string; nom: string; travailleurId?: string; date: string; createdAt?: string }): Avertissement[] {
    const norm = (t?: string) => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
    const key = (x: { id: string; date?: string; createdAt?: string }) => `${x.date || ''}|${x.createdAt || ''}|${x.id}`;
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(av.date || '');
    if (!m) return [];
    const s = new Date(Number(m[1]), Number(m[2]) - 1 - 12, Number(m[3]));
    const start = `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(2, '0')}-${String(s.getDate()).padStart(2, '0')}`;
    const myKey = key(av);
    return this.getAvertissements()
      .filter(x => x.id !== av.id
        && (x.travailleurId && av.travailleurId ? x.travailleurId === av.travailleurId : norm(x.nom) === norm(av.nom))
        && (x.date || '') > start
        && key(x) < myKey)
      .sort((a, b) => key(a).localeCompare(key(b)));
  }

  // Audits
  getAudits() { return this.get<Audit>('audits'); }

  private async markAuditSynced(id: string) {
    const latest = this.getAudits();
    const i = latest.findIndex(x => x.id === id);
    if (i > -1) {
      latest[i] = { ...latest[i], synced: true };
      this.save('audits', latest);
    }
  }

  /** Local d'abord (jamais bloquant hors ligne), envoi serveur ensuite. */
  async addAudit(a: Audit) {
    const withSync = { ...a, synced: false };
    this.save('audits', [...this.getAudits(), withSync]);
    const ok = await this.pushToFirebase('audits', withSync);
    if (ok) await this.markAuditSynced(a.id);
  }

  /** Écrit le document complet (setDoc) : fonctionne aussi pour un audit créé hors ligne et pas encore sur le serveur. */
  async updateAudit(id: string, updates: Partial<Audit>) {
    const data = this.getAudits();
    const idx = data.findIndex(i => i.id === id);
    if (idx < 0) return;
    const merged = { ...data[idx], ...updates, synced: false } as Audit;
    data[idx] = merged;
    this.save('audits', data);
    const ok = await this.pushToFirebase('audits', merged);
    if (ok) await this.markAuditSynced(id);
  }

  async deleteAudit(id: string, deletedBy: string) {
    const data = this.getAudits();
    const idx = data.findIndex(a => a.id === id);
    if (idx < 0) return;
    const merged = {
      ...data[idx],
      deleted: true,
      deletedBy,
      deletedAt: new Date().toISOString(),
      deleteRequested: false,
      synced: false,
    } as Audit;
    data[idx] = merged;
    this.save('audits', data);
    // Un rapport supprimé ne compte plus dans le challenge « Homme de Sécurité du Mois »
    this.applyAuditPointages(id, [], merged.date, merged.auditeur);
    const ok = await this.pushToFirebase('audits', merged);
    if (ok) await this.markAuditSynced(id);
  }

  async restoreAudit(id: string) {
    const data = this.getAudits();
    const idx = data.findIndex(a => a.id === id);
    if (idx < 0) return;
    const audit: any = { ...data[idx], synced: false };
    delete audit.deleted;
    delete audit.deletedBy;
    delete audit.deletedAt;
    delete audit.deleteRequested;
    delete audit.deleteRequestedBy;
    delete audit.deleteRequestedAt;
    data[idx] = audit;
    this.save('audits', data);
    this.applyAuditPointages(id, audit.pointages || [], audit.date, audit.auditeur);
    const ok = await this.pushToFirebase('audits', audit);
    if (ok) await this.markAuditSynced(id);
  }

  /**
   * Challenge « Homme de Sécurité du Mois » : applique les pointages d'un audit de façon idempotente.
   * Retire d'abord la contribution précédente de CET audit (d'après les explications enregistrées sur chaque
   * travailleur), puis ajoute la nouvelle. Les points saisis ailleurs (ajustements manuels) ne sont pas touchés.
   * Correspondance par identifiant uniquement (jamais par nom).
   */
  applyAuditPointages(auditId: string, pointages: AuditPointage[], dateStr: string, auditeur: string) {
    const list = this.getTravailleurs();
    const touched = new Set<string>();
    list.forEach(t => {
      const prev = (t.pointsExplanations || []).filter(e => e.auditId === auditId);
      if (prev.length > 0) {
        t.points = (t.points || 0) - prev.reduce((sum, e) => sum + (Number(e.point) || 0), 0);
        t.pointsExplanations = (t.pointsExplanations || []).filter(e => e.auditId !== auditId);
        touched.add(t.id);
      }
    });
    pointages.forEach(p => {
      const t = list.find(x => x.id === p.travailleurId);
      if (!t) return;
      t.points = (t.points || 0) + p.point;
      t.pointsExplanations = [
        ...(t.pointsExplanations || []),
        {
          date: dateStr,
          point: p.point,
          rating: p.rating,
          explanation: p.explanation || `Pointage ${p.rating}`,
          auditId,
          auditeur,
        },
      ];
      touched.add(t.id);
    });
    if (touched.size === 0) return;
    list.forEach(t => { if (touched.has(t.id)) t.synced = false; });
    this.save('travailleurs', list);
    touched.forEach(id => {
      const t = list.find(x => x.id === id);
      if (!t) return;
      this.pushToFirebase('travailleurs', t)
        .then(ok => {
          if (!ok) return;
          const latest = this.getTravailleurs().map(x => x.id === id ? { ...x, synced: true } : x);
          this.save('travailleurs', latest);
        })
        .catch(e => console.warn('applyAuditPointages: envoi différé', e));
    });
  }

  /** Crée le plan d'action d'un écart critique s'il n'existe pas déjà (jamais d'écrasement d'un plan déjà suivi). */
  async ensureAuditCapa(pa: PlanAction, marker: string): Promise<boolean> {
    const existing = this.get<PlanAction>('plan_actions');
    const already = existing.some(x =>
      x.id === pa.id ||
      (x.originId === pa.originId && x.originType === 'AUDIT' && (x.description || '').includes(marker)));
    if (already) return false;
    await this.addPlanAction(pa);
    return true;
  }

  getAuditEditLogs() { return this.get<AuditEditLog>('audit_edit_logs'); }
  /** Journal en ajout seul : local immédiat, serveur en arrière-plan. */
  async addAuditEditLog(log: AuditEditLog) {
    const entry: AuditEditLog = { ...log, synced: false };
    this.save('audit_edit_logs', [entry, ...this.getAuditEditLogs()]);
    const ok = await this.pushToFirebase('audit_edit_logs', entry);
    if (ok) {
      this.save('audit_edit_logs', this.getAuditEditLogs().map(l => l.id === entry.id ? { ...l, synced: true } : l));
    }
  }

  // Action Plan Corrective d'Audits (Schedules / Calendrier)
  getPlannedDays(): PlannedDay[] {
    const order = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
    const stored = this.get<PlannedDay>('audit_schedules');
    // Notes préremplies par d'anciennes versions : ne sont pas des saisies de l'utilisateur
    const legacySeedNotes = new Set([
      'Reporting hebdomadaire / Bureau', 'Saisie et planification', 'Réunion de sécurité',
      'Contrôles archivage', 'Bureau / debriefing', 'Repos',
    ]);
    return order.map(day => {
      const s = stored.find(d => d.id === day);
      if (!s) return { id: day, dayName: day, site: 'PAS_DE_VISITE' as const };
      const seeded = s.site === 'PAS_DE_VISITE' && legacySeedNotes.has(s.note || '');
      return seeded ? { ...s, note: '' } : s;
    });
  }

  /** Local d'abord ; envoi serveur en arrière-plan, jamais bloquant. */
  async savePlannedDays(days: PlannedDay[]) {
    this.save('audit_schedules', days.map(d => ({ ...d, synced: false })));
    for (const d of days) {
      const ok = await this.pushToFirebase('audit_schedules', d);
      if (ok) {
        this.save('audit_schedules', this.get<PlannedDay>('audit_schedules').map(x => x.id === d.id ? { ...x, synced: true } : x));
      }
    }
  }

  // Site Configs (Secteurs & Checklists)
  getSiteConfigs(): SiteConfig[] {
    return this.get<SiteConfig>('site_configs');
  }

  getSiteConfig(site: Site): SiteConfig {
    const configs = this.getSiteConfigs();
    const found = configs.find(c => c.site === site);
    if (found) {
      return {
        ...found,
        checklistQualite: found.checklistQualite || [],
        checklistEnvironnement: found.checklistEnvironnement || [],
      };
    }
    return {
      site,
      secteurs: [],
      checklist: [],
      checklistQualite: [],
      checklistEnvironnement: []
    };
  }

  async saveSiteConfig(config: SiteConfig) {
    const configs = this.getSiteConfigs();
    const idx = configs.findIndex(c => c.site === config.site);
    if (idx > -1) {
      configs[idx] = config;
    } else {
      configs.push(config);
    }
    this.save('site_configs', configs);
    await this.pushToFirebase('site_configs', config);
  }

  // Centralized Plan Action
  getPlanActions() {
    // Vocabulaire unique : l'ancien statut « FAIT » (onglet Flash Accidents) équivaut à « TERMINE »
    const normStatut = (st: any) => (st === 'FAIT' ? 'TERMINE' : st);
    const ev = this.getEvenements().filter(e => e.planAction).map(e => ({
      ...e.planAction!,
      statut: normStatut(e.planAction!.statut),
      originId: e.id,
      originType: 'INCIDENT' as const,
      site: e.site
    }));
    const av = this.getAvertissements().filter(e => e.planAction).map(e => ({
      ...e.planAction!,
      statut: normStatut(e.planAction!.statut),
      originId: e.id,
      originType: 'AVERTISSEMENT' as const,
      site: e.site
    }));
    const an = this.getAnomalies().map(a => {
      const resolu = a.statut === 'RESOLU';
      return {
        id: a.id,
        // Une anomalie sans action corrective rédigée reste visible, avec un libellé explicite
        description: (a.actionCorrective || '').trim() ? a.actionCorrective : `Traiter l'anomalie : ${a.description || ''}`,
        responsable: a.responsable,
        delai: a.delai,
        statut: resolu ? 'TERMINE' : (a.statut === 'EN COURS' ? 'EN COURS' : 'A FAIRE') as any,
        originId: a.id,
        originType: 'ANOMALIE' as const,
        site: a.site,
        typeMesure: (a as any).typeMesure,
        justificationHierarchie: (a as any).justificationHierarchie,
        commentaireCloture: resolu ? a.commentaireResolution : undefined,
        cloturePar: resolu ? a.resoluPar : undefined,
        clotureDate: resolu ? a.dateResolution : undefined,
      };
    });
    const manual = this.get<PlanAction>('plan_actions').map(m => ({
      ...m,
      originType: m.originType || ('MANUEL' as const)
    }));
    return [...ev, ...av, ...an, ...manual] as PlanAction[];
  }

  async addPlanAction(pa: PlanAction) {
    const data = this.get<PlanAction>('plan_actions');
    const withSync = { ...pa, synced: false };
    this.save('plan_actions', [withSync, ...data]);
    const success = await this.pushToFirebase('plan_actions', pa);
    if (success) {
      const updated = this.get<PlanAction>('plan_actions').map(item => item.id === pa.id ? { ...item, synced: true } : item);
      this.save('plan_actions', updated);
    }
  }

  async updatePlanAction(id: string, updates: Partial<PlanAction>) {
    const finalUpdates: any = { ...updates };
    if (finalUpdates.statut === ('FAIT' as any)) finalUpdates.statut = 'TERMINE';
    if (finalUpdates.statut === 'TERMINE' && !finalUpdates.clotureDate) {
      finalUpdates.clotureDate = getTodayLocalDateString();
    }
    const user = this.getCurrentUser();

    // Écrit sur le serveur en arrière-plan ; l'enregistrement local (marqué non synchronisé) est déjà fait.
    const pushAndMark = async (col: string, itemId: string, getItem: () => any) => {
      const ok = await this.pushToFirebase(col, getItem());
      if (ok) {
        const latest = this.get<any>(col).map((x: any) => x.id === itemId ? { ...x, synced: true } : x);
        this.save(col, latest);
      }
    };

    // 1) Plan d'action d'un Flash Accident : l'identifiant reçu est celui du PLAN (et non celui de l'accident)
    const events = this.getEvenements();
    const evIdx = events.findIndex(e => e.planAction && (e.planAction.id === id || e.id === id));
    if (evIdx > -1) {
      const ev = events[evIdx];
      const before = ev.planAction!;
      const updatedAction = { ...before, ...finalUpdates };
      ev.planAction = updatedAction as any;
      const nouveauStatutEv = finalUpdates.statut === 'TERMINE' ? 'CLOTURE' : (finalUpdates.statut ? 'OUVERT' : ev.statut);
      const changes: { field: string; oldValue: any; newValue: any }[] = [];
      if (finalUpdates.statut && finalUpdates.statut !== (before.statut === ('FAIT' as any) ? 'TERMINE' : before.statut)) {
        changes.push({ field: 'planAction', oldValue: `Plan : ${before.statut}`, newValue: `Plan : ${finalUpdates.statut}` });
      }
      if (nouveauStatutEv !== ev.statut) {
        changes.push({ field: 'statut', oldValue: ev.statut, newValue: nouveauStatutEv });
        ev.statut = nouveauStatutEv as any;
      }
      if (changes.length > 0) {
        ev.history = [{
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          userId: user?.id || 'inconnu',
          userName: user?.name || 'Utilisateur inconnu',
          changes
        } as any, ...(ev.history || [])];
      }
      ev.synced = false;
      this.save('evenements', events);
      await pushAndMark('evenements', ev.id, () => ev);
      return;
    }

    // 2) Plan d'action d'un Rappel à l'ordre
    const averts = this.getAllAvertissements();
    const avIdx = averts.findIndex(e => e.planAction && (e.planAction.id === id || e.id === id));
    if (avIdx > -1) {
      const avBefore = averts[avIdx].planAction!;
      const avAfter = { ...avBefore, ...finalUpdates } as any;
      averts[avIdx].planAction = avAfter;
      if (avBefore.statut !== avAfter.statut) {
        const comm = (avAfter.commentaireCloture || '').trim();
        averts[avIdx].historique = [
          ...(averts[avIdx].historique || []),
          this.newAvertissementLog('PLAN_REMEDIATION', `${avBefore.statut} → ${avAfter.statut}${comm ? ` — ${comm}` : ''}`)
        ];
      }
      averts[avIdx].synced = false;
      this.save('avertissements', averts);
      await pushAndMark('avertissements', averts[avIdx].id, () => averts[avIdx]);
      return;
    }

    // 3) Action issue d'une anomalie : on met à jour l'anomalie elle-même (sa résolution est tracée, le plan lié suit)
    const anos = this.getAnomalies();
    const anIdx = anos.findIndex(a => a.id === id);
    if (anIdx > -1) {
      const anoUpdates: any = {};
      if (finalUpdates.statut) {
        anoUpdates.statut = finalUpdates.statut === 'TERMINE' ? 'RESOLU' : finalUpdates.statut;
        if (finalUpdates.statut === 'TERMINE') {
          anoUpdates.commentaireResolution = finalUpdates.commentaireCloture || '';
          anoUpdates.dateResolution = finalUpdates.clotureDate;
          anoUpdates.resoluPar = finalUpdates.cloturePar || user?.name || '';
        } else if (anos[anIdx].statut === 'RESOLU') {
          anoUpdates.commentaireResolution = '';
          anoUpdates.dateResolution = '';
          anoUpdates.resoluPar = '';
        }
      }
      if ('typeMesure' in finalUpdates) anoUpdates.typeMesure = finalUpdates.typeMesure;
      if ('justificationHierarchie' in finalUpdates) anoUpdates.justificationHierarchie = finalUpdates.justificationHierarchie;
      if (Object.keys(anoUpdates).length > 0) {
        await this.updateAnomaly(id, anoUpdates);
      }
      return;
    }

    // 4) Action manuelle (ou liée à une anomalie par un ancien identifiant « capa- »)
    const manualActions = this.get<PlanAction>('plan_actions');
    const mIdx = manualActions.findIndex(p => p.id === id || p.originId === id);
    if (mIdx > -1) {
      manualActions[mIdx] = { ...manualActions[mIdx], ...finalUpdates, synced: false } as any;
      this.save('plan_actions', manualActions);
      const planId = manualActions[mIdx].id;
      const planObj = manualActions[mIdx];

      // Si cette action est rattachée à une anomalie, on reporte le statut sur l'anomalie
      const anoId = planObj.originId || (planObj.id.startsWith('capa-') ? planObj.id.replace(/^capa-/, '') : '');
      const linked = anoId ? this.getAnomalies().find(a => a.id === anoId) : undefined;
      if (linked && finalUpdates.statut) {
        const anoUpdates: any = { statut: finalUpdates.statut === 'TERMINE' ? 'RESOLU' : finalUpdates.statut };
        if (finalUpdates.statut === 'TERMINE') {
          anoUpdates.commentaireResolution = finalUpdates.commentaireCloture || '';
          anoUpdates.dateResolution = finalUpdates.clotureDate;
          anoUpdates.resoluPar = finalUpdates.cloturePar || user?.name || '';
        } else if (linked.statut === 'RESOLU') {
          anoUpdates.commentaireResolution = '';
          anoUpdates.dateResolution = '';
          anoUpdates.resoluPar = '';
        }
        await this.updateAnomaly(linked.id, anoUpdates);
      }
      await pushAndMark('plan_actions', planId, () => this.get<any>('plan_actions').find((x: any) => x.id === planId) || planObj);
      return;
    }
  }

  // Safety Score Calculation
  getSafetyScore(site: Site | 'TOUS', periode: string = 'TOUS'): number {
    const events = this.getEvenements().filter(e => {
      const matchSite = site === 'TOUS' || e.site === site;
      let matchPeriod = true;
      if (periode && periode !== 'TOUS') {
        matchPeriod = Boolean(e.date && e.date.startsWith(periode));
      }
      return matchSite && matchPeriod;
    });

    const audits = this.getAudits().filter(a => {
      const matchSite = !a.deleted && (site === 'TOUS' || a.site === site);
      let matchPeriod = true;
      if (periode && periode !== 'TOUS') {
        matchPeriod = Boolean(a.date && a.date.startsWith(periode));
      }
      return matchSite && matchPeriod;
    });

    const bt = this.getSensibilisationsRealisees().filter(s => {
      const matchSite = site === 'TOUS' || s.site === site;
      let matchPeriod = true;
      if (periode && periode !== 'TOUS') {
        matchPeriod = Boolean(s.date && s.date.startsWith(periode));
      }
      return matchSite && matchPeriod;
    });

    const anos = this.getAnomalies().filter(a => {
      const matchSite = site === 'TOUS' || a.site === site;
      let matchPeriod = true;
      if (periode && periode !== 'TOUS') {
        matchPeriod = Boolean(a.date && a.date.startsWith(periode));
      }
      return matchSite && matchPeriod;
    });
    
    let score = 100; 
    score -= events.filter(e => e.type === 'ACCIDENT' && e.estLTA).length * 25;
    score -= events.filter(e => e.type === 'ACCIDENT' && !e.estLTA).length * 15;
    score -= events.filter(e => e.type === 'INCIDENT' || e.type === 'SOIN').length * 8;
    score -= anos.filter(a => a.statut === 'A FAIRE' || a.statut === 'EN COURS').length * 2;
    score += Math.min(10, bt.length * 2);
    
    if (audits.length > 0) {
      const avgAudit = audits.reduce((acc, curr) => acc + (curr.score || 0), 0) / audits.length;
      if (!isNaN(avgAudit) && avgAudit > 0) {
        score = Math.round((score * 0.6) + (avgAudit * 0.4));
      }
    }

    return Math.max(0, Math.min(100, Math.round(score)));
  }

  // Stats Heures
  getStatsHeures() { return this.get<StatsHeures>('stats_heures'); }
  async saveStatsHeure(s: StatsHeures) {
    const validated: StatsHeures = {
      ...s,
      heures: Math.max(0, Number(s.heures) || 0),
      joursPerdus: Math.max(0, Number(s.joursPerdus) || 0),
    };
    const data = this.getStatsHeures();
    const withSync = { ...validated, synced: false };
    const idMatches = (i: StatsHeures) => i.site === validated.site && i.periode === validated.periode;
    const idx = data.findIndex(idMatches);
    if (idx > -1) data[idx] = withSync;
    else data.push(withSync);
    this.save('stats_heures', data);
    const success = await this.pushToFirebase('stats_heures', validated);
    if (success) {
      const updated = this.getStatsHeures().map(i => idMatches(i) ? { ...i, synced: true } : i);
      this.save('stats_heures', updated);
    }
  }
  async deleteStatsHeure(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer stats_heures/${id}`);
      return false;
    }
    try {
      await deleteDoc(doc(firestore, 'stats_heures', id));
      const data = this.getStatsHeures().filter(s => s.id !== id);
      this.save('stats_heures', data);
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour stats_heures/${id}:`, e);
      return false;
    }
  }

  // Locked Months
  getLockedMonths() { return this.get<LockedMonth>('locked_months'); }
  async lockMonth(periode: string, user: string) {
    const data = this.getLockedMonths();
    if (!data.find(m => m.periode === periode)) {
      const lockData = { id: periode, periode, lockedAt: new Date().toISOString(), lockedBy: user };
      data.push(lockData);
      this.save('locked_months', data);
      await this.pushToFirebase('locked_months', lockData);
    }
  }
  isMonthLocked(date: string): boolean {
    const periode = date.slice(0, 7);
    return !!this.getLockedMonths().find(m => m.periode === periode);
  }

  // Normalization helper for midnight comparison without timezone drift
  private normalizeDateToMidnight(dateInput: string | Date): Date {
    if (typeof dateInput === 'string') {
      const parts = dateInput.split('T')[0].split('-');
      if (parts.length === 3) {
        return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      }
    }
    const d = new Date(dateInput);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  // Last Accident Logic
  getDaysSinceLastAccident(site: Site | 'TOUS', periode: string = 'TOUS'): number {
    const allAccidents = this.getEvenements()
      .filter(e => e.type === 'ACCIDENT' && e.estLTA !== false)
      .filter(e => site === 'TOUS' || e.site === site);
    
    allAccidents.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    if (allAccidents.length === 0) return 365;

    const todayMidnight = this.normalizeDateToMidnight(new Date());

    // Filter by period if requested and accidents exist
    if (periode && periode !== 'TOUS') {
      const filtered = allAccidents.filter(e => e.date && e.date.startsWith(periode));
      if (filtered.length > 0 && filtered[0].date) {
        const lastMidnight = this.normalizeDateToMidnight(filtered[0].date);
        if (!isNaN(lastMidnight.getTime())) {
          const diffTime = todayMidnight.getTime() - lastMidnight.getTime();
          return Math.max(0, Math.round(diffTime / (1000 * 60 * 60 * 24)));
        }
      }
    }
    
    // Default to overall last accident
    if (allAccidents[0] && allAccidents[0].date) {
      const lastMidnight = this.normalizeDateToMidnight(allAccidents[0].date);
      if (!isNaN(lastMidnight.getTime())) {
        const diffTime = todayMidnight.getTime() - lastMidnight.getTime();
        return Math.max(0, Math.round(diffTime / (1000 * 60 * 60 * 24)));
      }
    }
    return 365;
  }

  getTF1(site: Site | 'TOUS', periode: string = 'TOUS'): number {
    const stats = this.getStatsHeures().filter(s => {
      const matchSite = site === 'TOUS' || s.site === site;
      let matchPeriod = true;
      if (periode && periode !== 'TOUS') {
        matchPeriod = s.periode === periode || Boolean(s.periode && s.periode.startsWith(periode));
      }
      return matchSite && matchPeriod;
    });
    let totalHours = stats.reduce((acc, s) => acc + s.heures, 0);
    
    // Un TF1 strict (Lost Time Injury Frequency Rate)
    // Formule : (Nombre d'accidents avec arrêt * 1 000 000) / Heures travaillées
    const accidentsWithLostTime = this.getEvenements()
      .filter(e => e.type === 'ACCIDENT' && e.estLTA)
      .filter(e => {
        const matchSite = site === 'TOUS' || e.site === site;
        let matchPeriod = true;
        if (periode && periode !== 'TOUS') {
          matchPeriod = Boolean(e.date && e.date.startsWith(periode));
        }
        return matchSite && matchPeriod;
      })
      .length; 
    
    // Default fallback base hours if stats_heures is not logged for the period
    if (totalHours === 0) {
      if (accidentsWithLostTime === 0) return 0;
      totalHours = site === 'TOUS' ? 1000000 : 200000;
    }
    return Number(((accidentsWithLostTime * 1000000) / totalHours).toFixed(2));
  }

  getTF2(site: Site | 'TOUS', periode: string = 'TOUS'): number {
    const stats = this.getStatsHeures().filter(s => {
      const matchSite = site === 'TOUS' || s.site === site;
      let matchPeriod = true;
      if (periode && periode !== 'TOUS') {
        matchPeriod = s.periode === periode || Boolean(s.periode && s.periode.startsWith(periode));
      }
      return matchSite && matchPeriod;
    });
    let totalHours = stats.reduce((acc, s) => acc + s.heures, 0);
    
    // TF2 / TRIR (Total Recordable Injury Rate)
    // Inclut tous les accidents (avec ou sans arrêt)
    const allAccidents = this.getEvenements()
      .filter(e => e.type === 'ACCIDENT')
      .filter(e => {
        const matchSite = site === 'TOUS' || e.site === site;
        let matchPeriod = true;
        if (periode && periode !== 'TOUS') {
          matchPeriod = Boolean(e.date && e.date.startsWith(periode));
        }
        return matchSite && matchPeriod;
      })
      .length; 
    
    if (totalHours === 0) {
      if (allAccidents === 0) return 0;
      totalHours = site === 'TOUS' ? 1000000 : 200000;
    }
    return Number(((allAccidents * 1000000) / totalHours).toFixed(2));
  }

  getTG(site: Site | 'TOUS', periode: string = 'TOUS'): number {
    const stats = this.getStatsHeures().filter(s => {
      const matchSite = site === 'TOUS' || s.site === site;
      let matchPeriod = true;
      if (periode && periode !== 'TOUS') {
        matchPeriod = s.periode === periode || Boolean(s.periode && s.periode.startsWith(periode));
      }
      return matchSite && matchPeriod;
    });
    let totalHours = stats.reduce((acc, s) => acc + s.heures, 0);
    
    const statsJours = stats.reduce((acc, s) => acc + (s.joursPerdus || 0), 0);
    const eventJours = this.getEvenements()
      .filter(e => e.type === 'ACCIDENT')
      .filter(e => {
        const matchSite = site === 'TOUS' || e.site === site;
        let matchPeriod = true;
        if (periode && periode !== 'TOUS') {
          matchPeriod = Boolean(e.date && e.date.startsWith(periode));
        }
        return matchSite && matchPeriod;
      })
      .reduce((acc, e) => acc + (e.joursPerdus || 0), 0);

    // Avoid double counting: prefer statsJours if available, otherwise fallback to sum from events
    const totalJoursPerdus = statsJours > 0 ? statsJours : eventJours;
    
    if (totalHours === 0) {
      if (totalJoursPerdus === 0) return 0;
      totalHours = site === 'TOUS' ? 1000000 : 200000;
    }
    // Formule Taux de Gravité : (Nombre de jours perdus * 1000) / Heures travaillées
    return Number(((totalJoursPerdus * 1000) / totalHours).toFixed(3));
  }

  // Sync Logic (Real Queue simulation)
  getUnsyncedCount(): number {
    const collections = [
      'anomalies', 'sensibilisations', 'evenements', 'stats_heures', 
      'plan_actions', 'audits', 'avertissements', 'travailleurs', 
      'vehicle_checks', 'env_monitoring', 'emergency_alerts', 'documents_iso', 
      'revues_direction', 'registre_risques', 'hierarchy_categories', 'locked_months',
      'objectifs_cibles', 'changements_sme', 'satisfaction_clients', 'attachements_mensuels', 'equipements_etalonnage',
      'dialogues', 'dialogue_edit_logs', 'audit_edit_logs', 'risque_edit_logs', 'objectif_edit_logs', 'changement_edit_logs', 'fournisseur_edit_logs', 'loi_edit_logs', 'parametres_edit_logs', 'fournisseurs', 'permis_travail', 'permis_edit_logs', 'audit_schedules', 'iso_scores', 'lois_evaluations', 'exercices_urgence', 'coordinations_site', 'exigences_conformite', 'contexte_environnemental'
    ];
    let count = 0;
    collections.forEach(col => {
      try {
        const items = this.get<any>(col);
        const unsynced = items.filter(item => item && item.synced === false);
        count += unsynced.length;
      } catch (err) {
        // Safe check
      }
    });
    return count;
  }

  async syncAll(): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
    
    const collections = [
      'anomalies', 'sensibilisations', 'evenements', 'stats_heures', 
      'plan_actions', 'audits', 'avertissements', 'travailleurs', 
      'vehicle_checks', 'env_monitoring', 'emergency_alerts', 'documents_iso', 
      'revues_direction', 'registre_risques', 'hierarchy_categories', 'locked_months',
      'objectifs_cibles', 'changements_sme', 'satisfaction_clients', 'attachements_mensuels', 'equipements_etalonnage',
      'dialogues', 'dialogue_edit_logs', 'audit_edit_logs', 'risque_edit_logs', 'objectif_edit_logs', 'changement_edit_logs', 'fournisseur_edit_logs', 'loi_edit_logs', 'parametres_edit_logs', 'fournisseurs', 'permis_travail', 'permis_edit_logs', 'audit_schedules', 'iso_scores', 'lois_evaluations', 'exercices_urgence', 'coordinations_site', 'exigences_conformite', 'contexte_environnemental'
    ];
    
    let totalSynced = 0;
    
    for (const col of collections) {
      try {
        const items = this.get<any>(col);
        const unsynced = items.filter(item => item && item.synced === false);
        
        if (unsynced.length === 0) continue;
        
        for (const item of unsynced) {
          console.log(`=== SYNC ENGINE === Synchronisation de ${col} : ${item.id || item.matricule}`);
          const success = await this.pushToFirebase(col, item);
          if (success) {
            totalSynced++;
            const currentItems = this.get<any>(col);
            const updated = currentItems.map((i: any) => {
              const currentKey = i.id || i.matricule || `${i.site}_${i.periode}`;
              const itemKey = item.id || item.matricule || `${item.site}_${item.periode}`;
              return (currentKey && currentKey === itemKey) ? { ...i, synced: true } : i;
            });
            this.save(col, updated);
          }
        }
      } catch (err) {
        console.error(`=== SYNC ENGINE === Échec lors de la synchronisation de ${col}:`, err);
      }
    }
    
    if (totalSynced > 0) {
      console.log(`=== SYNC ENGINE === Fin de synchronisation. ${totalSynced} éléments synchronisés.`);
      this.notify();
    }
    
    return true;
  }

  async getAccount(uid: string): Promise<any | null> {
    console.log(`=== DIAGNOSTIC === getAccount - Début de lecture du compte utilisateur`);
    try {
      const accountRef = doc(firestore, 'accounts', uid);
      const docSnap = await getDoc(accountRef);
      console.log(`=== DIAGNOSTIC === getAccount - Lecture du compte achevée. Existe-t-il ? : ${docSnap.exists()}`);
      if (docSnap.exists()) {
        console.log(`=== DIAGNOSTIC === getAccount - Données du compte chargées avec succès`);
        return docSnap.data();
      }
      return null;
    } catch (e: any) {
      console.error(`=== DIAGNOSTIC === getAccount - ERREUR lors de l'accès au compte: Code d'erreur : "${e.code}", Message : "${e.message}"`, e);
      return null;
    }
  }

  async registerNewAccount(uid: string, email: string, name: string, fonction: string, site: any): Promise<any> {
    try {
      const isDefaultSuper = email.toLowerCase() === 'yahyaouzrirou@gmail.com';
      const accountRef = doc(firestore, 'accounts', uid);
      const accountData = {
        uid,
        email,
        name,
        fonction,
        role: isDefaultSuper ? 'SUPER_ADMIN' : storedRoleFromFonction(fonction),
        active: isDefaultSuper ? true : false,
        site: isDefaultSuper ? 'TOUS' : site,
        createdAt: new Date().toISOString()
      };
      await setDoc(accountRef, accountData);

      if (!isDefaultSuper) {
        const requestRef = doc(firestore, 'pending_requests', uid);
        await setDoc(requestRef, {
          uid,
          name,
          email,
          role: storedRoleFromFonction(fonction),
          fonction: fonction,
          site: site,
          requestedAt: new Date().toISOString(),
          status: 'PENDING'
        });
      }

      return accountData;
    } catch (e) {
      console.error('Error in registerNewAccount:', e);
      throw e;
    }
  }

  saveSessionDirectly(user: UserProfile) {
    localStorage.setItem(this.prefix + 'session', JSON.stringify(user));
    this.notify();
  }

  async updateAccount(uid: string, field: string, value: any): Promise<boolean> {
    if (!isSuperUser(this.getCurrentUser())) throw new Error("Action réservée au Superadmin.");
    try {
      const docRef = doc(firestore, "accounts", uid);
      await updateDoc(docRef, { [field]: value });
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `accounts/${uid}`);
      return false;
    }
  }

  async updateAccountActiveTime(uid: string, elapsedSeconds: number): Promise<void> {
    try {
      const docRef = doc(firestore, "accounts", uid);
      const activeMinutes = Math.floor(elapsedSeconds / 60);
      await updateDoc(docRef, { 
        timeSpentSeconds: elapsedSeconds,
        activeMinutes: activeMinutes 
      });
      console.log(`=== DIAGNOSTIC === Active time synced: ${activeMinutes} minutes (${elapsedSeconds}s)`);
    } catch (e) {
      console.error(`=== DIAGNOSTIC === Error updating active time:`, e);
    }
  }

  async approveUser(uid: string): Promise<void> {
    if (!isSuperUser(this.getCurrentUser())) throw new Error("Action réservée au Superadmin.");
    try {
      const accountRef = doc(firestore, 'accounts', uid);
      await updateDoc(accountRef, { active: true });
      
      const requestRef = doc(firestore, 'pending_requests', uid);
      await deleteDoc(requestRef);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `accounts/${uid}`);
    }
  }

  async rejectUser(uid: string): Promise<void> {
    if (!isSuperUser(this.getCurrentUser())) throw new Error("Action réservée au Superadmin.");
    try {
      const accountRef = doc(firestore, 'accounts', uid);
      await deleteDoc(accountRef);
      
      const requestRef = doc(firestore, 'pending_requests', uid);
      await deleteDoc(requestRef);
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `accounts/${uid}`);
    }
  }

  getAccountsLocal(): any[] {
    return this.get<any>('accounts');
  }

  async sendMessageOfficiel(msg: Omit<MessageOfficiel, "id" | "lu" | "dateEnvoi">): Promise<void> {
    try {
      const colRef = collection(firestore, "messages_officiels");
      const docRef = doc(colRef);
      const messageData: MessageOfficiel = {
        ...msg,
        id: docRef.id,
        lu: [],
        dateEnvoi: new Date().toISOString()
      };
      await setDoc(docRef, messageData);
    } catch (e: any) {
      handleFirestoreError(e, OperationType.WRITE, "messages_officiels");
      throw e;
    }
  }

  getMessagesOfficiels(userSite: Site | 'TOUS', userUid?: string, userEmail?: string): MessageOfficiel[] {
    const all: MessageOfficiel[] = this.get<MessageOfficiel>('messages_officiels') || [];
    // Sort latest first
    const sorted = [...all].sort((a, b) => new Date(b.dateEnvoi).getTime() - new Date(a.dateEnvoi).getTime());
    if (userSite === 'TOUS') {
      return sorted;
    }
    const cleanUid = userUid ? userUid.trim() : '';
    const cleanEmail = userEmail ? userEmail.trim().toLowerCase() : '';
    return sorted.filter(m => {
      const dest = (m.destinataires || '').trim();
      return dest === 'TOUS' || 
             dest === userSite || 
             (cleanUid && dest === cleanUid) || 
             (cleanEmail && dest.toLowerCase() === cleanEmail);
    });
  }

  async markMessageAsRead(messageId: string, userUid: string): Promise<void> {
    try {
      const docRef = doc(firestore, 'messages_officiels', messageId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as MessageOfficiel;
        const currentLu = data.lu || [];
        if (!currentLu.includes(userUid)) {
          const updatedLu = [...currentLu, userUid];
          await updateDoc(docRef, { lu: updatedLu });
          
          // Force update local cache for smooth UX
          const localCol = this.get<MessageOfficiel>('messages_officiels') || [];
          const updatedCol = localCol.map(m => m.id === messageId ? { ...m, lu: updatedLu } : m);
          this.save('messages_officiels', updatedCol);
        }
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `messages_officiels/${messageId}`);
    }
  }

  onMessagesChange(callback: () => void): () => void {
    const q = collection(firestore, 'messages_officiels');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: MessageOfficiel[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as MessageOfficiel);
      });
      // Sort and save locally
      this.save('messages_officiels', list);
      callback();
    }, (error) => {
      console.error("Error syncing messages_officiels:", error);
    });
    return unsubscribe;
  }

  // --- MESSAGES RESPONSES BY USERS TO ADMIN ---
  getMessageReponses(): MessageReponse[] {
    const all = this.get<MessageReponse>('messages_reponses') || [];
    return [...all].sort((a, b) => new Date(b.dateReponse).getTime() - new Date(a.dateReponse).getTime());
  }

  async createMessageReponse(rep: Omit<MessageReponse, "id" | "dateReponse">): Promise<void> {
    try {
      const colRef = collection(firestore, 'messages_reponses');
      const docRef = doc(colRef);
      const repData: MessageReponse = {
        ...rep,
        id: docRef.id,
        dateReponse: new Date().toISOString()
      };
      await setDoc(docRef, repData);
      
      // Update local storage
      const existingRep = this.getMessageReponses();
      this.save('messages_reponses', [repData, ...existingRep]);
    } catch (e: any) {
      handleFirestoreError(e, OperationType.WRITE, 'messages_reponses');
      throw e;
    }
  }

  onReponsesChange(callback: () => void): () => void {
    const q = collection(firestore, 'messages_reponses');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: MessageReponse[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as MessageReponse);
      });
      this.save('messages_reponses', list);
      callback();
    }, (error) => {
      console.error("Error syncing messages_reponses:", error);
    });
    return unsubscribe;
  }

  // --- CYBERSECURITY MODULES ---
  async logSecurityThreat(threat: Omit<SecurityThreat, 'id' | 'timestamp'>): Promise<void> {
    try {
      const colRef = collection(firestore, "security_threats");
      const docRef = doc(colRef);
      const threatData: SecurityThreat = {
        ...threat,
        id: docRef.id,
        timestamp: new Date().toISOString()
      };
      await setDoc(docRef, this.clean(threatData));
      
      // local cache
      const existing = this.get<SecurityThreat>('security_threats') || [];
      this.save('security_threats', [threatData, ...existing]);
    } catch (e: any) {
      handleFirestoreError(e, OperationType.WRITE, "security_threats");
      throw e;
    }
  }

  getSecurityThreats(): SecurityThreat[] {
    const all = this.get<SecurityThreat>('security_threats') || [];
    return [...all].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  onSecurityThreatsChange(callback: () => void): () => void {
    const q = collection(firestore, 'security_threats');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: SecurityThreat[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as SecurityThreat);
      });
      this.save('security_threats', list);
      callback();
    }, (error) => {
      console.error("Error syncing security_threats:", error);
    });
    return unsubscribe;
  }

  // --- BANNED USERS ---
  getBannedUsers(): BannedUser[] {
    const all = this.get<BannedUser>('banned_users') || [];
    return [...all].sort((a, b) => new Date(b.bannedAt).getTime() - new Date(a.bannedAt).getTime());
  }

  async rawBanEmail(email: string, reason: string, bannedBy: string, permanent: boolean, uid?: string): Promise<void> {
    try {
      const colRef = collection(firestore, 'banned_users');
      const docId = email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
      const docRef = doc(colRef, docId);
      const bannedData: BannedUser = {
        id: docId,
        uid: uid || "",
        email: email.trim().toLowerCase(),
        reason,
        bannedAt: new Date().toISOString(),
        bannedBy,
        permanent
      };
      await setDoc(docRef, bannedData);
      
      const existing = this.getBannedUsers();
      this.save('banned_users', [bannedData, ...existing.filter(u => u.email !== email.trim().toLowerCase())]);
    } catch (e: any) {
      handleFirestoreError(e, OperationType.WRITE, 'banned_users');
      throw e;
    }
  }

  async rawUnbanEmail(email: string): Promise<void> {
    const docId = email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
    try {
      const docRef = doc(firestore, 'banned_users', docId);
      await deleteDoc(docRef);
      
      const existing = this.getBannedUsers();
      this.save('banned_users', existing.filter(u => u.email !== email.trim().toLowerCase()));
    } catch (e: any) {
      handleFirestoreError(e, OperationType.DELETE, `banned_users/${docId}`);
      throw e;
    }
  }

  onBannedUsersChange(callback: () => void): () => void {
    const q = collection(firestore, 'banned_users');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: BannedUser[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as BannedUser);
      });
      this.save('banned_users', list);
      callback();
    }, (error) => {
      console.error("Error syncing banned_users:", error);
    });
    return unsubscribe;
  }

  // --- SATISFACTION CLIENT / DONNEUR D'ORDRE (ISO 9001:2026 Clause 9.1.2) ---
  getSatisfactionClients(site?: Site | 'TOUS'): SatisfactionClientDonneurOrdre[] {
    const all = this.get<SatisfactionClientDonneurOrdre>('satisfaction_clients') || [];
    if (!site || site === 'TOUS') return all;
    return all.filter(s => s.site === site || s.site === 'TOUS');
  }

  async saveSatisfactionClient(data: SatisfactionClientDonneurOrdre) {
    const list = this.getSatisfactionClients();
    const idx = list.findIndex(s => s.id === data.id);
    if (idx > -1) list[idx] = data;
    else list.push(data);
    this.save('satisfaction_clients', list);
    await this.pushToFirebase('satisfaction_clients', data);
  }

  // --- ÉQUIPEMENTS CRITIQUES ET ÉTALONNAGE (ISO 9001 Clause 7.1.5 & ISO 45001 Clause 9.1.1) ---
  getEquipementsEtalonnage(site?: Site | 'TOUS'): EquipementCritiqueEtalonnage[] {
    const raw = this.get<any>('equipements_etalonnage') || [];
    const all: EquipementCritiqueEtalonnage[] = raw.map(e => {
      const isKnown = e.type === 'DETECTEUR_4GAZ' || e.type === 'ANEMOMETRE' || e.type === 'POUSSIEROMETRE' || e.type === 'SONOMÈTRE' || e.type === 'AUTRE';
      if (!isKnown) {
        return { ...e, type: 'AUTRE' };
      }
      return e;
    });
    if (!site || site === 'TOUS') return all;
    return all.filter(e => e.site === site || e.site === 'TOUS');
  }

  // --- ATTACHEMENTS MENSUELS SIGNÉS PAR LE CLIENT (ISO 9001:2026 §8.6) ---
  getAttachementsMensuels(site?: Site | 'TOUS'): AttachementMensuel[] {
    const all = this.get<AttachementMensuel>('attachements_mensuels') || [];
    if (!site || site === 'TOUS') return all;
    return all.filter(a => a.site === site);
  }

  async saveAttachementMensuel(data: AttachementMensuel) {
    const list = this.getAttachementsMensuels();
    const idx = list.findIndex(a => a.id === data.id);
    if (idx > -1) list[idx] = data;
    else list.push(data);
    this.save('attachements_mensuels', list);
    await this.pushToFirebase('attachements_mensuels', data);
  }

  async saveEquipementEtalonnage(data: EquipementCritiqueEtalonnage) {
    const list = this.getEquipementsEtalonnage();
    const idx = list.findIndex(e => e.id === data.id);
    if (idx > -1) list[idx] = data;
    else list.push(data);
    this.save('equipements_etalonnage', list);
    await this.pushToFirebase('equipements_etalonnage', data);
  }

  // ─── ISO CERTIFICATION ENGINE ─────────────────────────
  getDialogues(): DialogueSecurite[] {
    const list = this.get<DialogueSecurite>('dialogues') || [];
    return list;
  }

  async updateDialogue(id: string, updates: Partial<DialogueSecurite>): Promise<void> {
    const data = this.getDialogues();
    const idx = data.findIndex(i => i.id === id);
    if (idx > -1) {
      const updated = { ...data[idx], ...updates, synced: false };
      data[idx] = updated;
      this.save('dialogues', data);
      try {
        const cleanUpdates = this.clean(updates);
        await updateDoc(doc(firestore, 'dialogues', id), cleanUpdates);
        const dataLatest = this.getDialogues();
        const latestIdx = dataLatest.findIndex(i => i.id === id);
        if (latestIdx > -1) {
          dataLatest[latestIdx].synced = true;
          this.save('dialogues', dataLatest);
        }
      } catch (e) {
        console.warn(`=== DIAGNOSTIC === Échec de updateDialogue pour ${id}, fallback local`, e);
      }
    }
  }

  async deleteDialogue(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer dialogues/${id}`);
      return false;
    }
    try {
      await deleteDoc(doc(firestore, 'dialogues', id));
      const current = this.getDialogues();
      this.save('dialogues', current.filter(d => d.id !== id));
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour dialogues/${id}:`, e);
      return false;
    }
  }

  getIsoScores(): IsoScoreResult[] {
    return this.get<IsoScoreResult>('iso_scores');
  }

  private getEndOfMonthDate(mois: string): Date {
    const parts = (mois || "").split("-").map(Number);
    const y = parts[0] || new Date().getFullYear();
    const m = parts[1] || (new Date().getMonth() + 1);
    return new Date(y, m, 0, 23, 59, 59);
  }

  private getEndOfMonthDateStr(mois: string): string {
    const parts = (mois || "").split("-").map(Number);
    const y = parts[0] || new Date().getFullYear();
    const m = parts[1] || (new Date().getMonth() + 1);
    const lastDay = new Date(y, m, 0).getDate();
    const monthStr = String(m).padStart(2, "0");
    const dayStr = String(lastDay).padStart(2, "0");
    return `${y}-${monthStr}-${dayStr}`;
  }

  private normalizeStatut(val?: string): string {
    return (val || "").trim().replace(/[\s_-]+/g, "_").toUpperCase();
  }

  private getApplicableEnvObligations(
    site: Site | 'TOUS',
    mois: string,
    allLoiEvaluations: LoiEvaluation[],
    allExigences: ExigenceConformite[]
  ): { loisApplicables: LoiEvaluation[]; exigencesApplicables: ExigenceConformite[] } {
    const isAllSites = site === 'TOUS';
    const endOfMonth = this.getEndOfMonthDate(mois);
    const endOfMonthStr = this.getEndOfMonthDateStr(mois);

    const targetEndLegal = new Date(endOfMonth);
    targetEndLegal.setMonth(targetEndLegal.getMonth() - PERIODE_REVUE_LEGALE_MOIS);
    const twelveMonthsAgoLegalStr = targetEndLegal.toISOString().slice(0, 10);

    const targetEndExig = new Date(endOfMonth);
    targetEndExig.setMonth(targetEndExig.getMonth() - PERIODE_REVUE_EXIGENCES_MOIS);
    const twelveMonthsAgoExigStr = targetEndExig.toISOString().slice(0, 10);

    const envLawIds = new Set(LAWS_DATA.filter(l => CATEGORIES_LOIS_ENV.includes(l.category)).map(l => l.id));

    // Lois : chantier (ou TOUS), catégorie environnementale, applicable = OUI, date de détermination sous PERIODE_REVUE_LEGALE_MOIS mois
    const loisApplicables = allLoiEvaluations.filter(e => {
      const matchSite = isAllSites || e.site === site;
      const isEnvLaw = envLawIds.has(e.lawId);
      const isAppOui = e.applicable === 'OUI';
      const inWindow = Boolean(e.dateDetermination && e.dateDetermination <= endOfMonthStr && e.dateDetermination >= twelveMonthsAgoLegalStr);
      return matchSite && isEnvLaw && isAppOui && inWindow;
    });

    // Exigences : chantier ou TOUS, actives, type EXIGENCE, applicable = OUI, détermination sous PERIODE_REVUE_EXIGENCES_MOIS mois
    const exigencesApplicables = allExigences.filter(e => {
      const matchSite = isAllSites || e.site === site || e.site === 'TOUS';
      const isExig = e.kind === 'EXIGENCE' && e.actif !== false;
      const isAppOui = e.applicable === 'OUI';
      const inWindow = Boolean(e.dateDetermination && e.dateDetermination <= endOfMonthStr && e.dateDetermination >= twelveMonthsAgoExigStr);
      return matchSite && isExig && isAppOui && inWindow;
    });

    return { loisApplicables, exigencesApplicables };
  }

  private calculateDocumentScore(
    site: Site | 'TOUS',
    normePrefix: '45001' | '14001' | '9001',
    pointsMax: number,
    clauseId?: string,
    cachedDocs?: DocumentIso[],
    refDateStr?: string
  ): { score: number; detail: string; preuves: string[] } {
    // 1. Récupérer la liste des templates obligatoires applicables pour cette norme et ce site
    const templatesObligatoires = DOCUMENTS_OBLIGATOIRES.filter(t =>
      t.obligatoire !== false &&
      t.clauseId.startsWith(normePrefix) &&
      (!clauseId || t.clauseId === clauseId) &&
      (site === 'TOUS' || t.site === 'TOUS' || t.site === site)
    );

    const total = templatesObligatoires.length;

    if (total === 0) {
      return {
        score: 0,
        detail: 'Aucun document ISO obligatoire défini pour cette norme',
        preuves: ['Aucun modèle documentaire obligatoire configuré']
      };
    }

    // 2. Récupérer les documents enregistrés en base pour ce site (ou utiliser le cache s'il est fourni)
    const docs = cachedDocs || this.getDocumentsIso(site === 'TOUS' ? undefined : site);

    // 3. Vérifier pour chaque template obligatoire s'il existe un document conforme (statut EN_VIGUEUR)
    const templatesConformes: DocumentTemplate[] = [];
    const templatesManquants: DocumentTemplate[] = [];

    const cutoffDateStr = refDateStr || new Date().toISOString().slice(0, 10);
    for (const template of templatesObligatoires) {
      const clauseTemplates = DOCUMENTS_OBLIGATOIRES.filter(t => t.clauseId === template.clauseId);
      const isSingleClauseTemplate = clauseTemplates.length === 1;

      const matchDoc = docs.find(d => {
        if (d.statut !== 'EN_VIGUEUR') return false;
        if (d.clauseId !== template.clauseId) return false;
        // Vérification de maîtrise documentaire (Clause 7.5.3) : un document périmé ne compte plus comme conforme
        const dateRevision = (d as any).dateProchaineRevision || d.dateProchRevision;
        if (dateRevision && dateRevision < cutoffDateStr) return false;

        const siteMatch = d.site === template.site || d.site === 'TOUS' || template.site === 'TOUS' || (site !== 'TOUS' && d.site === site);
        if (!siteMatch) return false;

        if (isSingleClauseTemplate) return true;

        const dTitre = (d.titre || '').trim().toLowerCase();
        const tTitre = (template.titre || '').trim().toLowerCase();
        return dTitre === tTitre || dTitre.includes(tTitre) || tTitre.includes(dTitre);
      });

      if (matchDoc) {
        templatesConformes.push(template);
      } else {
        templatesManquants.push(template);
      }
    }

    const conformesCount = templatesConformes.length;

    // 4. Calcul du score sur la base des documents réellement obligatoires
    const ratio = conformesCount / total;
    const score = Math.round(ratio * pointsMax * 10) / 10;

    // 5. Informations de preuves et détails
    const labelRequis = clauseId ? `requis pour la clause ${clauseId}` : `requis pour la norme ISO ${normePrefix}`;
    const preuves: string[] = [
      `${conformesCount} document(s) obligatoire(s) EN VIGUEUR sur ${total} ${labelRequis}`
    ];

    if (templatesManquants.length > 0) {
      // Identifier les templates pour lesquels un document EN_VIGUEUR existe mais dont la révision est échue
      const perimes = templatesManquants.filter(template => {
        return docs.some(d => {
          const dateRevision = (d as any).dateProchaineRevision || d.dateProchRevision;
          return d.clauseId === template.clauseId && 
            d.statut === 'EN_VIGUEUR' && 
            Boolean(dateRevision && dateRevision < cutoffDateStr);
        });
      });

      const nonCrees = templatesManquants.filter(t => !perimes.includes(t));

      if (nonCrees.length > 0) {
        preuves.push(`${nonCrees.length} document(s) manquant(s) (non créés) : ${nonCrees.map(t => t.titre).join(', ')}`);
      }
      if (perimes.length > 0) {
        preuves.push(`${perimes.length} document(s) périmé(s) (date de révision dépassée, clause 7.5.3) : ${perimes.map(t => t.titre).join(', ')}`);
      }
    }

    const obsoletes = docs.filter(d => (d.clauseId || '').startsWith(normePrefix) && (!clauseId || d.clauseId === clauseId) && d.statut === 'OBSOLETE');
    if (obsoletes.length > 0) {
      preuves.push(`${obsoletes.length} document(s) OBSOLÈTE(S) en base — révision requise`);
    }

    return {
      score,
      detail: `Conformité documentaire : ${conformesCount}/${total} document(s) en vigueur`,
      preuves
    };
  }

  private isPlanActionSST(
    p: PlanAction,
    anomalies: Anomaly[],
    audits: Audit[],
    fournisseurs: Fournisseur[]
  ): boolean {
    const nonSstCategories = ['Qualité', 'QUALITE', 'Production', 'Matériel', 'Équipement', 'Environnement', 'ENV'];
    if (p.originType === 'ANOMALIE') {
      const anom = anomalies.find(a => a.id === p.originId);
      if (!anom) return true; // anomalie introuvable → SST
      return !nonSstCategories.includes(anom.categorie);
    }
    if (p.originType === 'AUDIT') {
      const audit = audits.find(a => a.id === p.originId);
      if (!audit) return true;
      return !audit.portee || audit.portee === 'SECURITE' || audit.portee === 'MULTIPLE';
    }
    if (p.originType === 'FOURNISSEUR') {
      const fourn = fournisseurs.find(f => f.id === p.originId);
      if (!fourn) return true;
      return fourn.typeRisque === 'SECURITE' || (fourn as any).typeRisque === 'MULTIPLE';
    }
    // INCIDENT, AVERTISSEMENT, VGP, URGENCE, COORDINATION, MANUEL : SST
    return true;
  }

  async calculateISO45001Score(site: Site | 'TOUS', mois: string): Promise<IsoScoreResult> {
    const clauses = ISO_CLAUSES_MAP.filter(c => c.norme === 'ISO_45001');
    const byClause: IsoClauseScore[] = [];

    const isAllSites = site === 'TOUS';
    const numSites = isAllSites ? 5 : 1;
    const siteFilter = site === 'TOUS' ? undefined : site;

    // Pré-chargement des collections en mémoire une seule fois pour éliminer les re-lectures localStorage répétitives
    const allDocs = this.getDocumentsIso(siteFilter);
    const allCommunicationsExternes = this.getCommunicationsExternes();
    const endOfMonthDateStr = this.getEndOfMonthDateStr(mois);
    const allDialogues = this.getDialoguesConsolides(['SECURITE']);
    const allSensibilisations = this.getSensibilisations();
    const allAnomalies = this.getAnomalies();
    const allPlanActions = this.getPlanActions();
    const allPermis = this.getPermisTravail(siteFilter);
    const allFournisseurs = this.getFournisseurs(siteFilter);
    const allAlerts = this.getEmergencyAlerts();
    const allStats = this.getStatsHeures();
    const allEquipements = this.getEquipementsEtalonnage(siteFilter);
    const allTravailleurs = this.getTravailleurs();
    const allAudits = this.getAudits();
    const allIsoScores = this.getIsoScores();
    const allEvenements = this.getEvenements();
    const allRisques = this.getRegistreRisques(siteFilter);
    const allObjectifs = this.getObjectifsCibles(siteFilter);
    const allChangements = this.getChangementsSme(siteFilter);
    const allRevues = this.getRevuesDirection(siteFilter);
    const allVehicleChecks = this.getVehicleChecks();
    const allLoiEvaluations = this.getLoiEvaluations();
    const allExercicesUrgence = this.getExercicesUrgence();
    const allCoordinations = this.getCoordinationsSite();

    for (const clause of clauses) {
      let scoreObtenu = 0;
      let detail = '';
      let preuves: string[] = [];

      if (clause.id === '45001-4.1') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-4.1', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-4.2') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-4.2', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-4.3') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-4.3', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-4.4') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-4.4', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-5.1') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-5.1', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-5.2') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-5.2', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-5.3') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-5.3', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-5.4') {
        const limiteControle = "Les autres sujets de consultation de 5.4 d) ne sont pas mesurés.";

        // Composante 1 (60 %) : Dialogues de sécurité (logique actuelle)
        const targetDialogues = (clause.objectifMensuel?.parSite || 8) * numSites;
        const dialogues = allDialogues.filter(d => {
          const matchSite = isAllSites || d.site === site;
          const matchDate = Boolean(d.date && d.date.startsWith(mois));
          const matchStatut = !d.statut || d.statut === 'FAIT';
          return matchSite && matchDate && matchStatut;
        });
        const nbDialogues = dialogues.length;
        const ratioQuantite = Math.min(nbDialogues / Math.max(targetDialogues, 1), 1);

        // Boucle fermée consultation → participation
        const avecBoucleFermee = dialogues.filter(d => 
          d.commentairesSalaries && d.commentairesSalaries.trim().length > 0 && 
          d.actionsRetenues && d.actionsRetenues.trim().length > 0
        ).length;
        const ratioBoucleFermee = nbDialogues > 0 ? (avecBoucleFermee / nbDialogues) : 0;
        const ratioDialogues = (ratioQuantite * 0.5) + (ratioBoucleFermee * 0.5);

        // Composante 2 (40 %) : Part des risques SÉCURITÉ actifs avec travailleursConsultes >= 5 car. (aucun risque → 0)
        const risquesSecuriteActifs = allRisques.filter(r =>
          (isAllSites || r.site === site) &&
          (r.typeRisque === 'SECURITE' || !r.typeRisque || (r as any).typeRisque === 'MULTIPLE') &&
          (r.natureRisqueOpportunite ?? 'RISQUE') === 'RISQUE' &&
          r.statut === 'ACTIF'
        );
        const totalRisquesActifs = risquesSecuriteActifs.length;
        let risquesConsultes = 0;
        let ratioRisques = 0;

        if (totalRisquesActifs > 0) {
          risquesConsultes = risquesSecuriteActifs.filter(r =>
            Boolean(r.travailleursConsultes && r.travailleursConsultes.trim().length >= 5)
          ).length;
          ratioRisques = risquesConsultes / totalRisquesActifs;
        }

        const ratioFinal = (0.60 * ratioDialogues) + (0.40 * ratioRisques);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

        detail = `Dialogues sécurité (60%) : ${nbDialogues}/${targetDialogues} (${Math.round(ratioQuantite * 100)}%), boucle fermée avis/action : ${avecBoucleFermee}/${nbDialogues || 1} (${Math.round(ratioBoucleFermee * 100)}%) · Consultation risques SST actifs (40%) : ${risquesConsultes}/${totalRisquesActifs} (${Math.round(ratioRisques * 100)}%)`;

        preuves = [
          `Dialogues de sécurité (60%) : ${nbDialogues}/${targetDialogues} réalisés (${Math.round(ratioQuantite * 100)}%)`,
          nbDialogues > 0 
            ? `Boucle fermée (Clause 5.4) : ${avecBoucleFermee}/${nbDialogues} dialogues avec avis des salariés documenté ET action retenue tracée`
            : "Aucun dialogue réalisé — preuve de participation impossible à établir",
          totalRisquesActifs > 0
            ? `Participation à l'évaluation des risques (§5.4 e 2, 40%) : ${risquesConsultes}/${totalRisquesActifs} risque(s) sécurité actif(s) avec travailleurs consultés tracés (≥5 car.)`
            : "Participation à l'évaluation des risques (§5.4 e 2, 40%) : 0 risque sécurité actif dans le registre (0%)",
          limiteControle
        ];
      } else if (clause.id === '45001-7.2') {
        const targetEnd = this.getEndOfMonthDate(mois);
        const targetEndStr = targetEnd.toISOString().slice(0, 10);
        const targetStart = new Date(targetEnd);
        targetStart.setMonth(targetStart.getMonth() - PERIODE_COMPETENCE_EFFICACITE_MOIS);
        const targetStartStr = targetStart.toISOString().slice(0, 10);

        const limiteControle = "La capacité à identifier les dangers et les compétences métier (forage, tir) ne sont pas enregistrées dans l'application.";

        // A (40%) : Habilitations (travailleurs actif !== false : ≥ 1 habilitation et aucune dateExpiration dépassée à la fin du mois ; aucun travailleur → A = 0)
        const travailleurs = allTravailleurs.filter(t => (isAllSites || t.site === site) && t.actif !== false);
        let ratioA = 0;
        let travailleursConformes = 0;

        if (travailleurs.length > 0) {
          travailleursConformes = travailleurs.filter(t => {
            if (!t.habilitations || t.habilitations.length === 0) return false;
            return t.habilitations.every(h => !h.dateExpiration || h.dateExpiration.slice(0, 10) >= targetEndStr);
          }).length;
          ratioA = travailleursConformes / travailleurs.length;
        }

        // B (30%) : Sessions COMPETENCE FAIT du mois vs la cible actuelle
        const targetCompetence = (clause.objectifMensuel?.parSite || 4) * numSites;
        const sessionsCompetenceMois = allSensibilisations.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchDate = Boolean(s.date && s.date.startsWith(mois));
          const isDone = s.statut === 'FAIT' || (s as any).statut === 'EFFECTUE';
          const isCompetence = s.objet === 'COMPETENCE';
          return matchSite && matchDate && isDone && isCompetence;
        });
        const nbCompetenceMois = sessionsCompetenceMois.length;
        const ratioB = Math.min(nbCompetenceMois / Math.max(targetCompetence, 1), 1);

        // C (30%) : Part des sessions COMPETENCE de la période (12 mois) avec efficaciteEvaluee === true (aucune session → 0)
        const sessionsCompetence12Mois = allSensibilisations.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const isDone = s.statut === 'FAIT' || (s as any).statut === 'EFFECTUE';
          const isCompetence = s.objet === 'COMPETENCE';
          if (!matchSite || !isDone || !isCompetence) return false;
          const sDate = s.date ? s.date.slice(0, 10) : '';
          return sDate >= targetStartStr && sDate <= targetEndStr;
        });
        const totalCompetence12Mois = sessionsCompetence12Mois.length;
        const avecEfficacite = sessionsCompetence12Mois.filter(s => s.efficaciteEvaluee === true).length;
        const ratioC = totalCompetence12Mois > 0 ? (avecEfficacite / totalCompetence12Mois) : 0;

        // Score pondéré 40 / 30 / 30
        const ratioFinal = (0.40 * ratioA) + (0.30 * ratioB) + (0.30 * ratioC);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

        detail = `Habilitations valides (40%) : ${travailleursConformes}/${travailleurs.length} (${Math.round(ratioA * 100)}%), Sessions compétence du mois (30%) : ${nbCompetenceMois}/${targetCompetence} (${Math.round(ratioB * 100)}%), Efficacité évaluée sur 12 mois (30%) : ${avecEfficacite}/${totalCompetence12Mois} (${Math.round(ratioC * 100)}%)`;

        preuves = [
          `Habilitations valides à fin de mois (40%) : ${travailleursConformes}/${travailleurs.length} travailleur(s) actif(s) avec ≥ 1 habilitation et aucune date d'expiration dépassée au ${targetEndStr}`,
          `Sessions d'acquisition de compétences (30%) : ${nbCompetenceMois}/${targetCompetence} session(s) compétence réalisée(s) ce mois`,
          totalCompetence12Mois > 0
            ? `Évaluation de l'efficacité (30%) : ${avecEfficacite}/${totalCompetence12Mois} session(s) compétence avec efficacité évaluée sur les 12 derniers mois`
            : "Évaluation de l'efficacité (30%) : Aucune session compétence réalisée sur les 12 derniers mois (0%)",
          limiteControle
        ];
      } else if (clause.id === '45001-7.3') {
        const targetEnd = this.getEndOfMonthDate(mois);
        const targetEndStr = targetEnd.toISOString().slice(0, 10);
        const targetStart73 = new Date(targetEnd);
        targetStart73.setMonth(targetStart73.getMonth() - PERIODE_COUVERTURE_SUJETS_73_MOIS);
        const targetStart73Str = targetStart73.toISOString().slice(0, 10);

        // A (50%) : Sessions SENSIBILISATION_SST (ou objet absent = historique) FAIT du mois vs la cible
        const targetSensib = (clause.objectifMensuel?.parSite || 4) * numSites;
        const sensibsMois = allSensibilisations.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchDate = Boolean(s.date && s.date.startsWith(mois));
          const isDone = s.statut === 'FAIT' || (s as any).statut === 'EFFECTUE';
          const isSensibSST = s.objet === 'SENSIBILISATION_SST' || !s.objet;
          const matchNorme = !s.norme || s.norme === 'SECURITE' || s.norme === 'MULTIPLE';
          return matchSite && matchDate && isDone && isSensibSST && matchNorme;
        });
        const nbSensibMois = sensibsMois.length;
        const ratioA = Math.min(nbSensibMois / Math.max(targetSensib, 1), 1);

        // B (50%) : Couverture des 6 sujets sur 12 mois / 6 (suppression de la détection par mots-clés d'anomalies)
        const sensibs12Mois = allSensibilisations.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const isDone = s.statut === 'FAIT' || (s as any).statut === 'EFFECTUE';
          const matchNorme = !s.norme || s.norme === 'SECURITE' || s.norme === 'MULTIPLE';
          if (!matchSite || !isDone || !matchNorme) return false;
          const sDate = s.date ? s.date.slice(0, 10) : '';
          return sDate >= targetStart73Str && sDate <= targetEndStr;
        });

        const SUJETS_OBLIGATOIRES = [
          'POLITIQUE_OBJECTIFS',
          'CONTRIBUTION',
          'CONSEQUENCES_NC',
          'INCIDENTS_ENQUETES',
          'DANGERS_RISQUES',
          'DROIT_RETRAIT'
        ] as const;

        const sujetsCouverts = new Set<string>();
        sensibs12Mois.forEach(s => {
          if (Array.isArray(s.sujets73)) {
            s.sujets73.forEach(sj => {
              if (SUJETS_OBLIGATOIRES.includes(sj as any)) {
                sujetsCouverts.add(sj);
              }
            });
          }
        });

        const nbSujetsCouverts = sujetsCouverts.size;
        const ratioB = nbSujetsCouverts / 6;

        // Score pondéré 50 / 50
        const ratioFinal = (0.50 * ratioA) + (0.50 * ratioB);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

        detail = `Sensibilisations SST du mois (50%) : ${nbSensibMois}/${targetSensib} (${Math.round(ratioA * 100)}%), Couverture 6 sujets normatifs 12 mois (50%) : ${nbSujetsCouverts}/6 (${Math.round(ratioB * 100)}%)`;

        preuves = [
          `Séances de sensibilisation SST du mois (50%) : ${nbSensibMois}/${targetSensib} séance(s) réalisée(s) (statut FAIT)`,
          `Couverture des 6 sujets ISO 45001 §7.3 sur 12 mois glissants (50%) : ${nbSujetsCouverts}/6 sujet(s) traité(s) (${Array.from(sujetsCouverts).join(', ') || 'aucun sujet tracé'})`
        ];
      } else if (clause.id === '45001-7.4') {
        // Communication interne (Clause 7.4.2, 70 %) & externe (Clause 7.4.3, 30 %)
        const target = (clause.objectifMensuel?.parSite || 8) * numSites;
        const items = allDialogues.filter(d => {
          const matchSite = isAllSites || d.site === site;
          const matchDate = Boolean(d.date && d.date.startsWith(mois));
          const matchStatut = !d.statut || d.statut === 'FAIT';
          return matchSite && matchDate && matchStatut;
        });
        const nbRealise = items.length;
        const ratioDialogues = Math.min(nbRealise / Math.max(target, 1), 1);

        // Fenêtre temporelle de 12 mois glissants pour la communication externe (ISO 45001 §7.4.3)
        const targetEnd74 = this.getEndOfMonthDate(mois);
        const targetEnd74Str = targetEnd74.toISOString().slice(0, 10);
        const targetStart74 = new Date(targetEnd74);
        targetStart74.setMonth(targetStart74.getMonth() - PERIODE_COMMUNICATION_SST_MOIS);
        const targetStart74Str = targetStart74.toISOString().slice(0, 10);

        const targetSites: Site[] = isAllSites
          ? ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER']
          : [site as Site];

        const commsSecu12Mois = allCommunicationsExternes.filter(c => {
          const isSecuNorme = c.norme === 'SECURITE' || c.norme === 'MULTIPLE';
          const isConsignee = c.decisionConsignee === true;
          if (!isSecuNorme || !isConsignee) return false;
          const cDate = c.date ? c.date.slice(0, 10) : '';
          return cDate >= targetStart74Str && cDate <= targetEnd74Str;
        });

        const sitesAvecCommExterne = targetSites.filter(s => {
          return commsSecu12Mois.some(c => c.site === s || (c.site as any) === 'TOUS');
        });
        const ratioExterne = targetSites.length > 0 ? (sitesAvecCommExterne.length / targetSites.length) : 0;

        const ratioFinal = (ratioDialogues * 0.7) + (ratioExterne * 0.3);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
        detail = `Communication interne (70%) : ${nbRealise}/${target} dialogues (${Math.round(ratioDialogues * 100)}%), communication externe (30%) : ${sitesAvecCommExterne.length}/${targetSites.length} site(s) avec au moins une communication consignée sur 12 mois (${Math.round(ratioExterne * 100)}%)`;
        preuves = [
          `Communication interne (7.4.2, 70%) : ${nbRealise}/${target} dialogues de sécurité réalisés (${Math.round(ratioDialogues * 100)}%)`,
          `Communication externe (7.4.3) : ${sitesAvecCommExterne.length}/${targetSites.length} site(s) avec au moins une communication consignée sur 12 mois (${sitesAvecCommExterne.join(', ') || 'aucun'})`,
          `Fenêtre d'évaluation externe : ${PERIODE_COMMUNICATION_SST_MOIS} mois glissants`
        ];
      } else if (clause.id === '45001-8.1') {
        // Planification opérationnelle & Maîtrise (PTW - Clause 8.1.1 + VGP - 8.1 + CAPA + Coordination 8.1.1)
        const items = allPlanActions.filter(p => {
          const matchSite = isAllSites || p.site === site;
          const matchDate = Boolean(p.createdAt && p.createdAt.startsWith(mois));
          const matchSST = this.isPlanActionSST(p, allAnomalies, allAudits, allFournisseurs);
          return matchSite && matchDate && matchSST;
        });
        const total = items.length;
        let scoreRatioCapa = 0;
        let detailCapa = "Aucune CAPA créée ce mois (composante non applicable, poids reporté)";
        let preuvesCapa: string[] = ["Maîtrise opérationnelle CAPA : Aucune CAPA créée ce mois (composante non applicable, poids reporté)"];

        if (total > 0) {
          const todayDateStr = new Date().toISOString().slice(0, 10);
          const evalDateStr = this.getEndOfMonthDateStr(mois);
          const refDateStr = todayDateStr < evalDateStr ? todayDateStr : evalDateStr;

          const fermees = items.filter(p => p.statut === 'TERMINE' || (p as any).statut === 'RESOLU' || (p as any).statut === 'CLOTURE').length;
          const enCoursNonEchues = items.filter(p => {
            const isFinished = p.statut === 'TERMINE' || (p as any).statut === 'RESOLU' || (p as any).statut === 'CLOTURE';
            if (isFinished) return false;
            if (!p.delai) return true;
            return p.delai >= refDateStr;
          }).length;
          const enRetard = total - fermees - enCoursNonEchues;

          // Clôturées : 100% de valeur, En cours dans les délais : 90% de valeur, En retard : 0%
          const baseRatio = Math.min(((fermees * 1.0) + (enCoursNonEchues * 0.90)) / total, 1);
          scoreRatioCapa = baseRatio;
          detailCapa = `${fermees} CAPA clôturée(s), ${enCoursNonEchues} en cours dans les délais, ${enRetard} en retard sur ${total} active(s)`;
          preuvesCapa = [
            `Taux de maîtrise opérationnelle CAPA : ${Math.round(scoreRatioCapa * 100)}%`,
            `Détail CAPA : ${fermees} terminée(s), ${enCoursNonEchues} conforme(s) au planning, ${enRetard} hors délai(s)`
          ];
        }

        // Évaluation des Permis de Travail (PTW - Clause 8.1.1 Travaux à haut risque)
        const refDateStr = this.getEndOfMonthDateStr(mois);
        const permis = allPermis.filter(p => {
          const matchDate = Boolean(p.dateEmission && p.dateEmission.startsWith(mois));
          return matchDate;
        });
        const permisConformes = permis.filter(p => isPermisConforme(p)).length;
        const permisExpiresActifs = allPermis.filter(p => 
          p.statut === 'EMIS' && p.dateExpiration < refDateStr
        ).length;
        
        let ratioPTW = permis.length > 0 ? (permisConformes / permis.length) : 0;
        // Pénalité sévère si des permis expirés sont encore actifs (non clôturés = danger critique)
        if (permisExpiresActifs > 0) {
          ratioPTW = Math.max(0, ratioPTW - (permisExpiresActifs * 0.20));
        }

        // Composante VGP : État de conformité des contrôles engins (VehicleCheck) — Clause 8.1
        const vgpItems = allVehicleChecks.filter(v => {
          const matchSite = isAllSites || v.site === site;
          const matchDate = Boolean(v.date && v.date.startsWith(mois));
          return matchSite && matchDate;
        });
        let ratioVGP = 0;
        let vgpDetail = "0 contrôle VGP engin ce mois (composante non applicable, poids reporté)";
        if (vgpItems.length > 0) {
          const vgpConformes = vgpItems.filter(v => v.items.length > 0 && v.items.every(it => it.conforme)).length;
          ratioVGP = vgpConformes / vgpItems.length;
          vgpDetail = `${vgpConformes}/${vgpItems.length} contrôle(s) VGP engin sans anomalie ce mois (${Math.round(ratioVGP * 100)}%)`;
        }

        // Composante Coordination (Clause 8.1.1 in fine - multi-employeurs) : part des sites ayant ≥ 1 enregistrement dans les 12 derniers mois
        const targetEnd = this.getEndOfMonthDate(mois);
        const targetEndStr = targetEnd.toISOString().slice(0, 10);
        const targetStartCoord = new Date(targetEnd);
        targetStartCoord.setMonth(targetStartCoord.getMonth() - PERIODE_REFERENCE_COORDINATION_MOIS);
        const targetStartCoordStr = targetStartCoord.toISOString().slice(0, 10);

        const sitesCibles = isAllSites ? (['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'] as Site[]) : [site as Site];
        const sitesAvecCoordination = sitesCibles.filter(s => {
          return allCoordinations.some(c => {
            if (c.site !== s) return false;
            const cDate = c.date ? c.date.slice(0, 10) : '';
            return cDate >= targetStartCoordStr && cDate <= targetEndStr;
          });
        }).length;
        const ratioCoordination = sitesCibles.length > 0 ? (sitesAvecCoordination / sitesCibles.length) : 0;

        // Pondération dynamique sans valeur par défaut (Rule 3) :
        // CAPA (40%) : non applicable si 0 active (poids reporté)
        // VGP (15%) : non applicable si 0 contrôle (poids reporté)
        // PTW (25%) et Coordination (20%) : critères obligatoires (sans donnée = 0)
        const isCapaApplicable = total > 0;
        const isVgpApplicable = vgpItems.length > 0;
        const pCapa = 0.40;
        const pPtw = 0.25;
        const pVgp = 0.15;
        const pCoord = 0.20;

        let sommePoids = 0;
        let sommeProduits = 0;

        if (isCapaApplicable) {
          sommePoids += pCapa;
          sommeProduits += pCapa * scoreRatioCapa;
        }
        sommePoids += pPtw;
        sommeProduits += pPtw * ratioPTW;

        if (isVgpApplicable) {
          sommePoids += pVgp;
          sommeProduits += pVgp * ratioVGP;
        }
        sommePoids += pCoord;
        sommeProduits += pCoord * ratioCoordination;

        const ratioFinal = sommePoids > 0 ? (sommeProduits / sommePoids) : 0;
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

        const ptwDetail = permis.length > 0 
          ? `${permisConformes}/${permis.length} permis avec la condition requise validée, aucune condition refusée et chaque condition renseignée (Oui, Non ou Sans objet) (${Math.round((permisConformes / permis.length) * 100)}%)`
          : "Aucun permis de travail émis ce mois — exigence non démontrée (absence de traçabilité des travaux à haut risque, clause 8.1.1)";

        const expirationAlerte = permisExpiresActifs > 0 ? ` ⚠️ ALERTE : ${permisExpiresActifs} permis expiré(s) encore actif(s)` : "";

        const pctCapa = isCapaApplicable ? `${Math.round((pCapa / sommePoids) * 100)}%` : 'non applicable';
        const pctPtw = `${Math.round((pPtw / sommePoids) * 100)}%`;
        const pctVgp = isVgpApplicable ? `${Math.round((pVgp / sommePoids) * 100)}%` : 'non applicable';
        const pctCoord = `${Math.round((pCoord / sommePoids) * 100)}%`;

        detail = `CAPA (${pctCapa}) : ${detailCapa} | PTW (${pctPtw}) : ${ptwDetail} | VGP (${pctVgp}) : ${vgpDetail} | Coord (${pctCoord}) : ${sitesAvecCoordination}/${sitesCibles.length} site(s)${expirationAlerte}`;
        preuves = [
          ...preuvesCapa,
          permis.length > 0
            ? `Permis de Travail (8.1.1) : ${permisConformes}/${permis.length} permis avec la condition requise validée, aucune condition refusée et chaque condition renseignée (Oui, Non ou Sans objet) (${Math.round((permisConformes / permis.length) * 100)}%)`
            : `Permis de Travail (8.1.1) : Aucun permis de travaux à haut risque émis sur la période (note 0%)`,
          isVgpApplicable
            ? `Contrôles engins VGP (8.1) : ${vgpDetail}`
            : "Contrôles engins VGP (8.1) : Aucun contrôle VGP engin ce mois (composante non applicable, poids reporté)",
          `Coordination avec le donneur d'ordre et intervenants extérieurs (Clause 8.1.1) : ${sitesAvecCoordination}/${sitesCibles.length} site(s) avec ≥ 1 coordination sur 12 mois glissants (${Math.round(ratioCoordination * 100)}%)`,
          ...(permisExpiresActifs > 0 
            ? [`SIGNAL CRITIQUE : ${permisExpiresActifs} permis expiré(s) encore actif(s) sans clôture formelle — risque majeur pour la maîtrise opérationnelle`]
            : [`Maîtrise des échéances PTW : 0 permis expiré actif non clôturé`]
          )
        ];
      } else if (clause.id === '45001-8.1.2') {
        // Élimination des dangers et réduction des risques SST (Clause 8.1.2)
        const allRisks = allRisques.filter(r => 
          (r.typeRisque === 'SECURITE' || !r.typeRisque || (r as any).typeRisque === 'MULTIPLE') && 
          (r.natureRisqueOpportunite ?? 'RISQUE') === 'RISQUE' &&
          (r.statut === 'ACTIF' || r.statut === 'MAITRISE')
        );

        if (allRisks.length === 0) {
          scoreObtenu = 0;
          detail = "registre des risques absent — hiérarchie des mesures non démontrable";
          preuves = [
            "Aucun risque sécurité actif répertorié pour ce périmètre",
            "Non-conformité clause 8.1.2 : hiérarchie des mesures d'élimination et de réduction des risques non démontrable"
          ];
        } else {
          const criticiteInit = (r: RisqueRegistre) => r.criticiteInitiale ?? (r.probabiliteInitiale * r.graviteInitiale);
          const criticiteRes = (r: RisqueRegistre) => r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle);

          const critRisks = allRisks.filter(r => criticiteInit(r) >= 9);
          const R = critRisks.length > 0 ? critRisks : allRisks;

          // Pour chaque risque de R, retrouver son plan d'action via planActionId
          const capaMap = new Map<string, PlanAction>();
          for (const r of R) {
            if (r.planActionId) {
              const found = allPlanActions.find(p => p.id === r.planActionId);
              if (found) capaMap.set(r.id, found);
            }
          }

          // A (40%) : part de R dont le plan d'action a un typeMesure renseigné
          const countA = R.filter(r => {
            const capa = capaMap.get(r.id);
            return Boolean(capa && capa.typeMesure);
          }).length;
          const ratioA = countA / R.length;

          // B (40%) : part de R dont typeMesure in {ELIMINATION, SUBSTITUTION, INGENIERIE_COLLECTIVE}
          // OU in {ORGANISATIONNELLE, EPI} avec justificationHierarchie >= 15 car.
          const countB = R.filter(r => {
            const capa = capaMap.get(r.id);
            if (!capa || !capa.typeMesure) return false;
            if (capa.typeMesure === 'ELIMINATION' || capa.typeMesure === 'SUBSTITUTION' || capa.typeMesure === 'INGENIERIE_COLLECTIVE') {
              return true;
            }
            if (capa.typeMesure === 'ORGANISATIONNELLE' || capa.typeMesure === 'EPI') {
              return Boolean(capa.justificationHierarchie && capa.justificationHierarchie.trim().length >= 15);
            }
            return false;
          }).length;
          const ratioB = countB / R.length;

          // C (20%) : part de R avec criticiteResiduelle < criticiteInitiale (réduction effective)
          const countC = R.filter(r => criticiteRes(r) < criticiteInit(r)).length;
          const ratioC = countC / R.length;

          const combinedRatio = (0.4 * ratioA) + (0.4 * ratioB) + (0.2 * ratioC);
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;

          detail = `${R.length} risque(s) évalué(s) (clause 8.1.2) : niveau hiérarchique ${countA}/${R.length} (${Math.round(ratioA * 100)}%), niveau supérieur/justifié ${countB}/${R.length} (${Math.round(ratioB * 100)}%), réduction du risque ${countC}/${R.length} (${Math.round(ratioC * 100)}%)`;

          preuves = [
            `Ensemble évalué : ${R.length} risque(s) SST ${critRisks.length > 0 ? "critique(s) (criticité ≥ 9)" : "actif(s)"}`,
            `Composante A (40%) : ${countA}/${R.length} CAPA avec niveau hiérarchique ISO 45001 §8.1.2 renseigné`,
            `Composante B (40%) : ${countB}/${R.length} CAPA de niveau supérieur (élimination, substitution, ingénierie) ou justifiées (≥15 car.)`,
            `Composante C (20%) : ${countC}/${R.length} risque(s) avec réduction effective démontrée (criticité résiduelle < initiale)`
          ];
        }
      } else if (clause.id === '45001-8.1.4') {
        const limiteControle = "Coordination des activités avec les intervenants extérieurs non tracée par fournisseur.";
        const fournisseurs = allFournisseurs.filter(f => f.typeRisque === 'SECURITE' || f.typeRisque === 'MULTIPLE');

        if (fournisseurs.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun prestataire externe évalué côté sécurité — exigence non démontrée (clause 8.1.4 exige une évaluation des risques SST liés aux achats)";
          preuves = [
            "0 prestataire évalué côté sécurité pour ce périmètre",
            limiteControle
          ];
        } else {
          const refDateStr = this.getEndOfMonthDateStr(mois);
          const targetEnd = this.getEndOfMonthDate(mois);
          const target12MonthsAgo = new Date(targetEnd);
          target12MonthsAgo.setMonth(target12MonthsAgo.getMonth() - PERIODE_EVALUATION_CRITIQUE_MOIS);
          const target12MonthsAgoStr = target12MonthsAgo.toISOString().slice(0, 10);

          // 1. « à jour » (§8.1.4.1 Achats) : fournisseurs approuvés à jour de réévaluation
          // Règle prompt : fournisseurs enregistrés mais aucun approuvé → composante « à jour » = 0 (jamais 1), reste applicable.
          const approuves = fournisseurs.filter(f => f.statut === 'APPROUVE' || f.statut === 'APPROUVE_SOUS_CONDITION');
          const aJour = approuves.filter(f => f.dateProchaineReevaluation && f.dateProchaineReevaluation >= refDateStr);
          const valeurAJour = approuves.length > 0 ? (aJour.length / approuves.length) : 0;
          const poidsAJour = 25;

          // 2. « sous-traitance travaux » (§8.1.4.2 Intervenants extérieurs) : critère conformiteSecurite évalué
          // Si aucun sous-traitant travaux, dénominateur vide → non applicable (report de poids selon Rule 3)
          const sousTraitantsTravaux = fournisseurs.filter(f => f.typePrestation === 'SOUS_TRAITANCE_TRAVAUX');
          const stAvecSecu = sousTraitantsTravaux.filter(f =>
            typeof f.criteresEvaluation?.conformiteSecurite === 'number' &&
            !isNaN(f.criteresEvaluation.conformiteSecurite) &&
            f.criteresEvaluation.conformiteSecurite > 0
          );
          const isStApplicable = sousTraitantsTravaux.length > 0;
          const valeurSt = isStApplicable ? (stAvecSecu.length / sousTraitantsTravaux.length) : 0;
          const poidsSt = 25;

          // 3. « critiques suivis » (< 12 mois)
          // Si aucun critique, dénominateur vide → non applicable (report de poids selon Rule 3)
          const critiques = fournisseurs.filter(f => f.criticite === 'CRITIQUE');
          const critiquesSuivis = critiques.filter(f => f.dateEvaluation && f.dateEvaluation >= target12MonthsAgoStr);
          const isCritiquesApplicable = critiques.length > 0;
          const valeurCritiques = isCritiquesApplicable ? (critiquesSuivis.length / critiques.length) : 0;
          const poidsCritiques = 25;

          // 4. « traçabilité CAPA » (rejets / à réévaluer)
          // Si aucun non-conforme, dénominateur vide → non applicable (report de poids selon Rule 3)
          const nonConformes = fournisseurs.filter(f => f.statut === 'REJETE' || f.statut === 'A_REEVALUER');
          const nonConformesTraces = nonConformes.filter(f => Boolean(f.planActionId && f.planActionId.trim()));
          const isNonConformesApplicable = nonConformes.length > 0;
          const valeurNonConformes = isNonConformesApplicable ? (nonConformesTraces.length / nonConformes.length) : 0;
          const poidsNonConformes = 25;

          // Calcul pondéré avec report des composantes non applicables (Rule 3)
          let sommePoids = poidsAJour;
          let sommeValeursPonderees = poidsAJour * valeurAJour;

          if (isStApplicable) {
            sommePoids += poidsSt;
            sommeValeursPonderees += poidsSt * valeurSt;
          }
          if (isCritiquesApplicable) {
            sommePoids += poidsCritiques;
            sommeValeursPonderees += poidsCritiques * valeurCritiques;
          }
          if (isNonConformesApplicable) {
            sommePoids += poidsNonConformes;
            sommeValeursPonderees += poidsNonConformes * valeurNonConformes;
          }

          const ratioFinal = sommePoids > 0 ? (sommeValeursPonderees / sommePoids) : 0;
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

          const partsDetail: string[] = [
            `Fournisseurs approuvés à jour : ${aJour.length}/${approuves.length} (${Math.round(valeurAJour * 100)}%)`
          ];
          if (isStApplicable) {
            partsDetail.push(`Sous-traitance travaux avec critère sécurité : ${stAvecSecu.length}/${sousTraitantsTravaux.length} (${Math.round(valeurSt * 100)}%)`);
          } else {
            partsDetail.push("Sous-traitance travaux : non applicable (0 sous-traitant)");
          }
          if (isCritiquesApplicable) {
            partsDetail.push(`Critiques audités <12m : ${critiquesSuivis.length}/${critiques.length} (${Math.round(valeurCritiques * 100)}%)`);
          } else {
            partsDetail.push("Critiques : non applicable (0 critique)");
          }
          if (isNonConformesApplicable) {
            partsDetail.push(`Traçabilité CAPA : ${nonConformesTraces.length}/${nonConformes.length} (${Math.round(valeurNonConformes * 100)}%)`);
          } else {
            partsDetail.push("Rejets/A réévaluer : non applicable (0 non-conforme)");
          }

          detail = `${fournisseurs.length} prestataire(s) SST géré(s) : ${partsDetail.join(' · ')}`;

          preuves = [
            `Prestataires SST évalués (Clause 8.1.4) : ${fournisseurs.length} prestataire(s) au total`,
            `Achats et réévaluation (§8.1.4.1) : ${aJour.length}/${approuves.length} prestataire(s) approuvé(s) à jour au ${refDateStr}${approuves.length === 0 ? ' (aucun approuvé → composante = 0)' : ''}`,
            isStApplicable
              ? `Intervenants extérieurs (§8.1.4.2) : ${stAvecSecu.length}/${sousTraitantsTravaux.length} sous-traitant(s) de travaux avec critère conformiteSecurite évalué`
              : "Intervenants extérieurs (§8.1.4.2) : Aucun prestataire sous-traitance travaux enregistré (composante non applicable, poids reporté)",
            isCritiquesApplicable
              ? `Suivi prestataires critiques : ${critiquesSuivis.length}/${critiques.length} prestataire(s) critique(s) évalué(s) sur les 12 derniers mois`
              : "Suivi prestataires critiques : Aucun prestataire critique enregistré (composante non applicable, poids reporté)",
            isNonConformesApplicable
              ? `Traçabilité non-conformités : ${nonConformesTraces.length}/${nonConformes.length} rejet(s)/à réévaluer avec plan d'action CAPA rattaché`
              : "Traçabilité non-conformités : Aucun prestataire rejeté/à réévaluer enregistré (composante non applicable, poids reporté)",
            limiteControle
          ];
        }
      } else if (clause.id === '45001-8.2') {
        const targetEnd = this.getEndOfMonthDate(mois);
        const targetEndStr = targetEnd.toISOString().slice(0, 10);
        const targetStartUrg = new Date(targetEnd);
        targetStartUrg.setMonth(targetStartUrg.getMonth() - PERIODE_REFERENCE_URGENCE_MOIS);
        const targetStartUrgStr = targetStartUrg.toISOString().slice(0, 10);

        const sitesCibles = isAllSites ? (['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'] as Site[]) : [site as Site];

        // A (25 %) : sites avec ≥ 1 document clauseId '45001-8.2' en vigueur et révision non échue
        const sitesAvecPlan = sitesCibles.filter(s => {
          return allDocs.some(d => {
            if (d.clauseId !== '45001-8.2') return false;
            if (d.statut !== 'EN_VIGUEUR') return false;
            const matchSite = !d.site || d.site === 'TOUS' || d.site === s;
            if (!matchSite) return false;
            // Révision non échue à fin de mois
            const isNonEchue = !d.dateProchRevision || d.dateProchRevision >= targetEndStr;
            return isNonEchue;
          });
        }).length;
        const ratioA = sitesCibles.length > 0 ? (sitesAvecPlan / sitesCibles.length) : 0;

        // B (20 %) : sites avec ≥ 1 sensibilisation objet === 'URGENCE' FAIT (sur 12 mois)
        const sitesAvecSensibUrg = sitesCibles.filter(s => {
          return allSensibilisations.some(sb => {
            if (sb.site !== s) return false;
            const isDone = sb.statut === 'FAIT' || (sb as any).statut === 'EFFECTUE';
            if (!isDone || sb.objet !== 'URGENCE') return false;
            const sbDate = sb.date ? sb.date.slice(0, 10) : '';
            return sbDate >= targetStartUrgStr && sbDate <= targetEndStr;
          });
        }).length;
        const ratioB = sitesCibles.length > 0 ? (sitesAvecSensibUrg / sitesCibles.length) : 0;

        // C (25 %) : sites avec ≥ 1 exercice de type SUR_TABLE / SIMULATION / EVACUATION (sur 12 mois)
        const sitesAvecExercice = sitesCibles.filter(s => {
          return allExercicesUrgence.some(ex => {
            if (ex.site !== s) return false;
            const isValidType = ex.type === 'SUR_TABLE' || ex.type === 'SIMULATION' || ex.type === 'EVACUATION';
            if (!isValidType) return false;
            const exDate = ex.date ? ex.date.slice(0, 10) : '';
            return exDate >= targetStartUrgStr && exDate <= targetEndStr;
          });
        }).length;
        const ratioC = sitesCibles.length > 0 ? (sitesAvecExercice / sitesCibles.length) : 0;

        // D (15 %) : part des exercices/urgences réelles avec planRevise ou planActionId (aucun exercice → 0)
        const exercicesPeriode = allExercicesUrgence.filter(ex => {
          const matchSite = sitesCibles.includes(ex.site);
          if (!matchSite) return false;
          const exDate = ex.date ? ex.date.slice(0, 10) : '';
          return exDate >= targetStartUrgStr && exDate <= targetEndStr;
        });
        let ratioD = 0;
        let avecRevisionOuAction = 0;
        if (exercicesPeriode.length > 0) {
          avecRevisionOuAction = exercicesPeriode.filter(ex => ex.planRevise === true || Boolean(ex.planActionId)).length;
          ratioD = avecRevisionOuAction / exercicesPeriode.length;
        }

        // E (15 %) : sites avec ≥ 1 enregistrement partiesExternesInformees === true (sur 12 mois)
        const sitesAvecPartiesExternes = sitesCibles.filter(s => {
          return allExercicesUrgence.some(ex => {
            if (ex.site !== s) return false;
            if (!ex.partiesExternesInformees) return false;
            const exDate = ex.date ? ex.date.slice(0, 10) : '';
            return exDate >= targetStartUrgStr && exDate <= targetEndStr;
          });
        }).length;
        const ratioE = sitesCibles.length > 0 ? (sitesAvecPartiesExternes / sitesCibles.length) : 0;

        // Pondération 25% / 20% / 25% / 15% / 15% (aucune composante n'est retirée)
        const ratioFinal = (0.25 * ratioA) + (0.20 * ratioB) + (0.25 * ratioC) + (0.15 * ratioD) + (0.15 * ratioE);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

        // Alertes d'urgence enregistrées (restent en preuves sans points)
        const alerts = allAlerts.filter(a => isAllSites || a.site === site || a.site === 'TOUS');
        const nbAlerts = alerts.length;

        detail = `Plans d'urgence (25%) : ${sitesAvecPlan}/${sitesCibles.length} site(s) (${Math.round(ratioA * 100)}%), Formation urgence (20%) : ${sitesAvecSensibUrg}/${sitesCibles.length} site(s) (${Math.round(ratioB * 100)}%), Exercices périodiques (25%) : ${sitesAvecExercice}/${sitesCibles.length} site(s) (${Math.round(ratioC * 100)}%), Retours d'expérience/CAPA (15%) : ${avecRevisionOuAction}/${exercicesPeriode.length} (${Math.round(ratioD * 100)}%), Tiers informés (15%) : ${sitesAvecPartiesExternes}/${sitesCibles.length} site(s) (${Math.round(ratioE * 100)}%)`;

        preuves = [
          `Plans d'urgence en vigueur non échus (25%) : ${sitesAvecPlan}/${sitesCibles.length} site(s) couvert(s) par un document 45001-8.2 conforme`,
          `Sensibilisations et formations urgence (20%) : ${sitesAvecSensibUrg}/${sitesCibles.length} site(s) avec séance d'urgence réalisée sur 12 mois`,
          `Essais et exercices d'urgence (25%) : ${sitesAvecExercice}/${sitesCibles.length} site(s) avec exercice simulé/table/évacuation réalisé sur 12 mois`,
          exercicesPeriode.length > 0
            ? `Révision du plan / CAPA post-exercice (15%) : ${avecRevisionOuAction}/${exercicesPeriode.length} exercice(s) avec plan révisé ou CAPA engagée`
            : "Révision du plan / CAPA post-exercice (15%) : Aucun exercice réalisé sur la période (0%)",
          `Services de secours et intervenants informés (15%) : ${sitesAvecPartiesExternes}/${sitesCibles.length} site(s) ayant informé les tiers et secours`,
          nbAlerts > 0
            ? `Information : ${nbAlerts} alerte(s) d'urgence tracée(s) dans le registre (conservation de données, sans attribution de points)`
            : "Information : Aucune alerte d'urgence majeure déclenchée sur la période"
        ];
      } else if (clause.id === '45001-9.1') {
        // KPIs sécurité (stats_heures)
        const stats = allStats.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchPeriod = Boolean(s.periode && s.periode.startsWith(mois));
          return matchSite && matchPeriod && (s.heures > 0 || (s as any).locked);
        });
        const sitesWithStatsCount = new Set(stats.map(s => s.site)).size;
        const ratioStats = sitesWithStatsCount / numSites;

        // Étalonnage des équipements critiques de mesure (Clause 9.1.1) — donnée 
        // partagée avec 9001-7.1.5, chevauchement légitime pour un système intégré
        const equipements = allEquipements;
        const ratioEtalonnage = equipements.length > 0 
          ? equipements.filter(e => e.conforme).length / equipements.length 
          : 0;

        const ratioFinal = (ratioStats * 0.6) + (ratioEtalonnage * 0.4);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
        detail = `Stats heures renseignées pour ${sitesWithStatsCount}/${numSites} site(s), équipements critiques de mesure étalonnés : ${equipements.length > 0 ? Math.round(ratioEtalonnage * 100) : 0}% (${equipements.filter(e => e.conforme).length}/${equipements.length})`;
        preuves = [
          `Stats heures saisies pour ${sitesWithStatsCount} site(s) sur ${numSites}`,
          equipements.length > 0 
            ? `Maîtrise métrologique (Clause 9.1.1) : ${equipements.filter(e => e.conforme).length}/${equipements.length} équipements critiques étalonnés`
            : "Aucun équipement critique de mesure enregistré — non-conformité clause 9.1.1"
        ];
      } else if (clause.id === '45001-9.1.2') {
        // Évaluation de la conformité réglementaire SST (Clause 9.1.2) : 40% conformité légale + 30% registre documentaire + 30% aptitude médicale
        const endOfMonth = this.getEndOfMonthDate(mois);
        const endOfMonthStr = this.getEndOfMonthDateStr(mois);
        const twelveMonthsAgo = new Date(endOfMonth);
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - PERIODE_REVUE_LEGALE_MOIS);
        const twelveMonthsAgoStr = twelveMonthsAgo.toISOString().slice(0, 10);

        // A (40%) : Conformité légale parmi les lois SST applicables (applicable === 'OUI')
        const sstLawIds = new Set(LAWS_DATA.filter(l => CATEGORIES_LOIS_SST.includes(l.category)).map(l => l.id));
        const loisApplicables = allLoiEvaluations.filter(e => {
          const matchSite = isAllSites || e.site === site;
          return matchSite && e.applicable === 'OUI' && sstLawIds.has(e.lawId);
        });

        let conformesLois = 0;
        let sousCapaLois = 0;
        for (const ev of loisApplicables) {
          if (ev.statutConformite === 'CONFORME' && ev.dateEvaluation && ev.dateEvaluation <= endOfMonthStr && ev.dateEvaluation >= twelveMonthsAgoStr) {
            conformesLois += 1;
          } else if (ev.statutConformite === 'NON_CONFORME' && ev.planActionId) {
            const plan = allPlanActions.find(p => p.id === ev.planActionId);
            if (plan && (plan.statut as string) !== 'ANNULE') {
              sousCapaLois += 1;
            }
          }
        }
        const ratioA = loisApplicables.length > 0 ? (conformesLois * 1 + sousCapaLois * 0.5) / loisApplicables.length : 0;

        // B (30%) : Registre documentaire légal
        const docs = allDocs.filter(d => {
          const matchSite = isAllSites || d.site === site || d.site === 'TOUS';
          const isLegal = d.clauseId === '45001-9.1.2' || 
            (d.categorie === 'REGISTRE' && (d.titre.toLowerCase().includes('légal') || d.titre.toLowerCase().includes('réglementaire') || d.titre.toLowerCase().includes('sst')));
          return matchSite && isLegal;
        });
        const totalDocs = docs.length;
        const docsEnVigueur = docs.filter(d => d.statut === 'EN_VIGUEUR').length;
        const ratioDocs = totalDocs > 0 ? (docsEnVigueur / totalDocs) : 0;

        // C (30%) : Aptitude médicale à jour (travailleurs actifs, dateProchaineVisite non dépassée à fin de mois)
        const travailleurs = allTravailleurs.filter(t => (isAllSites || t.site === site) && t.actif !== false);
        const nbTravailleurs = travailleurs.length;
        const aptitudeMedicaleValide = travailleurs.filter(t => {
          if (!t.suiviMedical) return false;
          const isApte = t.suiviMedical.statutAptitude === 'APTE' || t.suiviMedical.statutAptitude === 'APTE_AVEC_RESTRICTION';
          if (!isApte) return false;
          if (t.suiviMedical.dateProchaineVisite && t.suiviMedical.dateProchaineVisite < endOfMonthStr) {
            return false;
          }
          return true;
        }).length;
        const ratioMedical = nbTravailleurs > 0 ? (aptitudeMedicaleValide / nbTravailleurs) : 0;

        // A (40%) et B (30%) sont toujours comptées (A = 0 si aucune loi applicable ; B = 0 si aucun document).
        // Seule C (30%, aptitude médicale) est retirée si aucun travailleur actif n'est enregistré.
        let sumPoids = 0.40 + 0.30;
        let sumValeursPonderees = (ratioA * 0.40) + (ratioDocs * 0.30);

        if (nbTravailleurs > 0) {
          sumPoids += 0.30;
          sumValeursPonderees += ratioMedical * 0.30;
        }

        const ratioFinal = sumValeursPonderees / sumPoids;
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

        detail = `Conformité légale SST (40%) : ${Math.round(ratioA * 100)}% (${conformesLois} conforme(s) <12m, ${sousCapaLois} sous CAPA sur ${loisApplicables.length} applicable(s)), Registre SST (30%) : ${docsEnVigueur}/${totalDocs} doc(s) en vigueur, Aptitude médicale (30%) : ${nbTravailleurs > 0 ? `${aptitudeMedicaleValide}/${nbTravailleurs} travailleur(s) à jour` : 'non applicable (0 travailleur actif)'}`;
        preuves = [
          loisApplicables.length > 0
            ? `Conformité légale SST (40%) : ${conformesLois} conforme(s) <12m, ${sousCapaLois} sous CAPA active sur ${loisApplicables.length} loi(s) applicable(s)`
            : "Conformité légale SST (40%) : 0 loi applicable évaluée — composante comptée à 0%",
          totalDocs > 0
            ? `Registre documentaire SST (30%) : ${docsEnVigueur}/${totalDocs} documents EN_VIGUEUR (${Math.round(ratioDocs * 100)}%)`
            : "Registre documentaire SST (30%) : 0 document en vigueur — composante comptée à 0%",
          nbTravailleurs > 0
            ? `Aptitude médicale des actifs (30%) : ${aptitudeMedicaleValide}/${nbTravailleurs} agents aptes et non échus à fin de mois`
            : "Aptitude médicale des actifs (30%) : Aucun travailleur actif enregistré — composante retirée et poids reporté sur A et B"
        ];
      } else if (clause.id === '45001-9.2') {
        // Audits internes & Impartialité (Clause 9.2.2 / ISO 19011)
        const target = (clause.objectifMensuel?.parSite || 2) * numSites;
        const items = allAudits.filter(a => {
          const matchSite = !a.deleted && (isAllSites || a.site === site);
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          const matchPortee = !a.portee || a.portee === 'SECURITE' || a.portee === 'MULTIPLE';
          return matchSite && matchDate && matchPortee;
        });
        const nbAudits = items.length;
        const ratioQuantite = Math.min(nbAudits / Math.max(target, 1), 1);
        const avgScore = items.length > 0 ? Math.round(items.reduce((acc, curr) => acc + (curr.score || 0), 0) / items.length) : 0;
        const ratioQualite = items.length > 0 ? Math.min(avgScore / 100, 1) : 0;
        
        // Contrôle d'impartialité (ISO 19011) : rotation croisée inter-sites ou admin central
        const itemsAvecCreateur = items.filter(a => a.createurSite !== undefined);
        const auditeurImpartial = itemsAvecCreateur.filter(a => {
          if (a.createurSite === 'TOUS') return true; // Admin/direction considéré neutre
          return a.createurSite !== a.site; // Rotation croisée réelle : créateur ≠ site audité
        }).length;
        const ratioImpartialite = itemsAvecCreateur.length > 0 ? (auditeurImpartial / itemsAvecCreateur.length) : 0;
        const avecObjectif = items.filter(a => a.objectifAudit && a.objectifAudit.trim().length > 0).length;
        const ratioObjectif = nbAudits > 0 ? (avecObjectif / nbAudits) : 0;

        const ratioFinal = items.length > 0 ? ((ratioQuantite * 0.4) + (ratioQualite * 0.25) + (ratioImpartialite * 0.2) + (ratioObjectif * 0.15)) : 0;
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
        detail = `${nbAudits} audit(s) réalisé(s) sur ${target} planifié(s), score moyen terrain ${avgScore}%, impartialité : ${auditeurImpartial}/${itemsAvecCreateur.length}, objectifs documentés : ${avecObjectif}/${nbAudits}`;
        preuves = [
          `${nbAudits} audit(s) réalisé(s) sur ${target} planifié(s)`,
          items.length > 0 ? `Score moyen terrain : ${avgScore}%` : "Aucun audit réalisé ce mois",
          `Objectivité et indépendance de l'auditeur (ISO 19011 / Clause 9.2.2) : ${auditeurImpartial}/${itemsAvecCreateur.length} missions validées en rotation croisée`,
          `${avecObjectif}/${nbAudits} audit(s) avec objectif d'audit distinct documenté (clause 9.2.2)`
        ];
      } else if (clause.id === '45001-10.2') {
        // Événement indésirable, non-conformité et actions correctives (Clause 10.2)
        const isQuasiAccident = (t: string) => t === 'QUASI_ACCIDENT' || t === 'QUASI ACCIDENT' || t === 'PRESQU_ACCIDENT' || t === 'PRESQU ACCIDENT';

        // (a) Anomalies du mois
        const itemsAnomalies = allAnomalies.filter(a => {
          const matchSite = isAllSites || a.site === site;
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          const matchCategory = !['Qualité', 'QUALITE', 'Production', 'Matériel', 'Équipement', 'Environnement', 'ENV'].includes(a.categorie);
          return matchSite && matchDate && matchCategory;
        });

        // (b) Événements du mois (hors INCIDENT_ENV qui relèvent de ISO 14001)
        const itemsEvenements = allEvenements.filter(e => {
          const matchSite = isAllSites || e.site === site;
          const matchDate = Boolean(e.date && e.date.startsWith(mois));
          const matchType = e.type !== 'INCIDENT_ENV';
          return matchSite && matchDate && matchType;
        });

        const nbQuasi = itemsEvenements.filter(e => isQuasiAccident(e.type)).length;
        const totalElements = itemsAnomalies.length + itemsEvenements.length;

        // (c) CAPA clôturées du mois (INCIDENT, ANOMALIE) pour efficacité (§10.2 f)
        const capasCloturees = allPlanActions.filter(p => {
          const matchSite = isAllSites || p.site === site;
          const matchOrigin = p.originType === 'INCIDENT' || p.originType === 'ANOMALIE';
          const matchStatut = p.statut === 'TERMINE';
          const matchDate = Boolean(p.clotureDate && p.clotureDate.startsWith(mois));
          const matchSST = this.isPlanActionSST(p, allAnomalies, allAudits, allFournisseurs);
          return matchSite && matchOrigin && matchStatut && matchDate && matchSST;
        });

        const todayDateStr = new Date().toISOString().slice(0, 10);
        const evalDateStr = this.getEndOfMonthDateStr(mois);
        const refDateStr = todayDateStr < evalDateStr ? todayDateStr : evalDateStr;

        // 1. Valeurs des anomalies
        let resoluesAnomalies = 0;
        let enCoursAnomalies = 0;
        let sansActionAnomalies = 0;
        let sumValuesAnomalies = 0;

        for (const a of itemsAnomalies) {
          if (a.statut === 'RESOLU') {
            resoluesAnomalies++;
            sumValuesAnomalies += 1.0;
          } else {
            const hasAction = Boolean((a as any).planActionId || a.actionCorrective || a.statut === 'EN COURS');
            const isNonEchue = !a.delai || a.delai >= refDateStr;
            if (hasAction && isNonEchue) {
              enCoursAnomalies++;
              sumValuesAnomalies += 0.90;
            } else {
              sansActionAnomalies++;
              sumValuesAnomalies += 0;
            }
          }
        }

        // 2. Valeurs des événements
        let cloturesEvenements = 0;
        let ouvertsTraitesEvenements = 0;
        let nonTraitesEvenements = 0;
        let sumValuesEvenements = 0;

        for (const e of itemsEvenements) {
          const causeRacineTrim = (e.causeRacine || '').trim();
          const isTraite = causeRacineTrim.length >= 15 && Boolean(e.planAction || e.statut === 'CLOTURE');
          if (isTraite) {
            if (e.statut === 'CLOTURE') {
              cloturesEvenements++;
              sumValuesEvenements += 1.0;
            } else {
              ouvertsTraitesEvenements++;
              sumValuesEvenements += 0.90;
            }
          } else {
            nonTraitesEvenements++;
            sumValuesEvenements += 0;
          }
        }

        // Composante 1 (55 %) : Traitement anomalies et événements
        const traitementApplicable = totalElements > 0;
        const ratioTraitement = traitementApplicable ? (sumValuesAnomalies + sumValuesEvenements) / totalElements : 0;
        const poidsTraitement = traitementApplicable ? 0.55 : 0;

        // Composante 2 (25 %) : Efficacité des CAPA clôturées (§10.2 f)
        const capasApplicable = capasCloturees.length > 0;
        const capasEfficaces = capasCloturees.filter(p => (p.commentaireCloture || '').trim().length >= 15).length;
        const ratioEfficacite = capasApplicable ? (capasEfficaces / capasCloturees.length) : 0;
        const poidsEfficacite = capasApplicable ? 0.25 : 0;

        // Composante 3 (20 %) : Participation des travailleurs (§10.2 b) et revue du risque (§10.2 c)
        // (part des événements SST de la période avec travailleursConsultes >= 5 car. ET risqueReevalueId valide ; aucun événement → non applicable)
        const participationApplicable = itemsEvenements.length > 0;
        const evenementsAvecParticipation = itemsEvenements.filter(e => {
          const hasConsultes = Boolean(e.travailleursConsultes && e.travailleursConsultes.trim().length >= 5);
          const hasRisqueValide = Boolean(e.risqueReevalueId && allRisques.some(r => r.id === e.risqueReevalueId));
          return hasConsultes && hasRisqueValide;
        }).length;
        const ratioParticipation = participationApplicable ? (evenementsAvecParticipation / itemsEvenements.length) : 0;
        const poidsParticipation = participationApplicable ? 0.20 : 0;

        const sommePoidsApplicables = poidsTraitement + poidsEfficacite + poidsParticipation;

        if (sommePoidsApplicables === 0) {
          // Aucun élément SST ni CAPA clôturée : règle 3 (aucun point sans donnée)
          scoreObtenu = 0;
          detail = "0 anomalie ni événement SST ce mois — aucune donnée enregistrée pour démontrer la maîtrise des événements et actions correctives (clause 10.2)";
          preuves = [
            "0 anomalie ni événement SST ce mois — aucune donnée enregistrée (0 point, règle d'intégrité ISO 45001)",
            `Quasi-accidents signalés ce mois : ${nbQuasi}`
          ];
        } else {
          const finalRatio = (
            (poidsTraitement * ratioTraitement) +
            (poidsEfficacite * ratioEfficacite) +
            (poidsParticipation * ratioParticipation)
          ) / sommePoidsApplicables;

          scoreObtenu = Math.round(finalRatio * clause.points * 10) / 10;

          const descParts: string[] = [];
          if (itemsAnomalies.length > 0) {
            descParts.push(`${itemsAnomalies.length} anomalie(s) (${resoluesAnomalies} résolue(s), ${enCoursAnomalies} en cours sous délai, ${sansActionAnomalies} non traitée(s))`);
          }
          if (itemsEvenements.length > 0) {
            descParts.push(`${itemsEvenements.length} événement(s) (${cloturesEvenements} clos, ${ouvertsTraitesEvenements} ouvert(s) avec cause & plan, ${nonTraitesEvenements} non traité(s))`);
          }

          detail = `${totalElements} élément(s) SST (traitement : ${Math.round(ratioTraitement * 100)}%) · Efficacité CAPA : ${capasApplicable ? `${capasEfficaces}/${capasCloturees.length} (${Math.round(ratioEfficacite * 100)}%)` : "N/A (0 CAPA)"} · Participation & revue risque : ${participationApplicable ? `${evenementsAvecParticipation}/${itemsEvenements.length} (${Math.round(ratioParticipation * 100)}%)` : "N/A (0 événement)"} — ${descParts.join(' ; ')}`;

          preuves = [
            `Composante 1 Traitement (${traitementApplicable ? '55%' : 'N/A'}) : ${totalElements > 0 ? `${Math.round(ratioTraitement * 100)}% (${itemsAnomalies.length} anomalie(s), ${itemsEvenements.length} événement(s) ; ${resoluesAnomalies} résolue(s), ${enCoursAnomalies} en cours sous délai, ${cloturesEvenements} clos, ${ouvertsTraitesEvenements} ouvert(s) avec cause & plan)` : '0 élément SST (0%)'}`,
            capasApplicable
              ? `Composante 2 Efficacité CAPA (§10.2 f, 25%) : ${capasEfficaces}/${capasCloturees.length} CAPA incident/anomalie clôturées avec commentaire d'efficacité documenté (≥15 car.) (${Math.round(ratioEfficacite * 100)}%)`
              : "Composante 2 Efficacité CAPA (§10.2 f, 25%) : Aucune CAPA incident/anomalie clôturée ce mois — composante non applicable (poids reporté)",
            participationApplicable
              ? `Composante 3 Participation & revue du risque (§10.2 b & c, 20%) : ${evenementsAvecParticipation}/${itemsEvenements.length} événement(s) SST avec travailleurs consultés (≥5 car.) ET risque réévalué valide lié (${Math.round(ratioParticipation * 100)}%)`
              : "Composante 3 Participation & revue du risque (§10.2 b & c, 20%) : Aucun événement SST ce mois — composante non applicable (poids reporté)",
            `Quasi-accidents signalés ce mois : ${nbQuasi}`
          ];
        }
      } else if (clause.id === '45001-10.3') {
        const allScores = allIsoScores.filter(s => (site === 'TOUS' || s.site === site) && s.norme === 'ISO_45001' && s.moisAnnee !== mois);
        const audits = allAudits.filter(a => (site === 'TOUS' || a.site === site) && !a.deleted && (!a.portee || a.portee === 'SECURITE' || a.portee === 'MULTIPLE'));
        const capas = allPlanActions.filter(p => (site === 'TOUS' || p.site === site) && this.isPlanActionSST(p, allAnomalies, allAudits, allFournisseurs));
        const terminees = capas.filter(p => p.statut === 'TERMINE' || (p as any).statut === 'RESOLU').length;

        // Évolution score ISO 45001 sur 3 mois (conservée en preuve à titre informatif, sans attribution de points)
        const sortedScores = [...allScores].sort((a, b) => a.moisAnnee.localeCompare(b.moisAnnee));
        let preuveEvolution: string | null = null;
        if (sortedScores.length >= 2) {
          const recents3 = sortedScores.slice(-3);
          const precedents3 = sortedScores.slice(-6, -3);
          const getScorePct = (s: IsoScoreResult) => s.pourcentage ?? (s as any).pourcentageTotal ?? 0;
          const moyRecente = recents3.reduce((acc, s) => acc + getScorePct(s), 0) / recents3.length;
          const moyPrecedente = precedents3.length > 0 
            ? precedents3.reduce((acc, s) => acc + getScorePct(s), 0) / precedents3.length 
            : moyRecente;
          const diff = Math.round(moyRecente - moyPrecedente);
          preuveEvolution = `Information (sans points) : Évolution score ISO 45001 sur 3 mois : ${Math.round(moyPrecedente)}% → ${Math.round(moyRecente)}% (${diff >= 0 ? '+' : ''}${diff} pts)`;
        }

        if (capas.length === 0 && audits.length === 0) {
          scoreObtenu = 0;
          detail = "Aucune action corrective ni audit enregistré — score 0 (sans donnée = 0, clause 10.3)";
          preuves = [
            "Aucune action corrective ni audit terrain enregistré pour ce site (sans donnée = 0)",
            ...(preuveEvolution ? [preuveEvolution] : [])
          ];
        } else if (capas.length > 0 && audits.length === 0) {
          const ratioCapa = terminees / capas.length;
          scoreObtenu = Math.round(ratioCapa * clause.points * 10) / 10;
          detail = `Actions correctives terminées (100% de la note) : ${terminees}/${capas.length} (${Math.round(ratioCapa * 100)}%), aucun audit enregistré`;
          preuves = [
            `Taux de clôture des actions correctives SST (100%) : ${terminees}/${capas.length} (${Math.round(ratioCapa * 100)}%)`,
            `Aucun audit terrain enregistré — composante CAPA appliquée à 100% (clause 10.3)`,
            ...(preuveEvolution ? [preuveEvolution] : [])
          ];
        } else if (capas.length === 0 && audits.length > 0) {
          const avgAuditScore = (audits.reduce((acc, a) => acc + (a.score || 0), 0) / audits.length) / 100;
          scoreObtenu = Math.round(avgAuditScore * clause.points * 10) / 10;
          detail = `Score moyen des audits (100% de la note) : ${Math.round(avgAuditScore * 100)}% (${audits.length} audit(s)), aucune CAPA enregistrée`;
          preuves = [
            `Score moyen des audits terrain (100%) : ${Math.round(avgAuditScore * 100)}% (${audits.length} audit(s))`,
            `Aucune action corrective enregistrée — composante audit appliquée à 100% (clause 10.3)`,
            ...(preuveEvolution ? [preuveEvolution] : [])
          ];
        } else {
          const ratioCapa = terminees / capas.length;
          const avgAuditScore = (audits.reduce((acc, a) => acc + (a.score || 0), 0) / audits.length) / 100;
          const ratio = (ratioCapa * 0.5) + (avgAuditScore * 0.5);
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `50 % actions correctives terminées (${terminees}/${capas.length}, ${Math.round(ratioCapa * 100)}%) + 50 % score moyen audits (${audits.length} audit(s), ${Math.round(avgAuditScore * 100)}%)`;
          preuves = [
            `Actions correctives SST terminées (50%) : ${terminees}/${capas.length} (${Math.round(ratioCapa * 100)}%)`,
            `Score moyen des audits terrain (50%) : ${Math.round(avgAuditScore * 100)}% (${audits.length} audit(s))`,
            ...(preuveEvolution ? [preuveEvolution] : [])
          ];
        }
      } else if (clause.id === '45001-6.1.2') {
        const todayStr = this.getEndOfMonthDateStr(mois);
        const allRisks = allRisques.filter(r => (r.typeRisque === 'SECURITE' || !r.typeRisque || (r as any).typeRisque === 'MULTIPLE') && (r.natureRisqueOpportunite ?? 'RISQUE') === 'RISQUE');
        const activeRisks = allRisks.filter(r => r.statut === 'ACTIF' || r.statut === 'MAITRISE');

        const oppsSST = allRisques.filter(r =>
          (r.typeRisque === 'SECURITE' || (r as any).typeRisque === 'MULTIPLE') &&
          r.natureRisqueOpportunite === 'OPPORTUNITE' &&
          (r.statut === 'ACTIF' || r.statut === 'MAITRISE')
        );
        const nbOpps = oppsSST.length;
        const preuveOpp = nbOpps > 0
          ? `Opportunités S&ST évaluées : ${nbOpps}`
          : "Aucune opportunité S&ST évaluée (ISO 45001 §6.1.2.3)";

        if (activeRisks.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun risque enregistré pour ce site — registre des risques absent (non-conformité clause 6.1.2)";
          preuves = [
            "0 risque enregistré — obligation d'identification des dangers non satisfaite",
            preuveOpp
          ];
        } else {
          const aJour = activeRisks.filter(r => r.dateProchaineRevision && r.dateProchaineRevision >= todayStr);
          const ratioA = aJour.length / activeRisks.length;

          const criticalRisks = activeRisks.filter(r => (r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle)) >= 9);
          const hasCritiques = criticalRisks.length > 0;
          let ratioB = 0;
          let combinedRatio = ratioA;

          if (hasCritiques) {
            const couverts = criticalRisks.filter(r => Boolean(r.planActionId && r.planActionId.trim()));
            ratioB = couverts.length / criticalRisks.length;
            combinedRatio = (ratioA + ratioB) / 2;
          }

          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = hasCritiques
            ? `${Math.round(ratioA * 100)}% des risques à jour, ${Math.round(ratioB * 100)}% des risques résiduels critiques couverts par un plan d'action`
            : "Aucun risque résiduel critique : composante non applicable, score = fraîcheur du registre";

          const nbRetard = activeRisks.filter(r => !r.dateProchaineRevision || r.dateProchaineRevision < todayStr).length;
          const nbCritiqueNonCouverts = hasCritiques ? criticalRisks.filter(r => !r.planActionId || !r.planActionId.trim()).length : 0;

          preuves = [
            `${activeRisks.length} risque(s) de sécurité enregistré(s)`,
            `${nbRetard} risque(s) en retard de révision`,
            hasCritiques
              ? `${nbCritiqueNonCouverts} risque(s) résiduel(s) critique(s) non couvert(s)`
              : "Aucun risque résiduel critique : composante non applicable, score = fraîcheur du registre",
            preuveOpp
          ];
        }
      } else if (clause.id === '45001-6.1.3') {
        // Détermination des exigences légales SST (Clause 6.1.3)
        const loisSecu = LAWS_DATA.filter(l => CATEGORIES_LOIS_SST.includes(l.category));
        const endOfMonth = this.getEndOfMonthDate(mois);
        const endOfMonthStr = this.getEndOfMonthDateStr(mois);
        const twelveMonthsAgo = new Date(endOfMonth);
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - PERIODE_REVUE_LEGALE_MOIS);
        const twelveMonthsAgoStr = twelveMonthsAgo.toISOString().slice(0, 10);

        const sitesToCheck: Site[] = isAllSites ? ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'] : [site as Site];
        const totalCouples = loisSecu.length * sitesToCheck.length;

        let determineesCount = 0;
        for (const s of sitesToCheck) {
          for (const law of loisSecu) {
            const ev = allLoiEvaluations.find(e => e.site === s && e.lawId === law.id);
            if (ev && (ev.applicable === 'OUI' || ev.applicable === 'NON') && ev.dateDetermination) {
              if (ev.dateDetermination <= endOfMonthStr && ev.dateDetermination >= twelveMonthsAgoStr) {
                determineesCount++;
              }
            }
          }
        }

        if (allLoiEvaluations.length === 0 || determineesCount === 0) {
          scoreObtenu = 0;
          detail = `Aucune détermination d'exigences légales SST enregistrée et à jour — non-conformité clause 6.1.3 (0/${totalCouples} évalué(s))`;
          preuves = [`0/${totalCouples} texte(s) légaux SST déterminés (revue requise sous ${PERIODE_REVUE_LEGALE_MOIS} mois)`];
        } else {
          const ratio = totalCouples > 0 ? (determineesCount / totalCouples) : 0;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${determineesCount}/${totalCouples} obligation(s) légale(s) SST déterminée(s) et revue(s) dans les ${PERIODE_REVUE_LEGALE_MOIS} derniers mois (clause 6.1.3)`;
          preuves = [
            `${determineesCount}/${totalCouples} textes légaux SST avec applicabilité (OUI/NON) déterminée sous ${PERIODE_REVUE_LEGALE_MOIS} mois`,
            `Période de validité de la revue légale : ${PERIODE_REVUE_LEGALE_MOIS} mois`
          ];
        }
      } else if (clause.id === '45001-6.1.4') {
        // Traçabilité risques → actions planifiées (Clause 6.1.4)
        const risquesSecu = allRisques.filter(r => 
          (r.typeRisque === 'SECURITE' || !r.typeRisque || (r.typeRisque as any) === 'MULTIPLE') && 
          (r.natureRisqueOpportunite ?? 'RISQUE') === 'RISQUE' &&
          (r.statut === 'ACTIF' || r.statut === 'MAITRISE')
        );
        if (risquesSecu.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun risque sécurité actif enregistré — exigence non démontrée (clause 6.1.4 exige une planification d'actions traçable)";
          preuves = ["0 risque sécurité actif — pas de base pour planifier des actions"];
        } else {
          const avecAction = risquesSecu.filter(r => Boolean(r.planActionId)).length;
          const ratio = avecAction / risquesSecu.length;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${avecAction}/${risquesSecu.length} risque(s) sécurité avec un plan d'action tracé (clause 6.1.4)`;
          preuves = [`${avecAction}/${risquesSecu.length} risques actifs avec planActionId renseigné`];
        }
      } else if (clause.id === '45001-6.2') {
        const targetEnd = this.getEndOfMonthDate(mois);
        const target90DaysAgo = new Date(targetEnd);
        target90DaysAgo.setDate(target90DaysAgo.getDate() - DELAI_SUIVI_OBJECTIF_JOURS);
        const target90DaysAgoStr = target90DaysAgo.toISOString().slice(0, 10);

        const objectifsSecu = allObjectifs.filter(o => o.typeRisque === 'SECURITE' || !o.typeRisque || (o.typeRisque as any) === 'MULTIPLE');
        const limiteControle = "La cohérence avec la politique et la prise en compte des risques ne sont pas contrôlées.";

        if (objectifsSecu.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun objectif SST défini pour ce site — exigence non démontrée (clause 6.2 exige des objectifs mesurables ou évaluables)";
          preuves = [
            "0 objectif SST enregistré pour ce site",
            limiteControle
          ];
        } else {
          // A (50 %) : objectifs mesurables ou évaluables et planifiés
          // Pour chaque objectif, part des 6 critères satisfaits :
          // intitule non vide, indicateur non vide, responsable non vide, dateEcheance valide,
          // ressourcesNecessaires ≥ 5 caractères, planActionIds.length ≥ 1
          // Ne pas exiger uniteCible ni valeurCible > 0
          let sumPartsA = 0;
          objectifsSecu.forEach(o => {
            let critCount = 0;
            if (o.intitule && o.intitule.trim().length > 0) critCount++;
            if (o.indicateur && o.indicateur.trim().length > 0) critCount++;
            if (o.responsable && o.responsable.trim().length > 0) critCount++;
            if (o.dateEcheance && !isNaN(new Date(o.dateEcheance).getTime())) critCount++;
            if (o.ressourcesNecessaires && o.ressourcesNecessaires.trim().length >= MIN_TEXTE_RESSOURCES_OBJECTIF) critCount++;
            if (o.planActionIds && o.planActionIds.length >= 1) critCount++;
            sumPartsA += critCount / 6;
          });
          const ratioA = sumPartsA / objectifsSecu.length;

          // B (20 %) : objectifs communiqués aux travailleurs (dateCommunication renseignée)
          const communiques = objectifsSecu.filter(o => Boolean(o.dateCommunication && o.dateCommunication.trim().length > 0)).length;
          const ratioB = communiques / objectifsSecu.length;

          // C (15 %) : objectifs suivis (parmi les EN_COURS, part dont dateDerniereMaj ou createdAt < 90 jours ; aucun EN_COURS -> non applicable)
          const enCoursList = objectifsSecu.filter(o => o.statut === 'EN_COURS');
          let ratioC = 0;
          let aJourCount = 0;
          let poidsC = 0;
          if (enCoursList.length > 0) {
            poidsC = 0.15;
            aJourCount = enCoursList.filter(o => {
              const dateRef = (o.dateDerniereMaj || o.createdAt || '').slice(0, 10);
              return Boolean(dateRef && dateRef >= target90DaysAgoStr);
            }).length;
            ratioC = aJourCount / enCoursList.length;
          }

          // D (15 %) : résultats (parmi ATTEINT/NON_ATTEINT/ABANDONNE, part de ATTEINT ; aucun clos -> non applicable)
          const closList = objectifsSecu.filter(o => o.statut === 'ATTEINT' || o.statut === 'NON_ATTEINT' || o.statut === 'ABANDONNE');
          let ratioD = 0;
          let atteintsCount = 0;
          let poidsD = 0;
          if (closList.length > 0) {
            poidsD = 0.15;
            atteintsCount = closList.filter(o => o.statut === 'ATTEINT').length;
            ratioD = atteintsCount / closList.length;
          }

          // Report des poids pour C et D seulement
          const sumPoids = 0.50 + 0.20 + poidsC + poidsD;
          const sumValeursPonderees = (0.50 * ratioA) + (0.20 * ratioB) + (poidsC * ratioC) + (poidsD * ratioD);
          const ratioFinal = sumValeursPonderees / sumPoids;
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

          detail = `Objectifs planifiés (50%) : ${Math.round(ratioA * 100)}%, Communiqués (20%) : ${communiques}/${objectifsSecu.length} (${Math.round(ratioB * 100)}%), Suivi révision <90j (15%) : ${enCoursList.length > 0 ? `${aJourCount}/${enCoursList.length} (${Math.round(ratioC * 100)}%)` : 'non applicable (0 en cours)'}, Résultats (15%) : ${closList.length > 0 ? `${atteintsCount}/${closList.length} atteints (${Math.round(ratioD * 100)}%)` : 'non applicable (0 clos)'}`;
          preuves = [
            `Mesurabilité & planification (50%) : score moyen ${Math.round(ratioA * 100)}% sur ${objectifsSecu.length} objectif(s) SST (6 critères : intitulé, indicateur, responsable, échéance, ressources ≥${MIN_TEXTE_RESSOURCES_OBJECTIF} car., plan d'action)`,
            `Communication aux travailleurs (20%) : ${communiques}/${objectifsSecu.length} objectif(s) avec date de communication tracée (${Math.round(ratioB * 100)}%)`,
            enCoursList.length > 0
              ? `Suivi récent <90j (15%) : ${aJourCount}/${enCoursList.length} objectif(s) en cours révisé(s) récemment`
              : "Suivi récent <90j (15%) : Aucun objectif en cours — composante non applicable (poids reporté)",
            closList.length > 0
              ? `Résultats d'atteinte (15%) : ${atteintsCount}/${closList.length} objectif(s) clos atteint(s)`
              : "Résultats d'atteinte (15%) : Aucun objectif clos — composante non applicable (poids reporté)",
            limiteControle
          ];
        }
      } else if (clause.id === '45001-8.1.3') {
        const sstChanges = allChangements.filter(c => 
          (c.typeRisque === 'SECURITE' || c.typeRisque === 'MULTIPLE') && c.statut !== 'ANNULE'
        );

        if (sstChanges.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun changement SST enregistré — processus de maîtrise des changements non démontré (clause 8.1.3)";
          preuves = [
            "Aucun changement SST enregistré (planifié ou non planifié)",
            "Non-conformité : absence de démonstration du processus de maîtrise des changements SST (clause 8.1.3)"
          ];
        } else {
          // Composante A (60%) : Changements planifiés
          const planifies = sstChanges.filter(c => c.typeChangement === 'PLANIFIE');
          let ratioA = 0;
          let evaluesPrealables = 0;
          let misEnOeuvrePlanifies: typeof sstChanges = [];
          let verifieesPlanifies = 0;
          let ratioEval = 0;
          let ratioEfficacite = 0;

          if (planifies.length > 0) {
            evaluesPrealables = planifies.filter(c => 
              c.consequencesPotentielles && c.consequencesPotentielles.trim().length > 0 &&
              c.ressourcesNecessaires && c.ressourcesNecessaires.trim().length > 0
            ).length;
            ratioEval = evaluesPrealables / planifies.length;

            misEnOeuvrePlanifies = planifies.filter(c => c.statut === 'MIS_EN_OEUVRE');
            verifieesPlanifies = misEnOeuvrePlanifies.filter(c => Boolean(c.efficaciteVerifiee)).length;
            if (misEnOeuvrePlanifies.length > 0) {
              ratioEfficacite = verifieesPlanifies / misEnOeuvrePlanifies.length;
              ratioA = (ratioEval + ratioEfficacite) / 2;
            } else {
              ratioA = ratioEval;
            }
          }

          // Composante B (40%) : Changements non planifiés
          const nonPlanifies = sstChanges.filter(c => c.typeChangement === 'NON_PLANIFIE');
          let ratioB = 0;
          let traitesNonPlanifies = 0;

          if (nonPlanifies.length > 0) {
            traitesNonPlanifies = nonPlanifies.filter(c => 
              c.consequencesPotentielles && c.consequencesPotentielles.trim().length > 0 && 
              Boolean(c.planActionId || c.efficaciteVerifiee)
            ).length;
            ratioB = traitesNonPlanifies / nonPlanifies.length;
          }

          // Redistribution dynamique selon la règle (sans valeur par défaut 70%) :
          let combinedRatio = 0;
          const isAApplicable = planifies.length > 0;
          const isBApplicable = nonPlanifies.length > 0;

          if (isAApplicable && isBApplicable) {
            combinedRatio = (0.60 * ratioA) + (0.40 * ratioB);
          } else if (isAApplicable) {
            combinedRatio = ratioA;
          } else if (isBApplicable) {
            combinedRatio = ratioB;
          } else {
            combinedRatio = 0;
          }
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;

          const detailParts: string[] = [];
          if (isAApplicable) {
            const effText = misEnOeuvrePlanifies.length > 0 ? `${verifieesPlanifies}/${misEnOeuvrePlanifies.length}` : 'aucun mis en œuvre';
            detailParts.push(`planifiés (${isBApplicable ? '60%' : '100%'}) : éval. ${evaluesPrealables}/${planifies.length}, efficacité ${effText} (${Math.round(ratioA * 100)}%)`);
          } else {
            detailParts.push("planifiés : aucun (composante non applicable, poids reporté)");
          }
          if (isBApplicable) {
            detailParts.push(`non planifiés traités (${isAApplicable ? '40%' : '100%'}) : ${traitesNonPlanifies}/${nonPlanifies.length} (${Math.round(ratioB * 100)}%)`);
          } else {
            detailParts.push("non planifiés : aucun (composante non applicable, poids reporté)");
          }

          detail = `${sstChanges.length} changement(s) SST géré(s) (clause 8.1.3) — ${detailParts.join(' | ')}`;

          preuves = [
            `${sstChanges.length} changement(s) SST recensé(s) (${planifies.length} planifié(s), ${nonPlanifies.length} non planifié(s))`,
            isAApplicable
              ? `Composante A (${isBApplicable ? '60%' : '100%'}) changements planifiés : évaluation préalable ${evaluesPrealables}/${planifies.length} (${Math.round(ratioEval * 100)}%), efficacité post-implémentation ${misEnOeuvrePlanifies.length > 0 ? `${verifieesPlanifies}/${misEnOeuvrePlanifies.length} (${Math.round(ratioEfficacite * 100)}%)` : "évaluation seule prise en compte (aucun mis en œuvre)"}`
              : "Composante A (60%) : Aucun changement planifié enregistré (composante non applicable, poids reporté)",
            isBApplicable
              ? `Composante B (${isAApplicable ? '40%' : '100%'}) changements non planifiés : ${traitesNonPlanifies}/${nonPlanifies.length} (${Math.round(ratioB * 100)}%) avec analyse des effets négatifs et action corrective tracée`
              : "Composante B (40%) : Aucun changement non planifié enregistré (composante non applicable, poids reporté)"
          ];
        }
      } else if (clause.id === '45001-7.1') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-7.1', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-9.3') {
        const targetEnd = this.getEndOfMonthDate(mois);
        const targetStart = new Date(targetEnd);
        targetStart.setMonth(targetStart.getMonth() - PERIODE_REVUE_DIRECTION_MOIS);
        const targetStartStr = targetStart.toISOString().slice(0, 10);
        const targetEndStr = targetEnd.toISOString().slice(0, 10);

        const revues = allRevues.filter(r => {
          if (r.statut !== 'REALISEE' && r.statut !== 'CLOTUREE') return false;
          if (!r.dateRevue) return false;
          const matchSite = isAllSites || r.site === 'TOUS' || r.site === site;
          if (!matchSite) return false;
          return r.dateRevue >= targetStartStr && r.dateRevue <= targetEndStr;
        });

        // Recherche dans la GED documents_iso
        const docsRevue = allDocs.filter(d => {
          const is93 = d.clauseId === '45001-9.3' || d.categorie === 'REVUE_DIRECTION' || (d.titre && d.titre.toLowerCase().includes('revue de direction'));
          if (!is93 || d.statut !== 'EN_VIGUEUR') return false;
          const matchSite = isAllSites || !d.site || d.site === 'TOUS' || d.site === site;
          if (!matchSite) return false;
          const docDate = d.dateCreation ? d.dateCreation.slice(0, 10) : '';
          return docDate ? (docDate >= targetStartStr && docDate <= targetEndStr) : true;
        });

        const limiteControle = "La présence des informations est vérifiée, pas leur qualité ; la participation de la direction n'est pas contrôlée.";

        if (revues.length === 0 && docsRevue.length === 0) {
          scoreObtenu = 0;
          detail = "Aucune revue de direction SST réalisée au cours des 12 derniers mois — exigence non démontrée (clause 9.3 exige une revue périodique documentée)";
          preuves = [
            "Aucune revue de direction SST réalisée ni compte-rendu en vigueur dans la fenêtre de 12 mois glissants",
            limiteControle
          ];
        } else if (revues.length === 0 && docsRevue.length > 0) {
          // Aucune revue structurée mais un document 45001-9.3 en vigueur -> PART_CR_ARCHIVE_SANS_REVUE × clause.points
          scoreObtenu = Math.round(PART_CR_ARCHIVE_SANS_REVUE * clause.points * 10) / 10;
          detail = "Compte rendu archivé, entrées et sorties non tracées dans l'application";
          preuves = [
            `Compte rendu officiel en vigueur ("${docsRevue[0].titre}") archivé en GED mais entrées et sorties non tracées dans l'application (50 % des points)`,
            limiteControle
          ];
        } else {
          // Revue structurée présente
          const recent = revues.sort((a, b) => new Date(b.dateRevue).getTime() - new Date(a.dateRevue).getTime())[0];

          // I = nombre parmi 12 entrées renseignées (≥ MIN_TEXTE_REVUE caractères) / 12
          const checkTextI = (val?: string) => Boolean(val && val.trim().length >= MIN_TEXTE_REVUE);
          const entreesList = [
            checkTextI(recent.suiviActionsRevuePrecedente),         // a
            checkTextI(recent.changementsContexteInterneExterne),   // b
            checkTextI(recent.atteintePolitiqueObjectifs),          // c
            checkTextI(recent.tendancesEvenementsNC),               // d1
            checkTextI(recent.performanceIndicateurs),              // d2
            checkTextI(recent.resultatsConformiteLegale),           // d3
            checkTextI(recent.resultatsAudits),                     // d4
            checkTextI(recent.consultationParticipation),           // d5
            checkTextI(recent.risquesOpportunites),                 // d6
            checkTextI(recent.adequationRessources),                // e
            checkTextI(recent.satisfactionPartiesInteressees),      // f
            checkTextI(recent.entreeOpportunitesAmelioration)       // g
          ];
          const countI = entreesList.filter(Boolean).length;
          const ratioI = countI / 12;

          // O = nombre parmi 6 sorties + decisions.length >= 1 (7 critères) / 7 (« Aucun » est une valeur valable)
          const checkTextO = (val?: string) => Boolean(val && val.trim().length > 0);
          const sortiesList = [
            checkTextO(recent.conclusionAdequationEfficacite),
            checkTextO(recent.opportunitesAmelioration),
            checkTextO(recent.besoinsChangementSMQSE),
            checkTextO(recent.besoinsRessources),
            checkTextO(recent.integrationProcessus),
            checkTextO(recent.implicationsStrategiques),
            Boolean(recent.decisions && recent.decisions.length >= 1)
          ];
          const countO = sortiesList.filter(Boolean).length;
          const ratioO = countO / 7;

          // S = suivi des décisions : TERMINE 1 ; EN_COURS délai non dépassé 0,5 ; dépassé 0 ; aucune décision -> 0
          let ratioS = 0;
          const totalDecisions = recent.decisions ? recent.decisions.length : 0;
          let terminesCount = 0;
          let enCoursNonEchusCount = 0;
          let echusCount = 0;

          if (totalDecisions > 0) {
            let sumDecisions = 0;
            recent.decisions.forEach(d => {
              const st = this.normalizeStatut(d.statut);
              if (st === "TERMINE" || st === "CLOTURE" || st === "CLOTUREE" || st === "RESOLU") {
                sumDecisions += 1.0;
                terminesCount++;
              } else if (st === "EN_COURS" || st === "A_FAIRE" || st === "ACTIF") {
                if (!d.delai || d.delai >= targetEndStr) {
                  sumDecisions += 0.5;
                  enCoursNonEchusCount++;
                } else {
                  echusCount++;
                }
              } else {
                echusCount++;
              }
            });
            ratioS = sumDecisions / totalDecisions;
          }

          // D = fichierCompteRenduUrl non nul (conservation des sorties)
          const ratioD = Boolean(recent.fichierCompteRenduUrl && recent.fichierCompteRenduUrl.trim() !== '') ? 1 : 0;

          // C = dateCommunicationSorties renseignée (communication aux travailleurs)
          const ratioC = Boolean(recent.dateCommunicationSorties && recent.dateCommunicationSorties.trim() !== '') ? 1 : 0;

          // Score pondéré: (0,30 I + 0,30 O + 0,15 S + 0,15 D + 0,10 C) × points
          const ratioFinal = (0.30 * ratioI) + (0.30 * ratioO) + (0.15 * ratioS) + (0.15 * ratioD) + (0.10 * ratioC);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

          detail = `Revue du ${recent.dateRevue} : ${countI}/12 entrées (${Math.round(ratioI * 100)}%), ${countO}/7 sorties (${Math.round(ratioO * 100)}%), suivi décisions (${Math.round(ratioS * 100)}%), CR PDF (${ratioD ? 'oui' : 'non'}), comm. travailleurs (${ratioC ? recent.dateCommunicationSorties : 'non'})`;
          preuves = [
            `Entrées traitées (30%) : ${countI}/12 entrées conformes (§9.3 a-g, texte ≥ ${MIN_TEXTE_REVUE} car.) sur la revue du ${recent.dateRevue}`,
            `Sorties documentées (30%) : ${countO}/7 critères sorties renseignés dont ${totalDecisions} décision(s)`,
            `Suivi des décisions (15%) : score ${Math.round(ratioS * 100)}% sur ${totalDecisions} décision(s) (${terminesCount} terminée(s), ${enCoursNonEchusCount} en cours non échue(s), ${echusCount} échue(s))`,
            `Conservation des sorties (15%) : ${ratioD ? 'Compte rendu officiel PDF rattaché' : 'Aucun compte rendu officiel PDF rattaché (0%)'}`,
            `Communication aux travailleurs (10%) : ${ratioC ? `Sorties communiquées le ${recent.dateCommunicationSorties}` : 'Non communiquée aux travailleurs (0%)'}`,
            limiteControle
          ];
        }
      } else if (clause.id === '45001-7.5') {
        // §7.5.2 identification, approbation ; §7.5.3 disponibilité, maîtrise des modifications, conservation
        // Mesurer la maîtrise sur les documents ISO 45001 non archivés :
        // 60 % documents « en vigueur » à révision non échue
        // 40 % documents avec version, responsable et fichierUrl renseignés
        // Aucun document → 0
        const docs45001 = allDocs.filter(d =>
          d.clauseId?.startsWith('45001') &&
          (isAllSites || !d.site || d.site === 'TOUS' || d.site === site) &&
          d.statut !== ('ARCHIVE' as any) &&
          !(d as any).archive
        );

        if (docs45001.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun document ISO 45001 non archivé enregistré pour ce périmètre — score 0";
          preuves = ["0 document ISO 45001 non archivé enregistré pour ce périmètre"];
        } else {
          const targetEndStr = this.getEndOfMonthDate(mois).toISOString().slice(0, 10);

          // Composante 1 (60 %) : documents « en vigueur » à révision non échue
          const enVigueurNonEchus = docs45001.filter(d =>
            d.statut === 'EN_VIGUEUR' &&
            (!d.dateProchRevision || d.dateProchRevision >= targetEndStr)
          );
          const ratioA = enVigueurNonEchus.length / docs45001.length;

          // Composante 2 (40 %) : documents avec version, responsable et fichierUrl renseignés
          const complets = docs45001.filter(d =>
            Boolean(d.version && d.version.trim()) &&
            Boolean(d.responsable && d.responsable.trim()) &&
            Boolean(d.fichierUrl && d.fichierUrl.trim())
          );
          const ratioB = complets.length / docs45001.length;

          const ratioFinal = (0.60 * ratioA) + (0.40 * ratioB);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

          detail = `Maîtrise documentaire : en vigueur non échus ${enVigueurNonEchus.length}/${docs45001.length} (${Math.round(ratioA * 100)}%), attributs complets (version, responsable, fichier) ${complets.length}/${docs45001.length} (${Math.round(ratioB * 100)}%)`;

          preuves = [
            `Disponibilité et validité (§7.5.3, 60%) : ${enVigueurNonEchus.length}/${docs45001.length} document(s) ISO 45001 EN VIGUEUR avec révision non échue au ${targetEndStr}`,
            `Identification et conservation (§7.5.2, 40%) : ${complets.length}/${docs45001.length} document(s) avec version, responsable et fichierUrl renseignés`
          ];
        }
      }

      scoreObtenu = Math.max(0, Math.min(scoreObtenu, clause.points));
      const pct = Math.round((scoreObtenu / clause.points) * 100);
      byClause.push({
        clauseId: clause.id,
        clause: clause.clause,
        titre: clause.titre,
        scoreObtenu,
        pointsMax: clause.points,
        pourcentage: pct,
        status: getIsoScoreStatus(pct),
        detail,
        preuves
      });
    }

    const scoreTotal = Math.round(byClause.reduce((acc, c) => acc + c.scoreObtenu, 0) * 10) / 10;
    const pointsMax = clauses.reduce((acc, c) => acc + c.points, 0);
    const pourcentage = Math.round((scoreTotal / Math.max(pointsMax, 1)) * 100);

    return {
      site,
      norme: 'ISO_45001',
      scoreTotal,
      pointsMax,
      pourcentage,
      status: getIsoScoreStatus(pourcentage),
      byClause,
      calculatedAt: new Date().toISOString(),
      period: mois,
      moisAnnee: mois
    };
  }

  async calculateISO14001Score(site: Site | 'TOUS', mois: string): Promise<IsoScoreResult> {
    const clauses = ISO_CLAUSES_MAP.filter(c => c.norme === 'ISO_14001');
    const byClause: IsoClauseScore[] = [];

    const isAllSites = site === 'TOUS';
    const numSites = isAllSites ? 5 : 1;
    const siteFilter = site === 'TOUS' ? undefined : site;

    // Pré-chargement des collections en mémoire une seule fois pour éliminer les re-lectures localStorage répétitives
    const allDocs = this.getDocumentsIso(siteFilter);
    const allRisques = this.getRegistreRisques(siteFilter);
    const allObjectifs = this.getObjectifsCibles(siteFilter);
    const allChangements = this.getChangementsSme(siteFilter);
    const allAnomalies = this.getAnomalies();
    const allFournisseurs = this.getFournisseurs(siteFilter);
    const allAlerts = this.getEmergencyAlerts();
    const allEnvMonitoring = this.getEnvMonitoring();
    const allAudits = this.getAudits();
    const allIsoScores = this.getIsoScores();
    const allEvenements = this.getEvenements();
    const allRevues = this.getRevuesDirection(siteFilter);
    const allLoiEvaluations = this.getLoiEvaluations();
    const allPlanActions = this.getPlanActions();
    const allSensibilisations = this.getSensibilisations();
    const allMessages = this.getMessagesOfficiels(site, undefined, undefined);
    const allCommunicationsExternes = this.getCommunicationsExternes();
    const allExercicesUrgence = this.getExercicesUrgence();
    const allEquipements = this.getEquipementsEtalonnage(siteFilter);
    const allSeuils = this.getSeuilsEnv();
    const allExigences = this.getExigencesConformite();
    const allContexte = this.get<ContexteEnvironnemental>('contexte_environnemental') || [];
    const todayStr = new Date().toISOString().slice(0, 10);
    const endOfMonth = this.getEndOfMonthDate(mois);
    const endOfMonthDateStr = this.getEndOfMonthDateStr(mois);
    const isCurrentOrFutureMonth = mois >= todayStr.slice(0, 7);
    const refDateStr = isCurrentOrFutureMonth ? todayStr : endOfMonthDateStr;

    const targetStartContexte = new Date(isCurrentOrFutureMonth ? todayStr : endOfMonth);
    targetStartContexte.setMonth(targetStartContexte.getMonth() - PERIODE_REVUE_CONTEXTE_MOIS);
    const twelveMonthsAgoContexteStr = targetStartContexte.toISOString().slice(0, 10);

    const isConditionDeterminee = (c: ConditionEnv): boolean => {
      return (c.pertinence === 'OUI' || c.pertinence === 'NON') &&
        Boolean(c.analyse && c.analyse.trim().length >= MIN_TEXTE_CONTEXTE) &&
        Boolean(c.dateDetermination && c.dateDetermination <= refDateStr && c.dateDetermination >= twelveMonthsAgoContexteStr);
    };

    const isEtapeDeterminee = (e: EtapeCycleVieEnv): boolean => {
      return e.niveau !== 'A_DETERMINER' &&
        Boolean(e.justification && e.justification.trim().length >= MIN_TEXTE_CONTEXTE) &&
        Boolean(e.dateDetermination && e.dateDetermination <= refDateStr && e.dateDetermination >= twelveMonthsAgoContexteStr);
    };

    const isEngagementDocumente = (eg: EngagementPolitique): boolean => {
      return Boolean(eg.reference && eg.reference.trim().length >= MIN_TEXTE_CONTEXTE);
    };

    const targetSitesList: Site[] = ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'];

    for (const clause of clauses) {
      let scoreObtenu = 0;
      let detail = '';
      let preuves: string[] = [];

      if (clause.id === '14001-4.1') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-4.1', allDocs, endOfMonthDateStr);
        const ratioDoc = docResult.score / clause.points;

        let numConditions = 0;
        let denomConditions = 5;
        if (isAllSites) {
          denomConditions = 25;
          numConditions = targetSitesList.reduce((sum, s) => {
            const ctx = allContexte.find(c => c.site === s);
            return sum + (ctx ? ctx.conditions.filter(isConditionDeterminee).length : 0);
          }, 0);
        } else {
          const ctx = allContexte.find(c => c.site === site);
          numConditions = ctx ? ctx.conditions.filter(isConditionDeterminee).length : 0;
        }

        const ratioConditions = numConditions / denomConditions;
        const combinedRatio = (0.50 * ratioDoc) + (0.50 * ratioConditions);
        scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
        detail = `Contexte documentaire (50%) : ${Math.round(ratioDoc * 100)}%, Conditions environnementales (50%) : ${numConditions}/${denomConditions} (${Math.round(ratioConditions * 100)}%)`;
        preuves = [
          `Analyse documentaire du contexte (§4.1, 50%) : ${docResult.score}/${clause.points} pts (${Math.round(ratioDoc * 100)}%)`,
          `Conditions environnementales (§4.1 ISO 14001:2026, 50%) : ${numConditions}/${denomConditions} condition(s) déterminée(s) sous ${PERIODE_REVUE_CONTEXTE_MOIS} mois avec analyse documentée (≥${MIN_TEXTE_CONTEXTE} car.) (${Math.round(ratioConditions * 100)}%)`,
          "5 conditions requises : Niveaux de pollution, Disponibilité des ressources naturelles, Changement climatique, Biodiversité, Santé des écosystèmes"
        ];
      } else if (clause.id === '14001-4.2') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-4.2', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '14001-4.3') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-4.3', allDocs, endOfMonthDateStr);
        const ratioDoc = docResult.score / clause.points;

        let numEtapes = 0;
        let denomEtapes = 4;
        if (isAllSites) {
          denomEtapes = 20;
          numEtapes = targetSitesList.reduce((sum, s) => {
            const ctx = allContexte.find(c => c.site === s);
            const list = ctx ? (ctx.cycleVie || []) : [];
            return sum + list.filter(isEtapeDeterminee).length;
          }, 0);
        } else {
          const ctx = allContexte.find(c => c.site === site);
          const list = ctx ? (ctx.cycleVie || []) : [];
          numEtapes = list.filter(isEtapeDeterminee).length;
        }

        const ratioEtapes = numEtapes / denomEtapes;
        const combinedRatio = (0.50 * ratioDoc) + (0.50 * ratioEtapes);
        scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
        detail = `Périmètre documentaire (50%) : ${Math.round(ratioDoc * 100)}%, Perspective de cycle de vie (50%) : ${numEtapes}/${denomEtapes} (${Math.round(ratioEtapes * 100)}%)`;
        preuves = [
          `Document de périmètre (§4.3, 50%) : ${docResult.score}/${clause.points} pts (${Math.round(ratioDoc * 100)}%)`,
          `Perspective de cycle de vie (§4.3 ISO 14001:2026, 50%) : ${numEtapes}/${denomEtapes} étape(s) déterminée(s) sous ${PERIODE_REVUE_CONTEXTE_MOIS} mois (maîtrise / influence / hors périmètre, ≥${MIN_TEXTE_CONTEXTE} car.) (${Math.round(ratioEtapes * 100)}%)`,
          "4 étapes requises : Achats/Approvisionnement, Activité galerie, Logistique/Matériel, Fin de vie/Déchets"
        ];
      } else if (clause.id === '14001-4.4') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-4.4', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '14001-5.1') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-5.1', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '14001-5.2') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-5.2', allDocs, endOfMonthDateStr);
        const ratioDoc = docResult.score / clause.points;

        let numEngagements = 0;
        let denomEngagements = 3;
        if (isAllSites) {
          denomEngagements = 15;
          numEngagements = targetSitesList.reduce((sum, s) => {
            const ctx = allContexte.find(c => c.site === s);
            const list = ctx ? (ctx.engagements || []) : [];
            return sum + list.filter(isEngagementDocumente).length;
          }, 0);
        } else {
          const ctx = allContexte.find(c => c.site === site);
          const list = ctx ? (ctx.engagements || []) : [];
          numEngagements = list.filter(isEngagementDocumente).length;
        }

        const ratioEngagements = numEngagements / denomEngagements;
        const combinedRatio = (0.70 * ratioDoc) + (0.30 * ratioEngagements);
        scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
        detail = `Politique environnementale signée (70%) : ${Math.round(ratioDoc * 100)}%, Engagements documentés (30%) : ${numEngagements}/${denomEngagements} (${Math.round(ratioEngagements * 100)}%)`;
        preuves = [
          `Politique environnementale officielle (§5.2, 70%) : ${docResult.score}/${clause.points} pts (en vigueur et signée par la direction)`,
          `Engagements formels de la politique (§5.2 ISO 14001:2026, 30%) : ${numEngagements}/${denomEngagements} engagement(s) documenté(s) (≥${MIN_TEXTE_CONTEXTE} car.) (${Math.round(ratioEngagements * 100)}%)`,
          "3 engagements obligatoires : Prévention de la pollution, Respect des obligations de conformité, Amélioration continue du SME"
        ];
      } else if (clause.id === '14001-5.3') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-5.3', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '14001-6.1.1') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-6.1.1', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '14001-6.1.2') {
        const todayStr = this.getEndOfMonthDateStr(mois);
        const allRisks = allRisques.filter(r => 
          (r.typeRisque === 'ENVIRONNEMENT' || r.typeRisque === 'MULTIPLE') &&
          (r.natureRisqueOpportunite ?? 'RISQUE') === 'RISQUE'
        );
        // Ne compte que les risques en cours (ACTIF) ou stabilisés sous surveillance (MAITRISE), à l'exclusion des risques archivés ou annulés (OBSOLETE)
        const activeRisks = allRisks.filter(r => r.statut === 'ACTIF' || r.statut === 'MAITRISE');

        if (activeRisks.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun risque environnemental enregistré pour ce site — registre des aspects env. absent (non-conformité clause 6.1.2)";
          preuves = ["0 aspect/risque environnemental enregistré — obligation non satisfaite"];
        } else {
          // Composante A (30%) : Aspects à jour
          const aJour = activeRisks.filter(r => r.dateProchaineRevision && r.dateProchaineRevision >= todayStr);
          const ratioA = aJour.length / activeRisks.length;

          // Composante B (25%) : Risques critiques couverts par CAPA (reporté si aucun critique)
          const criticalRisks = activeRisks.filter(r => (r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle)) >= 9);
          const isCriticalApplicable = criticalRisks.length > 0;
          let ratioB = 0;
          let couvertsCount = 0;
          if (isCriticalApplicable) {
            couvertsCount = criticalRisks.filter(r => Boolean(r.planActionId && r.planActionId.trim())).length;
            ratioB = couvertsCount / criticalRisks.length;
          }

          // Composante C (20%) : Détermination de la significativité (aspectSignificatif renseigné et critère >= 10 car.)
          const evaluesSignificatifs = activeRisks.filter(r => 
            r.aspectSignificatif !== undefined && 
            Boolean(r.critereSignificativite && r.critereSignificativite.trim().length >= 10)
          );
          const ratioC = evaluesSignificatifs.length / activeRisks.length;

          // Composante D (15%) : Conditions de fonctionnement (Normale, Anormale, Urgence distinctes / 3)
          const conditionsIdentifiees = new Set(
            activeRisks.map(r => r.conditionFonctionnement).filter(Boolean)
          );
          const ratioD = Math.min(conditionsIdentifiees.size / 3, 1);

          // Composante E (10%) : Perspective de cycle de vie (4 étapes distinctes)
          const etapesIdentifiees = new Set(
            activeRisks
              .map(r => r.etapeCycleDeVie)
              .filter((e): e is typeof ETAPES_CYCLE_DE_VIE[number] => Boolean(e))
          );
          const totalEtapesNorme = ETAPES_CYCLE_DE_VIE.length; // 4
          const ratioE = Math.min(etapesIdentifiees.size / totalEtapesNorme, 1);

          // Poids : A (30%), B (25%), C (20%), D (15%), E (10%)
          const pA = 0.30;
          const pB = 0.25;
          const pC = 0.20;
          const pD = 0.15;
          const pE = 0.10;

          let sumPoids = pA + pC + pD + pE;
          let sumProduits = (pA * ratioA) + (pC * ratioC) + (pD * ratioD) + (pE * ratioE);
          if (isCriticalApplicable) {
            sumPoids += pB;
            sumProduits += (pB * ratioB);
          }

          const combinedRatio = sumProduits / sumPoids;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;

          const pctA = Math.round((pA / sumPoids) * 100);
          const pctB = isCriticalApplicable ? `${Math.round((pB / sumPoids) * 100)}%` : 'non applicable';
          const pctC = Math.round((pC / sumPoids) * 100);
          const pctD = Math.round((pD / sumPoids) * 100);
          const pctE = Math.round((pE / sumPoids) * 100);

          detail = `Aspects à jour (${pctA}%) : ${Math.round(ratioA * 100)}%, Critiques couverts (${pctB}) : ${isCriticalApplicable ? `${Math.round(ratioB * 100)}%` : 'reporté'}, Significativité (${pctC}%) : ${evaluesSignificatifs.length}/${activeRisks.length} (${Math.round(ratioC * 100)}%), Conditions (${pctD}%) : ${conditionsIdentifiees.size}/3, Cycle de vie (${pctE}%) : ${etapesIdentifiees.size}/${totalEtapesNorme}`;

          const nbRetard = activeRisks.filter(r => !r.dateProchaineRevision || r.dateProchaineRevision < todayStr).length;
          const nbCritiqueNonCouverts = isCriticalApplicable ? (criticalRisks.length - couvertsCount) : 0;

          preuves = [
            `${activeRisks.length} aspect(s)/risque(s) environnemental(aux) de type RISQUE enregistré(s)`,
            `Détermination de significativité (§6.1.2, ${pctC}%) : ${evaluesSignificatifs.length}/${activeRisks.length} aspect(s) évalué(s) avec critère documenté (≥10 car.)`,
            `Conditions de fonctionnement (${pctD}%) : ${conditionsIdentifiees.size}/3 condition(s) distincte(s) (${Array.from(conditionsIdentifiees).join(', ') || 'aucune'})`,
            `Perspective de cycle de vie (${pctE}%) : ${etapesIdentifiees.size}/${totalEtapesNorme} étape(s) renseignée(s) (${Array.from(etapesIdentifiees).join(', ') || 'aucune'})`,
            `${nbRetard} risque(s) en retard de révision`,
            isCriticalApplicable
              ? `Risques critiques couverts (${pctB}) : ${couvertsCount}/${criticalRisks.length} avec plan d'action (${nbCritiqueNonCouverts} non couvert(s))`
              : "Risques critiques couverts : Aucun risque environnemental critique (composante non applicable, poids reporté)"
          ];
        }
      } else if (clause.id === '14001-6.2') {
        const targetEnd = this.getEndOfMonthDate(mois);
        const target90DaysAgo = new Date(targetEnd);
        target90DaysAgo.setDate(target90DaysAgo.getDate() - DELAI_SUIVI_OBJECTIF_JOURS);
        const target90DaysAgoStr = target90DaysAgo.toISOString().slice(0, 10);

        const objectifsEnv = allObjectifs.filter(o => o.typeRisque === 'ENVIRONNEMENT' || o.typeRisque === 'MULTIPLE');
        const limiteControle = "La cohérence avec la politique et la prise en compte des aspects environnementaux ne sont pas contrôlées.";

        if (objectifsEnv.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun objectif environnemental défini pour ce site — exigence non démontrée (clause 6.2 exige des objectifs mesurables ou évaluables)";
          preuves = [
            "0 objectif environnemental enregistré pour ce site",
            limiteControle
          ];
        } else {
          // A (50 %) : objectifs mesurables ou évaluables et planifiés
          // Pour chaque objectif, part des 6 critères satisfaits :
          // intitule non vide, indicateur non vide, responsable non vide, dateEcheance valide,
          // ressourcesNecessaires ≥ 5 caractères, planActionIds.length ≥ 1
          // Ne pas exiger uniteCible ni valeurCible > 0 (objectifs qualitatifs admis)
          let sumPartsA = 0;
          objectifsEnv.forEach(o => {
            let critCount = 0;
            if (o.intitule && o.intitule.trim().length > 0) critCount++;
            if (o.indicateur && o.indicateur.trim().length > 0) critCount++;
            if (o.responsable && o.responsable.trim().length > 0) critCount++;
            if (o.dateEcheance && !isNaN(new Date(o.dateEcheance).getTime())) critCount++;
            if (o.ressourcesNecessaires && o.ressourcesNecessaires.trim().length >= MIN_TEXTE_RESSOURCES_OBJECTIF) critCount++;
            if (o.planActionIds && o.planActionIds.length >= 1) critCount++;
            sumPartsA += critCount / 6;
          });
          const ratioA = sumPartsA / objectifsEnv.length;

          // B (20 %) : objectifs communiqués aux parties prenantes (dateCommunication renseignée)
          const communiques = objectifsEnv.filter(o => Boolean(o.dateCommunication && o.dateCommunication.trim().length > 0)).length;
          const ratioB = communiques / objectifsEnv.length;

          // C (15 %) : objectifs suivis (parmi les EN_COURS, part dont dateDerniereMaj ou createdAt < 90 jours ; aucun EN_COURS -> non applicable)
          const enCoursList = objectifsEnv.filter(o => o.statut === 'EN_COURS');
          let ratioC = 0;
          let aJourCount = 0;
          let poidsC = 0;
          if (enCoursList.length > 0) {
            poidsC = 0.15;
            aJourCount = enCoursList.filter(o => {
              const dateRef = (o.dateDerniereMaj || o.createdAt || '').slice(0, 10);
              return Boolean(dateRef && dateRef >= target90DaysAgoStr);
            }).length;
            ratioC = aJourCount / enCoursList.length;
          }

          // D (15 %) : résultats (parmi ATTEINT/NON_ATTEINT/ABANDONNE, part de ATTEINT ; aucun clos -> non applicable)
          const closList = objectifsEnv.filter(o => o.statut === 'ATTEINT' || o.statut === 'NON_ATTEINT' || o.statut === 'ABANDONNE');
          let ratioD = 0;
          let atteintsCount = 0;
          let poidsD = 0;
          if (closList.length > 0) {
            poidsD = 0.15;
            atteintsCount = closList.filter(o => o.statut === 'ATTEINT').length;
            ratioD = atteintsCount / closList.length;
          }

          // Report des poids pour C et D seulement
          const sumPoids = 0.50 + 0.20 + poidsC + poidsD;
          const sumValeursPonderees = (0.50 * ratioA) + (0.20 * ratioB) + (poidsC * ratioC) + (poidsD * ratioD);
          const ratioFinal = sumValeursPonderees / sumPoids;
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

          detail = `Objectifs planifiés (50%) : ${Math.round(ratioA * 100)}%, Communiqués (20%) : ${communiques}/${objectifsEnv.length} (${Math.round(ratioB * 100)}%), Suivi révision <90j (15%) : ${enCoursList.length > 0 ? `${aJourCount}/${enCoursList.length} (${Math.round(ratioC * 100)}%)` : 'non applicable (0 en cours)'}, Résultats (15%) : ${closList.length > 0 ? `${atteintsCount}/${closList.length} atteints (${Math.round(ratioD * 100)}%)` : 'non applicable (0 clos)'}`;
          preuves = [
            `Mesurabilité & planification (50%) : score moyen ${Math.round(ratioA * 100)}% sur ${objectifsEnv.length} objectif(s) environnemental(aux) (6 critères : intitulé, indicateur, responsable, échéance, ressources ≥${MIN_TEXTE_RESSOURCES_OBJECTIF} car., plan d'action)`,
            `Communication aux parties prenantes (20%) : ${communiques}/${objectifsEnv.length} objectif(s) avec date de communication tracée (${Math.round(ratioB * 100)}%)`,
            enCoursList.length > 0
              ? `Suivi récent <90j (15%) : ${aJourCount}/${enCoursList.length} objectif(s) en cours révisé(s) récemment`
              : "Suivi récent <90j (15%) : Aucun objectif en cours — composante non applicable (poids reporté)",
            closList.length > 0
              ? `Résultats d'atteinte (15%) : ${atteintsCount}/${closList.length} objectif(s) clos atteint(s)`
              : "Résultats d'atteinte (15%) : Aucun objectif clos — composante non applicable (poids reporté)",
            limiteControle
          ];
        }
      } else if (clause.id === '14001-6.3') {
        const allChanges = allChangements.filter(c => c.typeRisque === 'ENVIRONNEMENT' || c.typeRisque === 'MULTIPLE');

        if (allChanges.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun changement environnemental enregistré — exigence non démontrée (clause 6.3 ISO 14001:2026 exige une gestion structurée des modifications)";
          preuves = ["Aucun changement environnemental planifié ou évalué enregistré pour ce périmètre", "Exigence non démontrée : exigence de gestion proactive des changements ISO 14001:2026"];
        } else {
          // Composante A (50%) : Évaluation préalable (conséquences & ressources obligatoires)
          const evalues = allChanges.filter(c => c.consequencesPotentielles && c.consequencesPotentielles.trim().length > 0 && c.ressourcesNecessaires && c.ressourcesNecessaires.trim().length > 0).length;
          const ratioA = evalues / allChanges.length;

          // Composante B (50%) : Clôture & Efficacité pour les changements mis en œuvre
          const misEnOeuvre = allChanges.filter(c => c.statut === 'MIS_EN_OEUVRE');
          const hasMisEnOeuvre = misEnOeuvre.length > 0;
          let ratioB = 0;
          let combinedRatio = ratioA;

          if (hasMisEnOeuvre) {
            const verifiees = misEnOeuvre.filter(c => c.efficaciteVerifiee).length;
            ratioB = verifiees / misEnOeuvre.length;
            combinedRatio = (ratioA + ratioB) / 2;
          }

          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = hasMisEnOeuvre
            ? `${allChanges.length} changement(s) ENV géré(s) : évaluation préalable ${Math.round(ratioA * 100)}% (${evalues}/${allChanges.length}), efficacité vérifiée ${Math.round(ratioB * 100)}% (${misEnOeuvre.filter(c => c.efficaciteVerifiee).length}/${misEnOeuvre.length} mis en œuvre)`
            : `${allChanges.length} changement(s) ENV géré(s) : évaluation préalable ${Math.round(ratioA * 100)}% (${evalues}/${allChanges.length}), efficacité vérifiée : sans objet (aucun changement mis en œuvre)`;
          preuves = [
            `${allChanges.length} changement(s) environnemental(aux) recensé(s)`,
            `Évaluation préalable (conséquences & ressources) : ${evalues}/${allChanges.length} (${Math.round(ratioA * 100)}%)`,
            hasMisEnOeuvre
              ? `Vérification d'efficacité post-implémentation : ${misEnOeuvre.filter(c => c.efficaciteVerifiee).length}/${misEnOeuvre.length} (${Math.round(ratioB * 100)}%)`
              : "Aucun changement mis en œuvre nécessitant une revue d'efficacité à ce stade"
          ];
        }
      } else if (clause.id === '14001-6.1.3') {
        // Obligations de conformité environnementales (Clause 6.1.3 : 60% textes légaux + 40% exigences donneur d'ordre/site)
        const loisEnv = LAWS_DATA.filter(l => CATEGORIES_LOIS_ENV.includes(l.category));
        const endOfMonth = this.getEndOfMonthDate(mois);
        const endOfMonthStr = this.getEndOfMonthDateStr(mois);
        const twelveMonthsAgo = new Date(endOfMonth);
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - PERIODE_REVUE_LEGALE_MOIS);
        const twelveMonthsAgoStr = twelveMonthsAgo.toISOString().slice(0, 10);
        const twelveMonthsAgoExig = new Date(endOfMonth);
        twelveMonthsAgoExig.setMonth(twelveMonthsAgoExig.getMonth() - PERIODE_REVUE_EXIGENCES_MOIS);
        const twelveMonthsAgoExigStr = twelveMonthsAgoExig.toISOString().slice(0, 10);

        const sitesToCheck: Site[] = isAllSites ? ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'] : [site as Site];
        const totalCouples = loisEnv.length * sitesToCheck.length;

        // Composante A (60%) : Textes légaux environnementaux
        let determineesCount = 0;
        for (const s of sitesToCheck) {
          for (const law of loisEnv) {
            const ev = allLoiEvaluations.find(e => e.site === s && e.lawId === law.id);
            if (ev && (ev.applicable === 'OUI' || ev.applicable === 'NON') && ev.dateDetermination) {
              if (ev.dateDetermination <= endOfMonthStr && ev.dateDetermination >= twelveMonthsAgoStr) {
                determineesCount++;
              }
            }
          }
        }
        const ratioA = totalCouples > 0 ? (determineesCount / totalCouples) : 0;

        // Composante B (40%) : Exigences du donneur d'ordre, du site et engagements volontaires
        let sumRatioB = 0;
        let totalExigencesActivesPerimetre = 0;
        let totalExigencesDetermineesPerimetre = 0;
        let declarationsValidesCount = 0;

        for (const s of sitesToCheck) {
          const exigencesSite = allExigences.filter(e => 
            e.kind === 'EXIGENCE' && 
            e.actif !== false && 
            (e.site === s || e.site === 'TOUS')
          );
          totalExigencesActivesPerimetre += exigencesSite.length;

          if (exigencesSite.length > 0) {
            const determinees = exigencesSite.filter(e => 
              (e.applicable === 'OUI' || e.applicable === 'NON') && 
              Boolean(e.dateDetermination && e.dateDetermination <= endOfMonthStr && e.dateDetermination >= twelveMonthsAgoExigStr)
            ).length;
            totalExigencesDetermineesPerimetre += determinees;
            sumRatioB += (determinees / exigencesSite.length);
          } else {
            // Aucune exigence active -> chercher DECLARATION_AUCUNE active sous PERIODE_REVUE_EXIGENCES_MOIS avec justification >= MIN_TEXTE_EXIGENCE
            const declaration = allExigences.find(e => 
              e.kind === 'DECLARATION_AUCUNE' && 
              e.actif !== false && 
              (e.site === s || e.site === 'TOUS') && 
              Boolean(e.dateDeclaration && e.dateDeclaration <= endOfMonthStr && e.dateDeclaration >= twelveMonthsAgoExigStr) && 
              Boolean(e.justification && e.justification.trim().length >= MIN_TEXTE_EXIGENCE)
            );
            if (declaration) {
              sumRatioB += 1;
              declarationsValidesCount++;
            } else {
              sumRatioB += 0;
            }
          }
        }

        const ratioB = sitesToCheck.length > 0 ? (sumRatioB / sitesToCheck.length) : 0;

        // Score final : A (60%) + B (40%), composante B toujours applicable (poids non reporté)
        const combinedRatio = (0.60 * ratioA) + (0.40 * ratioB);
        scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;

        const infoExigences = totalExigencesActivesPerimetre > 0 
          ? `${totalExigencesDetermineesPerimetre}/${totalExigencesActivesPerimetre} exigence(s) déterminée(s)` 
          : (declarationsValidesCount > 0 ? 'déclaration formelle valide' : 'aucune exigence ni déclaration');

        detail = `Textes légaux (60%) : ${determineesCount}/${totalCouples} (${Math.round(ratioA * 100)}%), Exigences donneur d'ordre / site (40%) : ${Math.round(ratioB * 100)}% (${infoExigences})`;

        preuves = [
          `Textes légaux environnementaux (60%) : ${determineesCount}/${totalCouples} avec applicabilité (OUI/NON) déterminée sous ${PERIODE_REVUE_LEGALE_MOIS} mois`,
          `Exigences contractuelles / site / volontaires (40%) : ${totalExigencesActivesPerimetre} exigence(s) active(s) recensée(s), ${totalExigencesDetermineesPerimetre} déterminée(s) sous ${PERIODE_REVUE_EXIGENCES_MOIS} mois`,
          declarationsValidesCount > 0
            ? `Déclaration formelle « Aucune exigence écrite » en vigueur pour ${declarationsValidesCount} site(s) (justification ≥ ${MIN_TEXTE_EXIGENCE} caractères, validité ${PERIODE_REVUE_EXIGENCES_MOIS} mois)`
            : (totalExigencesActivesPerimetre === 0
                ? "Aucune exigence contractuelle recensée et aucune déclaration formelle d'absence en vigueur (volet 40% = 0)"
                : "Registre des exigences contractuelles et de site en cours de suivi"),
          "La clause 6.1.3 couvre l'ensemble des obligations de conformité (réglementation environnementale et exigences du donneur d'ordre / site / volontaires)"
        ];
      } else if (clause.id === '14001-6.1.4') {
        const risquesEnv = allRisques.filter(r => 
          (r.typeRisque === 'ENVIRONNEMENT' || r.typeRisque === 'MULTIPLE') && (r.statut === 'ACTIF' || r.statut === 'MAITRISE')
        );
        if (risquesEnv.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun risque/opportunité environnemental enregistré — exigence non démontrée (clause 6.1.4 exige un registre distinct et traçable)";
          preuves = ["0 risque/opportunité environnemental actif ou maîtrisé enregistré pour ce périmètre"];
        } else {
          // A (60%) : Traçabilité de source
          const avecTracabilite = risquesEnv.filter(r => r.sourceTracable && r.sourceTracable.clauseOrigine && r.sourceTracable.reference).length;
          const ratioA = avecTracabilite / risquesEnv.length;

          // B (30% ou 40%) : Détermination des risques et opportunités (0.5 pour >= 1 RISQUE + 0.5 pour >= 1 OPPORTUNITE)
          const nbRisques = risquesEnv.filter(r => (r.natureRisqueOpportunite ?? 'RISQUE') === 'RISQUE').length;
          const nbOpportunites = risquesEnv.filter(r => r.natureRisqueOpportunite === 'OPPORTUNITE').length;
          const ratioB = (nbRisques > 0 ? 0.5 : 0) + (nbOpportunites > 0 ? 0.5 : 0);

          // C (25%) : Conditions environnementales 4.1 déterminées « OUI » reliées aux risques / opportunités
          let totalConditionsOui = 0;
          let conditionsOuiReliees = 0;

          if (isAllSites) {
            targetSitesList.forEach(s => {
              const ctx = allContexte.find(c => c.site === s);
              if (ctx) {
                const condsOui = ctx.conditions.filter(c => isConditionDeterminee(c) && c.pertinence === 'OUI');
                totalConditionsOui += condsOui.length;
                condsOui.forEach(c => {
                  const hasLinkedRisk = allRisques.some(r =>
                    (r.site === s || (r.site as string) === 'TOUS') &&
                    (r.typeRisque === 'ENVIRONNEMENT' || r.typeRisque === 'MULTIPLE') &&
                    (r.statut === 'ACTIF' || r.statut === 'MAITRISE') &&
                    r.sourceTracable &&
                    r.sourceTracable.clauseOrigine === '4.1' &&
                    r.sourceTracable.reference === c.code
                  );
                  if (hasLinkedRisk) conditionsOuiReliees++;
                });
              }
            });
          } else {
            const ctx = allContexte.find(c => c.site === site);
            if (ctx) {
              const condsOui = ctx.conditions.filter(c => isConditionDeterminee(c) && c.pertinence === 'OUI');
              totalConditionsOui = condsOui.length;
              condsOui.forEach(c => {
                const hasLinkedRisk = risquesEnv.some(r =>
                  r.sourceTracable &&
                  r.sourceTracable.clauseOrigine === '4.1' &&
                  r.sourceTracable.reference === c.code
                );
                if (hasLinkedRisk) conditionsOuiReliees++;
              });
            }
          }

          if (totalConditionsOui === 0) {
            // Composante C non applicable -> poids reporté à 60% / 40%
            const combinedRatio = (0.60 * ratioA) + (0.40 * ratioB);
            scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
            detail = `Traçabilité de source (60%) : ${avecTracabilite}/${risquesEnv.length} (${Math.round(ratioA * 100)}%), Risques & opportunités identifiés (40%) : ${nbRisques} risque(s) & ${nbOpportunites} opportunité(s) (${Math.round(ratioB * 100)}%)`;
            preuves = [
              `Traçabilité documentée (§6.1.4, 60%) : ${avecTracabilite}/${risquesEnv.length} entrée(s) tracée(s) vers leur source (4.1/4.2/6.1.2/6.1.3)`,
              `Équilibre risques et opportunités (40%) : ${nbRisques} risque(s) et ${nbOpportunites} opportunité(s) déterminée(s) (${Math.round(ratioB * 100)}%)`,
              "Conditions environnementales 4.1 : aucune condition déterminée « Oui » (composante non applicable, poids reporté à 60/40)"
            ];
          } else {
            const ratioC = conditionsOuiReliees / totalConditionsOui;
            const combinedRatio = (0.45 * ratioA) + (0.30 * ratioB) + (0.25 * ratioC);
            scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
            detail = `Traçabilité de source (45%) : ${avecTracabilite}/${risquesEnv.length} (${Math.round(ratioA * 100)}%), Risques & opportunités (30%) : ${nbRisques} risque(s) & ${nbOpportunites} opportunité(s) (${Math.round(ratioB * 100)}%), Conditions 4.1 reliées (25%) : ${conditionsOuiReliees}/${totalConditionsOui} (${Math.round(ratioC * 100)}%)`;
            preuves = [
              `Traçabilité documentée (§6.1.4, 45%) : ${avecTracabilite}/${risquesEnv.length} entrée(s) tracée(s) vers leur source (4.1/4.2/6.1.2/6.1.3)`,
              `Équilibre risques et opportunités (30%) : ${nbRisques} risque(s) et ${nbOpportunites} opportunité(s) déterminée(s) (${Math.round(ratioB * 100)}%)`,
              `Conditions environnementales pertinentes (§6.1.4 / §4.1, 25%) : ${conditionsOuiReliees}/${totalConditionsOui} condition(s) « Oui » reliée(s) à au moins un risque/opportunité (${Math.round(ratioC * 100)}%)`
            ];
          }
        }
      } else if (clause.id === '14001-6.1.5') {
        // Planification d'actions (Clause 6.1.5 ISO 14001:2026)
        // Population évaluable :
        // 1. Risques actifs ENVIRONNEMENT ou MULTIPLE de nature RISQUE
        // 2. Obligations de conformité applicables non conformes (lois ENV et exigences client/site/volontaires au statut NON_CONFORME)
        const { loisApplicables, exigencesApplicables } = this.getApplicableEnvObligations(site, mois, allLoiEvaluations, allExigences);

        const loisNC = loisApplicables.filter(l => l.statutConformite === 'NON_CONFORME');
        const exigencesNC = exigencesApplicables.filter(e => e.statutConformite === 'NON_CONFORME');

        // Risques actifs ENVIRONNEMENT ou MULTIPLE de nature RISQUE
        const risquesActifsEnv = allRisques.filter(r => {
          const matchSite = isAllSites || r.site === site;
          const matchType = r.typeRisque === 'ENVIRONNEMENT' || r.typeRisque === 'MULTIPLE';
          const matchStatut = r.statut === 'ACTIF';
          const isRisque = (r.natureRisqueOpportunite ?? 'RISQUE') === 'RISQUE';
          return matchSite && matchType && matchStatut && isRisque;
        });

        const nbRisques = risquesActifsEnv.length;
        const nbObligationsNC = loisNC.length + exigencesNC.length;
        const totalPopulation = nbRisques + nbObligationsNC;

        if (totalPopulation === 0) {
          scoreObtenu = 0;
          detail = "Aucun risque environnemental actif ni obligation non conforme enregistrée (clause 6.1.5)";
          preuves = [
            "0 risque environnemental actif et 0 obligation de conformité non conforme enregistrée pour ce périmètre",
            "Score 0 : absence de risques actifs ou d'obligations non conformes pour évaluer la planification d'actions"
          ];
        } else {
          const plansMap = new Map(allPlanActions.map(p => [p.id, p]));
          const risquesAvecPlanValide = risquesActifsEnv.filter(r => Boolean(r.planActionId && plansMap.has(r.planActionId)));
          const loisAvecPlanValide = loisNC.filter(l => Boolean(l.planActionId && plansMap.has(l.planActionId)));
          const exigencesAvecPlanValide = exigencesNC.filter(e => Boolean(e.planActionId && plansMap.has(e.planActionId)));

          const totalCouverts = risquesAvecPlanValide.length + loisAvecPlanValide.length + exigencesAvecPlanValide.length;
          const ratioA = totalCouverts / totalPopulation;

          // Plans d'action liés
          const plansLiesIds = new Set<string>();
          risquesAvecPlanValide.forEach(r => plansLiesIds.add(r.planActionId!));
          loisAvecPlanValide.forEach(l => plansLiesIds.add(l.planActionId!));
          exigencesAvecPlanValide.forEach(e => plansLiesIds.add(e.planActionId!));
          const plansLies = Array.from(plansLiesIds).map(id => plansMap.get(id)!).filter(Boolean);

          // B (30 %) : part des plans liés qui ont un responsable et une échéance (champs responsable et delai de PlanAction)
          let ratioB = 0;
          let plansAvecRespEtDelai = 0;
          if (plansLies.length > 0) {
            plansAvecRespEtDelai = plansLies.filter(p => Boolean(p.responsable && p.responsable.trim()) && Boolean(p.delai && p.delai.trim())).length;
            ratioB = plansAvecRespEtDelai / plansLies.length;
          }

          // C (30 %) : part des plans liés TERMINE avec commentaireCloture >= 15 caractères (aucun plan clos -> non applicable)
          const plansClos = plansLies.filter(p => p.statut === 'TERMINE');
          let ratioC = 0;
          let plansClosEfficaces = 0;
          const hasPlansClos = plansClos.length > 0;

          if (hasPlansClos) {
            plansClosEfficaces = plansClos.filter(p => (p.commentaireCloture || '').trim().length >= 15).length;
            ratioC = plansClosEfficaces / plansClos.length;
            const ratioFinal = (0.40 * ratioA) + (0.30 * ratioB) + (0.30 * ratioC);
            scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
            detail = `Planification d'actions (§6.1.5) : couverture plans (40%) ${totalCouverts}/${totalPopulation} (${Math.round(ratioA * 100)}% [${risquesAvecPlanValide.length}/${nbRisques} risque(s), ${loisAvecPlanValide.length + exigencesAvecPlanValide.length}/${nbObligationsNC} obligation(s) NC]), attributs responsable/échéance (30%) ${plansAvecRespEtDelai}/${plansLies.length} (${Math.round(ratioB * 100)}%), efficacité plans clos (30%) ${plansClosEfficaces}/${plansClos.length} (${Math.round(ratioC * 100)}%)`;
            preuves = [
              `Couverture des risques actifs et obligations non conformes par un plan d'action validé (40%) : ${totalCouverts}/${totalPopulation} élément(s) (${nbRisques} risque(s) actif(s), ${nbObligationsNC} obligation(s) non conforme(s))`,
              `Définition des responsabilités et échéances (30%) : ${plansAvecRespEtDelai}/${plansLies.length} plan(s) lié(s) avec responsable et délai documentés`,
              `Évaluation de l'efficacité (§6.1.5, 30%) : ${plansClosEfficaces}/${plansClos.length} plan(s) clos avec commentaire d'efficacité (≥15 car.)`
            ];
          } else {
            // Report du poids de C sur A et B selon règle 3 (ratio = Σ(poids × valeur) / Σ(poids applicables))
            const ratioFinal = (0.40 * ratioA + 0.30 * ratioB) / 0.70;
            scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
            detail = `Planification d'actions (§6.1.5) : couverture plans ${totalCouverts}/${totalPopulation} (${Math.round(ratioA * 100)}% [${risquesAvecPlanValide.length}/${nbRisques} risque(s), ${loisAvecPlanValide.length + exigencesAvecPlanValide.length}/${nbObligationsNC} obligation(s) NC]), responsable/échéance ${plansAvecRespEtDelai}/${plansLies.length || 1} (${Math.round(ratioB * 100)}%) · 0 plan clos (composante efficacité non applicable, poids reporté)`;
            preuves = [
              `Couverture des risques actifs et obligations non conformes (poids reporté à 57,1%) : ${totalCouverts}/${totalPopulation} élément(s) couvert(s) (${nbRisques} risque(s) actif(s), ${nbObligationsNC} obligation(s) non conforme(s))`,
              `Définition des responsabilités et échéances (poids reporté à 42,9%) : ${plansAvecRespEtDelai}/${plansLies.length} plan(s) lié(s) avec responsable et délai documentés`,
              "Efficacité des plans (§6.1.5, 30%) : Aucun plan lié clôturé — composante non applicable (poids reporté sur A et B)"
            ];
          }
        }
      } else if (clause.id === '14001-7.1') {
        // Ressources (Clause 7.1 ISO 14001:2026)
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-7.1', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '14001-7.2') {
        // Compétences (Clause 7.2 ISO 14001:2026)
        const targetEnd72 = this.getEndOfMonthDate(mois);
        const targetEnd72Str = targetEnd72.toISOString().slice(0, 10);
        const targetStart72 = new Date(targetEnd72);
        targetStart72.setMonth(targetStart72.getMonth() - PERIODE_COMPETENCE_EFFICACITE_MOIS);
        const targetStart72Str = targetStart72.toISOString().slice(0, 10);

        const limiteControle72 = "La compétence réelle des personnes n'est pas mesurée, seulement les formations et l'évaluation de leur efficacité.";

        // A (50%) : sessions objet === 'COMPETENCE', norme in {ENVIRONNEMENT, MULTIPLE}, FAIT du mois vs cible
        const targetCompetence = (clause.objectifMensuel?.parSite || 1) * numSites;
        const sessionsCompetenceMois = allSensibilisations.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchDate = Boolean(s.date && s.date.startsWith(mois));
          const isDone = s.statut === 'FAIT' || (s as any).statut === 'EFFECTUE';
          const isCompetence = s.objet === 'COMPETENCE';
          const isEnvNorme = s.norme === 'ENVIRONNEMENT' || s.norme === 'MULTIPLE';
          return matchSite && matchDate && isDone && isCompetence && isEnvNorme;
        });
        const nbCompetenceMois = sessionsCompetenceMois.length;
        const ratioA = Math.min(nbCompetenceMois / Math.max(targetCompetence, 1), 1);

        // B (50%) : part de ces sessions (12 mois) avec efficaciteEvaluee === true (aucune -> 0)
        const sessionsCompetence12Mois = allSensibilisations.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const isDone = s.statut === 'FAIT' || (s as any).statut === 'EFFECTUE';
          const isCompetence = s.objet === 'COMPETENCE';
          const isEnvNorme = s.norme === 'ENVIRONNEMENT' || s.norme === 'MULTIPLE';
          if (!matchSite || !isDone || !isCompetence || !isEnvNorme) return false;
          const sDate = s.date ? s.date.slice(0, 10) : '';
          return sDate >= targetStart72Str && sDate <= targetEnd72Str;
        });
        const totalCompetence12Mois = sessionsCompetence12Mois.length;
        const avecEfficacite = sessionsCompetence12Mois.filter(s => s.efficaciteEvaluee === true).length;
        const ratioB = totalCompetence12Mois > 0 ? (avecEfficacite / totalCompetence12Mois) : 0;

        const ratioFinal = (0.50 * ratioA) + (0.50 * ratioB);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
        detail = `Formations compétences environnementales du mois (50%) : ${nbCompetenceMois}/${targetCompetence} (${Math.round(ratioA * 100)}%), Efficacité évaluée sur 12 mois (50%) : ${avecEfficacite}/${totalCompetence12Mois} (${Math.round(ratioB * 100)}%)`;
        preuves = [
          `Sessions compétences environnementales réalisées (§7.2, 50%) : ${nbCompetenceMois}/${targetCompetence} session(s) ce mois`,
          totalCompetence12Mois > 0
            ? `Évaluation de l'efficacité des compétences (50%) : ${avecEfficacite}/${totalCompetence12Mois} session(s) avec efficacité évaluée sur les 12 derniers mois (${Math.round(ratioB * 100)}%)`
            : "Évaluation de l'efficacité (50%) : Aucune session de formation aux compétences environnementales sur 12 mois (0 point)",
          limiteControle72
        ];
      } else if (clause.id === '14001-7.3') {
        // Sensibilisation (Clause 7.3 ISO 14001:2026)
        const targetEnd73 = this.getEndOfMonthDate(mois);
        const targetEnd73Str = targetEnd73.toISOString().slice(0, 10);
        const targetStart73 = new Date(targetEnd73);
        targetStart73.setMonth(targetStart73.getMonth() - PERIODE_COUVERTURE_SUJETS_ENV_MOIS);
        const targetStart73Str = targetStart73.toISOString().slice(0, 10);

        // A (50%) : sessions objet === 'SENSIBILISATION_ENV' FAIT du mois vs cible mensuelle
        const targetSensibEnv = (clause.objectifMensuel?.parSite || 4) * numSites;
        const sensibEnvMois = allSensibilisations.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchDate = Boolean(s.date && s.date.startsWith(mois));
          const isDone = s.statut === 'FAIT' || (s as any).statut === 'EFFECTUE';
          const isSensibEnv = s.objet === 'SENSIBILISATION_ENV';
          return matchSite && matchDate && isDone && isSensibEnv;
        });
        const nbSensibEnvMois = sensibEnvMois.length;
        const ratioA = Math.min(nbSensibEnvMois / Math.max(targetSensibEnv, 1), 1);

        // B (50%) : sujets distincts couverts sur 12 mois / 4
        const sensibEnv12Mois = allSensibilisations.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const isDone = s.statut === 'FAIT' || (s as any).statut === 'EFFECTUE';
          const isSensibEnv = s.objet === 'SENSIBILISATION_ENV';
          if (!matchSite || !isDone || !isSensibEnv) return false;
          const sDate = s.date ? s.date.slice(0, 10) : '';
          return sDate >= targetStart73Str && sDate <= targetEnd73Str;
        });

        const sujetsCouverts = new Set<string>();
        for (const s of sensibEnv12Mois) {
          if (Array.isArray(s.sujetsEnv)) {
            s.sujetsEnv.forEach(sj => sujetsCouverts.add(sj));
          }
        }
        const nbSujetsCouverts = sujetsCouverts.size;
        const ratioB = Math.min(nbSujetsCouverts / 4, 1);

        const ratioFinal = (0.50 * ratioA) + (0.50 * ratioB);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
        detail = `Séances de sensibilisation ENV du mois (50%) : ${nbSensibEnvMois}/${targetSensibEnv} (${Math.round(ratioA * 100)}%), Sujets normatifs couverts sur 12 mois (50%) : ${nbSujetsCouverts}/4 (${Math.round(ratioB * 100)}%)`;
        preuves = [
          `Volume de sensibilisation environnementale (§7.3, 50%) : ${nbSensibEnvMois}/${targetSensibEnv} séance(s) réalisée(s) ce mois`,
          `Couverture thématique ISO 14001 §7.3 (50%) : ${nbSujetsCouverts}/4 sujets distincts abordés sous 12 mois (${Array.from(sujetsCouverts).join(', ') || 'aucun'})`,
          `Période d'évaluation de la couverture thématique : ${PERIODE_COUVERTURE_SUJETS_ENV_MOIS} mois`
        ];
      } else if (clause.id === '14001-7.4') {
        // Communication (Clause 7.4 ISO 14001:2026)
        const targetEnd74 = this.getEndOfMonthDate(mois);
        const targetEnd74Str = targetEnd74.toISOString().slice(0, 10);
        const targetStart74 = new Date(targetEnd74);
        targetStart74.setMonth(targetStart74.getMonth() - PERIODE_COMMUNICATION_ENV_MOIS);
        const targetStart74Str = targetStart74.toISOString().slice(0, 10);

        const targetSites: Site[] = isAllSites
          ? ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER']
          : [site as Site];

        // Messages officiels ENV sur 12 mois
        const messagesEnv12Mois = allMessages.filter(m => {
          const isEnvNorme = m.norme === 'ENVIRONNEMENT' || m.norme === 'MULTIPLE';
          if (!isEnvNorme) return false;
          const mDate = m.dateEnvoi ? m.dateEnvoi.slice(0, 10) : '';
          return mDate >= targetStart74Str && mDate <= targetEnd74Str;
        });

        // A : part des sites avec >= 1 message officiel ENV
        const sitesAvecMessage = targetSites.filter(s => {
          return messagesEnv12Mois.some(m => m.destinataires === 'TOUS' || m.destinataires === s);
        });
        const ratioA = targetSites.length > 0 ? (sitesAvecMessage.length / targetSites.length) : 0;

        // Communications externes ENV sur 12 mois avec decisionConsignee === true
        const commsEnv12Mois = allCommunicationsExternes.filter(c => {
          const isEnvNorme = c.norme === 'ENVIRONNEMENT' || c.norme === 'MULTIPLE';
          const isConsignee = c.decisionConsignee === true;
          if (!isEnvNorme || !isConsignee) return false;
          const cDate = c.date ? c.date.slice(0, 10) : '';
          return cDate >= targetStart74Str && cDate <= targetEnd74Str;
        });

        // B : part des sites avec >= 1 communication externe ENV consignée
        const sitesAvecCommExterne = targetSites.filter(s => {
          return commsEnv12Mois.some(c => c.site === s || (c.site as any) === 'TOUS');
        });
        const ratioB = targetSites.length > 0 ? (sitesAvecCommExterne.length / targetSites.length) : 0;

        if (sitesAvecMessage.length === 0 && sitesAvecCommExterne.length === 0) {
          scoreObtenu = 0;
          detail = "Aucune communication environnementale interne ni externe consignée sous 12 mois (clause 7.4)";
          preuves = [
            `0 site avec message officiel environnemental sous ${PERIODE_COMMUNICATION_ENV_MOIS} mois`,
            `0 site avec communication externe environnementale consignée sous ${PERIODE_COMMUNICATION_ENV_MOIS} mois`,
            "Non-conformité clause 7.4 : absence de processus de communication et décisions consignées"
          ];
        } else {
          const ratioFinal = (0.50 * ratioA) + (0.50 * ratioB);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
          detail = `Communication interne (50%) : ${sitesAvecMessage.length}/${targetSites.length} site(s) avec message officiel ENV (${Math.round(ratioA * 100)}%), Communication externe (50%) : ${sitesAvecCommExterne.length}/${targetSites.length} site(s) avec décision consignée (${Math.round(ratioB * 100)}%)`;
          preuves = [
            `Communication interne (§7.4.2, 50%) : ${sitesAvecMessage.length}/${targetSites.length} site(s) destinataire(s) d'au moins 1 message officiel environnemental sous 12 mois (${sitesAvecMessage.join(', ') || 'aucun'})`,
            `Communication externe (§7.4.3, 50%) : ${sitesAvecCommExterne.length}/${targetSites.length} site(s) avec décision de communiquer consignée sous 12 mois (${sitesAvecCommExterne.join(', ') || 'aucun'})`,
            `Fenêtre temporelle d'évaluation : ${PERIODE_COMMUNICATION_ENV_MOIS} mois glissants`
          ];
        }
      } else if (clause.id === '14001-8.1') {
        const limiteControle = "La maîtrise opérationnelle fine des processus fournis de l'extérieur n'est pas évaluée.";

        // A (40%) : Maîtrise des aspects — part des risques actifs ENVIRONNEMENT / MULTIPLE ayant mesuresMaitrise.length >= 1
        // Aucun risque environnemental actif -> clause = 0
        const activeRisksEnv = allRisques.filter(r => 
          (r.typeRisque === 'ENVIRONNEMENT' || r.typeRisque === 'MULTIPLE') &&
          (r.statut === 'ACTIF' || r.statut === 'MAITRISE') &&
          (r.natureRisqueOpportunite ?? 'RISQUE') === 'RISQUE'
        );

        if (activeRisksEnv.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun aspect/risque environnemental actif enregistré pour ce site — maîtrise opérationnelle non démontrée (clause 8.1 = 0)";
          preuves = [
            "0 aspect/risque environnemental actif dans le registre (clause 8.1 = 0)",
            limiteControle
          ];
        } else {
          const avecMesures = activeRisksEnv.filter(r => r.mesuresMaitrise && r.mesuresMaitrise.length >= 1).length;
          const ratioA = avecMesures / activeRisksEnv.length;

          // B (30%) : Fournisseurs / prestataires environnementaux (procurement)
          // Conforme si statut === 'APPROUVE' (ou 'APPROUVE_SOUS_CONDITION') ET exigencesEnvCommuniquees === true avec date renseignée
          const fournisseursEnv = allFournisseurs.filter(f => f.typeRisque === 'ENVIRONNEMENT' || f.typeRisque === 'MULTIPLE');
          const isBApplicable = fournisseursEnv.length > 0;
          let ratioB = 0;
          let approuvesCount = 0;
          let informesCount = 0;
          let conformesBCount = 0;
          if (isBApplicable) {
            approuvesCount = fournisseursEnv.filter(f => f.statut === 'APPROUVE' || f.statut === 'APPROUVE_SOUS_CONDITION').length;
            informesCount = fournisseursEnv.filter(f => f.exigencesEnvCommuniquees === true && Boolean(f.dateCommunicationExigencesEnv && f.dateCommunicationExigencesEnv.trim() !== '')).length;
            conformesBCount = fournisseursEnv.filter(f => (f.statut === 'APPROUVE' || f.statut === 'APPROUVE_SOUS_CONDITION') && f.exigencesEnvCommuniquees === true && Boolean(f.dateCommunicationExigencesEnv && f.dateCommunicationExigencesEnv.trim() !== '')).length;
            ratioB = conformesBCount / fournisseursEnv.length;
          }

          // C (30%) : Anomalies environnementales traitées
          // Aucune anomalie -> composante non applicable
          const itemsAnomaliesEnv = allAnomalies.filter(a => {
            const matchSite = isAllSites || a.site === site;
            const matchDate = Boolean(a.date && a.date.startsWith(mois));
            const matchEnv = a.categorie === 'Environnement' || a.categorie === 'ENV';
            return matchSite && matchDate && matchEnv;
          });
          const isCApplicable = itemsAnomaliesEnv.length > 0;
          let ratioC = 0;
          let resolues = 0;
          let enCoursNonEchues = 0;
          if (isCApplicable) {
            const todayDateStr = new Date().toISOString().slice(0, 10);
            const evalDateStr = this.getEndOfMonthDateStr(mois);
            const refDateStr = todayDateStr < evalDateStr ? todayDateStr : evalDateStr;

            resolues = itemsAnomaliesEnv.filter(a => a.statut === 'RESOLU').length;
            enCoursNonEchues = itemsAnomaliesEnv.filter(a => {
              if (a.statut === 'RESOLU') return false;
              const hasAction = Boolean((a as any).planActionId || a.actionCorrective || a.statut === 'EN COURS');
              if (!hasAction) return false;
              if (!a.delai) return true;
              return a.delai >= refDateStr;
            }).length;
            ratioC = Math.min(((resolues * 1.0) + (enCoursNonEchues * 0.90)) / itemsAnomaliesEnv.length, 1);
          }

          // Pondération dynamique (40 / 30 / 30)
          const pA = 0.40;
          const pB = 0.30;
          const pC = 0.30;

          let sumPoids = pA;
          let sumProduits = pA * ratioA;

          if (isBApplicable) {
            sumPoids += pB;
            sumProduits += pB * ratioB;
          }
          if (isCApplicable) {
            sumPoids += pC;
            sumProduits += pC * ratioC;
          }

          const ratioFinal = sumProduits / sumPoids;
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

          const pctA = Math.round((pA / sumPoids) * 100);
          const pctB = isBApplicable ? `${Math.round((pB / sumPoids) * 100)}%` : 'non applicable';
          const pctC = isCApplicable ? `${Math.round((pC / sumPoids) * 100)}%` : 'non applicable';

          detail = `Aspects maîtrisés (${pctA}%) : ${avecMesures}/${activeRisksEnv.length} (${Math.round(ratioA * 100)}%), Fournisseurs (${pctB}) : ${isBApplicable ? `${approuvesCount}/${fournisseursEnv.length} approuvés, dont ${informesCount} informés (${Math.round(ratioB * 100)}%)` : 'reporté'}, Anomalies (${pctC}) : ${isCApplicable ? `${resolues + enCoursNonEchues}/${itemsAnomaliesEnv.length} (${Math.round(ratioC * 100)}%)` : 'reporté'}`;

          preuves = [
            `Maîtrise des aspects environnementaux (${pctA}%) : ${avecMesures}/${activeRisksEnv.length} aspect(s) actif(s) avec mesures de maîtrise définies (${Math.round(ratioA * 100)}%)`,
            isBApplicable
              ? `Fournisseurs/procurement environnemental (${pctB}) : ${approuvesCount} approuvé(s) sur ${fournisseursEnv.length}, dont ${informesCount} informé(s) des exigences environnementales (${conformesBCount} conforme(s))`
              : "Fournisseurs/procurement environnemental : Aucun fournisseur concerné (composante non applicable, poids reporté)",
            isCApplicable
              ? `Traitement des anomalies environnementales (${pctC}) : ${resolues} résolue(s), ${enCoursNonEchues} en cours non échue(s) sur ${itemsAnomaliesEnv.length} anomalie(s)`
              : "Traitement des anomalies environnementales : Aucune anomalie environnementale ce mois (composante non applicable, poids reporté)",
            limiteControle
          ];
        }
      } else if (clause.id === '14001-8.2') {
        const targetEnd = this.getEndOfMonthDate(mois);
        const targetEndStr = targetEnd.toISOString().slice(0, 10);
        const targetStartUrg = new Date(targetEnd);
        targetStartUrg.setMonth(targetStartUrg.getMonth() - PERIODE_REFERENCE_URGENCE_MOIS);
        const targetStartUrgStr = targetStartUrg.toISOString().slice(0, 10);

        const sitesCibles = isAllSites ? (['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'] as Site[]) : [site as Site];

        // A (30 %) : sites avec ≥ 1 document clauseId '14001-8.2' en vigueur et révision non échue
        const sitesAvecPlan = sitesCibles.filter(s => {
          return allDocs.some(d => {
            if (d.clauseId !== '14001-8.2') return false;
            if (d.statut !== 'EN_VIGUEUR') return false;
            const matchSite = !d.site || d.site === 'TOUS' || d.site === s;
            if (!matchSite) return false;
            const isNonEchue = !d.dateProchRevision || d.dateProchRevision >= targetEndStr;
            return isNonEchue;
          });
        }).length;
        const ratioA = sitesCibles.length > 0 ? (sitesAvecPlan / sitesCibles.length) : 0;

        // B (20 %) : sites avec ≥ 1 sensibilisation objet === 'URGENCE' FAIT et norme in {ENVIRONNEMENT, MULTIPLE} (sur 12 mois)
        const sitesAvecSensibUrg = sitesCibles.filter(s => {
          return allSensibilisations.some(sb => {
            if (sb.site !== s) return false;
            const isDone = sb.statut === 'FAIT' || (sb as any).statut === 'EFFECTUE';
            if (!isDone || sb.objet !== 'URGENCE') return false;
            const isEnv = sb.norme === 'ENVIRONNEMENT' || sb.norme === 'MULTIPLE';
            if (!isEnv) return false;
            const sbDate = sb.date ? sb.date.slice(0, 10) : '';
            return sbDate >= targetStartUrgStr && sbDate <= targetEndStr;
          });
        }).length;
        const ratioB = sitesCibles.length > 0 ? (sitesAvecSensibUrg / sitesCibles.length) : 0;

        // C (30 %) : sites avec ≥ 1 ExerciceUrgence de type SUR_TABLE/SIMULATION/EVACUATION et typeUrgence in {ENVIRONNEMENT, MIXTE} (sur 12 mois)
        const sitesAvecExercice = sitesCibles.filter(s => {
          return allExercicesUrgence.some(ex => {
            if (ex.site !== s) return false;
            const isValidType = ex.type === 'SUR_TABLE' || ex.type === 'SIMULATION' || ex.type === 'EVACUATION';
            if (!isValidType) return false;
            const isEnvType = ex.typeUrgence === 'ENVIRONNEMENT' || ex.typeUrgence === 'MIXTE';
            if (!isEnvType) return false;
            const exDate = ex.date ? ex.date.slice(0, 10) : '';
            return exDate >= targetStartUrgStr && exDate <= targetEndStr;
          });
        }).length;
        const ratioC = sitesCibles.length > 0 ? (sitesAvecExercice / sitesCibles.length) : 0;

        // D (20 %) : part des exercices et urgences réelles environnementaux avec planRevise ou planActionId (aucun → 0)
        const exercicesEnvPeriode = allExercicesUrgence.filter(ex => {
          const matchSite = sitesCibles.includes(ex.site);
          if (!matchSite) return false;
          const isEnvType = ex.typeUrgence === 'ENVIRONNEMENT' || ex.typeUrgence === 'MIXTE';
          if (!isEnvType) return false;
          const exDate = ex.date ? ex.date.slice(0, 10) : '';
          return exDate >= targetStartUrgStr && exDate <= targetEndStr;
        });
        let ratioD = 0;
        let avecRevisionOuAction = 0;
        if (exercicesEnvPeriode.length > 0) {
          avecRevisionOuAction = exercicesEnvPeriode.filter(ex => ex.planRevise === true || Boolean(ex.planActionId)).length;
          ratioD = avecRevisionOuAction / exercicesEnvPeriode.length;
        }

        // Pondération : 30% plan + 20% formation + 30% exercices + 20% révision
        const ratioFinal = (0.30 * ratioA) + (0.20 * ratioB) + (0.30 * ratioC) + (0.20 * ratioD);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

        // Alertes d'urgence environnementales (restent en preuves sans attribution de points)
        const alertsEnv = allAlerts.filter(a => {
          const matchSite = isAllSites || a.site === site || a.site === 'TOUS';
          return matchSite && (a.typeUrgence === 'ENVIRONNEMENT' || a.typeUrgence === 'MIXTE');
        });

        detail = `Plans d'urgence (30%) : ${sitesAvecPlan}/${sitesCibles.length} site(s) (${Math.round(ratioA * 100)}%), Formation urgence env. (20%) : ${sitesAvecSensibUrg}/${sitesCibles.length} site(s) (${Math.round(ratioB * 100)}%), Exercices périodiques (30%) : ${sitesAvecExercice}/${sitesCibles.length} site(s) (${Math.round(ratioC * 100)}%), Retours d'expérience/CAPA (20%) : ${avecRevisionOuAction}/${exercicesEnvPeriode.length} (${Math.round(ratioD * 100)}%)`;

        preuves = [
          `Plans d'urgence environnementale en vigueur non échus (30%) : ${sitesAvecPlan}/${sitesCibles.length} site(s) couvert(s) par un document 14001-8.2 conforme`,
          `Sensibilisations et formations urgence environnementale (20%) : ${sitesAvecSensibUrg}/${sitesCibles.length} site(s) avec séance d'urgence env. réalisée sur 12 mois`,
          `Exercices d'urgence environnementale (30%) : ${sitesAvecExercice}/${sitesCibles.length} site(s) avec exercice simulé/table/évacuation réalisé sur 12 mois`,
          exercicesEnvPeriode.length > 0
            ? `Révision du plan / CAPA post-exercice (20%) : ${avecRevisionOuAction}/${exercicesEnvPeriode.length} exercice(s) env. avec plan révisé ou CAPA engagée`
            : "Révision du plan / CAPA post-exercice (20%) : Aucun exercice d'urgence environnementale réalisé sur la période (0%)",
          alertsEnv.length > 0
            ? `Information : ${alertsEnv.length} alerte(s) d'urgence environnementale tracée(s) dans le registre (sans attribution de points)`
            : "Information : Aucune alerte d'urgence environnementale déclenchée sur la période"
        ];
      } else if (clause.id === '14001-9.1') {
        // Surveillance et mesure environnementale (Clause 9.1 ISO 14001:2026)
        // 40% conformité aux seuils applicables validés
        // 20% volume de relevés terrain
        // 20% traçabilité aux aspects significatifs (AES)
        // 20% équipements à usage environnemental étalonnés et non échus
        const targetReleves = (clause.objectifMensuel?.parSite || 4) * numSites;
        const items = allEnvMonitoring.filter(m => {
          const matchSite = isAllSites || m.site === site;
          const matchDate = Boolean(m.date && m.date.startsWith(mois));
          return matchSite && matchDate;
        });
        const total = items.length;
        const evaluables = items.filter(m => this.getEnvMonitoringEvaluation(m).evaluable);
        const nonEvaluablesCount = total - evaluables.length;
        const conformes = evaluables.filter(m => this.isEnvMonitoringConforme(m)).length;
        const avecAspectLie = items.filter(m => Boolean(m.aspectEnvironnementalLie && m.aspectEnvironnementalLie.trim() !== '')).length;

        // Équipements à usage environnemental
        const equipementsEnv = allEquipements.filter(e => {
          const matchSite = isAllSites || e.site === 'TOUS' || e.site === site;
          return matchSite && e.usageEnvironnemental === true;
        });
        const hasEquipementsEnv = equipementsEnv.length > 0;
        let etalonnesValides = 0;
        let ratioEtalonnage = 0;
        if (hasEquipementsEnv) {
          etalonnesValides = equipementsEnv.filter(e => {
            const dateValide = !e.dateProchainEtalonnage || e.dateProchainEtalonnage >= endOfMonthDateStr;
            const conformeValide = e.conforme !== false;
            return dateValide && conformeValide;
          }).length;
          ratioEtalonnage = etalonnesValides / equipementsEnv.length;
        }

        // Décompte des seuils non validés
        const siteSeuilsAll = allSeuils.filter(s => s.actif && (s.site === 'TOUS' || s.site === site));
        const nonValidesSeuilsCount = siteSeuilsAll.filter(s => !s.valide).length;

        const hasEvaluables = evaluables.length > 0;
        const ratioQuantite = Math.min(total / Math.max(targetReleves, 1), 1);
        const ratioTracabilite = total > 0 ? (avecAspectLie / total) : 0;
        let ratioConformite = 0;
        if (hasEvaluables) {
          ratioConformite = conformes / evaluables.length;
        }

        // Calcul dynamique des poids (40 / 20 / 20 / 20 avec report)
        let sumPoids = 0;
        let sumValeursPonderees = 0;

        if (hasEvaluables) {
          sumPoids += 0.40;
          sumValeursPonderees += 0.40 * ratioConformite;
        }
        sumPoids += 0.20;
        sumValeursPonderees += 0.20 * ratioQuantite;
        sumPoids += 0.20;
        sumValeursPonderees += 0.20 * ratioTracabilite;
        if (hasEquipementsEnv) {
          sumPoids += 0.20;
          sumValeursPonderees += 0.20 * ratioEtalonnage;
        }

        const ratioFinal = sumPoids > 0 ? (sumValeursPonderees / sumPoids) : 0;
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

        const partConformite = hasEvaluables
          ? `${conformes}/${evaluables.length} conforme(s) aux seuils (${Math.round(ratioConformite * 100)}%)`
          : "conformité aux seuils : non applicable (aucun relevé évaluable)";
        const partNonEval = nonEvaluablesCount > 0 ? `, ${nonEvaluablesCount} relevé(s) sans seuil applicable, non évalué(s)` : "";
        const partNonValides = nonValidesSeuilsCount > 0 ? `, ${nonValidesSeuilsCount} seuil(s) non validé(s) ignoré(s)` : "";
        const partEtal = hasEquipementsEnv
          ? `Équipements étalonnés : ${etalonnesValides}/${equipementsEnv.length} (${Math.round(ratioEtalonnage * 100)}%)`
          : "Équipements étalonnés : non applicable (aucun équipement ENV)";

        detail = `${partConformite}${partNonEval}${partNonValides}, Volume : ${total}/${targetReleves} (${Math.round(ratioQuantite * 100)}%), Traçabilité AES : ${avecAspectLie}/${total || 1} (${Math.round(ratioTracabilite * 100)}%), ${partEtal}`;

        preuves = [
          hasEvaluables
            ? `Surveillance environnementale : ${conformes}/${evaluables.length} relevé(s) évaluable(s) conforme(s) aux seuils environnementaux applicables (${Math.round(ratioConformite * 100)}%)`
            : "Surveillance environnementale : conformité aux seuils non applicable (aucun relevé évaluable, poids reporté)",
          ...(nonEvaluablesCount > 0 ? [`Information : ${nonEvaluablesCount} relevé(s) sans seuil applicable, non évalué(s)`] : []),
          ...(nonValidesSeuilsCount > 0 ? [`Information : ${nonValidesSeuilsCount} seuil(s) non validé(s) ignoré(s)`] : []),
          `Volume de surveillance terrain : ${total}/${targetReleves} relevé(s) attendu(s) pour la période (${Math.round(ratioQuantite * 100)}%)`,
          `Traçabilité aux aspects environnementaux : ${avecAspectLie}/${total || 1} relevé(s) explicitement rattaché(s) au registre des risques environnementaux (Clause 6.1.2) (${Math.round(ratioTracabilite * 100)}%)`,
          hasEquipementsEnv
            ? `Équipements à usage environnemental étalonnés et valides (§9.1) : ${etalonnesValides}/${equipementsEnv.length} équipement(s) (${Math.round(ratioEtalonnage * 100)}%)`
            : "Équipements à usage environnemental : aucun équipement ENV enregistré (composante non applicable, poids reporté)",
          "Les critères d'évaluation (seuils) viennent du donneur d'ordre ou du chantier ; ils ne sont pas fixés par la plateforme."
        ];
      } else if (clause.id === '14001-9.1.2') {
        // Évaluation de la conformité (Clause 9.1.2) : 40% obligations de conformité (lois + exigences site/client) + 30% registre documentaire + 30% surveillance terrain
        const endOfMonth = this.getEndOfMonthDate(mois);
        const endOfMonthStr = this.getEndOfMonthDateStr(mois);
        const twelveMonthsAgo = new Date(endOfMonth);
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - PERIODE_REFERENCE_SURVEILLANCE_ENV_MOIS);
        const twelveMonthsAgoStr = twelveMonthsAgo.toISOString().slice(0, 10);

        // Décompte des seuils non validés
        const siteSeuilsAll = allSeuils.filter(s => s.actif && (s.site === 'TOUS' || s.site === site));
        const nonValidesSeuilsCount = siteSeuilsAll.filter(s => !s.valide).length;

        // A (40%) : Obligations de conformité applicables (textes légaux ENV + exigences client/site/volontaires avec applicable === 'OUI' déterminées sous 12 mois)
        const envLawIds = new Set(LAWS_DATA.filter(l => CATEGORIES_LOIS_ENV.includes(l.category)).map(l => l.id));
        const { loisApplicables, exigencesApplicables } = this.getApplicableEnvObligations(site, mois, allLoiEvaluations, allExigences);

        let conformesLois = 0;
        let sousCapaLois = 0;
        for (const ev of loisApplicables) {
          if (ev.statutConformite === 'CONFORME' && ev.dateEvaluation && ev.dateEvaluation <= endOfMonthStr && ev.dateEvaluation >= twelveMonthsAgoStr) {
            conformesLois += 1;
          } else if (ev.statutConformite === 'NON_CONFORME' && ev.planActionId) {
            const plan = allPlanActions.find(p => p.id === ev.planActionId);
            if (plan && (plan.statut as string) !== 'ANNULE') {
              sousCapaLois += 1;
            }
          }
        }

        let conformesExigences = 0;
        let sousCapaExigences = 0;
        for (const ex of exigencesApplicables) {
          if (ex.statutConformite === 'CONFORME' && ex.dateEvaluation && ex.dateEvaluation <= endOfMonthStr && ex.dateEvaluation >= twelveMonthsAgoStr) {
            conformesExigences += 1;
          } else if (ex.statutConformite === 'NON_CONFORME' && ex.planActionId) {
            const plan = allPlanActions.find(p => p.id === ex.planActionId);
            if (plan && (plan.statut as string) !== 'ANNULE') {
              sousCapaExigences += 1;
            }
          }
        }

        // 1. Délais de validité de détermination
        const targetEndLegal = new Date(endOfMonth);
        targetEndLegal.setMonth(targetEndLegal.getMonth() - PERIODE_REVUE_LEGALE_MOIS);
        const twelveMonthsAgoLegalStr = targetEndLegal.toISOString().slice(0, 10);

        const targetEndExig = new Date(endOfMonth);
        targetEndExig.setMonth(targetEndExig.getMonth() - PERIODE_REVUE_EXIGENCES_MOIS);
        const twelveMonthsAgoExigStr = targetEndExig.toISOString().slice(0, 10);

        // 2. Périmètre des chantiers
        const targetSites: Site[] = isAllSites ? ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'] : [site as Site];

        // 3. loisNonDeterminees
        let loisNonDeterminees = 0;
        for (const s of targetSites) {
          for (const lawId of envLawIds) {
            const ev = allLoiEvaluations.find(e => e.site === s && e.lawId === lawId);
            if (ev && ev.applicable === 'OUI') {
              continue;
            }
            if (ev && ev.applicable === 'NON' && ev.dateDetermination && ev.dateDetermination >= twelveMonthsAgoLegalStr && ev.dateDetermination <= endOfMonthStr) {
              continue;
            }
            loisNonDeterminees++;
          }
        }

        // 4. exigencesNonDeterminees
        const nonDetermineesExigencesList = allExigences.filter(e => {
          if (e.kind !== 'EXIGENCE' || e.actif === false) return false;
          const matchSite = isAllSites || e.site === site || e.site === 'TOUS';
          if (!matchSite) return false;
          if (e.applicable === 'OUI') return false;
          if (e.applicable === 'NON' && e.dateDetermination && e.dateDetermination >= twelveMonthsAgoExigStr && e.dateDetermination <= endOfMonthStr) {
            return false;
          }
          return true;
        });
        const exigencesNonDeterminees = nonDetermineesExigencesList.length;

        const totalNonDeterminees = loisNonDeterminees + exigencesNonDeterminees;
        const totalApplicables = loisApplicables.length + exigencesApplicables.length + totalNonDeterminees;
        const hasObligations = totalApplicables > 0;
        const conformesTotal = conformesLois + conformesExigences;
        const sousCapaTotal = sousCapaLois + sousCapaExigences;
        const ratioA = hasObligations ? (conformesTotal * 1 + sousCapaTotal * 0.5) / totalApplicables : 0;

        // B (30%) : Registre documentaire d'évaluation de conformité
        const docs = allDocs.filter(d => {
          const matchSite = isAllSites || d.site === site || d.site === 'TOUS';
          const titre = (d.titre || '').toLowerCase();
          const desc = (d.description || '').toLowerCase();
          const isEnvLegal = d.clauseId === '14001-9.1.2' || 
            (d.categorie === 'REGISTRE' && (titre.includes('réglementaire') || titre.includes('légal') || titre.includes('aspects')) && (titre.includes('env') || desc.includes('env')));
          return matchSite && isEnvLegal;
        });
        const totalDocs = docs.length;
        const docsEnVigueur = docs.filter(d => d.statut === 'EN_VIGUEUR').length;
        const hasDocs = totalDocs > 0;
        const ratioDocs = hasDocs ? (docsEnVigueur / totalDocs) : 0;

        // C (30%) : Surveillance des contrôles terrain conformes aux seuils sur 12 mois
        const monitoringItems = allEnvMonitoring.filter(m => {
          const matchSite = isAllSites || m.site === site;
          const matchDate = Boolean(m.date && m.date <= endOfMonthStr && m.date >= twelveMonthsAgoStr);
          return matchSite && matchDate;
        });
        const totalMonitoring = monitoringItems.length;
        const evaluablesMonitoring = monitoringItems.filter(m => this.getEnvMonitoringEvaluation(m).evaluable);
        const nonEvaluablesMonitoringCount = totalMonitoring - evaluablesMonitoring.length;
        const conformesMonitoring = evaluablesMonitoring.filter(m => this.isEnvMonitoringConforme(m)).length;
        const hasMonitoring = evaluablesMonitoring.length > 0;
        const ratioMesures = hasMonitoring ? (conformesMonitoring / evaluablesMonitoring.length) : 0;

        // Redistribution des poids selon règle 3 (ratio = Σ(poids × valeur) / Σ(poids des composantes applicables))
        let sumPoids = 0;
        let sumValeursPonderees = 0;

        if (hasObligations) {
          sumPoids += 0.40;
          sumValeursPonderees += 0.40 * ratioA;
        }
        if (hasDocs) {
          sumPoids += 0.30;
          sumValeursPonderees += 0.30 * ratioDocs;
        }
        if (hasMonitoring) {
          sumPoids += 0.30;
          sumValeursPonderees += 0.30 * ratioMesures;
        }

        if (sumPoids === 0) {
          scoreObtenu = 0;
          detail = "Aucune évaluation d'obligations de conformité, registre documentaire ni relevé de surveillance terrain — score 0 (sans donnée = 0, clause 9.1.2)";
          preuves = [
            "0 obligation de conformité environnementale applicable évaluée (lois + exigences donneur d'ordre, clause 9.1.2)",
            "0 document du registre légal environnemental en vigueur",
            "0 relevé de surveillance environnementale sur les 12 derniers mois",
            ...(nonValidesSeuilsCount > 0 ? [`Information : ${nonValidesSeuilsCount} seuil(s) non validé(s) ignoré(s)`] : []),
            "Non-conformité clause 9.1.2 : absence totale de données d'évaluation de la conformité"
          ];
        } else {
          const ratioFinal = sumValeursPonderees / sumPoids;
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
          
          const detailsParts: string[] = [];
          if (hasObligations) {
            detailsParts.push(`Conformité obligations ENV : ${Math.round(ratioA * 100)}% (${conformesTotal} conf., ${sousCapaTotal} sous CAPA / ${totalApplicables} obligations [lois applicables : ${loisApplicables.length}, exigences applicables : ${exigencesApplicables.length}, non déterminées : ${totalNonDeterminees}])`);
          } else {
            detailsParts.push("Conformité obligations : non applicable (toutes les lois environnementales déterminées « non applicable » depuis moins de 12 mois, aucune exigence à traiter). Applicabilité déclarée non applicable pour toutes les lois environnementales : la justification doit pouvoir être présentée à l'auditeur.");
          }
          if (hasDocs) detailsParts.push(`Registre ENV : ${docsEnVigueur}/${totalDocs} doc(s) en vigueur (${Math.round(ratioDocs * 100)}%)`);
          else detailsParts.push("Registre ENV : non applicable (0 doc)");
          if (hasMonitoring) {
            const nonEvalTxt = nonEvaluablesMonitoringCount > 0 ? ` (${nonEvaluablesMonitoringCount} relevé(s) sans seuil applicable, non évalué(s))` : "";
            detailsParts.push(`Surveillance terrain : ${conformesMonitoring}/${evaluablesMonitoring.length} relevé(s) conforme(s) aux seuils (${Math.round(ratioMesures * 100)}%)${nonEvalTxt}`);
          } else {
            detailsParts.push(totalMonitoring > 0
              ? `Surveillance terrain : non applicable (${totalMonitoring} relevé(s) sans seuil applicable, non évalué(s))`
              : "Surveillance terrain : non applicable (0 relevé <12m)");
          }

          if (nonValidesSeuilsCount > 0) {
            detailsParts.push(`${nonValidesSeuilsCount} seuil(s) non validé(s) ignoré(s)`);
          }

          detail = detailsParts.join(', ');
          preuves = [
            hasObligations
              ? `Conformité obligations environnementales (lois + exigences donneur d'ordre/site) : ${conformesTotal} conforme(s) <12m (${conformesLois} lois, ${conformesExigences} exigences), ${sousCapaTotal} sous CAPA active (${sousCapaLois} lois, ${sousCapaExigences} exigences) sur ${totalApplicables} obligation(s) applicable(s) (dont ${totalNonDeterminees} non déterminée(s), comptée(s) 0) (${Math.round(ratioA * 100)}%)`
              : "Conformité obligations environnementales : toutes les lois environnementales sont déterminées « non applicable » depuis moins de 12 mois et aucune exigence n'est à traiter (composante non applicable, poids reporté). Applicabilité déclarée non applicable pour toutes les lois environnementales : la justification doit pouvoir être présentée à l'auditeur.",
            hasDocs
              ? `Registre documentaire légal environnemental : ${docsEnVigueur}/${totalDocs} document(s) EN_VIGUEUR (${Math.round(ratioDocs * 100)}%)`
              : "Registre documentaire légal environnemental : 0 document en vigueur (composante non applicable, poids reporté)",
            hasMonitoring
              ? `Surveillance des paramètres environnementaux terrain sur 12 mois : ${conformesMonitoring}/${evaluablesMonitoring.length} relevé(s) conforme(s) aux seuils (${Math.round(ratioMesures * 100)}%)`
              : (totalMonitoring > 0
                  ? `Surveillance environnementale terrain : ${totalMonitoring} relevé(s) sans seuil applicable, non évalué(s) (composante non applicable, poids reporté)`
                  : "Surveillance environnementale terrain : 0 relevé sur 12 mois (composante non applicable, poids reporté)"),
            ...(nonEvaluablesMonitoringCount > 0 && hasMonitoring ? [`Information : ${nonEvaluablesMonitoringCount} relevé(s) sans seuil applicable, non évalué(s)`] : []),
            ...(nonValidesSeuilsCount > 0 ? [`Information : ${nonValidesSeuilsCount} seuil(s) non validé(s) ignoré(s)`] : [])
          ];
        }
      } else if (clause.id === '14001-9.2') {
        // Audits internes environnementaux & Programme documenté (Clause 9.2 / ISO 19011 / ISO 14001:2026 § 9.2.2)
        // 35 % volume d'audits réalisés vs objectif
        // 20 % score moyen terrain
        // 20 % impartialité (rotation croisée)
        // 15 % objectifs d'audit distincts documentés
        // 10 % programme d'audit documenté (14001-9.2 EN_VIGUEUR non échu)
        const target = (clause.objectifMensuel?.parSite || 1) * numSites;
        const items = allAudits.filter(a => {
          const matchSite = !a.deleted && (isAllSites || a.site === site);
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          const matchPortee = a.portee === 'ENVIRONNEMENT' || a.portee === 'MULTIPLE';
          return matchSite && matchDate && matchPortee;
        });
        const nbAudits = items.length;

        // Contrôle du programme d'audit documenté (§ 9.2.2)
        const hasDocProgramme = allDocs.some(d => {
          if (d.clauseId !== '14001-9.2') return false;
          if (d.statut !== 'EN_VIGUEUR') return false;
          const matchSite = !d.site || d.site === 'TOUS' || d.site === site;
          if (!matchSite) return false;
          const isNonEchue = !d.dateProchRevision || d.dateProchRevision >= endOfMonthDateStr;
          return isNonEchue;
        });
        const ratioDocProgramme = hasDocProgramme ? 1 : 0;

        const ratioQuantite = Math.min(nbAudits / Math.max(target, 1), 1);
        const avgScore = nbAudits > 0 ? Math.round(items.reduce((acc, curr) => acc + (curr.score || 0), 0) / nbAudits) : 0;
        const ratioQualite = Math.min(avgScore / 100, 1);
        const itemsAvecCreateur = items.filter(a => a.createurSite !== undefined);
        const auditeurImpartial = itemsAvecCreateur.filter(a => {
          if (a.createurSite === 'TOUS') return true;
          return a.createurSite !== a.site;
        }).length;
        const ratioImpartialite = itemsAvecCreateur.length > 0 ? (auditeurImpartial / itemsAvecCreateur.length) : 0;
        const avecObjectif = items.filter(a => a.objectifAudit && a.objectifAudit.trim().length > 0).length;
        const ratioObjectif = nbAudits > 0 ? (avecObjectif / nbAudits) : 0;

        const ratioFinal = (ratioQuantite * 0.35) + (ratioQualite * 0.20) + (ratioImpartialite * 0.20) + (ratioObjectif * 0.15) + (ratioDocProgramme * 0.10);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

        if (nbAudits === 0) {
          detail = `0 audit environnemental réalisé ce mois (${target} planifié), programme documenté : ${hasDocProgramme ? 'oui (conforme)' : 'non'}`;
          preuves = [
            `Volume d'audits vs objectif (35%) : 0 audit environnemental réalisé sur ${target} planifié(s) (0%)`,
            `Score moyen terrain environnement (20%) : aucun audit (0%)`,
            `Objectivité et indépendance de l'auditeur (ISO 19011 / Clause 9.2, 20%) : 0 mission (0%)`,
            `Objectifs d'audit distincts documentés (clause 9.2.2, 15%) : 0 audit (0%)`,
            `Programme d'audit documenté (§9.2.2, 10%) : ${hasDocProgramme ? 'Document 14001-9.2 conforme en vigueur et révision non échue (100%)' : 'Aucun programme annuel documenté en vigueur (0%)'}`
          ];
        } else {
          detail = `${nbAudits} audit(s) ENV sur ${target} (${Math.round(ratioQuantite * 100)}%), score moy. ${avgScore}%, impartialité : ${auditeurImpartial}/${itemsAvecCreateur.length}, objectifs : ${avecObjectif}/${nbAudits}, prog. documenté : ${hasDocProgramme ? 'oui' : 'non'}`;
          preuves = [
            `Volume d'audits vs objectif (35%) : ${nbAudits}/${target} audit(s) réalisé(s) (${Math.round(ratioQuantite * 100)}%)`,
            `Score moyen terrain environnement (20%) : ${avgScore}%`,
            `Objectivité et indépendance de l'auditeur (ISO 19011 / Clause 9.2, 20%) : ${auditeurImpartial}/${itemsAvecCreateur.length} missions validées en rotation croisée`,
            `Objectifs d'audit distincts documentés (clause 9.2.2, 15%) : ${avecObjectif}/${nbAudits} audit(s) avec objectif d'audit distinct`,
            `Programme d'audit documenté (§9.2.2, 10%) : ${hasDocProgramme ? 'Document conforme en vigueur et révision non échue (100%)' : 'Aucun programme annuel documenté en vigueur (0%)'}`
          ];
        }
      } else if (clause.id === '14001-10.1') {
        // Amélioration continue (Clause 10.1)
        // Évaluation basée sur les données opérationnelles environnementales réelles :
        // 1. Clôture des anomalies et incidents ENV (CAPA) (poids 35%)
        // 2. Performance et score des audits environnementaux (poids 35%)
        // 3. Conformité des relevés de surveillance terrain selon les seuils (poids 30%)
        // Règle 3 : Aucune valeur par défaut (0% si aucune donnée), poids reporté si composante non applicable
        const endOfMonth = this.getEndOfMonthDate(mois);
        const endOfMonthStr = this.getEndOfMonthDateStr(mois);
        const twelveMonthsAgo = new Date(endOfMonth);
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - PERIODE_REFERENCE_SURVEILLANCE_ENV_MOIS);
        const twelveMonthsAgoStr = twelveMonthsAgo.toISOString().slice(0, 10);

        // Décompte des seuils non validés
        const siteSeuilsAll = allSeuils.filter(s => s.actif && (s.site === 'TOUS' || s.site === site));
        const nonValidesSeuilsCount = siteSeuilsAll.filter(s => !s.valide).length;

        const allScores = allIsoScores.filter(s => (site === 'TOUS' || s.site === site) && s.norme === 'ISO_14001' && s.moisAnnee !== mois);
        const sortedScores = [...allScores].sort((a, b) => a.moisAnnee.localeCompare(b.moisAnnee));
        let preuveEvolution: string | null = null;
        if (sortedScores.length >= 2) {
          const recents3 = sortedScores.slice(-3);
          const precedents3 = sortedScores.slice(-6, -3);
          const getScorePct = (s: IsoScoreResult) => s.pourcentage ?? (s as any).pourcentageTotal ?? 0;
          const moyRecente = recents3.reduce((acc, s) => acc + getScorePct(s), 0) / recents3.length;
          const moyPrecedente = precedents3.length > 0 
            ? precedents3.reduce((acc, s) => acc + getScorePct(s), 0) / precedents3.length 
            : moyRecente;
          const diff = Math.round(moyRecente - moyPrecedente);
          preuveEvolution = `Information (sans points) : Évolution score ISO 14001 sur 3 mois : ${Math.round(moyPrecedente)}% → ${Math.round(moyRecente)}% (${diff >= 0 ? '+' : ''}${diff} pts)`;
        }

        const inWindow101 = (d?: string): boolean => {
          const s = (d || '').slice(0, 10);
          return Boolean(s && s >= twelveMonthsAgoStr && s <= endOfMonthStr);
        };

        const anomaliesEnv = allAnomalies.filter(a => 
          (isAllSites || a.site === site) && 
          (a.categorie === 'Environnement' || a.categorie === 'ENV') &&
          inWindow101(a.date)
        );
        const evenementsEnv = allEvenements.filter(e => 
          (isAllSites || e.site === site) && 
          e.type === 'INCIDENT_ENV' &&
          inWindow101(e.date)
        );
        const totalCapaEnv = anomaliesEnv.length + evenementsEnv.length;
        const resolusCapaEnv = anomaliesEnv.filter(a => a.statut === 'RESOLU').length +
          evenementsEnv.filter(e => e.statut === 'CLOTURE' || (e as any).statut === 'RESOLU' || (e.planAction && e.planAction.statut === 'TERMINE')).length;

        const auditsEnv = allAudits.filter(a => 
          !a.deleted && 
          (isAllSites || a.site === site) && 
          (a.portee === 'ENVIRONNEMENT' || a.portee === 'MULTIPLE') &&
          inWindow101(a.date)
        );

        const envMonitoring = allEnvMonitoring.filter(m => {
          const matchSite = isAllSites || m.site === site;
          const matchDate = Boolean(m.date && m.date <= endOfMonthStr && m.date >= twelveMonthsAgoStr);
          return matchSite && matchDate;
        });
        const evaluablesMonitoring = envMonitoring.filter(m => this.getEnvMonitoringEvaluation(m).evaluable);
        const nonEvaluablesMonitoringCount = envMonitoring.length - evaluablesMonitoring.length;
        const conformesMonitoring = evaluablesMonitoring.filter(m => this.isEnvMonitoringConforme(m)).length;

        const hasCapa = totalCapaEnv > 0;
        const hasAudits = auditsEnv.length > 0;
        const hasMonitoring = evaluablesMonitoring.length > 0;

        if (!hasCapa && !hasAudits && !hasMonitoring) {
          scoreObtenu = 0;
          detail = `Aucune donnée environnementale enregistrée (0 CAPA, 0 audit, 0 relevé évaluable sur 12 mois) — amélioration continue non démontrable (clause 10.1)${nonValidesSeuilsCount > 0 ? `, ${nonValidesSeuilsCount} seuil(s) non validé(s) ignoré(s)` : ''}`;
          preuves = [
            "0 anomalie/incident environnemental enregistré sur 12 mois",
            "Performance des audits environnementaux (poids 35 %) : aucun audit réalisé sur les 12 derniers mois — 0 %",
            envMonitoring.length > 0
              ? `${envMonitoring.length} relevé(s) sans seuil applicable, non évalué(s)`
              : "0 relevé de surveillance environnementale disponible sur 12 mois",
            ...(nonValidesSeuilsCount > 0 ? [`Information : ${nonValidesSeuilsCount} seuil(s) non validé(s) ignoré(s)`] : []),
            "Non-conformité clause 10.1 : absence d'éléments tangibles démontrant l'amélioration continue",
            ...(preuveEvolution ? [preuveEvolution] : [])
          ];
        } else {
          let sumPoids = 0;
          let sumValeursPonderees = 0;

          let valCapa = 0;
          if (hasCapa) {
            valCapa = resolusCapaEnv / totalCapaEnv;
            sumPoids += 0.35;
            sumValeursPonderees += 0.35 * valCapa;
          }

          // Audits : composante toujours applicable (poids 35%)
          sumPoids += 0.35;
          let valAudits = 0;
          if (hasAudits) {
            const avgAuditScore = auditsEnv.reduce((acc, a) => acc + (a.score || 0), 0) / auditsEnv.length;
            valAudits = Math.min(avgAuditScore / 100, 1);
            sumValeursPonderees += 0.35 * valAudits;
          }

          let valMonitoring = 0;
          if (hasMonitoring) {
            valMonitoring = conformesMonitoring / evaluablesMonitoring.length;
            sumPoids += 0.30;
            sumValeursPonderees += 0.30 * valMonitoring;
          }

          const ratioFinal = sumPoids > 0 ? (sumValeursPonderees / sumPoids) : 0;
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

          const detailsList: string[] = [];
          if (hasCapa) detailsList.push(`CAPA ENV : ${resolusCapaEnv}/${totalCapaEnv} résolue(s) sur 12 mois (${Math.round(valCapa * 100)}%)`);
          else detailsList.push("CAPA ENV : non applicable (0)");

          if (hasAudits) detailsList.push(`Audits ENV : ${auditsEnv.length} réalisé(s) sur 12 mois, moy. ${Math.round(valAudits * 100)}%`);
          else detailsList.push("Audits ENV : aucun audit sur 12 mois (0 %)");

          if (hasMonitoring) {
            const nonEvalTxt = nonEvaluablesMonitoringCount > 0 ? ` (${nonEvaluablesMonitoringCount} relevé(s) sans seuil applicable, non évalué(s))` : "";
            detailsList.push(`Surveillance : ${conformesMonitoring}/${evaluablesMonitoring.length} conforme(s) aux seuils (${Math.round(valMonitoring * 100)}%)${nonEvalTxt}`);
          } else {
            detailsList.push(envMonitoring.length > 0
              ? `Surveillance : non applicable (${envMonitoring.length} relevé(s) sans seuil applicable, non évalué(s))`
              : "Surveillance : non applicable (0 relevé <12m)");
          }

          if (nonValidesSeuilsCount > 0) {
            detailsList.push(`${nonValidesSeuilsCount} seuil(s) non validé(s) ignoré(s)`);
          }

          detail = `Amélioration continue ENV (clause 10.1) : ${detailsList.join(' · ')}`;
          preuves = [
            hasCapa
              ? `Traitement et clôture des CAPA environnementales sur 12 mois (poids 35%) : ${resolusCapaEnv}/${totalCapaEnv} action(s) résolue(s) (${Math.round(valCapa * 100)}%)`
              : "Résolution des non-conformités ENV : aucune anomalie/incident enregistré sur 12 mois (composante non applicable, poids reporté)",
            hasAudits
              ? `Performance des audits environnementaux sur 12 mois (poids 35%) : ${auditsEnv.length} audit(s), score moyen ${Math.round(valAudits * 100)}%`
              : "Performance des audits environnementaux (poids 35 %) : aucun audit réalisé sur les 12 derniers mois — 0 %",
            hasMonitoring
              ? `Surveillance des paramètres environnementaux terrain sur 12 mois (poids 30%) : ${conformesMonitoring}/${evaluablesMonitoring.length} relevé(s) conforme(s) aux seuils (${Math.round(valMonitoring * 100)}%)`
              : (envMonitoring.length > 0
                  ? `Surveillance environnementale : ${envMonitoring.length} relevé(s) sans seuil applicable, non évalué(s) (composante non applicable, poids reporté)`
                  : "Surveillance environnementale : aucun relevé sur 12 mois (composante non applicable, poids reporté)"),
            ...(nonEvaluablesMonitoringCount > 0 && hasMonitoring ? [`Information : ${nonEvaluablesMonitoringCount} relevé(s) sans seuil applicable, non évalué(s)`] : []),
            ...(nonValidesSeuilsCount > 0 ? [`Information : ${nonValidesSeuilsCount} seuil(s) non validé(s) ignoré(s)`] : []),
            ...(preuveEvolution ? [preuveEvolution] : [])
          ];
        }
      } else if (clause.id === '14001-10.2') {
        // Non-conformité et action corrective (Clause 10.2 ISO 14001)
        const targetEnd = this.getEndOfMonthDate(mois);
        const twelveMonthsAgo = new Date(targetEnd);
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - PERIODE_REFERENCE_NC_ENV_MOIS);
        const twelveMonthsAgoStr = twelveMonthsAgo.toISOString().slice(0, 10);
        const endOfMonthStr = this.getEndOfMonthDateStr(mois);

        // (a) Anomalies environnementales du mois
        const itemsAnomalies = allAnomalies.filter(a => {
          const matchSite = isAllSites || a.site === site;
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          const matchEnv = a.categorie === 'Environnement' || a.categorie === 'ENV';
          return matchSite && matchDate && matchEnv;
        });

        // (b) Événements environnementaux du mois (type === 'INCIDENT_ENV')
        const itemsEvenements = allEvenements.filter(e => {
          const matchSite = isAllSites || e.site === site;
          const matchDate = Boolean(e.date && e.date.startsWith(mois));
          const matchEnv = e.type === 'INCIDENT_ENV';
          return matchSite && matchDate && matchEnv;
        });

        const totalElements = itemsAnomalies.length + itemsEvenements.length;

        // Identification des identifiants environnementaux pour les plans d'action
        const envEventIds = new Set(allEvenements.filter(e => e.type === 'INCIDENT_ENV').map(e => e.id));
        const envAnomalyIds = new Set(allAnomalies.filter(a => a.categorie === 'Environnement' || a.categorie === 'ENV').map(a => a.id));

        // (c) Plans d'actions environnementaux TERMINE dans le mois avec commentaireCloture >= 15 car.
        const capasCloturees = allPlanActions.filter(p => {
          const matchSite = isAllSites || p.site === site;
          const matchStatut = p.statut === 'TERMINE';
          const matchDate = Boolean(p.clotureDate && p.clotureDate.startsWith(mois));
          const isEnv = envEventIds.has(p.originId) || envAnomalyIds.has(p.originId) ||
            (p.originType === 'INCIDENT' && envEventIds.has(p.originId)) ||
            (p.originType === 'ANOMALIE' && envAnomalyIds.has(p.originId));
          return matchSite && matchStatut && matchDate && isEnv;
        });

        // Événements avec planAction embarqué clôturé dans le mois
        for (const e of allEvenements) {
          const matchSite = isAllSites || e.site === site;
          if (matchSite && e.type === 'INCIDENT_ENV' && e.planAction && e.planAction.statut === 'TERMINE') {
            const pDate = e.planAction.clotureDate || (e.planAction as any).dateCloture || '';
            if (pDate.startsWith(mois) && !capasCloturees.some(cp => cp.id === e.planAction!.id)) {
              capasCloturees.push(e.planAction);
            }
          }
        }

        const todayDateStr = new Date().toISOString().slice(0, 10);
        const evalDateStr = this.getEndOfMonthDateStr(mois);
        const refDateStr = todayDateStr < evalDateStr ? todayDateStr : evalDateStr;

        // 1. Valeurs des anomalies environnementales (logique actuelle)
        let resoluesAnomalies = 0;
        let enCoursAnomalies = 0;
        let nonTraiteesAnomalies = 0;
        let sumValuesAnomalies = 0;

        for (const a of itemsAnomalies) {
          if (a.statut === 'RESOLU') {
            resoluesAnomalies++;
            sumValuesAnomalies += 1.0;
          } else {
            const hasAction = Boolean((a as any).planActionId || a.actionCorrective || a.statut === 'EN COURS');
            const isNonEchue = !a.delai || a.delai >= refDateStr;
            if (hasAction && isNonEchue) {
              enCoursAnomalies++;
              sumValuesAnomalies += 0.90;
            } else {
              nonTraiteesAnomalies++;
              sumValuesAnomalies += 0;
            }
          }
        }

        // 2. Valeurs des événements environnementaux
        // Traité = causeRacine >= 15 car. ET (planAction présent OU statut === 'CLOTURE')
        // traité et CLOTURE = 1 ; traité et OUVERT = 0.9 ; sinon 0
        let cloturesEvenements = 0;
        let ouvertsTraitesEvenements = 0;
        let nonTraitesEvenements = 0;
        let sumValuesEvenements = 0;

        for (const e of itemsEvenements) {
          const causeRacineTrim = (e.causeRacine || '').trim();
          const isTraite = causeRacineTrim.length >= 15 && Boolean(e.planAction || e.statut === 'CLOTURE');
          if (isTraite) {
            if (e.statut === 'CLOTURE') {
              cloturesEvenements++;
              sumValuesEvenements += 1.0;
            } else {
              ouvertsTraitesEvenements++;
              sumValuesEvenements += 0.90;
            }
          } else {
            nonTraitesEvenements++;
            sumValuesEvenements += 0;
          }
        }

        // Vérification des données sur 12 mois pour la règle "Aucun élément ce mois"
        const has12mAnomalies = allAnomalies.some(a => {
          const matchSite = isAllSites || a.site === site;
          const matchEnv = a.categorie === 'Environnement' || a.categorie === 'ENV';
          const d = (a.date || '').slice(0, 10);
          return matchSite && matchEnv && d >= twelveMonthsAgoStr && d <= endOfMonthStr;
        });

        const has12mEvenements = allEvenements.some(e => {
          const matchSite = isAllSites || e.site === site;
          const matchEnv = e.type === 'INCIDENT_ENV';
          const d = (e.date || '').slice(0, 10);
          return matchSite && matchEnv && d >= twelveMonthsAgoStr && d <= endOfMonthStr;
        });

        const has12mPlanActions = allPlanActions.some(p => {
          const matchSite = isAllSites || p.site === site;
          const isEnv = envEventIds.has(p.originId) || envAnomalyIds.has(p.originId);
          const d = (p.createdAt || p.clotureDate || '').slice(0, 10);
          return matchSite && isEnv && d >= twelveMonthsAgoStr && d <= endOfMonthStr;
        });

        const hasAny12mData = has12mAnomalies || has12mEvenements || has12mPlanActions;

        if (totalElements === 0) {
          // Aucun élément ce mois
          if (!hasAny12mData) {
            scoreObtenu = 0;
            detail = "Aucune donnée du mois — aucun événement, anomalie ni plan d'action environnemental enregistré sur les 12 derniers mois (clause 10.2)";
            preuves = [
              "0 anomalie ni incident environnemental ce mois",
              "Aucune donnée environnementale enregistrée sur les 12 derniers mois — score neutre supprimé (0 point, règle d'intégrité ISO 14001)",
              "Non-conformité clause 10.2 : absence de maîtrise tracée des non-conformités et incidents"
            ];
          } else {
            // Un mois sans événement donne la composante traitement non applicable (poids reporté sur efficacité si présente)
            const capasApplicable = capasCloturees.length > 0;
            if (capasApplicable) {
              const capasEfficaces = capasCloturees.filter(p => (p.commentaireCloture || '').trim().length >= 15).length;
              const ratioEfficacite = capasEfficaces / capasCloturees.length;
              scoreObtenu = Math.round(ratioEfficacite * clause.points * 10) / 10;
              detail = `0 élément ce mois (traitement non applicable) · Efficacité CAPA ENV (100%) : ${capasEfficaces}/${capasCloturees.length} (${Math.round(ratioEfficacite * 100)}%)`;
              preuves = [
                "0 anomalie ni incident environnemental ce mois — composante traitement non applicable (poids reporté sur efficacité)",
                `Efficacité des actions correctives environnementales (§10.2 d, 100%) : ${capasEfficaces}/${capasCloturees.length} CAPA clôturée(s) avec analyse d'efficacité (≥15 car.)`,
                "Historique de non-conformités présent sur 12 mois glissants"
              ];
            } else {
              // Ni élément ce mois, ni CAPA clôturée ce mois, mais historique 12m présent
              const capas12m = allPlanActions.filter(p => {
                const matchSite = isAllSites || p.site === site;
                const matchStatut = p.statut === 'TERMINE';
                const isEnv = envEventIds.has(p.originId) || envAnomalyIds.has(p.originId);
                const d = (p.clotureDate || p.createdAt || '').slice(0, 10);
                return matchSite && matchStatut && isEnv && d >= twelveMonthsAgoStr && d <= endOfMonthStr;
              });

              if (capas12m.length > 0) {
                const efficaces12m = capas12m.filter(p => (p.commentaireCloture || '').trim().length >= 15).length;
                const ratio12m = efficaces12m / capas12m.length;
                scoreObtenu = Math.round(ratio12m * clause.points * 10) / 10;
                detail = `0 élément ce mois (traitement N/A) · Efficacité CAPA ENV des 12 derniers mois (100%) : ${efficaces12m}/${capas12m.length} (${Math.round(ratio12m * 100)}%)`;
                preuves = [
                  "0 incident ni anomalie environnementale ce mois — composante traitement non applicable",
                  `Efficacité CAPA environnementales (fenêtre 12 mois) : ${efficaces12m}/${capas12m.length} plan(s) clôturé(s) avec justification d'efficacité (≥15 car.) (${Math.round(ratio12m * 100)}%)`,
                  "Maîtrise démontrée par le solde d'efficacité des actions correctives antérieures"
                ];
              } else {
                scoreObtenu = 0;
                detail = "Aucune donnée du mois — aucune CAPA clôturée pour évaluer l'efficacité (clause 10.2)";
                preuves = [
                  "0 incident environnemental ni anomalie ce mois",
                  "0 plan d'action environnemental clôturé pour vérification de l'efficacité",
                  "Score 0 : absence de données vérifiables pour la période"
                ];
              }
            }
          }
        } else {
          // Éléments présents ce mois : 70% traitement + 30% efficacité
          const ratioTraitement = (sumValuesAnomalies + sumValuesEvenements) / totalElements;
          const capasApplicable = capasCloturees.length > 0;

          if (capasApplicable) {
            const capasEfficaces = capasCloturees.filter(p => (p.commentaireCloture || '').trim().length >= 15).length;
            const ratioEfficacite = capasEfficaces / capasCloturees.length;
            const ratioFinal = (0.70 * ratioTraitement) + (0.30 * ratioEfficacite);
            scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
            detail = `Traitement (70%) : ${Math.round(ratioTraitement * 100)}% (${itemsAnomalies.length} anomalie(s), ${itemsEvenements.length} événement(s)) · Efficacité (30%) : ${capasEfficaces}/${capasCloturees.length} CAPA (${Math.round(ratioEfficacite * 100)}%)`;
            preuves = [
              `Composante 1 Traitement (70%) : ${Math.round(ratioTraitement * 100)}% (${resoluesAnomalies} anomalie(s) résolue(s), ${enCoursAnomalies} en cours sous délai, ${cloturesEvenements} incident(s) clos avec cause racine, ${ouvertsTraitesEvenements} ouvert(s) avec cause & plan)`,
              `Composante 2 Efficacité CAPA (§10.2 d, 30%) : ${capasEfficaces}/${capasCloturees.length} plan(s) d'action environnemental(aux) terminé(s) avec commentaire d'efficacité documenté (≥15 car.) (${Math.round(ratioEfficacite * 100)}%)`
            ];
          } else {
            // Aucun plan d'action clôturé ce mois : l'autre composante pèse 100%
            const ratioFinal = ratioTraitement;
            scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
            detail = `Traitement des NC & événements ENV (100%, aucune CAPA clôturée ce mois) : ${Math.round(ratioTraitement * 100)}% (${totalElements} élément(s))`;
            preuves = [
              `Composante 1 Traitement (100%, poids reporté car 0 CAPA clôturée) : ${Math.round(ratioTraitement * 100)}% (${itemsAnomalies.length} anomalie(s) ENV, ${itemsEvenements.length} incident(s) ENV)`,
              `Détail : ${resoluesAnomalies} anomalie(s) résolue(s), ${enCoursAnomalies} en cours sous délai, ${cloturesEvenements} incident(s) clos, ${ouvertsTraitesEvenements} ouvert(s) avec cause & plan, ${nonTraitesEvenements + nonTraiteesAnomalies} non traité(s)`,
              "Composante 2 Efficacité CAPA (30%) : Aucune CAPA environnementale clôturée ce mois — poids reporté à 100% sur le traitement"
            ];
          }
        }
      } else if (clause.id === '14001-9.3') {
        // Revue de direction environnementale (Clause 9.3)
        const targetEnd = this.getEndOfMonthDate(mois);
        const targetStart = new Date(targetEnd);
        targetStart.setMonth(targetStart.getMonth() - PERIODE_REVUE_DIRECTION_MOIS);
        const targetStartStr = targetStart.toISOString().slice(0, 10);
        const targetEndStr = targetEnd.toISOString().slice(0, 10);

        // Sélection des revues de la même façon que le bloc actuel (filtre de norme existant)
        const revues = allRevues.filter(r => {
          if (r.statut !== 'REALISEE' && r.statut !== 'CLOTUREE') return false;
          if (!r.dateRevue) return false;
          const matchSite = isAllSites || !r.site || r.site === 'TOUS' || r.site === site;
          const matchNorme = !r.clauseIds || r.clauseIds.length === 0 || r.clauseIds.includes('14001-9.3');
          return matchSite && matchNorme && r.dateRevue >= targetStartStr && r.dateRevue <= targetEndStr;
        });

        // Recherche dans la GED documents_iso
        const docsRevue = allDocs.filter(d => {
          const is93 = d.clauseId === '14001-9.3' || d.categorie === 'REVUE_DIRECTION' || (d.titre && d.titre.toLowerCase().includes('revue de direction'));
          if (!is93 || d.statut !== 'EN_VIGUEUR') return false;
          const matchSite = isAllSites || !d.site || d.site === 'TOUS' || d.site === site;
          if (!matchSite) return false;
          const docDate = d.dateCreation ? d.dateCreation.slice(0, 10) : '';
          return docDate ? (docDate >= targetStartStr && docDate <= targetEndStr) : true;
        });

        const limiteControle = "La présence des informations est vérifiée, pas leur qualité.";

        if (revues.length === 0 && docsRevue.length === 0) {
          scoreObtenu = 0;
          detail = "Aucune revue de direction environnementale réalisée au cours des 12 derniers mois — exigence non démontrée (clause 9.3)";
          preuves = [
            `Aucune revue de direction environnementale réalisée sous ${PERIODE_REVUE_DIRECTION_MOIS} mois`,
            "0 compte-rendu en vigueur dans la GED pour la clause 14001-9.3",
            "Exigence non démontrée : absence de revue de direction du système de management environnemental",
            limiteControle
          ];
        } else if (revues.length === 0 && docsRevue.length > 0) {
          // Aucune revue structurée mais un document 14001-9.3 en vigueur -> 0,5 × clause.points
          scoreObtenu = Math.round(0.5 * clause.points * 10) / 10;
          detail = "Compte rendu archivé, entrées et sorties non tracées (clause 9.3)";
          preuves = [
            `Compte rendu officiel en vigueur ("${docsRevue[0].titre}") archivé en GED mais entrées et sorties non tracées dans l'application (50 % des points)`,
            limiteControle
          ];
        } else {
          // Revue structurée présente
          const recent = revues.sort((a, b) => new Date(b.dateRevue).getTime() - new Date(a.dateRevue).getTime())[0];

          // I = entrées renseignées (≥ MIN_TEXTE_REVUE = 5 caractères) / 13 :
          // suiviActionsRevuePrecedente, changementsContexteInterneExterne, evolutionObligationsPartiesInteressees,
          // evolutionAspectsSignificatifs, communicationsPartiesInteressees, risquesOpportunites, atteintePolitiqueObjectifs, tendancesEvenementsNC,
          // performanceIndicateurs, resultatsConformiteLegale, resultatsAudits, adequationRessources, opportunitesAmelioration
          const checkTextI = (val?: string) => Boolean(val && val.trim().length >= MIN_TEXTE_REVUE);
          const entreesList = [
            checkTextI(recent.suiviActionsRevuePrecedente),
            checkTextI(recent.changementsContexteInterneExterne),
            checkTextI(recent.evolutionObligationsPartiesInteressees),
            checkTextI(recent.evolutionAspectsSignificatifs),
            checkTextI(recent.communicationsPartiesInteressees),
            checkTextI(recent.risquesOpportunites),
            checkTextI(recent.atteintePolitiqueObjectifs),
            checkTextI(recent.tendancesEvenementsNC),
            checkTextI(recent.performanceIndicateurs),
            checkTextI(recent.resultatsConformiteLegale),
            checkTextI(recent.resultatsAudits),
            checkTextI(recent.adequationRessources),
            checkTextI(recent.opportunitesAmelioration)
          ];
          const countI = entreesList.filter(Boolean).length;
          const ratioI = countI / 13;

          // Détection d'objectifs environnementaux clos non atteints (§6.2)
          const hasObjectifNonAtteint = allObjectifs.some(o => {
            const matchSite = isAllSites || o.site === site || o.site === 'TOUS';
            const matchType = o.typeRisque === 'ENVIRONNEMENT' || o.typeRisque === 'MULTIPLE';
            const isClosNonAtteint = o.statut === 'NON_ATTEINT' || o.statut === 'ABANDONNE';
            return matchSite && matchType && isClosNonAtteint;
          });

          // O = sorties renseignées (ISO 14001:2026 §9.3.3) :
          // a) conclusionAdequationEfficacite
          // b) opportunitesAmelioration
          // c) besoinsChangementSMQSE ou besoinsRessources (une seule sortie : l'une ou l'autre suffit)
          // d) integrationProcessus
          // e) implicationsStrategiques — la valeur « Aucun » est valable
          // + si hasObjectifNonAtteint : 6e sortie conditionnelle actionsObjectifsNonAtteints (≥ MIN_TEXTE_REVUE car.), dénominateur 6 ; sinon sans objet, dénominateur 5
          const checkTextO = (val?: string) => Boolean(val && val.trim().length > 0);
          const baseSorties = [
            checkTextO(recent.conclusionAdequationEfficacite),
            checkTextO(recent.opportunitesAmelioration),
            checkTextO(recent.besoinsChangementSMQSE) || checkTextO(recent.besoinsRessources),
            checkTextO(recent.integrationProcessus),
            checkTextO(recent.implicationsStrategiques)
          ];
          const countBase = baseSorties.filter(Boolean).length;

          let countO: number;
          let denomO: number;
          if (hasObjectifNonAtteint) {
            denomO = 6;
            const actionObjValid = Boolean(recent.actionsObjectifsNonAtteints && recent.actionsObjectifsNonAtteints.trim().length >= MIN_TEXTE_REVUE);
            countO = countBase + (actionObjValid ? 1 : 0);
          } else {
            denomO = 5;
            countO = countBase;
          }
          const ratioO = countO / denomO;

          // S = suivi des décisions (TERMINE 1 ; EN_COURS délai non dépassé 0,5 ; dépassé 0 ; aucune décision -> 0)
          let ratioS = 0;
          const totalDecisions = recent.decisions ? recent.decisions.length : 0;
          let terminesCount = 0;
          let enCoursNonEchusCount = 0;
          let echusCount = 0;

          if (totalDecisions > 0) {
            let sumDecisions = 0;
            recent.decisions.forEach(d => {
              const st = this.normalizeStatut(d.statut);
              if (st === "TERMINE" || st === "CLOTURE" || st === "CLOTUREE" || st === "RESOLU") {
                sumDecisions += 1.0;
                terminesCount++;
              } else if (st === "EN_COURS" || st === "A_FAIRE" || st === "ACTIF") {
                if (!d.delai || d.delai >= targetEndStr) {
                  sumDecisions += 0.5;
                  enCoursNonEchusCount++;
                } else {
                  echusCount++;
                }
              } else {
                echusCount++;
              }
            });
            ratioS = sumDecisions / totalDecisions;
          }

          // D = fichierCompteRenduUrl non nul
          const ratioD = Boolean(recent.fichierCompteRenduUrl && recent.fichierCompteRenduUrl.trim() !== '') ? 1 : 0;

          // score = (0,35 I + 0,35 O + 0,15 S + 0,15 D) × points
          const finalRatio = (0.35 * ratioI) + (0.35 * ratioO) + (0.15 * ratioS) + (0.15 * ratioD);
          scoreObtenu = Math.round(finalRatio * clause.points * 10) / 10;
          detail = `Revue de direction ENV tenue le ${recent.dateRevue} (périodicité 12 mois respectée) : entrées ${countI}/13 (${Math.round(ratioI * 100)}%), sorties ${countO}/${denomO} (${Math.round(ratioO * 100)}%), décisions (${Math.round(ratioS * 100)}%), CR conservé : ${ratioD === 1 ? 'OUI' : 'NON'}`;
          preuves = [
            `Revue de direction environnementale réalisée le ${recent.dateRevue} (Période: ${recent.periode || 'N/A'}, organisée sous ${PERIODE_REVUE_DIRECTION_MOIS} mois)`,
            `Éléments d'entrée ISO 14001 §9.3 (35%) : ${countI}/13 rubriques renseignées (≥${MIN_TEXTE_REVUE} car.)`,
            `Éléments de sortie ISO 14001 §9.3 (35%) : ${countO}/${denomO} orientations et décisions documentées${hasObjectifNonAtteint ? ' (dont action objectifs non atteints requise, dénominateur 6)' : ' (action objectifs non atteints sans objet : aucun objectif clos non atteint, dénominateur 5)'}`,
            totalDecisions > 0
              ? `Suivi des décisions (15%) : ${terminesCount} clôturée(s), ${enCoursNonEchusCount} en cours sous délai, ${echusCount} échue(s) sur ${totalDecisions} décision(s)`
              : "Suivi des décisions (15%) : 0 décision enregistrée — composante à 0%",
            ratioD === 1
              ? `Conservation des informations documentées (15%) : Compte-rendu PDF officiel rattaché (${recent.fichierCompteRenduNom || 'Fichier joint'})`
              : "Conservation des informations documentées (15%) : Aucun compte-rendu PDF joint à la revue",
            limiteControle
          ];
        }
      } else if (clause.id === '14001-7.5') {
        // §7.5.2 identification, approbation ; §7.5.3 disponibilité, maîtrise des modifications, conservation
        // Mesurer la maîtrise sur les documents ISO 14001 non archivés :
        // 60 % documents « en vigueur » à révision non échue
        // 40 % documents avec version, responsable et fichierUrl renseignés
        // Aucun document → 0
        const docs14001 = allDocs.filter(d =>
          d.clauseId?.startsWith('14001') &&
          (isAllSites || !d.site || d.site === 'TOUS' || d.site === site) &&
          d.statut !== ('ARCHIVE' as any) &&
          !(d as any).archive
        );

        if (docs14001.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun document ISO 14001 non archivé enregistré pour ce périmètre — score 0";
          preuves = ["0 document ISO 14001 non archivé enregistré pour ce périmètre"];
        } else {
          const targetEndStr = this.getEndOfMonthDate(mois).toISOString().slice(0, 10);

          // Composante 1 (60 %) : documents « en vigueur » à révision non échue
          const enVigueurNonEchus = docs14001.filter(d =>
            d.statut === 'EN_VIGUEUR' &&
            (!d.dateProchRevision || d.dateProchRevision >= targetEndStr)
          );
          const ratioA = enVigueurNonEchus.length / docs14001.length;

          // Composante 2 (40 %) : documents avec version, responsable et fichierUrl renseignés
          const complets = docs14001.filter(d =>
            Boolean(d.version && d.version.trim()) &&
            Boolean(d.responsable && d.responsable.trim()) &&
            Boolean(d.fichierUrl && d.fichierUrl.trim())
          );
          const ratioB = complets.length / docs14001.length;

          const ratioFinal = (0.60 * ratioA) + (0.40 * ratioB);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

          detail = `Maîtrise documentaire : en vigueur non échus ${enVigueurNonEchus.length}/${docs14001.length} (${Math.round(ratioA * 100)}%), attributs complets (version, responsable, fichier) ${complets.length}/${docs14001.length} (${Math.round(ratioB * 100)}%)`;

          preuves = [
            `Disponibilité et validité (§7.5.3, 60%) : ${enVigueurNonEchus.length}/${docs14001.length} document(s) ISO 14001 EN VIGUEUR avec révision non échue au ${targetEndStr}`,
            `Identification et conservation (§7.5.2, 40%) : ${complets.length}/${docs14001.length} document(s) avec version, responsable et fichierUrl renseignés`
          ];
        }
      }

      scoreObtenu = Math.max(0, Math.min(scoreObtenu, clause.points));
      const pct = Math.round((scoreObtenu / clause.points) * 100);
      byClause.push({
        clauseId: clause.id,
        clause: clause.clause,
        titre: clause.titre,
        scoreObtenu,
        pointsMax: clause.points,
        pourcentage: pct,
        status: getIsoScoreStatus(pct),
        detail,
        preuves
      });
    }

    const scoreTotal = Math.round(byClause.reduce((acc, c) => acc + c.scoreObtenu, 0) * 10) / 10;
    const pointsMax = clauses.reduce((acc, c) => acc + c.points, 0);
    const pourcentage = Math.round((scoreTotal / Math.max(pointsMax, 1)) * 100);

    return {
      site,
      norme: 'ISO_14001',
      scoreTotal,
      pointsMax,
      pourcentage,
      status: getIsoScoreStatus(pourcentage),
      byClause,
      calculatedAt: new Date().toISOString(),
      period: mois,
      moisAnnee: mois
    };
  }

  async calculateISO9001Score(site: Site | 'TOUS', mois: string, isRecursiveCall: boolean = false): Promise<IsoScoreResult> {
    const clauses = ISO_CLAUSES_MAP.filter(c => c.norme === 'ISO_9001');
    const byClause: IsoClauseScore[] = [];

    const isAllSites = site === 'TOUS';
    const numSites = isAllSites ? 5 : 1;
    const siteFilter = isAllSites ? undefined : site;

    // Pré-chargement unique des collections pour éliminer les I/O localStorage redondantes
    const allDocs = this.getDocumentsIso();
    const allRisques = this.getRegistreRisques(siteFilter);
    const allObjectifs = this.getObjectifsCibles(siteFilter);
    const allChangements = this.getChangementsSme(siteFilter);
    const allSensibilisations = this.getSensibilisations();
    const allTravailleurs = this.getTravailleurs();
    const allAnomalies = this.getAnomalies();
    const allDialogues = this.getDialoguesConsolides(['QUALITE']);
    const allMessages = this.getMessagesOfficiels(site, undefined, undefined);
    const allStatsHeures = this.getStatsHeures();
    const allPermis = this.getPermisTravail(siteFilter);
    const allAudits = this.getAudits();
    const allEquipements = this.getEquipementsEtalonnage(site);
    const allFournisseurs = this.getFournisseurs(siteFilter);
    const allSatisfactions = this.getSatisfactionClients(site);
    const allPlans = this.getPlanActions();
    const allRevues = this.getRevuesDirection(siteFilter);
    const endOfMonthDateStr = this.getEndOfMonthDateStr(mois);

    for (const clause of clauses) {
      let scoreObtenu = 0;
      let detail = '';
      let preuves: string[] = [];

      if (clause.id === '9001-4.1') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-4.1', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-4.2') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-4.2', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-4.3') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-4.3', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-4.4') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-4.4', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-5.1') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-5.1', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-5.1.1') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-5.1.1', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-5.1.2') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-5.1.2', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-5.2') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-5.2', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-5.3') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-5.3', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-6.1.1') {
        const allQualiteItems = allRisques.filter(r => {
          const matchSite = isAllSites || r.site === site;
          return matchSite && r.typeRisque === 'QUALITE' && (r.statut === 'ACTIF' || r.statut === 'MAITRISE');
        });
        const hasRisques = allQualiteItems.some(r => (r.natureRisqueOpportunite ?? 'RISQUE') === 'RISQUE');
        const hasOpportunites = allQualiteItems.some(r => r.natureRisqueOpportunite === 'OPPORTUNITE');

        if (allQualiteItems.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun risque ni opportunité qualité déterminé — obligation de planification non satisfaite (clause 6.1.1)";
          preuves = ["0 risque/opportunité qualité enregistré — le processus de détermination systématique n'est pas démontré"];
        } else {
          const ratioCouverture = (hasRisques ? 0.5 : 0) + (hasOpportunites ? 0.5 : 0);
          scoreObtenu = Math.round(ratioCouverture * clause.points * 10) / 10;
          detail = `Détermination des risques : ${hasRisques ? 'oui' : 'non'} | Détermination des opportunités : ${hasOpportunites ? 'oui' : 'non'} (${allQualiteItems.length} élément(s) au registre)`;
          preuves = [
            hasRisques ? "Au moins un risque qualité déterminé et enregistré" : "Aucun risque qualité déterminé ce mois",
            hasOpportunites ? "Au moins une opportunité qualité déterminée et enregistrée" : "Aucune opportunité qualité déterminée ce mois"
          ];
        }
      } else if (clause.id === '9001-6.1.2' || clause.id === '9001-6.1') {
        const todayStr = this.getEndOfMonthDateStr(mois);
        const allRisks = allRisques.filter(r => r.typeRisque === 'QUALITE' && (r.natureRisqueOpportunite ?? 'RISQUE') === 'RISQUE');
        const activeRisks = allRisks.filter(r => r.statut === 'ACTIF' || r.statut === 'MAITRISE');

        if (activeRisks.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun risque qualité enregistré pour ce site — registre des risques absent (non-conformité clause 6.1.2)";
          preuves = ["0 risque qualité enregistré — obligation d'analyse des risques non satisfaite"];
        } else {
          const aJour = activeRisks.filter(r => r.dateProchaineRevision && r.dateProchaineRevision >= todayStr);
          const ratioA = aJour.length / activeRisks.length;

          const criticalRisks = activeRisks.filter(r => (r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle)) >= 9);
          const hasCritiques = criticalRisks.length > 0;
          let ratioB = 0;
          let combinedRatio = ratioA;

          if (hasCritiques) {
            const couverts = criticalRisks.filter(r => Boolean(r.planActionId && r.planActionId.trim()));
            ratioB = couverts.length / criticalRisks.length;
            combinedRatio = (ratioA + ratioB) / 2;
          }

          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = hasCritiques
            ? `${Math.round(ratioA * 100)}% des risques qualité à jour, ${Math.round(ratioB * 100)}% des risques résiduels critiques couverts par un plan d'action`
            : "Aucun risque résiduel critique : composante non applicable, score = fraîcheur du registre";

          const nbRetard = activeRisks.filter(r => !r.dateProchaineRevision || r.dateProchaineRevision < todayStr).length;
          const nbCritiqueNonCouverts = hasCritiques ? criticalRisks.filter(r => !r.planActionId || !r.planActionId.trim()).length : 0;

          preuves = [
            `${activeRisks.length} risque(s) qualité enregistré(s)`,
            `${nbRetard} risque(s) en retard de révision`,
            hasCritiques
              ? `${nbCritiqueNonCouverts} risque(s) résiduel(s) critique(s) non couvert(s)`
              : "Aucun risque résiduel critique : composante non applicable, score = fraîcheur du registre"
          ];
        }
      } else if (clause.id === '9001-6.1.3') {
        const todayStr = this.getEndOfMonthDateStr(mois);
        const allOpps = allRisques.filter(r => r.typeRisque === 'QUALITE' && r.natureRisqueOpportunite === 'OPPORTUNITE');
        const activeOpps = allOpps.filter(r => r.statut === 'ACTIF' || r.statut === 'MAITRISE');

        if (activeOpps.length === 0) {
          scoreObtenu = 0;
          detail = "Aucune opportunité qualité enregistrée — exigence 6.1.3 non démontrée (ISO 9001:2026)";
          preuves = ["Aucune opportunité qualité enregistrée — exigence 6.1.3 non démontrée (ISO 9001:2026)"];
        } else {
          const aJour = activeOpps.filter(r => r.dateProchaineRevision && r.dateProchaineRevision >= todayStr);
          const ratioA = aJour.length / activeOpps.length;

          const prioritaires = activeOpps.filter(r => (r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle)) >= 9);
          const hasPrioritaires = prioritaires.length > 0;
          let ratioB = 0;
          let combinedRatio = ratioA;

          if (hasPrioritaires) {
            const couverts = prioritaires.filter(r => Boolean(r.planActionId && r.planActionId.trim()));
            ratioB = couverts.length / prioritaires.length;
            combinedRatio = (ratioA + ratioB) / 2;
          }

          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = hasPrioritaires
            ? `${Math.round(ratioA * 100)}% des opportunités qualité à jour, ${Math.round(ratioB * 100)}% des opportunités prioritaires couvertes par un plan d'action`
            : "Aucune opportunité prioritaire : composante non applicable, score = fraîcheur du registre";

          preuves = [
            `${activeOpps.length} opportunité(s) qualité enregistrée(s)`,
            hasPrioritaires
              ? `${prioritaires.length} opportunité(s) prioritaire(s) identifiée(s)`
              : "Aucune opportunité prioritaire : composante non applicable, score = fraîcheur du registre"
          ];
        }
      } else if (clause.id === '9001-6.2') {
        const today = this.getEndOfMonthDate(mois);
        const threeMonthsAgo = new Date(today);
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
        const threeMonthsAgoStr = threeMonthsAgo.toISOString().slice(0, 10);

        const allObjectifsQualite = allObjectifs.filter(o => o.typeRisque === 'QUALITE');

        if (allObjectifsQualite.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun objectif qualité défini pour ce site — exigence non démontrée (clause 6.2)";
          preuves = ["0 objectif qualité enregistré pour ce site"];
        } else {
          // Composante A : Vivacité (mises à jour récentes dans les 3 derniers mois)
          const enCoursList = allObjectifsQualite.filter(o => o.statut === 'EN_COURS');
          const hasEnCours = enCoursList.length > 0;
          let ratioA = 0;
          let nbEnRetardMaj = 0;
          if (hasEnCours) {
            const aJourList = enCoursList.filter(o => {
              const dateRef = (o.dateDerniereMaj || o.createdAt || '').slice(0, 10);
              return Boolean(dateRef && dateRef >= threeMonthsAgoStr);
            });
            ratioA = aJourList.length / enCoursList.length;
            nbEnRetardMaj = enCoursList.length - aJourList.length;
          }

          // Composante B : Atteinte des objectifs
          const atteintsList = allObjectifsQualite.filter(o => o.statut === 'ATTEINT');
          const nonAtteintsList = allObjectifsQualite.filter(o => o.statut === 'NON_ATTEINT');
          const abandonnesList = allObjectifsQualite.filter(o => o.statut === 'ABANDONNE');
          const statusFinalTotal = atteintsList.length + nonAtteintsList.length + abandonnesList.length;
          const hasClos = statusFinalTotal > 0;

          let ratioB = 0;
          if (hasClos) {
            ratioB = atteintsList.length / statusFinalTotal;
          }

          if (!hasEnCours && !hasClos) {
            scoreObtenu = 0;
            detail = `${allObjectifsQualite.length} objectif(s) qualité enregistré(s) mais aucun en cours ni clos — exigence 6.2 non démontrée`;
            preuves = [
              `${allObjectifsQualite.length} objectif(s) qualité enregistré(s)`,
              "0 objectif en cours, 0 objectif clos — composantes non applicables (score 0)"
            ];
          } else {
            let combinedRatio = 0;
            if (hasEnCours && hasClos) {
              combinedRatio = (ratioA + ratioB) / 2;
              detail = `${Math.round(ratioA * 100)}% des objectifs qualité en cours suivis récemment (<3 mois), ${Math.round(ratioB * 100)}% des objectifs clôturés atteints (${atteintsList.length}/${statusFinalTotal})`;
            } else if (hasEnCours) {
              combinedRatio = ratioA;
              detail = `${Math.round(ratioA * 100)}% des objectifs qualité en cours suivis récemment (<3 mois) ; aucun objectif clos (composante non applicable, poids reporté)`;
            } else {
              combinedRatio = ratioB;
              detail = `${Math.round(ratioB * 100)}% des objectifs clôturés atteints (${atteintsList.length}/${statusFinalTotal}) ; aucun objectif en cours (composante non applicable, poids reporté)`;
            }

            scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
            preuves = [
              `${allObjectifsQualite.length} objectif(s) qualité au total`,
              hasEnCours ? `${enCoursList.length} en cours (${nbEnRetardMaj} en retard de mise à jour > 3 mois)` : "Aucun objectif en cours (poids reporté)",
              hasClos ? `${atteintsList.length} atteint(s) sur ${statusFinalTotal} clos (${nonAtteintsList.length} non atteint(s), ${abandonnesList.length} abandonné(s))` : "Aucun objectif clos (poids reporté)"
            ];
          }
        }
      } else if (clause.id === '9001-6.3') {
        const allChanges = allChangements.filter(c => c.typeRisque === 'QUALITE' || c.typeRisque === 'MULTIPLE');

        if (allChanges.length === 0) {
          scoreObtenu = clause.points;
          detail = "Sans objet : aucun changement du SMQ nécessaire (ISO 9001:2026 §6.3 s'applique lorsqu'un changement est nécessaire)";
          preuves = ["Aucun changement du SMQ enregistré pour ce périmètre : exigence 6.3 sans objet, comptée conforme", "Dès qu'un changement est enregistré, les critères a à g de §6.3 sont évalués"];
        } else {
          // Composante A (40%) : Évaluation préalable (conséquences, ressources, responsabilités — critères a/c/d)
          const evalues = allChanges.filter(c => c.consequencesPotentielles && c.consequencesPotentielles.trim().length > 0 && c.ressourcesNecessaires && c.ressourcesNecessaires.trim().length > 0).length;
          const ratioA = evalues / allChanges.length;

          // Composante B (20%) : Communication du changement (critère e, nouveau 2026)
          const communiques = allChanges.filter(c => c.communicationChangement && c.communicationChangement.trim().length > 0).length;
          const ratioComm = allChanges.length > 0 ? (communiques / allChanges.length) : 0;

          // Composante C (40%) : Clôture, efficacité & revue des résultats pour les changements mis en œuvre (critères f/g, nouveau 2026)
          const misEnOeuvre = allChanges.filter(c => c.statut === 'MIS_EN_OEUVRE');
          const hasMisEnOeuvre = misEnOeuvre.length > 0;
          let ratioB = 0;
          let verifiesEtRevus = 0;
          if (hasMisEnOeuvre) {
            verifiesEtRevus = misEnOeuvre.filter(c => c.efficaciteVerifiee && c.revueResultats && c.revueResultats.trim().length > 0).length;
            ratioB = verifiesEtRevus / misEnOeuvre.length;
          }

          let ratioFinal = 0;
          if (hasMisEnOeuvre) {
            ratioFinal = (ratioA * 0.40) + (ratioComm * 0.20) + (ratioB * 0.40);
            detail = `${evalues}/${allChanges.length} changement(s) évalué(s) (conséquences/ressources), ${communiques}/${allChanges.length} communiqué(s), ${verifiesEtRevus}/${misEnOeuvre.length} mis en œuvre avec efficacité vérifiée ET revue documentée`;
          } else {
            // Poids reporté sur A (40%) et Comm (20%) -> somme des poids applicables = 0.60
            ratioFinal = (ratioA * 0.40 + ratioComm * 0.20) / 0.60;
            detail = `${evalues}/${allChanges.length} changement(s) évalué(s) (conséquences/ressources), ${communiques}/${allChanges.length} communiqué(s) ; aucun changement mis en œuvre (composante efficacité non applicable, poids reporté)`;
          }

          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
          preuves = [
            `${allChanges.length} changement(s) qualité enregistré(s) pour la période`,
            `${communiques}/${allChanges.length} changement(s) avec communication documentée (clause 6.3 e, ISO 9001:2026)`,
            hasMisEnOeuvre
              ? `${verifiesEtRevus}/${misEnOeuvre.length} changement(s) mis en œuvre avec revue des résultats documentée (clause 6.3 g, ISO 9001:2026)`
              : "Aucun changement mis en œuvre nécessitant une vérification d'efficacité à ce stade (poids reporté)"
          ];
        }
      } else if (clause.id === '9001-7.2') {
        // Compétence (§7.2) : A 40 % travailleurs avec poste défini et habilitations non expirées ; B 30 % sessions compétence du mois ; C 30 % efficacité évaluée (12 mois)
        const targetEndStr72 = this.getEndOfMonthDate(mois).toISOString().slice(0, 10);
        const start72 = this.getEndOfMonthDate(mois);
        start72.setMonth(start72.getMonth() - PERIODE_COMPETENCE_EFFICACITE_MOIS);
        const start72Str = start72.toISOString().slice(0, 10);

        const travailleurs72 = allTravailleurs.filter(t => (isAllSites || t.site === site) && t.actif !== false);
        const conformes72 = travailleurs72.filter(t =>
          Boolean(t.poste && t.poste.trim().length > 0) &&
          (t.habilitations || []).every(h => !h.dateExpiration || h.dateExpiration.slice(0, 10) >= targetEndStr72)
        ).length;
        const ratioA72 = travailleurs72.length > 0 ? conformes72 / travailleurs72.length : 0;

        const target72 = (clause.objectifMensuel?.parSite || 4) * numSites;
        const isCompetenceQualite = (s: any) =>
          (isAllSites || s.site === site) &&
          (s.statut === 'FAIT' || s.statut === 'EFFECTUE') &&
          s.objet === 'COMPETENCE' &&
          (s.norme === 'QUALITE' || s.norme === 'MULTIPLE');
        const sessionsMois72 = allSensibilisations.filter(s => isCompetenceQualite(s) && Boolean(s.date && s.date.startsWith(mois)));
        const ratioB72 = Math.min(sessionsMois72.length / Math.max(target72, 1), 1);

        const sessions12 = allSensibilisations.filter(s => {
          if (!isCompetenceQualite(s)) return false;
          const d = s.date ? s.date.slice(0, 10) : '';
          return d >= start72Str && d <= targetEndStr72;
        });
        const avecEff72 = sessions12.filter(s => s.efficaciteEvaluee === true).length;
        const ratioC72 = sessions12.length > 0 ? avecEff72 / sessions12.length : 0;

        const ratioFinal72 = 0.40 * ratioA72 + 0.30 * ratioB72 + 0.30 * ratioC72;
        scoreObtenu = Math.round(ratioFinal72 * clause.points * 10) / 10;
        detail = `Personnel avec poste défini et habilitations valides (40%) : ${conformes72}/${travailleurs72.length} ; sessions compétence qualité du mois (30%) : ${sessionsMois72.length}/${target72} ; efficacité évaluée (30%) : ${avecEff72}/${sessions12.length} sur 12 mois`;
        preuves = [
          `${conformes72}/${travailleurs72.length} travailleur(s) actif(s) avec un poste défini et aucune habilitation expirée au ${targetEndStr72}`,
          `${sessionsMois72.length}/${target72} session(s) de compétence qualité réalisée(s) ce mois`,
          sessions12.length > 0
            ? `${avecEff72}/${sessions12.length} session(s) de compétence avec efficacité évaluée sur les 12 derniers mois (§7.2 c)`
            : "Aucune session de compétence qualité sur les 12 derniers mois (efficacité : 0 %)",
          "Limite : les compétences métier propres (forage, tir) ne sont pas mesurées par l'application ; elles relèvent de la matrice de compétences documentée (clause 7.2 matrice)"
        ];
      } else if (clause.id === '9001-7.3') {
        // Sensibilisation & Traitement des NC qualité (Clause 7.3 enrichie ISO 9001:2026)
        // Composante A : Traitement des non-conformités qualité signalées
        const nonConformites = allAnomalies.filter(a => {
          const matchSite = isAllSites || a.site === site;
          return matchSite && (a.criticite === 'CRITIQUE' || (a.description && a.description.toLowerCase().includes('retrait')));
        });
        const nonConformitesTraitees = nonConformites.filter(a => a.statut === 'RESOLU' || a.actionCorrective || (a as any).planActionId).length;

        // Composante B : Sensibilisations portant sur la culture qualité / éthique
        const sensibilisationsQualite = allSensibilisations.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchDate = Boolean(s.date && s.date.startsWith(mois));
          const matchNorme = s.norme === 'QUALITE' || s.norme === 'MULTIPLE';
          return matchSite && matchDate && matchNorme;
        });
        const sensRealisees = sensibilisationsQualite.filter(s => s.statut === 'FAIT' || (s as any).statut === 'EFFECTUE').length;
        const targetSens = Math.max(1 * numSites, 1);
        const ratioSens = Math.min(sensRealisees / targetSens, 1);

        if (nonConformites.length === 0 && sensRealisees === 0) {
          scoreObtenu = 0;
          detail = `0 sensibilisation qualité réalisée sur ${targetSens} attendue(s) ; traitement des NC non applicable : aucune NC critique signalée`;
          preuves = [
            `Culture qualité & éthique : 0/${targetSens} séance(s) de sensibilisation réalisée(s)`,
            "traitement des NC non applicable : aucune NC critique signalée"
          ];
        } else if (nonConformites.length === 0) {
          const combinedRatio = ratioSens;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `Sensibilisation culture qualité/éthique (100%) : ${sensRealisees}/${targetSens} séance(s) réalisée(s) ; traitement des NC non applicable : aucune NC critique signalée`;
          preuves = [
            `Culture qualité & éthique : ${sensRealisees}/${targetSens} séance(s) de sensibilisation réalisée(s) (${Math.round(ratioSens * 100)}%)`,
            "traitement des NC non applicable : aucune NC critique signalée"
          ];
        } else {
          const ratioTraitement = nonConformitesTraitees / nonConformites.length;
          const combinedRatio = (ratioTraitement + ratioSens) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `Sensibilisation culture qualité/éthique : ${sensRealisees}/${targetSens} séance(s) réalisée(s) ; Traitement NC : ${Math.round(ratioTraitement * 100)}% (${nonConformitesTraitees}/${nonConformites.length})`;
          preuves = [
            `Culture qualité & éthique : ${sensRealisees}/${targetSens} séance(s) de sensibilisation réalisée(s)`,
            `Traitement des NC qualité : ${nonConformitesTraitees}/${nonConformites.length} situations instruites (${Math.round(ratioTraitement * 100)}%)`
          ];
        }
      } else if (clause.id === '9001-7.4') {
        // Communication interne & externe relative au SMQ (Clause 7.4)
        const target = (clause.objectifMensuel?.parSite || 8) * numSites;
        const items = allDialogues.filter(d => {
          const matchSite = isAllSites || d.site === site;
          const matchDate = Boolean(d.date && d.date.startsWith(mois));
          return matchSite && matchDate;
        });
        const nbRealise = items.length;
        const ratioDialogues = Math.min(nbRealise / Math.max(target, 1), 1);

        // Communication externe (clients, parties prenantes, prestataires)
        const messagesExternes = allMessages.filter(m => {
          const matchDate = Boolean(m.dateEnvoi && m.dateEnvoi.startsWith(mois));
          return matchDate;
        });
        const targetExterne = 1 * numSites;
        const ratioExterne = Math.min(messagesExternes.length / Math.max(targetExterne, 1), 1);

        const ratioFinal = (ratioDialogues * 0.7) + (ratioExterne * 0.3);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
        detail = `Communication interne qualité : ${nbRealise}/${target} dialogues (${Math.round(ratioDialogues * 100)}%), communication externe tracée : ${messagesExternes.length}/${targetExterne} (${Math.round(ratioExterne * 100)}%)`;
        preuves = [
          `Communication interne qualité : ${nbRealise}/${target} dialogues/échanges tracés (${Math.round(ratioDialogues * 100)}%)`,
          `Communication externe qualité : ${messagesExternes.length}/${targetExterne} échange(s) officiel(s) tracé(s) (${Math.round(ratioExterne * 100)}%)`
        ];
      } else if (clause.id === '9001-8.5') {
        // Maîtrise de la production et des opérations (Clause 8.5)
        const stats = allStatsHeures.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchPeriod = Boolean(s.periode && s.periode.startsWith(mois));
          return matchSite && matchPeriod && (s.heures > 0 || (s as any).locked);
        });
        const sitesWithData = new Set(stats.map(s => s.site)).size;
        const totalHeures = stats.reduce((acc, s) => acc + (s.heures || 0), 0);

        if (sitesWithData === 0) {
          scoreObtenu = 0;
          detail = `Aucun enregistrement de suivi opérationnel de production ce mois — non-conformité clause 8.5`;
          preuves = [`0 donnée de suivi opérationnel renseignée pour le mois ${mois}`];
        } else {
          const ratioHeures = sitesWithData / numSites;
          const permisTirs = allPermis.filter(p => {
            const matchDate = Boolean(p.dateEmission && p.dateEmission.startsWith(mois));
            return matchDate && p.typePermis === 'TIR_MINAGE';
          });
          const tirsValides = permisTirs.filter(p => Boolean(p.autorisePar && p.autorisePar.trim().length > 0)).length;
          const ratioProcessusSpeciaux = permisTirs.length > 0 ? (tirsValides / permisTirs.length) : 0;

          const ratioFinal = (ratioHeures * 0.7) + (ratioProcessusSpeciaux * 0.3);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
          detail = `Suivi opérationnel actif (${sitesWithData}/${numSites} sites, ${totalHeures.toLocaleString()} h) — processus spéciaux (tirs de mine) validés : ${permisTirs.length > 0 ? Math.round(ratioProcessusSpeciaux * 100) : 0}% (${tirsValides}/${permisTirs.length})`;
          preuves = [
            `Suivi de production actif sur ${sitesWithData} site(s) sur ${numSites} (${totalHeures.toLocaleString()} h déclarées)`,
            permisTirs.length > 0 
              ? `Processus spéciaux (Clause 8.5.1) : ${tirsValides}/${permisTirs.length} tirs de minage avec autorisation formelle`
              : "Aucun tir de minage enregistré ce mois — non applicable ou non tracé"
          ];
        }
      } else if (clause.id === '9001-8.6') {
        // Libération au client : attachement mensuel signé par le client (ISO 9001:2026 §8.6)
        const SITES_ATT: Site[] = ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'];
        const sitesEval: Site[] = isAllSites ? SITES_ATT : [site as Site];
        const attAll = this.getAttachementsMensuels();
        const nowD = new Date();
        const moisCourant = `${nowD.getFullYear()}-${String(nowD.getMonth() + 1).padStart(2, '0')}`;
        const [ay, am] = mois.split('-').map(Number);
        const pd = new Date(ay, (am || 1) - 2, 1);
        const moisPrec = `${pd.getFullYear()}-${String(pd.getMonth() + 1).padStart(2, '0')}`;
        let signes = 0;
        let avecReserves = 0;
        let sansScan = 0;
        const lignes: string[] = [];
        for (const sv of sitesEval) {
          let a = attAll.find(x => x.site === sv && x.periode === mois && x.dateSignature && x.signataire);
          let note = '';
          // Le mois en cours n'est pas terminé : l'attachement du mois précédent (signé en début de mois) fait foi
          if (!a && mois === moisCourant) {
            a = attAll.find(x => x.site === sv && x.periode === moisPrec && x.dateSignature && x.signataire);
            if (a) note = ` (mois précédent ${moisPrec})`;
          }
          if (a) {
            signes++;
            if (a.reserves && a.reserves.trim()) avecReserves++;
            if (!a.scanUrl) sansScan++;
            lignes.push(`${sv} : attachement ${a.periode} signé le ${a.dateSignature} par ${a.signataire}${note}${a.scanUrl ? ' — scan joint' : ' — scan non joint'}`);
          } else {
            lignes.push(`${sv} : aucun attachement signé enregistré pour ${mois}`);
          }
        }
        const ratio86 = signes / sitesEval.length;
        scoreObtenu = Math.round(ratio86 * clause.points * 10) / 10;
        detail = `${signes}/${sitesEval.length} chantier(s) avec attachement mensuel signé par le client (preuve d'acceptation, clause 8.6)${avecReserves > 0 ? `, dont ${avecReserves} avec réserves` : ''}${signes > 0 ? `, scan du document joint : ${signes - sansScan}/${signes}` : ''}`;
        preuves = lignes;
      } else if (clause.id === '9001-7.1.2') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-7.1.2', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-7.1.3') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-7.1.3', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-7.1.4') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-7.1.4', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-7.1.5') {
        const equipements = allEquipements;
        const nbEquipements = equipements.length;
        if (nbEquipements === 0) {
          scoreObtenu = 0;
          detail = "Aucun équipement critique de mesure enregistré (détecteurs gaz, anémomètres, balances) — non-conformité clause 7.1.5";
          preuves = ["0 équipement critique de mesure enregistré — obligation de maîtrise métrologique non satisfaite"];
        } else {
          const equipementsConformes = equipements.filter(e => e.conforme && (!e.dateProchainEtalonnage || e.dateProchainEtalonnage >= `${mois}-01`)).length;
          const ratioEtalonnage = equipementsConformes / nbEquipements;
          scoreObtenu = Math.round(ratioEtalonnage * clause.points * 10) / 10;
          detail = `Maîtrise métrologique (Clause 7.1.5) : ${equipementsConformes}/${nbEquipements} équipements critiques étalonnés et conformes`;
          preuves = [`${equipementsConformes}/${nbEquipements} équipements critiques de mesure étalonnés et conformes`];
        }
      } else if (clause.id === '9001-7.1.6') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-7.1.6', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-8.1') {
        const changesQualite = allChangements.filter(c => {
          const matchSite = isAllSites || c.site === site;
          return matchSite && (c.typeRisque === 'QUALITE' || c.typeRisque === 'MULTIPLE');
        });
        if (changesQualite.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun changement opérationnel qualité enregistré — maîtrise des changements non démontrée";
          preuves = ["Aucun changement opérationnel qualité enregistré — maîtrise des changements non démontrée"];
        } else {
          const bienDocumentes = changesQualite.filter(c => c.consequencesPotentielles && c.ressourcesNecessaires).length;
          const ratio = bienDocumentes / changesQualite.length;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${bienDocumentes}/${changesQualite.length} changement(s) opérationnel(s) avec conséquences et ressources documentées`;
          preuves = [`${changesQualite.length} changement(s) qualité enregistré(s) pour la période`];
        }
      } else if (clause.id === '9001-8.2') {
        const objectifsDonneurOrdre = allObjectifs.filter(o => {
          const matchSite = isAllSites || o.site === site;
          return matchSite && o.typeRisque === 'QUALITE';
        });
        if (objectifsDonneurOrdre.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun objectif qualité enregistré — suivi des exigences du donneur d'ordre non démontré";
          preuves = ["Aucun objectif qualité enregistré — suivi des exigences du donneur d'ordre non démontré"];
        } else {
          const enCoursSuivis = objectifsDonneurOrdre.filter(o => o.statut === 'EN_COURS' || o.statut === 'ATTEINT').length;
          const ratio = enCoursSuivis / objectifsDonneurOrdre.length;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${enCoursSuivis}/${objectifsDonneurOrdre.length} objectif(s) qualité lié(s) au donneur d'ordre suivi(s) ou atteint(s)`;
          preuves = [`${objectifsDonneurOrdre.length} objectif(s) qualité enregistré(s) pour le suivi des exigences contractuelles`];
        }
      } else if (clause.id === '9001-7.1.1') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-7.1.1', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-8.2.2') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-8.2.2', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-8.2.3') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-8.2.3', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-8.2.4') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-8.2.4', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-8.5.2') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-8.5.2', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-8.5.3') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-8.5.3', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-8.5.4') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-8.5.4', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-8.5.6') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-8.5.6', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-9.1.1') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-9.1.1', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-8.4') {
        const fournisseurs = allFournisseurs.filter(f => f.typeRisque === 'QUALITE' || f.typeRisque === 'MULTIPLE');
        if (fournisseurs.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun prestataire externe évalué côté qualité — exigence non démontrée (clause 8.4 exige une évaluation documentée des prestataires externes)";
          preuves = ["0 prestataire externe enregistré pour ce périmètre — exigence non démontrée (ISO 9001 clause 8.4)"];
        } else {
          const refDateStr = this.getEndOfMonthDateStr(mois);
          const targetEnd = this.getEndOfMonthDate(mois);
          const target12MonthsAgo = new Date(targetEnd);
          target12MonthsAgo.setMonth(target12MonthsAgo.getMonth() - 12);
          const target12MonthsAgoStr = target12MonthsAgo.toISOString().slice(0, 10);

          // 1. Ratio à jour pour les fournisseurs approuvés
          const approuves = fournisseurs.filter(f => f.statut === 'APPROUVE' || f.statut === 'APPROUVE_SOUS_CONDITION');
          const hasApprouves = approuves.length > 0;
          const aJour = approuves.filter(f => f.dateProchaineReevaluation && f.dateProchaineReevaluation >= refDateStr);
          // Fournisseurs enregistrés mais aucun approuvé → ratioAJour = 0 (indicateur applicable)
          const ratioAJour = hasApprouves ? (aJour.length / approuves.length) : 0;

          // 2. Ratio suivi critique (évaluation < 12 mois)
          const critiques = fournisseurs.filter(f => f.criticite === 'CRITIQUE');
          const hasCritiques = critiques.length > 0;
          const critiquesSuivis = critiques.filter(f => f.dateEvaluation && f.dateEvaluation >= target12MonthsAgoStr);
          const ratioCritiqueSuivi = hasCritiques ? (critiquesSuivis.length / critiques.length) : 0;

          // 3. Ratio traçabilité CAPA pour les rejets / à réévaluer
          const nonConformes = fournisseurs.filter(f => f.statut === 'REJETE' || f.statut === 'A_REEVALUER');
          const hasNonConformes = nonConformes.length > 0;
          const nonConformesTraces = nonConformes.filter(f => Boolean(f.planActionId && f.planActionId.trim()));
          const ratioTracabilite = hasNonConformes ? (nonConformesTraces.length / nonConformes.length) : 0;

          // Moyenne sur les indicateurs applicables (règle des composantes applicables)
          const indicateursApplicables: { label: string; ratio: number }[] = [];
          indicateursApplicables.push({
            label: hasApprouves
              ? `à jour ${Math.round(ratioAJour * 100)}% (${aJour.length}/${approuves.length})`
              : "0 fournisseur approuvé (0%)",
            ratio: ratioAJour
          });
          if (hasCritiques) {
            indicateursApplicables.push({
              label: `critiques audités <12m ${Math.round(ratioCritiqueSuivi * 100)}% (${critiquesSuivis.length}/${critiques.length})`,
              ratio: ratioCritiqueSuivi
            });
          }
          if (hasNonConformes) {
            indicateursApplicables.push({
              label: `traçabilité CAPA ${Math.round(ratioTracabilite * 100)}% (${nonConformesTraces.length}/${nonConformes.length})`,
              ratio: ratioTracabilite
            });
          }

          if (indicateursApplicables.length === 0) {
            scoreObtenu = 0;
            detail = `${fournisseurs.length} prestataire(s) enregistré(s) mais aucun indicateur évaluable — score 0`;
            preuves = [
              `${fournisseurs.length} prestataire(s) au registre`,
              "Aucun indicateur applicable (0 approuvé, 0 critique, 0 rejeté/à réévaluer)"
            ];
          } else {
            const sumRatios = indicateursApplicables.reduce((acc, curr) => acc + curr.ratio, 0);
            const moyRatios = sumRatios / indicateursApplicables.length;
            scoreObtenu = Math.round(moyRatios * clause.points * 10) / 10;
            detail = `${fournisseurs.length} prestataire(s) géré(s) : ${indicateursApplicables.map(i => i.label).join(', ')}`;
            preuves = [
              `${fournisseurs.length} prestataire(s) / sous-traitant(s) au registre`,
              hasApprouves ? `${approuves.length - aJour.length} prestataire(s) approuvé(s) en retard de réévaluation` : "Aucun prestataire approuvé au registre",
              hasCritiques ? `${critiques.length - critiquesSuivis.length} prestataire(s) critique(s) sans évaluation valide sur 12 mois` : "Aucun prestataire critique au registre (non applicable, poids reporté)",
              hasNonConformes ? `${nonConformes.length - nonConformesTraces.length} non-conformité(s) prestataire(s) sans CAPA associé(e)` : "Aucun rejet/à réévaluer au registre (non applicable, poids reporté)"
            ];
          }
        }
      } else if (clause.id === '9001-8.7.2') {
        // §8.7.2 : traitement (a-d) + décision documentée sur la non-conformité (d) pour les anomalies qualité du mois
        const q872 = allAnomalies.filter(a => {
          const matchSite = isAllSites || a.site === site;
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          const matchQualite = a.categorie === 'Qualité' || a.categorie === 'Production' || a.categorie === 'Matériel' || a.categorie === 'Équipement';
          return matchSite && matchDate && matchQualite;
        });
        if (q872.length === 0) {
          scoreObtenu = clause.points;
          detail = "Sans objet : aucune non-conformité qualité enregistrée ce mois (ISO 9001:2026 §8.7.2 s'applique lorsqu'une non-conformité est détectée)";
          preuves = ["0 non-conformité qualité ce mois : exigence 8.7.2 sans objet, comptée conforme"];
        } else {
          const completes = q872.filter(a => Boolean(a.traitementNonConformite) && Boolean(a.decisionNonConformite && a.decisionNonConformite.trim().length >= 3)).length;
          scoreObtenu = Math.round((completes / q872.length) * clause.points * 10) / 10;
          detail = `${completes}/${q872.length} non-conformité(s) qualité avec traitement choisi et décision documentée`;
          preuves = [
            `${completes}/${q872.length} non-conformité(s) avec traitement (correction, isolement, information du client ou dérogation) et auteur de la décision (§8.7.2 a, d)`,
            "Limite : les anomalies saisies avant cette fonction n'ont pas ces champs (modifiables dans la fiche)"
          ];
        }
      } else if (clause.id === '9001-8.7') {
        // Éléments et produits non conformes (qualité & opérations)
        const items = allAnomalies.filter(a => {
          const matchSite = isAllSites || a.site === site;
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          const matchQualite = a.categorie === 'Qualité' || a.categorie === 'Production' || 
                               a.categorie === 'Engins' || a.categorie === 'Matériel' || 
                               a.categorie === 'Équipement' || a.categorie === 'QUALITE' || (a as any).type === 'QUALITE';
          return matchSite && matchDate && matchQualite;
        });
        const total = items.length;
        if (total === 0) {
          scoreObtenu = clause.points;
          detail = "Sans objet : aucune sortie non conforme enregistrée ce mois (ISO 9001:2026 §8.7 s'applique lorsqu'une sortie non conforme est détectée)";
          preuves = ["0 anomalie qualité ce mois : exigence 8.7 sans objet, comptée conforme", "La procédure documentée est suivie par la clause 8.7.1 (procédure)"];
        } else {
          const todayDateStr = new Date().toISOString().slice(0, 10);
          const evalDateStr = this.getEndOfMonthDateStr(mois);
          const refDateStr = todayDateStr < evalDateStr ? todayDateStr : evalDateStr;

          const resolues = items.filter(a => a.statut === 'RESOLU').length;
          const enCoursNonEchues = items.filter(a => {
            if (a.statut === 'RESOLU') return false;
            const hasAction = Boolean((a as any).planActionId || a.actionCorrective || a.statut === 'EN COURS');
            if (!hasAction) return false;
            if (!a.delai) return true;
            return a.delai >= refDateStr;
          }).length;
          const sansActionOuRetard = total - resolues - enCoursNonEchues;

          const scoreRatio = Math.min(((resolues * 1.0) + (enCoursNonEchues * 0.90)) / total, 1);
          scoreObtenu = Math.round(scoreRatio * clause.points * 10) / 10;
          detail = `${resolues} élément(s) non conforme(s) résolu(s), ${enCoursNonEchues} avec traitement actif dans les délais, ${sansActionOuRetard} sans plan ou hors délai sur ${total}`;
          preuves = [
            `Maîtrise des éléments et produits non conformes : ${Math.round(scoreRatio * 100)}%`,
            `Détail : ${resolues} résolu(s), ${enCoursNonEchues} en cours conforme(s), ${sansActionOuRetard} en retard / sans plan`
          ];
        }
      } else if (clause.id === '9001-9.1') {
        const stats = allStatsHeures.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchPeriod = Boolean(s.periode && s.periode.startsWith(mois));
          return matchSite && matchPeriod && (s.heures > 0 || (s as any).locked);
        });
        const sitesCount = new Set(stats.map(s => s.site)).size;
        const ratioStats = sitesCount / numSites;
        scoreObtenu = Math.round(ratioStats * clause.points * 10) / 10;
        detail = `Performance déclarée (${sitesCount}/${numSites} sites) — données stats heures`;
        preuves = [`Données de performance opérationnelle renseignées pour ${sitesCount} site(s) sur ${numSites}`];
      } else if (clause.id === '9001-9.1.2') {
        const satisfactions = allSatisfactions;
        const satisfactionsValides = satisfactions.filter(s => typeof s.tauxSatisfaction === 'number');
        const avgSatisfaction = satisfactionsValides.length > 0
          ? Math.round(satisfactionsValides.reduce((acc, s) => acc + (s.tauxSatisfaction as number), 0) / satisfactionsValides.length)
          : 0;
        const ratioSatisfaction = satisfactionsValides.length > 0 ? Math.min(avgSatisfaction / 100, 1) : 0;
        scoreObtenu = Math.round(ratioSatisfaction * clause.points * 10) / 10;
        const nbIncompletes = satisfactions.length - satisfactionsValides.length;
        detail = satisfactionsValides.length > 0
          ? `Satisfaction client/donneur d'ordre : ${avgSatisfaction}% (${satisfactionsValides.length} évaluation(s) valide(s)${nbIncompletes > 0 ? `, ${nbIncompletes} incomplète(s) exclue(s)` : ''})`
          : (satisfactions.length > 0
              ? `${satisfactions.length} évaluation(s) incomplète(s) sans taux de satisfaction renseigné (exclues du calcul)`
              : `Aucune enquête de satisfaction client réalisée ce mois (non-conformité clause 9.1.2)`);
        preuves = satisfactionsValides.length > 0
          ? [
              `Indice de satisfaction moyen : ${avgSatisfaction}% sur ${satisfactionsValides.length} évaluation(s) valide(s)`,
              ...(nbIncompletes > 0 ? [`${nbIncompletes} évaluation(s) incomplète(s) exclue(s) du calcul`] : [])
            ]
          : [
              satisfactions.length > 0
                ? `${satisfactions.length} évaluation(s) enregistrée(s) mais sans taux chiffré valide`
                : `0 enquête de satisfaction client enregistrée ce mois`
            ];
      } else if (clause.id === '9001-9.1.3') {
        let historique: IsoScoreResult[] = [];
        if (!isRecursiveCall) {
          historique = await this.getIsoScoreHistory(site, 'ISO_9001', 3);
        }
        if (historique.length < 2) {
          scoreObtenu = 0;
          detail = "Moins de 2 mois de scores enregistrés : tendance non démontrée";
          preuves = [
            "Moins de 2 mois de scores enregistrés : tendance non démontrée",
            "La tendance s'appuie sur le score de l'outil lui-même."
          ];
        } else {
          const scoreActuel = historique[0]?.pourcentage ?? (historique[0] as any)?.scoreGlobal ?? 0;
          const scorePrecedent = historique[1]?.pourcentage ?? (historique[1] as any)?.scoreGlobal ?? 0;
          const ratio = scorePrecedent > 0 ? Math.min(1, scoreActuel / scorePrecedent) : (scoreActuel > 0 ? 1 : 0);
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = scoreActuel >= scorePrecedent
            ? `Tendance stable ou en amélioration : ${scorePrecedent}% → ${scoreActuel}%`
            : `Tendance en baisse : ${scorePrecedent}% → ${scoreActuel}% — analyse causale recommandée`;
          preuves = [
            `Score ISO 9001 sur les 2 derniers mois analysés : ${scorePrecedent}% puis ${scoreActuel}%`,
            "La tendance s'appuie sur le score de l'outil lui-même."
          ];
        }
      } else if (clause.id === '9001-7.4-matrice') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-7.4-matrice', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-9.1.2-methodes') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-9.1.2-methodes', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-10.2.1') {
        // Cause de la non-conformité et revue de l'efficacité des actions correctives (ISO 9001:2026 §10.2.1 b et d)
        const clos = allPlans.filter(p => {
          const matchSite = isAllSites || p.site === site;
          return matchSite && p.statut === 'TERMINE' && Boolean(p.clotureDate && p.clotureDate.startsWith(mois));
        });
        if (clos.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun plan d'action clôturé ce mois : analyse des causes et revue d'efficacité non démontrées (sans donnée, 0 point)";
          preuves = ["0 plan d'action clôturé ce mois"];
        } else {
          const ok = (t?: string) => Boolean(t && t.trim().length >= 15);
          const avecCause = clos.filter(p => ok(p.causeRacine)).length;
          const avecEfficacite = clos.filter(p => ok(p.verificationEfficacite)).length;
          const complets = clos.filter(p => ok(p.causeRacine) && ok(p.verificationEfficacite)).length;
          scoreObtenu = Math.round((complets / clos.length) * clause.points * 10) / 10;
          detail = `${complets}/${clos.length} plan(s) clôturé(s) avec cause et vérification d'efficacité renseignées (clause 10.2.1 b et d)`;
          preuves = [
            `Cause de la non-conformité renseignée : ${avecCause}/${clos.length}`,
            `Vérification de l'efficacité renseignée : ${avecEfficacite}/${clos.length}`
          ];
        }
      } else if (clause.id === '9001-6.2.2') {
        // Planification de l'atteinte des objectifs qualité (ISO 9001:2026 §6.2.1 e et §6.2.2 a à e)
        const objQ = allObjectifs.filter(o => o.typeRisque === 'QUALITE' && o.statut !== 'ABANDONNE');
        if (objQ.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun objectif qualité actif pour ce périmètre : planification non démontrée (clause 6.2.2)";
          preuves = ["0 objectif qualité enregistré"];
        } else {
          const t = (v?: string) => Boolean(v && v.trim().length >= 3);
          const crit: [string, (o: any) => boolean][] = [
            ['ce qui sera fait (plan d\'action lié)', o => (o.planActionIds || []).length > 0],
            ['ressources nécessaires', o => t(o.ressourcesNecessaires)],
            ['responsable', o => t(o.responsable)],
            ['échéance et indicateur d\'évaluation', o => Boolean(o.dateEcheance) && t(o.indicateur)],
            ['communication de l\'objectif', o => Boolean(o.dateCommunication)]
          ];
          let ok = 0;
          const total = objQ.length * crit.length;
          const manques: string[] = [];
          for (const [lib, fn] of crit) {
            const n = objQ.filter(fn).length;
            ok += n;
            manques.push(`${lib} : ${n}/${objQ.length}`);
          }
          scoreObtenu = Math.round((ok / total) * clause.points * 10) / 10;
          detail = `${ok}/${total} éléments de planification renseignés sur ${objQ.length} objectif(s) qualité (clause 6.2.2 a à e)`;
          preuves = manques;
        }
      } else if (clause.id === '9001-7.2-matrice') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-7.2-matrice', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-8.4.2') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-8.4.2', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-8.4.3') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-8.4.3', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-8.7-doc') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-8.7-doc', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-9.2.2') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-9.2.2', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-4.3-exclusion') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-4.3-exclusion', allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-9.2') {
        // Audits internes qualité & Impartialité (Clause 9.2.2 / ISO 19011)
        const target = 1 * numSites;
        const items = allAudits.filter(a => {
          const matchSite = !a.deleted && (isAllSites || a.site === site);
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          const matchPortee = a.portee === 'QUALITE' || a.portee === 'MULTIPLE';
          return matchSite && matchDate && matchPortee;
        });
        const nbAudits = items.length;
        if (nbAudits === 0) {
          scoreObtenu = 0;
          detail = `0 audit qualité réalisé ce mois (${target} planifié) — non-conformité obligatoire ISO 9.2`;
          preuves = [`0 audit qualité réalisé sur ${target} planifié(s) — obligation ISO 9.2 non satisfaite`];
        } else {
          const ratioQuantite = Math.min(nbAudits / Math.max(target, 1), 1);
          const avgScore = Math.round(items.reduce((acc, curr) => acc + (curr.score || 0), 0) / nbAudits);
          const ratioQualite = Math.min(avgScore / 100, 1);
          const itemsAvecCreateur = items.filter(a => a.createurSite !== undefined);
          const auditeurImpartial = itemsAvecCreateur.filter(a => {
            if (a.createurSite === 'TOUS') return true;
            return a.createurSite !== a.site;
          }).length;
          const ratioImpartialite = itemsAvecCreateur.length > 0 ? (auditeurImpartial / itemsAvecCreateur.length) : 0;
          const avecObjectif = items.filter(a => a.objectifAudit && a.objectifAudit.trim().length > 0).length;
          const ratioObjectif = nbAudits > 0 ? (avecObjectif / nbAudits) : 0;

          const ratioFinal = (ratioQuantite * 0.4) + (ratioQualite * 0.25) + (ratioImpartialite * 0.2) + (ratioObjectif * 0.15);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
          detail = `${nbAudits} audit(s) qualité réalisé(s) sur ${target} planifié(s), score moyen ${avgScore}%, impartialité : ${auditeurImpartial}/${itemsAvecCreateur.length}, objectifs documentés : ${avecObjectif}/${nbAudits}`;
          preuves = [
            `${nbAudits} audit(s) qualité réalisé(s) sur ${target} planifié(s)`,
            `Score moyen des audits qualité : ${avgScore}%`,
            `Impartialité et compétence des auditeurs (ISO 19011) : ${auditeurImpartial}/${itemsAvecCreateur.length} missions validées en rotation croisée`,
            `${avecObjectif}/${nbAudits} audit(s) avec objectif d'audit distinct documenté (clause 9.2.2)`
          ];
        }
      } else if (clause.id === '9001-10.1') {
        const objectifsQualite = allObjectifs.filter(o => {
          const matchSite = isAllSites || o.site === site;
          return matchSite && o.typeRisque === 'QUALITE' && (o.statut === 'ATTEINT' || o.statut === 'NON_ATTEINT' || o.statut === 'ABANDONNE');
        });
        if (objectifsQualite.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun objectif qualité clôturé — amélioration continue non démontrée";
          preuves = ["Aucun objectif qualité clôturé — amélioration continue non démontrée"];
        } else {
          const atteints = objectifsQualite.filter(o => o.statut === 'ATTEINT').length;
          const ratio = atteints / objectifsQualite.length;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${atteints}/${objectifsQualite.length} objectif(s) qualité atteint(s) parmi les objectifs clôturés — démonstration de l'amélioration continue`;
          preuves = [`${objectifsQualite.length} objectif(s) qualité clôturé(s), ${atteints} atteint(s)`];
        }
      } else if (clause.id === '9001-10.2' || clause.id === '9001-10.3') {
        // Amélioration continue / Plans d'action
        const items = allPlans.filter(p => {
          const matchSite = isAllSites || p.site === site;
          const matchDate = Boolean(p.createdAt && p.createdAt.startsWith(mois));
          return matchSite && matchDate;
        });
        const total = items.length;
        if (total === 0) {
          scoreObtenu = 0;
          detail = "0 plan d'action ce mois — aucune donnée pour démontrer le traitement des non-conformités (sans donnée, 0 point)";
          preuves = ["0 plan d'action ce mois — aucune donnée pour démontrer le traitement des non-conformités (sans donnée, 0 point)"];
        } else {
          const todayDateStr = new Date().toISOString().slice(0, 10);
          const evalDateStr = this.getEndOfMonthDateStr(mois);
          const refDateStr = todayDateStr < evalDateStr ? todayDateStr : evalDateStr;

          const isTraceabiliteReelle = (p: PlanAction) => Boolean(p.commentaireCloture && p.commentaireCloture.trim().length >= 15);
          const isDone = (p: PlanAction) => (p.statut === 'TERMINE' || (p as any).statut === 'RESOLU') && isTraceabiliteReelle(p);

          const termines = items.filter(isDone).length;
          const enCoursNonEchues = items.filter(p => {
            if (isDone(p)) return false;
            if (p.statut === 'TERMINE' || (p as any).statut === 'RESOLU') return false;
            if (!p.delai) return true;
            return p.delai >= refDateStr;
          }).length;
          const enRetard = total - termines - enCoursNonEchues;

          const scoreRatio = Math.min(((termines * 1.0) + (enCoursNonEchues * 0.90)) / total, 1);
          scoreObtenu = Math.round(scoreRatio * clause.points * 10) / 10;
          detail = `${termines} plan(s) d'action clôturé(s) avec commentaire de clôture substantiel (≥ 15 caractères ; la cause racine et l\'efficacité ne sont pas encore des champs dédiés, clause 10.2.1 b et d), ${enCoursNonEchues} en cours dans les délais, ${enRetard} en retard ou sans preuve substantielle sur ${total}`;
          preuves = [
            `Taux de maîtrise et d'amélioration continue (commentaire de clôture, clause 10.2.2) : ${Math.round(scoreRatio * 100)}%`,
            `Détail : ${termines} clôturé(s) avec justification causale (≥ 15 car.), ${enCoursNonEchues} conforme(s) au calendrier, ${enRetard} hors délai(s) ou sans traçabilité substantielle`
          ];
        }
      } else if (clause.id === '9001-9.3') {
        const targetEnd = this.getEndOfMonthDate(mois);
        const targetStart = new Date(targetEnd);
        targetStart.setMonth(targetStart.getMonth() - 12);
        const targetStartStr = targetStart.toISOString().slice(0, 10);
        const targetEndStr = targetEnd.toISOString().slice(0, 10);

        const revues = allRevues.filter(r => {
          if (r.statut !== 'REALISEE' && r.statut !== 'CLOTUREE') return false;
          if (!r.dateRevue) return false;
          return r.dateRevue >= targetStartStr && r.dateRevue <= targetEndStr;
        });

        // Recherche dans la GED documents_iso
        const docsRevue = (siteFilter ? allDocs.filter(d => d.site === siteFilter || d.site === 'TOUS') : allDocs).filter(d => {
          const is93 = d.clauseId === '9001-9.3' || d.categorie === 'REVUE_DIRECTION' || (d.titre && d.titre.toLowerCase().includes('revue de direction'));
          if (!is93 || d.statut !== 'EN_VIGUEUR') return false;
          const docDate = d.dateCreation ? d.dateCreation.slice(0, 10) : '';
          return docDate ? (docDate >= targetStartStr && docDate <= targetEndStr) : true;
        });

        if (revues.length === 0 && docsRevue.length === 0) {
          scoreObtenu = 0;
          detail = "Aucune revue de direction qualité réalisée au cours des 12 derniers mois — exigence non démontrée (clause 9.3)";
          preuves = ["Aucune revue de direction qualité réalisée ni compte-rendu en vigueur dans la fenêtre de 12 mois glissants"];
        } else if (revues.length > 0) {
          const recent = revues.sort((a, b) => new Date(b.dateRevue).getTime() - new Date(a.dateRevue).getTime())[0];
          const totalDecisions = recent.decisions ? recent.decisions.length : 0;
          const terminesDecisions = recent.decisions ? recent.decisions.filter(d => {
            const st = this.normalizeStatut(d.statut);
            return st === "TERMINE" || st === "CLOTURE" || st === "CLOTUREE" || st === "RESOLU";
          }).length : 0;
          const enCoursDecisions = recent.decisions ? recent.decisions.filter(d => {
            const st = this.normalizeStatut(d.statut);
            return st === "EN_COURS" || st === "A_FAIRE" || st === "ACTIF";
          }).length : 0;
          
          const ratioDecisions = totalDecisions > 0 ? ((terminesDecisions * 1.0) + (enCoursDecisions * 0.8)) / totalDecisions : 0;
          const ratioFinal = 0.50 + (0.50 * ratioDecisions);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
          detail = totalDecisions > 0
            ? `Revue de direction tenue le ${recent.dateRevue} (périodicité 12 mois respectée) : ${terminesDecisions}/${totalDecisions} décision(s) terminée(s), ${enCoursDecisions} en cours (${Math.round(ratioFinal * 100)}%)`
            : `Revue de direction tenue le ${recent.dateRevue} (périodicité 12 mois respectée) mais aucune décision tracée (score plafonné à 50%)`;
          preuves = [
            `Dernière revue de direction qualité réalisée le ${recent.dateRevue} (Période: ${recent.periode || 'N/A'}, fenêtre annuelle active)`,
            totalDecisions > 0
              ? `Suivi des décisions d'amélioration : ${terminesDecisions}/${totalDecisions} clôturée(s), ${enCoursDecisions} en cours`
              : "Aucune décision d'amélioration tracée dans la revue de direction (composante décisions = 0%)"
          ];
        } else {
          const doc = docsRevue[0];
          scoreObtenu = Math.round(0.5 * clause.points * 10) / 10;
          detail = `compte rendu archivé, décisions non tracées dans l'application`;
          preuves = [
            `Document officiel : "${doc.titre}" (statut EN_VIGUEUR)`,
            `Compte rendu archivé en GED mais décisions non tracées dans l'application (50 % des points)`
          ];
        }
      } else if (clause.id === '9001-9.3.2' || clause.id === '9001-9.3.3') {
        // Éléments d'entrée (9.3.2) et résultats (9.3.3) de la dernière revue de direction réalisée dans les 12 derniers mois
        const finFen = this.getEndOfMonthDate(mois);
        const debFen = new Date(finFen);
        debFen.setMonth(debFen.getMonth() - 12);
        const debStr = debFen.toISOString().slice(0, 10);
        const finStr = finFen.toISOString().slice(0, 10);
        const revuesFen = allRevues
          .filter(r => (r.statut === 'REALISEE' || r.statut === 'CLOTUREE') && r.dateRevue && r.dateRevue >= debStr && r.dateRevue <= finStr)
          .sort((a, b) => new Date(b.dateRevue).getTime() - new Date(a.dateRevue).getTime());
        const rv = revuesFen[0];
        const okT = (v?: string) => Boolean(v && v.trim().length >= MIN_TEXTE_REVUE);
        if (!rv) {
          scoreObtenu = 0;
          detail = "Aucune revue de direction réalisée au cours des 12 derniers mois : " + (clause.id === '9001-9.3.2' ? "éléments d'entrée non démontrés" : "résultats non démontrés") + " (clause " + clause.clause + ")";
          preuves = ["Aucune revue de direction réalisée dans la fenêtre de 12 mois glissants"];
        } else if (clause.id === '9001-9.3.2') {
          const entrees: [string, boolean][] = [
            ['a) état des actions des revues précédentes', okT(rv.suiviActionsRevuePrecedente)],
            ['b) changements des enjeux internes et externes', okT(rv.changementsContexteInterneExterne)],
            ['c) changements des besoins et attentes des parties intéressées', okT(rv.evolutionBesoinsAttentesQualite)],
            ['d1) non-conformités et actions correctives', okT(rv.tendancesEvenementsNC)],
            ['d2) résultats de surveillance et de mesure', okT(rv.performanceIndicateurs)],
            ['d3) résultats des audits', okT(rv.resultatsAudits)],
            ['d4) satisfaction du client et retours', okT(rv.satisfactionPartiesInteressees)],
            ['d5) réalisation des objectifs qualité', okT(rv.realisationObjectifsQualite)],
            ['d6) performance des processus et conformité du service', okT(rv.performanceProcessusConformiteService)],
            ['d7) performance des prestataires externes', okT(rv.performancePrestatairesExternes)],
            ['e) opportunités d\'amélioration', okT(rv.entreeOpportunitesAmelioration)],
            ['f) adéquation des ressources', okT(rv.adequationRessources)],
            ['g) efficacité des actions face aux risques', okT(rv.efficaciteActionsRisques)],
            ['h) efficacité des actions face aux opportunités', okT(rv.efficaciteActionsOpportunites)]
          ];
          const nbOk = entrees.filter(e => e[1]).length;
          scoreObtenu = Math.round((nbOk / entrees.length) * clause.points * 10) / 10;
          detail = `Revue du ${rv.dateRevue} : ${nbOk}/${entrees.length} éléments d'entrée de la clause 9.3.2 renseignés`;
          preuves = entrees.map(e => `${e[1] ? 'Renseigné' : 'Manquant'} : ${e[0]}`);
        } else {
          const sorties: [string, boolean][] = [
            ['décisions relatives aux opportunités d\'amélioration continue', okT(rv.opportunitesAmelioration)],
            ['changements à apporter au SMQ', okT(rv.besoinsChangementSMQSE)],
            ['besoins en ressources', okT(rv.besoinsRessources)],
            ['information documentée : compte rendu joint ou décisions tracées', Boolean(rv.fichierCompteRenduUrl) || (rv.decisions || []).length > 0]
          ];
          const nbOk = sorties.filter(e => e[1]).length;
          scoreObtenu = Math.round((nbOk / sorties.length) * clause.points * 10) / 10;
          detail = `Revue du ${rv.dateRevue} : ${nbOk}/${sorties.length} résultats de la clause 9.3.3 renseignés`;
          preuves = sorties.map(e => `${e[1] ? 'Renseigné' : 'Manquant'} : ${e[0]}`);
        }
      } else if (clause.id === '9001-7.5') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, undefined, allDocs, endOfMonthDateStr);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      }

      scoreObtenu = Math.max(0, Math.min(scoreObtenu, clause.points));
      const pct = Math.round((scoreObtenu / clause.points) * 100);
      byClause.push({
        clauseId: clause.id,
        clause: clause.clause,
        titre: clause.titre,
        scoreObtenu,
        pointsMax: clause.points,
        pourcentage: pct,
        status: getIsoScoreStatus(pct),
        detail,
        preuves
      });
    }

    const scoreTotal = Math.round(byClause.reduce((acc, c) => acc + c.scoreObtenu, 0) * 10) / 10;
    const pointsMax = clauses.reduce((acc, c) => acc + c.points, 0);
    const pourcentage = Math.round((scoreTotal / Math.max(pointsMax, 1)) * 100);

    return {
      site,
      norme: 'ISO_9001',
      scoreTotal,
      pointsMax,
      pourcentage,
      status: getIsoScoreStatus(pourcentage),
      byClause,
      calculatedAt: new Date().toISOString(),
      period: mois,
      moisAnnee: mois
    };
  }

  async calculateAllIsoScores(site: Site | 'TOUS', mois: string, forceFresh: boolean = false): Promise<{
    iso45001: IsoScoreResult;
    iso14001: IsoScoreResult;
    iso9001: IsoScoreResult;
  }> {
    const cacheKey = `${site}_${mois}`;
    if (!forceFresh && this.isoScoreCalcCache.has(cacheKey)) {
      return this.isoScoreCalcCache.get(cacheKey)!;
    }

    const [iso45001, iso14001, iso9001] = await Promise.all([
      this.calculateISO45001Score(site, mois),
      this.calculateISO14001Score(site, mois),
      this.calculateISO9001Score(site, mois)
    ]);

    const result = { iso45001, iso14001, iso9001 };
    this.isoScoreCalcCache.set(cacheKey, result);
    return result;
  }

  async saveIsoScores(scores: IsoScoreResult[]): Promise<void> {
    const existing = this.getIsoScores();
    const copy = [...existing];

    for (const score of scores) {
      const docId = `${score.site}_${score.norme}_${score.moisAnnee}`;
      const idx = copy.findIndex(s => `${s.site}_${s.norme}_${s.moisAnnee}` === docId);
      if (idx > -1) {
        copy[idx] = score;
      } else {
        copy.push(score);
      }
      await this.pushToFirebase('iso_scores', { id: docId, ...score });
    }

    this.save('iso_scores', copy);
  }

  async getIsoScoreHistory(site: Site | 'TOUS', norme: IsoNorme, nbMois: number = 6): Promise<IsoScoreResult[]> {
    const all = this.getIsoScores();
    const filtered = all.filter(s => (site === 'TOUS' || s.site === site) && s.norme === norme);
    
    filtered.sort((a, b) => b.moisAnnee.localeCompare(a.moisAnnee));
    
    if (filtered.length < nbMois) {
      const results: IsoScoreResult[] = [];
      const now = new Date();
      for (let i = 0; i < nbMois; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const moisStr = `${yyyy}-${mm}`;
        
        const found = filtered.find(f => f.moisAnnee === moisStr);
        if (found) {
          results.push(found);
        } else {
          let calcRes: IsoScoreResult;
          if (norme === 'ISO_45001') calcRes = await this.calculateISO45001Score(site, moisStr);
          else if (norme === 'ISO_14001') calcRes = await this.calculateISO14001Score(site, moisStr);
          else calcRes = await this.calculateISO9001Score(site, moisStr, true);
          
          const moisActuelStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
          if (moisStr < moisActuelStr) {
            await this.saveIsoScores([calcRes]);
          }
          results.push(calcRes);
        }
      }
      return results;
    }

    return filtered.slice(0, nbMois);
  }

  // ==========================================
  // GESTION DOCUMENTAIRE ISO
  // ==========================================

  // Récupère tous les documents ISO (avec filtre optionnel par site)
  getDocumentsIso(site?: Site | 'TOUS'): DocumentIso[] {
    const all = this.get<DocumentIso>('documents_iso') || [];
    if (!site || site === 'TOUS') return all;
    return all.filter(d => d.site === site || d.site === 'TOUS');
  }

  // Ajoute un nouveau document ISO
  async addDocumentIso(docData: Omit<DocumentIso, 'id' | 'synced'>): Promise<DocumentIso> {
    const id = crypto.randomUUID();
    const newDoc: DocumentIso = { ...docData, id, synced: false };
    const current = this.get<DocumentIso>('documents_iso') || [];
    this.save('documents_iso', [...current, newDoc]);
    const success = await this.pushToFirebase('documents_iso', newDoc);
    if (success) {
      const updated = this.get<DocumentIso>('documents_iso').map(d => d.id === id ? { ...d, synced: true } : d);
      this.save('documents_iso', updated);
    }
    return newDoc;
  }

  // Met à jour un document existant
  async updateDocumentIso(id: string, updates: Partial<Omit<DocumentIso, 'id'>>): Promise<void> {
    const current = this.get<DocumentIso>('documents_iso') || [];
    const updated = current.map(d => d.id === id ? { ...d, ...updates, synced: false } : d);
    this.save('documents_iso', updated);
    try {
      const cleanUpdates = this.clean(updates);
      await updateDoc(doc(firestore, 'documents_iso', id), cleanUpdates as any);
      const syncedUpdated = this.get<DocumentIso>('documents_iso').map(d => d.id === id ? { ...d, synced: true } : d);
      this.save('documents_iso', syncedUpdated);
    } catch (e) {
      console.warn("Failed to update document ISO in Firestore", e);
    }
  }

  // Supprime un document
  async deleteDocumentIso(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer documents_iso/${id}`);
      return false;
    }
    try {
      await deleteDoc(doc(firestore, 'documents_iso', id));
      const current = this.get<DocumentIso>('documents_iso') || [];
      this.save('documents_iso', current.filter(d => d.id !== id));
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour documents_iso/${id}:`, e);
      return false;
    }
  }

  // Statistiques pour les cartes du dashboard
  getDocumentsIsoStats(site?: Site | 'TOUS'): {
    enVigueur: number;
    aReviser: number;    // date dépassée mais statut EN_VIGUEUR
    manquants: number;   // statut MANQUANT
    total: number;
    tauxCompletude: number; // % docs EN_VIGUEUR et non périmés / total obligatoires
  } {
    const docs = this.getDocumentsIso(site);
    const now = new Date().toISOString().split('T')[0];
    const enVigueur = docs.filter(d => d.statut === 'EN_VIGUEUR').length;
    const aReviser = docs.filter(d =>
      d.statut === 'EN_VIGUEUR' && d.dateProchRevision && d.dateProchRevision < now
    ).length;
    const manquants = docs.filter(d => d.statut === 'MANQUANT').length;
    const obligatoires = docs.filter(d => d.obligatoire);
    const obligatoiresConformes = obligatoires.filter(d =>
      d.statut === 'EN_VIGUEUR' && (!d.dateProchRevision || d.dateProchRevision >= now)
    ).length;
    const tauxCompletude = obligatoires.length > 0
      ? Math.round((obligatoiresConformes / obligatoires.length) * 100)
      : 100;
    return { enVigueur, aReviser, manquants, total: docs.length, tauxCompletude };
  }

  // ==========================================
  // REVUE DE DIRECTION (ISO Clause 9.3)
  // ==========================================

  getRevuesDirection(site?: Site | 'TOUS'): RevueDirection[] {
    const all = this.get<RevueDirection>('revues_direction') || [];
    if (!site || site === 'TOUS') return all;
    return all.filter(r => r.site === site || r.site === 'TOUS');
  }

  async createRevueDirection(data: Omit<RevueDirection, 'createdAt'> & { createdAt?: string }) {
    const current = this.get<RevueDirection>('revues_direction') || [];
    const newDoc: RevueDirection = {
      ...data,
      createdAt: data.createdAt || new Date().toISOString(),
    };
    this.save('revues_direction', [newDoc, ...current]);
    const success = await this.pushToFirebase('revues_direction', newDoc);
    if (success) {
      const updated = this.get<RevueDirection>('revues_direction').map(d => d.id === newDoc.id ? { ...d, synced: true } : d);
      this.save('revues_direction', updated);
    }
    return newDoc;
  }

  async updateRevueDirection(id: string, updates: Partial<RevueDirection>) {
    const current = this.get<RevueDirection>('revues_direction') || [];
    const updated = current.map(d => d.id === id ? { ...d, ...updates } : d);
    this.save('revues_direction', updated);
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        const cleanUpdates = this.clean(updates);
        await updateDoc(doc(firestore, 'revues_direction', id), cleanUpdates as any);
        const syncedUpdated = this.get<RevueDirection>('revues_direction').map(d => d.id === id ? { ...d, synced: true } : d);
        this.save('revues_direction', syncedUpdated);
      } catch (e) {
        console.warn(`=== DIAGNOSTIC === Échec de updateRevueDirection pour ${id}, fallback local`, e);
      }
    }
  }

  async deleteRevueDirection(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer revues_direction/${id}`);
      return false;
    }
    try {
      await deleteDoc(doc(firestore, 'revues_direction', id));
      const current = this.get<RevueDirection>('revues_direction') || [];
      this.save('revues_direction', current.filter(d => d.id !== id));
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour revues_direction/${id}:`, e);
      return false;
    }
  }

  // Registre des Risques (ISO 45001 Clause 6.1.2)
  getRegistreRisques(site?: Site | 'TOUS'): RisqueRegistre[] {
    const all = this.get<RisqueRegistre>('registre_risques') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(r => r.site === site);
  }

  private risqueLibelle(r: Partial<RisqueRegistre>): string {
    return [r.activiteConcernee, r.dangerIdentifie].filter(Boolean).join(' — ') || r.categorie || '';
  }

  private risqueValueToString(v: any): string {
    if (v === undefined || v === null) return '';
    if (Array.isArray(v)) return v.join(' ; ');
    if (typeof v === 'object') return Object.values(v).filter(Boolean).join(' / ');
    if (typeof v === 'boolean') return v ? 'Oui' : 'Non';
    return String(v);
  }

  getRisqueEditLogs(risqueId?: string): RisqueEditLog[] {
    const all = this.get<RisqueEditLog>('risque_edit_logs');
    const list = risqueId ? all.filter(l => l.risqueId === risqueId) : all;
    return [...list].sort((a, b) => (b.modifiedAt || '').localeCompare(a.modifiedAt || ''));
  }

  /** Journal en ajout seul : local immédiat, serveur en arrière-plan. */
  async addRisqueEditLog(log: Omit<RisqueEditLog, 'id' | 'synced'>) {
    const entry: RisqueEditLog = { ...log, id: crypto.randomUUID(), synced: false };
    this.save('risque_edit_logs', [entry, ...this.get<RisqueEditLog>('risque_edit_logs')]);
    const ok = await this.pushToFirebase('risque_edit_logs', entry);
    if (ok) {
      this.save('risque_edit_logs', this.get<RisqueEditLog>('risque_edit_logs').map(l => l.id === entry.id ? { ...l, synced: true } : l));
    }
  }

  private async pushRisqueLatest(id: string) {
    const latest = (this.get<RisqueRegistre>('registre_risques') || []).find(d => d.id === id);
    if (!latest) return;
    try {
      const ok = await this.pushToFirebase('registre_risques', latest);
      if (ok) {
        this.save('registre_risques', (this.get<RisqueRegistre>('registre_risques') || []).map(d => d.id === id ? { ...d, synced: true } : d));
      }
    } catch (e) {
      console.warn(`Échec de synchronisation registre_risques/${id}, conservé localement`, e);
    }
  }

  async createRisqueRegistre(data: Omit<RisqueRegistre, 'id' | 'createdAt' | 'criticiteInitiale' | 'criticiteResiduelle'> & { criticiteInitiale?: number; criticiteResiduelle?: number }) {
    const current = this.get<RisqueRegistre>('registre_risques') || [];
    const id = crypto.randomUUID();
    const criticiteInitiale = Number(data.probabiliteInitiale) * Number(data.graviteInitiale);
    const criticiteResiduelle = Number(data.probabiliteResiduelle) * Number(data.graviteResiduelle);
    const newDoc: RisqueRegistre = {
      ...data,
      id,
      criticiteInitiale,
      criticiteResiduelle,
      createdAt: new Date().toISOString(),
      synced: false
    };
    this.save('registre_risques', [newDoc, ...current]);
    await this.pushRisqueLatest(id);
    const u = this.getCurrentUser();
    await this.addRisqueEditLog({
      risqueId: id, site: newDoc.site, libelle: this.risqueLibelle(newDoc),
      modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '',
      changes: [{ field: 'Création', oldVal: '', newVal: this.risqueLibelle(newDoc) }],
    });
    return newDoc;
  }

  async updateRisqueRegistre(id: string, updates: Partial<RisqueRegistre>) {
    const current = this.get<RisqueRegistre>('registre_risques') || [];
    const existing = current.find(d => d.id === id);
    if (!existing) return;
    const probabiliteInitiale = updates.probabiliteInitiale ?? existing.probabiliteInitiale;
    const graviteInitiale = updates.graviteInitiale ?? existing.graviteInitiale;
    const probabiliteResiduelle = updates.probabiliteResiduelle ?? existing.probabiliteResiduelle;
    const graviteResiduelle = updates.graviteResiduelle ?? existing.graviteResiduelle;

    const fullUpdates = {
      ...updates,
      criticiteInitiale: Number(probabiliteInitiale) * Number(graviteInitiale),
      criticiteResiduelle: Number(probabiliteResiduelle) * Number(graviteResiduelle)
    };

    // Différences pour le journal (champs suivis uniquement)
    const changes: RisqueEditLog['changes'] = [];
    for (const key of Object.keys((this.constructor as any).RISQUE_FIELD_LABELS)) {
      if (!(key in updates)) continue;
      const oldS = this.risqueValueToString((existing as any)[key]);
      const newS = this.risqueValueToString((updates as any)[key]);
      if (oldS !== newS) changes.push({ field: (this.constructor as any).RISQUE_FIELD_LABELS[key], oldVal: oldS, newVal: newS });
    }

    const merged: RisqueRegistre = { ...existing, ...fullUpdates, synced: false } as RisqueRegistre;
    this.save('registre_risques', current.map(d => d.id === id ? merged : d));
    await this.pushRisqueLatest(id);
    if (changes.length > 0) {
      const u = this.getCurrentUser();
      await this.addRisqueEditLog({
        risqueId: id, site: merged.site, libelle: this.risqueLibelle(merged),
        modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '', changes,
      });
    }
  }

  /** Nombre d'événements qui citent ce risque comme « risque réévalué » (le moteur ISO s'appuie sur ce lien). */
  countRisqueReferences(id: string): number {
    return this.getEvenements().filter(e => e.risqueReevalueId === id).length;
  }

  async deleteRisqueRegistre(id: string): Promise<boolean> {
    if (this.countRisqueReferences(id) > 0) {
      console.warn(`[db] registre_risques/${id} est cité par des événements : suppression refusée`);
      return false;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer registre_risques/${id}`);
      return false;
    }
    try {
      const existing = (this.get<RisqueRegistre>('registre_risques') || []).find(d => d.id === id);
      await deleteDoc(doc(firestore, 'registre_risques', id));
      const current = this.get<RisqueRegistre>('registre_risques') || [];
      this.save('registre_risques', current.filter(d => d.id !== id));
      if (existing) {
        const u = this.getCurrentUser();
        await this.addRisqueEditLog({
          risqueId: id, site: existing.site, libelle: this.risqueLibelle(existing),
          modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '',
          changes: [{ field: 'Suppression', oldVal: this.risqueLibelle(existing), newVal: '' }],
        });
      }
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour registre_risques/${id}:`, e);
      return false;
    }
  }

  // Objectifs & Cibles (ISO 45001 Clause 6.2)
  getObjectifsCibles(site?: Site | 'TOUS'): ObjectifCible[] {
    const all = this.get<ObjectifCible>('objectifs_cibles') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(o => o.site === site || o.site === 'TOUS');
  }

  getObjectifEditLogs(objectifId?: string): ObjectifEditLog[] {
    const all = this.get<ObjectifEditLog>('objectif_edit_logs');
    const list = objectifId ? all.filter(l => l.objectifId === objectifId) : all;
    return [...list].sort((a, b) => (b.modifiedAt || '').localeCompare(a.modifiedAt || ''));
  }

  /** Journal en ajout seul : local immédiat, serveur en arrière-plan. */
  async addObjectifEditLog(log: Omit<ObjectifEditLog, 'id' | 'synced'>) {
    const entry: ObjectifEditLog = { ...log, id: crypto.randomUUID(), synced: false };
    this.save('objectif_edit_logs', [entry, ...this.get<ObjectifEditLog>('objectif_edit_logs')]);
    const ok = await this.pushToFirebase('objectif_edit_logs', entry);
    if (ok) {
      this.save('objectif_edit_logs', this.get<ObjectifEditLog>('objectif_edit_logs').map(l => l.id === entry.id ? { ...l, synced: true } : l));
    }
  }

  private async pushObjectifLatest(id: string) {
    const latest = (this.get<ObjectifCible>('objectifs_cibles') || []).find(d => d.id === id);
    if (!latest) return;
    try {
      const ok = await this.pushToFirebase('objectifs_cibles', latest);
      if (ok) {
        this.save('objectifs_cibles', (this.get<ObjectifCible>('objectifs_cibles') || []).map(d => d.id === id ? { ...d, synced: true } : d));
      }
    } catch (e) {
      console.warn(`Échec de synchronisation objectifs_cibles/${id}, conservé localement`, e);
    }
  }

  async createObjectifCible(data: Omit<ObjectifCible, 'id' | 'createdAt' | 'synced'> & { id?: string }) {
    const current = this.get<ObjectifCible>('objectifs_cibles') || [];
    const id = data.id || crypto.randomUUID();
    const newDoc: ObjectifCible = {
      ...data,
      id,
      createdAt: new Date().toISOString(),
      dateDerniereMaj: data.dateDerniereMaj || getTodayLocalDateString(),
      synced: false
    };
    this.save('objectifs_cibles', [newDoc, ...current]);
    await this.pushObjectifLatest(id);
    const u = this.getCurrentUser();
    await this.addObjectifEditLog({
      objectifId: id, site: newDoc.site, libelle: newDoc.intitule,
      modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '',
      changes: [{ field: 'Création', oldVal: '', newVal: newDoc.intitule }],
    });
    return newDoc;
  }

  async updateObjectifCible(id: string, updates: Partial<ObjectifCible>) {
    const current = this.get<ObjectifCible>('objectifs_cibles') || [];
    const existing = current.find(d => d.id === id);
    if (!existing) return;

    // Différences réelles pour le journal (champs suivis uniquement)
    const labels = (this.constructor as any).OBJECTIF_FIELD_LABELS as Record<string, string>;
    const toS = (v: any) => v === undefined || v === null ? '' : Array.isArray(v) ? v.join(' ; ') : String(v);
    const changes: ObjectifEditLog['changes'] = [];
    for (const key of Object.keys(labels)) {
      if (!(key in updates)) continue;
      const oldS = toS((existing as any)[key]);
      const newS = toS((updates as any)[key]);
      if (oldS !== newS) changes.push({ field: labels[key], oldVal: oldS, newVal: newS });
    }

    const fullUpdates: Partial<ObjectifCible> = { ...updates };
    // La date de dernière mise à jour ne change que si la valeur ou le statut ont réellement changé
    const valueChanged = updates.valeurActuelle !== undefined && updates.valeurActuelle !== existing.valeurActuelle;
    const statusChanged = updates.statut !== undefined && updates.statut !== existing.statut;
    if (valueChanged || statusChanged) {
      fullUpdates.dateDerniereMaj = getTodayLocalDateString();
    }

    const merged: ObjectifCible = { ...existing, ...fullUpdates, synced: false } as ObjectifCible;
    this.save('objectifs_cibles', current.map(d => d.id === id ? merged : d));
    await this.pushObjectifLatest(id);
    if (changes.length > 0) {
      const u = this.getCurrentUser();
      await this.addObjectifEditLog({
        objectifId: id, site: merged.site, libelle: merged.intitule,
        modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '', changes,
      });
    }
  }

  async deleteObjectifCible(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer objectifs_cibles/${id}`);
      return false;
    }
    try {
      const existing = (this.get<ObjectifCible>('objectifs_cibles') || []).find(d => d.id === id);
      await deleteDoc(doc(firestore, 'objectifs_cibles', id));
      const current = this.get<ObjectifCible>('objectifs_cibles') || [];
      this.save('objectifs_cibles', current.filter(d => d.id !== id));
      if (existing) {
        const u = this.getCurrentUser();
        await this.addObjectifEditLog({
          objectifId: id, site: existing.site, libelle: existing.intitule,
          modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '',
          changes: [{ field: 'Suppression', oldVal: existing.intitule, newVal: '' }],
        });
      }
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour objectifs_cibles/${id}:`, e);
      return false;
    }
  }

  // Planification des changements (ISO 14001:2026 / ISO 45001 / ISO 9001 Clause 6.3)
  getChangementsSme(site?: Site | 'TOUS'): ChangementSME[] {
    const all = this.get<ChangementSME>('changements_sme') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(c => c.site === site || c.site === 'TOUS');
  }

  getChangementEditLogs(changementId?: string): ChangementEditLog[] {
    const all = this.get<ChangementEditLog>('changement_edit_logs');
    const list = changementId ? all.filter(l => l.changementId === changementId) : all;
    return [...list].sort((a, b) => (b.modifiedAt || '').localeCompare(a.modifiedAt || ''));
  }

  /** Journal en ajout seul : local immédiat, serveur en arrière-plan. */
  async addChangementEditLog(log: Omit<ChangementEditLog, 'id' | 'synced'>) {
    const entry: ChangementEditLog = { ...log, id: crypto.randomUUID(), synced: false };
    this.save('changement_edit_logs', [entry, ...this.get<ChangementEditLog>('changement_edit_logs')]);
    const ok = await this.pushToFirebase('changement_edit_logs', entry);
    if (ok) {
      this.save('changement_edit_logs', this.get<ChangementEditLog>('changement_edit_logs').map(l => l.id === entry.id ? { ...l, synced: true } : l));
    }
  }

  private async pushChangementLatest(id: string) {
    const latest = (this.get<ChangementSME>('changements_sme') || []).find(d => d.id === id);
    if (!latest) return;
    try {
      const ok = await this.pushToFirebase('changements_sme', latest);
      if (ok) {
        this.save('changements_sme', (this.get<ChangementSME>('changements_sme') || []).map(d => d.id === id ? { ...d, synced: true } : d));
      }
    } catch (e) {
      console.warn(`Échec de synchronisation changements_sme/${id}, conservé localement`, e);
    }
  }

  async createChangementSme(data: Omit<ChangementSME, 'id' | 'createdAt' | 'synced'> & { id?: string }) {
    const current = this.get<ChangementSME>('changements_sme') || [];
    const id = data.id || crypto.randomUUID();
    const newDoc: ChangementSME = {
      ...data,
      id,
      createdAt: new Date().toISOString(),
      synced: false
    };
    this.save('changements_sme', [newDoc, ...current]);
    await this.pushChangementLatest(id);
    const u = this.getCurrentUser();
    await this.addChangementEditLog({
      changementId: id, site: newDoc.site, libelle: newDoc.intitule,
      modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '',
      changes: [{ field: 'Création', oldVal: '', newVal: newDoc.intitule }],
    });
    return newDoc;
  }

  async updateChangementSme(id: string, updates: Partial<ChangementSME>) {
    const current = this.get<ChangementSME>('changements_sme') || [];
    const existing = current.find(d => d.id === id);
    if (!existing) return;

    const labels = (this.constructor as any).CHANGEMENT_FIELD_LABELS as Record<string, string>;
    const toS = (v: any) => v === undefined || v === null ? '' : typeof v === 'boolean' ? (v ? 'Oui' : 'Non') : String(v);
    const changes: ChangementEditLog['changes'] = [];
    for (const key of Object.keys(labels)) {
      if (!(key in updates)) continue;
      const oldS = toS((existing as any)[key]);
      const newS = toS((updates as any)[key]);
      if (oldS !== newS) changes.push({ field: labels[key], oldVal: oldS, newVal: newS });
    }

    // Fusion complète : une clé vide (undefined) est retirée du document, y compris côté serveur
    const merged: ChangementSME = { ...existing, ...updates, synced: false } as ChangementSME;
    this.save('changements_sme', current.map(d => d.id === id ? merged : d));
    await this.pushChangementLatest(id);
    if (changes.length > 0) {
      const u = this.getCurrentUser();
      await this.addChangementEditLog({
        changementId: id, site: merged.site, libelle: merged.intitule,
        modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '', changes,
      });
    }
  }

  async deleteChangementSme(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer changements_sme/${id}`);
      return false;
    }
    try {
      const existing = (this.get<ChangementSME>('changements_sme') || []).find(d => d.id === id);
      await deleteDoc(doc(firestore, 'changements_sme', id));
      const current = this.get<ChangementSME>('changements_sme') || [];
      this.save('changements_sme', current.filter(d => d.id !== id));
      if (existing) {
        const u = this.getCurrentUser();
        await this.addChangementEditLog({
          changementId: id, site: existing.site, libelle: existing.intitule,
          modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '',
          changes: [{ field: 'Suppression', oldVal: existing.intitule, newVal: '' }],
        });
      }
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour changements_sme/${id}:`, e);
      return false;
    }
  }

  // Fournisseurs & Prestataires Externes (ISO 9001:2026 Clause 8.4)
  getFournisseurs(site?: Site | 'TOUS'): Fournisseur[] {
    const all = this.get<Fournisseur>('fournisseurs') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(f => f.site === site || f.site === 'TOUS');
  }

  private computeFournisseurScore(crit: { delaiLivraison: number; qualitePrestation: number; conformiteSecurite: number; prixCompetitivite: number }): number {
    const sum = Number(crit.delaiLivraison || 0) + Number(crit.qualitePrestation || 0) + Number(crit.conformiteSecurite || 0) + Number(crit.prixCompetitivite || 0);
    return Math.round((sum / 20) * 100);
  }

  getFournisseurEditLogs(fournisseurId?: string): FournisseurEditLog[] {
    const all = this.get<FournisseurEditLog>('fournisseur_edit_logs');
    const list = fournisseurId ? all.filter(l => l.fournisseurId === fournisseurId) : all;
    return [...list].sort((a, b) => (b.modifiedAt || '').localeCompare(a.modifiedAt || ''));
  }

  /** Journal en ajout seul : local immédiat, serveur en arrière-plan. */
  async addFournisseurEditLog(log: Omit<FournisseurEditLog, 'id' | 'synced'>) {
    const entry: FournisseurEditLog = { ...log, id: crypto.randomUUID(), synced: false };
    this.save('fournisseur_edit_logs', [entry, ...this.get<FournisseurEditLog>('fournisseur_edit_logs')]);
    const ok = await this.pushToFirebase('fournisseur_edit_logs', entry);
    if (ok) {
      this.save('fournisseur_edit_logs', this.get<FournisseurEditLog>('fournisseur_edit_logs').map(l => l.id === entry.id ? { ...l, synced: true } : l));
    }
  }

  private async pushFournisseurLatest(id: string) {
    const latest = (this.get<Fournisseur>('fournisseurs') || []).find(d => d.id === id);
    if (!latest) return;
    try {
      const ok = await this.pushToFirebase('fournisseurs', latest);
      if (ok) {
        this.save('fournisseurs', (this.get<Fournisseur>('fournisseurs') || []).map(d => d.id === id ? { ...d, synced: true } : d));
      }
    } catch (e) {
      console.warn(`Échec de synchronisation fournisseurs/${id}, conservé localement`, e);
    }
  }

  /** Plans d'action (CAPA) réellement liés à ce fournisseur : par origine ou par planActionId existant. */
  getFournisseurCapas(id: string): PlanAction[] {
    const f = (this.get<Fournisseur>('fournisseurs') || []).find(d => d.id === id);
    const plans = this.getPlanActions() as PlanAction[];
    return plans.filter(p => (p.originType === 'FOURNISSEUR' && p.originId === id) || (!!f?.planActionId && p.id === f.planActionId));
  }

  async createFournisseur(data: Omit<Fournisseur, 'id' | 'createdAt' | 'scoreGlobal' | 'synced'> & { id?: string; scoreGlobal?: number }) {
    const current = this.get<Fournisseur>('fournisseurs') || [];
    const id = data.id || crypto.randomUUID();
    const scoreGlobal = this.computeFournisseurScore(data.criteresEvaluation);
    const newDoc: Fournisseur = {
      ...data,
      id,
      scoreGlobal,
      createdAt: new Date().toISOString(),
      synced: false
    };
    this.save('fournisseurs', [newDoc, ...current]);
    await this.pushFournisseurLatest(id);
    const u = this.getCurrentUser();
    await this.addFournisseurEditLog({
      fournisseurId: id, site: newDoc.site, libelle: newDoc.raisonSociale,
      modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '',
      changes: [{ field: 'Création', oldVal: '', newVal: newDoc.raisonSociale }],
    });
    return newDoc;
  }

  async updateFournisseur(id: string, updates: Partial<Fournisseur>) {
    const current = this.get<Fournisseur>('fournisseurs') || [];
    const existing = current.find(d => d.id === id);
    if (!existing) return;

    const criteres = updates.criteresEvaluation || existing.criteresEvaluation;
    const scoreGlobal = this.computeFournisseurScore(criteres);

    const labels = (this.constructor as any).FOURNISSEUR_FIELD_LABELS as Record<string, string>;
    const toS = (v: any) => v === undefined || v === null ? '' : typeof v === 'boolean' ? (v ? 'Oui' : 'Non') : String(v);
    const changes: FournisseurEditLog['changes'] = [];
    for (const key of Object.keys(labels)) {
      if (!(key in updates)) continue;
      const oldS = toS((existing as any)[key]);
      const newS = toS((updates as any)[key]);
      if (oldS !== newS) changes.push({ field: labels[key], oldVal: oldS, newVal: newS });
    }
    if (updates.criteresEvaluation) {
      const critLabels: Record<string, string> = {
        delaiLivraison: 'Critère : délais', qualitePrestation: 'Critère : qualité',
        conformiteSecurite: 'Critère : sécurité / HSE', prixCompetitivite: 'Critère : prix',
      };
      for (const k of Object.keys(critLabels)) {
        const oldS = toS((existing.criteresEvaluation as any)?.[k]);
        const newS = toS((updates.criteresEvaluation as any)[k]);
        if (oldS !== newS) changes.push({ field: critLabels[k], oldVal: oldS, newVal: newS });
      }
    }

    // Fusion complète : une clé vide (undefined) est retirée du document, y compris côté serveur
    const merged: Fournisseur = { ...existing, ...updates, scoreGlobal, synced: false } as Fournisseur;
    this.save('fournisseurs', current.map(d => d.id === id ? merged : d));
    await this.pushFournisseurLatest(id);
    if (changes.length > 0) {
      const u = this.getCurrentUser();
      await this.addFournisseurEditLog({
        fournisseurId: id, site: merged.site, libelle: merged.raisonSociale,
        modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '', changes,
      });
    }
  }

  async deleteFournisseur(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer fournisseurs/${id}`);
      return false;
    }
    // Un fournisseur lié à un plan d'action (CAPA) n'est jamais supprimé : on garde la traçabilité
    if (this.getFournisseurCapas(id).length > 0) {
      console.warn(`[db] fournisseurs/${id} lié à un CAPA : suppression refusée`);
      return false;
    }
    try {
      const existing = (this.get<Fournisseur>('fournisseurs') || []).find(d => d.id === id);
      await deleteDoc(doc(firestore, 'fournisseurs', id));
      const current = this.get<Fournisseur>('fournisseurs') || [];
      this.save('fournisseurs', current.filter(d => d.id !== id));
      if (existing) {
        const u = this.getCurrentUser();
        await this.addFournisseurEditLog({
          fournisseurId: id, site: existing.site, libelle: existing.raisonSociale,
          modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '',
          changes: [{ field: 'Suppression', oldVal: existing.raisonSociale, newVal: '' }],
        });
      }
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour fournisseurs/${id}:`, e);
      return false;
    }
  }

  // Permis de Travail (PTW - ISO 45001:8.1)
  getPermisTravail(site?: Site | 'TOUS'): PermisTravail[] {
    const all = this.get<PermisTravail>('permis_travail') || [];
    if (!site || site === 'TOUS') return all;
    return all.filter(p => p.site === site);
  }

  static readonly PERMIS_FIELD_LABELS: Record<string, string> = {
    site: 'Site', typePermis: 'Type de permis', chantier: 'Chantier', descriptionTravaux: 'Description des travaux',
    demandeur: 'Demandeur', autorisePar: 'Autorisé par', dateEmission: "Date d'émission", dateExpiration: "Date d'expiration",
    planSauvetageLie: 'Plan de sauvetage', statut: 'Statut', responsable: 'Responsable des travaux',
    motifAnnulation: "Motif d'annulation", cloturePar: 'Clôturé par', clotureLe: 'Date de clôture',
  };
  static readonly PERMIS_CONDITION_LABELS: Record<string, string> = {
    atmosphereTestee: 'Condition : test atmosphère', isolationEnergieVerifiee: 'Condition : consignation (LOTO)',
    surveillanceIncendie: 'Condition : surveillance incendie', protectionChute: 'Condition : protection antichute',
    perimetreBalise: 'Condition : périmètre balisé',
  };

  static readonly RISQUE_FIELD_LABELS: Record<string, string> = {
    site: 'Site', typeRisque: 'Type de risque', categorie: 'Catégorie', activiteConcernee: 'Activité concernée',
    dangerIdentifie: 'Danger / aspect identifié', consequencePotentielle: 'Conséquence potentielle',
    probabiliteInitiale: 'Probabilité initiale', graviteInitiale: 'Gravité initiale',
    mesuresMaitrise: 'Mesures de maîtrise', planActionId: 'CAPA lié',
    probabiliteResiduelle: 'Probabilité résiduelle', graviteResiduelle: 'Gravité résiduelle',
    responsable: 'Responsable', dateEvaluation: "Date d'évaluation", dateProchaineRevision: 'Prochaine révision',
    statut: 'Statut', documentDirLie: 'Document DIR lié', natureRisqueOpportunite: "Nature (risque / opportunité)",
    travailleursConsultes: 'Travailleurs ayant participé', situationTravail: 'Situation de travail',
    personnesExposees: 'Personnes exposées', origineContexte: 'Origine / contexte', impactAttendu: 'Impact attendu',
    etapeCycleDeVie: 'Étape du cycle de vie', conditionFonctionnement: 'Condition de fonctionnement',
    maitriseOuInfluence: 'Maîtrisé ou influencé', aspectSignificatif: 'Aspect significatif',
    critereSignificativite: 'Critère de significativité', sourceTracable: 'Source traçable',
  };
  static readonly OBJECTIF_FIELD_LABELS: Record<string, string> = {
    site: 'Site', typeRisque: 'Type', intitule: 'Intitulé', clauseLiee: 'Clause liée', indicateur: 'Indicateur',
    valeurCible: 'Valeur cible', uniteCible: 'Unité', valeurActuelle: 'Valeur actuelle', sens: 'Sens',
    dateDebut: 'Date de début', dateEcheance: "Date d'échéance", planActionIds: 'CAPA liés',
    responsable: 'Responsable', statut: 'Statut', motifCloture: 'Motif de clôture',
    ressourcesNecessaires: 'Ressources nécessaires', dateCommunication: 'Date de communication',
  };
  static readonly CHANGEMENT_FIELD_LABELS: Record<string, string> = {
    site: 'Site', typeRisque: 'Type', typeChangement: 'Type de changement', intitule: 'Intitulé', motif: 'Motif',
    natureChangement: 'Nature du changement', consequencesPotentielles: 'Conséquences potentielles',
    ressourcesNecessaires: 'Ressources nécessaires', responsabilitesRealloques: 'Responsabilités réallouées',
    risquesOpportunitesLies: 'Risques et opportunités liés', communicationChangement: 'Communication du changement',
    dateEvaluation: "Date d'évaluation", dateMiseEnOeuvre: 'Date de mise en œuvre', statut: 'Statut',
    efficaciteVerifiee: 'Efficacité vérifiée', revueResultats: 'Revue des résultats', planActionId: 'CAPA lié',
    responsable: 'Responsable',
  };
  static readonly FOURNISSEUR_FIELD_LABELS: Record<string, string> = {
    raisonSociale: 'Raison sociale', typeRisque: 'Type', typePrestation: 'Type de prestation', site: 'Site',
    criticite: 'Criticité', dateEvaluation: "Date d'évaluation", statut: 'Statut',
    dateProchaineReevaluation: 'Prochaine réévaluation', planActionId: 'CAPA lié', responsable: 'Responsable',
    exigencesEnvCommuniquees: 'Exigences environnementales communiquées',
    dateCommunicationExigencesEnv: 'Date de communication des exigences environnementales',
  };

  getPermisEditLogs(permisId?: string): PermisEditLog[] {
    const all = this.get<PermisEditLog>('permis_edit_logs');
    const list = permisId ? all.filter(l => l.permisId === permisId) : all;
    return [...list].sort((a, b) => (b.modifiedAt || '').localeCompare(a.modifiedAt || ''));
  }

  /** Journal en ajout seul : local immédiat, serveur en arrière-plan. */
  async addPermisEditLog(log: Omit<PermisEditLog, 'id' | 'synced'>) {
    const entry: PermisEditLog = { ...log, id: crypto.randomUUID(), synced: false };
    this.save('permis_edit_logs', [entry, ...this.get<PermisEditLog>('permis_edit_logs')]);
    const ok = await this.pushToFirebase('permis_edit_logs', entry);
    if (ok) {
      this.save('permis_edit_logs', this.get<PermisEditLog>('permis_edit_logs').map(l => l.id === entry.id ? { ...l, synced: true } : l));
    }
  }

  private async pushPermisLatest(id: string) {
    const latest = (this.get<PermisTravail>('permis_travail') || []).find(d => d.id === id);
    if (!latest) return;
    try {
      const ok = await this.pushToFirebase('permis_travail', latest);
      if (ok) {
        this.save('permis_travail', (this.get<PermisTravail>('permis_travail') || []).map(d => d.id === id ? { ...d, synced: true } : d));
      }
    } catch (e) {
      console.warn(`Échec de synchronisation permis_travail/${id}, conservé localement`, e);
    }
  }

  async createPermisTravail(data: Omit<PermisTravail, 'id' | 'createdAt' | 'synced'> & { id?: string }) {
    const current = this.get<PermisTravail>('permis_travail') || [];
    const id = data.id || crypto.randomUUID();
    const newDoc: PermisTravail = {
      ...data,
      id,
      createdAt: new Date().toISOString(),
      synced: false
    };
    (Object.keys(newDoc) as (keyof PermisTravail)[]).forEach(k => { if (newDoc[k] === undefined) delete newDoc[k]; });
    this.save('permis_travail', [newDoc, ...current]);
    // Journal d'abord (local immédiat), envoi serveur ensuite : l'interface n'attend jamais le réseau
    const u = this.getCurrentUser();
    const logP = this.addPermisEditLog({
      permisId: id, site: newDoc.site, libelle: newDoc.chantier,
      modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '',
      changes: [{ field: 'Création', oldVal: '', newVal: newDoc.chantier }],
    });
    await Promise.all([this.pushPermisLatest(id), logP]);
    return newDoc;
  }

  /** Modifie un permis. Un permis clôturé ou annulé est en lecture seule : retourne false. */
  async updatePermisTravail(id: string, updates: Partial<PermisTravail>): Promise<boolean> {
    const current = this.get<PermisTravail>('permis_travail') || [];
    const existing = current.find(d => d.id === id);
    if (!existing) return false;
    if (existing.statut === 'CLOTURE' || existing.statut === 'ANNULE') return false;

    const toS = (v: any) => v === undefined || v === null ? '' : v === true ? 'Oui' : v === false ? 'Non'
      : v === 'OUI' ? 'Oui' : v === 'NON' ? 'Non' : v === 'SANS_OBJET' ? 'Sans objet' : String(v);
    const changes: PermisEditLog['changes'] = [];
    const labels = DB.PERMIS_FIELD_LABELS;
    for (const key of Object.keys(labels)) {
      if (!(key in updates)) continue;
      const oldS = toS((existing as any)[key]);
      const newS = toS((updates as any)[key]);
      if (oldS !== newS) changes.push({ field: labels[key], oldVal: oldS, newVal: newS });
    }
    if (updates.conditionsVerifiees) {
      for (const k of Object.keys(DB.PERMIS_CONDITION_LABELS)) {
        const oldS = toS((existing.conditionsVerifiees as any)?.[k]);
        const newS = toS((updates.conditionsVerifiees as any)[k]);
        if (oldS !== newS) changes.push({ field: DB.PERMIS_CONDITION_LABELS[k], oldVal: oldS, newVal: newS });
      }
    }

    // Fusion complète : une clé vide (undefined) est retirée du document, y compris côté serveur
    const merged = { ...existing, ...updates, synced: false } as PermisTravail;
    (Object.keys(merged) as (keyof PermisTravail)[]).forEach(k => { if (merged[k] === undefined) delete merged[k]; });
    this.save('permis_travail', current.map(d => d.id === id ? merged : d));
    let logP: Promise<void> = Promise.resolve();
    if (changes.length > 0) {
      const u = this.getCurrentUser();
      logP = this.addPermisEditLog({
        permisId: id, site: merged.site, libelle: merged.chantier,
        modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '', changes,
      });
    }
    await Promise.all([this.pushPermisLatest(id), logP]);
    return true;
  }

  async deletePermisTravail(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer permis_travail/${id}`);
      return false;
    }
    try {
      const existing = (this.get<PermisTravail>('permis_travail') || []).find(d => d.id === id);
      await deleteDoc(doc(firestore, 'permis_travail', id));
      const current = this.get<PermisTravail>('permis_travail') || [];
      this.save('permis_travail', current.filter(d => d.id !== id));
      if (existing) {
        const u = this.getCurrentUser();
        await this.addPermisEditLog({
          permisId: id, site: existing.site, libelle: existing.chantier,
          modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '',
          changes: [{ field: 'Suppression', oldVal: existing.chantier, newVal: '' }],
        });
      }
      return true;
    } catch (e) {
      console.warn(`Échec de suppression Firestore pour permis_travail/${id}:`, e);
      return false;
    }
  }

  // Évaluations de conformité légale (ISO 45001:2018 Clauses 6.1.3 & 9.1.2)
  getLoiEvaluations(site?: Site | 'TOUS'): LoiEvaluation[] {
    const all = this.get<LoiEvaluation>('lois_evaluations') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(e => e.site === site);
  }

  private static readonly LOI_FIELD_LABELS: Record<string, string> = {
    applicable: 'Applicabilité', dateDetermination: 'Date de détermination', statutConformite: 'Statut de conformité',
    dateEvaluation: 'Date d\'évaluation', preuve: 'Preuve / justification', planActionId: 'Plan d\'action (CAPA)',
    evaluePar: 'Évalué par', intitule: 'Intitulé', description: 'Description', source: 'Source',
    documentSource: 'Document d\'origine', theme: 'Thème', responsable: 'Responsable', seuilEnvId: 'Seuil environnemental lié',
    justification: 'Justification', dateDeclaration: 'Date de déclaration', declarePar: 'Déclarée par', site: 'Périmètre',
  };

  getLoiEditLogs(refId?: string): LoiEditLog[] {
    const all = this.get<LoiEditLog>('loi_edit_logs') || [];
    const list = refId ? all.filter(l => l.refId === refId) : all;
    return [...list].sort((a, b) => (b.modifiedAt || '').localeCompare(a.modifiedAt || ''));
  }

  /** Journal en ajout seul : local immédiat, serveur en arrière-plan. */
  async addLoiEditLog(log: Omit<LoiEditLog, 'id' | 'synced'>) {
    const entry: LoiEditLog = { ...log, id: crypto.randomUUID(), synced: false };
    this.save('loi_edit_logs', [entry, ...(this.get<LoiEditLog>('loi_edit_logs') || [])]);
    try {
      const ok = await this.pushToFirebase('loi_edit_logs', entry);
      if (ok) {
        this.save('loi_edit_logs', (this.get<LoiEditLog>('loi_edit_logs') || []).map(l => l.id === entry.id ? { ...l, synced: true } : l));
      }
    } catch (e) {
      console.warn('Échec de synchronisation du journal légal, conservé localement', e);
    }
  }

  private diffLoi(oldObj: any, newObj: any): { field: string; oldVal: string | number; newVal: string | number }[] {
    const out: { field: string; oldVal: string | number; newVal: string | number }[] = [];
    for (const k of Object.keys(DB.LOI_FIELD_LABELS)) {
      const o = oldObj?.[k] ?? '';
      const n = newObj?.[k] ?? '';
      if (String(o) !== String(n)) out.push({ field: DB.LOI_FIELD_LABELS[k], oldVal: o, newVal: n });
    }
    return out;
  }

  getParametreEditLogs(refTypes?: string[]): ParametreEditLog[] {
    const all = this.get<ParametreEditLog>('parametres_edit_logs') || [];
    const list = refTypes ? all.filter(l => refTypes.includes(l.refType)) : all;
    return [...list].sort((a, b) => (b.modifiedAt || '').localeCompare(a.modifiedAt || ''));
  }

  /** Journal des paramètres en ajout seul : local immédiat, serveur en arrière-plan. */
  async addParametreEditLog(log: Omit<ParametreEditLog, 'id' | 'synced' | 'modifiedAt' | 'modifiedBy'>) {
    const u = this.getCurrentUser();
    const entry: ParametreEditLog = { ...log, id: crypto.randomUUID(), modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '', synced: false };
    this.save('parametres_edit_logs', [entry, ...(this.get<ParametreEditLog>('parametres_edit_logs') || [])]);
    try {
      const ok = await this.pushToFirebase('parametres_edit_logs', entry);
      if (ok) {
        this.save('parametres_edit_logs', (this.get<ParametreEditLog>('parametres_edit_logs') || []).map(l => l.id === entry.id ? { ...l, synced: true } : l));
      }
    } catch (e) {
      console.warn('Échec de synchronisation du journal des paramètres, conservé localement', e);
    }
  }

  private async pushLoiEvaluationLatest(id: string) {
    const latest = (this.get<LoiEvaluation>('lois_evaluations') || []).find(d => d.id === id);
    if (!latest) return;
    try {
      const ok = await this.pushToFirebase('lois_evaluations', latest);
      if (ok) this.save('lois_evaluations', (this.get<LoiEvaluation>('lois_evaluations') || []).map(d => d.id === id ? { ...d, synced: true } : d));
    } catch (e) {
      console.warn(`Échec de synchronisation lois_evaluations/${id}, conservé localement`, e);
    }
  }

  private async pushExigenceLatest(id: string) {
    const latest = (this.get<ExigenceConformite>('exigences_conformite') || []).find(d => d.id === id);
    if (!latest) return;
    try {
      const ok = await this.pushToFirebase('exigences_conformite', latest);
      if (ok) this.save('exigences_conformite', (this.get<ExigenceConformite>('exigences_conformite') || []).map(d => d.id === id ? { ...d, synced: true } : d));
    } catch (e) {
      console.warn(`Échec de synchronisation exigences_conformite/${id}, conservé localement`, e);
    }
  }

  async saveLoiEvaluation(data: Omit<LoiEvaluation, 'id' | 'synced'> & { id?: string }, libelle?: string): Promise<LoiEvaluation> {
    const current = this.get<LoiEvaluation>('lois_evaluations') || [];
    const existingIndex = current.findIndex(e => (data.id && e.id === data.id) || (e.site === data.site && e.lawId === data.lawId));
    const previous = existingIndex >= 0 ? current[existingIndex] : undefined;
    const id = previous?.id || data.id || `eval-${data.site}-${data.lawId}`;

    // Document complet fusionné ; les champs optionnels vidés disparaissent réellement (setDoc remplace le document)
    const merged: any = { ...(previous || {}), ...data, id, synced: false };
    Object.keys(merged).forEach(k => { if (merged[k] === undefined) delete merged[k]; });
    const evaluation = merged as LoiEvaluation;

    const updated = [...current];
    if (existingIndex >= 0) updated[existingIndex] = evaluation; else updated.unshift(evaluation);
    this.save('lois_evaluations', updated);
    await this.pushLoiEvaluationLatest(id);

    const changes = this.diffLoi(previous, evaluation);
    if (changes.length > 0) {
      const u = this.getCurrentUser();
      await this.addLoiEditLog({
        refType: 'LOI', refId: id, site: evaluation.site, libelle: libelle || evaluation.lawId,
        modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '',
        changes: previous ? changes : [{ field: 'Première évaluation', oldVal: '', newVal: libelle || evaluation.lawId }, ...changes],
      });
    }
    return evaluation;
  }

  // Exercices d'urgence (ISO 45001:2018 Clause 8.2)
  getExercicesUrgence(site?: Site | 'TOUS'): ExerciceUrgence[] {
    const all = this.get<ExerciceUrgence>('exercices_urgence') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(e => e.site === site);
  }

  async addExerciceUrgence(data: ExerciceUrgence): Promise<void> {
    const current = this.get<ExerciceUrgence>('exercices_urgence') || [];
    const item: ExerciceUrgence = { ...data, synced: false };
    const updated = [item, ...current];
    this.save('exercices_urgence', updated);

    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        await setDoc(doc(firestore, 'exercices_urgence', item.id), this.clean(item));
        const syncedUpdated = this.get<ExerciceUrgence>('exercices_urgence').map(e => e.id === item.id ? { ...e, synced: true } : e);
        this.save('exercices_urgence', syncedUpdated);
      } catch (err) {
        console.error("Erreur sync exercice urgence:", err);
      }
    }
  }

  async updateExerciceUrgence(id: string, updates: Partial<ExerciceUrgence>): Promise<void> {
    const current = this.get<ExerciceUrgence>('exercices_urgence') || [];
    const updated = current.map(e => e.id === id ? { ...e, ...updates, synced: false } : e);
    this.save('exercices_urgence', updated);

    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        const item = updated.find(e => e.id === id);
        if (item) {
          const cleanItem = this.clean(item);
          await setDoc(doc(firestore, 'exercices_urgence', id), cleanItem);
          const syncedUpdated = this.get<ExerciceUrgence>('exercices_urgence').map(e => e.id === id ? { ...e, synced: true } : e);
          this.save('exercices_urgence', syncedUpdated);
        }
      } catch (err) {
        console.warn("Erreur update sync exercice urgence:", err);
      }
    }
  }

  async deleteExerciceUrgence(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer exercices_urgence/${id}`);
      return false;
    }
    try {
      await deleteDoc(doc(firestore, 'exercices_urgence', id));
      const current = this.get<ExerciceUrgence>('exercices_urgence') || [];
      const updated = current.filter(e => e.id !== id);
      this.save('exercices_urgence', updated);
      return true;
    } catch (err) {
      console.warn("Erreur delete sync exercice urgence:", err);
      return false;
    }
  }

  // Coordinations site (ISO 45001:2018 Clause 8.1.1)
  getCoordinationsSite(site?: Site | 'TOUS'): CoordinationSite[] {
    const all = this.get<CoordinationSite>('coordinations_site') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(c => c.site === site);
  }

  async addCoordinationSite(data: CoordinationSite): Promise<void> {
    const current = this.get<CoordinationSite>('coordinations_site') || [];
    const item: CoordinationSite = { ...data, synced: false };
    const updated = [item, ...current];
    this.save('coordinations_site', updated);

    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        const cleanItem = this.clean(item);
        await setDoc(doc(firestore, 'coordinations_site', item.id), cleanItem);
        const syncedUpdated = this.get<CoordinationSite>('coordinations_site').map(c => c.id === item.id ? { ...c, synced: true } : c);
        this.save('coordinations_site', syncedUpdated);
      } catch (err) {
        console.warn("Erreur sync coordination site:", err);
      }
    }
  }

  async deleteCoordinationSite(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer coordinations_site/${id}`);
      return false;
    }
    try {
      await deleteDoc(doc(firestore, 'coordinations_site', id));
      const current = this.get<CoordinationSite>('coordinations_site') || [];
      const updated = current.filter(c => c.id !== id);
      this.save('coordinations_site', updated);
      return true;
    } catch (err) {
      console.error("Erreur delete sync coordination site:", err);
      return false;
    }
  }

  // Communications Externes (ISO 14001:2026 Clause 7.4)
  getCommunicationsExternes(site?: Site | 'TOUS'): CommunicationExterne[] {
    const all = this.get<CommunicationExterne>('communications_externes') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(c => c.site === site || (c.site as any) === 'TOUS');
  }

  async addCommunicationExterne(data: CommunicationExterne): Promise<void> {
    const current = this.get<CommunicationExterne>('communications_externes') || [];
    const newDoc: CommunicationExterne = {
      ...data,
      id: data.id || crypto.randomUUID(),
      synced: false,
      createdAt: data.createdAt || new Date().toISOString()
    };
    this.save('communications_externes', [newDoc, ...current]);
    const success = await this.pushToFirebase('communications_externes', newDoc);
    if (success) {
      const updated = this.get<CommunicationExterne>('communications_externes').map(d => d.id === newDoc.id ? { ...d, synced: true } : d);
      this.save('communications_externes', updated);
    }
  }

  async deleteCommunicationExterne(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer communications_externes/${id}`);
      return false;
    }
    try {
      await deleteDoc(doc(firestore, 'communications_externes', id));
      const current = this.get<CommunicationExterne>('communications_externes') || [];
      this.save('communications_externes', current.filter(c => c.id !== id));
      return true;
    } catch (err) {
      console.error("Erreur delete sync communications_externes:", err);
      return false;
    }
  }

  // ==========================================
  // DEMANDES DE SUPPRESSION (Validation Super Admin)
  // ==========================================

  getDemandesSuppression(site?: Site | 'TOUS'): DemandeSuppression[] {
    const all = this.get<DemandeSuppression>('demandes_suppression') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(d => d.site === site || (d.site as string) === 'TOUS');
  }

  async createDemandeSuppression(data: Omit<DemandeSuppression, 'id' | 'synced'> & { id?: string }): Promise<DemandeSuppression> {
    const current = this.get<DemandeSuppression>('demandes_suppression') || [];
    const id = data.id || `demande-del-${Date.now()}`;
    const newDoc: DemandeSuppression = {
      ...data,
      id,
      statut: 'EN_ATTENTE',
      dateDemande: data.dateDemande || new Date().toISOString(),
      synced: false
    };
    this.save('demandes_suppression', [newDoc, ...current]);
    const success = await this.pushToFirebase('demandes_suppression', newDoc);
    if (success) {
      const updated = this.get<DemandeSuppression>('demandes_suppression').map(d => d.id === newDoc.id ? { ...d, synced: true } : d);
      this.save('demandes_suppression', updated);
    }
    return newDoc;
  }

  async validerDemandeSuppression(id: string, decideParNom: string): Promise<void> {
    if (!canValidate(this.getCurrentUser())) throw new Error("Validation réservée au Superadmin et à la Direction.");
    this.writeBypass++;
    try {
      await this.validerDemandeSuppressionInterne(id, decideParNom);
    } finally {
      this.writeBypass--;
    }
  }

  private async validerDemandeSuppressionInterne(id: string, decideParNom: string): Promise<void> {
    const current = this.get<DemandeSuppression>('demandes_suppression') || [];
    const demande = current.find(d => d.id === id);
    if (!demande) return;

    // 1. Exécuter la suppression réelle selon la collection cible
    let success = false;
    try {
      switch (demande.collection) {
        case 'fournisseurs':
          success = await this.deleteFournisseur(demande.recordId);
          break;
        case 'registre_risques':
          success = await this.deleteRisqueRegistre(demande.recordId);
          break;
        case 'objectifs_cibles':
          success = await this.deleteObjectifCible(demande.recordId);
          break;
        case 'changements_sme':
          success = await this.deleteChangementSme(demande.recordId);
          break;
        case 'documents_iso':
          success = await this.deleteDocumentIso(demande.recordId);
          break;
        case 'revues_direction':
          success = await this.deleteRevueDirection(demande.recordId);
          break;
        case 'evenements':
          success = await this.deleteEvenement(demande.recordId);
          break;
        case 'sensibilisations':
          success = await this.deleteSensibilisation(demande.recordId);
          break;
        case 'exercices_urgence':
          success = await this.deleteExerciceUrgence(demande.recordId);
          break;
        case 'coordinations_site':
          success = await this.deleteCoordinationSite(demande.recordId);
          break;
        case 'communications_externes':
          success = await this.deleteCommunicationExterne(demande.recordId);
          break;
        case 'travailleurs':
          success = await this.removeTravailleur(demande.recordId);
          break;
        case 'anomalies':
          success = await this.deleteAnomaly(demande.recordId);
          break;
        case 'permis_travail':
          success = await this.deletePermisTravail(demande.recordId);
          break;
        case 'seuils_env':
          success = await this.deleteSeuilEnv(demande.recordId);
          break;
        case 'stats_heures':
          success = await this.deleteStatsHeure(demande.recordId);
          break;
        case 'dialogues':
          success = await this.deleteDialogue(demande.recordId);
          break;
        case 'contexte_environnemental':
          success = await this.deleteContexteEnvironnemental(demande.recordId);
          break;
        default:
          console.warn(`Collection non gérée pour suppression: ${demande.collection}`);
          success = false;
      }
    } catch (e) {
      console.warn(`Erreur lors de la suppression réelle pour demande ${id}:`, e);
      success = false;
    }

    if (!success) {
      throw new Error("La suppression n'a pas pu être exécutée (connexion ou droits). La demande reste en attente.");
    }

    // 2. Mettre à jour la demande en ACCEPTEE
    const updates: Partial<DemandeSuppression> = {
      statut: 'ACCEPTEE',
      decideParNom,
      dateDecision: new Date().toISOString()
    };
    const updated = current.map(d => d.id === id ? { ...d, ...updates } : d);
    this.save('demandes_suppression', updated);

    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        await updateDoc(doc(firestore, 'demandes_suppression', id), this.clean(updates));
        const syncedUpdated = this.get<DemandeSuppression>('demandes_suppression').map(d => d.id === id ? { ...d, synced: true } : d);
        this.save('demandes_suppression', syncedUpdated);
      } catch (e) {
        console.warn(`Échec mise à jour demande suppression Firestore ${id}:`, e);
      }
    }
  }

  async refuserDemandeSuppression(id: string, decideParNom: string, motifRefus?: string): Promise<void> {
    if (!canValidate(this.getCurrentUser())) throw new Error("Validation réservée au Superadmin et à la Direction.");
    const trimmed = (motifRefus || '').trim();
    if (trimmed.length < 10) {
      throw new Error("Le motif du refus doit comporter au moins 10 caractères.");
    }

    const current = this.get<DemandeSuppression>('demandes_suppression') || [];
    const demande = current.find(d => d.id === id);
    if (!demande) return;

    const updates: Partial<DemandeSuppression> = {
      statut: 'REFUSEE',
      decideParNom,
      dateDecision: new Date().toISOString(),
      motifRefus: trimmed
    };
    const updated = current.map(d => d.id === id ? { ...d, ...updates } : d);
    this.save('demandes_suppression', updated);

    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        await updateDoc(doc(firestore, 'demandes_suppression', id), this.clean(updates));
        const syncedUpdated = this.get<DemandeSuppression>('demandes_suppression').map(d => d.id === id ? { ...d, synced: true } : d);
        this.save('demandes_suppression', syncedUpdated);
      } catch (e) {
        console.warn(`Échec refus demande suppression Firestore ${id}:`, e);
      }
    }
  }

  // Exigences de conformité du donneur d'ordre, du site et volontaires (ISO 14001:2026 §6.1.3 & §9.1.2)
  getExigencesConformite(site?: Site | 'TOUS'): ExigenceConformite[] {
    const all = this.get<ExigenceConformite>('exigences_conformite') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(e => e.site === site || e.site === 'TOUS');
  }

  async saveExigenceConformite(data: Omit<ExigenceConformite, 'id' | 'synced'> & { id?: string }): Promise<ExigenceConformite> {
    const current = this.get<ExigenceConformite>('exigences_conformite') || [];
    const id = data.id || (data.kind === 'DECLARATION_AUCUNE' ? `decl-${data.site}` : crypto.randomUUID());
    const previous = current.find(e => e.id === id);

    let updated = [...current];
    const deactivatedIds: string[] = [];

    // Une nouvelle EXIGENCE active remplace toute DECLARATION_AUCUNE active du même périmètre
    if (data.kind === 'EXIGENCE' && data.actif !== false) {
      updated = updated.map(e => {
        if (e.kind === 'DECLARATION_AUCUNE' && e.actif !== false && (data.site === 'TOUS' || e.site === 'TOUS' || e.site === data.site)) {
          deactivatedIds.push(e.id);
          return { ...e, actif: false, synced: false };
        }
        return e;
      });
    }

    const merged: any = { ...(previous || {}), ...data, id, synced: false };
    Object.keys(merged).forEach(k => { if (merged[k] === undefined) delete merged[k]; });
    if (!merged.createdAt && !previous) merged.createdAt = new Date().toISOString();
    const item = merged as ExigenceConformite;

    const targetIdx = updated.findIndex(e => e.id === id);
    if (targetIdx >= 0) updated[targetIdx] = item; else updated = [item, ...updated];
    this.save('exigences_conformite', updated);

    await this.pushExigenceLatest(id);
    for (const did of deactivatedIds) await this.pushExigenceLatest(did);

    const changes = this.diffLoi(previous, item);
    if (changes.length > 0) {
      const u = this.getCurrentUser();
      const isDecl = item.kind === 'DECLARATION_AUCUNE';
      await this.addLoiEditLog({
        refType: isDecl ? 'DECLARATION' : 'EXIGENCE', refId: id, site: item.site,
        libelle: isDecl ? 'Déclaration « aucune exigence »' : (item.intitule || ''),
        modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '',
        changes: previous ? changes : [{ field: 'Création', oldVal: '', newVal: isDecl ? 'Déclaration « aucune exigence »' : (item.intitule || '') }],
      });
    }
    return item;
  }

  async retirerExigenceConformite(id: string): Promise<boolean> {
    const current = this.get<ExigenceConformite>('exigences_conformite') || [];
    const item = current.find(e => e.id === id);
    if (!item) return false;

    this.save('exigences_conformite', current.map(e => e.id === id ? { ...e, actif: false, synced: false } : e));
    await this.pushExigenceLatest(id);

    const u = this.getCurrentUser();
    await this.addLoiEditLog({
      refType: item.kind === 'DECLARATION_AUCUNE' ? 'DECLARATION' : 'EXIGENCE', refId: id, site: item.site,
      libelle: item.kind === 'DECLARATION_AUCUNE' ? 'Déclaration « aucune exigence »' : (item.intitule || ''),
      modifiedAt: new Date().toISOString(), modifiedBy: u?.name || '',
      changes: [{ field: 'Retrait (archivage)', oldVal: 'Active', newVal: 'Retirée' }],
    });
    return true;
  }

  // Contexte, périmètre et politique environnementale (ISO 14001:2026 §4.1, §4.3, §5.2)
  getContexteEnvironnemental(site: Site): ContexteEnvironnemental | undefined {
    const all = this.get<ContexteEnvironnemental>('contexte_environnemental') || [];
    return all.find(c => c.site === site || c.id === `ctx-${site}`);
  }

  async saveContexteEnvironnemental(data: Omit<ContexteEnvironnemental, 'id' | 'synced'> & { id?: string }): Promise<ContexteEnvironnemental> {
    const current = this.get<ContexteEnvironnemental>('contexte_environnemental') || [];
    const id = `ctx-${data.site}`;

    const item: ContexteEnvironnemental = {
      ...data,
      id,
      site: data.site,
      updatedAt: new Date().toISOString(),
      synced: false
    };

    const targetIdx = current.findIndex(c => c.id === id);
    let updated: ContexteEnvironnemental[];
    if (targetIdx >= 0) {
      updated = [...current];
      updated[targetIdx] = { ...updated[targetIdx], ...item };
    } else {
      updated = [item, ...current];
    }

    this.save('contexte_environnemental', updated);

    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        await setDoc(doc(firestore, 'contexte_environnemental', id), this.clean(item));
        const syncedUpdated = (this.get<ContexteEnvironnemental>('contexte_environnemental') || []).map(c => c.id === id ? { ...c, synced: true } : c);
        this.save('contexte_environnemental', syncedUpdated);
      } catch (err) {
        console.error("Erreur sync contexte environnemental:", err);
      }
    }
    return item;
  }

  async deleteContexteEnvironnemental(id: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn(`[db] Appareil hors ligne : impossible de supprimer contexte_environnemental/${id}`);
      return false;
    }
    try {
      await deleteDoc(doc(firestore, 'contexte_environnemental', id));
      const current = this.get<ContexteEnvironnemental>('contexte_environnemental') || [];
      this.save('contexte_environnemental', current.filter(c => c.id !== id));
      return true;
    } catch (e) {
      console.warn(`Échec suppression Firestore contexte_environnemental/${id}:`, e);
      return false;
    }
  }
}


export interface SecurityThreat {
  id: string;
  timestamp: string;
  userId: string;
  userEmail: string;
  userRole: string;
  userSite: string;
  deviceInfo: string;
  threatType: string;
  field: string;
  rawValue: string;
  sanitizedValue: string;
  blocked: boolean;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
}

export interface BannedUser {
  id: string;
  uid?: string;
  email: string;
  reason: string;
  bannedAt: string;
  bannedBy: string;
  permanent: boolean;
}

/**
 * Verrou central « Direction = lecture seule » : toute écriture de données est refusée
 * pour la Direction, sauf pendant une validation autorisée (writeBypass > 0).
 */
const WRITE_METHODS = [
  'addAnomaly','updateAnomaly','deleteAnomaly','updateHierarchyCategory',
  'addTravailleur','updateTravailleur','addWorkerPointage','removeTravailleur',
  'addVehicleCheck','removeVehicleCheck','addEmergencyAlert','upsertEmergencyAlert',
  'addEnvMonitoring','addSeuilEnv','updateSeuilEnv','deleteSeuilEnv',
  'addSensibilisation','updateSensibilisation','deleteSensibilisation','addDialogueEditLog',
  'addEvenement','updateEvenement','deleteEvenement',
  'addAvertissement','notifierAvertissement','enregistrerSignatureAvertissement','annulerAvertissement',
  'addAudit','updateAudit','deleteAudit','restoreAudit','applyAuditPointages','ensureAuditCapa','addAuditEditLog',
  'savePlannedDays','saveSiteConfig','addPlanAction','updatePlanAction','saveStatsHeure','deleteStatsHeure',
  'saveSatisfactionClient','saveAttachementMensuel','saveEquipementEtalonnage','updateDialogue','deleteDialogue',
  'addDocumentIso','updateDocumentIso','deleteDocumentIso',
  'deleteRevueDirection', // create/update : autorisés à la Direction (revue de direction, ISO 45001 §9.3)
  'addRisqueEditLog','createRisqueRegistre','updateRisqueRegistre','deleteRisqueRegistre',
  'addObjectifEditLog','createObjectifCible','updateObjectifCible','deleteObjectifCible',
  'addChangementEditLog','createChangementSme','updateChangementSme','deleteChangementSme',
  'addFournisseurEditLog','createFournisseur','updateFournisseur','deleteFournisseur',
  'addPermisEditLog','createPermisTravail','updatePermisTravail','deletePermisTravail',
  'addLoiEditLog','addParametreEditLog','saveLoiEvaluation',
  'addExerciceUrgence','updateExerciceUrgence','deleteExerciceUrgence',
  'addCoordinationSite','deleteCoordinationSite','addCommunicationExterne','deleteCommunicationExterne',
  'createDemandeSuppression','saveExigenceConformite','retirerExigenceConformite',
  'saveContexteEnvironnemental','deleteContexteEnvironnemental',
];
WRITE_METHODS.forEach((name) => {
  const original = (DB.prototype as any)[name];
  if (typeof original !== 'function') {
    throw new Error(`Verrou lecture seule : méthode introuvable « ${name} »`);
  }
  const isAsync = original.constructor && original.constructor.name === 'AsyncFunction';
  (DB.prototype as any)[name] = function (this: DB, ...args: any[]) {
    if (this.writeBypass === 0 && !canWriteData(this.getCurrentUser())) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('excellence:readonly', { detail: READ_ONLY_MESSAGE }));
      }
      const err = new Error(READ_ONLY_MESSAGE);
      if (isAsync) return Promise.reject(err);
      throw err;
    }
    return original.apply(this, args);
  };
});

export const db = new DB();
