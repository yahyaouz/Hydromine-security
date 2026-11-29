/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, cloneElement, lazy, Suspense } from "react";
import {
  Home, BookOpen, AlertTriangle, BarChart2, CheckCircle, RefreshCcw, Clock, Users,
  Settings, Plus, FileText, Search, Activity, ShieldCheck, Award, Zap, ArrowRight,
  ShieldAlert, MessageSquare, Bell, TriangleAlert, Moon, Sun, Trophy, Sliders,
  PanelLeftOpen, PanelLeftClose, LogOut, Send, Megaphone, Mail, Monitor, Smartphone,
  Wifi, WifiOff, FolderOpen, Target, Truck, Workflow, FileCheck
} from "lucide-react";

import { motion, AnimatePresence } from "motion/react";

import { db } from "./lib/db";
import { sanitizeInput, detectThreat } from "./lib/security";
import { auth, db as firestore } from "./lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot, collection } from "firebase/firestore";
import { LoginPage } from "./components/LoginPage";
import { Site, UserProfile, MessageOfficiel, MessageReponse, DemandeSuppression } from "./types";

import { FieldRecordsHub } from "./components/FieldRecordsHub";
import { PilotageDashboard } from "./components/PilotageDashboard";
const MonthlyReportsModule = lazy(() => import("./components/MonthlyReportsModule").then(m => ({ default: m.MonthlyReportsModule })));
import { OnboardingPage } from "./components/OnboardingPage";
import { PendingApprovalPage } from "./components/PendingApprovalPage";
import { RefusDemandeModal } from "./components/DemandeSuppressionModal";
import arrierePlan from "./assets/images/arriere_plan.webp";
import bannerExcellence from "./assets/images/Banner excellence.jpg";

// Modularized Components
const CAPAModule = lazy(() => import("./components/CAPAModule").then(m => ({ default: m.CAPAModule })));
const AuditModule = lazy(() => import("./components/AuditComponents").then(m => ({ default: m.AuditModule })));
const SettingsModule = lazy(() => import("./components/SettingsModule").then(m => ({ default: m.SettingsModule })));
const SensibilisationModule = lazy(() => import("./components/SensibilisationComponents").then(m => ({ default: m.SensibilisationModule })));
const LawModule = lazy(() => import("./components/LawModule").then(m => ({ default: m.LawModule })));
const SafetyCultureModule = lazy(() => import("./components/SafetyCultureComponents").then(m => ({ default: m.SafetyCultureModule })));
const EvenementModule = lazy(() => import("./components/EvenementComponents").then(m => ({ default: m.EvenementModule })));
const AnomalyModule = lazy(() => import("./components/AnomalyComponents").then(m => ({ default: m.AnomalyModule })));
const AvertissementModule = lazy(() => import("./components/AvertissementComponents").then(m => ({ default: m.AvertissementModule })));
const ScoreSecuriteModule = lazy(() => import("./components/ScoreSecuriteModule").then(m => ({ default: m.ScoreSecuriteModule })));
const WorkforceModule = lazy(() => import("./components/WorkforceModule").then(m => ({ default: m.WorkforceModule })));
const VGPModule = lazy(() => import("./components/VGPComponents").then(m => ({ default: m.VGPModule })));
const CertificationIsoModule = lazy(() => import("./components/IsoCertificationComponents").then(m => ({ default: m.CertificationIsoModule })));
const SalleAuditModule = lazy(() => import("./components/SalleAuditModule").then(m => ({ default: m.SalleAuditModule })));
const DocumentsModule = lazy(() => import("./components/DocumentsModule").then(m => ({ default: m.DocumentsModule })));
const DirectionDashboard = lazy(() => import("./components/DirectionDashboard").then(m => ({ default: m.DirectionDashboard })));
const RegistreRisquesModule = lazy(() => import("./components/RisquesObjectifsComponents").then(m => ({ default: m.RegistreRisquesModule })));
const ObjectifsCiblesModule = lazy(() => import("./components/RisquesObjectifsComponents").then(m => ({ default: m.ObjectifsCiblesModule })));
const ChangementsSmeModule = lazy(() => import("./components/RisquesObjectifsComponents").then(m => ({ default: m.ChangementsSmeModule })));
const FournisseursModule = lazy(() => import("./components/RisquesObjectifsComponents").then(m => ({ default: m.FournisseursModule })));
const CartographieProcessusModule = lazy(() => import("./components/CartographieProcessusComponents").then(m => ({ default: m.CartographieProcessusModule })));
const PermisTravailModule = lazy(() => import("./components/PermisTravailComponents").then(m => ({ default: m.PermisTravailModule })));
import { EmergencyAlertBanner } from "./components/EmergencyAlertBanner";
import { poserFocusPreuve, chercherFiche, type FocusPreuve } from "./lib/focusPreuve";
import { isSuperUser, seesAllSites, canValidate, canWriteData, sessionRoleOf, roleLabel, roleLabelFromStored, hasValidSiteAssignment } from "./lib/permissions";


const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
// Accès au stockage local protégé : en navigation privée ou stockage bloqué, l'application ne doit pas planter
const lsGet = (key: string): string | null => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const lsSet = (key: string, value: string): void => {
  try { localStorage.setItem(key, value); } catch { /* stockage indisponible */ }
};

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [workforceSearch, setWorkforceSearch] = useState("");
  // Salle d'audit : une preuve ouverte dans sa page garde un bouton « Retour à la salle d'audit »
  const [retourSalle, setRetourSalle] = useState(false);
  const [settingsTabInitial, setSettingsTabInitial] = useState<"HEURES" | "CHANTIERS" | "MESSAGERIE" | undefined>(undefined);
  // Fiche précise à montrer (salle d'audit v2) : cherchée sur la page ouverte, puis entourée en or
  const [focusPreuve, setFocusPreuve] = useState<FocusPreuve | null>(null);
  const [etatFocus, setEtatFocus] = useState<"CHERCHE" | "TROUVE" | "ABSENT" | null>(null);
  const oublierFocus = () => { poserFocusPreuve(null); setFocusPreuve(null); setEtatFocus(null); };
  const ouvrirPreuve = (cible: { tab: string; settingsTab?: "HEURES" | "CHANTIERS" | "MESSAGERIE" }, focus?: FocusPreuve) => {
    poserFocusPreuve(focus || null); setFocusPreuve(focus || null); setEtatFocus(focus ? "CHERCHE" : null);
    setSettingsTabInitial(cible.settingsTab);
    setRetourSalle(true);
    setActiveTab(cible.tab);
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  };
  useEffect(() => { if (activeTab === "salle_audit") { setRetourSalle(false); oublierFocus(); } }, [activeTab]);
  useEffect(() => {
    if (!focusPreuve || activeTab === "salle_audit") return;
    return chercherFiche(focusPreuve.id, setEtatFocus);
  }, [focusPreuve, activeTab]);
  const [teslaMode, setTeslaMode] = useState(
    () => lsGet("teslaMode") === "true",
  );
  const [unsynced, setUnsynced] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("Opération transmise avec succès");
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("Une erreur est survenue");
  const [refusingDemande, setRefusingDemande] = useState<DemandeSuppression | null>(null);
  const [user, setUser] = useState<UserProfile>(db.getCurrentUser());
  const [fbUser, setFbUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [deactivatedError, setDeactivatedError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const [auditsParent, setAuditsParent] = useState(db.getAudits());
  const [demandesSuppression, setDemandesSuppression] = useState<DemandeSuppression[]>(() => db.getDemandesSuppression());
  const [showNotifications, setShowNotifications] = useState(false);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [messagesOfficiels, setMessagesOfficiels] = useState<MessageOfficiel[]>([]);
  const [messagesReponses, setMessagesReponses] = useState<MessageReponse[]>([]);
  const [activeMsgDetail, setActiveMsgDetail] = useState<MessageOfficiel | null>(null);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [replySuccess, setReplySuccess] = useState("");

  // Custom onboarding and pending approval states
  const [onboardingNeeded, setOnboardingNeeded] = useState(false);
  const [pendingApproval, setPendingApproval] = useState(false);
  const [accountDetails, setAccountDetails] = useState<any>(null);

  // States for Mobile / Desktop simulation mode
  const [forceDesktop, setForceDesktop] = useState(
    () => lsGet("forceDesktop") === "true"
  );
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [showMobileBanner, setShowMobileBanner] = useState(false);
  const [securityToast, setSecurityToast] = useState<string | null>(null);
  const [showInactivityWarning, setShowInactivityWarning] = useState(false);
  const resetInactivityRef = useRef<(() => void) | null>(null);

  // Déconnexion automatique après 30 minutes d'inactivité (postes partagés chantiers)
  useEffect(() => {
    if (!user) {
      setShowInactivityWarning(false);
      resetInactivityRef.current = null;
      return;
    }

    const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes
    const WARNING_TIMEOUT = 28 * 60 * 1000;    // 28 minutes (2 min avant déconnexion)

    let warningTimer: NodeJS.Timeout;
    let logoutTimer: NodeJS.Timeout;

    const performLogout = () => {
      setShowInactivityWarning(false);
      auth.signOut().then(() => {
        window.location.reload();
      });
    };

    const resetInactivityTimers = () => {
      setShowInactivityWarning(false);
      clearTimeout(warningTimer);
      clearTimeout(logoutTimer);

      warningTimer = setTimeout(() => {
        setShowInactivityWarning(true);
      }, WARNING_TIMEOUT);

      logoutTimer = setTimeout(() => {
        performLogout();
      }, INACTIVITY_TIMEOUT);
    };

    resetInactivityRef.current = resetInactivityTimers;

    // Démarrage initial des compteurs
    resetInactivityTimers();

    const events = ["mousedown", "keydown", "touchstart", "scroll"];
    const handleActivity = () => {
      // Réinitialisation de l'inactivité à chaque interaction de l'utilisateur
      resetInactivityTimers();
    };

    events.forEach((evt) => window.addEventListener(evt, handleActivity, { passive: true }));

    return () => {
      clearTimeout(warningTimer);
      clearTimeout(logoutTimer);
      events.forEach((evt) => window.removeEventListener(evt, handleActivity));
      resetInactivityRef.current = null;
    };
  }, [user]);

  // Real-time Banned Users Kick Out Hook
  useEffect(() => {
    if (!fbUser || !fbUser.email) return;
    const emailLower = fbUser.email.toLowerCase().trim();
    const docId = emailLower.replace(/[^a-z0-9]/g, '_');
    
    // Subscribe to this specific banned user document in real-time
    const banRef = doc(firestore, 'banned_users', docId);
    const unsubscribe = onSnapshot(banRef, (docSnap) => {
      if (docSnap.exists()) {
        const banReason = docSnap.data().reason || "Non spécifiée";
        setSecurityToast(`Votre accès a été révoqué par l'administration. Raison: ${banReason}`);
        setTimeout(() => {
          auth.signOut().then(() => {
            window.location.reload();
          });
        }, 3000);
      }
    });

    return () => unsubscribe();
  }, [fbUser]);

  useEffect(() => {
    if (securityToast) {
      const timer = setTimeout(() => {
        setSecurityToast(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [securityToast]);

  useEffect(() => {
    const handleGlobalAlert = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) {
        setSecurityToast(detail);
      }
    };
    window.addEventListener("security-alert", handleGlobalAlert);
    return () => window.removeEventListener("security-alert", handleGlobalAlert);
  }, []);

  // --- TRAÇABILITÉ INTÉGRALE EXCELLENCE HSE ---
  const trackActivity = (action: string, detail: string) => {
    if (!user || !user.id) return;
    const email = (user as any).email || user.name || "agent_excellence";
    
    try {
      const historyKey = "excellence_trace_" + user.id;
      const currentTraces = JSON.parse(lsGet(historyKey) || "[]");
      currentTraces.unshift({
        action,
        detail,
        timestamp: new Date().toISOString()
      });
      lsSet(historyKey, JSON.stringify(currentTraces.slice(0, 100)));
      window.dispatchEvent(new CustomEvent("trace-updated"));
    } catch (e) {
      console.error("Local trace storage error", e);
    }

    db.logAuditEvent(action, email).catch(err => console.error("Trace log error:", err));
  };

  // 1. Suivi des changements d'onglets du Dashboard principal
  useEffect(() => {
    if (!user || !user.id) return;
    trackActivity("NAVIGATION_ONGLET", `Navigation vers l'onglet : ${activeTab}`);
  }, [activeTab, user?.id]);

  // 2. Traçabilité globale de tous les clics sur les boutons / éléments interactifs de la plateforme
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      if (!user || !user.id) return;
      const target = e.target as HTMLElement;
      if (!target) return;
      
      const clickable = target.closest("button, a, [role='button']");
      if (clickable) {
        const textValue = (clickable.textContent || "").trim().substring(0, 40);
        const elementId = clickable.id || clickable.className?.split(" ")[0] || "element";
        trackActivity("CLIC_ACTION", `Clic sur l'élément : "${textValue}" (ID/Classe: ${elementId})`);
      }
    };
    document.addEventListener("click", handleGlobalClick);
    return () => document.removeEventListener("click", handleGlobalClick);
  }, [user?.id]);

  // 3. Compteur actif et synchronisation des minutes passées sur l'App
  useEffect(() => {
    if (!user || !user.id) return;
    
    const timingKey = "excellence_active_sec_" + user.id;
    if (!lsGet(timingKey)) {
      lsSet(timingKey, "0");
    }

    const interval = setInterval(() => {
      if (document.hidden) return; // Ne compte que si l'onglet est au premier plan
      
      const currentSeconds = Number(lsGet(timingKey) || "0") + 10;
      lsSet(timingKey, currentSeconds.toString());
      
      // Synchronisation avec Firestore toutes les 20 secondes
      if (currentSeconds % 20 === 0) {
        db.updateAccountActiveTime(user.id, currentSeconds).then(() => {
          window.dispatchEvent(new CustomEvent("time-synced"));
        });
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [user?.id]);

  // 4. Détecteur de texte et analyse cyber-vigilance en temps réel (Key logging / Draft Scanner)
  useEffect(() => {
    if (!user || !user.id) return;

    const handleInput = (e: Event) => {
      const target = e.target as HTMLInputElement | HTMLTextAreaElement;
      if (!target || !target.tagName || !["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (target.type === "password") return;
      
      const val = target.value;
      const fieldId = target.id || target.name || "champ_formulaire";
      
      // Détection de menaces à la volée
      const threatRes = detectThreat(val);
      if (threatRes.isThreat) {
        const activeUser = user;
        db.logSecurityThreat({
          userId: activeUser?.id || "unknown",
          userEmail: (activeUser as any)?.email || "unknown",
          userRole: (activeUser as any)?.actualRole || activeUser?.role || "unknown",
          userSite: activeUser?.site || "unknown",
          threatType: threatRes.type,
          field: `frappe_directe_${fieldId}`,
          rawValue: val,
          sanitizedValue: sanitizeInput(val),
          blocked: false, // On ne bloque pas la frappe physique, on trace
          severity: "HIGH",
          deviceInfo: navigator.userAgent
        }).then(() => {
          window.dispatchEvent(new CustomEvent("security-alert", { 
            detail: `🛡️ CYBER-VIGILE : Saisie suspecte détectée dans "${fieldId}"` 
          }));
        }).catch(err => console.error("Error logging security threat:", err));
      }
    };
    
    // Purge de l'ancien brouillon de frappe (plus enregistré)
    try { localStorage.removeItem("excellence_typing_draft"); } catch (e) {}
    document.addEventListener("input", handleInput);
    return () => document.removeEventListener("input", handleInput);
  }, [user?.id]);

  useEffect(() => {
    const checkMobile = () => {
      const ua = navigator.userAgent || navigator.vendor || (window as any).opera;
      const isMobileUA = /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i?.test(ua);
      const isNarrowMobile = window.innerWidth < 1024;
      setIsMobileDevice(isMobileUA || isNarrowMobile);
      
      const bannerDismissed = lsGet("dismissMobileBanner") === "true";
      if ((isMobileUA || isNarrowMobile) && !bannerDismissed && !lsGet("forceDesktop")) {
        setShowMobileBanner(true);
      }
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const metaViewport = document.querySelector('meta[name="viewport"]');
    if (metaViewport) {
      if (forceDesktop) {
        metaViewport.setAttribute('content', 'width=1366, initial-scale=0.3, maximum-scale=5.0, user-scalable=yes');
      } else {
        metaViewport.setAttribute('content', 'width=device-width, initial-scale=1.0');
      }
    }
  }, [forceDesktop]);

  useEffect(() => {
    let unsubscribeAccountSnap: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setAuthLoading(true);
      setDeactivatedError(null);
      setAuthError(null);
      setOnboardingNeeded(false);
      setPendingApproval(false);
      setAccountDetails(null);

      if (unsubscribeAccountSnap) {
        unsubscribeAccountSnap();
        unsubscribeAccountSnap = null;
      }

      if (firebaseUser) {
        setFbUser(firebaseUser);
        const email = firebaseUser.email || "";
        const isSuperAdmin = email.toLowerCase() === "yahyaouzrirou@gmail.com";

        try {
          if (isSuperAdmin) {
            // Super admin bypasses onboarding & has automatic active status
            const profile = await db.syncAndOnboardUser(
              firebaseUser,
              "Ouzrirou Yahya",
              "TOUS" as any
            );
            setUser(profile);
            db.setupRealtimeSync();
            setAuthLoading(false);
          } else {
            // Listen in real-time to the normal user's account document
            const accountRef = doc(firestore, 'accounts', firebaseUser.uid);
            unsubscribeAccountSnap = onSnapshot(accountRef, (docSnap) => {
              if (!docSnap.exists()) {
                const isAlreadyOnboarded = lsGet('onboarded_' + firebaseUser.uid) === 'true';
                if (isAlreadyOnboarded) {
                  // User has completed onboarding, but their Firestore doc is missing => Rejected/Refused!
                  setPendingApproval(true);
                  setAccountDetails({ name: firebaseUser.displayName || 'Collaborateur', rejected: true });
                  setUser(null as any);
                } else {
                  // Complete profile is field
                  setOnboardingNeeded(true);
                  setUser(null as any);
                }
              } else {
                const account = docSnap.data();
                setAccountDetails(account);
                
                if (account.active === false) {
                  // Wait for approval
                  setPendingApproval(true);
                  setUser(null as any);
                } else {
                  // Account is active! Approve user and set up session
                  const userProfile: UserProfile = {
                    id: firebaseUser.uid,
                    name: account.name,
                    role: sessionRoleOf(account.role),
                    site: account.site,
                    avatar: '',
                  };
                  (userProfile as any).actualRole = account.role;
                  (userProfile as any).active = account.active;
                  (userProfile as any).email = account.email;
                  (userProfile as any).fonction = account.fonction || '';
                  
                  db.saveSessionDirectly(userProfile);
                  setUser(userProfile);
                  db.setupRealtimeSync();
                  setPendingApproval(false);
                  setOnboardingNeeded(false);
                }
              }
              setAuthLoading(false);
            }, (error) => {
              console.error("Error listening to user doc", error);
              setAuthError("Erreur de synchronisation profile: " + error.message);
              setAuthLoading(false);
            });
          }
        } catch (e: any) {
          setAuthError("Erreur d'authentification: " + e.message);
          setAuthLoading(false);
        }
      } else {
        setFbUser(null);
        setUser(null as any);
        setAuthLoading(false);
      }
    });

    return () => {
      unsubscribe();
      if (unsubscribeAccountSnap) {
        unsubscribeAccountSnap();
      }
    };
  }, []);

  const notifiedIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Request permission for push notifications
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }

    const checkSync = () => setUnsynced(db.getUnsyncedCount());
    checkSync();

    // Listen for connection changes
    const handleNetworkChange = (e: any) => {
      if (e && e.type === "network-status") {
        setIsOnline(e.detail.online);
      } else {
        setIsOnline(navigator.onLine);
      }
      checkSync();
    };

    window.addEventListener("online", handleNetworkChange);
    window.addEventListener("offline", handleNetworkChange);
    window.addEventListener("network-status" as any, handleNetworkChange);

    // Real-time synchronization callback with notification system
    db.onChange(() => {
      checkSync();
      setAuditsParent(db.getAudits());
      setDemandesSuppression(db.getDemandesSuppression());

      // Update pending accounts for admin if logged in
      const profile = db.getCurrentUser();
      const userRole = (profile as any)?.actualRole;
      if (userRole === 'SUPER_ADMIN') {
        const localAccounts = db.getAccountsLocal();
        const pending = localAccounts.filter((acc: any) => acc.active === false);

        // Push notification of the pending registration to admin
        pending.forEach((acc: any) => {
          if (!notifiedIds.current.has(acc.uid)) {
            notifiedIds.current.add(acc.uid);
            if (Notification.permission === "granted") {
              new Notification("NOUVELLE INSCRIPTION EN ATTENTE", {
                body: `${acc.name} (${acc.fonction}) - Site: ${acc.site}`,
                icon: "/logo.png",
              });
            }
          }
        });
      }

      // Check for new urgent items
      const anomalies = db.getAnomalies();
      const criticalAnomaly = anomalies.find(
        (a) => a.criticite === "CRITIQUE" && !notifiedIds.current.has(a.id),
      );
      if (criticalAnomaly && Notification.permission === "granted") {
        notifiedIds.current.add(criticalAnomaly.id);
        new Notification("ALERTE SÉCURITÉ CRITIQUE", {
          body: `${criticalAnomaly.site}: ${criticalAnomaly.description}`,
          icon: "/logo.png",
        });
      }

      const events = db.getEvenements();
      // Find latest un-notified urgent event
      const urgentEvent = events.find(
        (e) => e.type === "ACCIDENT" && !notifiedIds.current.has(e.id),
      );
      if (urgentEvent && Notification.permission === "granted") {
        notifiedIds.current.add(urgentEvent.id);
        new Notification("FLASH ACCIDENT", {
          body: `${urgentEvent.site}: ${urgentEvent.nom} ${urgentEvent.prenom}`,
          icon: "/logo.png",
        });
      }
    });

    const interval = setInterval(checkSync, 5050);
    return () => {
      clearInterval(interval);
      window.removeEventListener("online", handleNetworkChange);
      window.removeEventListener("offline", handleNetworkChange);
      window.removeEventListener("network-status" as any, handleNetworkChange);
    };
  }, []);

  const handleSync = async () => {
    if (!isOnline) {
      triggerError("Mode hors-ligne : Synchronisation impossible.");
      return;
    }
    setIsSyncing(true);
    await db.syncAll();
    const restant = db.getUnsyncedCount();
    setUnsynced(restant);
    setIsSyncing(false);
    if (restant === 0) {
      triggerSuccess("Synchronisation des données HSE terminée avec succès !");
    } else {
      // Le serveur a refusé ou n'a pas confirmé certains envois (droits, connexion) : on ne ment pas à l'utilisateur
      triggerError(`${restant} modification(s) n'ont pas pu être envoyées au serveur. Elles restent enregistrées sur cet appareil. Contactez l'administrateur si le message persiste.`);
    }
  };

  // Périmètre : Superadmin et Direction voient tous les chantiers, les autres uniquement le leur
  const isUserAdmin = seesAllSites(user);
  const isSuperAdmin = isSuperUser(user);
  // Validation (demandes de suppression, validation d'audit) : Superadmin + Direction
  const canValidateUser = canValidate(user);
  // Direction : consultation et validation uniquement
  const isReadOnlyUser = !!user && !canWriteData(user);
  const isDirectionAllowed = canValidateUser;
  const isHseAgent = !!user;

  useEffect(() => {
    if (activeTab === "direction" && !isDirectionAllowed) {
      setActiveTab("home");
    }
    if (activeTab === "cartographie" && !isHseAgent) {
      setActiveTab("home");
    }
  }, [activeTab, isDirectionAllowed, isHseAgent]);

  const handleNavClick = (tab: string) => {
    setSettingsTabInitial(undefined);
    oublierFocus();
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  // Real-time listener for pending_requests
  useEffect(() => {
    if (!isSuperAdmin) {
      setPendingRequests([]);
      return;
    }
    
    const unsubscribe = onSnapshot(
      collection(firestore, "pending_requests"),
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((doc) => {
          const req = doc.data();
          if (req.status === 'PENDING') {
            list.push({ uid: doc.id, ...req });
          }
        });
        setPendingRequests(list);

        // Push micro-notification to the session list and browser
        list.forEach((req: any) => {
          const key = `pending_req_${req.uid}`;
          if (!notifiedIds.current.has(key)) {
            notifiedIds.current.add(key);
            if (Notification.permission === "granted") {
              new Notification("Nouvelle demande d'accès", {
                body: `Compte en attente : ${req.name} souhaite rejoindre ${req.site}`,
                icon: "/logo.png",
              });
            }
          }
        });
      },
      (error) => {
        console.error("Error subscribing to pending_requests:", error);
      }
    );

    return () => unsubscribe();
  }, [isSuperAdmin]);

  // Real-time listener for messages_officiels
  useEffect(() => {
    if (!fbUser || !user) {
      setMessagesOfficiels([]);
      return;
    }

    const unsubscribe = db.onMessagesChange(() => {
      const currentSite = user.site || 'SMI';
      const userSiteArg = seesAllSites(user) ? 'TOUS' : currentSite;
      const msgs = db.getMessagesOfficiels(userSiteArg, user.id, (user as any).email);
      setMessagesOfficiels(msgs);

      // Check for incoming CRITIQUE notifications
      msgs.forEach((msg) => {
        if (msg.importance === 'CRITIQUE') {
          const key = `critical_msg_${msg.id}`;
          const isRecipient = msg.destinataires === 'TOUS' || 
                              msg.destinataires === currentSite || 
                              msg.destinataires === user.id || 
                              ((user as any).email && msg.destinataires.toLowerCase() === (user as any).email.toLowerCase());
          const isNotReadYet = !msg.lu.includes(user.id);
          
          if (isRecipient && isNotReadYet && !notifiedIds.current.has(key)) {
            notifiedIds.current.add(key);
            if (Notification.permission === "granted") {
              new Notification("⚠️ MESSAGE CRITIQUE EXCELLENCE", {
                body: msg.titre,
                icon: "/logo.png",
              });
            }
          }
        }
      });
    });

    return () => unsubscribe();
  }, [fbUser, user]);

  // Real-time listener for messages responses (replies)
  useEffect(() => {
    if (!fbUser || !user) {
      setMessagesReponses([]);
      return;
    }

    const unsubscribe = db.onReponsesChange(() => {
      setMessagesReponses(db.getMessageReponses());
    });

    return () => unsubscribe();
  }, [fbUser, user]);

  const triggerSuccess = (msg?: string) => {
    setSuccessMessage(msg || "Opération transmise avec succès");
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const triggerError = (msg?: string) => {
    setErrorMessage(msg || "Une erreur est survenue");
    setShowError(true);
    setTimeout(() => setShowError(false), 4500);
  };

  // Verrou « Direction = lecture seule » : message unique si une écriture est refusée
  useEffect(() => {
    let last = 0;
    const onReadOnly = (e: Event) => {
      const now = Date.now();
      if (now - last < 3000) return;
      last = now;
      triggerError(String((e as CustomEvent).detail || "Lecture seule : modification non autorisée pour ce rôle."));
    };
    window.addEventListener("excellence:readonly", onReadOnly);
    return () => window.removeEventListener("excellence:readonly", onReadOnly);
  }, []);

  const pendingDeletions = auditsParent.filter((a) => a.deleteRequested);
  const pendingDeletionsCount = pendingDeletions.length;
  const pendingDemandesSuppression = demandesSuppression.filter((d) => d.statut === 'EN_ATTENTE');
  const unreadMessagesCount = messagesOfficiels.filter(m => !m.lu.includes(user?.id || '')).length;
  const totalPendingNotifications = pendingDeletionsCount + (isSuperAdmin ? pendingRequests.length : 0) + unreadMessagesCount + (canValidateUser ? pendingDemandesSuppression.length : 0);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-slate-100 p-6 font-sans">
        <div className="relative flex flex-col items-center p-8 bg-zinc-900/60 rounded-3xl border border-zinc-800/80 backdrop-blur-sm shadow-2xl max-w-sm w-full text-center">
          <div className="absolute inset-0 bg-gradient-to-tr from-red-600/5 via-transparent to-transparent pointer-events-none rounded-3xl animate-pulse" />
          <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-6" />
          <h2 className="text-[14px] font-black uppercase tracking-widest text-[#E82127] mb-1">HYDRO<span className="text-amber-500">MINES</span></h2>
          <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Restauration de session...</p>
        </div>
      </div>
    );
  }

  if (fbUser && onboardingNeeded) {
    return (
      <OnboardingPage 
        fbUser={fbUser} 
        onComplete={async (submittedDetails) => {
          setAuthLoading(true);
          try {
            lsSet('onboarded_' + fbUser.uid, 'true');
            const acc = await db.registerNewAccount(
              fbUser.uid,
              fbUser.email || '',
              submittedDetails.name,
              submittedDetails.fonction,
              submittedDetails.site
            );
            setAccountDetails(acc);
            setOnboardingNeeded(false);
            setPendingApproval(true);
          } catch (err: any) {
            localStorage.removeItem('onboarded_' + fbUser.uid);
            setAuthError("Erreur d'enregistrement: " + err.message);
          } finally {
            setAuthLoading(false);
          }
        }}
        onCancel={async () => {
          setAuthLoading(true);
          await db.logout();
          setOnboardingNeeded(false);
          setPendingApproval(false);
          setAuthLoading(false);
        }}
      />
    );
  }

  if (fbUser && pendingApproval) {
    return (
      <PendingApprovalPage 
        accountDetails={accountDetails} 
        onCancel={async () => {
          setAuthLoading(true);
          await db.logout();
          setOnboardingNeeded(false);
          setPendingApproval(false);
          setAuthLoading(false);
        }}
      />
    );
  }

  if (!user) {
    return (
      <LoginPage 
        deactivatedError={deactivatedError} 
        authError={authError} 
        setAuthError={setAuthError} 
      />
    );
  }

  if (!hasValidSiteAssignment(user)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
        <div className="bg-white rounded-[2.5rem] border border-slate-200/60 p-10 shadow-xl max-w-md w-full text-center space-y-4">
          <ShieldAlert className="w-14 h-14 text-amber-500 mx-auto" />
          <h2 className="text-base font-black uppercase tracking-tight text-slate-900">Aucun site affecté</h2>
          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            Votre compte ({roleLabel(user)}) n'est rattaché à aucun site valide.
            Demandez au Superadmin de vous affecter à votre site (SMI, Oumejrane, Koudia, Ouansimi ou Bou-Azzer).
          </p>
          <button
            type="button"
            onClick={async () => {
              setAuthLoading(true);
              await db.logout();
              setAuthLoading(false);
            }}
            className="px-5 py-3 rounded-2xl bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest"
          >
            Se déconnecter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex min-h-screen font-sans transition-all duration-500 ${
        forceDesktop ? "min-w-[1366px] overflow-x-auto" : "w-full"
      } ${teslaMode ? "text-zinc-100" : "text-slate-800"}`}
      style={{
        backgroundImage: teslaMode
          ? `linear-gradient(to right, rgba(232, 33, 39, 0.01) 1px, transparent 1px), linear-gradient(to bottom, rgba(232, 33, 39, 0.01) 1px, transparent 1px), linear-gradient(to bottom, rgba(7, 7, 9, 0.10), rgba(10, 10, 12, 0.15)), url(${arrierePlan})`
          : `linear-gradient(to right, rgba(14, 165, 233, 0.01) 1px, transparent 1px), linear-gradient(to bottom, rgba(14, 165, 233, 0.01) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.10)), url(${arrierePlan})`,
        backgroundSize: "32px 32px, 32px 32px, cover, cover",
        backgroundPosition: "left top, left top, center, center",
        backgroundAttachment: "scroll, scroll, fixed, fixed",
        backgroundRepeat: "repeat, repeat, no-repeat, no-repeat",
      }}
    >
      {securityToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-red-600 border border-red-500/50 text-white rounded-2xl px-6 py-4 shadow-2xl flex items-center gap-4 max-w-md backdrop-blur-md">
          <div className="w-10 h-10 bg-black/20 rounded-xl flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-xs uppercase tracking-widest text-red-100 font-sans">Alerte Sécurité HSE</h4>
            <p className="text-sm font-semibold">{securityToast}</p>
          </div>
        </div>
      )}

      {/* Dynamic Offline / Smart Sync Layer Toast */}
      {(!isOnline || unsynced > 0) && (
        <div 
          id="sync-status-toast" 
          className={`fixed bottom-6 left-6 z-50 rounded-2xl px-5 py-4 shadow-2xl border flex items-center gap-4 max-w-md backdrop-blur-md transition-all duration-300 ${
            !isOnline 
              ? "bg-amber-950/90 border-amber-500/40 text-amber-100" 
              : "bg-emerald-950/90 border-emerald-500/40 text-emerald-100"
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            !isOnline ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"
          }`}>
            {!isOnline ? (
              <WifiOff className="w-5 h-5 animate-pulse" />
            ) : isSyncing ? (
              <RefreshCcw className="w-5 h-5 animate-spin" />
            ) : (
              <Wifi className="w-5 h-5 text-emerald-400" />
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full animate-ping bg-current" />
              <h4 className="font-bold text-[10px] uppercase tracking-widest opacity-80 font-mono">
                {!isOnline ? "MODE HORS-LIGNE" : "SYNCHRONISATION EN ATTENTE"}
              </h4>
            </div>
            <p className="text-xs font-semibold mt-0.5">
              {!isOnline 
                ? "Mode local actif. Vos rapports sont enregistrés sur votre appareil." 
                : `${unsynced} modification(s) en attente.`}
            </p>
          </div>
          {isOnline && unsynced > 0 && (
            <button
              onClick={handleSync}
              disabled={isSyncing}
              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-700 text-black font-bold text-[11px] uppercase tracking-wider rounded-lg transition-all active:scale-95 disabled:scale-100 flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {isSyncing ? (
                <>
                  <RefreshCcw className="w-3 h-3 animate-spin" />
                  Saisie...
                </>
              ) : (
                <>
                  <RefreshCcw className="w-3 h-3" />
                  Synchroniser
                </>
              )}
            </button>
          )}
        </div>
      )}
      {/* Sidebar Overlay Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 transition-opacity duration-300"
          title="Fermer le menu"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full border-r border-[#D4AF37]/40 flex flex-col z-50 transition-all duration-300 shadow-2xl overflow-hidden bg-white ${
          sidebarOpen ? "w-64 translate-x-0" : "w-64 -translate-x-full pointer-events-none"
        }`}
      >
        {/* 100% Opaque Luminous Rotated Marble & Gold Background */}
        <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden bg-white">
          <div
            className="absolute -inset-[50%] w-[200%] h-[200%] bg-cover bg-center rotate-90"
            style={{
              backgroundImage: `url(${bannerExcellence})`,
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          />
          <div className="absolute inset-0 bg-white/70" />
        </div>

        <div
          className="h-28 px-4 flex items-center justify-center relative overflow-hidden transition-all duration-300 border-b border-[#D4AF37]/40 w-full z-30 bg-white/40 backdrop-blur-xs shrink-0"
        >
          <div
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? "Masquer le menu" : "Afficher le menu"}
            className="flex items-center justify-center overflow-hidden transition-all cursor-pointer hover:opacity-95 active:scale-98 h-20 w-full z-10 relative px-2"
          >
            <img
              src="/logo_transparent.png"
              alt="HydroMines"
              className="h-16 max-h-full w-auto object-contain transition-all drop-shadow-xs"
            />
          </div>

          {sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(false)}
              title="Masquer le menu"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-xl transition-all active:scale-95 z-20 cursor-pointer flex items-center justify-center bg-white/90 hover:bg-white text-slate-700 hover:text-slate-900 border border-[#D4AF37]/40 shadow-sm backdrop-blur-md"
            >
              <PanelLeftClose className="w-4.5 h-4.5 text-[#991b1b]" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-3 custom-scrollbar group">
          {sidebarOpen ? (
            <div className="w-full px-5 py-2 mt-1 mb-2 bg-gradient-to-r from-amber-500/20 via-amber-400/10 to-transparent border-y border-[#D4AF37]/40 flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-[0.14em] text-amber-950 font-mono">
                PILOTAGE & STRATÉGIE
              </span>
              <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
            </div>
          ) : (
            <div className="mx-3 my-2 border-t border-[#D4AF37]/30" />
          )}
          {isDirectionAllowed && (
            <SidebarNavItem
              active={activeTab === "direction"}
              icon={<BarChart2 />}
              label="Direction"
              onClick={() => handleNavClick("direction")}
              iconColor="text-[#D4AF37]"
              sidebarOpen={sidebarOpen}
            />
          )}
          <SidebarNavItem
            active={activeTab === "home"}
            icon={<Home />}
            label="Espace HSE"
            onClick={() => handleNavClick("home")}
            iconColor="text-blue-500"
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "audit"}
            icon={<ShieldCheck />}
            label="Visites de terrain"
            onClick={() => handleNavClick("audit")}
            iconColor="text-blue-500"
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "monthly-reports"}
            icon={<FileText />}
            label="Présentations"
            onClick={() => handleNavClick("monthly-reports")}
            iconColor="text-blue-500"
            sidebarOpen={sidebarOpen}
          />

          {sidebarOpen ? (
            <div className="w-full px-5 py-2 mt-5 mb-2 bg-gradient-to-r from-rose-500/20 via-rose-400/10 to-transparent border-y border-rose-400/35 flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-[0.14em] text-rose-950 font-mono">
                OPÉRATIONS TERRAIN
              </span>
              <div className="w-1.5 h-1.5 rounded-full bg-rose-600" />
            </div>
          ) : (
            <div className="mx-3 my-2 border-t border-[#D4AF37]/30" />
          )}
          <SidebarNavItem
            active={
              activeTab === "field-hub" ||
              ["anomaly", "event", "capa", "vgp", "warnings"].includes(
                activeTab,
              )
            }
            icon={<Activity />}
            label="Registre Terrain"
            onClick={() => handleNavClick("field-hub")}
            iconColor="text-red-600"
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "meeting"}
            icon={<BookOpen />}
            label="Dialogues de sécurité"
            onClick={() => handleNavClick("meeting")}
            iconColor="text-emerald-600"
            sidebarOpen={sidebarOpen}
          />

          {sidebarOpen ? (
            <div className="w-full px-5 py-2 mt-5 mb-2 bg-gradient-to-r from-emerald-500/20 via-emerald-400/10 to-transparent border-y border-emerald-400/35 flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-[0.14em] text-emerald-950 font-mono">
                ACADEMY & CULTURE
              </span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            </div>
          ) : (
            <div className="mx-3 my-2 border-t border-[#D4AF37]/30" />
          )}
          <SidebarNavItem
            active={activeTab === "safety-culture"}
            icon={<Zap />}
            label="Culture & Formations"
            onClick={() => handleNavClick("safety-culture")}
            iconColor="text-emerald-600"
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "score-securite"}
            icon={<Trophy />}
            label="Score Sécurité"
            onClick={() => handleNavClick("score-securite")}
            iconColor="text-amber-600"
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "workforce"}
            icon={<Users />}
            label="Gestion Effectifs"
            onClick={() => handleNavClick("workforce")}
            iconColor="text-blue-600"
            sidebarOpen={sidebarOpen}
          />

          {sidebarOpen ? (
            <div className="w-full px-5 py-2 mt-5 mb-2 bg-gradient-to-r from-indigo-500/20 via-indigo-400/10 to-transparent border-y border-indigo-400/35 flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-[0.14em] text-indigo-950 font-mono">
                INTELLIGENCE EXPERTE
              </span>
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
            </div>
          ) : (
            <div className="mx-3 my-2 border-t border-[#D4AF37]/30" />
          )}
          <SidebarNavItem
            active={activeTab === "laws"}
            icon={<BookOpen />}
            label="Référentiel Légal"
            onClick={() => handleNavClick("laws")}
            iconColor="text-amber-500"
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "iso"}
            icon={<Award />}
            label="Certification ISO"
            onClick={() => handleNavClick("iso")}
            iconColor="text-[#D4AF37]"
            sidebarOpen={sidebarOpen}
          />
          {/* Salle d'audit ISO : Direction et Superadmin uniquement */}
          {isUserAdmin && (
            <SidebarNavItem
              active={activeTab === "salle_audit"}
              icon={<ShieldCheck />}
              label="Salle d'audit ISO"
              onClick={() => handleNavClick("salle_audit")}
              iconColor="text-[#991b1b]"
              sidebarOpen={sidebarOpen}
            />
          )}
          {isHseAgent && (
            <SidebarNavItem
              active={activeTab === "cartographie"}
              icon={<Workflow />}
              label="Cartographie Processus"
              onClick={() => handleNavClick("cartographie")}
              iconColor="text-indigo-500"
              sidebarOpen={sidebarOpen}
            />
          )}
          <SidebarNavItem
            active={activeTab === "documents"}
            icon={<FolderOpen />}
            label="Gestion Documentaire"
            onClick={() => handleNavClick("documents")}
            iconColor="text-amber-500"
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "risks"}
            icon={<ShieldAlert />}
            label="Registre des Risques"
            onClick={() => handleNavClick("risks")}
            iconColor="text-rose-500"
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "objectifs"}
            icon={<Target />}
            label="Objectifs & Cibles"
            onClick={() => handleNavClick("objectifs")}
            iconColor="text-sky-400"
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "changements"}
            icon={<Sliders />}
            label="Planification Changements"
            onClick={() => handleNavClick("changements")}
            iconColor="text-teal-400"
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "fournisseurs"}
            icon={<Truck />}
            label="Fournisseurs & Prestataires"
            onClick={() => handleNavClick("fournisseurs")}
            iconColor="text-amber-400"
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "permis-travail"}
            icon={<FileCheck />}
            label="Permis de Travail (PTW)"
            onClick={() => handleNavClick("permis-travail")}
            iconColor="text-[#D4AF37]"
            sidebarOpen={sidebarOpen}
          />

          {!!user && (
            <SidebarNavItem
              active={activeTab === "settings"}
              icon={<Settings />}
              label="Paramètres"
              onClick={() => handleNavClick("settings")}
              iconColor="text-amber-500"
              sidebarOpen={sidebarOpen}
            />
          )}
        </nav>

        <div
          className={`${sidebarOpen ? "p-5" : "p-3"} border-t border-[#D4AF37]/35 bg-white/30 backdrop-blur-xs`}
        >
          <div
            className={`flex items-center gap-3 ${
              sidebarOpen ? "p-2.5 rounded-2xl" : "p-1.5 rounded-xl justify-center"
            } bg-white/80 border border-[#D4AF37]/35 shadow-xs backdrop-blur-md`}
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#D4AF37] to-amber-600 text-white flex items-center justify-center font-black text-[10px] shrink-0 shadow-sm">
              {user.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            {sidebarOpen && (
              <div className="flex-1 overflow-hidden animate-fadeIn">
                <p className="text-[11px] font-black truncate relative z-10 text-slate-900">
                  {user.name}
                </p>
                <p className="text-[9px] text-[#991b1b] font-bold uppercase truncate">
                  {roleLabel(user)}
                </p>
              </div>
            )}
            {sidebarOpen && (
              <button
                onClick={async () => {
                  await db.logout();
                  setUser(null as any);
                  setFbUser(null);
                  setOnboardingNeeded(false);
                  setPendingApproval(false);
                }}
                className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-[#991b1b] transition-all cursor-pointer hover:scale-105 active:scale-95 shrink-0 shadow-2xs"
                title="Se déconnecter"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {!sidebarOpen && (
            <button
              onClick={async () => {
                await db.logout();
                setUser(null as any);
                setFbUser(null);
                setOnboardingNeeded(false);
                setPendingApproval(false);
              }}
              className="mt-2 p-1.5 w-full rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-[#991b1b] transition-all cursor-pointer hover:scale-105 active:scale-95 flex items-center justify-center"
              title="Se déconnecter"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 transition-all duration-300 pl-0">
        <header
          className="dashboard-header h-24 border-b flex items-center justify-between px-8 sticky top-0 z-40 transition-all duration-500 overflow-hidden relative text-white border-[#D4AF37]/30"
          style={{
            backgroundImage: `url(${bannerExcellence})`,
            backgroundSize: "cover",
            backgroundPosition: "left center",
          }}
        >
          <div className="absolute inset-0 bg-white/20 backdrop-blur-[0.5px] z-0 pointer-events-none" />
          <div className="flex items-center gap-6 relative z-10">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title={sidebarOpen ? "Masquer le menu" : "Afficher le menu de navigation"}
              className={`p-3 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-md active:scale-95 border cursor-pointer ${
                teslaMode
                  ? "bg-zinc-900 border-zinc-800 text-white hover:bg-zinc-800"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
              }`}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-5 h-5 text-red-400" />
              ) : (
                <PanelLeftOpen className="w-5 h-5 text-[#D4AF37]" />
              )}
            </button>

            {isUserAdmin ? (
              <div
                className={`hidden md:flex items-center gap-2 p-1 rounded-2xl border transition-all duration-500 ${
                  teslaMode
                    ? "bg-[#030304] border-zinc-850 text-zinc-300 shadow-[inset_0_0_10px_rgba(0,0,0,0.6)]"
                    : "bg-slate-100 border-slate-200/50"
                }`}
              >
                {SITES.concat("TOUS" as any).map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      const newUser = { ...user, site: s as Site | "TOUS" };
                      db.setCurrentUser(newUser);
                      setUser(newUser);
                    }}
                    className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      user.site === s
                        ? teslaMode
                          ? "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-[0_0_12px_rgba(232,33,39,0.45)]"
                          : "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                        : teslaMode
                          ? "text-zinc-500 hover:text-zinc-300"
                          : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            ) : (
              <div
                className={`px-5 py-3 rounded-2xl border text-[10px] font-black uppercase tracking-widest ${
                  teslaMode
                    ? "bg-zinc-950/40 border-zinc-800 text-zinc-300"
                    : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              >
                Site Actif : <span className="text-hydro font-black">{user?.site || "SMI"}</span>
              </div>
            )}

            {isReadOnlyUser && (
              <span
                data-testid="readonly-chip"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl border border-amber-200 bg-amber-50 text-amber-800 text-[9px] font-black uppercase tracking-widest"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Lecture seule · Validation
              </span>
            )}


          </div>

          <div className="flex items-center gap-4">
            {/* Night Mode Switcher */}
            <button
              id="night-mode-toggle"
              onClick={() => {
                const newVal = !teslaMode;
                setTeslaMode(newVal);
                lsSet("teslaMode", String(newVal));
              }}
              className={`relative overflow-hidden flex items-center justify-center transition-all duration-500 border cursor-pointer ${
                teslaMode
                  ? "gap-2.5 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.15em] bg-zinc-900 text-amber-500 border-zinc-800 shadow-[0_0_15px_rgba(245,158,11,0.15)] hover:text-white hover:border-[#e82127]/40 scale-[1.02]"
                  : "p-3 rounded-2xl bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-sm hover:scale-[1.02]"
              }`}
            >
              {teslaMode ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-amber-500 animate-[pulse_2s_infinite]" />
                  <span className="font-tech text-amber-500 font-bold">MODE NUIT 🌙</span>
                </>
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-500 animate-[spin_8s_linear_infinite]" />
              )}
            </button>

            {/* Desktop Mode Toggle (Visible only if a mobile device or narrow screen is detected) */}
            {isMobileDevice && (
              <button
                id="desktop-mode-toggle"
                onClick={() => {
                  const newVal = !forceDesktop;
                  setForceDesktop(newVal);
                  lsSet("forceDesktop", String(newVal));
                }}
                className={`relative overflow-hidden flex items-center gap-2.5 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.14em] transition-all duration-500 border cursor-pointer ${
                  forceDesktop
                    ? teslaMode
                      ? "bg-[#E82127] text-white border-[#E82127] shadow-[0_0_15px_rgba(232,33,39,0.3)] scale-[1.02]"
                      : "bg-slate-950 text-white border-slate-900 shadow-lg scale-[1.02]"
                    : teslaMode
                      ? "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-sm"
                }`}
                title={forceDesktop ? "Retourner à la version Mobile" : "Forcer la version Ordinateur (Desktop)"}
              >
                {forceDesktop ? (
                  <>
                    <Smartphone className="w-3.5 h-3.5" />
                    <span className="font-bold">VERSION MOBILE 📱</span>
                  </>
                ) : (
                  <>
                    <Monitor className="w-3.5 h-3.5" />
                    <span className="font-bold">VERSION ORDINATEUR 💻</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={() => setShowNotifications(true)}
              className={`relative p-3 transition-all border rounded-2xl cursor-pointer ${
                teslaMode
                  ? "bg-zinc-900/60 text-zinc-400 hover:text-white border-zinc-800"
                  : "bg-slate-50 text-slate-400 hover:text-slate-900 border-slate-100"
              }`}
            >
              <Bell className="w-5 h-5" />
              {totalPendingNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white rounded-full text-[9px] font-black flex items-center justify-center animate-pulse border-2 border-white">
                  {totalPendingNotifications}
                </span>
              )}
            </button>

            <button
              onClick={handleSync}
              disabled={!isOnline}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm ${
                !isOnline
                  ? "bg-amber-950/20 text-amber-500 border border-amber-900/30 cursor-not-allowed"
                  : unsynced > 0
                    ? "bg-mines text-white shadow-mines/20"
                    : teslaMode
                      ? "bg-emerald-950/20 text-emerald-400 border border-emerald-900/30"
                      : "bg-emerald-50 text-emerald-600 border border-emerald-100"
              }`}
            >
              {isOnline ? (
                <RefreshCcw
                  className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`}
                />
              ) : (
                <WifiOff className="w-3.5 h-3.5 animate-pulse" />
              )}
              {!isOnline ? "HORS-LIGNE" : unsynced > 0 ? `${unsynced} SYNC` : "SYNC OK"}
            </button>

            <div
              onClick={() => setActiveTab("settings")}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-white font-black text-sm shadow-xl cursor-pointer hover:scale-105 active:scale-95 transition-all italic border border-white/10"
            >
              {user.name.charAt(0)}
            </div>
          </div>
        </header>

        <EmergencyAlertBanner userId={user.id} site={user.site} />

        <section className="flex-1 p-8 overflow-y-auto relative custom-scrollbar">
          {/* Mobile Suggestion Banner */}
          <AnimatePresence>
            {showMobileBanner && !forceDesktop && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`mb-6 p-4 rounded-3xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all ${
                  teslaMode
                    ? "bg-zinc-950/80 border-zinc-805 text-zinc-300 shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
                    : "bg-[#fcf8e3] border-[#fbeed5] text-[#c29c50] shadow-md shadow-slate-150"
                }`}
              >
                <div className="flex gap-3">
                  <div className={`p-2 rounded-xl shrink-0 ${teslaMode ? "bg-zinc-900 text-amber-500 animate-pulse" : "bg-[#f5e79e] text-[#b48028]"}`}>
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <h4 className="text-[11px] font-black uppercase tracking-wider mb-0.5">
                      📱 APPARENCE MOBILE DÉTECTÉE
                    </h4>
                    <p className="text-[10px] sm:text-[11px] leading-relaxed font-semibold opacity-90">
                      Pour une visibilité parfaite et sans distorsion de toutes vos dashboards, activez le <strong>Mode Bureau (Version Ordinateur)</strong> directement dans l'application.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 self-end md:self-center shrink-0">
                  <button
                    onClick={() => {
                      setForceDesktop(true);
                      lsSet("forceDesktop", "true");
                    }}
                    className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                      teslaMode
                        ? "bg-[#E82127] hover:bg-red-700 text-white shadow-lg"
                        : "bg-slate-900 hover:bg-slate-800 text-white shadow-sm"
                    }`}
                  >
                    Activer
                  </button>
                  <button
                    onClick={() => {
                      setShowMobileBanner(false);
                      lsSet("dismissMobileBanner", "true");
                    }}
                    className={`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                      teslaMode
                        ? "bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                        : "bg-slate-100 text-slate-550 hover:bg-slate-200"
                    }`}
                  >
                    Ignorer
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick Action FAB (saisie : masqué pour la Direction en lecture seule) */}
          {!isReadOnlyUser && (
          <div className="fixed bottom-10 right-10 z-[100] flex flex-col items-end gap-3 translate-x-4 md:translate-x-0">
            <AnimatePresence>
              {isActionMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.9 }}
                  className="mb-2 space-y-3 flex flex-col items-end"
                >
                  <button
                    onClick={() => {
                      setActiveTab("anomaly");
                      setIsActionMenuOpen(false);
                    }}
                    className="bg-white text-slate-900 px-6 py-4 rounded-3xl shadow-2xl border border-slate-100 flex items-center gap-3 hover:bg-slate-50 transition-all group shrink-0 whitespace-nowrap"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      Chasser une Anomalie
                    </span>
                    <Search className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("event");
                      setIsActionMenuOpen(false);
                    }}
                    className="bg-white text-slate-900 px-6 py-4 rounded-3xl shadow-2xl border border-slate-100 flex items-center gap-3 hover:bg-slate-50 transition-all group shrink-0 whitespace-nowrap"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      Signaler Flash Accident
                    </span>
                    <TriangleAlert className="w-5 h-5 text-red-500 group-hover:scale-110 transition-transform" />
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("meeting");
                      setIsActionMenuOpen(false);
                    }}
                    className="bg-white text-slate-900 px-6 py-4 rounded-3xl shadow-2xl border border-slate-100 flex items-center gap-3 hover:bg-slate-50 transition-all group shrink-0 whitespace-nowrap"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      Nouveau Dialogue Sécurité
                    </span>
                    <BookOpen className="w-5 h-5 text-emerald-500 group-hover:scale-110 transition-transform" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            <button
              onClick={() => setIsActionMenuOpen(!isActionMenuOpen)}
              className={`w-18 h-18 rounded-[2.5rem] flex items-center justify-center shadow-2xl transition-all active:scale-90 ${
                isActionMenuOpen
                  ? "bg-slate-900 text-white rotate-45"
                  : "bg-hydro text-slate-900 ring-4 ring-hydro/20"
              }`}
            >
              <Plus className="w-10 h-10" />
            </button>
          </div>
          )}
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-8 bg-emerald-500 text-white px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3"
            >
              <CheckCircle className="w-5 h-5" />
              <p className="text-xs font-black uppercase tracking-widest">
                {successMessage}
              </p>
            </motion.div>
          )}

          {showError && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-8 bg-rose-600 text-white px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3"
            >
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <p className="text-xs font-black uppercase tracking-widest">
                {errorMessage}
              </p>
            </motion.div>
          )}

          <Suspense fallback={
            <div className="flex flex-col items-center justify-center py-24 space-y-3">
              <div className="w-10 h-10 border-3 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-black uppercase tracking-widest text-[#D4AF37]">Chargement…</span>
            </div>
          }>
          {retourSalle && activeTab !== "salle_audit" && isUserAdmin && (
            <div className="fixed bottom-6 left-6 z-50 flex flex-col items-start gap-2 max-w-[calc(100vw-3rem)]">
              {focusPreuve && etatFocus && (
                <div data-testid="focus-preuve-etat" data-etat={etatFocus} role="status" className={`max-w-sm rounded-2xl px-4 py-2.5 text-xs font-semibold shadow-xl border ${etatFocus === "ABSENT" ? "bg-white text-red-900 border-red-300" : "bg-slate-900 text-white border-[#D4AF37]/60"}`}>
                  {etatFocus === "CHERCHE" ? `Recherche de la fiche ${focusPreuve.ref}…`
                    : etatFocus === "TROUVE" ? `Fiche ${focusPreuve.ref} entourée en or.`
                    : `Fiche ${focusPreuve.ref} non affichée sur cette page (filtre de site, de mois ou de statut) : cherchez la référence ${focusPreuve.ref}.`}
                </div>
              )}
              <button
                data-testid="retour-salle-audit"
                onClick={() => { setSettingsTabInitial(undefined); setActiveTab("salle_audit"); if (typeof window !== "undefined") window.scrollTo({ top: 0 }); }}
                className="min-h-[48px] px-5 rounded-2xl bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500 text-slate-950 text-sm font-black shadow-2xl border border-amber-700/30 flex items-center gap-2"
              >
                <span aria-hidden="true">←</span> Retour à la salle d'audit
              </button>
            </div>
          )}
          <AnimatePresence mode="wait">
            {activeTab === "home" && (
              <PilotageDashboard teslaMode={teslaMode} />
            )}
            {activeTab === "field-hub" && (
              <FieldRecordsHub
                currentTab={activeTab === "field-hub" ? "anomaly" : activeTab}
                onTabChange={setActiveTab}
                renderModule={(tab) => {
                  if (tab === "anomaly") return <AnomalyModule onTabChange={setActiveTab} />;
                  if (tab === "event") return <EvenementModule />;
                  if (tab === "capa") return <CAPAModule />;
                  if (tab === "vgp") return <VGPModule />;
                  if (tab === "warnings") return (
                    <AvertissementModule
                      onViewWorkforce={(name) => {
                        setWorkforceSearch(name);
                        setActiveTab("workforce");
                      }}
                    />
                  );
                  return null;
                }}
              />
            )}
            {/* Fallback for deep linking if tab was set directly */}
            {["anomaly", "event", "capa", "vgp", "warnings"].includes(
              activeTab,
            ) && (
              <FieldRecordsHub
                currentTab={activeTab}
                onTabChange={setActiveTab}
                renderModule={(tab) => {
                  if (tab === "anomaly") return <AnomalyModule onTabChange={setActiveTab} />;
                  if (tab === "event") return <EvenementModule />;
                  if (tab === "capa") return <CAPAModule />;
                  if (tab === "vgp") return <VGPModule />;
                  if (tab === "warnings") return (
                    <AvertissementModule
                      onViewWorkforce={(name) => {
                        setWorkforceSearch(name);
                        setActiveTab("workforce");
                      }}
                    />
                  );
                  return null;
                }}
              />
            )}
            {activeTab === "meeting" && <SensibilisationModule />}
            {activeTab === "audit" && (
              <AuditModule user={user} setUser={setUser} />
            )}
            {activeTab === "monthly-reports" && (
              <MonthlyReportsModule />
            )}
            {activeTab === "workforce" && (
              <WorkforceModule
                initialSearch={workforceSearch}
                onClearSearch={() => setWorkforceSearch("")}
              />
            )}
            {activeTab === "score-securite" && <ScoreSecuriteModule />}
            {activeTab === "settings" && (
              <SettingsModule
                key={settingsTabInitial || "parametres"}
                initialTab={settingsTabInitial}
                user={user}
                setUser={(u) => {
                  db.setCurrentUser(u);
                  setUser(u);
                }}
                onSuccess={triggerSuccess}
                messagesOfficiels={messagesOfficiels}
                messagesReponses={messagesReponses}
              />
            )}
            {activeTab === "laws" && <LawModule />}
            {activeTab === "safety-culture" && <SafetyCultureModule />}
            {activeTab === "iso" && (
              <Suspense fallback={
                <div className="flex flex-col items-center justify-center py-24 space-y-3">
                  <div className="w-10 h-10 border-3 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs font-black uppercase tracking-widest text-[#D4AF37]">Chargement du Module Certification ISO...</span>
                </div>
              }>
                <CertificationIsoModule onNavigate={(tab) => setActiveTab(tab)} teslaMode={teslaMode} />
              </Suspense>
            )}
            {activeTab === "salle_audit" && (
              <Suspense fallback={
                <div className="flex flex-col items-center justify-center py-24 space-y-3">
                  <div className="w-10 h-10 border-3 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs font-black uppercase tracking-widest text-[#D4AF37]">Chargement de la salle d'audit...</span>
                </div>
              }>
                <SalleAuditModule user={user} onOuvrirPreuve={ouvrirPreuve} />
              </Suspense>
            )}
            {activeTab === "cartographie" && isHseAgent &&<CartographieProcessusModule onNavigate={(tab) => setActiveTab(tab)} teslaMode={teslaMode} />}
            {activeTab === "documents" && (
              <Suspense fallback={
                <div className="flex flex-col items-center justify-center py-24 space-y-3">
                  <div className="w-10 h-10 border-3 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs font-black uppercase tracking-widest text-[#D4AF37]">Chargement de la GED ISO...</span>
                </div>
              }>
                <DocumentsModule />
              </Suspense>
            )}
            {activeTab === "risks" && <RegistreRisquesModule />}
            {activeTab === "objectifs" && <ObjectifsCiblesModule />}
            {activeTab === "changements" && <ChangementsSmeModule />}
            {activeTab === "fournisseurs" && <FournisseursModule />}
            {activeTab === "permis-travail" && <PermisTravailModule teslaMode={teslaMode} />}
            {activeTab === "direction" && isDirectionAllowed && (
              <Suspense fallback={
                <div className="flex flex-col items-center justify-center py-24 space-y-3">
                  <div className="w-10 h-10 border-3 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs font-black uppercase tracking-widest text-[#D4AF37]">Chargement du Tableau Direction...</span>
                </div>
              }>
                <DirectionDashboard user={user} />
              </Suspense>
            )}


          </AnimatePresence>
          </Suspense>
        </section>
      </main>

      {/* Centre de Notifications HSE Modal */}
      <AnimatePresence>
        {showNotifications && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className={`w-full max-w-2xl rounded-[2.5rem] shadow-2xl border overflow-hidden ${
                teslaMode
                  ? "bg-zinc-950 border-zinc-800 text-zinc-100"
                  : "bg-white border-slate-100 text-slate-800"
              }`}
            >
              {/* Header */}
              <div
                className={`p-6 border-b flex items-center justify-between ${
                  teslaMode
                    ? "bg-zinc-900/50 border-zinc-900"
                    : "bg-slate-50 border-slate-100"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-red-500 text-white rounded-2xl shadow-lg animate-pulse">
                    <Bell className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black uppercase tracking-tight font-sans">
                      Notifications HSE
                    </h3>
                    <p
                      className={`text-[10px] font-bold uppercase tracking-wider ${teslaMode ? "text-zinc-400" : "text-slate-400"}`}
                    >
                      {`${user.name} - ${roleLabel(user)}`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowNotifications(false)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm transition-all cursor-pointer ${
                    teslaMode
                      ? "bg-zinc-900 hover:bg-zinc-800 text-zinc-400"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-400"
                  }`}
                >
                  ✕
                </button>
              </div>

              {/* Body Content */}
              <div className="p-6 md:p-8 space-y-4 max-h-[60vh] overflow-y-auto">
                
                {/* BLOC: MESSAGES OFFICIELS NON LUS */}
                {(() => {
                  const unreadMessages = messagesOfficiels.filter(m => !m.lu.includes(user?.id || ''));
                  if (unreadMessages.length === 0) return null;

                  return (
                    <div className="space-y-3 pb-6 border-b border-dashed border-slate-200 text-left">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-[#E82127] flex items-center gap-1.5">
                          <Megaphone className="w-3.5 h-3.5 text-[#E82127]" />
                          MESSAGES DE L'ADMINISTRATION ({unreadMessages.length})
                        </h4>
                      </div>

                      <div className="space-y-3">
                        {unreadMessages.map((msg) => {
                          return (
                            <div
                              key={msg.id}
                              onClick={() => {
                                setActiveMsgDetail(msg);
                                setShowReplyForm(false);
                                setReplyText("");
                                setReplySuccess("");
                              }}
                              className="p-4 bg-white hover:bg-slate-50 border border-slate-100 rounded-[1.5rem] cursor-pointer flex items-center justify-between transition-all group shadow-xs animate-fade-in"
                            >
                              <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-red-50 text-[#E82127] rounded-xl group-hover:scale-105 transition-transform">
                                  <Mail className="w-5 h-5 text-[#E82127]" />
                                </div>
                                <div>
                                  <p className="text-xs font-black text-slate-800">Un message de la part de l'administration.</p>
                                  <p className="text-[8px] font-mono font-black text-slate-400 mt-0.5 uppercase">
                                    REÇU LE {new Date(msg.dateEnvoi).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                </div>
                              </div>
                              <div className="w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-400 group-hover:text-[#E82127] transition-colors">
                                <ArrowRight className="w-4 h-4" />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {!canValidateUser ? (
                  <div className="text-center py-10 space-y-4 border border-dashed rounded-[2rem] p-6 border-slate-200">
                    <ShieldCheck className="w-16 h-16 text-emerald-500 mx-auto" />
                    <div>
                      <h4 className="text-base font-black uppercase text-slate-800">
                        Validation Requise
                      </h4>
                      <p className="text-[12px] text-slate-500 mt-2 max-w-md mx-auto">
                        Seuls le Superadmin et la Direction peuvent valider la
                        suppression des fiches de visite de terrain.
                      </p>
                      {pendingDeletions.length > 0 ? (
                        <div className="mt-4 p-3 bg-amber-50 text-amber-800 rounded-2xl text-[10px] inline-block font-semibold">
                          Actuellement {pendingDeletions.length} demande(s) de
                          suppression de visite de terrain transmise(s) pour
                          validation.
                        </div>
                      ) : (
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold mt-2">
                          Aucune demande en cours de votre part
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Block 1: Demandes de création de compte en attente (Superadmin) */}
                    {isSuperAdmin && (
                    <div className="space-y-3 pb-6 border-b border-dashed border-slate-200">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-[#E82127]">
                          Demandes de création de compte ({pendingRequests.length})
                        </h4>
                        <span className="text-[10.5px] font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-100 font-mono">
                          HSE SECURITY GATE
                        </span>
                      </div>

                      {pendingRequests.length === 0 ? (
                        <div className="text-center py-6 border border-dashed rounded-[2rem] border-slate-200 bg-slate-50/50">
                          <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                          <h5 className="text-[11px] font-black uppercase text-slate-800">
                            Aucune inscription en attente
                          </h5>
                          <p className={`text-[10px] ${teslaMode ? "text-zinc-500" : "text-slate-400"} mt-0.5`}>
                            Tous les collaborateurs ont été approuvés par l'administration.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                          {pendingRequests.map((account) => (
                            <div
                              key={account.uid}
                              className={`p-4 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                                teslaMode
                                  ? "bg-zinc-900 border-zinc-800"
                                  : "bg-slate-50 border-slate-100"
                              }`}
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-[8px] font-black bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md uppercase">
                                    {account.site}
                                  </span>
                                  <span className="text-[8px] font-black bg-purple-100 text-purple-700 px-2 py-0.5 rounded-md uppercase">
                                    {roleLabelFromStored(account.role || 'HSE_AGENT', account.site)}
                                  </span>
                                </div>
                                <h5 className="text-[12px] font-black text-slate-950">
                                  {account.name}
                                </h5>
                                <p className="text-[10px] text-slate-500 font-medium font-sans">
                                  Email: <span className="font-mono font-medium">{account.email}</span>
                                </p>
                                {account.fonction && (
                                  <p className="text-[10px] text-slate-500 font-medium">
                                    Fonction HSE: <strong className="text-slate-700">{account.fonction}</strong>
                                  </p>
                                )}
                                {account.requestedAt && (
                                  <p className="text-[9px] text-slate-400 font-medium">
                                    Inscrit le : {new Date(account.requestedAt).toLocaleDateString()}
                                  </p>
                                )}
                              </div>

                              <div className="flex gap-2 shrink-0 self-end md:self-center">
                                <button
                                  onClick={async () => {
                                    try {
                                      await db.rejectUser(account.uid);
                                      triggerSuccess(`Demande de ${account.name} rejetée.`);
                                    } catch (e) {
                                      triggerSuccess("Action impossible : droits insuffisants ou erreur réseau.");
                                    }
                                  }}
                                  className={`px-3 py-2 text-[9px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer border ${
                                    teslaMode
                                      ? "bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-300"
                                      : "bg-white hover:bg-rose-50 border-rose-200 text-rose-600 hover:text-rose-700"
                                  }`}
                                >
                                  Refuser
                                </button>
                                <button
                                  onClick={async () => {
                                    try {
                                      await db.approveUser(account.uid);
                                      triggerSuccess(`Compte approuvé — ${account.name} a été activé sur ${account.site}`);
                                      db.logAuditEvent("APPROBATION_COMPTE", `${account.name} (${account.uid}) activé pour site ${account.site}`);
                                    } catch (e) {
                                      triggerSuccess("Action impossible : droits insuffisants ou erreur réseau.");
                                    }
                                  }}
                                  className="px-3 py-2 text-[9px] font-black uppercase tracking-wider rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-all cursor-pointer shadow-sm"
                                >
                                  Approuver
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    )}

                    {/* Block 2: Demandes de suppression de Visites de Terrain */}
                    <div className="space-y-3 pt-4">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Demandes de suppression de Visites de Terrain ({pendingDeletions.length})
                      </h4>

                      {pendingDeletions.length === 0 ? (
                        <div className="text-center py-12 space-y-4">
                          <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto" />
                          <div>
                            <h5 className="text-[13px] font-black uppercase">
                              Prêt pour audit !
                            </h5>
                            <p
                              className={`text-xs ${teslaMode ? "text-zinc-500" : "text-slate-400"} mt-1`}
                            >
                              Aucune demande de suppression en attente de
                              validation.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {pendingDeletions.map((audit) => (
                            <div
                              key={audit.id}
                              className={`p-4 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                                teslaMode
                                  ? "bg-zinc-900 border-zinc-800"
                                  : "bg-slate-50 border-slate-100"
                              }`}
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-[8px] font-black bg-red-100 text-red-600 px-2 py-0.5 rounded-md uppercase">
                                    {audit.site}
                                  </span>
                                  {audit.secteur && (
                                    <span className="text-[8px] font-black bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md uppercase">
                                      {audit.secteur}
                                    </span>
                                  )}
                                </div>
                                <h5 className="text-[11px] font-black text-slate-900">
                                  SMI Visite - Site {audit.chantier || "N/A"}
                                </h5>
                                <p className="text-[10px] text-slate-500">
                                  Créé par: **{audit.auditeur}** (
                                  {new Date(audit.date).toLocaleDateString()})
                                </p>
                                <p className="text-[10px] text-amber-700 font-bold bg-amber-50 px-2 py-1 rounded-xl inline-block mt-1 font-sans">
                                  Demandeur suppression: **
                                  {audit.deleteRequestedBy || "Animateur"}**
                                </p>
                              </div>

                              <div className="flex gap-2 shrink-0 self-end md:self-center">
                                <button
                                  onClick={async () => {
                                    await db.runValidation(() => db.updateAudit(audit.id, {
                                      deleteRequested: false,
                                    }));
                                    triggerSuccess(
                                      "Demande de suppression rejetée — visite conservée.",
                                    );
                                  }}
                                  className={`px-4 py-2 text-[9px] font-black uppercase tracking-wider rounded-xl border transition-all cursor-pointer ${
                                    teslaMode
                                      ? "bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-300"
                                      : "bg-white hover:bg-slate-100 border-slate-200 text-slate-600"
                                  }`}
                                >
                                  Conserver (Refuser)
                                </button>
                                <button
                                  onClick={async () => {
                                    await db.runValidation(() => db.deleteAudit(audit.id, user.name));
                                    triggerSuccess(
                                      "Visite déplacée vers la Corbeille HSE.",
                                    );
                                  }}
                                  className="px-4 py-2 text-[9px] font-black uppercase tracking-wider rounded-xl bg-red-600 hover:bg-red-700 text-white transition-all cursor-pointer"
                                >
                                  Valider
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Block 3: Demandes de suppression des modules (ISO, Risques, Fournisseurs, etc.) */}
                    {canValidateUser ? (
                      <div className="space-y-3 pt-6 border-t border-slate-200/60">
                        <div className="flex items-center justify-between">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Demandes de suppression des modules ({pendingDemandesSuppression.length})
                          </h4>
                          {pendingDemandesSuppression.length > 0 && (
                            <span className="text-[9px] font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                              Action requise
                            </span>
                          )}
                        </div>

                        {pendingDemandesSuppression.length === 0 ? (
                          <div className="text-center py-6 text-xs text-slate-400 font-medium">
                            Aucune demande de suppression de module en attente.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {pendingDemandesSuppression.map((demande) => (
                              <div
                                key={demande.id}
                                className={`p-4 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                                  teslaMode
                                    ? "bg-zinc-900 border-zinc-800"
                                    : "bg-slate-50 border-slate-100"
                                }`}
                              >
                                <div className="space-y-1.5 flex-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[8px] font-black bg-rose-100 text-rose-700 px-2 py-0.5 rounded-md uppercase tracking-wider">
                                      {demande.collection}
                                    </span>
                                    <span className="text-[8px] font-black bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md uppercase">
                                      {demande.site}
                                    </span>
                                    <span className="text-[9px] text-slate-400">
                                      {new Date(demande.dateDemande).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <h5 className="text-[12px] font-black text-slate-900 truncate">
                                    {demande.libelle}
                                  </h5>
                                  <div className="text-[10px] text-slate-600 bg-white/80 p-2.5 rounded-xl border border-slate-200/60">
                                    <span className="font-bold text-slate-800">Motif : </span>
                                    {demande.motif}
                                  </div>
                                  <p className="text-[10px] text-amber-700 font-bold">
                                    Demandé par : {demande.demandeParNom}
                                  </p>
                                </div>

                                <div className="flex gap-2 shrink-0 self-end md:self-center">
                                  <button
                                    onClick={() => setRefusingDemande(demande)}
                                    className={`px-3 py-2 text-[9px] font-black uppercase tracking-wider rounded-xl border transition-all cursor-pointer ${
                                      teslaMode
                                        ? "bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-300"
                                        : "bg-white hover:bg-slate-100 border-slate-200 text-slate-600"
                                    }`}
                                  >
                                    Conserver (Refuser)
                                  </button>
                                  <button
                                    onClick={async () => {
                                      try {
                                        await db.validerDemandeSuppression(demande.id, user.name);
                                        triggerSuccess(`Suppression validée pour "${demande.libelle}".`);
                                        setDemandesSuppression(db.getDemandesSuppression());
                                      } catch (err: any) {
                                        triggerError(err?.message || "La suppression n'a pas pu être exécutée (connexion ou droits). La demande reste en attente.");
                                      }
                                    }}
                                    className="px-4 py-2 text-[9px] font-black uppercase tracking-wider rounded-xl bg-red-600 hover:bg-red-700 text-white transition-all cursor-pointer shadow-sm"
                                  >
                                    Valider la suppression
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Historique des demandes traitées */}
                        {demandesSuppression.filter(d => d.statut !== 'EN_ATTENTE').length > 0 && (
                          <div className="pt-4 border-t border-slate-200/60 space-y-3">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                              Historique des demandes traitées ({demandesSuppression.filter(d => d.statut !== 'EN_ATTENTE').length})
                            </h4>
                            <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
                              {demandesSuppression.filter(d => d.statut !== 'EN_ATTENTE').map((d) => (
                                <div
                                  key={d.id}
                                  className={`p-3 rounded-2xl border text-xs ${
                                    d.statut === 'ACCEPTEE'
                                      ? 'bg-emerald-50/50 border-emerald-100'
                                      : 'bg-amber-50/50 border-amber-200/80'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className={`text-[8px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${
                                        d.statut === 'ACCEPTEE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-200 text-amber-900'
                                      }`}>
                                        {d.statut === 'ACCEPTEE' ? 'Supprimé' : 'Refusé / Conservé'}
                                      </span>
                                      <span className="text-[8px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                        {d.collection}
                                      </span>
                                      <span className="text-[8px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                        {d.site}
                                      </span>
                                    </div>
                                    {d.dateDecision && (
                                      <span className="text-[9px] text-slate-400">
                                        Traité le {new Date(d.dateDecision).toLocaleDateString()} par {d.decideParNom}
                                      </span>
                                    )}
                                  </div>
                                  <div className="font-bold text-slate-900 text-[11px] truncate">
                                    {d.libelle}
                                  </div>
                                  <div className="text-[10px] text-slate-500 mt-0.5">
                                    Demandé par : {d.demandeParNom} (Motif : {d.motif})
                                  </div>
                                  {d.statut === 'REFUSEE' && d.motifRefus && (
                                    <div className="mt-1.5 p-2 bg-amber-100/70 border border-amber-300/70 rounded-xl text-[10px] text-amber-900 font-sans">
                                      <span className="font-bold">Motif du refus ({d.decideParNom || 'Super Admin'}) : </span>
                                      <span>{d.motifRefus}</span>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      demandesSuppression.filter(d => d.demandeParUid === user?.id || d.demandeParNom === user?.name).length > 0 && (
                        <div className="space-y-3 pt-6 border-t border-slate-200/60">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Mes demandes de suppression ({demandesSuppression.filter(d => d.demandeParUid === user?.id || d.demandeParNom === user?.name).length})
                          </h4>
                          <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1">
                            {demandesSuppression.filter(d => d.demandeParUid === user?.id || d.demandeParNom === user?.name).map((d) => (
                              <div
                                key={d.id}
                                className={`p-3 rounded-2xl border text-xs ${
                                  d.statut === 'ACCEPTEE'
                                    ? 'bg-emerald-50/50 border-emerald-100'
                                    : d.statut === 'REFUSEE'
                                      ? 'bg-amber-50/50 border-amber-200/80'
                                      : 'bg-slate-50 border-slate-100'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className={`text-[8px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${
                                      d.statut === 'ACCEPTEE' ? 'bg-emerald-100 text-emerald-800' : d.statut === 'REFUSEE' ? 'bg-amber-200 text-amber-900' : 'bg-slate-200 text-slate-700'
                                    }`}>
                                      {d.statut === 'ACCEPTEE' ? 'Supprimé' : d.statut === 'REFUSEE' ? 'Refusé' : 'En attente'}
                                    </span>
                                    <span className="text-[8px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                      {d.collection}
                                    </span>
                                    <span className="text-[8px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                      {d.site}
                                    </span>
                                  </div>
                                  <span className="text-[9px] text-slate-400">
                                    {new Date(d.dateDemande).toLocaleDateString()}
                                  </span>
                                </div>
                                <div className="font-bold text-slate-900 text-[11px] truncate">
                                  {d.libelle}
                                </div>
                                <div className="text-[10px] text-slate-500 mt-0.5">
                                  Motif : {d.motif}
                                </div>
                                {d.statut === 'REFUSEE' && d.motifRefus && (
                                  <div className="mt-1.5 p-2 bg-amber-100/70 border border-amber-300/70 rounded-xl text-[10px] text-amber-900 font-sans">
                                    <span className="font-bold">Motif du refus ({d.decideParNom || 'Super Admin'}) : </span>
                                    <span>{d.motifRefus}</span>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL REFUS MOTIVÉ DE SUPPRESSION (ISO 45001 Sécurité) */}
      {refusingDemande && (
        <RefusDemandeModal
          isOpen={!!refusingDemande}
          onClose={() => setRefusingDemande(null)}
          demande={refusingDemande}
          onConfirm={async (motifRefus) => {
            await db.refuserDemandeSuppression(refusingDemande.id, user.name, motifRefus);
            triggerSuccess(`Demande de suppression refusée pour "${refusingDemande.libelle}". Motif consigné.`);
            setDemandesSuppression(db.getDemandesSuppression());
          }}
        />
      )}

      {/* Dynamic Official Message Modal with Reply Functionality */}
      <AnimatePresence>
        {activeMsgDetail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white text-slate-800 w-full max-w-lg rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Top Excellence Logo Header */}
              <div className="flex flex-col items-center justify-center pt-8 pb-4 border-b border-gray-100 bg-slate-50/50 animate-fade-in">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#E82127]" />
                  <span className="font-extrabold text-sm tracking-widest text-slate-900 uppercase">HYDROMINES HSE</span>
                </div>
                <p className="text-[8px] font-black text-rose-600 uppercase tracking-widest mt-1 font-mono">SÉCURITÉ SANS ACCIDENT</p>
              </div>

              {/* Message Content Area */}
              <div className="p-6 md:p-8 space-y-6 overflow-y-auto">
                <div className="space-y-2 text-center animate-fade-in">
                  <span className="text-[9px] font-black uppercase font-mono px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-100">
                    CONSIGNE OFFICIELLE • {activeMsgDetail.importance}
                  </span>
                  <h3 className="text-base font-black uppercase text-slate-900 tracking-tight leading-snug">
                    {activeMsgDetail.titre}
                  </h3>
                  <p className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                    REÇU LE {new Date(activeMsgDetail.dateEnvoi).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                <div className="p-5 bg-slate-50 rounded-[1.5rem] border border-gray-150/50 text-slate-700 text-xs font-semibold whitespace-pre-wrap leading-relaxed text-left font-sans">
                  {activeMsgDetail.contenu}
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 pt-4 text-xs font-bold text-slate-500">
                  <span>Auteur : <strong className="text-slate-800">{activeMsgDetail.auteur}</strong></span>
                  <span className="text-[9px] font-mono px-2 py-0.5 bg-slate-100 text-slate-600 rounded">ID USER: {activeMsgDetail.auteurUid.substring(0, 5)}...</span>
                </div>

                {/* Reply section */}
                {showReplyForm ? (
                  <div className="space-y-3 bg-red-50/40 p-4 rounded-3xl border border-red-100 text-left animate-fade-in">
                    <label className="block text-[10px] font-black uppercase tracking-wider text-rose-700">
                      Rédiger votre réponse à l'administration
                    </label>
                    <textarea
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Écrivez votre message en français simple..."
                      className="w-full text-xs p-3 rounded-2xl bg-white border border-rose-100 focus:outline-none focus:ring-1 focus:ring-[#E82127] placeholder-slate-400 font-semibold"
                    />
                    {replySuccess && (
                      <p className="text-[11px] font-black text-emerald-600">
                        {replySuccess}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={isSendingReply}
                        onClick={async () => {
                          if (!replyText.trim()) return;
                          setIsSendingReply(true);
                          try {
                            await db.createMessageReponse({
                              messageId: activeMsgDetail.id,
                              messageTitre: activeMsgDetail.titre,
                              userId: user.id,
                              userName: user.name,
                              userSite: user.site || 'SMI',
                              contenu: replyText
                            });
                            setReplySuccess("✓ Réponse transmise avec succès à l'administration");
                            setReplyText("");
                            setTimeout(() => {
                              setShowReplyForm(false);
                              setReplySuccess("");
                            }, 2000);
                          } catch (err) {
                            console.error("Error replying:", err);
                          } finally {
                            setIsSendingReply(false);
                          }
                        }}
                        className="flex-1 bg-[#E82127] hover:bg-red-700 text-white py-2 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm font-sans"
                      >
                        <Send className="w-3.5 h-3.5 text-white" />
                        TRANSMETTRE LA RÉPONSE
                      </button>
                      <button
                        onClick={() => setShowReplyForm(false)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-500 py-2 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        ANNULER
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowReplyForm(true)}
                    className="w-full bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-[#E82127] py-2.5 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-dashed border-slate-200"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    RÉPONDRE À CE MESSAGE
                  </button>
                )}
              </div>

              {/* Actions Footer */}
              <div className="p-6 border-t border-gray-100 flex gap-3 bg-slate-50/50">
                <button
                  type="button"
                  onClick={async () => {
                    await db.markMessageAsRead(activeMsgDetail.id, user.id);
                    setActiveMsgDetail(null);
                    triggerSuccess("Accusé de réception enregistré.");
                  }}
                  className="flex-1 bg-slate-900 hover:bg-black text-white text-[10px] font-black uppercase tracking-widest py-3 rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  ACCUSER RÉCEPTION ET FERMER
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMsgDetail(null)}
                  className="px-4 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 text-[10px] font-black uppercase tracking-widest rounded-2xl cursor-pointer transition-colors"
                >
                  FERMER
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
        {/* Avertissement Déconnexion Inactivité (28 min) */}
        {showInactivityWarning && (
          <div className="fixed inset-0 z-[9999] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-amber-200 space-y-4 animate-in fade-in zoom-in duration-200">
              <div className="flex items-center gap-3 text-amber-600">
                <div className="p-3 bg-amber-50 rounded-2xl">
                  <Clock className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">Session Inactive</h3>
                  <p className="text-xs text-slate-500 font-medium">Poste partagé sécurisé</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Vous allez être déconnecté dans <strong>2 minutes</strong> pour inactivité. Cliquez sur le bouton ci-dessous pour prolonger votre session.
              </p>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (resetInactivityRef.current) {
                      resetInactivityRef.current();
                    } else {
                      setShowInactivityWarning(false);
                    }
                  }}
                  className="flex-1 py-3 px-4 bg-hydro hover:bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer"
                >
                  Rester connecté
                </button>
                <button
                  type="button"
                  onClick={() => auth.signOut().then(() => window.location.reload())}
                  className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
                >
                  Déconnexion
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarNavItem({
  active,
  icon,
  label,
  onClick,
  iconColor = "text-slate-400",
  sidebarOpen = true,
}: {
  active: boolean;
  icon: any;
  label: string;
  onClick: () => void;
  iconColor?: string;
  sidebarOpen?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      title={!sidebarOpen ? label : undefined}
      className={`sidebar-item transition-all duration-200 ${
        active
          ? "sidebar-item-active"
          : "hover:bg-[#D4AF37]/15 text-slate-800 hover:text-slate-950 border-transparent"
      } ${!sidebarOpen ? "justify-center px-0 border-l-0" : ""}`}
    >
      <div
        className={`shrink-0 p-2 rounded-xl transition-all duration-200 ${
          active
            ? "bg-white/90 shadow-xs ring-1 ring-[#D4AF37]/60"
            : "bg-white/50 border border-slate-200/60 hover:scale-105"
        }`}
      >
        {cloneElement(icon as React.ReactElement, {
          className: `w-4 h-4 transition-transform duration-200 ${
            active
              ? "text-[#991b1b]"
              : `${iconColor} group-hover:scale-110`
          }`,
        })}
      </div>
      {sidebarOpen && <span className="truncate transition-all duration-300 font-semibold">{label}</span>}
    </div>
  );
}

