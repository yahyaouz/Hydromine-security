import { Site, Sensibilisation, DialogueSecurite, DialogueEditLog, Evenement, EvenementLog, Avertissement, StatsHeures, Travailleur, Audit, PlanAction, Anomaly, UserProfile, Take5, VehicleCheck, EmergencyAlert, EnvMonitoring, LockedMonth, ChecklistItemConfig, SiteConfig, PlannedDay, HierarchyCategory, PendingRequest, MessageOfficiel, MessageReponse, IsoNorme, IsoScoreStatus, IsoClauseScore, IsoScoreResult, DocumentIso, RevueDirection, RisqueRegistre, ObjectifCible, ChangementSME, Fournisseur, PermisTravail, NiveauProbabilite, NiveauGravite, SatisfactionClientDonneurOrdre, EquipementCritiqueEtalonnage } from '../types';
import { ISO_CLAUSES_MAP, IsoClause, getIsoScoreStatus } from '../constants/isoMapping';
import { DOCUMENTS_OBLIGATOIRES, DocumentTemplate } from '../constants/documentsObligatoires';
import { LAWS_DATA } from '../constants/laws';
import { db as firestore, auth } from './firebase';
import { collection, doc, setDoc, getDocs, onSnapshot, updateDoc, deleteDoc, getDoc, query, where } from 'firebase/firestore';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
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

  async loginWithEmail(email: string, password: string) {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (result.user) {
        console.log("Connexion Email réussie");
        await this.syncAndOnboardUser(result.user, email.split('@')[0]);
        await this.logAuditEvent('CONNEXION_EMAIL', email);
      }
    } catch (e) {
      console.error("Login with email failed:", e);
      throw e;
    }
  }

  async registerWithEmail(email: string, password: string, name: string, site: Site) {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      if (result.user) {
        console.log("Inscription Email réussie");
        await this.syncAndOnboardUser(result.user, name, site);
        await this.logAuditEvent('INSCRIPTION_EMAIL', email);
      }
    } catch (e) {
      console.error("Registration failed:", e);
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
        role: (accountData.role === 'SUPER_ADMIN' || accountData.role === 'ADMIN') ? 'ADMIN_HSE' : 'INSPECTEUR',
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
      await setDoc(doc(firestore, 'auditLogs', auditLog.id), auditLog);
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
    const isTous = userSite === 'TOUS' || userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';

    console.log(`=== DIAGNOSTIC === setupRealtimeSync - Site utilisateur local: "${userSite}", Rôle: "${userRole}", Accès global (TOUS): ${isTous}`);

    const collections = [
      'anomalies', 'sensibilisations', 'evenements', 'stats_heures', 
      'plan_actions', 'audits', 'avertissements', 'travailleurs', 
      'vehicle_checks', 'locked_months', 'emergency_alerts', 'env_monitoring',
      'audit_schedules', 'dialogues', 'iso_scores', 'documents_iso', 'revues_direction', 'registre_risques', 'objectifs_cibles', 'changements_sme', 'satisfaction_clients', 'equipements_etalonnage', 'fournisseurs', 'permis_travail'
    ];

    if (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN') {
      collections.push('accounts');
    }

    const siteFilteredCollections = [
      'anomalies', 'sensibilisations', 'evenements', 'stats_heures', 
      'plan_actions', 'audits', 'avertissements', 'travailleurs', 
      'vehicle_checks', 'env_monitoring', 'documents_iso', 'revues_direction', 'registre_risques', 'objectifs_cibles', 'changements_sme', 'satisfaction_clients', 'equipements_etalonnage', 'fournisseurs', 'permis_travail',
      'dialogues', 'iso_scores'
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
  }

  private notify() {
    setTimeout(() => {
      this.listeners.forEach(cb => {
        try {
          cb();
        } catch (e) {
          console.error("Error in mock DB change listener callback:", e);
        }
      });
    }, 0);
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
      this.save('emergency_alerts', [
        { id: '1', site: 'SMI', message: 'Alerte : Maintenance préventive Galerie Nord en cours. Port du masque FFP3 obligatoire.', date: new Date().toISOString(), emetteur: 'Yahya O.', niveau: 'INFO' }
      ]);
    }

    if (!localStorage.getItem(this.prefix + 'travailleurs')) {
      const initialTravailleurs = [
        { 
          id: 'w1', 
          nom: 'OUZRRIROU', 
          prenom: 'Yahya', 
          poste: 'Directeur HSE', 
          site: 'SMI', 
          secteur: 'IMITER EST', 
          matricule: 'HM-001', 
          actif: true, 
          points: 5, 
          pointsExplanations: [
            { date: '2026-06-01T08:30:00Z', point: 1, rating: 'Excellent', explanation: 'Excellent accompagnement des auditeurs et propreté exemplaire de la zone.', auditeur: 'HSE Audit' },
            { date: '2026-06-03T09:00:00Z', point: 1, rating: 'Excellent', explanation: 'Contribution exceptionnelle aux nouveaux raccordements d\'aérage.', auditeur: 'Ahmed E.' }
          ],
          habilitations: [{ type: 'ÉLECTRIQUE', dateObtention: '2023-01-01', dateExpiration: '2025-01-01' }], 
          epis: [{ type: 'Casque', dotationDate: '2023-01-01', etat: 'BON' }] 
        },
        { 
          id: 'w2', 
          nom: 'EL AMRANI', 
          prenom: 'Ahmed', 
          poste: 'Opérateur Jumbo', 
          site: 'OUMEJRANE', 
          secteur: 'GALERIE SUD', 
          matricule: 'HM-002', 
          actif: true, 
          points: 2, 
          pointsExplanations: [
            { date: '2026-06-02T14:15:00Z', point: 1, rating: 'Excellent', explanation: 'Purge soignée et systématique de son front d\'abattage.', auditeur: 'Yahya O.' }
          ]
        },
        { 
          id: 'w3', 
          nom: 'BENALI', 
          prenom: 'Sara', 
          poste: 'Ingénieur Mines', 
          site: 'KOUDIA', 
          secteur: 'NIVEAU 300', 
          matricule: 'HM-003', 
          actif: true, 
          points: 1, 
          pointsExplanations: [] 
        },
        { 
          id: 'w4', 
          nom: 'OUZRIROU', 
          prenom: 'YAHYA', 
          poste: 'Boutefeu', 
          site: 'SMI', 
          secteur: 'IMITER EST', 
          matricule: 'HM-004', 
          actif: true, 
          points: 3, 
          pointsExplanations: [
            { date: '2026-06-04T11:00:00Z', point: 1, rating: 'Excellent', explanation: 'Arrosage consciencieux du tas de produits abattus avant chargement.', auditeur: 'Yahya O.' }
          ] 
        },
        { 
          id: 'w5', 
          nom: 'OUHADI', 
          prenom: 'Lahcen', 
          poste: 'Mineur', 
          site: 'SMI', 
          secteur: 'IMITER 1', 
          matricule: 'HM-005', 
          actif: true, 
          points: 2, 
          pointsExplanations: [] 
        },
        { 
          id: 'w6', 
          nom: 'IMAGHRI', 
          prenom: 'Rachid', 
          poste: 'Aide Mineur', 
          site: 'SMI', 
          secteur: 'IMITER 2', 
          matricule: 'HM-006', 
          actif: true, 
          points: -1, 
          pointsExplanations: [
            { date: '2026-06-03T10:00:00Z', point: -1, rating: 'Avertissement verbal', explanation: 'Arrosage du chantier insuffisant lors de la foration.', auditeur: 'Sara B.' }
          ] 
        },
        { 
          id: 'w7', 
          nom: 'SADOQ', 
          prenom: 'Karim', 
          poste: 'Boiseur', 
          site: 'SMI', 
          secteur: 'IMITER OUEST', 
          matricule: 'HM-007', 
          actif: true, 
          points: -2, 
          pointsExplanations: [
            { date: '2026-06-04T14:40:00Z', point: -2, rating: 'Avertissement écrit', explanation: 'Travail sous un toit non purgé sans EPI réglementaire.', auditeur: 'Yahya O.' }
          ] 
        }
      ];
      this.save('travailleurs', initialTravailleurs);
      // Try to seed firebase if empty
      initialTravailleurs.forEach(t => this.pushToFirebase('travailleurs', t));
    }

    const oldStats = localStorage.getItem(this.prefix + 'stats_heures');
    const hasOldInvalidValues = oldStats && (oldStats.includes('450000') || oldStats.includes('320000'));
    if (!oldStats || hasOldInvalidValues) {
      const currentMonth = new Date().toISOString().slice(0, 7);
      const initialStats: StatsHeures[] = [
        { id: 'SMI_Init', site: 'SMI', periode: currentMonth, heures: 21500, joursPerdus: 0 },
        { id: 'OUMEJRANE_Init', site: 'OUMEJRANE', periode: currentMonth, heures: 18000, joursPerdus: 0 },
        { id: 'OUANSIMI_Init', site: 'OUANSIMI', periode: currentMonth, heures: 12000, joursPerdus: 0 },
        { id: 'KOUDIA_Init', site: 'KOUDIA', periode: currentMonth, heures: 11000, joursPerdus: 0 },
        { id: 'BOU-AZZER_Init', site: 'BOU-AZZER', periode: currentMonth, heures: 15500, joursPerdus: 0 },
      ];
      this.save('stats_heures', initialStats);
    }

    let hasAudits = false;
    try {
      const rawAudits = localStorage.getItem(this.prefix + 'audits');
      if (rawAudits) {
        const parsedAudits = JSON.parse(rawAudits);
        hasAudits = Array.isArray(parsedAudits) && parsedAudits.length > 0;
      }
    } catch (e) {
      hasAudits = false;
    }

    if (!hasAudits) {
      const initialAudits = [
        {
          id: 'audit-smi-17juillet2025',
          site: 'SMI',
          date: '2025-07-17T08:00',
          auditeur: 'Ouzrirou Yahya',
          secteur: 'IMITER 1',
          chantier: '1328 AC',
          personnesRencontrees: 'Un mineur et son aide (Mr.Imaghri et Mr.Ouhdi)',
          objetVisite: 'Contrôle des terrains et sensibilisations',
          typeTravaux: 'Forage (relevage des bosses)',
          score: 83,
          synced: true,
          sections: [
            {
              title: 'Aérage & Environnement',
              items: [
                { label: 'Accès principal et cage', conforme: false, commentaire: "5 Fuites d'eau comprimée de la recette Puit I vers 1328 AC" },
                { label: 'Ventilateur (Chantier aéré)', conforme: true, commentaire: 'Chantier aéré' },
                { label: 'Vent-tube (Chantier aéré)', conforme: true, commentaire: 'Chantier aéré' },
                { label: 'Lutte contre la poussière (arrosage)', conforme: true, commentaire: "Galerie arrosée et bonne connaissance de mineur et son aide sur l'importance d'arrosage" }
              ]
            },
            {
              title: 'Génie Minier & Soutènement',
              items: [
                { label: 'Chute de blocs (Purge)', conforme: true, commentaire: 'Purge suffisante' },
                { label: 'Carré four (Boulonné)', conforme: false, commentaire: 'Boulonnage à planifier' }
              ]
            },
            {
              title: 'Matériels & Équipements de Sécurité',
              items: [
                { label: 'Équipements de protection individuelle (Lampes frontales, bottes, masques anti-poussières, gants, casques)', conforme: true, commentaire: 'Nouvelles lampes frontales ok, nouvelles bottes, masques, gants, casques ok sans fissures' },
                { label: 'Bec à purger', conforme: true, commentaire: 'En bon état' },
                { label: 'Pince à purger', conforme: true, commentaire: 'Bonne hauteur' },
                { label: 'État des flexibles', conforme: true, commentaire: 'Flexibles en bon état' },
                { label: 'Conduites en P.E.H.D', conforme: true, commentaire: 'En bon état' },
                { label: 'Manchons des conduites d\'air comprimés', conforme: true, commentaire: 'Tous les piquages et manchons protégés par des colliers métalliques' },
                { label: 'État de perforateur', conforme: true, commentaire: 'Bon fonctionnement' },
                { label: 'Porteanole et flexible antistatique', conforme: true, commentaire: 'En bon état, F-A : 4M' }
              ]
            },
            {
              title: 'Risques Généraux',
              items: [
                { label: 'Risques liés au glissement', conforme: true, commentaire: 'NON' },
                { label: 'Risques liés à l\'inondation', conforme: false, commentaire: "5 Fuites d'eau comprimée de la recette Puit I vers 1328 AC" },
                { label: 'Risques liés à l\'électrisation', conforme: true, commentaire: 'NON' }
              ]
            }
          ]
        }
      ];
      this.save('audits', initialAudits);
      initialAudits.forEach(a => this.pushToFirebase('audits', a));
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
            { id: 'smi-e2', category: 'Gestion des Déchets', label: 'Gestion des huiles et effluents usagés', conformeDefault: 'Récupération et traçabilité conformes', ecartDefault: 'Rejet non maîtrisé ou traçabilité absente' },
            { id: 'smi-e3', category: 'Aspects Environnementaux', label: 'Maîtrise des rejets liquides', conformeDefault: 'Rejets dans les limites réglementaires', ecartDefault: 'Dépassement de seuil ou absence de contrôle' },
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
            { id: 'oumj-q2', category: 'Maîtrise des Processus', label: 'Contrôle granulométrique et triage du minerai', conformeDefault: 'Calibrage conforme aux exigences usine', ecartDefault: 'Présence excessive de blocs hors gabarit ou stérile' },
            { id: 'oumj-q3', category: 'Maîtrise Documentaire', label: 'Fiches de suivi des engins et rapports de quart', conformeDefault: 'Rapports complétés et archivés', ecartDefault: 'Rapport de quart incomplet ou manquant' },
            { id: 'oumj-q4', category: 'Non-conformités', label: 'Gestion des réclamations usine de traitement', conformeDefault: 'Actions correctives déployées sous 48h', ecartDefault: 'Non-conformité récurrente sans traitement' },
            { id: 'oumj-q5', category: 'Équipements de Mesure', label: 'Vérification métrologique des bascules de pesage', conformeDefault: 'Pesage calibré, vignette à jour', ecartDefault: 'Incertitude de pesage non maîtrisée' }
          ],
          checklistEnvironnement: [
            { id: 'oumj-e1', category: 'Gestion des Déchets', label: 'Collecte sélective des filtres et huiles usées', conformeDefault: 'Bacs étanches identifiés et protégés', ecartDefault: 'Filtres usagés abandonnés au sol' },
            { id: 'oumj-e2', category: 'Aspects Environnementaux', label: 'Abattement des poussières sur pistes et convoyeurs', conformeDefault: 'Arrosage effectif et brumisateurs actifs', ecartDefault: 'Émission dense de poussières non maîtrisée' },
            { id: 'oumj-e3', category: 'Gestion de l\'Eau', label: 'Circuit de recyclage des eaux d\'exhaure', conformeDefault: 'Décantation opérationnelle, recirculation active', ecartDefault: 'Rejet direct d\'eau boueuse dans le milieu naturel' },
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
            { id: 'ouan-q1', category: 'Maîtrise des Processus', label: 'Contrôle de la teneur Cu/Au à l\'expédition', conformeDefault: 'Teneur dans l\'intervalle contractuel', ecartDefault: 'Teneur hors spécification contractuelle' },
            { id: 'ouan-q2', category: 'Maîtrise des Processus', label: 'Respect du plan de chargement et pesée des camions', conformeDefault: 'Charge utile respectée, bâche posée', ecartDefault: 'Surcharge ou bâchage non conforme' },
            { id: 'ouan-q3', category: 'Maîtrise Documentaire', label: 'Bordereaux de livraison et certificats d\'analyse', conformeDefault: 'Certificats conformes signés par le chimiste', ecartDefault: 'Expédition effectuée sans certificat d\'analyse' },
            { id: 'ouan-q4', category: 'Non-conformités', label: 'Suivi des actions correctives des audits clients', conformeDefault: 'Plan d\'action client tenu à 100%', ecartDefault: 'Retard sur les actions correctives client' },
            { id: 'ouan-q5', category: 'Équipements de Mesure', label: 'Étalonnage des spectromètres et balances laboratoire', conformeDefault: 'Certificats LPEE/ONSSA ou accrédités à jour', ecartDefault: 'Étalonnage appareil de mesure expiré' }
          ],
          checklistEnvironnement: [
            { id: 'ouan-e1', category: 'Gestion des Déchets', label: 'Confinement des boues de décantation', conformeDefault: 'Digue stable, lagunage étanche', ecartDefault: 'Débordement ou infiltration de boues' },
            { id: 'ouan-e2', category: 'Aspects Environnementaux', label: 'Gestion des poussières zone concassage', conformeDefault: 'Capotage efficace et pulvérisation active', ecartDefault: 'Fuite d\'air poussiéreux sans captage' },
            { id: 'ouan-e3', category: 'Gestion de l\'Eau', label: 'Analyse pH et métaux lourds des eaux de rejet', conformeDefault: 'pH neutre (6.5-8.5), métaux conformes', ecartDefault: 'Acidification anormale ou rejet non conforme' },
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
            { id: 'bou-q1', category: 'Maîtrise des Processus', label: 'Ségrégation stricte des minerais Cobalt/Nickel/Arsenic', conformeDefault: 'Silos et stocks séparés et identifiés', ecartDefault: 'Risque de contamination croisée des concentrés' },
            { id: 'bou-q2', category: 'Maîtrise des Processus', label: 'Prélèvement et scellage des contre-échantillons d\'arbitrage', conformeDefault: 'Contre-échantillons scellés et archivés', ecartDefault: 'Échantillon d\'arbitrage non conservé' },
            { id: 'bou-q3', category: 'Maîtrise Documentaire', label: 'Traçabilité des lots de concentré de Cobalt', conformeDefault: 'Numéro de lot unique avec fiche suiveuse', ecartDefault: 'Rupture de traçabilité sur lot expédié' },
            { id: 'bou-q4', category: 'Non-conformités', label: 'Analyse causale des écarts de teneur usine vs mine', conformeDefault: 'Bilan matière mensuel validé par la direction', ecartDefault: 'Écart de réconciliation minier inexpliqué' },
            { id: 'bou-q5', category: 'Équipements de Mesure', label: 'Contrôle des compteurs dosimétriques et analyseurs RX', conformeDefault: 'Étalonnages et vérifications périodiques à jour', ecartDefault: 'Analyseur RX sans certificat de vérification' }
          ],
          checklistEnvironnement: [
            { id: 'bou-e1', category: 'Gestion des Déchets', label: 'Stockage sécurisé des résidus arséniés', conformeDefault: 'Cellules de confinement étanches et inspectées', ecartDefault: 'Fissure ou anomalie sur cellule de stockage' },
            { id: 'bou-e2', category: 'Aspects Environnementaux', label: 'Surveillance piézométrique des eaux souterraines', conformeDefault: 'Prélèvements bimestriels réalisés', ecartDefault: 'Retard sur les prélèvements piézométriques' },
            { id: 'bou-e3', category: 'Gestion de l\'Eau', label: 'Neutralisation des eaux acides d\'exhaure', conformeDefault: 'Station de traitement active, réactifs dosés', ecartDefault: 'Arrêt de traitement ou surdosage' },
            { id: 'bou-e4', category: 'Conformité Réglementaire', label: 'Suivi de la réhabilitation des haldes à stériles', conformeDefault: 'Talutage et revégétalisation selon calendrier', ecartDefault: 'Érosion active ou absence de réhabilitation' },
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
      defaultCategories.forEach(c => this.pushToFirebase('hierarchy_categories', c));
    }

    if (!localStorage.getItem(this.prefix + 'changements_sme')) {
      const initialChangements: ChangementSME[] = [
        {
          id: 'chg-1',
          site: 'SMI',
          typeRisque: 'SECURITE',
          typeChangement: 'PLANIFIE',
          intitule: "Modernisation de la ventilation secondaire et télémétrie des gaz CO/NO2",
          motif: "Renforcement de l'aérage dans les chantiers d'approfondissement Imiter Est",
          natureChangement: 'EQUIPEMENT',
          consequencesPotentielles: "Perturbation temporaire du flux d'air lors du basculement des ventilateurs ; risque de surpression locale.",
          ressourcesNecessaires: "2 ventilateurs axiaux 45kW, 4 sondes télémétriques, équipe électriciens et mécaniciens mine.",
          responsabilitesRealloques: "Responsable Aérage Fond + Chef Secteur Imiter Est désignés référents de surveillance continue.",
          risquesOpportunitesLies: "Opportunité de réduction drastique de l'exposition aux fumées de tir ; risque de coupure électrique transitoire.",
          dateEvaluation: '2026-05-10',
          dateMiseEnOeuvre: '2026-06-01',
          statut: 'MIS_EN_OEUVRE',
          efficaciteVerifiee: true,
          responsable: 'Yahya O.',
          createdAt: new Date().toISOString(),
          synced: true
        },
        {
          id: 'chg-2',
          site: 'SMI',
          typeRisque: 'ENVIRONNEMENT',
          typeChangement: 'PLANIFIE',
          intitule: "Transition vers réactifs de flottation biodégradables (Norme ISO 14001:2026)",
          motif: "Suppression des réactifs persistants pour réduire l'écotoxicité des rejets de décantation",
          natureChangement: 'PROCEDE',
          consequencesPotentielles: "Ajustement du dosage chimique au laboratoire d'usine et impact potentiel transitoire sur le rendement métal.",
          ressourcesNecessaires: "Cuves de stockage inox, protocole d'étalonnage pompes doseuses, formation opérateurs traitement.",
          responsabilitesRealloques: "Ingénieur Procédés Usine et Responsable Environnement SMI.",
          risquesOpportunitesLies: "Conformité proactive ISO 14001:2026 et élimination du risque de contamination des nappes phréatiques.",
          dateEvaluation: '2026-05-15',
          dateMiseEnOeuvre: '2026-06-05',
          statut: 'MIS_EN_OEUVRE',
          efficaciteVerifiee: true,
          responsable: 'Sara B.',
          createdAt: new Date().toISOString(),
          synced: true
        },
        {
          id: 'chg-3',
          site: 'OUMEJRANE',
          typeRisque: 'SECURITE',
          typeChangement: 'PLANIFIE',
          intitule: "Mise en service d'un nouveau Jumbo électro-hydraulique à commande déportée",
          motif: "Éloignement de l'opérateur du front d'abattage lors de la foration pour éliminer le risque d'éboulement",
          natureChangement: 'EQUIPEMENT',
          consequencesPotentielles: "Besoin d'adaptation des gabarits de galeries et formation pointue des opérateurs.",
          ressourcesNecessaires: "Jumbo Sandvik bi-bras, kit radio-commande, 40h de formation constructeur.",
          responsabilitesRealloques: "Chef Atelier Matériel et Opérateurs Foration certifiés.",
          risquesOpportunitesLies: "Suppression du risque d'exposition directe sous toit non soutenu pendant la foration.",
          dateEvaluation: '2026-05-20',
          dateMiseEnOeuvre: '2026-06-15',
          statut: 'MIS_EN_OEUVRE',
          efficaciteVerifiee: true,
          responsable: 'Ahmed E.',
          createdAt: new Date().toISOString(),
          synced: true
        },
        {
          id: 'chg-4',
          site: 'KOUDIA',
          typeRisque: 'QUALITE',
          typeChangement: 'PLANIFIE',
          intitule: "Standardisation des procédures d'échantillonnage et analyse laboratoire minier",
          motif: "Réduction des écarts de teneur minerai entre estimations de fronts et expéditions concentré",
          natureChangement: 'PROCEDE',
          consequencesPotentielles: "Augmentation temporaire de la charge d'échantillonnage géologique.",
          ressourcesNecessaires: "Nouveau spectromètre XRF portable, fiches d'instructions de prélèvement étanches.",
          responsabilitesRealloques: "Géologue en chef et Responsable Contrôle Qualité Koudia.",
          risquesOpportunitesLies: "Optimisation de la valorisation marchande et fiabilité des bilans métallurgiques.",
          dateEvaluation: '2026-05-25',
          dateMiseEnOeuvre: '2026-06-10',
          statut: 'MIS_EN_OEUVRE',
          efficaciteVerifiee: true,
          responsable: 'Sara B.',
          createdAt: new Date().toISOString(),
          synced: true
        }
      ];
      this.save('changements_sme', initialChangements);
      initialChangements.forEach(c => this.pushToFirebase('changements_sme', c));
    }

    if (!localStorage.getItem(this.prefix + 'equipements_etalonnage')) {
      const initialEquipements: EquipementCritiqueEtalonnage[] = [
        { id: 'eq-1', nom: 'Détecteur 4-Gaz Portatif MSA ALTAIR 4XR (CO/NO2/O2/H2S)', type: 'DETECTEUR_4GAZ', site: 'SMI', dateDernierEtalonnage: '2026-05-12', dateProchainEtalonnage: '2026-11-12', conforme: true },
        { id: 'eq-2', nom: 'Anémomètre à hélice Schiltknecht MiniAir20 (Aérage fond)', type: 'ANEMOMETRE', site: 'SMI', dateDernierEtalonnage: '2026-04-10', dateProchainEtalonnage: '2026-10-10', conforme: true },
        { id: 'eq-3', nom: 'Détecteur 4-Gaz Portatif Dräger X-am 5000', type: 'DETECTEUR_4GAZ', site: 'OUMEJRANE', dateDernierEtalonnage: '2026-05-02', dateProchainEtalonnage: '2026-11-02', conforme: true },
        { id: 'eq-4', nom: 'Pont-Bascule Expéditions Minerai 60T Precia Molen', type: 'BALANCE_PESAGE', site: 'SMI', dateDernierEtalonnage: '2026-03-15', dateProchainEtalonnage: '2026-09-15', conforme: true },
        { id: 'eq-5', nom: 'Sonomètre Intégrateur Cirrus Optimus Red (Bruit galeries/ateliers)', type: 'SONOMÈTRE', site: 'BOU-AZZER', dateDernierEtalonnage: '2026-04-20', dateProchainEtalonnage: '2026-10-20', conforme: true }
      ];
      this.save('equipements_etalonnage', initialEquipements);
      initialEquipements.forEach(e => this.pushToFirebase('equipements_etalonnage', e));
    }

    if (!localStorage.getItem(this.prefix + 'permis_travail')) {
      const initialPermis: PermisTravail[] = [
        {
          id: 'ptw-1',
          site: 'SMI',
          typePermis: 'TIR_MINAGE',
          chantier: '1328 AC - Front d\'avancement',
          descriptionTravaux: 'Tir d\'abattage volée 4m avec détonateurs nonel et Anfomil - Boutefeu Yahya O.',
          demandeur: 'Chef de poste SMI',
          autorisePar: 'Directeur HSE Ouzrirou Yahya',
          dateEmission: '2026-06-01T07:30:00Z',
          dateExpiration: '2026-06-01T15:00:00Z',
          conditionsVerifiees: { atmosphereTestee: true, isolationEnergieVerifiee: true, surveillanceIncendie: true, protectionChute: true },
          statut: 'CLOTURE',
          responsable: 'Yahya O.',
          createdAt: new Date().toISOString(),
          synced: true
        },
        {
          id: 'ptw-2',
          site: 'SMI',
          typePermis: 'ESPACE_CONFINE',
          chantier: 'Recette Puit I - Cheminée d\'exhaure',
          descriptionTravaux: 'Inspection et détartrage tuyauteries de pompage sous contrôle d\'atmosphère permanent',
          demandeur: 'Équipe Entretien Mécanique',
          autorisePar: 'Responsable SMI',
          dateEmission: '2026-06-03T08:00:00Z',
          dateExpiration: '2026-06-03T16:00:00Z',
          conditionsVerifiees: { atmosphereTestee: true, isolationEnergieVerifiee: true, surveillanceIncendie: false, protectionChute: true },
          statut: 'CLOTURE',
          responsable: 'Karim S.',
          createdAt: new Date().toISOString(),
          synced: true
        },
        {
          id: 'ptw-3',
          site: 'OUMEJRANE',
          typePermis: 'TRAVAIL_CHAUD',
          chantier: 'Rampe Sud - Trémie 200',
          descriptionTravaux: 'Soudure et rechargement résistant à l\'abrasion sur blindage de trémie',
          demandeur: 'Atelier Chaudronnerie Fond',
          autorisePar: 'Chef Secteur Oumejrane',
          dateEmission: '2026-06-04T09:00:00Z',
          dateExpiration: '2026-06-04T17:00:00Z',
          conditionsVerifiees: { atmosphereTestee: true, isolationEnergieVerifiee: true, surveillanceIncendie: true, protectionChute: false },
          statut: 'CLOTURE',
          responsable: 'Ahmed E.',
          createdAt: new Date().toISOString(),
          synced: true
        },
        {
          id: 'ptw-4',
          site: 'KOUDIA',
          typePermis: 'CONSIGNATION_ELECTRIQUE',
          chantier: 'Niveau 300 - Sous-station électrique',
          descriptionTravaux: 'Remplacement disjoncteur cellule MT 5.5kV et vérification mise à la terre',
          demandeur: 'Électricien Principal',
          autorisePar: 'Directeur Technique Koudia',
          dateEmission: '2026-06-05T08:30:00Z',
          dateExpiration: '2026-06-05T14:30:00Z',
          conditionsVerifiees: { atmosphereTestee: false, isolationEnergieVerifiee: true, surveillanceIncendie: true, protectionChute: false },
          statut: 'CLOTURE',
          responsable: 'Sara B.',
          createdAt: new Date().toISOString(),
          synced: true
        },
        {
          id: 'ptw-5',
          site: 'SMI',
          typePermis: 'TRAVAIL_HAUTEUR',
          chantier: 'Imiter Est - Cheminée d\'aérage secondaire',
          descriptionTravaux: 'Pose filet de protection et purge des parois verticales sur nacelle certifiée',
          demandeur: 'Équipe Soutènement',
          autorisePar: 'Expert HSE Yahya O.',
          dateEmission: '2026-06-06T08:00:00Z',
          dateExpiration: '2026-06-06T18:00:00Z',
          conditionsVerifiees: { atmosphereTestee: true, isolationEnergieVerifiee: false, surveillanceIncendie: false, protectionChute: true },
          statut: 'EN_COURS',
          responsable: 'Yahya O.',
          createdAt: new Date().toISOString(),
          synced: true
        }
      ];
      this.save('permis_travail', initialPermis);
      initialPermis.forEach(p => this.pushToFirebase('permis_travail', p));
    }

    if (!localStorage.getItem(this.prefix + 'fournisseurs')) {
      const initialFournisseurs: Fournisseur[] = [
        {
          id: 'f-1',
          raisonSociale: 'ATLAS FORAGE & DRILLING SARL',
          site: 'SMI',
          typePrestation: 'SOUS_TRAITANCE_TRAVAUX',
          typeRisque: 'SECURITE',
          criticite: 'CRITIQUE',
          scoreGlobal: 92,
          statut: 'APPROUVE',
          criteresEvaluation: { delaiLivraison: 5, qualitePrestation: 5, conformiteSecurite: 4, prixCompetitivite: 4 },
          dateEvaluation: '2026-05-20',
          dateProchaineReevaluation: '2026-11-20',
          responsable: 'Yahya O.',
          createdAt: new Date().toISOString(),
          synced: true
        },
        {
          id: 'f-2',
          raisonSociale: 'MAGHREB EXPLOSIFS & MINAGE (CADEX)',
          site: 'TOUS',
          typePrestation: 'FOURNITURE_MATERIEL',
          typeRisque: 'MULTIPLE',
          criticite: 'CRITIQUE',
          scoreGlobal: 96,
          statut: 'APPROUVE',
          criteresEvaluation: { delaiLivraison: 5, qualitePrestation: 5, conformiteSecurite: 5, prixCompetitivite: 4 },
          dateEvaluation: '2026-05-25',
          dateProchaineReevaluation: '2026-11-25',
          responsable: 'Yahya O.',
          createdAt: new Date().toISOString(),
          synced: true
        },
        {
          id: 'f-3',
          raisonSociale: 'TRANS-MINES SUD TRANSPORT',
          site: 'OUMEJRANE',
          typePrestation: 'TRANSPORT',
          typeRisque: 'SECURITE',
          criticite: 'MOYENNE',
          scoreGlobal: 78,
          statut: 'APPROUVE_SOUS_CONDITION',
          criteresEvaluation: { delaiLivraison: 4, qualitePrestation: 4, conformiteSecurite: 3, prixCompetitivite: 5 },
          dateEvaluation: '2026-05-18',
          dateProchaineReevaluation: '2026-08-18',
          responsable: 'Ahmed E.',
          createdAt: new Date().toISOString(),
          synced: true
        },
        {
          id: 'f-4',
          raisonSociale: 'ECO-DEPUR HYDRO MAROC',
          site: 'SMI',
          typePrestation: 'SERVICE_EXTERNE',
          typeRisque: 'ENVIRONNEMENT',
          criticite: 'MOYENNE',
          scoreGlobal: 89,
          statut: 'APPROUVE',
          criteresEvaluation: { delaiLivraison: 4, qualitePrestation: 5, conformiteSecurite: 4, prixCompetitivite: 4 },
          dateEvaluation: '2026-05-10',
          dateProchaineReevaluation: '2026-11-10',
          responsable: 'Sara B.',
          createdAt: new Date().toISOString(),
          synced: true
        }
      ];
      this.save('fournisseurs', initialFournisseurs);
      initialFournisseurs.forEach(f => this.pushToFirebase('fournisseurs', f));
    }

    if (!localStorage.getItem(this.prefix + 'satisfaction_clients')) {
      const initialSatisfaction: SatisfactionClientDonneurOrdre[] = [
        {
          id: 'sat-1',
          client: 'GROUPE MANAGEM (Direction des Métaux)',
          site: 'SMI',
          periode: '2026-06',
          tauxSatisfaction: 95,
          nbReclamations: 0,
          tauxConformiteLots: 99,
          commentaires: 'Excellente régularité métallurgique et conformité stricte du cahier des charges argent (teneur certifiée).'
        },
        {
          id: 'sat-2',
          client: 'OCP NUTRIPHOS (Direction Achats Matières Premières)',
          site: 'KOUDIA',
          periode: '2026-06',
          tauxSatisfaction: 90,
          nbReclamations: 1,
          tauxConformiteLots: 94,
          commentaires: 'Lot 26-04 livré avec légère déviation d\'humidité résiduelle, action corrective mise en place immédiatement.'
        },
        {
          id: 'sat-3',
          client: 'COMPTOIR INTERNATIONAL DES CONCENTRÉS DE CUIVRE',
          site: 'OUMEJRANE',
          periode: '2026-06',
          tauxSatisfaction: 93,
          nbReclamations: 0,
          tauxConformiteLots: 97,
          commentaires: 'Conformité analytique totale certifiée par laboratoire accrédité ISO 17025.'
        }
      ];
      this.save('satisfaction_clients', initialSatisfaction);
      initialSatisfaction.forEach(s => this.pushToFirebase('satisfaction_clients', s));
    }

    if (!localStorage.getItem(this.prefix + 'env_monitoring')) {
      const initialEnv: EnvMonitoring[] = [
        { id: 'env-1', site: 'SMI', date: '2026-06-05', consommationEau: 1420, consommationGasoil: 3850, poussieres: 2.1, dechetsProduits: 650, conforme: true, synced: true },
        { id: 'env-2', site: 'SMI', date: '2026-06-15', consommationEau: 1380, consommationGasoil: 3910, poussieres: 1.8, dechetsProduits: 580, conforme: true, synced: true },
        { id: 'env-3', site: 'OUMEJRANE', date: '2026-06-08', consommationEau: 950, consommationGasoil: 2740, poussieres: 2.4, dechetsProduits: 420, conforme: true, synced: true },
        { id: 'env-4', site: 'KOUDIA', date: '2026-06-10', consommationEau: 780, consommationGasoil: 2100, poussieres: 1.9, dechetsProduits: 310, conforme: true, synced: true },
        { id: 'env-5', site: 'OUANSIMI', date: '2026-06-12', consommationEau: 640, consommationGasoil: 1850, poussieres: 2.0, dechetsProduits: 280, conforme: true, synced: true },
        { id: 'env-6', site: 'BOU-AZZER', date: '2026-06-14', consommationEau: 1100, consommationGasoil: 2950, poussieres: 1.7, dechetsProduits: 490, conforme: true, synced: true }
      ];
      this.save('env_monitoring', initialEnv);
      initialEnv.forEach(e => this.pushToFirebase('env_monitoring', e));
    }

    if (!localStorage.getItem(this.prefix + 'documents_iso')) {
      const initialDocsIso: DocumentIso[] = [
        {
          id: 'doc-iso-politique',
          titre: 'Politique Globale QHSE HydroMines (ISO 45001, 14001, 9001)',
          categorie: 'POLITIQUE',
          normeLabel: 'ISO 45001 / 14001 / 9001 — Clause 5.2',
          clauseId: '45001-5.2',
          site: 'TOUS',
          version: 'v3.2',
          statut: 'EN_VIGUEUR',
          dateCreation: '2026-01-10',
          dateDerniereRevision: '2026-06-01',
          dateProchRevision: '2027-06-01',
          responsable: 'Direction Générale & HSE',
          fichierUrl: null,
          fichierNom: 'POLITIQUE_QHSE_HYDROMINES_2026.pdf',
          description: 'Engagement solennel de la direction générale pour le Zéro Accident et la protection de l\'environnement minier.',
          obligatoire: true,
          synced: true
        },
        {
          id: 'doc-iso-pui',
          titre: 'Plan d\'Urgence Minier & Procédures d\'Évacuation Fond (PUI)',
          categorie: 'PLAN_URGENCE',
          normeLabel: 'ISO 45001:2018 — Clause 8.2',
          clauseId: '45001-8.2',
          site: 'TOUS',
          version: 'v4.0',
          statut: 'EN_VIGUEUR',
          dateCreation: '2026-02-15',
          dateDerniereRevision: '2026-05-20',
          dateProchRevision: '2027-05-20',
          responsable: 'Commandement Secours & HSE',
          fichierUrl: null,
          fichierNom: 'PUI_SECOURS_FOND_HYDROMINES.pdf',
          description: 'Organisation des secours miniers, localisation des chambres de refuge étanches et protocole d\'évacuation d\'urgence.',
          obligatoire: true,
          synced: true
        },
        {
          id: 'doc-iso-purge',
          titre: 'Procédure Opérationnelle de Purge et Soutènement des Terrains (POP-FOND-01)',
          categorie: 'PROCEDURE',
          normeLabel: 'ISO 45001:2018 — Clause 8.1.2',
          clauseId: '45001-8.1',
          site: 'TOUS',
          version: 'v2.5',
          statut: 'EN_VIGUEUR',
          dateCreation: '2026-01-20',
          dateDerniereRevision: '2026-05-15',
          dateProchRevision: '2027-05-15',
          responsable: 'Ingénieur Géotechnique & Fond',
          fichierUrl: null,
          fichierNom: 'PROCEDURE_PURGE_SOUTENEMENT_FOND.pdf',
          description: 'Règles impératives de purge mécanique/manuelle à la pince, auscultation du toit et boulonnage Split Set systématique.',
          obligatoire: true,
          synced: true
        },
        {
          id: 'doc-iso-boutefeu',
          titre: 'Protocole de Sécurité Boutefeu & Tirs de Mines (POP-TIR-02)',
          categorie: 'PROCEDURE',
          normeLabel: 'ISO 45001:2018 — Clause 8.1',
          clauseId: '45001-8.1',
          site: 'TOUS',
          version: 'v2.1',
          statut: 'EN_VIGUEUR',
          dateCreation: '2026-02-01',
          dateDerniereRevision: '2026-04-10',
          dateProchRevision: '2027-04-10',
          responsable: 'Chef Boutefeu & Superviseur Tir',
          fichierUrl: null,
          fichierNom: 'PROTOCOLE_BOUTEFEU_EXPLOSIFS.pdf',
          description: 'Transport des détonateurs et explosifs, schéma de tir, vérification de la zone d\'exclusion et gestion des ratés de tir.',
          obligatoire: true,
          synced: true
        },
        {
          id: 'doc-iso-aerage',
          titre: 'Procédure d\'Aérage Secondaire et Détection 4-Gaz Fond (POP-AER-03)',
          categorie: 'PROCEDURE',
          normeLabel: 'ISO 45001:2018 — Clause 8.1',
          clauseId: '45001-8.1',
          site: 'TOUS',
          version: 'v3.0',
          statut: 'EN_VIGUEUR',
          dateCreation: '2026-01-15',
          dateDerniereRevision: '2026-05-12',
          dateProchRevision: '2027-05-12',
          responsable: 'Responsable Aérage & Atmosphère Fond',
          fichierUrl: null,
          fichierNom: 'AERAGE_DETECTION_GAZ_CO_NO2.pdf',
          description: 'Contrôle des débits de vent-tubes, étalonnage des détecteurs portatifs et seuils d\'alarme CO (50 ppm) et NO2 (3 ppm).',
          obligatoire: true,
          synced: true
        },
        {
          id: 'doc-iso-registre-legal',
          titre: 'Registre d\'Évaluation de la Conformité Réglementaire SST & Arrêté Minier',
          categorie: 'REGISTRE',
          normeLabel: 'ISO 45001:2018 — Clause 9.1.2',
          clauseId: '45001-9.1.2',
          site: 'TOUS',
          version: 'v2026.1',
          statut: 'EN_VIGUEUR',
          dateCreation: '2026-01-05',
          dateDerniereRevision: '2026-06-01',
          dateProchRevision: '2026-12-01',
          responsable: 'Auditeur Légal HSE',
          fichierUrl: null,
          fichierNom: 'REGISTRE_LEGAL_ARRETE_MINIER_MAROC.pdf',
          description: 'Veille réglementaire exhaustive du Règlement Général Minier Marocain, Loi 65-99 et normes environnementales.',
          obligatoire: true,
          synced: true
        },
        {
          id: 'doc-iso-environnement',
          titre: 'Procédure de Gestion des Stériles et Bassins de Décantation (POP-ENV-01)',
          categorie: 'PROCEDURE',
          normeLabel: 'ISO 14001:2015 — Clause 8.1',
          clauseId: '14001-8.1',
          site: 'TOUS',
          version: 'v2.0',
          statut: 'EN_VIGUEUR',
          dateCreation: '2026-02-20',
          dateDerniereRevision: '2026-05-30',
          dateProchRevision: '2027-05-30',
          responsable: 'Ingénieur Environnement',
          fichierUrl: null,
          fichierNom: 'GESTION_STERILES_BASSINS_DECANTATION.pdf',
          description: 'Surveillance des digues, recirculation en circuit fermé et neutralisation des boues métallurgiques.',
          obligatoire: true,
          synced: true
        }
      ];
      this.save('documents_iso', initialDocsIso);
      initialDocsIso.forEach(d => this.pushToFirebase('documents_iso', d));
    }

    if (!localStorage.getItem(this.prefix + 'registre_risques')) {
      const initialRisques: RisqueRegistre[] = [
        {
          id: 'r-1',
          site: 'SMI',
          typeRisque: 'SECURITE',
          categorie: 'Génie Minier / Terrains',
          activiteConcernee: 'Forage et Abattage au Front de Taille',
          dangerIdentifie: 'Chute de blocs rocheux du toit et parements (تساقط الأحجار)',
          consequencePotentielle: 'Traumatisme crânien, écrasement corporel lourd, invalidité',
          probabiliteInitiale: 4,
          graviteInitiale: 4,
          criticiteInitiale: 16,
          mesuresMaitrise: [
            'Purge méthodique à la pince avant toute foration',
            'Soutènement immédiat (Boulonnage Split Set + grillage soudé)',
            'Port strict du casque minier avec jugulaire fermée',
            'Application du droit de retrait en cas de sonnerie creuse ou fissures'
          ],
          probabiliteResiduelle: 1,
          graviteResiduelle: 3,
          criticiteResiduelle: 3,
          responsable: 'Superviseur Fond SMI',
          dateEvaluation: '2026-01-15',
          dateProchaineRevision: '2027-01-15',
          statut: 'MAITRISE',
          createdAt: new Date().toISOString(),
          synced: true
        },
        {
          id: 'r-2',
          site: 'OUMEJRANE',
          typeRisque: 'SECURITE',
          categorie: 'Atmosphère & Gaz Fond',
          activiteConcernee: 'Retour de Tir et Déblayage Mécanisé',
          dangerIdentifie: 'Émanation de gaz résiduels de tir toxiques (Monoxyde de Carbone CO, Dioxyde d\'Azote NO2)',
          consequencePotentielle: 'Intoxication respiratoire aiguë, anoxie, perte de connaissance',
          probabiliteInitiale: 4,
          graviteInitiale: 4,
          criticiteInitiale: 16,
          mesuresMaitrise: [
            'Ventilation forcée continue par vent-tube minimum 45 min après tir',
            'Mesure atmosphérique préalable obligatoire par détecteur 4-gaz étalonné',
            'Arrosage copieux du marin de tir pour dissoudre les nitrates résiduels'
          ],
          probabiliteResiduelle: 1,
          graviteResiduelle: 3,
          criticiteResiduelle: 3,
          responsable: 'Ingénieur Aérage Oumejrane',
          dateEvaluation: '2026-02-10',
          dateProchaineRevision: '2027-02-10',
          statut: 'MAITRISE',
          createdAt: new Date().toISOString(),
          synced: true
        },
        {
          id: 'r-3',
          site: 'BOU-AZZER',
          typeRisque: 'SECURITE',
          categorie: 'Circulation & Roulage',
          activiteConcernee: 'Transport de Minerai par Chargeuses LHD et Dumpers Fond',
          dangerIdentifie: 'Coactivité piétons / engins lourds en galerie à gabarit restreint',
          consequencePotentielle: 'Collision, heurt d\'agent à pied, écrasement contre parement',
          probabiliteInitiale: 3,
          graviteInitiale: 4,
          criticiteInitiale: 12,
          mesuresMaitrise: [
            'Limitation de vitesse sous-terre à 15 km/h avec balisage rétro-réfléchissant',
            'Aménagement de niches de refuge piéton tous les 50 mètres le long des rampes',
            'Port obligatoire de gilet haute visibilité avec bandes rétro-réfléchissantes',
            'Contact visuel et signal sonore avant tout dépassement'
          ],
          probabiliteResiduelle: 1,
          graviteResiduelle: 3,
          criticiteResiduelle: 3,
          responsable: 'Chef Parc Engins Bou-Azzer',
          dateEvaluation: '2026-03-05',
          dateProchaineRevision: '2027-03-05',
          statut: 'MAITRISE',
          createdAt: new Date().toISOString(),
          synced: true
        },
        {
          id: 'r-4',
          site: 'SMI',
          typeRisque: 'ENVIRONNEMENT',
          categorie: 'Effluents et Bassins Miniers',
          activiteConcernee: 'Décantation des Eaux de Procédé Métallurgique',
          dangerIdentifie: 'Fuite ou débordement accidentel de boues vers le milieu récepteur naturel',
          consequencePotentielle: 'Pollution des nappes phréatiques, contamination de sols périphériques',
          probabiliteInitiale: 3,
          graviteInitiale: 4,
          criticiteInitiale: 12,
          mesuresMaitrise: [
            'Double étanchéité par géomembrane PEHD 2mm avec système de détection de fuite',
            'Surveillance piézométrique mensuelle en amont et aval hydraulique',
            'Circuit 100% fermé avec recyclage intégral des eaux d\'exhaure'
          ],
          probabiliteResiduelle: 1,
          graviteResiduelle: 2,
          criticiteResiduelle: 2,
          responsable: 'Responsable Environnement Groupe',
          dateEvaluation: '2026-01-25',
          dateProchaineRevision: '2027-01-25',
          statut: 'MAITRISE',
          createdAt: new Date().toISOString(),
          synced: true
        }
      ];
      this.save('registre_risques', initialRisques);
      initialRisques.forEach(r => this.pushToFirebase('registre_risques', r));
    }

    if (!localStorage.getItem(this.prefix + 'revues_direction')) {
      const initialRevues: RevueDirection[] = [
        {
          id: 'revue-direction-2026-s1',
          site: 'TOUS',
          periode: '2026-06',
          dateRevue: '2026-06-25',
          participants: [
            'Directeur Général HydroMines (هيدرومين)',
            'Directeur des Opérations Minières Groupe',
            'Responsable HSE Groupe (Yahya Ouzrirou)',
            'Chefs de Siège SMI, Oumejrane, Bou-Azzer, Koudia, Ouansimi',
            'Responsable Assurance Qualité & Laboratoire'
          ],
          suiviActionsRevuePrecedente: '100% des actions issues de la revue 2025 ont été clôturées, notamment la rénovation du réseau d\'aérage secondaire.',
          changementsContexteInterneExterne: 'Intégration réussie du projet d\'extension galerie Niveau -350 SMI. Évolution favorable des exigences de conformité minière.',
          performanceIndicateurs: 'TF1 = 0.00 et TG = 0.00 sur le semestre (Zéro Accident LTA). Baisse de 6% des consommations spécifiques d\'eau.',
          resultatsAudits: 'Moyenne des scores audits internes terrain : 89.5%. Aucune non-conformité majeure relevée.',
          satisfactionPartiesInteressees: 'Taux de satisfaction donneurs d\'ordre supérieur à 94%. Absence totale de plainte riveraine.',
          adequationRessources: 'Budget EPI et métrologie gaz sanctuarisé. Dotation intégrale de nouvelles pinces de purge en aluminium léger.',
          decisions: [
            {
              texte: 'Généralisation des pinces de purge ultralégères sur l\'ensemble des fronts de taille SMI et Oumejrane',
              responsable: 'Direction Technique Fond',
              delai: '2026-09-30',
              statut: 'EN_COURS'
            },
            {
              texte: 'Reconduction des étalonnages certifiés des détecteurs 4-gaz selon périodicité semestrielle stricte',
              responsable: 'Responsable HSE Groupe',
              delai: '2026-08-15',
              statut: 'TERMINE'
            },
            {
              texte: 'Programmation des audits croisés d\'impartialité ISO 19011 entre sites au 3ème trimestre 2026',
              responsable: 'Auditeur Senior HSE',
              delai: '2026-10-15',
              statut: 'EN_COURS'
            }
          ],
          opportunitesAmelioration: 'Poursuite de la digitalisation des fiches de contrôle VGP et renforcement des rituels TBT bilingues en Darija.',
          besoinsChangementSMQSE: 'Actualisation du chapitre de gestion des prestataires de forage sous-traité selon la clause 8.1.4.',
          responsable: 'Directeur Général HydroMines',
          statut: 'REALISEE',
          fichierCompteRenduUrl: null,
          fichierCompteRenduNom: 'PV_REVUE_DIRECTION_HYDROMINES_2026_S1.pdf',
          clauseIds: ['45001-9.3', '14001-9.3', '9001-9.3'],
          createdAt: '2026-06-25T16:00:00.000Z',
          synced: true
        }
      ];
      this.save('revues_direction', initialRevues);
      initialRevues.forEach(r => this.pushToFirebase('revues_direction', r));
    }

    if (!localStorage.getItem(this.prefix + 'sensibilisations')) {
      const initialSensibilisations: Sensibilisation[] = [
        {
          id: 'sensi-1',
          site: 'SMI',
          date: '2026-06-08T07:30',
          theme: 'Gestion des parois et purge (Puits/Galeries)',
          duree: 20,
          presents: 14,
          statut: 'FAIT',
          details: {
            esprit: 'Dans le cadre de la culture Zéro Accident chez HydroMines (هيدرومين), animation du rituel matinal sur la purge méthodique et le sondage des terrains. (الروح د السيكوريتي: السلامة أولاً في منجم هيدرومين، الهدف ديالنا زيرو حادثة)',
            risques: 'Chute de blocs rocheux (تساقط الأحجار), décollement brutal de dalles du toit ou des parements lors de la reprise de cycle.',
            prevention: 'Arrosage abondant préalable, auscultation sonore de la roche à la pince à purger, travail systématique sous zone grillagée et boulonnée.',
            urgence: 'En cas de craquement ou vibration suspecte du terrain : arrêt immédiat des travaux, repli ordonné en zone sécurisée et alerte porion.'
          },
          synced: true
        },
        {
          id: 'sensi-2',
          site: 'OUMEJRANE',
          date: '2026-06-12T08:00',
          theme: 'Risques Gaz : CO, NO2 et ventilation au fond',
          duree: 20,
          presents: 12,
          statut: 'FAIT',
          details: {
            esprit: 'Engagement collectif pour la maîtrise de l\'atmosphère minière respirable chez HydroMines (هيدرومين). La vie de chaque mineur dépend d\'une bonne aération.',
            risques: 'Intoxication insidieuse au monoxyde de carbone (CO inodore) et aux vapeurs nitreuses (NO2) issues des tirs à l\'explosif.',
            prevention: 'Respect impératif du temps de ventilation forcée (45 min min.), contrôle au détecteur 4-gaz avant pénétration, vérification du vent-tube.',
            urgence: 'Si le détecteur déclenche l\'alarme sonore et visuelle (>50 ppm CO) : enfilage immédiat de l\'autosauveteur et évacuation vers la cage.'
          },
          synced: true
        },
        {
          id: 'sensi-3',
          site: 'BOU-AZZER',
          date: '2026-06-16T07:45',
          theme: 'Manipulation des explosifs et tirs de mine',
          duree: 25,
          presents: 10,
          statut: 'FAIT',
          details: {
            esprit: 'Rigueur absolue et discipline minérale dans la manipulation des artifices et détonateurs au chantier (الروح د السيكوريتي في استعمال البارود).',
            risques: 'Détonation prématurée, projection de débris à grande distance, ratés de tir non décelés lors du marinage.',
            prevention: 'Séparation physique détonateurs/explosifs, balisage de toutes les galeries d\'accès, tir déclenché exclusivement par le boutefeu habilité.',
            urgence: 'En cas de doute sur un coup de mine raté : interdiction formelle d\'approcher pendant au moins 30 minutes, balisage rouge et rapport.'
          },
          synced: true
        },
        {
          id: 'sensi-4',
          site: 'KOUDIA',
          date: '2026-06-18T08:30',
          theme: 'Circulation des engins et priorité piéton fond',
          duree: 15,
          presents: 11,
          statut: 'FAIT',
          details: {
            esprit: 'Partage sécurisé de l\'espace souterrain entre machinistes et équipes de pied chez HydroMines.',
            risques: 'Angles morts importants sur les engins de déblayage (LHD), glissades dans les rampes humides et coincement.',
            prevention: 'Vitesse bridée à 15 km/h, gilets rétro-réfléchissants haute visibilité propres, utilisation systématique des niches de refuge.',
            urgence: 'En cas de panne d\'éclairage d\'un engin ou contact inhabituel : arrêt immédiat moteur, calage des roues et balisage lumineux.'
          },
          synced: true
        },
        {
          id: 'sensi-5',
          site: 'OUANSIMI',
          date: '2026-06-20T07:30',
          theme: 'Soutènement des galeries et pose de grillage',
          duree: 20,
          presents: 9,
          statut: 'FAIT',
          details: {
            esprit: 'Garantir la stabilité à long terme de nos ouvrages miniers pour notre propre sécurité et celle des équipes de relève.',
            risques: 'Décompression des épontes, chutes de pierres résiduelles entre les boulons (تساقط الأحجار).',
            prevention: 'Pose conforme des plaques de répartition d\'effort, vérification du couple de serrage des écrous, grillage galvanisé jointif.',
            urgence: 'Constat d\'une plaque tordue ou d\'un boulon cisaillé : pose immédiate d\'un panneau d\'arrêt provisoire et signalement au géotechnicien.'
          },
          synced: true
        }
      ];
      this.save('sensibilisations', initialSensibilisations);
      initialSensibilisations.forEach(s => this.pushToFirebase('sensibilisations', s));
    }

    if (!localStorage.getItem(this.prefix + 'dialogues')) {
      const initialDialogues: DialogueSecurite[] = [
        {
          id: 'dial-1',
          site: 'SMI',
          date: '2026-06-10T09:30',
          animateur: 'Ouzrirou Yahya (Expert HSE)',
          chantier: 'Chantier 1328 AC',
          secteur: 'IMITER 1 - Fond',
          theme: 'Purge manuelle et ergonomie des pinces à purger',
          pointsAbordes: 'Poids des cannes, angle d\'attaque face au front, position des pieds en retrait.',
          commentairesSalaries: 'Les mineurs indiquent que les anciennes pinces en acier plein de 3m provoquent une fatigue musculaire rapide sur les parements bas.',
          actionsRetenues: 'Dotation validée d\'un jeu de pinces en aluminium aéronautique léger de 2m20 pour les fronts de taille restreints.',
          participantsCount: 3,
          dureeMinutes: 25,
          statut: 'FAIT',
          synced: true,
          createdAt: '2026-06-10T09:30:00.000Z'
        },
        {
          id: 'dial-2',
          site: 'OUMEJRANE',
          date: '2026-06-14T10:00',
          animateur: 'Superviseur HSE Oumejrane',
          chantier: 'Niveau -320 Galerie Sud',
          secteur: 'Production Cuivre',
          theme: 'Qualité de l\'aérage et visibilité au croisement de roulage',
          pointsAbordes: 'Poussière résiduelle au passage des tombereaux, suspension des vent-tubes.',
          commentairesSalaries: 'Le jet d\'eau d\'abattage de poussière au croisement 320 mériterait une buse plus large pour brumiser l\'air sans inonder le sol.',
          actionsRetenues: 'Remplacement de la buse haute pression par une rampe brumisatrice à micro-gouttelettes sous 48h.',
          participantsCount: 4,
          dureeMinutes: 30,
          statut: 'FAIT',
          synced: true,
          createdAt: '2026-06-14T10:00:00.000Z'
        },
        {
          id: 'dial-3',
          site: 'BOU-AZZER',
          date: '2026-06-17T08:15',
          animateur: 'Chef Section Sécurité Fond',
          chantier: 'Puits Central Recette -250',
          secteur: 'Extraction Cobalt',
          theme: 'Contrôle des câbles de suspension et signalisation cage',
          pointsAbordes: 'Code des sonneries, fermeture des barrières basculantes de recette.',
          commentairesSalaries: 'Demande d\'un voyant vert supplémentaire bien visible depuis l\'intérieur de la cage pour confirmer le verrouillage de la barrière.',
          actionsRetenues: 'Électricien mandaté pour coupler l\'alimentation du voyant LED vert à la fin de course mécanique de la barrière.',
          participantsCount: 3,
          dureeMinutes: 20,
          statut: 'FAIT',
          synced: true,
          createdAt: '2026-06-17T08:15:00.000Z'
        }
      ];
      this.save('dialogues', initialDialogues);
      initialDialogues.forEach(d => this.pushToFirebase('dialogues', d));
    }

    if (!localStorage.getItem(this.prefix + 'anomalies')) {
      const initialAnomalies: Anomaly[] = [
        {
          id: 'anom-1',
          ref: 'ANO-SMI-2026-042',
          site: 'SMI',
          date: '2026-06-06',
          heure: '09:15',
          description: 'Légère fuite d\'air comprimé au niveau d\'un manchon flexible 2 pouces Galerie Nord 1320.',
          zone: 'Galerie Nord 1320 - Fond',
          categorie: 'Génie Minier / Équipement',
          criticite: 'Moyenne',
          responsable: 'Équipe Maintenance SMI',
          actionCorrective: 'Remplacement du manchon défectueux et mise en place d\'un collier de sécurité anti-fouettement.',
          delai: '2026-06-08',
          statut: 'RESOLU',
          synced: true
        },
        {
          id: 'anom-2',
          ref: 'ANO-OUM-2026-018',
          site: 'OUMEJRANE',
          date: '2026-06-11',
          heure: '14:20',
          description: 'Bloc suspect détecté sur parement gauche avant démarrage du marinage. Exercice du droit de retrait par le mineur (Clause 7.3.f).',
          zone: 'Chantier Front 320-B',
          categorie: 'Chute de blocs',
          criticite: 'CRITIQUE',
          responsable: 'Chef de Porion & Géotechnicien',
          actionCorrective: 'Zone balisée, purge mécanique guidée sous abri et pose immédiate de deux boulons d\'ancrage supplémentaires avant reprise.',
          delai: '2026-06-11',
          statut: 'RESOLU',
          synced: true
        },
        {
          id: 'anom-3',
          ref: 'ANO-KOU-2026-009',
          site: 'KOUDIA',
          date: '2026-06-15',
          heure: '11:00',
          description: 'Balisage lumineux d\'issue de secours partiellement masqué par un rack de tuyauterie.',
          zone: 'Atelier Surface & Magasin',
          categorie: 'Incendie / Urgence',
          criticite: 'Faible',
          responsable: 'Responsable Sécurité Surface',
          actionCorrective: 'Dégagement immédiat du couloir de circulation et repositionnement en hauteur du panneau photoluminescent.',
          delai: '2026-06-16',
          statut: 'RESOLU',
          synced: true
        }
      ];
      this.save('anomalies', initialAnomalies);
      initialAnomalies.forEach(a => this.pushToFirebase('anomalies', a));
    }

    if (!localStorage.getItem(this.prefix + 'evenements')) {
      const initialEvenements: Evenement[] = [
        {
          id: 'ev-1',
          type: 'SOIN',
          site: 'SMI',
          nom: 'EL HADDAD',
          prenom: 'Mohamed',
          localisation: 'Atelier Mécanique Fond SMI',
          date: '2026-06-18',
          heure: '11:30',
          gravite: 1,
          equipement: 'Clé à crémaillère',
          causeDirecte: 'Glissement de la clé lors du resserrage d\'une bride de tuyauterie',
          causeRacine: 'Port de gants usés avec adhérence dégradée',
          description: 'Éraflure superficielle sur le dos de la main gauche, soignée immédiatement à l\'infirmerie du site. Aucun arrêt de travail.',
          statut: 'CLOTURE',
          estLTA: false,
          joursPerdus: 0,
          typeLesion: 'Éraflure cutanée superficielle',
          partieCorps: 'Main gauche',
          synced: true,
          createdAt: '2026-06-18T11:30:00.000Z'
        }
      ];
      this.save('evenements', initialEvenements);
      initialEvenements.forEach(e => this.pushToFirebase('evenements', e));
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
      audits2026.forEach(a => this.pushToFirebase('audits', a));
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

  public clearMemoryCache(key?: string) {
    if (key) {
      this.memoryCache.delete(key);
    } else {
      this.memoryCache.clear();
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
      if (updates.statut) {
        const manualActions = this.get<PlanAction>('plan_actions');
        const mIdx = manualActions.findIndex(p => p.originId === id || p.id === id || p.id === `capa-${id}`);
        if (mIdx > -1) {
          const capaStatus = updates.statut === 'RESOLU' ? 'TERMINE' : (updates.statut === 'EN COURS' ? 'EN COURS' : 'A FAIRE');
          manualActions[mIdx].statut = capaStatus;
          if (capaStatus === 'TERMINE') {
            manualActions[mIdx].clotureDate = new Date().toISOString().slice(0, 10);
          }
          this.save('plan_actions', manualActions);
          this.pushToFirebase('plan_actions', manualActions[mIdx]).catch(() => {});
        }
      }

      try {
        await updateDoc(doc(firestore, 'anomalies', id), updates);
        const dataLatest = this.getAnomalies();
        const latestIdx = dataLatest.findIndex(i => i.id === id);
        if (latestIdx > -1) {
          dataLatest[latestIdx].synced = true;
          this.save('anomalies', dataLatest);
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `anomalies/${id}`);
      }
    }
  }

  async deleteAnomaly(id: string) {
    const data = this.getAnomalies().filter(a => a.id !== id);
    this.save('anomalies', data);

    // Supprimer également l'action CAPA associée si présente
    const manualActions = this.get<PlanAction>('plan_actions').filter(p => p.originId !== id && p.id !== id && p.id !== `capa-${id}`);
    this.save('plan_actions', manualActions);

    try {
      await deleteDoc(doc(firestore, 'anomalies', id));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `anomalies/${id}`);
    }
  }

  // Hierarchy Categories
  getHierarchyCategories() { return this.get<HierarchyCategory>('hierarchy_categories'); }
  async addHierarchyCategory(c: HierarchyCategory) {
    const data = this.getHierarchyCategories();
    this.save('hierarchy_categories', [...data, c]);
    await this.pushToFirebase('hierarchy_categories', c);
  }
  async saveHierarchyCategories(cats: HierarchyCategory[]) {
    this.save('hierarchy_categories', cats);
    for (const cat of cats) {
      await this.pushToFirebase('hierarchy_categories', cat);
    }
  }
  async updateHierarchyCategory(id: string, updates: Partial<HierarchyCategory>) {
    const data = this.getHierarchyCategories();
    const idx = data.findIndex(i => i.id === id);
    if (idx > -1) {
      data[idx] = { ...data[idx], ...updates };
      this.save('hierarchy_categories', data);
      try {
        await updateDoc(doc(firestore, 'hierarchy_categories', id), updates);
      } catch (e) {
        // Safe to ignore if not synced in Firebase yet or if rules block
      }
    }
  }
  async removeHierarchyCategory(id: string) {
    const data = this.getHierarchyCategories();
    this.save('hierarchy_categories', data.filter(c => c.id !== id));
    try {
      await deleteDoc(doc(firestore, 'hierarchy_categories', id));
    } catch (e) {
      // Safe to ignore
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
  async updateTravailleur(id: string, updates: Partial<Travailleur>) {
    const data = this.getTravailleurs();
    const idx = data.findIndex(i => i.id === id);
    if (idx > -1) {
      const updated = { ...data[idx], ...updates, synced: false };
      data[idx] = updated;
      this.save('travailleurs', data);
      try {
        await updateDoc(doc(firestore, 'travailleurs', id), updates);
        const dataLatest = this.getTravailleurs();
        const latestIdx = dataLatest.findIndex(i => i.id === id);
        if (latestIdx > -1) {
          dataLatest[latestIdx].synced = true;
          this.save('travailleurs', dataLatest);
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `travailleurs/${id}`);
      }
    }
  }
  async removeTravailleur(id: string) {
    const data = this.getTravailleurs();
    this.save('travailleurs', data.filter(w => w.id !== id));
    try {
      await deleteDoc(doc(firestore, 'travailleurs', id));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `travailleurs/${id}`);
    }
  }

  // Vehicle Checks (VGP)
  getVehicleChecks() { return this.get<VehicleCheck>('vehicle_checks'); }
  async addVehicleCheck(v: VehicleCheck) {
    const data = this.getVehicleChecks();
    const withSync = { ...v, synced: false };
    this.save('vehicle_checks', [withSync, ...data]);
    const success = await this.pushToFirebase('vehicle_checks', v);
    if (success) {
      const updated = this.getVehicleChecks().map(item => item.id === v.id ? { ...item, synced: true } : item);
      this.save('vehicle_checks', updated);
    }

    // LOGIQUE DE SÉCURITÉ : Si une inspection VGP est non-conforme, on crée une anomalie automatique
    const nonConformities = v.items.filter(i => !i.conforme);
    if (nonConformities.length > 0) {
      const anomaly: Anomaly = {
        id: crypto.randomUUID(),
        ref: `ANO-VGP-${v.vehiculeId}-${Date.now()}`,
        site: v.site,
        date: v.date,
        heure: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        description: `Défaut VGP détecté sur ${v.vehiculeId} : ${nonConformities.map(i => i.label).join(', ')}`,
        zone: 'Garage / Parking Engins',
        categorie: 'Engins',
        criticite: 'Haute',
        responsable: 'Chef Atelier',
        actionCorrective: 'Réparation immédiate et contre-visite VGP',
        delai: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // 2 jours
        statut: 'A FAIRE',
        synced: false
      };
      await this.addAnomaly(anomaly);
    }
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

  // Environmental Monitoring
  getEnvMonitoring() { return this.get<EnvMonitoring>('env_monitoring'); }
  async addEnvMonitoring(m: EnvMonitoring) {
    const data = this.getEnvMonitoring();
    const withSync = { ...m, synced: false };
    this.save('env_monitoring', [withSync, ...data]);
    const success = await this.pushToFirebase('env_monitoring', m);
    if (success) {
      const updated = this.getEnvMonitoring().map(item => item.id === m.id ? { ...item, synced: true } : item);
      this.save('env_monitoring', updated);
    }
  }

  // Sensibilisations (TBT)
  getSensibilisations() { return this.get<Sensibilisation>('sensibilisations'); }
  async addSensibilisation(s: Sensibilisation) {
    const validated: Sensibilisation = {
      ...s,
      presents: Math.max(1, Number(s.presents) || 1),
      duree: Math.max(5, Number(s.duree) || 15)
    };
    const data = this.getSensibilisations();
    const withSync = { ...validated, synced: false };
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
    if (idx > -1) {
      const updated = { ...data[idx], ...updates, synced: false };
      data[idx] = updated;
      this.save('sensibilisations', data);
      try {
        await updateDoc(doc(firestore, 'sensibilisations', id), updates);
        const dataLatest = this.getSensibilisations();
        const latestIdx = dataLatest.findIndex(i => i.id === id);
        if (latestIdx > -1) {
          dataLatest[latestIdx].synced = true;
          this.save('sensibilisations', dataLatest);
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `sensibilisations/${id}`);
      }
    }
  }

  async deleteSensibilisation(id: string) {
    const data = this.getSensibilisations().filter(s => s.id !== id);
    this.save('sensibilisations', data);
    try {
      await deleteDoc(doc(firestore, 'sensibilisations', id));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `sensibilisations/${id}`);
    }
  }

  getDialogueEditLogs() {
    return this.get<DialogueEditLog>('dialogue_edit_logs');
  }
  async addDialogueEditLog(log: DialogueEditLog) {
    const data = this.getDialogueEditLogs();
    this.save('dialogue_edit_logs', [log, ...data]);
    try {
      await setDoc(doc(firestore, 'dialogue_edit_logs', log.id), log);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `dialogue_edit_logs/${log.id}`);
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
      
      const changes = Object.keys(updates).filter(key => {
        if (key === 'history' || key === 'synced' || key === 'statut' || key === 'planAction') return false;
        return JSON.stringify((oldVal as any)[key]) !== JSON.stringify((updates as any)[key]);
      }).map(key => ({
        field: key,
        oldValue: (oldVal as any)[key],
        newValue: (updates as any)[key]
      }));

      const updated = { ...oldVal, ...updates, synced: false };
      
      if (changes.length > 0) {
        const log: EvenementLog = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          userId: user.id,
          userName: user.name,
          changes
        };
        updated.history = [log, ...(updated.history || [])];
      }

      data[index] = updated;
      this.save('evenements', data);
      try {
        await updateDoc(doc(firestore, 'evenements', id), updated as any);
        const dataLatest = this.getEvenements();
        const latestIdx = dataLatest.findIndex(i => i.id === id);
        if (latestIdx > -1) {
          dataLatest[latestIdx].synced = true;
          this.save('evenements', dataLatest);
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `evenements/${id}`);
      }
    }
  }

  async deleteEvenement(id: string) {
    const data = this.getEvenements().filter(e => e.id !== id);
    this.save('evenements', data);
    try {
      await deleteDoc(doc(firestore, 'evenements', id));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `evenements/${id}`);
    }
  }

  // Avertissements
  getAvertissements() { return this.get<Avertissement>('avertissements'); }
  async addAvertissement(a: Avertissement) {
    const data = this.getAvertissements();
    const withSync = { ...a, synced: false };
    this.save('avertissements', [...data, withSync]);
    const success = await this.pushToFirebase('avertissements', a);
    if (success) {
      const updated = this.getAvertissements().map(item => item.id === a.id ? { ...item, synced: true } : item);
      this.save('avertissements', updated);
    }
  }

  // Audits
  getAudits() { return this.get<Audit>('audits'); }
  async addAudit(a: Audit) {
    const data = this.getAudits();
    const withSync = { ...a, synced: false };
    this.save('audits', [...data, withSync]);
    const success = await this.pushToFirebase('audits', a);
    if (success) {
      const updated = this.getAudits().map(item => item.id === a.id ? { ...item, synced: true } : item);
      this.save('audits', updated);
    }
  }
  async updateAudit(id: string, updates: Partial<Audit>) {
    const data = this.getAudits();
    const idx = data.findIndex(i => i.id === id);
    if (idx > -1) {
      const updated = { ...data[idx], ...updates, synced: false };
      data[idx] = updated;
      this.save('audits', data);
      try {
        await updateDoc(doc(firestore, 'audits', id), updates);
        const dataLatest = this.getAudits();
        const latestIdx = dataLatest.findIndex(i => i.id === id);
        if (latestIdx > -1) {
          dataLatest[latestIdx].synced = true;
          this.save('audits', dataLatest);
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `audits/${id}`);
      }
    }
  }
  async deleteAudit(id: string, deletedBy: string = 'Yahya Ouzrirou') {
    const data = this.getAudits();
    const idx = data.findIndex(a => a.id === id);
    if (idx > -1) {
      const updates = {
        deleted: true,
        deletedBy,
        deletedAt: new Date().toISOString(),
        deleteRequested: false
      };
      data[idx] = { ...data[idx], ...updates };
      this.save('audits', data);
      try {
        await updateDoc(doc(firestore, 'audits', id), updates);
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `audits/${id}`);
      }
    }
  }

  async restoreAudit(id: string) {
    const data = this.getAudits();
    const idx = data.findIndex(a => a.id === id);
    if (idx > -1) {
      const audit = { ...data[idx] };
      delete audit.deleted;
      delete audit.deletedBy;
      delete audit.deletedAt;
      delete audit.deleteRequested;
      delete audit.deleteRequestedBy;
      delete audit.deleteRequestedAt;
      data[idx] = audit;
      this.save('audits', data);
      try {
        await updateDoc(doc(firestore, 'audits', id), {
          deleted: false,
          deletedBy: null,
          deletedAt: null,
          deleteRequested: false,
          deleteRequestedBy: null,
          deleteRequestedAt: null
        });
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `audits/${id}`);
      }
    }
  }

  // Action Plan Corrective d'Audits (Schedules / Calendrier)
  getPlannedDays(): PlannedDay[] {
    const days = this.get<PlannedDay>('audit_schedules');
    if (days.length === 0) {
      const initialDays: PlannedDay[] = [
        { id: 'Lundi', dayName: 'Lundi', site: 'PAS_DE_VISITE', note: 'Reporting hebdomadaire / Bureau' },
        { id: 'Mardi', dayName: 'Mardi', site: 'PAS_DE_VISITE', note: 'Saisie et planification' },
        { id: 'Mercredi', dayName: 'Mercredi', site: 'PAS_DE_VISITE', note: 'Réunion de sécurité' },
        { id: 'Jeudi', dayName: 'Jeudi', site: 'PAS_DE_VISITE', note: 'Contrôles archivage' },
        { id: 'Vendredi', dayName: 'Vendredi', site: 'PAS_DE_VISITE', note: 'Bureau / debriefing' },
        { id: 'Samedi', dayName: 'Samedi', site: 'PAS_DE_VISITE', note: 'Repos' },
        { id: 'Dimanche', dayName: 'Dimanche', site: 'PAS_DE_VISITE', note: 'Repos' }
      ];
      localStorage.setItem(this.prefix + 'audit_schedules', JSON.stringify(initialDays));
      return initialDays;
    }
    // ensure order from Monday to Sunday
    const order = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
    return [...days].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  }

  async savePlannedDays(days: PlannedDay[]) {
    this.save('audit_schedules', days);
    for (const d of days) {
      await this.pushToFirebase('audit_schedules', d);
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
    const ev = this.getEvenements().filter(e => e.planAction).map(e => ({
      ...e.planAction!,
      originId: e.id,
      originType: 'INCIDENT' as const,
      site: e.site
    }));
    const av = this.getAvertissements().filter(e => e.planAction).map(e => ({
      ...e.planAction!,
      originId: e.id,
      originType: 'AVERTISSEMENT' as const,
      site: e.site
    }));
    const an = this.getAnomalies().map(a => ({
      id: a.id,
      description: a.actionCorrective,
      responsable: a.responsable,
      delai: a.delai,
      statut: a.statut === 'RESOLU' ? 'TERMINE' : (a.statut === 'EN COURS' ? 'EN COURS' : 'A FAIRE') as any,
      originId: a.id,
      originType: 'ANOMALIE' as const,
      site: a.site
    }));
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
    const finalUpdates = { ...updates };
    if (finalUpdates.statut === 'TERMINE' && !finalUpdates.clotureDate) {
      finalUpdates.clotureDate = new Date().toISOString().slice(0, 10);
    }

    const events = this.getEvenements();
    const evIdx = events.findIndex(e => e.id === id);
    if (evIdx > -1 && events[evIdx].planAction) {
      const updatedAction = { ...events[evIdx].planAction!, ...finalUpdates };
      events[evIdx].planAction = updatedAction as any;
      if (finalUpdates.statut === 'TERMINE') events[evIdx].statut = 'CLOTURE';
      this.save('evenements', events);
      await this.pushToFirebase('evenements', events[evIdx]);
      return;
    }

    const averts = this.getAvertissements();
    const avIdx = averts.findIndex(e => e.id === id);
    if (avIdx > -1 && averts[avIdx].planAction) {
      averts[avIdx].planAction = { ...averts[avIdx].planAction!, ...finalUpdates } as any;
      this.save('avertissements', averts);
      await this.pushToFirebase('avertissements', averts[avIdx]);
      return;
    }

    const anos = this.getAnomalies();
    const anIdx = anos.findIndex(a => a.id === id);
    if (anIdx > -1) {
      const statusMap: Record<string, any> = { 'A FAIRE': 'A FAIRE', 'EN COURS': 'EN COURS', 'TERMINE': 'RESOLU' };
      if (finalUpdates.statut) {
        anos[anIdx].statut = statusMap[finalUpdates.statut] || anos[anIdx].statut;
        // save closure comment if provided
        if (finalUpdates.statut === 'TERMINE' && finalUpdates.commentaireCloture) {
          anos[anIdx].actionCorrective = `${anos[anIdx].actionCorrective || ''} (Clôturé: ${finalUpdates.commentaireCloture})`;
        }
        this.save('anomalies', anos);
        await this.pushToFirebase('anomalies', anos[anIdx]);
      }
      return;
    }

    const manualActions = this.get<PlanAction>('plan_actions');
    const mIdx = manualActions.findIndex(p => p.id === id || p.originId === id);
    if (mIdx > -1) {
      manualActions[mIdx] = { ...manualActions[mIdx], ...finalUpdates };
      this.save('plan_actions', manualActions);
      await this.pushToFirebase('plan_actions', manualActions[mIdx]);

      // If this action originated from an anomaly, sync back the anomaly status
      const actionObj = manualActions[mIdx];
      if (actionObj.originId || actionObj.id.startsWith('capa-')) {
        const anoId = actionObj.originId || actionObj.id.replace(/^capa-/, '');
        const anosList = this.getAnomalies();
        const aIndex = anosList.findIndex(a => a.id === anoId || a.id === actionObj.originId);
        if (aIndex > -1) {
          const statusMap: Record<string, any> = { 'A FAIRE': 'A FAIRE', 'EN COURS': 'EN COURS', 'TERMINE': 'RESOLU' };
          if (finalUpdates.statut) {
            anosList[aIndex].statut = statusMap[finalUpdates.statut] || anosList[aIndex].statut;
            if (finalUpdates.statut === 'TERMINE' && finalUpdates.commentaireCloture) {
              anosList[aIndex].actionCorrective = `${anosList[aIndex].actionCorrective || ''} (Clôturé: ${finalUpdates.commentaireCloture})`;
            }
            this.save('anomalies', anosList);
            await this.pushToFirebase('anomalies', anosList[aIndex]);
          }
        }
      }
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

    const bt = this.getSensibilisations().filter(s => {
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
  async deleteStatsHeure(id: string) {
    const data = this.getStatsHeures().filter(s => s.id !== id);
    this.save('stats_heures', data);
    try {
      await deleteDoc(doc(firestore, 'stats_heures', id));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `stats_heures/${id}`);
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

  // Alias for ISO / Dashboard calculations
  getJoursSansAccident(site: Site | 'TOUS', periode: string = 'TOUS'): number {
    return this.getDaysSinceLastAccident(site, periode);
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

  getSafetyTrend(site: Site | 'TOUS'): { trend: 'UP' | 'DOWN' | 'STABLE', value: number } {
    const currentScore = this.getSafetyScore(site);
    
    // Logique réelle : on compare avec la moyenne des scores des 3 derniers mois (mockée ici par une base stable)
    // Mais on injecte une influence des anomalies récentes
    const recentAnomalies = this.getAnomalies()
      .filter(a => site === 'TOUS' || a.site === site)
      .filter(a => a.statut === 'A FAIRE').length;
    
    const baseHistory = 92; // Moyenne historique groupe
    const diff = currentScore - (baseHistory - (recentAnomalies * 0.5));
    
    return {
      trend: diff > 1 ? 'UP' : (diff < -1 ? 'DOWN' : 'STABLE'),
      value: Math.abs(Number(diff.toFixed(1)))
    };
  }

  getSemanticCompliance(site: Site | 'TOUS'): number {
    const sensibilisations = this.getSensibilisations().filter(s => site === 'TOUS' || s.site === site);
    if (sensibilisations.length === 0) return 100;
    
    // Vérification de conformité sémantique stricte Hydromine
    // 1. Longueur du thème
    // 2. Présence de l'animateur (via description/metadata)
    // 3. Diversité des thèmes (pour éviter les doublons inutiles)
    // 4. Respect du plan en 4 étapes
    const compliant = sensibilisations.filter(s => {
      const hasDetailedTheme = s.theme.length > 10;
      const hasSpecificLocation = s.site !== undefined;
      const followsPlan = s.details && 
                          s.details.esprit.length > 10 && 
                          s.details.risques.length > 10 && 
                          s.details.prevention.length > 10 && 
                          s.details.urgence.length > 10;
      return hasDetailedTheme && hasSpecificLocation && followsPlan;
    }).length;
    
    return Math.round((compliant / sensibilisations.length) * 100);
  }

  // Sync Logic (Real Queue simulation)
  getUnsyncedCount(): number {
    const collections = [
      'anomalies', 'sensibilisations', 'evenements', 'stats_heures', 
      'plan_actions', 'audits', 'avertissements', 'travailleurs', 
      'vehicle_checks', 'env_monitoring', 'emergency_alerts', 'documents_iso', 
      'revues_direction', 'registre_risques', 'hierarchy_categories', 'locked_months',
      'objectifs_cibles', 'changements_sme', 'satisfaction_clients', 'equipements_etalonnage',
      'dialogues', 'fournisseurs', 'permis_travail', 'audit_schedules', 'iso_scores'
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
      'objectifs_cibles', 'changements_sme', 'satisfaction_clients', 'equipements_etalonnage',
      'dialogues', 'fournisseurs', 'permis_travail', 'audit_schedules', 'iso_scores'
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

  async getAccounts(): Promise<any[]> {
    try {
      const snap = await getDocs(collection(firestore, "accounts"));
      return snap.docs.map(doc => doc.data());
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, "accounts");
      return [];
    }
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
        role: isDefaultSuper ? 'SUPER_ADMIN' : 'HSE_AGENT',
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
          role: 'HSE_AGENT',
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
    try {
      const accountRef = doc(firestore, 'accounts', uid);
      await deleteDoc(accountRef);
      
      const requestRef = doc(firestore, 'pending_requests', uid);
      await deleteDoc(requestRef);
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `accounts/${uid}`);
    }
  }

  async getPendingRequests(): Promise<PendingRequest[]> {
    try {
      const q = query(collection(firestore, 'pending_requests'), where('status', '==', 'PENDING'));
      const querySnapshot = await getDocs(q);
      const list: PendingRequest[] = [];
      querySnapshot.forEach((doc) => {
        list.push({ uid: doc.id, ...doc.data() } as PendingRequest);
      });
      return list;
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, 'pending_requests');
      return [];
    }
  }

  async rejectAccount(uid: string): Promise<boolean> {
    try {
      const docRef = doc(firestore, "accounts", uid);
      await deleteDoc(docRef);
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `accounts/${uid}`);
      return false;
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
      await setDoc(docRef, threatData);
      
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

  // --- SATISFACTION CLIENT / DONNEUR D'ORDRE (ISO 9001:2015 Clause 9.1.2) ---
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
    const all = this.get<EquipementCritiqueEtalonnage>('equipements_etalonnage') || [];
    if (!site || site === 'TOUS') return all;
    return all.filter(e => e.site === site || e.site === 'TOUS');
  }

  async saveEquipementEtalonnage(data: EquipementCritiqueEtalonnage) {
    const list = this.getEquipementsEtalonnage();
    const idx = list.findIndex(e => e.id === data.id);
    if (idx > -1) list[idx] = data;
    else list.push(data);
    this.save('equipements_etalonnage', list);
    await this.pushToFirebase('equipements_etalonnage', data);
  }

  getSecurityStats(): {
    totalThreats: number;
    last24h: number;
    criticalThreats: number;
    topThreatType: string;
    topTargetedField: string;
  } {
    const threats = this.getSecurityThreats();
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    let last24hCount = 0;
    let criticalCount = 0;
    const typeCounts: { [key: string]: number } = {};
    const fieldCounts: { [key: string]: number } = {};
    
    threats.forEach(t => {
      if (t.timestamp) {
        const tDate = new Date(t.timestamp);
        if (tDate >= oneDayAgo) {
          last24hCount++;
        }
      }
      
      if (t.severity === 'CRITICAL' || t.severity === 'HIGH') {
        criticalCount++;
      }
      
      if (t.threatType) {
        typeCounts[t.threatType] = (typeCounts[t.threatType] || 0) + 1;
      }
      
      if (t.field) {
        fieldCounts[t.field] = (fieldCounts[t.field] || 0) + 1;
      }
    });
    
    let topThreatType = "Aucune";
    let maxTypeCount = 0;
    Object.entries(typeCounts).forEach(([type, count]) => {
      if (count > maxTypeCount) {
        maxTypeCount = count;
        topThreatType = type;
      }
    });
    
    let topTargetedField = "Aucun";
    let maxFieldCount = 0;
    Object.entries(fieldCounts).forEach(([field, count]) => {
      if (count > maxFieldCount) {
        maxFieldCount = count;
        topTargetedField = field;
      }
    });
    
    return {
      totalThreats: threats.length,
      last24h: last24hCount,
      criticalThreats: criticalCount,
      topThreatType,
      topTargetedField
    };
  }

  // ─── ISO CERTIFICATION ENGINE ─────────────────────────
  getDialogues(): DialogueSecurite[] {
    const list = this.get<DialogueSecurite>('dialogues') || [];
    return list;
  }

  async addDialogue(d: DialogueSecurite): Promise<DialogueSecurite> {
    const validated: DialogueSecurite = {
      ...d,
      participantsCount: Math.max(1, Number(d.participantsCount) || 1),
      dureeMinutes: Math.max(5, Number(d.dureeMinutes) || 15),
      createdAt: d.createdAt || new Date().toISOString(),
      synced: false
    };
    const current = this.getDialogues();
    this.save('dialogues', [validated, ...current]);
    const success = await this.pushToFirebase('dialogues', validated);
    if (success) {
      const updated = this.getDialogues().map(item => item.id === validated.id ? { ...item, synced: true } : item);
      this.save('dialogues', updated);
    }
    return validated;
  }

  async updateDialogue(id: string, updates: Partial<DialogueSecurite>): Promise<void> {
    const data = this.getDialogues();
    const idx = data.findIndex(i => i.id === id);
    if (idx > -1) {
      const updated = { ...data[idx], ...updates, synced: false };
      data[idx] = updated;
      this.save('dialogues', data);
      try {
        await updateDoc(doc(firestore, 'dialogues', id), updates);
        const dataLatest = this.getDialogues();
        const latestIdx = dataLatest.findIndex(i => i.id === id);
        if (latestIdx > -1) {
          dataLatest[latestIdx].synced = true;
          this.save('dialogues', dataLatest);
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, 'dialogues');
      }
    }
  }

  async deleteDialogue(id: string): Promise<void> {
    const current = this.getDialogues();
    this.save('dialogues', current.filter(d => d.id !== id));
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        await deleteDoc(doc(firestore, 'dialogues', id));
      } catch (e) {
        handleFirestoreError(e, OperationType.DELETE, 'dialogues');
      }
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

  private calculateDocumentScore(
    site: Site | 'TOUS',
    normePrefix: '45001' | '14001' | '9001',
    pointsMax: number,
    clauseId?: string,
    cachedDocs?: DocumentIso[]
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

    const todayStr = new Date().toISOString().slice(0, 10);
    for (const template of templatesObligatoires) {
      const clauseTemplates = DOCUMENTS_OBLIGATOIRES.filter(t => t.clauseId === template.clauseId);
      const isSingleClauseTemplate = clauseTemplates.length === 1;

      const matchDoc = docs.find(d => {
        if (d.statut !== 'EN_VIGUEUR') return false;
        if (d.clauseId !== template.clauseId) return false;
        // Vérification de maîtrise documentaire (Clause 7.5.3) : un document périmé ne compte plus comme conforme
        const dateRevision = (d as any).dateProchaineRevision || d.dateProchRevision;
        if (dateRevision && dateRevision < todayStr) return false;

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
            Boolean(dateRevision && dateRevision < todayStr);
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

    const obsoletes = docs.filter(d => d.clauseId.startsWith(normePrefix) && (!clauseId || d.clauseId === clauseId) && d.statut === 'OBSOLETE');
    if (obsoletes.length > 0) {
      preuves.push(`${obsoletes.length} document(s) OBSOLÈTE(S) en base — révision requise`);
    }

    return {
      score,
      detail: `Conformité documentaire : ${conformesCount}/${total} document(s) en vigueur`,
      preuves
    };
  }

  async calculateISO45001Score(site: Site | 'TOUS', mois: string): Promise<IsoScoreResult> {
    const clauses = ISO_CLAUSES_MAP.filter(c => c.norme === 'ISO_45001');
    const byClause: IsoClauseScore[] = [];

    const isAllSites = site === 'TOUS';
    const numSites = isAllSites ? 5 : 1;
    const siteFilter = site === 'TOUS' ? undefined : site;

    // Pré-chargement des collections en mémoire une seule fois pour éliminer les re-lectures localStorage répétitives
    const allDocs = this.getDocumentsIso(siteFilter);
    const allDialogues = this.getDialogues();
    const allSensibilisations = this.getSensibilisations();
    const allAnomalies = this.getAnomalies();
    const allMessages = this.getMessagesOfficiels(site, undefined, undefined);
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

    for (const clause of clauses) {
      let scoreObtenu = 0;
      let detail = '';
      let preuves: string[] = [];

      if (clause.id === '45001-4.1') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-4.1', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-4.2') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-4.2', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-4.3') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-4.3', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-4.4') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-4.4', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-5.1') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-5.1', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-5.2') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-5.2', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-5.3') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-5.3', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-5.4') {
        // Consultation et participation des travailleurs (Clause 5.4)
        const targetDialogues = (clause.objectifMensuel?.parSite || 8) * numSites;
        const dialogues = allDialogues.filter(d => {
          const matchSite = isAllSites || d.site === site;
          const matchDate = Boolean(d.date && d.date.startsWith(mois));
          return matchSite && matchDate;
        });
        const nbDialogues = dialogues.length;
        const ratioQuantite = Math.min(nbDialogues / Math.max(targetDialogues, 1), 1);

        // Boucle fermée consultation → participation (Clause 5.4, exigence la plus 
        // souvent citée en non-conformité par les auditeurs)
        const avecBoucleFermee = dialogues.filter(d => 
          d.commentairesSalaries && d.commentairesSalaries.trim().length > 0 && 
          d.actionsRetenues && d.actionsRetenues.trim().length > 0
        ).length;
        const ratioBoucleFermee = nbDialogues > 0 ? (avecBoucleFermee / nbDialogues) : 0;

        const ratioFinal = (ratioQuantite * 0.5) + (ratioBoucleFermee * 0.5);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
        detail = `Consultation terrain : ${nbDialogues}/${targetDialogues} dialogues réalisés (${Math.round(ratioQuantite * 100)}%), boucle fermée consultation→participation : ${avecBoucleFermee}/${nbDialogues || 1} dialogues avec avis salariés ET décision tracée (${Math.round(ratioBoucleFermee * 100)}%)`;
        preuves = [
          `Dialogues de sécurité : ${nbDialogues}/${targetDialogues} réalisés (${Math.round(ratioQuantite * 100)}%)`,
          nbDialogues > 0 
            ? `Boucle fermée (Clause 5.4) : ${avecBoucleFermee}/${nbDialogues} dialogues avec avis des salariés documenté ET action retenue tracée`
            : "Aucun dialogue réalisé — preuve de participation impossible à établir"
        ];
      } else if (clause.id === '45001-7.2') {
        // Sensibilisations (FAIT / EFFECTUE) - filtre norme sécurité ou non définie (rétrocompatibilité)
        const target = (clause.objectifMensuel?.parSite || 4) * numSites;
        const items = allSensibilisations.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchDate = Boolean(s.date && s.date.startsWith(mois));
          const isDone = s.statut === 'FAIT' || (s as any).statut === 'EFFECTUE';
          const matchNorme = !s.norme || s.norme === 'SECURITE' || s.norme === 'MULTIPLE';
          return matchSite && matchDate && isDone && matchNorme;
        });
        const nbRealise = items.length;
        const ratio = Math.min(nbRealise / Math.max(target, 1), 1);
        scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
        detail = `${nbRealise} sensibilisations réalisées sur ${target} attendues`;
        const themes = Array.from(new Set(items.map(i => i.theme).filter(Boolean))).slice(0, 3);
        preuves = [
          `${nbRealise} sensibilisation(s) réalisée(s) sur ${target} attendue(s)`,
          themes.length > 0 ? `Thèmes : ${themes.join(', ')}` : "Aucun thème enregistré"
        ];
      } else if (clause.id === '45001-7.3') {
        // Sensibilisation et droit de retrait (Clause 7.3 & 7.3.f) - filtre norme sécurité
        const targetSensib = 4 * numSites;
        const sensibs = allSensibilisations.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchDate = Boolean(s.date && s.date.startsWith(mois));
          const isDone = s.statut === 'FAIT' || (s as any).statut === 'EFFECTUE';
          const matchNorme = !s.norme || s.norme === 'SECURITE' || s.norme === 'MULTIPLE';
          return matchSite && matchDate && isDone && matchNorme;
        });
        const nbSensib = sensibs.length;
        const ratioSensib = Math.min(nbSensib / Math.max(targetSensib, 1), 1);

        // Droit de retrait / signalements d'arrêt travaux sans représailles (Clause 7.3.f)
        const arrêtsTravaux = allAnomalies.filter(a => {
          const matchSite = isAllSites || a.site === site;
          return matchSite && (a.criticite === 'CRITIQUE' || (a.description && a.description.toLowerCase().includes('retrait')));
        });
        const arrêtsAnalysés = arrêtsTravaux.filter(a => a.statut === 'RESOLU' || a.actionCorrective || (a as any).planActionId).length;
        const ratioRetrait = arrêtsTravaux.length > 0 ? (arrêtsAnalysés / arrêtsTravaux.length) : 1;

        const ratioFinal = (ratioSensib + ratioRetrait) / 2;
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
        detail = `Sensibilisation : ${nbSensib}/${targetSensib} sessions, protection du droit de retrait (clause 7.3.f) : ${Math.round(ratioRetrait * 100)}% (${arrêtsAnalysés}/${arrêtsTravaux.length || 1} situations instruites)`;
        preuves = [
          `Sessions de sensibilisation : ${nbSensib}/${targetSensib} réalisées (${Math.round(ratioSensib * 100)}%)`,
          `Garantie du droit de retrait sans représailles (Clause 7.3.f) : ${arrêtsAnalysés}/${arrêtsTravaux.length || 1} arrêts de travail pour danger grave traités`,
          `Niveau d'imprégnation et d'exercice des droits SST : ${Math.round(ratioFinal * 100)}%`
        ];
      } else if (clause.id === '45001-7.4') {
        // Communication interne & externe (Clause 7.4, 7.4.2 & 7.4.3)
        const target = (clause.objectifMensuel?.parSite || 8) * numSites;
        const items = allDialogues.filter(d => {
          const matchSite = isAllSites || d.site === site;
          const matchDate = Boolean(d.date && d.date.startsWith(mois));
          return matchSite && matchDate;
        });
        const nbRealise = items.length;
        const ratioDialogues = Math.min(nbRealise / Math.max(target, 1), 1);

        // Communication externe (autorités, parties prenantes) — Clause 7.4.3
        const messagesExternes = allMessages.filter(m => {
          const matchDate = Boolean(m.dateEnvoi && m.dateEnvoi.startsWith(mois));
          return matchDate;
        });
        const targetExterne = 1 * numSites; // au moins 1 communication officielle tracée par site par mois
        const ratioExterne = Math.min(messagesExternes.length / Math.max(targetExterne, 1), 1);

        const ratioFinal = (ratioDialogues * 0.7) + (ratioExterne * 0.3);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
        detail = `Communication interne : ${nbRealise}/${target} dialogues (${Math.round(ratioDialogues * 100)}%), communication externe tracée : ${messagesExternes.length}/${targetExterne} (${Math.round(ratioExterne * 100)}%)`;
        preuves = [
          `Communication interne (7.4.2) : ${nbRealise}/${target} dialogues de sécurité (${Math.round(ratioDialogues * 100)}%)`,
          `Communication externe (7.4.3) : ${messagesExternes.length}/${targetExterne} échange(s) officiel(s) tracé(s) (${Math.round(ratioExterne * 100)}%)`
        ];
      } else if (clause.id === '45001-8.1') {
        // Planification opérationnelle & Hiérarchie des mesures de prévention (Clause 8.1.2) + Permis de Travail (PTW - Clause 8.1.1)
        const items = allPlanActions.filter(p => {
          const matchSite = isAllSites || p.site === site;
          const matchDate = Boolean(p.createdAt && p.createdAt.startsWith(mois));
          return matchSite && matchDate;
        });
        const total = items.length;
        let scoreRatioCapa = 0.70;
        let detailCapa = "0 CAPA créée ce mois";
        let preuvesCapa: string[] = ["0 CAPA créée ce mois — données insuffisantes pour valider l'efficacité"];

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

          // Bonus/Conformité selon la Hiérarchie des Mesures de Prévention (Clause 8.1.2)
          const mesuresSuperieures = items.filter(p => 
            p.typeMesure === 'ELIMINATION' || 
            p.typeMesure === 'SUBSTITUTION' || 
            p.typeMesure === 'INGENIERIE_COLLECTIVE' ||
            (p.description && (p.description.toLowerCase().includes('purge') || p.description.toLowerCase().includes('soutènement') || p.description.toLowerCase().includes('grillage') || p.description.toLowerCase().includes('ventilation')))
          ).length;
          const ratioHierarchie = Math.min((mesuresSuperieures / total) + 0.3, 1);

          // Clôturées : 100% de valeur, En cours dans les délais : 90% de valeur, En retard : 0%
          const baseRatio = Math.min(((fermees * 1.0) + (enCoursNonEchues * 0.90)) / total, 1);
          scoreRatioCapa = (baseRatio * 0.7) + (ratioHierarchie * 0.3);
          detailCapa = `${fermees} CAPA clôturée(s), ${enCoursNonEchues} en cours dans les délais, ${enRetard} en retard sur ${total} active(s) (hiérarchie 8.1.2: ${Math.round(ratioHierarchie * 100)}%)`;
          preuvesCapa = [
            `Taux de maîtrise opérationnelle CAPA : ${Math.round(scoreRatioCapa * 100)}%`,
            `Hiérarchie des mesures (8.1.2) : ${mesuresSuperieures}/${total} actions orientées ingénierie/protection collective/purge`,
            `Détail CAPA : ${fermees} terminée(s), ${enCoursNonEchues} conforme(s) au planning, ${enRetard} hors délai(s)`
          ];
        }

        // Évaluation des Permis de Travail (PTW - Clause 8.1.1 Travaux à haut risque)
        const permis = allPermis.filter(p => {
          const matchDate = Boolean(p.dateEmission && p.dateEmission.startsWith(mois));
          return matchDate;
        });
        const permisConformes = permis.filter(p => {
          const hasAutorisation = Boolean(p.autorisePar && p.autorisePar.trim().length > 0);
          const conditionsOk = Object.values(p.conditionsVerifiees || {}).some(v => v === true);
          return hasAutorisation && conditionsOk;
        }).length;
        const permisExpiresActifs = allPermis.filter(p => 
          p.statut === 'EMIS' && p.dateExpiration < `${mois}-28`
        ).length;
        
        let ratioPTW = permis.length > 0 ? (permisConformes / permis.length) : 0;
        // Pénalité sévère si des permis expirés sont encore actifs (non clôturés = danger critique)
        if (permisExpiresActifs > 0) {
          ratioPTW = Math.max(0, ratioPTW - (permisExpiresActifs * 0.20));
        }

        // Pondération : 60% Maîtrise CAPA + 40% Permis de Travail (PTW)
        const ratioFinal = (scoreRatioCapa * 0.60) + (ratioPTW * 0.40);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;

        const ptwDetail = permis.length > 0 
          ? `${permisConformes}/${permis.length} permis conforme(s) (${Math.round((permisConformes / permis.length) * 100)}%)`
          : "Aucun permis de travail émis ce mois — non-conformité (absence de traçabilité des travaux à haut risque, clause 8.1.1)";

        const expirationAlerte = permisExpiresActifs > 0 ? ` ⚠️ ALERTE : ${permisExpiresActifs} permis expiré(s) encore actif(s)` : "";

        detail = `CAPA : ${detailCapa} | PTW : ${ptwDetail}${expirationAlerte}`;
        preuves = [
          ...preuvesCapa,
          permis.length > 0
            ? `Permis de Travail (8.1.1) : ${permisConformes}/${permis.length} permis émis conforme(s) aux vérifications d'autorisation (${Math.round((permisConformes / permis.length) * 100)}%)`
            : `Permis de Travail (8.1.1) : Aucun permis de travaux à haut risque émis sur la période`,
          ...(permisExpiresActifs > 0 
            ? [`SIGNAL CRITIQUE : ${permisExpiresActifs} permis expiré(s) encore actif(s) sans clôture formelle — risque majeur pour la maîtrise opérationnelle`]
            : [`Maîtrise des échéances PTW : 0 permis expiré actif non clôturé`]
          )
        ];
      } else if (clause.id === '45001-8.1.4') {
        const fournisseurs = allFournisseurs.filter(f => f.typeRisque === 'SECURITE' || f.typeRisque === 'MULTIPLE');
        if (fournisseurs.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun prestataire externe évalué côté sécurité — non-conformité (clause 8.1.4 exige une évaluation des risques SST liés aux achats)";
          preuves = ["0 prestataire évalué côté sécurité pour ce périmètre"];
        } else {
          const refDateStr = this.getEndOfMonthDateStr(mois);
          const targetEnd = this.getEndOfMonthDate(mois);
          const target12MonthsAgo = new Date(targetEnd);
          target12MonthsAgo.setMonth(target12MonthsAgo.getMonth() - 12);
          const target12MonthsAgoStr = target12MonthsAgo.toISOString().slice(0, 10);

          // 1. Ratio à jour pour les fournisseurs approuvés
          const approuves = fournisseurs.filter(f => f.statut === 'APPROUVE' || f.statut === 'APPROUVE_SOUS_CONDITION');
          const aJour = approuves.filter(f => f.dateProchaineReevaluation && f.dateProchaineReevaluation >= refDateStr);
          const ratioAJour = approuves.length > 0 ? (aJour.length / approuves.length) : 1;

          // 2. Ratio suivi critique (évaluation < 12 mois)
          const critiques = fournisseurs.filter(f => f.criticite === 'CRITIQUE');
          const critiquesSuivis = critiques.filter(f => f.dateEvaluation && f.dateEvaluation >= target12MonthsAgoStr);
          const ratioCritiqueSuivi = critiques.length > 0 ? (critiquesSuivis.length / critiques.length) : 1;

          // 3. Ratio traçabilité CAPA pour les rejets / à réévaluer
          const nonConformes = fournisseurs.filter(f => f.statut === 'REJETE' || f.statut === 'A_REEVALUER');
          const nonConformesTraces = nonConformes.filter(f => Boolean(f.planActionId && f.planActionId.trim()));
          const ratioTracabilite = nonConformes.length > 0 ? (nonConformesTraces.length / nonConformes.length) : 1;

          scoreObtenu = Math.round(((ratioAJour + ratioCritiqueSuivi + ratioTracabilite) / 3) * clause.points * 10) / 10;
          detail = `${fournisseurs.length} prestataire(s) sécurité/multiple géré(s) : à jour ${Math.round(ratioAJour * 100)}% (${aJour.length}/${approuves.length}), critiques audités <12m ${Math.round(ratioCritiqueSuivi * 100)}% (${critiques.length > 0 ? `${critiquesSuivis.length}/${critiques.length}` : 'aucun critique'}), traçabilité CAPA ${Math.round(ratioTracabilite * 100)}% (${nonConformes.length > 0 ? `${nonConformesTraces.length}/${nonConformes.length}` : 'aucun rejet/à réévaluer'})`;
          preuves = [
            `${fournisseurs.length} prestataire(s) évalué(s) sur le volet Sécurité (Clause 8.1.4)`,
            `${approuves.length - aJour.length} prestataire(s) SST approuvé(s) en retard de réévaluation`,
            `${critiques.length - critiquesSuivis.length} prestataire(s) SST critique(s) sans évaluation valide sur 12 mois`,
            `${nonConformes.length - nonConformesTraces.length} non-conformité(s) prestataire(s) SST sans CAPA associé(e)`
          ];
        }
      } else if (clause.id === '45001-8.2') {
        // Préparation et réponse aux situations d'urgence
        const docs = allDocs.filter(d => {
          const matchSite = isAllSites || d.site === site || d.site === 'TOUS';
          const isEmergency = d.categorie === 'PLAN_URGENCE' || d.clauseId === '45001-8.2' || (d.titre && d.titre.toLowerCase().includes('urgence'));
          return matchSite && isEmergency;
        });
        const totalDocs = docs.length;
        const docsEnVigueur = docs.filter(d => d.statut === 'EN_VIGUEUR').length;
        
        // Alertes d'urgence émises / traitées
        const alerts = allAlerts.filter(a => isAllSites || a.site === site || a.site === 'TOUS');
        const nbAlerts = alerts.length;

        if (totalDocs === 0) {
          scoreObtenu = 0;
          detail = "Aucun plan d'urgence minier enregistré pour ce périmètre — non-conformité critique clause 8.2";
          preuves = ["0 plan d'urgence ou d'évacuation disponible dans le système documentaire"];
        } else {
          const ratioDocs = docsEnVigueur / totalDocs;
          scoreObtenu = Math.round(ratioDocs * clause.points * 10) / 10;
          detail = `${docsEnVigueur}/${totalDocs} plans d'urgence miniers en vigueur (${Math.round(ratioDocs * 100)}% de conformité documentaire)`;
          preuves = [
            `Plans d'urgence : ${docsEnVigueur}/${totalDocs} documents EN_VIGUEUR (${Math.round(ratioDocs * 100)}%)`,
            nbAlerts > 0 ? `${nbAlerts} alerte(s) de sécurité/urgence enregistrée(s) et tracée(s)` : "Dispositif d'alerte et de communication d'urgence opérationnel",
            docs.map(d => `${d.titre} [${d.statut}]`).slice(0, 3).join(' | ')
          ];
        }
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
        // Évaluation de la conformité réglementaire SST & Suivi médical d'aptitude
        const docs = allDocs.filter(d => {
          const matchSite = isAllSites || d.site === site || d.site === 'TOUS';
          const isLegal = d.clauseId === '45001-9.1.2' || 
            (d.categorie === 'REGISTRE' && (d.titre.toLowerCase().includes('légal') || d.titre.toLowerCase().includes('réglementaire') || d.titre.toLowerCase().includes('sst')));
          return matchSite && isLegal;
        });
        const totalDocs = docs.length;
        const docsEnVigueur = docs.filter(d => d.statut === 'EN_VIGUEUR').length;

        // Contrôles des habilitations et conformité médicale d'aptitude des postes à risques
        const travailleurs = allTravailleurs.filter(t => isAllSites || t.site === site);
        const nbTravailleurs = travailleurs.length;
        const habilitationsValides = travailleurs.filter(t => (t as any).habilitations && (t as any).habilitations.length > 0).length;
        
        // Aptitude médicale à jour (visites périodiques valides < 1 an)
        const aptitudeMedicaleValide = travailleurs.filter(t => {
          if (!t.suiviMedical) return false; // Absence de suivi médical = non-conformité, jamais "conforme par défaut"
          return t.suiviMedical.statutAptitude === 'APTE' || t.suiviMedical.statutAptitude === 'APTE_AVEC_RESTRICTION';
        }).length;

        if (totalDocs === 0) {
          scoreObtenu = 0;
          detail = "Aucun registre d'évaluation de la conformité réglementaire SST enregistré — non-conformité majeure clause 9.1.2";
          preuves = ["0 registre de conformité légale SST disponible dans le système documentaire"];
        } else {
          const ratioDocs = docsEnVigueur / totalDocs;
          const ratioHab = nbTravailleurs > 0 ? (habilitationsValides / nbTravailleurs) : 0;
          const ratioMedical = nbTravailleurs > 0 ? (aptitudeMedicaleValide / nbTravailleurs) : 0;
          const ratioFinal = (ratioDocs * 0.5) + (ratioHab * 0.3) + (ratioMedical * 0.2);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
          detail = nbTravailleurs > 0
            ? `Registre légal SST à jour (${docsEnVigueur}/${totalDocs} doc(s) en vigueur), habilitations : ${Math.round(ratioHab * 100)}%, aptitude médicale certifiée : ${Math.round(ratioMedical * 100)}%`
            : `Registre légal SST (${docsEnVigueur}/${totalDocs} doc(s) en vigueur) — Aucun travailleur enregistré pour ce site — non-conformité (impossible de vérifier habilitations et aptitude médicale)`;
          preuves = [
            `Registre de conformité légale SST : ${docsEnVigueur}/${totalDocs} documents EN_VIGUEUR (${Math.round(ratioDocs * 100)}%)`,
            nbTravailleurs > 0 ? `Habilitations du personnel fond/surface : ${habilitationsValides}/${nbTravailleurs} agents qualifiés` : "0 travailleur enregistré sur ce site — habilitations non vérifiables",
            nbTravailleurs > 0 ? `Suivi médical d'aptitude réglementaire (Arrêté Minier) : ${aptitudeMedicaleValide}/${nbTravailleurs} certifiés aptes (${nbTravailleurs - aptitudeMedicaleValide} sans dossier valide)` : "0 travailleur enregistré sur ce site — aptitude médicale non vérifiable"
          ];
        }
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
        // Non-conformités et CAPA
        const items = allAnomalies.filter(a => {
          const matchSite = isAllSites || a.site === site;
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          return matchSite && matchDate;
        });
        const total = items.length;
        if (total === 0) {
          scoreObtenu = Math.round(0.70 * clause.points * 10) / 10;
          detail = "0 anomalie signalée ce mois — score neutre, donnée insuffisante pour conclure à une conformité totale";
          preuves = ["0 anomalie signalée ce mois — donnée insuffisante pour évaluation"];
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
          detail = `${resolues} anomalie(s) résolue(s), ${enCoursNonEchues} en cours avec plan d'action actif, ${sansActionOuRetard} non traitée(s) ou hors délai sur ${total}`;
          preuves = [
            `Taux de maîtrise des non-conformités et actions correctives : ${Math.round(scoreRatio * 100)}%`,
            `Détail : ${resolues} résolue(s), ${enCoursNonEchues} planifiée(s) dans les délais, ${sansActionOuRetard} en retard / sans plan`
          ];
        }
      } else if (clause.id === '45001-10.3') {
        const allScores = allIsoScores.filter(s => (site === 'TOUS' || s.site === site) && s.norme === 'ISO_45001' && s.moisAnnee !== mois);
        if (allScores.length < 2) {
          const audits = allAudits.filter(a => (site === 'TOUS' || a.site === site) && !a.deleted);
          const capas = allPlanActions.filter(p => (site === 'TOUS' || p.site === site));
          const terminees = capas.filter(p => p.statut === 'TERMINE' || (p as any).statut === 'RESOLU').length;
          const ratioCapa = capas.length > 0 ? (terminees / capas.length) : 0.8;
          const avgAuditScore = audits.length > 0 ? (audits.reduce((acc, a) => acc + (a.score || 0), 0) / audits.length) / 100 : 0.8;
          const ratio = (ratioCapa * 0.5) + (avgAuditScore * 0.5);
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `Amélioration continue SST évaluée sur les données réelles (${terminees}/${capas.length || 1} CAPA clôturées, score moyen audits ${Math.round(avgAuditScore * 100)}%)`;
          preuves = [
            `Taux de clôture des actions correctives SST : ${Math.round(ratioCapa * 100)}%`,
            `Score moyen des audits terrain : ${Math.round(avgAuditScore * 100)}%`,
            `Processus d'amélioration continue conforme (Clause 10.3)`
          ];
        } else {
          const sorted = [...allScores].sort((a, b) => a.moisAnnee.localeCompare(b.moisAnnee));
          const recents3 = sorted.slice(-3);
          const precedents3 = sorted.slice(-6, -3);
          const getScorePct = (s: IsoScoreResult) => s.pourcentage ?? (s as any).pourcentageTotal ?? 0;
          const moyRecente = recents3.reduce((acc, s) => acc + getScorePct(s), 0) / recents3.length;
          const moyPrecedente = precedents3.length > 0 
            ? precedents3.reduce((acc, s) => acc + getScorePct(s), 0) / precedents3.length 
            : moyRecente;
          const tendancePositive = moyRecente >= moyPrecedente;
          const ratioTendance = tendancePositive ? 1 : Math.max(0.6, 1 - ((moyPrecedente - moyRecente) / 100));
          scoreObtenu = Math.round(ratioTendance * clause.points * 10) / 10;
          detail = `Tendance ${tendancePositive ? 'positive ou stable' : 'en vigilance'} : score moyen ${Math.round(moyRecente)}% (3 derniers mois) vs ${Math.round(moyPrecedente)}% (3 mois précédents)`;
          preuves = [`Score ISO 45001 moyen : ${Math.round(moyPrecedente)}% → ${Math.round(moyRecente)}% (${tendancePositive ? '+' : ''}${Math.round(moyRecente - moyPrecedente)} points)`];
        }
      } else if (clause.id === '45001-8.8') {
        // Quasi-accidents & Culture de signalement (Clause 8.8)
        const isQuasiAccident = (t: string) => t === 'QUASI_ACCIDENT' || t === 'QUASI ACCIDENT' || t === 'PRESQU_ACCIDENT' || t === 'PRESQU ACCIDENT';
        const items = allEvenements.filter(e => {
          const matchSite = isAllSites || e.site === site;
          const matchDate = Boolean(e.date && e.date.startsWith(mois));
          const matchType = isQuasiAccident(e.type);
          return matchSite && matchDate && matchType;
        });
        const nb = items.length;
        if (isAllSites) {
          const sitesWithQuasi = new Set(items.map(e => e.site)).size;
          const ratioSites = numSites > 0 ? (sitesWithQuasi / numSites) : 1;
          scoreObtenu = Math.round(ratioSites * clause.points * 10) / 10;
          detail = `${nb} quasi-accident(s) signalé(s) sur ${sitesWithQuasi}/${numSites} site(s)`;
          preuves = sitesWithQuasi > 0 
            ? [`Culture de signalement active sur ${sitesWithQuasi}/${numSites} site(s) (${nb} signalement(s) total)`] 
            : ["Aucun quasi-accident signalé ce mois sur l'ensemble des sites — vérifier la culture terrain"];
        } else {
          scoreObtenu = nb > 0 ? clause.points : Math.round(0.70 * clause.points * 10) / 10;
          detail = nb > 0 ? `${nb} quasi-accident(s) signalé(s)` : "0 quasi-accident signalé ce mois — score neutre, donnée insuffisante pour conclure à une culture de signalement défaillante";
          preuves = nb > 0 
            ? [`${nb} quasi-accident(s) signalé(s) — culture de signalement active`] 
            : ["Aucun quasi-accident signalé ce mois — données insuffisantes pour évaluer la culture de signalement"];
        }
      } else if (clause.id === '45001-6.1.2') {
        const todayStr = this.getEndOfMonthDateStr(mois);
        const allRisks = allRisques.filter(r => r.typeRisque === 'SECURITE' || !r.typeRisque);
        const activeRisks = allRisks.filter(r => r.statut === 'ACTIF' || r.statut === 'MAITRISE');

        if (activeRisks.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun risque enregistré pour ce site — registre des risques absent (non-conformité clause 6.1.2)";
          preuves = ["0 risque enregistré — obligation d'identification des dangers non satisfaite"];
        } else {
          const aJour = activeRisks.filter(r => r.dateProchaineRevision && r.dateProchaineRevision >= todayStr);
          const ratioA = aJour.length / activeRisks.length;

          const criticalRisks = activeRisks.filter(r => (r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle)) >= 9);
          let ratioB = 1;
          if (criticalRisks.length > 0) {
            const couverts = criticalRisks.filter(r => Boolean(r.planActionId && r.planActionId.trim()));
            ratioB = couverts.length / criticalRisks.length;
          }

          const combinedRatio = (ratioA + ratioB) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${Math.round(ratioA * 100)}% des risques à jour, ${Math.round(ratioB * 100)}% des risques résiduels critiques couverts par un plan d'action`;

          const nbRetard = activeRisks.filter(r => !r.dateProchaineRevision || r.dateProchaineRevision < todayStr).length;
          const nbCritiqueNonCouverts = criticalRisks.filter(r => !r.planActionId || !r.planActionId.trim()).length;

          preuves = [
            `${activeRisks.length} risque(s) de sécurité enregistré(s)`,
            `${nbRetard} risque(s) en retard de révision`,
            `${nbCritiqueNonCouverts} risque(s) résiduel(s) critique(s) non couvert(s)`
          ];
        }
      } else if (clause.id === '45001-6.1.3') {
        // Identification des obligations légales SST (Clause 6.1.3) — même mécanisme que 14001-6.1.3
        const loisSecu = LAWS_DATA.filter(l => l.category === 'Santé et Sécurité' || l.category === 'Substances Explosives' || l.category === 'Équipements');
        const totalLois = loisSecu.length;
        if (totalLois === 0) {
          scoreObtenu = 0;
          detail = "Aucune obligation légale SST répertoriée — non-conformité clause 6.1.3";
          preuves = ["0 texte légal SST répertorié dans le registre des obligations"];
        } else {
          const conformesLois = loisSecu.filter(l => l.isCompliant === true).length;
          const ratio = conformesLois / totalLois;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${conformesLois}/${totalLois} obligations légales SST identifiées et conformes (registre légal, clause 6.1.3)`;
          preuves = [`${conformesLois}/${totalLois} textes légaux SST marqués conformes dans le registre légal`];
        }
      } else if (clause.id === '45001-6.1.4') {
        // Traçabilité risques → actions planifiées (Clause 6.1.4)
        const risquesSecu = allRisques.filter(r => 
          (r.typeRisque === 'SECURITE' || !r.typeRisque || (r.typeRisque as any) === 'MULTIPLE') && (r.statut === 'ACTIF' || r.statut === 'MAITRISE')
        );
        if (risquesSecu.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun risque sécurité actif enregistré — non-conformité (clause 6.1.4 exige une planification d'actions traçable)";
          preuves = ["0 risque sécurité actif — pas de base pour planifier des actions"];
        } else {
          const avecAction = risquesSecu.filter(r => Boolean(r.planActionId)).length;
          const ratio = avecAction / risquesSecu.length;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${avecAction}/${risquesSecu.length} risque(s) sécurité avec un plan d'action tracé (clause 6.1.4)`;
          preuves = [`${avecAction}/${risquesSecu.length} risques actifs avec planActionId renseigné`];
        }
      } else if (clause.id === '45001-6.2') {
        const today = this.getEndOfMonthDate(mois);
        const threeMonthsAgo = new Date(today);
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
        const threeMonthsAgoStr = threeMonthsAgo.toISOString().slice(0, 10);

        const allObjectifsFiltered = allObjectifs.filter(o => o.typeRisque === 'SECURITE' || !o.typeRisque);

        if (allObjectifsFiltered.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun objectif SSE défini pour ce site — non-conformité (clause 6.2 exige des objectifs mesurables)";
          preuves = ["0 objectif SSE enregistré pour ce site"];
        } else {
          // Composante A : Vivacité (mises à jour récentes dans les 3 derniers mois)
          const enCoursList = allObjectifsFiltered.filter(o => o.statut === 'EN_COURS');
          let ratioA = 1;
          let nbEnRetardMaj = 0;
          if (enCoursList.length > 0) {
            const aJourList = enCoursList.filter(o => {
              const dateRef = (o.dateDerniereMaj || o.createdAt || '').slice(0, 10);
              return Boolean(dateRef && dateRef >= threeMonthsAgoStr);
            });
            ratioA = aJourList.length / enCoursList.length;
            nbEnRetardMaj = enCoursList.length - aJourList.length;
          }

          // Composante B : Atteinte des objectifs
          const atteintsList = allObjectifsFiltered.filter(o => o.statut === 'ATTEINT');
          const nonAtteintsList = allObjectifsFiltered.filter(o => o.statut === 'NON_ATTEINT');
          const abandonnesList = allObjectifsFiltered.filter(o => o.statut === 'ABANDONNE');
          const statusFinalTotal = atteintsList.length + nonAtteintsList.length + abandonnesList.length;

          let ratioB = 1;
          if (statusFinalTotal > 0) {
            ratioB = atteintsList.length / statusFinalTotal;
          }

          const combinedRatio = (ratioA + ratioB) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${Math.round(ratioA * 100)}% des objectifs en cours suivis récemment (<3 mois), ${statusFinalTotal > 0 ? `${Math.round(ratioB * 100)}% des objectifs clôturés atteints` : "100% des objectifs en cours sans échec"}`;

          preuves = [
            `${allObjectifsFiltered.length} objectif(s) SSE au total`,
            `${enCoursList.length} en cours (${nbEnRetardMaj} en retard de mise à jour > 3 mois)`,
            `${atteintsList.length} atteint(s)`,
            `${nonAtteintsList.length} non atteint(s) / ${abandonnesList.length} abandonné(s)`
          ];
        }
      } else if (clause.id === '45001-6.3') {
        const allChanges = allChangements.filter(c => c.typeRisque === 'SECURITE' || c.typeRisque === 'MULTIPLE');

        if (allChanges.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun changement SME enregistré — non-conformité (clause 6.3 exige une gestion structurée des changements)";
          preuves = ["Aucun changement planifié ou évalué enregistré pour ce périmètre", "Non-conformité majeure : exigence de gestion proactive des changements"];
        } else {
          // Composante A (50%) : Évaluation préalable (conséquences & ressources obligatoires)
          const evalues = allChanges.filter(c => c.consequencesPotentielles && c.consequencesPotentielles.trim().length > 0 && c.ressourcesNecessaires && c.ressourcesNecessaires.trim().length > 0).length;
          const ratioA = evalues / allChanges.length;

          // Composante B (50%) : Clôture & Efficacité pour les changements mis en œuvre
          const misEnOeuvre = allChanges.filter(c => c.statut === 'MIS_EN_OEUVRE');
          const verifiees = misEnOeuvre.filter(c => c.efficaciteVerifiee).length;
          const ratioB = misEnOeuvre.length > 0 ? (verifiees / misEnOeuvre.length) : 1;

          const combinedRatio = (ratioA + ratioB) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${allChanges.length} changement(s) SST géré(s) : évaluation préalable ${Math.round(ratioA * 100)}% (${evalues}/${allChanges.length}), efficacité vérifiée ${Math.round(ratioB * 100)}% (${verifiees}/${misEnOeuvre.length || 0} mis en œuvre)`;
          preuves = [
            `${allChanges.length} changement(s) SST recensé(s)`,
            `Évaluation préalable (conséquences & ressources) : ${evalues}/${allChanges.length} (${Math.round(ratioA * 100)}%)`,
            misEnOeuvre.length > 0
              ? `Vérification d'efficacité post-implémentation : ${verifiees}/${misEnOeuvre.length} (${Math.round(ratioB * 100)}%)`
              : "Aucun changement mis en œuvre nécessitant une revue d'efficacité à ce stade"
          ];
        }
      } else if (clause.id === '45001-8.1.3') {
        const changesNonPlanifies = allChangements.filter(c => 
          (c.typeRisque === 'SECURITE' || c.typeRisque === 'MULTIPLE') && c.typeChangement === 'NON_PLANIFIE'
        );
        if (changesNonPlanifies.length === 0) {
          scoreObtenu = Math.round(0.70 * clause.points * 10) / 10;
          detail = "Aucun changement non planifié détecté ce mois — score neutre, donnée insuffisante pour conclure à une conformité totale";
          preuves = ["Aucun événement de changement accidentel/non planifié signalé ce mois — données insuffisantes pour évaluation"];
        } else {
          const traites = changesNonPlanifies.filter(c => 
            c.consequencesPotentielles && c.consequencesPotentielles.trim().length > 0 && Boolean(c.planActionId || c.efficaciteVerifiee)
          ).length;
          const ratio = traites / changesNonPlanifies.length;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${traites}/${changesNonPlanifies.length} changement(s) non planifié(s) correctement analysé(s) et traité(s) (clause 8.1.3)`;
          preuves = [`${traites}/${changesNonPlanifies.length} changements accidentels avec analyse des effets négatifs et action corrective tracée`];
        }
      } else if (clause.id === '45001-7.1') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, '45001-7.1', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '45001-9.3') {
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
        const docsRevue = allDocs.filter(d => {
          const is93 = d.clauseId === '45001-9.3' || d.categorie === 'REVUE_DIRECTION' || (d.titre && d.titre.toLowerCase().includes('revue de direction'));
          if (!is93 || d.statut !== 'EN_VIGUEUR') return false;
          const docDate = d.dateCreation ? d.dateCreation.slice(0, 10) : '';
          return docDate ? (docDate >= targetStartStr && docDate <= targetEndStr) : true;
        });

        if (revues.length === 0 && docsRevue.length === 0) {
          scoreObtenu = 0;
          detail = "Aucune revue de direction SST réalisée au cours des 12 derniers mois — non-conformité majeure (clause 9.3 exige une revue périodique documentée)";
          preuves = ["Aucune revue de direction SST réalisée ni compte-rendu en vigueur dans la fenêtre de 12 mois glissants"];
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
          
          // Tenue de la revue annuelle = socle de 80%, suivi des décisions = 20%
          const ratioDecisions = totalDecisions > 0 ? ((terminesDecisions * 1.0) + (enCoursDecisions * 0.8)) / totalDecisions : 1;
          const ratioFinal = 0.80 + (0.20 * ratioDecisions);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
          detail = `Revue de direction tenue le ${recent.dateRevue} (périodicité 12 mois respectée) : ${terminesDecisions}/${totalDecisions} décision(s) terminée(s), ${enCoursDecisions} en cours (${Math.round(ratioFinal * 100)}%)`;
          preuves = [
            `Dernière revue de direction SST réalisée le ${recent.dateRevue} (Période: ${recent.periode || 'N/A'}, fenêtre annuelle active)`,
            `Suivi des décisions stratégiques : ${terminesDecisions}/${totalDecisions} clôturée(s), ${enCoursDecisions} en cours d'application`
          ];
        } else {
          const doc = docsRevue[0];
          scoreObtenu = clause.points;
          detail = `Compte-rendu officiel de Revue de Direction SST documenté et en vigueur (${doc.titre}) — périodicité 12 mois respectée`;
          preuves = [
            `Document officiel : "${doc.titre}" (statut EN_VIGUEUR)`,
            "Revue de direction SST documentée et conforme aux exigences de la clause 9.3"
          ];
        }
      } else if (clause.id === '45001-7.5') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points, undefined, allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      }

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

    for (const clause of clauses) {
      let scoreObtenu = 0;
      let detail = '';
      let preuves: string[] = [];

      if (clause.id === '14001-4.1') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-4.1', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '14001-4.2') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-4.2', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '14001-4.3') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-4.3', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '14001-4.4') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-4.4', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '14001-5.1') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-5.1', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '14001-5.2') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-5.2', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '14001-5.3') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, '14001-5.3', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '14001-6.1.2') {
        const todayStr = this.getEndOfMonthDateStr(mois);
        const allRisks = allRisques.filter(r => r.typeRisque === 'ENVIRONNEMENT');
        const activeRisks = allRisks.filter(r => r.statut === 'ACTIF' || r.statut === 'MAITRISE');

        if (activeRisks.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun risque environnemental enregistré pour ce site — registre des aspects env. absent (non-conformité clause 6.1.2)";
          preuves = ["0 aspect/risque environnemental enregistré — obligation non satisfaite"];
        } else {
          const aJour = activeRisks.filter(r => r.dateProchaineRevision && r.dateProchaineRevision >= todayStr);
          const ratioA = aJour.length / activeRisks.length;

          const criticalRisks = activeRisks.filter(r => (r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle)) >= 9);
          let ratioB = 1;
          if (criticalRisks.length > 0) {
            const couverts = criticalRisks.filter(r => Boolean(r.planActionId && r.planActionId.trim()));
            ratioB = couverts.length / criticalRisks.length;
          }

          // Perspective de cycle de vie (ISO 14001:2015 Clause 6.1.2 & A.6.1.2)
          // Vérification que les aspects couvrent plusieurs étapes (Amont, Exploitation, Traitement, Réhabilitation)
          const etapesIdentifiees = new Set(activeRisks.map(r => r.etapeCycleDeVie || 'EXTRACTION_FOND_JOUR'));
          const ratioCycleVie = Math.min(etapesIdentifiees.size / 3, 1);

          const combinedRatio = (ratioA * 0.4) + (ratioB * 0.4) + (ratioCycleVie * 0.2);
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${Math.round(ratioA * 100)}% des risques env. à jour, ${Math.round(ratioB * 100)}% des risques critiques couverts, perspective cycle de vie : ${etapesIdentifiees.size} étapes couvertes`;

          const nbRetard = activeRisks.filter(r => !r.dateProchaineRevision || r.dateProchaineRevision < todayStr).length;
          const nbCritiqueNonCouverts = criticalRisks.filter(r => !r.planActionId || !r.planActionId.trim()).length;

          preuves = [
            `${activeRisks.length} aspect(s)/risque(s) environnemental(aux) enregistré(s)`,
            `Perspective de cycle de vie : ${etapesIdentifiees.size} phase(s) analysée(s) (Amont/Exploitation/Traitement/Réhabilitation)`,
            `${nbRetard} risque(s) en retard de révision`,
            `${nbCritiqueNonCouverts} risque(s) résiduel(s) critique(s) non couvert(s)`
          ];
        }
      } else if (clause.id === '14001-6.2') {
        const today = this.getEndOfMonthDate(mois);
        const threeMonthsAgo = new Date(today);
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
        const threeMonthsAgoStr = threeMonthsAgo.toISOString().slice(0, 10);

        const allObjectifsFiltered = allObjectifs.filter(o => o.typeRisque === 'ENVIRONNEMENT');

        if (allObjectifsFiltered.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun objectif environnemental défini pour ce site — non-conformité (clause 6.2)";
          preuves = ["0 objectif environnemental enregistré pour ce site"];
        } else {
          // Composante A : Vivacité (mises à jour récentes dans les 3 derniers mois)
          const enCoursList = allObjectifsFiltered.filter(o => o.statut === 'EN_COURS');
          let ratioA = 1;
          let nbEnRetardMaj = 0;
          if (enCoursList.length > 0) {
            const aJourList = enCoursList.filter(o => {
              const dateRef = (o.dateDerniereMaj || o.createdAt || '').slice(0, 10);
              return Boolean(dateRef && dateRef >= threeMonthsAgoStr);
            });
            ratioA = aJourList.length / enCoursList.length;
            nbEnRetardMaj = enCoursList.length - aJourList.length;
          }

          // Composante B : Atteinte des objectifs
          const atteintsList = allObjectifsFiltered.filter(o => o.statut === 'ATTEINT');
          const nonAtteintsList = allObjectifsFiltered.filter(o => o.statut === 'NON_ATTEINT');
          const abandonnesList = allObjectifsFiltered.filter(o => o.statut === 'ABANDONNE');
          const statusFinalTotal = atteintsList.length + nonAtteintsList.length + abandonnesList.length;

          let ratioB = 1;
          if (statusFinalTotal > 0) {
            ratioB = atteintsList.length / statusFinalTotal;
          }

          const combinedRatio = (ratioA + ratioB) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${Math.round(ratioA * 100)}% des objectifs env. en cours suivis récemment (<3 mois), ${statusFinalTotal > 0 ? `${Math.round(ratioB * 100)}% des objectifs clôturés atteints` : "100% des objectifs en cours sans échec"}`;

          preuves = [
            `${allObjectifsFiltered.length} objectif(s) environnemental(aux) au total`,
            `${enCoursList.length} en cours (${nbEnRetardMaj} en retard de mise à jour > 3 mois)`,
            `${atteintsList.length} atteint(s)`,
            `${nonAtteintsList.length} non atteint(s) / ${abandonnesList.length} abandonné(s)`
          ];
        }
      } else if (clause.id === '14001-6.3') {
        const allChanges = allChangements.filter(c => c.typeRisque === 'ENVIRONNEMENT' || c.typeRisque === 'MULTIPLE');

        if (allChanges.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun changement environnemental enregistré — non-conformité (clause 6.3 ISO 14001:2026 exige une gestion structurée des modifications)";
          preuves = ["Aucun changement environnemental planifié ou évalué enregistré pour ce périmètre", "Non-conformité majeure : exigence de gestion proactive des changements ISO 14001:2026"];
        } else {
          // Composante A (50%) : Évaluation préalable (conséquences & ressources obligatoires)
          const evalues = allChanges.filter(c => c.consequencesPotentielles && c.consequencesPotentielles.trim().length > 0 && c.ressourcesNecessaires && c.ressourcesNecessaires.trim().length > 0).length;
          const ratioA = evalues / allChanges.length;

          // Composante B (50%) : Clôture & Efficacité pour les changements mis en œuvre
          const misEnOeuvre = allChanges.filter(c => c.statut === 'MIS_EN_OEUVRE');
          const verifiees = misEnOeuvre.filter(c => c.efficaciteVerifiee).length;
          const ratioB = misEnOeuvre.length > 0 ? (verifiees / misEnOeuvre.length) : 1;

          const combinedRatio = (ratioA + ratioB) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${allChanges.length} changement(s) ENV géré(s) : évaluation préalable ${Math.round(ratioA * 100)}% (${evalues}/${allChanges.length}), efficacité vérifiée ${Math.round(ratioB * 100)}% (${verifiees}/${misEnOeuvre.length || 0} mis en œuvre)`;
          preuves = [
            `${allChanges.length} changement(s) environnemental(aux) recensé(s)`,
            `Évaluation préalable (conséquences & ressources) : ${evalues}/${allChanges.length} (${Math.round(ratioA * 100)}%)`,
            misEnOeuvre.length > 0
              ? `Vérification d'efficacité post-implémentation : ${verifiees}/${misEnOeuvre.length} (${Math.round(ratioB * 100)}%)`
              : "Aucun changement mis en œuvre nécessitant une revue d'efficacité à ce stade"
          ];
        }
      } else if (clause.id === '14001-6.1.3') {
        // Identification des obligations de conformité environnementales (Clause 6.1.3)
        const loisEnv = LAWS_DATA.filter(l => l.category === 'Environnement & Eau');
        const totalLois = loisEnv.length;
        if (totalLois === 0) {
          scoreObtenu = 0;
          detail = "Aucune obligation légale environnementale répertoriée — non-conformité clause 6.1.3";
          preuves = ["0 texte légal environnemental répertorié dans le registre des obligations"];
        } else {
          const conformesLois = loisEnv.filter(l => l.isCompliant === true).length;
          const ratio = conformesLois / totalLois;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${conformesLois}/${totalLois} obligations légales environnementales identifiées et conformes (registre des obligations légales, clause 6.1.3)`;
          preuves = [`${conformesLois}/${totalLois} textes légaux environnementaux marqués conformes dans le registre légal`];
        }
      } else if (clause.id === '14001-6.1.4') {
        const risquesEnv = allRisques.filter(r => 
          r.typeRisque === 'ENVIRONNEMENT' && (r.statut === 'ACTIF' || r.statut === 'MAITRISE')
        );
        if (risquesEnv.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun risque/opportunité environnemental enregistré — non-conformité (clause 6.1.4 exige un registre distinct et traçable)";
          preuves = ["0 risque/opportunité environnemental actif ou maîtrisé enregistré pour ce périmètre"];
        } else {
          const avecTracabilite = risquesEnv.filter(r => r.sourceTracable && r.sourceTracable.clauseOrigine && r.sourceTracable.reference).length;
          const ratioTracabilite = avecTracabilite / risquesEnv.length;
          scoreObtenu = Math.round(ratioTracabilite * clause.points * 10) / 10;
          detail = `${avecTracabilite}/${risquesEnv.length} risques/opportunités environnementaux avec traçabilité de source documentée (clause 6.1.4)`;
          preuves = [`${avecTracabilite}/${risquesEnv.length} entrées tracées vers leur source (4.1/4.2/6.1.2/6.1.3)`];
        }
      } else if (clause.id === '14001-8.1') {
        // Anomalies environnementales traitées
        const items = allAnomalies.filter(a => {
          const matchSite = isAllSites || a.site === site;
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          const matchEnv = a.categorie === 'Environnement' || a.categorie === 'ENV';
          return matchSite && matchDate && matchEnv;
        });
        const total = items.length;
        let scoreRatio = 0.70;
        if (total === 0) {
          scoreRatio = 0.70;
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

          scoreRatio = Math.min(((resolues * 1.0) + (enCoursNonEchues * 0.90)) / total, 1);
        }

        // Fournisseurs environnementaux (procurement, exigé par la clause 8.1)
        const fournisseursEnv = allFournisseurs.filter(f => f.typeRisque === 'ENVIRONNEMENT' || f.typeRisque === 'MULTIPLE');
        const ratioFournisseurs = fournisseursEnv.length > 0 
          ? fournisseursEnv.filter(f => f.statut === 'APPROUVE' || f.statut === 'APPROUVE_SOUS_CONDITION').length / fournisseursEnv.length 
          : 0;

        // Changements environnementaux (control of planned/unintended changes, exigé par la clause 8.1)
        const changesEnv = allChangements.filter(c => c.typeRisque === 'ENVIRONNEMENT' || c.typeRisque === 'MULTIPLE');
        const ratioChanges = changesEnv.length > 0 
          ? changesEnv.filter(c => c.consequencesPotentielles && c.consequencesPotentielles.trim().length > 0).length / changesEnv.length 
          : 0;

        const ratioFinal = (scoreRatio * 0.5) + (ratioFournisseurs * 0.25) + (ratioChanges * 0.25);
        scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
        detail = `Anomalies ENV : ${Math.round(scoreRatio * 100)}%, fournisseurs environnementaux évalués : ${Math.round(ratioFournisseurs * 100)}%, changements environnementaux tracés : ${Math.round(ratioChanges * 100)}%`;
        preuves = [
          `Maîtrise opérationnelle environnementale (anomalies) : ${Math.round(scoreRatio * 100)}%`,
          fournisseursEnv.length > 0 
            ? `Fournisseurs/procurement environnemental (8.1) : ${fournisseursEnv.filter(f => f.statut === 'APPROUVE' || f.statut === 'APPROUVE_SOUS_CONDITION').length}/${fournisseursEnv.length} approuvés`
            : "Aucun fournisseur environnemental évalué",
          changesEnv.length > 0
            ? `Gestion des changements environnementaux (8.1) : ${changesEnv.filter(c => c.consequencesPotentielles && c.consequencesPotentielles.trim().length > 0).length}/${changesEnv.length} correctement documentés`
            : "Aucun changement environnemental enregistré"
        ];
      } else if (clause.id === '14001-8.2') {

        // Préparation et réponse aux urgences environnementales (Scénarios miniers spécifiques et exercices/alertes)
        const docs = allDocs.filter(d => {
          const matchSite = isAllSites || d.site === site || d.site === 'TOUS';
          const isEnvEmergency = d.clauseId === '14001-8.2' || 
            (d.categorie === 'PLAN_URGENCE' && (d.titre.toLowerCase().includes('environnement') || d.titre.toLowerCase().includes('pollution') || d.titre.toLowerCase().includes('déchet') || d.titre.toLowerCase().includes('arsenic') || d.titre.toLowerCase().includes('cyanure') || d.titre.toLowerCase().includes('digue'))) ||
            (d.description && (d.description.toLowerCase().includes('urgence environnementale') || d.description.toLowerCase().includes('pollution accidentelle') || d.description.toLowerCase().includes('rupture')));
          return matchSite && isEnvEmergency;
        });
        const totalDocs = docs.length;
        const docsEnVigueur = docs.filter(d => d.statut === 'EN_VIGUEUR').length;

        // Alertes/Exercices environnementaux
        const alertsEnv = allAlerts.filter(a => {
          const matchSite = isAllSites || a.site === site || a.site === 'TOUS';
          const isEnv = a.typeUrgence === 'ENVIRONNEMENT' || a.typeUrgence === 'MIXTE' ||
            (a.message && (a.message.toLowerCase().includes('pollution') || a.message.toLowerCase().includes('déversement') || a.message.toLowerCase().includes('environnement')));
          return matchSite && isEnv;
        });

        if (totalDocs === 0) {
          scoreObtenu = 0;
          detail = "Aucun plan d'urgence environnementale en vigueur enregistré — non-conformité clause 8.2";
          preuves = ["0 plan d'intervention d'urgence environnementale dans le système documentaire"];
        } else {
          const ratioDocs = docsEnVigueur / totalDocs;
          const ratioAlerts = alertsEnv.length > 0 ? 1 : 0;
          const ratioFinal = (ratioDocs * 0.7) + (ratioAlerts * 0.3);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
          detail = alertsEnv.length > 0
            ? `${docsEnVigueur}/${totalDocs} plan(s) d'urgence environnementale en vigueur (${Math.round(ratioDocs * 100)}%), ${alertsEnv.length} exercice(s)/alerte(s) tracée(s)`
            : `${docsEnVigueur}/${totalDocs} plan(s) d'urgence en vigueur (${Math.round(ratioDocs * 100)}%), aucun exercice d'urgence environnementale tracé ce mois (non-conformité partielle)`;
          preuves = [
            `Plans d'urgence environnementale (Digue/Produits chimiques/Pollution) : ${docsEnVigueur}/${totalDocs} documents EN_VIGUEUR (${Math.round(ratioDocs * 100)}%)`,
            alertsEnv.length > 0 ? `${alertsEnv.length} simulation(s)/alerte(s) d'urgence environnementale enregistrée(s)` : "Aucun exercice/simulation d'urgence environnementale tracé ce mois — non-conformité partielle",
            docs.map(d => `${d.titre} [${d.statut}]`).slice(0, 3).join(' | ')
          ];
        }
      } else if (clause.id === '14001-9.1') {
        // Surveillance et mesure environnementale (Clause 9.1)
        const targetReleves = (clause.objectifMensuel?.parSite || 4) * numSites;
        const items = allEnvMonitoring.filter(m => {
          const matchSite = isAllSites || m.site === site;
          const matchDate = Boolean(m.date && m.date.startsWith(mois));
          return matchSite && matchDate;
        });
        const total = items.length;
        const conformes = items.filter(m => m.conforme === true).length;
        const avecAspectLie = items.filter(m => Boolean(m.aspectEnvironnementalLie && m.aspectEnvironnementalLie.trim() !== '')).length;
        if (total === 0) {
          scoreObtenu = 0;
          detail = `Aucun relevé environnemental enregistré ce mois (${targetReleves} attendu(s)) — non-conformité clause 9.1`;
          preuves = [`0 relevé environnemental enregistré sur ${targetReleves} attendu(s) — obligation de surveillance non satisfaite`];
        } else {
          const ratioConformite = conformes / total;
          const ratioQuantite = Math.min(total / Math.max(targetReleves, 1), 1);
          const ratioTracabilite = avecAspectLie / total;
          // Pondération : 50% conformité seuils + 25% cadence volume + 25% traçabilité aux aspects environnementaux significatifs (AES)
          const ratioFinal = (ratioConformite * 0.5) + (ratioQuantite * 0.25) + (ratioTracabilite * 0.25);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
          detail = `${conformes}/${total} conforme(s) (${Math.round(ratioConformite * 100)}%), ${total}/${targetReleves} réalisé(s) (${Math.round(ratioQuantite * 100)}%), ${avecAspectLie}/${total} tracé(s) aux aspects AES (${Math.round(ratioTracabilite * 100)}%)`;
          preuves = [
            `Surveillance environnementale : ${conformes}/${total} relevé(s) conforme(s) aux seuils réglementaires (${Math.round(ratioConformite * 100)}%)`,
            `Volume de surveillance terrain : ${total}/${targetReleves} relevé(s) attendu(s) pour la période (${Math.round(ratioQuantite * 100)}%)`,
            `Traçabilité aux aspects environnementaux : ${avecAspectLie}/${total} relevé(s) explicitement rattaché(s) au registre des risques environnementaux (Clause 6.1.2) (${Math.round(ratioTracabilite * 100)}%)`
          ];
        }
      } else if (clause.id === '14001-9.1.2') {
        // Évaluation de la conformité réglementaire environnementale
        const docs = allDocs.filter(d => {
          const matchSite = isAllSites || d.site === site || d.site === 'TOUS';
          const isEnvLegal = d.clauseId === '14001-9.1.2' || 
            (d.categorie === 'REGISTRE' && (d.titre.toLowerCase().includes('réglementaire') || d.titre.toLowerCase().includes('légal') || d.titre.toLowerCase().includes('aspects')) && (d.titre.toLowerCase().includes('env') || d.description.toLowerCase().includes('env')));
          return matchSite && isEnvLegal;
        });
        const totalDocs = docs.length;
        const docsEnVigueur = docs.filter(d => d.statut === 'EN_VIGUEUR').length;

        // Surveillance des contrôles de conformité seuils rejets
        const monitoringItems = allEnvMonitoring.filter(m => isAllSites || m.site === site);
        const totalMonitoring = monitoringItems.length;
        const conformesMonitoring = monitoringItems.filter(m => m.conforme === true).length;

        if (totalDocs === 0) {
          scoreObtenu = 0;
          detail = "Aucun registre d'évaluation de la conformité réglementaire environnementale enregistré — non-conformité majeure clause 9.1.2";
          preuves = ["0 registre de conformité réglementaire environnementale disponible dans le système"];
        } else {
          const ratioDocs = docsEnVigueur / totalDocs;
          const ratioMesures = totalMonitoring > 0 ? (conformesMonitoring / totalMonitoring) : 1;
          const ratioFinal = (ratioDocs * 0.7) + (ratioMesures * 0.3);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
          detail = `Registre légal ENV à jour (${docsEnVigueur}/${totalDocs} doc(s) en vigueur), respect des seuils réglementaires : ${Math.round(ratioMesures * 100)}% (${conformesMonitoring}/${totalMonitoring} mesures)`;
          preuves = [
            `Registre légal environnemental : ${docsEnVigueur}/${totalDocs} document(s) EN_VIGUEUR (${Math.round(ratioDocs * 100)}%)`,
            totalMonitoring > 0 ? `Respect des seuils réglementaires miniers : ${conformesMonitoring}/${totalMonitoring} paramètres conformes` : "Seuils environnementaux sous contrôle"
          ];
        }
      } else if (clause.id === '14001-9.2') {
        // Audits internes environnementaux & Impartialité (Clause 9.2 / ISO 19011)
        const target = (clause.objectifMensuel?.parSite || 1) * numSites;
        const items = allAudits.filter(a => {
          const matchSite = !a.deleted && (isAllSites || a.site === site);
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          const matchPortee = a.portee === 'ENVIRONNEMENT' || a.portee === 'MULTIPLE';
          return matchSite && matchDate && matchPortee;
        });
        const nbAudits = items.length;
        if (nbAudits === 0) {
          scoreObtenu = 0;
          detail = `0 audit environnemental réalisé ce mois (${target} planifié) — non-conformité obligatoire ISO 14001-9.2`;
          preuves = [`0 audit environnemental réalisé sur ${target} planifié(s) — obligation ISO 9.2 non satisfaite`];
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
          detail = `${nbAudits} audit(s) environnemental(aux) réalisé(s) sur ${target} planifié(s), score moyen ${avgScore}%, impartialité : ${auditeurImpartial}/${itemsAvecCreateur.length}, objectifs documentés : ${avecObjectif}/${nbAudits}`;
          preuves = [
            `${nbAudits} audit(s) environnemental(aux) réalisé(s) sur ${target} planifié(s)`,
            `Score moyen terrain environnement : ${avgScore}%`,
            `Objectivité et indépendance de l'auditeur (ISO 19011 / Clause 9.2) : ${auditeurImpartial}/${itemsAvecCreateur.length} missions validées en rotation croisée`,
            `${avecObjectif}/${nbAudits} audit(s) avec objectif d'audit distinct documenté (clause 9.2.2)`
          ];
        }
      } else if (clause.id === '14001-10.1') {
        const allScores = allIsoScores.filter(s => (site === 'TOUS' || s.site === site) && s.norme === 'ISO_14001' && s.moisAnnee !== mois);
        if (allScores.length < 2) {
          const envMonitoring = allEnvMonitoring.filter(m => (site === 'TOUS' || m.site === site));
          const conformes = envMonitoring.filter(m => m.conforme === true).length;
          const ratioEnv = envMonitoring.length > 0 ? (conformes / envMonitoring.length) : 0.70;
          scoreObtenu = Math.round(ratioEnv * clause.points * 10) / 10;
          detail = envMonitoring.length > 0 
            ? `Amélioration continue ENV évaluée sur les contrôles terrain (${conformes}/${envMonitoring.length} conformes)`
            : "0 relevé environnemental — score neutre, donnée insuffisante pour évaluer l'amélioration continue";
          preuves = envMonitoring.length > 0
            ? [
                `Conformité des suivis environnementaux : ${Math.round(ratioEnv * 100)}%`,
                `Processus d'amélioration continue environnementale actif (Clause 10.1)`
              ]
            : [
                "0 relevé environnemental ce mois — données insuffisantes pour évaluation",
                "Processus d'amélioration continue environnementale en attente de données terrain"
              ];
        } else {
          const sorted = [...allScores].sort((a, b) => a.moisAnnee.localeCompare(b.moisAnnee));
          const recents3 = sorted.slice(-3);
          const precedents3 = sorted.slice(-6, -3);
          const getScorePct = (s: IsoScoreResult) => s.pourcentage ?? (s as any).pourcentageTotal ?? 0;
          const moyRecente = recents3.reduce((acc, s) => acc + getScorePct(s), 0) / recents3.length;
          const moyPrecedente = precedents3.length > 0 
            ? precedents3.reduce((acc, s) => acc + getScorePct(s), 0) / precedents3.length 
            : moyRecente;
          const tendancePositive = moyRecente >= moyPrecedente;
          const ratioTendance = tendancePositive ? 1 : Math.max(0.6, 1 - ((moyPrecedente - moyRecente) / 100));
          scoreObtenu = Math.round(ratioTendance * clause.points * 10) / 10;
          detail = `Tendance ${tendancePositive ? 'positive ou stable' : 'en vigilance'} : score moyen ${Math.round(moyRecente)}% (3 derniers mois) vs ${Math.round(moyPrecedente)}% (3 mois précédents)`;
          preuves = [`Score ISO 14001 moyen : ${Math.round(moyPrecedente)}% → ${Math.round(moyRecente)}% (${tendancePositive ? '+' : ''}${Math.round(moyRecente - moyPrecedente)} points)`];
        }
      } else if (clause.id === '14001-10.2') {
        // Non-conformités et incidents ENV avec CAPA
        const items = allEvenements.filter(e => {
          const matchSite = isAllSites || e.site === site;
          const matchDate = Boolean(e.date && e.date.startsWith(mois));
          const matchEnv = e.type === 'INCIDENT_ENV' || e.type === 'ENVIRONNEMENT' || (e as any).type === 'ENV' || (e as any).categorie === 'Environnement' || (e as any).categorie === 'ENV';
          return matchSite && matchDate && matchEnv;
        });
        const total = items.length;
        if (total === 0) {
          scoreObtenu = Math.round(0.70 * clause.points * 10) / 10;
          detail = "0 incident environnemental ce mois — score neutre, donnée insuffisante pour conclure à une conformité totale";
          preuves = ["0 incident environnemental signalé ce mois — données insuffisantes pour évaluation"];
        } else {
          const todayDateStr = new Date().toISOString().slice(0, 10);
          const evalDateStr = this.getEndOfMonthDateStr(mois);
          const refDateStr = todayDateStr < evalDateStr ? todayDateStr : evalDateStr;

          const fermees = items.filter(e => Boolean(e.planAction && (e.planAction.statut === 'TERMINE' || (e.planAction as any).statut === 'RESOLU')) || e.statut === 'CLOTURE').length;
          const enCoursNonEchues = items.filter(e => {
            const isDone = Boolean(e.planAction && (e.planAction.statut === 'TERMINE' || (e.planAction as any).statut === 'RESOLU')) || e.statut === 'CLOTURE';
            if (isDone) return false;
            if (!e.planAction) return false;
            if (!e.planAction.delai) return true;
            return e.planAction.delai >= refDateStr;
          }).length;
          const enRetardOuSansAction = total - fermees - enCoursNonEchues;

          const scoreRatio = Math.min(((fermees * 1.0) + (enCoursNonEchues * 0.90)) / total, 1);
          scoreObtenu = Math.round(scoreRatio * clause.points * 10) / 10;
          detail = `${fermees} incident(s) ENV clôturé(s), ${enCoursNonEchues} avec CAPA en cours dans les délais, ${enRetardOuSansAction} sans plan ou hors délai sur ${total}`;
          preuves = [
            `Traitement et maîtrise des incidents environnementaux : ${Math.round(scoreRatio * 100)}%`,
            `Détail : ${fermees} résolu(s), ${enCoursNonEchues} sous plan actif, ${enRetardOuSansAction} en retard`
          ];
        }
      } else if (clause.id === '14001-9.3') {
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
        const docsRevue = allDocs.filter(d => {
          const is93 = d.clauseId === '14001-9.3' || d.categorie === 'REVUE_DIRECTION' || (d.titre && d.titre.toLowerCase().includes('revue de direction'));
          if (!is93 || d.statut !== 'EN_VIGUEUR') return false;
          const docDate = d.dateCreation ? d.dateCreation.slice(0, 10) : '';
          return docDate ? (docDate >= targetStartStr && docDate <= targetEndStr) : true;
        });

        if (revues.length === 0 && docsRevue.length === 0) {
          scoreObtenu = 0;
          detail = "Aucune revue de direction environnementale réalisée au cours des 12 derniers mois — non-conformité majeure (clause 9.3)";
          preuves = ["Aucune revue de direction environnementale réalisée ni compte-rendu en vigueur dans la fenêtre de 12 mois glissants"];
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
          
          const ratioDecisions = totalDecisions > 0 ? ((terminesDecisions * 1.0) + (enCoursDecisions * 0.8)) / totalDecisions : 1;
          const ratioFinal = 0.80 + (0.20 * ratioDecisions);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
          detail = `Revue de direction tenue le ${recent.dateRevue} (périodicité 12 mois respectée) : ${terminesDecisions}/${totalDecisions} décision(s) terminée(s), ${enCoursDecisions} en cours (${Math.round(ratioFinal * 100)}%)`;
          preuves = [
            `Dernière revue environnementale réalisée le ${recent.dateRevue} (Période: ${recent.periode || 'N/A'}, fenêtre annuelle active)`,
            `Suivi des décisions environnementales : ${terminesDecisions}/${totalDecisions} clôturée(s), ${enCoursDecisions} en cours`
          ];
        } else {
          const doc = docsRevue[0];
          scoreObtenu = clause.points;
          detail = `Compte-rendu de Revue de Direction Environnementale documenté et en vigueur (${doc.titre}) — périodicité 12 mois respectée`;
          preuves = [
            `Document officiel : "${doc.titre}" (statut EN_VIGUEUR)`,
            "Revue de direction environnementale documentée et conforme clause 9.3"
          ];
        }
      } else if (clause.id === '14001-7.5') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points, undefined, allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      }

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

  async calculateISO9001Score(site: Site | 'TOUS', mois: string): Promise<IsoScoreResult> {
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
    const allAnomalies = this.getAnomalies();
    const allDialogues = this.getDialogues();
    const allMessages = this.getMessagesOfficiels(site, undefined, undefined);
    const allStatsHeures = this.getStatsHeures();
    const allPermis = this.getPermisTravail(siteFilter);
    const allAudits = this.getAudits();
    const allEquipements = this.getEquipementsEtalonnage(site);
    const allFournisseurs = this.getFournisseurs(siteFilter);
    const allSatisfactions = this.getSatisfactionClients(site);
    const allPlans = this.getPlanActions();
    const allRevues = this.getRevuesDirection(siteFilter);

    for (const clause of clauses) {
      let scoreObtenu = 0;
      let detail = '';
      let preuves: string[] = [];

      if (clause.id === '9001-4.1') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-4.1', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-4.2') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-4.2', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-4.3') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-4.3', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-4.4') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-4.4', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-5.1') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-5.1', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-5.1.1') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-5.1.1', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-5.2') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-5.2', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-5.3') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-5.3', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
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
          let ratioB = 1;
          if (criticalRisks.length > 0) {
            const couverts = criticalRisks.filter(r => Boolean(r.planActionId && r.planActionId.trim()));
            ratioB = couverts.length / criticalRisks.length;
          }

          const combinedRatio = (ratioA + ratioB) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${Math.round(ratioA * 100)}% des risques qualité à jour, ${Math.round(ratioB * 100)}% des risques résiduels critiques couverts par un plan d'action`;

          const nbRetard = activeRisks.filter(r => !r.dateProchaineRevision || r.dateProchaineRevision < todayStr).length;
          const nbCritiqueNonCouverts = criticalRisks.filter(r => !r.planActionId || !r.planActionId.trim()).length;

          preuves = [
            `${activeRisks.length} risque(s) qualité enregistré(s)`,
            `${nbRetard} risque(s) en retard de révision`,
            `${nbCritiqueNonCouverts} risque(s) résiduel(s) critique(s) non couvert(s)`
          ];
        }
      } else if (clause.id === '9001-6.1.3') {
        const todayStr = this.getEndOfMonthDateStr(mois);
        const allOpps = allRisques.filter(r => r.typeRisque === 'QUALITE' && r.natureRisqueOpportunite === 'OPPORTUNITE');
        const activeOpps = allOpps.filter(r => r.statut === 'ACTIF' || r.statut === 'MAITRISE');

        if (activeOpps.length === 0) {
          scoreObtenu = Math.round(0.70 * clause.points * 10) / 10;
          detail = "Aucune opportunité qualité identifiée ce mois — score neutre, donnée insuffisante (clause 6.1.3, nouvelle exigence ISO 9001:2026)";
          preuves = ["Aucune opportunité qualité enregistrée ce mois — données insuffisantes pour évaluation"];
        } else {
          const aJour = activeOpps.filter(r => r.dateProchaineRevision && r.dateProchaineRevision >= todayStr);
          const ratioA = aJour.length / activeOpps.length;

          const prioritaires = activeOpps.filter(r => (r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle)) >= 9);
          let ratioB = 1;
          if (prioritaires.length > 0) {
            const couverts = prioritaires.filter(r => Boolean(r.planActionId && r.planActionId.trim()));
            ratioB = couverts.length / prioritaires.length;
          }

          const combinedRatio = (ratioA + ratioB) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${Math.round(ratioA * 100)}% des opportunités qualité à jour, ${Math.round(ratioB * 100)}% des opportunités prioritaires couvertes par un plan d'action`;

          preuves = [
            `${activeOpps.length} opportunité(s) qualité enregistrée(s)`,
            `${prioritaires.length} opportunité(s) prioritaire(s) identifiée(s)`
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
          detail = "Aucun objectif qualité défini pour ce site — non-conformité (clause 6.2)";
          preuves = ["0 objectif qualité enregistré pour ce site"];
        } else {
          // Composante A : Vivacité (mises à jour récentes dans les 3 derniers mois)
          const enCoursList = allObjectifsQualite.filter(o => o.statut === 'EN_COURS');
          let ratioA = 1;
          let nbEnRetardMaj = 0;
          if (enCoursList.length > 0) {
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

          let ratioB = 1;
          if (statusFinalTotal > 0) {
            ratioB = atteintsList.length / statusFinalTotal;
          }

          const combinedRatio = (ratioA + ratioB) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${Math.round(ratioA * 100)}% des objectifs qualité en cours suivis récemment (<3 mois), ${statusFinalTotal > 0 ? `${Math.round(ratioB * 100)}% des objectifs clôturés atteints` : "100% des objectifs en cours sans échec"}`;

          preuves = [
            `${allObjectifsQualite.length} objectif(s) qualité au total`,
            `${enCoursList.length} en cours (${nbEnRetardMaj} en retard de mise à jour > 3 mois)`,
            `${atteintsList.length} atteint(s)`,
            `${nonAtteintsList.length} non atteint(s) / ${abandonnesList.length} abandonné(s)`
          ];
        }
      } else if (clause.id === '9001-6.3') {
        const allChanges = allChangements.filter(c => c.typeRisque === 'QUALITE' || c.typeRisque === 'MULTIPLE');

        if (allChanges.length === 0) {
          scoreObtenu = 0;
          detail = "Aucune modification du SMQ enregistrée — non-conformité (clause 6.3 exige une planification des modifications)";
          preuves = ["Aucune modification qualité planifiée ou évaluée enregistrée pour ce périmètre", "Non-conformité majeure : exigence de planification des modifications ISO 9001"];
        } else {
          // Composante A (50%) : Évaluation préalable (conséquences & ressources obligatoires)
          const evalues = allChanges.filter(c => c.consequencesPotentielles && c.consequencesPotentielles.trim().length > 0 && c.ressourcesNecessaires && c.ressourcesNecessaires.trim().length > 0).length;
          const ratioA = evalues / allChanges.length;

          // Composante B (50%) : Clôture & Efficacité pour les changements mis en œuvre
          const misEnOeuvre = allChanges.filter(c => c.statut === 'MIS_EN_OEUVRE');
          const verifiees = misEnOeuvre.filter(c => c.efficaciteVerifiee).length;
          const ratioB = misEnOeuvre.length > 0 ? (verifiees / misEnOeuvre.length) : 1;

          const combinedRatio = (ratioA + ratioB) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${allChanges.length} modification(s) SMQ gérée(s) : évaluation préalable ${Math.round(ratioA * 100)}% (${evalues}/${allChanges.length}), efficacité vérifiée ${Math.round(ratioB * 100)}% (${verifiees}/${misEnOeuvre.length || 0} mis en œuvre)`;
          preuves = [
            `${allChanges.length} modification(s) SMQ recensée(s)`,
            `Évaluation préalable (conséquences & ressources) : ${evalues}/${allChanges.length} (${Math.round(ratioA * 100)}%)`,
            misEnOeuvre.length > 0
              ? `Vérification d'efficacité post-implémentation : ${verifiees}/${misEnOeuvre.length} (${Math.round(ratioB * 100)}%)`
              : "Aucune modification mise en œuvre nécessitant une revue d'efficacité à ce stade"
          ];
        }
      } else if (clause.id === '9001-7.2') {
        // Sensibilisations et formations qualité (FAIT / EFFECTUE) - filtré sur norme QUALITE ou MULTIPLE
        const target = (clause.objectifMensuel?.parSite || 4) * numSites;
        const items = allSensibilisations.filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchDate = Boolean(s.date && s.date.startsWith(mois));
          const isDone = s.statut === 'FAIT' || (s as any).statut === 'EFFECTUE';
          const matchNorme = s.norme === 'QUALITE' || s.norme === 'MULTIPLE';
          return matchSite && matchDate && isDone && matchNorme;
        });
        const nbRealise = items.length;
        const ratio = Math.min(nbRealise / Math.max(target, 1), 1);
        scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
        detail = `${nbRealise} sensibilisations qualité réalisées sur ${target} attendues`;
        const themes = Array.from(new Set(items.map(i => i.theme).filter(Boolean))).slice(0, 3);
        preuves = [
          `${nbRealise} sensibilisation(s) qualité réalisée(s) sur ${target} attendue(s)`,
          themes.length > 0 ? `Thèmes : ${themes.join(', ')}` : "Aucun thème enregistré"
        ];
      } else if (clause.id === '9001-7.3') {
        // Sensibilisation & Traitement des NC qualité (Clause 7.3 enrichie ISO 9001:2026)
        // Composante A : Traitement des non-conformités qualité signalées
        const nonConformites = allAnomalies.filter(a => {
          const matchSite = isAllSites || a.site === site;
          return matchSite && (a.criticite === 'CRITIQUE' || (a.description && a.description.toLowerCase().includes('retrait')));
        });
        const nonConformitesTraitees = nonConformites.filter(a => a.statut === 'RESOLU' || a.actionCorrective || (a as any).planActionId).length;
        const ratioTraitement = nonConformites.length > 0 ? (nonConformitesTraitees / nonConformites.length) : 0.70;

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

        // Score combiné : 50% traitement NC + 50% sensibilisation culture qualité
        const combinedRatio = (ratioTraitement + ratioSens) / 2;
        scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
        detail = `Sensibilisation culture qualité/éthique : ${sensRealisees}/${targetSens} séance(s) réalisée(s) ; Traitement NC : ${nonConformites.length > 0 ? `${Math.round(ratioTraitement * 100)}%` : 'neutre (0 signalée)'}`;
        preuves = [
          `Culture qualité & éthique : ${sensRealisees}/${targetSens} séance(s) de sensibilisation réalisée(s)`,
          nonConformites.length > 0
            ? `Traitement des NC qualité : ${nonConformitesTraitees}/${nonConformites.length} situations instruites (${Math.round(ratioTraitement * 100)}%)`
            : `Aucune NC qualité critique signalée ce mois (score neutre)`
        ];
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
        const auditsMois = allAudits.filter(a => {
          const matchSite = !a.deleted && (isAllSites || a.site === site);
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          return matchSite && matchDate;
        });
        if (auditsMois.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun audit réalisé ce mois — pas de base pour évaluer la validation avant clôture";
          preuves = ["0 audit ce mois — clause 8.6 non applicable ce mois-ci"];
        } else {
          const valides = auditsMois.filter(a => Boolean(a.valideParUid && a.valideParUid !== a.createurUid)).length;
          const ratio = valides / auditsMois.length;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${valides}/${auditsMois.length} audit(s) validé(s) formellement par une personne distincte de l'auditeur (clause 8.6)`;
          preuves = [`${valides}/${auditsMois.length} audits avec libération/validation tracée par un responsable distinct`];
        }
      } else if (clause.id === '9001-7.1.4') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-7.1.4', allDocs);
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
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-7.1.6', allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      } else if (clause.id === '9001-8.4') {
        const fournisseurs = allFournisseurs.filter(f => f.typeRisque === 'QUALITE' || f.typeRisque === 'MULTIPLE');
        if (fournisseurs.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun prestataire externe évalué côté qualité — non-conformité (clause 8.4 exige une évaluation documentée des prestataires externes)";
          preuves = ["0 prestataire externe enregistré pour ce périmètre — non-conformité majeure ISO 9001 clause 8.4"];
        } else {
          const refDateStr = this.getEndOfMonthDateStr(mois);
          const targetEnd = this.getEndOfMonthDate(mois);
          const target12MonthsAgo = new Date(targetEnd);
          target12MonthsAgo.setMonth(target12MonthsAgo.getMonth() - 12);
          const target12MonthsAgoStr = target12MonthsAgo.toISOString().slice(0, 10);

          // 1. Ratio à jour pour les fournisseurs approuvés
          const approuves = fournisseurs.filter(f => f.statut === 'APPROUVE' || f.statut === 'APPROUVE_SOUS_CONDITION');
          const aJour = approuves.filter(f => f.dateProchaineReevaluation && f.dateProchaineReevaluation >= refDateStr);
          const ratioAJour = approuves.length > 0 ? (aJour.length / approuves.length) : 1;

          // 2. Ratio suivi critique (évaluation < 12 mois)
          const critiques = fournisseurs.filter(f => f.criticite === 'CRITIQUE');
          const critiquesSuivis = critiques.filter(f => f.dateEvaluation && f.dateEvaluation >= target12MonthsAgoStr);
          const ratioCritiqueSuivi = critiques.length > 0 ? (critiquesSuivis.length / critiques.length) : 1;

          // 3. Ratio traçabilité CAPA pour les rejets / à réévaluer
          const nonConformes = fournisseurs.filter(f => f.statut === 'REJETE' || f.statut === 'A_REEVALUER');
          const nonConformesTraces = nonConformes.filter(f => Boolean(f.planActionId && f.planActionId.trim()));
          const ratioTracabilite = nonConformes.length > 0 ? (nonConformesTraces.length / nonConformes.length) : 1;

          scoreObtenu = Math.round(((ratioAJour + ratioCritiqueSuivi + ratioTracabilite) / 3) * clause.points * 10) / 10;
          detail = `${fournisseurs.length} prestataire(s) géré(s) : à jour ${Math.round(ratioAJour * 100)}% (${aJour.length}/${approuves.length}), critiques audités <12m ${Math.round(ratioCritiqueSuivi * 100)}% (${critiques.length > 0 ? `${critiquesSuivis.length}/${critiques.length}` : 'aucun critique'}), traçabilité CAPA ${Math.round(ratioTracabilite * 100)}% (${nonConformes.length > 0 ? `${nonConformesTraces.length}/${nonConformes.length}` : 'aucun rejet/à réévaluer'})`;
          preuves = [
            `${fournisseurs.length} prestataire(s) / sous-traitant(s) au registre`,
            `${approuves.length - aJour.length} prestataire(s) approuvé(s) en retard de réévaluation`,
            `${critiques.length - critiquesSuivis.length} prestataire(s) critique(s) sans évaluation valide sur 12 mois`,
            `${nonConformes.length - nonConformesTraces.length} non-conformité(s) prestataire(s) sans CAPA associé(e)`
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
          scoreObtenu = Math.round(0.70 * clause.points * 10) / 10;
          detail = "0 anomalie qualité détectée ce mois — score neutre, donnée insuffisante pour conclure à une conformité totale";
          preuves = ["0 anomalie qualité détectée ce mois — données insuffisantes pour évaluation"];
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
      } else if (clause.id === '9001-4.3-exclusion') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, '9001-4.3-exclusion', allDocs);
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
      } else if (clause.id === '9001-10.3') {
        // Amélioration continue / Plans d'action
        const items = allPlans.filter(p => {
          const matchSite = isAllSites || p.site === site;
          const matchDate = Boolean(p.createdAt && p.createdAt.startsWith(mois));
          return matchSite && matchDate;
        });
        const total = items.length;
        if (total === 0) {
          scoreObtenu = Math.round(0.70 * clause.points * 10) / 10;
          detail = "0 plan d'action ce mois — score neutre, donnée insuffisante pour conclure à une conformité totale";
          preuves = ["0 plan d'action créé ce mois — évaluation incomplète"];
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
          detail = `${termines} plan(s) d'action clôturé(s) avec traçabilité réelle (cause et correction documentées, clause 10.2.2), ${enCoursNonEchues} en cours dans les délais, ${enRetard} en retard ou sans preuve substantielle sur ${total}`;
          preuves = [
            `Taux de maîtrise et d'amélioration continue (traçabilité réelle clause 10.2.2) : ${Math.round(scoreRatio * 100)}%`,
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
          detail = "Aucune revue de direction qualité réalisée au cours des 12 derniers mois — non-conformité majeure (clause 9.3)";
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
          
          const ratioDecisions = totalDecisions > 0 ? ((terminesDecisions * 1.0) + (enCoursDecisions * 0.8)) / totalDecisions : 1;
          const ratioFinal = 0.80 + (0.20 * ratioDecisions);
          scoreObtenu = Math.round(ratioFinal * clause.points * 10) / 10;
          detail = `Revue de direction tenue le ${recent.dateRevue} (périodicité 12 mois respectée) : ${terminesDecisions}/${totalDecisions} décision(s) terminée(s), ${enCoursDecisions} en cours (${Math.round(ratioFinal * 100)}%)`;
          preuves = [
            `Dernière revue de direction qualité réalisée le ${recent.dateRevue} (Période: ${recent.periode || 'N/A'}, fenêtre annuelle active)`,
            `Suivi des décisions d'amélioration : ${terminesDecisions}/${totalDecisions} clôturée(s), ${enCoursDecisions} en cours`
          ];
        } else {
          const doc = docsRevue[0];
          scoreObtenu = clause.points;
          detail = `Compte-rendu de Revue de Direction Qualité documenté et en vigueur (${doc.titre}) — périodicité 12 mois respectée`;
          preuves = [
            `Document officiel : "${doc.titre}" (statut EN_VIGUEUR)`,
            "Revue de direction qualité documentée et conforme clause 9.3"
          ];
        }
      } else if (clause.id === '9001-7.5') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points, undefined, allDocs);
        scoreObtenu = docResult.score;
        detail = docResult.detail;
        preuves = docResult.preuves;
      }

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
          else calcRes = await this.calculateISO9001Score(site, moisStr);
          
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

  // Récupère les documents par clauseId (pour l'intégration ISO scoring)
  getDocumentsByClause(clauseId: string, site?: Site | 'TOUS'): DocumentIso[] {
    return this.getDocumentsIso(site).filter(d => d.clauseId === clauseId);
  }

  // Récupère les documents manquants ou obsolètes (pour le score ISO)
  getDocumentsNonConformes(site?: Site | 'TOUS'): DocumentIso[] {
    return this.getDocumentsIso(site).filter(d =>
      d.statut === 'MANQUANT' || d.statut === 'OBSOLETE'
    );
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
      await updateDoc(doc(firestore, 'documents_iso', id), updates as any);
      const syncedUpdated = this.get<DocumentIso>('documents_iso').map(d => d.id === id ? { ...d, synced: true } : d);
      this.save('documents_iso', syncedUpdated);
    } catch (e) {
      console.warn("Failed to update document ISO in Firestore", e);
    }
  }

  // Supprime un document
  async deleteDocumentIso(id: string): Promise<void> {
    const current = this.get<DocumentIso>('documents_iso') || [];
    this.save('documents_iso', current.filter(d => d.id !== id));
    try {
      await deleteDoc(doc(firestore, 'documents_iso', id));
    } catch (e) {
      console.warn("Failed to delete document ISO from Firestore", e);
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
      await updateDoc(doc(firestore, 'revues_direction', id), updates as any);
      const syncedUpdated = this.get<RevueDirection>('revues_direction').map(d => d.id === id ? { ...d, synced: true } : d);
      this.save('revues_direction', syncedUpdated);
    }
  }

  async deleteRevueDirection(id: string) {
    const current = this.get<RevueDirection>('revues_direction') || [];
    this.save('revues_direction', current.filter(d => d.id !== id));
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      await deleteDoc(doc(firestore, 'revues_direction', id));
    }
  }

  // Registre des Risques (ISO 45001 Clause 6.1.2)
  getRegistreRisques(site?: Site | 'TOUS'): RisqueRegistre[] {
    const all = this.get<RisqueRegistre>('registre_risques') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(r => r.site === site);
  }

  async createRisqueRegistre(data: Omit<RisqueRegistre, 'id' | 'createdAt' | 'criticiteInitiale' | 'criticiteResiduelle'> & { criticiteInitiale?: number; criticiteResiduelle?: number }) {
    const current = this.get<RisqueRegistre>('registre_risques') || [];
    const id = Date.now().toString();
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
    const success = await this.pushToFirebase('registre_risques', newDoc);
    if (success) {
      const updated = this.get<RisqueRegistre>('registre_risques').map(d => d.id === newDoc.id ? { ...d, synced: true } : d);
      this.save('registre_risques', updated);
    }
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

    const updated = current.map(d => d.id === id ? { ...d, ...fullUpdates } : d);
    this.save('registre_risques', updated);
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      await updateDoc(doc(firestore, 'registre_risques', id), fullUpdates as any);
      const syncedUpdated = this.get<RisqueRegistre>('registre_risques').map(d => d.id === id ? { ...d, synced: true } : d);
      this.save('registre_risques', syncedUpdated);
    }
  }

  async deleteRisqueRegistre(id: string) {
    const current = this.get<RisqueRegistre>('registre_risques') || [];
    this.save('registre_risques', current.filter(d => d.id !== id));
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      await deleteDoc(doc(firestore, 'registre_risques', id));
    }
  }

  // Objectifs & Cibles (ISO 45001 Clause 6.2)
  getObjectifsCibles(site?: Site | 'TOUS'): ObjectifCible[] {
    const all = this.get<ObjectifCible>('objectifs_cibles') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(o => o.site === site || o.site === 'TOUS');
  }

  async createObjectifCible(data: Omit<ObjectifCible, 'id' | 'createdAt' | 'synced'> & { id?: string }) {
    const current = this.get<ObjectifCible>('objectifs_cibles') || [];
    const id = data.id || Date.now().toString();
    const todayStr = new Date().toISOString().slice(0, 10);
    const newDoc: ObjectifCible = {
      ...data,
      id,
      createdAt: new Date().toISOString(),
      dateDerniereMaj: data.dateDerniereMaj || todayStr,
      synced: false
    };
    this.save('objectifs_cibles', [newDoc, ...current]);
    const success = await this.pushToFirebase('objectifs_cibles', newDoc);
    if (success) {
      const updated = this.get<ObjectifCible>('objectifs_cibles').map(d => d.id === newDoc.id ? { ...d, synced: true } : d);
      this.save('objectifs_cibles', updated);
    }
    return newDoc;
  }

  async updateObjectifCible(id: string, updates: Partial<ObjectifCible>) {
    const current = this.get<ObjectifCible>('objectifs_cibles') || [];
    const existing = current.find(d => d.id === id);
    if (!existing) return;

    const fullUpdates = { ...updates };
    // Si la valeur actuelle ou le statut change, mettre à jour automatiquement dateDerniereMaj
    if (updates.valeurActuelle !== undefined || updates.statut !== undefined) {
      fullUpdates.dateDerniereMaj = new Date().toISOString().slice(0, 10);
    }

    const updated = current.map(d => d.id === id ? { ...d, ...fullUpdates } : d);
    this.save('objectifs_cibles', updated);
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      await updateDoc(doc(firestore, 'objectifs_cibles', id), fullUpdates as any);
      const syncedUpdated = this.get<ObjectifCible>('objectifs_cibles').map(d => d.id === id ? { ...d, synced: true } : d);
      this.save('objectifs_cibles', syncedUpdated);
    }
  }

  async deleteObjectifCible(id: string) {
    const current = this.get<ObjectifCible>('objectifs_cibles') || [];
    this.save('objectifs_cibles', current.filter(d => d.id !== id));
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      await deleteDoc(doc(firestore, 'objectifs_cibles', id));
    }
  }

  // Planification des changements (ISO 14001:2026 / ISO 45001 / ISO 9001 Clause 6.3)
  getChangementsSme(site?: Site | 'TOUS'): ChangementSME[] {
    const all = this.get<ChangementSME>('changements_sme') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(c => c.site === site || c.site === 'TOUS');
  }

  async createChangementSme(data: Omit<ChangementSME, 'id' | 'createdAt' | 'synced'> & { id?: string }) {
    const current = this.get<ChangementSME>('changements_sme') || [];
    const id = data.id || Date.now().toString();
    const newDoc: ChangementSME = {
      ...data,
      id,
      createdAt: new Date().toISOString(),
      synced: false
    };
    this.save('changements_sme', [newDoc, ...current]);
    const success = await this.pushToFirebase('changements_sme', newDoc);
    if (success) {
      const updated = this.get<ChangementSME>('changements_sme').map(d => d.id === newDoc.id ? { ...d, synced: true } : d);
      this.save('changements_sme', updated);
    }
    return newDoc;
  }

  async updateChangementSme(id: string, updates: Partial<ChangementSME>) {
    const current = this.get<ChangementSME>('changements_sme') || [];
    const existing = current.find(d => d.id === id);
    if (!existing) return;

    const fullUpdates = { ...updates };
    const updated = current.map(d => d.id === id ? { ...d, ...fullUpdates } : d);
    this.save('changements_sme', updated);
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      await updateDoc(doc(firestore, 'changements_sme', id), fullUpdates as any);
      const syncedUpdated = this.get<ChangementSME>('changements_sme').map(d => d.id === id ? { ...d, synced: true } : d);
      this.save('changements_sme', syncedUpdated);
    }
  }

  async deleteChangementSme(id: string) {
    const current = this.get<ChangementSME>('changements_sme') || [];
    this.save('changements_sme', current.filter(d => d.id !== id));
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      await deleteDoc(doc(firestore, 'changements_sme', id));
    }
  }

  // Fournisseurs & Prestataires Externes (ISO 9001:2015 Clause 8.4)
  getFournisseurs(site?: Site | 'TOUS'): Fournisseur[] {
    const all = this.get<Fournisseur>('fournisseurs') || [];
    if (!site || (site as string) === 'TOUS') return all;
    return all.filter(f => f.site === site || f.site === 'TOUS');
  }

  private computeFournisseurScore(crit: { delaiLivraison: number; qualitePrestation: number; conformiteSecurite: number; prixCompetitivite: number }): number {
    const sum = Number(crit.delaiLivraison || 0) + Number(crit.qualitePrestation || 0) + Number(crit.conformiteSecurite || 0) + Number(crit.prixCompetitivite || 0);
    return Math.round((sum / 20) * 100);
  }

  async createFournisseur(data: Omit<Fournisseur, 'id' | 'createdAt' | 'scoreGlobal' | 'synced'> & { id?: string; scoreGlobal?: number }) {
    const current = this.get<Fournisseur>('fournisseurs') || [];
    const id = data.id || Date.now().toString();
    const scoreGlobal = this.computeFournisseurScore(data.criteresEvaluation);
    const newDoc: Fournisseur = {
      ...data,
      id,
      scoreGlobal,
      createdAt: new Date().toISOString(),
      synced: false
    };
    this.save('fournisseurs', [newDoc, ...current]);
    const success = await this.pushToFirebase('fournisseurs', newDoc);
    if (success) {
      const updated = this.get<Fournisseur>('fournisseurs').map(d => d.id === newDoc.id ? { ...d, synced: true } : d);
      this.save('fournisseurs', updated);
    }
    return newDoc;
  }

  async updateFournisseur(id: string, updates: Partial<Fournisseur>) {
    const current = this.get<Fournisseur>('fournisseurs') || [];
    const existing = current.find(d => d.id === id);
    if (!existing) return;

    const criteres = updates.criteresEvaluation || existing.criteresEvaluation;
    const scoreGlobal = this.computeFournisseurScore(criteres);
    const fullUpdates = { ...updates, scoreGlobal };

    const updated = current.map(d => d.id === id ? { ...d, ...fullUpdates } : d);
    this.save('fournisseurs', updated);
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      await updateDoc(doc(firestore, 'fournisseurs', id), fullUpdates as any);
      const syncedUpdated = this.get<Fournisseur>('fournisseurs').map(d => d.id === id ? { ...d, synced: true } : d);
      this.save('fournisseurs', syncedUpdated);
    }
  }

  async deleteFournisseur(id: string) {
    const current = this.get<Fournisseur>('fournisseurs') || [];
    this.save('fournisseurs', current.filter(d => d.id !== id));
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      await deleteDoc(doc(firestore, 'fournisseurs', id));
    }
  }

  // Permis de Travail (PTW - ISO 45001:8.1)
  getPermisTravail(site?: Site | 'TOUS'): PermisTravail[] {
    const all = this.get<PermisTravail>('permis_travail') || [];
    if (!site || site === 'TOUS') return all;
    return all.filter(p => p.site === site);
  }

  async createPermisTravail(data: Omit<PermisTravail, 'id' | 'createdAt' | 'synced'> & { id?: string }) {
    const current = this.get<PermisTravail>('permis_travail') || [];
    const id = data.id || Date.now().toString();
    const newDoc: PermisTravail = {
      ...data,
      id,
      createdAt: new Date().toISOString(),
      synced: false
    };
    this.save('permis_travail', [newDoc, ...current]);
    const success = await this.pushToFirebase('permis_travail', newDoc);
    if (success) {
      const updated = this.get<PermisTravail>('permis_travail').map(d => d.id === newDoc.id ? { ...d, synced: true } : d);
      this.save('permis_travail', updated);
    }
    return newDoc;
  }

  async updatePermisTravail(id: string, updates: Partial<PermisTravail>) {
    const current = this.get<PermisTravail>('permis_travail') || [];
    const existing = current.find(d => d.id === id);
    if (!existing) return;

    const fullUpdates = { ...updates };
    const updated = current.map(d => d.id === id ? { ...d, ...fullUpdates } : d);
    this.save('permis_travail', updated);
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      await updateDoc(doc(firestore, 'permis_travail', id), fullUpdates as any);
      const syncedUpdated = this.get<PermisTravail>('permis_travail').map(d => d.id === id ? { ...d, synced: true } : d);
      this.save('permis_travail', syncedUpdated);
    }
  }

  async deletePermisTravail(id: string) {
    const current = this.get<PermisTravail>('permis_travail') || [];
    this.save('permis_travail', current.filter(d => d.id !== id));
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      await deleteDoc(doc(firestore, 'permis_travail', id));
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

export const db = new DB();
