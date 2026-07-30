/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, cloneElement, useCallback } from "react";
import {
  Shield,
  Home,
  BookOpen,
  AlertTriangle,
  Slash,
  BarChart3,
  CheckCircle,
  RefreshCcw,
  User,
  MapPin,
  Clock,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  PlusCircle,
  Edit2,
  UserPlus,
  FolderTree,
  Move,
  TrendingDown,
  TrendingUp,
  Triangle,
  Users,
  Settings,
  Plus,
  Sparkles,
  FileText,
  Filter,
  Search,
  Trash2,
  ChartArea,
  FileDown,
  ClipboardCheck,
  Activity,
  Newspaper,
  ShieldCheck,
  BrainCircuit,
  Award,
  Camera,
  Timer,
  History,
  Edit,
  Lock,
  Globe,
  Calendar,
  Zap,
  Wind,
  Flame,
  Lightbulb,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  Book,
  HelpCircle,
  Scale,
  ExternalLink,
  AlertOctagon,
  Mic,
  MessageSquare,
  Square,
  Play,
  Pause,
  Circle,
  RotateCcw,
  Cpu,
  XCircle,
  Bell,
  TriangleAlert,
  Moon,
  Sun,
  Trophy,
  Sliders,
  PanelLeftOpen,
  PanelLeftClose,
  LogOut,
  Send,
  Eye,
  Megaphone,
  Info,
  Mail,
  Monitor,
  Smartphone,
  Wifi,
  WifiOff,
  RefreshCw,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";

import { PDFDownloadLink } from "./components/PDFDownloadLink";
import { ISO_DETAILS } from "./constants/isoData";
import { ISO_CLAUSES_MAP, getIsoScoreStatus, getIsoScoreColor, getIsoScoreLabel } from "./constants/isoMapping";
import { db, SecurityThreat, BannedUser } from "./lib/db";
import { sanitizeInput, detectThreat, validateImageFile, buildThreatReport } from "./lib/security";
import { auth, db as firestore } from "./lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot, collection } from "firebase/firestore";
import { LoginPage } from "./components/LoginPage";
import excellenceLogo from "./assets/images/excellence_logo.webp";
import {
  generateSensibilisationPDF,
  generateEvenementPDF,
  generateSafetyHighlightsPDF,
  generateAuditPDF,
  generateAnomalyPDF,
  generateDailyAnomalyPDF,
  generateMonthlyHSEReport,
  generateLegalAuditPDF,
} from "./lib/pdf";
import {
  Site,
  AuditSection,
  Sensibilisation,
  Evenement,
  Avertissement,
  StatsHeures,
  Travailleur,
  Audit,
  PlanAction,
  UserProfile,
  Anomaly,
  EmergencyAlert,
  Take5,
  VehicleCheck,
  EnvMonitoring,
  LockedMonth,
  LegalReference,
  LawCategory,
  SafetyFlash,
  SafetyToolTemplate,
  EnrichedSafetyTheme,
  SafetyQuizQuestion,
  Witness,
  VLEP,
  SiteConfig,
  ChecklistItemConfig,
  AuditPointage,
  PointageExplanation,
  PlannedDay,
  DialogueEditLog,
  HierarchyCategory,
  MessageOfficiel,
  MessageReponse,
  IsoNorme,
  IsoScoreStatus,
  IsoClauseScore,
  IsoScoreResult,
  HseWeeklyReport,
} from "./types";
import { generateHseWeeklyReport } from "./lib/hseAnalytics";
import { LAWS_DATA } from "./constants/laws";
import { VLEP_DATA } from "./constants/vlep";
import {
  SAFETY_FLASHES,
  SAFETY_TOOLS,
  ENRICHED_THEMES,
} from "./constants/safetyCulture";

import { FieldRecordsHub } from "./components/FieldRecordsHub";
import { PilotageDashboard } from "./components/PilotageDashboard";
import { EvenementReportModal, compressAudioToWavBase64 } from "./components/EvenementReportModal";
import { MonthlyReportsModule } from "./components/MonthlyReportsModule";
import { OnboardingPage } from "./components/OnboardingPage";
import { PendingApprovalPage } from "./components/PendingApprovalPage";
import arrierePlan from "./assets/images/arriere_plan.png";

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
const THEMES = [
  "Gestion des parois et purge (Puits/Galeries)",
  "Risques Gaz : CO, NO2 et méthane au fond",
  "Ventilation : Circuit d'air et barrages",
  "Manipulation des explosifs et tirs de mine",
  "Consignation et Lock-Out électrique",
  "Circulation des engins en rampe et galeries",
  "Soutènement : Boulonnage, Grillage et Gunitage",
  "Incendie au fond : Utilisation des auto-sauveteurs",
  "Stabilité des haldes et versements",
  "Travail en hauteur sur échelles et plateformes",
  "Manutention manuelle et ergonomie en milieu exigu",
  "Risques liés aux convoyeurs et points rentrants",
  "Signalisation et communication au fond (Radio/Codes)",
  "Lutte contre la poussière : Abattage et Arrosage",
  "Premiers secours en milieu souterrain",
  "Gestion des effluents et huiles usagées",
  "Vérification des engins avant poste (Prise en main)",
  "Consignes en cas de perte de visibilité (Fumée/Poussière)",
  "Sécurité du personnel en zone de tir",
  "Gestion des déchets et propreté des galeries",
];

function Pagination({
  items,
  itemsPerPage,
  renderItem,
  noItemsMessage,
}: {
  items: any[];
  itemsPerPage: number;
  renderItem: (item: any, idx: number) => React.ReactNode;
  noItemsMessage?: string;
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(items.length / itemsPerPage);

  if (items.length === 0)
    return (
      <div className="text-center py-20 text-[10px] font-black text-gray-300 uppercase tracking-widest">
        {noItemsMessage || "Aucun enregistrement"}
      </div>
    );

  const currentItems = items.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        {currentItems.map((item, idx) =>
          renderItem(item, (currentPage - 1) * itemsPerPage + idx),
        )}
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 disabled:opacity-30"
          >
            ←
          </button>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Page {currentPage} / {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 disabled:opacity-30"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
const ZONES = [
  "Galerie Nord",
  "Galerie Sud",
  "Niveau 300",
  "Niveau 450",
  "Laverie",
  "Atelier Fond",
  "Zone Dynamitage",
  "Puits Principal",
];

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [workforceSearch, setWorkforceSearch] = useState("");
  const [teslaMode, setTeslaMode] = useState(
    () => localStorage.getItem("teslaMode") === "true",
  );
  const [unsynced, setUnsynced] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("Opération transmise avec succès");
  const [user, setUser] = useState<UserProfile>(db.getCurrentUser());
  const [fbUser, setFbUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [deactivatedError, setDeactivatedError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const [auditsParent, setAuditsParent] = useState(db.getAudits());
  const [showNotifications, setShowNotifications] = useState(false);
  const [pendingAccounts, setPendingAccounts] = useState<any[]>([]);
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
    () => localStorage.getItem("forceDesktop") === "true"
  );
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [showMobileBanner, setShowMobileBanner] = useState(false);
  const [securityToast, setSecurityToast] = useState<string | null>(null);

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
        auth.signOut().then(() => {
          alert(`Votre accès a été révoqué par l'administration. Raison: ${banReason}`);
          window.location.reload();
        });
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
      const currentTraces = JSON.parse(localStorage.getItem(historyKey) || "[]");
      currentTraces.unshift({
        action,
        detail,
        timestamp: new Date().toISOString()
      });
      localStorage.setItem(historyKey, JSON.stringify(currentTraces.slice(0, 100)));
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
    if (!localStorage.getItem(timingKey)) {
      localStorage.setItem(timingKey, "0");
    }

    const interval = setInterval(() => {
      if (document.hidden) return; // Ne compte que si l'onglet est au premier plan
      
      const currentSeconds = Number(localStorage.getItem(timingKey) || "0") + 10;
      localStorage.setItem(timingKey, currentSeconds.toString());
      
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
            detail: `🛡️ CYBER-VIGILE : Tentative d'injection bloquée ou suspectée dans "${fieldId}"` 
          }));
        }).catch(err => console.error("Error logging security threat:", err));
      }
      
      // Stockage de la saisie en cours d'écriture
      try {
        const traceKey = "excellence_typing_draft";
        const valTruncated = val.length > 120 ? val.substring(0, 120) + "..." : val;
        localStorage.setItem(traceKey, JSON.stringify({
          userId: user.id,
          userName: user.name,
          userEmail: (user as any).email || "unknown",
          field: fieldId,
          text: valTruncated,
          length: val.length,
          timestamp: new Date().toISOString()
        }));
        window.dispatchEvent(new CustomEvent("typing-updated"));
      } catch (err) {}
    };
    
    document.addEventListener("input", handleInput);
    return () => document.removeEventListener("input", handleInput);
  }, [user?.id]);

  useEffect(() => {
    const checkMobile = () => {
      const ua = navigator.userAgent || navigator.vendor || (window as any).opera;
      const isMobileUA = /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i?.test(ua);
      const isNarrowMobile = window.innerWidth < 1024;
      setIsMobileDevice(isMobileUA || isNarrowMobile);
      
      const bannerDismissed = localStorage.getItem("dismissMobileBanner") === "true";
      if ((isMobileUA || isNarrowMobile) && !bannerDismissed && !localStorage.getItem("forceDesktop")) {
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
                const isAlreadyOnboarded = localStorage.getItem('onboarded_' + firebaseUser.uid) === 'true';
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
                    role: (account.role === 'SUPER_ADMIN' || account.role === 'ADMIN') ? 'ADMIN_HSE' : 'INSPECTEUR',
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

      // Update pending accounts for admin if logged in
      const profile = db.getCurrentUser();
      const userRole = (profile as any)?.actualRole;
      if (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN') {
        const localAccounts = db.getAccountsLocal();
        const pending = localAccounts.filter((acc: any) => acc.active === false);
        setPendingAccounts(pending);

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
      alert("Mode hors-ligne : Synchronisation impossible.");
      return;
    }
    setIsSyncing(true);
    await db.syncAll();
    setUnsynced(db.getUnsyncedCount());
    setIsSyncing(false);
    triggerSuccess("Synchronisation des données HSE terminée avec succès !");
  };

  const isUserAdmin = !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));
  const isSuperAdmin = !!(user && ((user as any).actualRole === "SUPER_ADMIN" || (user.role as string) === "SUPER_ADMIN" || (user as any).email === "yahyaouzrirou@gmail.com" || user.name === "Ouzrirou Yahya"));

  // Real-time listener for pending_requests
  useEffect(() => {
    if (!isUserAdmin) {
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
  }, [isUserAdmin]);

  // Real-time listener for messages_officiels
  useEffect(() => {
    if (!fbUser || !user) {
      setMessagesOfficiels([]);
      return;
    }

    const unsubscribe = db.onMessagesChange(() => {
      const currentSite = user.site || 'SMI';
      const isUserAdmin = !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));
      const userSiteArg = isUserAdmin ? 'TOUS' : currentSite;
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

  const pendingDeletions = auditsParent.filter((a) => a.deleteRequested);
  const pendingDeletionsCount = pendingDeletions.length;
  const unreadMessagesCount = messagesOfficiels.filter(m => !m.lu.includes(user?.id || '')).length;
  const totalPendingNotifications = pendingDeletionsCount + (isUserAdmin ? pendingRequests.length : 0) + unreadMessagesCount;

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
            localStorage.setItem('onboarded_' + fbUser.uid, 'true');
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
      {/* Sidebar - Desktop */}
      <aside
        className={`fixed top-0 left-0 h-full border-r flex flex-col z-50 transition-all duration-300 backdrop-blur-md ${
          sidebarOpen ? "w-64 translate-x-0" : "w-20 -translate-x-full lg:translate-x-0"
        } ${
          teslaMode
            ? "bg-zinc-950/20 border-zinc-900/40 text-slate-200"
            : "bg-white/20 border-slate-200/30 text-slate-800"
        }`}
      >
        <div
          className={`p-4 flex items-center gap-1.5 relative overflow-hidden transition-all duration-300 ${
            sidebarOpen ? "pr-12" : "justify-center pr-0"
          }`}
          style={{
            background:
              "linear-gradient(135deg, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.98) 60%, rgba(255, 255, 255, 0.4) 85%, rgba(255, 255, 255, 0) 100%)",
          }}
        >
          <div
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? "Masquer le menu" : "Afficher le menu"}
            className={`shrink-0 flex items-center justify-center overflow-hidden rounded-2xl transition-all cursor-pointer hover:opacity-85 active:scale-95 ${
              sidebarOpen ? "w-20 h-20" : "w-12 h-12"
            }`}
          >
            <img
              src={excellenceLogo}
              alt="Excellence Logo"
              className="w-32 h-32 max-w-none object-contain logo-cinematic transition-all"
              style={{ transform: sidebarOpen ? "scale(1.5)" : "scale(1.1)" }}
            />
          </div>
          {sidebarOpen && (
            <div className="flex-1 flex flex-col justify-center min-w-0 pr-2 animate-fadeIn">
              <h1 className="text-[14px] font-black tracking-tighter uppercase leading-none title-shining-pulse whitespace-nowrap overflow-visible">
                <span className="text-[#e22d30]">EXCELLENCE</span>
              </h1>
              <p className="text-[6px] text-slate-700 font-bold uppercase tracking-[0.1em] mt-1 truncate">
                SÉCURITÉ & PERFORMANCE HSE
              </p>
            </div>
          )}

          {sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(false)}
              title="Masquer le menu"
              className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-xl transition-all active:scale-95 z-10 cursor-pointer flex items-center justify-center ${
                teslaMode
                  ? "bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 hover:text-white"
                  : "bg-slate-100 hover:bg-slate-250 text-slate-700 hover:text-slate-900 shadow-sm"
              }`}
            >
              <PanelLeftClose className="w-4.5 h-4.5" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar group">
          {sidebarOpen ? (
            <p className="sidebar-category">PILOTAGE & STRATÉGIE</p>
          ) : (
            <div className="mx-4 my-2 border-t border-white/10" />
          )}
          <SidebarNavItem
            active={activeTab === "home"}
            icon={<Home />}
            label="Espace HSE"
            onClick={() => setActiveTab("home")}
            iconColor="text-blue-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "audit"}
            icon={<ShieldCheck />}
            label="Visites de terrain"
            onClick={() => setActiveTab("audit")}
            iconColor="text-blue-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "monthly-reports"}
            icon={<FileText />}
            label="Présentations"
            onClick={() => setActiveTab("monthly-reports")}
            iconColor="text-blue-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />

          {sidebarOpen ? (
            <p className="sidebar-category">OPÉRATIONS TERRAIN</p>
          ) : (
            <div className="mx-4 my-2 border-t border-white/10" />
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
            onClick={() => setActiveTab("field-hub")}
            iconColor="text-red-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "meeting"}
            icon={<BookOpen />}
            label="Dialogues de sécurité"
            onClick={() => setActiveTab("meeting")}
            iconColor="text-emerald-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />

          {sidebarOpen ? (
            <p className="sidebar-category">ACADEMY & CULTURE</p>
          ) : (
            <div className="mx-4 my-2 border-t border-white/10" />
          )}
          <SidebarNavItem
            active={activeTab === "safety-culture"}
            icon={<Zap />}
            label="Culture & Formations"
            onClick={() => setActiveTab("safety-culture")}
            iconColor="text-emerald-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "score-securite"}
            icon={<Trophy />}
            label="Score Sécurité"
            onClick={() => setActiveTab("score-securite")}
            iconColor="text-emerald-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "workforce"}
            icon={<Users />}
            label="Gestion Effectifs"
            onClick={() => setActiveTab("workforce")}
            iconColor="text-emerald-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />

          {sidebarOpen ? (
            <p className="sidebar-category">INTELLIGENCE EXPERTE</p>
          ) : (
            <div className="mx-4 my-2 border-t border-white/10" />
          )}
          <SidebarNavItem
            active={activeTab === "laws"}
            icon={<BookOpen />}
            label="Référentiel Légal"
            onClick={() => setActiveTab("laws")}
            iconColor="text-amber-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "iso"}
            icon={<Award />}
            label="Certification ISO"
            onClick={() => setActiveTab("iso")}
            iconColor="text-[#D4AF37]"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          {isSuperAdmin && (
            <SidebarNavItem
              active={activeTab === "settings"}
              icon={<Settings />}
              label="Paramètres"
              onClick={() => setActiveTab("settings")}
              iconColor="text-amber-500"
              teslaMode={teslaMode}
              sidebarOpen={sidebarOpen}
            />
          )}
        </nav>

        <div
          className={`${sidebarOpen ? "p-6" : "p-3"} border-t ${
            teslaMode ? "border-zinc-900/45 bg-transparent" : "border-slate-200/30"
          }`}
        >
          <div
            className={`flex items-center gap-3 ${
              sidebarOpen ? "p-3 rounded-2xl" : "p-1.5 rounded-xl justify-center"
            } ${
              teslaMode
                ? "bg-zinc-900/40 border border-zinc-800/40"
                : "bg-slate-100/40 border border-slate-200/50"
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-hydro text-white flex items-center justify-center font-black text-[10px] shrink-0">
              {user.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            {sidebarOpen && (
              <div className="flex-1 overflow-hidden animate-fadeIn">
                <p
                  className={`text-[10px] font-black truncate relative z-10 ${
                    teslaMode ? "text-white" : "text-slate-800"
                  }`}
                >
                  {user.name}
                </p>
                <p className="text-[8px] text-slate-400 font-bold uppercase truncate">
                  {user.role}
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
                className={`p-1.5 rounded-lg border transition-all cursor-pointer hover:scale-105 active:scale-95 shrink-0 ${
                  teslaMode
                    ? "bg-red-950/20 border-red-900/30 text-red-400 hover:bg-red-900/40"
                    : "bg-red-50 border-red-100 text-[#e22d30] hover:bg-red-100"
                }`}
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
              className={`mt-2 p-1.5 w-full rounded-lg border transition-all cursor-pointer hover:scale-105 active:scale-95 flex items-center justify-center ${
                teslaMode
                  ? "bg-red-950/20 border-red-900/35 text-red-400 hover:bg-red-900/45"
                  : "bg-red-50 border-red-100 text-[#e22d30] hover:bg-red-100"
              }`}
              title="Se déconnecter"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? "lg:pl-64" : "lg:pl-20 pl-0"}`}
      >
        <header
          className={`dashboard-header h-24 backdrop-blur-md border-b flex items-center justify-between px-8 sticky top-0 z-40 transition-all duration-500 ${
            teslaMode
              ? "bg-zinc-950/20 border-zinc-900/30 text-white"
              : "bg-white/20 border-slate-200/30 text-slate-900"
          }`}
        >
          <div className="flex items-center gap-6">
            {!sidebarOpen ? (
              <button
                onClick={() => setSidebarOpen(true)}
                title="Afficher le menu"
                className={`p-3 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-md active:scale-95 border cursor-pointer ${
                  teslaMode
                    ? "bg-zinc-900 border-zinc-800 text-white hover:bg-zinc-800"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
                }`}
              >
                <PanelLeftOpen className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-3 bg-slate-900 text-white rounded-2xl lg:hidden shadow-lg shadow-slate-200"
                title="Masquer le menu"
              >
                <Activity className="w-5 h-5" />
              </button>
            )}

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
                Chantier Actif : <span className="text-hydro font-black">{user?.site || "SMI"}</span>
              </div>
            )}

            <h2
              className={`text-sm font-black uppercase tracking-tighter italic border-l pl-6 ml-2 hidden xl:block transition-all duration-500 ${
                teslaMode
                  ? "text-white border-zinc-800"
                  : "text-slate-900 border-slate-100"
              }`}
            >
              {activeTab === "home" && "ESPACE HSE - PILOTAGE DE DIRECTION"}
              {activeTab === "monthly-reports" && "Présentations"}
              {activeTab === "meeting" && "Dialogues de sécurité"}
              {activeTab === "audit" && "HSE Audits"}
              {(activeTab === "field-hub" ||
                ["anomaly", "event", "capa", "vgp", "warnings"].includes(
                  activeTab,
                )) &&
                "Registre Terrain"}
              {activeTab === "workforce" && "Effectifs"}
              {activeTab === "settings" && "Paramètres"}
              {activeTab === "laws" && "Référentiel Légal"}
              {activeTab === "safety-culture" && "Safety Academy"}
              {activeTab === "iso" && "Certification ISO 45001 • 14001 • 9001"}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Night Mode Switcher */}
            <button
              id="night-mode-toggle"
              onClick={() => {
                const newVal = !teslaMode;
                setTeslaMode(newVal);
                localStorage.setItem("teslaMode", String(newVal));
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
                  localStorage.setItem("forceDesktop", String(newVal));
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
              onClick={() => isSuperAdmin && setActiveTab("settings")}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-white font-black text-sm shadow-xl cursor-pointer hover:scale-105 active:scale-95 transition-all italic border border-white/10"
            >
              {user.name.charAt(0)}
            </div>
          </div>
        </header>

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
                      localStorage.setItem("forceDesktop", "true");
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
                      localStorage.setItem("dismissMobileBanner", "true");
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

          {/* Quick Action FAB */}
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
            {activeTab === "settings" && isSuperAdmin && (
              <SettingsModule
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
            {activeTab === "iso" && <CertificationIsoModule onNavigate={(tab) => setActiveTab(tab)} />}

          </AnimatePresence>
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
                      {user.role === "ADMIN_HSE"
                        ? "Yahya Ouzrirou - Directeur HSE (Admin)"
                        : `${user.name} - ${user.role}`}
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

                {user.role !== "ADMIN_HSE" ? (
                  <div className="text-center py-10 space-y-4 border border-dashed rounded-[2rem] p-6 border-slate-200">
                    <ShieldCheck className="w-16 h-16 text-emerald-500 mx-auto" />
                    <div>
                      <h4 className="text-base font-black uppercase text-slate-800">
                        Validation Requise
                      </h4>
                      <p className="text-[12px] text-slate-500 mt-2 max-w-md mx-auto">
                        Seul le Directeur HSE (**Yahya Ouzrirou**) a les accès
                        requis pour exécuter la suppression définitive des
                        fiches de visite de terrain.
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
                    {/* Block 1: Demandes de création de compte en attente */}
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
                                    {account.role || 'HSE_AGENT'}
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
                                    if (confirm(`Êtes-vous sûr de vouloir refuser et supprimer le compte de ${account.name} ?`)) {
                                      await db.rejectUser(account.uid);
                                      triggerSuccess(`Demande de ${account.name} rejetée.`);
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
                                    await db.approveUser(account.uid);
                                    triggerSuccess(`Compte approuvé — ${account.name} a été activé sur ${account.site}`);
                                    db.logAuditEvent("APPROBATION_COMPTE", `${account.name} (${account.uid}) activé pour site ${account.site}`);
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
                                  SMI Visite - Chantier {audit.chantier || "N/A"}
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
                                    if (
                                      confirm(
                                        "Voulez-vous rejeter et conserver cette visite de terrain ?",
                                      )
                                    ) {
                                      await db.updateAudit(audit.id, {
                                        deleteRequested: false,
                                      });
                                      triggerSuccess(
                                        "Demande de suppression rejetée.",
                                      );
                                    }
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
                                    if (
                                      confirm(
                                        "Voulez-vous valider la suppression ? Cette visite sera envoyée vers la Corbeille HSE.",
                                      )
                                    ) {
                                      await db.deleteAudit(audit.id, user.name);
                                      triggerSuccess(
                                        "Visite déplacée vers la Corbeille HSE.",
                                      );
                                    }
                                  }}
                                  className="px-4 py-2 text-[9px] font-black uppercase tracking-wider rounded-xl bg-red-600 hover:bg-red-700 text-white transition-all cursor-pointer animate-pulse"
                                >
                                  Valider
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
                  <span className="font-extrabold text-sm tracking-widest text-slate-900 uppercase">EXCELLENCE HSE</span>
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
  teslaMode = false,
  sidebarOpen = true,
}: {
  active: boolean;
  icon: any;
  label: string;
  onClick: () => void;
  iconColor?: string;
  teslaMode?: boolean;
  sidebarOpen?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      title={!sidebarOpen ? label : undefined}
      className={`sidebar-item transition-all duration-200 ${
        active
          ? teslaMode
            ? "bg-zinc-900 border-[#e82127] text-white shadow-[inset_0_0_12px_rgba(232,33,39,0.1)]"
            : "sidebar-item-active"
          : teslaMode
            ? "hover:bg-zinc-900/60 text-white/60 hover:text-white border-transparent"
            : "hover:bg-white/10 text-white/80 hover:text-white border-transparent"
      } ${!sidebarOpen ? "justify-center px-0 border-l-0" : ""}`}
    >
      <div
        className={`shrink-0 p-2.5 rounded-xl transition-all duration-200 ${
          active
            ? teslaMode
              ? "bg-[#e82127]/10"
              : "bg-white/30"
            : teslaMode
              ? "bg-zinc-900/40 hover:scale-110"
              : "bg-white/10 hover:scale-110"
        }`}
      >
        {cloneElement(icon as React.ReactElement, {
          className: `w-4.5 h-4.5 transition-transform duration-200 ${
            active
              ? teslaMode
                ? "text-[#e82127]"
                : "text-white"
              : teslaMode
                ? "text-zinc-500"
                : "text-white/60 group-hover:text-white"
          }`,
        })}
      </div>
      {sidebarOpen && <span className="truncate transition-all duration-300 animate-fadeIn">{label}</span>}
    </div>
  );
}

function CAPAModule() {
  const [actions, setActions] = useState(db.getPlanActions());
  const [filter, setFilter] = useState<"TOUS" | "A FAIRE" | "EN COURS" | "TERMINE">("TOUS");
  
  const user = db.getCurrentUser();
  const isUserAdmin = !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));
  const defaultSite = isUserAdmin ? "TOUS" : (user?.site || "SMI");

  const [siteFilter, setSiteFilter] = useState<string>(defaultSite);
  const [sourceFilter, setSourceFilter] = useState<string>("TOUS");
  const [searchQuery, setSearchQuery] = useState("");

  // States for requested improvements
  // 1. Manual Creation State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newDesc, setNewDesc] = useState("");
  const [newResp, setNewResp] = useState("");
  const [newDelai, setNewDelai] = useState("");
  const [newSite, setNewSite] = useState<Site>((user?.site && user.site !== "TOUS" ? user.site : "SMI") as Site);

  // 2. Proof of Closure State
  const [showClosureModal, setShowClosureModal] = useState(false);
  const [closingActionId, setClosingActionId] = useState<string | null>(null);
  const [closureComment, setClosureComment] = useState("");
  const [closureError, setClosureError] = useState("");

  // General Notification System
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    type: "success" | "warning" | "error";
  }>({ show: false, message: "", type: "success" });

  const refresh = () => setActions(db.getPlanActions());

  // Auto close notification after 6s
  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(() => {
        setNotification(prev => ({ ...prev, show: false }));
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [notification.show]);

  const todayStr = new Date().toISOString().slice(0, 10);

  const getDaysDifference = (today: string, delai: string) => {
    if (!delai) return 0;
    const t = new Date(today);
    const d = new Date(delai);
    t.setHours(0, 0, 0, 0);
    d.setHours(0, 0, 0, 0);
    const diffTime = t.getTime() - d.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  // 3. Status rotation click wrapper with backward blocking
  const handleStatusChangeClick = (a: PlanAction) => {
    if (a.statut === "TERMINE") {
      // Trying to move backward from Closed -> Admin check
      if (user.role !== "ADMIN_HSE") {
        setNotification({
          show: true,
          message: "🔒 Action Clôturée : Seul un Administrateur HSE (ADMIN) possède les permissions requises pour annuler la clôture d'une action.",
          type: "error"
        });
        return;
      }
      // ADMIN is allowed to reopen
      db.updatePlanAction(a.id, {
        statut: "A FAIRE",
        commentaireCloture: "",
        cloturePar: "",
        clotureDate: ""
      });
      setNotification({
        show: true,
        message: "L'administrateur a réouvert l'action avec succès.",
        type: "success"
      });
      refresh();
    } else if (a.statut === "A FAIRE") {
      db.updatePlanAction(a.id, { statut: "EN COURS" });
      refresh();
    } else if (a.statut === "EN COURS") {
      // Must prompt for closure proof written comment
      setClosingActionId(a.id);
      setClosureComment("");
      setClosureError("");
      setShowClosureModal(true);
    }
  };

  // 1. Manual Creation Handler
  const handleCreateCAPA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim()) {
      setNotification({ show: true, message: "La description de l'action est obligatoire.", type: "error" });
      return;
    }
    if (!newResp.trim()) {
      setNotification({ show: true, message: "Le responsable désigné est obligatoire.", type: "error" });
      return;
    }
    if (!newDelai) {
      setNotification({ show: true, message: "L'échéance de délai est obligatoire.", type: "error" });
      return;
    }

    const newAction: PlanAction = {
      id: crypto.randomUUID(),
      description: newDesc.trim(),
      responsable: newResp.trim(),
      delai: newDelai,
      statut: "A FAIRE",
      originId: crypto.randomUUID(),
      originType: "MANUEL",
      site: newSite,
      commentaireCloture: "",
      cloturePar: "",
      clotureDate: "",
      createdAt: todayStr
    };

    await db.addPlanAction(newAction);
    setNewDesc("");
    setNewResp("");
    setNewDelai("");
    setShowCreateModal(false);
    setNotification({
      show: true,
      message: "Action corrective (CAPA) manuelle créée avec succès dans le registre centralisé !",
      type: "success"
    });
    refresh();
  };

  // 2. Closure Written Comment Submit Handler
  const handleClosureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!closureComment.trim() || closureComment.trim().length < 5) {
      setClosureError("Une preuve de clôture avec un commentaire écrit d'au moins 5 caractères est obligatoire pour fermer l'action.");
      return;
    }

    if (closingActionId) {
      await db.updatePlanAction(closingActionId, {
        statut: "TERMINE",
        commentaireCloture: closureComment.trim(),
        cloturePar: user.name,
        clotureDate: todayStr
      });

      setNotification({
        show: true,
        message: "Action validée et clôturée avec succès avec preuve écrite !",
        type: "success"
      });

      setShowClosureModal(false);
      setClosingActionId(null);
      setClosureComment("");
      refresh();
    }
  };

  // 5. CSV Export Utility
  const handleExportCSV = () => {
    const headers = [
      "ID",
      "Source d'Origine",
      "Site",
      "Qualité / Description Action",
      "Responsable Désigné",
      "Echéance Fixée",
      "Statut Actuel",
      "Preuve écrite Clôture",
      "Clôturé Par (Validateur)",
      "Date Clôture"
    ];

    const rows = filtered.map(a => [
      a.id,
      a.originType === "MANUEL" ? "CONSIGNATION DIRECTE" : a.originType,
      a.site,
      `"${a.description.replace(/"/g, '""')}"`,
      `"${a.responsable.replace(/"/g, '""')}"`,
      a.delai || "N/C",
      a.statut,
      a.commentaireCloture ? `"${a.commentaireCloture.replace(/"/g, '""')}"` : "N/A",
      a.cloturePar || "N/A",
      a.clotureDate || "N/A"
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF"
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `EXPORT_PLAN_ACTIONS_CAPA_EXCELLENCE_${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setNotification({
      show: true,
      message: "Exportation du registre CAPA au format Excel/CSV complétée.",
      type: "success"
    });
  };

  // Stats on total actions database
  const total = actions.length;
  const termine = actions.filter((a) => a.statut === "TERMINE").length;
  const enCours = actions.filter((a) => a.statut === "EN COURS").length;
  const aFaire = actions.filter((a) => a.statut === "A FAIRE").length;
  const overdue = actions.filter(
    (a) => a.statut !== "TERMINE" && a.delai && a.delai < todayStr
  ).length;
  
  // 4. Escalated delays > 7 days
  const escalatedActions = actions.filter(
    (a) => a.statut !== "TERMINE" && a.delai && getDaysDifference(todayStr, a.delai) > 7
  );
  const escalatedCount = escalatedActions.length;

  const rate = total > 0 ? Math.round((termine / total) * 100) : 100;

  // Filter actions safely
  const filtered = actions.filter((a) => {
    const matchStatus = filter === "TOUS" || a.statut === filter;
    const matchSite = siteFilter === "TOUS" || a.site === siteFilter;
    const matchSource =
      sourceFilter === "TOUS" ||
      (sourceFilter === "INCIDENT" && a.originType === "INCIDENT") ||
      (sourceFilter === "ANOMALIE" && a.originType === "ANOMALIE") ||
      (sourceFilter === "AVERTISSEMENT" && a.originType === "AVERTISSEMENT") ||
      (sourceFilter === "MANUEL" && a.originType === "MANUEL");

    const matchSearch =
      searchQuery === "" ||
      a.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.responsable.toLowerCase().includes(searchQuery.toLowerCase());

    return matchStatus && matchSite && matchSource && matchSearch;
  });

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      {/* Dynamic Popups/Notifications Banner */}
      <AnimatePresence>
        {notification.show && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 p-4 rounded-2xl shadow-xl border flex items-center gap-3 max-w-sm md:max-w-md ${
              notification.type === "error"
                ? "bg-rose-50 border-rose-200 text-rose-800"
                : notification.type === "warning"
                  ? "bg-amber-50 border-amber-200 text-amber-800"
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
            }`}
          >
            {notification.type === "error" ? (
              <ShieldAlert className="w-5 h-5 shrink-0" />
            ) : notification.type === "warning" ? (
              <AlertTriangle className="w-5 h-5 shrink-0" />
            ) : (
              <CheckCircle className="w-5 h-5 shrink-0" />
            )}
            <p className="text-xs font-black uppercase tracking-tight leading-relaxed">
              {notification.message}
            </p>
            <button
              onClick={() => setNotification(p => ({ ...p, show: false }))}
              className="text-[10px] font-black uppercase hover:opacity-75 shrink-0 ml-auto pl-2"
            >
              Fermer
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
            Plan d'Actions CAPA
          </h2>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
            Corrective and Preventive Actions Portal • Niveau d'accès : {user.role} ({user.name})
          </p>
        </div>

        {/* Action Buttons: Manual Creation & CSV Export */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => {
              setNewDesc("");
              setNewResp("");
              setNewDelai("");
              setShowCreateModal(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] uppercase tracking-widest px-4 py-3 rounded-2xl shadow-md transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Consigner action CAPA
          </button>

          <button
            onClick={handleExportCSV}
            className="bg-slate-900 hover:bg-slate-800 text-white font-black text-[10px] uppercase tracking-widest px-4 py-3 rounded-2xl shadow-md transition-all flex items-center gap-1.5 border border-slate-800"
          >
            <FileDown className="w-4 h-4" /> Exporter CSV
          </button>
        </div>
      </div>

      {/* 4. Escalade Retard +7J (Notification visible à l'ADMIN) */}
      {user.role === "ADMIN_HSE" && escalatedCount > 0 && (
        <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white p-5 rounded-[2rem] border border-red-500/30 shadow-lg relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 animate-pulse">
          <div className="space-y-1 relative z-10">
            <span className="text-[8px] font-black uppercase tracking-[0.2em] bg-white/20 text-white px-2.5 py-1 rounded-full border border-white/10">
              🚨 Escalade Retard Critique (+7 Jours) des Actions Terrain
            </span>
            <h3 className="text-sm font-black uppercase tracking-tight pt-1">
              Rapport d'infraction : {escalatedCount} action(s) CAPA en surcharge de délai dépassée depuis plus d'une semaine !
            </h3>
            <p className="text-[10px] text-red-100 font-bold max-w-2xl leading-normal">
              Les actions ci-dessous requièrent une intervention managériale immédiate avec les chefs de chantier concernés pour rétablir la conformité et supprimer tout risque résiduel.
            </p>
          </div>
          <div className="font-extrabold font-mono text-3xl md:text-5xl tracking-tighter shrink-0 bg-black/20 px-5 py-2.5 rounded-2xl">
            +{escalatedCount} Action(s)
          </div>
        </div>
      )}

      {/* Guide de Traçabilité des actions */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-hydro/10 rounded-xl">
            <BookOpen className="text-hydro w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">
            Traçabilité & Origine des Actions
          </h3>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed">
          Le plan d'actions centralisé (CAPA) d'Excellence extrait automatiquement ses données en temps réel depuis les différents modules HSE du Registre Terrain :
        </p>
         <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
          <div className="p-4 bg-red-50/50 rounded-2xl border border-red-100/50">
            <span className="text-[8px] font-black uppercase text-red-600 tracking-widest block mb-1">🚨 Flash Accidents</span>
            <p className="text-[10px] text-gray-600 leading-normal">Actions consignées immédiatement après un dysfonctionnement matériel ou incident humain.</p>
          </div>
          <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
            <span className="text-[8px] font-black uppercase text-blue-600 tracking-widest block mb-1">🔍 Anomalies Mine</span>
            <p className="text-[10px] text-gray-600 leading-normal">Chasses aux anomalies et observations directes à éliminer avant répercussion sécuritaire.</p>
          </div>
          <div className="p-4 bg-orange-50/50 rounded-2xl border border-orange-100/50">
            <span className="text-[8px] font-black uppercase text-orange-600 tracking-widest block mb-1">⚠️ Rappels à l'ordre</span>
            <p className="text-[10px] text-gray-600 leading-normal">Suivi disciplinaire et avertissements suite à des comportements à risques constatés.</p>
          </div>
          <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50">
            <span className="text-[8px] font-black uppercase text-emerald-600 tracking-widest block mb-1">🛠️ Consignations Directes</span>
            <p className="text-[10px] text-gray-600 leading-normal">Améliorations directes et CAPA manuelles prescrites par l'encadrement supérieur.</p>
          </div>
        </div>
      </div>

      {/* Tableau de bord - Indicateurs Clés de Performance */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Total Actions</span>
          <div className="flex items-baseline gap-2 pt-2">
            <span className="text-2xl font-black text-slate-900 leading-none">{total}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] font-black text-orange-600 uppercase tracking-widest">A Faire</span>
          <div className="flex items-baseline gap-2 pt-2">
            <span className="text-2xl font-black text-orange-600 leading-none">{aFaire}</span>
            <span className="text-[10px] font-semibold text-gray-400">({total > 0 ? Math.round((aFaire / total) * 100) : 0}%)</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest">En cours</span>
          <div className="flex items-baseline gap-2 pt-2">
            <span className="text-2xl font-black text-amber-600 leading-none">{enCours}</span>
            <span className="text-[10px] font-semibold text-gray-400">({total > 0 ? Math.round((enCours / total) * 100) : 0}%)</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Résolues</span>
          <div className="flex items-baseline gap-2 pt-2">
            <span className="text-2xl font-black text-emerald-600 leading-none">{termine}</span>
            <span className="text-[10px] font-semibold text-gray-400">({rate}%)</span>
          </div>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <span className="text-[9px] font-black text-rose-600 uppercase tracking-widest">En Retard</span>
          <div className="flex items-baseline gap-1 pt-2">
            <span className="text-2xl font-black text-rose-600 leading-none">{overdue}</span>
            {overdue > 0 && (
              <span className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping inline-block" />
            )}
          </div>
        </div>
      </div>

      {/* Barre de Progression de Résolution Globale */}
      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-2">
        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider">
          <span className="text-slate-500 flex items-center gap-1.5">Taux de Résolution CAPA</span>
          <span className="text-emerald-500 font-black">{rate}%</span>
        </div>
        <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${rate}%` }}
            transition={{ duration: 1 }}
            className="h-full bg-emerald-500 rounded-full"
          />
        </div>
      </div>

      {/* Section des Filtres Multi-critères */}
      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        {/* Barre de Recherche */}
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input
            type="text"
            placeholder="RECHERCHER UNE ACTION OU RESPONSABLE..."
            className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-4 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Filtres par Onglet Statut */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <span className="text-[8px] font-black uppercase tracking-wider text-gray-400 shrink-0">Statut:</span>
          {["TOUS", "A FAIRE", "EN COURS", "TERMINE"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shrink-0 ${filter === f ? "bg-slate-900 text-white shadow" : "bg-slate-50 text-slate-400 hover:bg-slate-100"}`}
            >
              {f === "TERMINE" ? "TERMINE / RESOLU" : f}
            </button>
          ))}
        </div>

        {/* Filtres de Niveau Site & Source */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {/* Site */}
          <div className="space-y-1">
            <label className="text-[8px] font-black uppercase text-gray-400 block ml-1">Filtrer par Site</label>
            <select
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-bold text-gray-700 disabled:opacity-75 disabled:bg-slate-100"
              disabled={!isUserAdmin}
            >
              {!isUserAdmin ? (
                <option value={user?.site || "SMI"}>{user?.site || "SMI"}</option>
              ) : (
                <>
                  <option value="TOUS">-- TOUS LES SITES --</option>
                  {SITES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>

          {/* Source */}
          <div className="space-y-1">
            <label className="text-[8px] font-black uppercase text-gray-400 block ml-1">Filtrer par Origine / Source</label>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-bold text-gray-700"
            >
              <option value="TOUS">-- TOUTES LES SOURCES --</option>
              <option value="INCIDENT">INCIDENTS & FLASH ACCIDENTS</option>
              <option value="ANOMALIE">ANOMALIES CONSTATÉES</option>
              <option value="AVERTISSEMENT">RAPPELS À L'ORDRE</option>
              <option value="MANUEL">CONSIGNATIONS MANUELLES DIRECTES</option>
            </select>
          </div>
        </div>
      </div>

      {/* Liste des Actions */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2.5rem] border border-gray-100 border-dashed">
            <ClipboardCheck className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              Aucune action ne correspond à ces critères
            </p>
          </div>
        ) : (
          filtered.map((a) => {
            const isExceeded = a.statut !== "TERMINE" && a.delai && a.delai < todayStr;
            const delayDays = a.delai ? getDaysDifference(todayStr, a.delai) : 0;
            const isEscalated = a.statut !== "TERMINE" && delayDays > 7;

            return (
              <motion.div
                key={a.id}
                layout
                className={`bg-white p-6 rounded-[2.5rem] shadow-sm border relative overflow-hidden group transition-all duration-300 ${
                  isEscalated 
                    ? "border-red-400 bg-red-50/10 shadow-red-200/50 ring-2 ring-red-500/20" 
                    : isExceeded 
                      ? "border-rose-200 bg-rose-50/10 shadow-rose-100/50" 
                      : "border-gray-100"
                }`}
              >
                {/* Filigrane d'Avertissement si En Retard / Escaladé */}
                {(isExceeded || isEscalated) && (
                  <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                    <AlertTriangle className="w-24 h-24 text-rose-600 animate-pulse" />
                  </div>
                )}

                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ${
                          a.originType === "INCIDENT"
                            ? "bg-red-50 text-red-600 border border-red-100"
                            : a.originType === "ANOMALIE"
                              ? "bg-blue-50 text-blue-600 border border-blue-100"
                              : a.originType === "AVERTISSEMENT"
                                ? "bg-orange-50 text-orange-600 border border-orange-100"
                                : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                        }`}
                      >
                        {a.originType === "INCIDENT" ? "FLASH ACCIDENT" : a.originType === "MANUEL" ? "CONSIGNATION DIRECTE" : a.originType} • {a.site}
                      </span>

                      {/* Overdue/Escalation Badges */}
                      {isEscalated ? (
                        <span className="text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest bg-red-600 text-white animate-pulse flex items-center gap-1 shrink-0">
                          ⚙️ ESCALADE RETARD CRITIQUE (+{delayDays} jours)
                        </span>
                      ) : isExceeded ? (
                        <span className="text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest bg-amber-500 text-white animate-pulse flex items-center gap-1 shrink-0">
                          ⚠️ EN Retard ({delayDays} jours)
                        </span>
                      ) : null}
                    </div>

                    <h4 className="text-sm font-black text-gray-800 leading-tight pt-1">
                      {a.description}
                    </h4>
                  </div>

                  {/* 3. Bouton de Changement Rapide d'État with protection */}
                  <button
                    onClick={() => handleStatusChangeClick(a)}
                    className={`p-3 rounded-xl transition-all shadow-sm flex items-center justify-center ${
                      a.statut === "TERMINE"
                        ? "bg-emerald-500 text-white hover:bg-emerald-600"
                        : a.statut === "EN COURS"
                          ? "bg-amber-500 text-white animate-pulse hover:bg-amber-600"
                          : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                    }`}
                    title={
                      a.statut === "TERMINE"
                        ? "Action Clôturée (Verrouillée. Double-clic par Admin requis pour réouvrir)"
                        : "Cliquer pour incrémenter l'état"
                    }
                  >
                    {a.statut === "TERMINE" ? (
                      <div className="flex items-center gap-1">
                        {user.role !== "ADMIN_HSE" && <Lock className="w-3 h-3 text-emerald-100 shrink-0" />}
                        <CheckCircle className="w-5 h-5 shrink-0" />
                      </div>
                    ) : a.statut === "EN COURS" ? (
                      <Activity className="w-5 h-5 shrink-0" />
                    ) : (
                      <Clock className="w-5 h-5 shrink-0" />
                    )}
                  </button>
                </div>

                {/* Show Proof of closure details if terminee */}
                {a.statut === "TERMINE" && a.commentaireCloture && (
                  <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl my-3 text-emerald-800 space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5 leading-none">
                      ✅ PREUVE DE CLÔTURE SÉCURISÉE (COMMENTAIRE OBLIGATOIRE ENREGISTRÉ)
                    </p>
                    <p className="text-xs italic font-medium">
                      "{a.commentaireCloture}"
                    </p>
                    <div className="text-[8px] font-black uppercase text-emerald-600/80 pt-1 leading-none">
                      Validateur : {a.cloturePar || "HSE Expert"} • Date de clôture : {a.clotureDate || a.delai}
                    </div>
                  </div>
                )}

                {/* Détails complémentaires */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-50 flex-wrap gap-3">
                  <div className="flex gap-6">
                    <div className="flex flex-col">
                      <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">
                        Responsable
                      </span>
                      <span className="text-[10px] font-bold text-gray-700">
                        {a.responsable}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">
                        Échéance fixée
                      </span>
                      <span className={`text-[10px] font-black ${isExceeded ? "text-rose-600 font-black" : "text-slate-700"}`}>
                        {a.delai || "Non planifiée"}
                      </span>
                    </div>
                  </div>

                  <div className="text-right flex items-center gap-2">
                    <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Source:</span>
                    <span
                      className={`text-[8px] font-black uppercase px-2.5 py-1 rounded-lg ${
                        a.statut === "TERMINE"
                          ? "text-emerald-500 bg-emerald-50/50 border border-emerald-100"
                          : a.statut === "EN COURS"
                            ? "text-amber-500 bg-amber-50/50 border border-amber-100"
                            : "text-gray-400 bg-gray-50 border border-gray-100"
                      }`}
                    >
                      {a.statut === "TERMINE" ? "Résolu / Terminé" : a.statut}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Modal 1: Mandatory Proof of Closure Written Comment */}
      {showClosureModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[2.5rem] border border-slate-100 max-w-lg w-full overflow-hidden shadow-2xl p-6 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-850 uppercase tracking-tight">
                    Preuve de Clôture Obligatoire
                  </h3>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                    Commentaire écrit exigé conforme aux normes HSE
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowClosureModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleClosureSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Saisir la preuve écrite des mesures correctives appliquées (Min. 5 caract.)
                </label>
                <textarea
                  required
                  placeholder="ex: Les roches instables ont été purgées et un ancrage d'appoint de 3m a été installé par l'équipe de soutènement..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold h-28 text-slate-800 placeholder:text-slate-350 focus:ring-1 focus:ring-emerald-500"
                  value={closureComment}
                  onChange={(e) => {
                    setClosureComment(e.target.value);
                    if (closureError) setClosureError("");
                  }}
                />
                {closureError && (
                  <p className="text-[9px] font-extrabold text-rose-650 ml-1 uppercase">
                    ❌ {closureError}
                  </p>
                )}
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-[10px] text-slate-500 space-y-1">
                <span className="font-extrabold text-slate-700 block uppercase tracking-wide">🔍 Signature numérique de l'action</span>
                En validant, l'action sera datée au <span className="font-bold text-slate-800 font-mono">{todayStr}</span> au nom de l'agent <span className="font-bold text-slate-800">{user.name}</span>.
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setShowClosureModal(false)}
                  className="px-5 py-3 rounded-xl border border-slate-200 text-xs font-black text-slate-500 hover:bg-slate-50 uppercase tracking-wider"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-emerald-600 text-white text-xs font-black hover:bg-emerald-500 hover:shadow-lg transition-all uppercase tracking-wider"
                >
                  Confirmer la Clôture ✅
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Modal 2: Manual Direct CAPA Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[2.5rem] border border-slate-100 max-w-lg w-full overflow-hidden shadow-2xl p-6 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <Plus className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-850 uppercase tracking-tight">
                    Consignation d'action CAPA Directe
                  </h3>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                    Création manuelle hors anomalies/incident
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateCAPA} className="space-y-4">
              {/* Site Selection */}
              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Site Excellence concerné
                </label>
                <select
                  value={newSite}
                  onChange={(e) => setNewSite(e.target.value as Site)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-700 disabled:opacity-75 disabled:bg-slate-100"
                  disabled={!isUserAdmin}
                >
                  {!isUserAdmin ? (
                    <option value={user?.site || "SMI"}>{user?.site || "SMI"}</option>
                  ) : (
                    SITES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))
                  )}
                </select>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Description de l'action corrective / préventive prescrite
                </label>
                <textarea
                  required
                  placeholder="ex: Installer des grilles de protection latérales sur la section perforatrice..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold h-20 text-slate-850 placeholder:text-slate-350 focus:ring-1 focus:ring-emerald-500"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                />
              </div>

              {/* Responsable & Echéance Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                    Responsable désigné
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Chef Électricien / Ouzri"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 placeholder:text-slate-350"
                    value={newResp}
                    onChange={(e) => setNewResp(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                    Date d'échéance (Délai de résolution)
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800"
                    value={newDelai}
                    onChange={(e) => setNewDelai(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-5 py-3 rounded-xl border border-slate-200 text-xs font-black text-slate-500 hover:bg-slate-50 uppercase tracking-wider"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-slate-900 text-white text-xs font-black hover:bg-slate-800 hover:shadow-lg transition-all uppercase tracking-wider"
                >
                  Ajouter au Registre 🛠️
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function AuditModule({
  user,
  setUser,
}: {
  user: UserProfile;
  setUser?: (u: UserProfile) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [selectedAudit, setSelectedAudit] = useState<Audit | null>(null);
  const [auditToEdit, setAuditToEdit] = useState<Audit | null>(null);
  const [audits, setAudits] = useState(db.getAudits());
  const [filterSite, setFilterSite] = useState<string>("TOUS");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [subTab, setSubTab] = useState<"active" | "trash">("active");
  const [confirmDeleteAudit, setConfirmDeleteAudit] = useState<Audit | null>(
    null,
  );
  const [confirmRestoreAudit, setConfirmRestoreAudit] = useState<Audit | null>(
    null,
  );
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    description?: string;
    type: "success" | "info" | "error";
  }>({ show: false, message: "", type: "success" });

  const [plannedDays, setPlannedDays] = useState<PlannedDay[]>(db.getPlannedDays());
  const [showCalendar, setShowCalendar] = useState<boolean>(true);
  const [isEditingSchedule, setIsEditingSchedule] = useState<boolean>(false);
  const [tempPlannedDays, setTempPlannedDays] = useState<PlannedDay[] | null>(null);

  const refresh = () => {
    setAudits(db.getAudits());
    setPlannedDays(db.getPlannedDays());
  };

  useEffect(() => {
    db.onChange(refresh);
  }, []);

  // Set timeout to close notification
  useEffect(() => {
    if (notification.show) {
      const t = setTimeout(() => {
        setNotification((prev) => ({ ...prev, show: false }));
      }, 7000);
      return () => clearTimeout(t);
    }
  }, [notification.show]);

  const executeDeleteAudit = async (a: Audit) => {
    const userRole = user.role;
    const userName = user.name;

    if (userRole === "ADMIN_HSE") {
      try {
        await db.deleteAudit(a.id, userName);
        setNotification({
          show: true,
          message: "Rapport supprimé avec succès (Transféré) !",
          description: `Le rapport du chantier "${a.chantier || "N/A"}" a été déplacé vers le Journal de suppressions (Corbeille HSE).`,
          type: "success",
        });
      } catch (error) {
        console.error(
          "Local recovery used for delete (Firebase out of sync):",
          error,
        );
        setNotification({
          show: true,
          message: "Suppression Archivée (Mode local)",
          description: `Le rapport du chantier "${a.chantier || "N/A"}" a été déplacé vers le Journal de suppressions localement.`,
          type: "info",
        });
      } finally {
        refresh();
        setConfirmDeleteAudit(null);
      }
    } else {
      try {
        await db.updateAudit(a.id, {
          deleteRequested: true,
          deleteRequestedBy: userName,
          deleteRequestedAt: new Date().toISOString(),
        });
        setNotification({
          show: true,
          message: "Demande de suppression enregistrée !",
          description: `Votre demande pour le chantier "${a.chantier || "N/A"}" a été transmise au Directeur HSE (Yahya Ouzrirou) pour validation.`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        setNotification({
          show: true,
          message: "Demande sauvegardée localement (Hors-ligne)",
          description: `La demande de suppression pour le chantier "${a.chantier || "N/A"}" a été enregistrée localement en cache.`,
          type: "info",
        });
      } finally {
        refresh();
        setConfirmDeleteAudit(null);
      }
    }
  };

  const executeRestoreAudit = async (a: Audit) => {
    try {
      await db.restoreAudit(a.id);
      setNotification({
        show: true,
        message: "Rapport d'audit restauré avec succès !",
        description: `Le rapport du chantier "${a.chantier || "N/A"}" a été réintégré dans la liste des visites de terrain actives.`,
        type: "success",
      });
    } catch (error) {
      console.error("Local restore used (Firebase out of sync):", error);
      setNotification({
        show: true,
        message: "Restauré localement",
        description: `Le rapport de visite "${a.chantier || "N/A"}" a été réintégré localement dans vos rapports actifs.`,
        type: "info",
      });
    } finally {
      refresh();
      setConfirmRestoreAudit(null);
    }
  };

  const activeAudits = audits.filter((a) => !a.deleted);
  const deletedAudits = audits.filter((a) => a.deleted);

  const auditsToFilter = subTab === "active" ? activeAudits : deletedAudits;

  const filteredAudits = auditsToFilter
    .filter((a) => filterSite === "TOUS" || a.site === filterSite)
    .filter((a) => {
      const query = searchQuery.toLowerCase();
      return (
        a.auditeur.toLowerCase().includes(query) ||
        (a.secteur || "").toLowerCase().includes(query) ||
        (a.chantier || "").toLowerCase().includes(query) ||
        (a.objetVisite || "").toLowerCase().includes(query)
      );
    });

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">
            Visites de terrain
          </h2>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Rapports des inspections de chantier et sécurité fond
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="w-14 h-14 bg-hydro text-white rounded-3xl flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-8 h-8 font-black" />
        </button>
      </div>

      <AnimatePresence>
        {notification.show && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`p-5 rounded-[2rem] border flex items-start gap-4 shadow-xl ${
              notification.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                : notification.type === "error"
                  ? "bg-rose-50 border-rose-200 text-rose-950"
                  : "bg-amber-50 border-amber-200 text-amber-950"
            }`}
          >
            <div className="p-2.5 bg-white rounded-2xl shadow-sm shrink-0 mt-0.5">
              {notification.type === "success" ? (
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              ) : notification.type === "error" ? (
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              ) : (
                <Bell className="w-5 h-5 text-amber-600" />
              )}
            </div>
            <div className="flex-1 space-y-1 text-left">
              <h4 className="text-xs font-black uppercase tracking-tight">
                {notification.message}
              </h4>
              {notification.description && (
                <p className="text-[11px] opacity-90 font-medium leading-relaxed leading-tight text-slate-600">
                  {notification.description}
                </p>
              )}
              {subTab !== "trash" && notification.type === "success" && (
                <button
                  onClick={() => setSubTab("trash")}
                  className="text-[10px] text-emerald-700 font-extrabold underline cursor-pointer hover:text-emerald-800 uppercase block mt-1"
                >
                  Ouvrir le Journal des suppressions →
                </button>
              )}
            </div>
            <button
              onClick={() =>
                setNotification({ show: false, message: "", type: "success" })
              }
              className="text-xs font-black opacity-50 hover:opacity-100 p-1 cursor-pointer"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center text-center gap-2 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            Visites Réalisées
          </span>
          <span className="text-3xl font-black text-slate-900 tracking-tighter font-tech">
            {activeAudits.length}
          </span>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center text-center gap-2 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            Taux de Conformité
          </span>
          <span className="text-3xl font-black text-emerald-600 tracking-tighter font-tech">
            {activeAudits.length > 0
              ? Math.round(
                  activeAudits.reduce((acc, curr) => acc + curr.score, 0) /
                    activeAudits.length,
                )
              : 0}
            %
          </span>
        </div>
      </div>



      <div className="flex bg-white p-1.5 rounded-[2rem] border border-slate-100 shadow-sm gap-1.5 matches-tab flex-wrap md:flex-nowrap">
        <button
          onClick={() => setSubTab("active")}
          className={`flex-1 py-3 px-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer ${
            subTab === "active"
              ? "bg-slate-900 text-white shadow-md"
              : "text-slate-400 hover:text-slate-800 hover:bg-slate-100"
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Rapports Actifs ({activeAudits.length})</span>
        </button>
        <button
          onClick={() => setSubTab("trash")}
          className={`flex-1 py-3 px-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer ${
            subTab === "trash"
              ? "bg-rose-600 text-white shadow-md"
              : "text-slate-400 hover:text-slate-800 hover:bg-slate-100"
          }`}
        >
          <Trash2 className="w-4 h-4" />
          <span>Journal des suppressions ({deletedAudits.length})</span>
        </button>
      </div>

      {subTab === "trash" && (
        <div className="p-5 bg-rose-50/70 border border-rose-100 rounded-[2rem] text-rose-950 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="p-3 bg-white rounded-2xl shadow-xs text-rose-600 shrink-0 self-start">
            <RotateCcw
              className="w-6 h-6 shrink-0 animate-spin text-rose-600"
              style={{ animationDuration: "4s" }}
            />
          </div>
          <div className="space-y-1 text-left">
            <h4 className="text-[11px] font-black uppercase tracking-widest text-rose-800 flex items-center gap-2">
              <span>🗑️ Journal des Suppressions ({deletedAudits.length})</span>
            </h4>
            <p className="text-[10px] text-rose-700/90 font-medium leading-relaxed uppercase tracking-wide">
              Les rapports d'inspections de terrain et sécurité fond supprimés
              ou archivés sont historisés dans cet espace sécurisé.
            </p>
            <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
              {user.role === "ADMIN_HSE" ? (
                <span>
                  En tant que Directeur / Administrateur HSE, vous disposez de
                  l'accès exclusif pour{" "}
                  <strong>Restaurer le rapport d'audit</strong> en un clic pour
                  le remettre en service actif.
                </span>
              ) : (
                <span>
                  Cet historique contient les rapports archivés. Seul le
                  Directeur HSE (Yahya Ouzrirou) est habilité à restaurer un
                  rapport supprimé en production.
                </span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilterSite("TOUS")}
            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              filterSite === "TOUS"
                ? "bg-slate-900 text-white"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            TOUS SITES
          </button>
          {SITES.map((s) => (
            <button
              key={s}
              onClick={() => setFilterSite(s)}
              className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                filterSite === s
                  ? "bg-hydro text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher par Animateur, Secteur, Chantier..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-5 py-3 text-xs bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-hydro/30 transition-all text-slate-800"
          />
        </div>
      </div>

      <div className="space-y-4">
        {filteredAudits.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2.5rem] border border-gray-100 border-dashed">
            {subTab === "trash" ? (
              <>
                <Trash2 className="w-12 h-12 text-rose-200 mx-auto mb-4" />
                <p className="text-[10px] font-black text-rose-300 uppercase tracking-widest">
                  La corbeille HSE est vide
                </p>
              </>
            ) : (
              <>
                <ShieldCheck className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">
                  Aucun rapport d'audit correspondant
                </p>
              </>
            )}
          </div>
        ) : (
          filteredAudits
            .sort((a, b) =>
              subTab === "trash"
                ? (b.deletedAt || "").localeCompare(a.deletedAt || "")
                : (b.date || "").localeCompare(a.date || ""),
            )
            .map((a) => (
              <motion.div
                key={a.id}
                layout
                className={`p-6 bg-white border ${subTab === "trash" ? "border-rose-200 bg-rose-50/5" : a.deleteRequested ? "border-amber-300 bg-amber-50/10" : "border-gray-100"} rounded-[2.5rem] shadow-sm relative overflow-hidden group hover:border-slate-200 transition-all`}
              >
                {subTab === "trash" && (
                  <div className="mb-6 bg-rose-50 border border-rose-100 text-rose-800 rounded-3xl px-5 py-3 text-[10px] font-bold flex flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                      <span className="uppercase font-black text-rose-800">
                        RAPPORT D'AUDIT SUPPRIMÉ (Archivé)
                      </span>
                    </div>
                    <div className="text-[9px] text-rose-600 font-semibold uppercase tracking-wider">
                      Supprimé par :{" "}
                      <strong className="font-extrabold">
                        {a.deletedBy || "Yahya Ouzrirou"}
                      </strong>{" "}
                      • Le{" "}
                      {a.deletedAt
                        ? new Date(a.deletedAt).toLocaleDateString("fr-FR") +
                          " à " +
                          new Date(a.deletedAt).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Date Inconnue"}
                    </div>
                  </div>
                )}

                {!a.deleted && a.deleteRequested && (
                  <div className="mb-4 bg-amber-100 border border-amber-200 text-amber-800 rounded-2xl px-4 py-2.5 text-[10px] font-bold flex items-center gap-1.5 animate-pulse">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>
                      DEMANDE DE SUPPRESSION EN ATTENTE (Par:{" "}
                      {a.deleteRequestedBy || "Animateur"})
                    </span>
                  </div>
                )}

                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-1">
                    <span className="text-[8px] font-black bg-hydro/10 text-hydro px-3 py-1 rounded-full uppercase tracking-widest">
                      {a.site}
                    </span>
                    {a.secteur && (
                      <span className="text-[8px] font-black bg-slate-100 text-slate-700 px-3 py-1 rounded-full uppercase tracking-widest ml-1">
                        {a.secteur}
                      </span>
                    )}
                    <h4 className="text-sm font-black text-gray-900 pt-3 tracking-tight">
                      SMI Visite - Chantier {a.chantier || "N/A"}
                    </h4>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">
                      Par: {a.auditeur} •{" "}
                      {new Date(a.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div
                    className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-black text-xs shadow-inner ${a.score >= 80 ? "text-emerald-500 bg-emerald-50 border border-emerald-100" : a.score >= 50 ? "text-orange-500 bg-orange-50 border border-orange-100" : "text-red-500 bg-red-50 border border-red-100"}`}
                  >
                    <span className="text-[7px] font-black text-gray-400 uppercase">
                      SCORE
                    </span>
                    <span className="text-xs font-black">{a.score}%</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-2 text-[10px] font-bold text-gray-500 bg-slate-50 p-3 rounded-2xl">
                    <div className="flex-1">
                      <span className="block text-[8px] text-gray-400 font-black uppercase">
                        TYPE TRAVAUX
                      </span>
                      <span className="text-slate-800 line-clamp-1">
                        {a.typeTravaux || "Audit Standard"}
                      </span>
                    </div>
                    <div className="w-[1px] bg-gray-200" />
                    <div className="flex-1 pl-2">
                      <span className="block text-[8px] text-gray-400 font-black uppercase">
                        PERSONNES
                      </span>
                      <span className="text-slate-800 line-clamp-1">
                        {a.personnesRencontrees || "Équipe"}
                      </span>
                    </div>
                  </div>

                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">
                    Aperçu des écarts
                  </p>
                  <div className="grid grid-cols-1 gap-1">
                    {a.sections
                      .flatMap((s) => s.items)
                      .slice(0, 3)
                      .map((p, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-[10px] font-medium p-2 bg-gray-50 rounded-xl"
                        >
                          <span className="text-gray-700 truncate max-w-[80%]">
                            {p.label}
                          </span>
                          {p.conforme ? (
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          )}
                        </div>
                      ))}
                  </div>

                  {subTab === "trash" ? (
                    <div className="pt-2 font-sans flex flex-col gap-2">
                      <button
                        onClick={() => setSelectedAudit(a)}
                        className="py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shadow-xs"
                      >
                        <FileText className="w-4 h-4" /> Visualiser les détails
                      </button>
                      {user.role === "ADMIN_HSE" ? (
                        <button
                          onClick={() => setConfirmRestoreAudit(a)}
                          className="w-full py-3.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-emerald-700 rounded-2xl text-[9.5px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shadow-sm"
                        >
                          <RotateCcw className="w-4 h-4 text-emerald-600" />{" "}
                          Restaurer le rapport d'audit
                        </button>
                      ) : (
                        <div className="w-full py-3 bg-slate-50 border border-slate-100 text-slate-400 rounded-2xl text-[8.5px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-not-allowed">
                          <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />{" "}
                          Restauration réservée à l'Admin
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2 pt-2 border-b border-gray-100 pb-3">
                        <button
                          onClick={() => setSelectedAudit(a)}
                          className="py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shadow-xs"
                        >
                          <FileText className="w-4 h-4" /> Rapport Interactif
                        </button>
                        <PDFDownloadLink
                          generateFn={() => generateAuditPDF(a, true)}
                          filename={`VT_${a.site}_${(a.secteur || 'Fond').trim().replace(/[^a-zA-Z0-9]/g, '_')}_${(a.chantier || 'principal').replace(/[^a-zA-Z0-9]/g, '_')}_${a.date || new Date().toISOString().slice(0, 10)}.pdf`}
                          className="py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                        >
                          <FileDown className="w-4 h-4" /> Télécharger PDF
                        </PDFDownloadLink>
                      </div>

                      {/* Modification / Deletion buttons row */}
                      <div className="grid grid-cols-2 gap-2 pt-1 font-sans">
                        <button
                          onClick={() => {
                            setAuditToEdit(a);
                            setShowForm(true);
                          }}
                          className="py-2.5 bg-amber-50 hover:bg-amber-100 border border-amber-100 text-amber-700 rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
                        >
                          <Edit className="w-3.5 h-3.5" /> Modifier la Visite
                        </button>
                        <button
                          onClick={() => setConfirmDeleteAudit(a)}
                          className={`py-2.5 ${
                            a.deleteRequested
                              ? "bg-amber-100 border border-amber-300 text-amber-800 cursor-not-allowed animate-pulse"
                              : "bg-red-50 hover:bg-red-100 border border-red-100 text-red-700 cursor-pointer active:scale-95"
                          } rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all`}
                          disabled={!!a.deleteRequested}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {a.deleteRequested ? "En attente" : "Supprimer"}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            ))
        )}
      </div>

      {/* Interactive Detail Modal matching real report visual print format */}
      <AnimatePresence>
        {selectedAudit && (
          <AuditDetailModal
            audit={selectedAudit}
            onClose={() => setSelectedAudit(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 bg-black/60 pt-10 overflow-y-auto"
          >
            <div className="min-h-full pb-10">
              <div className="sticky top-0 p-4 flex justify-end z-10">
                <button
                  onClick={() => {
                    setShowForm(false);
                    setAuditToEdit(null);
                  }}
                  className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black cursor-pointer transition-all"
                >
                  ✕
                </button>
              </div>
              <AuditForm
                auditToEdit={auditToEdit}
                onSuccess={() => {
                  refresh();
                  setShowForm(false);
                  setAuditToEdit(null);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialogue de confirmation de suppression custom */}
      <AnimatePresence>
        {confirmDeleteAudit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-[2rem] border border-slate-100 max-w-md w-full p-6 shadow-2xl overflow-hidden relative text-center"
            >
              <div className="absolute top-0 left-0 right-0 h-2 bg-red-500" />
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-red-50 rounded-2xl text-red-600">
                  <Trash2 className="w-8 h-8 shrink-0" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                    {user.role === "ADMIN_HSE"
                      ? "Confirmer la mise à la corbeille"
                      : "Demande de suppression HSE"}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    {user.role === "ADMIN_HSE"
                      ? `Voulez-vous déplacer le rapport d'audit pour le chantier "${
                          confirmDeleteAudit.chantier || ""
                        }" vers le Journal des suppressions ?`
                      : `Une demande de suppression va être transmise à Yahya Ouzrirou (Directeur HSE) pour validation. Voulez-vous continuer ?`}
                  </p>
                </div>

                {/* Moroccan Darija Section Rule 4 & 5 */}
                <div
                  className="w-full bg-slate-50 p-4 rounded-2xl text-right dir-rtl space-y-1 border border-slate-100"
                  style={{ direction: "rtl" }}
                >
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                    Traduction de sécurité (Darija Minière)
                  </span>
                  <p className="text-[12px] font-bold text-slate-800 leading-normal">
                    {user.role === "ADMIN_HSE"
                      ? "هل تريد إرسال تقرير EXCELLENCE إلى سلة المهملات بأمان؟ الترجمة واسترجاع البيانات ممكنة دائما من طرف المشرف."
                      : "سيتم إرسال طلب حذف هذا التقرير لمدير EXCELLENCE يحيى أوزريرو للموافقة."}
                  </p>
                </div>

                <div className="flex gap-3 w-full pt-2">
                  <button
                    onClick={() => setConfirmDeleteAudit(null)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => executeDeleteAudit(confirmDeleteAudit)}
                    className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all shadow-md shadow-red-200"
                  >
                    {user.role === "ADMIN_HSE" ? "Archiver" : "Envoyer"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialogue de confirmation de restauration custom */}
      <AnimatePresence>
        {confirmRestoreAudit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-[2rem] border border-slate-100 max-w-md w-full p-6 shadow-2xl overflow-hidden relative text-center"
            >
              <div className="absolute top-0 left-0 right-0 h-2 bg-emerald-500" />
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-600">
                  <RotateCcw className="w-8 h-8 shrink-0" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                    Restaurer le Rapport d'Audit
                  </h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    Voulez-vous réintégrer le rapport d'audit pour le chantier{" "}
                    <strong className="text-slate-800">
                      "{confirmRestoreAudit.chantier || ""}"
                    </strong>{" "}
                    dans la liste active ? Il sera immédiatement visible par l'ensemble
                    des collaborateurs.
                  </p>
                </div>

                {/* Moroccan Darija Section Rule 4 & 5 */}
                <div
                  className="w-full bg-slate-50 p-4 rounded-2xl text-right dir-rtl space-y-1 border border-slate-100"
                  style={{ direction: "rtl" }}
                >
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                    Traduction de restauration
                  </span>
                  <p className="text-[12px] font-bold text-slate-800 leading-normal">
                    هل تريد استرجاع تقرير EXCELLENCE النشط للموقع؟ سيعود التقرير فوراً للعمل.
                  </p>
                </div>

                <div className="flex gap-3 w-full pt-2">
                  <button
                    onClick={() => setConfirmRestoreAudit(null)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => executeRestoreAudit(confirmRestoreAudit)}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all shadow-md shadow-emerald-200"
                  >
                    Confirmer
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. EDITING SCHEDULE MODAL OVERLAY (Requirement 5) */}
      <AnimatePresence>
        {isEditingSchedule && tempPlannedDays && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/70"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white rounded-[2.5rem] border border-slate-100 max-w-4xl w-full p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-fadeIn"
            >
              <div className="absolute top-0 left-0 right-0 h-2 bg-slate-900" />
              
              <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-6">
                <div>
                  <h3 className="text-base font-black text-slate-900 uppercase tracking-wider">
                    Saisir et Éditer la planification hebdomadaire
                  </h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
                    Planification de la semaine pour l'animateur HSE (Optionnel)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditingSchedule(false)}
                  className="text-gray-400 hover:text-slate-800 font-black text-xs p-1.5 bg-slate-50 hover:bg-slate-100 rounded-full cursor-pointer transition text-center"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                {tempPlannedDays.map((dayPlan, idx) => {
                  let siteSectors: string[] = [];
                  if (dayPlan.site === "SMI") {
                    siteSectors = ["IMITER 1", "IMITER 2", "IMITER EST", "PARC HYDRO"];
                  } else if (dayPlan.site && dayPlan.site !== "PAS_DE_VISITE") {
                    const dbSecteurs = db.getSiteConfig(dayPlan.site as any)?.secteurs || [];
                    siteSectors = dbSecteurs.filter(
                      (s) =>
                        !s.toUpperCase().includes("IMITER") &&
                        !s.toUpperCase().includes("SMI") &&
                        !s.toUpperCase().includes("PARC")
                    );
                  }
                  
                  const isPredefinedSite = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"].includes(dayPlan.site);
                  
                  return (
                    <div key={dayPlan.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-150 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 flex items-center justify-center bg-slate-900 text-white font-black text-[9px] rounded-md shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                          {dayPlan.dayName}
                        </span>
                      </div>

                      <div>
                        <label className="block text-[7px] text-gray-400 font-black uppercase tracking-widest mb-1">
                          Site d'audit
                        </label>
                        <select
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer"
                          value={dayPlan.site}
                          onChange={(e) => {
                            const val = e.target.value;
                            const copy = [...tempPlannedDays];
                            copy[idx].site = val;
                            if (val === "SMI") {
                              copy[idx].secteur = "IMITER 1";
                            } else {
                              const dbSecteurs = db.getSiteConfig(val as any)?.secteurs || [];
                              const filtered = dbSecteurs.filter(
                                (s) =>
                                  !s.toUpperCase().includes("IMITER") &&
                                  !s.toUpperCase().includes("SMI") &&
                                  !s.toUpperCase().includes("PARC")
                              );
                              copy[idx].secteur = filtered[0] || "";
                            }
                            copy[idx].customZone = "";
                            setTempPlannedDays(copy);
                          }}
                        >
                          {SITES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                          <option value="PARC_EXCELLENCE">🚜 PARC EXCELLENCE</option>
                          <option value="PAS_DE_VISITE">🏠 BUREAU / REPOS (PAS DE VISITE)</option>
                        </select>
                      </div>

                      <div>
                        {isPredefinedSite ? (
                          <div className="space-y-2">
                            <label className="block text-[7px] text-gray-400 font-black uppercase tracking-widest mb-1">
                              Secteur prédéfini ou Zone libre
                            </label>
                            <select
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] font-bold text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer"
                              value={dayPlan.secteur || "AUTRE"}
                              onChange={(e) => {
                                const val = e.target.value;
                                const copy = [...tempPlannedDays];
                                if (val === "AUTRE") {
                                  copy[idx].secteur = "";
                                } else {
                                  copy[idx].secteur = val;
                                  copy[idx].customZone = "";
                                }
                                setTempPlannedDays(copy);
                              }}
                            >
                              {siteSectors.map((sect) => (
                                <option key={sect} value={sect}>{sect}</option>
                              ))}
                              <option value="AUTRE">✍️ ZONE AUDITÉE CRÉATIVEMENT</option>
                            </select>

                            {(!dayPlan.secteur) && (
                              <input
                                type="text"
                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] font-bold text-slate-700 placeholder-slate-350 focus:outline-none"
                                placeholder="Saisir zone (ex: Imiter East, Imiter 2...)"
                                value={dayPlan.customZone || ""}
                                onChange={(e) => {
                                  const copy = [...tempPlannedDays];
                                  copy[idx].customZone = e.target.value;
                                  copy[idx].secteur = "";
                                  setTempPlannedDays(copy);
                                }}
                              />
                            )}
                          </div>
                        ) : dayPlan.site === "PARC_EXCELLENCE" ? (
                          <div>
                            <label className="block text-[7px] text-gray-400 font-black uppercase tracking-widest mb-1">
                              Secteur du Parc
                            </label>
                            <input
                              type="text"
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-800 focus:outline-none"
                              placeholder="ex: Atelier mécanique, Station, Parc..."
                              value={dayPlan.customZone || ""}
                              onChange={(e) => {
                                const copy = [...tempPlannedDays];
                                copy[idx].customZone = e.target.value;
                                copy[idx].secteur = "";
                                setTempPlannedDays(copy);
                              }}
                            />
                          </div>
                        ) : (
                          <div className="text-gray-400 opacity-60 text-[9px] italic text-center py-2">
                            Aucun secteur à configurer
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-[7px] text-gray-400 font-black uppercase tracking-widest mb-1">
                          Indication HSE / Note libre
                        </label>
                        <input
                          type="text"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-800 placeholder-slate-350 focus:outline-none"
                          placeholder="Indication pour la journée (ex: repos, rédaction...)"
                          value={dayPlan.note || ""}
                          onChange={(e) => {
                            const copy = [...tempPlannedDays];
                            copy[idx].note = e.target.value;
                            setTempPlannedDays(copy);
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-3 justify-end pt-6 mt-6 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditingSchedule(false)}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[9px] font-black uppercase tracking-widest rounded-xl transition cursor-pointer"
                >
                  Annuler l'édition
                </button>
                <button
                  type="button"
                  onClick={() => {
                    db.savePlannedDays(tempPlannedDays);
                    setPlannedDays(tempPlannedDays);
                    setIsEditingSchedule(false);
                    setNotification({
                      show: true,
                      message: "PLANIFICATION ENREGISTRÉE AVEC SUCCÈS ! 📅",
                      description: "Le calendrier de l'Animateur HSE a été synchronisé.",
                      type: "success"
                    });
                  }}
                  className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition cursor-pointer shadow-md"
                >
                  Sauvegarder le planning
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AuditDetailModal({
  audit,
  onClose,
}: {
  audit: Audit;
  onClose: () => void;
}) {


  // 1 & 6. HISTORICAL AUDITS FOR THE SAME CHANTIER / SITE
  const allAudits = db.getAudits();
  const sameChantierAudits = allAudits
    .filter((a) => a.site === audit.site && a.chantier === audit.chantier && !a.deleted)
    .sort((a, b) => (a.date || "").localeCompare(b.date || "")); // chronological order

  const currentAuditIndex = sameChantierAudits.findIndex((a) => a.id === audit.id);

  // previous 5 audits before the current one
  const previousAudits = currentAuditIndex !== -1
    ? sameChantierAudits.slice(Math.max(0, currentAuditIndex - 5), currentAuditIndex)
    : sameChantierAudits.filter((a) => a.id !== audit.id).slice(-5);

  const prevScoresCount = previousAudits.length;
  const avgPrevScore = prevScoresCount > 0
    ? Math.round(previousAudits.reduce((acc, curr) => acc + curr.score, 0) / prevScoresCount)
    : null;

  // Evolution vs the previous audit
  const lastAudit = previousAudits[previousAudits.length - 1];
  const scoreDiff = lastAudit ? audit.score - lastAudit.score : null;

  // Chart data for evolution over time (same chantier audits, maximum 6 audits including actual one)
  const evolutionHistory = currentAuditIndex !== -1
    ? sameChantierAudits.slice(Math.max(0, currentAuditIndex - 5), currentAuditIndex + 1)
    : [...previousAudits, audit];

  const chartData = evolutionHistory.map((a) => ({
    date: new Date(a.date).toLocaleDateString("fr-FR", { month: "short", day: "numeric" }),
    score: a.score,
    label: `${a.score}%`,
  }));

  // 2. RECURRENCY ANALYSIS FUNCTION
  const checkRecurrency = (itemLabel: string): { isRecurring: boolean; count: number } => {
    if (currentAuditIndex === -1) return { isRecurring: false, count: 0 };
    const auditsToInspect = sameChantierAudits.slice(0, currentAuditIndex + 1).reverse(); // newest first
    let failCount = 0;
    for (const aud of auditsToInspect) {
      let itemConforme = true;
      for (const s of aud.sections) {
        const matchingItem = s.items.find((i) => i.label === itemLabel);
        if (matchingItem) {
          const listChForAud = aud.chantier
            ? aud.chantier.split(",").map((s) => s.trim()).filter(Boolean)
            : [];
          if (listChForAud.length > 1 && matchingItem.chantiersStatuses) {
            const activeCh = audit.chantier || "";
            if (matchingItem.chantiersStatuses[activeCh]) {
              itemConforme = matchingItem.chantiersStatuses[activeCh].conforme;
            } else {
              itemConforme = matchingItem.conforme;
            }
          } else {
            itemConforme = matchingItem.conforme;
          }
          break;
        }
      }
      if (!itemConforme) {
        failCount++;
      } else {
        break;
      }
    }
    return {
      isRecurring: failCount >= 3,
      count: failCount,
    };
  };

  // 3. SECTION SCORE BREAKDOWN
  const listChantiersForScore = audit.chantier
    ? audit.chantier.split(",").map((s) => s.trim()).filter(Boolean)
    : ["Chantier principal"];

  const sectionScores = audit.sections.map((sec) => {
    let totalEval = 0;
    let totalConf = 0;
    sec.items.forEach((item) => {
      listChantiersForScore.forEach((ch) => {
        totalEval++;
        const chStatus = item.chantiersStatuses?.[ch] || { conforme: item.conforme };
        if (chStatus.conforme) {
          totalConf++;
        }
      });
    });
    const pct = totalEval > 0 ? Math.round((totalConf / totalEval) * 100) : 100;
    return {
      title: sec.title,
      conforme: totalConf,
      total: totalEval,
      pct,
    };
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        className="bg-slate-900 w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col my-8 border border-white/10"
      >
        {/* Header bar */}
        <div className="px-6 py-4 bg-slate-950 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-hydro" />
            <span className="text-[10px] font-black tracking-[0.2em] text-gray-400">
              FEUILLE D'AUDIT INTERNE
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white font-black text-sm p-2 bg-white/5 hover:bg-white/10 rounded-full transition-all cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 max-h-[80vh]">
          {/* Paper Document Layout styling */}
          <div className="bg-white text-slate-900 p-6 md:p-10 rounded-[2rem] shadow-lg border border-gray-100 max-w-3xl mx-auto space-y-8">
            {/* Upper Brand Header */}
            <div className="flex justify-between items-start border-b-2 border-slate-900 pb-5">
              <div>
                <h3 className="text-[20px] font-black text-slate-900 uppercase tracking-tighter">
                  HYDRO<span className="text-red-700">MINE</span>
                </h3>
                <p className="text-[8px] text-gray-400 font-bold uppercase tracking-wider">
                  Mines - eau - environnement
                </p>
              </div>
              <div className="text-right flex flex-col items-end">
                <span className="text-[20px] font-black text-slate-800 tracking-tighter block font-sans">
                  EXCELLENCE
                </span>
                <span className="text-[7px] text-gray-400 font-bold tracking-widest uppercase">
                  Sécurité et Environnement
                </span>
              </div>
            </div>

            {/* Document Title Row */}
            <div className="text-center bg-slate-50 py-4 px-2 rounded-xl border border-slate-100">
              <span className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                RAPPORT DE VISITE DE TERRAIN MINIÈRE
              </span>
              <span className="text-[10px] text-gray-400 font-black tracking-widest uppercase">
                SMI - HSE SERVICE - {audit.site}
              </span>
            </div>

            {/* Metadata 2-Column Table */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium border-b border-gray-100 pb-6">
              <div className="space-y-2">
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Animateur HSE :
                  </span>
                  <span className="text-slate-800 font-black">
                    {audit.auditeur}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Secteur Mine :
                  </span>
                  <span className="text-slate-800 font-black">
                    {audit.secteur || "SMI - FOND"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50 flex-wrap">
                  <span className="text-gray-400 font-bold">
                    Chantiers Visités :
                  </span>
                  <span className="text-red-700 font-black">
                    {audit.chantier || "N/A"}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Date de Visite :
                  </span>
                  <span className="text-slate-800 font-black">
                    {new Date(audit.date).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Poste de Travail :
                  </span>
                  <span className="text-amber-700 font-black uppercase">
                    {audit.poste || "Premier Poste"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Personnes rencontrées :
                  </span>
                  <span
                    className="text-slate-800 font-bold truncate max-w-[200px]"
                    title={audit.personnesRencontrees}
                  >
                    {audit.personnesRencontrees || "Équipe"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Type de travaux :
                  </span>
                  <span
                    className="text-slate-800 font-bold truncate max-w-[200px]"
                    title={audit.typeTravaux}
                  >
                    {audit.typeTravaux || "Standard"}
                  </span>
                </div>
              </div>
            </div>

            {/* I - Performance & Évolution Historique du Chantier (Benchmark) */}
            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-4">
              <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
                <ShieldCheck className="w-4 h-4 text-hydro" />
                <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest leading-none">
                  Performance & Évolution Historique du Chantier (6 Mois)
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-4 text-left">
                  <div className="flex justify-between items-baseline">
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">Score de cette visite :</span>
                    <span className="text-2xl font-black text-slate-900 tracking-tighter">{audit.score}%</span>
                  </div>
                  {avgPrevScore !== null ? (
                    <div className="space-y-2">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span className="text-gray-500 uppercase">Moyenne des {prevScoresCount} audits précédents :</span>
                        <span className="text-slate-800">{avgPrevScore}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div className="bg-slate-700 h-full" style={{ width: `${avgPrevScore}%` }} />
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[9px] text-gray-400 font-bold uppercase">Situation :</span>
                        {scoreDiff !== null && (
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${scoreDiff > 0 ? "bg-emerald-50 text-emerald-700" : scoreDiff < 0 ? "bg-rose-50 text-rose-700" : "bg-gray-100 text-gray-700"}`}>
                            {scoreDiff > 0 ? `+${scoreDiff}% d'amélioration 📈` : scoreDiff < 0 ? `${scoreDiff}% en baisse 📉` : "Constant"}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-white rounded-xl border border-dashed border-gray-200 text-center text-gray-400">
                      <span className="text-[10px] font-black uppercase tracking-wider">Aucune visite historique trouvée pour ce chantier</span>
                    </div>
                  )}
                </div>
                
                {/* Score Evolution Chart */}
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center block mb-2">Historique des Scores (%)</span>
                  <div className="h-[120px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 8, fontWeight: 700, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 8, fontWeight: 700, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ fontSize: '9px', borderRadius: '8px', zIndex: 100 }} />
                        <Bar dataKey="score" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={30}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.score >= 85 ? '#10b981' : entry.score >= 70 ? '#f59e0b' : '#ef4444'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* II - Score Section par Section */}
            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-3">
              <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
                <Sliders className="w-4 h-4 text-hydro" />
                <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest leading-none">
                  Scores Thématiques Détaillés (Section par Section)
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {sectionScores.map((secScore, sIdx) => {
                  const color = secScore.pct >= 85 ? 'bg-emerald-500' : secScore.pct >= 70 ? 'bg-amber-500' : 'bg-rose-500';
                  const textColor = secScore.pct >= 85 ? 'text-emerald-700' : secScore.pct >= 70 ? 'text-amber-700' : 'text-rose-700';
                  const bgColor = secScore.pct >= 85 ? 'bg-emerald-50/70' : secScore.pct >= 70 ? 'bg-amber-50/70' : 'bg-rose-50/70';
                  return (
                    <div key={sIdx} className="bg-white p-3 border border-gray-150 rounded-2xl flex flex-col justify-between space-y-2 shadow-xs">
                      <div className="flex justify-between items-start gap-1">
                        <span className="font-extrabold text-[10px] text-slate-800 uppercase tracking-tight leading-tight line-clamp-2" title={secScore.title}>
                          {secScore.title}
                        </span>
                        <span className={`font-black text-[10px] px-1.5 py-0.5 rounded ${textColor} ${bgColor} shrink-0`}>
                          {secScore.pct}%
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div className={`h-full ${color}`} style={{ width: `${secScore.pct}%` }} />
                        </div>
                        <div className="text-[8px] text-slate-400 font-bold uppercase tracking-tight">
                          {secScore.conforme} / {secScore.total} conformes
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Main Inspection Grid Table */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest border-l-4 border-slate-900 pl-2">
                  État des chantiers (Tableau d'évaluation)
                </h4>
                <span className="text-[10px] bg-slate-900 text-white font-black py-1 px-3 rounded-full">
                  Score Global: {audit.score}%
                </span>
              </div>

              {(() => {
                const listChantiers = audit.chantier
                  ? audit.chantier
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean)
                  : ["Chantier principal"];
                return (
                  <div className="border border-slate-200 rounded-3xl overflow-hidden overflow-x-auto shadow-sm">
                    <table className="w-full text-[11px] text-left border-collapse min-w-[650px]">
                      <thead>
                        <tr className="bg-slate-900 text-white text-[9px] font-black uppercase tracking-wider">
                          <th className="p-4 w-[280px] border-r border-slate-800">
                            Point de Contrôle / Sécurité
                          </th>
                          {listChantiers.map((ch, idx) => (
                            <th
                              key={idx}
                              className="p-4 text-center border-r border-slate-800 last:border-r-0 bg-slate-950"
                            >
                              <span className="block text-slate-400 text-[7px] font-medium uppercase tracking-widest">
                                Chantier
                              </span>
                              <span className="text-white text-[10px] font-black tracking-tight">
                                {ch}
                              </span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {audit.sections.map((sec, sIdx) => (
                          <React.Fragment key={sIdx}>
                            <tr className="bg-slate-100 border-b border-slate-200">
                              <td
                                colSpan={1 + listChantiers.length}
                                className="p-3 font-black text-[9px] uppercase tracking-widest text-[#0ea5e9] bg-slate-50 font-tech"
                              >
                                {sec.title}
                              </td>
                            </tr>
                            {sec.items.map((item, iIdx) => (
                              <tr
                                key={iIdx}
                                className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors"
                              >
                                <td className="p-4 font-bold text-slate-800 border-r border-slate-100 bg-white">
                                  {item.label}
                                </td>
                                {listChantiers.map((ch, cIdx) => {
                                  const chStatus = item.chantiersStatuses?.[
                                    ch
                                  ] || {
                                    conforme: item.conforme,
                                    commentaire: item.commentaire,
                                  };
                                  return (
                                    <td
                                      key={cIdx}
                                      className="p-4 text-center border-r border-slate-100 last:border-r-0 bg-white min-w-[150px]"
                                    >
                                      {chStatus.conforme ? (
                                        <div className="space-y-1 flex flex-col items-center">
                                          <span className="inline-flex items-center gap-1 text-[8px] font-black bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md uppercase tracking-wider">
                                            ✓ Conforme
                                          </span>
                                          {chStatus.commentaire &&
                                            !chStatus.commentaire.startsWith(
                                              "[",
                                            ) && (
                                              <p className="text-[9px] text-emerald-600 line-clamp-2 italic font-medium">
                                                {chStatus.commentaire}
                                              </p>
                                            )}
                                        </div>
                                      ) : (
                                        <div className="space-y-1 flex flex-col items-center">
                                          <span className="inline-flex items-center gap-1 text-[8px] font-black bg-rose-50 text-rose-700 px-2 py-0.5 rounded-md uppercase tracking-wider font-tag font-bold">
                                            ✗ Écart
                                          </span>
                                          {(() => {
                                            const rec = checkRecurrency(item.label);
                                            if (rec.isRecurring) {
                                              return (
                                                <span className="inline-flex items-center gap-1 text-[8px] font-black bg-[#fef2f2] text-red-600 border border-red-200 px-2 py-0.5 rounded-md uppercase tracking-wider animate-pulse">
                                                  🚨 NC Récurrente ({rec.count}x)
                                                </span>
                                              );
                                            }
                                            return null;
                                          })()}
                                          {chStatus.commentaire ? (
                                            <p
                                              className="text-[9px] text-rose-600 font-bold max-w-[150px]"
                                              style={{
                                                wordBreak: "break-word",
                                              }}
                                            >
                                              {chStatus.commentaire.includes(
                                                `[${ch}]:`,
                                              )
                                                ? chStatus.commentaire
                                                    .replace(`[${ch}]:`, "")
                                                    .trim()
                                                : chStatus.commentaire}
                                            </p>
                                          ) : (
                                            <span className="text-[8px] text-rose-350 italic font-bold uppercase tracking-wider">
                                              Sans observation
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </React.Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>

            {/* Signature section */}
            <div className="grid grid-cols-2 gap-4 pt-10 text-[9px] font-black uppercase tracking-widest text-slate-400">
              <div>
                <span>Chef de Chantier / Mineur</span>
                <div className="h-14 border border-dashed border-gray-200 rounded-xl mt-2 flex items-center justify-center text-gray-300">
                  Signature
                </div>
              </div>
              <div className="text-right">
                <span>Animateur de Sécurité</span>
                <div className="h-14 border border-dashed border-gray-200 rounded-xl mt-2 flex items-center justify-center text-gray-300 font-bold">
                  {audit.auditeur}
                </div>
              </div>
            </div>
          </div>


        </div>

        {/* Footer actions scale */}
        <div className="px-6 py-4 bg-slate-950 border-t border-white/5 flex justify-end gap-2">
          <PDFDownloadLink
            generateFn={() => generateAuditPDF(audit, true)}
            filename={`VT_${audit.site}_${(audit.secteur || 'Fond').trim().replace(/[^a-zA-Z0-9]/g, '_')}_${(audit.chantier || 'principal').replace(/[^a-zA-Z0-9]/g, '_')}_${audit.date || new Date().toISOString().slice(0, 10)}.pdf`}
            className="px-5 py-3.5 bg-hydro hover:bg-hydro-dark text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 cursor-pointer transition-all"
          >
            <FileDown className="w-4 h-4" /> Exporter PDF Officiel
          </PDFDownloadLink>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3.5 bg-gray-600 hover:bg-gray-550 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all"
          >
            Fermer
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Helper to compile site configuration checklist points into sections
const compileChecklistToSections = (
  checklist: ChecklistItemConfig[],
  testChantiers: string[],
  sectorName?: string,
): AuditSection[] => {
  const categoriesMap: Record<string, ChecklistItemConfig[]> = {};
  checklist.forEach((item) => {
    if (!categoriesMap[item.category]) {
      categoriesMap[item.category] = [];
    }
    categoriesMap[item.category].push(item);
  });

  return Object.entries(categoriesMap).map(([category, items]) => {
    return {
      title: category,
      items: items.map((item) => {
        const chantiersStatuses: Record<
          string,
          { conforme: boolean; commentaire: string }
        > = {};
        testChantiers.forEach((ch) => {
          chantiersStatuses[ch] = {
            conforme: true,
            commentaire: item.conformeDefault,
          };
        });

        let labelText = item.label;
        if (
          labelText.includes("Accès principal") ||
          labelText.includes("Imiter 1 (puit I)")
        ) {
          labelText = sectorName
            ? `Accès principal et cage : ${sectorName}`
            : "Accès principal et cage";
        }

        return {
          label: labelText,
          conforme: true,
          commentaire: item.conformeDefault,
          chantiersStatuses,
          conformeDefault: item.conformeDefault,
          ecartDefault: item.ecartDefault,
        } as any;
      }),
    };
  });
};

function AuditForm({
  onSuccess,
  auditToEdit,
}: {
  onSuccess: () => void;
  auditToEdit?: Audit | null;
}) {
  const [site, setSite] = useState<Site>(
    auditToEdit ? auditToEdit.site : "SMI",
  );
  const [secteur, setSecteur] = useState<string>(
    auditToEdit ? auditToEdit.secteur || "" : "IMITER 1",
  );
  const [chantier, setChantier] = useState<string>(
    auditToEdit ? auditToEdit.chantier || "" : "1328 AC, 1203 AC",
  );
  const [personnes, setPersonnes] = useState<string>(
    auditToEdit
      ? auditToEdit.personnesRencontrees || ""
      : "Un mineur et son aide (Mr.Imaghri et Mr.Ouhdi)",
  );
  const [pointagesList, setPointagesList] = useState<AuditPointage[]>(
    auditToEdit && auditToEdit.pointages ? auditToEdit.pointages : []
  );
  const [searchWorkerQuery, setSearchWorkerQuery] = useState("");
  const [showAllWorkersSearch, setShowAllWorkersSearch] = useState(false);

  // Sync personas string automatically when pointed list changes
  useEffect(() => {
    if (pointagesList.length > 0) {
      const names = pointagesList
        .map((p) => `${p.nomComplet} (${p.rating}${p.point !== 0 ? ` ${p.point > 0 ? "+" : ""}${p.point}` : ""})`)
        .join(", ");
      setPersonnes(names);
    }
  }, [pointagesList]);
  const [objet, setObjet] = useState<string>(
    auditToEdit
      ? auditToEdit.objetVisite || ""
      : "Contrôle des terrains et sensibilisations",
  );
  const [travaux, setTravaux] = useState<string>(
    auditToEdit
      ? auditToEdit.typeTravaux || ""
      : "Forage (relevage des bosses)",
  );
  const [date, setDate] = useState<string>(
    auditToEdit ? auditToEdit.date : new Date().toISOString().slice(0, 16),
  );
  const [auditeur, setAuditeur] = useState<string>(
    auditToEdit ? auditToEdit.auditeur : db.getCurrentUser().name,
  );
  const [poste, setPoste] = useState<string>(
    auditToEdit ? auditToEdit.poste || "" : "Premier Poste",
  );

  const chsSeparated = (chVal: string = chantier) => {
    return chVal
      ? chVal
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : ["Chantier principal"];
  };

  const [sections, setSections] = useState<AuditSection[]>(
    auditToEdit ? auditToEdit.sections : [],
  );

  const isEdit = !!auditToEdit;
  const firstMount = useRef(true);

  // 1. Set site defaults
  useEffect(() => {
    if (isEdit && firstMount.current) {
      return;
    }
    const config = db.getSiteConfig(site);
    if (site === "SMI") {
      setSecteur("IMITER 1");
      setChantier("1328 AC, 1203 AC");
      setPersonnes("Un mineur et son aide (Mr.Imaghri et Mr.Ouhdi)");
      setObjet("Contrôle des terrains et sensibilisations");
      setTravaux("Forage (relevage des bosses)");
    } else {
      setSecteur(config.secteurs[0] || "");
      setChantier("Chantier Principal");
      setPersonnes("");
      setObjet("Visite de sécurité terrain");
      setTravaux("Forage / Abattage");
    }
  }, [site]);

  // 2. Compute dynamic checklist compilation and keep chantiers in sync
  useEffect(() => {
    if (isEdit && firstMount.current) {
      firstMount.current = false;
      return;
    }
    const config = db.getSiteConfig(site);
    const activeChs = chsSeparated();
    const compiled = compileChecklistToSections(
      config.checklist,
      activeChs,
      secteur,
    );

    setSections((prev) => {
      if (!prev || prev.length === 0) return compiled;
      return compiled.map((newSec) => {
        const matchingPrevSec = prev.find((p) => p.title === newSec.title);
        return {
          ...newSec,
          items: newSec.items.map((newItem) => {
            const matchingPrevItem = matchingPrevSec?.items.find(
              (pi) =>
                pi.conformeDefault === newItem.conformeDefault &&
                pi.ecartDefault === newItem.ecartDefault,
            );

            const nextStatuses: Record<
              string,
              { conforme: boolean; commentaire: string }
            > = {};
            activeChs.forEach((ch) => {
              if (matchingPrevItem?.chantiersStatuses?.[ch]) {
                nextStatuses[ch] = matchingPrevItem.chantiersStatuses[ch];
              } else {
                nextStatuses[ch] = {
                  conforme: true,
                  commentaire: newItem.conformeDefault || "Sain et fonctionnel",
                };
              }
            });

            return {
              ...newItem,
              chantiersStatuses: nextStatuses,
            };
          }),
        };
      });
    });
  }, [site, secteur, chantier]);

  const toggleItem = (sIdx: number, iIdx: number) => {
    const nextArr = [...sections];
    const item = nextArr[sIdx].items[iIdx] as any;
    const newConforme = !item.conforme;
    item.conforme = newConforme;
    item.commentaire = newConforme
      ? item.conformeDefault || "Conforme"
      : item.ecartDefault || "Écart";
    setSections(nextArr);
  };

  const updateItemComment = (sIdx: number, iIdx: number, text: string) => {
    const nextArr = [...sections];
    nextArr[sIdx].items[iIdx].commentaire = text;
    setSections(nextArr);
  };

  const loadPreset = () => {
    const config = db.getSiteConfig(site);
    const activeChs = chsSeparated();
    const compiled = compileChecklistToSections(
      config.checklist,
      activeChs,
      secteur,
    );
    setSections(compiled);

    if (site === "SMI") {
      setSecteur("IMITER 1");
      setChantier("1328 AC, 1203 AC");
      setPersonnes("Un mineur et son aide (Mr.Imaghri et Mr.Ouhdi)");
      setObjet("Contrôle des terrains et sensibilisations");
      setTravaux("Forage (relevage des bosses)");
    } else {
      setSecteur(config.secteurs[0] || "");
      setChantier("Chantier Principal");
      setPersonnes("");
      setObjet("Visite de sécurité terrain");
      setTravaux("Forage / Abattage");
    }
  };

  const handleSave = () => {
    const activeChantiers = chsSeparated();
    let totalEvaluated = 0;
    let totalConforme = 0;

    sections.forEach((sec) => {
      sec.items.forEach((item) => {
        activeChantiers.forEach((ch) => {
          totalEvaluated++;
          const chStatus = item.chantiersStatuses?.[ch] || {
            conforme: item.conforme,
          };
          if (chStatus.conforme) {
            totalConforme++;
          }
        });
      });
    });

    const score =
      totalEvaluated > 0
        ? Math.round((totalConforme / totalEvaluated) * 100)
        : 100;

    const auditId = isEdit && auditToEdit ? auditToEdit.id : crypto.randomUUID();
    
    // Helper function to update worker points in database
    const updateTravailleurPoints = (
      newPointages: AuditPointage[],
      oldPointages: AuditPointage[] = [],
      aId: string,
      dateStr: string,
      auditedBy: string,
    ) => {
      const currentTravailleurs = db.getTravailleurs();
      
      // 1. Rollback old points
      oldPointages.forEach((oldP) => {
        const trav = currentTravailleurs.find((t) => t.id === oldP.travailleurId || t.matricule === oldP.matricule);
        if (trav) {
          trav.points = (trav.points || 0) - oldP.point;
          if (trav.pointsExplanations) {
            trav.pointsExplanations = trav.pointsExplanations.filter(
              (exp) => exp.auditId !== aId,
            );
          }
        }
      });

      // 2. Apply new points
      newPointages.forEach((newP) => {
        const trav = currentTravailleurs.find((t) => t.id === newP.travailleurId || t.matricule === newP.matricule);
        if (trav) {
          trav.points = (trav.points || 0) + newP.point;
          if (!trav.pointsExplanations) trav.pointsExplanations = [];
          
          // Only push explanation if it is not already logged for this audit to prevent duplicates
          const alreadyLogged = trav.pointsExplanations.some(e => e.auditId === aId);
          if (!alreadyLogged) {
            trav.pointsExplanations.push({
              date: dateStr,
              point: newP.point,
              rating: newP.rating,
              explanation: newP.explanation || `Pointage ${newP.rating} - Esprit de Sécurité`,
              auditId: aId,
              auditeur: auditedBy,
            });
          }
        }
      });

      db.save("travailleurs", currentTravailleurs);
    };

    if (isEdit && auditToEdit) {
      db.updateAudit(auditToEdit.id, {
        site,
        secteur: secteur,
        chantier,
        personnesRencontrees: personnes,
        objetVisite: objet,
        typeTravaux: travaux,
        date,
        auditeur,
        score,
        sections,
        poste,
        pointages: pointagesList,
      });
      updateTravailleurPoints(pointagesList, auditToEdit.pointages || [], auditToEdit.id, date, auditeur);
    } else {
      db.addAudit({
        id: auditId,
        site,
        secteur: secteur,
        chantier,
        personnesRencontrees: personnes,
        objetVisite: objet,
        typeTravaux: travaux,
        date,
        auditeur,
        score,
        sections,
        synced: false,
        poste,
        pointages: pointagesList,
      });
      updateTravailleurPoints(pointagesList, [], auditId, date, auditeur);
    }

    // Auto-generate CAPAs for high-criticality non-conformities (Requirement 4)
    sections.forEach((sec) => {
      sec.items.forEach((item) => {
        activeChantiers.forEach((ch) => {
          const chStatus = item.chantiersStatuses?.[ch] || {
            conforme: item.conforme,
            commentaire: item.commentaire,
          };
          if (!chStatus.conforme) {
            const labelLower = item.label.toLowerCase();
            const catLower = sec.title.toLowerCase();
            const isHighCriticality =
              catLower.includes("soutènement") ||
              catLower.includes("génie minier") ||
              labelLower.includes("purge") ||
              labelLower.includes("bloc") ||
              labelLower.includes("boulon") ||
              labelLower.includes("gaz") ||
              labelLower.includes("électr") ||
              labelLower.includes("ventil") ||
              labelLower.includes("radon");

            if (isHighCriticality) {
              const labelSanitized = item.label.substring(0, 15).replace(/[^a-zA-Z0-9]/g, "-");
              const capaId = `capa-${auditId}-${labelSanitized}-${ch}`;
              db.addPlanAction({
                id: capaId,
                description: `CAPA Auto (Audit ${site} - ${secteur} - Chantier ${ch}) : ${item.label}. Écart constaté : ${chStatus.commentaire || item.ecartDefault || "Non conforme"}`,
                responsable: "Superviseur de Secteur / Chef de Chantier",
                delai: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0], // 3 jours de délai
                statut: "A FAIRE",
                originId: auditId,
                originType: "AUDIT",
                site: site,
                createdAt: new Date().toISOString()
              } as any);
            }
          }
        });
      });
    });

    onSuccess();
  };

  return (
    <div className="p-6 bg-white rounded-t-[2.5rem] shadow-2xl space-y-8 pb-12 max-w-4xl mx-auto border border-gray-100">
      {/* Header Form */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-4 bg-hydro text-white rounded-2xl shadow-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-gray-900 tracking-tighter uppercase">
              {isEdit ? "Modification de l'Audit" : "Nouvel Audit de Terrain"}
            </h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              {isEdit
                ? `Modification du rapport SMI - Chantier ${auditToEdit?.chantier}`
                : "Rédaction de rapport de visite de conformité"}
            </p>
          </div>
        </div>

        {/* Quick Presets Loader */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => loadPreset()}
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer hover:bg-slate-800 transition shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-hydro" /> Recharger le Modèle
            original
          </button>
        </div>
      </div>

      {/* Inputs block */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Site / Compagnie
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800"
            value={site}
            onChange={(e) => setSite(e.target.value as any)}
          >
            {SITES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Secteur Mine (Liste des Zones)
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800 uppercase"
            value={secteur}
            onChange={(e) => setSecteur(e.target.value)}
          >
            {db.getSiteConfig(site).secteurs.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
            {db.getSiteConfig(site).secteurs.length === 0 && (
              <option value="">Aucun secteur configuré</option>
            )}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Chantier d'inspection (Ex: 1328 AC)
          </label>
          <input
            type="text"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-red-700"
            value={chantier}
            onChange={(e) => setChantier(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Poste de Travail (Équipe)
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800 uppercase"
            value={poste}
            onChange={(e) => setPoste(e.target.value)}
          >
            <option value="Premier Poste">Premier Poste (Poste 1)</option>
            <option value="Deuxième Poste">Deuxième Poste (Poste 2)</option>
            <option value="Troisième Poste">Troisième Poste (Poste 3)</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Date & Heure de Visite
          </label>
          <input
            type="datetime-local"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-medium text-slate-800"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Object de visite
          </label>
          <input
            type="text"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-medium text-slate-800"
            value={objet}
            onChange={(e) => setObjet(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Type de Travaux
          </label>
          <input
            type="text"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-medium text-slate-800"
            value={travaux}
            onChange={(e) => setTravaux(e.target.value)}
          />
        </div>

        <div className="space-y-4 md:col-span-2 pt-4 border-t border-dashed border-gray-150">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">
              Personnes rencontrées & Pointage de Sécurité (Challenge Homme du Mois)
            </label>
            <p className="text-[10px] text-slate-500 font-semibold mb-3">
              Le pointage est automatiquement comptabilisé pour désigner "L'homme de Sécurité du Mois". 
              Sélectionnez d'abord l'effectif, puis attribuez le pointage de comportement.
            </p>
          </div>

          {/* Quick Selection: Local Sector Workers */}
          <div className="space-y-2">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
              Effectif du secteur actuel ({secteur || 'Souterrain'}) ({(() => {
                const tw = db.getTravailleurs() || [];
                return tw.filter(w => w.site === site && (secteur ? w.secteur === secteur : true)).length;
              })()}) :
            </p>
            {(() => {
              const tw = db.getTravailleurs() || [];
              const locals = tw.filter(w => w.site === site && (secteur ? w.secteur === secteur : true));
              
              if (locals.length > 0) {
                return (
                  <div className="flex flex-wrap gap-2">
                    {locals.map((w) => {
                      const isSelected = pointagesList.some(p => p.travailleurId === w.id);
                      return (
                        <button
                          key={w.id}
                          type="button"
                          disabled={isSelected}
                          onClick={() => {
                            const newP: AuditPointage = {
                              travailleurId: w.id,
                              nomComplet: `${w.prenom} ${w.nom}`,
                              matricule: w.matricule,
                              rating: 'Moyen',
                              point: 0,
                              explanation: ''
                            };
                            setPointagesList([...pointagesList, newP]);
                          }}
                          className={`text-[10px] font-bold px-3 py-1.5 rounded-full border transition-all ${
                            isSelected
                              ? "bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed"
                              : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700 active:scale-95"
                          }`}
                        >
                          + {w.prenom} {w.nom} ({w.matricule})
                        </button>
                      );
                    })}
                  </div>
                );
              }
              return (
                <p className="text-[10px] text-amber-600 font-semibold italic">
                  Aucun effectif pré-enregistré sur le secteur {secteur}. Sélectionnez "Ouvrir la recherche" pour chercher d'autres mines.
                </p>
              );
            })()}
          </div>

          {/* Search other workers */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-700 uppercase tracking-wider">
                Chercher d'autres collaborateurs (Tous sites/secteurs)
              </span>
              <button
                type="button"
                onClick={() => setShowAllWorkersSearch(!showAllWorkersSearch)}
                className="text-[10px] text-hydro font-black uppercase hover:underline"
              >
                {showAllWorkersSearch ? "Masquer la recherche" : "Ouvrir la recherche"}
              </button>
            </div>

            {showAllWorkersSearch && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Saisissez un nom, prénom ou matricule pour chercher..."
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800"
                  value={searchWorkerQuery}
                  onChange={(e) => setSearchWorkerQuery(e.target.value)}
                />
                
                {/* Search result suggestions */}
                {searchWorkerQuery.trim().length > 0 && (
                  <div className="bg-white border border-slate-100 rounded-xl divide-y divide-slate-50 shadow-sm max-h-40 overflow-y-auto">
                    {(() => {
                      const query = searchWorkerQuery.toLowerCase().trim();
                      const tw = db.getTravailleurs() || [];
                      const matches = tw.filter(w => 
                        (w.prenom + ' ' + w.nom).toLowerCase().includes(query) ||
                        w.matricule.toLowerCase().includes(query)
                      );
                      
                      if (matches.length === 0) {
                        return (
                          <div className="p-3 text-center">
                            <p className="text-[10px] text-slate-400 font-medium mb-1">Aucun collaborateur trouvé.</p>
                            <button
                              type="button"
                              onClick={() => {
                                // Create a custom ad-hoc pointage with random UUID
                                const adHocId = crypto.randomUUID();
                                const adHocWorker: Travailleur = {
                                  id: adHocId,
                                  nom: searchWorkerQuery.toUpperCase(),
                                  prenom: "Ouvrier",
                                  poste: "Équipe",
                                  site: site,
                                  secteur: secteur || "Chantier",
                                  matricule: "HM-EXT-" + Math.floor(100 + Math.random() * 900),
                                  actif: true,
                                  points: 0,
                                  pointsExplanations: []
                                };
                                db.addTravailleur(adHocWorker);
                                if (!pointagesList.some(p => p.travailleurId === adHocId)) {
                                  setPointagesList([...pointagesList, {
                                    travailleurId: adHocId,
                                    nomComplet: `${adHocWorker.prenom} ${adHocWorker.nom}`,
                                    matricule: adHocWorker.matricule,
                                    rating: 'Moyen',
                                    point: 0,
                                    explanation: ''
                                  }]);
                                }
                                setSearchWorkerQuery("");
                              }}
                              className="text-[10px] bg-indigo-50 border border-indigo-150 text-indigo-700 font-bold px-3 py-1.5 rounded-lg hover:bg-indigo-100"
                            >
                              Ajouter "{searchWorkerQuery}" comme nouveau collaborateur
                            </button>
                          </div>
                        );
                      }
                      
                      return matches.map(w => {
                        const isSelected = pointagesList.some(p => p.travailleurId === w.id);
                        return (
                          <button
                            key={w.id}
                            type="button"
                            disabled={isSelected}
                            onClick={() => {
                              if (!isSelected) {
                                setPointagesList([...pointagesList, {
                                  travailleurId: w.id,
                                  nomComplet: `${w.prenom} ${w.nom}`,
                                  matricule: w.matricule,
                                  rating: 'Moyen',
                                  point: 0,
                                  explanation: ''
                                }]);
                              }
                              setSearchWorkerQuery("");
                            }}
                            className="w-full text-left p-3 hover:bg-slate-50 flex justify-between items-center transition-all disabled:opacity-40"
                          >
                            <div>
                              <p className="text-xs font-bold text-slate-800">{w.prenom} {w.nom}</p>
                              <p className="text-[9px] text-slate-400 font-semibold uppercase">{w.poste} • Site: {w.site} ({w.secteur || 'Autre'})</p>
                            </div>
                            <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                              {w.matricule}
                            </span>
                          </button>
                        );
                      });
                    })()}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* List of currently pointed of Esprit de Sécurité */}
          {pointagesList.length > 0 && (
            <div className="space-y-3">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1">
                Collaborateurs audités & Pointage de Comportement ({pointagesList.length}) :
              </p>
              <div className="space-y-3">
                {pointagesList.map((p, idx) => {
                  const tw = db.getTravailleurs() || [];
                  const resolvedW = tw.find(w => w.id === p.travailleurId);
                  return (
                    <div key={idx} className="bg-white p-4 rounded-2xl border border-gray-150/80 shadow-sm flex flex-col gap-3">
                      <div className="flex justify-between items-center bg-slate-50/50 p-2 rounded-xl border border-slate-100">
                        <div>
                          <span className="bg-[#e82127]/10 text-[#e82127] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase mr-2 font-mono">
                            {p.matricule || 'N/A'}
                          </span>
                          <span className="text-xs font-black text-slate-800 uppercase">
                            {p.nomComplet}
                          </span>
                          <span className="text-[10px] text-slate-400 italic font-medium ml-2">
                            ({resolvedW?.secteur || secteur || 'Chantier'})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPointagesList(pointagesList.filter((_, i) => i !== idx));
                          }}
                          className="text-red-500 hover:text-red-700 text-xs font-bold px-2 py-1"
                        >
                          Retirer
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase">
                            Esprit de Sécurité (Pointage) :
                          </label>
                          <select
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:ring-1 focus:ring-hydro"
                            value={p.rating}
                            onChange={(e) => {
                              const val = e.target.value;
                              let pts = 0;
                              if (val === 'Excellent') pts = 1;
                              if (val === 'Moyen') pts = 0;
                              if (val === 'Avertissement verbal') pts = -1;
                              if (val === 'Avertissement écrit') pts = -2;
                              
                              const newList = [...pointagesList];
                              newList[idx] = { ...newList[idx], rating: val, point: pts };
                              setPointagesList(newList);
                            }}
                          >
                            <option value="Excellent">Excellent (+1 point)</option>
                            <option value="Moyen">Moyen (+0 points)</option>
                            <option value="Avertissement verbal">Avertissement verbal (-1 point)</option>
                            <option value="Avertissement écrit">Avertissement écrit (-2 points)</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase">
                            Explication (Motif) :
                          </label>
                          <input
                            type="text"
                            placeholder="Saisissez les explications / circonstances observées..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 placeholder:text-slate-400 focus:ring-1 focus:ring-hydro"
                            value={p.explanation}
                            onChange={(e) => {
                              const newList = [...pointagesList];
                              newList[idx] = { ...newList[idx], explanation: e.target.value };
                              setPointagesList(newList);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Legacy Summary View & backup direct inputs */}
          <div className="space-y-1 bg-amber-50/20 p-4 rounded-2xl border border-amber-100/40">
            <label className="text-[9px] font-black text-amber-800 uppercase ml-1 flex items-center gap-1.5 font-bold">
              <span>⚠️</span> Copie brute de l'entête : personnes rencontrées
            </label>
            <input
              type="text"
              readOnly={pointagesList.length > 0}
              placeholder="Sélectionnez les salariés dans la liste ci-dessus"
              className="w-full bg-white/70 border border-gray-150 rounded-xl px-4 py-3 text-xs font-semibold text-slate-600 focus:outline-none"
              value={personnes}
              onChange={(e) => setPersonnes(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Checklist section */}
      <div className="space-y-6 pt-4 border-t border-gray-100">
        <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest pl-1 border-l-4 border-hydro ml-1">
          Grille d'Évaluation Opérationnelle
        </h4>

        <div className="space-y-8">
          {sections.map((section, sIdx) => {
            const activeChs = chsSeparated();
            return (
              <div
                key={sIdx}
                className="space-y-4 bg-slate-50 p-5 rounded-3xl border border-slate-100"
              >
                <div className="flex justify-between items-center px-1 ml-1">
                  <p className="text-[10px] font-black text-hydro uppercase tracking-widest">
                    {section.title}
                  </p>
                </div>

                {activeChs.length <= 1 ? (
                  // Traditional list when only 1 chantier is configured
                  <div className="space-y-3">
                    {section.items.map((item, iIdx) => (
                      <div
                        key={iIdx}
                        className="bg-white p-5 rounded-3xl border border-gray-150/80 flex flex-col sm:flex-row sm:items-center gap-4 shadow-sm pb-5"
                      >
                        <div className="flex-1">
                          <span className="text-xs font-black text-slate-800 uppercase tracking-tight block mb-2">
                            {item.label}
                          </span>
                          <input
                            type="text"
                            placeholder="Note/Commentaire de visite (OK, Écart, etc.)"
                            value={item.commentaire || ""}
                            onChange={(e) =>
                              updateItemComment(sIdx, iIdx, e.target.value)
                            }
                            className="w-full bg-slate-50 border border-gray-150 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-hydro text-slate-800"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleItem(sIdx, iIdx)}
                          className={`px-4 py-3 rounded-xl text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition ${
                            item.conforme
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100/55"
                              : "bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100/55"
                          }`}
                        >
                          {item.conforme ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : (
                            <AlertTriangle className="w-4 h-4" />
                          )}
                          {item.conforme ? "Conforme" : "Écart"}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  // Responsive HTML Table for Multi-Chantier Column-wise adding layout
                  <div className="overflow-x-auto border border-gray-150 rounded-3xl bg-white shadow-sm">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100/80 border-b border-gray-200">
                          <th className="p-4 text-[10px] font-black text-slate-700 uppercase tracking-wider min-w-[260px]">
                            Point de Contrôle
                          </th>
                          {activeChs.map((ch, idx) => (
                            <th
                              key={idx}
                              className="p-4 text-[10px] font-black text-rose-700 uppercase tracking-wider text-center min-w-[160px] border-l border-gray-150 bg-rose-50/20"
                            >
                              Chantier : {ch}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-150">
                        {section.items.map((item, iIdx) => {
                          return (
                            <tr
                              key={iIdx}
                              className="hover:bg-slate-50/50 transition"
                            >
                              <td className="p-4 align-middle">
                                <div className="text-xs font-black text-slate-800 uppercase tracking-tight">
                                  {item.label}
                                </div>
                              </td>
                              {activeChs.map((ch, idx) => {
                                const chStatus = item.chantiersStatuses?.[
                                  ch
                                ] || {
                                  conforme: true,
                                  commentaire: item.conformeDefault || "",
                                };
                                const isConforme = chStatus.conforme;
                                return (
                                  <td
                                    key={idx}
                                    className="p-4 text-center space-y-2 align-middle border-l border-gray-150 bg-slate-50/20"
                                  >
                                    <div className="flex justify-center">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const nextArr = [...sections];
                                          const it = nextArr[sIdx].items[iIdx];
                                          if (!it.chantiersStatuses)
                                            it.chantiersStatuses = {};
                                          if (!it.chantiersStatuses[ch]) {
                                            it.chantiersStatuses[ch] = {
                                              conforme: !isConforme,
                                              commentaire: isConforme
                                                ? it.ecartDefault || "Écart"
                                                : it.conformeDefault ||
                                                  "Sain et fonctionnel",
                                            };
                                          } else {
                                            const curMode =
                                              it.chantiersStatuses[ch].conforme;
                                            it.chantiersStatuses[ch].conforme =
                                              !curMode;
                                            it.chantiersStatuses[
                                              ch
                                            ].commentaire = !curMode
                                              ? it.conformeDefault ||
                                                "Sain et fonctionnel"
                                              : it.ecartDefault || "Écart";
                                          }

                                          // Combined state fallback calculations
                                          const chList = chsSeparated();
                                          it.conforme = chList.every(
                                            (c) =>
                                              it.chantiersStatuses?.[c]
                                                ?.conforme ?? it.conforme,
                                          );
                                          it.commentaire = chList
                                            .map((c) => {
                                              const cCom =
                                                it.chantiersStatuses?.[c]
                                                  ?.commentaire;
                                              return cCom
                                                ? `[${c}]: ${cCom}`
                                                : "";
                                            })
                                            .filter(Boolean)
                                            .join(" | ");

                                          setSections(nextArr);
                                        }}
                                        className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition ${
                                          isConforme
                                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100/50"
                                            : "bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100/50"
                                        }`}
                                      >
                                        {isConforme ? (
                                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                                        ) : (
                                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                                        )}
                                        {isConforme ? "Conforme" : "Écart"}
                                      </button>
                                    </div>
                                    <div>
                                      <input
                                        type="text"
                                        placeholder="Observations..."
                                        value={chStatus.commentaire || ""}
                                        onChange={(e) => {
                                          const nextArr = [...sections];
                                          const it = nextArr[sIdx].items[iIdx];
                                          if (!it.chantiersStatuses)
                                            it.chantiersStatuses = {};
                                          if (!it.chantiersStatuses[ch]) {
                                            it.chantiersStatuses[ch] = {
                                              conforme: isConforme,
                                              commentaire: e.target.value,
                                            };
                                          } else {
                                            it.chantiersStatuses[
                                              ch
                                            ].commentaire = e.target.value;
                                          }

                                          // Combine comments
                                          const chList = chsSeparated();
                                          it.commentaire = chList
                                            .map((c) => {
                                              const cCom =
                                                it.chantiersStatuses?.[c]
                                                  ?.commentaire;
                                              return cCom
                                                ? `[${c}]: ${cCom}`
                                                : "";
                                            })
                                            .filter(Boolean)
                                            .join(" | ");

                                          setSections(nextArr);
                                        }}
                                        className="w-full max-w-[150px] mx-auto text-center bg-white border border-gray-200 px-2 py-1.5 rounded-xl text-[9.5px] font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-hydro"
                                      />
                                    </div>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        className="w-full py-5 bg-hydro text-white font-black rounded-3xl shadow-xl uppercase tracking-[0.2em] hover:bg-hydro-dark active:scale-95 cursor-pointer transition-all text-xs"
      >
        {isEdit
          ? "Enregistrer les modifications"
          : "Valider et Enregistrer le Rapport de Visite"}
      </button>
    </div>
  );
}

function SettingsModule({
  user,
  setUser,
  onSuccess,
  messagesOfficiels = [],
  messagesReponses = [],
}: {
  user: UserProfile;
  setUser: (u: UserProfile) => void;
  onSuccess?: (m: string) => void;
  messagesOfficiels?: MessageOfficiel[];
  messagesReponses?: MessageReponse[];
}) {
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [site, setSite] = useState(user.site);

  const [accounts, setAccounts] = useState<any[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<"PROFIL" | "ACCES" | "HEURES" | "CHANTIERS" | "MESSAGERIE" | "CYBER" | "IA_ANALYSE">("PROFIL");

  // Cybersecurity Admin States
  const [securityThreats, setSecurityThreats] = useState<SecurityThreat[]>([]);
  const [selectedThreatDetails, setSelectedThreatDetails] = useState<SecurityThreat | null>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [bannedList, setBannedList] = useState<BannedUser[]>([]);
  const [threatFilterSeverity, setThreatFilterSeverity] = useState<string>("TOUS");
  const [threatFilterType, setThreatFilterType] = useState<string>("TOUS");
  const [banEmail, setBanEmail] = useState("");
  const [banReason, setBanReason] = useState("");
  const [selectedTraceUser, setSelectedTraceUser] = useState<string>("TOUS");
  const [selectedLeaderboardUser, setSelectedLeaderboardUser] = useState<string | null>(null);
  const [leaderboardMonthFilter, setLeaderboardMonthFilter] = useState<string>("TOUS");

  const isSuperAdmin = (user as any).actualRole === "SUPER_ADMIN" || (user.role as string) === "SUPER_ADMIN" || (user as any).email === "yahyaouzrirou@gmail.com" || user.name === "Ouzrirou Yahya";
  const isUserAdmin = !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));

  // Load real-time stats for Cybersecurity
  useEffect(() => {
    if (!isSuperAdmin) return;
    setSecurityThreats(db.getSecurityThreats());
    setBannedList(db.getBannedUsers());

    const unsubThreats = db.onSecurityThreatsChange(() => {
      setSecurityThreats(db.getSecurityThreats());
    });
    const unsubBanned = db.onBannedUsersChange(() => {
      setBannedList(db.getBannedUsers());
    });

    // Listen to audit logs for Module 4/5 view
    const auditLogsRef = collection(firestore, "auditLogs");
    const unsubAudits = onSnapshot(auditLogsRef, (snap) => {
      const logs: any[] = [];
      snap.forEach((doc) => {
        logs.push({ id: doc.id, ...doc.data() });
      });
      // Sort by timestamp desc
      logs.sort((a, b) => {
        const tA = (a.timestamp && a.timestamp.seconds) || (a.timestamp && a.timestamp.getTime ? a.timestamp.getTime() / 1000 : 0) || 0;
        const tB = (b.timestamp && b.timestamp.seconds) || (b.timestamp && b.timestamp.getTime ? b.timestamp.getTime() / 1000 : 0) || 0;
        return tB - tA;
      });
      setAuditLogs(logs);
    });

    return () => {
      unsubThreats();
      unsubBanned();
      unsubAudits();
    };
  }, [isSuperAdmin]);

  const handleBanUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!banEmail.trim() || !banReason.trim()) return;
    try {
      await db.rawBanEmail(banEmail.trim().toLowerCase(), banReason.trim(), (user as any).email || user.name, true);
      setBanEmail("");
      setBanReason("");
      alert(`L'utilisateur ${banEmail} a été banni avec succès.`);
    } catch (e: any) {
      alert(`Erreur lors du bannissement: ${e.message}`);
    }
  };

  const handleUnbanUser = async (email: string) => {
    if (!confirm(`Voulez-vous réhabiliter (débannir) ${email} ?`)) return;
    try {
      await db.rawUnbanEmail(email);
      alert(`L'utilisateur ${email} a été réhabilité.`);
    } catch (e: any) {
      alert(`Erreur lors du débannissement: ${e.message}`);
    }
  };

  const [msgTitre, setMsgTitre] = useState("");
  const [msgContenu, setMsgContenu] = useState("");
  const [msgImportance, setMsgImportance] = useState<"INFO" | "URGENT" | "CRITIQUE">("INFO");
  const [msgDestinataires, setMsgDestinataires] = useState<"TOUS" | Site>("TOUS");
  const [isSendingMsg, setIsSendingMsg] = useState(false);
  const [composerBanner, setComposerBanner] = useState("");

  const [activeTracksMsgId, setActiveTracksMsgId] = useState<string | null>(null);
  const [activeRepliesMsgId, setActiveRepliesMsgId] = useState<string | null>(null);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgTitre.trim() || !msgContenu.trim()) {
      alert("Veuillez remplir le titre et le contenu du message.");
      return;
    }

    const sanitizedTitre = sanitizeInput(msgTitre.trim());
    const sanitizedContenu = sanitizeInput(msgContenu.trim());

    // Threat detection before submission
    const threatTitre = detectThreat(sanitizedTitre);
    const threatContenu = detectThreat(sanitizedContenu);
    if (threatTitre.isThreat || threatContenu.isThreat) {
      const threatType = threatTitre.isThreat ? threatTitre.type : threatContenu.type;
      const threatField = threatTitre.isThreat ? "msgTitre" : "msgContenu";
      const rawVal = threatTitre.isThreat ? msgTitre : msgContenu;
      
      await db.logSecurityThreat({
        userId: user.id || "unknown",
        userEmail: (user as any).email || "unknown",
        userRole: (user as any).actualRole || user.role || "unknown",
        userSite: user.site || "unknown",
        threatType: threatType,
        field: `settings_messages_${threatField}`,
        rawValue: rawVal,
        sanitizedValue: sanitizeInput(rawVal),
        blocked: true,
        severity: "CRITICAL",
        deviceInfo: navigator.userAgent
      });
      alert(`🚨 ACTIVITÉ SUSPECTE BLOQUÉE\n\nTentative de ${threatType} détectée sur le champ "${threatField}". L'incident a été tracé et signalé à l'administrateur.`);
      return;
    }
    
    setIsSendingMsg(true);
    setComposerBanner("");
    try {
      await db.sendMessageOfficiel({
        titre: sanitizedTitre.slice(0, 100),
        contenu: sanitizedContenu.slice(0, 1000),
        importance: msgImportance,
        auteur: user.name || "Administrateur HSE",
        auteurUid: user.id || "admin",
        destinataires: msgDestinataires,
      });

      // Log HSE Audit Event
      await db.logAuditEvent(
        "ENVOI_MESSAGE_OFFICIEL",
        `Diffusion de message [${msgImportance}] - "${sanitizedTitre.slice(0, 30)}..." vers ${msgDestinataires}`
      );

      // On Success
      const destLabel = msgDestinataires === "TOUS" ? "TOUS LES SITES" : msgDestinataires;
      setComposerBanner(`✓ Message envoyé à ${destLabel}`);
      if (onSuccess) onSuccess(`✓ Message envoyé à ${destLabel}`);
      
      // Clear Form Fields
      setMsgTitre("");
      setMsgContenu("");
      setMsgImportance("INFO");
      setMsgDestinataires("TOUS");
      
      // Clear banner after 3000 ms
      setTimeout(() => {
        setComposerBanner("");
      }, 3000);
    } catch (error) {
      console.error("Error sending official message:", error);
      alert("Erreur lors de la publication du message.");
    } finally {
      setIsSendingMsg(false);
    }
  };

  const loadAccounts = async () => {
    setAccountsLoading(true);
    const list = await db.getAccounts();
    setAccounts(list);
    setAccountsLoading(false);
  };

  const handleUpdateAccount = async (uid: string, field: string, value: any) => {
    let success = false;
    if (field === "active") {
      success = await db.updateAccount(uid, "active", value);
      if (success) {
        // Enregistrer la désactivation ou l'activation manuelle pour distinguer de l'attente initiale
        await db.updateAccount(uid, "deactivatedManually", !value);
      }
    } else {
      success = await db.updateAccount(uid, field, value);
    }

    if (success) {
      db.logAuditEvent(`MODIFICATION_COMPTE_${field.toUpperCase()}`, `${uid}: ${value}`);
      if (onSuccess) onSuccess("Compte mis à jour !");
    } else {
      alert("Erreur lors de la mise à jour");
    }
  };

  const handleApproveUser = async (uid: string, name: string, site: string) => {
    try {
      await db.approveUser(uid);
      if (onSuccess) onSuccess(`Compte approuvé — ${name} a été activé sur ${site}`);
      db.logAuditEvent("APPROBATION_COMPTE", `${name} (${uid}) activé pour site ${site}`);
    } catch (e: any) {
      console.error("Error approving user:", e);
      alert("Erreur lors de l'approbation du compte");
    }
  };

  const handleRejectUser = async (uid: string, name: string) => {
    if (confirm(`Êtes-vous sûr de vouloir refuser et supprimer le compte de ${name} ?`)) {
      try {
        await db.rejectUser(uid);
        if (onSuccess) onSuccess(`Compte refusé — Le compte de ${name} a été supprimé.`);
        db.logAuditEvent("REFUS_COMPTE", `Compte de ${name} (${uid}) a été supprimé.`);
      } catch (e: any) {
        console.error("Error rejecting user:", e);
        alert("Erreur lors du refus du compte");
      }
    }
  };

  useEffect(() => {
    setAccountsLoading(true);
    const unsubscribe = onSnapshot(
      collection(firestore, "accounts"),
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((doc) => {
          list.push({ uid: doc.id, ...doc.data() });
        });
        setAccounts(list);
        setAccountsLoading(false);
      },
      (error) => {
        console.error("Error setting up dynamic accounts listener:", error);
        setAccountsLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const [stats, setStats] = useState<StatsHeures[]>(db.getStatsHeures());
  const [locked, setLocked] = useState<LockedMonth[]>(db.getLockedMonths());
  
  const [hoursFilterSite, setHoursFilterSite] = useState<string>('TOUS');
  const [hoursFilterYear, setHoursFilterYear] = useState<string>('TOUS');

  const [monthToLock, setMonthToLock] = useState(
    new Date().toISOString().slice(0, 7),
  );
  const [siteHours, setSiteHours] = useState<Record<Site, number>>({
    SMI: 0,
    OUMEJRANE: 0,
    KOUDIA: 0,
    OUANSIMI: 0,
    "BOU-AZZER": 0,
  });

  // Site Config variables
  const [configSite, setConfigSite] = useState<Site>("SMI");
  const [currentConfig, setCurrentConfig] = useState<SiteConfig>(
    db.getSiteConfig("SMI"),
  );

  // Sync current config when selected site changes
  useEffect(() => {
    setCurrentConfig(db.getSiteConfig(configSite));
  }, [configSite]);

  // States to add new items
  const [newSector, setNewSector] = useState("");
  const [newItemCategory, setNewItemCategory] = useState(
    "Génie Minier & Soutènement",
  );
  const [newItemLabel, setNewItemLabel] = useState("");
  const [newItemConforme, setNewItemConforme] = useState("");
  const [newItemEcart, setNewItemEcart] = useState("");

  // Handlers
  const handleAddSector = () => {
    const trimmed = newSector.trim();
    if (!trimmed) return;
    if (
      currentConfig.secteurs
        .map((s) => s.toUpperCase())
        .includes(trimmed.toUpperCase())
    ) {
      alert("Ce secteur existe déjà !");
      return;
    }
    const updated: SiteConfig = {
      ...currentConfig,
      secteurs: [...currentConfig.secteurs, trimmed],
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
    setNewSector("");
    if (onSuccess)
      onSuccess(`Secteur "${trimmed}" ajouté avec succès pour ${configSite}`);
  };

  const handleDeleteSector = (secToDelete: string) => {
    if (!confirm(`Voulez-vous supprimer le secteur "${secToDelete}" ?`)) return;
    const updated: SiteConfig = {
      ...currentConfig,
      secteurs: currentConfig.secteurs.filter((s) => s !== secToDelete),
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
    if (onSuccess) onSuccess("Secteur supprimé et sauvegardé");
  };

  const handleAddChecklistItem = () => {
    const trimmedLabel = newItemLabel.trim();
    if (!trimmedLabel) return;
    const newItem: ChecklistItemConfig = {
      id: crypto.randomUUID(),
      category: newItemCategory,
      label: trimmedLabel,
      conformeDefault: newItemConforme.trim() || "Conforme",
      ecartDefault: newItemEcart.trim() || "boulonnage à planifier",
    };
    const updated: SiteConfig = {
      ...currentConfig,
      checklist: [...currentConfig.checklist, newItem],
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
    setNewItemLabel("");
    setNewItemConforme("");
    setNewItemEcart("");
    if (onSuccess) onSuccess("Point de contrôle ajouté et sauvegardé");
  };

  const handleUpdateChecklistItem = (
    id: string,
    field: "label" | "conformeDefault" | "ecartDefault" | "category",
    value: string,
  ) => {
    const updated: SiteConfig = {
      ...currentConfig,
      checklist: currentConfig.checklist.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: value };
        }
        return item;
      }),
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
  };

  const handleDeleteChecklistItem = (idToDelete: string) => {
    if (!confirm("Voulez-vous supprimer ce point de contrôle ?")) return;
    const updated: SiteConfig = {
      ...currentConfig,
      checklist: currentConfig.checklist.filter(
        (item) => item.id !== idToDelete,
      ),
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
    if (onSuccess) onSuccess("Point de contrôle supprimé");
  };

  const refresh = () => {
    setStats(db.getStatsHeures());
    setLocked(db.getLockedMonths());
  };

  useEffect(() => {
    db.onChange(refresh);
  }, []);

  useEffect(() => {
    const hours = db.getStatsHeures().filter((h) => h.periode === monthToLock);
    const newSiteHours = {
      SMI: 0,
      OUMEJRANE: 0,
      KOUDIA: 0,
      OUANSIMI: 0,
      "BOU-AZZER": 0,
    };
    hours.forEach((h) => {
      newSiteHours[h.site] = h.heures;
    });
    setSiteHours(newSiteHours);
  }, [monthToLock]);

  const saveHours = () => {
    SITES.forEach((s) => {
      if (siteHours[s] > 0) {
        db.saveStatsHeure({
          id: `${s}_${monthToLock}`,
          site: s,
          periode: monthToLock,
          heures: siteHours[s],
          joursPerdus: 0,
        });
      }
    });
    refresh();
    alert("Heures enregistrées pour la période " + monthToLock);
  };

  const handleLock = () => {
    if (
      confirm(
        "Voulez-vous clore le mois " +
          monthToLock +
          " ? Cette action protégera les données contre toute modification.",
      )
    ) {
      db.lockMonth(monthToLock, user.name);
      refresh();
      if (onSuccess) onSuccess("Mois " + monthToLock + " clôturé avec succès");
    }
  };

  const handleGenerateMonthly = async () => {
    const data = {
      sites: SITES,
      getSiteStats: (s: Site | "TOUS") => ({
        score: db.getSafetyScore(s, monthToLock),
        tf1: db.getTF1(s, monthToLock),
        tf2: 0,
        daysSinceLast: db.getDaysSinceLastAccident(s, monthToLock),
      }),
      sensibs: db
        .getSensibilisations()
        .filter((s) => s.date && s.date.startsWith(monthToLock)),
      anomalies: db
        .getAnomalies()
        .filter((a) => a.date && a.date.startsWith(monthToLock)),
      events: db
        .getEvenements()
        .filter((e) => e.date && e.date.startsWith(monthToLock)),
      averts: db
        .getAvertissements()
        .filter((a) => a.date && a.date.startsWith(monthToLock)),
      plans: db.getPlanActions(),
      audits: db
        .getAudits()
        .filter((au) => au.date && au.date.startsWith(monthToLock)),
    };
    await generateMonthlyHSEReport(monthToLock, data);
  };

  const pendingCount = accounts.filter(
    (acc) =>
      acc.active === false &&
      acc.email !== "yahyaouzrirou@gmail.com" &&
      !acc.deactivatedManually
  ).length;

  const pendingActivation = accounts.filter(
    (acc) =>
      acc.active === false &&
      acc.email !== "yahyaouzrirou@gmail.com" &&
      !acc.deactivatedManually
  );

  const deactivatedAccounts = accounts.filter(
    (acc) =>
      acc.active === false &&
      acc.email !== "yahyaouzrirou@gmail.com" &&
      acc.deactivatedManually === true
  );

  const activeAccounts = accounts.filter(
    (acc) =>
      acc.active === true || acc.email === "yahyaouzrirou@gmail.com"
  );

  // Stats calculations for Cybersecurity Shield
  const totalThreats = securityThreats.length;
  const threats24h = securityThreats.filter(t => {
    const timestamp = t.timestamp && (t.timestamp as any).toDate ? (t.timestamp as any).toDate() : new Date(t.timestamp);
    return Date.now() - timestamp.getTime() < 86400000;
  });
  const criticalThreats = securityThreats.filter(t => t.severity === "CRITICAL" || t.severity === "HIGH").length;
  
  // Find most targeted field
  const fieldCounts: Record<string, number> = {};
  securityThreats.forEach(t => {
    if (t.field) fieldCounts[t.field] = (fieldCounts[t.field] || 0) + 1;
  });
  let mostTargetedField = "Aucun";
  let maxFieldCount = 0;
  Object.entries(fieldCounts).forEach(([f, count]) => {
    if (count > maxFieldCount) {
      mostTargetedField = f;
      maxFieldCount = count;
    }
  });

  // Filter threats for Cyber Tab and security analysis
  const filteredThreats = securityThreats.filter(t => {
    const matchSeverity = threatFilterSeverity === "TOUS" || t.severity === threatFilterSeverity;
    const matchType = threatFilterType === "TOUS" || t.threatType === threatFilterType;
    return matchSeverity && matchType;
  });

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-slate-900 rounded-xl text-white shadow-lg">
          <Settings className="w-5 h-5" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">
          Administration Système HSE
        </h2>
      </div>

      {/* Sub-tabs bar - Scrollable and responsive */}
      <div 
        className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none" 
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        <button
          onClick={() => setActiveTab("PROFIL")}
          className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
            activeTab === "PROFIL"
              ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-950/20"
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
          }`}
        >
          <User className="w-3.5 h-3.5" />
          MON PROFIL
        </button>

        <button
          onClick={() => setActiveTab("ACCES")}
          className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
            activeTab === "ACCES"
              ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-950/20"
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          ACCÈS {pendingCount > 0 ? `(${pendingCount})` : ""}
        </button>

        <button
          onClick={() => setActiveTab("HEURES")}
          className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
            activeTab === "HEURES"
              ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-950/20"
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          HEURES & CLÔTURES
        </button>

        <button
          onClick={() => setActiveTab("CHANTIERS")}
          className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
            activeTab === "CHANTIERS"
              ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-950/20"
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          CONFIGURATION
        </button>

        <button
          onClick={() => setActiveTab("MESSAGERIE")}
          className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
            activeTab === "MESSAGERIE"
              ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-950/20"
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          MESSAGERIE
        </button>

        {isSuperAdmin && (
          <button
            onClick={() => setActiveTab("CYBER")}
            className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
              activeTab === "CYBER"
                ? "bg-slate-950 border-slate-950 text-red-500 shadow-md shadow-slate-950/20"
                : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-red-505 animate-pulse" />
            🔒 CYBERSÉCURITÉ
          </button>
        )}

        {isSuperAdmin && (
          <button
            onClick={() => setActiveTab("IA_ANALYSE")}
            className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
              activeTab === "IA_ANALYSE"
                ? "bg-slate-950 border-slate-950 text-cyan-400 shadow-md shadow-slate-950/20"
                : "bg-white border-slate-200 text-indigo-500 hover:bg-indigo-50"
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            🤖 EXPERT IA & TRAÇABILITÉ
          </button>
        )}
      </div>

      {/* Tab 1: Mon Profil */}
      {activeTab === "PROFIL" && (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <User className="w-3 h-3 text-hydro" /> Mon Profil Expert
            </h3>
            <button
              onClick={() => db.login()}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[9px] font-black text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
            >
              <img
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                alt=""
                className="w-3 h-3"
              />
              AUTHENTIFICATION GOOGLE
            </button>
          </div>
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-slate-900 text-hydro rounded-2xl flex items-center justify-center text-xl font-black shadow-xl shrink-0">
              {name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            <div className="flex-1 space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">
                  Nom complet
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border-transparent rounded-xl px-4 py-3 text-xs font-black"
                  placeholder="NOM COMPLET"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">
                  Rôle HSE
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full bg-slate-50 border-transparent rounded-xl px-4 py-3 text-[10px] font-black uppercase"
                >
                  <option value="ADMIN_HSE">
                    ADMINISTRATEUR HSE (YAHYA OUZRIROU)
                  </option>
                  <option value="CHEF_SITE">CHEF DE SITE</option>
                  <option value="INSPECTEUR">ANIMATEUR HSE / INSPECTEUR</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">
                  Affectation Site
                </label>
                <select
                  value={site}
                  onChange={(e) => setSite(e.target.value as any)}
                  className="w-full bg-slate-50 border-transparent rounded-xl px-4 py-3 text-[10px] font-black uppercase"
                >
                  <option value="TOUS">TOUS LES SITES</option>
                  {SITES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => {
                  setUser({ ...user, name, role, site: site as any });
                  if (onSuccess)
                    onSuccess("Profil mis à jour : " + name + " (" + role + ")");
                }}
                className="w-full py-2.5 bg-hydro hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer"
              >
                Mettre à jour le profil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Gestion des Accès with automatic snapshot update */}
      {activeTab === "ACCES" && (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-hydro" />
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">
                Gestion de Comptes Souterrains & Rôles
              </h3>
            </div>
            <div className="px-3 py-1 bg-emerald-50 text-emerald-700 font-mono text-[9px] font-bold rounded-lg uppercase select-none flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              Synchronisé en Temps Réel
            </div>
          </div>

          {accountsLoading ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Chargement des comptes utilisateurs depuis Firestore...
            </div>
          ) : (
            <div className="space-y-8">
              {/* Demandes en attente first with Orange/Amber badges */}
              {pendingActivation.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-wider pl-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    Demandes d'activation en attente d'approbation ({pendingActivation.length})
                  </h4>
                  <div className="divide-y divide-slate-100 bg-amber-50/10 border border-amber-200/50 rounded-3xl p-4">
                    {pendingActivation.map((acc: any) => (
                      <div key={acc.uid} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-800">{acc.name}</span>
                            <span className="px-2 py-0.5 rounded-full text-[8px] font-bold font-mono bg-amber-100 text-amber-800 border border-amber-200/40 tracking-wider uppercase animate-pulse">
                              En attente
                            </span>
                          </div>
                          {acc.fonction && (
                            <div className="text-[9px] font-black uppercase text-amber-605 bg-amber-50 px-2 py-0.5 rounded-md inline-block border border-amber-200/30">
                              {acc.fonction}
                            </div>
                          )}
                          <p className="text-[10px] text-slate-400 italic">{acc.email}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          {/* Site assigned */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Site Minier</span>
                            <select
                              value={acc.site || "SMI"}
                              onChange={(e) => handleUpdateAccount(acc.uid, "site", e.target.value)}
                              className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                            >
                              <option value="TOUS">TOUS LES SITES</option>
                              <option value="SMI">SMI</option>
                              <option value="BOU-AZZER">BOU-AZZER</option>
                              <option value="KOUDIA">KOUDIA</option>
                              <option value="OUANSIMI">OUANSIMI</option>
                              <option value="OUMEJRANE">OUMEJRANE</option>
                            </select>
                          </div>

                          {/* Role assigned */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Privilèges</span>
                            <select
                              value={acc.role || "HSE_AGENT"}
                              onChange={(e) => handleUpdateAccount(acc.uid, "role", e.target.value)}
                              className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                            >
                              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                              <option value="ADMIN">ADMIN</option>
                              <option value="HSE_AGENT">HSE_AGENT</option>
                            </select>
                          </div>

                          {/* Options */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Actions d'accès</span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleApproveUser(acc.uid, acc.name, acc.site || "SMI")}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[9px] font-black uppercase cursor-pointer whitespace-nowrap shadow-sm transition-all"
                              >
                                Approuver
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRejectUser(acc.uid, acc.name)}
                                className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 rounded-lg text-[9px] font-black uppercase cursor-pointer whitespace-nowrap transition-all"
                              >
                                Refuser
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl text-center text-xs text-slate-500 font-medium">
                  Aucun compte utilisateur en attente d'approbation.
                </div>
              )}

              {/* Comptes actifs */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-wider pl-1 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Comptes Actifs ({activeAccounts.length})
                </h4>
                <div className="divide-y divide-slate-100 bg-white border border-slate-100 rounded-3xl p-4">
                  {activeAccounts.map((acc: any) => (
                    <div key={acc.uid} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-800">{acc.name}</span>
                          <span className="px-2 py-0.5 rounded-full text-[8px] font-bold font-mono tracking-wider bg-emerald-100 text-emerald-800 uppercase">
                            Compte Actif
                          </span>
                        </div>
                        {acc.fonction && (
                          <div className="text-[9px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md inline-block border border-amber-250/30">
                            {acc.fonction}
                          </div>
                        )}
                        <p className="text-[10px] text-slate-400 italic">{acc.email}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        {/* Site assigned */}
                        <div className="space-y-1">
                          <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Site Minier</span>
                          <select
                            value={acc.site || "SMI"}
                            disabled={acc.email === 'yahyaouzrirou@gmail.com'}
                            onChange={(e) => handleUpdateAccount(acc.uid, "site", e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                          >
                            <option value="TOUS">TOUS LES SITES</option>
                            <option value="SMI">SMI</option>
                            <option value="BOU-AZZER">BOU-AZZER</option>
                            <option value="KOUDIA">KOUDIA</option>
                            <option value="OUANSIMI">OUANSIMI</option>
                            <option value="OUMEJRANE">OUMEJRANE</option>
                          </select>
                        </div>

                        {/* Role assigned (SUPER_ADMIN, ADMIN, HSE_AGENT) */}
                        <div className="space-y-1">
                          <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Privilèges</span>
                          <select
                            value={acc.role || "HSE_AGENT"}
                            disabled={acc.email === 'yahyaouzrirou@gmail.com'}
                            onChange={(e) => handleUpdateAccount(acc.uid, "role", e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                          >
                            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                            <option value="ADMIN">ADMIN</option>
                            <option value="HSE_AGENT">HSE_AGENT</option>
                          </select>
                        </div>

                        {/* Activation Toggle (active: true/false) */}
                        <div className="space-y-1">
                          <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Activation</span>
                          <button
                            type="button"
                            disabled={acc.email === 'yahyaouzrirou@gmail.com'}
                            onClick={() => handleUpdateAccount(acc.uid, "active", !acc.active)}
                            className="px-3 py-1.5 text-[9px] font-bold rounded-lg uppercase cursor-pointer bg-red-50 text-red-600 hover:bg-red-100 border border-red-200/50"
                          >
                            Désactiver
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comptes Désactivés */}
              {deactivatedAccounts.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-red-600 uppercase tracking-wider pl-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    Comptes Désactivés ({deactivatedAccounts.length})
                  </h4>
                  <div className="divide-y divide-slate-100 bg-red-50/5 border border-red-100/50 rounded-3xl p-4">
                    {deactivatedAccounts.map((acc: any) => (
                      <div key={acc.uid} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-800">{acc.name}</span>
                            <span className="px-2 py-0.5 rounded-full text-[8px] font-bold font-mono tracking-wider bg-red-100 text-red-850 uppercase border border-red-200/30">
                              Désactivé
                            </span>
                          </div>
                          {acc.fonction && (
                            <div className="text-[9px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md inline-block border border-amber-250/30">
                              {acc.fonction}
                            </div>
                          )}
                          <p className="text-[10px] text-slate-400 italic">{acc.email}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          {/* Site assigned */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Site Minier</span>
                            <select
                              value={acc.site || "SMI"}
                              onChange={(e) => handleUpdateAccount(acc.uid, "site", e.target.value)}
                              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                            >
                              <option value="TOUS">TOUS LES SITES</option>
                              <option value="SMI">SMI</option>
                              <option value="BOU-AZZER">BOU-AZZER</option>
                              <option value="KOUDIA">KOUDIA</option>
                              <option value="OUANSIMI">OUANSIMI</option>
                              <option value="OUMEJRANE">OUMEJRANE</option>
                            </select>
                          </div>

                          {/* Role assigned */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Privilèges</span>
                            <select
                              value={acc.role || "HSE_AGENT"}
                              onChange={(e) => handleUpdateAccount(acc.uid, "role", e.target.value)}
                              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                            >
                              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                              <option value="ADMIN">ADMIN</option>
                              <option value="HSE_AGENT">HSE_AGENT</option>
                            </select>
                          </div>

                          {/* Activation Toggle */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Activation</span>
                            <button
                              type="button"
                              onClick={() => handleUpdateAccount(acc.uid, "active", true)}
                              className="px-3 py-1.5 text-[9px] font-bold rounded-lg uppercase cursor-pointer bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200"
                            >
                              Réactiver
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Heures de Travail & Clôture */}
      {activeTab === "HEURES" && (
        <div className="space-y-8 animate-fade-in">
          {/* Saisie heures block */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-3 h-3 text-orange-500" /> Saisie des Heures & Clôture
              </h3>
              <input
                type="month"
                value={monthToLock}
                onChange={(e) => setMonthToLock(e.target.value)}
                className="bg-slate-50 border-transparent rounded-lg px-3 py-1.5 text-[9px] font-black"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {SITES.map((s) => (
                <div key={s} className="p-3 bg-slate-50 rounded-xl space-y-1">
                  <p className="text-[8px] font-black text-slate-400 uppercase">
                    {s}
                  </p>
                  <input
                    type="number"
                    placeholder="H. Travail"
                    className="w-full bg-white border border-slate-100 rounded-lg px-3 py-2 text-[10px] font-black"
                    value={siteHours[s] || 0}
                    onChange={(e) =>
                      setSiteHours({
                        ...siteHours,
                        [s]: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={saveHours}
                className="flex-1 py-4 bg-slate-800 hover:bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <ClipboardCheck className="w-4 h-4" /> Sauver Heures
              </button>
              <button
                onClick={handleLock}
                disabled={db.isMonthLocked(monthToLock + "-01")}
                className={`flex-1 py-4 border-2 text-[9px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  db.isMonthLocked(monthToLock + "-01")
                    ? "border-emerald-100 bg-emerald-50 text-emerald-500 cursor-not-allowed"
                    : "border-slate-100 bg-white text-slate-400 hover:border-mines hover:text-mines"
                }`}
              >
                <ShieldCheck className="w-4 h-4" />{" "}
                {db.isMonthLocked(monthToLock + "-01")
                  ? "MOIS CLÔTURÉ"
                  : "CLÔTURER MOIS"}
              </button>
            </div>
          </div>

          {/* Historique block */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
              <div className="space-y-1">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <ClipboardCheck className="w-3.5 h-3.5 text-mines" /> Historique des Saisies & Clôtures
                </h3>
                <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                  Consulter, filtrer et gérer les heures de travail par chantier
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {/* Filter by Site */}
                <select
                  value={hoursFilterSite}
                  onChange={(e) => setHoursFilterSite(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[9px] font-black uppercase text-slate-700 outline-none"
                >
                  <option value="TOUS">CHANTIER: TOUS</option>
                  {SITES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>

                {/* Filter by Year */}
                <select
                  value={hoursFilterYear}
                  onChange={(e) => setHoursFilterYear(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[9px] font-black uppercase text-slate-700 outline-none"
                >
                  <option value="TOUS">ANNÉE: TOUTES</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-100">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Chantier</th>
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Période</th>
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Heures de Travail</th>
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Statut Clôture</th>
                    {user.role === 'ADMIN_HSE' && <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {stats.filter(s => {
                    const sSite = hoursFilterSite === 'TOUS' || s.site === hoursFilterSite;
                    const sYear = hoursFilterYear === 'TOUS' || s.periode.startsWith(hoursFilterYear);
                    return sSite && sYear;
                  }).sort((a,b) => b.periode.localeCompare(a.periode) || a.site.localeCompare(b.site))
                  .map((st) => {
                    const isLocked = locked.some(l => l.periode === st.periode);
                    return (
                      <tr key={st.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4 text-xs font-black text-slate-900">{st.site}</td>
                        <td className="py-3 px-4 text-xs font-medium text-slate-600 font-mono">{st.periode}</td>
                        <td className="py-3 px-4 text-xs font-black text-slate-800">{st.heures.toLocaleString()} h</td>
                        <td className="py-3 px-4">
                          {isLocked ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[8px] font-black uppercase tracking-wider">
                              <CheckCircle className="w-3 h-3" /> Clôturé
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 text-orange-600 text-[8px] font-black uppercase tracking-wider">
                              <Clock className="w-3 h-3" /> Disponible
                            </span>
                          )}
                        </td>
                        {user.role === 'ADMIN_HSE' && (
                          <td className="py-3 px-4 text-right">
                            <button
                              disabled={isLocked}
                              onClick={async () => {
                                if (window.confirm(`Voulez-vous supprimer l'enregistrement des heures de ${st.site} pour ${st.periode} ?`)) {
                                  await db.deleteStatsHeure(st.id);
                                  refresh();
                                  if (onSuccess) onSuccess("Enregistrement d'heures supprimé.");
                                }
                              }}
                              className={`p-1.5 rounded-lg border transition-all ${
                                isLocked 
                                  ? 'border-slate-100 text-slate-200 cursor-not-allowed' 
                                  : 'border-rose-200 text-rose-500 hover:bg-rose-50 cursor-pointer'
                              }`}
                              title={isLocked ? "Verrouillé car le mois est clôturé" : "Supprimer"}
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {stats.filter(s => {
                    const sSite = hoursFilterSite === 'TOUS' || s.site === hoursFilterSite;
                    const sYear = hoursFilterYear === 'TOUS' || s.periode.startsWith(hoursFilterYear);
                    return sSite && sYear;
                  }).length === 0 && (
                    <tr>
                      <td colSpan={user.role === 'ADMIN_HSE' ? 5 : 4} className="py-8 text-center text-[10px] text-slate-400 font-bold uppercase italic0">
                        Aucune saisie d'heures trouvée pour les filtres sélectionnés
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Configuration Chantiers */}
      {activeTab === "CHANTIERS" && (
        <div className="space-y-8 animate-fade-in">
          {/* Visites of terrain parameters block */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-5">
              <div className="space-y-1">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Settings className="w-3.5 h-3.5 text-mines" /> Paramétrage des Visites de Terrains
                </h3>
                <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                  Zones de travail & Points de contrôle critiques
                </p>
              </div>

              {/* Site tabs selector */}
              <div className="flex flex-wrap gap-1 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                {SITES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setConfigSite(s)}
                    className={`px-4 py-2 text-[9px] font-black uppercase tracking-wider rounded-xl transition cursor-pointer ${
                      configSite === s
                        ? "bg-slate-900 text-white shadow-sm"
                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/50"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Secteurs area */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-mines uppercase tracking-wider flex items-center gap-2 px-1">
                <MapPin className="w-3 h-3" /> Secteurs de la Mine ({configSite})
              </h4>

              <div className="flex flex-wrap gap-2">
                {currentConfig.secteurs.map((sec, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl text-[10px] font-bold uppercase transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer group"
                    onClick={() => handleDeleteSector(sec)}
                    title="Cliquer pour supprimer"
                  >
                    {sec}
                    <Trash2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-rose-500" />
                  </span>
                ))}
                {currentConfig.secteurs.length === 0 && (
                  <p className="text-[10px] text-slate-400 font-bold uppercase italic p-1">
                    Aucun secteur configuré pour ce chantier
                  </p>
                )}
              </div>

              <div className="flex gap-2 max-w-md pt-1">
                <input
                  type="text"
                  placeholder="Ex: IMITER 2, IMITER EST..."
                  value={newSector}
                  onChange={(e) => setNewSector(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-150 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-mines text-slate-800"
                />
                <button
                  onClick={handleAddSector}
                  className="px-4 py-2.5 bg-slate-800 text-white text-[9px] font-black uppercase tracking-wider rounded-xl flex items-center gap-1.5 hover:bg-slate-900 active:scale-95 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Ajouter
                </button>
              </div>
            </div>

            {/* Grille de Contrôle checklist */}
            <div className="space-y-6 pt-4 border-t border-slate-50">
              <h4 className="text-[10px] font-black text-mines uppercase tracking-wider flex items-center gap-2 px-1">
                <CheckCircle className="w-3 h-3" /> Grille de Contrôle ({configSite})
              </h4>

              <div className="space-y-4">
                {[
                  "Aérage & Environnement",
                  "Génie Minier & Soutènement",
                  "Matériels & Équipements de Sécurité",
                  "Risques Généraux",
                ].map((cat) => {
                  const catItems = currentConfig.checklist.filter(
                    (item) => item.category === cat,
                  );
                  return (
                    <div
                      key={cat}
                      className="space-y-2 bg-slate-50/70 p-4 rounded-3xl border border-slate-100"
                    >
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest pl-1">
                        {cat}
                      </p>

                      <div className="space-y-2">
                        {catItems.map((item) => (
                          <div
                            key={item.id}
                            className="bg-white p-3 rounded-2xl border border-slate-150 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
                          >
                            <div className="flex-1 min-w-[200px]">
                              <input
                                type="text"
                                value={item.label}
                                onChange={(e) =>
                                  handleUpdateChecklistItem(
                                    item.id,
                                    "label",
                                    e.target.value,
                                  )
                                }
                                className="w-full bg-transparent border-b border-transparent hover:border-slate-200 focus:border-slate-400 focus:outline-none text-xs font-black text-slate-800 uppercase"
                              />
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2">
                              <div className="flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-xl">
                                <span className="text-[8px] font-black text-emerald-600 uppercase">
                                  OUI:
                                </span>
                                <input
                                  type="text"
                                  value={item.conformeDefault}
                                  onChange={(e) =>
                                    handleUpdateChecklistItem(
                                      item.id,
                                      "conformeDefault",
                                      e.target.value,
                                    )
                                  }
                                  className="bg-transparent border-0 focus:ring-0 p-0 text-[10px] font-bold text-emerald-800 w-28 placeholder-emerald-400/60"
                                  placeholder="Conforme"
                                />
                              </div>

                              <div className="flex items-center gap-1 bg-red-50 px-2.5 py-1 rounded-xl">
                                <span className="text-[8px] font-black text-red-600 uppercase">
                                  NON:
                                </span>
                                <input
                                  type="text"
                                  value={item.ecartDefault}
                                  onChange={(e) =>
                                    handleUpdateChecklistItem(
                                      item.id,
                                      "ecartDefault",
                                      e.target.value,
                                    )
                                  }
                                  className="bg-transparent border-0 focus:ring-0 p-0 text-[10px] font-bold text-red-800 w-28 placeholder-red-400/60"
                                  placeholder="Écart"
                                />
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDeleteChecklistItem(item.id)}
                              className="p-2 text-slate-400 hover:text-red-600 transition self-center cursor-pointer"
                              title="Supprimer ce point"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                        {catItems.length === 0 && (
                          <p className="text-[9px] text-slate-400 italic pl-1">
                            Aucun point de contrôle pour cette catégorie
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Form to add control point */}
              <div className="bg-slate-50/70 p-5 rounded-[2rem] border border-slate-100 space-y-4">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider">
                  Ajouter un nouveau point de contrôle
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase pl-1">
                      Libellé / Point de contrôle
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Carré four boulonné"
                      value={newItemLabel}
                      onChange={(e) => setNewItemLabel(e.target.value)}
                      className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase pl-1">
                      Catégorie
                    </label>
                    <select
                      value={newItemCategory}
                      onChange={(e) => setNewItemCategory(e.target.value)}
                      className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-black uppercase"
                    >
                      <option value="Aérage & Environnement">Aérage & Environnement</option>
                      <option value="Génie Minier & Soutènement">Génie Minier & Soutènement</option>
                      <option value="Matériels & Équipements de Sécurité">Matériels & Équipements de Sécurité</option>
                      <option value="Risques Généraux">Risques Généraux</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-emerald-600 uppercase pl-1">
                      Texte automatique si OUI (Conforme)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Boulonné"
                      value={newItemConforme}
                      onChange={(e) => setNewItemConforme(e.target.value)}
                      className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-red-600 uppercase pl-1">
                      Texte automatique si NON (Écart)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Boulonnage à planifier"
                      value={newItemEcart}
                      onChange={(e) => setNewItemEcart(e.target.value)}
                      className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  onClick={handleAddChecklistItem}
                  className="px-4 py-2 bg-slate-800 text-white text-[9px] font-black uppercase tracking-wider rounded-xl hover:bg-slate-900 transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Enregistrer ce point de contrôle
                </button>
              </div>
            </div>
          </div>

          {/* Rapports HSE Officiels */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <FileDown className="w-3 h-3 text-mines" /> Rapports HSE Officiels
            </h3>
            <button
              onClick={handleGenerateMonthly}
              className="w-full py-6 bg-mines hover:bg-red-750 text-white text-[10px] font-black uppercase tracking-widest rounded-[2rem] shadow-xl shadow-mines/20 flex items-center justify-center gap-4 transition-transform active:scale-95 cursor-pointer"
            >
              <FileText className="w-6 h-6" /> Générer Rapport Souterrain Professionnel
            </button>
            <p className="text-[8px] text-slate-400 font-bold uppercase text-center italic">
              Priorité Sécurité & Excellence Opérationnelle -{" "}
              <span className="text-amber-400">Hydro</span>
              <span className="text-red-900">Mines</span> Group
            </p>
          </div>

          {/* KPIs table block */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 space-y-4">
            <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest px-2">
              Tableau des KPIs ({monthToLock})
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[10px]">
                <thead>
                  <tr className="border-b border-slate-50 text-slate-400">
                    <th className="py-2 font-black uppercase tracking-widest">Site</th>
                    <th className="py-2 font-black uppercase tracking-widest text-center">Score Sécurité</th>
                    <th className="py-2 font-black uppercase tracking-widest text-center">Taux Fréquence</th>
                    <th className="py-2 font-black uppercase tracking-widest text-center">J. Sans Acc.</th>
                  </tr>
                </thead>
                <tbody>
                  {SITES.map((s) => (
                    <tr key={s} className="border-b border-slate-50 last:border-0 font-extrabold text-slate-800">
                      <td className="py-3 font-black text-slate-800">{s}</td>
                      <td className="py-3 text-center font-black text-emerald-600">
                        {db.getSafetyScore(s, monthToLock)} %
                      </td>
                      <td className="py-3 text-center font-black text-slate-600">
                        {db.getTF1(s, monthToLock)}
                      </td>
                      <td className="py-3 text-center font-black text-emerald-500">
                        {db.getDaysSinceLastAccident(s, monthToLock)} j
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Messagerie Officielle (Fully functional Composer or Inbox based on roles) */}
      {activeTab === "MESSAGERIE" && (
        <div className="space-y-6">
          {user && ((user.role as any) === 'SUPER_ADMIN' || user.role === 'ADMIN_HSE' || (user as any).actualRole === 'SUPER_ADMIN' || (user as any).actualRole === 'ADMIN') ? (
            // ADMIN SENDER VIEW
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
              {/* Compose Form col-span-5 */}
              <div className="lg:col-span-5 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-dashed border-slate-150">
                  <div className="p-2.5 bg-red-50 rounded-xl text-[#E82127]">
                    <Megaphone className="w-5 h-5 animate-bounce" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">DIFFUSION SÉCURISÉE</h3>
                    <p className="text-[9px] font-bold text-[#E82127] uppercase">Messagerie Officielle Tracée</p>
                  </div>
                </div>

                {composerBanner && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-[10px] font-black uppercase text-center"
                  >
                    {composerBanner}
                  </motion.div>
                )}

                <form onSubmit={handleSendMessage} className="space-y-4">
                  {/* Titre */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400">
                      <label htmlFor="msg-title" className="cursor-pointer">Titre du Message</label>
                      <span>{msgTitre.length}/100</span>
                    </div>
                    <input
                      id="msg-title"
                      type="text"
                      required
                      maxLength={100}
                      placeholder="Ex: Arrêt immédiat de la purge manuelle"
                      value={msgTitre}
                      onChange={(e) => setMsgTitre(e.target.value)}
                      className="w-full text-xs font-bold px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                    />
                  </div>

                  {/* Destinataires */}
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Destinataires</span>
                    <div className="flex flex-wrap gap-1">
                      {["TOUS", "SMI", "OUMEJRANE", "KOUDIA", "BOU-AZZER", "OUANSIMI"].map((siteDest) => (
                        <button
                          key={siteDest}
                          type="button"
                          onClick={() => setMsgDestinataires(siteDest as any)}
                          className={`px-3 py-1.5 text-[8.5px] font-black uppercase tracking-wider rounded-lg border transition-all cursor-pointer ${
                            msgDestinataires === siteDest
                              ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                              : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {siteDest === "TOUS" ? "TOUS LES SITES" : siteDest}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Importance */}
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Degré de Priorité</span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { val: "INFO", label: "INFO", color: "border-blue-200 text-blue-600 bg-blue-50/50", active: "bg-blue-600 border-blue-600 text-white shadow-sm" },
                        { val: "URGENT", label: "URGENT", color: "border-amber-200 text-amber-600 bg-amber-50/50", active: "bg-amber-600 border-amber-600 text-white shadow-sm" },
                        { val: "CRITIQUE", label: "🚨 CRITIQUE", color: "border-red-200 text-red-600 bg-red-50/50 animate-pulse", active: "bg-red-600 border-red-600 text-white shadow-sm animate-pulse" },
                      ].map((imp) => (
                        <button
                          key={imp.val}
                          type="button"
                          onClick={() => setMsgImportance(imp.val as any)}
                          className={`py-2 text-[9px] font-black uppercase tracking-wider rounded-xl border text-center transition-all cursor-pointer ${
                            msgImportance === imp.val ? imp.active : `${imp.color} hover:opacity-80`
                          }`}
                        >
                          {imp.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Contenu */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400">
                      <label htmlFor="msg-content" className="cursor-pointer">Contenu du Message Officiel</label>
                      <span>{msgContenu.length}/1000</span>
                    </div>
                    <textarea
                      id="msg-content"
                      required
                      rows={5}
                      maxLength={1000}
                      placeholder="Saisissez les consignes impératives..."
                      value={msgContenu}
                      onChange={(e) => setMsgContenu(e.target.value)}
                      className="w-full text-xs font-medium px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSendingMsg}
                    className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-md transition-all ${
                      isSendingMsg 
                        ? "bg-slate-300 text-slate-500 cursor-not-allowed" 
                        : "bg-[#E82127] hover:bg-red-700 text-white cursor-pointer"
                    }`}
                  >
                    {isSendingMsg ? (
                      <>
                        <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        PUBLICATION FIRESTORE...
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        DIFFUSER LE MESSAGE TRACÉ
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* History Sent Panel col-span-7 */}
              <div className="lg:col-span-7 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-150">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">REGISTRE DES TRANSMISSIONS</h3>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Suivi en temps réel des accusés de lecture</p>
                  </div>
                  <span className="px-3 py-1 bg-slate-50 border rounded-lg text-[9px] font-mono font-black text-slate-500">
                    {messagesOfficiels.length} MESSAGES
                  </span>
                </div>

                {messagesOfficiels.length === 0 ? (
                  <div className="text-center py-24 border border-dashed border-slate-150 rounded-[2rem] bg-slate-50/50">
                    <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-bold uppercase">Aucun message envoyé actuellement</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1">
                    {messagesOfficiels.map((msg) => {
                      const activeOnSite = accounts.filter(acc => acc.active === true && (msg.destinataires === 'TOUS' || acc.site === msg.destinataires));
                      const totalConcerned = activeOnSite.length;
                      const activeUids = activeOnSite.map(a => a.uid);
                      const readCount = msg.lu ? msg.lu.filter(uid => activeUids.includes(uid)).length : 0;
                      const readRate = totalConcerned > 0 ? Math.round((readCount / totalConcerned) * 100) : 0;

                      return (
                        <div key={msg.id} className="p-4 rounded-3xl border border-slate-100 hover:shadow-xs transition-all space-y-3">
                          <div className="flex items-start justify-between gap-2 text-left">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase font-mono tracking-wider ${
                                  msg.importance === 'CRITIQUE'
                                    ? "bg-[#E82127] text-white animate-pulse"
                                    : msg.importance === 'URGENT'
                                    ? "bg-amber-500 text-white"
                                    : "bg-blue-600 text-white"
                                }`}>
                                  {msg.importance}
                                </span>
                                <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[8px] font-black uppercase font-mono">
                                  {msg.destinataires === 'TOUS' ? 'TOUS LES SITES' : msg.destinataires}
                                </span>
                              </div>
                              <h4 className="text-[11px] font-black text-slate-800 tracking-tight uppercase">
                                {msg.titre}
                              </h4>
                            </div>
                            <span className="text-[8px] font-mono text-slate-400 font-black shrink-0">
                              {new Date(msg.dateEnvoi).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          <p className="text-[10px] text-slate-600 font-medium leading-relaxed whitespace-pre-wrap text-left">
                            {msg.contenu}
                          </p>

                          <div className="pt-3 border-t border-dashed border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/50 p-2.5 rounded-2xl">
                            <span className="text-[9px] text-slate-400 font-bold uppercase">
                              Auteur: <strong className="text-slate-600">{msg.auteur}</strong>
                            </span>

                            <div className="flex items-center gap-3 shrink-0">
                              <div className="w-20 bg-slate-150 h-1.5 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full ${readRate === 100 ? 'bg-emerald-500' : 'bg-hydro'}`}
                                  style={{ width: `${readRate}%` }}
                                />
                              </div>
                              <span className="text-[9px] font-black text-slate-700 font-mono tracking-wider uppercase">
                                Lu par {readCount} / {totalConcerned} agents ({readRate}%)
                              </span>
                            </div>
                          </div>

                          {/* Action Buttons: Tracking & Responses */}
                          <div className="flex gap-2 pt-1 border-t border-slate-50">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveTracksMsgId(activeTracksMsgId === msg.id ? null : msg.id);
                                setActiveRepliesMsgId(null);
                              }}
                              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[8.5px] font-black uppercase rounded-xl tracking-wider border cursor-pointer transition-all ${
                                activeTracksMsgId === msg.id
                                  ? "bg-slate-900 border-slate-350 text-white shadow-xs"
                                  : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Suivi des Lectures
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveRepliesMsgId(activeRepliesMsgId === msg.id ? null : msg.id);
                                setActiveTracksMsgId(null);
                              }}
                              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[8.5px] font-black uppercase rounded-xl tracking-wider border cursor-pointer transition-all ${
                                activeRepliesMsgId === msg.id
                                  ? "bg-slate-900 border-slate-350 text-white shadow-xs"
                                  : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              Réponses ({messagesReponses.filter(r => r.messageId === msg.id).length})
                            </button>
                          </div>

                          {/* Option C: Panel Suivi des Lectures */}
                          <AnimatePresence>
                            {activeTracksMsgId === msg.id && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden border-t border-slate-100 pt-3 space-y-2.5 text-left"
                              >
                                <div className="flex justify-between items-center bg-slate-50 px-3 py-1.5 rounded-xl border border-dashed border-slate-150">
                                  <span className="text-[9px] font-black uppercase text-slate-600 tracking-wider">Statut Détaillé par Agent</span>
                                  <span className="text-[8.5px] font-mono font-black text-slate-500">CONCERNÉS: {totalConcerned}</span>
                                </div>
                                
                                {activeOnSite.length === 0 ? (
                                  <p className="text-[9px] font-black uppercase text-center text-slate-400 py-3">Aucun agent configuré pour ce périmètre</p>
                                ) : (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
                                    {activeOnSite.map((acc) => {
                                      const lu = msg.lu?.includes(acc.uid);
                                      return (
                                        <div key={acc.uid} className="flex items-center justify-between p-2 rounded-xl bg-slate-50/50 border border-slate-100">
                                          <div className="min-w-0">
                                            <p className="text-[9px] font-black uppercase text-slate-700 truncate">{acc.name || acc.email}</p>
                                            <p className="text-[8px] font-semibold text-slate-400 uppercase tracking-tight">{acc.role} • {acc.site}</p>
                                          </div>
                                          {lu ? (
                                            <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[7.5px] font-mono font-black rounded-md shrink-0">
                                              LU ✓
                                            </span>
                                          ) : (
                                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-400 text-[7.5px] font-mono font-black rounded-md shrink-0">
                                              NON LU
                                            </span>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Option A: Panel Réponses Reçues */}
                          <AnimatePresence>
                            {activeRepliesMsgId === msg.id && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden border-t border-slate-100 pt-3 space-y-2 text-left"
                              >
                                <div className="flex justify-between items-center bg-slate-50 px-3 py-1.5 rounded-xl border border-dashed border-slate-150">
                                  <span className="text-[9px] font-black uppercase text-slate-600 tracking-wider">Réponses reçues des Mineurs</span>
                                  <span className="text-[8.5px] font-mono font-black text-slate-500">TOTAL: {messagesReponses.filter(r => r.messageId === msg.id).length}</span>
                                </div>

                                {messagesReponses.filter(r => r.messageId === msg.id).length === 0 ? (
                                  <div className="text-center py-6 border border-dashed border-slate-150 rounded-2xl bg-slate-50/50">
                                    <MessageSquare className="w-5 h-5 text-slate-300 mx-auto mb-1" />
                                    <p className="text-[9px] text-slate-400 font-bold uppercase">Aucune réponse écrite pour cette directive</p>
                                  </div>
                                ) : (
                                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                                    {messagesReponses
                                      .filter((r) => r.messageId === msg.id)
                                      .map((rep) => {
                                        const isArabic = /[\u0600-\u06FF]/.test(rep.contenu);
                                        return (
                                          <div key={rep.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                                            <div className="flex items-center justify-between text-[8px] font-black uppercase text-slate-400 font-mono">
                                              <span>{rep.userName} • {rep.userSite}</span>
                                              <span>{new Date(rep.dateReponse).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                            <p 
                                              className="text-[9.5px] text-slate-700 font-bold leading-relaxed pr-1"
                                              style={{ direction: isArabic ? "rtl" : "ltr", textAlign: isArabic ? "right" : "left" }}
                                            >
                                              {rep.contenu}
                                            </p>
                                          </div>
                                        );
                                      })}
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            // REGULAR AGENT VIEW
            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4 text-left">
              <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-150">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-tr from-[#E82127] to-amber-500 text-white rounded-xl">
                    <Megaphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">MESSAGES OFFICIELS</h3>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Alertes et directives HSE de l'Administration</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-slate-50 border rounded-lg text-[9px] font-mono font-black text-slate-500">
                  {messagesOfficiels.length} REÇUS
                </span>
              </div>

              {messagesOfficiels.length === 0 ? (
                <div className="text-center py-24 border border-dashed border-slate-150 rounded-[2rem] bg-slate-50/50">
                  <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-tight">Aucun message officiel</h4>
                  <p className="text-[10px] text-slate-500 font-medium max-w-sm mx-auto mt-1 text-center">
                    Les directives et alertes critiques adressées à votre site s'afficheront en temps réel dans cet onglet.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messagesOfficiels.map((msg) => {
                    const hasRead = msg.lu?.includes(user?.id || "");
                    return (
                      <div 
                        key={msg.id} 
                        className={`p-5 rounded-[2rem] border transition-all relative overflow-hidden flex flex-col justify-between gap-4 ${
                          hasRead 
                            ? "bg-white border-slate-100" 
                            : msg.importance === 'CRITIQUE'
                            ? "bg-red-50/60 border-red-200 shadow-sm" 
                            : msg.importance === 'URGENT'
                            ? "bg-amber-50/40 border-amber-200 shadow-sm" 
                            : "bg-blue-50/20 border-blue-100 shadow-sm"
                        }`}
                      >
                        {!hasRead && (
                          <div className="absolute top-0 right-0 bg-[#E82127] text-white text-[7px] font-black uppercase px-3 py-1 rounded-bl-3xl tracking-widest animate-pulse">
                            Nouveau
                          </div>
                        )}
                        
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase font-mono tracking-wider ${
                              msg.importance === 'CRITIQUE'
                                ? "bg-[#E82127] text-white animate-pulse"
                                : msg.importance === 'URGENT'
                                ? "bg-amber-500 text-white"
                                : "bg-blue-600 text-white"
                            }`}>
                              {msg.importance}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400 font-bold">
                              {new Date(msg.dateEnvoi).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">
                            {msg.titre}
                          </h4>

                          <p className="text-xs text-slate-600 font-medium leading-relaxed whitespace-pre-wrap">
                            {msg.contenu}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-3 border-t border-dashed border-slate-100">
                          <span className="text-[9px] text-slate-400 font-bold uppercase">
                            Auteur Admin: <strong className="text-slate-600">{msg.auteur}</strong>
                          </span>

                          {!hasRead && (
                            <button
                              type="button"
                              onClick={async () => {
                                await db.markMessageAsRead(msg.id, user.id);
                                if (onSuccess) onSuccess("✓ Lecture validée");
                              }}
                              className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white rounded-lg text-[9px] font-black uppercase tracking-wider cursor-pointer flex items-center gap-1.5 transition-all shadow-xs"
                            >
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                              ACCUSER RÉCEPTION
                            </button>
                          )}
                          {hasRead && (
                            <span className="text-[9px] text-emerald-600 font-black uppercase tracking-widest font-mono flex items-center gap-1 select-none">
                              ✓ Lu & Validé
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === "CYBER" && isSuperAdmin && (
        <div className="space-y-6 text-left font-sans">
          {/* Dashboard Header Banner */}
          <div className="bg-slate-950 text-slate-100 p-6 rounded-[2.5rem] border border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="absolute top-4 right-6 flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 mr-0.5"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-mono tracking-widest text-emerald-400 font-bold uppercase">
                SHIELD SECURE CONNECTED
              </span>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-red-500 animate-pulse" />
                  <h3 className="text-sm font-mono tracking-widest text-slate-100 font-black uppercase">
                    EXCELLENCE • CYBER SHIELD
                  </h3>
                </div>
                <p className="text-[10px] text-slate-400 uppercase font-mono">
                  Console d'administration de cybersécurité opérationnelle en temps réel
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-red-950/40 border border-red-900/50 rounded-lg text-[9px] font-mono text-red-500 font-bold">
                  SUPER_ADMIN ACTIVE ACCESS
                </span>
              </div>
            </div>
          </div>

          {/* Real-time stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Total Threats */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Menaces Détectées</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-mono font-black text-white">{totalThreats}</span>
                <span className="text-[9px] font-mono text-emerald-400 font-bold">BLOCKED ✓</span>
              </div>
            </div>

            {/* Last 24h Alerts */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Alertes Récentes (24h)</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-mono font-black text-white">{threats24h.length}</span>
                {threats24h.length > 0 ? (
                  <span className="px-2 py-0.5 bg-red-950 border border-red-800 text-red-400 text-[8px] font-mono rounded animate-pulse">
                    ATTENTION ⚠️
                  </span>
                ) : (
                  <span className="text-[9px] font-mono text-slate-500 font-medium">Aucune</span>
                )}
              </div>
            </div>

            {/* Critical/High Threats */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Niveau Élevé / Critique</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-mono font-black text-red-500">{criticalThreats}</span>
                <span className="text-[9px] font-mono text-red-500 font-bold">RISQUE SÉCURITÉ</span>
              </div>
            </div>

            {/* Most Targeted Field */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32 min-w-0">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Champ le Plus Visé</span>
              <div className="space-y-0.5">
                <p className="text-xs font-mono font-black text-amber-500 truncate">{mostTargetedField}</p>
                <p className="text-[8px] font-mono text-slate-500 uppercase">{maxFieldCount} tentatives bloquées</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Threat Logger Panel (col-span-8) */}
            <div className="lg:col-span-8 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-dashed">
                <div>
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">LOG DES TENTATIVES DE PIRATAGE</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Tracé immuable des requêtes de menaces interceptées</p>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-2">
                  <select 
                    value={threatFilterSeverity} 
                    onChange={(e) => setThreatFilterSeverity(e.target.value)}
                    className="bg-slate-50 border px-2.5 py-1.5 rounded-lg text-[9px] font-bold text-slate-700"
                  >
                    <option value="TOUS">GRAVITÉ (TOUS)</option>
                    <option value="CRITICAL">CRITIQUE</option>
                    <option value="HIGH">ÉLEVÉ</option>
                    <option value="MEDIUM">MOYEN</option>
                    <option value="LOW">BAS</option>
                  </select>
                </div>
              </div>

              {filteredThreats.length === 0 ? (
                <div className="text-center py-24 border border-dashed rounded-[2rem] bg-slate-50/50">
                  <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                  <p className="text-xs font-black uppercase text-slate-500">Aucun incident de sécurité enregistré</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-500">
                    <thead>
                      <tr className="border-b uppercase text-[9px] font-black tracking-widest text-slate-400">
                        <th className="py-2.5">Date / Heure</th>
                        <th>Type / Champ</th>
                        <th>Utilisateur</th>
                        <th>Gravité</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y font-mono">
                      {filteredThreats.map((threat) => {
                        const date = threat.timestamp?.toDate ? threat.timestamp.toDate() : new Date(threat.timestamp);
                        return (
                          <tr key={threat.id} className="hover:bg-slate-50/50 text-[11px]">
                            <td className="py-3 font-mono font-semibold">
                              {date.toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                            </td>
                            <td>
                              <div>
                                <span className="font-mono font-bold text-red-650 uppercase bg-red-50 px-1.5 py-0.5 rounded text-[9px] border border-red-200">
                                  {threat.threatType}
                                </span>
                                <p className="text-[9px] text-slate-400 font-mono mt-0.5 font-bold">{threat.field}</p>
                              </div>
                            </td>
                            <td>
                              <div>
                                <p className="font-semibold text-slate-750 truncate max-w-[120px]">{threat.userEmail}</p>
                                <p className="text-[8px] uppercase font-bold text-slate-400">{threat.userSite}</p>
                              </div>
                            </td>
                            <td>
                              <span className={`px-2 py-0.5 rounded font-mono font-black text-[8px] uppercase ${
                                threat.severity === "CRITICAL"
                                  ? "bg-red-600 text-white animate-pulse"
                                  : threat.severity === "HIGH"
                                  ? "bg-red-100 border border-red-205 text-red-850"
                                  : "bg-amber-100 border border-amber-205 text-amber-855"
                              }`}>
                                {threat.severity}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                onClick={() => setSelectedThreatDetails(threat)}
                                className="px-2.5 py-1 text-white bg-slate-900 hover:bg-black rounded-lg text-[9px] font-bold uppercase tracking-wider text-center cursor-pointer"
                              >
                                Analyser
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Ban list & Controls Panel (col-span-4) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Ban Form */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-dashed">
                  <Lock className="w-4 h-4 text-red-600" />
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">PROSCRIRE UN UTILISATEUR</h4>
                </div>

                <form onSubmit={handleBanUser} className="space-y-4 text-xs font-semibold">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Email Cible</label>
                    <input 
                      type="email" 
                      required
                      placeholder="Ex: hacker@cyber.com"
                      value={banEmail}
                      onChange={(e) => setBanEmail(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border rounded-xl"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Motif d'Exclusion</label>
                    <textarea 
                      required
                      rows={2}
                      placeholder="Ex: Tentatives de script XSS répétés..."
                      value={banReason}
                      onChange={(e) => setBanReason(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest rounded-xl text-[9px] cursor-pointer"
                  >
                    Bannir et Forcer Déconnexion
                  </button>
                </form>
              </div>

              {/* Banned Users list */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">LISTE DES BANNIS</h4>
                
                {bannedList.length === 0 ? (
                  <p className="text-[10px] text-slate-400 text-center py-6 block uppercase font-bold">Aucun utilisateur banni</p>
                ) : (
                  <div className="divide-y max-h-60 overflow-y-auto pr-1">
                    {bannedList.map((bu) => (
                      <div key={bu.id} className="py-3 flex flex-col gap-1.5 text-left text-[11px]">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-red-650 break-all pr-2">{bu.email}</span>
                          <button
                            type="button"
                            onClick={() => handleUnbanUser(bu.email)}
                            className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded text-[9px] font-bold cursor-pointer"
                          >
                            Réhabiliter
                          </button>
                        </div>
                        <p className="text-slate-400 leading-relaxed text-[10px]">Raison: <strong className="text-slate-600">{bu.reason}</strong></p>
                        <span className="text-[8px] font-mono text-slate-400 uppercase font-black">Exclu par: {bu.bannedBy}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Audit Logs section (Module 4 & 5) */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between pb-3 border-b gap-2">
              <div>
                <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">LOG DE CONNEXIONS & AUDIT EVENT ENRICHI</h4>
                <p className="text-[9px] font-bold text-slate-400 uppercase">Enregistrements détaillés des traces d'audit géographiques et de profils matériels</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-500 font-mono">
                <thead>
                  <tr className="border-b uppercase text-[9px] font-black tracking-widest text-slate-400">
                    <th className="py-2.5">Date / Heure</th>
                    <th>Action / Événement</th>
                    <th>Email</th>
                    <th>Fuseau Horaire / Langue</th>
                    <th>Système / Résolution</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-mono text-[10px]">
                  {auditLogs.slice(0, 15).map((log) => {
                    const date = log.timestamp?.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
                    const isNewDevice = log.deviceInfo?.includes("NOUVEAU DEVICE") || log.deviceInfo?.screenResolution && log.action === "CONNEXION" && !localStorage.getItem("device_" + log.id);
                    const suspiciousFlag = log.sessionInfo?.suspiciousDetails || log.suspiciousFlag;
                    return (
                      <tr key={log.id} className={`hover:bg-slate-50/50 ${suspiciousFlag ? 'bg-red-50/50' : ''}`}>
                        <td className="py-2.5 text-slate-700">
                          {date.toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                        </td>
                        <td>
                          <div>
                            <span className="font-bold text-slate-800 uppercase">{log.action || "CONNEXION"}</span>
                            {isNewDevice && (
                              <span className="ml-2 px-1.5 py-0.5 bg-red-105 bg-red-100 text-red-700 rounded text-[8px] font-sans font-black animate-pulse">
                                NOUVEAU DEVICE 🔴
                              </span>
                            )}
                            {suspiciousFlag && (
                              <span className="ml-2 px-1.5 py-0.5 bg-red-600 text-white rounded text-[8px] font-sans font-black">
                                🚨 SUSPECT: {suspiciousFlag}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="text-slate-650 font-semibold">{log.email}</td>
                        <td>
                          <div className="text-[9px]">
                            <p>{log.deviceInfo?.timezone || "UTC"}</p>
                            <p className="text-slate-400">{log.deviceInfo?.language || "fr-FR"}</p>
                          </div>
                        </td>
                        <td>
                          <div className="text-[9px]">
                            <p className="text-slate-650 truncate max-w-xs">{log.deviceInfo?.platform || log.deviceInfo || "WebBrowser"}</p>
                            <p className="text-slate-400">{log.deviceInfo?.screenResolution || "Inconnue"}</p>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="text-[8px] text-slate-400 font-mono mt-2 uppercase">* Seuls les 15 derniers événements d'audit sont affichés pour de meilleures performances</p>
            </div>
          </div>

          {/* Incident details Modal */}
          {selectedThreatDetails && (
            <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-slate-950 text-slate-100 border border-slate-800 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col font-mono max-h-[90vh]">
                <div className="bg-slate-900 px-6 py-4 flex items-center justify-between border-b border-slate-850">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-red-500 animate-pulse" />
                    <span className="text-[11px] font-black tracking-widest text-[#E82127] uppercase">ANALYSE COMPLET DE L'INCIDENT</span>
                  </div>
                  <button 
                    onClick={() => setSelectedThreatDetails(null)}
                    className="p-1 px-3 bg-red-950 hover:bg-red-900 border border-red-850 rounded text-red-400 text-xs font-black transition-all cursor-pointer"
                  >
                    × FERMER
                  </button>
                </div>
                
                <div className="p-6 overflow-y-auto space-y-4 text-left text-xs leading-relaxed">
                  <div className="grid grid-cols-2 gap-4 border-b border-slate-900 pb-4">
                    <div>
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider">Identifiant Menace</p>
                      <p className="text-slate-100 font-black">{selectedThreatDetails.id}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider">Gravité de la menace</p>
                      <span className="px-2 py-0.5 bg-red-650 text-white text-[9px] font-black rounded uppercase">
                        {selectedThreatDetails.severity}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-b border-slate-900 pb-4">
                    <div>
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider">Emetteur UID</p>
                      <p className="text-slate-350">{selectedThreatDetails.userId}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider">Site de l'utilisateur</p>
                      <p className="text-slate-350 uppercase">{selectedThreatDetails.userSite}</p>
                    </div>
                  </div>

                  <div className="border-b border-slate-900 pb-4 space-y-1">
                    <p className="text-slate-400 text-[9px] uppercase tracking-wider">Charge Utile Brute Interceptée (RAW)</p>
                    <div className="bg-red-950/20 text-red-400 p-3 rounded-xl border border-red-950 font-mono text-[10px] break-all max-h-40 overflow-y-auto">
                      {selectedThreatDetails.rawValue}
                    </div>
                  </div>

                  <div className="border-b border-slate-900 pb-4 space-y-1">
                    <p className="text-slate-400 text-[9px] uppercase tracking-wider">Version Assainie Sécurisée (SANITIZED)</p>
                    <div className="bg-slate-900 text-slate-300 p-3 rounded-xl border border-slate-850 font-mono text-[10px] break-all">
                      {selectedThreatDetails.sanitizedValue || "[VIDE]"}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-slate-400 text-[9px] uppercase tracking-wider">Détails Système Appareil (USER AGENT)</p>
                    <p className="text-slate-400 text-[10px] bg-slate-900 p-2.5 rounded-xl border border-slate-850 truncate" title={selectedThreatDetails.deviceInfo}>
                      {selectedThreatDetails.deviceInfo}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-slate-900 border-t border-slate-850 flex items-center justify-between text-[10px]">
                  <span className="text-slate-500">BLOCKED STATUS: TRUE</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setBanEmail(selectedThreatDetails.userEmail);
                        setBanReason(`Suite à tentative de piratage ${selectedThreatDetails.threatType}`);
                        setSelectedThreatDetails(null);
                      }}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl transition-all cursor-pointer"
                    >
                      Bannir Direct
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedThreatDetails(null)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl transition-all cursor-pointer"
                    >
                      Fermer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "IA_ANALYSE" && isSuperAdmin && (
        <div className="space-y-6 text-left font-sans">
          
          {/* Main AI Banner with white background */}
          <div className="bg-white text-slate-800 p-8 rounded-[2.5rem] border border-slate-200/80 shadow-sm relative overflow-hidden">
            <div className="absolute top-4 right-6 flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 mr-0.5"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-mono tracking-widest text-emerald-600 font-bold uppercase">
                COGNITIVE HSE CORE ONLINE
              </span>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <BrainCircuit className="w-6 h-6 text-indigo-650 animate-pulse" />
                  <h3 className="text-base font-black tracking-widest uppercase text-slate-900 leading-tight">
                    AGENT IA DE SUPERVISION INTERNE & AUDIT GLOBAL
                  </h3>
                </div>
                <p className="text-[11px] text-slate-500 uppercase tracking-wide max-w-2xl leading-relaxed">
                  ANALYSEUR COMPORTEMENTAL, DIAGNOSTIC HSE MULTI-CHANTIER ET CONSOLE DE TRACE EN TEMPS RÉEL DE L'EXPERT SENIOR CERTIFIÉ « MEILLEUR HSE DU MONDE »
                </p>
              </div>
              <div className="bg-indigo-50/70 border border-indigo-100 p-3 rounded-2xl text-center shrink-0">
                <p className="text-[9px] font-mono text-indigo-600 font-black uppercase">CERTIFICATE</p>
                <p className="text-xs font-black text-indigo-950">MEILLEUR HSE DU MONDE</p>
              </div>
            </div>
          </div>

          {/* Quick Diagnostics Panel (KPI Dashboard for rapid reading) */}
          {(() => {
            const totalActiveMinutes = accounts.reduce((acc, current) => {
              const timingKey = "excellence_active_sec_" + current.uid;
              const parsedSec = Number(localStorage.getItem(timingKey) || "0");
              const safeSec = isNaN(parsedSec) ? 0 : parsedSec;
              const safeDbMin = isNaN(current.activeMinutes) ? 0 : (current.activeMinutes || 0);
              return acc + Math.max(safeDbMin, Math.floor(safeSec / 60));
            }, 0);

            const totalTracedActions = auditLogs.length;
            const totalThreatsDetected = securityThreats.length;

            return (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Metric 1 */}
                <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-3 transition-all hover:border-slate-200">
                  <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600 shrink-0">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Chantiers Actifs</p>
                    <p className="text-sm font-black text-slate-800 leading-none">5 CHANTIERS</p>
                    <p className="text-[9px] text-slate-400 uppercase">SMI, Bou-Azzer & Plus</p>
                  </div>
                </div>

                {/* Metric 2 */}
                <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-3 transition-all hover:border-slate-200">
                  <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Vigilance Cumulée</p>
                    <p className="text-sm font-black text-slate-800 leading-none font-mono">
                      {totalActiveMinutes} MINS
                    </p>
                    <p className="text-[9px] text-slate-400 uppercase">Durée de connexion générale</p>
                  </div>
                </div>

                {/* Metric 3 */}
                <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-3 transition-all hover:border-slate-200">
                  <div className="p-2.5 bg-cyan-50 rounded-xl text-cyan-600 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Traces Enregistrées</p>
                    <p className="text-sm font-black text-slate-800 leading-none font-mono">
                      {totalTracedActions} ACTIONS
                    </p>
                    <p className="text-[9px] text-slate-400 uppercase">Historique d'audit des chefs</p>
                  </div>
                </div>

                {/* Metric 4 */}
                <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-3 transition-all hover:border-slate-200">
                  <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600 shrink-0">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Menaces Bloquées</p>
                    <p className="text-sm font-black text-rose-650 leading-none font-mono">
                      {totalThreatsDetected} ALERTE{totalThreatsDetected > 1 ? "S" : ""}
                    </p>
                    <p className="text-[9px] text-slate-400 uppercase font-bold text-rose-600">FILTRAGE IA ACTIF</p>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Grid: 1. Leaderboard & Stats, 2. Dynamic Draft Sla/Typing */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Section Left: Report and Leaderboard */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* 1. REPORT OF TECHNICAL CHANGES (RAPPORT DES SUGGESTIONS DE MODIFICATIONS) */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="border-b border-dashed pb-3">
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-600 animate-spin-slow" />
                    RAPPORT DES SUGGESTIONS DE MODIFICATIONS (AUDIT HSE IA SENIOR)
                  </h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">
                    Propositions d'actions immédiates par l'Expert HSE Senior d’EXCELLENCE (Focalisé sur la lecture rapide)
                  </p>
                </div>

                {/* Sub-grid of sites */}
                <div className="space-y-4">
                  {["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"].map((siteName) => {
                    const siteAnomalies = db.getAnomalies().filter(a => a.site === siteName);
                    const siteSensibilisations = db.getSensibilisations().filter(s => s.site === siteName);
                    const critCount = siteAnomalies.filter(a => a.criticite === "CRITIQUE" || a.criticite === "Haute").length;

                    return (
                      <div key={siteName} className="p-5 bg-slate-50/50 rounded-2xl border border-slate-100 hover:border-slate-200 transition-all space-y-3">
                        <div className="flex items-center justify-between border-b pb-2 border-slate-200/60">
                          <span className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#1A365D]"></span>
                            CHANTIER : {siteName}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[8px] font-bold text-slate-600 uppercase">
                              {siteAnomalies.length} Anomalies
                            </span>
                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[8px] font-bold text-slate-600 uppercase">
                              {siteSensibilisations.length} Sensibilisations
                            </span>
                            {critCount > 0 && (
                              <span className="px-2 py-0.5 bg-red-100 border border-red-200 rounded text-[8px] font-black text-red-650 uppercase animate-pulse">
                                {critCount} Critiques ⚠️
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Suggestions from senior expert - Super legible bold structure */}
                        <div className="text-xs space-y-2 text-slate-600">
                          <p className="font-bold text-slate-850 uppercase text-[9px] tracking-wider text-indigo-950 flex items-center gap-1">
                            <span>🚀 ACTIONS CONCRÈTES SUGGÉRÉES :</span>
                          </p>
                          <ul className="space-y-1.5 pl-1">
                            <li className="flex items-start gap-1.5">
                              <span className="text-indigo-600 font-bold">●</span>
                              <span>
                                {siteAnomalies.length > 0 
                                  ? <>Priorité de fermeture impérative sur les <strong>{siteAnomalies.length} anomalies actives</strong>. Concentrer les ressources sur les <strong>zones de fond</strong>.</>
                                  : <><strong>Zéro écart critique actif</strong>. Continuer le programme de surveillance autonome.</>
                                }
                              </span>
                            </li>
                            <li className="flex items-start gap-1.5">
                              <span className="text-indigo-600 font-bold">●</span>
                              <span>
                                {siteName === "SMI" || siteName === "BOU-AZZER" 
                                  ? <><strong>Risques d'éboulement</strong> : Exécuter systématiquement un <strong>contrôle de purge géoréférencé</strong> sous la supervision du <strong>Boutefeu d'EXCELLENCE</strong>.</>
                                  : <><strong>Risques mécaniques</strong> : Vérifier minutieusement l'état des <strong>EPI</strong> et le pointage d'habilitation horaire.</>
                                }
                              </span>
                            </li>
                          </ul>

                          {/* Authentic Moroccan Arabic Darija translation block */}
                          <div className="bg-indigo-950/[0.03] p-4 rounded-xl border border-indigo-950/10 space-y-2 text-right" dir="rtl">
                            <h5 className="text-[10px] font-black text-indigo-900 uppercase tracking-wider text-right font-sans">
                              ⚠️ تحذير وإرشاد السلامة العملياتية بالدريجة (لهجة المناجم فEXCELLENCE) :
                            </h5>
                            
                            <div className="space-y-1.5 text-slate-700 text-xs font-sans">
                              <p><strong className="text-indigo-950">1. الروح د السيكوريتي (R-ROU7 D S-SEKURITÉ) :</strong> الصحّة والسلامة هي اللولى فخدمتنا اليومية فEXCELLENCE.</p>
                              <p><strong className="text-indigo-950">2. الخطر (L-KHATAR) :</strong> تساقط الأحجار كيهدد حياة الخدامة فالمناجم ولازم نردو ليه البال مزيان.</p>
                              <p><strong className="text-indigo-950">3. الوقاية (L-WI7TAYA) :</strong> لازم تركيب Soutènement صحيح ومراقبة مستمرة ديال البلاصة قبل ما يدخل حتى واحد للعمل.</p>
                              <p><strong className="text-indigo-950">4. يلا كان الخطر (ILA KAN L-KHATAR) :</strong> حبس الخدمة فالبلاصة، خرّج الخدامة للبرّا، وعلم البوتباف وإدارة السلامة فالحين.</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. LEADERBOARD OF CHEFS & CONTRIBUTORS */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                
                {/* Header with integrated filter tabs */}
                <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between border-b border-dashed pb-4">
                  <div>
                    <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-500" />
                      CLASSEMENT D'ENGAGEMENT SÉCURITÉ (HEURES & CONTRIBUTIONS)
                    </h4>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">
                      Classement des profils d'EXCELLENCE les plus actifs dans la culture de sécurité
                    </p>
                  </div>

                  {/* Period Filter for interactive tracking */}
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl self-start sm:self-auto border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setLeaderboardMonthFilter("TOUS")}
                      className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                        leaderboardMonthFilter === "TOUS"
                          ? "bg-[#1A365D] text-white shadow"
                          : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      Historique Global
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeaderboardMonthFilter("CE_MOIS")}
                      className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                        leaderboardMonthFilter === "CE_MOIS"
                          ? "bg-[#1A365D] text-white shadow"
                          : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      Juin 2026 (Ce mois)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeaderboardMonthFilter("MOIS_DERNIER")}
                      className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                        leaderboardMonthFilter === "MOIS_DERNIER"
                          ? "bg-[#1A365D] text-white shadow"
                          : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      Mai 2026 (Mois d'avant)
                    </button>
                  </div>
                </div>

                {/* Score system explanation banner - Clear barème for the user */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-indigo-50/40 p-3 rounded-2xl text-[9px] text-[#1D4ED8]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]"></span>
                    <span><strong>1 Action HSE enregistrée</strong> = +30 Points</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]"></span>
                    <span><strong>1 Minute de vigilance active</strong> = +5 Points</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]"></span>
                    <span><strong>Bonus Zéro Menace Cyber</strong> = +50 Points d'honneur</span>
                  </div>
                </div>

                <div className="overflow-x-auto text-xs text-slate-650">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b uppercase text-[9px] font-black text-slate-400 tracking-widest">
                        <th className="py-2.5">Rang</th>
                        <th>Nom d'Utilisateur</th>
                        <th>Email / Profil</th>
                        <th>Chantier</th>
                        <th>Minutes Passées</th>
                        <th>Actions HSE</th>
                        <th>Score d'Honneur (Auteur)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-xs font-sans">
                      {accounts
                        .filter((acc) => isUserAdmin || (acc.site || "SMI") === (user?.site || "SMI"))
                        .map((acc) => {
                          const timingKey = "excellence_active_sec_" + acc.uid;
                          const parsedSec = Number(localStorage.getItem(timingKey) || "0");
                          const safeSec = isNaN(parsedSec) ? 0 : parsedSec;
                          const dbMin = isNaN(acc.activeMinutes) ? 0 : (acc.activeMinutes || 0);
                          const totalMin = Math.max(dbMin, Math.floor(safeSec / 60));

                          const userLogs = auditLogs.filter(log => 
                            log.userId === acc.uid || 
                            log.email?.toLowerCase().trim() === acc.email?.toLowerCase().trim()
                          );

                          // Filter based on selected month filter
                          const filteredLogsForScore = userLogs.filter(log => {
                            if (leaderboardMonthFilter === "TOUS") return true;
                            const date = log.timestamp?.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
                            const isJune = date.getFullYear() === 2026 && date.getMonth() === 5;
                            const isMay = date.getFullYear() === 2026 && date.getMonth() === 4;
                            if (leaderboardMonthFilter === "CE_MOIS") return isJune;
                            if (leaderboardMonthFilter === "MOIS_DERNIER") return isMay;
                            return true;
                          });

                          const displayMin = leaderboardMonthFilter === "MOIS_DERNIER" ? 0 : totalMin;
                          const hasCyberThreat = securityThreats.some(t => 
                            t.userId === acc.uid || 
                            t.userEmail?.toLowerCase().trim() === acc.email?.toLowerCase().trim()
                          );

                          // HIGHLY RECOGNIZED ACCURATE & FAIR gamification formula
                          const pointsFromActions = filteredLogsForScore.length * 30;
                          const pointsFromMinutes = displayMin * 5;
                          const pointsCyberBonus = (!hasCyberThreat && (filteredLogsForScore.length > 0 || displayMin > 0)) ? 50 : 0;
                          const score = pointsFromActions + pointsFromMinutes + pointsCyberBonus;

                          return { 
                            ...acc, 
                            stats: { 
                              minutes: displayMin, 
                              actions: filteredLogsForScore.length, 
                              score,
                              hasCyberThreat,
                              pointsFromActions, 
                              pointsFromMinutes, 
                              pointsCyberBonus
                            } 
                          };
                        })
                        .sort((a, b) => b.stats.score - a.stats.score)
                        .map((acc, idx) => {
                          const medal = idx === 0 ? "👑" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : "👤";
                          const isBest = idx === 0;
                          const isSelected = selectedLeaderboardUser === acc.uid;

                          return (
                            <tr 
                              key={acc.uid} 
                              onClick={() => setSelectedLeaderboardUser(isSelected ? null : acc.uid)}
                              className={`cursor-pointer transition-all border-l-4 ${
                                isSelected 
                                  ? "bg-indigo-50 border-l-indigo-600 font-semibold" 
                                  : isBest 
                                    ? "bg-amber-50/30 hover:bg-amber-50/50 border-l-amber-500 font-medium" 
                                    : "hover:bg-slate-50/80 border-l-transparent"
                              }`}
                            >
                              <td className="py-3 font-mono font-black text-center">{medal} {idx + 1}</td>
                              <td className="text-slate-900 font-bold max-w-xs truncate">{acc.name || "Collaborateur"}</td>
                              <td className="font-mono text-[10px] text-slate-500">{acc.email || "—"}</td>
                              <td>
                                <span className="px-2 py-0.5 bg-slate-100 rounded text-[9px] font-bold uppercase text-slate-600 font-sans">
                                  {acc.site || "SMI"}
                                </span>
                              </td>
                              <td className="font-mono font-black text-slate-700">{acc.stats.minutes} min</td>
                              <td className="font-mono font-bold text-indigo-650">{acc.stats.actions} actions</td>
                              <td>
                                <div className="flex items-center gap-1.5 font-sans">
                                  <span className="font-mono font-black text-emerald-600">{acc.stats.score} pts</span>
                                  {isBest && (
                                    <span className="px-1.5 py-0.5 bg-amber-500 text-white rounded text-[8px] font-black uppercase tracking-wider animate-pulse font-sans">
                                      MEILLEUR HSE 🏅
                                    </span>
                                  )}
                                  {isSelected && (
                                    <span className="px-1.5 py-0.5 bg-indigo-600 text-white rounded text-[8px] font-black uppercase tracking-wider font-sans">
                                      ÉVALUÉ 🔎
                                    </span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>

                {/* Clicked user activity summary breakdown */}
                {(() => {
                  if (!selectedLeaderboardUser) return null;
                  const selectedUserAcc = accounts.find(a => a.uid === selectedLeaderboardUser);
                  if (!selectedUserAcc) return null;

                  const timingKey = "excellence_active_sec_" + selectedUserAcc.uid;
                  const parsedSec = Number(localStorage.getItem(timingKey) || "0");
                  const safeSec = isNaN(parsedSec) ? 0 : parsedSec;
                  const dbMin = isNaN(selectedUserAcc.activeMinutes) ? 0 : (selectedUserAcc.activeMinutes || 0);
                  const totalMin = Math.max(dbMin, Math.floor(safeSec / 60));

                  const userLogs = auditLogs.filter(log => 
                    log.userId === selectedUserAcc.uid || 
                    log.email?.toLowerCase().trim() === selectedUserAcc.email?.toLowerCase().trim()
                  );

                  // Filter logs of clicked user for the chosen month filter
                  const filteredLogsForDetails = userLogs.filter(log => {
                    if (leaderboardMonthFilter === "TOUS") return true;
                    const date = log.timestamp?.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
                    const isJune = date.getFullYear() === 2026 && date.getMonth() === 5;
                    const isMay = date.getFullYear() === 2026 && date.getMonth() === 4;
                    if (leaderboardMonthFilter === "CE_MOIS") return isJune;
                    if (leaderboardMonthFilter === "MOIS_DERNIER") return isMay;
                    return true;
                  });

                  const displayMin = leaderboardMonthFilter === "MOIS_DERNIER" ? 0 : totalMin;
                  const hasCyberThreat = securityThreats.some(t => 
                    t.userId === selectedUserAcc.uid || 
                    t.userEmail?.toLowerCase().trim() === selectedUserAcc.email?.toLowerCase().trim()
                  );

                  // Breakdowns
                  const ptsActions = filteredLogsForDetails.length * 30;
                  const ptsMinutes = displayMin * 5;
                  const ptsCyber = (!hasCyberThreat && (filteredLogsForDetails.length > 0 || displayMin > 0)) ? 50 : 0;
                  const calculatedScoreForPeriod = ptsActions + ptsMinutes + ptsCyber;

                  return (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }} 
                      animate={{ opacity: 1, y: 0 }} 
                      className="mt-4 bg-slate-50 border border-slate-200/60 rounded-[2rem] p-6 space-y-4 text-left font-sans"
                    >
                      {/* Summary Header */}
                      <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 bg-[#1A365D] text-white rounded-xl">
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <h5 className="text-xs font-black text-slate-800 uppercase tracking-widest">
                              RÉSUMÉ INTERNE : {selectedUserAcc.name || "Collaborateur"}
                            </h5>
                            <p className="text-[9px] font-bold text-slate-400 uppercase">
                              Email: {selectedUserAcc.email} | Chantier : {selectedUserAcc.site || "SMI"}
                            </p>
                          </div>
                        </div>

                        {/* Close button */}
                        <button 
                          type="button"
                          onClick={() => setSelectedLeaderboardUser(null)}
                          className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-[9px] font-black text-slate-500 hover:text-slate-900 transition-all flex items-center gap-1 cursor-pointer"
                        >
                          ✕ FERMER
                        </button>
                      </div>

                      {/* Detail blocks */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Points Gagnés ({leaderboardMonthFilter === "TOUS" ? "Global" : leaderboardMonthFilter === "CE_MOIS" ? "Juin 2026" : "Mai 2026"})</p>
                          <p className="text-emerald-600 text-lg font-black font-mono leading-none">{calculatedScoreForPeriod} PTS</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Assiduité en ligne</p>
                          <p className="text-slate-800 text-sm font-black font-mono leading-none">{displayMin} MIN</p>
                          <p className="text-[8px] text-slate-400 uppercase">({ptsMinutes} pts accumulés)</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Actions Recensées</p>
                          <p className="text-slate-800 text-sm font-black font-mono leading-none">{filteredLogsForDetails.length} ACTIONS</p>
                          <p className="text-[8px] text-slate-400 uppercase">({ptsActions} pts accumulés)</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Statut Cybersécurité</p>
                          {hasCyberThreat ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 border border-rose-100 rounded-lg text-[8px] font-black text-rose-600 uppercase">
                              ⚠️ ALERTE ACTIVE
                            </span>
                          ) : (
                            <div>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 border border-emerald-100 rounded-lg text-[8px] font-black text-emerald-600 uppercase">
                                ✓ SÉCURISÉ
                              </span>
                              <p className="text-[8px] text-emerald-500 font-bold uppercase mt-0.5">Bonus +50 pts actif</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Timeline of Logs */}
                      <div className="space-y-2">
                        <p className="text-[9px] font-black text-indigo-950 uppercase tracking-wider flex items-center gap-1">
                          <Activity className="w-3.5 h-3.5 text-indigo-650" />
                          HISTORIQUE COMPORTEMENTAL DE LA PÉRIODE ({filteredLogsForDetails.length}) :
                        </p>

                        {filteredLogsForDetails.length === 0 ? (
                          <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center text-[10px] text-slate-400 uppercase font-black">
                            Aucune trace enregistrée pour ce collaborateur sur la période sélectionnée.
                          </div>
                        ) : (
                          <div className="max-h-40 overflow-y-auto space-y-2 pr-1 scrollbar-none">
                            {filteredLogsForDetails.map((log, lIdx) => {
                              const date = log.timestamp?.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
                              const formattedDate = date.toLocaleString("fr-FR", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit"
                              });

                              return (
                                <div key={log.id || lIdx} className="bg-white p-3 rounded-xl border border-slate-100 flex items-start justify-between gap-3 text-[10px] hover:border-slate-200 transition-colors">
                                  <div className="space-y-0.5 text-left">
                                    <p className="text-slate-800 font-bold uppercase tracking-tight">
                                      {log.action || "Action HSE"}
                                    </p>
                                    <p className="text-[9px] text-slate-500 font-medium">
                                      {log.details || "—"}
                                    </p>
                                    {log.userAgent && (
                                      <p className="text-[7.5px] text-slate-400 font-mono truncate max-w-sm sm:max-w-md">
                                        Explorateur: {log.userAgent}
                                      </p>
                                    )}
                                  </div>

                                  <div className="text-right shrink-0">
                                    <p className="font-mono font-bold text-slate-600">{formattedDate}</p>
                                    {log.ip && (
                                      <p className="text-[8px] text-slate-400 font-mono">IP: {log.ip}</p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Real Pro Recommendation */}
                      <div className="bg-indigo-950/[0.03] p-3 rounded-2xl border border-indigo-950/10 text-[10px]">
                        <p className="font-black text-[#1A365D] uppercase tracking-wider mb-1">
                          📋 BILAN EXCLUSIF DE L'EXPERT HSE SENIOR :
                        </p>
                        <p className="text-slate-600 leading-relaxed uppercase tracking-tight">
                          {userLogs.length >= 10
                            ? `Collaborateur ${selectedUserAcc.name} est un maillon fort de l'arbre comportemental d'EXCELLENCE. Excellence observée.`
                            : `Preuve d'implication modérée. Encourager des interventions opérationnelles régulières sur le terrain (causeries).`
                          }
                        </p>
                      </div>

                    </motion.div>
                  );
                })()}

              </div>

            </div>

            {/* Section Right: Perfect Traceability & text scanner */}
            <div className="lg:col-span-4 space-y-6">

              {/* 3. PERFECT TRACEABILITY OF MOVEMENTS */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="border-b border-dashed pb-2">
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                    <History className="w-4 h-4 text-emerald-500" />
                    TRAÇABILITÉ DES MOUVEMENTS DE SÉANCE
                  </h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase font-sans">
                    Parcours chronologique précis des actions de l'utilisateur de sa connexion à sa déconnexion
                  </p>
                </div>

                {/* Filter and User selection */}
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase text-slate-400 font-sans">Filtrer par Collaborateur</label>
                    <select 
                      value={selectedTraceUser} 
                      onChange={(e) => setSelectedTraceUser(e.target.value)}
                      className="w-full bg-slate-50 border p-2.5 rounded-xl text-xs font-bold text-slate-700 cursor-pointer font-sans"
                    >
                      <option value="TOUS">Tous les utilisateurs ({accounts.length})</option>
                      {accounts.map(acc => (
                        <option key={acc.uid} value={acc.uid}>{acc.name || "Collaborateur"} ({acc.email || "—"})</option>
                      ))}
                    </select>
                  </div>

                  {/* Log stream list */}
                  <div className="space-y-3.5 max-h-96 overflow-y-auto scrollbar-none pr-1">
                    {auditLogs
                      .filter(log => selectedTraceUser === "TOUS" || log.userId === selectedTraceUser)
                      .slice(0, 30)
                      .map((log) => {
                        const date = log.timestamp?.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
                        const isThreatTyped = log.action === "SAISIE_TEXTE_SUSPECT" || log.suspiciousAlert === "HIGH";
                        
                        return (
                          <div 
                            key={log.id} 
                            className={`p-3.5 rounded-2xl border transition-all text-xs text-left font-sans ${
                              isThreatTyped 
                                ? "bg-red-50 border-red-150" 
                                : "bg-slate-50/50 border-slate-100 hover:bg-slate-50"
                            }`}
                          >
                            <div className="flex items-center justify-between text-[9px] text-slate-400 mb-1 font-mono">
                              <span className="font-bold">
                                {date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                              </span>
                              <span className="font-sans uppercase font-black px-1.5 py-0.5 rounded bg-slate-200/60 text-slate-500">
                                {log.role || "VISITEUR"}
                              </span>
                            </div>
                            <p className="font-black text-slate-800 uppercase text-[10px] tracking-wide mb-1 flex items-center gap-1.5 font-sans">
                              {isThreatTyped ? "🚨 COMPORTEMENT BLOQUÉ" : log.action}
                              {log.suspiciousAlert === "HIGH" && <span className="text-red-650 lowercase text-[8px] animate-pulse">!cyber_shield!</span>}
                            </p>
                            <p className="text-slate-500 font-medium mb-1 break-all text-[11px] font-sans">
                              {log.email} • {log.suspicionReason || `Action HSE enregistrée sur la plateforme.`}
                            </p>
                            <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-lg text-[9px] font-mono text-slate-500 truncate">
                              <Monitor className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{log.screenResolution || "Auto. Resolution"} | {log.platform || "WebOS"}</span>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>

              {/* 4. REAL-TIME INPUT TEXT DRAFT SCANNER */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="border-b border-dashed pb-2">
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                    <Zap className="w-4 h-4 text-cyan-500 animate-pulse" />
                    CONSOLES DES TEXTES EN COURS DE SAISIE
                  </h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase font-sans">
                    Détection instantanée des ébauches et des textes en cours de frappe
                  </p>
                </div>

                <div className="text-xs space-y-3 font-mono">
                  <div className="bg-slate-950 text-slate-100 p-4 rounded-2xl border border-slate-800 relative overflow-hidden">
                    <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-850">
                      <span className="text-[9px] tracking-wider text-cyan-400 font-bold uppercase">KEYLOGGER PROTOTYPE LIVE</span>
                      <span className="flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-1.5 w-1.5 rounded-full bg-cyan-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-cyan-500"></span>
                      </span>
                    </div>

                    {/* Check if we have recent draft typing stored locally */}
                    {(() => {
                      try {
                        const item = localStorage.getItem("excellence_typing_draft");
                        if (!item) {
                          return (
                            <p className="text-slate-500 font-mono text-[10px] italic text-center py-4">
                              En attente d'une frappe de texte d'un collaborateur...
                            </p>
                          );
                        }
                        const p = JSON.parse(item);
                        return (
                          <div className="space-y-2 font-mono text-[10px]">
                            <p className="text-slate-350">Collaborateur : <strong className="text-slate-200">{p.userName}</strong> ({p.userEmail})</p>
                            <p className="text-slate-350">Champ Cible : <span className="bg-slate-900 border border-slate-800 px-1 py-0.5 rounded text-cyan-300 font-black">{p.field}</span></p>
                            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-850 space-y-1 max-h-24 overflow-y-auto">
                              <p className="text-slate-400 text-[8px] uppercase tracking-wide">Texte Tapé :</p>
                              <p className="text-emerald-400 font-sans tracking-wide break-all whitespace-pre-wrap">{p.text}</p>
                            </div>
                            <p className="text-[8px] text-slate-500 text-right mt-1">Saisie il y a quelques secondes • {p.length} car.</p>
                          </div>
                        );
                      } catch (e) {
                        return <p className="text-slate-500 font-mono text-[10px] italic">Aucune saisie récente disponible</p>;
                      }
                    })()}
                  </div>
                </div>

                <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-100 flex gap-2 text-xs text-amber-900 font-sans">
                  <Info className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" />
                  <p className="leading-relaxed text-[11px]">
                    Ce traceur détecte instantanément l'activité de saisie pour prévenir de manière proactive les injections malveillantes SQL/XSS, et pour évaluer de façon cognitive l'implication des utilisateurs.
                  </p>
                </div>
              </div>

            </div>

          </div>

          <div className="h-6" />
        </div>
      )}

      {/* FOOTER PANE GAP */}
      <div className="h-6" />
    </div>
  );
}

// --- UTILS: COMPRESSION D'IMAGE POUR FIRESTORE ---
/**
 * Compresse une image Base64 en utilisant l'API Canvas de manière asynchrone.
 * Requis pour s'assurer que les documents Firestore ne dépassent jamais la limite physique de 1 Mo.
 */
function compressImage(base64Str: string, maxWidth = 800, maxHeight = 600, quality = 0.7): Promise<string> {
  return new Promise((resolve) => {
    if (!base64Str || !base64Str.startsWith("data:image/")) {
      resolve(base64Str);
      return;
    }
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(base64Str);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      try {
        const url = canvas.toDataURL("image/jpeg", quality);
        resolve(url);
      } catch (e) {
        resolve(base64Str);
      }
    };
    img.onerror = () => {
      resolve(base64Str);
    };
  });
}

// --- MODULE 1: SENSIBILISATION (DIALOGUES DE SÉCURITÉ) ---
function SensibilisationModule() {
  const FormComponent = SensibilisationForm as any;
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Sensibilisation | null>(null);
  const [showJournal, setShowJournal] = useState(false);
  const [historyLogs, setHistoryLogs] = useState<DialogueEditLog[]>(
    db.getDialogueEditLogs()
  );
  const [search, setSearch] = useState("");
  const [filterSite, setFilterSite] = useState<string>("TOUS");
  const [items, setItems] = useState<Sensibilisation[]>(
    db.getSensibilisations(),
  );

  const refresh = () => {
    setItems(db.getSensibilisations());
    setHistoryLogs(db.getDialogueEditLogs());
  };

  useEffect(() => {
    db.onChange(refresh);
  }, []);

  const filteredItems = items
    .filter((item) => filterSite === "TOUS" || item.site === filterSite)
    .filter((item) => item.theme.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const updateStatus = (
    id: string,
    statut: "A FAIRE" | "EN COURS" | "FAIT",
  ) => {
    db.updateSensibilisation(id, { statut });
    refresh();
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase font-tech leading-none">
          Dialogues de sécurité
        </h2>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowJournal(true)}
            className="flex items-center gap-2 px-4 py-3 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-sm transition-all cursor-pointer active:scale-95 shrink-0"
            title="Journal des modifications"
          >
            <History className="w-4 h-4 text-amber-600" />
            <span>Journal des Modifs ({historyLogs.length})</span>
          </button>
          <button
            onClick={() => {
              setEditingItem(null);
              setShowForm(true);
            }}
            className="w-14 h-14 bg-mines text-white rounded-3xl flex items-center justify-center shadow-xl active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-8 h-8 font-black" />
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input
            type="text"
            placeholder="RECHERCHER UNE CAUSERIE..."
            className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {["TOUS", ...SITES].map((s) => (
            <button
              key={s}
              onClick={() => setFilterSite(s)}
              className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all shrink-0 ${filterSite === s ? "bg-slate-900 border-slate-900 text-white shadow-md" : "bg-white border-slate-100 text-slate-400"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Pagination
          items={filteredItems}
          itemsPerPage={5}
          renderItem={(item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] font-black bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full uppercase tracking-widest">
                      {item.site}
                    </span>
                    <span className="text-[9px] font-bold text-gray-300 font-mono italic">
                      {new Date(item.date).toLocaleDateString()}
                    </span>
                    <select
                      value={item.statut || "FAIT"}
                      onChange={(e) =>
                        updateStatus(item.id, e.target.value as any)
                      }
                      className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border-0 cursor-pointer ${
                        item.statut === "FAIT"
                          ? "bg-emerald-50 text-emerald-600"
                          : item.statut === "EN COURS"
                            ? "bg-orange-50 text-orange-600"
                            : "bg-slate-50 text-slate-400"
                      }`}
                    >
                      <option value="A FAIRE">À FAIRE</option>
                      <option value="EN COURS">EN COURS</option>
                      <option value="FAIT">FAIT</option>
                    </select>
                  </div>
                  <h4 className="font-black text-gray-800 text-sm leading-tight mt-2">
                    {item.theme}
                  </h4>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                  <PDFDownloadLink
                    generateFn={() => generateSensibilisationPDF(item, true)}
                    filename={`TBT_${(item.theme || 'thematique').replace(/[\/\\?%*:|"<>]/g, '_')}_${item.site || 'site'}.pdf`}
                    className="relative overflow-hidden flex items-center gap-2 px-5 py-3 bg-white text-slate-800 border border-slate-200/80 rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-sm hover:shadow-md hover:border-slate-300 transition-all cursor-pointer group active:scale-95 shrink-0"
                  >
                    {/* Continuous white/sky luminous sweep effect */}
                    <motion.div
                      className="absolute inset-0 w-[200%] h-full bg-gradient-to-r from-transparent via-white/80 via-amber-100/40 via-white/80 to-transparent -skew-x-12"
                      initial={{ x: "-100%" }}
                      animate={{ x: "100%" }}
                      transition={{
                        repeat: Infinity,
                        repeatType: "loop",
                        duration: 2.5,
                        ease: "easeInOut",
                      }}
                    />
                    <FileDown className="w-4 h-4 text-mines shrink-0 z-10 group-hover:scale-110 transition-transform" />
                    <span className="relative z-10 font-bold text-slate-700">Télécharger PDF</span>
                  </PDFDownloadLink>

                  <button
                    onClick={() => {
                      setEditingItem(item);
                      setShowForm(true);
                    }}
                    className="flex items-center gap-2 px-5 py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-sm hover:shadow-md transition-all cursor-pointer active:scale-95 shrink-0"
                  >
                    <Edit className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-bold">Modifier</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400">
                    <Users className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-black text-gray-600">
                    {item.presents}{" "}
                    <span className="text-[8px] opacity-40 uppercase">
                      Agents
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400">
                    <Clock className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-black text-gray-600">
                    {item.duree}
                    <span className="text-[8px] opacity-40 uppercase">min</span>
                  </span>
                </div>
              </div>

              {/* standard 4 steps and photo view inside lists */}
              {item.details && (Object.values(item.details).some(v => v)) && (
                <div className="mt-4 border-t border-dashed border-slate-200 pt-4 space-y-3">
                  <p className="text-[9px] font-black uppercase text-mines tracking-wider">Plan en 4 étapes associé :</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                    {item.details.esprit && (
                      <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        <p className="text-[8px] font-black uppercase text-slate-400 tracking-wider">🛡️ 1. Esprit de sécurité</p>
                        <p className="text-[11px] font-semibold text-slate-800 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.esprit}</p>
                      </div>
                    )}
                    {item.details.risques && (
                      <div className="bg-red-50/40 p-3 rounded-2xl border border-red-100">
                        <p className="text-[8px] font-black uppercase text-red-500 tracking-wider">⚠️ 2. Analyse des Risques du Sujet</p>
                        <p className="text-[11px] font-semibold text-red-900 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.risques}</p>
                      </div>
                    )}
                    {item.details.prevention && (
                      <div className="bg-emerald-50/40 p-3 rounded-2xl border border-emerald-100">
                        <p className="text-[8px] font-black uppercase text-emerald-600 tracking-wider">🔍 3. Actions de Prévention & Consignes</p>
                        <p className="text-[11px] font-semibold text-emerald-900 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.prevention}</p>
                      </div>
                    )}
                    {item.details.urgence && (
                      <div className="bg-amber-50/40 p-3 rounded-2xl border border-amber-100">
                        <p className="text-[8px] font-black uppercase text-amber-600 tracking-wider">🚨 4. Conduite à Tenir en Cas d'Urgence</p>
                        <p className="text-[11px] font-semibold text-amber-900 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.urgence}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {item.photo && (
                <div className="mt-4 rounded-3xl overflow-hidden max-h-60 border border-slate-100 shadow-inner">
                  <img
                    src={item.photo}
                    className="w-full h-full object-cover"
                    alt="Preuve terrain photographique de sensibilisation"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity pointer-events-none">
                <BookOpen className="w-24 h-24" />
              </div>
            </motion.div>
          )}
        />
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 overflow-y-auto bg-black/60 shadow-2xl pt-20"
          >
            <div className="min-h-full">
              <div className="sticky top-0 p-4 flex justify-end">
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingItem(null);
                  }}
                  className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black text-xl hover:bg-white/30 transition-all shadow-lg"
                >
                  ✕
                </button>
              </div>
              <FormComponent
                key={editingItem ? `edit-${editingItem.id}` : "new-sensib"}
                editingItem={editingItem}
                onSuccess={() => {
                  setShowForm(false);
                  setEditingItem(null);
                  refresh();
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showJournal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm p-4 md:p-12 flex justify-center items-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-5xl bg-white border border-slate-200 shadow-2xl rounded-[2.5rem] flex flex-col max-h-[85vh] overflow-hidden"
            >
              {/* Header */}
              <div className="p-6 md:p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-50 rounded-2xl text-amber-600 border border-amber-100">
                    <History className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tight font-tech">
                      Journal des Modifications • Dialogues de sécurité
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
                      Registre des actions d'édition • Traçabilité HSE EXCELLENCE
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowJournal(false)}
                  className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-black rounded-xl text-[9px] uppercase tracking-wider cursor-pointer transition-all active:scale-95 flex items-center gap-1.5 shadow-sm"
                >
                  ✕ Quitter
                </button>
              </div>

              {/* Table / Content */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-4 custom-scrollbar">
                {historyLogs.length === 0 ? (
                  <div className="py-20 text-center space-y-3">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300 animate-pulse">
                      <History className="w-8 h-8" />
                    </div>
                    <p className="text-sm font-bold uppercase tracking-wider text-slate-400">
                      Aucun enregistrement de modification trouvé
                    </p>
                    <p className="text-[10px] text-slate-300 uppercase tracking-widest font-black">
                      Les futures éditions de séances s'afficheront ici de manière transparente.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-3xl border border-slate-150 bg-white shadow-inner">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-150 text-[9px] font-black uppercase tracking-widest text-slate-400 font-tech">
                          <th className="p-4 pl-6">Date de Modif</th>
                          <th className="p-4">Modifié Par</th>
                          <th className="p-4">Dialogue Concerné</th>
                          <th className="p-4">Détails des Changements</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                        {historyLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/30 transition-colors">
                            <td className="p-4 pl-6 font-mono text-[9.5px] text-slate-500 font-bold whitespace-nowrap">
                              {new Date(log.modifiedAt).toLocaleString("fr-FR")}
                            </td>
                            <td className="p-4 font-black text-rose-700 text-[10px] uppercase tracking-tight whitespace-nowrap">
                              👤 {log.modifiedBy}
                            </td>
                            <td className="p-4 space-y-1">
                              <span className="text-[8px] font-black bg-blue-50 text-blue-600 px-2 rounded-full uppercase tracking-widest inline-block">{log.site}</span>
                              <p className="font-extrabold text-[11px] text-slate-800 uppercase leading-tight">{log.theme}</p>
                            </td>
                            <td className="p-4">
                              <div className="space-y-1.5 max-w-md">
                                {log.changes.map((ch, idx) => (
                                  <div key={idx} className="bg-amber-50/30 border border-amber-100 rounded-lg p-2 flex flex-col gap-1 text-[9.5px]">
                                    <span className="font-black text-[8px] uppercase tracking-wider text-amber-700">{ch.field}</span>
                                    <div className="flex items-center gap-1.5 font-semibold text-slate-600 flex-wrap">
                                      <span className="line-through text-slate-400 bg-slate-50 px-1 py-0.5 rounded border border-slate-100">{ch.oldVal}</span>
                                      <span className="text-slate-400 font-bold">➔</span>
                                      <span className="text-emerald-700 font-extrabold bg-emerald-50 px-1 py-0.5 rounded border border-emerald-100">{ch.newVal}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-6 md:p-8 border-t border-slate-100 flex justify-end bg-slate-50 gap-3">
                <button
                  onClick={() => setShowJournal(false)}
                  className="px-8 py-4 bg-slate-900 hover:bg-slate-800 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-xl cursor-pointer transition-all active:scale-95 flex items-center gap-2"
                >
                  Retourner aux Dialogues
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const THEME_PRESETS: Record<string, { risques: string[]; prevention: string[]; urgence: string }> = {
  "Gestion des parois et purge (Puits/Galeries)": {
    risques: [
      "Éboulements rocheux imprévus avec chutes de blocs depuis la voûte.",
      "Instabilité des parements non purgés sous l'effet du temps ou des infiltrations.",
      "Vibrations intenses induites par le passage répété des engins lourds de fond."
    ],
    prevention: [
      "Purger méticuleusement du haut vers le bas, toujours à l'abri d'un réseau soutenu.",
      "Arroser abondamment les parements avant la purge pour détecter les fissures masquées.",
      "Mettre en place un balisage rouge d'exclusion physique strict pour la zone."
    ],
    urgence: "Excellence exige un retrait instantané face à tout bruit suspect de la roche au front. Ne travaillez jamais seul ou sous une zone non purgée !"
  },
  "Risques Gaz : CO, NO2 et méthane au fond": {
    risques: [
      "Intoxication mortelle rapide par les gaz inodores et invisibles du tir (CO, NO2).",
      "Asphyxie instantanée au front par chute brutale du taux d'oxygène disponible.",
      "Risque d'inflammation ou explosion du méthane accumulé en cul-de-sac souterrain."
    ],
    prevention: [
      "Attendre au moins 30 minutes après le tir avant d'autoriser l'accès au chantier.",
      "Étalonner et tester quotidiennement le bon état des détecteurs multigaz portatifs.",
      "S'assurer du débit d'air et du fonctionnement continu de la ventilation secondaire."
    ],
    urgence: "En cas d'alarme de détection de gaz ou de malaise, évacuez instantanément le chantier vers la galerie principale d'entrée d'air frais !"
  },
  "Ventilation : Circuit d'air et barrages": {
    risques: [
      "Stagnation de chaleur excessive et d'émanations viciées au front de taille.",
      "Court-circuit aérologique majeur causé par une porte ou un barrage laissé ouvert.",
      "Perte subite du débit de renouvellement d'air aux chantiers les plus profonds."
    ],
    prevention: [
      "Fermer systématiquement toutes les portes d'aérage de sas après chaque passage.",
      "Inspecter quotidiennement les gaines de ventilation et scotcher toute déchirure.",
      "Remonter immédiatement à l'encadrement toute sensation de baisse notable d'aérage."
    ],
    urgence: "En cas d'arrêt prolongé des ventilateurs de surface, arrêtez les engins diesel et regroupez-vous calmement à l'entrée d'air principale."
  },
  "Manipulation des explosifs et tirs de mine": {
    risques: [
      "Explosion soudaine lors du transport, de la manipulation ou de la pose des tirs.",
      "Impact mortel par projection de blocs rocheux dans le réseau de galeries voisines.",
      "Présence critique de ratés de tir non détonés restés dans le front après coup."
    ],
    prevention: [
      "Autoriser uniquement le boutefeu qualifié à manipuler et connecter les détonateurs.",
      "Balisier physiquement et poster des gardiens inflexibles à chaque accès au secteur.",
      "Laver copieusement le front à l'eau sous pression après le tir pour déceler les ratés."
    ],
    urgence: "Au moindre doute sur la présence d'un raté après un tir, interdisez l'accès et relancez la procédure sécurisée avec le boutefeu agréé."
  },
  "Consignation et Lock-Out électrique": {
    risques: [
      "Contact électrique direct provoquant des brûlures ou une électrocution fatale.",
      "Redémarrage intempestif de l'engin ou de la pompe pendant la phase de maintenance.",
      "Départ d'incendie technique dans les armoires ou coffrets de distribution du fond."
    ],
    prevention: [
      "Appliquer impérativement son cadenas personnel sur l'organe d'isolement principal.",
      "Réaliser systématiquement une vérification d'absence de tension (VAT) avant d'opérer.",
      "Suspendre et protéger tous les câbles d'alimentation pour éviter l'écrasement par engin."
    ],
    urgence: "Chez Excellence, pas de consignation, pas de travail ! Verrouiller les énergies à la source est notre absolue loi de sécurité active."
  },
  "Circulation des engins en rampe et galeries": {
    risques: [
      "Collision mortelle avec un compagnon à pied liée à la visibilité restreinte en cabine.",
      "Perte de contrôle motrice ou de freinage lors de la descente ou montée en rampe.",
      "Écrasement de personnel par manque d'espace de dégagement ou repli latéral."
    ],
    prevention: [
      "Établir un signal visuel ou un accord radio limpide avant d'approcher un engin de mine.",
      "Tester impérativement les freins, le klaxon et le gyrophare au début de chaque quart.",
      "Se replier systématiquement dans les niches de sécurité lors du passage de véhicules."
    ],
    urgence: "Gardez à l'esprit que le piéton a toujours la priorité absolue de passage ! Veillez à ce que vos vestes rétroréflechissantes soient propres."
  },
  "Soutènement : Boulonnage, Grillage et Gunitage": {
    risques: [
      "Effondrement brutal de la voûte en l'absence de consolidation rapide du rocher.",
      "Glissement de plaques de roche et rupture des boulons d'ancrage défectueux.",
      "Chutes de béton projeté ou projection de grillage sous tension élastique au toit."
    ],
    prevention: [
      "Suivre scrupuleusement le plan géotechnique d'espacement des boulons prescrit au site.",
      "Respecter sans déviation le temps de malaxage chimique et de prise de la résine.",
      "Toujours avancer de manière rétrograde, en se tenant constamment sous toit renforcé."
    ],
    urgence: "Ne faites jamais de reconnaissance, de travail ou même un passage sous un toit non soutenu. Le soutènement sauve nos vies !"
  },
  "Incendie au fond : Utilisation des auto-sauveteurs": {
    risques: [
      "Asphyxie fulgurante par inhalation des fumées grasses issues de feux moteurs ou pneus.",
      "Perte totale d'orientation thermique suite à l'opacité extrême du nuage de suie.",
      "Risque d'asphyxie au monoxyde de carbone pour le personnel démuni de protection."
    ],
    prevention: [
      "Conserver son auto-sauveteur de protection accroché obligatoirement à la ceinture.",
      "S'exercer régulièrement pour maîtriser la pose réglementaire en moins de 15 secondes.",
      "Connaître l'emplacement des lignes de vie et le chemin des chambres de refuge du secteur."
    ],
    urgence: "En cas de perception d'émanation de fumée noire au fond : ouvrez l'auto-sauveteur, serrez le pince-nez et évacuez sans panique !"
  },
  "Stabilité des haldes et versements": {
    risques: [
      "Rupture de talus extérieur ou glissement en masse suite à des pluies ou surcharges.",
      "Basculement du dumper lors du déchargement sur une falaise friable ou instable.",
      "Déstabilisation du terrain de fondation sous le poids élevé des chargeurs en action."
    ],
    prevention: [
      "Conserver un merlon de retenue solide à la crête, d'au moins la mi-hauteur des pneus.",
      "Déverser impérativement les matériaux en retrait de la bordure et pousser au bouteur.",
      "Observer quotidiennement l'apparition d'éventuelles fissures de traction à la crête."
    ],
    urgence: "Si des crevasses ou des affaissements anormaux se forment à la crête active, stoppez instantanément la co-activité et évacuez les abords."
  },
  "Travail en hauteur sur échelles et plateformes": {
    risques: [
      "Chute de hauteur mortelle due à une glissade, une perte d'appui ou un déséquilibre.",
      "Chute accidentelle d'accouplements ou outils lourds sur les mineurs au rez-de-chaussée.",
      "Renversement de plateforme mobile mal calée ou chargée au-delà des limites admises."
    ],
    prevention: [
      "S'ancrer systématiquement à l'aide d'un harnais double longe sur un point d'ancrage testé.",
      "Équiper toutes les structures surélevées de plinthes, rails et garde-corps rigides.",
      "Balisier rigoureusement les abords au sol pour interdire le passage sous la zone."
    ],
    urgence: "Tout dépassement d'une hauteur de 1,80m sans harnais de sécurité est formellement proscrit. Votre vie dépend de cet ancrage !"
  },
  "Manutention manuelle et ergonomie en milieu exigu": {
    risques: [
      "Lumbagos, hernies ou affections articulaires aiguës par effort brutal au dos.",
      "Écrasement ou coincement des mains lors de l'assemblage de barres ou de tuyauteries.",
      "Fatigue physique par l'adoption prolongée de postures forcées ou inconfortables."
    ],
    prevention: [
      "Fléchir les jambes et garder le dos rectiligne pour soulever les matériels de fond.",
      "Savoir demander de l'aide à son équipe ou privilégier les appareils de levage.",
      "Porter des gants renforcés de manutention et s'accorder de courtes pauses d'étirement."
    ],
    urgence: "Respectez les capacités physiques de votre corps ! Pour toute manipulation de charge supérieure de 25 kg, l'aide mécanique est obligatoire."
  },
  "Risques liés aux convoyeurs et points rentrants": {
    risques: [
      "Happement corporel irréversible par contact direct avec les tambours en rotation active.",
      "Chute de blocs minéralisés défilant à haute cadence le long de la bande transporteuse.",
      "Départ d'incendie dû au frottement anormal du tapis de gomme sur un tambour grippé."
    ],
    prevention: [
      "Garantir la présence de grilles et cages de protection sur l'ensemble des points d'engrènement.",
      "Interdire le nettoyage manuel ou la maintenance tant que le convoyeur est en service.",
      "S'assurer du fonctionnement et de l'accessibilité permanente du cordon de déclenchement d'urgence."
    ],
    urgence: "Au moindre frottement suspect ou signe d'accumulation sur le tapis : tirez sans délai le câble d'arrêt d'urgence et signalez !"
  },
  "Signalisation et communication au fond (Radio/Codes)": {
    risques: [
      "Incompréhension des consignes radio provoquant des comportements accidentogènes.",
      "Collision aux intersections de galeries par omission d'annonce radio obligatoire.",
      "Retard de détection d'alertes dues au brouillage ou à la non-maîtrise du matériel."
    ],
    prevention: [
      "Suivre la règle de la communication fermée : répéter la consigne entendue avant d'agir.",
      "S'annoncer systématiquement par son nom et son engin à chaque approche stratégique.",
      "Respecter scrupuleusement le code normalisé des coups de klaxon avant tout mouvement."
    ],
    urgence: "La radio est le lien opérationnel direct avec la sécurité générale. Laissez les canaux d'appel dégagés de toute conversation secondaire."
  },
  "Lutte contre la poussière : Abattage et Arrosage": {
    risques: [
      "Inhalation de silice cristalline invisible à long terme causant la silicose de mineur.",
      "Perte de visibilité critique pour les conducteurs d'engins dans les chantiers de marinage.",
      "Encrassement rapide des équipements et risques d'aspiration de poussières combustibles."
    ],
    prevention: [
      "Utiliser continuellement les buses d'arrosage et brumisateurs lors de l'abattage.",
      "Arroser à grande eau le front de taille après le tir pour fixer les microparticules au sol.",
      "Porter son demi-masque respiratoire de classe FFP3 avec rigueur tout au long du poste."
    ],
    urgence: "La poussière de silice est un danger silencieux et irréversible. Protégez vos poumons aujourd'hui pour être en bonne santé demain !"
  },
  "Premiers secours en milieu souterrain": {
    risques: [
      "Aggravation d'un traumatisme médullaire lors de déplacements intempestifs d'une victime.",
      "Retard de déploiement des secours extérieurs liée à une description floue du sinistre.",
      "Infection ou contamination du personnel blessé suite au manque d'hygiène locale."
    ],
    prevention: [
      "Mémoriser l'emplacement des brancards, valises médicales et trousses de secours.",
      "Former chaque poste pour maintenir au moins deux secouristes du travail (SST) actifs.",
      "Formuler une alerte radio structurée : Qui ? Où précisément ? Quel type d'atteinte ? Combien de blessés ?"
    ],
    urgence: "Face à l'accident : sécurisez le lieu (sécurité d'abord), protégez le blessé contre d'autres chutes, puis lancez l'appel d'urgence."
  },
  "Gestion des effluents et huiles usagées": {
    risques: [
      "Infiltration irrémédiable d'hydrocarbures altérant la qualité de l'eau souterraine.",
      "Accumulation de graisses combustibles à proximité des zones de mécanique du fond.",
      "Chutes et glissades de compagnons par pellicule d'huile projetée sur la piste."
    ],
    prevention: [
      "Placer des plateaux et cuves d'égouttage sous les engins lors de chaque vidange.",
      "Entreposer tous les fûts de liquides techniques dans les zones de rétention étanches.",
      "Épandre des absorbants d'origine minérale sur toute flaque résiduelle décelée."
    ],
    urgence: "Notre de devoir de mineur intègre la protection de la nappe hydraulique. Contenez toute fuite d'huile d'engin par de la sciure !"
  },
  "Vérification des engins avant poste (Prise en main)": {
    risques: [
      "Perte subite des capacités de freinage ou d'articulation de la machine en rampe d'accès.",
      "Départ de feu compartiment moteur par frottement ou tuyau de lubrification fuyard.",
      "Défaut d'éclairage empêchant le repérage à temps de compagnons à pied au fond."
    ],
    prevention: [
      "Compléter soigneusement et sans omettre de ligne son livret d'autonomie (Take 5).",
      "Éprouver l'efficacité des freins de service, d'urgence, du klaxon et de l'extincteur.",
      "Alerter sans attendre le contremaître mécanique pour tout dommage ou fuite d'huile."
    ],
    urgence: "Une machine défectueuse ou présentant un défaut de freinage ne doit en aucun cas rouler au fond. Bloquez l'engin et alertez !"
  },
  "Consignes en cas de perte de visibilité (Fumée/Poussière)": {
    risques: [
      "Collisions graves entre matériels mobiles du fond ou écrasement de piétons à pied.",
      "Désorientation totale au sein des chantiers adjacents et asphyxie par les gaz.",
      "Inquiétude collective menant à des manœuvres hâtives ou dangereuses d'engins."
    ],
    prevention: [
      "Ralentir ou garer l'équipement en sécurité latérale, gyrophares allumés de suite.",
      "Pour s'évacuer, suivre toujours visuellement ou manuellement la conduite principale d'air.",
      "Se déplacer à vitesse contrôlée, tête baissée, sous l'éclairage de sa lampe individuelle."
    ],
    urgence: "Si l'atmosphère devient brumeuse avec présence avérée de gaz de combustion : ouvrez l'auto-sauveteur, ajustez le pince-nez et évacuez !"
  },
  "Sécurité du personnel en zone de tir": {
    risques: [
      "Destruction tissulaire ou mort par surpression de l'onde de détonation de tir.",
      "Projections de minerais propulsés à haute énergie par le tir de développement.",
      "Intoxication violente par exposition soudaine aux fumées de dynamitage de front."
    ],
    prevention: [
      "Évacuer la zone d'influence et se poster au point de ralliement réglementaire.",
      "Mettre en place des têtes de barrière constituées de gardiens physiques inamovibles.",
      "Attendre la levée d'alerte ainsi que le feu vert formel et écrit du boutefeu en chef."
    ],
    urgence: "La zone de tir est un espace mortel tant que l'autorisation de retour n'est pas proclamée. Ne franchissez jamais les balises de tir !"
  },
  "Gestion des déchets et propreté des galeries": {
    risques: [
      "Chutes de plain-pied, entorses ou lésions par encombrement des voies par des ferrailles.",
      "Propagation accélérée d'incendie favorisée par le stockage sauvage de détritus secs.",
      "Développement de parasites attirés par des résidus organiques de repas laissés."
    ],
    prevention: [
      "Éliminer les restes d'emballages de produits ou de repas à chaque fin de poste actif.",
      "Entreposer sélectivement les déchets métalliques et plastiques dans les bacs du garage.",
      "Garantir le désencombrement total et permanent des accès de secours et des refuges."
    ],
    urgence: "L'ordre et la netteté évitent les chutes de plain-pied et facilitent une évacuation rapide. Rangez méthodiquement vos chantiers !"
  }
};

function SensibilisationForm({ onSuccess, editingItem }: { onSuccess: () => void; editingItem: any }) {
  const [data, setData] = useState<Partial<Sensibilisation>>(() => {
    if (editingItem) {
      return {
        ...editingItem,
        details: {
          esprit: editingItem.details?.esprit || "",
          risques: editingItem.details?.risques || "",
          prevention: editingItem.details?.prevention || "",
          urgence: editingItem.details?.urgence || "",
        },
      };
    }
    return {
      site: "SMI",
      date: new Date().toISOString().slice(0, 16),
      theme: THEMES[0],
      duree: 15,
      presents: 0,
      statut: "FAIT",
      details: {
        esprit: "",
        risques: "",
        prevention: "",
        urgence: "",
      },
      photo: null,
    };
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customFieldsTouched, setCustomFieldsTouched] = useState({
    esprit: !!editingItem,
    risques: !!editingItem,
    prevention: !!editingItem,
    urgence: !!editingItem,
  });

  const [lastTheme, setLastTheme] = useState<string>("Soutènement de galeries");

  // Charger le thème discuté lors de la dernière sensibilisation
  useEffect(() => {
    try {
      const all = db.getSensibilisations();
      if (all && all.length > 0) {
        const sorted = [...all].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
        setLastTheme(sorted[0].theme);
      }
    } catch (e) {
      console.warn(e);
    }
  }, []);

  // Détermination dynamique des modèles de textes pré-remplis
  const dateObj = new Date(data.date || "");
  const formattedDate = isNaN(dateObj.getTime())
    ? new Date().toLocaleDateString("fr-FR")
    : dateObj.toLocaleDateString("fr-FR");
  const formattedTime = !isNaN(dateObj.getTime())
    ? dateObj.toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' }).replace(':', 'H')
    : "14H00";

  const defaultEsprit = `• CADRE & CONTEXTE DE LA SÉANCE :
Dans le cadre de l'animation active de notre culture « Zéro Accident » chez EXCELLENCE, nous avons tenu notre causerie hebdomadaire sur le thème prioritaire : « ${data.theme || ""} ». La séance du ${formattedDate} à ${formattedTime} GMT s'est déroulée de manière interactive et constructive pour un retour d'expérience optimal. Nous avons débuté par une récapitulation des engagements pris lors du thème précédent (« ${lastTheme} ») afin d'assurer un suivi continu et robuste de nos actions Sécurité sur le terrain.

• ANIMATION & ÉCHANGES PARTICIPATIFS :
La séance s'est tenue en présence de ${data.presents || 0} agents de poste. Les discussions ont favorisé une prise de parole libre et proactive de la part de l'ensemble de l'équipe. Chacun a pu contribuer activement en partageant ses observations opérationnelles directes et ses remarques pragmatiques sur les meilleures pratiques de terrain.`;

  const preset = THEME_PRESETS[data.theme || ""] || null;

  const defaultRisques = preset
    ? `⚠️ DIAGNOSTIC DES RISQUES MAJEURS & IMPACTS SÉCURITÉ :
• Danger ou menace principale identifiée : ${preset.risques[0]}
• Facteur d'exposition ou action risquée au chantier : ${preset.risques[1]}
• Impact redouté sur la santé et l'intégrité de l'agent : ${preset.risques[2] || "Non spécifié"}`
    : `⚠️ DIAGNOSTIC DES RISQUES MAJEURS & IMPACTS SÉCURITÉ :
• Danger ou menace principale identifiée : Risque majeur de chute de roches, glissement de blocs ou éboulis depuis le toit ou les parements.
• Facteur d'exposition ou action risquée au chantier : Travail actif sous toit non purgé, manque de vigilance ou coactivité mal régulée au front.
• Impact redouté sur la santé et l'intégrité de l'agent : Blessures corporelles graves par écrasement matériel, choc physique direct, ou lésions articulaires sévères.`;

  const defaultPrevention = preset
    ? `🔍 BARRIÈRES DE DÉFENSE & DISPOSITIFS DE MAÎTRISE :
• Élimination collective (Sécurisation de la zone) : ${preset.prevention[0]}
• Consigne opérationnelle systématique : ${preset.prevention[1]}
• Protection individuelle et auto-contrôle de l'agent : ${preset.prevention[2] || "Non spécifié"}`
    : `🔍 BARRIÈRES DE DÉFENSE & DISPOSITIFS DE MAÎTRISE :
• Élimination collective (Sécurisation de la zone) : Foration et arrosage systématique de la zone pour tasser la poussière, couplés à une purge soignée et rigoureuse.
• Consigne opérationnelle systématique : Respect rigoureux du plan géotechnique et pose rapide de soutènement adéquat (Split Set, grillage).
• Protection individuelle et auto-contrôle de l'agent : Signalement en temps réel de toute anomalie détectée au chef de section et port strict et continu des EPI adéquats.`;

  const defaultUrgence = preset
    ? `🚨 CONDUITE À TENIR EN CAS D'URGENCE & ENGAGEMENTS :
• Consignes de repli immédiates : ${preset.urgence}
• Engagement collectif de l'équipe : Nous réaffirmons formellement notre devoir de vigilance partagée et notre autonomie d'exercice de notre droit de retrait en cas de situation à risque non maîtrisée.`
    : `🚨 CONDUITE À TENIR EN CAS D'URGENCE & ENGAGEMENTS :
• Consignes de repli immédiates : Face à un bruit suspect ou vibrations anormales, arrêt immédiat du travail, repli ordonné sous une zone consolidée sûre et alerte instantanée de l'ingénieur de quart ou superviseur HSE.
• Engagement collectif de l'équipe : Nous réaffirmons formellement notre devoir de vigilance partagée et notre autonomie d'exercice de notre droit de retrait en cas de situation à risque non maîtrisée.`;

  // Mettre à jour dynamiquement les textes si l'utilisateur ne les a pas modifiés manuellement
  useEffect(() => {
    setData((prev) => {
      const details = { ...prev.details };
      let changed = false;

      if (!customFieldsTouched.esprit && details.esprit !== defaultEsprit) {
        details.esprit = defaultEsprit;
        changed = true;
      }
      if (!customFieldsTouched.risques && details.risques !== defaultRisques) {
        details.risques = defaultRisques;
        changed = true;
      }
      if (!customFieldsTouched.prevention && details.prevention !== defaultPrevention) {
        details.prevention = defaultPrevention;
        changed = true;
      }
      if (!customFieldsTouched.urgence && details.urgence !== defaultUrgence) {
        details.urgence = defaultUrgence;
        changed = true;
      }

      return changed ? { ...prev, details } : prev;
    });
  }, [data.date, data.presents, data.theme, lastTheme, customFieldsTouched, defaultEsprit, defaultRisques, defaultPrevention, defaultUrgence]);

  const handleDetailChange = (field: 'esprit' | 'risques' | 'prevention' | 'urgence', val: string) => {
    setCustomFieldsTouched((prev) => ({ ...prev, [field]: true }));
    setData((prev) => ({
      ...prev,
      details: {
        ...(prev.details || { esprit: "", risques: "", prevention: "", urgence: "" }),
        [field]: val,
      },
    }));
  };

  const handleCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validation = await validateImageFile(file);
      if (!validation.isValid) {
        const activeUser = db.getCurrentUser();
        await db.logSecurityThreat({
          userId: activeUser?.id || "unknown",
          userEmail: (activeUser as any)?.email || "unknown",
          userRole: (activeUser as any)?.actualRole || activeUser?.role || "unknown",
          userSite: activeUser?.site || "unknown",
          threatType: validation.threatType || "MALICIOUS_FILE_UPLOAD",
          field: "dialogue_security_photo_upload",
          rawValue: `Nom: ${file.name}, MIME: ${file.type}, Taille: ${file.size}`,
          sanitizedValue: "BLOCKED",
          blocked: true,
          severity: "HIGH",
          deviceInfo: navigator.userAgent
        });
        window.dispatchEvent(new CustomEvent("security-alert", { detail: validation.error || "Fichier malveillant ou non autorisé." }));
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const rawResult = reader.result as string;
        compressImage(rawResult).then((compressedResult) => {
          setData(prev => ({ ...prev, photo: compressedResult }));
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!data.site || !data.theme) {
      alert("ERREUR : Le site et le thème sont obligatoires.");
      return;
    }

    if (!data.photo) {
      alert("ERREUR CRITIQUE : Une photo preuve terrain est obligatoire (OBLIGATOIRE) pour enregistrer la causerie de sécurité.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingItem) {
        // Detect differences for journal logs
        const changes: { field: string; oldVal: string | number; newVal: string | number }[] = [];
        if (editingItem.site !== data.site) {
          changes.push({ field: "Site", oldVal: editingItem.site, newVal: data.site || "" });
        }
        if (editingItem.theme !== data.theme) {
          changes.push({ field: "Thème", oldVal: editingItem.theme, newVal: data.theme || "" });
        }
        if (editingItem.presents !== data.presents) {
          changes.push({ field: "Présents", oldVal: editingItem.presents, newVal: data.presents || 0 });
        }
        if (editingItem.duree !== data.duree) {
          changes.push({ field: "Durée", oldVal: editingItem.duree, newVal: data.duree || 0 });
        }
        if (editingItem.statut !== data.statut) {
          changes.push({ field: "Statut", oldVal: editingItem.statut, newVal: data.statut || "" });
        }
        if (editingItem.photo !== data.photo) {
          changes.push({ field: "Photo", oldVal: "Ancienne Photo", newVal: "Nouvelle Photo" });
        }
        if (editingItem.details?.esprit !== data.details?.esprit) {
          changes.push({ field: "Esprit de sécurité", oldVal: "Texte modifié", newVal: "Texte modifié" });
        }
        if (editingItem.details?.risques !== data.details?.risques) {
          changes.push({ field: "Risques", oldVal: "Texte modifié", newVal: "Texte modifié" });
        }
        if (editingItem.details?.prevention !== data.details?.prevention) {
          changes.push({ field: "Prévention", oldVal: "Texte modifié", newVal: "Texte modifié" });
        }
        if (editingItem.details?.urgence !== data.details?.urgence) {
          changes.push({ field: "Urgence", oldVal: "Texte modifié", newVal: "Texte modifié" });
        }

        if (changes.length > 0) {
          const logItem: DialogueEditLog = {
            id: crypto.randomUUID(),
            dialogueId: editingItem.id,
            modifiedAt: new Date().toISOString(),
            modifiedBy: "Yahya Ouzrirou",
            site: (data.site as Site) || editingItem.site,
            theme: data.theme || editingItem.theme,
            changes,
          };
          await db.addDialogueEditLog(logItem);
        }

        const updatedItem: Sensibilisation = {
          ...editingItem,
          site: data.site as Site,
          date: data.date!,
          theme: data.theme!,
          duree: data.duree!,
          presents: data.presents!,
          statut: (data.statut as any) || "FAIT",
          details: data.details as any,
          photo: data.photo,
          synced: false,
        };
        await db.updateSensibilisation(editingItem.id, updatedItem);
        generateSensibilisationPDF(updatedItem, false);
      } else {
        const newItem: Sensibilisation = {
          id: crypto.randomUUID(),
          site: data.site as Site,
          date: data.date!,
          theme: data.theme!,
          duree: data.duree!,
          presents: data.presents!,
          statut: (data.statut as any) || "FAIT",
          details: data.details as any,
          photo: data.photo,
          synced: false,
        };

        db.addSensibilisation(newItem);
        generateSensibilisationPDF(newItem);
      }
      onSuccess();
    } catch (err) {
      alert("Erreur lors de l'enregistrement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-6 bg-white rounded-t-3xl shadow-inner max-w-4xl mx-auto">
      <h2 className="text-xl font-bold flex items-center gap-3 text-gray-800">
        <BookOpen className="text-hydro" /> {editingItem ? "Modifier le Dialogue de sécurité" : "Nouvelle Sensibilisation"}
      </h2>

      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
              Site EXCELLENCE
            </label>
            <select
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-semibold text-slate-800"
              value={data.site}
              onChange={(e) =>
                setData({ ...data, site: e.target.value as Site })
              }
            >
              {SITES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
              Date & Heure
            </label>
            <input
              type="datetime-local"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 text-xs font-medium text-slate-800"
              value={data.date}
              onChange={(e) => setData({ ...data, date: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
              Durée (min)
            </label>
            <input
              type="number"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-bold text-slate-800"
              value={data.duree}
              onChange={(e) =>
                setData({ ...data, duree: parseInt(e.target.value) || 0 })
              }
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Thématique abordée
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-semibold text-slate-800"
            value={data.theme}
            onChange={(e) => setData({ ...data, theme: e.target.value })}
          >
            {THEMES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Statut du Dialogue
          </label>
          <div className="flex gap-2">
            {(["A FAIRE", "EN COURS", "FAIT"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setData({ ...data, statut: s })}
                className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${data.statut === s ? "bg-slate-900 border-slate-900 text-white shadow-lg" : "bg-white border-slate-100 text-slate-400"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Nombre de Travailleurs
          </label>
          <input
            type="number"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-bold text-slate-800"
            placeholder="Ex: 20"
            value={data.presents || ""}
            onChange={(e) =>
              setData({ ...data, presents: parseInt(e.target.value) || 0 })
            }
          />
        </div>

        {/* Plan en 4 étapes Hydromine */}
        <div className="space-y-4 pt-4 border-t border-gray-50">
          <p className="text-[10px] font-black text-hydro uppercase tracking-widest leading-none">
            Standard de Sensibilisation en 4 Étapes
          </p>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-hydro">🛡️</span> 1. Esprit de sécurité
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Nous nous sommes réunis..."
              value={data.details?.esprit}
              onChange={(e) => handleDetailChange('esprit', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-red-500">⚠️</span> 2. Analyse des Risques du Sujet
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Dangers et risques identifiés..."
              value={data.details?.risques}
              onChange={(e) => handleDetailChange('risques', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-emerald-600">🔍</span> 3. Actions de Prévention & Consignes
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Règles de sécurité et actions de prévention active..."
              value={data.details?.prevention}
              onChange={(e) => handleDetailChange('prevention', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-amber-600">🚨</span> 4. Conduite à Tenir en Cas d'Urgence
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Engagement permanent ou réflexe d'urgence..."
              value={data.details?.urgence}
              onChange={(e) => handleDetailChange('urgence', e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Preuve visuelle (Obligatoire)
          </label>
          <label
            className={`w-full h-44 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center gap-3 transition-all cursor-pointer overflow-hidden ${data.photo ? "border-hydro bg-hydro/5" : "border-gray-200 bg-gray-50"}`}
          >
            {data.photo ? (
              <img
                src={data.photo}
                className="w-full h-full object-cover"
                alt="Capture terrain"
              />
            ) : (
              <>
                <div className="p-4 bg-white rounded-full shadow-sm text-hydro">
                  <Camera className="w-8 h-8" />
                </div>
                <span className="text-xs text-gray-500 font-bold uppercase tracking-tight">
                  Prendre la photo du groupe
                </span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleCapture}
            />
          </label>
        </div>

        <button
          onClick={handleSave}
          disabled={isSubmitting}
          className="w-full py-5 bg-hydro text-white font-black rounded-2xl shadow-xl shadow-hydro/30 active:scale-95 transition-all mt-6 uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer text-sm"
        >
          {isSubmitting ? "Enregistrement..." : editingItem ? <>VALIDER LA MODIFICATION</> : <>AJOUTER & GÉNÉRER PDF</>}
        </button>
      </div>
    </div>
  );
}

function LawModule() {
  const [laws] = useState<LegalReference[]>(LAWS_DATA);
  const [filter, setFilter] = useState<LawCategory | "TOUS">("TOUS");
  const [search, setSearch] = useState("");

  // Charger la conformité interactive depuis le stockage local ou les valeurs par défaut
  const [complianceStates, setComplianceStates] = useState<
    Record<string, boolean>
  >(() => {
    const saved = localStorage.getItem("excellence_laws_compliance");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Ignorer l'erreur
      }
    }
    const initial: Record<string, boolean> = {};
    LAWS_DATA.forEach((l) => {
      initial[l.id] = l.isCompliant;
    });
    return initial;
  });

  const [checkedPoints, setCheckedPoints] = useState<
    Record<string, Record<number, boolean>>
  >(() => {
    const saved = localStorage.getItem("excellence_laws_points");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Ignorer l'erreur
      }
    }
    return {};
  });

  const toggleCompliance = (id: string) => {
    const updated = { ...complianceStates, [id]: !complianceStates[id] };
    setComplianceStates(updated);
    localStorage.setItem("excellence_laws_compliance", JSON.stringify(updated));
  };

  const togglePoint = (lawId: string, idx: number) => {
    const lawPoints = { ...(checkedPoints[lawId] || {}) };
    lawPoints[idx] = !lawPoints[idx];
    const updated = { ...checkedPoints, [lawId]: lawPoints };
    setCheckedPoints(updated);
    localStorage.setItem("excellence_laws_points", JSON.stringify(updated));

    // Si tous les points clés (4 points) sont cochés, on valide automatiquement la conformité
    const law = laws.find((l) => l.id === lawId);
    if (law) {
      const allChecked = law.keyPoints.every((_, i) => lawPoints[i]);
      if (allChecked && !complianceStates[lawId]) {
        const nextCompliance = { ...complianceStates, [lawId]: true };
        setComplianceStates(nextCompliance);
        localStorage.setItem(
          "excellence_laws_compliance",
          JSON.stringify(nextCompliance),
        );
      }
    }
  };

  const lawsCheckedCount = (lawId: string) => {
    return Object.values(checkedPoints[lawId] || {}).filter(Boolean).length;
  };

  const categories: (LawCategory | "TOUS")[] = [
    "TOUS",
    "Droit Minier",
    "Substances Explosives",
    "Santé et Sécurité",
    "Équipements",
    "Environnement & Eau",
    "Normes Internationales",
  ];

  const filtered = laws.filter((l) => {
    const matchesFilter = filter === "TOUS" || l.category === filter;
    const matchesSearch =
      l.title.toLowerCase().includes(search.toLowerCase()) ||
      l.officialName.toLowerCase().includes(search.toLowerCase()) ||
      l.category.toLowerCase().includes(search.toLowerCase()) ||
      l.keyPoints.some((kp) => kp.toLowerCase().includes(search.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const lawOfMonth = laws.find((l) => l.isLawOfMonth);

  // Statistiques de conformité dynamiques
  const totalCount = laws.length;
  const compliantCount = laws.filter((l) => complianceStates[l.id]).length;
  const complianceScore =
    totalCount > 0 ? (compliantCount / totalCount) * 100 : 100;

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      {/* 1. Header Section - 100% White Background with Sky Blue & Red Touches */}
      <div className="bg-white border-t-8 border-t-hydro rounded-[2.5rem] p-8 shadow-sm space-y-6 relative overflow-hidden">
        {/* Top brand line representing sky blue (hydro) & deep red (mines) */}
        <div className="absolute top-0 left-0 w-2/3 h-1 bg-hydro" />
        <div className="absolute top-0 right-0 w-1/3 h-1 bg-mines" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-black bg-mines/10 text-mines px-3.5 py-1.5 rounded-full uppercase tracking-widest font-tech">
                Standard Haute Sécurité d'Hydromine
              </span>
              <span className="text-[9px] font-black bg-hydro/10 text-hydro px-3.5 py-1.5 rounded-full uppercase tracking-widest font-tech">
                Plateforme Juridique Active
              </span>
            </div>
            <div>
              <h2 className="text-4xl font-extrabold text-slate-900 tracking-tighter uppercase font-tech leading-none flex items-center gap-4">
                <Scale className="w-9 h-9 text-hydro" /> Référentiel Légal
              </h2>
              <p className="text-slate-500 font-medium max-w-3xl text-sm mt-3 leading-relaxed">
                La conformité réglementaire est le socle de la culture{" "}
                <span className="font-bold text-mines">
                  "Zéro Accident" de EXCELLENCE
                </span>
                . Ce portail interactif synthétise les textes majeurs de la
                législation marocaine (Code Minier, Règlement des Mines, Lois
                sur l'Eau) et offre des outils d'audit terrain en temps réel.
              </p>
            </div>
          </div>

          {/* Dynamic score card in header */}
          <div className="flex flex-col sm:flex-row items-stretch gap-4 shrink-0">
            <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100 flex items-center gap-4">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center font-tech font-black text-xl shadow-inner ${complianceScore >= 80 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}
              >
                {Math.round(complianceScore)}%
              </div>
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
                  Taux de Conformité
                </p>
                <p className="text-xs font-bold text-slate-800 mt-1">
                  {compliantCount} / {totalCount} Textes Validés
                </p>
                <p className="text-[9px] text-slate-400 font-medium">
                  Auto-évaluation interactive
                </p>
              </div>
            </div>

            <button
              onClick={() =>
                generateLegalAuditPDF(laws, complianceStates, complianceScore)
              }
              className="px-6 py-4 bg-slate-950 text-white font-black rounded-3xl shadow-xl shadow-slate-900/10 hover:bg-mines hover:shadow-mines/10 active:scale-95 transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2 border-b-4 border-b-slate-950 shrink-0"
            >
              <FileDown className="w-5 h-5 text-hydro animate-pulse" />
              <span>Générer Bilan (PDF)</span>
            </button>
          </div>
        </div>

        {/* Bilingual Arabic Rule 4 inclusion in header */}
        <div
          className="border-t border-slate-100 pt-5 flex flex-col md:flex-row items-center justify-between gap-4"
          dir="rtl"
        >
          <div className="text-right space-y-1">
            <p className="text-xl font-extrabold text-slate-900 leading-tight">
              المنصة القانونية والمطابقة التنظيمية - EXCELLENCE
            </p>
            <p className="text-xs font-bold text-slate-400">
              إدارة معايير السلامة المهنية، القوانين المائية والتحكم في مخاطر
              تساقط الأحجار بالوسط المنجمي
            </p>
          </div>
          <div className="text-[10px] font-mono text-slate-400 tracking-wider font-semibold">
            EXCELLENCE HSE COMPLIANCE STANDARD v2.1
          </div>
        </div>
      </div>

      {lawOfMonth && (
        <div className="bg-slate-900 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
          <div className="relative z-10 space-y-6">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-black text-hydro uppercase tracking-[0.3em] bg-hydro/10 px-4 py-2 rounded-full border border-hydro/20 flex items-center gap-2">
                <Award className="w-4 h-4" /> Focus Réglementaire du Mois
              </span>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                {lawOfMonth.category}
              </span>
            </div>
            <div className="space-y-2">
              <h3 className="text-3xl font-black text-white tracking-tighter italic leading-tight">
                {lawOfMonth.title}
              </h3>
              <p className="text-xs text-hydro font-black uppercase tracking-widest">
                {lawOfMonth.officialName}
              </p>
            </div>
            <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 backdrop-blur-sm">
              <p className="text-slate-300 font-medium italic leading-relaxed">
                "{lawOfMonth.decisionSummary}"
              </p>
            </div>
            <div className="flex gap-4">
              {lawOfMonth.keyPoints.slice(0, 2).map((kp, i) => (
                <div
                  key={i}
                  className="px-4 py-2 bg-white/5 rounded-xl border border-white/5 text-[9px] font-bold text-slate-400 uppercase tracking-widest"
                >
                  {kp}
                </div>
              ))}
            </div>
          </div>
          <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-hydro/20 blur-[120px] rounded-full" />
        </div>
      )}

      {/* Filter & Search */}
      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
        <div className="relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
          <input
            type="text"
            placeholder="RECHERCHER UN TEXTE, UNE LOI (ex: BOUTEFEU, EAU, PURGE)..."
            className="w-full bg-slate-50 border-transparent rounded-[1.5rem] pl-16 pr-8 py-6 text-xs font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-hydro/20 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`px-8 py-3.5 rounded-2xl text-[9px] font-black uppercase tracking-widest border-2 transition-all shrink-0 ${filter === c ? "bg-slate-900 border-slate-900 text-white shadow-xl scale-105" : "bg-white border-slate-50 text-slate-400 hover:border-slate-200"}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 gap-6">
        {filtered.map((law) => (
          <motion.div
            key={law.id}
            layout
            className="p-8 bg-white border border-slate-100 rounded-[3rem] shadow-sm hover:shadow-xl transition-all relative overflow-hidden group"
          >
            <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-black bg-hydro/10 text-hydro px-4 py-1.5 rounded-full uppercase tracking-widest border border-hydro/10">
                    {law.category}
                  </span>
                  <span className="text-[10px] font-bold text-slate-300 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />{" "}
                    {new Date(law.date).getFullYear()}
                  </span>
                  {complianceStates[law.id] ? (
                    <span className="text-[9px] font-black bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-full flex items-center gap-2 border border-emerald-100 italic">
                      <ShieldCheck className="w-3.5 h-3.5" /> CONFORME
                    </span>
                  ) : (
                    <span className="text-[9px] font-black bg-amber-50 text-amber-600 px-3 py-1.5 rounded-full flex items-center gap-2 border border-amber-100 italic">
                      <AlertTriangle className="w-3.5 h-3.5" /> ÉCART IDENTIFIÉ
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="font-black text-slate-800 text-2xl tracking-tight leading-tight group-hover:text-hydro transition-colors italic">
                    {law.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.1em] mt-1">
                    {law.officialName}
                  </p>
                </div>
              </div>
              <button className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-900 hover:text-white transition-all group/btn">
                <ExternalLink className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              <div className="lg:col-span-3 space-y-4">
                <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100 relative">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-hydro" />{" "}
                      Incontournables Terrains (Audit Checklist)
                    </p>
                    <span className="text-[9px] font-tech font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full uppercase tracking-widest">
                      {lawsCheckedCount(law.id)} / {law.keyPoints.length}{" "}
                      Vérifiés
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {law.keyPoints.map((kp, idx) => {
                      const isPointChecked = !!(
                        checkedPoints[law.id] && checkedPoints[law.id][idx]
                      );
                      return (
                        <div
                          key={idx}
                          onClick={() => togglePoint(law.id, idx)}
                          className={`p-4 rounded-2xl border flex items-start gap-4 cursor-pointer transition-all ${isPointChecked ? "bg-hydro/5 border-hydro/20 text-slate-800" : "bg-white border-slate-100 text-slate-600 hover:border-slate-200"}`}
                        >
                          <div
                            className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border transition-all shrink-0 ${isPointChecked ? "bg-hydro border-hydro text-white" : "border-slate-300 bg-slate-50"}`}
                          >
                            {isPointChecked && (
                              <span className="text-[9px] font-extrabold">
                                ✔
                              </span>
                            )}
                          </div>
                          <span className="text-[12px] font-bold leading-relaxed">
                            {kp}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 flex flex-col justify-between gap-4">
                <div className="bg-amber-50 p-6 rounded-[2rem] border border-amber-100/50 flex-1 relative">
                  <div className="absolute top-6 right-6 opacity-10">
                    <HelpCircle className="w-12 h-12 text-amber-900" />
                  </div>
                  <p className="text-[10px] font-black text-amber-600 uppercase tracking-[0.2em] mb-4 italic font-tech">
                    Synthèse Décisionnelle
                  </p>
                  <p className="text-[13px] font-semibold text-slate-800 leading-relaxed italic relative z-10">
                    "{law.decisionSummary}"
                  </p>
                </div>

                {/* Audit toggle trigger */}
                <div className="p-4 rounded-[2rem] border flex items-center justify-between gap-4 transition-all bg-slate-50 border-slate-100">
                  <div className="space-y-1">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
                      Diagnostic Audit
                    </p>
                    <p
                      className={`text-xs font-bold font-tech mt-1 ${complianceStates[law.id] ? "text-emerald-600" : "text-amber-600"}`}
                    >
                      {complianceStates[law.id]
                        ? "CONFORME (CONTRÔLE OK)"
                        : "ÉCART / ACTION REQUIS"}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleCompliance(law.id)}
                    className={`px-4 py-2.5 rounded-xl font-bold text-[9px] uppercase tracking-widest transition-all ${complianceStates[law.id] ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/10" : "bg-amber-100 text-amber-800 border border-amber-200"}`}
                  >
                    {complianceStates[law.id] ? "✓ Validé" : "⚠ Déclarer Écart"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* RAPPORT DES SUGGESTIONS DE MODIFICATIONS (EXPERT HSE SENIOR) */}
      <div className="bg-white p-8 rounded-[3rem] border-2 border-dashed border-slate-200/80 shadow-md space-y-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-rose-50 text-[#E82127] rounded-2xl border border-rose-100">
              <Scale className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[10px] font-black text-[#E82127] uppercase tracking-[0.2em] font-tech font-sans">
                AUDIT INTERNE DES ÉCARTS
              </span>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight font-tech uppercase">
                RAPPORT DES SUGGESTIONS DE MODIFICATIONS
              </h3>
            </div>
          </div>
          <span className="text-[10px] font-black bg-slate-900 text-white px-4 py-2 rounded-xl uppercase tracking-widest font-mono">
            EXPERT HSE SENIOR
          </span>
        </div>

        {/* Audit Core Analysis */}
        {laws.filter((l) => !complianceStates[l.id]).length === 0 ? (
          <div className="text-center py-10 space-y-4">
            <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto" />
            <div>
              <h4 className="text-lg font-black uppercase text-slate-800 font-tech">
                STATUT GÉNÉRAL DE SÉCURITÉ : CONFORMITÉ ABSOLUE
              </h4>
              <p className="text-xs text-slate-500 mt-2 max-w-xl mx-auto leading-relaxed font-sans">
                Félicitations ! L'évaluation montre un alignement total des opérations de <strong>EXCELLENCE</strong> avec le cadre législatif marocain et les normes internationales.
              </p>
            </div>
            {/* Arabic RTL Banner */}
            <div dir="rtl" className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50 max-w-xl mx-auto space-y-1">
              <p className="text-sm font-extrabold text-[#10B981]">تحقيق المطابقة القانونية الكاملة - EXCELLENCE</p>
              <p className="text-xs text-slate-600 font-semibold">
                جميع تدابير السلامة، التهوية، ومقاومة تساقط الأحجار ومراقبة الآلات مطابقة لدفاتر التحملات والقوانين الجاري بها العمل.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-5 bg-amber-50 border border-amber-200/50 rounded-3xl flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-black uppercase text-slate-900 font-tech">
                  {laws.filter((l) => !complianceStates[l.id]).length} Diagnostic(s) critique(s) en suspens
                </h4>
                <p className="text-xs text-slate-600 font-medium mt-1 leading-relaxed font-sans">
                  L'audit montre des écarts réglementaires actifs. En tant qu'<strong>Expert HSE Senior</strong>, je vous prescris les modifications et rectifications immédiates ci-dessous pour protéger juridiquement et techniquement le site minier de <strong>EXCELLENCE</strong>.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {laws.filter((l) => !complianceStates[l.id]).map((law) => {
                // Determine a specific technical / legal recommendation based on ID
                let rec = "Mettre à jour l'audit complet de ce registre ou procéder à l'inspection immédiate par un organisme certifié.";
                let recDarija = "يجب تسوية الوضعية القانونية ومراقبة المعايير التقنية فورا.";
                
                if (law.id === 'L1') {
                  rec = "Nommer formellement un agent de sécurité civile et consigner la responsabilité civile de l'état-major.";
                  recDarija = "تعيين المسؤول المدني وتأمين السلامة الشاملة للعمال.";
                } else if (law.id === 'L2') {
                  rec = "Renforcer l'aérage forcé (débit minimum 50L/s par homme) et systématiser la purge avant toute reprise pour bloquer les risques de تساقط الأحجار.";
                  recDarija = "تأمين التهوئة الكافية وتحصين الأسقف بالدعم الإجباري لتفادي خطر تساقط الأحجار.";
                } else if (law.id === 'L3_Water') {
                  rec = "Installer d'urgence des piézomètres certifiés par l'Agence de Bassin Hydraulique (ABH) pour contrôler la nappe.";
                  recDarija = "تثبيت أجهزة قياس مستوى المياه الجوفية والحد من تسرب المياه الحمضية.";
                } else if (law.id === 'L5') {
                  rec = "Mettre sous scellés séparés les détonateurs et les explosifs en présence de la Gendarmerie Royale.";
                  recDarija = "الفصل التام للمتفجرات عن الصواعق تحت حراسة الدرك الملكي وإيقاف أي تلاعب بالملفات.";
                } else if (law.id === 'L6') {
                  rec = "Activer formellement les réunions mensuelles du Comité de Sécurité et d'Hygiène (CSH des 4 derniers trimestres).";
                  recDarija = "تفعيل لجنة السلامة وحفظ الصحة وتدريب العمال على حق الانسحاب عند الخطر.";
                } else if (law.id === 'L10_Statut') {
                  rec = "Organiser des élections transparentes pour nommer les Délégués à la Sécurité des Mineurs de fond.";
                  recDarija = "انتخاب مناديب السلامة وعمال المنجم لمراقبة الآبار والأنفاق أسبوعيا.";
                } else if (law.id === 'L11_Secours') {
                  rec = "Acquérir des Appareils Respiratoires Isolants (ARI) Dräger pour le corps de sauvetage et faire une simulation d'asphyxie.";
                  recDarija = "توفير أقنعة التنفس المستقلة في الملاجئ وإجراء تمرين إخلاء سنوي يحاكي الاختناق.";
                } else if (law.id === 'L12_OIT') {
                  rec = "Intégrer les chartes de leadership participatif OIT 176 dans les sessions de causeries (Toolbox meetings).";
                  recDarija = "احترام المعايير الدولية لمنظمة العمل الدولية وإشراك العمال في اتخاذ القرار وتأمين الوقاية.";
                } else if (law.id === 'L13_Loi49') {
                  rec = "Réaliser une simulation acoustique et sismique de dynamitage pour mitiger le mécontentement local.";
                  recDarija = "قياس مستويات الضجيج والاهتزازات الناتجة عن التفجير لحماية التجمعات السكنية المجاورة.";
                } else if (law.id === 'L14_Classed') {
                  rec = "Déclarer légalement vos installations lourdes de broyage en Préfecture au titre de la 1ère classe.";
                  recDarija = "ترخيص الكسارات المنجمية ومخازن الوقود والمولدات الكبرى لدى السلطات الإقليمية.";
                }

                return (
                  <div key={law.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] font-black bg-[#E82127]/10 text-[#E82127] border border-[#E82127]/20 px-2 py-0.5 rounded-md uppercase">
                        ÉCART : {law.title}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400 font-bold">
                        ID: {law.id}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-[#E82127] uppercase tracking-wider font-tech">
                        MODIFICATION PRESCRITE (EXPERT HSE) :
                      </p>
                      <p className="text-xs font-bold text-slate-800 leading-relaxed font-sans">
                        {rec}
                      </p>
                    </div>
                    
                    {/* Arabic RTL prescriptive item */}
                    <div dir="rtl" className="bg-white p-3 rounded-xl border border-slate-200/50 space-y-1">
                      <p className="text-[9px] font-black text-rose-600 uppercase tracking-wider">توجيه المطابقة التقنية والتنظيمية:</p>
                      <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                        {recDarija}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Official Access Section */}
      <div className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm space-y-8 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-xl shrink-0 rotate-3">
            <AlertOctagon className="w-12 h-12 text-hydro" />
          </div>
          <div className="space-y-4">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight italic">
              Accès aux Textes Complets & Avertissement
            </h3>
            <p className="text-slate-500 font-medium leading-relaxed text-sm">
              Les fiches ci-dessus sont des{" "}
              <span className="font-bold text-slate-900 font-tech">
                synthèses opérationnelles
              </span>{" "}
              destinées à faciliter la compréhension immédiate des obligations
              sur le terrain. Elles ne remplacent en aucun cas les textes
              législatifs officiels.
              <br />
              <br />
              Pour toute application juridique, technique détaillée ou audit de
              conformité, vous{" "}
              <span className="font-bold text-slate-900 italic">
                devez impérativement vous procurer les versions PDF intégrales
              </span>{" "}
              sur les portails officiels :
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="http://www.sgg.gov.ma/BulletinOfficiel.aspx"
                target="_blank"
                className="flex items-center gap-2 px-5 py-3 bg-slate-50 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-900 hover:bg-hydro hover:text-white transition-all shadow-sm"
              >
                <Globe className="w-4 h-4" /> Bulletin Officiel (SGG)
              </a>
              <a
                href="https://www.mem.gov.ma/"
                target="_blank"
                className="flex items-center gap-2 px-5 py-3 bg-slate-50 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-900 hover:bg-hydro hover:text-white transition-all shadow-sm"
              >
                <Globe className="w-4 h-4" /> Ministère des Mines
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Moroccan VLEP Section */}
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-red-100 rounded-2xl">
            <Wind className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic">
              Valeurs Limites d'Exposition (VLEP Maroc)
            </h3>
            <p className="text-slate-500 font-medium text-sm">
              Seuils réglementaires officiels pour les gaz en milieu minier
              (Arrêté 147-08)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {VLEP_DATA.map((v) => (
            <div
              key={v.id}
              className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
            >
              <div className="relative z-10 space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xl font-black text-slate-900 leading-none">
                      {v.gaz}
                    </h4>
                    <p className="text-sm font-bold text-red-600 mt-1">
                      {v.formule}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      {v.referenceReglementaire}
                    </p>
                    <p className="text-xs font-bold text-slate-900 mt-1">
                      Norme Marocaine NM
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                      VLEP (ppm)
                    </p>
                    <p className="text-2xl font-black text-slate-900">
                      {v.vlep_ppm}{" "}
                      <sub className="text-xs font-medium text-slate-400 uppercase">
                        ppm
                      </sub>
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                      VLEP (mg/m³)
                    </p>
                    <p className="text-2xl font-black text-slate-900">
                      {v.vlep_mgm3}{" "}
                      <sub className="text-xs font-medium text-slate-400 uppercase">
                        mg/m³
                      </sub>
                    </p>
                  </div>
                </div>

                <div className="bg-red-50 p-6 rounded-3xl border border-red-100">
                  <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-2 flex items-center gap-2 italic">
                    <AlertTriangle className="w-3 h-3" /> Effets sur la Santé
                  </p>
                  <p className="text-sm font-medium text-slate-700 leading-relaxed">
                    {v.effetsSante}
                  </p>
                </div>
              </div>
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                <Wind className="w-24 h-24 text-red-900" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Expert Advice Section */}
      <div className="bg-amber-900 p-12 rounded-[3.5rem] text-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-hydro rounded-2xl">
                <Lightbulb className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-black tracking-tighter uppercase italic">
                Conseil d'Expert : Préparer un audit DRE
              </h3>
            </div>
            <div className="space-y-4 text-amber-100 font-medium leading-relaxed">
              <p>
                Lors d'une visite de la Direction Régionale de l'Énergie (DRE),
                l'animateur HSE doit avoir les documents suivants prêts et
                classés :
              </p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  "Le Règlement Général d'Exploitation (RGE) à jour",
                  "Le registre du personnel habilité (Artificiers, Conducteurs)",
                  "Les rapports de VGP récents des treuils et compresseurs",
                  "Le plan d'aérage avec mesures de gaz hebdomadaires",
                  "Le registre des tirs et de consommation d'explosifs",
                  "Les comptes rendus du CSH des 4 derniers trimestres",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm">
                    <CheckCircle className="w-4 h-4 text-hydro mt-1 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="shrink-0">
            <div className="w-32 h-32 rounded-full border-4 border-white/10 flex items-center justify-center bg-white/5 backdrop-blur-xl">
              <span className="text-4xl font-black text-hydro">!</span>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-hydro/10 blur-[150px] -mr-48 -mt-48 rounded-full" />
      </div>
    </div>
  );
}

function SafetyFlashCard({ flash }: { flash: SafetyFlash }) {
  return (
    <motion.div
      layout
      className="p-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm hover:shadow-md transition-all space-y-4"
    >
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <span
            className={`text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
              flash.priority === "CRITIQUE"
                ? "bg-red-100 text-red-600"
                : flash.priority === "Haute"
                  ? "bg-orange-100 text-orange-600"
                  : "bg-blue-100 text-blue-600"
            }`}
          >
            Priorité {flash.priority}
          </span>
          <h4 className="font-black text-gray-800 text-xl tracking-tight leading-none mt-2">
            {flash.theme}
          </h4>
        </div>
        <div className="p-3 bg-slate-50 rounded-2xl">
          {flash.theme === "Aérage et Gaz" ? (
            <Wind className="w-5 h-5 text-hydro" />
          ) : flash.theme === "Risque Électrique" ? (
            <Zap className="w-5 h-5 text-amber-500" />
          ) : flash.theme === "Utilisation des Explosifs" ? (
            <Flame className="w-5 h-5 text-red-500" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-slate-400" />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="bg-red-50/30 p-4 rounded-2xl border border-red-50">
            <p className="text-[8px] font-black text-red-600 uppercase tracking-widest mb-1">
              Le Risque
            </p>
            <p className="text-xs font-bold text-slate-700 leading-relaxed">
              {flash.risk}
            </p>
          </div>
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">
              La Conséquence
            </p>
            <p className="text-xs font-medium text-slate-600 leading-relaxed">
              {flash.consequence}
            </p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="bg-emerald-50/30 p-4 rounded-2xl border border-emerald-50">
            <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1">
              Règle de Sécurité (Action)
            </p>
            <p className="text-xs font-black text-emerald-700 leading-relaxed uppercase">
              {flash.action}
            </p>
          </div>
          <div className="bg-amber-50/30 p-4 rounded-2xl border border-amber-100">
            <p className="text-[8px] font-black text-amber-600 uppercase tracking-widest mb-1">
              Point de Contrôle
            </p>
            <p className="text-[10px] font-bold text-amber-800 leading-tight italic">
              <span className="mr-2">🔍</span> {flash.controlPoint}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ThemeDeepDive({
  theme,
  onClose,
}: {
  theme: EnrichedSafetyTheme;
  onClose: () => void;
}) {
  const [activeView, setActiveView] = useState<
    "SENSIBILISATION" | "SUMMARY" | "TECHNICAL" | "LEGAL" | "QUIZ"
  >("SENSIBILISATION");
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [language, setLanguage] = useState<"FR" | "AR">("FR");

  const associatedLaws = LAWS_DATA.filter((l) =>
    theme.legalBaseIds.includes(l.id),
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <div className="bg-white p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-50 rounded-xl transition-all"
          >
            <ArrowLeft className="w-5 h-5 text-slate-400" />
          </button>
          <div>
            <span className="text-[9px] font-black text-hydro uppercase tracking-widest">
              {theme.category}
            </span>
            <h3 className="text-lg font-black text-slate-900 tracking-tight leading-none">
              {theme.title}
            </h3>
          </div>
        </div>
        <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar">
          {["SENSIBILISATION", "SUMMARY", "TECHNICAL", "LEGAL", "QUIZ"].map(
            (view) => (
              <button
                key={view}
                onClick={() => setActiveView(view as any)}
                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeView === view ? "bg-slate-900 text-white shadow-md" : "text-slate-400 hover:bg-slate-50"}`}
              >
                {view === "SENSIBILISATION" && "Sensibilisation"}
                {view === "SUMMARY" && "Résumé"}
                {view === "TECHNICAL" && "Technologie"}
                {view === "LEGAL" && "Lois"}
                {view === "QUIZ" && "Quiz"}
              </button>
            ),
          )}
        </div>
      </div>

      <div className="flex-1 p-6 md:p-12 max-w-5xl mx-auto w-full pb-24">
        <AnimatePresence mode="wait">
          {activeView === "SENSIBILISATION" && (
            <motion.div
              key="sensibilisation"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-8"
            >
              <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 relative overflow-hidden">
                <div className="relative z-10 space-y-8">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="p-4 bg-hydro/10 rounded-2xl">
                        <ShieldCheck className="w-8 h-8 text-hydro" />
                      </div>
                      <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">
                        Module de Sensibilisation
                      </h2>
                    </div>

                    {/* Language Tabs */}
                    <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit">
                      <button
                        onClick={() => setLanguage("FR")}
                        className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${language === "FR" ? "bg-white text-hydro shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                      >
                        Français
                      </button>
                      <button
                        onClick={() => setLanguage("AR")}
                        className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${language === "AR" ? "bg-white text-hydro shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                      >
                        Darija
                      </button>
                    </div>
                  </div>

                  {(theme.fullSensitisation?.speech ||
                    theme.fullSensitisation?.speechDarija) && (
                    <div className="bg-slate-900 p-8 rounded-[2.5rem] relative group border-2 border-hydro/30 shadow-2xl overflow-hidden">
                      {/* Decorative elements */}
                      <div className="absolute top-0 right-0 w-64 h-64 bg-hydro/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none"></div>

                      <div className="absolute -top-4 -left-4 bg-hydro p-4 rounded-2xl shadow-lg transform -rotate-12 group-hover:rotate-0 transition-transform duration-500 z-10">
                        <MessageSquare className="w-6 h-6 text-white" />
                      </div>
                      <div className="relative z-10 space-y-4">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-black text-hydro uppercase tracking-[0.2em] mb-2">
                            {language === "FR"
                              ? "Discours de l'Animateur EXCELLENCE"
                              : "خطاب منشط السلامة EXCELLENCE"}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">
                              {language === "FR"
                                ? "Version Vocale Prête"
                                : "النسخة الصوتية جاهزة"}
                            </span>
                          </div>
                        </div>
                        <p
                          className={`text-xl font-bold text-white leading-relaxed italic pr-4 whitespace-pre-wrap ${language === "AR" ? "text-right font-arabic" : ""}`}
                          dir={language === "AR" ? "rtl" : "ltr"}
                        >
                          "
                          {language === "FR"
                            ? theme.fullSensitisation?.speech
                            : theme.fullSensitisation?.speechDarija}
                          "
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <h4 className="text-xl font-black text-red-600 uppercase italic flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5" /> Les Risques
                        Majeurs
                      </h4>
                      <div className="space-y-3">
                        {theme.fullSensitisation?.risks.map((risk, i) => (
                          <div
                            key={i}
                            className="flex gap-4 p-4 bg-red-50/50 rounded-2xl border border-red-100"
                          >
                            <span className="font-black text-red-600">
                              0{i + 1}
                            </span>
                            <p className="text-sm font-bold text-slate-700">
                              {risk}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <h4 className="text-xl font-black text-emerald-600 uppercase italic flex items-center gap-2">
                        <CheckCircle className="w-5 h-5" /> Mesures de
                        Prévention
                      </h4>
                      <div className="space-y-3">
                        {theme.fullSensitisation?.prevention.map((prev, i) => (
                          <div
                            key={i}
                            className="flex gap-4 p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100"
                          >
                            <span className="font-black text-emerald-600">
                              {i + 1}
                            </span>
                            <p className="text-sm font-bold text-slate-700">
                              {prev}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100">
                    <h4 className="text-xl font-black text-slate-900 uppercase italic mb-6">
                      Indicateurs de Performance (KPIs)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      {theme.fullSensitisation?.kpis.map((kpi, i) => (
                        <div
                          key={i}
                          className="bg-slate-50 p-6 rounded-3xl border border-slate-100 text-center hover:bg-slate-100 transition-all"
                        >
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                            {kpi.label}
                          </p>
                          <p className="text-4xl font-black text-slate-900 tracking-tighter">
                            {kpi.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === "SUMMARY" && (
            <motion.div
              key="summary"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 relative overflow-hidden">
                <div className="relative z-10 space-y-6">
                  <div className="p-4 bg-hydro/10 w-fit rounded-3xl">
                    <Lightbulb className="w-8 h-8 text-hydro" />
                  </div>
                  <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic">
                    L'Essentiel en Bref
                  </h1>
                  <p className="text-xl text-slate-500 font-medium leading-relaxed italic border-l-4 border-hydro pl-6">
                    {theme.summary || theme.introduction}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                    <div className="p-6 bg-red-50 rounded-[2.5rem] border border-red-100 flex items-start gap-4">
                      <div className="p-3 bg-white rounded-2xl shadow-sm">
                        <AlertTriangle className="w-6 h-6 text-red-500" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">
                          Impact Critique
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {theme.criticalRisks[0].title}
                        </p>
                      </div>
                    </div>
                    <div className="p-6 bg-emerald-50 rounded-[2.5rem] border border-emerald-100 flex items-start gap-4">
                      <div className="p-3 bg-white rounded-2xl shadow-sm">
                        <ShieldCheck className="w-6 h-6 text-emerald-500" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">
                          Règle de Vie
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {theme.goldenRules[0]}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
                <div className="relative z-10 flex items-center gap-8">
                  <div className="p-6 bg-white/10 rounded-full shrink-0">
                    <Zap className="w-10 h-10 text-hydro" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-hydro uppercase tracking-[0.3em] mb-2">
                      Did You Know? / Le Saviez-vous ?
                    </p>
                    <p className="text-xl font-medium text-slate-300 italic">
                      "{theme.didYouKnow}"
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === "TECHNICAL" && (
            <motion.div
              key="technical"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <h4 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic flex items-center gap-3">
                    <Cpu className="w-6 h-6 text-blue-500" /> Technologies
                    Déployées
                  </h4>
                  <div className="space-y-4">
                    {(theme.technology || []).map((tech, idx) => (
                      <div
                        key={idx}
                        className="p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 group hover:border-blue-200 transition-all"
                      >
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center font-black text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                          {idx + 1}
                        </div>
                        <p className="font-black text-slate-800 uppercase text-xs">
                          {tech}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-6">
                  <h4 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic flex items-center gap-3">
                    <History className="w-6 h-6 text-amber-500" /> Méthodes de
                    Travail
                  </h4>
                  <div className="space-y-4">
                    {theme.goldenRules.map((rule, idx) => (
                      <div
                        key={idx}
                        className="p-6 bg-amber-50/50 rounded-[2rem] border border-amber-100 flex items-start gap-4"
                      >
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 font-black text-amber-600 text-xs shadow-sm">
                          {idx + 1}
                        </div>
                        <p className="text-sm font-bold text-slate-700 leading-relaxed">
                          {rule}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === "LEGAL" && (
            <motion.div
              key="legal"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 gap-6">
                {(theme.laws || associatedLaws.map((l) => l.title)).map(
                  (law, idx) => {
                    const fullLaw = associatedLaws.find(
                      (l) => l.title === law || l.officialName === law,
                    );
                    return (
                      <div
                        key={idx}
                        className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all"
                      >
                        <div className="flex justify-between items-start mb-6">
                          <div className="space-y-1">
                            <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest">
                              Base Légale
                            </span>
                            <h4 className="text-xl font-black text-slate-900">
                              {fullLaw?.title || law}
                            </h4>
                          </div>
                          <Scale className="w-6 h-6 text-slate-200" />
                        </div>
                        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                          <p className="text-sm font-medium text-slate-700 leading-relaxed">
                            {fullLaw?.decisionSummary ||
                              "Référence obligatoire au Règlement de Police des Mines et aux directives de sécurité nationales."}
                          </p>
                        </div>
                      </div>
                    );
                  },
                )}
              </div>
            </motion.div>
          )}

          {activeView === "QUIZ" && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <SafetyQuiz quiz={theme.quiz} onComplete={setQuizScore} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Branding Footer */}
        <div className="mt-12 pt-8 border-t border-slate-200 text-center">
          <p className="text-sm font-bold text-slate-400 italic">
            La vigilance est notre bouclier, la sécurité notre priorité absolue
            pour{" "}
            <span className="text-amber-400 font-extrabold uppercase tracking-tighter">
              HYDRO
            </span>
            <span className="text-red-900 font-extrabold uppercase tracking-tighter">
              MINES
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

function SafetyQuiz({
  quiz,
  onComplete,
}: {
  quiz: SafetyQuizQuestion[];
  onComplete: (score: number) => void;
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const handleOptionClick = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);
    if (idx === quiz[currentStep].correctAnswer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentStep < quiz.length - 1) {
      setCurrentStep((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResult(true);
      onComplete(score);
    }
  };

  if (showResult) {
    const percentage = Math.round((score / quiz.length) * 100);
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-12 rounded-[3.5rem] shadow-2xl border border-slate-100 text-center space-y-8"
      >
        <div
          className={`w-32 h-32 rounded-full mx-auto flex items-center justify-center text-4xl shadow-lg ${percentage >= 70 ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"}`}
        >
          {percentage >= 70 ? "🏆" : "📚"}
        </div>
        <div>
          <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">
            Résultat du Quiz
          </h3>
          <p className="text-slate-500 font-bold mt-2">
            Score : {score} / {quiz.length} ({percentage}%)
          </p>
        </div>
        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 italic font-medium text-slate-600">
          {percentage >= 70
            ? "Félicitations Expert ! Vous maîtrisez parfaitement ce module de sécurité."
            : "Bonne tentative. Nous vous recommandons de relire la section Sensibilisation avant de réessayer."}
        </div>
        <button
          onClick={() => {
            setShowResult(false);
            setCurrentStep(0);
            setScore(0);
            setSelectedOption(null);
            setIsAnswered(false);
          }}
          className="w-full py-5 bg-slate-900 text-white rounded-[1.5rem] font-black uppercase tracking-widest shadow-xl hover:shadow-2xl transition-all"
        >
          Recommencer le module
        </button>
      </motion.div>
    );
  }

  const currentQuestion = quiz[currentStep];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center px-4">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          Question {currentStep + 1} sur {quiz.length}
        </span>
        <div className="flex gap-1">
          {quiz.map((_, idx) => (
            <div
              key={idx}
              className={`w-2 h-1 rounded-full transition-all ${idx === currentStep ? "w-6 bg-hydro" : idx < currentStep ? "bg-emerald-400" : "bg-slate-200"}`}
            />
          ))}
        </div>
      </div>

      <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 space-y-8">
        <h3 className="text-2xl font-black text-slate-900 leading-tight">
          {currentQuestion.question}
        </h3>

        <div className="space-y-4">
          {currentQuestion.options.map((option, idx) => {
            const isCorrect = idx === currentQuestion.correctAnswer;
            const isSelected = idx === selectedOption;

            return (
              <button
                key={idx}
                disabled={isAnswered}
                onClick={() => handleOptionClick(idx)}
                className={`w-full p-6 rounded-2xl border-2 text-left transition-all flex justify-between items-center group ${
                  isAnswered
                    ? isCorrect
                      ? "border-emerald-500 bg-emerald-50"
                      : isSelected
                        ? "border-red-500 bg-red-50"
                        : "border-slate-100 bg-slate-50 opacity-50"
                    : "border-slate-100 hover:border-hydro hover:bg-slate-50"
                }`}
              >
                <span
                  className={`font-bold ${isAnswered && isCorrect ? "text-emerald-700" : isAnswered && isSelected ? "text-red-700" : "text-slate-700"}`}
                >
                  {option}
                </span>
                {isAnswered && isCorrect && (
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                )}
                {isAnswered && isSelected && !isCorrect && (
                  <XCircle className="w-5 h-5 text-red-500" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleNext}
            className="w-full py-5 bg-hydro text-white rounded-[1.5rem] font-black uppercase tracking-widest shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-3"
          >
            {currentStep < quiz.length - 1
              ? "Question Suivante"
              : "Voir le Résultat"}
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        )}
      </div>
    </div>
  );
}

function SafetyCultureModule() {
  const user = db.getCurrentUser() || { name: "Animateur HSE", site: "SMI" };
  const isUserAdmin = !!(user && ((user as any).role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));
  const [flashes] = useState<SafetyFlash[]>(SAFETY_FLASHES);
  const [tools] = useState<SafetyToolTemplate[]>(SAFETY_TOOLS);
  const [enrichedThemes] = useState<EnrichedSafetyTheme[]>(ENRICHED_THEMES);
  const [search, setSearch] = useState("");
  const [activeSubTab, setActiveSubTab] = useState<
    "PASSPORT" | "EXPERTISE" | "SENSI" | "FLASH" | "ISO"
  >("EXPERTISE");
  const [selectedTheme, setSelectedTheme] =
    useState<EnrichedSafetyTheme | null>(null);

  // States for new features
  const [selectedFilterSite, setSelectedFilterSite] = useState<string>(isUserAdmin ? "TOUS" : (user?.site || "SMI"));
  const [sensiSiteFilter, setSensiSiteFilter] = useState<string>(isUserAdmin ? "TOUS" : (user?.site || "SMI"));
  const [sensiDureeFilter, setSensiDureeFilter] = useState<string>("TOUS");
  const [selectedPresentationTheme, setSelectedPresentationTheme] = useState<EnrichedSafetyTheme | null>(null);
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [presentationLanguage, setPresentationLanguage] = useState<"FR" | "AR">("FR");
  const [registeringTheme, setRegisteringTheme] = useState<EnrichedSafetyTheme | null>(null);
  const [registerForm, setRegisterForm] = useState({
    date: new Date().toISOString().split("T")[0],
    site: (user?.site && user.site !== "TOUS" ? user.site : "SMI"),
    presents: 8
  });
  const [registerSuccess, setRegisterSuccess] = useState<boolean>(false);

  // ISO compliance checklist states
  const [auditChecked, setAuditChecked] = useState<boolean[]>(new Array(10).fill(false));
  const [complianceScore, setComplianceScore] = useState<number | null>(null);
  const [selectedIso, setSelectedIso] = useState<string | null>(null);

  // Local safety culture module state updates from database
  const [sensiHistory, setSensiHistory] = useState<Sensibilisation[]>([]);

  const refreshSensiHistory = () => {
    const list = db.getSensibilisations() || [];
    if (!isUserAdmin) {
      setSensiHistory(list.filter((item) => item.site === (user?.site || "SMI")));
    } else {
      if (user?.site && user.site !== "TOUS") {
        setSensiHistory(list.filter((item) => item.site === user.site));
      } else {
        setSensiHistory(list);
      }
    }
  };

  useEffect(() => {
    refreshSensiHistory();
    db.onChange(refreshSensiHistory);
  }, [user?.site]);

  // Simulated badges with clinical criteria
  const badges = [
    { 
      id: "1", 
      name: "Expert Purge", 
      icon: "⛏️", 
      unlocked: true,
      criteria: "Réussir le test de purge et soutènement avec un score minimum de 100%."
    },
    { 
      id: "2", 
      name: "Gardien Gaz", 
      icon: "🎭", 
      unlocked: true,
      criteria: "Compléter la méthode de détection des gaz CO/NO2 et d'exploitation du ventilateur secondaire."
    },
    { 
      id: "3", 
      name: "Maître LOTO", 
      icon: "🔒", 
      unlocked: false,
      criteria: "Simuler et compléter une consignation électrique sur armoire de foration ou d’exhaure."
    },
  ];

  const filteredFlashes = flashes.filter(
    (f) =>
      f.theme.toLowerCase().includes(search.toLowerCase()) ||
      f.risk.toLowerCase().includes(search.toLowerCase()) ||
      f.action.toLowerCase().includes(search.toLowerCase()),
  );

  const filteredThemesBySiteAndSearch = enrichedThemes.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase()) ||
      t.introduction.toLowerCase().includes(search.toLowerCase());
    const matchesSite = selectedFilterSite === "TOUS" || t.sites?.includes(selectedFilterSite as any);
    return matchesSearch && matchesSite;
  });

  const filteredSensis = enrichedThemes.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase());
    const matchesSite = sensiSiteFilter === "TOUS" || t.sites?.includes(sensiSiteFilter as any);
    let matchesDuree = true;
    if (sensiDureeFilter !== "TOUS") {
      matchesDuree = t.duree === parseInt(sensiDureeFilter);
    }
    return matchesSearch && matchesSite && matchesDuree;
  });

  const handleRegisterSensiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registeringTheme) return;

    const newSensi: Sensibilisation = {
      id: "sensi_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      site: registerForm.site as any,
      date: registerForm.date,
      theme: registeringTheme.title,
      duree: registeringTheme.duree || 10,
      presents: Number(registerForm.presents) || 0,
      synced: false,
      statut: "FAIT",
      details: {
        esprit: registeringTheme.fullSensitisation?.speech?.substring(0, 200) || "",
        risques: registeringTheme.fullSensitisation?.risks?.join(", ") || "",
        prevention: registeringTheme.fullSensitisation?.prevention?.join(", ") || "",
        urgence: "Intervenir selon consignes."
      }
    };

    await db.addSensibilisation(newSensi);
    setRegisterSuccess(true);
    refreshSensiHistory();
    setTimeout(() => {
      setRegisterSuccess(false);
      setRegisteringTheme(null);
    }, 1500);
  };

  const calculateCompliance = () => {
    const checkedCount = auditChecked.filter(Boolean).length;
    setComplianceScore((checkedCount / 10) * 100);
  };

  if (selectedTheme) {
    return (
      <ThemeDeepDive
        theme={selectedTheme}
        onClose={() => setSelectedTheme(null)}
      />
    );
  }

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24 font-sans">
      {/* Search and Navigation Tabs Row */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm text-left">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase font-tech leading-none">
            La Mine de Savoir
          </h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">
            Portail Excellence · Formations HSE
          </p>
        </div>

        {/* Tab Selector - scrollable horizontally */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {[
            { id: "PASSPORT", label: "Passeport" },
            { id: "EXPERTISE", label: "Modules Expertise" },
            { id: "SENSI", label: "Sensibilisations" },
            { id: "FLASH", label: "Fiches & Outils" },
            { id: "ISO", label: "ISO & Normes" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                activeSubTab === tab.id
                  ? "bg-gradient-to-r from-[#D4AF37] to-[#B8960C] text-white shadow-md shadow-slate-200"
                  : "bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Global Search Bar */}
      {activeSubTab !== "ISO" && activeSubTab !== "PASSPORT" && (
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 text-left">
          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <input
              type="text"
              placeholder="RECHERCHER PAR MOT-CLÉ, CHANTIER OU CRITÈRE..."
              className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Main Container by Active Tab */}
      <div className="space-y-6">
        
        {/* TAB 1: PASSPORT */}
        {activeSubTab === "PASSPORT" && (
          <div className="space-y-8 animate-fade-in text-left">
            {/* White Redesigned Banner with thin red/blue gradient bar */}
            <div className="bg-white border border-slate-100 p-8 rounded-[3rem] shadow-sm relative overflow-hidden group">
              <div className="bg-gradient-to-r from-[#D4AF37] to-[#B8960C] h-[4px] absolute top-0 left-0 right-0" />
              
              <div className="relative z-10 space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 shadow-sm">
                      <Award className="w-8 h-8 text-[#D4AF37]" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black tracking-tighter uppercase italic text-slate-900 leading-none">
                        {user.name}
                      </h3>
                      <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mt-2">
                        Mineur Engagé HydroMine · {user.site || "SMI"}
                      </p>
                    </div>
                  </div>
                  <div className="sm:text-right bg-slate-50 py-2 px-5 rounded-2xl border border-slate-100 font-tech">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                      Niveau d'Expertise
                    </p>
                    <p className="text-xl font-black text-[#E82127] italic mt-1">
                      Niveau 2
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">
                    Mes Badges de Compétences Excellence
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {badges.map((badge) => (
                      <div
                        key={badge.id}
                        className={`p-5 rounded-3xl border transition-all flex flex-col gap-3 ${
                          badge.unlocked
                            ? "bg-amber-50/50 border-amber-100 text-slate-900 shadow-sm"
                            : "bg-slate-50/50 border-slate-100 text-slate-400 opacity-60 animate-pulse"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-3xl">{badge.icon}</span>
                          <span className={`text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${
                            badge.unlocked ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-slate-100 text-slate-400"
                          }`}>
                            {badge.unlocked ? "Obtenu" : "Verrouillé"}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs font-black uppercase tracking-tight block">
                            {badge.name}
                          </span>
                          <p className="text-[9px] font-medium text-slate-400 mt-1 leading-relaxed">
                            {badge.criteria}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[80px] rounded-full pointer-events-none" />
            </div>

            {/* Sensibilisations Registered History */}
            <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase font-tech">
                  Historique des Sensibilisations du Chantier
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                  Enregistrées en temps réel et synchronisées avec le serveur central
                </p>
              </div>

              {sensiHistory.length === 0 ? (
                <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">
                    Aucune sensibilisation de terrain enregistrée ce mois-ci sur le chantier ({user.site && user.site !== "TOUS" ? user.site : "Excellence"})
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <th className="py-3">Thème Spécifique</th>
                        <th className="py-3">Chantier</th>
                        <th className="py-3">Date</th>
                        <th className="py-3">Durée</th>
                        <th className="py-3">Présents</th>
                        <th className="py-3 text-right">Statut</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-xs">
                      {sensiHistory.map((sen) => (
                        <tr key={sen.id} className="text-slate-700">
                          <td className="py-4 font-black text-slate-950">{sen.theme}</td>
                          <td className="py-4 font-bold">{sen.site}</td>
                          <td className="py-4 font-medium text-slate-400">{sen.date}</td>
                          <td className="py-4 font-bold">{sen.duree} min</td>
                          <td className="py-4">
                            <span className="bg-slate-100 text-slate-800 font-black px-2.5 py-1 rounded-md text-[10px]">
                              {sen.presents} présents
                            </span>
                          </td>
                          <td className="py-4 text-right">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-100">
                              <CheckCircle className="w-3 h-3 text-emerald-600" /> FAIT
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MODULES EXPERTISE */}
        {activeSubTab === "EXPERTISE" && (
          <div className="space-y-6 text-left">
            {/* Site selector button bar */}
            <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest shrink-0 pl-2">
                Filtrer par Chantier :
              </span>
              <div className="flex gap-2">
                {(isUserAdmin ? ["TOUS", "SMI", "OUMEJRANE", "KOUDIA", "BOU-AZZER", "OUANSIMI"] : [user?.site || "SMI"]).map((siteName) => (
                  <button
                    key={siteName}
                    onClick={() => setSelectedFilterSite(siteName)}
                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      selectedFilterSite === siteName
                        ? "bg-[#D4AF37] text-white shadow-md shadow-amber-100"
                        : "bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-100"
                    }`}
                  >
                    {siteName}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid of expertise themes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredThemesBySiteAndSearch.map((theme) => (
                <motion.div
                  key={theme.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelectedTheme(theme)}
                  className="p-8 bg-white border border-slate-100 rounded-[3rem] shadow-sm hover:shadow-xl transition-all cursor-pointer relative overflow-hidden group flex flex-col justify-between min-h-[225px]"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="flex gap-2">
                        <span className="text-[9px] font-black text-white bg-[#D4AF37] uppercase tracking-widest px-3 py-1 rounded-full shadow-sm animate-pulse">
                          {theme.id}
                        </span>
                        <span className="text-[9px] font-black text-[#D4AF37] uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full border border-amber-100">
                          {theme.category}
                        </span>
                      </div>
                      <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-[#D4AF37] group-hover:translate-x-1 transition-all" />
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-slate-950 tracking-tight leading-tight uppercase font-tech">
                        {theme.title}
                      </h4>
                      <p className="text-[11px] font-medium text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                        {theme.introduction}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-50 mt-4">
                    <span className="text-[9px] font-black text-slate-350 uppercase tracking-widest">
                      {theme.duree || 10} min d'apprentissage
                    </span>
                    <div className="flex gap-1">
                      {theme.sites?.map((s) => (
                        <span key={s} className="bg-slate-50 border border-slate-100 text-[8px] font-black px-1.5 py-0.5 rounded text-slate-400">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-slate-50 rounded-full group-hover:bg-[#D4AF37]/5 transition-colors" />
                </motion.div>
              ))}
            </div>

            {filteredThemesBySiteAndSearch.length === 0 && (
              <div className="text-center py-20 bg-white rounded-[3rem] border border-slate-100">
                <Lightbulb className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                  Aucun thème d'expertise ne correspond à votre filtre hse
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SENSIBILISATIONS PRÊTES À L'EMPLOI */}
        {activeSubTab === "SENSI" && (
          <div className="space-y-6 text-left">
            {/* Filters Bar */}
            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Filtrer les Fiches Minutes :
              </h3>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 space-y-2">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Chantier</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 focus:outline-none disabled:opacity-75 disabled:bg-slate-100"
                    value={sensiSiteFilter}
                    onChange={(e) => setSensiSiteFilter(e.target.value)}
                    disabled={!isUserAdmin}
                  >
                    {!isUserAdmin ? (
                      <option value={user?.site || "SMI"}>{user?.site || "SMI"}</option>
                    ) : (
                      <>
                        <option value="TOUS">TOUS LES CHANTIERS</option>
                        <option value="SMI">SMI - FORAGE & PURGE POLYMÉTAL</option>
                        <option value="OUMEJRANE">OUMEJRANE - CUIVRE FILONS</option>
                        <option value="KOUDIA">KOUDIA - ARGENT SOUFFLAGE</option>
                        <option value="BOU-AZZER">BOU-AZZER - COBALT & ARSENIC</option>
                        <option value="OUANSIMI">OUANSIMI - EXPLOITATION MINES</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="flex-1 space-y-2">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Durée de formation</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 focus:outline-none"
                    value={sensiDureeFilter}
                    onChange={(e) => setSensiDureeFilter(e.target.value)}
                  >
                    <option value="TOUS">TOUTES LES DURÉES</option>
                    <option value="5">5 MINUTES (EXCLUSIF)</option>
                    <option value="10">10 MINUTES (STANDARD)</option>
                    <option value="15">15 MINUTES (DEEP BRIEF)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* List of pre-filled modules */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSensis.map((theme) => {
                const firstRisk = theme.fullSensitisation?.risks?.[0] || "Aucun risque défini.";
                return (
                  <div
                    key={theme.id}
                    className="p-6 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6"
                  >
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black bg-amber-50 text-[#D4AF37] px-3 py-1 rounded-full border border-amber-100">
                          {theme.id} · {theme.duree || 10} MIN
                        </span>
                        <span className="text-[8px] font-black text-slate-300 uppercase tracking-wide">
                          {theme.category}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-lg font-black text-slate-900 tracking-tight leading-snug uppercase font-tech">
                          {theme.title}
                        </h4>
                        <div className="mt-3 p-3 bg-red-50/50 border border-red-50 rounded-xl">
                          <p className="text-[9px] font-black text-[#E82127] uppercase tracking-wide">
                            Axe critique de danger :
                          </p>
                          <p className="text-[10px] font-bold text-slate-700 italic mt-0.5 leading-relaxed">
                            "{firstRisk}"
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-slate-50">
                      <button
                        onClick={() => {
                          setSelectedPresentationTheme(theme);
                          setCurrentSlide(0);
                          setPresentationLanguage("FR");
                        }}
                        className="flex-1 py-3 bg-[#D4AF37] text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#9A7A0A] transition-all flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Play className="w-3 h-3" /> Lancer
                      </button>
                      <button
                        onClick={() => {
                          setRegisteringTheme(theme);
                          setRegisterForm({
                            date: new Date().toISOString().split("T")[0],
                            site: user.site && user.site !== "TOUS" ? user.site : "SMI",
                            presents: 8
                          });
                        }}
                        className="flex-1 py-3 bg-slate-50 text-slate-750 border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Enregistrer
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredSensis.length === 0 && (
              <div className="text-center py-20 bg-white rounded-[3rem] border border-slate-100">
                <Lightbulb className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                  Aucune sensibilisation de terrain ne correspond aux critères
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: FICHES & OUTILS */}
        {activeSubTab === "FLASH" && (
          <div className="space-y-8 animate-fade-in text-left">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* Left Column: Fiches Flash */}
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-xl font-black text-slate-900 uppercase font-tech">
                    Fiches d'Urgence Flash
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                    Analyse rapide d'incidents vécus et préconisations d'actes réflexes
                  </p>
                </div>

                <div className="space-y-6">
                  {filteredFlashes.map((flash) => (
                    <div key={flash.id}>
                      <SafetyFlashCard flash={flash} />
                    </div>
                  ))}
                  {filteredFlashes.length === 0 && (
                    <div className="bg-white p-8 text-center rounded-2xl border border-slate-100">
                      <p className="text-xs text-slate-400">Aucune fiche flash correspondante.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Outils terrain templates */}
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-xl font-black text-slate-900 uppercase font-tech">
                    Méthodologies & Outils Terrain
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                    Protocoles opérationnels à imprimer et déployer par équipe
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {tools.map((tool) => (
                    <div
                      key={tool.id}
                      className="p-6 bg-white border border-slate-100 rounded-[2rem] shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[300px]"
                    >
                      <div className="space-y-4">
                        <div className="w-12 h-12 bg-slate-955 rounded-2xl flex items-center justify-center">
                          {tool.type === "Take 5" ? (
                            <Timer className="w-6 h-6 text-amber-400" />
                          ) : tool.type === "Toolbox Meeting" ? (
                            <Users className="w-6 h-6 text-amber-400" />
                          ) : (
                            <ClipboardCheck className="w-6 h-6 text-amber-400" />
                          )}
                        </div>
                        <div>
                          <p className="text-[9px] font-black text-[#D4AF37] uppercase tracking-widest">
                            {tool.type}
                          </p>
                          <h4 className="text-md font-black text-slate-950 tracking-tight leading-tight mt-1 uppercase font-tech">
                            {tool.title}
                          </h4>
                          <p className="text-[10px] font-medium text-slate-400 leading-relaxed mt-2 line-clamp-3">
                            {tool.description}
                          </p>
                        </div>
                      </div>
                      <button className="w-full py-3 bg-slate-50 hover:bg-slate-950 hover:text-white text-slate-800 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all border border-slate-100 mt-4">
                        Imprimer Fiche Pratique
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ISO & NORMES */}
        {activeSubTab === "ISO" && (
          <div className="space-y-8 animate-fade-in text-left">
            {/* Scientific documentation grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {ISO_DETAILS.map((iso) => (
                <div
                  key={iso.id}
                  onClick={() => setSelectedIso(iso.id)}
                  className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full ${iso.badgeColor}`}>
                        {iso.title}
                      </span>
                      <Scale className="w-4 h-4 text-slate-300" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-950 uppercase font-tech">{iso.subtitle}</h4>
                      <p className="text-[11px] font-medium text-slate-400 mt-2 leading-relaxed">
                        {iso.desc}
                      </p>
                    </div>
                  </div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-3 pt-3 border-t border-slate-50">
                    {iso.sites}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* MODAL 1: REGISTER MINUTES OF SENSIBILISATION */}
      {registeringTheme && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[3rem] p-8 max-w-md w-full border border-slate-100 shadow-2xl space-y-6 relative overflow-hidden text-left">
            <div className="bg-gradient-to-r from-[#D4AF37] to-[#B8960C] h-[4px] absolute top-0 left-0 right-0" />
            
            <div>
              <span className="text-[10px] font-black bg-amber-50 text-[#D4AF37] px-3 py-1 rounded-full border border-amber-100 uppercase tracking-widest">
                Enregistrement de Briefing de Terrain
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-2 uppercase font-tech leading-none">
                {registeringTheme.title}
              </h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">
                Enregistrer la sensibilisation pour validation
              </p>
            </div>

            {registerSuccess ? (
              <div className="py-8 text-center space-y-3 bg-emerald-50 rounded-2xl border border-emerald-100">
                <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
                <p className="text-xs font-black text-emerald-800 uppercase tracking-widest">
                  Enregistré avec Succès !
                </p>
              </div>
            ) : (
              <form onSubmit={handleRegisterSensiSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    Chantier Minier
                  </label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#D4AF37] disabled:opacity-75"
                    value={registerForm.site}
                    onChange={(e) => setRegisterForm({ ...registerForm, site: e.target.value })}
                    disabled={!isUserAdmin}
                  >
                    {!isUserAdmin ? (
                      <option value={user?.site || "SMI"}>{user?.site || "SMI"}</option>
                    ) : (
                      <>
                        <option value="SMI">SMI - MINE SÉCURISÉE</option>
                        <option value="OUMEJRANE">OUMEJRANE - CUIVRE FILONS</option>
                        <option value="KOUDIA">KOUDIA - ARGENT SOUFFLAGE</option>
                        <option value="BOU-AZZER">BOU-AZZER - COBALT / ARSENIC</option>
                        <option value="OUANSIMI">OUANSIMI - EXPLOITATION PLATS</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                      Date du Brief
                    </label>
                    <input
                      type="date"
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                      value={registerForm.date}
                      onChange={(e) => setRegisterForm({ ...registerForm, date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                      Nombre de Présents
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={100}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                      value={registerForm.presents}
                      onChange={(e) => setRegisterForm({ ...registerForm, presents: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRegisteringTheme(null)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-[#E82127] hover:bg-red-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md shadow-red-100"
                  >
                    Confirmer
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL 2: PRESENTATION MODE (SLIDE CAROUSEL OVERLAY) */}
      {selectedPresentationTheme && (
        <div className="fixed inset-0 z-[9999] bg-slate-950 flex flex-col justify-between text-white p-6 md:p-12 animate-fade-in">
          
          {/* Header section of full screen presentation */}
          <div className="flex justify-between items-center border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black bg-[#E82127] text-white px-3 py-1 rounded-full uppercase tracking-widest font-tech shadow-sm">
                Sensibilisation Minute Terrain ({selectedPresentationTheme.id})
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">
                Durée estimée : {selectedPresentationTheme.duree || 10} min
              </span>
            </div>

            <div className="flex items-center gap-4">
              {/* Language toggle: Darija vs French */}
              <div className="bg-white/5 p-1 rounded-xl border border-white/10 flex">
                <button
                  onClick={() => setPresentationLanguage("FR")}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                    presentationLanguage === "FR" ? "bg-[#D4AF37] text-white shadow animate-fade-in" : "text-slate-400 hover:text-white"
                  }`}
                >
                  FR
                </button>
                <button
                  onClick={() => setPresentationLanguage("AR")}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                    presentationLanguage === "AR" ? "bg-amber-600 text-white shadow animate-fade-in" : "text-slate-400 hover:text-white"
                  }`}
                >
                  DARIJA
                </button>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setSelectedPresentationTheme(null)}
                className="p-2 hover:bg-white/10 rounded-xl transition-all text-slate-400 hover:text-white text-xs font-black uppercase tracking-widest"
              >
                Fermer ✕
              </button>
            </div>
          </div>

          {/* Central Active Slide Stage */}
          <div className="flex-1 flex flex-col justify-center max-w-4xl mx-auto w-full py-8 text-center space-y-8">
            
            {/* Slide 1 : Title Cover slide centered branding with logo.png */}
            {currentSlide === 0 && (
              <div className="space-y-8 animate-fade-in py-12">
                <div className="relative inline-block bg-white/5 p-6 rounded-[2rem] border border-white/10 shadow-lg">
                  <img
                    src="/logo.png"
                    alt="Excellence"
                    className="h-20 mx-auto object-contain brightness-0 invert"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="space-y-4">
                  <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest block font-tech">
                    {selectedPresentationTheme.category}
                  </span>
                  <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase leading-none font-tech">
                    {selectedPresentationTheme.title}
                  </h1>
                  <p className="text-xl md:text-2xl text-slate-355 leading-relaxed max-w-3xl mx-auto mt-4">
                    {selectedPresentationTheme.introduction}
                  </p>
                </div>
              </div>
            )}

            {/* Slide 2 : Esprit de sécurité */}
            {currentSlide === 1 && (
              <div className="text-left space-y-6 animate-fade-in">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-tech text-[#E82127]">01.</span>
                  <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white font-tech">
                    Esprit de Sécurité (R-ROU7 D S-SEKURITÉ)
                  </h2>
                </div>
                
                <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10 shadow-sm leading-relaxed">
                  {presentationLanguage === "AR" ? (
                    <div dir="rtl" className="text-right font-sans text-2xl md:text-4xl text-amber-400 leading-relaxed font-bold">
                      {selectedPresentationTheme.fullSensitisation?.speechDarija?.split("\n\n")?.[1] || "روح السلامة في EXCELLENCE"}
                    </div>
                  ) : (
                    <p className="text-2xl md:text-3xl text-slate-100 font-medium whitespace-pre-line leading-relaxed">
                      {selectedPresentationTheme.fullSensitisation?.speech?.split("\n\n")?.[1] || "Esprit de sécurité Excellence."}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Slide 3 : Les Risques */}
            {currentSlide === 2 && (
              <div className="text-left space-y-6 animate-fade-in">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-tech text-[#E82127]">02.</span>
                  <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white font-tech">
                    Les Risques du Terrain (L-KHATAR)
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2">
                  <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10 text-left">
                    <h3 className="text-xs font-black text-red-400 uppercase tracking-widest mb-4">
                      Analyse Française :
                    </h3>
                    <ul className="space-y-4 list-disc pl-5 text-slate-100 text-lg md:text-2xl font-bold leading-normal">
                      {selectedPresentationTheme.fullSensitisation?.risks?.map((risk, index) => (
                        <li key={index}>{risk}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-amber-500/5 p-8 rounded-[2rem] border border-amber-500/10 text-right" dir="rtl">
                    <h3 className="text-xs font-black text-amber-400 uppercase tracking-widest mb-4">
                      مكامن الخطر (الدارجة المغربية) :
                    </h3>
                    <div className="text-amber-100 font-sans text-xl md:text-3xl leading-relaxed space-y-4">
                      {selectedPresentationTheme.fullSensitisation?.speechDarija?.split("\n\n")?.[2] || "تحليل المخاطر الميدانية."}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Slide 4 : Prévention */}
            {currentSlide === 3 && (
              <div className="text-left space-y-6 animate-fade-in">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-tech text-emerald-400">03.</span>
                  <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white font-tech">
                    Prévention & Règles d'or (L-WI7TAYA)
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2">
                  <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10 text-left">
                    <h3 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-4">
                      Règles de Préservation actives :
                    </h3>
                    <ul className="space-y-4 list-decimal pl-5 text-slate-100 text-lg md:text-2xl font-bold leading-normal">
                      {selectedPresentationTheme.fullSensitisation?.prevention?.map((prev, index) => (
                        <li key={index}>{prev}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-emerald-500/5 p-8 rounded-[2rem] border border-emerald-500/10 text-right" dir="rtl">
                    <h3 className="text-xs font-black text-emerald-300 uppercase tracking-widest mb-4">
                      شروط الوقاية (الدارجة المغربية) :
                    </h3>
                    <div className="text-emerald-100 font-sans text-xl md:text-3xl leading-relaxed space-y-4">
                      {selectedPresentationTheme.fullSensitisation?.speechDarija?.split("\n\n")?.[3] || "الوقاية الدائمة."}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Slide 5 : Cas d'exposition / Urgences */}
            {currentSlide === 4 && (
              <div className="text-left space-y-6 animate-fade-in">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-tech text-red-500">04.</span>
                  <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white font-tech">
                    Cas d'Exposition ou Urgence (ILA KAN L-KHATAR)
                  </h2>
                </div>

                <div className="bg-red-500/5 p-8 rounded-[2rem] border border-red-500/10 text-center">
                  {presentationLanguage === "AR" ? (
                    <div dir="rtl" className="text-right font-sans text-2xl md:text-4xl text-red-400 leading-relaxed font-black">
                      {selectedPresentationTheme.fullSensitisation?.speechDarija?.split("\n\n")?.[4] || "تصرف بحظر تام وسريع!"}
                    </div>
                  ) : (
                    <div className="text-2xl md:text-3xl text-slate-100 font-bold space-y-2 whitespace-pre-line leading-relaxed text-left">
                      <p>{selectedPresentationTheme.fullSensitisation?.speech?.split("\n\n")?.[4] || "Arrêtez l'extraction immédiate."}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Slide 6 : Quiz performance checking & end */}
            {currentSlide === 5 && (
              <div className="space-y-6 animate-fade-in text-center py-12">
                <CheckCircle className="w-20 h-20 text-emerald-500 mx-auto shadow-2xl animate-bounce" />
                <div className="space-y-2">
                  <h2 className="text-3xl font-black uppercase text-white font-tech">
                    Sensibilisation Terminée !
                  </h2>
                  <p className="text-sm text-slate-400 max-w-lg mx-auto font-sans">
                    Le brief minute Excellence a été exposé avec succès. Veillez à ce que l'Animateur de Poste enregistre de fait la participation.
                  </p>
                </div>

                <div className="pt-4">
                  <button
                    onClick={() => {
                      setSelectedPresentationTheme(null);
                      setRegisteringTheme(selectedPresentationTheme);
                      setRegisterForm({
                        date: new Date().toISOString().split("T")[0],
                        site: user.site && user.site !== "TOUS" ? user.site : "SMI",
                        presents: 8
                      });
                    }}
                    className="px-8 py-4 bg-[#E82127] text-white text-[11px] font-black uppercase tracking-widest rounded-2xl hover:bg-red-700 transition-all flex items-center gap-2 mx-auto shadow"
                  >
                    <CheckCircle className="w-4 h-4" /> Enregistrer la Participation
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Slide Navigation Foot Controller bar */}
          <div className="flex justify-between items-center border-t border-white/10 pt-4">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-tech">
              DIAPOSITIVE {currentSlide + 1} / 6
            </span>

            {/* Pagination Bullet Indicators */}
            <div className="flex gap-1.5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentSlide === idx ? "w-6 bg-[#D4AF37]" : "w-2 bg-white/20"
                  }`}
                />
              ))}
            </div>

            <div className="flex gap-2 text-xs font-black uppercase tracking-widest">
              <button
                disabled={currentSlide === 0}
                onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
                className={`px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  currentSlide === 0 ? "bg-white/5 text-slate-600 cursor-not-allowed" : "bg-white/10 hover:bg-white/20 text-white"
                }`}
              >
                Précédent
              </button>
              
              {currentSlide < 5 ? (
                <button
                  onClick={() => setCurrentSlide(prev => Math.min(5, prev + 1))}
                  className="px-5 py-3 bg-[#D4AF37] hover:bg-amber-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
                >
                  Suivant
                </button>
              ) : (
                <button
                  onClick={() => setSelectedPresentationTheme(null)}
                  className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
                >
                  Quitter
                </button>
              )}
            </div>
          </div>

        </div>
      )}

      {/* MODAL 3: ISO DETAILS VIEW */}
      {selectedIso && (() => {
        const selectedData = ISO_DETAILS.find((item) => item.id === selectedIso);
        if (!selectedData) return null;
        return (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto relative text-left">
              {/* Barre dégradée en haut */}
              <div className="bg-gradient-to-r from-[#D4AF37] to-[#B8960C] h-[4px] absolute top-0 left-0 right-0 w-full" />
              
              {/* Sticky Header Close Button & Main Meta */}
              <div className="sticky top-0 bg-white/95 backdrop-blur-sm shadow-sm border-b border-slate-100 px-8 py-6 flex justify-between items-start z-10">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <img 
                      src="/logo.png" 
                      alt="Excellence" 
                      className="h-8 w-auto object-contain"
                    />
                    <span className={`text-[10px] font-black px-3 py-1 rounded-full ${selectedData.badgeColor}`}>
                      {selectedData.title}
                    </span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      {selectedData.sites}
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 uppercase font-tech">
                    {selectedData.subtitle}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedIso(null)}
                  className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition-all flex items-center justify-center cursor-pointer"
                  title="Fermer"
                >
                  <XCircle className="w-5 h-5 text-slate-500 hover:text-[#E82127]" />
                </button>
              </div>

              {/* Modal body */}
              <div className="p-8 space-y-8">
                {/* Section 1 - C'est quoi ? */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest font-tech border-l-4 border-[#D4AF37] pl-3">
                    Section 1 — C'est quoi ?
                  </h4>
                  <p className="text-sm text-slate-600 font-bold leading-relaxed whitespace-pre-line">
                    {selectedData.cestQuoi}
                  </p>
                </div>

                {/* Section 2 - Exigences chantiers */}
                <div className="border-t border-slate-100 pt-8 space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest font-tech border-l-4 border-[#D4AF37] pl-3">
                    Section 2 — Ce que ça exige SUR NOS CHANTIERS
                  </h4>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-4 list-disc text-sm text-slate-600">
                    {selectedData.exigences.map((ex, i) => (
                      <li key={i} className="leading-relaxed">
                        {ex}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Section 3 - Par chantier */}
                <div className="border-t border-slate-100 pt-8 space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest font-tech border-l-4 border-[#D4AF37] pl-3">
                    Section 3 — Par chantier (Détails 5 sites)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    {Object.entries(selectedData.parChantier).map(([site, info]) => {
                      const isCrit = info.badge === "CRITIQUE";
                      const isPrio = info.badge === "PRIORITAIRE";
                      const badgeClass = isCrit
                        ? "bg-red-50 border-red-200 text-red-700"
                        : isPrio
                        ? "bg-amber-50 border-amber-200 text-amber-700"
                        : "bg-slate-50 border-slate-200 text-slate-650";
                      
                      return (
                        <div key={site} className="p-4 bg-slate-50/50 border border-slate-100 rounded-3xl flex flex-col justify-between space-y-3 h-auto animate-fade-in">
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-[11px] font-black text-slate-800 tracking-wider">
                                {site}
                              </span>
                              {(isCrit || isPrio) && (
                                <span className={`text-[8px] font-black px-2 py-0.5 rounded-full border uppercase ${badgeClass}`}>
                                  {info.badge === "CRITIQUE" ? "CRITIQUE ⚠️" : "PRIORITAIRE"}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] font-semibold text-slate-650 leading-relaxed">
                              {info.text}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Section 4 - Documentations */}
                <div className="border-t border-slate-100 pt-8 space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest font-tech border-l-4 border-[#D4AF37] pl-3">
                    Section 4 — Ce qu'on doit documenter
                  </h4>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-4 list-none text-sm text-slate-600">
                    {selectedData.documentations.map((docItem, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-[#D4AF37] shrink-0" />
                        <span className="font-semibold leading-relaxed">{docItem}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Section 5 - KPIs */}
                <div className="border-t border-slate-100 pt-8 space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest font-tech border-l-4 border-[#D4AF37] pl-3">
                    Section 5 — Indicateurs de conformité (KPIs)
                  </h4>
                  <div className="flex flex-wrap gap-2.5">
                    {selectedData.kpis.map((kpi, i) => (
                      <span key={i} className="text-[10px] font-black px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100 uppercase tracking-wider animate-bounce-slow">
                        {kpi}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Section 6 - Modules Plateforme */}
                <div className="border-t border-slate-100 pt-8 space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest font-tech border-l-4 border-[#D4AF37] pl-3">
                    Section 6 — Liens avec nos modules plateforme
                  </h4>
                  <div className="flex flex-wrap gap-2.5">
                    {selectedData.modulesPlatforme.map((mod, i) => (
                      <span key={i} className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 border border-emerald-200 text-emerald-700 font-black text-[9px] uppercase tracking-widest rounded-xl shadow-sm">
                        <span>✓</span> {mod.replace("✓", "").trim()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
function HistoryView({
  item,
  onClose,
}: {
  item: Evenement;
  onClose: () => void;
}) {
  if (!item.history || item.history.length === 0) {
    return (
      <div className="p-8 text-center space-y-4 bg-white rounded-t-[2.5rem]">
        <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto">
          <History className="w-10 h-10 text-gray-200" />
        </div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
          Aucun historique de modification
        </p>
        <button
          onClick={onClose}
          className="text-hydro font-black text-[10px] uppercase mt-4"
        >
          Fermer
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-white rounded-t-[2.5rem] max-h-[80vh] overflow-y-auto">
      <div className="flex items-center justify-between sticky top-0 bg-white pb-4 z-10">
        <h3 className="text-xl font-black text-gray-800 tracking-tighter uppercase">
          Historique des modifications
        </h3>
        <button
          onClick={onClose}
          className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center font-bold"
        >
          ✕
        </button>
      </div>

      <div className="space-y-4">
        {item.history.map((log) => (
          <div
            key={log.id}
            className="relative pl-6 pb-6 border-l-2 border-gray-100 last:pb-0"
          >
            <div className="absolute left-[-9px] top-0 w-4 h-4 bg-white border-2 border-hydro rounded-full" />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-hydro uppercase tracking-widest">
                    {log.userName}
                  </p>
                  <p className="text-[8px] font-bold text-gray-300 uppercase">
                    {log.userId === "system" ? "Système" : "Utilisateur"}
                  </p>
                </div>
                <p className="text-[9px] font-bold text-gray-400">
                  {new Date(log.timestamp).toLocaleString("fr-FR")}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl space-y-2 border border-gray-100 shadow-inner">
                {log.changes.map((change, idx) => (
                  <div key={idx} className="text-[10px] flex flex-col gap-1">
                    <span className="font-black uppercase text-gray-400 text-[8px]">
                      {change.field}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-red-500 line-through opacity-50 truncate max-w-[100px]">
                        {String(change.oldValue || "vide")}
                      </span>
                      <span className="text-slate-300">→</span>
                      <span className="text-emerald-600 font-bold">
                        {String(change.newValue || "vide")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BirdPyramidWidget({ site }: { site: string }) {
  const [isOpen, setIsOpen] = useState(true);
  const events = db.getEvenements().filter(e => site === "TOUS" || e.site === site);
  const anomalies = db.getAnomalies().filter(a => site === "TOUS" || a.site === site);

  const majorAccidents = events.filter(e => e.type === "ACCIDENT" && e.gravite >= 4).length;
  const minorAccidents = events.filter(e => (e.type === "ACCIDENT" && e.gravite < 4) || e.type === "SOIN").length;
  const nearMisses = events.filter(e => e.type === "INCIDENT" || e.type === "QUASI ACCIDENT").length;
  const unsafeActs = anomalies.length;

  return (
    <div className="bg-slate-900 border border-slate-950 text-white rounded-[2rem] overflow-hidden shadow-xl shadow-slate-950/20">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-6 hover:bg-slate-800/40 transition-all focus:outline-none"
      >
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
            <Triangle className="w-5 h-5 fill-rose-500/20" />
          </div>
          <div className="text-left">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-rose-400">Statistiques Prévoyance</p>
            <h3 className="text-sm font-black uppercase tracking-tight">Pyramide d'Accidents de Bird (Temps réel)</h3>
          </div>
        </div>
        <span className="text-[9px] font-black uppercase tracking-widest bg-slate-850 border border-slate-700 px-3 py-1.5 rounded-full text-slate-300">
          {isOpen ? "Masquer ▲" : "Afficher ▼"}
        </span>
      </button>

      {isOpen && (
        <div className="p-6 pt-0 border-t border-slate-800/40 space-y-6">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed max-w-xl">
             En vertu de la Loi de Heinrich et Bird, réduire drastiquement la base rouge des anomalies et situations dangereuses prévient et élimine l'apparition des accidents mortels ou graves au sommet.
          </p>

          <div className="flex flex-col lg:flex-row items-center justify-center gap-8 py-4">
            
            {/* Pyramid Graphic */}
            <div className="w-full max-w-md flex flex-col items-center gap-1.5 pt-4">
              
              {/* Layer 1: Major Accidents */}
              <div 
                className="w-[30%] bg-red-600 hover:bg-red-600 transition-all duration-300 py-3 rounded-t-xl text-center shadow-lg relative group cursor-pointer border border-red-500/40"
              >
                <div className="absolute inset-0 bg-red-500/10 rounded-t-xl animate-pulse pointer-events-none" />
                <span className="block text-sm font-black">{majorAccidents}</span>
                <span className="text-[7px] font-black uppercase tracking-wider block opacity-80">Grave / LTA</span>
                {/* Tooltip */}
                <div className="absolute bottom-full mb-2 left-1/3 -translate-x-1/2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[8px] w-48 leading-tight font-bold hidden group-hover:block z-50 shadow-2xlBox">
                  <span className="text-red-400 block mb-1">ACCIDENTS GRAVES (GRAVITÉ ≥4)</span>
                  Événements critiques entraînant d'importantes séquelles ou arrêts prolongés. Objectif commun : ZÉRO.
                </div>
              </div>

              {/* Layer 2: Minor Accidents */}
              <div 
                className="w-[50%] bg-orange-500 hover:bg-orange-450 transition-all duration-300 py-3 text-center shadow-lg relative group cursor-pointer border border-orange-400/40"
              >
                <span className="block text-sm font-black">{minorAccidents}</span>
                <span className="text-[7px] font-black uppercase tracking-wider block opacity-80">Soins / Légers</span>
                {/* Tooltip */}
                <div className="absolute bottom-full mb-2 left-1/3 -translate-x-1/2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[8px] w-48 leading-tight font-bold hidden group-hover:block z-50 shadow-2xl">
                  <span className="text-orange-400 block mb-1">SOINS / PREMIERS SECOURS</span>
                  Lésions mineures soignées à l'infirmerie ou incidents sans gravité physique majeure.
                </div>
              </div>

              {/* Layer 3: Near Misses */}
              <div 
                className="w-[70%] bg-amber-550 hover:bg-amber-450 transition-all duration-300 py-3 text-center shadow-lg relative group cursor-pointer border border-amber-300/40"
              >
                <span className="block text-sm font-black">{nearMisses}</span>
                <span className="text-[7px] font-black uppercase tracking-wider block opacity-80">Presqu'accidents</span>
                {/* Tooltip */}
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[8px] w-48 leading-tight font-bold hidden group-hover:block z-50 shadow-2xl">
                  <span className="text-amber-400 block mb-1">PRESQU'ACCIDENTS & INCIDENTS</span>
                  Événement matériel ou presque-collision n'ayant pas fait de victime mais révélant un défaut grave.
                </div>
              </div>

              {/* Layer 4: Unsafe acts/conditions (Anomalies) */}
              <div 
                className="w-[90%] bg-slate-800 hover:bg-slate-700 transition-all duration-300 py-3.5 rounded-b-xl text-center shadow-lg relative group cursor-pointer border border-slate-700"
              >
                <span className="block text-sm font-black">{unsafeActs}</span>
                <span className="text-[7px] font-black uppercase tracking-wider block opacity-80">Anomalies de Terrain</span>
                {/* Tooltip */}
                <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[8px] w-52 leading-tight font-bold hidden group-hover:block z-50 shadow-2xl">
                  <span className="text-slate-400 block mb-1">ANOMALIES & ACTES DANGEREUX</span>
                  Brique de base de la prévention (soutènement défectueux, absence de purge, non port d'EPI).
                </div>
              </div>

            </div>

            {/* Explanation & Site details list */}
            <div className="flex-1 space-y-4 w-full">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Périmètre d'Analyse : {site}</span>
                <span className="text-[8px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse">
                  Mise à jour en temps réel
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="p-3.5 bg-slate-950/40 rounded-2xl border border-slate-800/60">
                  <p className="text-[8px] text-red-400 font-black uppercase tracking-[0.1em]">Grave / Arret LTA</p>
                  <p className="text-lg font-black font-mono">{majorAccidents}</p>
                </div>
                <div className="p-3.5 bg-slate-950/40 rounded-2xl border border-slate-800/60">
                  <p className="text-[8px] text-orange-400 font-black uppercase tracking-[0.1em]">Soins Légers</p>
                  <p className="text-lg font-black font-mono">{minorAccidents}</p>
                </div>
                <div className="p-3.5 bg-slate-950/40 rounded-2xl border border-slate-800/60">
                  <p className="text-[8px] text-amber-400 font-black uppercase tracking-[0.1em]">Presqu'accidents</p>
                  <p className="text-lg font-black font-mono">{nearMisses}</p>
                </div>
                <div className="p-3.5 bg-slate-950/40 rounded-2xl border border-slate-800/60">
                  <p className="text-[8px] text-slate-400 font-black uppercase tracking-[0.1em]">Anomalies Terrain</p>
                  <p className="text-lg font-black font-mono">{unsafeActs}</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

function EvenementModule() {
  const user = db.getCurrentUser();
  const isUserAdmin = !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));
  const defaultSite = isUserAdmin ? "TOUS" : (user?.site || "SMI");

  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Evenement | null>(null);
  const [viewHistory, setViewHistory] = useState<Evenement | null>(null);
  const [viewingReport, setViewingReport] = useState<Evenement | null>(null);
  const [items, setItems] = useState<Evenement[]>(db.getEvenements());
  const [filterSite, setFilterSite] = useState<string>(defaultSite);
  const [search, setSearch] = useState("");

  const refresh = () => setItems(db.getEvenements());

  const getElapsedHours = (item: Evenement) => {
    let dateObj: Date;
    if (item.createdAt) {
      dateObj = new Date(item.createdAt);
    } else if (item.date) {
      const [year, month, day] = item.date.split("-").map(Number);
      const [hours, minutes] = (item.heure || "12:00").split(":").map(Number);
      dateObj = new Date(year, month - 1, day, hours, minutes);
    } else {
      return 0;
    }
    if (isNaN(dateObj.getTime())) return 0;
    const now = new Date().getTime();
    return (now - dateObj.getTime()) / (1000 * 60 * 60);
  };

  useEffect(() => {
    db.onChange(refresh);
  }, []);

  const filteredItems = items
    .filter((item) => {
      // Non-admins are strictly locked to their site and can never bypass it
      if (!isUserAdmin) {
        return item.site === (user?.site || "SMI");
      }
      return filterSite === "TOUS" || item.site === filterSite;
    })
    .filter(
      (item) =>
        item.localisation.toLowerCase().includes(search.toLowerCase()) ||
        item.nom.toLowerCase().includes(search.toLowerCase()) ||
        item.type.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const toggleStatut = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (item && item.planAction) {
      const newStatus = item.planAction.statut === "FAIT" ? "A FAIRE" : "FAIT";
      db.updateEvenement(id, {
        planAction: { ...item.planAction, statut: newStatus },
        statut: newStatus === "FAIT" ? "CLOTURE" : "OUVERT",
      });
      refresh();
    }
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase font-tech leading-none">
          Flash Accidents
        </h2>
        <button
          onClick={() => {
            setEditingItem(null);
            setShowForm(true);
          }}
          className="w-14 h-14 bg-mines text-white rounded-3xl flex items-center justify-center shadow-xl active:scale-95 transition-all"
        >
          <Plus className="w-8 h-8 font-black" />
        </button>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input
            type="text"
            placeholder="RECHERCHER UNE ALERTE..."
            className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {(isUserAdmin ? ["TOUS", ...SITES] : [user?.site || "SMI"]).map((s) => (
            <button
               key={s}
              onClick={() => setFilterSite(s)}
              className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all shrink-0 ${filterSite === s ? "bg-mines border-mines text-white shadow-md" : "bg-white border-slate-100 text-slate-400"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <BirdPyramidWidget site={filterSite} />

      <div className="space-y-4">
        <Pagination
          items={filteredItems}
          itemsPerPage={5}
          renderItem={(item) => (
            <motion.div
              key={item.id}
              layout
              className="p-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm relative overflow-hidden group"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ${
                        item.type === "ACCIDENT"
                          ? "bg-red-50 text-red-600"
                          : "bg-orange-50 text-orange-600"
                      }`}
                    >
                      {item.type}
                    </span>
                    <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">
                      {item.site}
                    </span>
                  </div>
                  <h4 className="font-black text-gray-800 text-sm leading-tight mt-2">
                    {item.nom} {item.prenom}
                  </h4>
                  <div className="flex items-center gap-3">
                    <p className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {item.localisation}
                    </p>
                    {item.descriptionAudio && (
                      <div className="flex items-center gap-1 px-2 py-0.5 bg-red-50 rounded-lg">
                        <Mic className="w-2.5 h-2.5 text-red-500 animate-pulse" />
                        <span className="text-[7px] font-black text-red-500 uppercase tracking-widest">
                          Dictée Audio
                        </span>
                      </div>
                    )}
                    {item.temoins && item.temoins.length > 0 && (
                      <div className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 rounded-lg">
                        <Users className="w-2.5 h-2.5 text-blue-500" />
                        <span className="text-[7px] font-black text-blue-500 uppercase tracking-widest">
                          {item.temoins.length} Témoins
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-1">
                    {user.role === "ADMIN_HSE" &&
                      item.history &&
                      item.history.length > 0 && (
                        <button
                          onClick={() => setViewHistory(item)}
                          className="p-2 bg-hydro/10 text-hydro rounded-lg hover:bg-hydro hover:text-white transition-all shadow-sm"
                          title="Historique des modifications"
                        >
                          <History className="w-3.5 h-3.5" />
                        </button>
                      )}
                    {(() => {
                      const elapsed = getElapsedHours(item);
                      const isEditable = user.role === "ADMIN_HSE" || elapsed <= 48;
                      if (!isEditable) {
                        return (
                          <button
                            onClick={() => alert("Désolé mon ami, la modification de cet accident après 48h est verrouillée. Seul l'administrateur HSE a le droit de modifier ce rapport.")}
                            className="p-2 bg-slate-100/50 text-slate-300 rounded-lg cursor-not-allowed"
                            title="Verrouillé après 48h (Droit d'accès réservé à l'Admin)"
                          >
                            <Lock className="w-3.5 h-3.5" />
                          </button>
                        );
                      }
                      return (
                        <button
                          onClick={() => {
                            setEditingItem(item);
                            setShowForm(true);
                          }}
                          className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-all shadow-sm"
                          title="Modifier"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                      );
                    })()}
                    <PDFDownloadLink
                      generateFn={() => generateEvenementPDF(item, true)}
                      filename={`Event_${item.type}_${(item.id || 'err').slice(0,5)}.pdf`}
                      className="p-2 bg-gray-50 text-gray-900 rounded-lg hover:bg-red-600 hover:text-white transition-all shadow-sm flex items-center justify-center"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                    </PDFDownloadLink>
                    {user.role === "ADMIN_HSE" && (
                      <button
                        onClick={async () => {
                          if (window.confirm("Êtes-vous sûr de vouloir supprimer définitivement ce rapport d'accident ? Cette action est irréversible et supprimera le rapport de la base de données.")) {
                            await db.deleteEvenement(item.id);
                            refresh();
                          }
                        }}
                        className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-600 hover:text-white transition-all shadow-sm"
                        title="Supprimer définitivement"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <span
                    className={`text-[8px] font-black px-3 py-1.5 rounded-full ${item.statut === "CLOTURE" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}
                  >
                    {item.statut || "OUVERT"}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-2xl space-y-3">
                <p className="text-[11px] text-gray-600 font-medium leading-relaxed italic">
                  "{item.causeDirecte}"
                </p>

                {item.planAction && (
                  <div className="pt-3 border-t border-gray-200 mt-2 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                        Plan d'action
                      </p>
                      <button
                        onClick={() => toggleStatut(item.id)}
                        className={`text-[8px] font-black px-3 py-1 rounded-full transition-all border ${
                          item.planAction.statut === "FAIT"
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "bg-white border-gray-300 text-gray-500"
                        }`}
                      >
                        {item.planAction.statut === "FAIT"
                          ? "RÉSOLU"
                          : "MARQUER RÉALISÉE"}
                      </button>
                    </div>
                    <p className="text-[10px] font-black text-gray-800">
                      {item.planAction.description}
                    </p>
                    <div className="flex gap-4">
                      <span className="text-[8px] font-bold text-gray-400 uppercase">
                        Resp: {item.planAction.responsable}
                      </span>
                      <span className="text-[8px] font-bold text-gray-400 uppercase">
                        Délai: {item.planAction.delai}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-gray-100/80 flex items-center justify-between">
                <button
                  onClick={() => setViewingReport(item)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-mines hover:text-white transition-all shadow-sm active:scale-95"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Consulter l'Étude d'Accident
                </button>
                <span className="text-[8px] font-bold text-gray-400 font-mono tracking-wide">
                  Enregistré : {item.date} • {item.heure}
                </span>
              </div>

              <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity pointer-events-none">
                <AlertTriangle className="w-24 h-24" />
              </div>
            </motion.div>
          )}
        />
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 overflow-y-auto bg-black/60 shadow-2xl pt-20"
          >
            <div className="min-h-full">
              <div className="sticky top-0 p-4 flex justify-end">
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingItem(null);
                  }}
                  className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black"
                >
                  ✕
                </button>
              </div>
              <EvenementForm
                initialData={editingItem || undefined}
                onSuccess={() => {
                  refresh();
                  setShowForm(false);
                  setEditingItem(null);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewHistory && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 overflow-y-auto bg-black/60 shadow-2xl pt-20"
          >
            <HistoryView
              item={viewHistory}
              onClose={() => setViewHistory(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewingReport && (
          <EvenementReportModal
            item={viewingReport}
            onClose={() => setViewingReport(null)}
            onEdit={() => {
              setEditingItem(viewingReport);
              setViewingReport(null);
              setShowForm(true);
            }}
            isEditable={user.role === "ADMIN_HSE" || getElapsedHours(viewingReport) <= 48}
            generatePDF={generateEvenementPDF}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
function VoiceRecorder({
  onRecordingComplete,
  label,
}: {
  onRecordingComplete: (base64: string) => void;
  label: string;
}) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const timerRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error(
          "L'API MediaDevices n'est pas supportée par ce navigateur.",
        );
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);

        try {
          const compressed = await compressAudioToWavBase64(audioBlob);
          onRecordingComplete(compressed);
        } catch (e) {
          console.error("Failed to compress voice, falling back to raw reader:", e);
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = () => {
            onRecordingComplete(reader.result as string);
          };
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setDuration(0);
      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
    } catch (err: any) {
      console.error("Mic error:", err);
      alert(
        `Erreur micro : ${err.message || "Assurez-vous d'autoriser l'accès au micro."}`,
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream
        .getTracks()
        .forEach((track) => track.stop());
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col gap-3 group/voice transition-all hover:bg-slate-100/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Mic
            className={`w-3 h-3 ${isRecording ? "text-red-600" : "text-slate-400"}`}
          />
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            {label}
          </span>
        </div>
        {isRecording && (
          <div className="flex items-center gap-2 bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
            <div className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse" />
            <span className="text-[10px] font-black text-red-600 tabular-nums">
              {formatTime(duration)}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            className="p-4 bg-white border border-slate-200 text-slate-900 rounded-[1.5rem] shadow-sm hover:shadow-md hover:border-hydro/30 transition-all flex items-center justify-center gap-3 flex-1 group/btn"
          >
            <div className="w-8 h-8 rounded-full bg-hydro/10 flex items-center justify-center group-hover/btn:bg-hydro group-hover/btn:text-white transition-all">
              <Mic className="w-4 h-4" />
            </div>
            <div className="text-left">
              <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-0.5">
                Démarrer la dictée
              </p>
              <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">
                Autorisez le micro si demandé
              </p>
            </div>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="p-4 bg-slate-900 text-white rounded-[1.5rem] shadow-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3 flex-1 animate-shimmer"
          >
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Square className="w-4 h-4 fill-white" />
            </div>
            <div className="text-left">
              <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-0.5">
                Arrêter & Sauvegarder
              </p>
              <p className="text-[8px] font-bold text-white/50 uppercase tracking-tighter">
                Enregistrement en cours...
              </p>
            </div>
          </button>
        )}

        {audioUrl && !isRecording && (
          <div className="flex items-center gap-2">
            <audio src={audioUrl} controls className="h-10 rounded-lg w-40" />
            <button
              type="button"
              onClick={() => {
                setAudioUrl(null);
              }}
              className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function EvenementForm({
  onSuccess,
  initialData,
}: {
  onSuccess: () => void;
  initialData?: Evenement;
}) {
  const [workers] = useState<Travailleur[]>(db.getTravailleurs());
  const [isSaving, setIsSaving] = useState(false);
  const [manualWorkerMode, setManualWorkerMode] = useState(() => {
    if (!initialData) return false;
    const initialNom = (initialData.nom || "").trim().toLowerCase();
    const initialPrenom = (initialData.prenom || "").trim().toLowerCase();
    if (!initialNom && !initialPrenom) return true;
    return !workers.some(w => {
      const wNom = (w.nom || "").trim().toLowerCase();
      const wPrenom = (w.prenom || "").trim().toLowerCase();
      return wNom === initialNom && wPrenom === initialPrenom;
    });
  });
  
  const [data, setData] = useState<Partial<Evenement>>(() => {
    if (initialData) {
      return {
        ...initialData,
        nom: initialData.nom || "",
        prenom: initialData.prenom || "",
        localisation: initialData.localisation || "",
        date: initialData.date || new Date().toISOString().slice(0, 10),
        heure: initialData.heure || "12:00",
        causeDirecte: initialData.causeDirecte || "",
        causeRacine: initialData.causeRacine || "",
        equipement: initialData.equipement || "",
        photo: initialData.photo || "",
        temoins: initialData.temoins || [],
        typeLesion: initialData.typeLesion || "",
        partieCorps: initialData.partieCorps || "",
        ishikawaMatiere: initialData.ishikawaMatiere || "",
        ishikawaMateriel: initialData.ishikawaMateriel || "",
        ishikawaMilieu: initialData.ishikawaMilieu || "",
        ishikawaMethode: initialData.ishikawaMethode || "",
      };
    }
    return {
      type: "ACCIDENT",
      site: "SMI",
      gravite: 1,
      estLTA: false,
      date: new Date().toISOString().slice(0, 10),
      heure: new Date().toTimeString().slice(0, 5),
      nom: "",
      prenom: "",
      localisation: "",
      causeDirecte: "",
      causeRacine: "",
      equipement: "",
      photo: "",
      temoins: [],
      typeLesion: "",
      partieCorps: "",
      ishikawaMatiere: "",
      ishikawaMateriel: "",
      ishikawaMilieu: "",
      ishikawaMethode: "",
    };
  });

  const [newWitness, setNewWitness] = useState<Partial<Witness>>({
    nomComplet: "",
    fonction: "",
    matricule: "",
    telephone: "",
    statut: "En attente",
  });

  const addWitness = () => {
    if (!newWitness.nomComplet) return;
    const witness: Witness = {
      id: crypto.randomUUID(),
      nomComplet: newWitness.nomComplet!,
      fonction: newWitness.fonction || "",
      matricule: newWitness.matricule || "",
      telephone: newWitness.telephone || "",
      statut: (newWitness.statut as any) || "En attente",
      audioDescription: newWitness.audioDescription,
    };
    setData({ ...data, temoins: [...(data.temoins || []), witness] });
    setNewWitness({
      nomComplet: "",
      fonction: "",
      matricule: "",
      telephone: "",
      statut: "En attente",
    });
  };

  const removeWitness = (id: string) => {
    setData({
      ...data,
      temoins: (data.temoins || []).filter((w) => w.id !== id),
    });
  };

  const siteWorkers = workers.filter((w) => w.site === data.site);

  const handleCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validation = await validateImageFile(file);
      if (!validation.isValid) {
        const activeUser = db.getCurrentUser();
        await db.logSecurityThreat({
          userId: activeUser?.id || "unknown",
          userEmail: (activeUser as any)?.email || "unknown",
          userRole: (activeUser as any)?.actualRole || activeUser?.role || "unknown",
          userSite: activeUser?.site || "unknown",
          threatType: validation.threatType || "MALICIOUS_FILE_UPLOAD",
          field: "incident_accident_photo_upload",
          rawValue: `Nom: ${file.name}, MIME: ${file.type}, Taille: ${file.size}`,
          sanitizedValue: "BLOCKED",
          blocked: true,
          severity: "HIGH",
          deviceInfo: navigator.userAgent
        });
        window.dispatchEvent(new CustomEvent("security-alert", { detail: validation.error || "Fichier malveillant ou non autorisé." }));
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const rawResult = reader.result as string;
        compressImage(rawResult).then((compressedResult) => {
          setData({ ...data, photo: compressedResult });
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleWorkerSelect = (fullName: string) => {
    if (!fullName) return;
    const [prenom, ...rest] = fullName.split(" ");
    const nom = rest.join(" ");
    setData({ ...data, prenom, nom });
  };

  const handleSave = async () => {
    if (!data.nom) {
      alert("ERREUR : Le nom de la personne concernée est obligatoire.");
      return;
    }

    setIsSaving(true);
    try {
      const newItem: Evenement = {
        id: initialData?.id || crypto.randomUUID(),
        type: data.type as any,
        site: data.site as Site,
        nom: data.nom!,
        prenom: data.prenom!,
        localisation: data.localisation || "Secteur non spécifié",
        date: data.date!,
        heure: data.heure!,
        causeDirecte: data.causeDirecte!,
        causeRacine: data.causeRacine!,
        gravite: data.gravite!,
        estLTA: data.type === "ACCIDENT" ? !!data.estLTA : false,
        joursPerdus:
          data.type === "ACCIDENT" && data.estLTA
            ? Number(data.joursPerdus) || 0
            : 0,
        typeLesion: data.typeLesion || "",
        partieCorps: data.partieCorps || "",
        ishikawaMatiere: data.ishikawaMatiere || "",
        ishikawaMateriel: data.ishikawaMateriel || "",
        ishikawaMilieu: data.ishikawaMilieu || "",
        ishikawaMethode: data.ishikawaMethode || "",
        equipement: data.equipement!,
        photo: data.photo || undefined,
        descriptionAudio: data.descriptionAudio,
        temoins: data.temoins || [],
        statut: (initialData?.statut as any) || "OUVERT",
        planAction: data.planAction?.description
          ? ({
              id: initialData?.planAction?.id || crypto.randomUUID(),
              originId: initialData?.id || "",
              originType: "INCIDENT",
              site: data.site as Site,
              description: data.planAction.description,
              responsable: data.planAction.responsable || "A désigner",
              delai: data.planAction.delai || data.date!,
              statut: initialData?.planAction?.statut || "A FAIRE",
            } as any)
          : null,
        synced: false,
        history: initialData?.history || [],
        createdAt: initialData?.createdAt || new Date().toISOString(),
      };

      if (initialData) {
        await db.updateEvenement(initialData.id, newItem);
      } else {
        await db.addEvenement(newItem);
      }

      // Alerte automatique gravité >= 4 → tous les sites
      if (newItem.gravite >= 4) {
        const existingAlerts = db.getEmergencyAlerts();
        const alreadyAlerted = existingAlerts.some(
          (al) => al.message.includes(`Accident de niveau ${newItem.gravite}`) && al.message.includes(newItem.nom)
        );
        if (!alreadyAlerted) {
          const alertId = crypto.randomUUID();
          await db.addEmergencyAlert({
            id: alertId,
            site: 'TOUS',
            message: `⚠️ ALERTE DE SÉCURITÉ GOBALE INTER-SITES (${newItem.site}) : Accident grave de niveau ${newItem.gravite}/5 signalé à ${newItem.localisation}. Agent impacté : ${newItem.prenom} ${newItem.nom}. Type lésion : ${newItem.typeLesion || 'Non défini'}. Redoublez d'efforts sur la purge (Boutrefeu / Purgeurs) !`,
            date: newItem.date,
            emetteur: "Expert HSE Senior / Alerte Automatique",
            niveau: newItem.gravite >= 5 ? 'CRITIQUE' : 'URGENT'
          });
        }
      }

      generateEvenementPDF(newItem);
      onSuccess();
    } catch (e: any) {
      console.error("Error saving accident report:", e);
      alert(`Erreur lors de l'enregistrement de l'accident: ${e.message || e}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-4 space-y-6 bg-white rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] scroll-smooth mb-10">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-xl font-black flex items-center gap-3 text-gray-800 tracking-tighter">
          <div className="p-2 bg-mines/10 rounded-xl">
            <AlertTriangle className="text-mines w-5 h-5" />
          </div>
          Déclaration Terrain
        </h2>
        <span className="text-[10px] font-black bg-red-50 text-red-600 px-3 py-1.5 rounded-full uppercase tracking-widest border border-red-100">
          Flash
        </span>
      </div>

      <div className="space-y-6 pb-10">
        <div className="space-y-3">
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
            Nature de l'événement
          </label>
          <div className="grid grid-cols-2 gap-2">
            {["ACCIDENT", "INCIDENT", "QUASI ACCIDENT", "SOIN"].map((t) => (
              <button
                key={t}
                onClick={() => setData({ ...data, type: t as any })}
                className={`py-4 rounded-2xl border-2 transition-all text-[10px] font-black tracking-tight ${
                  data.type === t
                    ? "bg-mines border-mines text-white shadow-xl shadow-mines/20 scale-[1.02]"
                    : "bg-gray-50 border-transparent text-gray-400"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100 space-y-5">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">
            Informations primaires
          </p>

          <div className="space-y-1">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Site
            </label>
            <select
              className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-gray-700 shadow-sm"
              value={data.site}
              onChange={(e) =>
                setData({
                  ...data,
                  site: e.target.value as Site,
                  nom: "",
                  prenom: "",
                })
              }
            >
              {SITES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between pb-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
                Salarié impliqué
              </label>
              <button
                type="button"
                onClick={() => {
                  setData({ ...data, nom: "", prenom: "" });
                  setManualWorkerMode(!manualWorkerMode);
                }}
                className="text-[9px] font-black text-mines uppercase tracking-wider underline"
              >
                {manualWorkerMode ? "Sélectionner par liste" : "Saisir manuellement"}
              </button>
            </div>
            
            {!manualWorkerMode ? (
              <select
                className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-gray-700 shadow-sm"
                value={data.nom ? `${data.prenom} ${data.nom}` : ""}
                onChange={(e) => handleWorkerSelect(e.target.value)}
              >
                <option value="">-- Sélectionner dans les effectifs --</option>
                {siteWorkers.map((w) => (
                  <option key={w.id} value={`${w.prenom} ${w.nom}`}>
                    {w.prenom} {w.nom} ({w.poste})
                  </option>
                ))}
              </select>
            ) : (
              <div className="grid grid-cols-2 gap-3 mt-2">
                <input
                  type="text"
                  placeholder="Prénom"
                  className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-xs"
                  value={data.prenom || ""}
                  onChange={(e) => setData({ ...data, prenom: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Nom"
                  className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-xs"
                  value={data.nom || ""}
                  onChange={(e) => setData({ ...data, nom: e.target.value })}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
                Date
              </label>
              <input
                type="date"
                className="w-full bg-white border border-gray-100 rounded-[1.25rem] px-5 py-3 text-xs font-bold shadow-sm"
                value={data.date}
                onChange={(e) => setData({ ...data, date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
                Heure
              </label>
              <input
                type="time"
                className="w-full bg-white border border-gray-100 rounded-[1.25rem] px-5 py-3 text-xs font-bold shadow-sm"
                value={data.heure}
                onChange={(e) => setData({ ...data, heure: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1 pt-2">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Gravité réelle (1-5)
            </label>
            <div className="flex gap-1 h-12">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setData({ ...data, gravite: v })}
                  className={`flex-1 rounded-xl font-black text-xs transition-all ${
                    data.gravite === v
                      ? "ring-4 ring-gray-900/10 scale-105 z-10"
                      : "opacity-30 grayscale"
                  }`}
                  style={{
                    backgroundColor:
                      v < 3 ? "#10b981" : v < 5 ? "#f59e0b" : "#ef4444",
                    color: "white",
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {data.type === "ACCIDENT" && (
          <div className="bg-amber-50 p-6 rounded-[2rem] border border-amber-100 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-amber-700 uppercase tracking-widest leading-none">
                Accident avec arrêt (LTA)
              </p>
              <p className="text-[9px] text-amber-600 font-medium mt-1">
                Cochez si l'accident entraîne des jours d'arrêt de travail.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setData({ ...data, estLTA: !data.estLTA })}
              className={`w-14 h-8 rounded-full p-1 transition-all ${data.estLTA ? "bg-amber-500" : "bg-gray-200"}`}
            >
              <div
                className={`w-6 h-6 bg-white rounded-full shadow-sm transition-transform ${data.estLTA ? "translate-x-6" : "translate-x-0"}`}
              />
            </button>
          </div>
        )}

        {data.type === "ACCIDENT" && data.estLTA && (
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Jours perdus déclarés
            </label>
            <input
              type="number"
              className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-gray-700 shadow-sm"
              value={data.joursPerdus || ""}
              placeholder="Nombre de jours..."
              onChange={(e) =>
                setData({ ...data, joursPerdus: parseInt(e.target.value) || 0 })
              }
            />
          </div>
        )}

        {(data.type === "ACCIDENT" || data.type === "SOIN") && (
          <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none flex items-center gap-2">
              🚑 Diagnostic Physique & Blessures
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[9px] font-black text-slate-500 uppercase ml-1">
                  Type de lésion constatée
                </label>
                <select
                  className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold shadow-sm text-slate-700"
                  value={data.typeLesion || ""}
                  onChange={(e) => setData({ ...data, typeLesion: e.target.value })}
                >
                  <option value="">-- Choisir type de lésion --</option>
                  <option value="Brûlure">Brûlure</option>
                  <option value="Fracture / Fêlure">Fracture / Fêlure</option>
                  <option value="Coup / Contusion / Hématome">Coup / Contusion / Hématome</option>
                  <option value="Coupure / Écorchure">Coupure / Écorchure</option>
                  <option value="Intoxication de gaz (CO, NO2, etc.)">Intoxication de gaz (CO, NO2, etc.)</option>
                  <option value="Entorse / Foulure">Entorse / Foulure</option>
                  <option value="Électrisation">Électrisation</option>
                  <option value="Corps étranger (Yeux / Peau)">Corps étranger (Yeux / Peau)</option>
                  <option value="Asphyxie">Asphyxie</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[9px] font-black text-slate-500 uppercase ml-1">
                  Partie du corps touchée
                </label>
                <select
                  className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold shadow-sm text-slate-700"
                  value={data.partieCorps || ""}
                  onChange={(e) => setData({ ...data, partieCorps: e.target.value })}
                >
                  <option value="">-- Choisir partie du corps --</option>
                  <option value="Tête / Yeux / Visage">Tête / Yeux / Visage</option>
                  <option value="Mains / Doigts">Mains / Doigts</option>
                  <option value="Bras / Épaules / Coudes">Bras / Épaules / Coudes</option>
                  <option value="Pieds / Jambes / Genoux">Pieds / Jambes / Genoux</option>
                  <option value="Tronc / Dos / Poitrine">Tronc / Dos / Poitrine</option>
                  <option value="Voies respiratoires">Voies respiratoires</option>
                  <option value="Corps entier (Multiples)">Corps entier (Multiples)</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Voice Dictation for Description */}
        <div className="space-y-3">
          <label className="block text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">
            Dictée Vocale : Description des Faits
          </label>
          <VoiceRecorder
            label="Enregistrement Animateur HSE"
            onRecordingComplete={(audio) =>
              setData({ ...data, descriptionAudio: audio })
            }
          />
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Si vous disposez d'une photographie de l'événement, veuillez la
              joindre ici
            </label>
            <label
              className={`w-full h-48 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center gap-3 transition-all cursor-pointer overflow-hidden ${data.photo ? "border-mines bg-mines/5" : "border-gray-200 bg-gray-50"}`}
            >
              {data.photo ? (
                <img
                  src={data.photo}
                  className="w-full h-full object-cover"
                  alt="Preuve"
                />
              ) : (
                <>
                  <Camera className="w-10 h-10 text-gray-300" />
                  <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
                    Prendre une photo
                  </span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleCapture}
              />
            </label>
          </div>

          <div className="space-y-5">
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">
                Localisation précise
              </label>
              <div className="relative">
                <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                <input
                  type="text"
                  placeholder="Ex: Galerie 400, Niveau 2"
                  className="w-full bg-white border border-gray-100 rounded-2xl pl-14 pr-5 py-5 font-bold shadow-sm text-gray-700"
                  value={data.localisation}
                  onChange={(e) =>
                    setData({ ...data, localisation: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">
                Équipement impliqué
              </label>
              <div className="relative">
                <Settings className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                <input
                  type="text"
                  placeholder="Ex: Chargeuse LHD-02"
                  className="w-full bg-white border border-gray-100 rounded-2xl pl-14 pr-5 py-5 font-bold shadow-sm text-gray-700"
                  value={data.equipement}
                  onChange={(e) =>
                    setData({ ...data, equipement: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">
              Description des faits
            </label>
            <textarea
              className="w-full bg-white border border-gray-100 rounded-[2rem] px-6 py-6 h-32 text-sm font-medium shadow-sm"
              placeholder="Décrivez l'enchaînement des événements..."
              value={data.causeDirecte}
              onChange={(e) =>
                setData({ ...data, causeDirecte: e.target.value })
              }
            />
          </div>

          {/* Witnesses Section */}
          <div className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-2">
                <Users className="w-3.5 h-3.5" /> Témoins & Déclarations
              </p>
              <span className="text-[10px] font-bold text-slate-400">
                {(data.temoins || []).length} Témoin(s)
              </span>
            </div>

            <div className="space-y-4">
              {/* Added Witnesses List */}
              {(data.temoins || []).map((w) => (
                <div
                  key={w.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center shadow-sm"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-black text-slate-900">
                      {w.nomComplet}
                    </p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">
                      {w.fonction} • {w.matricule}
                    </p>
                    {w.audioDescription && (
                      <div className="flex items-center gap-1 text-emerald-600">
                        <Mic className="w-3 h-3" />
                        <span className="text-[8px] font-black uppercase">
                          Témoignage Audio Enregistré
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[8px] font-black px-2 py-1 rounded-full uppercase ${w.statut === "Déclaration recueillie" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}
                    >
                      {w.statut}
                    </span>
                    <button
                      onClick={() => removeWitness(w.id)}
                      className="p-2 text-red-300 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Add New Witness Form */}
              <div className="bg-white p-6 rounded-3xl border-2 border-dashed border-slate-200 space-y-4">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">
                  Nouveau Témoin
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="Nom Complet"
                    className="col-span-2 bg-slate-50 border-none rounded-xl px-4 py-3 text-xs font-bold"
                    value={newWitness.nomComplet}
                    onChange={(e) =>
                      setNewWitness({
                        ...newWitness,
                        nomComplet: e.target.value,
                      })
                    }
                  />
                  <input
                    placeholder="Fonction"
                    className="bg-slate-50 border-none rounded-xl px-4 py-3 text-xs font-bold"
                    value={newWitness.fonction}
                    onChange={(e) =>
                      setNewWitness({ ...newWitness, fonction: e.target.value })
                    }
                  />
                  <input
                    placeholder="Matricule"
                    className="bg-slate-50 border-none rounded-xl px-4 py-3 text-xs font-bold"
                    value={newWitness.matricule}
                    onChange={(e) =>
                      setNewWitness({
                        ...newWitness,
                        matricule: e.target.value,
                      })
                    }
                  />
                  <input
                    placeholder="Téléphone"
                    className="bg-slate-50 border-none rounded-xl px-4 py-3 text-xs font-bold"
                    value={newWitness.telephone}
                    onChange={(e) =>
                      setNewWitness({
                        ...newWitness,
                        telephone: e.target.value,
                      })
                    }
                  />
                </div>

                <VoiceRecorder
                  label="Dictée Vocale du Témoin"
                  onRecordingComplete={(audio) =>
                    setNewWitness({
                      ...newWitness,
                      audioDescription: audio,
                      statut: "Déclaration recueillie",
                    })
                  }
                />

                <button
                  type="button"
                  onClick={addWitness}
                  className="w-full py-4 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Ajouter ce Témoin au Dossier
                </button>
              </div>
            </div>
          </div>

          <div className="bg-mines/[0.03] border border-mines/5 p-6 rounded-[2.5rem] space-y-4">
            <p className="text-[10px] font-black text-mines uppercase tracking-[0.2em] flex items-center gap-2">
              <Shield className="w-3.5 h-3.5" /> Analyse de l'expert HSE
            </p>
            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-mines/60 uppercase ml-1">
                Cause Racine (RCA)
              </label>
              <textarea
                className="w-full bg-white border border-mines/10 rounded-2xl px-5 py-5 h-24 text-sm font-medium text-mines"
                placeholder="Pourquoi est-ce arrivé ? (ex: défaut de calage)"
                value={data.causeRacine}
                onChange={(e) =>
                  setData({ ...data, causeRacine: e.target.value })
                }
              />
            </div>

            <div className="bg-white p-5 rounded-3xl border border-mines/15 space-y-4 shadow-sm">
              <p className="text-[10px] font-black text-mines uppercase tracking-[0.1em] flex items-center gap-1.5 border-b border-rose-50 pb-2">
                🌳 Arbre des Causes Ishikawa (4M)
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-rose-500 uppercase tracking-wider ml-1">
                    🌳 MATIÈRE (Blocs, roches instables, explosifs, gaz...)
                  </label>
                  <textarea
                    placeholder="ex: Blocs de roches instables non purgés..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold h-16 text-slate-800"
                    value={data.ishikawaMatiere || ""}
                    onChange={(e) => setData({ ...data, ishikawaMatiere: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-amber-600 uppercase tracking-wider ml-1">
                    🚜 MATÉRIEL (Outils, chargeuses, perforateurs, rase-mottes...)
                  </label>
                  <textarea
                    placeholder="ex: Pistolet d'ancrage défaillant ou câblage dénudé..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold h-16 text-slate-800"
                    value={data.ishikawaMateriel || ""}
                    onChange={(e) => setData({ ...data, ishikawaMateriel: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-emerald-600 uppercase tracking-wider ml-1">
                    🌌 MILIEU (Température, ventilation, éclairage, obscurité...)
                  </label>
                  <textarea
                    placeholder="ex: Galerie peu éclairée et présence de fumées CO/NO2..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold h-16 text-slate-800"
                    value={data.ishikawaMilieu || ""}
                    onChange={(e) => setData({ ...data, ishikawaMilieu: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-amber-600 uppercase tracking-wider ml-1">
                    🛡️ MÉTHODE (Purge, règles de sécurité, consignation...)
                  </label>
                  <textarea
                    placeholder="ex: Absence d'ancrage de sécurité complémentaire pour la purge..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold h-16 text-slate-800"
                    value={data.ishikawaMethode || ""}
                    onChange={(e) => setData({ ...data, ishikawaMethode: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-mines/10 space-y-4 shadow-sm">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                Plan d'Action Corrective (CAPA)
              </p>
              <div className="space-y-3">
                <input
                  placeholder="Action à entreprendre..."
                  className="w-full bg-gray-50 border-transparent rounded-xl px-4 py-3 text-xs font-bold"
                  value={data.planAction?.description || ""}
                  onChange={(e) =>
                    setData({
                      ...data,
                      planAction: {
                        ...(data.planAction || {
                          description: "",
                          responsable: "",
                          delai: "",
                          statut: "A FAIRE",
                        }),
                        description: e.target.value,
                      },
                    })
                  }
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    placeholder="Responsable"
                    className="w-full bg-gray-50 border-transparent rounded-xl px-4 py-3 text-[10px] font-bold"
                    value={data.planAction?.responsable || ""}
                    onChange={(e) =>
                      setData({
                        ...data,
                        planAction: {
                          ...(data.planAction || {
                            description: "",
                            responsable: "",
                            delai: "",
                            statut: "A FAIRE",
                          }),
                          responsable: e.target.value,
                        },
                      })
                    }
                  />
                  <input
                    type="date"
                    className="w-full bg-gray-50 border-transparent rounded-xl px-4 py-3 text-[10px] font-bold"
                    value={data.planAction?.delai || ""}
                    onChange={(e) =>
                      setData({
                        ...data,
                        planAction: {
                          ...(data.planAction || {
                            description: "",
                            responsable: "",
                            delai: "",
                            statut: "A FAIRE",
                          }),
                          delai: e.target.value,
                        },
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`w-full py-6 text-white font-black rounded-3xl shadow-2xl active:scale-95 transition-all mt-4 uppercase tracking-[0.25em] text-xs flex items-center justify-center gap-3 ${isSaving ? "bg-slate-400 cursor-wait shadow-none" : "bg-mines shadow-mines/30"}`}
        >
          {isSaving ? (
            <>
              <Clock className="w-5 h-5 animate-spin" /> Enregistrement dans la base Firebase...
            </>
          ) : (
            <>
              <FileText className="w-5 h-5" /> {initialData ? "Enregistrer les modifications" : "Diffuser le Rapport de Flash"}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// --- MODULE 3: AVERTISSEMENTS ---
// --- MODULE: ANOMALIE (CHASSE AUX ANOMALIES) ---
function AnomalyModule({ onTabChange }: { onTabChange?: (tab: string) => void }) {
  const [showForm, setShowForm] = useState(false);
  const [mode, setMode] = useState<"individual" | "journalier">("individual");
  const [items, setItems] = useState<Anomaly[]>(db.getAnomalies());
  const [filter, setFilter] = useState<
    "TOUS" | "A FAIRE" | "EN COURS" | "RESOLU"
  >("TOUS");

  const currentUser = db.getCurrentUser();
  const isHseAdmin = !!(currentUser && (currentUser.role === "ADMIN_HSE" || (currentUser as any).actualRole === "SUPER_ADMIN" || (currentUser as any).actualRole === "ADMIN"));
  const userSite = isHseAdmin ? "SMI" : (currentUser?.site || "SMI");
  const availableSites = isHseAdmin ? SITES : [userSite as Site];

  // Advanced Filters
  const [selectedSite, setSelectedSite] = useState<string>(isHseAdmin ? "TOUS" : userSite);
  const [selectedCategory, setSelectedCategory] = useState<string>("TOUS");
  const [selectedCriticite, setSelectedCriticite] = useState<string>("TOUS");
  const [timeFilter, setTimeFilter] = useState<"TOUS" | "SEMAINE" | "MOIS" | "ANNEE">("TOUS");

  // Editing state
  const [editingAnomaly, setEditingAnomaly] = useState<Anomaly | null>(null);

  const refresh = () => setItems(db.getAnomalies());

  useEffect(() => {
    db.onChange(refresh);
  }, []);

  // Helper function to resolve zones dynamically from settings config
  const getZonesForSite = (siteName: string) => {
    try {
      const cfg = db.getSiteConfig(siteName as Site);
      if (cfg && cfg.secteurs && cfg.secteurs.length > 0) {
        return cfg.secteurs;
      }
    } catch (e) {
      console.error("Erreur récupération zones configs:", e);
    }
    if (siteName === "SMI") {
      return ["Imiter 1", "Imiter 2", "Imiter Est"];
    }
    return [
      "Galerie Nord",
      "Galerie Sud",
      "Niveau 300",
      "Niveau 450",
      "Laverie",
      "Atelier Fond",
      "Zone Dynamitage",
      "Puits Principal"
    ];
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const today = new Date();

  // Multi-criteria filter execution
  const filtered = items.filter((i) => {
    const matchStatus = filter === "TOUS" || i.statut === filter;
    
    // Admin site filter or User locked site
    const currentItemSite = i.site || "SMI";
    const matchSite = selectedSite === "TOUS" 
      ? (isHseAdmin ? true : currentItemSite === userSite)
      : currentItemSite === selectedSite;

    const matchCategory = selectedCategory === "TOUS" || i.categorie === selectedCategory;
    const matchCriticite = selectedCriticite === "TOUS" || i.criticite === selectedCriticite;

    let matchTime = true;
    if (timeFilter !== "TOUS" && i.date) {
      const itemDate = new Date(i.date);
      const diffTime = today.getTime() - itemDate.getTime();
      const diffDays = diffTime / (1000 * 60 * 60 * 24);

      if (timeFilter === "SEMAINE") {
         matchTime = diffDays <= 7 && diffDays >= 0;
      } else if (timeFilter === "MOIS") {
         matchTime = itemDate.getFullYear() === today.getFullYear() && itemDate.getMonth() === today.getMonth();
      } else if (timeFilter === "ANNEE") {
         matchTime = itemDate.getFullYear() === today.getFullYear();
      }
    }

    return matchStatus && matchSite && matchCategory && matchCriticite && matchTime;
  });

  // Category counts for current month and selected site
  const getCategoryCount = (cat: string) => {
    return items.filter((i) => {
      const currentItemSite = i.site || "SMI";
      const matchSite = selectedSite === "TOUS"
        ? (isHseAdmin ? true : currentItemSite === userSite)
        : currentItemSite === selectedSite;
      
      let matchTime = true;
      if (i.date) {
        const itemDate = new Date(i.date);
        matchTime = itemDate.getFullYear() === today.getFullYear() && itemDate.getMonth() === today.getMonth();
      }
      return i.categorie === cat && matchSite && matchTime;
    }).length;
  };

  // Recurrence rule logic (site, zone, category in last 30 days)
  const getRecurrenceCount = (ano: Anomaly) => {
    const anoDate = new Date(ano.date);
    return items.filter((prev) => {
      if (prev.id === ano.id) return false;
      const sameSite = (prev.site || "SMI") === (ano.site || "SMI");
      const sameZone = (prev.zone || "").toLowerCase().trim() === (ano.zone || "").toLowerCase().trim();
      const sameCat = prev.categorie === ano.categorie;
      
      if (!sameSite || !sameZone || !sameCat) return false;

      const prevDate = new Date(prev.date);
      const diffTime = anoDate.getTime() - prevDate.getTime();
      const diffDays = diffTime / (1000 * 60 * 60 * 24);
      return diffDays >= 0 && diffDays <= 30;
    });
  };

  // Group by Site & Date for daily consolidated reports
  const groupedReportsMap: Record<string, { site: Site; date: string; anomalies: Anomaly[] }> = {};
  items.forEach((ano) => {
    const site = ano.site || "SMI";
    const dateStr = ano.date || new Date().toISOString().slice(0, 10);
    const key = `${site}_${dateStr}`;
    if (!groupedReportsMap[key]) {
      groupedReportsMap[key] = { site, date: dateStr, anomalies: [] };
    }
    groupedReportsMap[key].anomalies.push(ano);
  });

  const groupedReportsList = Object.values(groupedReportsMap).sort(
    (a, b) => (b.date || "").localeCompare(a.date || "")
  );

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      {/* Title block */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">
            REGISTRE DES ANOMALIES TERRAIN
          </h2>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
            Suivi continu de la maîtrise des écarts et risques critiques
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="w-14 h-14 bg-hydro text-white rounded-3xl flex items-center justify-center shadow-xl active:scale-95 transition-all"
        >
          <Plus className="w-8 h-8 font-black" />
        </button>
      </div>

      {/* Mode selectors */}
      <div className="flex bg-white p-1 rounded-2xl border border-slate-200/80 max-w-md shadow-sm">
        <button
          onClick={() => setMode("individual")}
          className={`flex-1 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all ${mode === "individual" ? "bg-slate-900 text-white shadow-md font-black" : "text-slate-400"}`}
        >
          Saisies Individuelles
        </button>
        <button
          onClick={() => setMode("journalier")}
          className={`flex-1 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all ${mode === "journalier" ? "bg-slate-900 text-white shadow-md font-black" : "text-slate-400"}`}
        >
          Rapports Journaliers
        </button>
      </div>

      {mode === "individual" && (
        <>
          {/* Category counts slider */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Activity className="w-4 h-4 text-hydro" /> Compteurs Anomalies ce Mois
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {["Soutènement", "Chute de blocs", "Électricité", "Incendie", "Engins", "Explosifs", "Ventilation"].map((cat) => {
                const count = getCategoryCount(cat);
                return (
                  <div
                    key={cat}
                    className={`p-4 rounded-3xl border transition-all flex flex-col justify-between h-24 ${
                      count > 0 
                        ? "bg-red-50 border-red-200 text-red-950 shadow-sm" 
                        : "bg-slate-50/50 border-slate-100 text-slate-400"
                    }`}
                  >
                    <span className="text-[9px] font-black uppercase tracking-wider truncate block" title={cat}>
                      {cat}
                    </span>
                    <div className="flex items-baseline justify-between mt-2">
                      <span className={`text-2xl font-black ${count > 0 ? "text-red-600" : "text-slate-400"}`}>
                        {count}
                      </span>
                      {count > 0 && (
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Filters Area */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100/90 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 text-slate-800">
              <Filter className="w-4 h-4 text-hydro" />
              <h3 className="text-xs font-black uppercase tracking-widest leading-none">Filtres Multicritères Avan_cés</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Site */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider ml-1">Site</label>
                <select
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-black uppercase text-slate-800 focus:outline-none focus:ring-1 focus:ring-hydro disabled:opacity-75"
                  value={selectedSite}
                  onChange={(e) => setSelectedSite(e.target.value)}
                  disabled={!isHseAdmin}
                >
                  {!isHseAdmin ? (
                    <option value={userSite}>{userSite}</option>
                  ) : (
                    <>
                      <option value="TOUS">-- SMI + TOUS LES SITES --</option>
                      {SITES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </>
                  )}
                </select>
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider ml-1">Catégorie HSE</label>
                <select
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-black uppercase text-slate-800 focus:outline-none focus:ring-1 focus:ring-hydro"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="TOUS">-- TOUTES LES CATÉGORIES --</option>
                  <option value="Chute de blocs">Chute de blocs</option>
                  <option value="Soutènement">Soutènement</option>
                  <option value="Électricité">Électricité</option>
                  <option value="Incendie">Incendie</option>
                  <option value="Engins">Engins</option>
                  <option value="Explosifs">Explosifs</option>
                  <option value="Ventilation">Ventilation</option>
                </select>
              </div>

              {/* Criticite */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider ml-1">Criticité</label>
                <select
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-black uppercase text-slate-800 focus:outline-none focus:ring-1 focus:ring-hydro"
                  value={selectedCriticite}
                  onChange={(e) => setSelectedCriticite(e.target.value)}
                >
                  <option value="TOUS">-- TOUTES LES CRITICITÉS --</option>
                  <option value="Faible">Faible</option>
                  <option value="Moyenne">Moyenne</option>
                  <option value="Haute">Haute</option>
                  <option value="CRITIQUE">CRITIQUE</option>
                </select>
              </div>

              {/* Date/Temporal */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider ml-1">Période</label>
                <select
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-black uppercase text-slate-800 focus:outline-none focus:ring-1 focus:ring-hydro"
                  value={timeFilter}
                  onChange={(e) => setTimeFilter(e.target.value as any)}
                >
                  <option value="TOUS">-- TOUT SANS LIMITE --</option>
                  <option value="SEMAINE">CETTE SEMAINE</option>
                  <option value="MOIS">CE MOIS-CI</option>
                  <option value="ANNEE">CETTE ANNÉE</option>
                </select>
              </div>
            </div>

            {/* Status filtering tabs */}
            <div className="flex gap-2 overflow-x-auto pt-2 border-t border-slate-100 scrollbar-hide">
              {["TOUS", "A FAIRE", "EN COURS", "RESOLU"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f as any)}
                  className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-wider border transition-all shrink-0 ${filter === f ? "bg-slate-900 border-slate-900 text-white shadow-md" : "bg-slate-50 border-slate-100 text-slate-400 hover:bg-slate-100"}`}
                >
                  {f === "TOUS" ? "TOUS STATUTS" : f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <Pagination
              items={filtered}
              itemsPerPage={5}
              renderItem={(a) => {
                const isOverdue = a.statut !== "RESOLU" && a.delai && a.delai < todayStr;
                const recurrences = getRecurrenceCount(a);
                const hasRecurrence = recurrences.length > 0;

                return (
                  <motion.div
                    key={a.id}
                    layout
                    className={`p-6 bg-white border rounded-[2.5rem] shadow-sm relative overflow-hidden transition-all duration-300 ${
                      isOverdue 
                        ? "border-red-300 bg-red-50/5 shadow-red-100" 
                        : "border-gray-100 hover:shadow-md"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[8px] font-black bg-gray-900 text-white px-3 py-1 rounded-full uppercase tracking-widest">
                            {a.ref}
                          </span>
                          <span className="text-[8px] font-black bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full uppercase tracking-widest font-mono">
                            {a.categorie}
                          </span>
                           {isOverdue && (
                             <span className="text-[8px] font-black bg-red-600 text-white px-2.5 py-1 rounded-full uppercase tracking-widest animate-pulse">
                               ⚠️ DÉLAI DÉPASSÉ
                             </span>
                           )}
                        </div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase pt-2">
                          {a.zone} • {a.site}
                        </p>
                        <h4 className="text-sm font-black text-gray-800 leading-tight">
                          {a.description}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingAnomaly(a)}
                          className="p-3 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl transition-all shadow-sm"
                          title="Modifier les détails de cette anomalie"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <div
                          className={`px-3 py-1.5 rounded-xl font-black text-[9px] uppercase ${
                            a.criticite === "CRITIQUE"
                              ? "bg-red-600 text-white shadow-lg"
                              : a.criticite === "Haute"
                                ? "bg-orange-500 text-white"
                                : a.criticite === "Moyenne"
                                  ? "bg-yellow-400 text-gray-900"
                                  : "bg-green-500 text-white"
                          }`}
                        >
                          {a.criticite}
                        </div>
                      </div>
                    </div>

                    {/* Recurrence Warning Banner */}
                    {hasRecurrence && (
                      <div className="my-3 p-3.5 bg-amber-50 border border-amber-200/50 rounded-2xl flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 animate-bounce" />
                        <div className="space-y-0.5">
                          <p className="text-[9px] font-black text-amber-800 uppercase tracking-widest">
                            ALERTE DE RÉCURRENCE D'ÉCART (30 JOURS)
                          </p>
                          <p className="text-[11px] text-amber-700 leading-normal">
                            Une anomalie similaire de type <strong className="font-bold">"{a.categorie}"</strong> a déjà été signalée dans la zone <strong className="font-bold">"{a.zone}"</strong> il y a moins de 30 jours (Réf: {recurrences.map(r => r.ref).join(', ')}).
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="mt-4 flex flex-col justify-between py-1">
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-gray-400 uppercase">
                          Responsable
                        </p>
                        <p className="text-[11px] font-bold text-gray-800">
                          {a.responsable}
                        </p>
                      </div>
                      <div className="space-y-1 mt-4">
                        <p className="text-[9px] font-black text-gray-400 uppercase">
                          Statut
                        </p>
                        <select
                          value={a.statut}
                          onChange={(e) => {
                            db.updateAnomaly(a.id, { statut: e.target.value as any });
                            setItems(db.getAnomalies());
                          }}
                          className={`w-full py-4 text-[10px] font-black uppercase rounded-2xl border-transparent ${
                            a.statut === "RESOLU"
                              ? "bg-emerald-500 text-white font-black"
                              : "bg-gray-100 text-gray-400 font-black"
                          }`}
                        >
                          <option value="A FAIRE" className="text-slate-900 font-bold">À FAIRE</option>
                          <option value="EN COURS" className="text-slate-900 font-bold">EN COURS</option>
                          <option value="RESOLU" className="text-slate-900 font-bold">RÉSOLU</option>
                        </select>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-50 flex justify-between items-center">
                      <span className={`text-[9px] font-black uppercase ${isOverdue ? "text-red-600 font-black" : "text-gray-400"}`}>
                        Délai: <span className="text-mines font-mono">{a.delai}</span>
                      </span>
                      
                      <div className="flex items-center gap-2">
                        {onTabChange && (
                          <button
                            onClick={() => {
                              onTabChange("capa");
                            }}
                            className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest cursor-pointer transition-all shadow-xs"
                          >
                            <ClipboardCheck className="w-3.5 h-3.5 text-emerald-500" />
                            LIEN CAPA
                          </button>
                        )}

                        <PDFDownloadLink
                          generateFn={() => generateAnomalyPDF(a, true)}
                          filename={`Rapport_Anomalie_${a.ref}_${a.site}.pdf`}
                          className="flex items-center gap-2 text-[9px] font-black text-hydro uppercase tracking-widest cursor-pointer hover:underline"
                        >
                          <FileDown className="w-3 h-3" /> Fiche PDF
                        </PDFDownloadLink>
                      </div>
                    </div>
                  </motion.div>
                );
              }}
            />
          </div>
        </>
      )}

      {mode === "journalier" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groupedReportsList.length === 0 ? (
            <div className="p-8 text-center text-slate-400 font-bold bg-white rounded-3xl border border-slate-100 col-span-full">
              Aucun rapport journalier disponible
            </div>
          ) : (
            groupedReportsList.map((r, idx) => (
              <motion.div
                key={`${r.site}_${r.date}`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="p-6 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm flex flex-col justify-between min-h-[160px] relative overflow-hidden"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[9px] font-black bg-hydro/15 text-hydro px-3 py-1 rounded-full uppercase tracking-widest">
                      {r.site}
                    </span>
                    <span className="text-[10px] text-slate-500 font-bold flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5" />
                      {r.date}
                    </span>
                  </div>
                  <h4 className="text-sm font-black text-slate-800 tracking-tight pt-1">
                    RAPPORT JOURNALIER CAA
                  </h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1">
                    {r.anomalies.length} CHASSE(S) AUX ANOMALIES ENREGISTRÉE(S)
                  </p>
                </div>
                
                <div className="mt-6 pt-4 border-t border-slate-50 flex justify-end">
                  <PDFDownloadLink
                    generateFn={() => generateDailyAnomalyPDF(r.site, r.date, r.anomalies, true)}
                    filename={`Excellence-CAA-${r.date.replace(/[\/\\?%*:|"<>]/g, '-')}-${r.site}.pdf`}
                    className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 hover:bg-emerald-100/80 px-4 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" /> Rapport Journalier (PDF)
                  </PDFDownloadLink>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* Creation Modal Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 bg-black/60 pt-20 overflow-y-auto"
          >
            <div className="min-h-full">
              <div className="sticky top-0 p-4 flex justify-end">
                <button
                  onClick={() => setShowForm(false)}
                  className="w-12 h-12 bg-white/40 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black"
                >
                  ✕
                </button>
              </div>
              <AnomalyForm
                onSuccess={() => {
                  refresh();
                  setShowForm(false);
                }}
                getZonesForSite={getZonesForSite}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editing Modal Form */}
      <AnimatePresence>
        {editingAnomaly && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl relative"
            >
              <div className="bg-slate-900 px-8 py-6 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-hydro rounded-xl">
                    <Edit className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-md font-black uppercase tracking-tight">Modifier Fiche d'Anomalie</h3>
                    <p className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">{editingAnomaly.ref}</p>
                  </div>
                </div>
                <button
                  onClick={() => setEditingAnomaly(null)}
                  className="w-10 h-10 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center font-black transition-all"
                >
                  ✕
                </button>
              </div>

              <div className="p-8 space-y-5 max-h-[70vh] overflow-y-auto">
                {/* Site & Zone */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Site</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs"
                      value={editingAnomaly.site}
                      onChange={(e) => {
                        const s = e.target.value as Site;
                        const nextZones = getZonesForSite(s);
                        setEditingAnomaly({ 
                          ...editingAnomaly, 
                          site: s,
                          zone: nextZones[0] || ""
                        });
                      }}
                    >
                      {availableSites.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Zone / Secteur</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs"
                      value={editingAnomaly.zone}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, zone: e.target.value })}
                    >
                      {getZonesForSite(editingAnomaly.site).map((z) => (
                        <option key={z} value={z}>{z}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Catégorie & Criticité */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Catégorie HSE</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs"
                      value={editingAnomaly.categorie}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, categorie: e.target.value as any })}
                    >
                      <option value="Chute de blocs">Chute de blocs</option>
                      <option value="Soutènement">Soutènement</option>
                      <option value="Électricité">Électricité</option>
                      <option value="Incendie">Incendie</option>
                      <option value="Engins">Engins</option>
                      <option value="Explosifs">Explosifs</option>
                      <option value="Ventilation">Ventilation</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Criticité</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs"
                      value={editingAnomaly.criticite}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, criticite: e.target.value as any })}
                    >
                      <option value="Faible">Faible</option>
                      <option value="Moyenne">Moyenne</option>
                      <option value="Haute">Haute</option>
                      <option value="CRITIQUE">CRITIQUE</option>
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Description Technique constatée</label>
                  <textarea
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-medium text-xs h-20"
                    value={editingAnomaly.description}
                    onChange={(e) => setEditingAnomaly({ ...editingAnomaly, description: e.target.value })}
                  />
                </div>

                {/* Action corrective & Délai */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Action Corrective Immédiate</label>
                    <input
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-bold text-xs"
                      value={editingAnomaly.actionCorrective}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, actionCorrective: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Délai de Résolution</label>
                    <input
                      type="date"
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-bold text-xs"
                      value={editingAnomaly.delai}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, delai: e.target.value })}
                    />
                  </div>
                </div>

                {/* Responsable & Statut */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Responsable de l'Action</label>
                    <input
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-bold text-xs"
                      value={editingAnomaly.responsable}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, responsable: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Statut d'Avancement</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs"
                      value={editingAnomaly.statut}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, statut: e.target.value as any })}
                    >
                      <option value="A FAIRE">À FAIRE</option>
                      <option value="EN COURS">EN COURS</option>
                      <option value="RESOLU">RÉSOLU</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                <button
                  onClick={() => setEditingAnomaly(null)}
                  className="px-6 py-4 bg-slate-200 text-slate-700 font-bold rounded-2xl text-[10px] uppercase shadow-sm active:scale-95 transition-all"
                >
                  Annuler
                </button>
                <button
                  onClick={async () => {
                    await db.updateAnomaly(editingAnomaly.id, editingAnomaly);
                    setEditingAnomaly(null);
                    refresh();
                  }}
                  className="px-6 py-4 bg-hydro text-white font-black rounded-2xl text-[10px] uppercase shadow-md active:scale-95 transition-all"
                >
                  Enregistrer les corrections
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AnomalyForm({ onSuccess, getZonesForSite }: { onSuccess: () => void; getZonesForSite: (site: string) => string[] }) {
  const [workers] = useState<Travailleur[]>(db.getTravailleurs());
  const [manualResponsable, setManualResponsable] = useState(false);
  const [sessionAnomalies, setSessionAnomalies] = useState<Partial<Anomaly>[]>([]);

  const currentUser = db.getCurrentUser();
  const isHseAdmin = !!(currentUser && (currentUser.role === "ADMIN_HSE" || (currentUser as any).actualRole === "SUPER_ADMIN" || (currentUser as any).actualRole === "ADMIN"));
  const userSite = isHseAdmin ? "SMI" : (currentUser?.site || "SMI");
  const availableSites = isHseAdmin ? SITES : [userSite as Site];

  const initialSite = isHseAdmin ? "SMI" : (userSite as Site);
  const initialZones = getZonesForSite(initialSite);

  const [data, setData] = useState<Partial<Anomaly>>({
    site: initialSite as any,
    date: new Date().toISOString().slice(0, 10),
    heure: new Date().toTimeString().slice(0, 5),
    description: "",
    zone: initialZones[0] || "",
    categorie: "Chute de blocs",
    criticite: "Faible",
    responsable: "",
    actionCorrective: "",
    delai: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10),
    statut: "A FAIRE",
    photo: "",
  });

  const handleCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validation = await validateImageFile(file);
      if (!validation.isValid) {
        const activeUser = db.getCurrentUser();
        await db.logSecurityThreat({
          userId: activeUser?.id || "unknown",
          userEmail: (activeUser as any)?.email || "unknown",
          userRole: (activeUser as any)?.actualRole || activeUser?.role || "unknown",
          userSite: activeUser?.site || "unknown",
          threatType: validation.threatType || "MALICIOUS_FILE_UPLOAD",
          field: "anomalies_photo_upload",
          rawValue: `Nom: ${file.name}, MIME: ${file.type}, Taille: ${file.size}`,
          sanitizedValue: "BLOCKED",
          blocked: true,
          severity: "HIGH",
          deviceInfo: navigator.userAgent
        });
        window.dispatchEvent(new CustomEvent("security-alert", { detail: validation.error || "Fichier malveillant ou non autorisé." }));
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const rawResult = reader.result as string;
        compressImage(rawResult).then((compressedResult) => {
          setData((prev) => ({ ...prev, photo: compressedResult }));
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Filter workers based on the selected site
  const filteredWorkers = workers.filter(w => w.site === data.site);
  const displayWorkers = filteredWorkers.length > 0 ? filteredWorkers : workers;

  const handleAddAnomalyToSession = () => {
    if (!data.description) {
      alert("ERREUR : La description de l'anomalie est obligatoire.");
      return;
    }

    const ref = `ANO-${data.site}-${new Date().getFullYear()}-${Math.floor(Math.random() * 900) + 100}`;
    const newAnomaly: Partial<Anomaly> = {
      ...(data as any),
      id: crypto.randomUUID(),
      ref,
      responsable: data.responsable || `${data.site} - À désigner`,
      synced: false,
    };

    setSessionAnomalies((prev) => [...prev, newAnomaly]);

    // Keep fields like site, zone, date, workers, delay etc. but RESET description, actionCorrective and photo so they can quickly type the next one!
    setData((prev) => ({
      ...prev,
      description: "",
      actionCorrective: "",
      photo: "",
    }));
  };

  const handleRemoveFromSession = (index: number) => {
    setSessionAnomalies((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFinalSave = () => {
    const finalSession = [...sessionAnomalies];
    // If user filled out description on screen, treat it as the last anomaly of the session
    if (data.description) {
      const ref = `ANO-${data.site}-${new Date().getFullYear()}-${Math.floor(Math.random() * 900) + 100}`;
      finalSession.push({
        ...(data as any),
        id: crypto.randomUUID(),
        ref,
        responsable: data.responsable || `${data.site} - À désigner`,
        synced: false,
      });
    }

    if (finalSession.length === 0) {
      alert("ERREUR : Veuillez d'abord consigner au moins une anomalie avec une description.");
      return;
    }

    // Save all of them to the local DB / firebase!
    finalSession.forEach((ano) => {
      db.addAnomaly(ano as Anomaly);
    });

    onSuccess();
  };

  const activeZones = getZonesForSite(data.site || "SMI");

  return (
    <div className="p-6 bg-white rounded-t-[2.5rem] shadow-2xl space-y-6 pb-12">
      <div className="flex items-center gap-3">
        <div className="p-4 bg-hydro text-white rounded-2xl shadow-lg">
          <Search className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-black text-slate-900 tracking-tighter uppercase">
          Chasse aux Anomalies (CAA)
        </h3>
      </div>

      <div className="space-y-4">
        {/* Site & Zone */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Site d'intervention
            </label>
            <select
              className="w-full bg-slate-900 text-white font-black rounded-2xl px-5 py-4 text-xs focus:outline-none focus:ring-2 focus:ring-hydro border-transparent shadow disabled:opacity-75"
              style={{ color: '#ffffff' }}
              value={data.site}
              onChange={(e) => {
                const s = e.target.value;
                const nextZones = getZonesForSite(s);
                setData({ ...data, site: s as any, zone: nextZones[0] || "" });
              }}
              disabled={!isHseAdmin}
            >
              {availableSites.map((s) => (
                <option key={s} value={s} className="bg-slate-900 text-white font-bold">
                  {s} {s === "SMI" ? "(SAISIE AUTO)" : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Zone / Quartier
            </label>
            <select
              className="w-full bg-white border border-slate-200 text-slate-900 rounded-2xl px-5 py-4 font-black focus:outline-none focus:ring-2 focus:ring-hydro text-xs shadow-sm"
              value={data.zone}
              onChange={(e) => setData({ ...data, zone: e.target.value })}
            >
              {activeZones.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Categorie & Criticite */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Catégorie HSE
            </label>
            <select
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
              value={data.categorie}
              onChange={(e) => setData({ ...data, categorie: e.target.value as any })}
            >
              <option value="Chute de blocs">Chute de blocs</option>
              <option value="Soutènement">Soutènement</option>
              <option value="Électricité">Électricité</option>
              <option value="Incendie">Incendie</option>
              <option value="Engins">Engins</option>
              <option value="Explosifs">Explosifs</option>
              <option value="Ventilation">Ventilation</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Criticité
            </label>
            <select
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
              value={data.criticite}
              onChange={(e) =>
                setData({ ...data, criticite: e.target.value as any })
              }
            >
              <option value="Faible">Faible</option>
              <option value="Moyenne">Moyenne</option>
              <option value="Haute">Haute</option>
              <option value="CRITIQUE">CRITIQUE</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1">
          <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
            Description Technique constatée
          </label>
          <textarea
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-medium text-slate-800 text-xs h-20 focus:outline-none focus:ring-2 focus:ring-hydro"
            placeholder="Décrivez précisément l'anomalie... (ex: Absence de grillage, purges à effectuer, défaut électrique)"
            value={data.description}
            onChange={(e) => setData({ ...data, description: e.target.value })}
          />
        </div>

        {/* Responsable & Photo Option */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
                Responsable de l'action
              </label>
              <button
                type="button"
                onClick={() => {
                  setData({ ...data, responsable: "" });
                  setManualResponsable(!manualResponsable);
                }}
                className="text-[9px] font-black text-hydro uppercase tracking-wider underline hover:text-amber-600 transition-colors"
              >
                {manualResponsable ? "Sélection" : "Saisie Manuel"}
              </button>
            </div>
            
            {!manualResponsable ? (
              <select
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
                value={data.responsable || ""}
                onChange={(e) => setData({ ...data, responsable: e.target.value })}
              >
                <option value="">-- Choisir un responsable --</option>
                {displayWorkers.map((w) => (
                  <option key={w.id} value={`${w.prenom} ${w.nom}`}>
                    {w.prenom} {w.nom} ({w.poste})
                  </option>
                ))}
              </select>
            ) : (
              <input
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
                placeholder="Prénom & Nom du responsable"
                value={data.responsable || ""}
                onChange={(e) =>
                  setData({ ...data, responsable: e.target.value })
                }
              />
            )}
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Preuve Visuelle (Optionnelle)
            </label>
            <label
              className="w-full h-[52px] border-2 border-dashed rounded-2xl flex items-center justify-center gap-3 transition-all cursor-pointer overflow-hidden bg-slate-50 border-slate-200 hover:border-hydro"
            >
              {data.photo ? (
                <div className="flex items-center gap-2 px-3 w-full h-full bg-slate-100">
                  <img
                    src={data.photo}
                    className="w-10 h-10 object-cover rounded-lg border border-slate-300"
                    alt="Preuve"
                  />
                  <span className="text-[10px] text-emerald-600 font-bold block truncate max-w-[120px]">✓ Photo ajoutée</span>
                  <button 
                    type="button" 
                    onClick={(e) => { e.preventDefault(); setData({...data, photo: ""}); }} 
                    className="ml-auto text-[9px] font-black text-red-500 bg-red-100 px-2 py-1 rounded"
                  >
                    Effacer
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Camera className="w-5 h-5 text-slate-400" />
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">
                    Associer une photo
                  </span>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleCapture}
              />
            </label>
          </div>
        </div>

        {/* Action corrective & Délai */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Action Corrective Immédiate
            </label>
            <input
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
              placeholder="Ce qui doit être fait..."
              value={data.actionCorrective}
              onChange={(e) =>
                setData({ ...data, actionCorrective: e.target.value })
              }
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Délai de Résolution
            </label>
            <input
              type="date"
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
              value={data.delai}
              onChange={(e) => setData({ ...data, delai: e.target.value })}
            />
          </div>
        </div>

        {/* Session anomalies list */}
        {sessionAnomalies.length > 0 && (
          <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-[2.2rem] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-black text-slate-700 uppercase tracking-wider block">
                📋 Séance : {sessionAnomalies.length} Anomalie(s) en attente
              </span>
              <button
                type="button"
                onClick={() => setSessionAnomalies([])}
                className="text-[9px] font-black text-red-600 uppercase underline"
              >
                Tout vider
              </button>
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {sessionAnomalies.map((ano, idx) => (
                <div key={ano.id || idx} className="bg-white p-3 rounded-xl border border-slate-100 flex items-center justify-between gap-3 shadow-sm">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-black text-slate-800 line-clamp-1 truncate">
                      <span className="text-hydro mr-1 font-mono">[{ano.zone}]</span> {ano.description}
                    </p>
                    <p className="text-[8px] text-slate-400 font-bold font-mono">
                      Catégorie : {ano.categorie} · Resp : {ano.responsable}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveFromSession(idx)}
                    className="text-[9px] font-black text-red-500 hover:text-red-700 px-2 py-1 bg-red-50 rounded-lg shrink-0"
                  >
                    Effacer
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
          <button
            type="button"
            onClick={handleAddAnomalyToSession}
            className="py-5 bg-slate-900 text-white font-black rounded-3xl shadow-md uppercase tracking-wider text-[11px] hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 font-black" /> Consigner & ajouter une autre
          </button>
          
          <button
            type="button"
            onClick={handleFinalSave}
            className="py-5 bg-hydro text-white font-black rounded-3xl shadow-xl uppercase tracking-wider text-[11px] hover:bg-amber-600 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-4 h-4" /> Enregistrer & Quitter ({sessionAnomalies.length + (data.description ? 1 : 0)})
          </button>
        </div>
      </div>
    </div>
  );
}

function AvertissementModule({ onViewWorkforce }: { onViewWorkforce: (name: string) => void }) {
  const [view, setView] = useState<"form" | "history">("form");
  const [items, setItems] = useState<Avertissement[]>(db.getAvertissements());
  const [search, setSearch] = useState("");
  const [filterSite, setFilterSite] = useState<Site | "TOUS">("TOUS");

  const refresh = () => setItems(db.getAvertissements());
  const filtered = (
    filterSite === "TOUS" ? items : items.filter((i) => i.site === filterSite)
  ).filter((i) => i.nom.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex p-4 pb-0 gap-2">
        <button
          onClick={() => setView("form")}
          className={`flex-1 py-3 rounded-xl font-bold text-sm ${view === "form" ? "bg-orange-600 text-white shadow-lg" : "bg-gray-100 text-gray-500"}`}
        >
          ÉMETTRE
        </button>
        <button
          onClick={() => {
            setView("history");
            refresh();
          }}
          className={`flex-1 py-3 rounded-xl font-bold text-sm ${view === "history" ? "bg-orange-600 text-white shadow-lg" : "bg-gray-100 text-gray-500"}`}
        >
          HISTORIQUE ({items.length})
        </button>
      </div>

      <AnimatePresence mode="wait">
        {view === "form" ? (
          <AvertissementForm
            onSuccess={() => {
              refresh();
              setView("history");
            }}
          />
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="px-4 pb-10 space-y-3"
          >
            <div className="space-y-2 sticky top-0 bg-white pt-2 z-10 pb-2">
              <input
                type="text"
                placeholder="Rechercher un salarié..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm font-bold"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                <button
                  onClick={() => setFilterSite("TOUS")}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all shrink-0 ${filterSite === "TOUS" ? "bg-orange-500 border-orange-500 text-white" : "bg-white border-gray-200 text-gray-500"}`}
                >
                  TOUS
                </button>
                {SITES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilterSite(s)}
                    className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all shrink-0 ${filterSite === s ? "bg-orange-500 border-orange-500 text-white" : "bg-white border-gray-200 text-gray-500"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            {filtered.length === 0 ? (
              <div className="text-center py-20 text-gray-400 font-bold">
                Aucun rappel à l'ordre trouvé.
              </div>
            ) : (
              filtered
                .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
                .map((item) => {
                  const recidiveCount = items.filter(
                    (x) => x.nom.toLowerCase() === item.nom.toLowerCase()
                  ).length;
                  
                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-gray-100 rounded-[2rem] p-5 shadow-sm space-y-4 hover:shadow-md transition-all relative overflow-hidden"
                    >
                      {recidiveCount > 1 && (
                        <div className="absolute top-0 left-0 right-0 h-1 bg-rose-600 animate-pulse" />
                      )}
                      
                      <div className="flex justify-between items-start gap-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[9px] bg-slate-900 text-orange-400 px-2.5 py-1 rounded-full font-black uppercase tracking-widest">
                              {item.site}
                            </span>
                            {recidiveCount > 1 ? (
                              <span className="text-[9px] bg-red-50 text-red-600 border border-red-100 px-2.5 py-1 rounded-full font-black uppercase tracking-wider flex items-center gap-1">
                                ⚠️ Récidive ({recidiveCount}ème)
                              </span>
                            ) : (
                              <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-full font-black uppercase tracking-wider">
                                🟢 Premier rappel
                              </span>
                            )}
                          </div>
                          
                          <h4 className="font-black text-gray-950 text-base">{item.nom}</h4>
                          <p className="text-xs font-semibold text-slate-500 bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                            Manquement : <span className="font-extrabold text-slate-800">{item.manquement}</span>
                          </p>
                        </div>
                        <p className="text-[10px] text-gray-450 font-bold shrink-0">{item.date}</p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between border-t border-slate-100/60 pt-4 gap-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Sanction :</span>
                          <span className={`text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-wider ${
                            item.sanction.toLowerCase().includes("mise à pied")
                              ? "bg-rose-600 text-white shadow-sm"
                              : item.sanction.toLowerCase().includes("écrit")
                                ? "bg-amber-100 text-amber-900 border border-amber-200"
                                : "bg-amber-50 text-amber-800 border border-amber-100"
                          }`}>
                            {item.sanction}
                          </span>
                        </div>

                        <button
                          onClick={() => onViewWorkforce(item.nom)}
                          className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white font-black text-[9px] uppercase tracking-widest rounded-xl transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-orange-400" /> Fiche Effectif
                        </button>
                      </div>
                    </div>
                  );
                })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AvertissementForm({ onSuccess }: { onSuccess: () => void }) {
  const [workers] = useState<Travailleur[]>(db.getTravailleurs());
  const [sanctionType, setSanctionType] = useState<"verbal" | "écrit" | "mise à pied" | "autre">("verbal");
  const [mapDays, setMapDays] = useState(3);
  const [customSanc, setCustomSanc] = useState("");
  
  const [data, setData] = useState<Partial<Avertissement>>({
    site: "SMI",
    nom: "",
    manquement: "EPI non portés",
    date: new Date().toISOString().slice(0, 10),
    sanction: "",
    planAction: {
      description: "",
      responsable: "",
      delai: "",
      statut: "A FAIRE",
    },
  });

  const siteWorkers = workers.filter((w) => w.site === data.site);
  const history = db
    .getAvertissements()
    .filter(
      (a) => a.nom.toLowerCase() === data.nom?.toLowerCase() && data.nom !== "",
    );

  const handleSave = () => {
    let finalSanction = "";
    if (sanctionType === "verbal") {
      finalSanction = "Rappel à l'ordre verbal";
    } else if (sanctionType === "écrit") {
      finalSanction = "Avertissement écrit";
    } else if (sanctionType === "mise à pied") {
      finalSanction = `Mise à pied (${mapDays} jours)`;
    } else {
      finalSanction = customSanc || "Autre Sanction";
    }

    if (!data.nom || !finalSanction) {
      alert("Veuillez sélectionner un salarié et spécifier une sanction.");
      return;
    }

    const id = crypto.randomUUID();
    db.addAvertissement({
      id,
      nom: data.nom!,
      site: data.site as Site,
      manquement: data.manquement!,
      date: data.date!,
      sanction: finalSanction,
      planAction: data.planAction?.description
        ? {
            ...(data.planAction as any),
            id: crypto.randomUUID(),
            originId: id,
            originType: "AVERTISSEMENT",
            site: data.site as Site,
          }
        : null,
      synced: false,
    });
    onSuccess();
  };

  return (
    <div className="p-4 space-y-6 bg-white rounded-t-[2.5rem] shadow-2xl">
      <div className="bg-orange-50 border border-orange-100 p-6 rounded-[2rem] flex items-center gap-4">
        <div className="bg-orange-500 p-3 rounded-2xl shadow-lg shrink-0">
          <AlertTriangle className="text-white w-6 h-6" />
        </div>
        <p className="text-[10px] text-orange-900 font-bold leading-tight uppercase tracking-tight">
          Respectez la procédure HSE : l'entretien préalable est obligatoire
          avant sanction.
        </p>
      </div>

      <div className="space-y-6">
        <div className="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100 space-y-5">
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Site d'Exploitation
            </label>
            <select
              className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-gray-700 shadow-sm"
              value={data.site}
              onChange={(e) =>
                setData({ ...data, site: e.target.value as Site, nom: "" })
              }
            >
              {SITES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Salarié concerné
            </label>
            <select
              className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-gray-700 shadow-sm"
              value={data.nom}
              onChange={(e) => setData({ ...data, nom: e.target.value })}
            >
              <option value="">-- Sélectionner --</option>
              {siteWorkers.map((w) => (
                <option key={w.id} value={`${w.prenom} ${w.nom}`}>
                  {w.prenom} {w.nom} ({w.poste})
                </option>
              ))}
            </select>
          </div>
        </div>

        {history.length > 0 && (
          <div className="p-6 bg-red-50 border border-red-100 rounded-[2rem] space-y-3">
            <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em] flex items-center gap-2">
              <Clock className="w-4 h-4" /> Récidive ({history.length}{" "}
              antécédents détectés)
            </p>
            {history.map((h, i) => (
              <div
                key={i}
                className="text-[11px] flex justify-between border-b border-red-200/50 py-2 text-red-900 font-medium"
              >
                <span>{h.date}</span>
                <span className="font-black uppercase">{h.manquement} ({h.sanction})</span>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-5">
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Nature du Manquement constaté
            </label>
            <select
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 font-bold"
              value={data.manquement}
              onChange={(e) => setData({ ...data, manquement: e.target.value })}
            >
              <option>EPI non portés</option>
              <option>Comportement dangereux</option>
              <option>Zone interdite</option>
              <option>Utilisation mobile au volant</option>
              <option>Manquement au plan de tir</option>
              <option>Consommation interdite</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Structure & Niveau de Sanction
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setSanctionType("verbal")}
                className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  sanctionType === "verbal"
                    ? "bg-amber-50 border-amber-500 text-amber-900 shadow-sm"
                    : "bg-gray-50/50 border-gray-100 text-gray-600 hover:bg-gray-100"
                }`}
              >
                <span className="text-xs font-black">1. VERBAL</span>
                <span className="text-[9px] font-semibold text-gray-400 mt-1">Rappel oral immédiat</span>
              </button>
              
              <button
                type="button"
                onClick={() => setSanctionType("écrit")}
                className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  sanctionType === "écrit"
                    ? "bg-amber-50 border-amber-650 text-amber-950 shadow-sm"
                    : "bg-gray-50/50 border-gray-100 text-gray-600 hover:bg-gray-100"
                }`}
              >
                <span className="text-xs font-black">2. ÉCRIT</span>
                <span className="text-[9px] font-semibold text-gray-400 mt-1">Lettre d'avertissement</span>
              </button>

              <button
                type="button"
                onClick={() => setSanctionType("mise à pied")}
                className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  sanctionType === "mise à pied"
                    ? "bg-rose-50 border-rose-500 text-rose-950 shadow-sm"
                    : "bg-gray-50/50 border-gray-100 text-gray-600 hover:bg-gray-100"
                }`}
              >
                <span className="text-xs font-black">3. MISE À PIED</span>
                <span className="text-[9px] font-semibold text-gray-400 mt-1">Suspension temporaire</span>
              </button>

              <button
                type="button"
                onClick={() => setSanctionType("autre")}
                className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  sanctionType === "autre"
                    ? "bg-slate-100 border-slate-500 text-slate-950 shadow-sm"
                    : "bg-gray-50/50 border-gray-100 text-gray-600 hover:bg-gray-100"
                }`}
              >
                <span className="text-xs font-black">4. AUTRE</span>
                <span className="text-[9px] font-semibold text-gray-400 mt-1">Mesure alternative</span>
              </button>
            </div>
          </div>

          {sanctionType === "mise à pied" && (
            <div className="p-5 bg-rose-500/5 border border-rose-100 rounded-[2rem] space-y-3">
              <label className="block text-[10px] font-black text-rose-700 uppercase">
                Durée de la mise à pied disciplinaire (Jours de suspension)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="1"
                  max="8"
                  value={mapDays}
                  onChange={(e) => setMapDays(parseInt(e.target.value))}
                  className="w-full accent-rose-600 h-1"
                />
                <span className="text-xs font-black text-rose-950 shrink-0 bg-white px-3 py-1.5 rounded-xl border border-rose-200">
                  {mapDays} {mapDays > 1 ? "jours" : "jour"}
                </span>
              </div>
              <p className="text-[9px] font-bold text-rose-650 italic leading-snug">
                * Note administrative : Conformément à la législation du secteur minier et d'Hydromine HSE, la suspension ne peut excéder 8 jours.
              </p>
            </div>
          )}

          {sanctionType === "autre" && (
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase ml-1 font-bold">
                Spécifier la sanction alternative / Mesure prise
              </label>
              <input
                type="text"
                placeholder="Ex: Blâme, avertissement formel, formation renforcée..."
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 font-bold text-slate-800"
                value={customSanc}
                onChange={(e) => setCustomSanc(e.target.value)}
              />
            </div>
          )}
        </div>

        <div className="bg-gray-900 p-6 rounded-[2.5rem] space-y-4 shadow-xl">
          <p className="text-[10px] font-black text-[#E82127] uppercase tracking-[0.2em] flex items-center gap-2">
            <Shield className="w-3.5 h-3.5" /> Mesure de remédiation (Action)
          </p>
          <textarea
            placeholder="Action de sensibilisation spécifique ou formation..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 h-24 text-sm font-medium text-white placeholder:text-gray-600"
            value={data.planAction?.description}
            onChange={(e) =>
              setData({
                ...data,
                planAction: {
                  ...(data.planAction || {
                    description: "",
                    responsable: "",
                    delai: "",
                    statut: "A FAIRE",
                  }),
                  description: e.target.value,
                },
              })
            }
          />
        </div>

        <button
          onClick={handleSave}
          disabled={!data.nom}
          className="w-full py-6 bg-orange-600 text-white font-black rounded-3xl shadow-xl shadow-orange-600/30 active:scale-95 transition-all mt-4 uppercase tracking-widest text-xs disabled:opacity-50"
        >
          CONFIRMER LA SANCTION DISCIPLINAIRE
        </button>
      </div>
    </div>
  );
}

function ScoreSecuriteModule() {
  const currentUser = db.getCurrentUser();
  const isUserAdmin = !!(currentUser && (currentUser.role === "ADMIN_HSE" || (currentUser as any).actualRole === "SUPER_ADMIN" || (currentUser as any).actualRole === "ADMIN"));
  const defaultSite = isUserAdmin ? "TOUS" : (currentUser?.site || "SMI");
  const [filterSite, setFilterSite] = useState<Site | "TOUS">(defaultSite);
  const [activeSubTab, setActiveSubTab] = useState<"leaderboard" | "chefs" | "feed">("leaderboard");
  const [workers, setWorkers] = useState<Travailleur[]>([]);
  const [audits, setAudits] = useState<Audit[]>([]);
  const [exportCopied, setExportCopied] = useState(false);

  useEffect(() => {
    setWorkers(db.getTravailleurs() || []);
    setAudits(db.getAudits() || []);
  }, []);

  const refreshData = () => {
    setWorkers(db.getTravailleurs() || []);
    setAudits(db.getAudits() || []);
  };

  const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

  // Zero-accident challenge stats
  const siteWorkers = filterSite === "TOUS" ? workers : workers.filter(w => w.site === filterSite);
  
  // Sort by points desc to find "L'homme de sécurité"
  const leaderboard = [...siteWorkers].sort((a, b) => (b.points || 0) - (a.points || 0));
  const champion = leaderboard[0];

  // Helper to identify "Chefs" / Supervisors supporting performance & safety
  const isChef = (w: Travailleur) => {
    const p = (w.poste || "").toLowerCase();
    return p.includes("chef") || 
           p.includes("superviseur") || 
           p.includes("porion") || 
           p.includes("responsable") || 
           p.includes("ingénieur") || 
           p.includes("foreman") || 
           p.includes("boutefeu") ||
           p.includes("directeur");
  };

  const chefWorkers = siteWorkers.filter(isChef);
  const topChefs = [...chefWorkers].sort((a, b) => (b.points || 0) - (a.points || 0));

  // Count visits by auditeurs to find "Animateur HSE actif"
  const auditeurVisitsCount = audits.reduce((acc, au) => {
    const aud = au.auditeur || "Inconnu";
    acc[aud] = (acc[aud] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const bestAnimator = Object.entries(auditeurVisitsCount)
    .sort((a, b) => (b[1] as number) - (a[1] as number))[0];

  // Global pointed behaviors feed
  const pointsFeed = workers.flatMap(w => 
    (w.pointsExplanations || []).map(exp => ({
      ...exp,
      workerName: `${w.prenom} ${w.nom}`,
      workerMatricule: w.matricule,
      workerId: w.id,
      site: w.site,
      secteur: w.secteur,
      poste: w.poste
    }))
  ).sort((a, b) => {
    const timeA = a.date ? new Date(a.date).getTime() : 0;
    const timeB = b.date ? new Date(b.date).getTime() : 0;
    return timeB - timeA;
  });

  const filteredFeed = filterSite === "TOUS" 
    ? pointsFeed 
    : pointsFeed.filter(item => item.site === filterSite);

  // Generate clean export payload
  const handleExportDataJson = () => {
    const exportData = workers.map(w => ({
      matricule: w.matricule,
      nom: w.nom,
      prenom: w.prenom,
      poste: w.poste,
      site: w.site,
      secteur: w.secteur,
      scoreSecuriteCumule: w.points || 0,
      observations: (w.pointsExplanations || []).map(exp => ({
        date: exp.date,
        rating: exp.rating,
        pointsImpact: exp.point,
        motif: exp.explanation,
        auditeur: exp.auditeur
      }))
    }));

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(exportData, null, 2)
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `excellence_scores_securite_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCopyClipboard = () => {
    const exportData = workers.map(w => ({
      matricule: w.matricule,
      nom: w.nom,
      prenom: w.prenom,
      poste: w.poste,
      site: w.site,
      score: w.points || 0
    }));
    navigator.clipboard.writeText(JSON.stringify(exportData, null, 2));
    setExportCopied(true);
    setTimeout(() => setExportCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16 px-4">
      {/* Pristine White Header - "arrière plan blanche" */}
      <div className="bg-white rounded-[2.5rem] p-8 text-slate-800 relative overflow-hidden shadow-sm border border-slate-100 space-y-6">
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="bg-rose-50 text-[#E82127] text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-rose-100">
              CONTRÔLE INTERNE HSE
            </span>
            <span className="bg-slate-50 text-slate-700 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-slate-200">
              ALIGNEMENT PERFORMANCE & SÉCURITÉ
            </span>
          </div>
          <div>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 uppercase">
              SUIVI HISTORIQUE & SCORES SÉCURITÉ
            </h2>
            <p className="text-xs text-slate-500 font-medium leading-relaxed mt-2">
              Le système de pointage opérationnel d'évaluation d'esprit de sécurité terrain d'
              <strong className="text-[#E82127]">Excellence</strong> associe intrinsèquement la <strong>productivité utile</strong> à la 
              <strong> préservation de la vie</strong>. Chaque interaction et audit donne lieu à une mise à jour directe du score individuel et collectif. Référentiel à exporter vers la plateforme de production en temps réel.
            </p>
          </div>
          
          {/* RTL Arabic rule inclusion */}
          <div className="bg-slate-50/50 p-4 rounded-3xl border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-3" dir="rtl">
            <div className="text-right">
              <span className="text-[10px] text-[#E82127] font-extrabold uppercase bg-rose-50 px-2 py-0.5 rounded ml-2">ثقافة السلامة والإنتاج - EXCELLENCE</span>
              <p className="text-xs text-slate-600 font-bold mt-1.5 leading-relaxed">
                رُوح السَّلامَة في <span className="text-[#E82127] font-black">EXCELLENCE</span> (R-ROU7 D S-SEKURITÉ) تضمن عدم فصل الأداء والإنتاجية عن الحفاظ على الأرواح ومقاومة تساقط الأحجار في المناجم.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Official Penalty & Warning system visual layout */}
      <div className="bg-white p-6 rounded-[2rem] border border-slate-150/80 shadow-sm space-y-4">
        <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
          <Scale className="w-4 h-4 text-[#E82127]" />
          BARÈME DE POINTAGE TECHNIQUE (HSE & PRODUCTION)
        </h3>
        <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
          Les animateurs de sécurité de la société d'exploitation minière <span className="text-[#E82127] font-black">Excellence</span> appliquent rigoureusement le système de notation suivant pour chaque collaborateur ou chef rencontré lors des visites terrain :
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex flex-col justify-between">
            <span className="text-[10px] font-black text-emerald-800 uppercase tracking-wider">FÉLICITATIONS</span>
            <div className="mt-2">
              <span className="text-lg font-black text-emerald-700 block font-mono">+1 Point</span>
              <span className="text-[9px] text-slate-500 font-bold">Comportement exceptionnel</span>
            </div>
          </div>
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col justify-between">
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-wider">MOYEN</span>
            <div className="mt-2">
              <span className="text-lg font-black text-slate-700 block font-mono">0 Point</span>
              <span className="text-[9px] text-slate-500 font-bold">Conformité standard attendue</span>
            </div>
          </div>
          <div className="p-3.5 bg-amber-50/50 rounded-2xl border border-amber-100 flex flex-col justify-between">
            <span className="text-[10px] font-black text-amber-800 uppercase tracking-wider">AVERTISSEMENT VERBAL</span>
            <div className="mt-2">
              <span className="text-lg font-black text-amber-700 block font-mono">-1 Point</span>
              <span className="text-[9px] text-slate-500 font-bold">Incursion mineure / Oubli</span>
            </div>
          </div>
          <div className="p-3.5 bg-rose-50/50 rounded-2xl border border-rose-100 flex flex-col justify-between">
            <span className="text-[10px] font-black text-rose-800 uppercase tracking-wider">AVERTISSEMENT ÉCRIT</span>
            <div className="mt-2">
              <span className="text-lg font-black text-rose-700 block font-mono">-2 Points</span>
              <span className="text-[9px] text-slate-500 font-bold">Écart majeur / Non-respect</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Roles / Badges of Honor */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Worker: L'homme de sécurité */}
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="p-4 bg-amber-50 rounded-2xl text-amber-600">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-black text-amber-700 uppercase tracking-widest font-mono">L'homme de Sécurité du Mois</p>
            {champion ? (
              <>
                <p className="text-base font-black text-slate-800 uppercase truncate mt-0.5">
                  {champion.prenom} {champion.nom}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black px-2 py-0.5 rounded-full">
                    {champion.points || 0} Points Cumulés
                  </span>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase truncate">
                    {champion.site} • {champion.secteur || "Souterrain"} 
                  </span>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500 font-bold italic mt-0.5">Aucun mineur enregistré</p>
            )}
          </div>
        </div>

        {/* Top Active HSE Animator */}
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="p-4 bg-rose-50 rounded-2xl text-[#E82127]">
            <Award className="w-8 h-8" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-black text-rose-700 uppercase tracking-widest font-mono">Animateur HSE le plus Actif</p>
            {bestAnimator ? (
              <>
                <p className="text-base font-black text-slate-800 uppercase truncate mt-0.5">
                  {bestAnimator[0]}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-[#E82127]/10 text-[#E82127] text-[10px] font-black px-2 py-0.5 rounded-full">
                    {bestAnimator[1]} Audits Terrain
                  </span>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase">
                    Vigilance Active
                  </span>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500 font-bold italic mt-0.5">Aucun audit enregistré</p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs navigation and Site Filters */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 flex-wrap gap-4 mt-2">
        <div className="flex gap-2.5 bg-white p-2 rounded-2xl border-2 border-slate-200/90 shadow-md shadow-slate-100/50">
          <button
            onClick={() => setActiveSubTab("leaderboard")}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase transition-all tracking-wider flex items-center gap-2 relative ${
              activeSubTab === "leaderboard"
                ? "bg-gold-excellence-active text-white shadow-xl shadow-mines/30 scale-[1.02] border border-amber-400/60 shimmer-sweep-gold"
                : "bg-white text-slate-700 hover:text-mines hover:bg-amber-50/40 border border-transparent hover:border-amber-200/50"
            }`}
          >
            <Award className={`w-4 h-4 ${activeSubTab === "leaderboard" ? "text-amber-300 animate-pulse" : "text-mines"}`} />
            <span className={activeSubTab === "leaderboard" ? "text-gold-shine-active block font-extrabold" : "block font-extrabold"}>
              Tableau d'Honneur (Mineurs)
            </span>
          </button>
          <button
            onClick={() => setActiveSubTab("chefs")}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase transition-all tracking-wider flex items-center gap-2 relative ${
              activeSubTab === "chefs"
                ? "bg-gold-excellence-active text-white shadow-xl shadow-mines/30 scale-[1.02] border border-amber-400/60 shimmer-sweep-gold"
                : "bg-white text-slate-700 hover:text-mines hover:bg-amber-50/40 border border-transparent hover:border-amber-200/50"
            }`}
          >
            <Users className={`w-4 h-4 ${activeSubTab === "chefs" ? "text-amber-300 animate-pulse" : "text-mines"}`} />
            <span className={activeSubTab === "chefs" ? "text-gold-shine-active block font-extrabold" : "block font-extrabold"}>
              Top Contributions Chefs ({topChefs.length})
            </span>
          </button>
          <button
            onClick={() => setActiveSubTab("feed")}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase transition-all tracking-wider flex items-center gap-2 relative ${
              activeSubTab === "feed"
                ? "bg-gold-excellence-active text-white shadow-xl shadow-mines/30 scale-[1.02] border border-amber-400/60 shimmer-sweep-gold"
                : "bg-white text-slate-700 hover:text-mines hover:bg-amber-50/40 border border-transparent hover:border-amber-200/50"
            }`}
          >
            <History className={`w-4 h-4 ${activeSubTab === "feed" ? "text-amber-300 animate-pulse" : "text-mines"}`} />
            <span className={activeSubTab === "feed" ? "text-gold-shine-active block font-extrabold" : "block font-extrabold"}>
              Archive & Export Production ({filteredFeed.length})
            </span>
          </button>
        </div>

        {/* Site filters */}
        {isUserAdmin && (
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setFilterSite("TOUS")}
              className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${
                filterSite === "TOUS" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 font-bold"
              }`}
            >
              Tous
            </button>
            {SITES.map((s) => (
              <button
                key={s}
                onClick={() => setFilterSite(s)}
                className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${
                  filterSite === s ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 font-bold"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content display with Animation */}
      <AnimatePresence mode="wait">
        {activeSubTab === "leaderboard" && (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-4"
          >
            <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm">
              <div className="divide-y divide-slate-100">
                {leaderboard.length > 0 ? (
                  leaderboard.map((w, idx) => {
                    const sortedHistory = [...(w.pointsExplanations || [])].sort(
                      (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
                    );
                    return (
                      <div key={w.id} className="p-5 hover:bg-slate-50/50 transition-all space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3.5 min-w-0">
                            {/* Rank Badge */}
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${
                              idx === 0
                                ? "bg-yellow-100 text-yellow-700 shadow-sm"
                                : idx === 1
                                ? "bg-slate-200 text-slate-800"
                                : idx === 2
                                ? "bg-amber-100 text-amber-900"
                                : "bg-slate-100 text-slate-500"
                            }`}>
                              #{idx + 1}
                            </div>
                            <div className="min-w-0">
                              <p className="font-extrabold text-slate-800 text-sm truncate uppercase">
                                {w.prenom} {w.nom}
                              </p>
                              <p className="text-[10px] text-slate-450 uppercase font-black tracking-wider flex items-center gap-2">
                                <span className="bg-rose-50 text-[#E82127] border border-rose-100 px-1 py-0.2 rounded font-mono text-[8px] font-black">{w.poste}</span>
                                <span>{w.site} ({w.secteur || "Souterrain"})</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[9px] bg-slate-100/80 px-2 py-0.5 rounded font-black text-slate-500">
                              {w.matricule}
                            </span>
                            
                            {/* Score Points */}
                            <span className={`text-[11px] font-black min-w-[55px] text-center py-1 px-3 rounded-full border ${
                              (w.points || 0) > 5
                                ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                : (w.points || 0) < 5
                                ? "bg-rose-50 text-rose-750 border-rose-100"
                                : "bg-gray-50 text-slate-500 border-slate-150"
                            }`}>
                              {w.points || 0} pts
                            </span>
                          </div>
                        </div>

                        {/* Recent History elements */}
                        {sortedHistory.length > 0 && (
                          <div className="bg-slate-50/50 p-3 rounded-2xl border border-slate-100 space-y-2">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
                              HISTORIQUE DES OBSERVATIONS REGISTRE :
                            </p>
                            <div className="divide-y divide-slate-100/60 max-h-36 overflow-y-auto pr-1">
                              {sortedHistory.map((h, hIdx) => (
                                <div key={hIdx} className="py-2 text-[11px] flex justify-between items-start gap-3">
                                  <div className="space-y-0.5">
                                    <span className="text-slate-700 font-bold">"{h.explanation}"</span>
                                    <span className="text-[9px] text-slate-400 font-semibold block">
                                      Auditeur: {h.auditeur || "Animateur"} • {new Date(h.date).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase shrink-0 ${
                                    h.point > 0
                                      ? "bg-emerald-100 text-emerald-800"
                                      : h.point < 0
                                      ? "bg-rose-100 text-rose-850"
                                      : "bg-gray-200 text-slate-700"
                                  }`}>
                                    {h.rating} ({h.point > 0 ? `+${h.point}` : h.point})
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="p-12 text-center text-slate-450 font-bold italic">
                    Aucun personnel qualifié d'esprit sécurité trouvé.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {activeSubTab === "chefs" && (
          <motion.div
            key="chefs"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-4"
          >
            {/* Explanatory introduction card */}
            <div className="p-5 bg-rose-50 bg-opacity-30 border border-rose-100/50 rounded-3xl space-y-2">
              <h4 className="text-xs font-black text-[#E82127] uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4" />
                ENGAGEMENT CONTRACTUEL DES CHEFS DE CHANTIER / PORIONS
              </h4>
              <p className="text-[11px] text-slate-600 leading-relaxed leading-relaxed font-sans">
                À chaque inspection et visite terrain menée par l'animateur HSE, un score est obligatoirement attribué aux superviseurs et parrains du chantier rencontrés en plus des opérateurs. Ils sont le garant final de la performance globale et de la conformité au protocole "Zéro Risque".
              </p>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm">
              <div className="divide-y divide-slate-100">
                {topChefs.length > 0 ? (
                  topChefs.map((w, idx) => {
                    const sortedHistory = [...(w.pointsExplanations || [])].sort(
                      (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
                    );
                    return (
                      <div key={w.id} className="p-5 hover:bg-slate-50/50 transition-all space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs">
                              ⭐
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-extrabold text-slate-800 text-sm truncate uppercase">
                                  {w.prenom} {w.nom}
                                </p>
                                <span className="bg-[#E82127] text-white text-[8px] font-black px-1.5 py-0.2 rounded uppercase">
                                  CHEF
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-450 uppercase font-black tracking-wider mt-0.5">
                                {w.poste} • {w.site} ({w.secteur || "Souterrain"})
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[9px] bg-slate-100/80 px-2 py-0.5 rounded font-black text-slate-500">
                              {w.matricule}
                            </span>
                            
                            <span className={`text-[11px] font-black min-w-[55px] text-center py-1 px-3 rounded-full border ${
                              (w.points || 0) > 5
                                ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                : (w.points || 0) < 5
                                ? "bg-rose-50 text-rose-750 border-rose-100"
                                : "bg-gray-50 text-slate-500 border-slate-150"
                            }`}>
                              {w.points || 0} pts
                            </span>
                          </div>
                        </div>

                        {/* Recent History */}
                        {sortedHistory.length > 0 && (
                          <div className="bg-slate-50/50 p-3 rounded-2xl border border-slate-100 space-y-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
                              DÉTAILS DES POINTAGES DE SUPERVISION :
                            </p>
                            <div className="divide-y divide-slate-100/60 max-h-36 overflow-y-auto pr-1">
                              {sortedHistory.map((h, hIdx) => (
                                <div key={hIdx} className="py-2 text-[11px] flex justify-between items-start gap-3">
                                  <div className="space-y-0.5">
                                    <span className="text-slate-700 font-bold">"{h.explanation}"</span>
                                    <span className="text-[9px] text-slate-400 font-semibold block">
                                      Inspecteur: {h.auditeur || "Animateur"} • {new Date(h.date).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase shrink-0 ${
                                    h.point > 0
                                      ? "bg-emerald-100 text-emerald-800"
                                      : h.point < 0
                                      ? "bg-rose-100 text-rose-850"
                                      : "bg-gray-200 text-slate-700"
                                  }`}>
                                    {h.rating} ({h.point > 0 ? `+${h.point}` : h.point})
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="p-12 text-center text-slate-450 font-bold italic">
                    Aucun superviseur enregistré pour ce site ou secteur.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {activeSubTab === "feed" && (
          <motion.div
            key="feed"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-4"
          >
            {/* Future Production Integration Panel */}
            <div className="bg-slate-900 rounded-[2rem] p-6 text-white space-y-4 shadow-xl border border-slate-800">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest font-mono">
                    COMPATIBILITÉ EXPORT DE PRODUCTION (BI)
                  </span>
                  <h4 className="text-lg font-black uppercase text-white tracking-tight font-tech">
                    EXPORTER LES SCORES DE SÉCURITÉ CONJOINTS
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Utilisez les formulaires d'extraction ci-dessous pour injecter directement le registre de pointage <strong className="text-[#E82127]">Excellence (EXCELLENCE)</strong> dans votre module ERP ou outil d'analyse de performance globale.
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={handleCopyClipboard}
                    className="bg-slate-800 hover:bg-slate-700 text-white font-mono font-bold text-[10px] px-3.5 py-2.5 rounded-xl border border-slate-700 uppercase transition-all flex items-center gap-2"
                  >
                    {exportCopied ? "Données Copiées ✔" : "Copier le JSON"}
                  </button>
                  <button
                    onClick={handleExportDataJson}
                    className="bg-[#E82127] hover:bg-red-600 text-white font-mono font-black text-[10px] px-3.5 py-2.5 rounded-xl uppercase transition-all flex items-center gap-2"
                  >
                    Télécharger l'Export
                  </button>
                </div>
              </div>
            </div>

            {/* Historical list & detailed observations archive */}
            <div className="space-y-3">
              {filteredFeed.length > 0 ? (
                filteredFeed.map((feedItem, fIdx) => (
                  <div key={fIdx} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-4 hover:shadow-md transition-all">
                    <div className={`p-3 rounded-2xl ${
                      feedItem.point > 0
                        ? "bg-emerald-50 text-emerald-600 animate-none"
                        : feedItem.point < 0
                        ? "bg-rose-50 text-rose-600 animate-none"
                        : "bg-slate-100 text-slate-600 animate-none"
                    }`}>
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-50 pb-2">
                        <div>
                          <p className="font-extrabold text-slate-850 text-sm uppercase leading-tight">
                            {feedItem.workerName}
                          </p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">
                            HSE {feedItem.site} • {feedItem.poste} • Matricule: {feedItem.workerMatricule}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className={`text-[9px] font-black px-2.5 py-1 rounded-full uppercase ${
                            feedItem.point > 0
                              ? "bg-emerald-100 text-emerald-800"
                              : feedItem.point < 0
                              ? "bg-rose-100 text-rose-800"
                              : "bg-gray-100 text-zinc-700"
                          }`}>
                            {feedItem.rating} ({feedItem.point > 0 ? `+${feedItem.point}` : feedItem.point})
                          </span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                          EXPLICATION & CIRCONSTANCE HSE :
                        </p>
                        <p className="text-xs text-slate-700 font-bold bg-slate-50 p-3 rounded-xl border border-slate-100 mt-1.5 italic font-sans">
                          "{feedItem.explanation}"
                        </p>
                      </div>

                      <div className="flex justify-between items-center text-[10px] text-slate-400 pr-1 pt-1 font-bold">
                        <span>Inspecteur Auditeur: <strong className="text-slate-600">{feedItem.auditeur}</strong></span>
                        <span>Enregistré le: {feedItem.date ? new Date(feedItem.date).toLocaleDateString() : 'N/D'}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white text-center p-12 rounded-3xl border border-slate-100 text-slate-400 font-bold italic">
                  Aucun pointage n'a été enregistré pour le moment. Remplissez un audit terrain pour commencer !
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- MODULE 5: EFFECTIF (WORKFORCE) ---
function WorkforceModule({ initialSearch = "", onClearSearch }: { initialSearch?: string; onClearSearch?: () => void }) {
  const currentUser = db.getCurrentUser();
  const isUserAdmin = !!(currentUser && (currentUser.role === "ADMIN_HSE" || (currentUser as any).actualRole === "SUPER_ADMIN" || (currentUser as any).actualRole === "ADMIN"));
  const defaultSite = isUserAdmin ? "SMI" : (currentUser?.site && currentUser.site !== "TOUS" ? currentUser.site : "SMI");
  const [filterSite, setFilterSite] = useState<Site>(defaultSite as Site);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState(initialSearch);
  const [workers, setWorkers] = useState<Travailleur[]>(db.getTravailleurs());
  const [categories, setCategories] = useState<HierarchyCategory[]>(db.getHierarchyCategories());
  const [viewMode, setViewMode] = useState<"TREE" | "LIST">("TREE");
  const [showDetailedTable, setShowDetailedTable] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  
  // Category modal states
  const [newCategoryModalOpen, setNewCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCategoryParentId, setAddingCategoryParentId] = useState<string | null>(null);
  const [editingCategory, setEditingCategory] = useState<HierarchyCategory | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<HierarchyCategory | null>(null);
  
  // Worker movement state
  const [workerToMove, setWorkerToMove] = useState<Travailleur | null>(null);
  
  // Modals / Selection states
  const [editingWorker, setEditingWorker] = useState<Travailleur | null>(null);
  const [confirmDeleteWorker, setConfirmDeleteWorker] = useState<Travailleur | null>(null);
  const [selectedWorkerDossier, setSelectedWorkerDossier] = useState<Travailleur | null>(null);
  const [dossierTab, setDossierTab] = useState<"points" | "disciplinaire" | "habilitations">("points");
  
  // Directly award/deduct points inside dossier
  const [pointsAdjust, setPointsAdjust] = useState<number>(1);
  const [pointsExplanation, setPointsExplanation] = useState<string>("");

  const [newWorker, setNewWorker] = useState<Partial<Travailleur>>({
    nom: "",
    prenom: "",
    poste: "",
    matricule: "",
    secteur: "",
    actif: true,
    categoryId: "",
  });

  const refresh = () => {
    setWorkers(db.getTravailleurs());
    setCategories(db.getHierarchyCategories());
  };

  // Setup real-time listeners & sync
  useEffect(() => {
    db.onChange(refresh);
  }, []);

  useEffect(() => {
    if (initialSearch) {
      setSearch(initialSearch);
      const foundWorker = workers.find(
        (w) => `${w.prenom} ${w.nom}`.toLowerCase() === initialSearch.toLowerCase()
      );
      if (foundWorker) {
        setFilterSite(foundWorker.site);
      }
    }
  }, [initialSearch, workers]);

  const filteredWorkers = workers
    .filter((w) => w.site === filterSite)
    .filter((w) =>
      (w.prenom + " " + w.nom).toLowerCase().includes(search.toLowerCase()),
    );

  const handleAdd = async () => {
    if (!newWorker.nom || !newWorker.prenom || !newWorker.poste) {
      alert("Veuillez remplir les informations obligatoires.");
      return;
    }
    const defaultSecteur = db.getSiteConfig(filterSite).secteurs[0] || "Souterrain";
    const worker: Travailleur = {
      id: crypto.randomUUID(),
      nom: (newWorker.nom || "").toUpperCase().trim(),
      prenom:
        (newWorker.prenom || "").trim().charAt(0).toUpperCase() +
        (newWorker.prenom || "").trim().slice(1).toLowerCase(),
      poste: newWorker.poste.trim() || "Non spécifié",
      matricule: newWorker.matricule?.trim() || `HM-${Math.floor(100 + Math.random() * 900)}`,
      site: filterSite,
      secteur: newWorker.secteur || defaultSecteur,
      actif: true,
      points: 5, // Default start with 5 points
      pointsExplanations: [
        {
          date: new Date().toISOString(),
          point: 5,
          rating: "Initial",
          explanation: "Dotation initiale de points de sécurité d'intégration Excellence",
          auditeur: "Yahya Ouzrirou",
        }
      ],
      habilitations: [
        { type: "ÉLECTRIQUE", dateObtention: new Date().toISOString().slice(0, 10), dateExpiration: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10) }
      ],
      epis: [
        { type: "Casque & Lunettes", dotationDate: new Date().toISOString().slice(0, 10), etat: "BON" },
        { type: "Chaussures de sécurité", dotationDate: new Date().toISOString().slice(0, 10), etat: "BON" },
        { type: "Masque auto-sauveteur", dotationDate: new Date().toISOString().slice(0, 10), etat: "BON" },
      ],
      categoryId: newWorker.categoryId || undefined,
    };
    await db.addTravailleur(worker);
    refresh();
    setShowAdd(false);
    setNewWorker({
      nom: "",
      prenom: "",
      poste: "",
      matricule: "",
      secteur: "",
      actif: true,
      categoryId: "",
    });
    alert("🟢 Personnel enregistré avec succès dans l'effectif site Excellence !");
  };

  const handleUpdate = async () => {
    if (!editingWorker) return;
    if (!editingWorker.nom || !editingWorker.prenom || !editingWorker.poste) {
      alert("Erreur: Les champs Nom, Prénom et Poste sont obligatoires.");
      return;
    }
    
    // format and save
    const updatedWorker: Partial<Travailleur> = {
      nom: editingWorker.nom.toUpperCase().trim(),
      prenom: editingWorker.prenom.trim().charAt(0).toUpperCase() + editingWorker.prenom.trim().slice(1).toLowerCase(),
      poste: editingWorker.poste.trim(),
      matricule: editingWorker.matricule?.trim() || "",
      secteur: editingWorker.secteur || "Souterrain",
      actif: editingWorker.actif,
      categoryId: editingWorker.categoryId || undefined,
    };

    await db.updateTravailleur(editingWorker.id, updatedWorker);
    refresh();
    
    // Update the selected worker dossier reference if open to reflect modified fields
    if (selectedWorkerDossier && selectedWorkerDossier.id === editingWorker.id) {
      setSelectedWorkerDossier({ ...selectedWorkerDossier, ...updatedWorker });
    }
    
    setEditingWorker(null);
    alert("🟢 Dossier RH mis à jour avec succès !");
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      alert("Veuillez saisir un nom pour la fonction / catégorie.");
      return;
    }
    
    if (editingCategory) {
      await db.updateHierarchyCategory(editingCategory.id, { name: newCategoryName.trim() });
      alert("🟢 Nom de la fonction mis à jour !");
    } else {
      const newCat: HierarchyCategory = {
        id: "cat_" + crypto.randomUUID(),
        name: newCategoryName.trim(),
        parentId: addingCategoryParentId || null,
        site: filterSite,
      };
      await db.addHierarchyCategory(newCat);
      alert("🟢 Nouvelle fonction ajoutée !");
    }
    
    setNewCategoryName("");
    setAddingCategoryParentId(null);
    setEditingCategory(null);
    setNewCategoryModalOpen(false);
    refresh();
  };

  const handleMoveWorker = async (workerId: string, destCategoryId: string | null) => {
    const destCategory = categories.find(c => c.id === destCategoryId);
    const updates: Partial<Travailleur> = {
      categoryId: destCategoryId || undefined,
    };
    if (destCategory) {
      updates.poste = destCategory.name;
    }
    await db.updateTravailleur(workerId, updates);
    refresh();
    setWorkerToMove(null);
    alert("🟢 Personnel réaffecté avec succès !");
  };

  const handleDeleteCategory = async () => {
    if (!categoryToDelete) return;
    
    // Remap children parentId to this category's parentId
    const siteCategories = categories.filter(c => c.site === filterSite);
    const children = siteCategories.filter(c => c.parentId === categoryToDelete.id);
    for (const child of children) {
      await db.updateHierarchyCategory(child.id, { parentId: categoryToDelete.parentId });
    }
    
    // Remap workers
    const attachedWorkers = workers.filter(w => w.site === filterSite && (w.categoryId === categoryToDelete.id || getWorkerCategory(w) === categoryToDelete.id));
    for (const worker of attachedWorkers) {
      await db.updateTravailleur(worker.id, { categoryId: categoryToDelete.parentId || undefined });
    }
    
    await db.removeHierarchyCategory(categoryToDelete.id);
    setCategoryToDelete(null);
    refresh();
    alert("🟢 Fonction supprimée. Les branches dépendantes et membres ont été rattachés.");
  };

  const executeDeleteWorker = async (w: Travailleur) => {
    await db.removeTravailleur(w.id);
    refresh();
    if (selectedWorkerDossier?.id === w.id) {
      setSelectedWorkerDossier(null);
    }
    setConfirmDeleteWorker(null);
  };

  const handleAdjustPoints = async () => {
    if (!selectedWorkerDossier) return;
    if (!pointsExplanation.trim()) {
      alert("Erreur: Veuillez spécifier un motif ou explication pour l'ajustement du score.");
      return;
    }

    const currentPoints = selectedWorkerDossier.points || 0;
    const newPoints = currentPoints + pointsAdjust;
    
    const newExplanation: PointageExplanation = {
      date: new Date().toISOString(),
      point: pointsAdjust,
      rating: pointsAdjust > 0 ? "Excellent" : pointsAdjust < 0 ? "Non-conforme" : "Neutre",
      explanation: pointsExplanation.trim(),
      auditeur: db.getCurrentUser().name || "Yahya Ouzrirou",
    };

    const exps = selectedWorkerDossier.pointsExplanations || [];
    const updatedExps = [...exps, newExplanation];

    await db.updateTravailleur(selectedWorkerDossier.id, {
      points: newPoints,
      pointsExplanations: updatedExps,
    });

    // update state references to re-render beautifully
    const updatedWorker = {
      ...selectedWorkerDossier,
      points: newPoints,
      pointsExplanations: updatedExps
    };
    setSelectedWorkerDossier(updatedWorker);
    
    // also update workers in local list to show instantly
    setWorkers(prev => prev.map(w => w.id === selectedWorkerDossier.id ? updatedWorker : w));
    
    setPointsExplanation("");
    alert(`🎯 Score de Sécurité mis à jour ! Nouveau solde: ${newPoints} points.`);
  };

  // Cross reference warnings registered for this worker name
  const getDisciplinaryWarningsForWorker = (worker: Travailleur) => {
    const queryName = `${worker.prenom} ${worker.nom}`.toLowerCase();
    const queryNomOnly = worker.nom.toLowerCase();
    return db.getAvertissements().filter(av => {
      const avName = av.nom.toLowerCase();
      return avName.includes(queryName) || avName.includes(queryNomOnly) || queryName.includes(avName);
    });
  };

  const siteCategories = categories.filter(c => c.site === filterSite);

  const getWorkerCategory = (w: Travailleur): string | null => {
    if (w.categoryId && siteCategories.some(c => c.id === w.categoryId)) {
      return w.categoryId;
    }
    const position = w.poste.toLowerCase().trim();
    if (position.includes("secrétaire") || position.includes("secretaire")) {
      const found = siteCategories.find(c => c.id.includes("sec_chantier") || c.name.toLowerCase().includes("secrétaire") || c.name.toLowerCase().includes("secretaire"));
      if (found) return found.id;
    }
    if (position.includes("directeur hse") || position.includes("responsable")) {
      const found = siteCategories.find(c => c.id.includes("resp_chantier") || c.name.toLowerCase().includes("responsable"));
      if (found) return found.id;
    }
    if (position.includes("magasinier")) {
      const found = siteCategories.find(c => c.id.includes("mag_chantier") || c.name.toLowerCase().includes("magasinier") || c.id.includes("magasiniers"));
      if (found) return found.id;
    }
    if (position.includes("boutefeu")) {
      const found = siteCategories.find(c => c.name.toLowerCase().includes("boutefeu") || c.id.includes("chefs") || c.name.toLowerCase().includes("chef") || c.id.includes("smi_chefs"));
      if (found) return found.id;
    }
    if (position.includes("mineur") && !position.includes("aide")) {
      const found = siteCategories.find(c => c.id.includes("mineurs") || c.name.toLowerCase().includes("mineurs") || c.name.toLowerCase().includes("mineur"));
      if (found) return found.id;
    }
    if (position.includes("aide mineur") || position.includes("aide-mineur")) {
      const found = siteCategories.find(c => c.id.includes("aides_mineurs") || c.name.toLowerCase().includes("aide mineur") || c.name.toLowerCase().includes("aide-mineur"));
      if (found) return found.id;
    }
    if (position.includes("mécanicien") || position.includes("mecanicien") || position.includes("jumbo")) {
      const found = siteCategories.find(c => c.id.includes("mecaniciens") || c.name.toLowerCase().includes("mécanicien") || c.name.toLowerCase().includes("mecanicien"));
      if (found) return found.id;
    }
    const matched = siteCategories.find(c => c.name.toLowerCase() === position || position.includes(c.name.toLowerCase()));
    if (matched) return matched.id;

    const ouvriersCat = siteCategories.find(c => c.id.includes("ouvriers") || c.name.toLowerCase().includes("ouvrier"));
    if (ouvriersCat) return ouvriersCat.id;

    return null;
  };

  const toggleCategory = (id: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [id]: prev[id] === false ? true : false,
    }));
  };

  // Render recursive hierarchy node
  const renderCategoryTree = (node: HierarchyCategory, depth: number = 0) => {
    const nodeWorkers = filteredWorkers.filter(w => getWorkerCategory(w) === node.id);
    const childNodes = siteCategories.filter(c => c.parentId === node.id);
    const isExpanded = expandedCategories[node.id] !== false;

    return (
      <div key={node.id} className="flex flex-col items-center">
        {/* Category Node Card with the clean Excellence styling */}
        <div className="bg-white border-2 border-slate-200/90 rounded-3xl p-5 w-72 shadow-xs hover:shadow-md hover:border-amber-500 transition-all duration-300 flex flex-col items-center relative group">
          {/* Excellence Subtle Highlight Accent */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-amber-500 rounded-b-full shadow-xs" />

          {/* Node Icon Avatar */}
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center text-base mb-3 shadow-2xs font-extrabold flex-shrink-0">
            {depth === 0 ? "👑" : depth === 1 ? "👔" : "👷"}
          </div>

          {/* Name & Badge */}
          <h4 className="font-black text-slate-900 text-xs uppercase tracking-wide text-center leading-tight">
            {node.name}
          </h4>
          <span className="text-[8px] bg-slate-50 text-slate-400 border border-slate-100 px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider mt-1.5 shadow-2xs">
            {depth === 0 ? "Direction Chantier" : `Niveau ${depth}`}
          </span>

          {/* Assigned Workers in the box */}
          {nodeWorkers.length > 0 ? (
            <div className="mt-4 w-full border-t border-slate-100 pt-3 space-y-2">
              {nodeWorkers.map(w => {
                const warningsCount = getDisciplinaryWarningsForWorker(w).length;
                const score = w.points || 0;
                let scoreColor = "text-slate-600 bg-slate-50 border-slate-150";
                if (score > 5) scoreColor = "text-emerald-700 bg-emerald-50 border-emerald-100";
                else if (score <= 2 && score >= 1) scoreColor = "text-amber-700 bg-amber-50 border-amber-100";
                else if (score < 1) scoreColor = "text-rose-700 bg-rose-50 border-rose-100 font-extrabold animate-pulse";

                return (
                  <div key={w.id} className="flex items-center justify-between p-2 bg-slate-50/60 border border-slate-100/70 rounded-xl hover:bg-slate-100/60 transition-all duration-200">
                    <div className="flex items-center gap-2 truncate pr-1">
                      <div className="w-6 h-6 bg-slate-900 text-hydro rounded-md flex items-center justify-center font-black text-[9px] uppercase flex-shrink-0">
                        {w.prenom[0]}{w.nom[0]}
                      </div>
                      <div className="truncate">
                        <p className="font-extrabold text-[10px] text-slate-800 uppercase leading-none truncate">
                          {w.prenom} {w.nom}
                        </p>
                        <p className="text-[7.5px] text-slate-400 font-bold uppercase mt-0.5 max-w-[120px] truncate">
                          M: {w.matricule}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span className={`text-[7px] font-black px-1.5 py-0.3 rounded border ${scoreColor}`}>
                        {score} CPS
                      </span>
                      {warningsCount > 0 && (
                        <span className="text-[7px] font-black bg-rose-100 text-rose-700 px-1 py-0.3 rounded-sm" title="Rappel à l'ordre">
                          ⚠️
                        </span>
                      )}
                      <button
                        onClick={() => {
                          setSelectedWorkerDossier(w);
                          setDossierTab("points");
                        }}
                        className="p-1 text-slate-400 hover:text-slate-900 bg-white border border-slate-200 rounded hover:bg-slate-50 shadow-2xs"
                        title="Consulter dossier complet"
                      >
                        <BookOpen className="w-3 h-3 text-hydro" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <span className="text-[8px] text-slate-400 mt-2.5 font-bold uppercase tracking-wider italic">Aucun agent affecté</span>
          )}

          {/* Action trigger for expanding child categories */}
          {childNodes.length > 0 && (
            <button
              onClick={() => toggleCategory(node.id)}
              className="absolute -bottom-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-900 w-6 h-6 rounded-full flex items-center justify-center shadow-xs transition-colors z-10"
              title={isExpanded ? "Replier la hiérarchie" : "Déployer la hiérarchie"}
            >
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>

        {/* Recursive Children Connections with arrow layouts */}
        {childNodes.length > 0 && isExpanded && (
          <div className="relative flex flex-col items-center mt-2.5 w-full">
            {/* Downward line from parents to horizontal connector */}
            <div className="w-0.5 h-8 bg-amber-500/80 relative">
              <div className="absolute top-[40%] left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-amber-500" />
            </div>

            {/* Horizontal bridge connecting siblings */}
            {childNodes.length > 1 && (
              <div className="absolute top-8 left-[15%] right-[15%] h-0.5 bg-slate-350" />
            )}

            {/* Children container */}
            <div className="flex flex-wrap items-start justify-center gap-x-10 gap-y-12 pt-8">
              {childNodes.map(child => (
                <div key={child.id} className="relative flex flex-col items-center">
                  {/* Vertical tick going down into child card */}
                  <div className="absolute -top-8 w-0.5 h-8 bg-slate-350 flex items-end justify-center">
                    <div className="w-2 h-2 border-b-2 border-r-2 border-amber-500/80 rotate-45 transform -translate-y-0.2" />
                  </div>
                  {renderCategoryTree(child, depth + 1)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      {/* Upper header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
            Gestion Effectifs
          </h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase mt-1.5 tracking-wider">
            Suivi RH, Score de Sécurité Individuel & Dossier 360° HSE
          </p>
        </div>
        <button
          onClick={() => {
            setNewWorker({
              nom: "",
              prenom: "",
              poste: "",
              matricule: "",
              secteur: "",
              actif: true,
              categoryId: "",
            });
            setShowAdd(true);
          }}
          className="w-14 h-14 bg-mines text-white rounded-3xl flex items-center justify-center shadow-xl active:scale-95 transition-all shadow-amber-600/25"
        >
          <Plus className="w-8 h-8" />
        </button>
      </div>

      {/* Visual toggle of view modes */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex bg-slate-200/50 p-1 rounded-2xl w-fit border border-slate-100 shadow-xs">
          <button
            onClick={() => setViewMode("TREE")}
            className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-2 transition-all ${viewMode === "TREE" ? "bg-slate-900 text-white shadow-sm" : "text-slate-400 hover:text-slate-750"}`}
          >
            <FolderTree className="w-4 h-4 text-hydro" />
            <span>Arbre Hiérarchique (Organigramme)</span>
          </button>
          <button
            onClick={() => setViewMode("LIST")}
            className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-2 transition-all ${viewMode === "LIST" ? "bg-slate-900 text-white shadow-sm" : "text-slate-400 hover:text-slate-750"}`}
          >
            <Users className="w-4 h-4 text-amber-500" />
            <span>Liste du personnel ({filteredWorkers.length})</span>
          </button>
        </div>

        {viewMode === "TREE" && (
          <button
            onClick={() => {
              setAddingCategoryParentId(null);
              setNewCategoryName("");
              setEditingCategory(null);
              setNewCategoryModalOpen(true);
            }}
            className="px-5 py-3 bg-white hover:bg-slate-50 border border-slate-100 rounded-2xl font-black text-[10px] uppercase tracking-wider flex items-center gap-2 shadow-sm text-slate-800 transition-all hover:border-hydro active:scale-95"
          >
            <PlusCircle className="w-4 h-4 text-hydro" />
            <span>+ Ajouter une fonction racine</span>
          </button>
        )}
      </div>

      {/* Primary search row */}
      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        {isUserAdmin && (
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {SITES.map((s) => (
              <button
                key={s}
                onClick={() => setFilterSite(s)}
                className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${filterSite === s ? "bg-slate-900 border-slate-900 text-white shadow-md" : "bg-white border-slate-100 text-slate-400"}`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input
            type="text"
            placeholder="Rechercher par prénom, nom, poste..."
            className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-24 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (e.target.value === "" && onClearSearch) {
                onClearSearch();
              }
            }}
          />
          {search && onClearSearch && (
            <button
              onClick={() => {
                setSearch("");
                onClearSearch();
              }}
              className="absolute right-5 top-1/2 -translate-y-1/2 font-black text-[9px] bg-rose-50 text-rose-600 px-3.5 py-2 rounded-xl uppercase tracking-wider hover:bg-rose-100 transition-all shadow-sm"
            >
              Effacer X
            </button>
          )}
        </div>
      </div>

      {/* Workers list container */}
      {viewMode === "TREE" ? (
        <div className="space-y-6">
          {/* Pristine white sheet organigramme d'exploitation with Excellence touch */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200/90 shadow-sm p-8 md:p-12 relative overflow-hidden">
            {/* Subtle high contrast slate title & stamp */}
            <div className="border-b border-slate-100 pb-5 mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-black uppercase tracking-wider text-slate-950 flex items-center gap-2">
                  <div className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-pulse" />
                  <span>Organigramme d'Exploitation Officiel • {filterSite}</span>
                </h3>
                <p className="text-[9.5px] text-slate-400 font-extrabold uppercase mt-1 tracking-widest">
                  Structure de commandement hiérarchique & de liaison de sécurité Excellence
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[8.5px] bg-slate-50 border border-slate-100 text-slate-600 px-2.5 py-1 rounded-md font-bold uppercase">
                  {filterSite} HSE Portal
                </span>
              </div>
            </div>

            {/* Unassigned members check inside white canvas */}
            {filteredWorkers.filter(w => !getWorkerCategory(w)).length > 0 && (
              <div className="mb-8 bg-amber-50/70 p-5 rounded-2xl border border-amber-200 space-y-2.5">
                <h4 className="text-amber-800 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2">
                  ⚠️ Collaborateurs en attente de classement ({filteredWorkers.filter(w => !getWorkerCategory(w)).length})
                </h4>
                <p className="text-[10px] text-amber-600 font-bold uppercase leading-tight">
                  Ces profils n'apparaissent pas sur l'organigramme car aucune fonction structurelle ne leur a été attribuée.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {filteredWorkers.filter(w => !getWorkerCategory(w)).map(w => (
                    <div key={w.id} className="bg-white px-3 py-2 rounded-xl border border-amber-100 flex items-center justify-between shadow-3xs">
                      <div className="truncate pr-1">
                        <p className="font-extrabold text-slate-800 text-[10px] uppercase truncate">{w.prenom} {w.nom}</p>
                        <p className="text-[7.5px] text-slate-400 font-bold uppercase mt-0.5 truncate">{w.poste}</p>
                      </div>
                      <button
                        onClick={() => setWorkerToMove(w)}
                        className="px-2 py-1 bg-amber-100 hover:bg-amber-200 text-amber-700 text-[7.5px] font-black uppercase rounded-lg tracking-wider space-x-1 flex-shrink-0"
                      >
                        Affecter
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Centered Top-to-Bottom Tree Render Panel with Horizontal Scroll constraint */}
            <div className="py-6 overflow-x-auto scrollbar-thin">
              <div className="min-w-[850px] flex flex-col items-center justify-center p-4">
                {siteCategories.filter(c => !c.parentId || !siteCategories.some(p => p.id === c.parentId)).length > 0 ? (
                  <div className="flex flex-col items-center gap-14">
                    {siteCategories
                      .filter(c => !c.parentId || !siteCategories.some(p => p.id === c.parentId))
                      .map(root => renderCategoryTree(root, 0))}
                  </div>
                ) : (
                  <div className="py-12 text-center space-y-2.5">
                    <span className="text-3xl">🏜️</span>
                    <p className="font-black text-slate-800 text-xs uppercase tracking-wider">Arbre hiérarchique vide</p>
                    <p className="text-[9.5px] text-slate-400 font-bold uppercase max-w-sm mx-auto leading-relaxed">
                      Aucune structure hiérarchique n'a été rattachée à {filterSite}.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tableau détaillé des lignes - invisible par défaut, click to show */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 font-sans">
              <div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                  Grille des Lignes / Liste Détaillée de l'Effectif
                </h3>
                <p className="text-[9.5px] text-slate-400 font-extrabold uppercase mt-1 tracking-widest">
                  Consulter tous les détails administratifs et scores de sécurité en vue tabulaire
                </p>
              </div>

              <button
                onClick={() => setShowDetailedTable(!showDetailedTable)}
                className={`px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xs flex items-center gap-2 ${showDetailedTable ? "bg-amber-600 text-white hover:bg-amber-700" : "bg-slate-950 text-white hover:bg-slate-850"}`}
              >
                <span>{showDetailedTable ? "Masquer le Tableau" : "Afficher le Tableau Détaillé"}</span>
                <span className="text-xs">{showDetailedTable ? "▲" : "▼"}</span>
              </button>
            </div>

            {showDetailedTable && (
              <div className="border-t border-slate-100 pt-5 overflow-x-auto">
                <table className="w-full text-left border-collapse font-sans">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200/70 text-[9px] font-black uppercase text-slate-400 tracking-widest">
                      <th className="py-3.5 px-4">Matricule</th>
                      <th className="py-3.5 px-4">Nom de l'Agent</th>
                      <th className="py-3.5 px-4">Fonction Précise</th>
                      <th className="py-3.5 px-4">Secteur Affecté</th>
                      <th className="py-3.5 px-4">Score Sécurité (CPS)</th>
                      <th className="py-3.5 px-4">Warnings / HSE</th>
                      <th className="py-3.5 px-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredWorkers.map((w) => {
                      const warningsCount = getDisciplinaryWarningsForWorker(w).length;
                      const score = w.points || 0;
                      let scoreColor = "text-slate-650 bg-slate-50 border-slate-150";
                      if (score > 5) scoreColor = "text-emerald-700 bg-emerald-50 border-emerald-100";
                      else if (score <= 2 && score >= 1) scoreColor = "text-amber-700 bg-amber-50 border-amber-100";
                      else if (score < 1) scoreColor = "text-rose-700 bg-rose-50 border-rose-100 font-extrabold animate-pulse";

                      return (
                        <tr key={w.id} className="border-b border-slate-100 hover:bg-slate-50/40 text-slate-800 transition-colors">
                          <td className="py-3.5 px-4 font-mono text-[9.5px] font-bold text-slate-400">
                            {w.matricule}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-lg bg-slate-900 text-hydro flex items-center justify-center text-[10px] font-black uppercase">
                                {w.prenom[0]}{w.nom[0]}
                              </div>
                              <div>
                                <p className="font-extrabold text-xs uppercase text-slate-900 leading-none">{w.prenom} {w.nom}</p>
                                {!w.actif && <span className="text-[7px] font-extrabold bg-rose-100 text-rose-700 px-1 rounded uppercase tracking-wider mt-0.5 inline-block">Inactif</span>}
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-black uppercase text-slate-700">
                            {w.poste}
                          </td>
                          <td className="py-3.5 px-4 text-[9.5px] font-bold uppercase text-slate-400">
                            {w.secteur || "Souterrain"}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border ${scoreColor}`}>
                              {score > 0 ? `+${score}` : score} CPS
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            {warningsCount > 0 ? (
                              <span className="text-[8.5px] font-black bg-rose-50 text-rose-600 border border-rose-100 px-2 py-0.5 rounded">
                                ⚠️ {warningsCount} Rappel
                              </span>
                            ) : (
                              <span className="text-[8.5px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100 px-2 py-0.5 rounded">
                                En Règle (Sain)
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => {
                                  setSelectedWorkerDossier(w);
                                  setDossierTab("points");
                                }}
                                className="px-2.5 py-1.5 bg-white hover:bg-slate-50 text-slate-500 border border-slate-150 rounded-lg text-[8.5px] font-bold uppercase shadow-2xs flex items-center gap-1"
                              >
                                <BookOpen className="w-3 text-hydro" />
                                <span>360°</span>
                              </button>
                              <button
                                onClick={() => setEditingWorker(w)}
                                className="p-1.5 bg-white hover:bg-amber-50 text-amber-600 border border-slate-150 rounded-lg shadow-2xs"
                                title="Modifier"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setConfirmDeleteWorker(w)}
                                className="p-1.5 bg-white hover:bg-rose-50 text-rose-500 border border-slate-150 rounded-lg shadow-2xs"
                                title="Retirer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.25em] flex items-center gap-3 px-2">
            <div className="w-2 h-2 rounded-full bg-hydro"></div>
            Effectif d'Exploitation {filterSite} ({filteredWorkers.length})
          </h3>

          <Pagination
            items={filteredWorkers}
            itemsPerPage={6}
            noItemsMessage="Aucun personnel enregistré sur ce site d'exploitation"
            renderItem={(w) => {
              const warningsCount = getDisciplinaryWarningsForWorker(w).length;
              const score = w.points || 0;
              let scoreColor = "bg-gray-100 text-slate-650";
              if (score > 5) scoreColor = "bg-emerald-50 text-emerald-700 border border-emerald-100";
              else if (score <= 2 && score >= 1) scoreColor = "bg-amber-50 text-amber-700 border border-amber-100";
              else if (score < 1) scoreColor = "bg-rose-50 text-rose-700 border border-rose-100 font-extrabold animate-pulse";

              return (
                <motion.div
                  key={w.id}
                  layout
                  className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm group hover:shadow-md transition-all space-y-4"
                >
                  <div className="flex items-center justify-between flex-wrap gap-4 font-sans">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-hydro font-black text-xs shadow-lg">
                        {w.prenom[0]}
                        {w.nom[0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-black text-slate-900 text-sm uppercase">
                            {w.prenom} {w.nom}
                          </p>
                          {!w.actif && (
                            <span className="text-[8px] font-black bg-rose-100 text-rose-700 px-2 py-0.5 rounded uppercase tracking-wider">
                              Inactif
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
                          {w.poste} • <span className="text-hydro font-black">{w.secteur || "Souterrain"}</span>
                        </p>
                        
                        <div className="flex gap-2 mt-1.5 flex-wrap">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${scoreColor}`}>
                            {score > 0 ? `+${score}` : score} CPS points
                          </span>
                          {warningsCount > 0 && (
                            <span className="text-[9px] font-black bg-red-50 text-red-600 border border-red-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                              ⚠️ {warningsCount} Rappel{warningsCount > 1 ? "s" : ""} à l'ordre
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Action: View Dossier 360 */}
                      <button
                        onClick={() => {
                          setSelectedWorkerDossier(w);
                          setDossierTab("points");
                        }}
                        className="p-3 bg-slate-50 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all shadow-sm flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider px-4"
                        title="Consulter dossier complet"
                      >
                        <BookOpen className="w-4 h-4 text-hydro" />
                        <span>Dossier</span>
                      </button>

                      {/* Action: Edit Worker details */}
                      <button
                        onClick={() => setEditingWorker(w)}
                        className="p-3 bg-amber-50/50 text-amber-600 hover:text-amber-800 hover:bg-amber-100 rounded-xl transition-all shadow-sm"
                        title="Modifier les détails RH"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      {/* Action: Delete worker */}
                      <button
                        onClick={() => setConfirmDeleteWorker(w)}
                        className="p-3 bg-red-50 text-red-400 hover:text-red-700 hover:bg-red-100 rounded-xl transition-all shadow-sm"
                        title="Retirer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            }}
          />
        </div>
      )}

      {/* MODAL: ADD WORKER */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 overflow-y-auto bg-black/60 pt-20"
          >
            <div className="min-h-full">
              <div className="sticky top-0 p-4 flex justify-end">
                <button
                  onClick={() => setShowAdd(false)}
                  className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black shadow-lg"
                >
                  ✕
                </button>
              </div>
              <div className="p-6 space-y-6 bg-white rounded-t-[2.5rem] shadow-2xl max-w-2xl mx-auto">
                <div className="flex items-center gap-3 px-2 font-sans">
                  <div className="p-3 bg-hydro/10 rounded-2xl text-hydro animate-bounce">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-gray-900 tracking-tighter uppercase leading-none">
                      Nouveau Dossier RH
                    </h3>
                    <p className="text-[9px] text-gray-400 uppercase font-bold tracking-widest mt-1">
                      Création de fiche d'activité opérationnelle
                    </p>
                  </div>
                </div>

                <div className="space-y-6 font-sans">
                  <div className="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100 space-y-5">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      Identité Individuelle
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Prénom</label>
                        <input
                          placeholder="Ex: YAHYA"
                          className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold shadow-sm"
                          value={newWorker.prenom}
                          onChange={(e) =>
                            setNewWorker({ ...newWorker, prenom: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase ml-1">NOM</label>
                        <input
                          placeholder="Ex: OUZRIROU"
                          className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold uppercase shadow-sm animate-pulse"
                          value={newWorker.nom}
                          onChange={(e) =>
                            setNewWorker({ ...newWorker, nom: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
                        Fonction Hiérarchique de l'Arbre
                      </label>
                      <select
                        className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-5 text-sm font-black text-slate-800 uppercase"
                        value={newWorker.categoryId || ""}
                        onChange={(e) => {
                          const catId = e.target.value;
                          const selected = categories.find(c => c.id === catId);
                          setNewWorker({
                            ...newWorker,
                            categoryId: catId,
                            poste: selected ? selected.name : (newWorker.poste || ""),
                          });
                        }}
                      >
                        <option value="">-- Sélectionner une Fonction --</option>
                        {siteCategories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
                        Intitulé Précis du Poste (Saisi ou Personnalisé)
                      </label>
                      <input
                        placeholder="Ex: Boutefeu, Foreur Jumbo, Mineur..."
                        className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-5 text-sm font-black text-gray-805"
                        value={newWorker.poste}
                        onChange={(e) =>
                          setNewWorker({ ...newWorker, poste: e.target.value })
                        }
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 col-span-1 border-0">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1 block">
                          Matricule Interne
                        </label>
                        <input
                          placeholder="Ex: HM-004"
                          className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-5 text-sm font-black text-gray-808"
                          value={newWorker.matricule}
                          onChange={(e) =>
                            setNewWorker({
                              ...newWorker,
                              matricule: e.target.value,
                            })
                          }
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1 block">
                          Secteur d'Affectation
                        </label>
                        <select
                          className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-5 text-sm font-black text-slate-800 uppercase"
                          value={newWorker.secteur || ""}
                          onChange={(e) =>
                            setNewWorker({
                              ...newWorker,
                              secteur: e.target.value,
                            })
                          }
                        >
                          <option value="">-- Secteurs --</option>
                          {db.getSiteConfig(filterSite).secteurs.map((sec) => (
                            <option key={sec} value={sec}>
                              {sec}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleAdd}
                    className="w-full py-6 bg-hydro text-white font-black rounded-3xl shadow-2xl shadow-hydro/30 active:scale-95 transition-all mt-4 uppercase tracking-[0.25em] text-xs"
                  >
                    Enregistrer le Collaborateur
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: EDIT WORKER */}
      <AnimatePresence>
        {editingWorker && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 overflow-y-auto bg-black/60 pt-20"
          >
            <div className="min-h-full">
              <div className="sticky top-0 p-4 flex justify-end">
                <button
                  onClick={() => setEditingWorker(null)}
                  className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black shadow-lg"
                >
                  ✕
                </button>
              </div>
              <div className="p-6 space-y-6 bg-white rounded-t-[2.5rem] shadow-2xl max-w-2xl mx-auto font-sans">
                <div className="flex items-center gap-3 px-2">
                  <div className="p-3 bg-amber-100 text-amber-700 rounded-2xl">
                    <Edit className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-gray-900 tracking-tighter uppercase leading-none">
                      Modifier la Fiche RH
                    </h3>
                    <p className="text-[9px] text-amber-600 uppercase font-extrabold mt-1 tracking-wider animate-pulse">
                      Mise à jour d'identité & d'affectation : {editingWorker.prenom} {editingWorker.nom}
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100 space-y-5">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      Identité Individuelle
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Prénom</label>
                        <input
                          placeholder="Prénom"
                          className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold shadow-sm text-slate-909"
                          value={editingWorker.prenom}
                          onChange={(e) =>
                            setEditingWorker({ ...editingWorker, prenom: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase ml-1">NOM</label>
                        <input
                          placeholder="NOM"
                          className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold uppercase shadow-sm text-slate-909"
                          value={editingWorker.nom}
                          onChange={(e) =>
                            setEditingWorker({ ...editingWorker, nom: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1 block">
                        Fonction Hiérarchique de l'Arbre
                      </label>
                      <select
                        className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-5 text-sm font-black text-slate-800 uppercase"
                        value={editingWorker.categoryId || ""}
                        onChange={(e) => {
                          const catId = e.target.value;
                          const selected = categories.find(c => c.id === catId);
                          setEditingWorker({
                            ...editingWorker,
                            categoryId: catId,
                            poste: selected ? selected.name : editingWorker.poste,
                          });
                        }}
                      >
                        <option value="">-- Sélectionner une Fonction --</option>
                        {siteCategories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
                        Intitulé Précis du Poste
                      </label>
                      <input
                        placeholder="Poste"
                        className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-5 text-sm font-black text-gray-808"
                        value={editingWorker.poste}
                        onChange={(e) =>
                          setEditingWorker({ ...editingWorker, poste: e.target.value })
                        }
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1 block">
                          Matricule Interne
                        </label>
                        <input
                          placeholder="HM-XXX"
                          className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-5 text-sm font-black text-gray-808"
                          value={editingWorker.matricule}
                          onChange={(e) =>
                            setEditingWorker({
                              ...editingWorker,
                              matricule: e.target.value,
                            })
                          }
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1 block">
                          Secteur Actuel
                        </label>
                        <select
                          className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-5 text-sm font-black text-slate-800 uppercase"
                          value={editingWorker.secteur || ""}
                          onChange={(e) =>
                            setEditingWorker({
                              ...editingWorker,
                              secteur: e.target.value,
                            })
                          }
                        >
                          {db.getSiteConfig(editingWorker.site || filterSite).secteurs.map((sec) => (
                            <option key={sec} value={sec}>
                              {sec}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Active or Inactive Toggle */}
                    <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl mt-4">
                      <div>
                        <p className="text-xs font-black text-slate-900 uppercase">Statut OPÉRA RH</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Suspendre temporairement l'activité</p>
                      </div>
                      <button
                        onClick={() => setEditingWorker({ ...editingWorker, actif: !editingWorker.actif })}
                        className={`px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all border ${
                          editingWorker.actif
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800 shadow-sm"
                            : "bg-rose-50 border-rose-200 text-rose-800"
                        }`}
                      >
                        {editingWorker.actif ? "✔ ACTIF / SALARIÉ PRÉSENT" : "❌ INACTIF / RETIRÉ"}
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleUpdate}
                    className="w-full py-5 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-3xl shadow-2xl shadow-amber-600/35 active:scale-95 transition-all mt-4 uppercase tracking-[0.25em] text-xs"
                  >
                    Enregistrer les Modifications
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: NEW / EDIT HIERARCHY FUNCTION */}
      <AnimatePresence>
        {newCategoryModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          >
            <div className="bg-white rounded-3xl border border-slate-100 p-6 w-full max-w-md space-y-4 shadow-2xl relative font-sans">
              <button
                onClick={() => setNewCategoryModalOpen(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-900 font-black"
              >
                ✕
              </button>
              <div>
                <h3 className="text-sm font-black text-slate-950 uppercase tracking-wider">
                  {editingCategory ? "Modifier l'intitulé HSE" : "Nouvelle qualification / fonction"}
                </h3>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                  {addingCategoryParentId 
                    ? `Sous-fonction rattachée à : ${categories.find(c => c.id === addingCategoryParentId)?.name}`
                    : "Insertion d'un pôle de commandement à la racine"
                  }
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase">Intitulé de la fonction (Darija / Fr)</label>
                <input
                  type="text"
                  placeholder="Ex: Secrétaire de chantier, Mineur..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-black uppercase text-slate-900"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
              </div>

              <button
                onClick={handleAddCategory}
                className="w-full py-3 bg-hydro text-white font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-slate-900 transition-colors shadow-md"
              >
                Valider et enregistrer
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: DELETE CATEGORY CONFIRMATION */}
      <AnimatePresence>
        {categoryToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          >
            <div className="bg-white rounded-3xl border border-slate-200 p-6 w-full max-w-md space-y-4 shadow-2xl font-sans text-center">
              <span className="text-3xl">⚠️</span>
              <h3 className="text-sm font-black text-slate-950 uppercase tracking-widest">
                Retirer la Fonction Hiérarchique ?
              </h3>
              <p className="text-[10px] text-slate-500 font-medium uppercase leading-relaxed">
                Vous vous apprêtez à supprimer la catégorie <strong className="text-rose-600">"{categoryToDelete.name}"</strong>.<br />
                Les sous-branches et personnels rattachés seront préservés et redirigés automatiquement vers le niveau supérieur.
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => setCategoryToDelete(null)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black rounded-2xl text-[10px] uppercase tracking-wider"
                >
                  Annuler
                </button>
                <button
                  onClick={handleDeleteCategory}
                  className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-2xl text-[10px] uppercase tracking-wider shadow-sm"
                >
                  Confirmer et Réaffecter
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: RE-ASSIGN / MOVE WORKER */}
      <AnimatePresence>
        {workerToMove && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          >
            <div className="bg-white rounded-3xl border border-slate-100 p-6 w-full max-w-md space-y-4 shadow-2xl relative font-sans">
              <button
                onClick={() => setWorkerToMove(null)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-900 font-bold"
              >
                ✕
              </button>
              <div>
                <h3 className="text-sm font-black text-slate-950 uppercase tracking-wider">
                  Mutation de Collaborateur
                </h3>
                <p className="text-[9px] text-teal-600 font-bold uppercase tracking-widest mt-1">
                  AFFECTER UN NOUVEAU RÔLE : {workerToMove.prenom} {workerToMove.nom}
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase">Choisir la nouvelle fonction d'Arbre</label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-black uppercase text-slate-900"
                  value={workerToMove.categoryId || ""}
                  onChange={(e) => handleMoveWorker(workerToMove.id, e.target.value || null)}
                >
                  <option value="">-- Sans Fonction Définie --</option>
                  {siteCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-[8px] text-slate-400 font-black uppercase mt-1">
                  * Note: Cette modification mettra à jour sa position hiérarchique au sein de l'organigramme et son intitulé par défaut.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: 360° HSE DOSSIER CARD */}
      <AnimatePresence>
        {selectedWorkerDossier && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 w-full max-w-4xl max-h-[90vh] overflow-y-auto relative p-6 md:p-8 space-y-6">
              
              {/* Close button */}
              <button
                onClick={() => setSelectedWorkerDossier(null)}
                className="absolute right-6 top-6 w-10 h-10 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full flex items-center justify-center font-black transition-all shadow-sm z-10"
              >
                ✕
              </button>

              {/* Header profile info */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
                <div className="flex items-center gap-5 font-sans">
                  <div className="w-16 h-16 bg-slate-950 text-hydro rounded-3xl flex items-center justify-center text-xl font-black shadow-xl shrink-0">
                    {selectedWorkerDossier.prenom[0]}
                    {selectedWorkerDossier.nom[0]}
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase leading-none">
                      {selectedWorkerDossier.prenom} {selectedWorkerDossier.nom}
                    </h3>
                    
                    {/* Arabic display for Rule 4 */}
                    <div dir="rtl" className="text-right mt-1">
                      <p className="text-xs font-bold text-slate-400 font-mono">
                        ملف السلامة والصحة المهنية - EXCELLENCE
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap mt-2">
                      <span className="text-[10px] font-black bg-slate-150 text-slate-700 px-3 py-1 rounded-full uppercase tracking-wider">
                        {selectedWorkerDossier.poste}
                      </span>
                      <span className="text-[10px] font-black bg-orange-50 text-orange-600 border border-orange-100 px-3 py-1 rounded-full uppercase tracking-wider">
                        Site: {selectedWorkerDossier.site}
                      </span>
                      <span className="text-[10px] font-mono font-black text-slate-400 tracking-wider">
                        Matricule: {selectedWorkerDossier.matricule || "-----"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Score Big badge */}
                <div className="text-left md:text-right bg-slate-50/80 p-5 rounded-3xl border border-slate-100 shrink-0 select-none font-sans">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Score Sécurité Actuel</p>
                  <p className="text-4xl font-black text-slate-950 tracking-tighter pt-1.5 flex items-baseline gap-1 md:justify-end">
                    {(selectedWorkerDossier.points || 0) > 0 ? `+${selectedWorkerDossier.points}` : selectedWorkerDossier.points || 0}
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Points</span>
                  </p>
                </div>
              </div>

              {/* Tabs layout inside the dossier */}
              <div className="flex border-b border-slate-150 gap-2 overflow-x-auto pb-1 scrollbar-hide font-sans">
                <button
                  onClick={() => setDossierTab("points")}
                  className={`px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${dossierTab === "points" ? "bg-slate-950 text-white border-slate-950" : "bg-white text-slate-400 border-transparent hover:bg-slate-50"}`}
                >
                  🎯 Solde & Audit Points
                </button>
                <button
                  onClick={() => setDossierTab("disciplinaire")}
                  className={`px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all relative ${dossierTab === "disciplinaire" ? "bg-slate-950 text-white border-slate-950" : "bg-white text-slate-400 border-transparent hover:bg-slate-50"}`}
                >
                  ⚠️ Discipline ({getDisciplinaryWarningsForWorker(selectedWorkerDossier).length})
                </button>
                <button
                  onClick={() => setDossierTab("habilitations")}
                  className={`px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${dossierTab === "habilitations" ? "bg-slate-950 text-white border-slate-950" : "bg-white text-slate-400 border-transparent hover:bg-slate-50"}`}
                >
                  📜 Certificats & EPIs
                </button>
              </div>

              {/* TAB 1: POINTS & LOGS + FORM */}
              {dossierTab === "points" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 font-sans">
                  
                  {/* Left Column: Exposing interactive point adjustment right here */}
                  <div className="lg:col-span-5 bg-orange-50/40 p-6 rounded-[2rem] border border-orange-100/50 space-y-4">
                    <h4 className="text-xs font-black text-orange-950 uppercase tracking-wider pl-2 border-l-2 border-orange-500 mb-2">
                      Saisie Directe d'Action / Evaluation
                    </h4>
                    
                    <p className="text-[10px] font-semibold text-orange-905">
                     Attribuer ou déduire de façon durable des points de sécurité sur le profil du collaborateur.
                    </p>

                    <div className="space-y-3">
                      <label className="text-[9px] font-black text-slate-400 uppercase block pl-1">Barème R-ROU7 D S-SEKURITÉ</label>
                      <div className="grid grid-cols-4 gap-2">
                        <button
                          onClick={() => setPointsAdjust(1)}
                          className={`py-3.5 rounded-xl text-center text-xs font-black transition-all border ${pointsAdjust === 1 ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" : "bg-white text-emerald-800 border-slate-200"}`}
                        >
                          +1
                        </button>
                        <button
                          onClick={() => setPointsAdjust(2)}
                          className={`py-3.5 rounded-xl text-center text-xs font-black transition-all border ${pointsAdjust === 2 ? "bg-emerald-800 text-white border-emerald-800 shadow-sm" : "bg-white text-emerald-900 border-slate-200"}`}
                        >
                          +2
                        </button>
                        <button
                          onClick={() => setPointsAdjust(-1)}
                          className={`py-3.5 rounded-xl text-center text-xs font-black transition-all border ${pointsAdjust === -1 ? "bg-rose-500 text-white border-rose-500 shadow-sm" : "bg-white text-rose-800 border-slate-200"}`}
                        >
                          -1
                        </button>
                        <button
                          onClick={() => setPointsAdjust(-2)}
                          className={`py-3.5 rounded-xl text-center text-xs font-black transition-all border ${pointsAdjust === -2 ? "bg-red-700 text-white border-red-700 shadow-sm" : "bg-white text-rose-950 border-slate-200"}`}
                        >
                          -2
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase block pl-1">Explication & Contexte</label>
                      <textarea
                        rows={3}
                        placeholder="Faits précis..."
                        className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-[11px] font-semibold text-slate-900 placeholder:text-slate-350 focus:border-slate-300 focus:ring-0"
                        value={pointsExplanation}
                        onChange={(e) => setPointsExplanation(e.target.value)}
                      />
                    </div>

                    <button
                      onClick={handleAdjustPoints}
                      className="w-full py-4 bg-orange-600 hover:bg-orange-700 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all shadow-md shadow-orange-600/20 active:scale-95"
                    >
                      Enregistrer la décision HSE
                    </button>
                  </div>

                  {/* Right Column: Logging history */}
                  <div className="lg:col-span-7 space-y-4">
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider pl-2 border-l-2 border-slate-900">
                      Historique des Pointages Sécurité
                    </h4>

                    {(!selectedWorkerDossier.pointsExplanations || selectedWorkerDossier.pointsExplanations.length === 0) ? (
                      <p className="text-[11px] font-semibold text-slate-400 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                        Aucun pointage logged dans l'historique sécurité.
                      </p>
                    ) : (
                      <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
                        {selectedWorkerDossier.pointsExplanations.map((exp, idx) => {
                          const isPos = exp.point > 0;
                          const isNeg = exp.point < 0;
                          return (
                            <div key={idx} className={`p-4 rounded-2xl border flex justify-between gap-4 items-start ${isPos ? "bg-emerald-50/10 border-emerald-100" : isNeg ? "bg-rose-50/35 border-rose-100" : "bg-slate-50 border-slate-100"}`}>
                              <div className="space-y-1.5">
                                <p className="text-[11px] font-bold text-slate-800 leading-tight">
                                  {exp.explanation}
                                </p>
                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                                  Auditeur: {exp.auditeur || "Contrôle HSE"} • {exp.date ? new Date(exp.date).toLocaleDateString() : ""}
                                </p>
                              </div>
                              <span className={`text-[10px] shrink-0 font-black px-2.5 py-1 rounded-lg border ${isPos ? "bg-emerald-100 border-emerald-200 text-emerald-800" : isNeg ? "bg-rose-100 border-rose-200 text-rose-800" : "bg-slate-100 border-slate-200 text-slate-600"}`}>
                                {exp.point > 0 ? `+${exp.point}` : exp.point} pts
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: DISCIPLINARY / WARNING DETAILS */}
              {dossierTab === "disciplinaire" && (
                <div className="space-y-4 font-sans">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider pl-2 border-l-2 border-slate-900">
                      Rappels à l'Ordre enregistrés pour {selectedWorkerDossier.nom}
                    </h4>
                  </div>

                  {getDisciplinaryWarningsForWorker(selectedWorkerDossier).length === 0 ? (
                    <div className="p-8 text-center bg-emerald-50/40 border border-emerald-100 rounded-[2rem] space-y-2">
                      <span className="text-3xl">🟢</span>
                      <p className="text-sm font-black text-emerald-950 uppercase tracking-tight">
                        Dossier Exemplaire / Zéro Sanction
                      </p>
                      <p className="text-[10px] text-emerald-700 font-bold uppercase">
                        Aucun manquement ou rappel à l'ordre formel signalé dans l'application. Excellent esprit de sécurité !
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {getDisciplinaryWarningsForWorker(selectedWorkerDossier).map((av) => (
                        <div key={av.id} className="p-5 bg-white border border-gray-150 rounded-2xl shadow-sm hover:border-red-200 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div className="space-y-1">
                            <span className="text-[8px] font-black bg-rose-50 text-rose-600 border border-rose-100 px-3 py-1 rounded-full uppercase tracking-widest">
                              {av.sanction}
                            </span>
                            <h5 className="text-[11px] font-black text-slate-800 pt-1">
                              Infraction: {av.manquement}
                            </h5>
                            <p className="text-[9px] text-slate-400 font-bold uppercase">
                              Date du manquement : {av.date} • Site : {av.site}
                            </p>
                          </div>
                          {av.planAction && (
                            <span className="text-[8px] font-black bg-slate-900 text-orange-400 border border-slate-700 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                              Assujetti à un CAPA d'intervention
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: HABILITATIONS & EPIS */}
              {dossierTab === "habilitations" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-sans">
                  {/* Mine Habilitations list */}
                  <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100 space-y-4">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2 border-l-2 border-orange-500">
                      Habilitations Spécifiques d'Exploitation
                    </p>

                    <div className="space-y-2.5 font-sans">
                      {/* 1. Électricité */}
                      <div className="bg-white p-3.5 rounded-xl border border-slate-150 flex justify-between items-center">
                        <div>
                          <p className="text-[11px] font-black text-slate-800 uppercase">Habilitation Électrique (B1/B2/H1)</p>
                          <p className="text-[9px] text-slate-400 font-bold mt-0.5">Délivré: 18/02/2025 • Expire: 18/02/2027</p>
                        </div>
                        <span className="text-[8px] font-black bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-1 rounded-full uppercase">Valide</span>
                      </div>
                      {/* 2. Travail en Hauteur */}
                      <div className="bg-white p-3.5 rounded-xl border border-slate-150 flex justify-between items-center">
                        <div>
                          <p className="text-[11px] font-black text-slate-800 uppercase">Travail en Hauteur & Échafaudage</p>
                          <p className="text-[9px] text-slate-400 font-bold mt-0.5">Contrôle périodique annuel requis</p>
                        </div>
                        <span className="text-[8px] font-black bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-1 rounded-full uppercase">Valide</span>
                      </div>
                      {/* 3. Conduite d'engins */}
                      <div className="bg-white p-3.5 rounded-xl border border-slate-150 flex justify-between items-center">
                        <div>
                          <p className="text-[11px] font-black text-slate-800 uppercase">Conduite d'Engins de Galeries (CACES)</p>
                          <p className="text-[9px] text-slate-400 font-bold mt-0.5">Expire sous peu : 01/12/2026</p>
                        </div>
                        <span className="text-[8px] font-black bg-amber-50 text-amber-600 border border-amber-100 px-2 py-1 rounded-full uppercase">A renouveler</span>
                      </div>
                    </div>
                  </div>

                  {/* PPE Allocation status */}
                  <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100 space-y-4">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2 border-l-2 border-orange-500">
                      Dotation Équipements de Protection (EPI)
                    </p>

                    <table className="w-full text-left text-xs bg-white rounded-xl overflow-hidden border border-slate-150">
                      <thead>
                        <tr className="bg-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-150">
                          <th className="p-3">Type Équipement</th>
                          <th className="p-3">Dernière dotation</th>
                          <th className="p-3">Etat d'usure</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-slate-100 font-semibold text-slate-800">
                          <td className="p-3">Casque avec Jugulaire</td>
                          <td className="p-3">01/03/2025</td>
                          <td className="p-3 text-emerald-700 font-black text-[9px]">BON</td>
                        </tr>
                        <tr className="border-b border-slate-100 font-semibold text-slate-800">
                          <td className="p-3">Bottes GoreTex à embout mine</td>
                          <td className="p-3">15/01/2026</td>
                          <td className="p-3 text-emerald-700 font-black text-[9px]">BON</td>
                        </tr>
                        <tr className="border-b border-slate-100 font-semibold text-slate-800">
                          <td className="p-3">Masque raccordable auto-sauveteur</td>
                          <td className="p-3">10/06/2024</td>
                          <td className="p-3 text-amber-600 font-black text-[9px]">À VÉRIFIER</td>
                        </tr>
                        <tr className="font-semibold text-slate-800">
                          <td className="p-3">Lunettes fumées anti-projectiles</td>
                          <td className="p-3">12/03/2026</td>
                          <td className="p-3 text-emerald-700 font-black text-[9px]">NEUF</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialogue de confirmation de suppression de collaborateur custom (Rule 4 Autentic Darija RTL & CSS styling) */}
      <AnimatePresence>
        {confirmDeleteWorker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-[2rem] border border-slate-100 max-w-md w-full p-6 shadow-2xl overflow-hidden relative text-center"
            >
              <div className="absolute top-0 left-0 right-0 h-2 bg-red-500" />
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-red-50 rounded-2xl text-red-600">
                  <Trash2 className="w-8 h-8 shrink-0" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                    Suppression Définitive
                  </h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    Êtes-vous sûr de vouloir supprimer définitivement le collaborateur <strong className="font-extrabold text-slate-900">{confirmDeleteWorker.prenom} {confirmDeleteWorker.nom}</strong> de l'effectif Excellence ({confirmDeleteWorker.site}) ?
                  </p>
                  <p className="text-[10px] text-red-600 font-extrabold uppercase leading-none bg-red-50 py-2.5 rounded-xl border border-red-100 mt-2">
                    ⚠️ Cette opération supprimera l'historique associé et est irréversible.
                  </p>
                </div>

                {/* Moroccan Darija Section Rule 4 & 5 */}
                <div
                  className="w-full bg-slate-50 p-4 rounded-2xl text-right dir-rtl space-y-1 border border-slate-100"
                  style={{ direction: "rtl" }}
                >
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                    ترجمة السلامة (الدارجة المغربية للمناجم)
                  </span>
                  <p className="text-[12px] font-bold text-slate-800 leading-normal">
                    هل أنت متأكد من رغبتك في حذف هاد العامل نهائيا من لوائح EXCELLENCE؟ هاد العملية غاتمسح كاع نقاط السلامة والسجل ديالو بصفة نهائية.
                  </p>
                </div>

                <div className="flex gap-3 w-full pt-2">
                  <button
                    onClick={() => setConfirmDeleteWorker(null)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => executeDeleteWorker(confirmDeleteWorker)}
                    className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all shadow-md shadow-red-200"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- MODULE 6: ADVANCED HSE DASHBOARD ---
function DashboardView() {
  const [filterSite, setFilterSite] = useState<string>("TOUS");
  const [periode, setPeriode] = useState(new Date().toISOString().slice(0, 7));
  const [heuresSaisies, setHeuresSaisies] = useState(10000);
  const [joursPerdus, setJoursPerdus] = useState(0);

  const allEvents = db.getEvenements();
  const allAverts = db.getAvertissements();
  const allSensib = db.getSensibilisations();

  const filteredEvents =
    filterSite === "TOUS"
      ? allEvents
      : allEvents.filter((e) => e.site === filterSite);
  const filteredAverts =
    filterSite === "TOUS"
      ? allAverts
      : allAverts.filter((e) => e.site === filterSite);
  const filteredSensib =
    filterSite === "TOUS"
      ? allSensib
      : allSensib.filter((e) => e.site === filterSite);

  const quasiAccidents = filteredEvents.filter(
    (e) => e.type === "QUASI ACCIDENT",
  ).length;
  const incidents = filteredEvents.filter((e) => e.type === "INCIDENT").length;
  const accidents = filteredEvents.filter((e) => e.type === "ACCIDENT").length;

  const tf =
    heuresSaisies > 0
      ? ((accidents * 1000000) / heuresSaisies).toFixed(2)
      : "0.00";
  const tg =
    heuresSaisies > 0
      ? ((joursPerdus * 1000) / heuresSaisies).toFixed(2)
      : "0.00";

  const chartData = SITES.map((s) => ({
    name: s,
    count: allEvents.filter((e) => e.site === s).length,
  }));

  const handleGenerateReport = () => {
    const stats: StatsHeures[] = [
      {
        id: crypto.randomUUID(),
        site: filterSite === "TOUS" ? "SMI" : (filterSite as Site),
        periode: periode,
        heures: heuresSaisies,
        joursPerdus: joursPerdus,
      },
    ];

    generateSafetyHighlightsPDF(
      filterSite as any,
      periode,
      stats,
      filteredEvents,
      filteredAverts,
      filteredSensib,
    );
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50 pb-24 min-h-screen">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-slate-900 rounded-2xl text-white shadow-xl">
            <BarChart3 className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
            Pilotage Stratégique HSE
          </h2>
        </div>
        <select
          value={filterSite}
          onChange={(e) => setFilterSite(e.target.value)}
          className="bg-white border border-slate-100 rounded-xl text-[10px] font-black px-6 py-3 shadow-sm focus:border-hydro transition-all"
        >
          <option value="TOUS">VUE GLOBALE</option>
          {SITES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard
          label="Taux de Fréquence"
          value={tf}
          trend={parseFloat(tf) > 1 ? "up" : "down"}
          unit="TF"
        />
        <StatCard
          label="Taux de Gravité"
          value={tg}
          trend={parseFloat(tg) > 0.1 ? "up" : "down"}
          unit="TG"
        />
      </div>

      <div className="bg-gray-900 rounded-[2.5rem] p-8 text-white space-y-6 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col items-center">
          <h3 className="text-[11px] font-black text-hydro uppercase tracking-[0.25em] mb-12">
            Pyramide de Bird (Site: {filterSite})
          </h3>

          <div className="relative w-full max-w-[220px] flex flex-col items-center">
            <div className="w-[50px] h-12 bg-red-600 rounded-t-2xl flex items-center justify-center text-white font-black shadow-[0_10px_30px_rgba(220,38,38,0.3)] mb-[4px] relative active:scale-110 transition-transform cursor-pointer">
              {accidents}
              <div className="absolute left-[120%] text-[8px] font-black text-red-400 uppercase whitespace-nowrap">
                Fatals / Graves
              </div>
            </div>

            <div className="w-[100px] h-14 bg-orange-500 flex items-center justify-center text-white font-black shadow-[0_10px_30px_rgba(249,115,22,0.3)] mb-[4px] relative active:scale-110 transition-transform cursor-pointer">
              {incidents}
              <div className="absolute right-[120%] text-[8px] font-black text-orange-400 uppercase whitespace-nowrap">
                Incidents Matériels
              </div>
            </div>

            <div className="w-[150px] h-16 bg-yellow-400 flex items-center justify-center text-gray-900 font-black shadow-[0_10px_30px_rgba(250,204,21,0.3)] mb-[4px] relative active:scale-110 transition-transform cursor-pointer">
              {quasiAccidents}
              <div className="absolute left-[110%] text-[8px] font-black text-yellow-300 uppercase whitespace-nowrap">
                Presque Accidents
              </div>
            </div>

            <div className="w-[200px] h-20 bg-emerald-500 rounded-b-2xl flex items-center justify-center text-white font-black shadow-[0_10px_30px_rgba(16,185,129,0.3)] relative active:scale-110 transition-transform cursor-pointer">
              {filteredAverts.length}
              <div className="absolute right-[110%] text-[8px] font-black text-emerald-400 uppercase whitespace-nowrap">
                Manquements EPI / Comportementaux
              </div>
            </div>
          </div>

          <div className="mt-12 flex items-start gap-4 p-4 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-sm">
            <Triangle className="w-5 h-5 text-hydro shrink-0" />
            <p className="text-[10px] text-gray-400 font-medium leading-relaxed italic">
              "En agissant sur la base (comportements), on éradique
              statistiquement le sommet (accidents graves)."
            </p>
          </div>
        </div>
        <div className="absolute top-0 right-0 p-8 text-white/5 pointer-events-none">
          <Shield className="w-32 h-32" />
        </div>
      </div>

      <div className="bg-white p-7 rounded-[2.5rem] shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-hydro"></div>
            <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
              Répartition des risques
            </h3>
          </div>
          <TrendingUp className="w-4 h-4 text-gray-200" />
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />
              <XAxis
                dataKey="name"
                fontSize={9}
                stroke="#64748b"
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                fontSize={9}
                stroke="#64748b"
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "none",
                  borderRadius: "16px",
                  fontSize: "10px",
                  color: "#fff",
                  padding: "12px",
                }}
                cursor={{ fill: "#f8fafc", radius: 12 }}
              />
              <Bar dataKey="count" radius={[12, 12, 12, 12]} barSize={25}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      SITES[index % SITES.length] === filterSite
                        ? "#105bd8"
                        : "#e2e8f0"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-7 rounded-[2.5rem] shadow-sm border border-emerald-100 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Activity className="w-4 h-4" />
            </div>
            <h3 className="text-[11px] font-black text-gray-900 uppercase tracking-widest">
              Dashboard Environnemental (Prop 19)
            </h3>
          </div>
          <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-2.5 py-1 rounded-full uppercase">
            ISO 14001
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-5 bg-slate-50 rounded-2xl space-y-1">
            <p className="text-[8px] font-black text-gray-400 uppercase">
              Consommation Eau
            </p>
            <p className="text-xl font-black text-blue-600 font-tech">
              450 <span className="text-[10px]">m³</span>
            </p>
          </div>
          <div className="p-5 bg-slate-50 rounded-2xl space-y-1">
            <p className="text-[8px] font-black text-gray-400 uppercase">
              Gasoil Engins
            </p>
            <p className="text-xl font-black text-slate-900 font-tech">
              12.5k <span className="text-[10px]">L</span>
            </p>
          </div>
          <div className="p-5 bg-slate-50 rounded-2xl space-y-1">
            <p className="text-[8px] font-black text-gray-400 uppercase">
              Poussières (TSP)
            </p>
            <p className="text-xl font-black text-orange-500 font-tech">
              0.12 <span className="text-[10px]">mg/m³</span>
            </p>
          </div>
          <div className="p-5 bg-slate-50 rounded-2xl space-y-1">
            <p className="text-[8px] font-black text-gray-400 uppercase">
              Déchets Triés
            </p>
            <p className="text-xl font-black text-emerald-600 font-tech">
              85 <span className="text-[10px]">%</span>
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-7 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6">
        <p className="text-[11px] font-black text-gray-900 uppercase tracking-widest flex items-center gap-3">
          <FileDown className="text-hydro" /> Reporting PDF Mensuel
        </p>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-[9px] font-black text-gray-400 uppercase ml-1">
              Période
            </p>
            <input
              type="month"
              value={periode}
              onChange={(e) => setPeriode(e.target.value)}
              className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 text-xs font-black text-gray-800"
            />
          </div>
          <div className="space-y-1">
            <p className="text-[9px] font-black text-gray-400 uppercase ml-1">
              H. Travaillées
            </p>
            <input
              type="number"
              value={heuresSaisies}
              onChange={(e) => setHeuresSaisies(parseInt(e.target.value) || 0)}
              className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 text-xs font-black text-gray-800"
            />
          </div>
        </div>

        <button
          onClick={handleGenerateReport}
          className="w-full py-5 bg-hydro text-white font-black rounded-3xl shadow-xl shadow-hydro/20 active:scale-95 transition-all text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3"
        >
          <FileText className="w-5 h-5" /> Générer Rapport Complet
        </button>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  trend,
  unit,
}: {
  label: string;
  value: string;
  trend: "up" | "down";
  unit?: string;
}) {
  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-2 relative overflow-hidden group">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none">
        {label}
      </p>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-black text-slate-900 tracking-tighter font-tech leading-none">
          {value}
        </span>
        {unit && (
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            {unit}
          </span>
        )}
      </div>
      <div
        className={`flex items-center gap-1 text-[9px] font-black uppercase tracking-widest ${trend === "up" ? "text-emerald-500" : "text-mines"}`}
      >
        {trend === "up" ? (
          <TrendingUp className="w-3 h-3" />
        ) : (
          <TrendingDown className="w-3 h-3" />
        )}
        {trend === "up" ? "+2.4%" : "-1.2%"}
      </div>
      <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:scale-125 transition-transform pointer-events-none">
        <Activity className="w-16 h-16" />
      </div>
    </div>
  );
}

// --- NEW HSE EXPERT MODULES ---

function EmergencyBanner({ site }: { site: Site | "TOUS" }) {
  const [alerts, setAlerts] = useState<EmergencyAlert[]>(
    db.getEmergencyAlerts(),
  );

  useEffect(() => {
    const check = () => setAlerts(db.getEmergencyAlerts());
    const interval = setInterval(check, 3000);
    return () => clearInterval(interval);
  }, []);

  const activeAlerts = alerts.filter(
    (a) => a.site === "TOUS" || a.site === site,
  );

  if (activeAlerts.length === 0) return null;

  return (
    <div className="space-y-2 mb-4">
      {activeAlerts.map((alert) => (
        <motion.div
          key={alert.id}
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className={`p-4 rounded-2xl border-2 flex items-center gap-4 shadow-lg ${
            alert.niveau === "CRITIQUE"
              ? "bg-red-600 border-red-500 text-white"
              : alert.niveau === "URGENT"
                ? "bg-orange-500 border-orange-400 text-white"
                : "bg-hydro border-hydro text-white"
          }`}
        >
          <div className="p-2 bg-white/20 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-black uppercase tracking-widest opacity-80">
              {alert.niveau} • Site {alert.site}
            </p>
            <p className="text-xs font-bold leading-tight">{alert.message}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function VGPModule() {
  const [showForm, setShowForm] = useState(false);
  const [items, setItems] = useState<VehicleCheck[]>(db.getVehicleChecks());
  const [search, setSearch] = useState("");
  const [selectedEngine, setSelectedEngine] = useState<string>("TOUS");

  const refresh = () => setItems(db.getVehicleChecks());

  // Get a unique list of all checked engines
  const uniqueEngines = Array.from(new Set(items.map((it) => it.vehiculeId.toUpperCase().trim()))).sort();

  const filteredItems = items
    .filter((it) => {
      const matchesSearch = it.vehiculeId.toLowerCase().includes(search.toLowerCase()) || 
                            it.inspecteur.toLowerCase().includes(search.toLowerCase());
      const matchesEngine = selectedEngine === "TOUS" ? true : it.vehiculeId.toUpperCase().trim() === selectedEngine.toUpperCase().trim();
      return matchesSearch && matchesEngine;
    });

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
          Contrôles VGP (Matériel)
        </h2>
        <button
          onClick={() => setShowForm(true)}
          className="w-14 h-14 bg-orange-600 text-white rounded-3xl flex items-center justify-center shadow-xl active:scale-95 transition-all"
        >
          <Plus className="w-8 h-8" />
        </button>
      </div>

      {/* Engine History Search Panel */}
      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest pl-2 border-l-2 border-orange-500">
          Recherche & Fiche Historique par Engin
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <input
              type="text"
              placeholder="Chercher ID Engin ou Inspecteur..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border-transparent rounded-2xl pl-12 pr-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300 focus:bg-white focus:border-slate-200 transition-all"
            />
          </div>

          <div className="relative">
            <select
              value={selectedEngine}
              onChange={(e) => setSelectedEngine(e.target.value)}
              className="w-full bg-slate-50 border-transparent rounded-2xl px-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 shadow-sm"
            >
              <option value="TOUS">-- TOUT LE VÉHICULAIRE --</option>
              {uniqueEngines.map((eng) => (
                <option key={eng} value={eng}>
                  HISTORIQUE COMPLET : {eng}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedEngine !== "TOUS" && (
          <div className="flex items-center justify-between p-4 bg-orange-50/50 border border-orange-100 rounded-2xl">
            <p className="text-xs font-bold text-orange-950">
              📍 Filtre actif : Historique complet pour l'engin <span className="font-extrabold text-orange-600">{selectedEngine}</span> ({filteredItems.length} inspections)
            </p>
            <button
              onClick={() => setSelectedEngine("TOUS")}
              className="text-[10px] font-black uppercase bg-white text-orange-600 px-3 py-1.5 rounded-xl border border-orange-200 hover:bg-orange-50 transition-all shadow-sm"
            >
              Réinitialiser
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <Pagination
          items={filteredItems}
          itemsPerPage={5}
          renderItem={(item) => {
            const nonCompliantCheckpoints = item.items.filter((it) => !it.conforme);
            const isNonConforme = nonCompliantCheckpoints.length > 0;

            return (
              <div
                key={item.id}
                className={`p-6 bg-white border rounded-[2.5rem] shadow-sm space-y-4 hover:shadow-md transition-all relative overflow-hidden ${
                  isNonConforme ? "border-rose-100 bg-white" : "border-slate-100 bg-white"
                }`}
              >
                {isNonConforme && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-red-600" />
                )}

                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[8px] font-black bg-slate-900 text-orange-400 px-3 py-1 rounded-full uppercase tracking-widest">
                        {item.site}
                      </span>
                      {isNonConforme ? (
                        <span className="text-[9px] font-black bg-red-50 text-red-600 border border-red-100 px-2.5 py-1 rounded-full uppercase tracking-wider animate-pulse flex items-center gap-1">
                          🚨 NON CONFORME • CAPA Auto
                        </span>
                      ) : (
                        <span className="text-[9px] font-black bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                          ✔ CONFORME
                        </span>
                      )}
                    </div>
                    
                    <h4 className="text-xl font-black text-slate-900 tracking-tight">
                      {item.vehiculeId.toUpperCase()}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">
                      Inspecté par {item.inspecteur} • {item.date}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
                      Horamètre / KM
                    </p>
                    <p className="text-lg font-black text-slate-900 leading-none pt-1">
                      {item.kilometrage} <span className="text-[8px] text-slate-400 uppercase">hrs/km</span>
                    </p>
                  </div>
                </div>

                {/* Checklist Summary */}
                <div className="bg-slate-50/60 p-4 rounded-2xl border border-slate-100/50 space-y-2.5">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Points de contrôle VGP :</p>
                  <div className="flex flex-wrap gap-1.5">
                    {item.items.map((it, idx) => (
                      <span
                        key={idx}
                        className={`text-[9px] font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
                          it.conforme
                            ? "bg-white border-emerald-100 text-emerald-800"
                            : "bg-red-50 border-red-200 text-red-700 font-black"
                        }`}
                      >
                        {it.conforme ? "✔" : "✘"} {it.label}
                      </span>
                    ))}
                  </div>

                  {isNonConforme && (
                    <div className="pt-3 mt-3 border-t border-rose-100 space-y-1">
                      <p className="text-[9px] font-black text-red-600 uppercase tracking-wider">
                        Défaillances à traiter sous 3 jours :
                      </p>
                      <ul className="list-disc pl-4 text-xs font-semibold text-rose-950 space-y-0.5">
                        {nonCompliantCheckpoints.map((nc, ncIdx) => (
                          <li key={ncIdx}>{nc.label}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            );
          }}
        />
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 bg-black/60 pt-20 overflow-y-auto"
          >
            <div className="min-h-full">
              <div className="sticky top-0 p-4 flex justify-end">
                <button
                  onClick={() => setShowForm(false)}
                  className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black shadow-lg"
                >
                  ✕
                </button>
              </div>
              <VGPForm
                onSuccess={() => {
                  refresh();
                  setShowForm(false);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function VGPForm({ onSuccess }: { onSuccess: () => void }) {
  const [data, setData] = useState<Partial<VehicleCheck>>({
    site: "SMI",
    date: new Date().toISOString().slice(0, 10),
    inspecteur: db.getCurrentUser().name,
    vehiculeId: "",
    kilometrage: 0,
    items: [
      { label: "Niveau Huile & Eau", conforme: true },
      { label: "État des Pneus / Train", conforme: true },
      { label: "Klaxon & Signalisation SONORE", conforme: true },
      { label: "Éclairage & Gyrophare", conforme: true },
      { label: "Système de FREINAGE", conforme: true },
      { label: "Direction & Directionnel", conforme: true },
      { label: "Extincteur présent & vérifié", conforme: true },
    ],
  });

  const handleSave = async () => {
    if (!data.vehiculeId) {
      alert("ERREUR : ID Véhicule obligatoire.");
      return;
    }

    const checkId = crypto.randomUUID();
    const nonCompliantCheckpoints = data.items?.filter((it) => !it.conforme) || [];
    const isNonConforme = nonCompliantCheckpoints.length > 0;

    // Save VGP Check
    const check: VehicleCheck = {
      ...(data as any),
      id: checkId,
      synced: false,
    };
    db.addVehicleCheck(check);

    // If any item is non-compliant, automatically trigger a critical CAPA action for mechanical workshop
    if (isNonConforme) {
      const nonCompliantLabels = nonCompliantCheckpoints.map((it) => it.label);
      const pa: PlanAction = {
        id: crypto.randomUUID(),
        description: `[AUTO-CAPA VGP] Remédier à la non-conformité de l'engin ${data.vehiculeId.toUpperCase().trim()} - Points défaillants : ${nonCompliantLabels.join(', ')}`,
        site: data.site as Site,
        responsable: "Superviseur VGP / Atelier Mécanique",
        delai: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), // 3 days term
        statut: "A FAIRE",
        originId: checkId,
        originType: "VGP",
        createdAt: new Date().toISOString().slice(0, 10)
      };
      
      try {
        await db.addPlanAction(pa);
        alert(`🚨 INSPECTION NON-CONFORME ENREGISTRÉE !\n\nUne action CAPA d'urgence a été émise automatiquement pour l'Atelier Mécanique afin de résoudre les défaillances suivantes sous 3 jours :\n- ${nonCompliantLabels.join('\n- ')}`);
      } catch (err) {
        console.error("Auto CAPA emission failed:", err);
      }
    } else {
      alert(" Inspection VGP Conforme. Merci pour votre rigueur HSE !");
    }

    onSuccess();
  };

  return (
    <div className="p-6 bg-white rounded-t-[2.5rem] shadow-2xl space-y-6 pb-12">
      <div className="flex items-center gap-3">
        <div className="p-4 bg-orange-600 text-white rounded-2xl shadow-lg">
          <Activity />
        </div>
        <h3 className="text-xl font-black text-gray-900 tracking-tighter uppercase">
          Inspection VGP Engins
        </h3>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
              ID Engin / Matos
            </label>
            <input
              className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 font-black text-slate-800"
              placeholder="Ex: LHD-45"
              value={data.vehiculeId}
              onChange={(e) => setData({ ...data, vehiculeId: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
              Horamètre / Km
            </label>
            <input
              type="number"
              className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 font-black text-slate-800"
              value={data.kilometrage}
              onChange={(e) =>
                setData({ ...data, kilometrage: parseInt(e.target.value) || 0 })
              }
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
            Site d'Exploitation
          </label>
          <select
            className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 font-black text-slate-800"
            value={data.site}
            onChange={(e) => setData({ ...data, site: e.target.value as Site })}
          >
            {SITES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest pl-2 border-l-2 border-orange-500">
            Checklist Sécurité VGP
          </p>
          {data.items?.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                const ni = [...data.items!];
                ni[idx].conforme = !ni[idx].conforme;
                setData({ ...data, items: ni });
              }}
              className={`w-full p-4 rounded-2xl flex items-center justify-between border transition-all ${item.conforme ? "bg-emerald-50 border-emerald-100 text-emerald-900" : "bg-red-50 border-red-100 text-red-900 font-extrabold"}`}
            >
              <span className="text-xs font-bold text-left">{item.label}</span>
              {item.conforme ? (
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-600" />
              )}
            </button>
          ))}
        </div>

        <button
          onClick={handleSave}
          className="w-full py-6 bg-orange-600 text-white font-black rounded-3xl shadow-xl uppercase tracking-widest text-xs active:scale-95 transition-all shadow-orange-600/35"
        >
          Valider le Contrôle VGP
        </button>
      </div>
    </div>
  );
}

/* ==========================================================================
   CERTIFICATION ISO MODULE (SESSION 2)
   ========================================================================== */

function CircularGauge({
  score,
  status,
  size = 160,
  label,
}: {
  score: number;
  status: IsoScoreStatus;
  size?: number;
  label?: string;
}) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.min(100, Math.max(0, score));
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;
  const colorHex = getIsoScoreColor(status);

  return (
    <div className="relative flex flex-col items-center justify-center my-2">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#334155"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colorHex}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          style={{ transition: "stroke-dashoffset 1.2s ease-out, stroke 0.5s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-black text-white tracking-tighter">{score}</span>
        <span className="text-xs text-slate-400 font-bold">/100</span>
      </div>
      {label && <p className="text-[10px] font-black uppercase text-slate-400 mt-2">{label}</p>}
    </div>
  );
}

function CertificationIsoModule({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [activeSubTab, setActiveSubTab] = useState<'groupe' | 'chantier' | 'historique' | 'analyse'>('groupe');
  const [selectedMois, setSelectedMois] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [selectedSiteDetail, setSelectedSiteDetail] = useState<Site>('SMI');
  const [scoresGroupe, setScoresGroupe] = useState<{
    iso45001: IsoScoreResult;
    iso14001: IsoScoreResult;
    iso9001: IsoScoreResult;
  } | null>(null);

  const [scoresSites, setScoresSites] = useState<Partial<Record<Site, {
    iso45001: IsoScoreResult;
    iso14001: IsoScoreResult;
    iso9001: IsoScoreResult;
  }>>>({});

  const [scoresHistory, setScoresHistory] = useState<{
    moisAnnee: string;
    iso45001: number;
    iso14001: number;
    iso9001: number;
    statutGlobal: IsoScoreStatus;
  }[]>([]);

  const [loading, setLoading] = useState(true);
  const [histoNbMois, setHistoNbMois] = useState<3 | 6 | 12>(6);
  const [histoSite, setHistoSite] = useState<Site | 'TOUS'>('TOUS');

  const [hseReport, setHseReport] = useState<HseWeeklyReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);

  const loadHseReport = useCallback(async () => {
    setReportLoading(true);
    try {
      const sitesList: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
      const audits = db.getAudits();
      const anomalies = db.getAnomalies();
      const evenements = db.getEvenements();
      const sensibilisations = db.getSensibilisations();
      const plan_actions = db.getPlanActions();
      const dialogues = (db as any).getDialogues ? (db as any).getDialogues() : [];

      let currentIso = scoresGroupe;
      if (!currentIso) {
        currentIso = await db.calculateAllIsoScores('TOUS', selectedMois);
      }

      const report = generateHseWeeklyReport({
        audits,
        anomalies,
        evenements,
        sensibilisations,
        plan_actions,
        dialogues,
        isoScores: currentIso,
        sites: sitesList,
        periodeJours: 30
      });

      setHseReport(report);
    } catch (err) {
      console.error("Erreur lors de la génération du rapport HSE:", err);
    } finally {
      setReportLoading(false);
    }
  }, [scoresGroupe, selectedMois]);

  useEffect(() => {
    if (activeSubTab === 'analyse' && !hseReport) {
      loadHseReport();
    }
  }, [activeSubTab, hseReport, loadHseReport]);

  // Accordion state for Chantier sub-tab
  const [expandedNorms, setExpandedNorms] = useState<Record<string, boolean>>({
    ISO_45001: true,
    ISO_14001: true,
    ISO_9001: true,
  });

  // Fetch ISO scores for current month
  useEffect(() => {
    let isMounted = true;
    async function loadIsoData() {
      setLoading(true);
      try {
        const sites: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

        const [grp, ...siteResults] = await Promise.all([
          db.calculateAllIsoScores('TOUS', selectedMois),
          ...sites.map(s => db.calculateAllIsoScores(s, selectedMois))
        ]);

        if (!isMounted) return;

        setScoresGroupe(grp);

        const sitesMap: Partial<Record<Site, {
          iso45001: IsoScoreResult;
          iso14001: IsoScoreResult;
          iso9001: IsoScoreResult;
        }>> = {};

        sites.forEach((s, idx) => {
          sitesMap[s] = siteResults[idx];
        });

        setScoresSites(sitesMap);
      } catch (err) {
        console.error("Erreur lors du calcul des scores ISO:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadIsoData();

    return () => { isMounted = false; };
  }, [selectedMois]);

  // Fetch history when subtab, histoSite, or histoNbMois changes
  useEffect(() => {
    if (activeSubTab !== 'historique') return;

    let isMounted = true;
    async function loadHistory() {
      try {
        const [h45, h14, h9] = await Promise.all([
          db.getIsoScoreHistory(histoSite, 'ISO_45001', histoNbMois),
          db.getIsoScoreHistory(histoSite, 'ISO_14001', histoNbMois),
          db.getIsoScoreHistory(histoSite, 'ISO_9001', histoNbMois),
        ]);

        if (!isMounted) return;

        // Merge by month string
        const monthsSet = new Set<string>();
        h45.forEach(h => monthsSet.add(h.moisAnnee));
        h14.forEach(h => monthsSet.add(h.moisAnnee));
        h9.forEach(h => monthsSet.add(h.moisAnnee));

        const sortedMonths = Array.from(monthsSet).sort();

        const historyList = sortedMonths.map(m => {
          const s45 = h45.find(x => x.moisAnnee === m)?.pourcentage ?? 0;
          const s14 = h14.find(x => x.moisAnnee === m)?.pourcentage ?? 0;
          const s9 = h9.find(x => x.moisAnnee === m)?.pourcentage ?? 0;
          const minScore = Math.min(s45, s14, s9);

          return {
            moisAnnee: m,
            iso45001: s45,
            iso14001: s14,
            iso9001: s9,
            statutGlobal: getIsoScoreStatus(minScore),
          };
        });

        setScoresHistory(historyList);
      } catch (err) {
        console.error("Erreur lors du chargement de l'historique ISO:", err);
      }
    }

    loadHistory();
    return () => { isMounted = false; };
  }, [activeSubTab, histoSite, histoNbMois]);

  // Month navigation helpers
  const changeMonth = (delta: number) => {
    const [y, m] = selectedMois.split("-").map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    const ny = d.getFullYear();
    const nm = String(d.getMonth() + 1).padStart(2, "0");
    setSelectedMois(`${ny}-${nm}`);
  };

  const monthDisplayLabel = (() => {
    try {
      const [y, m] = selectedMois.split("-").map(Number);
      const d = new Date(y, m - 1, 1);
      return d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }).toUpperCase();
    } catch {
      return selectedMois;
    }
  })();

  // Consolidated Group Score (50% 45001, 30% 14001, 20% 9001)
  const consolidatedScore = scoresGroupe ? Math.round(
    scoresGroupe.iso45001.pourcentage * 0.5 +
    scoresGroupe.iso14001.pourcentage * 0.3 +
    scoresGroupe.iso9001.pourcentage * 0.2
  ) : 0;

  // Clause link navigation mapping
  const getClauseLinkTab = (clauseCode: string): { label: string; tab: string } | null => {
    if (clauseCode.includes('7.2')) return { label: "→ Voir les sensibilisations", tab: "safety-culture" };
    if (clauseCode.includes('7.4')) return { label: "→ Voir les dialogues", tab: "meeting" };
    if (clauseCode.includes('9.2')) return { label: "→ Voir les audits", tab: "audit" };
    if (clauseCode.includes('10.2') || clauseCode.includes('8.1') || clauseCode.includes('8.8')) return { label: "→ Voir le registre terrain", tab: "field-hub" };
    if (clauseCode.includes('9.1')) return { label: "→ Voir les données environnement", tab: "monthly-reports" };
    return null;
  };

  // Extract points forts (>=85) and axes d'amélioration (<70)
  const allGroupClauses = scoresGroupe ? [
    ...scoresGroupe.iso45001.byClause,
    ...scoresGroupe.iso14001.byClause,
    ...scoresGroupe.iso9001.byClause,
  ] : [];

  const pointsForts = allGroupClauses
    .filter(c => c.pourcentage >= 85)
    .slice(0, 4);

  const axesAmelioration = allGroupClauses
    .filter(c => c.pourcentage < 70)
    .slice(0, 4);

  // Recommendations for Chantier
  const selectedSiteScores = scoresSites[selectedSiteDetail];
  const siteRecommendations: string[] = [];

  if (selectedSiteScores) {
    const c45 = selectedSiteScores.iso45001.byClause;
    const c14 = selectedSiteScores.iso14001.byClause;

    const findClauseScore = (list: IsoClauseScore[], code: string) =>
      list.find(c => c.clauseId === code || c.clause === code)?.pourcentage ?? 100;

    if (findClauseScore(c45, '45001-7.2') < 70) {
      siteRecommendations.push("Intensifier les sensibilisations HSE — objectif 4/mois minimum");
    }
    if (findClauseScore(c45, '45001-9.2') < 70) {
      siteRecommendations.push("Planifier les audits terrain manquants avant fin de mois");
    }
    if (findClauseScore(c45, '45001-10.2') < 70) {
      siteRecommendations.push("Associer un plan d'action à chaque anomalie signalée");
    }
    if (findClauseScore(c45, '45001-8.8') < 50) {
      siteRecommendations.push("Encourager le signalement des quasi-accidents — zéro signalement ≠ zéro risque");
    }
    if (findClauseScore(c14, '14001-9.1') < 70) {
      siteRecommendations.push("Renseigner les relevés environnementaux hebdomadaires");
    }
    if (selectedSiteDetail === 'BOU-AZZER' && findClauseScore(c14, '14001-9.1') < 80) {
      siteRecommendations.push("⚠ Surveillance arsenic insuffisante — priorité absolue pour la conformité environnementale BOU-AZZER");
    }
  }

  const SITES_LIST: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Subtabs */}
      <div className="bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-700/50 backdrop-blur-md shadow-xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 rounded-2xl">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tighter uppercase italic">
                MOTEUR DE CERTIFICATION <span className="text-[#D4AF37]">ISO</span>
              </h2>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-0.5">
                Auditabilité Continue • ISO 45001 • ISO 14001 • ISO 9001
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="flex bg-slate-900/80 p-1.5 rounded-2xl border border-slate-700/60 w-full md:w-auto">
          <button
            onClick={() => setActiveSubTab('groupe')}
            className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
              activeSubTab === 'groupe'
                ? "bg-gradient-to-r from-[#B8960C] to-[#D4AF37] text-slate-950 shadow-lg shadow-[#D4AF37]/20 font-black"
                : "text-slate-400 hover:text-white"
            }`}
          >
            VUE GROUPE
          </button>
          <button
            onClick={() => setActiveSubTab('chantier')}
            className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
              activeSubTab === 'chantier'
                ? "bg-gradient-to-r from-[#B8960C] to-[#D4AF37] text-slate-950 shadow-lg shadow-[#D4AF37]/20 font-black"
                : "text-slate-400 hover:text-white"
            }`}
          >
            PAR CHANTIER
          </button>
          <button
            onClick={() => setActiveSubTab('historique')}
            className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
              activeSubTab === 'historique'
                ? "bg-gradient-to-r from-[#B8960C] to-[#D4AF37] text-slate-950 shadow-lg shadow-[#D4AF37]/20 font-black"
                : "text-slate-400 hover:text-white"
            }`}
          >
            HISTORIQUE
          </button>
          <button
            onClick={() => setActiveSubTab('analyse')}
            className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeSubTab === 'analyse'
                ? "bg-gradient-to-r from-[#B8960C] to-[#D4AF37] text-slate-950 shadow-lg shadow-[#D4AF37]/20 font-black"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Activity className="w-4 h-4" />
            ANALYSE HSE
          </button>
        </div>
      </div>

      {/* SOUS-ONGLET 1: VUE GROUPE */}
      {activeSubTab === 'groupe' && (
        <div className="space-y-8">
          {/* SECTION A — Sélecteur de mois */}
          <div className="bg-slate-800/40 p-4 rounded-3xl border border-slate-700/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => changeMonth(-1)}
                className="p-2.5 rounded-xl bg-slate-700/50 text-slate-200 hover:bg-slate-600 transition-all cursor-pointer"
                title="Mois précédent"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="text-center px-4">
                <span className="text-[10px] font-black uppercase text-[#D4AF37] tracking-widest block">
                  PERIODE D'AUDIT
                </span>
                <span className="text-lg font-black text-white tracking-wider">
                  {monthDisplayLabel}
                </span>
              </div>
              <button
                onClick={() => changeMonth(1)}
                className="p-2.5 rounded-xl bg-slate-700/50 text-slate-200 hover:bg-slate-600 transition-all cursor-pointer"
                title="Mois suivant"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <button
              onClick={() => {
                const now = new Date();
                setSelectedMois(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
              }}
              className="text-[9px] font-black uppercase tracking-widest px-4 py-2 bg-slate-700/40 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-600/40 transition-all cursor-pointer"
            >
              Mois Courant
            </button>
          </div>

          {/* SKELETON LOADER IF LOADING */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-slate-800/40 p-8 rounded-[2.5rem] border border-slate-700/50 animate-pulse space-y-4 flex flex-col items-center">
                  <div className="h-4 w-32 bg-slate-700 rounded-full" />
                  <div className="w-36 h-36 rounded-full border-8 border-slate-700 my-4" />
                  <div className="h-6 w-24 bg-slate-700 rounded-full" />
                </div>
              ))}
            </div>
          ) : scoresGroupe ? (
            <>
              {/* SECTION B — 3 Jauges ISO */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* ISO 45001 */}
                <div className="bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-700/50 backdrop-blur-md shadow-xl flex flex-col items-center text-center justify-between hover:border-[#D4AF37]/50 transition-all group">
                  <div>
                    <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30">
                      ISO 45001:2018
                    </span>
                    <h3 className="text-base font-black text-white uppercase tracking-wider mt-3">
                      SANTÉ & SÉCURITÉ AU TRAVAIL
                    </h3>
                  </div>

                  <CircularGauge
                    score={scoresGroupe.iso45001.pourcentage}
                    status={scoresGroupe.iso45001.status}
                    label="Score Conformité"
                  />

                  <div className="w-full space-y-4">
                    <div
                      className="px-4 py-2.5 rounded-xl border text-center font-black text-[10px] uppercase tracking-wider"
                      style={{
                        color: getIsoScoreColor(scoresGroupe.iso45001.status),
                        backgroundColor: `${getIsoScoreColor(scoresGroupe.iso45001.status)}15`,
                        borderColor: `${getIsoScoreColor(scoresGroupe.iso45001.status)}40`,
                      }}
                    >
                      STATUT : {getIsoScoreLabel(scoresGroupe.iso45001.status)}
                    </div>

                    <button
                      onClick={() => setActiveSubTab('chantier')}
                      className="w-full py-3 bg-slate-900/80 hover:bg-slate-900 text-slate-300 hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-widest border border-slate-700/60 transition-all cursor-pointer flex items-center justify-center gap-2 group-hover:border-[#D4AF37]/40"
                    >
                      Détail par Clause <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* ISO 14001 */}
                <div className="bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-700/50 backdrop-blur-md shadow-xl flex flex-col items-center text-center justify-between hover:border-emerald-500/50 transition-all group">
                  <div>
                    <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      ISO 14001:2015
                    </span>
                    <h3 className="text-base font-black text-white uppercase tracking-wider mt-3">
                      MANAGEMENT ENVIRONNEMENTAL
                    </h3>
                  </div>

                  <CircularGauge
                    score={scoresGroupe.iso14001.pourcentage}
                    status={scoresGroupe.iso14001.status}
                    label="Score Conformité"
                  />

                  <div className="w-full space-y-4">
                    <div
                      className="px-4 py-2.5 rounded-xl border text-center font-black text-[10px] uppercase tracking-wider"
                      style={{
                        color: getIsoScoreColor(scoresGroupe.iso14001.status),
                        backgroundColor: `${getIsoScoreColor(scoresGroupe.iso14001.status)}15`,
                        borderColor: `${getIsoScoreColor(scoresGroupe.iso14001.status)}40`,
                      }}
                    >
                      STATUT : {getIsoScoreLabel(scoresGroupe.iso14001.status)}
                    </div>

                    <button
                      onClick={() => setActiveSubTab('chantier')}
                      className="w-full py-3 bg-slate-900/80 hover:bg-slate-900 text-slate-300 hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-widest border border-slate-700/60 transition-all cursor-pointer flex items-center justify-center gap-2 group-hover:border-emerald-500/40"
                    >
                      Détail par Clause <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* ISO 9001 */}
                <div className="bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-700/50 backdrop-blur-md shadow-xl flex flex-col items-center text-center justify-between hover:border-blue-500/50 transition-all group">
                  <div>
                    <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-400 border border-blue-500/30">
                      ISO 9001:2015
                    </span>
                    <h3 className="text-base font-black text-white uppercase tracking-wider mt-3">
                      MANAGEMENT DE LA QUALITÉ
                    </h3>
                  </div>

                  <CircularGauge
                    score={scoresGroupe.iso9001.pourcentage}
                    status={scoresGroupe.iso9001.status}
                    label="Score Conformité"
                  />

                  <div className="w-full space-y-4">
                    <div
                      className="px-4 py-2.5 rounded-xl border text-center font-black text-[10px] uppercase tracking-wider"
                      style={{
                        color: getIsoScoreColor(scoresGroupe.iso9001.status),
                        backgroundColor: `${getIsoScoreColor(scoresGroupe.iso9001.status)}15`,
                        borderColor: `${getIsoScoreColor(scoresGroupe.iso9001.status)}40`,
                      }}
                    >
                      STATUT : {getIsoScoreLabel(scoresGroupe.iso9001.status)}
                    </div>

                    <button
                      onClick={() => setActiveSubTab('chantier')}
                      className="w-full py-3 bg-slate-900/80 hover:bg-slate-900 text-slate-300 hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-widest border border-slate-700/60 transition-all cursor-pointer flex items-center justify-center gap-2 group-hover:border-blue-500/40"
                    >
                      Détail par Clause <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* SECTION C — Tableau comparatif 5 chantiers */}
              <div className="bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-700/50 backdrop-blur-md shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" /> TABLEAU COMPARATIF DES CHANTIERS
                  </h3>
                  <span className="text-[10px] font-bold text-slate-400">
                    Calculé sur les données de {monthDisplayLabel}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[650px]">
                    <thead>
                      <tr className="border-b border-slate-700/60 text-[9px] font-black uppercase tracking-widest text-slate-400">
                        <th className="py-3 px-4">CHANTIER</th>
                        <th className="py-3 px-4 text-center">ISO 45001</th>
                        <th className="py-3 px-4 text-center">ISO 14001</th>
                        <th className="py-3 px-4 text-center">ISO 9001</th>
                        <th className="py-3 px-4 text-center">STATUT GLOBAL</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/40 text-xs font-bold text-slate-200">
                      {SITES_LIST.map(site => {
                        const siteData = scoresSites[site];
                        if (!siteData) return null;

                        const s45 = siteData.iso45001.pourcentage;
                        const s14 = siteData.iso14001.pourcentage;
                        const s9 = siteData.iso9001.pourcentage;
                        const minScore = Math.min(s45, s14, s9);
                        const globalStat = getIsoScoreStatus(minScore);

                        return (
                          <tr key={site} className="hover:bg-slate-700/30 transition-all">
                            <td className="py-3.5 px-4 font-black text-white flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                              {site}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span
                                className="px-3 py-1 rounded-full text-[10px] font-black"
                                style={{
                                  color: getIsoScoreColor(siteData.iso45001.status),
                                  backgroundColor: `${getIsoScoreColor(siteData.iso45001.status)}18`,
                                  border: `1px solid ${getIsoScoreColor(siteData.iso45001.status)}35`,
                                }}
                              >
                                {s45}%
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span
                                className="px-3 py-1 rounded-full text-[10px] font-black"
                                style={{
                                  color: getIsoScoreColor(siteData.iso14001.status),
                                  backgroundColor: `${getIsoScoreColor(siteData.iso14001.status)}18`,
                                  border: `1px solid ${getIsoScoreColor(siteData.iso14001.status)}35`,
                                }}
                              >
                                {s14}%
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span
                                className="px-3 py-1 rounded-full text-[10px] font-black"
                                style={{
                                  color: getIsoScoreColor(siteData.iso9001.status),
                                  backgroundColor: `${getIsoScoreColor(siteData.iso9001.status)}18`,
                                  border: `1px solid ${getIsoScoreColor(siteData.iso9001.status)}35`,
                                }}
                              >
                                {s9}%
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span
                                className="px-3.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider"
                                style={{
                                  color: getIsoScoreColor(globalStat),
                                  backgroundColor: `${getIsoScoreColor(globalStat)}20`,
                                  border: `1px solid ${getIsoScoreColor(globalStat)}40`,
                                }}
                              >
                                {getIsoScoreLabel(globalStat)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}

                      {/* GROUPE CONSOLIDÉ ROW */}
                      <tr className="bg-[#D4AF37]/10 border-t-2 border-[#D4AF37]/40">
                        <td className="py-4 px-4 font-black text-[#D4AF37] uppercase tracking-wider text-xs">
                          GROUPE CONSOLIDÉ
                        </td>
                        <td className="py-4 px-4 text-center font-black text-[#D4AF37]">
                          {scoresGroupe.iso45001.pourcentage}%
                        </td>
                        <td className="py-4 px-4 text-center font-black text-emerald-400">
                          {scoresGroupe.iso14001.pourcentage}%
                        </td>
                        <td className="py-4 px-4 text-center font-black text-blue-400">
                          {scoresGroupe.iso9001.pourcentage}%
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span
                            className="px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg"
                            style={{
                              color: getIsoScoreColor(getIsoScoreStatus(consolidatedScore)),
                              backgroundColor: `${getIsoScoreColor(getIsoScoreStatus(consolidatedScore))}25`,
                              border: `1px solid ${getIsoScoreColor(getIsoScoreStatus(consolidatedScore))}50`,
                            }}
                          >
                            {getIsoScoreLabel(getIsoScoreStatus(consolidatedScore))}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SECTION D — Résumé des points forts et axes d'amélioration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Points forts */}
                <div className="bg-emerald-950/30 border border-emerald-800/40 p-6 rounded-[2.5rem] space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
                      <CheckCircle className="w-5 h-5" />
                    </div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-emerald-400">
                      POINTS FORTS CE MOIS (≥ 85%)
                    </h4>
                  </div>

                  <div className="space-y-3">
                    {pointsForts.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">Aucune clause ≥ 85% identifiée ce mois.</p>
                    ) : (
                      pointsForts.map(pf => (
                        <div key={pf.clauseId} className="p-3 bg-emerald-900/20 rounded-2xl border border-emerald-800/30 flex items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-black uppercase text-emerald-400">
                              {pf.clauseId} • {pf.titre}
                            </span>
                            <p className="text-xs font-bold text-slate-200">
                              {pf.preuves.slice(0, 1).join(" • ") || "Conformité exemplaire"}
                            </p>
                          </div>
                          <span className="text-xs font-black text-emerald-400 bg-emerald-500/20 px-2.5 py-1 rounded-xl shrink-0">
                            {pf.pourcentage}%
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Axes d'amélioration */}
                <div className="bg-rose-950/30 border border-rose-800/40 p-6 rounded-[2.5rem] space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/30">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-rose-400">
                      AXES D'AMÉLIORATION (&lt; 70%)
                    </h4>
                  </div>

                  <div className="space-y-3">
                    {axesAmelioration.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">Toutes les clauses sont conformes (≥ 70%).</p>
                    ) : (
                      axesAmelioration.map(ax => (
                        <div key={ax.clauseId} className="p-3 bg-rose-900/20 rounded-2xl border border-rose-800/30 flex items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-black uppercase text-rose-400">
                              {ax.clauseId} • {ax.titre}
                            </span>
                            <p className="text-xs font-bold text-slate-200">
                              Action recommandée : Effectuer la saisie terrain manquante
                            </p>
                          </div>
                          <span className="text-xs font-black text-rose-400 bg-rose-500/20 px-2.5 py-1 rounded-xl shrink-0">
                            {ax.pourcentage}%
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION E — Score global groupe */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 rounded-[2.5rem] border border-[#D4AF37]/40 shadow-2xl space-y-6 relative overflow-hidden">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-700/60 pb-6">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] block">
                      SYNTHÈSE STRATÉGIQUE HIERARCHIQUE
                    </span>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight italic mt-1">
                      SCORE DE CONFORMITÉ ISO — GROUPE EXCELLENCE HSE
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-4xl font-black text-[#D4AF37]">{consolidatedScore}%</span>
                    {consolidatedScore >= 85 && (
                      <span className="px-4 py-2 bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37] rounded-2xl text-[10px] font-black uppercase tracking-widest animate-pulse shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                        ✓ GROUPE PRÊT POUR AUDIT ISO
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-2">
                  <div className="w-full h-5 bg-slate-900 rounded-full overflow-hidden p-1 border border-slate-700/80">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500 transition-all duration-1000 shadow-[0_0_15px_rgba(212,175,55,0.5)]"
                      style={{ width: `${Math.min(100, consolidatedScore)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-bold text-slate-400">
                    <span>Pondération : 45001 (50%) • 14001 (30%) • 9001 (20%)</span>
                    <span>Seuil Audit : 85%</span>
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-center pt-2">
                  Basé sur l'ensemble des données terrain synchronisées ce mois • Calculé le {new Date().toLocaleDateString('fr-FR')}
                </p>
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* SOUS-ONGLET 2: PAR CHANTIER */}
      {activeSubTab === 'chantier' && (
        <div className="space-y-8">
          {/* Site Selector */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {SITES_LIST.map(site => (
              <button
                key={site}
                onClick={() => setSelectedSiteDetail(site)}
                className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer whitespace-nowrap ${
                  selectedSiteDetail === site
                    ? "bg-[#D4AF37] text-slate-950 shadow-lg shadow-[#D4AF37]/20 font-black"
                    : "bg-slate-800/60 text-slate-400 hover:text-white border border-slate-700/50"
                }`}
              >
                CHANTIER : {site}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="p-8 bg-slate-800/40 rounded-[2.5rem] border border-slate-700/50 animate-pulse text-center text-slate-400">
              Calcul des scores du chantier {selectedSiteDetail}...
            </div>
          ) : selectedSiteScores ? (
            <>
              {/* SECTION A — Score global du chantier */}
              <div className="bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-700/50 backdrop-blur-md shadow-xl grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase text-[#D4AF37] tracking-widest">
                    EXPLOITATION TERRAIN
                  </span>
                  <h3 className="text-2xl font-black text-white uppercase italic">
                    SITE {selectedSiteDetail}
                  </h3>
                  <p className="text-[10px] font-bold text-slate-400">
                    Période d'évaluation : {monthDisplayLabel}
                  </p>
                </div>

                <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-700/60 text-center">
                  <span className="text-[9px] font-black uppercase text-slate-400 block mb-1">ISO 45001</span>
                  <span className="text-2xl font-black text-[#D4AF37]">{selectedSiteScores.iso45001.pourcentage}%</span>
                </div>

                <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-700/60 text-center">
                  <span className="text-[9px] font-black uppercase text-slate-400 block mb-1">ISO 14001</span>
                  <span className="text-2xl font-black text-emerald-400">{selectedSiteScores.iso14001.pourcentage}%</span>
                </div>

                <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-700/60 text-center">
                  <span className="text-[9px] font-black uppercase text-slate-400 block mb-1">ISO 9001</span>
                  <span className="text-2xl font-black text-blue-400">{selectedSiteScores.iso9001.pourcentage}%</span>
                </div>
              </div>

              {/* SECTION B — Détail clause par clause */}
              <div className="space-y-6">
                {[
                  { title: "ISO 45001:2018 — SANTÉ & SÉCURITÉ AU TRAVAIL", key: "ISO_45001", data: selectedSiteScores.iso45001 },
                  { title: "ISO 14001:2015 — MANAGEMENT ENVIRONNEMENTAL", key: "ISO_14001", data: selectedSiteScores.iso14001 },
                  { title: "ISO 9001:2015 — MANAGEMENT DE LA QUALITÉ", key: "ISO_9001", data: selectedSiteScores.iso9001 },
                ].map(norm => {
                  const isExpanded = expandedNorms[norm.key] ?? true;

                  return (
                    <div key={norm.key} className="bg-slate-800/50 rounded-[2.5rem] border border-slate-700/50 overflow-hidden shadow-xl">
                      <button
                        onClick={() => setExpandedNorms(prev => ({ ...prev, [norm.key]: !prev[norm.key] }))}
                        className="w-full p-6 flex items-center justify-between bg-slate-800/80 hover:bg-slate-800 transition-all text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <Award className="w-5 h-5 text-[#D4AF37]" />
                          <h3 className="text-sm font-black text-white uppercase tracking-wider">
                            {norm.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-4">
                          <span
                            className="px-3 py-1 rounded-full text-[10px] font-black"
                            style={{
                              color: getIsoScoreColor(norm.data.status),
                              backgroundColor: `${getIsoScoreColor(norm.data.status)}20`,
                            }}
                          >
                            Score : {norm.data.pourcentage}%
                          </span>
                          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="p-6 space-y-4 border-t border-slate-700/50">
                          {norm.data.byClause.map(clause => {
                            const linkInfo = getClauseLinkTab(clause.clauseId || clause.clause);

                            return (
                              <div key={clause.clauseId} className="p-5 bg-slate-900/60 rounded-2xl border border-slate-700/60 space-y-3">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                                  <div>
                                    <span className="text-[10px] font-black uppercase text-[#D4AF37]">
                                      {clause.clauseId}
                                    </span>
                                    <h4 className="text-sm font-black text-white">
                                      {clause.titre}
                                    </h4>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <span className="text-xs font-black text-slate-300">
                                      {clause.scoreObtenu} / {clause.pointsMax} pts
                                    </span>
                                    <span
                                      className="px-3 py-1 rounded-xl text-[9px] font-black uppercase"
                                      style={{
                                        color: getIsoScoreColor(clause.status),
                                        backgroundColor: `${getIsoScoreColor(clause.status)}20`,
                                        border: `1px solid ${getIsoScoreColor(clause.status)}40`,
                                      }}
                                    >
                                      {clause.status} ({clause.pourcentage}%)
                                    </span>
                                  </div>
                                </div>

                                {/* Progress Bar */}
                                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all duration-700"
                                    style={{
                                      width: `${clause.pourcentage}%`,
                                      backgroundColor: getIsoScoreColor(clause.status),
                                    }}
                                  />
                                </div>

                                {/* Preuves */}
                                <div className="space-y-1 pt-1">
                                  <p className="text-[9px] font-black uppercase text-slate-400">Preuves terrain enregistrées :</p>
                                  <ul className="list-disc pl-4 text-xs text-slate-300 font-semibold space-y-0.5">
                                    {clause.preuves.map((prv, pIdx) => (
                                      <li key={pIdx}>{prv}</li>
                                    ))}
                                  </ul>
                                </div>

                                {/* Link to platform module */}
                                {linkInfo && (
                                  <div className="pt-2">
                                    <button
                                      onClick={() => onNavigate(linkInfo.tab)}
                                      className="text-[10px] font-black text-[#D4AF37] hover:underline flex items-center gap-1 cursor-pointer"
                                    >
                                      {linkInfo.label}
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* SECTION C — Recommandations personnalisées */}
              <div className="bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-700/50 backdrop-blur-md shadow-xl space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> RECOMMANDATIONS D'ACTION POUR LE SITE {selectedSiteDetail}
                </h3>

                {siteRecommendations.length === 0 ? (
                  <p className="text-xs text-slate-300 font-semibold italic">
                    ✔ Aucune action prioritaire urgente : les indicateurs du site {selectedSiteDetail} respectent les exigences de conformité ISO.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {siteRecommendations.map((rec, rIdx) => (
                      <div key={rIdx} className="p-3 bg-amber-950/20 border border-amber-800/30 rounded-2xl flex items-center gap-3 text-xs font-bold text-amber-200">
                        <span className="text-amber-400 font-black">●</span>
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* SOUS-ONGLET 3: HISTORIQUE */}
      {activeSubTab === 'historique' && (
        <div className="space-y-8">
          {/* Controls */}
          <div className="bg-slate-800/40 p-4 rounded-3xl border border-slate-700/50 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Site :</span>
              <select
                value={histoSite}
                onChange={(e) => setHistoSite(e.target.value as any)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-xs font-black text-white"
              >
                <option value="TOUS">TOUS LES CHANTIERS (GROUPE)</option>
                {SITES_LIST.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Période :</span>
              <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-700">
                {[3, 6, 12].map(nb => (
                  <button
                    key={nb}
                    onClick={() => setHistoNbMois(nb as any)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black cursor-pointer ${
                      histoNbMois === nb
                        ? "bg-[#D4AF37] text-slate-950 font-black"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {nb} mois
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION A — Graphique d'évolution */}
          <div className="bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-700/50 backdrop-blur-md shadow-xl space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
              <ChartArea className="w-4 h-4" /> ÉVOLUTION DES SCORES DE CONFORMITÉ ISO ({histoNbMois} DERNIERS MOIS)
            </h3>

            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scoresHistory} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="moisAnnee" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={10} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "1rem", color: "#fff" }}
                  />
                  <ReferenceLine y={85} stroke="#D4AF37" strokeDasharray="4 4" label={{ value: "Seuil Audit (85%)", fill: "#D4AF37", fontSize: 10, position: "top" }} />
                  <Line type="monotone" dataKey="iso45001" name="ISO 45001" stroke="#D4AF37" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="iso14001" name="ISO 14001" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="iso9001" name="ISO 9001" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* SECTION B — Tableau historique */}
          <div className="bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-700/50 backdrop-blur-md shadow-xl space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
              <History className="w-4 h-4" /> RELEVÉ HISTORIQUE MENSUEL
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-700/60 text-[9px] font-black uppercase tracking-widest text-slate-400">
                    <th className="py-3 px-4">MOIS</th>
                    <th className="py-3 px-4 text-center">ISO 45001</th>
                    <th className="py-3 px-4 text-center">ISO 14001</th>
                    <th className="py-3 px-4 text-center">ISO 9001</th>
                    <th className="py-3 px-4 text-center">TENDANCE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/40 text-xs font-bold text-slate-200">
                  {scoresHistory.map((row, idx) => {
                    const prevRow = scoresHistory[idx - 1]; // sorted ascending chronologically
                    const currAvg = (row.iso45001 + row.iso14001 + row.iso9001) / 3;
                    const prevAvg = prevRow ? (prevRow.iso45001 + prevRow.iso14001 + prevRow.iso9001) / 3 : currAvg;
                    const diff = currAvg - prevAvg;

                    let trendIcon = <span className="text-slate-400">→ Stable</span>;
                    if (diff > 2) trendIcon = <span className="text-emerald-400 font-black">↑ Amélioration (+{Math.round(diff)} pts)</span>;
                    else if (diff < -2) trendIcon = <span className="text-rose-400 font-black">↓ Baisse ({Math.round(diff)} pts)</span>;

                    const isCurrentMonth = row.moisAnnee === selectedMois;

                    return (
                      <tr
                        key={row.moisAnnee}
                        className={`transition-all ${isCurrentMonth ? "bg-[#D4AF37]/15 border-[#D4AF37]/40" : "hover:bg-slate-700/30"}`}
                      >
                        <td className="py-3.5 px-4 font-black text-white">
                          {row.moisAnnee} {isCurrentMonth && <span className="text-[9px] text-[#D4AF37] font-black uppercase ml-2">(Mois actif)</span>}
                        </td>
                        <td className="py-3.5 px-4 text-center font-black text-[#D4AF37]">{row.iso45001}%</td>
                        <td className="py-3.5 px-4 text-center font-black text-emerald-400">{row.iso14001}%</td>
                        <td className="py-3.5 px-4 text-center font-black text-blue-400">{row.iso9001}%</td>
                        <td className="py-3.5 px-4 text-center">{trendIcon}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SOUS-ONGLET 4: ANALYSE HSE */}
      {activeSubTab === 'analyse' && (
        <div className="space-y-8">
          {/* HEADER D'ANALYSE */}
          <div className="bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-700/50 backdrop-blur-md shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="text-lg font-black text-white tracking-wider uppercase italic">
                  RAPPORT D'ANALYSE HSE EXCELLENCE
                </h3>
              </div>
              <p className="text-xs text-slate-300 font-bold">
                Semaine du {hseReport ? new Date(hseReport.periodeDebut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '...'} au {hseReport ? new Date(hseReport.periodeFin).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '...'}
              </p>
              <p className="text-[10px] text-slate-400 font-semibold">
                Basé sur {hseReport?.nbSaisiesAnalysees ?? 0} saisies analysées • Généré le {hseReport ? new Date(hseReport.dateGeneration).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '...'}
              </p>
              {hseReport?.dataInsuffisante && (
                <div className="inline-flex items-center gap-2 bg-amber-950/60 border border-amber-700/80 text-amber-300 px-3 py-1.5 rounded-xl text-xs font-bold mt-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>DONNÉES INSUFFISANTES — Continuez les saisies terrain pour activer l'analyse automatique approfondie.</span>
                </div>
              )}
            </div>

            <button
              onClick={loadHseReport}
              disabled={reportLoading}
              className="px-4 py-2.5 bg-slate-700/60 hover:bg-slate-700 text-white text-xs font-black rounded-xl border border-slate-600/60 transition-all cursor-pointer flex items-center gap-2 shrink-0 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 text-[#D4AF37] ${reportLoading ? "animate-spin" : ""}`} />
              <span>Actualiser le Rapport</span>
            </button>
          </div>

          {/* SKELETON LOADING STATE */}
          {reportLoading && !hseReport ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-48 bg-slate-800/40 rounded-[2.5rem] border border-slate-700/50" />
              <div className="h-48 bg-slate-800/40 rounded-[2.5rem] border border-slate-700/50" />
            </div>
          ) : hseReport ? (
            <>
              {/* SECTION 1 — SIGNAUX DÉTECTÉS */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4" /> SIGNAUX DÉTECTÉS ({hseReport.signaux.length})
                  </h3>
                  <span className="text-[10px] text-slate-400 font-bold italic">
                    Exigence minimale : 2 preuves datées par signal
                  </span>
                </div>

                {hseReport.signaux.length === 0 ? (
                  <div className="bg-emerald-950/30 border border-emerald-700/50 p-8 rounded-[2.5rem] text-center space-y-2">
                    <CheckCircle className="w-10 h-10 text-emerald-400 mx-auto" />
                    <h4 className="text-sm font-black text-emerald-300 uppercase">
                      ✓ Aucun signal d'alerte détecté cette semaine
                    </h4>
                    <p className="text-xs text-slate-300">
                      Toutes les observations terrain, anomalies et sensibilisations respectent les exigences de sécurité HSE. Continuez sur cette lancée !
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {hseReport.signaux.map((sig) => {
                      let badgeStyle = "bg-blue-900/50 text-blue-400 border-blue-700";
                      let cardBorder = "border-blue-800/40 bg-slate-800/50";
                      if (sig.niveau === 'CRITIQUE') {
                        badgeStyle = "bg-red-900/50 text-red-400 border-red-700 animate-pulse";
                        cardBorder = "border-red-800/60 bg-red-950/15";
                      } else if (sig.niveau === 'ALERTE') {
                        badgeStyle = "bg-orange-900/50 text-orange-400 border-orange-700";
                        cardBorder = "border-orange-800/60 bg-orange-950/15";
                      } else if (sig.niveau === 'ATTENTION') {
                        badgeStyle = "bg-amber-900/50 text-amber-400 border-amber-700";
                        cardBorder = "border-amber-800/60 bg-amber-950/15";
                      }

                      return (
                        <div
                          key={sig.id}
                          className={`p-6 rounded-[2.5rem] border ${cardBorder} backdrop-blur-md shadow-xl space-y-4 transition-all hover:border-[#D4AF37]/40`}
                        >
                          {/* Badges line */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border ${badgeStyle}`}>
                              {sig.niveau}
                            </span>
                            <span className="px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider bg-slate-700/60 text-slate-300 border border-slate-600/60">
                              {sig.categorie}
                            </span>
                            <span className="px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40">
                              {sig.chantier}
                            </span>
                          </div>

                          {/* Titre & Description */}
                          <div>
                            <h4 className="text-sm font-black text-white">{sig.titre}</h4>
                            <p className="text-xs text-slate-300 mt-1 font-medium">{sig.description}</p>
                          </div>

                          {/* Preuves (Min 2) */}
                          <div className="p-4 bg-slate-900/70 rounded-2xl border border-slate-700/60 space-y-2">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                              PREUVES ENREGISTRÉES ({sig.preuves.length}) :
                            </span>
                            <div className="space-y-1.5">
                              {sig.preuves.map((prv, pIdx) => (
                                <div key={pIdx} className="text-xs text-slate-300 font-medium flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-1.5 last:border-b-0 last:pb-0">
                                  <div className="flex items-start gap-2 max-w-full">
                                    <span className="text-[#D4AF37] font-black">●</span>
                                    <span>
                                      <strong className="text-slate-200">{prv.date}</strong> — {prv.source} : <em className="text-slate-400">"{prv.observation}"</em>
                                    </span>
                                  </div>
                                  {prv.targetTab && (
                                    <button
                                      onClick={() => onNavigate(prv.targetTab!)}
                                      className="text-[10px] font-black text-[#D4AF37] hover:underline cursor-pointer shrink-0 ml-auto"
                                    >
                                      → Voir dans la plateforme
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Recommandations */}
                          <div className="p-4 bg-emerald-950/20 border border-emerald-800/40 rounded-2xl space-y-1">
                            <span className="text-[10px] font-black uppercase text-emerald-400 tracking-wider block">
                              RECOMMANDATION D'ACTION :
                            </span>
                            <p className="text-xs text-emerald-200 font-bold">
                              {sig.recommendation}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* SECTION 2 — POINTS POSITIFS */}
              {hseReport.pointsPositifs.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" /> POINTS POSITIFS CE MOIS ({hseReport.pointsPositifs.length})
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {hseReport.pointsPositifs.map((pp, idx) => (
                      <div key={idx} className="p-4 bg-emerald-950/20 border border-emerald-800/40 rounded-2xl flex items-start gap-3">
                        <div className="p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/30 text-[#D4AF37] shrink-0 font-black">
                          ✓
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-black text-white">{pp.titre}</h4>
                            <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[9px] font-black rounded-lg shrink-0">
                              {pp.valeur}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 font-medium">{pp.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 3 — TENDANCES 30 JOURS */}
              {hseReport.tendances.length > 0 && (
                <div className="bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-700/50 backdrop-blur-md shadow-xl space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" /> TENDANCES 30 JOURS
                  </h3>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[500px]">
                      <thead>
                        <tr className="border-b border-slate-700/60 text-[9px] font-black uppercase tracking-widest text-slate-400">
                          <th className="py-3 px-4">INDICATEUR</th>
                          <th className="py-3 px-4 text-center">VALEUR ACTUELLE</th>
                          <th className="py-3 px-4 text-center">VALEUR PRÉCÉDENTE</th>
                          <th className="py-3 px-4 text-center">TENDANCE</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-700/40 text-xs font-bold text-slate-200">
                        {hseReport.tendances.map((t, idx) => {
                          const isAnomalies = t.indicateur.toLowerCase().includes('anomalie');
                          let isGood = t.tendance === 'HAUSSE' && !isAnomalies;
                          if (isAnomalies && t.tendance === 'BAISSE') isGood = true;
                          if (isAnomalies && t.tendance === 'HAUSSE') isGood = false;

                          let badgeColor = "text-slate-400 bg-slate-700/40";
                          let symbol = "→";
                          if (t.tendance === 'HAUSSE') {
                            symbol = "↑";
                            badgeColor = isGood ? "text-emerald-400 bg-emerald-500/20 border border-emerald-500/30" : "text-rose-400 bg-rose-500/20 border border-rose-500/30";
                          } else if (t.tendance === 'BAISSE') {
                            symbol = "↓";
                            badgeColor = isGood ? "text-emerald-400 bg-emerald-500/20 border border-emerald-500/30" : "text-amber-400 bg-amber-500/20 border border-amber-500/30";
                          }

                          return (
                            <tr key={idx} className="hover:bg-slate-700/30 transition-all">
                              <td className="py-3.5 px-4 font-black text-white">
                                {t.indicateur}
                                <p className="text-[10px] text-slate-400 font-normal italic mt-0.5">{t.commentaire}</p>
                              </td>
                              <td className="py-3.5 px-4 text-center font-black text-[#D4AF37]">
                                {t.valeurActuelle} {t.unite}
                              </td>
                              <td className="py-3.5 px-4 text-center font-medium text-slate-400">
                                {t.valeurPrecedente} {t.unite}
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase ${badgeColor}`}>
                                  {symbol} {t.tendance}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SECTION 4 — SNAPSHOT SCORES ISO */}
              {hseReport.scoreIsoSemaine && (
                <div className="bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-700/50 backdrop-blur-md shadow-xl space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
                    <Award className="w-4 h-4" /> SNAPSHOT CONFORMITÉ ISO SEMAINE
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-700/60 text-center space-y-1">
                      <span className="text-[9px] font-black uppercase text-slate-400 block">ISO 45001</span>
                      <span className="text-2xl font-black text-[#D4AF37]">{hseReport.scoreIsoSemaine.iso45001}%</span>
                    </div>
                    <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-700/60 text-center space-y-1">
                      <span className="text-[9px] font-black uppercase text-slate-400 block">ISO 14001</span>
                      <span className="text-2xl font-black text-emerald-400">{hseReport.scoreIsoSemaine.iso14001}%</span>
                    </div>
                    <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-700/60 text-center space-y-1">
                      <span className="text-[9px] font-black uppercase text-slate-400 block">ISO 9001</span>
                      <span className="text-2xl font-black text-blue-400">{hseReport.scoreIsoSemaine.iso9001}%</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}

