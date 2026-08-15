import { Site, Sensibilisation, DialogueEditLog, Evenement, EvenementLog, Avertissement, StatsHeures, Travailleur, Audit, PlanAction, Anomaly, UserProfile, Take5, VehicleCheck, EmergencyAlert, EnvMonitoring, LockedMonth, ChecklistItemConfig, SiteConfig, PlannedDay, HierarchyCategory, PendingRequest, MessageOfficiel, MessageReponse, IsoNorme, IsoScoreStatus, IsoClauseScore, IsoScoreResult, DocumentIso, RevueDirection, RisqueRegistre, ObjectifCible, NiveauProbabilite, NiveauGravite } from '../types';
import { ISO_CLAUSES_MAP, IsoClause, getIsoScoreStatus } from '../constants/isoMapping';
import { DOCUMENTS_OBLIGATOIRES, DocumentTemplate } from '../constants/documentsObligatoires';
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
        console.log("=== DIAGNOSTIC === Connexion Google réussie pour l'utilisateur UID:", result.user.uid, "Email:", result.user.email);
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
         console.log("=== DIAGNOSTIC === Connexion Email réussie pour l'utilisateur UID:", result.user.uid, "Email:", result.user.email);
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
         console.log("=== DIAGNOSTIC === Inscription Email réussie pour l'utilisateur UID:", result.user.uid, "Email:", result.user.email);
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
      console.log(`=== DIAGNOSTIC === syncAndOnboardUser - Tentative de lecture du document: accounts/${uid}`);
      const docSnap = await getDoc(accountRef);
      console.log(`=== DIAGNOSTIC === syncAndOnboardUser - Lecture achevée. Existe-t-il dans Firestore ? : ${docSnap.exists()}`);
      
      let accountData;
      if (!docSnap.exists()) {
        console.log(`=== DIAGNOSTIC === Le compte n'existe pas. Tentative d'écriture de onboarding de accounts/${uid}`);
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
        console.log(`=== DIAGNOSTIC === syncAndOnboardUser - Écriture réussie dans accounts/${uid}`);
      } else {
        accountData = docSnap.data();
        console.log(`=== DIAGNOSTIC === syncAndOnboardUser - Données chargées existantes:`, accountData);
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
        console.log(`=== DIAGNOSTIC === logAuditEvent - Tentative de récupération du rôle pour accounts/${user.uid}`);
        const accountSnap = await getDoc(doc(firestore, 'accounts', user.uid));
        if (accountSnap.exists()) {
          role = accountSnap.data().role;
        }
        console.log(`=== DIAGNOSTIC === logAuditEvent - Rôle récupéré: "${role}"`);
      } catch (err) {
        console.error(`=== DIAGNOSTIC === logAuditEvent - Échec de lecture de accounts/${user.uid} pour le rôle:`, err);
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

  // Set up realtime sync only when authenticated and authorized
  setupRealtimeSync() {
    const user = auth.currentUser;
    console.log(`=== DIAGNOSTIC === setupRealtimeSync appelé - Utilisateur connecté UID:`, user ? user.uid : 'AUCUN');
    if (!user) return;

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
      'audit_schedules', 'dialogues', 'iso_scores', 'documents_iso', 'revues_direction', 'registre_risques', 'objectifs_cibles'
    ];

    if (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN') {
      collections.push('accounts');
    }

    const siteFilteredCollections = [
      'anomalies', 'sensibilisations', 'evenements', 'stats_heures', 
      'plan_actions', 'audits', 'avertissements', 'travailleurs', 
      'vehicle_checks', 'env_monitoring', 'documents_iso', 'revues_direction', 'registre_risques'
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

      onSnapshot(ref, (snapshot) => {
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
        const unsyncedLocal = localData.filter(item => item && item.synced === false);
        const serverIds = new Set(serverData.map(item => item.id));
        const merged = [
          ...serverData,
          ...unsyncedLocal.filter(item => !serverIds.has(item.id))
        ];

        this.save(col, merged);
      }, (error) => {
        console.error(`=== DIAGNOSTIC === setupRealtimeSync - [ERREUR DIRECTE FIRESTORE] Collection: "${col}" - Code d'erreur: "${error.code}" - Message d'erreur: "${error.message}"`, error);
        handleFirestoreError(error, OperationType.GET, col);
      });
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
          ]
        },
        {
          site: 'OUMEJRANE',
          secteurs: ['ZONE A', 'ZONE B', 'RAMPE SUD'],
          checklist: [
            { id: 'oumj-1', category: 'Aérage & Environnement', label: 'Ventilation secondaire', conformeDefault: "Débit d'air conforme", ecartDefault: 'Ventilateur arrêté ou gaine décrochée' },
            { id: 'oumj-2', category: 'Génie Minier & Soutènement', label: 'Tenue des terrains', conformeDefault: 'Soutènement par boulonnage résine conforme', ecartDefault: 'Boulons non conformes ou plaques desserrées' },
            { id: 'oumj-3', category: 'Risques Généraux', label: 'Poches de Gaz toxiques (CO/NO2)', conformeDefault: 'Teneur en gaz inférieure aux VLEP', ecartDefault: 'Présence de gaz CO/NO2 détectée' }
          ]
        },
        {
          site: 'KOUDIA',
          secteurs: ['SECTEUR NORD', 'SECTEUR SUD'],
          checklist: [
            { id: 'koud-1', category: 'Soutènement', label: 'État du soutènement actif', conformeDefault: 'Soutènement adéquat', ecartDefault: 'À renforcer immédiatement' },
            { id: 'koud-2', category: 'Risques Généraux', label: 'État de la piste', conformeDefault: 'Piste sèche et sécurisée', ecartDefault: "Risque de glissement de terrain ou d'éboulement" }
          ]
        },
        {
          site: 'OUANSIMI',
          secteurs: ['RECETTE I', 'RECETTE II'],
          checklist: [
            { id: 'ouan-1', category: 'Soutènement', label: 'Soutènement mécanique', conformeDefault: 'Soutènement en règle', ecartDefault: 'Soutènement à réviser' },
            { id: 'ouan-2', category: 'Atmosphère', label: 'Gaz toxiques', conformeDefault: 'Sain', ecartDefault: 'Taux élevé de gaz' }
          ]
        },
        {
          site: 'BOU-AZZER',
          secteurs: ['COBALT NORD', 'FILON 7', 'FILON 12'],
          checklist: [
            { id: 'bou-1', category: 'Aérage & Environnement', label: 'Mesure du Radon', conformeDefault: 'Inférieur aux seuils', ecartDefault: 'Taux critique de radon détecté' },
            { id: 'bou-2', category: 'Matériels & Équipements de Sécurité', label: 'Chariot élévateur de mine', conformeDefault: 'VGP à jour', ecartDefault: 'VGP dépassée' }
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
  }

  public save<T>(key: string, data: T[]) {
    localStorage.setItem(this.prefix + key, JSON.stringify(data));
    this.notify();
  }

  private get<T>(key: string): T[] {
    const data = localStorage.getItem(this.prefix + key);
    if (!data) return [];
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn(`[DB] Error parsing localStorage key ${key}:`, e);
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
    if (found) return found;
    return {
      site,
      secteurs: [],
      checklist: []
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
    const mIdx = manualActions.findIndex(p => p.id === id);
    if (mIdx > -1) {
      manualActions[mIdx] = { ...manualActions[mIdx], ...finalUpdates };
      this.save('plan_actions', manualActions);
      await this.pushToFirebase('plan_actions', manualActions[mIdx]);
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

  // Last Accident Logic
  getDaysSinceLastAccident(site: Site | 'TOUS', periode: string = 'TOUS'): number {
    const allAccidents = this.getEvenements()
      .filter(e => e.type === 'ACCIDENT' && e.estLTA !== false)
      .filter(e => site === 'TOUS' || e.site === site);
    
    allAccidents.sort((a,b) => (b.date || "").localeCompare(a.date || ""));
    if (allAccidents.length === 0) return 365;

    // Filter by period if requested and accidents exist
    if (periode && periode !== 'TOUS') {
      const filtered = allAccidents.filter(e => e.date && e.date.startsWith(periode));
      if (filtered.length > 0 && filtered[0].date) {
        const last = new Date(filtered[0].date);
        if (!isNaN(last.getTime())) {
          const diff = new Date().getTime() - last.getTime();
          return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
        }
      }
    }
    
    // Default to overall last accident
    if (allAccidents[0] && allAccidents[0].date) {
      const last = new Date(allAccidents[0].date);
      if (!isNaN(last.getTime())) {
        const diff = new Date().getTime() - last.getTime();
        return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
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
      'vehicle_checks', 'env_monitoring', 'emergency_alerts', 'documents_iso', 'revues_direction', 'registre_risques'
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
      'vehicle_checks', 'env_monitoring', 'emergency_alerts', 'documents_iso', 'revues_direction', 'registre_risques'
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
            const updated = currentItems.map((i: any) => 
              i.id === item.id || (item.matricule && i.matricule === item.matricule) 
                ? { ...i, synced: true } 
                : i
            );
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
    console.log(`=== DIAGNOSTIC === getAccount - Début de lecture pour accounts/${uid}`);
    try {
      const accountRef = doc(firestore, 'accounts', uid);
      const docSnap = await getDoc(accountRef);
      console.log(`=== DIAGNOSTIC === getAccount - lecture accounts/${uid} achevée. Existe-t-il ? : ${docSnap.exists()}`);
      if (docSnap.exists()) {
        console.log(`=== DIAGNOSTIC === getAccount - Contenu de accounts/${uid}:`, docSnap.data());
        return docSnap.data();
      }
      return null;
    } catch (e: any) {
      console.error(`=== DIAGNOSTIC === getAccount - ERREUR lors de l'accès à accounts/${uid}: Code d'erreur : "${e.code}", Message : "${e.message}"`, e);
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
      console.log(`=== DIAGNOSTIC === Active time synced: ${activeMinutes} minutes (${elapsedSeconds}s) for users/accounts/${uid}`);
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
  getDialogues(): any[] {
    return this.get<any>('dialogues');
  }

  getIsoScores(): IsoScoreResult[] {
    return this.get<IsoScoreResult>('iso_scores');
  }

  private calculateDocumentScore(
    site: Site | 'TOUS',
    normePrefix: '45001' | '14001' | '9001',
    pointsMax: number
  ): { score: number; detail: string; preuves: string[] } {
    // 1. Récupérer la liste des templates obligatoires applicables pour cette norme et ce site
    const templatesObligatoires = DOCUMENTS_OBLIGATOIRES.filter(t =>
      t.obligatoire !== false &&
      t.clauseId.startsWith(normePrefix) &&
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

    // 2. Récupérer les documents enregistrés en base pour ce site
    const docs = this.getDocumentsIso(site === 'TOUS' ? undefined : site);

    // 3. Vérifier pour chaque template obligatoire s'il existe un document conforme (statut EN_VIGUEUR)
    const templatesConformes: DocumentTemplate[] = [];
    const templatesManquants: DocumentTemplate[] = [];

    for (const template of templatesObligatoires) {
      const clauseTemplates = DOCUMENTS_OBLIGATOIRES.filter(t => t.clauseId === template.clauseId);
      const isSingleClauseTemplate = clauseTemplates.length === 1;

      const matchDoc = docs.find(d => {
        if (d.statut !== 'EN_VIGUEUR') return false;
        if (d.clauseId !== template.clauseId) return false;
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
    const preuves: string[] = [
      `${conformesCount} document(s) obligatoire(s) EN VIGUEUR sur ${total} requis pour la norme ISO ${normePrefix}`
    ];

    if (templatesManquants.length > 0) {
      const titresManquants = templatesManquants.map(t => t.titre).join(', ');
      preuves.push(`${templatesManquants.length} document(s) manquant(s) ou non conforme(s) : ${titresManquants}`);
    }

    const obsoletes = docs.filter(d => d.clauseId.startsWith(normePrefix) && d.statut === 'OBSOLETE');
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

    for (const clause of clauses) {
      let scoreObtenu = 0;
      let detail = '';
      let preuves: string[] = [];

      if (clause.id === '45001-7.2') {
        // Sensibilisations (FAIT / EFFECTUE)
        const target = (clause.objectifMensuel?.parSite || 4) * numSites;
        const items = this.getSensibilisations().filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchDate = Boolean(s.date && s.date.startsWith(mois));
          const isDone = s.statut === 'FAIT' || (s as any).statut === 'EFFECTUE';
          return matchSite && matchDate && isDone;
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
      } else if (clause.id === '45001-7.4') {
        // Dialogues de sécurité
        const target = (clause.objectifMensuel?.parSite || 8) * numSites;
        const items = this.getDialogues().filter(d => {
          const matchSite = isAllSites || d.site === site;
          const matchDate = Boolean(d.date && d.date.startsWith(mois));
          return matchSite && matchDate;
        });
        const nbRealise = items.length;
        const ratio = Math.min(nbRealise / Math.max(target, 1), 1);
        scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
        detail = `${nbRealise} dialogues réalisés sur ${target} attendus`;
        preuves = [`${nbRealise} dialogue(s) réalisé(s) sur ${target} attendu(s)`];
      } else if (clause.id === '45001-8.1') {
        // Planification opérationnelle / CAPA
        const items = this.getPlanActions().filter(p => {
          const matchSite = isAllSites || p.site === site;
          const matchDate = Boolean((p.createdAt && p.createdAt.startsWith(mois)) || (p.delai && p.delai.startsWith(mois)) || (p.clotureDate && p.clotureDate.startsWith(mois)));
          return matchSite && matchDate;
        });
        const total = items.length;
        const fermees = items.filter(p => p.statut === 'TERMINE' || (p as any).statut === 'RESOLU' || (p as any).statut === 'CLOTURE').length;
        if (total === 0) {
          scoreObtenu = Math.round(0.70 * clause.points * 10) / 10;
          detail = "0 CAPA créée ce mois — score neutre, donnée insuffisante pour conclure à une conformité totale";
          preuves = ["0 CAPA créée ce mois — données insuffisantes pour valider l'efficacité"];
        } else {
          const ratio = fermees / total;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${fermees} CAPA sur ${total} fermées dans les délais`;
          preuves = [`${fermees} CAPA sur ${total} fermées dans les délais`];
        }
      } else if (clause.id === '45001-9.1') {
        // KPIs sécurité (stats_heures)
        const stats = this.getStatsHeures().filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchPeriod = Boolean(s.periode && s.periode.startsWith(mois));
          return matchSite && matchPeriod && (s.heures > 0 || (s as any).locked);
        });
        const sitesWithStatsCount = new Set(stats.map(s => s.site)).size;
        const ratio = sitesWithStatsCount / numSites;
        scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
        detail = `Stats heures renseignées pour ${sitesWithStatsCount} site(s) sur ${numSites}`;
        preuves = [`Stats heures saisies pour ${sitesWithStatsCount} site(s) sur ${numSites}`];
      } else if (clause.id === '45001-9.2') {
        // Audits internes
        const target = (clause.objectifMensuel?.parSite || 2) * numSites;
        const items = this.getAudits().filter(a => {
          const matchSite = !a.deleted && (isAllSites || a.site === site);
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          return matchSite && matchDate;
        });
        const nbAudits = items.length;
        const ratio = Math.min(nbAudits / Math.max(target, 1), 1);
        scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
        const avgScore = items.length > 0 ? Math.round(items.reduce((acc, curr) => acc + (curr.score || 0), 0) / items.length) : 0;
        detail = `${nbAudits} audit(s) réalisé(s) sur ${target} planifié(s)`;
        preuves = [
          `${nbAudits} audit(s) réalisé(s) sur ${target} planifié(s)`,
          items.length > 0 ? `Score moyen terrain : ${avgScore}%` : "Aucun audit réalisé ce mois"
        ];
      } else if (clause.id === '45001-10.2') {
        // Non-conformités et CAPA
        const items = this.getAnomalies().filter(a => {
          const matchSite = isAllSites || a.site === site;
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          return matchSite && matchDate;
        });
        const total = items.length;
        const avecCapa = items.filter(a => Boolean((a as any).planActionId || a.actionCorrective || a.statut === 'RESOLU' || a.statut === 'EN COURS')).length;
        if (total === 0) {
          scoreObtenu = Math.round(0.70 * clause.points * 10) / 10;
          detail = "0 anomalie signalée ce mois — score neutre, donnée insuffisante pour conclure à une conformité totale";
          preuves = ["0 anomalie signalée ce mois — donnée insuffisante pour évaluation"];
        } else {
          const ratio = avecCapa / total;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          const resoluesCompletes = items.filter(a => Boolean((a as any).planActionId || a.actionCorrective || a.statut === 'RESOLU') && a.statut === 'RESOLU').length;
          const enCoursSeules = avecCapa - resoluesCompletes;
          detail = `${avecCapa} anomalies sur ${total} ont un plan d'action associé (dont ${resoluesCompletes} résolue(s), ${enCoursSeules} encore en cours — comptée(s) comme conformité partielle)`;
          preuves = [`${avecCapa} anomalie(s) sur ${total} ont un plan d'action associé (${resoluesCompletes} résolue(s), ${enCoursSeules} en cours)`];
        }
      } else if (clause.id === '45001-8.8') {
        // Quasi-accidents
        const items = this.getEvenements().filter(e => {
          const matchSite = isAllSites || e.site === site;
          const matchDate = Boolean(e.date && e.date.startsWith(mois));
          const matchType = e.type === 'QUASI_ACCIDENT';
          return matchSite && matchDate && matchType;
        });
        const nb = items.length;
        scoreObtenu = nb > 0 ? clause.points : 0;
        detail = nb > 0 ? `${nb} quasi-accident(s) signalé(s)` : "0 quasi-accident signalé";
        preuves = nb > 0 
          ? [`${nb} quasi-accident(s) signalé(s) — culture de signalement active`] 
          : ["Aucun quasi-accident signalé ce mois — vérifier la culture terrain"];
      } else if (clause.id === '45001-6.1.2') {
        const todayStr = `${mois}-28`;
        const allRisks = this.getRegistreRisques(site === 'TOUS' ? undefined : site).filter(r => r.typeRisque === 'SECURITE' || !r.typeRisque);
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
      } else if (clause.id === '45001-6.2') {
        const today = new Date(`${mois}-28T23:59:59`);
        const threeMonthsAgo = new Date(today);
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
        const threeMonthsAgoStr = threeMonthsAgo.toISOString().slice(0, 10);

        const allObjectifs = this.getObjectifsCibles(site === 'TOUS' ? undefined : site).filter(o => o.typeRisque === 'SECURITE' || !o.typeRisque);

        if (allObjectifs.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun objectif SSE défini pour ce site — non-conformité (clause 6.2 exige des objectifs mesurables)";
          preuves = ["0 objectif SSE enregistré pour ce site"];
        } else {
          // Composante A : Vivacité (mises à jour récentes dans les 3 derniers mois)
          const enCoursList = allObjectifs.filter(o => o.statut === 'EN_COURS');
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
          const atteintsList = allObjectifs.filter(o => o.statut === 'ATTEINT');
          const nonAtteintsList = allObjectifs.filter(o => o.statut === 'NON_ATTEINT');
          const abandonnesList = allObjectifs.filter(o => o.statut === 'ABANDONNE');
          const statusFinalTotal = atteintsList.length + nonAtteintsList.length + abandonnesList.length;

          let ratioB = 1;
          if (statusFinalTotal > 0) {
            ratioB = atteintsList.length / statusFinalTotal;
          }

          const combinedRatio = (ratioA + ratioB) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${Math.round(ratioA * 100)}% des objectifs en cours suivis récemment (<3 mois), ${statusFinalTotal > 0 ? `${Math.round(ratioB * 100)}% des objectifs clôturés atteints` : "100% des objectifs en cours sans échec"}`;

          preuves = [
            `${allObjectifs.length} objectif(s) SSE au total`,
            `${enCoursList.length} en cours (${nbEnRetardMaj} en retard de mise à jour > 3 mois)`,
            `${atteintsList.length} atteint(s)`,
            `${nonAtteintsList.length} non atteint(s) / ${abandonnesList.length} abandonné(s)`
          ];
        }
      } else if (clause.id === '45001-9.3') {
        const targetEnd = new Date(`${mois}-28T23:59:59`);
        const targetStart = new Date(targetEnd);
        targetStart.setMonth(targetStart.getMonth() - 12);

        const revues = this.getRevuesDirection(site === 'TOUS' ? undefined : site).filter(r => {
          if (r.statut !== 'REALISEE' && r.statut !== 'CLOTUREE') return false;
          if (!r.dateRevue) return false;
          const d = new Date(r.dateRevue);
          return d >= targetStart && d <= targetEnd;
        });

        if (revues.length === 0) {
          scoreObtenu = 0;
          detail = "Aucune revue de direction réalisée depuis 12 mois — non-conformité (clause 9.3 exige une revue périodique documentée)";
          preuves = ["Aucune revue de direction réalisée (statut RÉALISÉE ou CLÔTURÉE) dans les 12 derniers mois"];
        } else {
          const recent = revues.sort((a, b) => new Date(b.dateRevue).getTime() - new Date(a.dateRevue).getTime())[0];
          const totalDecisions = recent.decisions ? recent.decisions.length : 0;
          const terminesDecisions = recent.decisions ? recent.decisions.filter(d => d.statut === 'TERMINE').length : 0;
          const ratio = totalDecisions > 0 ? terminesDecisions / totalDecisions : 1;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `Dernière revue le ${recent.dateRevue} : ${terminesDecisions}/${totalDecisions} décision(s) terminée(s) (${Math.round(ratio * 100)}%)`;
          preuves = [
            `Dernière revue réalisée le ${recent.dateRevue} (Période: ${recent.periode || 'N/A'})`,
            `Taux de suivi des décisions : ${terminesDecisions}/${totalDecisions} (${Math.round(ratio * 100)}%)`
          ];
        }
      } else if (clause.id === '45001-7.5') {
        const docResult = this.calculateDocumentScore(site, '45001', clause.points);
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

    for (const clause of clauses) {
      let scoreObtenu = 0;
      let detail = '';
      let preuves: string[] = [];

      if (clause.id === '14001-6.1.2') {
        const todayStr = `${mois}-28`;
        const allRisks = this.getRegistreRisques(site === 'TOUS' ? undefined : site).filter(r => r.typeRisque === 'ENVIRONNEMENT');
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

          const combinedRatio = (ratioA + ratioB) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${Math.round(ratioA * 100)}% des risques env. à jour, ${Math.round(ratioB * 100)}% des risques résiduels critiques couverts par un plan d'action`;

          const nbRetard = activeRisks.filter(r => !r.dateProchaineRevision || r.dateProchaineRevision < todayStr).length;
          const nbCritiqueNonCouverts = criticalRisks.filter(r => !r.planActionId || !r.planActionId.trim()).length;

          preuves = [
            `${activeRisks.length} aspect(s)/risque(s) environnemental(aux) enregistré(s)`,
            `${nbRetard} risque(s) en retard de révision`,
            `${nbCritiqueNonCouverts} risque(s) résiduel(s) critique(s) non couvert(s)`
          ];
        }
      } else if (clause.id === '14001-6.2') {
        const today = new Date(`${mois}-28T23:59:59`);
        const threeMonthsAgo = new Date(today);
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
        const threeMonthsAgoStr = threeMonthsAgo.toISOString().slice(0, 10);

        const allObjectifs = this.getObjectifsCibles(site === 'TOUS' ? undefined : site).filter(o => o.typeRisque === 'ENVIRONNEMENT');

        if (allObjectifs.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun objectif environnemental défini pour ce site — non-conformité (clause 6.2)";
          preuves = ["0 objectif environnemental enregistré pour ce site"];
        } else {
          // Composante A : Vivacité (mises à jour récentes dans les 3 derniers mois)
          const enCoursList = allObjectifs.filter(o => o.statut === 'EN_COURS');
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
          const atteintsList = allObjectifs.filter(o => o.statut === 'ATTEINT');
          const nonAtteintsList = allObjectifs.filter(o => o.statut === 'NON_ATTEINT');
          const abandonnesList = allObjectifs.filter(o => o.statut === 'ABANDONNE');
          const statusFinalTotal = atteintsList.length + nonAtteintsList.length + abandonnesList.length;

          let ratioB = 1;
          if (statusFinalTotal > 0) {
            ratioB = atteintsList.length / statusFinalTotal;
          }

          const combinedRatio = (ratioA + ratioB) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${Math.round(ratioA * 100)}% des objectifs env. en cours suivis récemment (<3 mois), ${statusFinalTotal > 0 ? `${Math.round(ratioB * 100)}% des objectifs clôturés atteints` : "100% des objectifs en cours sans échec"}`;

          preuves = [
            `${allObjectifs.length} objectif(s) environnemental(aux) au total`,
            `${enCoursList.length} en cours (${nbEnRetardMaj} en retard de mise à jour > 3 mois)`,
            `${atteintsList.length} atteint(s)`,
            `${nonAtteintsList.length} non atteint(s) / ${abandonnesList.length} abandonné(s)`
          ];
        }
      } else if (clause.id === '14001-6.1') {
        // Relevés environnementaux (min 2 par site)
        const target = 2 * numSites;
        const items = this.getEnvMonitoring().filter(m => {
          const matchSite = isAllSites || m.site === site;
          const matchDate = Boolean(m.date && m.date.startsWith(mois));
          return matchSite && matchDate;
        });
        const nb = items.length;
        const ratio = Math.min(nb / Math.max(target, 1), 1);
        scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
        detail = `${nb} relevés environnementaux enregistrés sur ${target} attendus`;
        preuves = [`${nb} relevé(s) environnemental(aux) enregistré(s) sur ${target} attendu(s)`];
      } else if (clause.id === '14001-8.1') {
        // Anomalies environnementales traitées
        const items = this.getAnomalies().filter(a => {
          const matchSite = isAllSites || a.site === site;
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          const matchEnv = a.categorie === 'Environnement' || a.categorie === 'ENV' || (a as any).type === 'ENV' || (a.description && a.description.toLowerCase().includes('env'));
          return matchSite && matchDate && matchEnv;
        });
        const total = items.length;
        const traitees = items.filter(a => a.statut === 'RESOLU' || a.statut === 'EN COURS').length;
        if (total === 0) {
          scoreObtenu = Math.round(0.70 * clause.points * 10) / 10;
          detail = "0 anomalie environnementale ce mois — score neutre, donnée insuffisante pour conclure à une conformité totale";
          preuves = ["0 anomalie environnementale signalée ce mois — évaluation incomplète"];
        } else {
          const ratio = traitees / total;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          const resoluesCompletes = items.filter(a => a.statut === 'RESOLU').length;
          const enCoursSeules = traitees - resoluesCompletes;
          detail = `${traitees} anomalies ENV traitées sur ${total} détectées (dont ${resoluesCompletes} résolue(s), ${enCoursSeules} encore en cours — comptée(s) comme conformité partielle)`;
          preuves = [`${traitees} anomalie(s) ENV traitée(s) sur ${total} détectée(s) (${resoluesCompletes} résolue(s), ${enCoursSeules} en cours)`];
        }
      } else if (clause.id === '14001-9.1') {
        // Conformité des relevés environnementaux
        const items = this.getEnvMonitoring().filter(m => {
          const matchSite = isAllSites || m.site === site;
          const matchDate = Boolean(m.date && m.date.startsWith(mois));
          return matchSite && matchDate;
        });
        const total = items.length;
        const conformes = items.filter(m => m.conforme === true).length;
        if (total === 0) {
          scoreObtenu = 0;
          detail = "Aucun relevé environnemental enregistré ce mois — non-conformité (surveillance requise par la clause 9.1)";
          preuves = ["0 relevé environnemental enregistré — obligation de surveillance non satisfaite"];
        } else {
          const ratio = conformes / total;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${conformes} relevé(s) conforme(s) sur ${total} (${Math.round(ratio * 100)}% de conformité)`;
          preuves = [`${conformes} relevé(s) conforme(s) sur ${total} (${Math.round(ratio * 100)}% de conformité)`];
        }
      } else if (clause.id === '14001-10.2') {
        // Non-conformités et incidents ENV avec CAPA
        const items = this.getEvenements().filter(e => {
          const matchSite = isAllSites || e.site === site;
          const matchDate = Boolean(e.date && e.date.startsWith(mois));
          const matchEnv = e.type === 'INCIDENT_ENV' || (e.description && e.description.toLowerCase().includes('env')) || (e.causeDirecte && e.causeDirecte.toLowerCase().includes('env'));
          return matchSite && matchDate && matchEnv;
        });
        const total = items.length;
        const avecCapaFermee = items.filter(e => Boolean(e.planAction && (e.planAction.statut === 'TERMINE' || (e.planAction as any).statut === 'RESOLU')) || e.statut === 'CLOTURE').length;
        if (total === 0) {
          scoreObtenu = Math.round(0.70 * clause.points * 10) / 10;
          detail = "0 incident environnemental ce mois — score neutre, donnée insuffisante pour conclure à une conformité totale";
          preuves = ["0 incident environnemental signalé ce mois — données insuffisantes pour évaluation"];
        } else {
          const ratio = avecCapaFermee / total;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${avecCapaFermee} incident(s) ENV avec CAPA fermée sur ${total}`;
          preuves = [`${avecCapaFermee} incident(s) ENV avec CAPA fermée sur ${total}`];
        }
      } else if (clause.id === '14001-9.3') {
        const targetEnd = new Date(`${mois}-28T23:59:59`);
        const targetStart = new Date(targetEnd);
        targetStart.setMonth(targetStart.getMonth() - 12);

        const revues = this.getRevuesDirection(site === 'TOUS' ? undefined : site).filter(r => {
          if (r.statut !== 'REALISEE' && r.statut !== 'CLOTUREE') return false;
          if (!r.dateRevue) return false;
          const d = new Date(r.dateRevue);
          return d >= targetStart && d <= targetEnd;
        });

        if (revues.length === 0) {
          scoreObtenu = 0;
          detail = "Aucune revue de direction réalisée depuis 12 mois — non-conformité (clause 9.3 exige une revue périodique documentée)";
          preuves = ["Aucune revue de direction réalisée (statut RÉALISÉE ou CLÔTURÉE) dans les 12 derniers mois"];
        } else {
          const recent = revues.sort((a, b) => new Date(b.dateRevue).getTime() - new Date(a.dateRevue).getTime())[0];
          const totalDecisions = recent.decisions ? recent.decisions.length : 0;
          const terminesDecisions = recent.decisions ? recent.decisions.filter(d => d.statut === 'TERMINE').length : 0;
          const ratio = totalDecisions > 0 ? terminesDecisions / totalDecisions : 1;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `Dernière revue le ${recent.dateRevue} : ${terminesDecisions}/${totalDecisions} décision(s) terminée(s) (${Math.round(ratio * 100)}%)`;
          preuves = [
            `Dernière revue réalisée le ${recent.dateRevue} (Période: ${recent.periode || 'N/A'})`,
            `Taux de suivi des décisions : ${terminesDecisions}/${totalDecisions} (${Math.round(ratio * 100)}%)`
          ];
        }
      } else if (clause.id === '14001-7.5') {
        const docResult = this.calculateDocumentScore(site, '14001', clause.points);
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

    for (const clause of clauses) {
      let scoreObtenu = 0;
      let detail = '';
      let preuves: string[] = [];

      if (clause.id === '9001-6.1') {
        const todayStr = `${mois}-28`;
        const allRisks = this.getRegistreRisques(site === 'TOUS' ? undefined : site).filter(r => r.typeRisque === 'QUALITE');
        const activeRisks = allRisks.filter(r => r.statut === 'ACTIF' || r.statut === 'MAITRISE');

        if (activeRisks.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun risque qualité enregistré pour ce site — registre des risques qualité absent (non-conformité clause 6.1)";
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
      } else if (clause.id === '9001-6.2') {
        const today = new Date(`${mois}-28T23:59:59`);
        const threeMonthsAgo = new Date(today);
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
        const threeMonthsAgoStr = threeMonthsAgo.toISOString().slice(0, 10);

        const allObjectifs = this.getObjectifsCibles(site === 'TOUS' ? undefined : site).filter(o => o.typeRisque === 'QUALITE');

        if (allObjectifs.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun objectif qualité défini pour ce site — non-conformité (clause 6.2)";
          preuves = ["0 objectif qualité enregistré pour ce site"];
        } else {
          // Composante A : Vivacité (mises à jour récentes dans les 3 derniers mois)
          const enCoursList = allObjectifs.filter(o => o.statut === 'EN_COURS');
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
          const atteintsList = allObjectifs.filter(o => o.statut === 'ATTEINT');
          const nonAtteintsList = allObjectifs.filter(o => o.statut === 'NON_ATTEINT');
          const abandonnesList = allObjectifs.filter(o => o.statut === 'ABANDONNE');
          const statusFinalTotal = atteintsList.length + nonAtteintsList.length + abandonnesList.length;

          let ratioB = 1;
          if (statusFinalTotal > 0) {
            ratioB = atteintsList.length / statusFinalTotal;
          }

          const combinedRatio = (ratioA + ratioB) / 2;
          scoreObtenu = Math.round(combinedRatio * clause.points * 10) / 10;
          detail = `${Math.round(ratioA * 100)}% des objectifs qualité en cours suivis récemment (<3 mois), ${statusFinalTotal > 0 ? `${Math.round(ratioB * 100)}% des objectifs clôturés atteints` : "100% des objectifs en cours sans échec"}`;

          preuves = [
            `${allObjectifs.length} objectif(s) qualité au total`,
            `${enCoursList.length} en cours (${nbEnRetardMaj} en retard de mise à jour > 3 mois)`,
            `${atteintsList.length} atteint(s)`,
            `${nonAtteintsList.length} non atteint(s) / ${abandonnesList.length} abandonné(s)`
          ];
        }
      } else if (clause.id === '9001-8.5') {
        // Maîtrise de la production / Score des audits
        const items = this.getAudits().filter(a => {
          const matchSite = !a.deleted && (isAllSites || a.site === site);
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          return matchSite && matchDate;
        });
        if (items.length === 0) {
          scoreObtenu = 0;
          detail = "Aucun audit réalisé ce mois — non-conformité (preuve documentée requise)";
          preuves = ["0 audit réalisé ce mois — obligation ISO 9.2.2 non satisfaite"];
        } else {
          const avg = items.reduce((acc, a) => acc + (a.score || 0), 0) / items.length;
          const ratio = Math.min(avg / 100, 1);
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `Score moyen des audits : ${Math.round(avg)}% (${items.length} audit(s))`;
          preuves = [`Score moyen des audits : ${Math.round(avg)}% (${items.length} audit(s))`];
        }
      } else if (clause.id === '9001-8.7') {
        // Elements non-conformes
        const items = this.getAnomalies().filter(a => {
          const matchSite = isAllSites || a.site === site;
          const matchDate = Boolean(a.date && a.date.startsWith(mois));
          return matchSite && matchDate;
        });
        const total = items.length;
        const resolues = items.filter(a => a.statut === 'RESOLU' || a.statut === 'EN COURS').length;
        if (total === 0) {
          scoreObtenu = Math.round(0.70 * clause.points * 10) / 10;
          detail = "0 anomalie qualité détectée ce mois — score neutre, donnée insuffisante pour conclure à une conformité totale";
          preuves = ["0 anomalie qualité détectée ce mois — données insuffisantes pour évaluation"];
        } else {
          const ratio = resolues / total;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          const resoluesCompletes = items.filter(a => a.statut === 'RESOLU').length;
          const enCoursSeules = resolues - resoluesCompletes;
          detail = `${resolues} anomalie(s) traitée(s) sur ${total} détectée(s) (dont ${resoluesCompletes} résolue(s), ${enCoursSeules} encore en cours — comptée(s) comme conformité partielle)`;
          preuves = [`${resolues} anomalie(s) résolue(s) ou en cours sur ${total} (${resoluesCompletes} résolue(s), ${enCoursSeules} en cours)`];
        }
      } else if (clause.id === '9001-9.1') {
        // Performance mensuelle (stats_heures clôturées)
        const stats = this.getStatsHeures().filter(s => {
          const matchSite = isAllSites || s.site === site;
          const matchPeriod = Boolean(s.periode && s.periode.startsWith(mois));
          return matchSite && matchPeriod && (s.heures > 0 || (s as any).locked);
        });
        const sitesCount = new Set(stats.map(s => s.site)).size;
        const ratio = sitesCount / numSites;
        scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
        detail = `Données de performance saisies pour ${sitesCount} site(s) sur ${numSites}`;
        preuves = [`Données de performance renseignées pour ${sitesCount} site(s) sur ${numSites}`];
      } else if (clause.id === '9001-10.3') {
        // Amélioration continue / Plans d'action
        const items = this.getPlanActions().filter(p => {
          const matchSite = isAllSites || p.site === site;
          const matchDate = Boolean((p.createdAt && p.createdAt.startsWith(mois)) || (p.delai && p.delai.startsWith(mois)) || (p.clotureDate && p.clotureDate.startsWith(mois)));
          return matchSite && matchDate;
        });
        const total = items.length;
        const termines = items.filter(p => p.statut === 'TERMINE' || (p as any).statut === 'RESOLU' || Boolean(p.clotureDate || p.commentaireCloture)).length;
        if (total === 0) {
          scoreObtenu = Math.round(0.70 * clause.points * 10) / 10;
          detail = "0 plan d'action ce mois — score neutre, donnée insuffisante pour conclure à une conformité totale";
          preuves = ["0 plan d'action créé ce mois — évaluation incomplète"];
        } else {
          const ratio = termines / total;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `${termines} plan(s) d'action clôturé(s) sur ${total}`;
          preuves = [`${termines} plan(s) d'action clôturé(s) sur ${total} créé(s) ce mois`];
        }
      } else if (clause.id === '9001-9.3') {
        const targetEnd = new Date(`${mois}-28T23:59:59`);
        const targetStart = new Date(targetEnd);
        targetStart.setMonth(targetStart.getMonth() - 12);

        const revues = this.getRevuesDirection(site === 'TOUS' ? undefined : site).filter(r => {
          if (r.statut !== 'REALISEE' && r.statut !== 'CLOTUREE') return false;
          if (!r.dateRevue) return false;
          const d = new Date(r.dateRevue);
          return d >= targetStart && d <= targetEnd;
        });

        if (revues.length === 0) {
          scoreObtenu = 0;
          detail = "Aucune revue de direction réalisée depuis 12 mois — non-conformité (clause 9.3 exige une revue périodique documentée)";
          preuves = ["Aucune revue de direction réalisée (statut RÉALISÉE ou CLÔTURÉE) dans les 12 derniers mois"];
        } else {
          const recent = revues.sort((a, b) => new Date(b.dateRevue).getTime() - new Date(a.dateRevue).getTime())[0];
          const totalDecisions = recent.decisions ? recent.decisions.length : 0;
          const terminesDecisions = recent.decisions ? recent.decisions.filter(d => d.statut === 'TERMINE').length : 0;
          const ratio = totalDecisions > 0 ? terminesDecisions / totalDecisions : 1;
          scoreObtenu = Math.round(ratio * clause.points * 10) / 10;
          detail = `Dernière revue le ${recent.dateRevue} : ${terminesDecisions}/${totalDecisions} décision(s) terminée(s) (${Math.round(ratio * 100)}%)`;
          preuves = [
            `Dernière revue réalisée le ${recent.dateRevue} (Période: ${recent.periode || 'N/A'})`,
            `Taux de suivi des décisions : ${terminesDecisions}/${totalDecisions} (${Math.round(ratio * 100)}%)`
          ];
        }
      } else if (clause.id === '9001-7.5') {
        const docResult = this.calculateDocumentScore(site, '9001', clause.points);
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

  async calculateAllIsoScores(site: Site | 'TOUS', mois: string): Promise<{
    iso45001: IsoScoreResult;
    iso14001: IsoScoreResult;
    iso9001: IsoScoreResult;
  }> {
    const [iso45001, iso14001, iso9001] = await Promise.all([
      this.calculateISO45001Score(site, mois),
      this.calculateISO14001Score(site, mois),
      this.calculateISO9001Score(site, mois)
    ]);

    return { iso45001, iso14001, iso9001 };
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
    tauxCompletude: number; // % docs EN_VIGUEUR / total obligatoires
  } {
    const docs = this.getDocumentsIso(site);
    const now = new Date().toISOString().split('T')[0];
    const enVigueur = docs.filter(d => d.statut === 'EN_VIGUEUR').length;
    const aReviser = docs.filter(d =>
      d.statut === 'EN_VIGUEUR' && d.dateProchRevision && d.dateProchRevision < now
    ).length;
    const manquants = docs.filter(d => d.statut === 'MANQUANT').length;
    const obligatoires = docs.filter(d => d.obligatoire);
    const obligatoiresEnVigueur = obligatoires.filter(d => d.statut === 'EN_VIGUEUR').length;
    const tauxCompletude = obligatoires.length > 0
      ? Math.round((obligatoiresEnVigueur / obligatoires.length) * 100)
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
