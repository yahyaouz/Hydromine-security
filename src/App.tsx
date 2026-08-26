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
  BarChart2,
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
  FolderOpen,
  Paperclip,
  ChevronUp,
  Upload,
  X,
  Target,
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
import { auth, db as firestore, storage } from "./lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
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
  generateIsoAuditPdf,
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
  RisqueRegistre,
  ObjectifCible,
  NiveauProbabilite,
  NiveauGravite,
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
  IsoObligation,
  ObligationFrequence,
  ObligationStatut,
  ObligationEcheance,
  DocumentIso,
  DocCategorie,
  DocStatut,
  RevueDirection,
  DecisionRevueDirection,
} from "./types";
import { DOCUMENTS_OBLIGATOIRES, getDocumentsManquants, DocumentTemplate, calculerDateRevision } from "./constants/documentsObligatoires";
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
import arrierePlan from "./assets/images/arriere_plan.webp";
import bannerExcellence from "./assets/images/Banner excellence.jpg";

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
const THEMES = [
  "Gestion des parois et purge (Puits/Galeries)",
  "Risques Gaz : CO, NO2 et m√©thane au fond",
  "Ventilation : Circuit d'air et barrages",
  "Manipulation des explosifs et tirs de mine",
  "Consignation et Lock-Out √©lectrique",
  "Circulation des engins en rampe et galeries",
  "Sout√®nement : Boulonnage, Grillage et Gunitage",
  "Incendie au fond : Utilisation des auto-sauveteurs",
  "Stabilit√© des haldes et versements",
  "Travail en hauteur sur √©chelles et plateformes",
  "Manutention manuelle et ergonomie en milieu exigu",
  "Risques li√©s aux convoyeurs et points rentrants",
  "Signalisation et communication au fond (Radio/Codes)",
  "Lutte contre la poussi√®re : Abattage et Arrosage",
  "Premiers secours en milieu souterrain",
  "Gestion des effluents et huiles usag√©es",
  "V√©rification des engins avant poste (Prise en main)",
  "Consignes en cas de perte de visibilit√© (Fum√©e/Poussi√®re)",
  "S√©curit√© du personnel en zone de tir",
  "Gestion des d√©chets et propret√© des galeries",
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
            ‚Üê
          </button>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Page {currentPage} / {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 disabled:opacity-30"
          >
            ‚Üí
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
  const [successMessage, setSuccessMessage] = useState("Op√©ration transmise avec succ√®s");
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
        const banReason = docSnap.data().reason || "Non sp√©cifi√©e";
        auth.signOut().then(() => {
          alert(`Votre acc√®s a √©t√© r√©voqu√© par l'administration. Raison: ${banReason}`);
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

  // --- TRA√áABILIT√â INT√âGRALE EXCELLENCE HSE ---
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

  // 2. Tra√ßabilit√© globale de tous les clics sur les boutons / √©l√©ments interactifs de la plateforme
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      if (!user || !user.id) return;
      const target = e.target as HTMLElement;
      if (!target) return;
      
      const clickable = target.closest("button, a, [role='button']");
      if (clickable) {
        const textValue = (clickable.textContent || "").trim().substring(0, 40);
        const elementId = clickable.id || clickable.className?.split(" ")[0] || "element";
        trackActivity("CLIC_ACTION", `Clic sur l'√©l√©ment : "${textValue}" (ID/Classe: ${elementId})`);
      }
    };
    document.addEventListener("click", handleGlobalClick);
    return () => document.removeEventListener("click", handleGlobalClick);
  }, [user?.id]);

  // 3. Compteur actif et synchronisation des minutes pass√©es sur l'App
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

  // 4. D√©tecteur de texte et analyse cyber-vigilance en temps r√©el (Key logging / Draft Scanner)
  useEffect(() => {
    if (!user || !user.id) return;

    const handleInput = (e: Event) => {
      const target = e.target as HTMLInputElement | HTMLTextAreaElement;
      if (!target || !target.tagName || !["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (target.type === "password") return;
      
      const val = target.value;
      const fieldId = target.id || target.name || "champ_formulaire";
      
      // D√©tection de menaces √† la vol√©e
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
            detail: `üõ°Ô∏è CYBER-VIGILE : Tentative d'injection bloqu√©e ou suspect√©e dans "${fieldId}"` 
          }));
        }).catch(err => console.error("Error logging security threat:", err));
      }
      
      // Stockage de la saisie en cours d'√©criture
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
        new Notification("ALERTE S√âCURIT√â CRITIQUE", {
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
    triggerSuccess("Synchronisation des donn√©es HSE termin√©e avec succ√®s !");
  };

  const isUserAdmin = !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));
  const isSuperAdmin = !!(user && ((user as any).actualRole === "SUPER_ADMIN" || (user.role as string) === "SUPER_ADMIN" || (user as any).email === "yahyaouzrirou@gmail.com" || user.name === "Ouzrirou Yahya"));
  const isDirectionAllowed = isSuperAdmin || !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "ADMIN_HSE"));

  useEffect(() => {
    if (activeTab === "direction" && !isDirectionAllowed) {
      setActiveTab("home");
    }
  }, [activeTab, isDirectionAllowed]);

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
              new Notification("Nouvelle demande d'acc√®s", {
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
              new Notification("‚ö†Ô∏è MESSAGE CRITIQUE EXCELLENCE", {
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
    setSuccessMessage(msg || "Op√©ration transmise avec succ√®s");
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
            <h4 className="font-bold text-xs uppercase tracking-widest text-red-100 font-sans">Alerte S√©curit√© HSE</h4>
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
                ? "Mode local actif. Vos rapports sont enregistr√©s sur votre appareil." 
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
          className={`h-24 px-4 flex items-center justify-center relative overflow-hidden transition-all duration-300 border-b border-[#D4AF37]/30 w-[calc(100%+1px)] -mr-px z-30`}
          style={{
            backgroundImage: `url(${bannerExcellence})`,
            backgroundSize: "cover",
            backgroundPosition: "left center",
          }}
        >
          <div className="absolute inset-0 bg-white/20 backdrop-blur-[0.5px] z-0" />

          <div
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? "Masquer le menu" : "Afficher le menu"}
            className="flex items-center justify-center overflow-hidden transition-all cursor-pointer hover:opacity-90 active:scale-95 h-16 w-full z-10 relative"
          >
            <img
              src={excellenceLogo}
              alt="Excellence Logo"
              className="h-14 max-h-full w-auto object-contain logo-cinematic transition-all filter drop-shadow-md"
            />
          </div>

          {sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(false)}
              title="Masquer le menu"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-xl transition-all active:scale-95 z-20 cursor-pointer flex items-center justify-center bg-white/85 hover:bg-white text-slate-700 hover:text-slate-900 border border-[#D4AF37]/40 shadow-sm backdrop-blur-md"
            >
              <PanelLeftClose className="w-4.5 h-4.5" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar group">
          {sidebarOpen ? (
            <p className="sidebar-category">PILOTAGE & STRAT√âGIE</p>
          ) : (
            <div className="mx-4 my-2 border-t border-white/10" />
          )}
          {isDirectionAllowed && (
            <SidebarNavItem
              active={activeTab === "direction"}
              icon={<BarChart2 />}
              label="Direction"
              onClick={() => setActiveTab("direction")}
              iconColor="text-[#D4AF37]"
              teslaMode={teslaMode}
              sidebarOpen={sidebarOpen}
            />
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
            label="Pr√©sentations"
            onClick={() => setActiveTab("monthly-reports")}
            iconColor="text-blue-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />

          {sidebarOpen ? (
            <p className="sidebar-category">OP√âRATIONS TERRAIN</p>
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
            label="Dialogues de s√©curit√©"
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
            label="Score S√©curit√©"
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
            label="R√©f√©rentiel L√©gal"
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
          <SidebarNavItem
            active={activeTab === "documents"}
            icon={<FolderOpen />}
            label="Gestion Documentaire"
            onClick={() => setActiveTab("documents")}
            iconColor="text-amber-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "risks"}
            icon={<ShieldAlert />}
            label="Registre des Risques"
            onClick={() => setActiveTab("risks")}
            iconColor="text-rose-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "objectifs"}
            icon={<Target />}
            label="Objectifs & Cibles"
            onClick={() => setActiveTab("objectifs")}
            iconColor="text-sky-400"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          {isSuperAdmin && (
            <SidebarNavItem
              active={activeTab === "settings"}
              icon={<Settings />}
              label="Param√®tres"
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
                title="Se d√©connecter"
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
              title="Se d√©connecter"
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
          className="dashboard-header h-24 border-b flex items-center justify-between px-8 sticky top-0 z-40 transition-all duration-500 overflow-hidden relative text-white border-[#D4AF37]/30"
          style={{
            backgroundImage: `url(${bannerExcellence})`,
            backgroundSize: "cover",
            backgroundPosition: "left center",
          }}
        >
          <div className="absolute inset-0 bg-white/20 backdrop-blur-[0.5px] z-0 pointer-events-none" />
          <div className="flex items-center gap-6 relative z-10">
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
                  <span className="font-tech text-amber-500 font-bold">MODE NUIT üåô</span>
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
                title={forceDesktop ? "Retourner √† la version Mobile" : "Forcer la version Ordinateur (Desktop)"}
              >
                {forceDesktop ? (
                  <>
                    <Smartphone className="w-3.5 h-3.5" />
                    <span className="font-bold">VERSION MOBILE üì±</span>
                  </>
                ) : (
                  <>
                    <Monitor className="w-3.5 h-3.5" />
                    <span className="font-bold">VERSION ORDINATEUR üíª</span>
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
                      üì± APPARENCE MOBILE D√âTECT√âE
                    </h4>
                    <p className="text-[10px] sm:text-[11px] leading-relaxed font-semibold opacity-90">
                      Pour une visibilit√© parfaite et sans distorsion de toutes vos dashboards, activez le <strong>Mode Bureau (Version Ordinateur)</strong> directement dans l'application.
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
                      Nouveau Dialogue S√©curit√©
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
            {activeTab === "iso" && <CertificationIsoModule onNavigate={(tab) => setActiveTab(tab)} teslaMode={teslaMode} />}
            {activeTab === "documents" && <DocumentsModule />}
            {activeTab === "risks" && <RegistreRisquesModule />}
            {activeTab === "objectifs" && <ObjectifsCiblesModule />}
            {activeTab === "direction" && isDirectionAllowed && <DirectionDashboard user={user} />}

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
                  ‚úï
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
                                    RE√áU LE {new Date(msg.dateEnvoi).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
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
                        Seul le Directeur HSE (**Yahya Ouzrirou**) a les acc√®s
                        requis pour ex√©cuter la suppression d√©finitive des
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
                    {/* Block 1: Demandes de cr√©ation de compte en attente */}
                    <div className="space-y-3 pb-6 border-b border-dashed border-slate-200">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-[#E82127]">
                          Demandes de cr√©ation de compte ({pendingRequests.length})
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
                            Tous les collaborateurs ont √©t√© approuv√©s par l'administration.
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
                                    if (confirm(`√ätes-vous s√ªr de vouloir refuser et supprimer le compte de ${account.name} ?`)) {
                                      await db.rejectUser(account.uid);
                                      triggerSuccess(`Demande de ${account.name} rejet√©e.`);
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
                                    triggerSuccess(`Compte approuv√© ‚Äî ${account.name} a √©t√© activ√© sur ${account.site}`);
                                    db.logAuditEvent("APPROBATION_COMPTE", `${account.name} (${account.uid}) activ√© pour site ${account.site}`);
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
                              Pr√™t pour audit !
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
                                  Cr√©√© par: **{audit.auditeur}** (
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
                                        "Demande de suppression rejet√©e.",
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
                                        "Voulez-vous valider la suppression ? Cette visite sera envoy√©e vers la Corbeille HSE.",
                                      )
                                    ) {
                                      await db.deleteAudit(audit.id, user.name);
                                      triggerSuccess(
                                        "Visite d√©plac√©e vers la Corbeille HSE.",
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
                <p className="text-[8px] font-black text-rose-600 uppercase tracking-widest mt-1 font-mono">S√âCURIT√â SANS ACCIDENT</p>
              </div>

              {/* Message Content Area */}
              <div className="p-6 md:p-8 space-y-6 overflow-y-auto">
                <div className="space-y-2 text-center animate-fade-in">
                  <span className="text-[9px] font-black uppercase font-mono px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-100">
                    CONSIGNE OFFICIELLE ‚Ä¢ {activeMsgDetail.importance}
                  </span>
                  <h3 className="text-base font-black uppercase text-slate-900 tracking-tight leading-snug">
                    {activeMsgDetail.titre}
                  </h3>
                  <p className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                    RE√áU LE {new Date(activeMsgDetail.dateEnvoi).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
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
                      R√©diger votre r√©ponse √† l'administration
                    </label>
                    <textarea
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="√âcrivez votre message en fran√ßais simple..."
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
                            setReplySuccess("‚úì R√©ponse transmise avec succ√®s √† l'administration");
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
                        TRANSMETTRE LA R√âPONSE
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
                    R√âPONDRE √Ä CE MESSAGE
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
                    triggerSuccess("Accus√© de r√©ception enregistr√©.");
                  }}
                  className="flex-1 bg-slate-900 hover:bg-black text-white text-[10px] font-black uppercase tracking-widest py-3 rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  ACCUSER R√âCEPTION ET FERMER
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
          message: "üîí Action Cl√¥tur√©e : Seul un Administrateur HSE (ADMIN) poss√®de les permissions requises pour annuler la cl√¥ture d'une action.",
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
        message: "L'administrateur a r√©ouvert l'action avec succ√®s.",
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
      setNotification({ show: true, message: "Le responsable d√©sign√© est obligatoire.", type: "error" });
      return;
    }
    if (!newDelai) {
      setNotification({ show: true, message: "L'√©ch√©ance de d√©lai est obligatoire.", type: "error" });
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
      message: "Action corrective (CAPA) manuelle cr√©√©e avec succ√®s dans le registre centralis√© !",
      type: "success"
    });
    refresh();
  };

  // 2. Closure Written Comment Submit Handler
  const handleClosureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!closureComment.trim() || closureComment.trim().length < 5) {
      setClosureError("Une preuve de cl√¥ture avec un commentaire √©crit d'au moins 5 caract√®res est obligatoire pour fermer l'action.");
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
        message: "Action valid√©e et cl√¥tur√©e avec succ√®s avec preuve √©crite !",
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
      "Qualit√© / Description Action",
      "Responsable D√©sign√©",
      "Ech√©ance Fix√©e",
      "Statut Actuel",
      "Preuve √©crite Cl√¥ture",
      "Cl√¥tur√© Par (Validateur)",
      "Date Cl√¥ture"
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
      message: "Exportation du registre CAPA au format Excel/CSV compl√©t√©e.",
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

      {/* En-t√™te */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
            Plan d'Actions CAPA
          </h2>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
            Corrective and Preventive Actions Portal ‚Ä¢ Niveau d'acc√®s : {user.role} ({user.name})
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

      {/* 4. Escalade Retard +7J (Notification visible √† l'ADMIN) */}
      {user.role === "ADMIN_HSE" && escalatedCount > 0 && (
        <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white p-5 rounded-[2rem] border border-red-500/30 shadow-lg relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 animate-pulse">
          <div className="space-y-1 relative z-10">
            <span className="text-[8px] font-black uppercase tracking-[0.2em] bg-white/20 text-white px-2.5 py-1 rounded-full border border-white/10">
              üö® Escalade Retard Critique (+7 Jours) des Actions Terrain
            </span>
            <h3 className="text-sm font-black uppercase tracking-tight pt-1">
              Rapport d'infraction : {escalatedCount} action(s) CAPA en surcharge de d√©lai d√©pass√©e depuis plus d'une semaine !
            </h3>
            <p className="text-[10px] text-red-100 font-bold max-w-2xl leading-normal">
              Les actions ci-dessous requi√®rent une intervention manag√©riale imm√©diate avec les chefs de chantier concern√©s pour r√©tablir la conformit√© et supprimer tout risque r√©siduel.
            </p>
          </div>
          <div className="font-extrabold font-mono text-3xl md:text-5xl tracking-tighter shrink-0 bg-black/20 px-5 py-2.5 rounded-2xl">
            +{escalatedCount} Action(s)
          </div>
        </div>
      )}

      {/* Guide de Tra√ßabilit√© des actions */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-hydro/10 rounded-xl">
            <BookOpen className="text-hydro w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">
            Tra√ßabilit√© & Origine des Actions
          </h3>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed">
          Le plan d'actions centralis√© (CAPA) d'Excellence extrait automatiquement ses donn√©es en temps r√©el depuis les diff√©rents modules HSE du Registre Terrain :
        </p>
         <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
          <div className="p-4 bg-red-50/50 rounded-2xl border border-red-100/50">
            <span className="text-[8px] font-black uppercase text-red-600 tracking-widest block mb-1">üö® Flash Accidents</span>
            <p className="text-[10px] text-gray-600 leading-normal">Actions consign√©es imm√©diatement apr√®s un dysfonctionnement mat√©riel ou incident humain.</p>
          </div>
          <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
            <span className="text-[8px] font-black uppercase text-blue-600 tracking-widest block mb-1">üîç Anomalies Mine</span>
            <p className="text-[10px] text-gray-600 leading-normal">Chasses aux anomalies et observations directes √† √©liminer avant r√©percussion s√©curitaire.</p>
          </div>
          <div className="p-4 bg-orange-50/50 rounded-2xl border border-orange-100/50">
            <span className="text-[8px] font-black uppercase text-orange-600 tracking-widest block mb-1">‚ö†Ô∏è Rappels √† l'ordre</span>
            <p className="text-[10px] text-gray-600 leading-normal">Suivi disciplinaire et avertissements suite √† des comportements √† risques constat√©s.</p>
          </div>
          <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50">
            <span className="text-[8px] font-black uppercase text-emerald-600 tracking-widest block mb-1">üõ†Ô∏è Consignations Directes</span>
            <p className="text-[10px] text-gray-600 leading-normal">Am√©liorations directes et CAPA manuelles prescrites par l'encadrement sup√©rieur.</p>
          </div>
        </div>
      </div>

      {/* Tableau de bord - Indicateurs Cl√©s de Performance */}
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
          <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">R√©solues</span>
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

      {/* Barre de Progression de R√©solution Globale */}
      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-2">
        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider">
          <span className="text-slate-500 flex items-center gap-1.5">Taux de R√©solution CAPA</span>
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

      {/* Section des Filtres Multi-crit√®res */}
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
              <option value="ANOMALIE">ANOMALIES CONSTAT√âES</option>
              <option value="AVERTISSEMENT">RAPPELS √Ä L'ORDRE</option>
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
              Aucune action ne correspond √† ces crit√®res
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
                {/* Filigrane d'Avertissement si En Retard / Escalad√© */}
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
                        {a.originType === "INCIDENT" ? "FLASH ACCIDENT" : a.originType === "MANUEL" ? "CONSIGNATION DIRECTE" : a.originType} ‚Ä¢ {a.site}
                      </span>

                      {/* Overdue/Escalation Badges */}
                      {isEscalated ? (
                        <span className="text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest bg-red-600 text-white animate-pulse flex items-center gap-1 shrink-0">
                          ‚öôÔ∏è ESCALADE RETARD CRITIQUE (+{delayDays} jours)
                        </span>
                      ) : isExceeded ? (
                        <span className="text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest bg-amber-500 text-white animate-pulse flex items-center gap-1 shrink-0">
                          ‚ö†Ô∏è EN Retard ({delayDays} jours)
                        </span>
                      ) : null}
                    </div>

                    <h4 className="text-sm font-black text-gray-800 leading-tight pt-1">
                      {a.description}
                    </h4>
                  </div>

                  {/* 3. Bouton de Changement Rapide d'√âtat with protection */}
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
                        ? "Action Cl√¥tur√©e (Verrouill√©e. Double-clic par Admin requis pour r√©ouvrir)"
                        : "Cliquer pour incr√©menter l'√©tat"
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
                      ‚úÖ PREUVE DE CL√îTURE S√âCURIS√âE (COMMENTAIRE OBLIGATOIRE ENREGISTR√â)
                    </p>
                    <p className="text-xs italic font-medium">
                      "{a.commentaireCloture}"
                    </p>
                    <div className="text-[8px] font-black uppercase text-emerald-600/80 pt-1 leading-none">
                      Validateur : {a.cloturePar || "HSE Expert"} ‚Ä¢ Date de cl√¥ture : {a.clotureDate || a.delai}
                    </div>
                  </div>
                )}

                {/* D√©tails compl√©mentaires */}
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
                        √âch√©ance fix√©e
                      </span>
                      <span className={`text-[10px] font-black ${isExceeded ? "text-rose-600 font-black" : "text-slate-700"}`}>
                        {a.delai || "Non planifi√©e"}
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
                      {a.statut === "TERMINE" ? "R√©solu / Termin√©" : a.statut}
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
                    Preuve de Cl√¥ture Obligatoire
                  </h3>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                    Commentaire √©crit exig√© conforme aux normes HSE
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
                  Saisir la preuve √©crite des mesures correctives appliqu√©es (Min. 5 caract.)
                </label>
                <textarea
                  required
                  placeholder="ex: Les roches instables ont √©t√© purg√©es et un ancrage d'appoint de 3m a √©t√© install√© par l'√©quipe de sout√®nement..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold h-28 text-slate-800 placeholder:text-slate-350 focus:ring-1 focus:ring-emerald-500"
                  value={closureComment}
                  onChange={(e) => {
                    setClosureComment(e.target.value);
                    if (closureError) setClosureError("");
                  }}
                />
                {closureError && (
                  <p className="text-[9px] font-extrabold text-rose-650 ml-1 uppercase">
                    ‚ùå {closureError}
                  </p>
                )}
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-[10px] text-slate-500 space-y-1">
                <span className="font-extrabold text-slate-700 block uppercase tracking-wide">üîç Signature num√©rique de l'action</span>
                En validant, l'action sera dat√©e au <span className="font-bold text-slate-800 font-mono">{todayStr}</span> au nom de l'agent <span className="font-bold text-slate-800">{user.name}</span>.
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
                  Confirmer la Cl√¥ture ‚úÖ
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
                    Cr√©ation manuelle hors anomalies/incident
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
                  Site Excellence concern√©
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
                  Description de l'action corrective / pr√©ventive prescrite
                </label>
                <textarea
                  required
                  placeholder="ex: Installer des grilles de protection lat√©rales sur la section perforatrice..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold h-20 text-slate-850 placeholder:text-slate-350 focus:ring-1 focus:ring-emerald-500"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                />
              </div>

              {/* Responsable & Ech√©ance Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                    Responsable d√©sign√©
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Chef √âlectricien / Ouzri"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 placeholder:text-slate-350"
                    value={newResp}
                    onChange={(e) => setNewResp(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                    Date d'√©ch√©ance (D√©lai de r√©solution)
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
                  Ajouter au Registre üõ†Ô∏è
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
          message: "Rapport supprim√© avec succ√®s (Transf√©r√©) !",
          description: `Le rapport du chantier "${a.chantier || "N/A"}" a √©t√© d√©plac√© vers le Journal de suppressions (Corbeille HSE).`,
          type: "success",
        });
      } catch (error) {
        console.error(
          "Local recovery used for delete (Firebase out of sync):",
          error,
        );
        setNotification({
          show: true,
          message: "Suppression Archiv√©e (Mode local)",
          description: `Le rapport du chantier "${a.chantier || "N/A"}" a √©t√© d√©plac√© vers le Journal de suppressions localement.`,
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
          message: "Demande de suppression enregistr√©e !",
          description: `Votre demande pour le chantier "${a.chantier || "N/A"}" a √©t√© transmise au Directeur HSE (Yahya Ouzrirou) pour validation.`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        setNotification({
          show: true,
          message: "Demande sauvegard√©e localement (Hors-ligne)",
          description: `La demande de suppression pour le chantier "${a.chantier || "N/A"}" a √©t√© enregistr√©e localement en cache.`,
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
        message: "Rapport d'audit restaur√© avec succ√®s !",
        description: `Le rapport du chantier "${a.chantier || "N/A"}" a √©t√© r√©int√©gr√© dans la liste des visites de terrain actives.`,
        type: "success",
      });
    } catch (error) {
      console.error("Local restore used (Firebase out of sync):", error);
      setNotification({
        show: true,
        message: "Restaur√© localement",
        description: `Le rapport de visite "${a.chantier || "N/A"}" a √©t√© r√©int√©gr√© localement dans vos rapports actifs.`,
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
              Rapports des inspections de chantier et s√©curit√© fond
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
                  Ouvrir le Journal des suppressions ‚Üí
                </button>
              )}
            </div>
            <button
              onClick={() =>
                setNotification({ show: false, message: "", type: "success" })
              }
              className="text-xs font-black opacity-50 hover:opacity-100 p-1 cursor-pointer"
            >
              ‚úï
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center text-center gap-2 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            Visites R√©alis√©es
          </span>
          <span className="text-3xl font-black text-slate-900 tracking-tighter font-tech">
            {activeAudits.length}
          </span>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center text-center gap-2 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            Taux de Conformit√©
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
              <span>üóëÔ∏è Journal des Suppressions ({deletedAudits.length})</span>
            </h4>
            <p className="text-[10px] text-rose-700/90 font-medium leading-relaxed uppercase tracking-wide">
              Les rapports d'inspections de terrain et s√©curit√© fond supprim√©s
              ou archiv√©s sont historis√©s dans cet espace s√©curis√©.
            </p>
            <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
              {user.role === "ADMIN_HSE" ? (
                <span>
                  En tant que Directeur / Administrateur HSE, vous disposez de
                  l'acc√®s exclusif pour{" "}
                  <strong>Restaurer le rapport d'audit</strong> en un clic pour
                  le remettre en service actif.
                </span>
              ) : (
                <span>
                  Cet historique contient les rapports archiv√©s. Seul le
                  Directeur HSE (Yahya Ouzrirou) est habilit√© √† restaurer un
                  rapport supprim√© en production.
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
                        RAPPORT D'AUDIT SUPPRIM√â (Archiv√©)
                      </span>
                    </div>
                    <div className="text-[9px] text-rose-600 font-semibold uppercase tracking-wider">
                      Supprim√© par :{" "}
                      <strong className="font-extrabold">
                        {a.deletedBy || "Yahya Ouzrirou"}
                      </strong>{" "}
                      ‚Ä¢ Le{" "}
                      {a.deletedAt
                        ? new Date(a.deletedAt).toLocaleDateString("fr-FR") +
                          " √† " +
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
                      Par: {a.auditeur} ‚Ä¢{" "}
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
                        {a.personnesRencontrees || "√âquipe"}
                      </span>
                    </div>
                  </div>

                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">
                    Aper√ßu des √©carts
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
                        <FileText className="w-4 h-4" /> Visualiser les d√©tails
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
                          Restauration r√©serv√©e √† l'Admin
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
                          <FileDown className="w-4 h-4" /> T√©l√©charger PDF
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
                  ‚úï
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
                      ? "Confirmer la mise √† la corbeille"
                      : "Demande de suppression HSE"}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    {user.role === "ADMIN_HSE"
                      ? `Voulez-vous d√©placer le rapport d'audit pour le chantier "${
                          confirmDeleteAudit.chantier || ""
                        }" vers le Journal des suppressions ?`
                      : `Une demande de suppression va √™tre transmise √† Yahya Ouzrirou (Directeur HSE) pour validation. Voulez-vous continuer ?`}
                  </p>
                </div>

                {/* Moroccan Darija Section Rule 4 & 5 */}
                <div
                  className="w-full bg-slate-50 p-4 rounded-2xl text-right dir-rtl space-y-1 border border-slate-100"
                  style={{ direction: "rtl" }}
                >
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                    Traduction de s√©curit√© (Darija Mini√®re)
                  </span>
                  <p className="text-[12px] font-bold text-slate-800 leading-normal">
                    {user.role === "ADMIN_HSE"
                      ? "ŸáŸÑ ÿ™ÿ±ŸäÿØ ÿ•ÿ±ÿ≥ÿßŸÑ ÿ™ŸÇÿ±Ÿäÿ± EXCELLENCE ÿ•ŸÑŸâ ÿ≥ŸÑÿ© ÿßŸÑŸÖŸáŸÖŸÑÿßÿ™ ÿ®ÿ£ŸÖÿßŸÜÿü ÿßŸÑÿ™ÿ±ÿ¨ŸÖÿ© Ÿàÿßÿ≥ÿ™ÿ±ÿ¨ÿßÿπ ÿßŸÑÿ®ŸäÿßŸÜÿßÿ™ ŸÖŸÖŸÉŸÜÿ© ÿØÿßÿ¶ŸÖÿß ŸÖŸÜ ÿ∑ÿ±ŸÅ ÿßŸÑŸÖÿ¥ÿ±ŸÅ."
                      : "ÿ≥Ÿäÿ™ŸÖ ÿ•ÿ±ÿ≥ÿßŸÑ ÿ∑ŸÑÿ® ÿ≠ÿ∞ŸÅ Ÿáÿ∞ÿß ÿßŸÑÿ™ŸÇÿ±Ÿäÿ± ŸÑŸÖÿØŸäÿ± EXCELLENCE Ÿäÿ≠ŸäŸâ ÿ£Ÿàÿ≤ÿ±Ÿäÿ±Ÿà ŸÑŸÑŸÖŸàÿßŸÅŸÇÿ©."}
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
                    Voulez-vous r√©int√©grer le rapport d'audit pour le chantier{" "}
                    <strong className="text-slate-800">
                      "{confirmRestoreAudit.chantier || ""}"
                    </strong>{" "}
                    dans la liste active ? Il sera imm√©diatement visible par l'ensemble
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
                    ŸáŸÑ ÿ™ÿ±ŸäÿØ ÿßÿ≥ÿ™ÿ±ÿ¨ÿßÿπ ÿ™ŸÇÿ±Ÿäÿ± EXCELLENCE ÿßŸÑŸÜÿ¥ÿ∑ ŸÑŸÑŸÖŸàŸÇÿπÿü ÿ≥ŸäÿπŸàÿØ ÿßŸÑÿ™ŸÇÿ±Ÿäÿ± ŸÅŸàÿ±ÿßŸã ŸÑŸÑÿπŸÖŸÑ.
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
                    Saisir et √âditer la planification hebdomadaire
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
                  ‚úï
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
                          <option value="PARC_EXCELLENCE">üöú PARC EXCELLENCE</option>
                          <option value="PAS_DE_VISITE">üè† BUREAU / REPOS (PAS DE VISITE)</option>
                        </select>
                      </div>

                      <div>
                        {isPredefinedSite ? (
                          <div className="space-y-2">
                            <label className="block text-[7px] text-gray-400 font-black uppercase tracking-widest mb-1">
                              Secteur pr√©d√©fini ou Zone libre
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
                              <option value="AUTRE">‚úçÔ∏è ZONE AUDIT√âE CR√âATIVEMENT</option>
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
                              placeholder="ex: Atelier m√©canique, Station, Parc..."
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
                            Aucun secteur √† configurer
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
                          placeholder="Indication pour la journ√©e (ex: repos, r√©daction...)"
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
                  Annuler l'√©dition
                </button>
                <button
                  type="button"
                  onClick={() => {
                    db.savePlannedDays(tempPlannedDays);
                    setPlannedDays(tempPlannedDays);
                    setIsEditingSchedule(false);
                    setNotification({
                      show: true,
                      message: "PLANIFICATION ENREGISTR√âE AVEC SUCC√àS ! üìÖ",
                      description: "Le calendrier de l'Animateur HSE a √©t√© synchronis√©.",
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
            ‚úï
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
                  S√©curit√© et Environnement
                </span>
              </div>
            </div>

            {/* Document Title Row */}
            <div className="text-center bg-slate-50 py-4 px-2 rounded-xl border border-slate-100">
              <span className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                RAPPORT DE VISITE DE TERRAIN MINI√àRE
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
                    Chantiers Visit√©s :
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
                    Personnes rencontr√©es :
                  </span>
                  <span
                    className="text-slate-800 font-bold truncate max-w-[200px]"
                    title={audit.personnesRencontrees}
                  >
                    {audit.personnesRencontrees || "√âquipe"}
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

            {/* I - Performance & √âvolution Historique du Chantier (Benchmark) */}
            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-4">
              <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
                <ShieldCheck className="w-4 h-4 text-hydro" />
                <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest leading-none">
                  Performance & √âvolution Historique du Chantier (6 Mois)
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
                        <span className="text-gray-500 uppercase">Moyenne des {prevScoresCount} audits pr√©c√©dents :</span>
                        <span className="text-slate-800">{avgPrevScore}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div className="bg-slate-700 h-full" style={{ width: `${avgPrevScore}%` }} />
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[9px] text-gray-400 font-bold uppercase">Situation :</span>
                        {scoreDiff !== null && (
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${scoreDiff > 0 ? "bg-emerald-50 text-emerald-700" : scoreDiff < 0 ? "bg-rose-50 text-rose-700" : "bg-gray-100 text-gray-700"}`}>
                            {scoreDiff > 0 ? `+${scoreDiff}% d'am√©lioration üìà` : scoreDiff < 0 ? `${scoreDiff}% en baisse üìâ` : "Constant"}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-white rounded-xl border border-dashed border-gray-200 text-center text-gray-400">
                      <span className="text-[10px] font-black uppercase tracking-wider">Aucune visite historique trouv√©e pour ce chantier</span>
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
                  Scores Th√©matiques D√©taill√©s (Section par Section)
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
                  √âtat des chantiers (Tableau d'√©valuation)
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
                            Point de Contr√¥le / S√©curit√©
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
                                            ‚úì Conforme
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
                                            ‚úó √âcart
                                          </span>
                                          {(() => {
                                            const rec = checkRecurrency(item.label);
                                            if (rec.isRecurring) {
                                              return (
                                                <span className="inline-flex items-center gap-1 text-[8px] font-black bg-[#fef2f2] text-red-600 border border-red-200 px-2 py-0.5 rounded-md uppercase tracking-wider animate-pulse">
                                                  üö® NC R√©currente ({rec.count}x)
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
                <span>Animateur de S√©curit√©</span>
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
          labelText.includes("Acc√®s principal") ||
          labelText.includes("Imiter 1 (puit I)")
        ) {
          labelText = sectorName
            ? `Acc√®s principal et cage : ${sectorName}`
            : "Acc√®s principal et cage";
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
      : "Contr√¥le des terrains et sensibilisations",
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
  const [portee, setPortee] = useState<'SECURITE' | 'QUALITE' | 'ENVIRONNEMENT' | 'MULTIPLE'>(
    auditToEdit?.portee || "SECURITE",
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
      setObjet("Contr√¥le des terrains et sensibilisations");
      setTravaux("Forage (relevage des bosses)");
    } else {
      setSecteur(config.secteurs[0] || "");
      setChantier("Chantier Principal");
      setPersonnes("");
      setObjet("Visite de s√©curit√© terrain");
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
      : item.ecartDefault || "√âcart";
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
      setObjet("Contr√¥le des terrains et sensibilisations");
      setTravaux("Forage (relevage des bosses)");
    } else {
      setSecteur(config.secteurs[0] || "");
      setChantier("Chantier Principal");
      setPersonnes("");
      setObjet("Visite de s√©curit√© terrain");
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
              explanation: newP.explanation || `Pointage ${newP.rating} - Esprit de S√©curit√©`,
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
        portee,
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
        portee,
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
              catLower.includes("sout√®nement") ||
              catLower.includes("g√©nie minier") ||
              labelLower.includes("purge") ||
              labelLower.includes("bloc") ||
              labelLower.includes("boulon") ||
              labelLower.includes("gaz") ||
              labelLower.includes("√©lectr") ||
              labelLower.includes("ventil") ||
              labelLower.includes("radon");

            if (isHighCriticality) {
              const labelSanitized = item.label.substring(0, 15).replace(/[^a-zA-Z0-9]/g, "-");
              const capaId = `capa-${auditId}-${labelSanitized}-${ch}`;
              db.addPlanAction({
                id: capaId,
                description: `CAPA Auto (Audit ${site} - ${secteur} - Chantier ${ch}) : ${item.label}. √âcart constat√© : ${chStatus.commentaire || item.ecartDefault || "Non conforme"}`,
                responsable: "Superviseur de Secteur / Chef de Chantier",
                delai: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0], // 3 jours de d√©lai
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
                : "R√©daction de rapport de visite de conformit√©"}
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
            <Sparkles className="w-3.5 h-3.5 text-hydro" /> Recharger le Mod√®le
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
              <option value="">Aucun secteur configur√©</option>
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
            Poste de Travail (√âquipe)
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800 uppercase"
            value={poste}
            onChange={(e) => setPoste(e.target.value)}
          >
            <option value="Premier Poste">Premier Poste (Poste 1)</option>
            <option value="Deuxi√®me Poste">Deuxi√®me Poste (Poste 2)</option>
            <option value="Troisi√®me Poste">Troisi√®me Poste (Poste 3)</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Port√©e de l'audit
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800 uppercase"
            value={portee}
            onChange={(e) => setPortee(e.target.value as any)}
          >
            <option value="SECURITE">SANT√â & S√âCURIT√â AU TRAVAIL (ISO 45001)</option>
            <option value="QUALITE">MANAGEMENT DE LA QUALIT√â (ISO 9001)</option>
            <option value="ENVIRONNEMENT">ENVIRONNEMENT (ISO 14001)</option>
            <option value="MULTIPLE">AUDIT MULTIDISCIPLINAIRE (SMI / TOUTES NORMES)</option>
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
              Personnes rencontr√©es & Pointage de S√©curit√© (Challenge Homme du Mois)
            </label>
            <p className="text-[10px] text-slate-500 font-semibold mb-3">
              Le pointage est automatiquement comptabilis√© pour d√©signer "L'homme de S√©curit√© du Mois". 
              S√©lectionnez d'abord l'effectif, puis attribuez le pointage de comportement.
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
                  Aucun effectif pr√©-enregistr√© sur le secteur {secteur}. S√©lectionnez "Ouvrir la recherche" pour chercher d'autres mines.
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
                  placeholder="Saisissez un nom, pr√©nom ou matricule pour chercher..."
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
                            <p className="text-[10px] text-slate-400 font-medium mb-1">Aucun collaborateur trouv√©.</p>
                            <button
                              type="button"
                              onClick={() => {
                                // Create a custom ad-hoc pointage with random UUID
                                const adHocId = crypto.randomUUID();
                                const adHocWorker: Travailleur = {
                                  id: adHocId,
                                  nom: searchWorkerQuery.toUpperCase(),
                                  prenom: "Ouvrier",
                                  poste: "√âquipe",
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
                              <p className="text-[9px] text-slate-400 font-semibold uppercase">{w.poste} ‚Ä¢ Site: {w.site} ({w.secteur || 'Autre'})</p>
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

          {/* List of currently pointed of Esprit de S√©curit√© */}
          {pointagesList.length > 0 && (
            <div className="space-y-3">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1">
                Collaborateurs audit√©s & Pointage de Comportement ({pointagesList.length}) :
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
                            Esprit de S√©curit√© (Pointage) :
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
                              if (val === 'Avertissement √©crit') pts = -2;
                              
                              const newList = [...pointagesList];
                              newList[idx] = { ...newList[idx], rating: val, point: pts };
                              setPointagesList(newList);
                            }}
                          >
                            <option value="Excellent">Excellent (+1 point)</option>
                            <option value="Moyen">Moyen (+0 points)</option>
                            <option value="Avertissement verbal">Avertissement verbal (-1 point)</option>
                            <option value="Avertissement √©crit">Avertissement √©crit (-2 points)</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase">
                            Explication (Motif) :
                          </label>
                          <input
                            type="text"
                            placeholder="Saisissez les explications / circonstances observ√©es..."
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
              <span>‚ö†Ô∏è</span> Copie brute de l'ent√™te : personnes rencontr√©es
            </label>
            <input
              type="text"
              readOnly={pointagesList.length > 0}
              placeholder="S√©lectionnez les salari√©s dans la liste ci-dessus"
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
          Grille d'√âvaluation Op√©rationnelle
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
                            placeholder="Note/Commentaire de visite (OK, √âcart, etc.)"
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
                          {item.conforme ? "Conforme" : "√âcart"}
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
                            Point de Contr√¥le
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
                                                ? it.ecartDefault || "√âcart"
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
                                              : it.ecartDefault || "√âcart";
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
                                        {isConforme ? "Conforme" : "√âcart"}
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
      alert(`L'utilisateur ${banEmail} a √©t√© banni avec succ√®s.`);
    } catch (e: any) {
      alert(`Erreur lors du bannissement: ${e.message}`);
    }
  };

  const handleUnbanUser = async (email: string) => {
    if (!confirm(`Voulez-vous r√©habiliter (d√©bannir) ${email} ?`)) return;
    try {
      await db.rawUnbanEmail(email);
      alert(`L'utilisateur ${email} a √©t√© r√©habilit√©.`);
    } catch (e: any) {
      alert(`Erreur lors du d√©bannissement: ${e.message}`);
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
      alert(`üö® ACTIVIT√â SUSPECTE BLOQU√âE\n\nTentative de ${threatType} d√©tect√©e sur le champ "${threatField}". L'incident a √©t√© trac√© et signal√© √† l'administrateur.`);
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
      setComposerBanner(`‚úì Message envoy√© √† ${destLabel}`);
      if (onSuccess) onSuccess(`‚úì Message envoy√© √† ${destLabel}`);
      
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
        // Enregistrer la d√©sactivation ou l'activation manuelle pour distinguer de l'attente initiale
        await db.updateAccount(uid, "deactivatedManually", !value);
      }
    } else {
      success = await db.updateAccount(uid, field, value);
    }

    if (success) {
      db.logAuditEvent(`MODIFICATION_COMPTE_${field.toUpperCase()}`, `${uid}: ${value}`);
      if (onSuccess) onSuccess("Compte mis √† jour !");
    } else {
      alert("Erreur lors de la mise √† jour");
    }
  };

  const handleApproveUser = async (uid: string, name: string, site: string) => {
    try {
      await db.approveUser(uid);
      if (onSuccess) onSuccess(`Compte approuv√© ‚Äî ${name} a √©t√© activ√© sur ${site}`);
      db.logAuditEvent("APPROBATION_COMPTE", `${name} (${uid}) activ√© pour site ${site}`);
    } catch (e: any) {
      console.error("Error approving user:", e);
      alert("Erreur lors de l'approbation du compte");
    }
  };

  const handleRejectUser = async (uid: string, name: string) => {
    if (confirm(`√ätes-vous s√ªr de vouloir refuser et supprimer le compte de ${name} ?`)) {
      try {
        await db.rejectUser(uid);
        if (onSuccess) onSuccess(`Compte refus√© ‚Äî Le compte de ${name} a √©t√© supprim√©.`);
        db.logAuditEvent("REFUS_COMPTE", `Compte de ${name} (${uid}) a √©t√© supprim√©.`);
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
    "G√©nie Minier & Sout√®nement",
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
      alert("Ce secteur existe d√©j√† !");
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
      onSuccess(`Secteur "${trimmed}" ajout√© avec succ√®s pour ${configSite}`);
  };

  const handleDeleteSector = (secToDelete: string) => {
    if (!confirm(`Voulez-vous supprimer le secteur "${secToDelete}" ?`)) return;
    const updated: SiteConfig = {
      ...currentConfig,
      secteurs: currentConfig.secteurs.filter((s) => s !== secToDelete),
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
    if (onSuccess) onSuccess("Secteur supprim√© et sauvegard√©");
  };

  const handleAddChecklistItem = () => {
    const trimmedLabel = newItemLabel.trim();
    if (!trimmedLabel) return;
    const newItem: ChecklistItemConfig = {
      id: crypto.randomUUID(),
      category: newItemCategory,
      label: trimmedLabel,
      conformeDefault: newItemConforme.trim() || "Conforme",
      ecartDefault: newItemEcart.trim() || "boulonnage √† planifier",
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
    if (onSuccess) onSuccess("Point de contr√¥le ajout√© et sauvegard√©");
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
    if (!confirm("Voulez-vous supprimer ce point de contr√¥le ?")) return;
    const updated: SiteConfig = {
      ...currentConfig,
      checklist: currentConfig.checklist.filter(
        (item) => item.id !== idToDelete,
      ),
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
    if (onSuccess) onSuccess("Point de contr√¥le supprim√©");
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
    alert("Heures enregistr√©es pour la p√©riode " + monthToLock);
  };

  const handleLock = () => {
    if (
      confirm(
        "Voulez-vous clore le mois " +
          monthToLock +
          " ? Cette action prot√©gera les donn√©es contre toute modification.",
      )
    ) {
      db.lockMonth(monthToLock, user.name);
      refresh();
      if (onSuccess) onSuccess("Mois " + monthToLock + " cl√¥tur√© avec succ√®s");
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
      <div 
        className="p-6 rounded-[2rem] border border-[#D4AF37]/40 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 relative overflow-hidden shadow-md text-slate-900"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="flex items-center gap-3.5 relative z-10">
          <div className="p-3 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md">
            <Settings className="w-6 h-6 font-bold" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white uppercase tracking-wider [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              Administration Syst√®me & S√©curit√© HSE
            </h2>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-200/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Gouvernance, comptes utilisateurs, cyber-protection & configuration
            </p>
          </div>
        </div>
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
          ACC√àS {pendingCount > 0 ? `(${pendingCount})` : ""}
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
          HEURES & CL√îTURES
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
            üîí CYBERS√âCURIT√â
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
            ü§ñ EXPERT IA & TRA√áABILIT√â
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
                  R√¥le HSE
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
                    onSuccess("Profil mis √† jour : " + name + " (" + role + ")");
                }}
                className="w-full py-2.5 bg-hydro hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer"
              >
                Mettre √† jour le profil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Gestion des Acc√®s with automatic snapshot update */}
      {activeTab === "ACCES" && (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-hydro" />
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">
                Gestion de Comptes Souterrains & R√¥les
              </h3>
            </div>
            <div className="px-3 py-1 bg-emerald-50 text-emerald-700 font-mono text-[9px] font-bold rounded-lg uppercase select-none flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              Synchronis√© en Temps R√©el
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
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Privil√®ges</span>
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
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Actions d'acc√®s</span>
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
                          <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Privil√®ges</span>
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
                            D√©sactiver
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comptes D√©sactiv√©s */}
              {deactivatedAccounts.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-red-600 uppercase tracking-wider pl-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    Comptes D√©sactiv√©s ({deactivatedAccounts.length})
                  </h4>
                  <div className="divide-y divide-slate-100 bg-red-50/5 border border-red-100/50 rounded-3xl p-4">
                    {deactivatedAccounts.map((acc: any) => (
                      <div key={acc.uid} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-800">{acc.name}</span>
                            <span className="px-2 py-0.5 rounded-full text-[8px] font-bold font-mono tracking-wider bg-red-100 text-red-850 uppercase border border-red-200/30">
                              D√©sactiv√©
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
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Privil√®ges</span>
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
                              R√©activer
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

      {/* Tab 3: Heures de Travail & Cl√¥ture */}
      {activeTab === "HEURES" && (
        <div className="space-y-8 animate-fade-in">
          {/* Saisie heures block */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-3 h-3 text-orange-500" /> Saisie des Heures & Cl√¥ture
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
                  ? "MOIS CL√îTUR√â"
                  : "CL√îTURER MOIS"}
              </button>
            </div>
          </div>

          {/* Historique block */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
              <div className="space-y-1">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <ClipboardCheck className="w-3.5 h-3.5 text-mines" /> Historique des Saisies & Cl√¥tures
                </h3>
                <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                  Consulter, filtrer et g√©rer les heures de travail par chantier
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
                  <option value="TOUS">ANN√âE: TOUTES</option>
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
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">P√©riode</th>
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Heures de Travail</th>
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Statut Cl√¥ture</th>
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
                              <CheckCircle className="w-3 h-3" /> Cl√¥tur√©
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
                                  if (onSuccess) onSuccess("Enregistrement d'heures supprim√©.");
                                }
                              }}
                              className={`p-1.5 rounded-lg border transition-all ${
                                isLocked 
                                  ? 'border-slate-100 text-slate-200 cursor-not-allowed' 
                                  : 'border-rose-200 text-rose-500 hover:bg-rose-50 cursor-pointer'
                              }`}
                              title={isLocked ? "Verrouill√© car le mois est cl√¥tur√©" : "Supprimer"}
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
                        Aucune saisie d'heures trouv√©e pour les filtres s√©lectionn√©s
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
                  <Settings className="w-3.5 h-3.5 text-mines" /> Param√©trage des Visites de Terrains
                </h3>
                <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                  Zones de travail & Points de contr√¥le critiques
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
                    Aucun secteur configur√© pour ce chantier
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

            {/* Grille de Contr√¥le checklist */}
            <div className="space-y-6 pt-4 border-t border-slate-50">
              <h4 className="text-[10px] font-black text-mines uppercase tracking-wider flex items-center gap-2 px-1">
                <CheckCircle className="w-3 h-3" /> Grille de Contr√¥le ({configSite})
              </h4>

              <div className="space-y-4">
                {[
                  "A√©rage & Environnement",
                  "G√©nie Minier & Sout√®nement",
                  "Mat√©riels & √âquipements de S√©curit√©",
                  "Risques G√©n√©raux",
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
                                  placeholder="√âcart"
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
                            Aucun point de contr√¥le pour cette cat√©gorie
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
                  Ajouter un nouveau point de contr√¥le
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase pl-1">
                      Libell√© / Point de contr√¥le
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Carr√© four boulonn√©"
                      value={newItemLabel}
                      onChange={(e) => setNewItemLabel(e.target.value)}
                      className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase pl-1">
                      Cat√©gorie
                    </label>
                    <select
                      value={newItemCategory}
                      onChange={(e) => setNewItemCategory(e.target.value)}
                      className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-black uppercase"
                    >
                      <option value="A√©rage & Environnement">A√©rage & Environnement</option>
                      <option value="G√©nie Minier & Sout√®nement">G√©nie Minier & Sout√®nement</option>
                      <option value="Mat√©riels & √âquipements de S√©curit√©">Mat√©riels & √âquipements de S√©curit√©</option>
                      <option value="Risques G√©n√©raux">Risques G√©n√©raux</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-emerald-600 uppercase pl-1">
                      Texte automatique si OUI (Conforme)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Boulonn√©"
                      value={newItemConforme}
                      onChange={(e) => setNewItemConforme(e.target.value)}
                      className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-red-600 uppercase pl-1">
                      Texte automatique si NON (√âcart)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Boulonnage √† planifier"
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
                  <Plus className="w-3.5 h-3.5" /> Enregistrer ce point de contr√¥le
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
              <FileText className="w-6 h-6" /> G√©n√©rer Rapport Souterrain Professionnel
            </button>
            <p className="text-[8px] text-slate-400 font-bold uppercase text-center italic">
              Priorit√© S√©curit√© & Excellence Op√©rationnelle -{" "}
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
                    <th className="py-2 font-black uppercase tracking-widest text-center">Score S√©curit√©</th>
                    <th className="py-2 font-black uppercase tracking-widest text-center">Taux Fr√©quence</th>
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
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">DIFFUSION S√âCURIS√âE</h3>
                    <p className="text-[9px] font-bold text-[#E82127] uppercase">Messagerie Officielle Trac√©e</p>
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
                      placeholder="Ex: Arr√™t imm√©diat de la purge manuelle"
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
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Degr√© de Priorit√©</span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { val: "INFO", label: "INFO", color: "border-blue-200 text-blue-600 bg-blue-50/50", active: "bg-blue-600 border-blue-600 text-white shadow-sm" },
                        { val: "URGENT", label: "URGENT", color: "border-amber-200 text-amber-600 bg-amber-50/50", active: "bg-amber-600 border-amber-600 text-white shadow-sm" },
                        { val: "CRITIQUE", label: "üö® CRITIQUE", color: "border-red-200 text-red-600 bg-red-50/50 animate-pulse", active: "bg-red-600 border-red-600 text-white shadow-sm animate-pulse" },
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
                      placeholder="Saisissez les consignes imp√©ratives..."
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
                        DIFFUSER LE MESSAGE TRAC√â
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
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Suivi en temps r√©el des accus√©s de lecture</p>
                  </div>
                  <span className="px-3 py-1 bg-slate-50 border rounded-lg text-[9px] font-mono font-black text-slate-500">
                    {messagesOfficiels.length} MESSAGES
                  </span>
                </div>

                {messagesOfficiels.length === 0 ? (
                  <div className="text-center py-24 border border-dashed border-slate-150 rounded-[2rem] bg-slate-50/50">
                    <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-bold uppercase">Aucun message envoy√© actuellement</p>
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
                              R√©ponses ({messagesReponses.filter(r => r.messageId === msg.id).length})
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
                                  <span className="text-[9px] font-black uppercase text-slate-600 tracking-wider">Statut D√©taill√© par Agent</span>
                                  <span className="text-[8.5px] font-mono font-black text-slate-500">CONCERN√âS: {totalConcerned}</span>
                                </div>
                                
                                {activeOnSite.length === 0 ? (
                                  <p className="text-[9px] font-black uppercase text-center text-slate-400 py-3">Aucun agent configur√© pour ce p√©rim√®tre</p>
                                ) : (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
                                    {activeOnSite.map((acc) => {
                                      const lu = msg.lu?.includes(acc.uid);
                                      return (
                                        <div key={acc.uid} className="flex items-center justify-between p-2 rounded-xl bg-slate-50/50 border border-slate-100">
                                          <div className="min-w-0">
                                            <p className="text-[9px] font-black uppercase text-slate-700 truncate">{acc.name || acc.email}</p>
                                            <p className="text-[8px] font-semibold text-slate-400 uppercase tracking-tight">{acc.role} ‚Ä¢ {acc.site}</p>
                                          </div>
                                          {lu ? (
                                            <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[7.5px] font-mono font-black rounded-md shrink-0">
                                              LU ‚úì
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

                          {/* Option A: Panel R√©ponses Re√ßues */}
                          <AnimatePresence>
                            {activeRepliesMsgId === msg.id && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden border-t border-slate-100 pt-3 space-y-2 text-left"
                              >
                                <div className="flex justify-between items-center bg-slate-50 px-3 py-1.5 rounded-xl border border-dashed border-slate-150">
                                  <span className="text-[9px] font-black uppercase text-slate-600 tracking-wider">R√©ponses re√ßues des Mineurs</span>
                                  <span className="text-[8.5px] font-mono font-black text-slate-500">TOTAL: {messagesReponses.filter(r => r.messageId === msg.id).length}</span>
                                </div>

                                {messagesReponses.filter(r => r.messageId === msg.id).length === 0 ? (
                                  <div className="text-center py-6 border border-dashed border-slate-150 rounded-2xl bg-slate-50/50">
                                    <MessageSquare className="w-5 h-5 text-slate-300 mx-auto mb-1" />
                                    <p className="text-[9px] text-slate-400 font-bold uppercase">Aucune r√©ponse √©crite pour cette directive</p>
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
                                              <span>{rep.userName} ‚Ä¢ {rep.userSite}</span>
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
                  {messagesOfficiels.length} RE√áUS
                </span>
              </div>

              {messagesOfficiels.length === 0 ? (
                <div className="text-center py-24 border border-dashed border-slate-150 rounded-[2rem] bg-slate-50/50">
                  <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-tight">Aucun message officiel</h4>
                  <p className="text-[10px] text-slate-500 font-medium max-w-sm mx-auto mt-1 text-center">
                    Les directives et alertes critiques adress√©es √† votre site s'afficheront en temps r√©el dans cet onglet.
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
                                if (onSuccess) onSuccess("‚úì Lecture valid√©e");
                              }}
                              className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white rounded-lg text-[9px] font-black uppercase tracking-wider cursor-pointer flex items-center gap-1.5 transition-all shadow-xs"
                            >
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                              ACCUSER R√âCEPTION
                            </button>
                          )}
                          {hasRead && (
                            <span className="text-[9px] text-emerald-600 font-black uppercase tracking-widest font-mono flex items-center gap-1 select-none">
                              ‚úì Lu & Valid√©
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
          <div 
            className="text-slate-100 p-6 rounded-[2.5rem] border border-amber-500/40 shadow-2xl relative overflow-hidden"
            style={{
              backgroundImage: `url(${bannerExcellence})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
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
                    EXCELLENCE ‚Ä¢ CYBER SHIELD
                  </h3>
                </div>
                <p className="text-[10px] text-slate-400 uppercase font-mono">
                  Console d'administration de cybers√©curit√© op√©rationnelle en temps r√©el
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
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Menaces D√©tect√©es</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-mono font-black text-white">{totalThreats}</span>
                <span className="text-[9px] font-mono text-emerald-400 font-bold">BLOCKED ‚úì</span>
              </div>
            </div>

            {/* Last 24h Alerts */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Alertes R√©centes (24h)</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-mono font-black text-white">{threats24h.length}</span>
                {threats24h.length > 0 ? (
                  <span className="px-2 py-0.5 bg-red-950 border border-red-800 text-red-400 text-[8px] font-mono rounded animate-pulse">
                    ATTENTION ‚ö†Ô∏è
                  </span>
                ) : (
                  <span className="text-[9px] font-mono text-slate-500 font-medium">Aucune</span>
                )}
              </div>
            </div>

            {/* Critical/High Threats */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Niveau √âlev√© / Critique</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-mono font-black text-red-500">{criticalThreats}</span>
                <span className="text-[9px] font-mono text-red-500 font-bold">RISQUE S√âCURIT√â</span>
              </div>
            </div>

            {/* Most Targeted Field */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32 min-w-0">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Champ le Plus Vis√©</span>
              <div className="space-y-0.5">
                <p className="text-xs font-mono font-black text-amber-500 truncate">{mostTargetedField}</p>
                <p className="text-[8px] font-mono text-slate-500 uppercase">{maxFieldCount} tentatives bloqu√©es</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Threat Logger Panel (col-span-8) */}
            <div className="lg:col-span-8 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-dashed">
                <div>
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">LOG DES TENTATIVES DE PIRATAGE</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Trac√© immuable des requ√™tes de menaces intercept√©es</p>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-2">
                  <select 
                    value={threatFilterSeverity} 
                    onChange={(e) => setThreatFilterSeverity(e.target.value)}
                    className="bg-slate-50 border px-2.5 py-1.5 rounded-lg text-[9px] font-bold text-slate-700"
                  >
                    <option value="TOUS">GRAVIT√â (TOUS)</option>
                    <option value="CRITICAL">CRITIQUE</option>
                    <option value="HIGH">√âLEV√â</option>
                    <option value="MEDIUM">MOYEN</option>
                    <option value="LOW">BAS</option>
                  </select>
                </div>
              </div>

              {filteredThreats.length === 0 ? (
                <div className="text-center py-24 border border-dashed rounded-[2rem] bg-slate-50/50">
                  <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                  <p className="text-xs font-black uppercase text-slate-500">Aucun incident de s√©curit√© enregistr√©</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-500">
                    <thead>
                      <tr className="border-b uppercase text-[9px] font-black tracking-widest text-slate-400">
                        <th className="py-2.5">Date / Heure</th>
                        <th>Type / Champ</th>
                        <th>Utilisateur</th>
                        <th>Gravit√©</th>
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
                      placeholder="Ex: Tentatives de script XSS r√©p√©t√©s..."
                      value={banReason}
                      onChange={(e) => setBanReason(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest rounded-xl text-[9px] cursor-pointer"
                  >
                    Bannir et Forcer D√©connexion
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
                            R√©habiliter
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
                <p className="text-[9px] font-bold text-slate-400 uppercase">Enregistrements d√©taill√©s des traces d'audit g√©ographiques et de profils mat√©riels</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-500 font-mono">
                <thead>
                  <tr className="border-b uppercase text-[9px] font-black tracking-widest text-slate-400">
                    <th className="py-2.5">Date / Heure</th>
                    <th>Action / √âv√©nement</th>
                    <th>Email</th>
                    <th>Fuseau Horaire / Langue</th>
                    <th>Syst√®me / R√©solution</th>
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
                                NOUVEAU DEVICE üî¥
                              </span>
                            )}
                            {suspiciousFlag && (
                              <span className="ml-2 px-1.5 py-0.5 bg-red-600 text-white rounded text-[8px] font-sans font-black">
                                üö® SUSPECT: {suspiciousFlag}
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
              <p className="text-[8px] text-slate-400 font-mono mt-2 uppercase">* Seuls les 15 derniers √©v√©nements d'audit sont affich√©s pour de meilleures performances</p>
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
                    √ó FERMER
                  </button>
                </div>
                
                <div className="p-6 overflow-y-auto space-y-4 text-left text-xs leading-relaxed">
                  <div className="grid grid-cols-2 gap-4 border-b border-slate-900 pb-4">
                    <div>
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider">Identifiant Menace</p>
                      <p className="text-slate-100 font-black">{selectedThreatDetails.id}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider">Gravit√© de la menace</p>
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
                    <p className="text-slate-400 text-[9px] uppercase tracking-wider">Charge Utile Brute Intercept√©e (RAW)</p>
                    <div className="bg-red-950/20 text-red-400 p-3 rounded-xl border border-red-950 font-mono text-[10px] break-all max-h-40 overflow-y-auto">
                      {selectedThreatDetails.rawValue}
                    </div>
                  </div>

                  <div className="border-b border-slate-900 pb-4 space-y-1">
                    <p className="text-slate-400 text-[9px] uppercase tracking-wider">Version Assainie S√©curis√©e (SANITIZED)</p>
                    <div className="bg-slate-900 text-slate-300 p-3 rounded-xl border border-slate-850 font-mono text-[10px] break-all">
                      {selectedThreatDetails.sanitizedValue || "[VIDE]"}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-slate-400 text-[9px] uppercase tracking-wider">D√©tails Syst√®me Appareil (USER AGENT)</p>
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
                        setBanReason(`Suite √† tentative de piratage ${selectedThreatDetails.threatType}`);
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
          <div 
            className="text-slate-900 p-8 rounded-[2.5rem] border border-amber-500/40 shadow-xl relative overflow-hidden"
            style={{
              backgroundImage: `url(${bannerExcellence})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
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
                  ANALYSEUR COMPORTEMENTAL, DIAGNOSTIC HSE MULTI-CHANTIER ET CONSOLE DE TRACE EN TEMPS R√âEL DE L'EXPERT SENIOR CERTIFI√â ¬´ MEILLEUR HSE DU MONDE ¬ª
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
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Vigilance Cumul√©e</p>
                    <p className="text-sm font-black text-slate-800 leading-none font-mono">
                      {totalActiveMinutes} MINS
                    </p>
                    <p className="text-[9px] text-slate-400 uppercase">Dur√©e de connexion g√©n√©rale</p>
                  </div>
                </div>

                {/* Metric 3 */}
                <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-3 transition-all hover:border-slate-200">
                  <div className="p-2.5 bg-cyan-50 rounded-xl text-cyan-600 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Traces Enregistr√©es</p>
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
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Menaces Bloqu√©es</p>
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
                    Propositions d'actions imm√©diates par l'Expert HSE Senior d‚ÄôEXCELLENCE (Focalis√© sur la lecture rapide)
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
                                {critCount} Critiques ‚ö†Ô∏è
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Suggestions from senior expert - Super legible bold structure */}
                        <div className="text-xs space-y-2 text-slate-600">
                          <p className="font-bold text-slate-850 uppercase text-[9px] tracking-wider text-indigo-950 flex items-center gap-1">
                            <span>üöÄ ACTIONS CONCR√àTES SUGG√âR√âES :</span>
                          </p>
                          <ul className="space-y-1.5 pl-1">
                            <li className="flex items-start gap-1.5">
                              <span className="text-indigo-600 font-bold">‚óè</span>
                              <span>
                                {siteAnomalies.length > 0 
                                  ? <>Priorit√© de fermeture imp√©rative sur les <strong>{siteAnomalies.length} anomalies actives</strong>. Concentrer les ressources sur les <strong>zones de fond</strong>.</>
                                  : <><strong>Z√©ro √©cart critique actif</strong>. Continuer le programme de surveillance autonome.</>
                                }
                              </span>
                            </li>
                            <li className="flex items-start gap-1.5">
                              <span className="text-indigo-600 font-bold">‚óè</span>
                              <span>
                                {siteName === "SMI" || siteName === "BOU-AZZER" 
                                  ? <><strong>Risques d'√©boulement</strong> : Ex√©cuter syst√©matiquement un <strong>contr√¥le de purge g√©or√©f√©renc√©</strong> sous la supervision du <strong>Boutefeu d'EXCELLENCE</strong>.</>
                                  : <><strong>Risques m√©caniques</strong> : V√©rifier minutieusement l'√©tat des <strong>EPI</strong> et le pointage d'habilitation horaire.</>
                                }
                              </span>
                            </li>
                          </ul>

                          {/* Authentic Moroccan Arabic Darija translation block */}
                          <div className="bg-indigo-950/[0.03] p-4 rounded-xl border border-indigo-950/10 space-y-2 text-right" dir="rtl">
                            <h5 className="text-[10px] font-black text-indigo-900 uppercase tracking-wider text-right font-sans">
                              ‚ö†Ô∏è ÿ™ÿ≠ÿ∞Ÿäÿ± Ÿàÿ•ÿ±ÿ¥ÿßÿØ ÿßŸÑÿ≥ŸÑÿßŸÖÿ© ÿßŸÑÿπŸÖŸÑŸäÿßÿ™Ÿäÿ© ÿ®ÿßŸÑÿØÿ±Ÿäÿ¨ÿ© (ŸÑŸáÿ¨ÿ© ÿßŸÑŸÖŸÜÿßÿ¨ŸÖ ŸÅEXCELLENCE) :
                            </h5>
                            
                            <div className="space-y-1.5 text-slate-700 text-xs font-sans">
                              <p><strong className="text-indigo-950">1. ÿßŸÑÿ±Ÿàÿ≠ ÿØ ÿßŸÑÿ≥ŸäŸÉŸàÿ±Ÿäÿ™Ÿä (R-ROU7 D S-SEKURIT√â) :</strong> ÿßŸÑÿµÿ≠Ÿëÿ© ŸàÿßŸÑÿ≥ŸÑÿßŸÖÿ© ŸáŸä ÿßŸÑŸÑŸàŸÑŸâ ŸÅÿÆÿØŸÖÿ™ŸÜÿß ÿßŸÑŸäŸàŸÖŸäÿ© ŸÅEXCELLENCE.</p>
                              <p><strong className="text-indigo-950">2. ÿßŸÑÿÆÿ∑ÿ± (L-KHATAR) :</strong> ÿ™ÿ≥ÿßŸÇÿ∑ ÿßŸÑÿ£ÿ≠ÿ¨ÿßÿ± ŸÉŸäŸáÿØÿØ ÿ≠Ÿäÿßÿ© ÿßŸÑÿÆÿØÿßŸÖÿ© ŸÅÿßŸÑŸÖŸÜÿßÿ¨ŸÖ ŸàŸÑÿßÿ≤ŸÖ ŸÜÿ±ÿØŸà ŸÑŸäŸá ÿßŸÑÿ®ÿßŸÑ ŸÖÿ≤ŸäÿßŸÜ.</p>
                              <p><strong className="text-indigo-950">3. ÿßŸÑŸàŸÇÿßŸäÿ© (L-WI7TAYA) :</strong> ŸÑÿßÿ≤ŸÖ ÿ™ÿ±ŸÉŸäÿ® Sout√®nement ÿµÿ≠Ÿäÿ≠ ŸàŸÖÿ±ÿßŸÇÿ®ÿ© ŸÖÿ≥ÿ™ŸÖÿ±ÿ© ÿØŸäÿßŸÑ ÿßŸÑÿ®ŸÑÿßÿµÿ© ŸÇÿ®ŸÑ ŸÖÿß ŸäÿØÿÆŸÑ ÿ≠ÿ™Ÿâ Ÿàÿßÿ≠ÿØ ŸÑŸÑÿπŸÖŸÑ.</p>
                              <p><strong className="text-indigo-950">4. ŸäŸÑÿß ŸÉÿßŸÜ ÿßŸÑÿÆÿ∑ÿ± (ILA KAN L-KHATAR) :</strong> ÿ≠ÿ®ÿ≥ ÿßŸÑÿÆÿØŸÖÿ© ŸÅÿßŸÑÿ®ŸÑÿßÿµÿ©ÿå ÿÆÿ±Ÿëÿ¨ ÿßŸÑÿÆÿØÿßŸÖÿ© ŸÑŸÑÿ®ÿ±Ÿëÿßÿå ŸàÿπŸÑŸÖ ÿßŸÑÿ®Ÿàÿ™ÿ®ÿßŸÅ Ÿàÿ•ÿØÿßÿ±ÿ© ÿßŸÑÿ≥ŸÑÿßŸÖÿ© ŸÅÿßŸÑÿ≠ŸäŸÜ.</p>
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
                      CLASSEMENT D'ENGAGEMENT S√âCURIT√â (HEURES & CONTRIBUTIONS)
                    </h4>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">
                      Classement des profils d'EXCELLENCE les plus actifs dans la culture de s√©curit√©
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

                {/* Score system explanation banner - Clear bar√®me for the user */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-indigo-50/40 p-3 rounded-2xl text-[9px] text-[#1D4ED8]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]"></span>
                    <span><strong>1 Action HSE enregistr√©e</strong> = +30 Points</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]"></span>
                    <span><strong>1 Minute de vigilance active</strong> = +5 Points</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]"></span>
                    <span><strong>Bonus Z√©ro Menace Cyber</strong> = +50 Points d'honneur</span>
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
                        <th>Minutes Pass√©es</th>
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
                          const medal = idx === 0 ? "üëë" : idx === 1 ? "ü•à" : idx === 2 ? "ü•â" : "üë§";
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
                              <td className="font-mono text-[10px] text-slate-500">{acc.email || "‚Äî"}</td>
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
                                      MEILLEUR HSE üèÖ
                                    </span>
                                  )}
                                  {isSelected && (
                                    <span className="px-1.5 py-0.5 bg-indigo-600 text-white rounded text-[8px] font-black uppercase tracking-wider font-sans">
                                      √âVALU√â üîé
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
                              R√âSUM√â INTERNE : {selectedUserAcc.name || "Collaborateur"}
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
                          ‚úï FERMER
                        </button>
                      </div>

                      {/* Detail blocks */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Points Gagn√©s ({leaderboardMonthFilter === "TOUS" ? "Global" : leaderboardMonthFilter === "CE_MOIS" ? "Juin 2026" : "Mai 2026"})</p>
                          <p className="text-emerald-600 text-lg font-black font-mono leading-none">{calculatedScoreForPeriod} PTS</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Assiduit√© en ligne</p>
                          <p className="text-slate-800 text-sm font-black font-mono leading-none">{displayMin} MIN</p>
                          <p className="text-[8px] text-slate-400 uppercase">({ptsMinutes} pts accumul√©s)</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Actions Recens√©es</p>
                          <p className="text-slate-800 text-sm font-black font-mono leading-none">{filteredLogsForDetails.length} ACTIONS</p>
                          <p className="text-[8px] text-slate-400 uppercase">({ptsActions} pts accumul√©s)</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Statut Cybers√©curit√©</p>
                          {hasCyberThreat ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 border border-rose-100 rounded-lg text-[8px] font-black text-rose-600 uppercase">
                              ‚ö†Ô∏è ALERTE ACTIVE
                            </span>
                          ) : (
                            <div>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 border border-emerald-100 rounded-lg text-[8px] font-black text-emerald-600 uppercase">
                                ‚úì S√âCURIS√â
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
                          HISTORIQUE COMPORTEMENTAL DE LA P√âRIODE ({filteredLogsForDetails.length}) :
                        </p>

                        {filteredLogsForDetails.length === 0 ? (
                          <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center text-[10px] text-slate-400 uppercase font-black">
                            Aucune trace enregistr√©e pour ce collaborateur sur la p√©riode s√©lectionn√©e.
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
                                      {log.details || "‚Äî"}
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
                          üìã BILAN EXCLUSIF DE L'EXPERT HSE SENIOR :
                        </p>
                        <p className="text-slate-600 leading-relaxed uppercase tracking-tight">
                          {userLogs.length >= 10
                            ? `Collaborateur ${selectedUserAcc.name} est un maillon fort de l'arbre comportemental d'EXCELLENCE. Excellence observ√©e.`
                            : `Preuve d'implication mod√©r√©e. Encourager des interventions op√©rationnelles r√©guli√®res sur le terrain (causeries).`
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
                    TRA√áABILIT√â DES MOUVEMENTS DE S√âANCE
                  </h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase font-sans">
                    Parcours chronologique pr√©cis des actions de l'utilisateur de sa connexion √† sa d√©connexion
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
                        <option key={acc.uid} value={acc.uid}>{acc.name || "Collaborateur"} ({acc.email || "‚Äî"})</option>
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
                              {isThreatTyped ? "üö® COMPORTEMENT BLOQU√â" : log.action}
                              {log.suspiciousAlert === "HIGH" && <span className="text-red-650 lowercase text-[8px] animate-pulse">!cyber_shield!</span>}
                            </p>
                            <p className="text-slate-500 font-medium mb-1 break-all text-[11px] font-sans">
                              {log.email} ‚Ä¢ {log.suspicionReason || `Action HSE enregistr√©e sur la plateforme.`}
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
                    D√©tection instantan√©e des √©bauches et des textes en cours de frappe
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
                              <p className="text-slate-400 text-[8px] uppercase tracking-wide">Texte Tap√© :</p>
                              <p className="text-emerald-400 font-sans tracking-wide break-all whitespace-pre-wrap">{p.text}</p>
                            </div>
                            <p className="text-[8px] text-slate-500 text-right mt-1">Saisie il y a quelques secondes ‚Ä¢ {p.length} car.</p>
                          </div>
                        );
                      } catch (e) {
                        return <p className="text-slate-500 font-mono text-[10px] italic">Aucune saisie r√©cente disponible</p>;
                      }
                    })()}
                  </div>
                </div>

                <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-100 flex gap-2 text-xs text-amber-900 font-sans">
                  <Info className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" />
                  <p className="leading-relaxed text-[11px]">
                    Ce traceur d√©tecte instantan√©ment l'activit√© de saisie pour pr√©venir de mani√®re proactive les injections malveillantes SQL/XSS, et pour √©valuer de fa√ßon cognitive l'implication des utilisateurs.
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
 * Compresse une image Base64 en utilisant l'API Canvas de mani√®re asynchrone.
 * Requis pour s'assurer que les documents Firestore ne d√©passent jamais la limite physique de 1 Mo.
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

// --- MODULE 1: SENSIBILISATION (DIALOGUES DE S√âCURIT√â) ---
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
      <div 
        className="p-6 rounded-[2rem] border border-[#D4AF37]/40 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 relative overflow-hidden shadow-md text-slate-900"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="flex items-center gap-3.5 relative z-10">
          <div className="p-3 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md">
            <Users className="w-6 h-6 font-bold" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white uppercase tracking-wider [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              Dialogues de S√©curit√© & Causeries
            </h2>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-200/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Sensibilisations terrain & rituels HSE
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 relative z-10">
          <button
            onClick={() => setShowJournal(true)}
            className="flex items-center gap-2 px-4 py-3 bg-white/90 hover:bg-white text-slate-900 border border-[#D4AF37]/40 rounded-xl font-black text-[10px] uppercase tracking-wider shadow-sm transition-all cursor-pointer active:scale-95 shrink-0 backdrop-blur-md"
            title="Journal des modifications"
          >
            <History className="w-4 h-4 text-[#B8960C]" />
            <span>Journal des Modifs ({historyLogs.length})</span>
          </button>
          <button
            onClick={() => {
              setEditingItem(null);
              setShowForm(true);
            }}
            className="w-12 h-12 bg-mines text-white rounded-xl flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer border border-[#D4AF37]/50"
            title="Nouvelle sensibilisation"
          >
            <Plus className="w-6 h-6 font-black" />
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
                      <option value="A FAIRE">√Ä FAIRE</option>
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
                    <span className="relative z-10 font-bold text-slate-700">T√©l√©charger PDF</span>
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
                  <p className="text-[9px] font-black uppercase text-mines tracking-wider">Plan en 4 √©tapes associ√© :</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                    {item.details.esprit && (
                      <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        <p className="text-[8px] font-black uppercase text-slate-400 tracking-wider">üõ°Ô∏è 1. Esprit de s√©curit√©</p>
                        <p className="text-[11px] font-semibold text-slate-800 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.esprit}</p>
                      </div>
                    )}
                    {item.details.risques && (
                      <div className="bg-red-50/40 p-3 rounded-2xl border border-red-100">
                        <p className="text-[8px] font-black uppercase text-red-500 tracking-wider">‚ö†Ô∏è 2. Analyse des Risques du Sujet</p>
                        <p className="text-[11px] font-semibold text-red-900 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.risques}</p>
                      </div>
                    )}
                    {item.details.prevention && (
                      <div className="bg-emerald-50/40 p-3 rounded-2xl border border-emerald-100">
                        <p className="text-[8px] font-black uppercase text-emerald-600 tracking-wider">üîç 3. Actions de Pr√©vention & Consignes</p>
                        <p className="text-[11px] font-semibold text-emerald-900 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.prevention}</p>
                      </div>
                    )}
                    {item.details.urgence && (
                      <div className="bg-amber-50/40 p-3 rounded-2xl border border-amber-100">
                        <p className="text-[8px] font-black uppercase text-amber-600 tracking-wider">üö® 4. Conduite √† Tenir en Cas d'Urgence</p>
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
                  ‚úï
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
                      Journal des Modifications ‚Ä¢ Dialogues de s√©curit√©
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
                      Registre des actions d'√©dition ‚Ä¢ Tra√ßabilit√© HSE EXCELLENCE
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowJournal(false)}
                  className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-black rounded-xl text-[9px] uppercase tracking-wider cursor-pointer transition-all active:scale-95 flex items-center gap-1.5 shadow-sm"
                >
                  ‚úï Quitter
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
                      Aucun enregistrement de modification trouv√©
                    </p>
                    <p className="text-[10px] text-slate-300 uppercase tracking-widest font-black">
                      Les futures √©ditions de s√©ances s'afficheront ici de mani√®re transparente.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-3xl border border-slate-150 bg-white shadow-inner">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-150 text-[9px] font-black uppercase tracking-widest text-slate-400 font-tech">
                          <th className="p-4 pl-6">Date de Modif</th>
                          <th className="p-4">Modifi√© Par</th>
                          <th className="p-4">Dialogue Concern√©</th>
                          <th className="p-4">D√©tails des Changements</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                        {historyLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/30 transition-colors">
                            <td className="p-4 pl-6 font-mono text-[9.5px] text-slate-500 font-bold whitespace-nowrap">
                              {new Date(log.modifiedAt).toLocaleString("fr-FR")}
                            </td>
                            <td className="p-4 font-black text-rose-700 text-[10px] uppercase tracking-tight whitespace-nowrap">
                              üë§ {log.modifiedBy}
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
                                      <span className="text-slate-400 font-bold">‚ûî</span>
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
      "√âboulements rocheux impr√©vus avec chutes de blocs depuis la vo√ªte.",
      "Instabilit√© des parements non purg√©s sous l'effet du temps ou des infiltrations.",
      "Vibrations intenses induites par le passage r√©p√©t√© des engins lourds de fond."
    ],
    prevention: [
      "Purger m√©ticuleusement du haut vers le bas, toujours √† l'abri d'un r√©seau soutenu.",
      "Arroser abondamment les parements avant la purge pour d√©tecter les fissures masqu√©es.",
      "Mettre en place un balisage rouge d'exclusion physique strict pour la zone."
    ],
    urgence: "Excellence exige un retrait instantan√© face √† tout bruit suspect de la roche au front. Ne travaillez jamais seul ou sous une zone non purg√©e !"
  },
  "Risques Gaz : CO, NO2 et m√©thane au fond": {
    risques: [
      "Intoxication mortelle rapide par les gaz inodores et invisibles du tir (CO, NO2).",
      "Asphyxie instantan√©e au front par chute brutale du taux d'oxyg√®ne disponible.",
      "Risque d'inflammation ou explosion du m√©thane accumul√© en cul-de-sac souterrain."
    ],
    prevention: [
      "Attendre au moins 30 minutes apr√®s le tir avant d'autoriser l'acc√®s au chantier.",
      "√âtalonner et tester quotidiennement le bon √©tat des d√©tecteurs multigaz portatifs.",
      "S'assurer du d√©bit d'air et du fonctionnement continu de la ventilation secondaire."
    ],
    urgence: "En cas d'alarme de d√©tection de gaz ou de malaise, √©vacuez instantan√©ment le chantier vers la galerie principale d'entr√©e d'air frais !"
  },
  "Ventilation : Circuit d'air et barrages": {
    risques: [
      "Stagnation de chaleur excessive et d'√©manations vici√©es au front de taille.",
      "Court-circuit a√©rologique majeur caus√© par une porte ou un barrage laiss√© ouvert.",
      "Perte subite du d√©bit de renouvellement d'air aux chantiers les plus profonds."
    ],
    prevention: [
      "Fermer syst√©matiquement toutes les portes d'a√©rage de sas apr√®s chaque passage.",
      "Inspecter quotidiennement les gaines de ventilation et scotcher toute d√©chirure.",
      "Remonter imm√©diatement √† l'encadrement toute sensation de baisse notable d'a√©rage."
    ],
    urgence: "En cas d'arr√™t prolong√© des ventilateurs de surface, arr√™tez les engins diesel et regroupez-vous calmement √† l'entr√©e d'air principale."
  },
  "Manipulation des explosifs et tirs de mine": {
    risques: [
      "Explosion soudaine lors du transport, de la manipulation ou de la pose des tirs.",
      "Impact mortel par projection de blocs rocheux dans le r√©seau de galeries voisines.",
      "Pr√©sence critique de rat√©s de tir non d√©ton√©s rest√©s dans le front apr√®s coup."
    ],
    prevention: [
      "Autoriser uniquement le boutefeu qualifi√© √† manipuler et connecter les d√©tonateurs.",
      "Balisier physiquement et poster des gardiens inflexibles √† chaque acc√®s au secteur.",
      "Laver copieusement le front √† l'eau sous pression apr√®s le tir pour d√©celer les rat√©s."
    ],
    urgence: "Au moindre doute sur la pr√©sence d'un rat√© apr√®s un tir, interdisez l'acc√®s et relancez la proc√©dure s√©curis√©e avec le boutefeu agr√©√©."
  },
  "Consignation et Lock-Out √©lectrique": {
    risques: [
      "Contact √©lectrique direct provoquant des br√ªlures ou une √©lectrocution fatale.",
      "Red√©marrage intempestif de l'engin ou de la pompe pendant la phase de maintenance.",
      "D√©part d'incendie technique dans les armoires ou coffrets de distribution du fond."
    ],
    prevention: [
      "Appliquer imp√©rativement son cadenas personnel sur l'organe d'isolement principal.",
      "R√©aliser syst√©matiquement une v√©rification d'absence de tension (VAT) avant d'op√©rer.",
      "Suspendre et prot√©ger tous les c√¢bles d'alimentation pour √©viter l'√©crasement par engin."
    ],
    urgence: "Chez Excellence, pas de consignation, pas de travail ! Verrouiller les √©nergies √† la source est notre absolue loi de s√©curit√© active."
  },
  "Circulation des engins en rampe et galeries": {
    risques: [
      "Collision mortelle avec un compagnon √† pied li√©e √† la visibilit√© restreinte en cabine.",
      "Perte de contr√¥le motrice ou de freinage lors de la descente ou mont√©e en rampe.",
      "√âcrasement de personnel par manque d'espace de d√©gagement ou repli lat√©ral."
    ],
    prevention: [
      "√âtablir un signal visuel ou un accord radio limpide avant d'approcher un engin de mine.",
      "Tester imp√©rativement les freins, le klaxon et le gyrophare au d√©but de chaque quart.",
      "Se replier syst√©matiquement dans les niches de s√©curit√© lors du passage de v√©hicules."
    ],
    urgence: "Gardez √† l'esprit que le pi√©ton a toujours la priorit√© absolue de passage ! Veillez √† ce que vos vestes r√©tror√©flechissantes soient propres."
  },
  "Sout√®nement : Boulonnage, Grillage et Gunitage": {
    risques: [
      "Effondrement brutal de la vo√ªte en l'absence de consolidation rapide du rocher.",
      "Glissement de plaques de roche et rupture des boulons d'ancrage d√©fectueux.",
      "Chutes de b√©ton projet√© ou projection de grillage sous tension √©lastique au toit."
    ],
    prevention: [
      "Suivre scrupuleusement le plan g√©otechnique d'espacement des boulons prescrit au site.",
      "Respecter sans d√©viation le temps de malaxage chimique et de prise de la r√©sine.",
      "Toujours avancer de mani√®re r√©trograde, en se tenant constamment sous toit renforc√©."
    ],
    urgence: "Ne faites jamais de reconnaissance, de travail ou m√™me un passage sous un toit non soutenu. Le sout√®nement sauve nos vies !"
  },
  "Incendie au fond : Utilisation des auto-sauveteurs": {
    risques: [
      "Asphyxie fulgurante par inhalation des fum√©es grasses issues de feux moteurs ou pneus.",
      "Perte totale d'orientation thermique suite √† l'opacit√© extr√™me du nuage de suie.",
      "Risque d'asphyxie au monoxyde de carbone pour le personnel d√©muni de protection."
    ],
    prevention: [
      "Conserver son auto-sauveteur de protection accroch√© obligatoirement √† la ceinture.",
      "S'exercer r√©guli√®rement pour ma√Ætriser la pose r√©glementaire en moins de 15 secondes.",
      "Conna√Ætre l'emplacement des lignes de vie et le chemin des chambres de refuge du secteur."
    ],
    urgence: "En cas de perception d'√©manation de fum√©e noire au fond : ouvrez l'auto-sauveteur, serrez le pince-nez et √©vacuez sans panique !"
  },
  "Stabilit√© des haldes et versements": {
    risques: [
      "Rupture de talus ext√©rieur ou glissement en masse suite √† des pluies ou surcharges.",
      "Basculement du dumper lors du d√©chargement sur une falaise friable ou instable.",
      "D√©stabilisation du terrain de fondation sous le poids √©lev√© des chargeurs en action."
    ],
    prevention: [
      "Conserver un merlon de retenue solide √† la cr√™te, d'au moins la mi-hauteur des pneus.",
      "D√©verser imp√©rativement les mat√©riaux en retrait de la bordure et pousser au bouteur.",
      "Observer quotidiennement l'apparition d'√©ventuelles fissures de traction √† la cr√™te."
    ],
    urgence: "Si des crevasses ou des affaissements anormaux se forment √† la cr√™te active, stoppez instantan√©ment la co-activit√© et √©vacuez les abords."
  },
  "Travail en hauteur sur √©chelles et plateformes": {
    risques: [
      "Chute de hauteur mortelle due √† une glissade, une perte d'appui ou un d√©s√©quilibre.",
      "Chute accidentelle d'accouplements ou outils lourds sur les mineurs au rez-de-chauss√©e.",
      "Renversement de plateforme mobile mal cal√©e ou charg√©e au-del√† des limites admises."
    ],
    prevention: [
      "S'ancrer syst√©matiquement √† l'aide d'un harnais double longe sur un point d'ancrage test√©.",
      "√âquiper toutes les structures sur√©lev√©es de plinthes, rails et garde-corps rigides.",
      "Balisier rigoureusement les abords au sol pour interdire le passage sous la zone."
    ],
    urgence: "Tout d√©passement d'une hauteur de 1,80m sans harnais de s√©curit√© est formellement proscrit. Votre vie d√©pend de cet ancrage !"
  },
  "Manutention manuelle et ergonomie en milieu exigu": {
    risques: [
      "Lumbagos, hernies ou affections articulaires aigu√´s par effort brutal au dos.",
      "√âcrasement ou coincement des mains lors de l'assemblage de barres ou de tuyauteries.",
      "Fatigue physique par l'adoption prolong√©e de postures forc√©es ou inconfortables."
    ],
    prevention: [
      "Fl√©chir les jambes et garder le dos rectiligne pour soulever les mat√©riels de fond.",
      "Savoir demander de l'aide √† son √©quipe ou privil√©gier les appareils de levage.",
      "Porter des gants renforc√©s de manutention et s'accorder de courtes pauses d'√©tirement."
    ],
    urgence: "Respectez les capacit√©s physiques de votre corps ! Pour toute manipulation de charge sup√©rieure de 25 kg, l'aide m√©canique est obligatoire."
  },
  "Risques li√©s aux convoyeurs et points rentrants": {
    risques: [
      "Happement corporel irr√©versible par contact direct avec les tambours en rotation active.",
      "Chute de blocs min√©ralis√©s d√©filant √† haute cadence le long de la bande transporteuse.",
      "D√©part d'incendie d√ª au frottement anormal du tapis de gomme sur un tambour gripp√©."
    ],
    prevention: [
      "Garantir la pr√©sence de grilles et cages de protection sur l'ensemble des points d'engr√®nement.",
      "Interdire le nettoyage manuel ou la maintenance tant que le convoyeur est en service.",
      "S'assurer du fonctionnement et de l'accessibilit√© permanente du cordon de d√©clenchement d'urgence."
    ],
    urgence: "Au moindre frottement suspect ou signe d'accumulation sur le tapis : tirez sans d√©lai le c√¢ble d'arr√™t d'urgence et signalez !"
  },
  "Signalisation et communication au fond (Radio/Codes)": {
    risques: [
      "Incompr√©hension des consignes radio provoquant des comportements accidentog√®nes.",
      "Collision aux intersections de galeries par omission d'annonce radio obligatoire.",
      "Retard de d√©tection d'alertes dues au brouillage ou √† la non-ma√Ætrise du mat√©riel."
    ],
    prevention: [
      "Suivre la r√®gle de la communication ferm√©e : r√©p√©ter la consigne entendue avant d'agir.",
      "S'annoncer syst√©matiquement par son nom et son engin √† chaque approche strat√©gique.",
      "Respecter scrupuleusement le code normalis√© des coups de klaxon avant tout mouvement."
    ],
    urgence: "La radio est le lien op√©rationnel direct avec la s√©curit√© g√©n√©rale. Laissez les canaux d'appel d√©gag√©s de toute conversation secondaire."
  },
  "Lutte contre la poussi√®re : Abattage et Arrosage": {
    risques: [
      "Inhalation de silice cristalline invisible √† long terme causant la silicose de mineur.",
      "Perte de visibilit√© critique pour les conducteurs d'engins dans les chantiers de marinage.",
      "Encrassement rapide des √©quipements et risques d'aspiration de poussi√®res combustibles."
    ],
    prevention: [
      "Utiliser continuellement les buses d'arrosage et brumisateurs lors de l'abattage.",
      "Arroser √† grande eau le front de taille apr√®s le tir pour fixer les microparticules au sol.",
      "Porter son demi-masque respiratoire de classe FFP3 avec rigueur tout au long du poste."
    ],
    urgence: "La poussi√®re de silice est un danger silencieux et irr√©versible. Prot√©gez vos poumons aujourd'hui pour √™tre en bonne sant√© demain !"
  },
  "Premiers secours en milieu souterrain": {
    risques: [
      "Aggravation d'un traumatisme m√©dullaire lors de d√©placements intempestifs d'une victime.",
      "Retard de d√©ploiement des secours ext√©rieurs li√©e √† une description floue du sinistre.",
      "Infection ou contamination du personnel bless√© suite au manque d'hygi√®ne locale."
    ],
    prevention: [
      "M√©moriser l'emplacement des brancards, valises m√©dicales et trousses de secours.",
      "Former chaque poste pour maintenir au moins deux secouristes du travail (SST) actifs.",
      "Formuler une alerte radio structur√©e : Qui ? O√π pr√©cis√©ment ? Quel type d'atteinte ? Combien de bless√©s ?"
    ],
    urgence: "Face √† l'accident : s√©curisez le lieu (s√©curit√© d'abord), prot√©gez le bless√© contre d'autres chutes, puis lancez l'appel d'urgence."
  },
  "Gestion des effluents et huiles usag√©es": {
    risques: [
      "Infiltration irr√©m√©diable d'hydrocarbures alt√©rant la qualit√© de l'eau souterraine.",
      "Accumulation de graisses combustibles √† proximit√© des zones de m√©canique du fond.",
      "Chutes et glissades de compagnons par pellicule d'huile projet√©e sur la piste."
    ],
    prevention: [
      "Placer des plateaux et cuves d'√©gouttage sous les engins lors de chaque vidange.",
      "Entreposer tous les f√ªts de liquides techniques dans les zones de r√©tention √©tanches.",
      "√âpandre des absorbants d'origine min√©rale sur toute flaque r√©siduelle d√©cel√©e."
    ],
    urgence: "Notre de devoir de mineur int√®gre la protection de la nappe hydraulique. Contenez toute fuite d'huile d'engin par de la sciure !"
  },
  "V√©rification des engins avant poste (Prise en main)": {
    risques: [
      "Perte subite des capacit√©s de freinage ou d'articulation de la machine en rampe d'acc√®s.",
      "D√©part de feu compartiment moteur par frottement ou tuyau de lubrification fuyard.",
      "D√©faut d'√©clairage emp√™chant le rep√©rage √† temps de compagnons √† pied au fond."
    ],
    prevention: [
      "Compl√©ter soigneusement et sans omettre de ligne son livret d'autonomie (Take 5).",
      "√âprouver l'efficacit√© des freins de service, d'urgence, du klaxon et de l'extincteur.",
      "Alerter sans attendre le contrema√Ætre m√©canique pour tout dommage ou fuite d'huile."
    ],
    urgence: "Une machine d√©fectueuse ou pr√©sentant un d√©faut de freinage ne doit en aucun cas rouler au fond. Bloquez l'engin et alertez !"
  },
  "Consignes en cas de perte de visibilit√© (Fum√©e/Poussi√®re)": {
    risques: [
      "Collisions graves entre mat√©riels mobiles du fond ou √©crasement de pi√©tons √† pied.",
      "D√©sorientation totale au sein des chantiers adjacents et asphyxie par les gaz.",
      "Inqui√©tude collective menant √† des man≈ìuvres h√¢tives ou dangereuses d'engins."
    ],
    prevention: [
      "Ralentir ou garer l'√©quipement en s√©curit√© lat√©rale, gyrophares allum√©s de suite.",
      "Pour s'√©vacuer, suivre toujours visuellement ou manuellement la conduite principale d'air.",
      "Se d√©placer √† vitesse contr√¥l√©e, t√™te baiss√©e, sous l'√©clairage de sa lampe individuelle."
    ],
    urgence: "Si l'atmosph√®re devient brumeuse avec pr√©sence av√©r√©e de gaz de combustion : ouvrez l'auto-sauveteur, ajustez le pince-nez et √©vacuez !"
  },
  "S√©curit√© du personnel en zone de tir": {
    risques: [
      "Destruction tissulaire ou mort par surpression de l'onde de d√©tonation de tir.",
      "Projections de minerais propuls√©s √† haute √©nergie par le tir de d√©veloppement.",
      "Intoxication violente par exposition soudaine aux fum√©es de dynamitage de front."
    ],
    prevention: [
      "√âvacuer la zone d'influence et se poster au point de ralliement r√©glementaire.",
      "Mettre en place des t√™tes de barri√®re constitu√©es de gardiens physiques inamovibles.",
      "Attendre la lev√©e d'alerte ainsi que le feu vert formel et √©crit du boutefeu en chef."
    ],
    urgence: "La zone de tir est un espace mortel tant que l'autorisation de retour n'est pas proclam√©e. Ne franchissez jamais les balises de tir !"
  },
  "Gestion des d√©chets et propret√© des galeries": {
    risques: [
      "Chutes de plain-pied, entorses ou l√©sions par encombrement des voies par des ferrailles.",
      "Propagation acc√©l√©r√©e d'incendie favoris√©e par le stockage sauvage de d√©tritus secs.",
      "D√©veloppement de parasites attir√©s par des r√©sidus organiques de repas laiss√©s."
    ],
    prevention: [
      "√âliminer les restes d'emballages de produits ou de repas √† chaque fin de poste actif.",
      "Entreposer s√©lectivement les d√©chets m√©talliques et plastiques dans les bacs du garage.",
      "Garantir le d√©sencombrement total et permanent des acc√®s de secours et des refuges."
    ],
    urgence: "L'ordre et la nettet√© √©vitent les chutes de plain-pied et facilitent une √©vacuation rapide. Rangez m√©thodiquement vos chantiers !"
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

  const [lastTheme, setLastTheme] = useState<string>("Sout√®nement de galeries");

  // Charger le th√®me discut√© lors de la derni√®re sensibilisation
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

  // D√©termination dynamique des mod√®les de textes pr√©-remplis
  const dateObj = new Date(data.date || "");
  const formattedDate = isNaN(dateObj.getTime())
    ? new Date().toLocaleDateString("fr-FR")
    : dateObj.toLocaleDateString("fr-FR");
  const formattedTime = !isNaN(dateObj.getTime())
    ? dateObj.toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' }).replace(':', 'H')
    : "14H00";

  const defaultEsprit = `‚Ä¢ CADRE & CONTEXTE DE LA S√âANCE :
Dans le cadre de l'animation active de notre culture ¬´ Z√©ro Accident ¬ª chez EXCELLENCE, nous avons tenu notre causerie hebdomadaire sur le th√®me prioritaire : ¬´ ${data.theme || ""} ¬ª. La s√©ance du ${formattedDate} √† ${formattedTime} GMT s'est d√©roul√©e de mani√®re interactive et constructive pour un retour d'exp√©rience optimal. Nous avons d√©but√© par une r√©capitulation des engagements pris lors du th√®me pr√©c√©dent (¬´ ${lastTheme} ¬ª) afin d'assurer un suivi continu et robuste de nos actions S√©curit√© sur le terrain.

‚Ä¢ ANIMATION & √âCHANGES PARTICIPATIFS :
La s√©ance s'est tenue en pr√©sence de ${data.presents || 0} agents de poste. Les discussions ont favoris√© une prise de parole libre et proactive de la part de l'ensemble de l'√©quipe. Chacun a pu contribuer activement en partageant ses observations op√©rationnelles directes et ses remarques pragmatiques sur les meilleures pratiques de terrain.`;

  const preset = THEME_PRESETS[data.theme || ""] || null;

  const defaultRisques = preset
    ? `‚ö†Ô∏è DIAGNOSTIC DES RISQUES MAJEURS & IMPACTS S√âCURIT√â :
‚Ä¢ Danger ou menace principale identifi√©e : ${preset.risques[0]}
‚Ä¢ Facteur d'exposition ou action risqu√©e au chantier : ${preset.risques[1]}
‚Ä¢ Impact redout√© sur la sant√© et l'int√©grit√© de l'agent : ${preset.risques[2] || "Non sp√©cifi√©"}`
    : `‚ö†Ô∏è DIAGNOSTIC DES RISQUES MAJEURS & IMPACTS S√âCURIT√â :
‚Ä¢ Danger ou menace principale identifi√©e : Risque majeur de chute de roches, glissement de blocs ou √©boulis depuis le toit ou les parements.
‚Ä¢ Facteur d'exposition ou action risqu√©e au chantier : Travail actif sous toit non purg√©, manque de vigilance ou coactivit√© mal r√©gul√©e au front.
‚Ä¢ Impact redout√© sur la sant√© et l'int√©grit√© de l'agent : Blessures corporelles graves par √©crasement mat√©riel, choc physique direct, ou l√©sions articulaires s√©v√®res.`;

  const defaultPrevention = preset
    ? `üîç BARRI√àRES DE D√âFENSE & DISPOSITIFS DE MA√éTRISE :
‚Ä¢ √âlimination collective (S√©curisation de la zone) : ${preset.prevention[0]}
‚Ä¢ Consigne op√©rationnelle syst√©matique : ${preset.prevention[1]}
‚Ä¢ Protection individuelle et auto-contr√¥le de l'agent : ${preset.prevention[2] || "Non sp√©cifi√©"}`
    : `üîç BARRI√àRES DE D√âFENSE & DISPOSITIFS DE MA√éTRISE :
‚Ä¢ √âlimination collective (S√©curisation de la zone) : Foration et arrosage syst√©matique de la zone pour tasser la poussi√®re, coupl√©s √† une purge soign√©e et rigoureuse.
‚Ä¢ Consigne op√©rationnelle syst√©matique : Respect rigoureux du plan g√©otechnique et pose rapide de sout√®nement ad√©quat (Split Set, grillage).
‚Ä¢ Protection individuelle et auto-contr√¥le de l'agent : Signalement en temps r√©el de toute anomalie d√©tect√©e au chef de section et port strict et continu des EPI ad√©quats.`;

  const defaultUrgence = preset
    ? `üö® CONDUITE √Ä TENIR EN CAS D'URGENCE & ENGAGEMENTS :
‚Ä¢ Consignes de repli imm√©diates : ${preset.urgence}
‚Ä¢ Engagement collectif de l'√©quipe : Nous r√©affirmons formellement notre devoir de vigilance partag√©e et notre autonomie d'exercice de notre droit de retrait en cas de situation √† risque non ma√Ætris√©e.`
    : `üö® CONDUITE √Ä TENIR EN CAS D'URGENCE & ENGAGEMENTS :
‚Ä¢ Consignes de repli imm√©diates : Face √† un bruit suspect ou vibrations anormales, arr√™t imm√©diat du travail, repli ordonn√© sous une zone consolid√©e s√ªre et alerte instantan√©e de l'ing√©nieur de quart ou superviseur HSE.
‚Ä¢ Engagement collectif de l'√©quipe : Nous r√©affirmons formellement notre devoir de vigilance partag√©e et notre autonomie d'exercice de notre droit de retrait en cas de situation √† risque non ma√Ætris√©e.`;

  // Mettre √† jour dynamiquement les textes si l'utilisateur ne les a pas modifi√©s manuellement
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
        window.dispatchEvent(new CustomEvent("security-alert", { detail: validation.error || "Fichier malveillant ou non autoris√©." }));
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
      alert("ERREUR : Le site et le th√®me sont obligatoires.");
      return;
    }

    if (data.date && new Date(data.date) > new Date()) {
      alert("ERREUR : La date de la causerie ne peut pas √™tre situ√©e dans le futur.");
      return;
    }

    if (!data.presents || data.presents < 1) {
      alert("ERREUR : Le nombre de participants pr√©sents doit √™tre d'au moins 1 personne.");
      return;
    }

    if (!data.duree || data.duree < 5) {
      alert("ERREUR : La dur√©e de la sensibilisation doit √™tre d'au moins 5 minutes.");
      return;
    }

    if (!data.photo) {
      alert("ERREUR CRITIQUE : Une photo preuve terrain est obligatoire (OBLIGATOIRE) pour enregistrer la causerie de s√©curit√©.");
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
          changes.push({ field: "Th√®me", oldVal: editingItem.theme, newVal: data.theme || "" });
        }
        if (editingItem.presents !== data.presents) {
          changes.push({ field: "Pr√©sents", oldVal: editingItem.presents, newVal: data.presents || 0 });
        }
        if (editingItem.duree !== data.duree) {
          changes.push({ field: "Dur√©e", oldVal: editingItem.duree, newVal: data.duree || 0 });
        }
        if (editingItem.statut !== data.statut) {
          changes.push({ field: "Statut", oldVal: editingItem.statut, newVal: data.statut || "" });
        }
        if (editingItem.photo !== data.photo) {
          changes.push({ field: "Photo", oldVal: "Ancienne Photo", newVal: "Nouvelle Photo" });
        }
        if (editingItem.details?.esprit !== data.details?.esprit) {
          changes.push({ field: "Esprit de s√©curit√©", oldVal: "Texte modifi√©", newVal: "Texte modifi√©" });
        }
        if (editingItem.details?.risques !== data.details?.risques) {
          changes.push({ field: "Risques", oldVal: "Texte modifi√©", newVal: "Texte modifi√©" });
        }
        if (editingItem.details?.prevention !== data.details?.prevention) {
          changes.push({ field: "Pr√©vention", oldVal: "Texte modifi√©", newVal: "Texte modifi√©" });
        }
        if (editingItem.details?.urgence !== data.details?.urgence) {
          changes.push({ field: "Urgence", oldVal: "Texte modifi√©", newVal: "Texte modifi√©" });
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
        <BookOpen className="text-hydro" /> {editingItem ? "Modifier le Dialogue de s√©curit√©" : "Nouvelle Sensibilisation"}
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
              Dur√©e (min)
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
            Th√©matique abord√©e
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

        {/* Plan en 4 √©tapes Excellence */}
        <div className="space-y-4 pt-4 border-t border-gray-50">
          <p className="text-[10px] font-black text-hydro uppercase tracking-widest leading-none">
            Standard de Sensibilisation en 4 √âtapes
          </p>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-hydro">üõ°Ô∏è</span> 1. Esprit de s√©curit√©
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Nous nous sommes r√©unis..."
              value={data.details?.esprit}
              onChange={(e) => handleDetailChange('esprit', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-red-500">‚ö†Ô∏è</span> 2. Analyse des Risques du Sujet
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Dangers et risques identifi√©s..."
              value={data.details?.risques}
              onChange={(e) => handleDetailChange('risques', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-emerald-600">üîç</span> 3. Actions de Pr√©vention & Consignes
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="R√®gles de s√©curit√© et actions de pr√©vention active..."
              value={data.details?.prevention}
              onChange={(e) => handleDetailChange('prevention', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-amber-600">üö®</span> 4. Conduite √† Tenir en Cas d'Urgence
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Engagement permanent ou r√©flexe d'urgence..."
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
          {isSubmitting ? "Enregistrement..." : editingItem ? <>VALIDER LA MODIFICATION</> : <>AJOUTER & G√âN√âRER PDF</>}
        </button>
      </div>
    </div>
  );
}

function LawModule() {
  const [laws] = useState<LegalReference[]>(LAWS_DATA);
  const [filter, setFilter] = useState<LawCategory | "TOUS">("TOUS");
  const [search, setSearch] = useState("");

  // Charger la conformit√© interactive depuis le stockage local ou les valeurs par d√©faut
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

    // Si tous les points cl√©s (4 points) sont coch√©s, on valide automatiquement la conformit√©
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
    "Sant√© et S√©curit√©",
    "√âquipements",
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

  // Statistiques de conformit√© dynamiques
  const totalCount = laws.length;
  const compliantCount = laws.filter((l) => complianceStates[l.id]).length;
  const complianceScore =
    totalCount > 0 ? (compliantCount / totalCount) * 100 : 100;

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      {/* 1. Header Section - Excellence Banner */}
      <div 
        className="rounded-[2.5rem] p-8 border border-[#D4AF37]/40 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden text-slate-900 transition-all duration-300"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="space-y-3 relative z-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[9px] font-black bg-slate-900/60 text-amber-200 px-3.5 py-1.5 rounded-full uppercase tracking-widest backdrop-blur-sm border border-[#D4AF37]/50">
              Standard Haute S√©curit√© d'Excellence
            </span>
            <span className="text-[9px] font-black bg-white/90 text-slate-900 px-3.5 py-1.5 rounded-full uppercase tracking-widest border border-[#D4AF37]/40 backdrop-blur-md shadow-sm">
              Plateforme Juridique Active
            </span>
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wider uppercase leading-none flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                <Scale className="w-7 h-7" />
              </div>
              <span>R√©f√©rentiel L√©gal & Veille</span>
            </h2>
            <p className="text-amber-100/90 font-bold max-w-3xl text-xs sm:text-sm mt-3 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              La conformit√© r√©glementaire est le socle de la culture "Z√©ro Accident" d'Excellence.
              Ce portail interactif synth√©tise la l√©gislation marocaine (Code Minier, R√®glement des Mines) et vos grilles d'audit.
            </p>
          </div>
        </div>

        {/* Dynamic score card in header */}
        <div className="flex flex-col sm:flex-row items-stretch gap-4 shrink-0 relative z-10">
          <div className="p-4 bg-white/90 backdrop-blur-md rounded-2xl border border-[#D4AF37]/40 flex items-center gap-4 shadow-sm">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg shadow-sm ${complianceScore >= 80 ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"}`}
            >
              {Math.round(complianceScore)}%
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">
                Taux de Conformit√©
              </p>
              <p className="text-xs font-bold text-slate-900 mt-1">
                {compliantCount} / {totalCount} Textes Valid√©s
              </p>
            </div>
          </div>

          <button
            onClick={() =>
              generateLegalAuditPDF(laws, complianceStates, complianceScore)
            }
            className="px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white border border-[#D4AF37]/50 rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <FileDown className="w-4 h-4 text-[#D4AF37]" />
            <span>Rapport PDF</span>
          </button>
        </div>

        {/* Bilingual Arabic Rule 4 inclusion in header */}
        <div
          className="border-t border-[#D4AF37]/30 pt-4 mt-2 flex flex-col md:flex-row items-center justify-between gap-4 relative z-10"
          dir="rtl"
        >
          <div className="text-right space-y-1">
            <p className="text-lg font-black text-white leading-tight [text-shadow:_0_2px_6px_rgba(0,0,0,0.85)]">
              ÿßŸÑŸÖŸÜÿµÿ© ÿßŸÑŸÇÿßŸÜŸàŸÜŸäÿ© ŸàÿßŸÑŸÖÿ∑ÿßÿ®ŸÇÿ© ÿßŸÑÿ™ŸÜÿ∏ŸäŸÖŸäÿ© - EXCELLENCE
            </p>
            <p className="text-xs font-bold text-amber-100/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              ÿ•ÿØÿßÿ±ÿ© ŸÖÿπÿßŸäŸäÿ± ÿßŸÑÿ≥ŸÑÿßŸÖÿ© ÿßŸÑŸÖŸáŸÜŸäÿ©ÿå ÿßŸÑŸÇŸàÿßŸÜŸäŸÜ ÿßŸÑŸÖÿßÿ¶Ÿäÿ© ŸàÿßŸÑÿ™ÿ≠ŸÉŸÖ ŸÅŸä ŸÖÿÆÿßÿ∑ÿ±
              ÿ™ÿ≥ÿßŸÇÿ∑ ÿßŸÑÿ£ÿ≠ÿ¨ÿßÿ± ÿ®ÿßŸÑŸàÿ≥ÿ∑ ÿßŸÑŸÖŸÜÿ¨ŸÖŸä
            </p>
          </div>
          <div className="text-[10px] font-mono text-amber-200/80 tracking-wider font-extrabold bg-slate-900/60 px-3 py-1 rounded-full border border-[#D4AF37]/40 backdrop-blur-sm">
            EXCELLENCE HSE COMPLIANCE STANDARD v2.1
          </div>
        </div>
      </div>

      {lawOfMonth && (
        <div className="bg-slate-900 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
          <div className="relative z-10 space-y-6">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-black text-hydro uppercase tracking-[0.3em] bg-hydro/10 px-4 py-2 rounded-full border border-hydro/20 flex items-center gap-2">
                <Award className="w-4 h-4" /> Focus R√©glementaire du Mois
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
                      <AlertTriangle className="w-3.5 h-3.5" /> √âCART IDENTIFI√â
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
                      V√©rifi√©s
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
                                ‚úî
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
                    Synth√®se D√©cisionnelle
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
                        ? "CONFORME (CONTR√îLE OK)"
                        : "√âCART / ACTION REQUIS"}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleCompliance(law.id)}
                    className={`px-4 py-2.5 rounded-xl font-bold text-[9px] uppercase tracking-widest transition-all ${complianceStates[law.id] ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/10" : "bg-amber-100 text-amber-800 border border-amber-200"}`}
                  >
                    {complianceStates[law.id] ? "‚úì Valid√©" : "‚ö† D√©clarer √âcart"}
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
                AUDIT INTERNE DES √âCARTS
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
                STATUT G√âN√âRAL DE S√âCURIT√â : CONFORMIT√â ABSOLUE
              </h4>
              <p className="text-xs text-slate-500 mt-2 max-w-xl mx-auto leading-relaxed font-sans">
                F√©licitations ! L'√©valuation montre un alignement total des op√©rations de <strong>EXCELLENCE</strong> avec le cadre l√©gislatif marocain et les normes internationales.
              </p>
            </div>
            {/* Arabic RTL Banner */}
            <div dir="rtl" className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50 max-w-xl mx-auto space-y-1">
              <p className="text-sm font-extrabold text-[#10B981]">ÿ™ÿ≠ŸÇŸäŸÇ ÿßŸÑŸÖÿ∑ÿßÿ®ŸÇÿ© ÿßŸÑŸÇÿßŸÜŸàŸÜŸäÿ© ÿßŸÑŸÉÿßŸÖŸÑÿ© - EXCELLENCE</p>
              <p className="text-xs text-slate-600 font-semibold">
                ÿ¨ŸÖŸäÿπ ÿ™ÿØÿßÿ®Ÿäÿ± ÿßŸÑÿ≥ŸÑÿßŸÖÿ©ÿå ÿßŸÑÿ™ŸáŸàŸäÿ©ÿå ŸàŸÖŸÇÿßŸàŸÖÿ© ÿ™ÿ≥ÿßŸÇÿ∑ ÿßŸÑÿ£ÿ≠ÿ¨ÿßÿ± ŸàŸÖÿ±ÿßŸÇÿ®ÿ© ÿßŸÑÿ¢ŸÑÿßÿ™ ŸÖÿ∑ÿßÿ®ŸÇÿ© ŸÑÿØŸÅÿßÿ™ÿ± ÿßŸÑÿ™ÿ≠ŸÖŸÑÿßÿ™ ŸàÿßŸÑŸÇŸàÿßŸÜŸäŸÜ ÿßŸÑÿ¨ÿßÿ±Ÿä ÿ®Ÿáÿß ÿßŸÑÿπŸÖŸÑ.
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
                  L'audit montre des √©carts r√©glementaires actifs. En tant qu'<strong>Expert HSE Senior</strong>, je vous prescris les modifications et rectifications imm√©diates ci-dessous pour prot√©ger juridiquement et techniquement le site minier de <strong>EXCELLENCE</strong>.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {laws.filter((l) => !complianceStates[l.id]).map((law) => {
                // Determine a specific technical / legal recommendation based on ID
                let rec = "Mettre √† jour l'audit complet de ce registre ou proc√©der √† l'inspection imm√©diate par un organisme certifi√©.";
                let recDarija = "Ÿäÿ¨ÿ® ÿ™ÿ≥ŸàŸäÿ© ÿßŸÑŸàÿ∂ÿπŸäÿ© ÿßŸÑŸÇÿßŸÜŸàŸÜŸäÿ© ŸàŸÖÿ±ÿßŸÇÿ®ÿ© ÿßŸÑŸÖÿπÿßŸäŸäÿ± ÿßŸÑÿ™ŸÇŸÜŸäÿ© ŸÅŸàÿ±ÿß.";
                
                if (law.id === 'L1') {
                  rec = "Nommer formellement un agent de s√©curit√© civile et consigner la responsabilit√© civile de l'√©tat-major.";
                  recDarija = "ÿ™ÿπŸäŸäŸÜ ÿßŸÑŸÖÿ≥ÿ§ŸàŸÑ ÿßŸÑŸÖÿØŸÜŸä Ÿàÿ™ÿ£ŸÖŸäŸÜ ÿßŸÑÿ≥ŸÑÿßŸÖÿ© ÿßŸÑÿ¥ÿßŸÖŸÑÿ© ŸÑŸÑÿπŸÖÿßŸÑ.";
                } else if (law.id === 'L2') {
                  rec = "Renforcer l'a√©rage forc√© (d√©bit minimum 50L/s par homme) et syst√©matiser la purge avant toute reprise pour bloquer les risques de ÿ™ÿ≥ÿßŸÇÿ∑ ÿßŸÑÿ£ÿ≠ÿ¨ÿßÿ±.";
                  recDarija = "ÿ™ÿ£ŸÖŸäŸÜ ÿßŸÑÿ™ŸáŸàÿ¶ÿ© ÿßŸÑŸÉÿßŸÅŸäÿ© Ÿàÿ™ÿ≠ÿµŸäŸÜ ÿßŸÑÿ£ÿ≥ŸÇŸÅ ÿ®ÿßŸÑÿØÿπŸÖ ÿßŸÑÿ•ÿ¨ÿ®ÿßÿ±Ÿä ŸÑÿ™ŸÅÿßÿØŸä ÿÆÿ∑ÿ± ÿ™ÿ≥ÿßŸÇÿ∑ ÿßŸÑÿ£ÿ≠ÿ¨ÿßÿ±.";
                } else if (law.id === 'L3_Water') {
                  rec = "Installer d'urgence des pi√©zom√®tres certifi√©s par l'Agence de Bassin Hydraulique (ABH) pour contr√¥ler la nappe.";
                  recDarija = "ÿ™ÿ´ÿ®Ÿäÿ™ ÿ£ÿ¨Ÿáÿ≤ÿ© ŸÇŸäÿßÿ≥ ŸÖÿ≥ÿ™ŸàŸâ ÿßŸÑŸÖŸäÿßŸá ÿßŸÑÿ¨ŸàŸÅŸäÿ© ŸàÿßŸÑÿ≠ÿØ ŸÖŸÜ ÿ™ÿ≥ÿ±ÿ® ÿßŸÑŸÖŸäÿßŸá ÿßŸÑÿ≠ŸÖÿ∂Ÿäÿ©.";
                } else if (law.id === 'L5') {
                  rec = "Mettre sous scell√©s s√©par√©s les d√©tonateurs et les explosifs en pr√©sence de la Gendarmerie Royale.";
                  recDarija = "ÿßŸÑŸÅÿµŸÑ ÿßŸÑÿ™ÿßŸÖ ŸÑŸÑŸÖÿ™ŸÅÿ¨ÿ±ÿßÿ™ ÿπŸÜ ÿßŸÑÿµŸàÿßÿπŸÇ ÿ™ÿ≠ÿ™ ÿ≠ÿ±ÿßÿ≥ÿ© ÿßŸÑÿØÿ±ŸÉ ÿßŸÑŸÖŸÑŸÉŸä Ÿàÿ•ŸäŸÇÿßŸÅ ÿ£Ÿä ÿ™ŸÑÿßÿπÿ® ÿ®ÿßŸÑŸÖŸÑŸÅÿßÿ™.";
                } else if (law.id === 'L6') {
                  rec = "Activer formellement les r√©unions mensuelles du Comit√© de S√©curit√© et d'Hygi√®ne (CSH des 4 derniers trimestres).";
                  recDarija = "ÿ™ŸÅÿπŸäŸÑ ŸÑÿ¨ŸÜÿ© ÿßŸÑÿ≥ŸÑÿßŸÖÿ© Ÿàÿ≠ŸÅÿ∏ ÿßŸÑÿµÿ≠ÿ© Ÿàÿ™ÿØÿ±Ÿäÿ® ÿßŸÑÿπŸÖÿßŸÑ ÿπŸÑŸâ ÿ≠ŸÇ ÿßŸÑÿßŸÜÿ≥ÿ≠ÿßÿ® ÿπŸÜÿØ ÿßŸÑÿÆÿ∑ÿ±.";
                } else if (law.id === 'L10_Statut') {
                  rec = "Organiser des √©lections transparentes pour nommer les D√©l√©gu√©s √† la S√©curit√© des Mineurs de fond.";
                  recDarija = "ÿßŸÜÿ™ÿÆÿßÿ® ŸÖŸÜÿßÿØŸäÿ® ÿßŸÑÿ≥ŸÑÿßŸÖÿ© ŸàÿπŸÖÿßŸÑ ÿßŸÑŸÖŸÜÿ¨ŸÖ ŸÑŸÖÿ±ÿßŸÇÿ®ÿ© ÿßŸÑÿ¢ÿ®ÿßÿ± ŸàÿßŸÑÿ£ŸÜŸÅÿßŸÇ ÿ£ÿ≥ÿ®ŸàÿπŸäÿß.";
                } else if (law.id === 'L11_Secours') {
                  rec = "Acqu√©rir des Appareils Respiratoires Isolants (ARI) Dr√§ger pour le corps de sauvetage et faire une simulation d'asphyxie.";
                  recDarija = "ÿ™ŸàŸÅŸäÿ± ÿ£ŸÇŸÜÿπÿ© ÿßŸÑÿ™ŸÜŸÅÿ≥ ÿßŸÑŸÖÿ≥ÿ™ŸÇŸÑÿ© ŸÅŸä ÿßŸÑŸÖŸÑÿßÿ¨ÿ¶ Ÿàÿ•ÿ¨ÿ±ÿßÿ° ÿ™ŸÖÿ±ŸäŸÜ ÿ•ÿÆŸÑÿßÿ° ÿ≥ŸÜŸàŸä Ÿäÿ≠ÿßŸÉŸä ÿßŸÑÿßÿÆÿ™ŸÜÿßŸÇ.";
                } else if (law.id === 'L12_OIT') {
                  rec = "Int√©grer les chartes de leadership participatif OIT 176 dans les sessions de causeries (Toolbox meetings).";
                  recDarija = "ÿßÿ≠ÿ™ÿ±ÿßŸÖ ÿßŸÑŸÖÿπÿßŸäŸäÿ± ÿßŸÑÿØŸàŸÑŸäÿ© ŸÑŸÖŸÜÿ∏ŸÖÿ© ÿßŸÑÿπŸÖŸÑ ÿßŸÑÿØŸàŸÑŸäÿ© Ÿàÿ•ÿ¥ÿ±ÿßŸÉ ÿßŸÑÿπŸÖÿßŸÑ ŸÅŸä ÿßÿ™ÿÆÿßÿ∞ ÿßŸÑŸÇÿ±ÿßÿ± Ÿàÿ™ÿ£ŸÖŸäŸÜ ÿßŸÑŸàŸÇÿßŸäÿ©.";
                } else if (law.id === 'L13_Loi49') {
                  rec = "R√©aliser une simulation acoustique et sismique de dynamitage pour mitiger le m√©contentement local.";
                  recDarija = "ŸÇŸäÿßÿ≥ ŸÖÿ≥ÿ™ŸàŸäÿßÿ™ ÿßŸÑÿ∂ÿ¨Ÿäÿ¨ ŸàÿßŸÑÿßŸáÿ™ÿ≤ÿßÿ≤ÿßÿ™ ÿßŸÑŸÜÿßÿ™ÿ¨ÿ© ÿπŸÜ ÿßŸÑÿ™ŸÅÿ¨Ÿäÿ± ŸÑÿ≠ŸÖÿßŸäÿ© ÿßŸÑÿ™ÿ¨ŸÖÿπÿßÿ™ ÿßŸÑÿ≥ŸÉŸÜŸäÿ© ÿßŸÑŸÖÿ¨ÿßŸàÿ±ÿ©.";
                } else if (law.id === 'L14_Classed') {
                  rec = "D√©clarer l√©galement vos installations lourdes de broyage en Pr√©fecture au titre de la 1√®re classe.";
                  recDarija = "ÿ™ÿ±ÿÆŸäÿµ ÿßŸÑŸÉÿ≥ÿßÿ±ÿßÿ™ ÿßŸÑŸÖŸÜÿ¨ŸÖŸäÿ© ŸàŸÖÿÆÿßÿ≤ŸÜ ÿßŸÑŸàŸÇŸàÿØ ŸàÿßŸÑŸÖŸàŸÑÿØÿßÿ™ ÿßŸÑŸÉÿ®ÿ±Ÿâ ŸÑÿØŸâ ÿßŸÑÿ≥ŸÑÿ∑ÿßÿ™ ÿßŸÑÿ•ŸÇŸÑŸäŸÖŸäÿ©.";
                }

                return (
                  <div key={law.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] font-black bg-[#E82127]/10 text-[#E82127] border border-[#E82127]/20 px-2 py-0.5 rounded-md uppercase">
                        √âCART : {law.title}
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
                      <p className="text-[9px] font-black text-rose-600 uppercase tracking-wider">ÿ™Ÿàÿ¨ŸäŸá ÿßŸÑŸÖÿ∑ÿßÿ®ŸÇÿ© ÿßŸÑÿ™ŸÇŸÜŸäÿ© ŸàÿßŸÑÿ™ŸÜÿ∏ŸäŸÖŸäÿ©:</p>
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
              Acc√®s aux Textes Complets & Avertissement
            </h3>
            <p className="text-slate-500 font-medium leading-relaxed text-sm">
              Les fiches ci-dessus sont des{" "}
              <span className="font-bold text-slate-900 font-tech">
                synth√®ses op√©rationnelles
              </span>{" "}
              destin√©es √† faciliter la compr√©hension imm√©diate des obligations
              sur le terrain. Elles ne remplacent en aucun cas les textes
              l√©gislatifs officiels.
              <br />
              <br />
              Pour toute application juridique, technique d√©taill√©e ou audit de
              conformit√©, vous{" "}
              <span className="font-bold text-slate-900 italic">
                devez imp√©rativement vous procurer les versions PDF int√©grales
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
                <Globe className="w-4 h-4" /> Minist√®re des Mines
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
              Seuils r√©glementaires officiels pour les gaz en milieu minier
              (Arr√™t√© 147-08)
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
                      VLEP (mg/m¬≥)
                    </p>
                    <p className="text-2xl font-black text-slate-900">
                      {v.vlep_mgm3}{" "}
                      <sub className="text-xs font-medium text-slate-400 uppercase">
                        mg/m¬≥
                      </sub>
                    </p>
                  </div>
                </div>

                <div className="bg-red-50 p-6 rounded-3xl border border-red-100">
                  <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-2 flex items-center gap-2 italic">
                    <AlertTriangle className="w-3 h-3" /> Effets sur la Sant√©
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
                Conseil d'Expert : Pr√©parer un audit DRE
              </h3>
            </div>
            <div className="space-y-4 text-amber-100 font-medium leading-relaxed">
              <p>
                Lors d'une visite de la Direction R√©gionale de l'√ânergie (DRE),
                l'animateur HSE doit avoir les documents suivants pr√™ts et
                class√©s :
              </p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  "Le R√®glement G√©n√©ral d'Exploitation (RGE) √† jour",
                  "Le registre du personnel habilit√© (Artificiers, Conducteurs)",
                  "Les rapports de VGP r√©cents des treuils et compresseurs",
                  "Le plan d'a√©rage avec mesures de gaz hebdomadaires",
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
            Priorit√© {flash.priority}
          </span>
          <h4 className="font-black text-gray-800 text-xl tracking-tight leading-none mt-2">
            {flash.theme}
          </h4>
        </div>
        <div className="p-3 bg-slate-50 rounded-2xl">
          {flash.theme === "A√©rage et Gaz" ? (
            <Wind className="w-5 h-5 text-hydro" />
          ) : flash.theme === "Risque √âlectrique" ? (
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
              La Cons√©quence
            </p>
            <p className="text-xs font-medium text-slate-600 leading-relaxed">
              {flash.consequence}
            </p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="bg-emerald-50/30 p-4 rounded-2xl border border-emerald-50">
            <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1">
              R√®gle de S√©curit√© (Action)
            </p>
            <p className="text-xs font-black text-emerald-700 leading-relaxed uppercase">
              {flash.action}
            </p>
          </div>
          <div className="bg-amber-50/30 p-4 rounded-2xl border border-amber-100">
            <p className="text-[8px] font-black text-amber-600 uppercase tracking-widest mb-1">
              Point de Contr√¥le
            </p>
            <p className="text-[10px] font-bold text-amber-800 leading-tight italic">
              <span className="mr-2">üîç</span> {flash.controlPoint}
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
                {view === "SUMMARY" && "R√©sum√©"}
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
              <div claxúÏΩks„Vñ ¯Ω~≈M∂ÀIuâ‘;3≠JeSb:9•óI…ı–d§!aÉÄzXVDœnwmª>lEÙÃnƒˆNDwlƒnYµ”5—”3QΩ;˚©ı'“_˝∫¬ûsÔpü ()”È™¶√J¿Ω∏èsŒ=Ô«€Œ–[´7N~‚ëqcaûD·d‰zn„`)ÚÜ/I<p‹¥qê√0rΩàˇ”à'Ò‡yh‡¡Wˇƒ#·â¿w]oT{Ú¢|ª˛	ÈNÃﬂú5˝ﬂèùæ◊8o<2¥‘€ﬁ¡?ç~ê°ªJøG·)~áŸ„Fﬂ%0‚O'q‚ù7Ω‰‘ÛF‰ÿ7ﬂayã‘∂^∂¥÷€√≥÷wpÓF·ú∞∫ãgÅµË•7Ω¿]x˝œƒﬁNè» ˛Oº≥ÑıY#s÷°Ã¡X¨7ãb«¥√%ÿ‰£pî4ﬁKØ±m˛ ∂9â‡¢?:n$˛Ò b2{Qﬂâ=X'˚ÛŸ
›I‡◊#=o˚á~‡«∞Ò·»:Ù¡¢eÿ§å˜.Ê˛îl:£„âsÏë=Á0&:wY}óaõr†ThÆàªENG~bﬂ˜√IíXÁCH8Zá%˙lÌ¢>C÷ûêÿK“ë÷kœªµÛ8ÒìÛ‚ìÒY„ü7≥ë¡¿Ë>,Ãèœ^ä€óoO∂sßæÎ≈	˛ÜM¿Âo8A@ﬁª“E[[[#8Úî‰T!∂îƒ√Y%5@ña…àˇ´¬≈ÛÛµÀOl3≥CÀsﬂıo?∂B[Ï7±≠wk/Zﬂı^l8ëˇ©s£ç∞“;_‘ìÅ7ÙöGì †î"·t‚i3{^@æ¸“¯Æífl3‰˝˜IΩA»h¡î< O≈≈Ê
=≥£Înç”Sq1˝¬˛“|∫MHA œGæ
@«6º~±xÃmîÿ©ô>|†}a0Ax	«8têb√øßçÀp~<é§ú∆·‚ëÖG:ÛÛ∆¬‹"…ü—ﬂá¡$¢≈8ÙÒ8lx'8∂∆(yµ'E‘π`îÊ2iﬁQ"úó/ä$òØepÃÜuFC'~Bâˆ"€â}~u^D∞ºë;â(|4V`{ë˜(:ã∑º8ÑÏ}>q"O>ç‡j2§§¯y„”∏_dÁ:™-
T–Ù6÷òù®	¥»@ﬂÊõãà'√√∆b·ª ﬁµÛßqÇq√è˚·$äëßÓ∑F˛∂{ëˆœ÷€õõÌÌıvY'@4_ˇÓıÔ_ˇÊı◊‰õø¯ÊóØˇÎÎﬂì◊ø˘Êœ_ˇ¸ˇõo˛‚ıïÿõ˝P¿ΩÆf%û≤lïå¥n@rNÖ3àb1 êå»	\
‡[ù∆xƒI±ß)_∆`‡àØ≤t%ìªP0¯ÿãb¿cÚqÿwÄ¡‹çÆXX⁄˜v6˝ Æÿ∂ˇ∑o˛Úıoø˘˛¸Op·z˝_^_n;n|ŸR¢}˘ÌqA◊"3B7"cﬂ√¿à	<«≈ù@™rÊπú]'„»+}Çòq‰5N#glcBhèÙ(aØq"Á∏~\Ã÷?Æ≠ô˚åíÄv$Q¡R-p—fO	SOÀÿà¬÷´’òê¢u≤ØÄ¬Äêı∞∏$Ï„»w	˛A	;n,†`ùˇ\§TÀ,´Î}•gòMÓFâtY#8Å4"˜@¢4úßß™è[Å%{ëP('˚
P÷<Œ…¶ìÆ>ÒlÚ»∑Œßp¯ÿÂï¡r’ì?]ß•Çq_X-Ú„œ‚Ê–◊Î¯uñ¯T¬1Ûº˘ 
·˙3Ô|Ì¬/¶ÉÍ©Du$ÑÎ>p«VÊÁV$Âá¢M¬g@Ï.¬œiOG3‹îûCÛ>˘Y∏-›7ÚPÒP%–åµ~Xa\∏°e£*fCäœö´‹[Naﬁ.	Héª"TÕ∂ÓG}; `y»mZªﬁ„
e°B≠÷[¢pîÛ°0bÄøﬂbê3ã≈!}ÓÕí •∏∑Ô*]∞ﬁ®¿}åì∆£ÕÍ`c;™Qê\∑£—êWÌ™3r˝>4©‡πÎE®NpF}è‘≤€âg,ãa√˚Ré+
◊R°Â¢à|6ˆ9[ ﬂ 	A	('&M⁄
*“d(øT`Q¢{ƒ©7SÁH∫yYgj'w£·»ï™v-n%¨|3pΩ‡6ö}‘ÀSm™Úƒ	&ﬁçYHMl¥§å\T∫l∏¯xn“SPπ#À?Nïm˚ﬁ){˚[[≠Óœk∫æ¯qﬁüÚvDäZ<ùË\I–Ík$Ñs›OŒW…¸,ÅøãÛ‰R]ÆÆëû^†OˆŒ¸ƒ–o√‘±ÅΩx$U[R]-˛NYäÕ¥∞ÃK-y"!≤&õà4áì‡F6X;Pnâ∆≈◊Õ˚Ì8Fˆœà7"œ"Ô»8º¡Çqt:çI[)!ügCzÆ?⁄‘K|˜\|¡&B∆Åı„«"ÚÂó\•‚èí(t'}D=°Èé0UΩÒL¬’mDFWîP‚ƒâí©=
ñHÜáÎH<º° C0f∞	Õﬂ∆úQ§‘¨zÙÍ∫√¡ªPx¶uÜ@*≤˛|bóﬁäœ¥Í,˚£ñùÉx«”wÇ.*lÊ_6?	
›;÷ˇY!9œ †Y–æ[à∂∫ ,ò(ækò6+/¶ÜÎÓı◊«Ã£ÿñw™è°ô7ÍNa˙≠AÛòƒr>G8|sKJ€Ézg¸çYâUÕ/éc2∞ËqF-ÉÒ ÚGü5¨‚Û/ú±åD–¡ ˇ‹Ç€±oËùXôóJ≠ÃpÍˇ<úêüå¬”ßdélz§Áú¯ﬁçìpìßh≥¿®ô?"qñ ~Jº„jy\ﬂÖA‚/Õ"≠eDﬂçà¥◊^±›YomN/$%^0¬√Ø¢òt6ïòtVYL:{cb“Mg”iÃM∫Æ≈€πpZèM	˝x}<±ûπá¡ƒK\≤á{·±o±¢m\_çÉ¸˙ xﬂ¶A≥-òç˜H˝Àít8T»8x9√îcxyñ¯ÓY°~¨P;∆tcÓYBâT¸ñÅ€ eËå'≤Ï’2wH„z3÷úÓ≈be’Yu7£¸Äú aJ|ÛcL›ê¯OXiC‰çDgÆ¥Cı∫p2++dV`{äU˘•^E6Öåcœ+zJƒ%<@ﬂ]ÛLfÖ€4G∆˜ê*Ω„$åŒ≠î…N§§iÎ˙*ÑÆ›∏∑9'éºI≤§±œ‹Ü_øzîÆœú$®{∞@º˙¬îm™{C˙RÍí≤ªÙ±ë?Hπ˚≥∏í¨yÁ¥£Ã˙ßÍ÷ä«Ü‡ÚÓêª„97€ﬁÑﬂº„?&^”f#Lyü¿9çëÎÅ¬æ≥r7·
#8%4”FÕ0Æ»∞˝uË#ßKF¿Èá£8!àØ–=YS_w‰è\AìáA˜^àcö·—ë›8˘ÙŒ¨rlºy…$Ωb˙»ƒ‹ïi&ˆé±8¸˜–Ωs÷çO54N$·ÖñpSè)kÆnŒ≈9°æπkÒ3l¥y}d¿Æ*£´‚æ1•áAπ«ëß‹Ãù”2èª'ª_x°÷î˙K€8$6˙≈Bmi˘QgS™U˜ò6H!=JuEÃ¥á©∏/Æ◊˜—ÀºóŸ•J∂¥÷Ωæ:∫æä<t	ˇÿIB?Úà3·ä[Ë°$!∑®∆ç…ñ?Çø^ù°«¥GO?Íg__ı'ëü\_ëıËpêEºyHB±¢ªÄ0ë‘Kù¸j<√›Ò Ìw~1=˘ƒˇ‚›7 ù≥S$œŒ$	K8Åûs‰%Á¡‹Npçã¯˝É√·8pÃ±ó‡SΩ~yó*FlD˛∞ŸçºÅZP†c∞⁄38ö≥»Û0D∂[TS©¿0¡P≠ÁÆEŸH¬“)∏ÁeõÊu”!'˛±PØ-¥µå¬PÛ0úÙﬂãfÅ˙JGÔé#?døY–ö|éå√ItQ#
Böè9v†-ß6t∏9tÏÜÛÕÊ¥Û‚Á›eıìÀ¸~¥©~p´∑ou∂€Ωí∑K‰G¬~·GˆË
`˝—dD-¸$áÎ:ÚñœHcràû˝¡Â*Io≠
œ4ÅÖ.^˛Xj∞JÍ1ˇ*Mp˝)y˙.ºxÜˆƒÿ’ÿu†⁄I/Ò∆≥ºûˇ~	LÏ$ˆzWXüß§ê7¢]”«)Ü<8Oª^<	ˆtˆSjr‰±'5Û8<wgåscM•KbÛ«lÜ‰Kòj<©„_±3?nç‚S¿Äv‘…~«êµ Ü{çûÜßÎ¿
K+ $ˇÓd›Œpéõ⁄–±èôÏ^>özM<~Évr7 ∏„‚.Ωl¬í„Y…Œd“H∫Ã˘ôø†ŒªElΩ‘¶∏8ÅsS&$ºí<¶£hﬁË8êt(æU ˚ªM+ëÌîæ9H¿êâ?§yfp$Æöˇ˙µy„ƒròLg¡V…LÉOë-'4)øVg]ë9qf»ü‡÷xˇäÑe:ö-goåL)|k~ ûìñ£ó?º >jqU[l∂\˛¨∂UºP5·\†n2œ!FÂù6ñÅ©^R¬3˘È^Ææ <√Ú¿Á˜.Ñçy≤FŒÛ¸ ¢?ÜÊ€é!v‹O)ªüƒà°{"	7æË_˛Ê◊ø§Ω˝Àﬂ¸˚øÆâÇƒ=®6ﬂ«É•7úm8nÑa∏Í	¡£@:åKe\ÑÏŸFèD‡TTõ2•(0˝ãò≥R‰B@ÉKRÌÚá3“l‚ùJô¶‹,˝®Ò⁄ﬁJ≥Ñ}~~}›Aßà∫1iüAÉÑ‹#£¡|Ë\ˇ.â¸ÿ˚ÇåùË»AFy¯©añË%g°ö2¿Û,ç–(2J®œCìlc∑‘§<)k‰‚k°ê’PpBûÃ„‹ÅúAÜ8'ì•"4∆Œπ5 SÀ¢dëµY2u…∞ÑHÒÁı€Ï2›(†ˇŸCñSÄ}$iBÊ)°ü7VàÕó%#âú$V Wí;˘J˙)§£6ïx]∫Ω(BD éspˆJŒ'¢ã&tˆó˘ôÕèÂîÔ#Åût“ôd”[Â&˘)teúTèœ$ÎéE≈u„	{≥Ÿ^à\	Z%H<âdí$¨≠Ã£ßà∫cY{«:£ ·W6SîAgj”î ß#éÚŸ®Â√I?q™@†Nô©ä{$≠‚»Ä/Sé≈Â¸Ãï[j‘∫$œÃXààÏBv«.Ú¶h¶”≥ÿ§öj∫Ë·)ÔßÇ1Õœ˘q≤x\Z≈lÃ‘˙)Q„vÖêK.fìCe?^gú< ±≤ÈYßØˇcc')QzëÂßÀŒ{Ä-áî›‡¬Åtx.‹ŒH∂˛îr⁄hbïáÙf2ﬁ0‚.p98EaSÈ®»TN≈òÎ»{&ãN>)√M‰≤˝3ﬁß\Ö‚:åÏñ‰sl3j¨
˚jyDÏü{ØÁû˘ˆ±’¨QéÇ"˚≈k¶ˆíÁÛ\TÇÿLΩÈ4ˆU$·Üqà–ëÛØÔ	Äà”¡“dÈ ?dƒQ}<C•,˘áó=[ìuÎ∆ &%Ú#˙√6€ãuñ\^%—‹’¸¡®ç#[¯uØ|X?+RQ»ÖAünJº&≥Ü˙Òï˝VÊ"é7ï÷‰œÆ0_–Ù⁄S®À3äòÎ_‰Ï|-CÆª‚iA∫ñxZç•-ÿô[í0zyÉ.
µH “eå^o‚£î£e6<¸8Ù)+ù	¿™∫E ¿–¥=“Jb&∏e‹2Ü[Øò*´o◊a0ì»cô?Î¢íu√J≠˜∞yú…N˚p˙ÚKrAF0@òXû”ÎEØ]õ%∞xπ∑’©°˙*?Ò±mÀ˙»˝ﬂªWß›#T≥oN¿x>”å¬ M=¥±’Ÿ~Öù‚˚‰ßú~2qÇnˆlo∑›}E[Txö=7#™[è`…^,ihŸ=«;/ü‘{≠ÁÌΩüøzæŸÍΩh˜ƒ∆I¶¶{p}œéë˙
=ÏÌÏlJÌΩQ‰˜ûªáv!π£6ø≈;ƒ∞ßˆv∑≥˛¢ΩÒjÔE{KLÏ9∫«R¡øJ
„ZM|ñYÌzì√=Áê∂h	§qPH™Ì∂zΩ›ùÓ¨1©µkæ◊°˚;–ﬁÓuË7∫@Ù[ß∑Éò§.<kRò”iI˙rz@_[¥™˛ÃÕ˙xT%"#Ôîy¬x¨ø˘π =Ë»JØœ/Kã'ê£'uñ˝˜vˆ{x÷R†{⁄D@§(0#œ®ˆ ˙ÁØîÆ›˝˚6`Ê⁄Öã∆7≤wòˆäôô¬Iﬂ7Ìn0[Ì)	ÄˆK&º`0§<ëM8ca i÷X⁄ÕÆ·Ü‘Õ´˚%Õ|ˆÑÂ¸∫çºc?ÜEÉE 'ﬂU.ﬁxŒiÔœ√h(ıå$4fúøÎ ©Eﬂ¿ã3Õ$îÎ—=Ñ_Ò8ÿ ⁄Ã¡¸Kf˝gƒY†¿¯ã˝∏GCF(x=.sr>√˙‡KØíG®‰1M†7È˜Ω8ñÊ¿ØIãs“nR¥c˙¬$†G†õ>5˛ˆëS|‰ (^Ùk‚˙	e$πô¨%\0Ω	i'Æ∂Œy}a~¶y‰Ω~ŸÎ{ô’p]æ6ç5/≈ûNJ¯ø¯g&jõò;ëƒé@‚¶«v™»•¨ìÀË^8úC`£r¿ùÆsR¿/»«ó¨ª≈U;x)ö#Ô†` v†„ÿst◊RBÈ5få≥3#◊=Å“…&B·EuÏ˜Ä™^G6èæø0p≈3ﬁLÕ¶9|s9FÃ⁄êõå(Îs&„ˇïqò˚Õü˛A˙óY°√ˆ—ÄQ]\w√Œ‘y∞¿ƒ˚~Ï’è1ùÌ,9»◊‚e~¢˙√	≤1.9t‹cÄ±S∏·~‡”1Çq“@ ù@¯Sk‰Äæ˙Ç§kÌ1Y 6ëˇÊL$7\ÏN¢c/øÈC_pÛ€ˇ˝◊ˇ¸èøŒ/OFAàæJ–åö∫5•CX•n]ì8f¸vÇíÉÎë1vçn[q8IÆø1Sàs‚ı°?¬å• u0Õ!>æ0?ˇCn·éSÚµ)|ËDÆÔç»áŒ⁄˛Âo˛Áøõb¸î–\_°§8d»pX.^eÏ;˙¢;_êıùπÌùEúô{ﬂ;!∑°Åç&w{0◊Ò#Øh^K⁄º∂®…#õ;{;Üâ˝áø2MåT√Ã(¡¥`¥˝|íìëG¡∆?fns‰˙
…cÑô ®™‹âÜ‘/V‡(d)°I8!Ó∑ˆøygg"œÈ•@®RG«¯{ HŒÈßËJõ’èÉ¯pèö<¯,‹Aˆ^
á©?ÍXÛ:„ØÂª3πØ·MÓx„∆›‹©öœ2—Nõ2ì&ûù#sŸπLÄê•çål%Ò±ûã≥Ü	Û|Ω·‹í&f‰:Bs„ƒ¸"SuÚc√¨(]&∫ ¿„f)ÑôM(!åüäo–öpASÚ´êW·≈?Êåì∂gî«ﬂªM*Z_Iº©∞∏ÚÛ“ ^÷=`p∫@As˛Axå«∑⁄C”eﬂ‡—±≈^gîh	.9ï6X¯I{—6ú)—2ﬁòŒzr8ÙÇq>Íì:ﬂÆÙ†â‹Iπ∞˘^ö;r√;r–Ê-¯`›S•î‹∑+{F5ö»5‚à3IBª;CûrFæñ¶©Òæ€mÔwANÿt®PB≥Ω;§Ô +·{–îåΩIÎìÎﬂ‚i‚:£èÁ£	¨YÀò—	ç{s?'.u¨áì.“6e∏Âë¶œPær>_πÌc—Lõ 6≤≥¿!Ò˚˛ÿ¡™„Ë˙äˆB\8b”i‹w&¿É˚0ôt≈ä—c¢ t`1È¶Øj~k9_ä2ÖƒW5Ú#∫ˆÕQx
‹ﬁèHç^¢˛^GAFuÊ˙Ö√:˜ÛöüIO`&ˆIkÁt+}äâì⁄ﬁß∑È©òﬂOÅã—õ¨Ñv√C«`[Ê”Gs9≤|/≥â fh¸
?ì÷Íy´≥WÀF‚%éƒ´{Ì≈c`E£≥Êá'áL(´œœíEXS*N‘rg˙àÂúÆ÷+M¸¸¥˘)@L¯¶ö÷[û∂Zá˘ÛEΩ"ÔK‘A˝7¥ë! ‹8ﬂÖq
≤ú¡âÖsÍ ¥ÉË‡∏Æ™ıàs«PEÿ˝h∏Á=`ÃÎ≤sè°GŸπ∆†}˝s@öYX·è¢)à,}*Œ‰"ΩQ|Ì3MBJsDuCz$?cäÖn »&§(Íu©Ø9¿—SÛ5†3ôP'ªj“õû7ﬁOr∑ä†E Ùê–~∆ûPMIR∂≤eKüS›x
s–ƒù9DHvYê®ÉF‹è–Ñ=>l,.3SO‰?ÛK¿–~ä˝"€Œ	‚ -§≈¡∫·©©@ﬂùM ZgÓ,»ÎÃ¡˜Ú:síùﬁ˛w'À≠ÁK_Œ-gÄCW0‰€©™¨ÆÕíò69NŒ4≈eà—˝œéÈ®:CÁ¯ìI‘ﬂª8t‡úâ⁄g}/≥/g>ô56Î˘_ ⁄˜q@5Û#ª!ñw¿Ixé¸·ÃX‚ï§G˛ci61aí$bH/&9J3ã Vg≤Ì√Ó*ó]3qÜné¥“Pç#{ò˚ŸŒÿCt]fù◊o™«¨0e®ÿgpbÜPã±3"ÃnO'≥˙j˛’‚¯Ï’#¯?:>t‡$¢ˇ5≠Ãº‘¬>Ä√5Zƒœ9A´„˚Ñ˘–B'èU´ﬂgÃı¥ê{√YbP“*iy‰ïsÃkÛÄÆ^-kÛ0Lc7å¸&9åì˙=A÷Ä˚∫æO∫~2ÒÇÿ0´q¡ûiFv†>@g£ÜaDËUË%Da‰3¨=/åó ¸Ús‰Á˛„¨ªC'Bj‡!\(@ããi2åÃ,o˜tËx	ﬁÌçaôjjloì›ÚFÃŒõz
˚±gkÃÏyyCUykk«¨yªÁ(∆‚nÌL`«lÕ–Tò7B¿˚d6€S[º‰)ÄúCìá£—å˙ÇAÉ¶Ø9zÈ%Ehù5JÖ–"'IÙ+•UÖjî¨Áû•V¥ ¸ ßèE~îì£?#j™n&0—¶KÖZ6	Ì9¬=/çN«58@>4'˚_Õ "Í+QΩôo{ÉV˘G`#Ûx(‘\H¢EuqR)CÜoì≥NEÁR§!·°§åÃ3GØºê6Ö*%‡QÊ÷Ô‰Fv…Áß¿Å’¿∏o`\Ç~·°ú“)ı‰”4U	§’WhIC¨D®ï*‰.-J˙=Õ°Í±?OT'≈‰|Ãè%u◊«Ädﬁ 3ÛDkµn{˝Eªãˇì›VólÌÏ5÷7Øøö%Î/Z€{∏º≥O÷ªùΩÎøÏ∂õÕ¶⁄ôÓ $2µi<,ŒkÏ†QZ‚[∆Aca´v≠0®Èkç H!ÃlUY3eÿ4#<
 ∏7RGM?@Îº\¿'Î √; !&,•ºBÁä¯ÈgéË∞Â¯#≤é''0# ~ÁÑQVz÷*Ï|I“*˘®n=#´$EÈLæ–hüô
Ç≤2|GéÎ5`fDa£˘)≈¿Æ˚ÜB¥xèå9≥é%hyÓ&E#«ëÉˆ!4çEZâPY™—Ä–îŒ	‰ZC§¢ß™˜∫UaƒJÂ˝qÑ}n(î®ç≠¢â˙† †h≤	˚\S|ÈLw£ëÑçàÃÆ¸…≥G<ò_	§Í`QW©’J©\V≤’‡Z2ÜÍâÚã™«√\–- œU,è~ª“Íñ§˛)Ãî ≥îïÁ¯z‹:u"◊öÓ?€Jk^îíî€÷˜VÒ(Mìg	a•y-/rC–(kØÛ#«OJ˜*Á≠ê…«r)~P˛ƒØ£cÁ¯˙J·.rÁä‘1√>![nﬂ)SL»˝pU®ì)Erb©p`ÁW
@5Á¢ËÍaFH:‹i˝öJ†≤T≈ô˜~&„Y÷p˙ƒ…¢$Û'ÌGãã@-”ÇLIAB)>¶≈iFRúºÆîLZKRŸGòrF›Æ⁄êçJnÅH¸åπ»∏A]1zB Üƒ∂◊§Z&À‚Uã$8~.ÙÊ √ƒn˙˝ñY.iY<ˇHÇµÄàB`µ…„?;©Ó—ï~ÿ RáïÇS1YL∂©X
E∑ä¶ÚGsî:VÑ¥÷“0ßj±hÎ{ÏÔ$ù!˜è÷õ1ƒñVÛIA°é.+îhV:‚’îU¨Ä™£~(ºÕZ**∞(´+JááöC¨ë(m∫æ√E [Yí	MÁŒ!Pï	}Î«^sˆÉ‡∫∏ZvŸFT»&7=8ú≈%;ò∞sgVñé≠B£TeöÊ£;œ}®'o@≈Cp⁄¸ulº©ì‹€O˜&2«ÍDDü∏‹DNPÙ@Ä™Ê;xD_	WπÍ≥AÌﬁ1cÖÙ\i:è¿¨å≤õ§∆c¿ñ‘çŸ(öõınö‰]û-‘.Ëô«$p«ï≤®TÃ©≤ŸSáKt,’ ùT%æÄ¬$wÿ9_g™ñ¨Ãe{ƒº$hR¨¢«“8¶9FÍÌ{>Í¢p‰«ÙÍÔã˛ÚË"
û_@õS“0ÕÃw^àNıiê jû0èŒ#©¿$Ê.¬cIéj∂ .˙∞∫ZB>3WªéT”*+ÁP“|G¥Hã•zÃùä3J2Ò”öÙ—+8Vú£\tËé"‘-z¬Œ≥î6>#>ı∆¯]≠§.úÉ]rºvi*k§√F*8ÉaZ•P†ÕªòP{§ÆôŒΩ84Ù—v9ém‚„d Áìı†H"Éuh·LÔ(Qä6@IÅDãkÔÆøz§rRﬂ?B:ıx.LŸIJ¡n–ùÔn“lÇ‡yÉÜª©∑·‘mIÆ◊®=ÈQ◊∏¢>‡^dS≤@ „‰0t•“ ”∞≥çs¬ødT¨¨®ÜLB©ò	W JúRiEY“í)¨¨2˜„ƒU÷oŸv∂Æ@OÙm‘Õ
‰ïƒäD≈=£W	Î	ÈÕÕ;2r†ºgÙ€ºì!RøÕKÙ„∫Ao”Ê∑	FèÊ• &1.u√b©<ô7Œ-u1ΩÃ}{ã«[.2‹`≈Etùnπ¸Q‡èºÜY?øÄ+dìwÕâ‹≠^	7ñvÀ∂¡ûd	Û1$Œ=!ËÂ˚F˜…Nã*cSÇh÷c“£ª*«†:%®gÚ1wj]\%[;˚õÌ…\Ä Ï§B0ECÈÉB√(ÇàSó*ÊXa∑|ö≈´ÂJã
mô<=ó5ˇ¨Qÿ»\¥t±Ïé3ƒÂµn∆Å—àÇ'ä∞X)√BV5aƒ‚vü4cù9≠¿„ÖgôI˛ŸŸﬂjˇõnk›«j?ŸŸﬂË¥€≥ù˝FÎøhwŸ3≠Ì^û	åÓÅ!Ê6-ŸÜqP÷c›ñ»?Ï†Á=òÒOw‰“s9‰É0˜aÙÁΩπ¶˜‰P≥‰Y®ä%
-ØïR1M§`∏÷<∏rG©L[]úeÎXa‹Úå´Jr¨çÚÁÂ åo0´¢-Fá¢›6gU¬èNùçÃ °—f/5õ1á˙∏îdU*WÆa‡Eaú&˜rdA Fî±óR¿ÛydUŸçñÄí¿{Å[ä…ü“$ÕÕ˘ΩÙAˆ¯û3ûo~Å˘a;2≤P6-SK[]Ò7{æ®UyÙQäeâüål]R„p∞∏∏Çúß6©J÷Ëí¬s”÷™\“ªÑ»MQàoóHî
ı?KÓ4ﬂEŸ»Uƒ—¬:üFôacäiVôùËıbô©≈¶Rezß{”˘õl…»ÑDxπﬁP+ıôØét+Û=ÉuP≤ﬂπüŒ4’üV4µπîòµ≤ù}¯—∞»Wka®í´·iëPq⁄1
°∫*≈!∫˛Œ=r*¡rˆ}ú†3ô—ØcÖ.Åï~NÅ⁄ÆWn¢ºLKÑÁ¡ÆTuÇa¬„1:
˚qÏ€¸qÏËZ1	¥a(<æûÒ‡e:5∫JåŸæ4ÍeV¨,1€‚ÅÓ-0ƒ|°©¨ä®]|Sgó‘oÎ;ñô2á!°C4€0~ÀãIòL9îÏ+5ìÛ8áë,ØF±ë2⁄jAôÊmdwãyO…åeHîZb≈Zú7T,4êöº^7qA'¡°|-–d‰ãJ˝;—v•&À‰˝MiπZö⁄zAMV 3PCÕ≈√≈ö›&äºxé\r˝∑‰Ñ÷™:¢Ç>¸ÛÏÊGiß≈çÆ†ZZ%4™ÎYg≥”kÌuv∂{d∑{˝´Ωvè\ˇŸºﬂﬁ⁄›‹Èî©äx¶«;Q1Å7V¬eÃ=ºT7ΩÎáÑ…»~ß¶≠TßÉëw< nÀM0WõÆŸ—çÈ’=¿mé|¶–+ê/âô˚LÉ§¶:6Wä&7¿—Æç/e∫êç=,«.#bh◊Í,eÂ§ç5ÈòΩ°?âW√IBô*Ù2…2«Ø¶nxWÚk¢^ƒ¨ˇ»¢s§7Vuñ!XGjXµì~Úl˜bnΩ)1˜d-°’ÌìÂO'i–^>1^}<«ZZúìåˆs˛ QNSl>¡øï‚iXØ¯›ÜépƒO‡iêÁ;›÷ámÚ>Ÿ›Ô¬øª;õ?ﬂ∫˛jØµ9ußπûıIˆ^∞æﬂ˘∏€&œ;õ@ßßÓîÎkü∞°ªår{èÙvˆü?ﬂÑëO›cÆ˜}í}≈aÓ<kmÓ¡:¥∫p0t÷o0}ÆB~í~É^€?√ìhèR¨êaYøè-§≈ªçQôõ{óGî˘<x,˛{IKÀ)§ê|kJ)¥¨B#-óÖÇ ØÑ4dcø{˝UT*ù¨‘û¨ 0”NÍÌü≠oÓ˜:œg¶ÍìÄêëı“€kmo¥∫SˆCY∆≤—nÔíg›Nªx4•hSz—¶{ﬂƒ<±·¶?j`F^á<S¡mµÔR®√Rô2û%‡SµÔ∫›&M€≈I◊è± fRíÛÈ`˛%=ıòò¿≤Fa>œ#‰7kz≈fK¡õt	ÏÜ≤bM®í∂ß∫Ü]è,ótÏËÄQì°ÍrrGÿÍ89•÷|*Ωyi$CUC∞®ˆU¥°wØFœ'å©3Ëù πÔZÆjw™âÀoQõ] ì5Ëäßq±N≠Òhr<•™∏ö≤∏X]¨C˘0A0Éˇ≥¬Js⁄ëŒÆÁy±õ\a(Ñ1*&¿@HÎÃ£ÈÇπ#:¶â<6∏?»kSQÆ˜QÿïáyçNXFTZNÕQª»ŒÑÀ¢`û7 QÑ˘ä∆h;∞©’Ì¥µ¿a?Öı:ÂOQ	~
ÎÁ£‘\,°ï‘û6’Ä»K=ò?FC7˚Ëbeãmû∑q(t∆¥∂Ê[/oT˚uÚ•Aäπ8Á≤A˝ı®{ﬁ&Ê<‘ÉDxK´Îøß@••Ü¨Kb—çzq`‡Ù8¨Ô•ZßéT†ÆZÖÀ’:lüÀªÜ|ì—√jÇÂÕëB∞F›)nÄ
v÷&ÀÒØ—ã5\∫!ÆLk∆“6¯r;ã˛’0tc√Pa,ìl!r&gî	∫˛ö’¨R˜˜MÿÜñW…s¨(÷√L}˚{ùÕ^ôàó˘∫Û¥J•Ú˝Y†y◊=“zT*`P‘zLÜ£’‘ÏBÎ@h:ÖÛUcä=Hj|à±<&$5Xú
+Wó+¯D›˚˚,È3õ≤ëPò”≈ºù¿M@ãëúCì»cZL˜æ?Í√Ã∞~ÇEÈcåﬂƒ»å>Üo¶q®˜=‡âD›Äﬁ∫™b∑h„Ç»Îâ0E-)R‡\AﬂAu3ÙIî⁄≠êPtpS—º·Â‘^Rf'met›ºTR$¥HÍ+$Œ±ãÜÏ3±Ê1¬IÍ¬:["ÅÄbŒÊÙûJÜ•*RksòK)Kxö—¯ÑÇ‘5öH‘gã+
Éÿ“æí=∂
Ô ⁄ç¬$Ñ≥FéØØXbÓÊæ˛[‚«ë?dã‹Î´qûÛ–åÎ´œ'˛ÿú£Á‰ß,qèY}çüZÖîkÆ·k	=≤†” CÛW⁄õ´êÔRÅÃ›ÆÅ3∫]„ß™Z∏\ë¨∑…Œ<áÓäú3¨LÍ(Q‚&`æS^3«˘Ã#+µ<ÁÖWCNs!ª€≤•Äu˛A√ª:¯yûë-œK µ*‚;J…ã÷|¬qI•±€ø±H{ªÏ7’©•Êeye≤ÌªqJ≥nıÜ~‘4;Œ¥Úl&≈*Ú2%y©†gˆ´V¥øöüµ˘ÄU«€›∏»≥öÕ‡(Ö3•ö¡‰ØikU Ÿ%A©˜ßä%éI”#”{€˘Q‡ÿçüNzFS…ŒsáöÓV´bb§ß4z[/ò‰ÒïU¬ì‡Ôt∑⁄•¬xöM¸Ó3˜˙ò&◊Nõ∏a2LıÊîIôﬁ8_îá–júáŸΩ⁄hÔµ:õ=∆ﬂ¯qhãä+áÉVÆ∆∞÷â√:kWØV …n´
+î± %\O	À$ñIü≈h=†tÕ˘≈ó<€|zmæ˘¡£óJ,‹ª¿fI®iÏ,∂ˆ˜(–îkÎË__òTè>[«ShïÓ·:Àt∑RÓ˚º˚;ã~¬¯xÎ©m<ìÈÏ„…![Ä7±T=H	GÉÁË€H\ïK´îñZ„Òœî&V∂˛øcva¨úÉÍ∆)%Ù"[;≠MÃøﬂmÿÈÌµªôŸŒs5∏@¨°ñ≤+.mq‰#´ÂèÄ7Ê…à›Û/Àç8b1ÍÒ ïP}„≠
-≈8Å˙≠°s÷†˜‘‰¥£≈†¸óá@ÿÎÇUTÇøÖåı⁄˚5ŒÊm;@M%˙‰ˆ4Zÿ€ı»≥»˜é†~7´ü,Y4¶’éQJf °eÈ∫5¨0ü5∆àê;Véô¸ó%sUÕW„p°?©Ô“ﬂ⁄†«F&XÊ/#π∏£A£†ï8WtÕ)í-)YäÏ:Ë‚EvÉÆd`Ãπ©â±™uQŒu+ıˆhj€¢êˇí%∑ƒ•º˛:&˜áC%√°A€ÚùÕÅIfä◊.¨≈ã/´ÚÑ6˛mw‰IìÙÉYæù-d tä+ˆñºÌÔ2râ]B:§W¯ëSfClS°èæVK∏∫ìæÏ_CöÕ¶ÿŸ,wÖë=˜5oÖÙÛØÒMrX∆ êﬁıWÎ˚›¸3}òœD4“‹åF⁄›lÌΩk—HäöeqäÍ>eî˜≠—^B}Ë0—4e‹,¢úï˙s¡∏Ù√
«°øûÕ«+Ú>ü¯ëµƒªN¡m”2—kö‘Ú¸M(6sÉ¨H±Õy•+◊Ìyw¿u;F‘K}∑0}ËmÅv4AÅËÜ`ß⁄⁄≈Çm≥A®ÖªÛÛ,Ω∑˙≈‘Úª˚,ﬂÎÇ~Ó^;v¢ÿÎå5ÊYÅ˘;¡Ü™ßMìSíŸ´»—öÅ{¿ºæ∫æ\sµñ …Àü2Ø·=Ÿ‡¢ú¯¡-=Üï‰Sïπ≈÷¶eëÏf•Úµé©Ùd^Î¢ËÇ4ÿ&[-Îy(óÚΩ√¸ïZNI|ù%ﬂÅE¿
GG~4úr	-Ü6îJ´{Ω’*•ZÕ≈U≤€m€òÜùÔl¥IΩ∑ŸÅ÷[›ù˝^{ìÏ|‹Ón∂~>#*7c[Ï îZŒ‡ÛíH∆◊bcê∞Àh\∫´cTP(Ê=	ˇÖØ8ÛûÉ$<ˆh÷/å¿e¯˙Õ∑%LH1ıMYIT?5V'zÅ∫©©¨jµî∫Ì}
eé<‚*öıìv…u}E5+ïj*<˜K™î$u;°ΩR≠@a—Z⁄Í*)|W<c9Pö>‹0\ûd ÊÁÒÀjàkπŒ*÷té›¥Ë(ıÛÊ!\$	èè13ÈÜ˘ü:‰$&œ#o‘Ø‚Ôù._TZâ¶ÃÂdPã4)∂¨¥^?3Ìah≈¶föùò¡©Pm>8û⁄£Zz‚±aò<†[+OA¨ë#å[RÅRÒ11(¶Ù¡¶CÊy◊p~XOñ[oWÎ˚≥]≠lªÚØﬂ˘vm¥∫ù”™ºevÁÎı Ñ5{∆\ùoŸiªÎáäj·i%ÿ≈úÀhÖ›Â©daô©>‘]–W˚πá¨˘ˆ?˛/⁄™öV€f(VxàuVC+≠ÔNcpI/A∞+ÁP¨3Ú8úÍ3≥Î2¨\»ïªÆôAj,êlqBè&:¿ÄÎ=4∑OzÇÕÈU÷V÷Ç}B€´‰Ñ«asøT∏∫ËÅ«’„‚ÏÆXH%Lõµ|8/B+#È”ºç,'Á\Çc≥†Ëèçt&é˙kµπteÃ≤ã$kb5≠2gÄ!ÇÈFááüP ¬ R√ı»ãc‡ñ˝ÏôE`äº#`¨ºh7ƒ>_´ç¬Fz…‘¿ò^”,OÂÙ4U·àÃ3π(ü4›‚2ßŸV≠(…Ü›ëÈÒ`Aõ≈Gó™€8'^ˆJË¢e¸6S≤:g=û,TtÌÊ≤x&ë‰•-˝'HKA*pO-bÏK≤-W˜Ô1GZ»ﬁ"êΩv<é|Í"cúFö^U†lï#~i5∫‹˚•H5˜RUﬁ£mmıÖ·LŒMR{2ø–,¯Ecw)ê¨» o-V+`BÑÁ;“Àw§ﬁmtwˆí“kÙ⁄?ŸÔvˆÆø2ó#,V&b•k/ù!è¶;C‚a%èæã2µ ˛–ı#8˝í†¶Ì=ÿR«¿dë£”ç[N±;ß∂*vÂœ,J‚î6‰˛ä«Ï:ìGü¶˘ ˛ÌËﬂéj3Oõ,#ÿÎøˇÊ/_ˇy˝õo˛¸ı?¿ˇø˘Ê/^_ëo˛›7ø"Ìü≠∑77€€ÎmKÕfª√∫’≤l Å‚*-…4p!u"‚^útÀnc≤6d>*{qﬁdÌ¨´f§b9Ø—¥.ò—MÙÓ˝vbª{∞È≈§KìΩÈÅü:ç]¸¢±ãÔç7¬ù‰ ∑Õ∆O^¥ˆZ›©)kÈ
W™ÑÍOãâÊ.≥Õ¡4ﬂÉ≥£Ó†Üä˛7g]ãõ“PˇÁ U]ˇ∆¡§ËÊî^∂``∏3	åº7	¸8i∏~‹«Çj+*ÈJ≥πâ^nÄÃŸ–hËÿS†MG∑xæG®ÇﬂgAZqΩ≥≤‚Åœ£T·À'ÿÙÚÒ\‡€Fe/p01˚ßUÆƒ°îb/Ö∂¸·‚X=À¸∞æUé
¡Ôõø¯ÊƒSıõ_≤CˆwØˇ˙ÔIù~ˇœØÛ˙Ô_ˇ'8pÒ'úºˇ/¸¸˙õ_ΩæöôFMÑ:wgVXÂÃUYëÚ†‰ªdE9+Ú€◊´´o˛<]éﬂ¡˙‡j±ü∞.∞`ﬂ¸◊«~¬Noq˚svŒYÙ¡8¡H5ÉˆO?góæÁÁlÍ0LìaÃ/Ω['≠∏ÔìÓı◊«MHFx⁄˛¥ÛpØıÛ÷ø∑¸¡oAÛ≤eO›ì¢f|d!Äz·âlnv {}@å‡]9ÉA4·»bºp√Éõ~wq“PÈ(#áq˙Ç¬4h≈†˘˙øRâ˜˜ÏL˘Ào˛¯Œì∑u ÒÔÙëºƒèdyë≤5˙øPKÓú¡+pØ;1+|2ô#<	YŸw˘{~&≥î x/ø[Á1€ñvæ-·$›RÔl∂»OZ€‰Õâ¡YÍJ,}4%^©ræk5b*õïà∏}oÖN,g¨˚∫˙Ô»ÎØ_ˇ›ÎDñ˝∑(Ù µˇ 7~ı˙ˇπwáJD^VQ#“3?+õREùX T°JÛ…›Ë˘Z∂¢Ë˙∑â˜	Äö!‚Q¥Òá√Î+◊áÈ41ÆÁÁóSöZ»Óÿ°≠0âÎ0y¿nØá£~0â´âA+ﬂsíõªÅ?ô_y∑àÆeSnM]È÷swM˙é>}áÓRHdÜ–r≈ÿˇÚß“¸êOÏŸ!m∂q[~§ä‹fï:ÀÂi§ÑΩÿr>ı&” ≥Jç∑Â)s˜ï”»3ó{kpJ•Ma» ßp$VZÚ≠wâ(–<%:2•ÅJ§æX≠tA…o-i°ˇÍŒ¬f€∑¥47}QJnXcævﬂuÈXïl”±	¯[@´È£ÆyÀäôπï?b…1dF¨†àÊCˆº1Ê˛mh9 —[X∆‹˛7=^zÜ≤3*√íQ}◊¨3¯ßˇª⁄f_í˙Ô”X5ÌpY˙úùÂx,«Gˇ;F´–·j˜1k˙ÀΩOºëûLg=L„'ß18Z}Ê¨©Á	u5ì¿pE»/dqIﬂ|»“˜ÃI,√∂(-Ãàô©Œq®Q{^4ÙGË¿ØÁÇ∞qF4àı‹M≤Q•«◊+ó¨∆WÙﬂÛé0B C<u»ıöÓ©⁄ Õb≥,MÚ±á’‡æ¿\º,V
Ó∑ÿéL"™‹cËœÀrï–⁄àéü` í±%~ﬂ”ıh·©z«6øØ¢xØäL ›êmı:L±xV“R•óí2(wSÂçî?)/}b+{b)y"ÛGèê,[câ∏ªÁ¬‘â1ëËË}eMX)'ô~MQZœJ*iæ:µb	"◊Æà\F‹ö2úØ‰2;ü≥e€9Òè’{ÜòÇΩ+Åp /£UøqËZ¢áÆÈ$`*∑ﬂ
5_»˛Fßµª”ÎÏu>n+Ïè»¬%ô#ÂëqûW;÷wùcƒVÔê/!ùëÎ˜ù$å Àofq∆¶à¸ãV9ÁMLVVø Lä\‚rÜ…8Ø@∫qm≤Ma*O◊(»àA7Uv)Jïiâ•—∏x/Ü–ú≤¥Áπ˙â—ic1w¿_4≈öÇb4~¬íØØ⁄.,N2¢a°ÂË ”ÏË˙îÙò©>‘˙ñì ŒÍÛ4é˛Ñ4»ÇIÙRB©VX ¥H.oÿl‹~ChãûJÕ¬J@:œ£:
Ï3<ı\
b ê¥(∆_È¢CãNK—∂€øæ¬≤)A5”_E•i>æ‹§7ü&NÆ`Ø˝Q˝ﬂÎô˜Z=dWµÙ≤U4Ü±›!\TÀÖ€õ¯'é∂¸ˆ0+’ßY·©#‘Ï´*Ê±À÷5Ωh…$÷V§Ã$1‰
∞ÆlµDß?0>`J	∞ƒ≤pÛ‹”‰„N˚ß¶¿ˇNRiVÂÈYëËÙ)‡è≤Fƒd÷G˛»≠◊ë◊†-ÒK”w)±˙òTˇà‘ÔâŒ§u¢qÁÛÁ≈£+¶∏ì,´%ˆÅ™yW)úG˝1¡’ı¯m Éû?ºÃ”™û3ˆ7ãé≥õépìü9QDkpcnUÚ>"Ë†Zº¯'dÂS4(#ÔÎ˝ŸyöæA
}}h≠?"[@[ÖJC¨#6†Ï`˙`Eﬂ÷<ƒ£†‚óäê≤ﬂ p∆Ùõ∂|Oï|∂¶12⁄®«√∞è›h{Lp¥='≈8>Ç≠6D8öu›∂Ã‡∑ŒÉ.Rëj	—Â&y—ã¥Î7êènñûK≠5èv—hÌ˙~ÉÇ{ÒÏn*h)„NÛØõUx]∂Õ√Á¸?®ƒQ–¸^uDê6îUáb2ö5>/œ=mm◊≤˙Ñ–^´±¯ä~fRñ`≈◊U¥&ëá«ò√éßÕy∞∫f(qœ+êz¥¯ÿÇ‰”SÀ‘Ê“ºè|€Áì–ë¿düöŒÊk*J`0
ôP∆ûuáCSÄz8≈âÆ®6 üOÛ€?˚“DÕhf¨|P™)Ph$2xæT¢}ÏG0÷iÉÜ˜{≥úû˘‹WØœ” õ›
,;ê g—ïøÉP±»†ÇôÆ„WÜÙˆªd{ßG÷_¥∂˜:ÌnoXëùß´∏™/·P≈&3ÑUÇ/›Z¶vÛŒfâ_ËQê;AK)Ωß(◊a˜4∞ªRõf7Í*PΩPΩÎD<ˇqÇÛgiÍ◊W¿r1Y°¶óÿ‚ıiÜÂ)„.§O+©âaÛv(G‹ƒå2æ◊% ;Qöüù´èpÏË sæ,4ß1A‹è◊1bxç6`,/Û]Ôvˆ:Ì∑k6sX⁄~7ÚCC˚›ng∫hu∫e]0>◊ª°„±¢S62X—;6ÀÖ…mCvôU>‰íWd’:§pæÏ5Ïg…ãjáZbXKÍŒïyÎY.îÚ'ØØL3—ÀLœ≤»òŒY“÷äåË“YYÈ—ºÊƒÄ	rÂÓê `+;ÿ€ïö≠J˙≥ãb™…RÿΩGÛÛ2°*ûE÷˙ ¬`
=≤≤ÆÍâø¸í√ˆåΩ^u—\Sy˘ë../¢∏</§jk‘‰Ù˙Ωãô´à	£∑ƒƒÙ˘ˆØˇˆüˇÒ◊‘x Rñ≤¨∫Ü’MY'ï≈¯#≈ıæboË´˘ùÌß(ˆ≈>lπ∞ì≤◊0-)ŸZt€Ê`aT¶J€,r*À¿©làÂˇHYÔÂúıæ?›3|u±$~#7ÕKuÜ[*ï…πn∏÷Ú|C÷€‚ÒQT±∫ÿßCu–çë?˙ÃPLÍS=2dÑ◊0¸ÇO˙≤§P‚[	V —~≤€˘#EØä^‹ªÉ˘¡{»ô¢'À9Öksa`*oxg>˚©Î˚ÿ/≈
à<)PÉ7W‘$¨©Oª\Ø.cxß-L)Œ¢∞π·iëêΩIeQR‹¯¯yÄïÉBwÇ!ªêj˙Nﬁ›:é<†8≤È{pS_‘Qì!_úq∂8ﬂéq‡—Q0|Å´7∆ÛπÇHíáÄ»ïıÃÁôò':h·<4Ÿq•⁄‡E˘‘•I=˘ˆ?˛{é,‰V¢y∞K}Ø^ÉµYR´Õ4ì»÷≠|Ô]£ZÈ≈“
¨)◊y9SO›≤G‡ÊÂéÄºPh}‹JùÏ{ß‘Iw=b—®∆ﬁÏ.WIz}ï¥Oº≠è˘„¸ëU¬Ï>'°ÔB◊3ÏqÙ3†Óˆ*p	ø”ê0Í5√/ä†n2@ò¬HñâÊ êd1)¬ˆ´˝Â~¸Ã.÷}Ã§¯"”ê).„1_R˘MËº’HcíÈªï∫Õjπ	kÖN)ho’mú≠I2"l∞Œ=· ˆX°]v≈ïƒ"›¸óô˝8àpÆé|pÓF°éÕl>˘∞i&‘¨q–Ã¥&M∂t	kGaü¬ºM:,=¬Q‡'uydr…∂‹ë@”ô'h-’µ°b=Y
í~EKõ+¡¡b	ba°EÒçÅ á¶UA¥<Ø¶<ƒå‰ÿ∞lîâø∏ê=!ÉX;5ˇbz:¬ìXtC∫a ªúM&Ù Á7”ØtÖêÇv…*<$©Nã}°2!Ít–†'&É≤TpÀ†çø.{/CSëπ’ÑπÍ6€©Q¬‚ÕS—tj!élJ”z–]ƒH|AeC©y\ÇÜ0”i—ñ2‡î§√º˙jÒyKHı}=¯ä»T—∑ü∞¿- åäæÍÈ†Õ≥¯¿6ãeãF„"È¡)$˛V€é1æg3Ï;Å«C|jGQ√\≤§ZΩaõk%1®ΩΩNÛº2ö!Á˝—»®ô¶€—ßEﬁ∏®…~Ö!àÊ;∞BÆd2†L¥ÕÔÃ®D1F˛eºAãvá'6óÊëÔñ–ÁB«¨JætvÖìŸö¿”πZ§ ¿fHZcÓ8Y¨˚…<;a-ÁãÊ≥‰p«'¿¸1-7âi;NÄ&ò´±îMﬁ6|ûq‰€_˛’Mz¨À≥KkÛ,ºã˘Mπ^%D∏Tå…:n»rL.»<Û#w˜<rÜæ˚Sﬂ=ˆí˙5M`x|`LóÜpÖYT¸xgÏçf—o≠Cøæ$k%ÿKêx|±(Gˆ4Õ
á∂W˜∞	Ô»‰°∏>x î◊=Íáo^À„aıΩfvøù:£pËæó˜€JØ‰›:ñn≠€¨ﬂ°Ûiµ˙}ﬂÂÉf£óÍ5±Ç Oz¥æﬁŸhoÔ’–$Ê5Åvú`◊O÷»Úó◊ÚA˝QiÁı
Ω?ÜŒŸÚ‰èˆv:€5˝ï#œâ∂¸8ˆ*Ã•≥ùæMÈ˚£˝VØC≤¡ËoôåbÁ»kıÈ§≤≠…+,D˜v£©¯ÉcPOfï	iù5v 	
ç¥Àx\∆ÚÊp›'ì¡6ÂÙ_=%6ù*4ÀÖîûML±¨;Wj%YSN÷.ñWq¬÷≈9ÓAÅ"'/ƒÀrΩO%cX⁄dQÂdÔE>PQ≥ó&@^ µïYeù∏Ÿ“"©/-Êæla2ÛÕE i“µ'H≈@êÒi⁄röX5<«Ñseí2„aï¨Fµ'úÓÇ y?ßi2©Ôy√qL∞$`0£∫’ÿ¥:TØxñCß≈o„!:–™´©ŒƒK
ó{¡–Ÿ-s¬G‰€ˇıøPNºubÙÄ^¯ˇV\>]s!ıráÖ?i˛Yı0+Õ9
fjc*2ı\Ê-5mŒ¥Ã†Ì¡2KÑÖ¿!õ°èﬂ^x˛(Ç%"^B!da√≈"‘ƒç´x¶bìC|=2}LIëüî–»ÃÑ€∫]‰u"oÇG√Å„jôÎ´¿“úp˜ùÒÿâX˛B⁄U®√0Jº ∆¨Üx(·Ω	â√·–Kö®é%+à]+è¸{pºJøG·i°bIKPVvå#˘0r∆ø_X-E<]Eæ0kÏM)îü¨`Ê9¥ZX≈lXaDrú∑8ëkÏ°4ÃÉ•˘“≤µ»ÎKqÑÈÖ¢»k)ñ7…™ß*‚¥6Y“uèß~K…eÕeÕ¨¢0Í_“»8!}•P èé4µˆç'Ä9KÉq6Ï∞4∫˘´Tëˆ“)vÌ…ÖÃZ≠ËB˚∞°çxi±T,{¥ÚCƒ$2G6˜Z∂ó"$ÌÖaê¯„Jñ¬leC ùCﬁáË!ä™ÆÖπ%“†êB)ÿ\Xîã!3&A(†i:I¬2ÍÃeÙ.…S{RÇ…y4
Qµt%æ@—4è>|öJΩâºHYW0¡Ö⁄ìî_Ìëª≠è€=R«±†˘ˆ´ˇsy∆.ª]ur}≈Ö“GHYZsÒ˙w#Ë§{ﬂéÅ¬w∏__¡Z+Å":4ì%R’0G«◊Wqì0'[ˇÊ·p2ÇCÔ◊_uwÙ9Eˆ,+YY\≈˙∆w@VV8Y	#<ÑPö¸⁄ÚJ‚r{zíæ≠*Iô¡%1Ï-"xf#Ç__¡—ˇ+íOÅ·9<HHéboñt∑€ﬁ¬¯“kØÔÏw{v‰Ü≈è)Ñ<Œ$BÏ˝cÃŸc∆´‡æ?:Ú—rÊ{àÃ˛(≈(öôòâ‡◊Wd<8è©!hH≥[zwÑ…K´dDv¬eˆõaÒCé≈‹≈Få‰u]ﬁ≥ó-ΩŒ’o}1ı√Áì˚¸÷wÒ ÛÇB"˙⁄ˆ>⁄øü’ÔìTUÄ¬¬˘Ëÿ∏ ≤éÈy»≠>MN9∫Ôú„y=vbñ¢Ñ©øè∂hÍS:8ñ›Î´#LF@Öö;BÈÂU≤OıcX$ûÎá#◊g"X=”YŒ‹”?‡òûo±¢b2Ôjò.¿Œ·›ŸªÔÎs5„[ƒ˙lètxª;«|463¥Oﬁ4⁄Ø,æM¥œU#kæΩ≥’⁄Ï¥ﬂ[Î{ÔFk˚√v∑Ωˇ3;÷?À\o®ÜÉÈG∆B›£zNíÎØ9a@Tñ{‚MŒf1M|	ç∆ìçè *d‡±J√ngÊ∏n∫ÜÄ–>YqxI¶*Æ]èE ¢ø{•,oç¡cã'+πµ”Ä%ôBä•RS’©à$` ¬èD{x˝5Õz?≠U∏ „ñ¶ƒn5†H)·≥†xI.kVÒÈ≈y{@í}~íZ¬à[XÅÃO√IÑIoí\≈kÄ=”¸ÕMIh(è≥0˙∫Í∫“%1ßLñÁ%g Öô{`vh∞˙vHB{©í~Å˙$¶ÍëVy	SíTu(⁄(ºÑï÷G°IŸ3ÖÀ«wªzÇ@Tqô¯ô	üw∞x™ ˝ΩYºú≠∏v:Ô˚ÂìÑòÔÕ“Â'z≈•À®å{∫˝⁄I¨`’µ≥˚ST4Øq∞Õü"sm`qu—g“2_ûÆqÆ’ß?∆+-
ΩwØN°yãf`é¬ ıÿÿÍløz—kSS={ÃASœ˘LÑåât≥g{˚ªÌÓ+⁄¢¬”ÏπaPÆQêP˛eM‚”‘•bïu˙îπU†◊&â›*‚AxäY≠©œHèˇêºFé89Ö˜x(&çéY¸¥jÁø≈Üè≥U'_“å|OÚd›ºßﬂ;ÂÊ¥ßèÛﬂ7Ë	∆–ıêuÃ˙ ÆLŸe“ò~3∑>x˘§Æ{Œà›0éÕÀ }=œ~J2GË+ﬂO±ìàQ¿∂á~ï6ß&Ìf‰9¿π´N¿<Œ¨ﬁ
úqÏπ/BåÉÉÊJàÑêPS"cûÛù√OW©O$ãœ¿ 	Íj‹è<∏Ë∂íô,˙Õ¸(ïGYóƒC€Q÷∂À{·Îqã0KÄ⁄$∞(ÆC%{:M±ﬁ®±¨€<O≤ﬁ≈ g9À”Ô”›eÔ†æê¢…¬‚*0√Y∆ˆUswÜy	£√ætÑ≥D~°<€tz‹gûﬂÃËÓvùø
wqœõôQZp∑¢TŒLﬁÄ=ï∫˚‡s¢˜
l\}aŒê?%ÿÉ@°†Æ}Ñ≤õî‹`+≠SΩ:@÷fñº¡å°ÉÁRê‰ª∆ºÛSœß<˚g∫*ssd’#H◊Ä2¬ˆ ∫Ùì‡ú†ÿä—Bí<?b˛dŒ»%}EFﬁ	¨ÁcÃ.íÂaë<9•úí§ï°Äêy°Y»'kq)Ô\éÌäWõ‹e˛ﬂÈi	xüŸJd„£ΩËmÃkZPÁ„S/Zá”6⁄«∫(.ÕÉTBæã^irOpˆﬂÆÙBõ™VõÄœ6¢\Ø;≥‰êyRÙ•kånl‘©z=éa«ÎéxO®$<>(!ú$â›‘-RÄ!~Ç√êSêK3Õ≤4≥iéYﬂùë)ûÔt¶®-hQFB%FÄgÙÌ)4è6c>,ÖÁ≠ŒusoëÁ4}˙÷–ã)9lN∆8Õå‰¬lfÃ{F–f≥©º˙¬UaPóy9˝¶<∞ıÕùΩ}>∞ù˝è€›Ω¨ñD^ÇcwJK.3¬P9:Èëî0∞1hƒp†ﬁac1wÿ∏M¿EÖö2J$≠= H•Õk3+…Èû√ªπÖW‡P≈™2ÒF¶Ú'2_e*s"kπgo˙π¥/a‹ÃúAC[lÚﬂ¨/ò{s≤*⁄´1"-à9÷Ù÷í◊n @(çÏ¡t∞ÇbYé(ú&*èA‡”*{©Ÿ{ıpmS$ï˙éTÔ.{¶1Õƒ¥BU ä˘ú^êrQ‰Æzä+¶?O‰<YHâòÀZ}˘;ò⁄Z≠€^—Ó‚ˇdªMZõÄ‚m #r›Â ê äé)ÛHÆ”2Æ∆À®ærÉ¥Ë2V
„_U÷DÙ	∆¨]∞CGV›¶å	‡òó't≈Á–ù€âÄÒi“ÊíãA ´Ω‘DÊÏÃ´Œ =#@€¬ 8t"tÅñ!≥7â"€cfë∂˜:{ÌﬁK†≈˛„%O¯bt,âmY:0’Ï°˚UÁ
ÙÆ>.Êãü°˜ÊπdÁ»·O·“ –O±É•…W»{
OÛ$måpqp‘®GÔ°\rBGrEı≠VòPïÍö2‘ä°"Ë(‰J†‹Îö0ﬂKÑBu3Rßºpç0Jø”n9Á}©ﬁﬂı"ho_oz√ra êå/W¿mR^G/N√"ƒX
êÁ<ú®©˛ÜAŸ5-∂≠Ä¶gˆP5¸ÄöœjÖ{<E^9ñπ}x®∏&Ôÿm2∑€¢Õä ùVÀÒ∆s¡T5©XÍ·'ìî0k%≥cf~xPîa1Õ±ò9√Iä˜Ç¶¶íC¯±FfÛπ≥‹Ó*q¥Ñ–VœÏûIówò–]JDcèÕÁÆ ≤’Â∂ ‡TÚº‰_«@d‡óqpS§è©^‰¿j-ò2Ö∂Á˙ì°•∫ú-úﬁ±Âåw˝ëÃJarÃ%Z8ÓBì„m˚f…„«: òËG˛€∑&Æ%~¨∂fíu5G…‹ç°(˘ÃñﬂW≤ë41≤ˇJ°Ø≤9v™Ïjfá©˜È—?~?¡Ç't!Ì„)I⁄fMúhâQÂ¥≈R„_™k‡ø+ßoΩŸŒ√[}këIç7ó˜7e∂ºÇ˝L;º·Ü^ñÚíÏ]_—oiáßIãTÄ√∂k	€Åä∞`#ÕvC÷˚Ô[VDJâTÈ©ä`mïcÑè.º∆#∆ØV≠ÓŒíz—‰ôKäú=$8Œ›˜ÿ°éØp™ 0•E€≥RE…knVÛ›ú∂iâb-zú‚©µT)˚ÿ»ôVK˛êsff"k™ÕâÌXY q‘àaÈEf≥^”◊<^#Àèlùrc@⁄ÁåuËínWÅXfù¿ãízm„˙*ÉÎ+¥êg—}NöóDƒ‘«Å8„Ë˙Î¶6 »è$†˙Ù·5Iœõ!àj,PÀäC√ 85¿ÀúmŸ∞$åG"gåV“¶=üﬂk2izne^Q\âÿc(Y¯"éÁ3']ﬂ`ì@Øº¡
z—	<D„òißËE∏[πâë7@ùr‰±&QŒ≠IÍß<·˚¥¥“Á¯QœÖxôµ∞+¢’è•ö4˚¿óZK∆DöÖ˚7ß∆[/nHyqÌﬁŸµ%ﬂ∂•r|ºªÒ|#<°„n˙£œ,˝{#iƒÛQ
ÈïÃQ0ò%twmx‰√ÈŒTÿ4yıû >√è:W!Åæà}¶Xzı˘ŸïôÀÊÿ=≤HÁ&∏Hì"Âr€†êq+úÿ•ñ3dX˘∆Á∞.∏”B≈„9eo¿πŸ%á¢ëë'>ıI9·¿”Ù‘¡61á≤¥†v˝´ƒã'·1ˇ{DC<¬I¢±8˚»¬⁄¢;8úT®±£>9˘qƒ<;Úûíu/Ih§ûàxÏ˘u1èb9T°¶}“É.ÎƒÀbÔ1©C8¢ep‘¯¯qNiX !»⁄Å'fóPE≈Xj˛ÿâaù‘±A’û≠‹.ÿâ ßñ=€>⁄ZP¿Ω»âe”m5‚YL:ßŒäî©ïT©Ê‹úäôΩù©?Öå¬j¢¨‘àa“êöıôEz#>¥%q3øyy,n˛’√¨t/ÄeSæL1ëùIkgØÆëS˛ä∆NÕË¸=–2£‡[c´“wÄàn¯Êñæ‘!WÕñ!.hÓÅa#∑⁄J$XmZIzíf—eqF≈≈oÁQæævıÕäèL£>¢‘\1OiãlπUı∞b«îËîÎ*‰¥±ïî:2—‰ñ™Î)w*<RTZ1oì°≈ùL£ô"ﬂÒï";åÕúRDÂU¨ôj	`∫◊_ıv6˜KåC[≠ÓG˚Ì.Åß[õùﬁıWˆäA≈ßGÅ÷o §÷è¨’Rã"®˜ß4X=leÊ™oiYRKsΩ‚ßÎ≈„U}n¿ç√Qå:óªÃNy˚Òn`∏±o10ÄŒçjSLùi“íh≤Ïlµû(®òy4_ûœtÚNQ#YÚµ∑+_Àµ”j•¡EO˜RªÅ√I∆	3ßëÍ2°‚‚V±.Ú≥0¸åfB≥Û¥dpaÇÓ$∏˝U2ë2œXµ∫	VdÅ;ÚBq§=äºcT(^_ëG–aıí|˚gˇGöfËM…èo5)Ebﬂà6ÊÜX? Ç¡ÊõÛã/•ËhÒ÷ Kq[˘cÇ*√¢∂PGkŒú∏àﬁzãÀ¡ƒŒîª HC˘je›(æB-f2≈@7ïŒ[_§±;*ÁisÀ°‚ô¨]\ês8$Å8¸∞¶
ö‹@ÀüôWo{g~Rÿ^ƒqürﬂ<uUWJ0c$@ﬁ‹1ås∑-Në&û˘Wä¡ñ*†L"y¯x#S6‚ î–Ã˘âÍ—<ñ ¯\â«/˚5≤ãÔ"∫¯.fNT:}´ÏF0Ì√`a
=A-Iò*ï/†∫ï®†Xœ [“‚ÍÓ ≈LıÇk®ı≈°K≠]±i(‰‚ºéÄ‘RÄá£ﬁ§ﬂ˜‚∏h˜
ï8’6∂⁄∂jõ™ñ*–”KõäêdZ#ÂÙD«˚£#)BÌ e'|Í)¨ç…è6å=ã)ön∏‹dÓmld∆èi[ô°ªø∫éúÈ üq÷âÊVmòqŒÊél∏¶ âÙj[ÃØ3<UdïR`,∑Ø(‘Å¢®vky®Ã‚,wù⁄Sv7ûØ]òå+◊Û"`óçE∞>˝æ◊ı˙T
†e∞¬˚	√ƒê*TfclO‡zAVÀ–*©£⁄¸¡≤U≈JcÒÊÈù¨VVñá>Îç'£œ~«;ËÉµ¥Uãˇ0ÑÀZCw”$J¥É˛CzÁº8¶õä∫ﬁª_;£s≠S‘+:ÈíJOoâwlcÍ&£œb©›≥ <ƒ¯a9@í∫gÖ€5„K§9EÍ¿0rN¸c(Mìér√;ÅÌèR-∑0ÿ]∫Ë–E§8•°£Ì(
#ëd‘6Ô∑v;dK|√Ë>
TòæÌ. ¸ËB7v®?3HÕZÉ¶N¶≥é<ÉÛò¡•¬®ÎÑ¬…*5H
ji6ˇ°∑G}êâ¥?M?∆À=6\œ≠◊h/sßﬁ·∞ñ◊˘|JƒÎŸÂ’ÙÚpº\S^(Aøïﬁ\gsú%˘‡ÚQ´‡’Ï≥,–ìt+{i
O¬É/¸SwÕpBö„ú8~¿=gx$LæÒG rX~·Ω≥fÙó4«ìx¿üÀw“˙V8¸∆FŒóç.'b_2¸Z◊ﬁããÜ&‰Ui[ÑÂÀ9Dt¥ﬂ›‰qÂ,≥+¸Æg/⁄‰•-g~ú¢"éÂ›˜Å*˝eﬁKT”K¥£ΩßŒ…3J/ç/4íÿzﬁ´Ë%È;I@wJKMè‚gÌ9Ï)ÄN{A‚‹˜f	ê’ )»!UAÜ$rNÅïu0ê™6K‰£0Õ‡‰∞ãÎ.Ω 3æÏ°&˛”äëﬂ∂-nˆhHç◊Ë∏∏f¥!õñ${™E0?|§Fa±J@ë’|Úa$s¬â¡O	
¸å∞;AYËƒ	Íî5≠ªÙíK~Dff	Ü”g!ˇÈ∆F—*ÕÛ!{ã˛‘Ù+›∞(œ9¿ú∆≤Ÿ¥˝ªÜ~?
ÅFΩwÂåcÁòÖåµ‚xy_03º{y‰»è©∫âªO9÷ºYª¸$•÷ZàoJ´√±x@â{ädƒJ –ø9_ˆ|⁄∂M|SΩîD6aÕñÉf2@UV\œ	zÛ(å⁄NPØS-≥·7˛l»2]?ú(€u(,ÎÖuiö[+ˆ0«dº
lÕ#°©”ph9…†	"¿oAÊ“DŸFx˝ò"ªˇC∏/%x¯‰=L_ÆæwÅè6ìêóRöié∑Gqbqñ‘Êk3óü‰™UÉ1#≥“ÍÖ¿ñò¢néí*U·™∏r1ø¬ª	
øAåF5X$—ãOxP˜sòAÊA≤–#€Pg(ÀÇ”˘U-n°(≥.(œ.æ]’Ã*jij™YmA˜kˆ>Ω`¡Çf,”+B,P5˙B¨"∫“~ãÉM¶ZÏ¨zÉs8	ú®k™¬ã›Î©¢à¡∫*\≠¶î	´˙*¯^‹ì·R⁄;ÉFìEë≥≤b/”r ÚâUI3÷Àr ÑaQvÁ=˜¥xNF≤†ﬁîFU>ÁñÙZMeZLFäx*OFëìQuùsöÆ@d!å†|πΩ_ù«®7¨ˆ)]€≠Öa—å:Ë+:U¥{ó◊€AãÜœŒ3`n\_8Y#tﬁsYÄñ:CIÕä%KI'œbTãÛN_†!„∏b¨4tFÓıUŸ*\U	>É€ÓO.≠MM¨*:ûiGÙ#›€z:‹Kât<áCŸπˆf»L0PáÏﬁÁL1•c+ê∆ºjæ»‘¢uO0c!È9ìÔÿA⁄ywËƒV|eJl  ÃÔ≠‰®Qm6’îœ7¬§À\ûøHïä»¬‹ª=K£r&¥{G˝µÏMó»¶'QHÅì¥h∏‡ó¿•«Lö≠çv¨Ø`ÖuF]πf}í≥òö\åEfK§
ú{≥Ê ¬èg›5≥Î˝”jáón;,a¢§Ø∂‹†‘R¿T·‹2à¬∞`]tÂ¸ÅU. ß:q··ßBˆDU;~FüyëúV§V‘— ÃÁâ%ÖãJjI?Ó9'πvù˝(V≠√)5qÇü“woÖ.ÀIπ•\î∫P•˚{¬¸≤ÙÉÙ=¢h ⁄á4'[ﬁ#ˇ”o åÎ3rÜ8C'ª4AÄ⁄KPﬁï8fE±„l®í‰Á{|èöqÃ¸©àWlÄß|~ß’fï5ÀgtZyŸ®ÿK1Yù4©¨”¸ªíf§>˝õÉÍqôëæH†∏\>të€	ü<—@AÇ%ÖeNÄ0Mùà?Èu⁄*1BF˛[˘1q¡Ú'≈d
ÚÛ‚µ˙.…OßYÖÏôIÿÈÌdöì4\â,Ãœ‰Qß'π'5ëh˛∞Ëi.∑Ô®c•˜∫Nﬂô±jÔÛâ?¶€'7…Øk+>ìPYpº§>«ÎÂ'”DÏ¡K·Y8∑6ΩX€ô¸∫6
Ñ>o=å∆ Ñjò«œúSgv⁄S7CπY–KK÷∆ÙÆµµ¯ﬁƒ“ñﬁ≥∂Ùí^KSvSn{)¶àUpé[J≤ƒ;iV3úÊK/Ò¢’´d!ΩÂÊ^kïëÙÙ"√ì©pÇcÑ‘ï"z£ï¨≈ı|é)ˆÁWd,œØÀ•\Oq&ø,¢Ö:˙˘Ö∆s`AYh)Çk~YÉH„-pÜ{úwRpIo]¶ƒ='Ì∞?ıìr0H‡∑≥üF2œÔëg@ÎŒm1˘KÄ·ÔÀ2[‰˜'Å0íƒ<XHqΩ”¥£µˆà8IÇL4Ω#ç◊q]>ÉE·^>ôf>≤Ù‡YÜSˆ‘*…;À,ÂÓ*ÈGÁ„$l[ÍÜ√˝˝ŒF]ÑΩl∆∆◊›KüÃ◊Ax.Ω(c©∞@¬≥ŸU˘aaÈÑá≥´Ú√È¢÷ÖGyœOüWñ?T<Ÿ»c§∑©7")üPß©gÎê£\™ª⁄!03õn…ÀÃZ+Ac˝¬∞˛˘4uò3BùÓÏêó±CR⁄Ù!à/	gK¿ﬂê.ÑJ1LKë%∏>•ûbÙ=ñtÿ6(§ÿå/«!•Ï®⁄OñVöõÔiÓ¯¨è {‡≠;„˘ëÃ’ıú~“d…1i¥ˆ„{[õÃ-⁄”ßôß0¿:…g‚Ô¯iÛ`˛eŒn„55KÚ	–móÒ`©Âú_Ú:CÁÿCs3kò≤ªÒÛfp~å?ftÍñø_X¬ÅÉ~ÕÑ«=Ø?â¸‰|oÄéıºSö‚<Í¿ÓÁ?Â!Îµ…Ë≥Qx:épˆx{"lª0éÜOõﬁ+lç,çÖ–É8¢à_≥ˆ⁄£ªÿ$K!jjí–Öÿ£ºÉ∞Ï˘e⁄+É≠wvˆ{Øûw6€Øˆw7wZR?Gpú¡‚’“⁄úØ“¯ÌWÙÄ}5£;Ä‘$rN?∆¨´‰ìm<iŒOØââ.g…Vg´ù]£âf…ïà≥´Ë≤í€≠)¢:»I}·πº„⁄≥Õùıü¥Â°≤ÙÒÃÖHjçô„8†›ãŒá/§F.uFÍåéÄW»˝îp¡[«b¥ÜËú¬É‚]?£Ìü"Rn≤>âìp»~◊bíjﬂØ°”´I&mı†{Ò‹Ô0yÀ–	N<X,ìNhÒ4n·øæj¢óå0Ò»DˆQB“Rê
º'Á¥À|7÷à≈óCt›aû+î‘≥¶¿1ºQ]pè·◊Uó·\‚ºú⁄T⁄î¸˚•2?ŸπE†J™iü—VF°{pıi
zTB£˙ p~P¢ñﬁ710åÈ•Äa‰¥hI˙|ZâÇ‘$5	S%‡√ÕO·∏ÓõÜwèçÙÛÜÕßá•ºLn[tÙ.ó’sBÃsµª›ˆ~ó¨íMèvœk ¬âéÄ}Å7ÙΩ/–Ã·a@QòˆfM—q§ãùN"’mâû:¢ÉVñàø#W,∏?∆ˇâ∫9N“X¬TírSaïìe!£>%±Ÿ±ã˜i•Y…ëÆÿΩ¸z*⁄∏πFC∏+ã9ÆQã—CYgQlè«◊W}ˇ»øæ“tn™‘∫Á¢ôõi)Ñ{≤$Â™J	ı…T∂ dWÑÁ2ì>√	˜SÅ3_e9m,yJÓ1†cOE6%¥h&0v'Ò™H®mæˇ>˙Z†ﬂ'+Ô¬¯7°c NœKœÆíy≥é#{qÂÜ;≠V√Ωë:CmUIè!7™¶¿ê€ò4≤¯Ì Í(E	w%TÀ#¿πí5ÖyÂ≤Au•ÛËz≠å∫D2ñR(C.“¡ü]x*éJÄ•ßD‚?È¬™‘JÏ•Âb‡é˝Q«L˘j5Û„å¨••ûµßJâû∂/⁄BàÎ†∂B√ıv¬MÊÿà)gbˇx‰E⁄8iƒ∂È’põH£º˘÷2®§’\‰>.SÆÆ“» ƒ‡xEÊS°f<M¶Úˆ4≈¶¶Yı,ÂÒÏzë.[–%
2óQ´/»NZâQeÈŒ¶«pŒ\…%ÆÑû◊Õª—ö•cöõ#4 ◊£L-ˇ4I&;GÆØ»ì5≤Læ˝Â_ë}[A•‚=ßGm°Këﬁ¨0,}WúIíÌ°rÓ®ŒÆã“$ó>‰ŸmÍ.wƒlG‘ùÄ'~L=tÛíIü§!ﬂ»;ç@ls& ·(„ø¸dO0S˚ÙI‰Œ≤W
#¶¸õ<`›π<a¸\Áb 1¢ŸX⁄Ii°zÜ‘å˜*„	£%˜±Í≈}˘üàÑﬂ˛ıﬂ˛Û?˛öW+!m“ª˛j}ø€Ÿª˛ä|∏ÛÆìŒˆ^ª€†3H=_1ö˝i≤u••„WwnÖ =qñI2@J◊›$Tÿ#˛pÏ†_ı∫Nü‰ÕÖ+¯≥I® Ω¶@l Û
˜∑√QöIÎ>4Îzn8Ç˜qÔ{GG!Çg<°NQ¥\6©?'I‰¡Ò<GvÒ∞-3‰ﬁ'ÚäfJ¸N∂/ﬂ<Lê•D}Ÿ∞Ì	M⁄ÛF>»õ∂r$Th[“¸æ≠¿w∂¨Û—~˚>Ã˝˛~˜C8[ÓH¢ôJå˘Uíëô‰≥‚Tô´}±£=çu"1ï1Ú´ÁìÉ%ò®ì:‹aDœ˜=ŸèÖ^K;¢˘¢;>¢p:@ÿd'rQFîvDﬂÛ u∂ñ≥ƒQBç‘I#—jeÃøj†Ø—´e¸:ı˘Y˙_s~eÊ%/^”àáaòhÅ¯[∏bSÔﬂí"]rç.KjµAë£ëæDãY›´π—ÅEıÈ±Ê}†ogŸCNËÄ¨f¶”úì6@@ÊúV⁄ÕóAÆV—%Ÿ‚ècM@WZÅß¿ıöV7∆+˙/˚(Á¿8ñ`«˛§úÔÏ1uWó"Pig´+U1MZÙmá*»)Í^_ù\_1B#Ì*LpÎª´ŒbÇmVd¥IÌ£˝VØCƒªΩùŒvÌ%´ˆî ÔÿSS–Ú;â)ÈÅö∫G≥ÍP	 ïsÄ2ÎùHÖ†ŒçÅ 0{≈)‘∂i˙öìß…¬ºû?S‘Ö:ÀÚ˙0:∞8OXZüÉÃ#cŒ,∆≤••ŸÖ–$Ë”˚–S•Èë˙Üô”dÃÃ\⁄ÈçöU«ƒ√g1G√xƒÚxÙp∞\JQTˆ/ù2Z	bjI P’é!ò
ü`¢Q«èºXöΩúö±j·•;¢-ZB®D,øL'HÎ©“Xik,¿W©Mrq∆jÔ-3>=úü∑gvÂEÙ2—ﬁê‰B™§ßAØj?ä©TjF• πüM≠Ä≈+D¸Ë>#˘ÁrFπTRÎç ˆ:{¯yRFZ\/+CxiJÇ£WﬂC∞`=®œœË1CT\∆M zŒÌ– ‰oÅ Ö‡ò|ê≠@»
@ﬁ0DWP ~πOWJ„d8)SX‡Nd§∆™üm˝ûÍé[%)—©≠1Y+;˙,î6¢ö‘(Äg‘•0úIÍ0Ò§Ì]_!<˙h€âhŒé12=Ã?ˆ—.9öxÛ$–Roöè5CÖÃ:—%˚ˇ  ˇˇÏΩÎrIñ¯øû¬+ªTLT„~a±P$hI0YÃ‹	÷Ã4áF2»® Ã»é»	¢a÷íÕ»∫$ô¥2iˇÃéY∑zmm≥…∆∆¥ílˇ-^¢Íoø¿Œ#Ëú„Ó~çàYSŸ]Df\<<‹œ9~¸\æcÙ≈RàúRı{î´∫dEﬂÿ}LŒUú?h,ê'œ_‡:∞J≠B¶∂˚±®¢©{r•„=¨’6ÊÊò>∑]Pp»∞R›˜Ë(ess>πÖR.Z·¬Û•Gx‚b2	
√ÛRõó|`úbô_*Ædu<ßhˇq=◊€{SÓ∫%Øù•EWVŸ¨¯ä„9ä˙ÚèØ¥/ˇh~˜ÿ∂ƒNƒˆ"˛WŒÍD*π´Ò⁄.‘:Wy^∑◊⁄R\B¸uåÏŒ;6™o<§WOáàvÌE¶›$õZıÍ©7´Ö†„§¢ﬁ·&3NdhnµÁÙÍ‰˚‘en»ìD¥"IG!¶ä+A∏ñ/7*‚6ÂR2ö>[Ú˚öÓ«qÛçÿ ÔÏ|{ z´L∏ày„übÔB∞çoqÎ˛Öt-¬bäÍ+´/Õ≠ÕØ„⁄Ã˚P◊óâ’Fäx∫4ÀñgŸ ,[ùek¬∆w‚€izhIy:q≠≈;û*ñ¿,xÁƒπ8Ëv@ëÃ≠dÑöS ƒjò=ï‘X!≤¯ôµ≈Âv"ËÃF$˛ëU†–∞œzKãkÏ5Zû=Ä™-Å¢WÒ}OÈ>◊ÂÓRÈ¯#›ÔÅ‡[«4 õq?N÷=ù8awŸ
æÀOñ?ª≥Ñª(<∂F«é÷>igıìh>N”∫µ¨∆s‘]◊8vìNKÖÉú|pΩ∂•¬ÕÍ∆œÏ˜YQúVQf6àŒ cµÊ™ÿ0˘ï—8¯w]hƒïMû¸πü⁄<’~WÊ~VÚÒ$Ï∞ÄÚ¯Y}Î†aÓl*fÔñUŒ·ù3KÁ¿˛ƒµ2n∆ù^¯¡.r◊&Éˇí‡Úøy’RäóC|1ﬁ«.Ω*&/OüÕ9q&cµxB[∞ÈOK´6ƒ
uKí©çr_Ñ§œ¨Äì,ÒcUmrañ®ÿØ€–-áèó˙ó#Á(Ω§ØhK∑˚JßÀ„’‹mX•qô∫RB~5¶W˚V"æ”˛œà GäqËÿΩºHç·p).Öë4É3	˙ùp(A∞ÓßπO>‰^‘ØêáÉK+:ræU#|—÷òÜ≠°eÎ¢›2#ëõ^#–∫óBeË`~é|¥3÷+:ØdΩ —Û$â[‰ kPê8D¶Ê	cˇ¯õø˙˜Ïac¨©¿ˆzß)EÁ}ÃÙC¬ú4Ÿ¬î˚≈¶Å%6ËÆóY
¶Ÿ<ñIß%]ŒZÖÌ#„A^›<ŒãBÍtïw_È7`O!rê5C$¨ñÓ’ó˛‘]˙Kïf†˚URj}ªîkÏ]∂ÏÕ^LŒà±1/E&l´•…Âˇ€jÆm»oS‹¸(¡$>äÏ—ÂﬂÚfÏcS4∏OFp„&L›ÑﬁeÅ=F®¥q<Ä¶ãŒN˘ﬁ¡Ào:q“ÈQø]Gßh§v¸J©h~ºfıÕ›Y∂≥·p‹ôü©mT∏häG6°5X/p†„	|Î–Õ]~Éúôà8–⁄Ü˛{™Ò≈lèÀ‘≥éÅoÎN^a¸fLfp†NOÒòF:Íùæä‡≠Â∑in∆∞R∏ˇ¯os;H\&:˙…jB? ©0)ç√=é'ùﬁWR[iFWv«®L7 ´G∆ºL%´Ê8E0ÃóÜ›÷6úáßhv;¿,°ˆ0éé«imCˇ=’Z§$?G¡Ω™(™1z◊˜ô)ﬂãBBä˛Ó<ÒÀ·0ûº™mxNL3ÆI<Ï–„Ì{qÑY$8∞Œ„S4¸eAè0≥'JxB(åÖ„‡‘¬TWLèÆoO˙„h#ö…U˚Ã€ñäÖáäˆ%üÍ.†ww∆|çÑ-=S0;ÿ'9æ’([¥%”9å+ºZYŸ∫÷q¥!=
¢±‹g›jÂm¥ÊÈZ\Ùµp|Q:gí`FÉâój …G0(éÕ©Àf•r(HcÍÅ˚.ã‘ÙD\zÆzõ^ívƒx5Å(≈)%ßL`ÎHôö–∆®Ÿ±‘≥Ï$ú p√kò(£=L]ÔÇfu¢
ñ:Vhµ£%∑7∑z'èF_∫A⁄ªÊˆ[©/GÆ5¨ùIí∆…ú®(ô$ÎE›n8î7û«ä∂A5<9ÀFX„fB£x≠[j5‘ü‚p"EÉcóaKÛ[Kkä±•?1UXÅA;±ÌW¯	˙cåK	''üä\‡
´Ån;•ÚfÄØ<¯EF ´9)Ø,⁄™¢Å¢DGç‘^OQaaD∫Œò√’O˘‡ªˆ¯X—IENhDÆ∞=Ët¬LJÑpü8º‘+Ë^-ûD∞∫S¸^Å1∫∆â‹S)tIÑ®‘îlK¸ ﬁb˙¯{â+®@[*û√(A¸Ü¥j‹ÅÒJIÄËƒY∫v;ÌEëgµtäznç™†.-,≥π‹‡J$Íu9+]G|UÛ’:˚≥Î`ŸÄÖÕ>O–\æÅ®´>∫tF	∑éØ˘7V“N^∂Ø“2C+l©úr¬°ZË0 ÷>À—Ã’¬∑\ıwïo.ø…°KßçüÇo⁄·s∏”˜ÑsÄæ0ÎÜqÎÒ√π≈˜ÅirÃèÎdZ‰∆∆{†™VøZI´øAﬂf)√ôª≥#cwÊ”œÒ°AöJ˛ƒø-À‡∑€HÄË˚^YˆØÅæ‡ujj\É	π	0ˇkJﬁÓÙ(àA‰n£›5€≥∏\ò*´ËHWœó )X`*£·rÁ¶rm‡ﬁ±Õ#¸5k¡4NKëG^Ê∂º˝¶©GW+óaîrhÌOÁó≥ç_g'<QSùàW® ¸ãÚù\^p4°èµåÔ‘)v†Ny÷∑]π∆—«3'Úh?è{Á≤ı‘≤w ”®∂Oâ≠€ÇÆBr[Q:6ËÕﬂÁ¬‘gxSÚHä¿LÍT)a∑,É∆Ãú8çh
Boùõœ)‹ tΩMÙôO¿AûVò»è¶.◊(9©”€’	STY©®?„˜ú˝·Wø√¿Ôî˝É[M¸b3&CkßR•ó%˛N!⁄˙ºûüÔ]ò£ˆ’Ù ƒ=nŒø„´ˇSx&¸xàH#déÃ+ÏXj≤:¢n˚É<ÎàÄ‰gH∞˜˙´ï÷…Ó∆>z∫®ö˛‹√'Î.˘@10«L¿zQLèÜÿ´ÒV£∞&"˚$=H¯ï>D¨_ú™«Z:bÈ¯ßÄEx«|Ï‡ü<–8~åxIªéR‘9Ω˙xúJ@˚QH+Ä9’ÎbúTÜÒU á¿öÃœ9©—yxFı¥èX∆ÿN¯2√î«"AéeÃ°:…E&◊õVTx› m-:˛≈µTO¸ç 'ﬂÌƒ≤√Õ¡1éa\-“˘<Ôéÿé3dbsìóÚxxËÚ˛…‘Y1ﬁÒ¶‰,xﬁ›Oªg— 7U⁄›˙ÄÚÌÏîjﬁÀTÑ}}_·ª«πevmöùió’'Ûë– JgÚÌL_¶ê\„‰ì§6®b¶∏Å1ﬂñJ÷;2Ë%Jﬂ˜√2J©âwãc@˜//®‡≈;2Yéwi˛î™ oc˛‹oÖ¸#¬å‡àn∂Ï∫ì˜¶â\‡üj√[ipÌ22Å≥l<YñbÒÈ’Ó´mÌA˜Íæï”"Û¢D’\‚îl·+ß;u]W’.Q©úÆ√ÏÔî1{˝IÍQØY„´xÇÌuBI{0Ø€ïF ı)ﬁSÿÃãmè<.‚È‚¸‚äij!n´‰õ'Mx·s¶µﬁm˜∞"JëŸ∞1˙ß©àó	3ÏUc¸JR'ÆÍ°sYp¯ÿﬁÆDªâÊj&™÷˜7Iângú«C0Öè¿BTìûpxóWùÇ¸m~——T‚IÚãIa⁄ Ã1¶^F'óYæZ'àﬁ`Bié ÆÉ„p¶8Î^)èPû{Ô‡[ü≥@÷`(W$´%ÈRô≤©]sljçπYÀQ1ê^›†_ƒîK~¶D,T—±√Ê4NπS„–iq˙«ﬂ¸õ`çÑÁ≤•úÃS÷ÖX}uªBˆmâÅ‡j…N”⁄éãπﬂ¥ìqªØ… Òá‘ãë€n¥.Ωﬂdı0ÿÔ$ò=ú≤ì°˚!9◊è”ËæØÅ§›@Mû¿˚"	Ççëë[©»´fO®Ç
i_^∏|}¸„JÜVÌË˜kÿi8àHÏˆÊñn´õ;>≥ô*Qúe@™Èﬂ.ib’©⁄?ù|”Ñõ'¥_çrˇÍØër/øŸo5∑X}w2é˙@û]ﬂ°’£8°`b§jx¿‹ è√Ù∆	x+@Äñè˘ı√NÇ~ZÅÚ¬_ùÀﬂˆ≈Ò·˛y…Y©Os-Ù, ‡ºw≠∏Æ*åˇ€nmµöOX˝ å./¬π∆PÏ!ê7Ì√fm "$™Y¶TáéËÁfiZF¸ç¬âÏ’SHd;§MpV·›Öù›Â˜ï™ïJ◊@”¢F”{G—o*¢ˇèˇÑ≈@∂/ø9xº˚Ù™wí¯Ú˜«∏òµ§@Iú~g)˚›°T˘Á¶©πq((6–jo®a6’¿xaÕF±R≈„}•jµƒ◊5êµ¨#ˆÜt]z {;J$€á^uØ„Ù€ïc•;XdT ?^¶äm∆	ÜëE'∞3ﬂlÏU¬™î.&ÆıŸ™5∆}π¸-aÖ#û·°v'≠ Ó_›Ñ≠Â≈∫¥UœëıŸZΩXË¯)¿CÉòïë+¥É◊çw¿n˚o0Í≤πA‘ÂG+≈V|©(∂V|QfvMS?ÁV-;œT¥Îø©yŸ<t•¬‚÷ä>û˝|ÙßXÆƒ-fúaπ¸Wy∆, WqªÄ
˘¶îs™ÚŒï∏g*˛ôäÉ*Ú–T\TÃGF˜™qíóón‘˘Y¢ãüwÖ≤‚í?2A˛y«ô@<Ò{&ˇ)WÔ+˜ƒrÉfÓÕº⁄∑⁄«nD3’ΩwâBtÍYGí5•c(éNEìUB'F˝9 •tù¥~∂fÊR∆¿ëœ€Z˘3ØäWtÖ}îΩâﬁÃc‚D⁄6’±$N¬…˝Z•®=ÄSù	ı1z–±ï¿|wìˆ…öÿ¢Br,‡XsÈ(ís–¿2‡’vàCÛ∂ë¯xÿ ıÅvRµ›üGQ?<Äautâzq¶îy≈QÃ{ïPmàA‹çéhSJ√˜0::ö§töÌ#¨•à˚a*%gG£ª
zÖ·_Vh=˚:Û˘Á|∞∞¿ÊÊÊÿˆÓ√'[M∂õq,À‹j∑õ€ÕùÉ6û‘ØÅ+vv∑[≠&lé7‡B÷xÚßŸ¡ˆ›r4·aZ¨1åAˇt;ÓN˙!Ï\„·Ap»E9;´∏√=◊AH!(1ÌyOb–œyJ^eıi⁄ã_b(È,J˚∂¯Òå›c0jÌ1÷ÎÕ@ä[`îC∫+ü®óﬁ≠ECè®;	˙5À"&É~Ñ≈ÎÍIµ9bjÎh¶ZÉ‚Öü>€®ÛJ∏¸@¶ıµç£®úFç<¢ØZ+4U5,ÔJΩí¬ø7wÿÊÓì}~bøŸﬁ›zÇk-Ùñ.ü°bó¸!¿•∏jc˙MVòw3?VW˙•è”∞—^Ö+?¸∞Æﬁäπ  Ô˘$ÓKp«á€≠ùÁÇKüvì®„<èxmA?ª•˝dØπˇún¨~ø\?‰ê6Å\´]«˙:€-d#µŸ˚ºﬁ6jxViÖ@vQjcS©ŸØãªŒûfµµû—cÅÂÓIÄ≈®ü¬T!R±	ªTäãU9†M5'ˆç∫˛|Í◊≥˜TIG∂Ω	∑«…©÷æ<Ë|FF"v[	à©éŸŸÏh≈÷ΩˇQNÿŸOùÁ2∫)”hÌp∫ﬁﬁm	bﬂŸi6k:=√X7ª¶ìÊè˘a¡vÙÿ¶v»≈ù¨)æQ«UéI¬#–∫zpKÜÖL,Ó‰e∏nRuü∫Z˛
.ñ˙j]¥H£t>ãZÚÖá}X™Y&*«1j|qˇ$dØc\?ªß√` k÷π=J‚ˆFdW«√£Ë8Î5ÙÏÁxB¡u§x\ç4a {7NNµÇæ 'éé3˘ÄlRÛYíÏ≥*[XÔ¡ ÊS§ƒˆ5~ãÙ9∂¡’rŸ¢Øze^ºú˛Õ UFX"ƒòpﬂé 6>8©ZÄò∑ã›Œﬁâ#Ÿ3D«û÷ZÉµ†%™2 ø/+ﬂõÈ∏ˆLmXﬁ(⁄©I˜Ãl†2;;⁄û(\&∫õ«V◊îc[†m&J∏_≠1qïbè‚°“í{Ht3F¯∂Ïƒﬁ$ßlH°ç`9£„ÙÁ
˘è„np⁄„j1_Ró˙Ã¸8nµw€DF+%8¨/Œ≤•EÖıÈNÌ6IÊÑ6ªt&åØ{,|v&8iY¸ïÇßıuû®◊#Öv˘•$dË	 l—"M®ê,ødëöîƒØ‡3FˇêËFIKÉh N-B®aB7RYâR[KQ»uG_V>∑:»/SWµìbf@Â’$ˇ8ô ºóı∏{˜Úµ@‹ÍæJ}ﬁÁòùíÀÉ“±¸ê1Ç~"“€ïó[Ôõ-j€˘1≥qÌåuΩË9˙Ì©q\J†]ùœ3fŒóˆaﬁ<H°àJÛÃb…
iS%SqÂÁ⁄Ö†í…"]£\ƒﬂ „Á≤VÚÉˆÕÉS§Ã¨ùV_ZÑm”'ÏvˆœÚÍÃÁrªiºóMbmTEß6ŸÉÓﬁcü˛ª<∞qè-f"ïÖ†;ü@+Æ∑yı=¡2˘gaê‡"wOÂ8é∫r«6lf{ÊÂ‚`ÖÆq‡ö˙f¨.®2[%
9„ wd2¬ïG∞S$I3ôó›‘Åç¸8%§A¡´∞„ÉA 5∑õΩ5Ÿb.oﬂƒªq5Nt,‰‚¸“rJŸ5ÖÙ ¶ÂƒW5∆Ø¸‚ÄÛê…˜Sp˛['~]È0•-¸r”£$6$7°`Â´8êﬁ~»«¥≤∂‹∞öGÆ˜ÃíÇÑ—ØÇ:a∆˙œ "ÉN∏AFÉy;√x]nË≠5Nö#á‘1víÎ(	O4ä≈iƒÉÛ∞Ô«Å¿F¢Óåºõ∂ˆ:π¶†ŒIµóÓ‘w{‘
ı≈ﬁÍçêÚ$¡°‚iTÄ∂‚óa≤§§%—†Æ4[v•˝ ‡ox=Füul.;b–>ÃáŸª¬Û>Ã˙,@ªÊ@iœ∆'öìDΩ(^≈‘j´†lÍZVAç¥UL[÷`ù[Yî¥Ø˝	Ç∑û2Œ*Ùf$tª∞ø?õáﬂ≤èAìZæU«2S£∞ªœo£u∆Ñƒ>wñùâB€$êDÈ>~Ósæ#Ã8„È3væØ}vé]‘'Õ†”´#ΩXúìr⁄µ(TU∞°\/óLÖóU÷—e3_á®¯Ω¯àjÕû?'tMl˜¸EÆT}h»S∏ÌY.T›ÁÒçó2|ÑD”≥Í·ÿ®'wSÛŸÛ£I⁄£AS÷W◊¥B =∂K†ö‹ë÷≠÷a`‡7È÷ÉYv»QR≥E&Ù∏S√Çdòzé[M?»Hï∑d∫¥1±F∆‹—Çé`âúÎÕ•ùDT_Œ£‘1_˛ É¿Êë`yö¸õ ˇTãJª´£êó`≈QÖNIœíÆÖqt‹√.¯P6ˆõ_¥⁄˚Mˆ∞ŸŒmƒÏ†πø ≠⁄áÖﬁ≤÷''nãUügﬂ¯b‚åÓ¥'—IÑ4éÜJ
`UΩ¸/Xà Vù àC)·ÿ/&hO@Öøi›YÆ£Ïßﬂsîï§Ÿ∫éÃå€QT%¥ñ(7Æw⁄Mb’]§˙àJ:¬SÍC ;m2ÏÃ∑;T€+ßêöéŒÏt?(§N»π¢'iµ+eKU`áÓ ØØÊ^Œ∫Œò≤*SDïÊ5Äœü'Í7z|·EŸäâÍP∑Í¢°◊ÇÎ‹™ìBu≈©í“·÷’&ãíÈW>G’ü«tÒ8¨‚ôzguöaT‹*ﬂ„0*Ω∏…a^ªî*ûÒÁ˘G—‡˜úkhLöô…‹m¬ÍècR
Pg£¨î£”e†ïﬁL—ﬁ Tà[âºï3E1˙‚$ü:ís˘”Hxí?◊un¨Œl˘ò≥ªG&<co•8o‘ä\KJ⁄*Î+??ı@∑ú=≠µ„…¯Ú˜4çÃõ=ƒJÌrE ≈#≤VN£°…ª2†éø7á«—ê.k ƒ0¸Òeû•Pr;∏;PvZ
r+ÅÿÁô∫ÒsÎ&M2&ƒç2'pÊ†9wåè*TÄ9%M“`n|ﬁƒô£LVO°\&^wˆûòêà∆îGC·Øe)/«gkjA@cÎLEîX»[ÃπÀê/Œ¶‹(X–_Âq”^©
 …∑£\'≠±1*®|Ω†[ﬁŸ-ƒ€ÚÎ∏¶—«$isvvukˇõx≥e]´˝Ë,'Ç˚BºKÏ-∑º˜c»Ò¶|¿_≈HqJ7
p˜Û˘íRt{ÙØÜœñëÌb3Çy- ‘Û`ñ˘AÈ‹',Aaf T¿3¿5M8‘Y#	ÉõX…>´¥òUCﬁÉ—7Ú@\qBQ∂@ô˜ïÆ¶UÀ#cXÏ»á[öÀﬂ„œ∆I0|ﬁπºH^ÖT+[[óıEp’ìôçÛMÜõrl∏l;o,†´≠¥™7xì	UÿµÎ*dVò¥TòT®k‘◊t&È:Ë(8EiR:Dµﬁó‘|[)c◊eI˜O◊
í?T}’Rhj¯ãYÄ÷’FM˘aÓ_®XÑ˝CÕ#·ßzm™3Èõ8ﬂ»øï∂r◊[°ÜΩKíQ›(Xº≠Ω›b?e¯ìm5€"Ë®∏rΩ%]»5ª‘Éˆk>ö‘ØÙ<õGx€¥5ÈUΩ+És`Ïãß´s®mhﬁMÅ∞âeiπ—˛qª˘√ƒÄú≠iEÅºØ\8ı;¡d d•MÑ$¯bwøU Pf<}∂°ˇû¢!mo∑°˛∫BÈTæ˝€–~NUCVl7‰∑©™¡“.sÉˇùÊ∆lS∫ë}ù¶∆°≤ç›P~\WUUí6ôCˇ7¢8€ˇ‘Eçú™©eçºÒÊÑÕ~Î†µŸâ3•∞yDò©∏¡ˇNSY5>á®⁄ã/S‹˙8 ÅV€†?”»E|«?~“öﬂÆì—ìπÄXqÙﬂQ^‹ªºH¢∏˚ﬂpb®UïÛ pÉ˜d¥ˇõ≥ k7vÄ[€†O«|2»nc≥y ˜äü”0!∆–¡›øÃm∂¶©áÀ„‹˘ì·«Â7Wg'«!Ìm±yîèº¡H˙qpòZ|Ê4yêï#/Œ˘jGÃF„ã}Ïtí∏ﬂ?,Êió_8{ 'qV…ET≤[f≥‰aæ>Úï4Ò‚ï“vÁ»CßÜõJPËëü(˚¥(®¥<ØC\LÎ∏r€µ”L–◊sãÏ£3%∫˘»rZicÓÛb’”sô›YT"»ÓXÚ‘^pÓΩè‘@_ë«¬⁄çÉ'îœ‚ò™πÒº™◊Æ∑Äà¯sıC∆Ω{g2›Ï-ùﬁ∏®`Õ<ç aÇ—å)\Ëmâ“]ÂÓÑBd∞:E1≤GSp £ïØw≥ }€%#sXd‰^ Ω9F(tÃwk/Hï¯¡{jSJ2«Á6¸Që3häP°O(‘BàÁ”ÿì‹Æ˚ãn[xß6∫mfï5≠Ç√#v'<µÑ*tx]I˘\∫ír“
/OÃMÙk≤c¯π≠ÿâdTz„‹ös˚õ{ç\+ÄªÜêm2fÉC'‹¶ªµ≤ÇMﬁ∏–Ik˙T,$Ò	~•∞Mµ2∆ÚûÑŒµ(În°ãh∫rävta9ü˘µiﬁK@ «√∏¸≥–’7{OLóUËõrTÑkœòÂi«#ÛßM˙%E•ËÛáø˙-Ø=º¸f´—¬?{çv˚Úõíw*#oç°üù8ÌÖvÔ÷£ÎFENW¸ `<¥®IPDkQO=%…Ëdo’Í®Ñ§6øpó#˝]ìX÷Ià£®{ΩUØ\+‰7´ÿE-V†¬è≠√ÍyØ∞Ã±°∞∫‚ü⁄˙†ìg©Æﬁz~˘á‘∂	¸@ !t//∆A‘'(¬N8∆lk°„o©PZ‚p†«Ã∫ø*ñ∏¬ßÀè±O‡Àà≤OpÑ÷r≥ÑZU≠P@F˙\nô)GyDÀmÁn°\÷¬∫˝pnM*Ñ‚ŸqÇZåÚ«óﬂÏx¨¥ïﬁ+}ˆQ”[ïèñÀ~ï¯Í#∑ßËªØd~JTß»‘…?≈"»“áaJO^¯DM!˙ì ¢©‡A #mÜ*wÈá)äG–û5"ŒTKˇÈÊ0~{◊Ù™ä\Â™®«(¨ç~òåí»∞z2r∏’l/>œ-ŒÁ@3á–èNX,I<∫ÔbôÊZÏí˜ÚŒîhóÍß±’‹?¿|∂˘ÕÊì˝˝ÊŒ&¸º?˚¨æ≤»~Üˆ7FìËn—*Ó—7ñ2}Éø√ß >åê˚%2ÃñFÉ®Oÿ∞∞x Ê√‰ùW]Ñ3h≤çö¶¨÷@›¢´7XÄÀ–Wóøe∞]^0¬¿Ì#¥≤Ñ¢dØÚ∆IR⁄ç˙ÏÁÖz°è0¨åú≤˙˛Â≈—:;Sw⁄hÓJ®≤$ÓfÊø¬“√∑fŸ≠ôÛô˘´Œ√UÖÖ]⁄Q‹b22ÇO«céäv}W⁄'^∂ê∫…+™Æ^í7
∆HÂµL]U†‡Æ§MO•≠fCOàbﬂ√¯ì•⁄mÛ)yœ"å¸OÜ4∫)…ñ?£X-„F¥a¯≤-∞'L8fn\∂≠oÍsî&ã‡áÇ#Å≤›`YûÄggGsË‚ôíæÇâaù™ı∞Aê¸bÇy\™TÌƒ\È≥¸á™âÉÀ˛Ùx¢ûË‰–…›‘ÔÀøÉPπñÜ JUAzuz·|Õaä‘?‹≤X|U—œdÑY|Ÿ∆h>ÍRVß¿BÃG˚º§;Öp@˝´∂SëWÀ=	v"î’Y∫ÖHm
´¥{»K8k;%W¶tQìF∑%Mœ≠eÕ\U±6]pWÕ≤3deaø¸øº,bŒÒ†¥≠“ì‰ÂWxíîïû#xª¸1>˜c~˛JªáqmL´ñ[Qb“£πee⁄îÄÇlàè;§ë‡Ãì4\ú(ÚÇpS›vKéú©ÿ\œÑ„Áº¨ÿ|—Ÿ3Sù©xé%∂⁄rìñe‘*[¬îß◊kù`î≠'ÖíòUÚ90Ωä}fì«2ë&| ÌÓdZ÷,g”d„p]¡v`ÏÚÛ_Guæ¸Sºß∫É?:åÉ§ªŸMò’Ãx¶ø›˙´
ˆ¿¯Ÿj°@kÏ5
7/eV7ﬂNÑÓﬁ{¯Ëa¸rÿèÉÓl◊tC,Dıh(©L˙4Ö‡ Vf∂˘9ä˙·êKëÒ˘\*œ?˛˙B6˘Q˜®`—™@{ÀÇ…H™”ßZ§ƒcÇÆhaE[uÉPêL(ŸÚÍx∆≥`]1&ÓÍåÎDÓzÆí©§œéF”X¥¸û•'œXO›}„JÜg6ÓÖÙÃ„£meù‚ßAYFÏGæ?ÕºÈ˛jïπ« ˙;áÈØ÷z—òt&Cñ0„|t0À∂µëπœ∂f‘N∑pE	%≥,ÍærÜ
"P¬ãèŒíyâåíáKœàŒ˜ŒŒòHóYgã≥˛]Zs-0¬`®]øD◊/∫.œ≈:ﬁÅk?\	Ôƒ>aãÛãŒ'‡#û∫ØvP°#0¢ÿÇ√Lû.›¶]â/à¬î&éh6«^!Ù¿Ubá⁄™ñ¸*°5∞Ë™"IØÕ˝/I #∫
rb›˝W<µ. è⁄R¡ãw3 A“œ≤_∞ KfôÚ˝ÇªöÁ7p’Òhp·3Ó7ˆˆv˜»®ΩÉ`4˚†ò∏ÙüÔ∑ƒ{Óí§¢AÎöØõ0¢9óÔÁå√≠◊€3:‚:kÓòùÀo¨Ûe3œ;ôµ⁄&-ã0‘¯à ]œßäŒÊ◊÷"¥ó¢≤q>õeúÒo6ÇÖ ú¢∆5_uÚdÿ	ÁÄ(Ê‰" ö™/<˝ÛÖ?ˇÛ˚ˇÏìı_÷Ón<[8ûe∑ÊnÕúœeGÅñWYøsópÆP—‘ºÚΩ	b„»HÚe›)ÌÛ‰ £KYÙà0èÇ®qó5r∞Vá˘tìq©∂Ë)‚Sg‘«hîKè“ÖBé6ΩwÉ>C'ø®¡W˚Ω$§¢Ü˘„Œd›süÏ”K=4ÄÃ›?´ô´ø¢[∏ÙâU4.º_% ËUÿ≈ÚŒ·xnëΩ&/Ï1ß@¨hèë?ã˘JJ!‡*)∂¶– Õ¡©ZÓáq‘˘˙îç„Ùc$ΩJ≈“ƒo[(¿ﬁ‚e"ä#Ωbañ3µjaFF‘Ñåœ$A§ 0)•»\EˆNW˝·Øˇw—ª˜Œnf2á¿j)∂'ùNò¶Ei_w⁄ZÏ∂Ør®∞Ñ˝Ω3„Äyá°ã8b√],üMˆ›ãOó•¶ÂpΩ¡¯<ﬂO0zæâ±ªøôÍ¸ÆS∏‹Q2≤ju˘‡›å)√A uÛü≠—~iŸ±aRF\Ó›[…·©“¨_ƒ⁄6	wáöC7åMÆ‘níõ%ùÀÀd°ñÌÀˆªj‘‚’ÏæÓçïmOXÊ6Qæo ’	ﬂ∂ÃÀ„úîà*Oô;Ôv¡or¿ßh∞n.UJƒèf¡â‹ä’Ω%ç{6RJˆ∏*{Éïä¿ïÜ4!s¢«ÛÌﬂ·)÷J#§î •î/òã∏`.ÊÊí¢äÚ#Àã◊±bz¡+ÂÁö–&EìöåôX#i–õ{˙È‚IÔô%Ìe‡73¬rvÖÿU*öÍ‘ò.iñÓ$Œ∫∑%π"ß‰
∞9Ù†¬Hç´ïÔ6Ï™ã§Á˜¨õÔ‡wôàPÉãb⁄ßàËœŒ(˚ﬁwÁ˙N*œÚRµ•zZ‡≥Ÿ˙ÃüpDu.ÕKWs§Ï¥®n$∆∆≠ÁΩ∫¯å√+{oÒGex‹y^;ï^ÔÎ{œÒ˚”◊πÔáóI2-∞6/◊Ù√‰j
Ÿ¨ ’.r0
'uÉΩMD<˘ÒR≠…‹q4√i˘ı4¥¸:£Â◊@ÀØﬂ&-˚bB¯ìDW˙òÂÿ'?úÖ±"|=Ú}e¶“L¿´rT÷∞≈V<∂rjÓ∫6Ë'GcWÉr4tU(GS”¡@9®Â∫yJ8(G”CBQ#Ô◊Ç[Ûâ˜ﬁ á≤Ï¶+ÀŸ…áÍhMéõßAlr‹^µ…qÎ4»Mt˚ıÆÈÛl€JÎx£]õ©˝:;Ω!÷˘‡€+\§ãˆØw±È 	Á¯›4ÎaÏˇdêtÔ¡Ìnt≥_iˆÛUŸOi∏¢ﬁÎ0ıQR√ 3¯XD‘˛pDÒéy.ke˘≈ÀA4yÛfn|5»íö¶]Ã‘ïÎ^Ãˆ+Ô»¶7C?#†ã…:i‹üp}Ë™îÇ	î˜j˘‡õ«wóñx¨¸55z#TS$Íî,Dr"CÈ#‰‘∑√B\∑∏‘˚! ∑
…õW•L•ÈúTﬂΩÖ5
:b€¸C‹Á°^ï4dv„çlÉd‚\Âú8_>\ÂT7wö[µ∂´Ôfú+∏pãÑL3∞…Îvøaó≠≥\Õ˚mˇßö”⁄xôsp;Xµﬁ†¸∏Ê®1Ñ∑«$˘rÜ*Xêû;¨(œ3±ù¨jge;5Z=EªDÈıÁkã<Ì÷`ßi$÷Kô∞›øÂN◊f)ÊYèíÀãNî ƒÓ …€yŸE˘ÿnëº¢±ùÖmå¶dÎá<]ê∏˚‚¬P5ß˜–«V˝MEÍWÊáA˜Z¯°9L¬„(':KNhïyƒ	Ïìù>ñN{ å˝˘MÜú îCX∏≤Ä√Y”áÕŒ◊ôr~]∞ÍIu?7Ø]ÁŒeYf.
È+VÊ¨≈ùÊO_∆…◊aíbΩ‚I¢éﬁ=H»1‹'…”g"π_9(Û˚EÉ`8	˙ä;KÖ.Õ£Í#îPH—H
Ô√ëAÃr∏z˝†÷ÀΩ ¡¿8øπÅ]}˙L≠âÃ!d∆Oê·Ô1˛õ˘±∫Ú|•DŒ=ˆ·áuıVå[T~œ'q_$∂5n∑vû?n7kË≤◊n∏…(◊p≤[⁄Oˆö˚œÈ∆Í7ÒÀ’AóUy†∑Zu™îçŸaJ≥˜ïﬁEëzÕˇo∂≈KÔ¨≥ßŸ√D$∆3eåExba_Ã˚’qÁ∑˚‚6î÷’â}
Ç3 
y_
©b£Œ◊Œjo˘`Û»^¢ªR˝p~Cÿ¿ºë›Ì[÷ƒö)∞V„πC\Ñ,¸É_†¯˜¨Jò¸Ç‹¿/çÒ¸Ñ∂íÕŸ¶yFÏÈ≥¢bˆ√¯%Hôü≤;∑Wy©˙OÀ«Fj⁄9é9ı‚q,®’.}æ€7É,•ÑˇÃUë+œCèÁπ¬ﬂ<¡œ„ÉÌ≠n{õ}⁄mXı„1ÅE"¬ﬂÈ˝yÿº®;À5~h“Qóß2‹ã¥8∂¡1Çˆá¸FπxRy¯¸∂˘(˝®™ã‡3Ïb9ƒ?ôr–èè€àÅçOzòbQWı!‰®Vw]i¯>hD8ì·◊0m√⁄¨qys ºÃ®ÙEàõ˚Û!û+ºeëÁfEXAjèqÃ€*_´‘[2IÂ∫eLqp:Çõîaœ”ùò∂Ÿ⁄}“~˛®µ’|˛dok∑ÒPkÁ(
˚0xµ,!Í9—ÊÛ…i¥Kì‡Âó∏√Zg/v‚¡:†∆ ÖË|ñm∑∂õŸ14¬±Z$≥£iÙ:<°6	ö(∞ÏÎ∞+Æ=ÿ⁄›¸£¶ﬁE™0B'1SKª;<	
fØ=n}ÒXª©û /∂ÜG¿f√‡$:∆q2è›8ZÀÆT»^FC–ƒÊ1Û8wzƒdà∑ƒ6a¯ÔZ*HqéîÔ¢u√1î2aíƒ	Õ∆c¨0ÔI„«®\Å∑0Ó3â“Àã˘tDÈâÆIg9Fƒ=Ë˜`◊ê˜È@Œ:¸Ç˘òr°pÔxœ⁄ÀàñÇó†îL˙c¬sßõ˛(ö+Iü+∑Fp6%Pœnÿáı∫<çâ◊t‹‹<â™^áÀNx0'Á¨îàf+˙∞‰ìunº+˛i§ÿ˛ì˝-U2°&zNÚuaATeBœcX?∂j$0ì¨8øëÌ>P(Å˝ˇâ∏Âûºyûü©øƒy…yı\çyÿUæ∞#AıÉ”º£U?TÛëÎÚë÷*—Ëv≈“~ı–òjí ‘%e…Õe≤ÿ>6˜˜õOˆ·A[Å∫4s€k∂áƒ¬¯∞Oú%Í>P•VA´íRè†C/;ªsùe#É9ëä≤ ¿#ÿ•˝Y 	„πÌ`‹õ?Í«qRßØ∞Í∆x≠Oÿgãã∏/-.ûø¯\y4'FbùôZÙ@æ/P[ª!∂óNr:«‚aOû¥÷≥”˘WEì†7Ré ªøP_îÕ±À_!l$ÇEÜI&˙pMGÅFö??x.*'84}Öcûf¸íø±PÛâ¿ˇ(G\§ß¨}2û˜ä™’,„πØÇò∏Á‚îÖ„Œ<Ém €o∂õÍÙ€Œ1≥.gTñ∆»4ß†ìŸ/&QÁÎ˛)◊DV¬¯]`´C˘FﬂÁÛAoÛÅîŸµ∞HQ3)&•≈π≈*˚· >	%Ò@a˜·+X&3™pMÒ‡…˝ıÁ≥,¢£Ë†}}xA›NBÉI•§¡≥YÁp¶Õ}†P⁄`û[G§3†¨Ë£C[∏¬∏¯ÜCÃn}ÄE$—qn˙·‘Û,¥¯Hà>zN&1¸„≠±5”∆c~4I{ä“Á„„RN÷x˘∫∏Ÿ…œ˘b%$"WµïwR°Y¸"˘ÀpÇs¸öuoh$¶)†ÁÉˆ @c5dF†ØQ&∞XV=Ubb7ßà«úZ‚N–g∞òè$ƒì3µˆ&Gq“:Ωz:°-˚†ªŸÖgq¬tﬁπî^ô5ßn±Wä}˚‚lÇ‘]˝F›€€F±[®'hµì^≠€lt8∑î#ûMü)gw¬m>TmÜ9¯∫fvk[uz∫ÁÍ6ÎÕ›÷‰Lh"W≈pp^)•ÂΩ°©ÿâ—
{R–ÿÄ_±LV±˙f£1£Ù$Oå”]%UÍ2%BUÚpÎéì™x¬◊Â≠‘e¸M∫∑0∑f•)ß'”Ì¡,\5k<&È‹Sô◊è/*∏lw‡ãr¢≠R:<üˆ)A&+N÷Ÿ≠ü—ÁñmÅ“\Á+§W˘“™|5Ø¶M£í™ÌkÑ]é€û•ÖÕõ·‰»d≤F†B·sì÷¶JkÚ¶3y”é-#ËP´aD∏8áˇÑŸM°˜Y≠ﬁn¥⁄≠&k<9ÿù!®Ãö´ú€{kWÄ≥˝∏vÊˇ˜À¯"UÍè'∏C1|ño Ù~T/√]˚YïXÖ©ÖÄîﬁ/*˜∫“©\°&/UJô≤9 ◊ä3°¸P.Ç~}£¥jÜàÏß–L~zﬂ◊B=·È˚·ài¢w@≈z∫∂Ã_y:)boJTÆò:Ì…r˜^Gö”ß7]CZ”ï”ôÆî∆ÙÈKoî∂Ù>¨tyé“?Yñˆe1ô,]Eâ¨êπdÍé”p|µƒ•+&,]!QÈä	JW\V}	H’XËF®,˜H{Aã•‹ÈGWr≠òg§¿m*iGo»P¨ÿÉEò‹´=ººÄ!9	_À¿µÀ\Mp´£=∑qH°F∏dÅÓ”Ô«·,MÄkRv˘[ëL¬dmyG@àÏÚÇØ.0 3zTñˆfFUY•´g?Ÿˆç\ı–ˇ=≤∆ÔñSo8È+jÜ•v0Ç F˘ªôEH+÷$úYÀ⁄‚Yï¸q¢<Üü¥cÚ*T)pPá†‚Å5qEí’?¥BŒ™°ÍU´ŒTàè°£%^Ä8ıÒî F≤ÔX¡ÔˆîùYØC—SúCQAB;A;àRÿ1‡`Ñ}Àh‡kt5j?ŒÏÅ¥ ”˝âÔ£∫¢K7√Û·≤≈Tës”eù8¢≥ıµø∂17«6{1Ã7Rõ⁄<õõÛáˆüÈ>wæÒÈÖ@—∂˛/±‡ºõ¡ÔQ¬"sŒ;~Ò’pQ.W≤:ãS–›®µæ∞U‹ô
6¸Ω7Í≠¶π\'ôjä¿,ˇ0≤∞ˆÌ¿ø›âJ◊N·WêﬁÕ€¬ÿ8b$]ioßï|œ;ªΩ$úúÑÏÀ(ù 6´s›cà?fÅÎ⁄Ï—±“Ω^F<ÇóÂónêˆ¬ÆØ–´êT¡⁄(zb¢s:ítrñÄÖ¸∞Éf-$ëú∞óî™ûƒe^x !ùÉó<Ö"ÔFÉcß¨JìŒ=•c•¿‰9vc|¯à!X—a≤ôË;%»äØÑr–#/#1π.p'"ññ=Pë–ïr%@à—ÉC¥ï	L÷ßKÀx_m„˝Ñ|Öv*Ñvñ%‡öÖÂNS›ó‰⁄°pQÅ∏¿xòÂá!lE˙„˙ÃÁπà…$LÊä!(sÓ∆UHÌ>aJU¬je»Ô¢Ê˜ë]÷
[TásoÅ≤”∞
±\ytÆıÏ*ævÂﬁÕ ©¬ã+õïeaÀ^©ÿÜGeˆ‰≈6“4ÓD"ã&€9ín≤tè£•>∏ïN¥0iOv–ÈÑ#`”#>>±/Ë0ı{µpx%Òê¨ΩEzáªå∫ÓjÒÔ•»ﬁ∂Ì£‹ﬁS&‰˝Û•aÉTXô]ÙÒû™åö¬∏bÑ¢Zsˆ(à∆ ZãÃ∑e∏#W±‚V¿)¥‚U˚ﬁâœâ3rE™ÛÉåºè€l›ÑËÄ ©f>¨3R\óŒÖ2‹4K˛`˝(’ÅDŒÃ T5X›¨b‡éo+ìXR@¡œ_ÊxÇ|Õ5˝¨ç’äÓ^)óée˝Û˛5k_^ >Ë4æq<œBÊ0,v¡xåÔao˛kˇµò(]—ŒOü9p™ô¨Çõò∑î§=h…|Ç„zUõ^&âÄ__µJ’∞Q‚êhˆåë	x≈_GP<üÃHp°»CÉ´Õ*.≥p_™YÚ’‰+•q±≈ÕÉo™†µ`Ÿùósºuo±1Ÿ≈5íìp◊ ãÀ…]WÂ⁄À5≈Ó<HÙÚtOiP)|Ëô‡FáJAÎ<’‹/xß∞d[yπ<%®eù˜/`ˇﬂ'∑Ñ<S
 4]]á"xã2πÄC6xí'ÍHˇ•É
õO≈kÄá>’6°bg∫∂®“¨¥_œ9≠
7Ω5µ¬∏,0¡µÒx@œLßÛ÷•€[GÖˆÙàcÓ˝sûÕµ7õÃ[ hÑ’,¶5^…#Ÿ˛¬& c	I&´
íñb|åjÜ¿ÂÇ∫C{˝I™´ò´†™⁄!U•€Ã20>Ê&#â°2ÅÕÖF6y]◊deπD•STúDôûWﬁB¶ûÈ…Ω}7==Tx|3J:˝–1K45*˙…«Ïè'—Æ{ïÿü⁄…NÏ>[·º8£Ì∆Ïπ‘ò]˘·≈6ÅÒGiJAp€qw“	„‰À(|â^™£8Èd¿&⁄¡uV«k¡°NÙí∏áp f¢ÕjÏó¨÷É±âì”⁄FùSQGhj®Å~”Z–:ü„†há$îî2Tt	~’0Oj⁄£y6]õr·˙GŸO≠î7/q∞˚§ço@UÏÅËì•◊…W)Ô≠Ãπ≈[iÛÒòuzêê˝Õ≤ E
`ûúﬂéD4c]t8?é∑‚óa≤	åVüôèÜù˛»∞Œ«M?;S!£…ŒõqnïpO6:µèsõBœñ8≤˜	HYírT¡ì?‰ÏW'q◊t['1∞èŒêb˘rΩœP5é‹Û¯Å\jÂyP  ó'¡)i«t˝ç¢¶VÂVÂ«Â7€ÕÉÉ˝¶¬øGóçÄÃëçád*#Ó¬â/u~≠√&ü|£#˜∏’>ÿ›«∞;§úÓ≈÷u∆;òFäó≈qw©µ±‰†4ˆµ*TñVßÙ¬}ïÕ„π'8ÀÙT‹|Gå¯xiQ±î¯óNè¨XfZA’|_:ÜSØ±qxƒ≤mA)r% Qï∏˜√N4åÈM,˙A]^8,≤Éü YcøLG’òEn·„’å3ˆ…”î¨g…t'¿’¢_¯ V◊Õr÷Œ»r+9%3˜Òf¶âW¬4qà≥‘I‚~ˇ0H–=Ì⁄JOôØÆr	-∆∫;{ëºWjB”\ÿˆ r∑Úi±JFÛçÉq.Æä#œ$üWÂàZíÀ2’ˆõSÄ_∞…èk´à›pÏ}{ƒ3¬++V¥yvU6‚˙º••õÔü¥ÙÌŒóosÔ>ˇ§π¬™`á÷°3©!ji˚Æ AÉµÈ’d\|[Âe5ªíÉ´ìÜº∞Îc‰rˇå[Ç€≤xr≥¸M\ﬁt˘&÷„Ê”8◊Î¡,;‰‰|H%Óy¨‘Ã<aÑõÒ ì|ÎÅzŒéq‚lÅ⁄Ç7VÍÏù∫ÌNÜC§)÷Œ)Øs”Î+[â¶I¡ÏSéñfƒT∫"má4Â€¸‹µkÀ19u*Í˙pú]∂a«‚∂¥®:J»M2ÇM~®õÌƒˆ<7π|-+õqOn£†œŒy¶Oﬁh,ÜG»%ı]ÉCrÜB˝ËáGXn:A¨Å9ä5"`úrïV®Hs£I?ı’∆èG6:'’’´Ç™…),Û„ÇPwÉÂ∞ËqÑÅ—V·%àÖ¬÷ä]∂ÌNàÌUaÇù_”"ÅD˝›¬‚»h$J«%ù™!f(*î*∫Ôç¬R⁄≤)–`7’∏õ≥ÊÃ“ôQçó∫‚8%sŒÆœ£~˛Wø˝ˇˇ«øC?;wÿñi√p~˘˚AËíx”éÆ;k™¡îyr@ÂÔO≠Aïgﬁt`+‡?˛Ê7ø√@÷F\ÒÂı:F´àúΩÓ˘)∫∑∑™â√óBK√grÄ	úÂLÆÇÁwz´ÖB«ˆ<v⁄ëbz»"ATóæÍ¡\ˆª0÷‹—©˘g;˛bB[{ :ã®®?–ã$0;t„^˘Î≤&ŒÀÁÀÎ‰'g´§ñ;◊Ì÷TüaÊµ]E›…W±]È¿4+V∂*{äΩ0
JS/oAV∂ÿEUVëüFÏÊF;Üˆı
ìo<¸ÏÖÁÈÆMTëá‰#Io¸ïOt‘g Æ"h‘˝QvkerúÔ¬2%…∂˚ŸPÊgΩbø(s\⁄#Ÿ'Ó Ïå¸Ágñ‹Á«ó}q‚zGÛv◊¥fÔxö]*n÷õ»#?g⁄»¯b¢+ÊËb;ˇ√ITóøp≤,àhÀu¡µEó€’Ì;T÷yØ.®ÚL©7PH}ˇLÚzÛ¥>˙[ Åu{‚ <ÜÅ„øÜLæDƒÌ1z £5è
&÷gkêÁΩkâ˜î+ÉSg;#IËZã0òvvµCAÂÖÎ/¶ ˘·¨π#Q9†{8°œáAü|úBL·WMí‚r—£ÔP\Øón=NSQ∞Åæk.Àı‚!BcË˙ÕÏßÀÀôﬂV´_}±üê≥8º‰∏%ÍiÆ¯¿±Ê^ã∞•Gq2æºê–¯SÉ˙À±œü2Í√Ü8ñ<∫[ùx˚Æ~~¿Één°‚„˚{!òE^g	≥ÓË<=≈ÂÊ'tÎS=†ÊèΩâûßÓÁ>˛8;E–∞Ú≠m∞$l?îÄ∞R´¡rÃ~ï3∏]t65÷Ì˚ñQ‹#Ä8Yÿnq∑.ó~Î⁄H2q}Öñue«€˛ãmÂ:VˇËLpÎ9˚*π1ÛB{îØïúk…pŸ@i¿‰yŸ€Æı√l·j˛#gµ¸òƒ@€¿_úkÜ‚
õŒQ?Ì5û§º>O/åRX;eı∂pâÕ2ëoéfâgä]±Ô´+ù⁄PÄ’Eƒ˛∆'AõMÃI
'c6
RëAØ<πºÄã±íTÙÇ	t¢ºS%”O÷√≈Ã‚à ØwŸí›·lL£a7¢ÇWì! ≈√Ñ^ÇËÇ a©îC˝!¥ƒŒ]¢+Ëá1˘{ìfP!|úé–Ps$≥ª‰àÆTÅQè0.≈ÅjÃ/ ªÍåeP…QWäZZ0$=ò	`ZWr*Ei‰iua1»?kÇØ,ïÂMgà6pp∑≤ö,‘Ï¿}5+SgÓNâ≠‹h√AÛ1(ÅÑ∆OúD«—Àà‰C¶û·Ö6jç/õ˚≠vªπ›‹9®Èñå%üU˘Q«˚˝"<x1ªNX‰h„U≥∏»±7fHı;,qúÏu √1·÷Ô’p’¢GŸÜ•,äE±•®*pŸ â†=<PŸΩTÅH.6Ìà~¶Ñ˜√†õÅ$ª6CtBÎ.FÄcµâ◊¨∞Qw./∫XÔÁqª	§—ø#sÖCB;
¿’,¿†4
4¢Ó ºÚrôÖ©ËÚÌ‚˘.⁄Ö5Áî{<V≤m›tıt5ëÕ]êäê9W´1\_4Æàπí#Ø∞ú0]ç∂ÚJ∏™UPë≠ç•≥ÿFö„ àÿzLã9W%\¬@Ï⁄$ª\ˇ◊Ä¿˙Æ—®PQËÑ…- *ﬁ$â¢K¢ÑB]I47%ØI®≠)g~ °3e√Yåt-»AS‚›$Œ∞ÿ&OïÂy[qõ∫=•∆J·MÓ¨úmfgf´Ì”≈˘eø‚àf‹$fıd®^V}lŒœjÃÇÇunÄ’Ì	à/8ÜÒøºHMh√Ûì5M¥÷ìEe\¡E5 ì
Èö<q√ﬁ ¶ÎPù∑ÂEæ–g—ìx0”|8˙cyF'πZ6Œz“ÂÂÅ∞p:¸PõQú|8#πm~∆ì"Îär!,e'ï§-ü¸˜4ôùÄ Ev'™5√Ω÷£ ¯∂¬öQ¥6(S{Ö%B›´^m•ÿ0Lß%¥
WÚ¡ÓbˇípÚ™Ï.*@†S›®w„…8ÍG)Øƒ9à±úg0a'1V,ªW!∏∑…hGI˘ã”x0‡O-ÈÍõiR¶4æQMjúL:ƒ&≥Ë0&›‹˙WÅG  a4D’Uﬂjs])˚ä)-wg≠g/–2‡÷†Qƒ‡;ñ¿;XãÑ·¡s˙∫ΩÜi«µ∫£8Zìø-«qâG[…n·{TS6Â‰r{QÒt Ûv´v$rÖ•Kã°·Y£KÛÏÀÊ˛É∆VÂ–Lû÷Éq2öåë“Öi?NÇ>ã$Êèo=tª+ﬂ
ôJ7¬;H¶¢kSìÈm=]ËÔ/ô.œ≥Àod˝f»t+£Û†´ª ËÙ≠P¶ÓÜzÈSÎ`ïR$PNT‚ßg≈_Ô7âÆÃ≥ÌVªâï˜ZÕá7C®ÌI:
áçÍ(yAîxP!ﬂ2ùÚ Üwë@yœ
(3«≥—B3‚Ãcêﬁ_Í\ù«jf˚Õõ!ÀÌ0Eı5ËS@∆FM≥∆˚‡Jî#gU¥ÖJÒàÉNH±≥∞fÑƒ°´m	Ë)jó#ı·$!6÷ƒ’ùƒ›(ÌD£~4D∂gıüIOröâ”&Á+!P)Tv’ï–ÈN±ï‚É‹P.ÓD√{µ%Áô‡’Ω⁄◊±óé+\˚o"UI∂Üc3	∂$´TZct8ŒX{séﬁ;r}*∞£µÊâ\∆<ÕŸ›Î†ÿe∫rÜ"øâîÖP÷#~s6¨hÆrõE?””7ÛWEÖ4∞ädé…t89vtˇ∂£ü´H"f
œ[G|L¿V0^(`˝Àã„(Âe©–Ãî¢˜rí ΩE<Ã˝hD«ˇ«ÌÊ,ﬁñsLDæ"Ûh¬Ó;ãqT"∑TùSfÒ•®\X˘,u◊já(ÃlÁ±!8Z24DëlÅ	±?J@FUî;oò†ﬂ|µŒÙ/7gô
ÑÑˆgÈ/'Ü$DjÅ9Ø%Åø≤ﬂ)Oˇ∞û)ZÌU-ô?‚ú2°ﬂE°∆9ØMYé∆gVÖ“»r:3Ñ&›¸\ŸgÚÙ'Õ;ÀKÀü:∂ßÛö‹m˜¢f¬NMéAµ∞l¬kpãíKùáÍËÿJ«ªÀWiÙ)¬}pIFÈrò€He∞÷Àä'9ôZ¥È˜ÜZ:?∫‰£Àﬁ‹Ú™/°V∆+Mﬁ˚uM;ıWõÚƒCWû2Ë43ì[Ù/ÕÊ.9`E˘7ZaWø¸•ÛRox∞˛Òõ-°√∆ã∫âıœ˘åÎhAa.˚ÚsÛê·ù≠X«´ i(	V€R*?ª‹Ë61èDÏó®N|ÀÔ^X)≈w`Úò?DÍgVQ5Ö	Tﬁ‹›y‘⁄ﬂnÓ≥≠k7v6Zª;Ïa´ΩŸ⁄€jÌ‡4+Ïƒ“æiÌNúÑÌ∞3I`Dõö¿ '∞ñ˘ì∆åc∏¯f~¨ÆÑñG)°j‹pÈá÷’{QQ~œ'q_®)çá€≠ùÁ†*’êÉ¥õD #¬êcI™ÏñˆìΩÊ˛s∫±˙M¸r5≥¢ÀkMp0≠˚˜%À∫÷ˆ˝,»ôrﬁªMÈÄ⁄ß∞ˆ‰ 8§÷ =·u€09åÉÑgvtz·QJﬂéBÿ©n‘µ+‘áàÏjˇO ìTû>”z8ÈFc~oÉæÍ0yx»æ)|Ö~¬Õ7ótkS9†%åP (œÄc<˜®Æ&‰}vfœ‡âg≥ºèˇéˇP/:üÂﬂ>`:ÑÆFJ¬u?Yy(EÜ≠SxŸSéß<—Ö’vül7∂ﬂÿi‚è?⁄}Ú∞’‡á;Ìø‰¡Óìπ∆œﬁ‹Ø=£ÿœ√$ûÉ}e‘%/x/¿M…qHãD˙Å;•ƒI$àÿ¡H:yi§ú(à"Âz“ÜYfáßå™•¥‘∞qå—]V€∫’ã“êRPZP]^‘≤˛)‰ãCÎÆ“„g¨Ò‚≈6«ÍÅvD°GJ9‡	 Cû.f¯8Ïè–^3¬ËËî’69¡;M‡‹IœOa{7BB){ªÑî-‹˝};ô£p|™Hº	ÍÂ:SËF!/~·àÆ·ÅOwFK´·Ù%‚üGJr*ÚçL]ê’+R—qxnÒÖJòRxçZt¨BõÀÿ#ó=/Ñ—+æË¡fè¬	]Âª®%|s^≥)ßy5∆MP5ü(ÖV∆Òàf^ê†“¿ïHê”ÎÄ© °ÄÏAB≈HŒ"cqíPH4ÆG9k»Îø§$rÕÛIÿùtBËWßõ◊âEbp]</[!:k·Ïp"rÄ‡^îÙ(ãÍŸw˛V?eK¬i!HœŒqﬁAØËﬁÂP≠≥l8A∑‡Ü*bA‚Ø£f±K’¥Ê1‚ë˜Ô&≤“¨·~∫Ùü»¡«[?4£Ù˝¯0ËsIv°Ω‡$B∆Â2ÎüÆG!!°fv⁄€¡àã<Í±(^â°”¡êvX©Ó¬+ıQnÄt‡êTûy√;ÑiÎéí‘Ø‹∞Ú˚˜/°yÒCøS70¸Rœl·:;∆˘ÇÛØY6

<N_Ë‡˘án5Ü]%•q4HLÎ~û^%2ÆhôÑãÍà§≤¯πqÎ∏ı–∫ı–´ 9~Ô<üJ^ﬁKL¢{a£ÊÓ´”MG÷ï#ôHá≠ï®=ˆr'(,Ü	æLVï!„Jß˝8»)åÔo∏ÑZ∆œRZàÍ÷‡ÜŸ%
)$fî5(§ä&ö föHç¶öæπ)‡jTî™[äÕ…@ÙJëÅÚ ¯îÍŒ7Î”≥ìÃ∫Ç„D-˘Æç∏√c~ÜœœÒg¥∞ÔÛ+ËH~fëÒ3aﬁì¸ºîM¸˘Kú>(pÁBŒÀy¸
&òÁc'Ó^…≤Ä«?U$eÒﬁd|4wgˆ£≥ƒp7|≤ﬂ¢ÿ∫!¶≤âÊ÷ﬁ›ôÁRÙëzN≥<ìä-Û«œúøP˘v±C§ø∆∞”#q€ç;¥dŒwíFÆŸÁ	sµ@Ê·ÈwÃ£*;Ü«¬˛2¨◊z†É÷ôøSïõ‰I∏ÒEòŸ»üµ§œSA/œ?:´îû}>èOë=XºŒa‹=ù«0†aw≥ıªuΩKÓ~v–ÊPwüK®ËC›“!DÅ∂xt∫ŸèFR?}ü¯«›‡ÀúrÈ©∞4bí≈˘ó8G@∏ı
îòoÉ‘ù^}úL¬¸Jw–ÁÍôß_ªñÔ°±≈≈≈™ôy÷/qπ˙™œ9éÏ“m¬√ÕLπXì‚A@ôèi¿^F„S‹8ÇŒ◊«d!R™U–S3ô†<ﬁ2]èÊÓhÆ}4Ì{ÄïÍ∫ÒıÈOÆ6≠|˙lauQIk4lO›IB≤JØ7öéO˚©¨h áŸµ∞®!Ëì§_ˇËÏê∆!ıÛô≥Œ€⁄—k4SRÒ”ö˚íΩò˜.£hnGW.Œ`ù˝…vŸ8ΩV!ûWœã`†\†NñUD8(%Æ-Ci-¿H“°⁄¸ñ@ﬂ£CÆÏ&Òöû$ÆBFõª;˚óˇq´…Z;Õ˝ù&ÓÙ∑r¯U]o ≠˙ü-öz”oπjæÂ†[P∏©±’˙bá≤çŸ^sˇ—Ó˛vcg≥	;ÏˆÂ7õ∞N\~SÚˆŒBÅ∆Ùñ-Â‹∏≥bÂïÜºÁ‚‚vÂ|4ûÚQ•˜Zæ¯|yÙÍ˘¯/9>`!£ˇÕﬂYõyfái?i}ŸRAÁ·]7w˜õmˇ+˜ñK”à^•Ÿ€§ï∞˘Ï3W6/r‡+PåàÖnæŒº ™ı:é∑Ÿ
Yzöéë=¥‰Ä‹aÒËÚÇã¨a‚Î÷ÂzÑ{˝Vòé`π—-C–È$	"<m<7õ1®WñP“\m#l@ tıÏ©Ê,¯√Zñ^˛^&ÙŸ‰∆(âa7Çàz0G}•‡ÓÃ%.gJÆà≤9âÚ€ÁŸf/@7%⁄òG@j%(#00¨Ö|‚&»`¬∆Aë∏úƒI‘ù¿`Üò˘“ß4ø£yÃﬂ:Ç°F3?·Î5–Ì	ZA0˝Yü¸⁄4C‚ç±3<˙/e'‘ü7ànT»d W\f˜∂X#	£K@Ωad≠°∞µ
î”;¨Id5≤o≈
U)2Ëö‘Ç˛›u˙ûƒ/¡n·:«BÇ ã‘∏o.).ÙÎƒJÁÑRVV9{f¿?ÊbFü;yÒ∞≈<¢É0ñΩµ≤X€¯ˆˇ˛Ó_|˚7ﬂ˝Ûo/¸˘ãoˇ˛˚õÔ˛~~˜k:}˜/ø˝€oˇÊ€ˇõÓÊün6∑∂ö Ñ=<NŸS$p0∂∫k ù+ã∆æ˝˚Ô˛t˝Ô‰Î¸€Ô˛=•Ô˛-æ‘?ˇÓ_˘F_q‘hΩ2´ÔœÌÔ>˘î=dÌπvÛè∏Pûa0Hˇ<‰_≤oˇÁ∑ˇıªøÑ'}˚ﬂæ˚ﬁãˇÛ€ˇ
#¯ü¨!˝Ó_·∞ˇOº	èˇ‹Û7ﬂ˛<Úﬂ}#o˝{ºﬁÁª_CÛ8Wø¶ÈÅ˛~¸ãoˇªºÔæ˝œp·ﬂÛwƒcÿzÃ_Ng‰Nï’~(öÙÓ—Q‘âÇ>€áA|
Î÷ü…˜Ω∏Ñ4xN‡|?8≈*óÜBÌ.YÇ± Bj◊àˆ0‡*öCo•J¥\é˙Á◊l™Ñà‹m£óÿULÕXöÙXöç˝À_o7Ÿ√&€€ØÒEì47ÔÚ3h˛òÌÌÔ>|Bﬁ`µ Mo•≈c…QØ›d:É[Ìe∂¬T¢èÀH–|YÊ+.•óÙ˚V®‡IPÄ‹ÂÔaÖÚq‹É;ü›^‹48N]Æâ„`gﬂ«†XûAú¬NDDV_◊0Ü±xp:âdÑÎeá/µ∏.ÇM∏e=ûêC #∏`À>ÜUéıczøîÁ√4S:÷ïë˘∑-Ur‚äk¶è(åHCé^X[,¿Vq£„⁄Àv?E°SÚ!åë‘6]~≥’⁄l4ê6€ŒçàYÉuÏJtˆ¨ÏÌÅiS|¢RõÙßKlµMœ2Uànàø®eº¢)k$4XÁªñ»”Çπœ‡•+@Kﬂ‹§ÛGxPƒîoÔ˛YsÁÊg:ØCmÕÛ‚ML3 ìx-pÿE’•˚ößZf’3yé%|c≥ù	˚g[Éˇ*»Ëºﬁ…Á=sN˛‹0ykK[*÷Æc8ÿÓ‰∞]ÛÃãë‚âœÚEnlﬁÈ	”Lª?CÚzß=Kb±g}ôœzzù”~˘Máˆ{¡W®,∞ùx8ópò≤´L|â∂¸8LbÜ!j)<ÍA–=Ü/Ò{Ôó®∆V]dMøX∂“iQÒàÒòÖuÊåπ)¨ƒ<µ2ÆÊ©˚PJ Ûî(H´™‹‘xG∑≠åïªI<ÍùÍ:˘–…ÔJx)Vé/IVqâµÇ≠FNÙ ‘µÌ{¬∂„(µu≤ 'Gâ.G6ë›i,§Qq{ƒ+‹„F~—Sı ÎNéÛîq@b9vßÆy‚ŸÇén∏Ï‡EZ¸∂p” B÷pO¡ÂÂsè€πaå¸‰ó©´ª^L˝r„QV¬o<íW⁄m¬’c¯’Ô‘c"äBb©8ÓìjÁÆB.ﬁlPg≤óë\‚*¬S`dr»vô&Èìóï„ã;e≈ÏÀãÊäpí,‡0!iyƒ.EmeAN?,˘ömŸM¡◊xâzÚª"^sÀB%Ò™‹ı1eeí“lŸ¬Ua{7¨⁄•ßãœæOâö[óó÷Ãπ∏&â™ΩÌ“≥s∆#¨ŸCo]ñz˙˘etı)$òãÖ˜E6r‘äFÌá¢˙á©1°dœaó#—Ú‘â¥@˝µ…≥»èøÚ≤éŒ≠(\Tõibækì¬zŸ±iÀ¸, c?[TB;§‡ˆïsafÿàjRàëÊ·´óMÂpyπ=◊€a◊ƒ•dR©Äﬂr‚bg®È-<SÌº≈6„®t.õ„ç8
=Âi[∏¥ßò±≈Sµû.Õ/.õ´)_ﬂVπ[1ÌE†Z√¥çËâvo‘˙ΩÜMäØ∂têùCnd÷ùU3Ÿó∆+…«Úr£‘¬öë©£tî,æg/§√·£≥‚q«qV6$+v©—uqΩñ'∂ÄÕzbüHsÉ?Ã¶UŸÎgbñ◊Nvù∞¿d0!ÅÌn=Fª,¨Êım“Û, R;Lƒ∆π
;Ú<¨˜éy∑d¡7aALL+≥†Hÿ{+Ãg<Î˙Ÿ6>õËB√à_
ﬁÊI3ı3ô?#1ÉﬂR‰{«Ö‘ÎôMò±(sUïi»ﬂÍè∫v&l$ù6Û1„Å‘l/Â™ü©i1WgFó’Ét˜#Kw«‚ëJbu	àz¶f/Â˛O^YeI·O”‡Ñò≥ECûì]Á˘?†â!¨‚À˝cÊ65x•É5ŒócÎ‰'Ô5£?óÎ¬xê	ÊfÎIjLº.≠º^Ö·OTØ∞éNLZÜÈwS≥bÕKz˝SRaœ3˜Ãî·∑k«ïç7Æ–’•£~p ≥∏Eèƒºk‘ÀdÉ∏ãÊº R√Àî|ì„Ûù⁄€ µ¯˜Å—0¬≤ê˜ŒŒò¿ÀXgã≥˛]ZÀÛ¯GàlÌ⁄%∫v—º4|çmŒŸç:“KV’.{@≠ÍS%ñ]OVà#0ﬁ|ÖˇBÔò¯íµÈ0Mù)√≠∫∞-ô¯Q/Ê•@fY‘}•$<ô0Äë2›«YŸIÃü. Ù	’Œ±
•Ã@52Ey^≤í.:g¶°öW8ü‡(9ã-ﬂ»˛–,(•O$H£ò0wˆ"…è¸h<f;XqÈÒJF_åRñ¯í“ı‡øÊ~l#¢ªÙÒ®ûëõ@O,Òø¢¯iZŒAk/©>é•^ë†Z,πNÍ‹ß†l˚eò™‚waµ˚≥û=w©‚s3Ûa)‘õˇYÀüÂ+S^µy.ºÙ’∞¯˛“ „å˝‰_Âßl©Ñú¸ı•≥K‹¶≤6MÈÜÌﬂp◊d©5“YSÊP?v˝£≤ûπú9Eù˜˘4÷TGì?«©j-!G7"â—m†Úy"ü@Û[‚æ°ÃÊû;ÓDwt∞∂ëUè*´KØıo„Œn,?Âsq{*ÌL=G•îk[WTÂ%Û‰Æ>§/È◊*Ø˚rM‹ÓÃ5z¨˙9S≤üÀæ|ÙK◊+B?ì!•+ñπ∑°Ü‘+ÔÃÀ”µµåÕƒ,–∂ÖR(µENP|È∫U©CÀl∞µä“Ω(∫≈ Ø"ÛÕæ‹≠‹çÌytü‘_±
¸πÈÿ4Cﬁx:{©GÌå∆ÆHù¸SNù%l_∆Ù§mÖHWLÍ÷!q(&‰3M/®ogu»óì'°ÆT
S˜ï<≤W5¿#˜ ˚<d~À0ñØ√JŒÌ√fõÌ>h7˜ø‰πlø˘ú›o*â ŒŒó ¸™€64«"äAonÂvæ-<`â'C˝.+ÎıZbÔV4ÁJgiwÉ7Èªõ¨*^QY=5ë≤ B‰#I9æÿGŒêé‹P≠Ñ˝÷Œz*ÿÀy≠™¬‡éiúEéd’»¢[Òen!‹Ë¨€ïE-’D|^∂ıÌ	%DèCÎ?îx*e⁄•xπ QAzRìøQÂ„∆>Uπ»Ÿ<É≤/]9˘ß«e8JªäCÆØûŸÓF…É*_®¯g={˙›)üûi¿Jú~Ÿä¶>7[&çç‰ß’:_aq‰ Jµƒ+RfCØÒ‚ß…#Á/Ú°p‘tµ?ï5˜*‘Á.«0E#%xõ/∏œirrç+ ãö∂"7óñ5≠”ÿËôA_˘√C¿Ä’RŒã	\|Ò‘NÃ†¢2 wû\^òŸ≈Ønï„:GvEn>÷å›EÊh·ˆû∆ÌàÉxœL–®JÎ**áoë˘;$djâ≈5lE[@UØXıçÖàRìòI€´Ï›Ì≠V…√.ƒÍü÷&aEf®é≠´õ;_4æ‡©NÑ∂”ÿ<x“‹"ïpÛqÛQì≥77vZÕ}∂¿ˆ@e—¢Èﬁ™ıÍU≤≤o;≤≤´eiÛœÂØd≤s4§‰%+¬ö≥|fÿ/`ÒüQê∞˛≠@ç}ûe¿˝T5Ë¯∞OX`Q"*©r\7‡¸`Úä)ò≤)>⁄√ÊSÃKÅn ËH¢‰Wßà)BÅ’òc-0`ﬁy÷ÍßÂs	fnE√†/ÚÀUx›cÇÚ©Ë
ùÏ(˘öXÈ5â«q·øk?á'ƒl?Ja@jUﬁGèégS‡Œ…Æ¸—ó„ˇÍæ≥=ßoFEù— *LÔ≥)›˝·Ô˛∑ÔÕ¸_-9¢ä¸m9Æ‡J®‰L%z»EZ!ßA^€—-€;∫JØÜ´oÖó©fõØ∞g∏VJAÓé˛…<|C_…!Ò£'‚˝ÙD¸ËX»>?:ﬁA«¬˚‡O(3Ñ˛Ñáóﬂ4Z[m⁄:J8/⁄>R£/[m,ËÙ£C·GáB…sÆ›°–‚¶Å]
?∫~t)8Ø˚—•p˝.≈X®ÊñÑ∆êä (£ÿÊºì.û√3çG¡ŒÈz
è&cBS2äZ@«¡õÌË'*s+hV#√zä‡'j&õ]Û◊©ﬁqlÁ¸UﬁˆŸYßﬁ£ZTDÀ(PGI8k£
|âìÌ6w∑˜≠≠-ƒ'fÕ?›€›? lŸAñ’¥\í≥ .√·¿——€î+f!Ÿ˜1¢aÛÀ«aßÁÈ:Ô+÷>E‡{éèäsÅèæôü°Nmz^xÔmÔ/√∆X≠åâõûå±¸r¯ö!ò˙!&˝ J‡;"·é%≤{'öÉ9K„I Â]4ƒ≤gaÂ.±lÖX‘—Ú˝˜¬ ßBÊ≤zX=ì£’w·ÿIåM®⁄+kÓÔ°∏ç÷:
kˇ4Â∂Ω-niÏÇîqãh?ÆF¶zπY∆ìdÜ£h∞Vì«Ωx∫ƒ—ù,s5;ÙÈ¢].òåPFvaD˚◊-çtbóÃ≤ ﬂTÇœƒÏx71û©µVQÈ{—”ó2<D_˛◊ˇëí◊Ëöi+˙‘\ÊŒ?õzbÙjgUf&∑,g3ì¿ê∫ 8+Û¢∏èK&ÊÊ&‡‡Ú¢yÅuΩéqpoÒwüjl=–?>ç∆Z¨˘=Í ÷:|eKèÉ®°÷]cÅH.[∏˝^-WV±◊ı®]K∆TçZ0÷≥Ï®»Üê[éL´Å»≥¶ Lùñ€¶BNÛéÿŸ”àÂ›T !®∞õ,∂ªﬁVr÷…:Âmg›|h—&“g`ùÊqﬁ,°jçlùêûk¨7∑ÊåÏ†[<õßˇ  ˇˇÏΩ{sYñ¯}ä+Lu	Ï"H|à¢	IòÊÀU’mç¢îíDv%êòLÄã√œzfÏûÿµ√·±c√—51±›Íÿâ∂wÏ⁄ªô_¢Íﬂ˛[aœπØºœÃEU©{
3•&ô7Ô=˜ﬁsœÛwà˚àBàUGWnpú• ï)|≤£–_µJ°´äçvM#„˜™»’‹ôÛH!MúÖLÙœÖ\\yï”"=πƒ¿YÕß!öUu*"Œ_ﬁ[„RŸ“ßî`5G∏[≈YT8Ã2√Ω±¨ÿ.,ùã,cVfΩQ€´ƒ&6cü∑7ÖÕƒƒ‘ó∫,`U^'-_ÚŸ/£QØÃUj SnÔ≤……Õ^˙‘˙e\*2Çïø
Wa±Û»2πÄøï€ﬂïKÜèK¸†WÓt∂hR»E[ùCP#ªG¥¶Úø3¶xóÈïöè@´†J
r/íƒ—ÀTRˆ©ÂFsH\gå≥ÕÅÔFµ#∫99˙¢¨†¶ÍUÒ˜ô.Í‹°°$K¯¥f)|‘Ê>êK©1óÓ˙s[1dÍßÉYÿZ˚¡ÌEÅ}{oq˚vI÷jë„˚…g959Ü€2ÏçÇ‘b–X\E˜›Fdï.,"£€aıÜ,KråZòÜ√1®@húë®¶"ñYùR}‘ÉNﬁ™¶ÜñÊÍFeÒ≥≠¬ÓëÕÃ›˚‡ÚÉI£— ª˚€œv⁄duÉ¥?nouì˙g˚á?yº∏’û√[>8ôéòy	˛Oí¥ÓR€N˝BXôª!™y‰©’Ê©^ﬂ˘µKX≠˙mülVÿ˜û~+\gò=gI‘'ós4VîEÜˆ¶)bwaÑ5Vó>∆–Ã≠¸´üÃnU·†ê[∑ÍÍ≥hRWæ/§øKMÓõ€ªùΩœÅ;◊–?©=`]™ÛπÖ†7ôÒ°|Ñ˙◊?ßVà›>ßt∏û”x¬êÅ¥ÓÉ,—›Ì†Em˙VÜ¢éÑ^ª•>Yøn∞ÊîW?œAâÊu§§–ïi,V—}º∞ÆˆF«´“À¶≤AÚj≥ﬂßÌtŸﬂj#º‘≤˙ ùtv?˝Sª][1Ícº»5}éú»¥Œ•¡Y≈1pŸÁ/†◊t≠(≥∫J¸Á¸xö§Q»Z‹í_µFüF 3BGŒ˘ÔÁy”ÊO®˛Ü≥(|˚ÖQ¯S˛EkΩvtÿ∆uGj;ùÓQÌaù]0©ªÕÌ+~T“YªZLq8üdõ[˙ò€÷e≠wáaXÎ}∂eÁÅœ¬ZÜS„a˝‚í6ˇ¨DÕæAåç&añøŒ'q«.ﬁ∞?GÙÂ{éäG°4Ö«ÑŸ
^”®iÑ˙(«âõ($`á≠⁄MÁO-`¶∞˘√:˛´Xø“£Æ~≠xYy[ÊÀÙ¸(Ÿ„êo◊-„‚¨m≥ôcõà`zÍ†SgÓ∑£d~W6ª‡€yæw—)∆b4›0ÊY#ÊJ·4doQ)»ÆT£†\2:â“!£ê“Íñ}}Ê∂3:ä∞œﬂN≤,‚≠w]øÃ‹~ü=[õ6∫-øÍÏÉE¯Q“è≤^“»ùCÙ  8éb^'1Cﬁ¬ÔVfeõ:á‚s ºÛ"∞ÇioBx‹`4 @"º+yﬂÿœõ}¿iÔîZˇFSD˚yXo™C≥í:î6î´é›˜êÌhç!(Û∫'æiè¬n∆„D•:r0*çí·
.ÙkWæ£u&ˇ:Ã-4‚R&búƒÙ≈ùl`h}».àÕ€Èãõ.’§·	»i(=’ïô¸xÛüaD?≤JO§K˙÷E‹~ìÈ^ƒçI4©?a˙⁄G$;ı‡. ]˚‰∆VW{o ômåN√:Ô7kyrhÛÓ£búÈ2H
 éCüíèRÈE~Œ´.,úD£~ÆH‘_—7æ¸P…O¯ê'(º§∫–´0›˝{≤íˆ>˝wﬁ¶Ïˆ_È¬úí»§CL*7Q±K∂¿§ÛKN,Ì’Ûb</‘u!\|‰£¶-∞üÎ|Ã,Çüé*ÍÊw~ H≈)D>&5¯øè	%”úNÖZBª(s–hé-oµœÃ')Ù6¿ïDÃEpKnW| Õ ﬁ%„"n¡ú‡†Õ¶ìzÌ”päõ·KX≈®~•‘1—=ÓyRí
≥Ööúñ†uÔÉ|Nt9úk¯BÕ@:“≥‚¥ÆVdIdœó^òô˜îF_Òíh*∑ áCË•Á„I≤ê·í·≥gùÌ:'+gLuã^¿˛`û°≠äœ§a˛ga˘Æp—ó6B[@7‚Ê§æd¥J>Æ‹B˙t¸]_≤?åÖ ü•-Ì°0æz”£‡5Ò†¬lÛáÂ≈Oî^>›m|x±L'qí§u4 |LËFY∏Ô«‰Ó““‹ÂK—<nòe∑»ÎÇ°Á/UrbÙe"û±x>·ÁÁYùßg,{å0/ E]Â∑h˜´ié‰πú’6é¶ùç‹‰ÉdÔt˜Öyg^πì∂â]PÆ10úD∆ÇjÍèä	o›˙ºÃ1ÁVyºàUü˘6\ºz#bµÚ8≠ı@ZÕj?ÁŸü~ôFi2UÓFå‚í&¿h$!ìÛ1ƒWøÿioQLù⁄<•Œ˛1b–“A¯»ƒÌ“<i.Õ±ßÄˆQè·?∞Û^·Ü Àk´∞åZ+œ⁄í¯÷⁄RQ„ˆê¬q‰	lL™˛àÏLG·‰büÑÌ¬Y7ÜJ!Ã{Ì—˛^é«ã¡4À¶4ÄHù»wıæ]60Lhd¡Ù,§±ﬂ7˘2I\U⁄ wp~71ZAt˚Ï°K∆≤ƒF∂J¢¬∞ÎåâÛÑK=ı\ „÷ES%ö Z{W,mQ”6ù‚¶C‡t≤[Ëdb'Ωù°ﬂ~ı’ﬂë	¡°⁄8É≥∞G≤iØwıÎåu≈∑C*’¡N%%ÏVMë.U9‡ŸòößΩ¢Ä¶ÎÕi'≥˝ªÙ´ä»`¸‡⁄iJiá’Êiô¡åÏ%√yr £∆v¬	9¿L@eÇ˛lûâ¥⁄TR\å"SJãæ®ëÍRH…Ä.k¯Ué}‚"OÈQ_¯T•„›A|£É b÷ovÈéıÆ?Â…S5∂Ñ˛ΩË⁄!˙meÃBÁlfUÜ°∑ıÁıŸws±Ñ¯¶ô`r+#ÖéOÜ)›z∞Míq8"ì/‚›hÄ1
CJ£0Ógr79çhFv˛ Ω¶ Ñ9Cms<Yø ”¸¢ëB≤$eô&ü‹,¢s.1Ñ√ßde‰Ío…œ—€¢±./kÜ-cE™äjV‰´”ØädAîÅ&2·˛Â~¢ =OÃ‘µàKÑ$T…Àπ	ˆ¿0(*o÷üeÏ3ü§ãÇå`ÙTtKNÖNe‡é EéC•ˆ-1éK¬Ò';»hÕﬁ¥Alc‰E¢E5®§˘’–}àˆ?økÃM∑ƒmÌ≈Mçk*¬ß
\ﬁ3È-⁄ƒfÚêÑX9ı†€aqr“ikﬂ∞e˚5Òõ®’b[úç_]wMt—ÿíΩq–Ï+Õ0|ﬂ0ˆÑ^öÿR¯´f8W∂ôPΩÛª°’‹'√Ï;=ºø'8íﬁÙú™m≥ÕêïûÆ*Á◊õÛá∏’{ÛΩ»ﬂ Œ<¢wpW¨:ÀßÜ†¢8-2Øƒ©ö‡}‹1óÎ@≤	®Ëf u^Ê»å‚Â¸—ÙJË"ú8–√a0a+ä˚)"3â]g÷d ¨D¥r;ìø)sä[37dö´É∂¯˙p¿‘’!{¿h‘hGv€2áàG kD=RWZ&…â|≈åö>¬ŸsŒ∏¨◊ N9LIc’>»zL&Ao‡∞!ä1øÚ©≥¸ï*yËÅ{ÊT,J9ÆWs^˙Ÿ‰ÚP–Ë∞óêˆ∆·4T˜∂üäÍ6wëTæ-—1Êò6Ô∫p8Ê‘=jÏfuÀ>GD6è·LÉCbÅ**«pQ@ªzÏÙ1‡®™√·1Í®´∞@ïîÍç–W‘›æ{ (´>/ÖâkVJe´¥–(ü€óW‚¸DÒW’§IÖtóíæ∂Ô.øœ%Î°Oä√∞{ôô≥∑•‘≤”˘ƒB°jÊ‚!7qÜTDƒûLçBõ[‘cÜ3&3ﬁ∞√Ã€ü2ú<Ø¿®r8Ú!GÍñÏ@ï=Ç#‘˙ò®Œ>ÖπÀ€™ŸÄáO)ï≥∑öÒí.5'£=∑_™øÒ’ö0JL0hFª·>ªa/58ê´∑∑N'in•‘Ïüæôñ*¶4g:"íË…OïSß©ShëbcéÀÊÀ∆ø≥%ü~õµÉ¿yÿ‰º17/ UWü28/'PÿµÂz—ﬁ∫[ÈWnÇá˚ëE ‰:m∆îŸ|°q}a0Öçª˚‹gMQVóWÛ|ÀŒ´í†óUπî|1V∞1`~ìhD‚D&P¡®1 Ó`|∏äxúÜg»≥ij?ª9?ı™Òü‘⁄ ØÊ‘ﬁπ¸Óπ÷¡òŸÀoø˙WøÂı,@ÏÊñMdÍN ,+â˚∞Õ?ºêÑæ‰$^x©ª¢∑RË©b—x§#ÿﬂœQE(ï®®»Â‹Zí«√∆€ñQÈ˘g¸˘«I*WG›·Ü≥îê?ùÜL„Ç–É¨Z¬®Yö·L_Ú=´ïd∏?äœ•¥≈mw÷#+íqèÕ3 4Üë“*¿@∏Ñú©∏ô\¨;„Œ|mÀ÷ŸΩπ'WéìöŸ‹ø≤˛”‰Ì˘=Ïq([áÓ€JÏÍÃÍB%ùJ}’R?”5È-]∫ÿü%†^Î •˙Ñr¢sR™ø⁄d–ˇ"~ÿΩPÕôŒNè\î‰î≠ea‘µ	çﬁ°‰˜‹Ú[ÊåÖA£\
é™FÎm}. tŸ{Ù‡ÚÖÿ¨pøÏ¨L!ƒ+÷oËöJUâx*;∞õAÊ'»¢c†Eæ=ï∞±Ÿ»§ø˛F∆=NÉ,—ºÌÄ†≠Ÿ∆£æú›n∂«Œnj∏«h“?	ß◊l·XÚñ#a–ÏUHÇw:õ»Ü—Áºôöy–RßHx`a∑øQˇ9{Kµ±œ~ÔM—«J$A‹{Ôi»◊æ%Y∞±ÏÛYlu±¬˝çõ•“‰≥`ı¢p‰•“0,ΩÂÁ”·qr+Kæ©‚ä1{_vø2íÈ«4&hsöïßPâAû˙N∫õSD ˛fŸG˛ùˆRÈ H’)2WË⁄tOU""øπ¶ˆNy≠Ï°r-Ô%ˇ%0Sú$ßß±jKÆG“†áª⁄yRÂë!†ﬂ·5°µ=è˙/6®BÑ1Q]†Û`,¶Æ‚W°zÍö«!S0AöÄùçaÂ#£§ü+Lï6Ω4D¡ªé∑8[Ë˙O†a“®g∏s…“4—‹ kÑyjÜYØYõ»moäz/ÈSôª∫Ö€’Tîâ…Ä¶Ï¥ëÁ¸ô4„àíX_"$7’‡O\˙A≥‘ÃMµ 8÷´Gﬂ“>ã†Cy≥Q‘hîlr£B†éx3y÷`KOl---ﬁ’kç Ù«´∆ùñƒ
À,"√bn”◊¿~ÈOYàYcìΩ Ö∏p‰∫1÷≤YÒ9‡ÓÙxá∞O1ÖΩ⁄ÏQ|]q≈$Ap:˙íqÒ®N&çÊbã4h)^”ØÕ52h4â,„ª™@´≥,~I
âaÙïŒZVŸ<&AZ“3xa_ÿ‘zÛ∑´5Ñ◊ñÃj1y©·“J¥ùcÃ˜7ñ≈ Z¢RL^Aß»É uA7<´¯å&∆oø˙7ˇMã˘Â&øÃë‡èˇ™· ŸYœîh®‡‰¨vmÄ£πÛŸe’ç'Ø]À´-Çﬂ`ªwdÄlò¯g‹πuL}’JÃıÂÔÊà
ñ*/€ÌÑÅ≥†1ó=ü”íicI0xêo	≈fÎÂ^DÌY≤€/_Í`˘”∆ÃmfYtä~•œr;r™„‰µ1ë IPld’ñò4V`_* ÏçâÉÄ\”ﬁI⁄À•9Ò¬∏K≤s≥⁄Ã  eV78®¯àÓyZd’ò≠ƒpH®ü8‰∑n%qÇÁ©ë^Ø--?›nè:¶Ë´í’9W”»ºÜÖ‰Äú∑_@√`Ú∑‹@Z‘ˆƒﬁ	‹¿˘R∆µ¯+%£3YZÖ◊y⁄gÄı¨yYsÀ®Åm0=ö4û¬+j˜lXÜÇR7enJK—äQ§‡µØyôƒ‚ù%◊¬ ÿ„x‰æ∏Â-”P±&K^=•Ÿ‹>ﬂ<]s∏ú˜”DhÿüΩ÷C8QJÖ\ÍG&L=_zq…2¶/ﬂà
A\L !N§ P-.‡(ƒc]√k—Y*ºq¶6≥¢≤<ø≥∞Z<äl°ê˘Ø`ê-6 *˝ﬂ›®XC§oe∆üﬁbÀ4+.H™‘ùºuâpì◊%…˘`!DªÔíl∏`^5äêR.Ù√±¥:ÖGP2Á∆ë∫√D£¶1h¨ıF&(já¨ØΩrÒm EZºê~˜˛ˆˇ˚øˇu¡Ú)∫>º ∏?º≥^Pé}º˛÷WûlÚ±<aZO{v.˝{H+776;vŸ€P1-SÆV´‰õ*≥z{ƒßzD©i<Qb√{…p2ìÔ…Fˆ(Iæ¿hP˝¨ZÜ≥jY9ûºòá≈@Æ◊ 2gÍ≤«F*RIåINåÍÜãIöÖ¿b`A¡)-X…,Ì›¢BΩs˝Ä©¿∏OOÈûrZ-X(aÓ155Ü‹»SX«Ω˝åMßõÊÍ¬dnó— HÌ)…‰J∑W≤oÌeèúHàI∫ÊW&ÂÊEÏÎ·êë/Åïö˚ÇÌ£≈‡∫‡ajMHÉ˜ñE[/¥}ıf'Áˆè:’,eK{Å˙jkû•…h;yeÓøÑÖœ£≈€:§∆†ÍçôªÀﬁÃ -¶—Ç◊u‚ñ‘-jªÖ!»=¥DMvAä†¯qpûL'˙‚ˆ/mÖvfMCÍêF≥√ﬂËL}6ç0
úƒ¡ †ŸBC)frP{)L¿Æ¸xD£ãcKL{ñK‚_¢Ñ_◊lhXTNt∏¥¿ÄfÆ{æ≤Ù£Ö&ªº≠e’”îØ∂¶ﬂãÚú˜8ç–≈Gçº*ãéc™céﬂ9ïMóPT8Ãu6ƒÁÕU-Ö"Â(=%£Y^µ§≥]nF´0ªÂ3Á◊e9‹„AÒ®øDˇ8Gê∫Ò§±n[]“†—ÖÒ{'&uÆCãÒÀ◊∫SÓCJ|ä°Fyˇ~ANúÕ>≤êëy9™xóÃZÉMõ∂ﬁÂ©Ã;ıVT≈≈“∆˘üä_ﬂbòbåÖdÿâÄ°üÍé°µB=BçWdπ∞}Bl&π˚á|Lö—ÿˆWéˆÁÉ˘ì◊«ñfî±+Ì¨Iã‡∫f9C¸ÈA#Î•‘ dÕÎê‡Ç°…¢d Z∂∂ih˚≤g∆ã
kW?ˇ£ÌïÕ«Àw^,ÆònµzäY!≈hΩRËbë€ƒS#{ÿ7¨ÊπÑÄû$,ä£Ã≈1HÇßt`ù!H~‰Â4çÎ^¿”‹)s9˜rﬁ˘X7˙ìπ{ÿõö˚ñÓEÜ€êˇæ?àA˛|QTØ–,ÈA•!mùYãeŸÙ¿P≈tqŸÏÚ…\„≤ùº¢`·„AÅC+”ËnÏ¯˚7ùπe9B´æMÌùbW/¥l–‹ÿ2õ1˘’+Ò?g+Ñéd„Û•œ[„◊üÉÒyzz‘óÊÈˇ-¨ØŒΩ∞òÿì0£¬>:e€<Añü{~–2:ÓÇ$W
∂h(ËtœM ‹óiö˙|≈Çc›itAÁù—øù≠ 9cîH»]^[˙ˇëéç1é&œ¸jÈ/Ö'‹Ç¯ ‚c√/»_LÒq¬1‰}∞`ƒ«œ >.òÒπ4T`kõ“~’åL◊„◊j7[ñÍÆ©¡)∏ªäI√œ¡#ºßJäwsÂ¬`„®L$iÉnQïñI€»Œ∏qw5Ø•hÚÉ≈I∫h´ôÕA<5¯Õ
õ¡¡≠ﬂ][⁄za2™‡ã8˜≠$é HÄSo*ˇ¶
•ŸTã≤)JaT«Ù7≈~MÒ€äjI1g[R@fA·¬uﬂ;ËJ—ƒÁÉQ|ˇùc+x®Ú‘WBÓ‚•X∞FçuâUq˚]9⁄⁄˚B¿∂2ÿ^Ü–˙	©ŸN^LN¨bj%(3ﬁçE˜%‹ˇ1ÊO§4÷»∑@›÷8∂<7”„#BÑy±wÍ˚Èi0äN”`8ÁlCïK·üu)~Ì{;â¥wﬂ·$:e˛
îq:5;ò˝ÇÈcô…]ø0É≈òv}Yi:-ìçkâõñÚ`∑ï`
¥€Ωà⁄]∞æ÷rÄÎº¥Ã˝™‡kùçMõM%0™uç£–∑Æï#RwÄ^ã@cŒd„‘Ù‡ºèß·Vîˆ‚Î±úè…Êœ)
ôé¥`4
´,OSØUé…É4È9a îCˇÈ®TÎRu–ÖU™Ö*ÍHI…wı‘ºPaŸKlêJÕA©ræÊ–—\:6«Aää®i¯ªËvé⁄]V∏,s÷*Û9÷®°(≥m6ªV¿J3áë¬‡◊k^~mSÒ´#ú‘{V¿h£≈õµ…q3k–#y·-¢”W¬‡ÿ¯±<6›Æ-›t„≥”¯Õ‘∫¿ƒ&∏Ïj‘∫Jç¢Ü¡˜ú|ï] n÷¡r?çßzë@DÁc⁄•Ó√ÑÜ*É<®ÜΩLÏ ãoCJõ'ÙñÁ∂∞PÛ1”W“˙lFi—A0”∫∆5«q£πÇ!5≠\{´3äB˝Õç2öÉBZØœÇx
´ûq}–cÿF°Ô‘„ ∆·¬À2Nhs÷	Eaù¥[ÿÒKè^≠∆ú√+Æ›P∑]§˛N[
|å÷+ØÈH¥˚ôì√qòó£äí9
6Ö;6 [hP)„È-‚©÷yÕP§°Û∑\ö‘Fc≤õˆ…IÄµa~jXK™∏ﬂ¥/ Å)"OibπÀ€·QoÍ^ñ%N≈5+gP9·Ãl9'$QtZ¢x'√ï˘ï¯ıI2ÖïW.Ÿªu†{\ÃhÕ»œztJ˚¨vê« ÏpÚ»˙¨4J≈4¿∏U|Û#Z˙$éÀ´í;+.“ ›cX¬√cËﬂ€hı˘[Ì√Ï˛`Ÿ2%“ò˜*öñ IW]ı¨p≠”yb{n®Sàáÿ©Ùú–ÉN=n*LÓÎK¨≠.±˝ìÃãy©E)fxK^›_,;Æ∫J»˘c˚ÚòE-¿ØiûONruAEÈM¶Ã¬ä£–·M`öˇE„ãÇ(£feÑ9ﬂSéÒYAÄÓbkC_]EÍ=±6å^UT'#∞€U2rÿØ\ÉSùvZvÔ I'AÏ çkIÃP	˘Ÿ(ˇà«Du˛AªäóŒ`å´åŒá´º(˝Îñ+ˇkÆ0«ë,p¨«`Ã¥Z»∏e’PìéÉ<{`a’5„zäb’X∑∑DI.äW˘uŒ-ãY‘≠Ø∆L¯õÌ!Ï€A∂›§2ï≈.Õº~µ∏Ülû≠‰Úﬂî◊æ›
3âËwÜeÈ∆ 7£√≤ (lîvÍˆ@V0DM—∆3¡dërÑÔE¿T¥K£„)¢éU·ˆJ;M£>¡–çõ¡ÆÕÜ˘◊û¿˘◊ÂÇÈΩŒt…w‹mABBn0 	–íˇfO.á4?ñ≠‘#?´%T	òWlDÀìà1∑·ﬂ}ºª˛vZ ˘zaÍ3õËôØºÃ¶I∞≈N"…IõKäø,gôF6èF ßƒ%÷Z|jy∆(˜}mEÕ{:Ïü≥MÍy¶’õ‹ÙΩV‹Æ∏‚ΩŸq—ûE∑ú¢G†—Mí∆#bJ®ÑÁjhß
Ñô÷•5ñVÜ‡fÍ´#¥À:óÊ&É»TÁ*≠ÿ˛|}ïŸ%¸áF†òKrGç‹ü∞}´ßWﬁr¡ç)2òÄ1 –≈WËië—M‚pıﬂ1œjª¡°˘ﬁÄgAö$|–©Ö?Õì%◊˙ıG£;Cmù+tL5±∂XÜ¢m8%ÁÂ◊qÌ·∑_˝Î_Ç§SîÑ·8¨d`y`5Ó5‘’ç3¯…Àög‘èÃ≥Ä&=Åv>‰PHA®°ø˝ıò7ôT#Ö£Ày’^	Üb2å™ÿõ{Á@}K¬6˚tÎÇaC°≈;É)‚ªb5œ+ÍÑhæ≠"#–$Œ"å∂©Ó:ÇÕÒ1|S ﬁ∞Ö˙OÚpzó[ƒıûôÕu∆´4`˘”‡=+ﬁπæû§,G©ø√®øHò'v[ŒU/‚€"ûÎ=4&‰iAìdö—“h|ie$@'ñy	h,öHØ6+:¡Ùú¡fö«”·€ﬁ¬§‡ë–l…Ã™g[øeæ-˜Xqﬂ≠™ﬂŒÓApör¬„¢˝¬Í)˜fÂöü‚º2«;Ë¨ŸPù_´Ó€9;∑"„1…<t˜åUd¢ÖÃ9˜°=ÿDÀŸ@ªÆ¨¸öﬂÄÊ<√Pıqø˛wˇ˛ˇ¢Ô˚›øˇ}ç∫≈Rß∆~E√H!r¬™)∫Ï˙*€ŸE«Ncwy”=4TåÖÕ’…ÎXÉaÌ9k'©¡ŒM⁄±mø≥TÓ´’yOÓ¬ªjà=‘yÚœá]&yq2∏N¢Ê»ÌMLÆªn+Nk;ı¢Ï⁄›%!7eíﬂ5€°¥JÙl}Î†;w›÷‰POªÌÎµ¢
™ ˇ±D-SKÍêº˜˛‰8Èü{Ù”ÃC√^&ﬂ<â⁄nELˆ)F&YùôÑ}ﬁ9>	˚|«(%Óó~áX%ÏSÄX¬>»e=VBØœä√Äh†KF-L…ø?È˚6,˜0%Dì s˝ w)z©à A7∏ÁX*ÎpI*∫õº™≥ø•Wç;d ˇ)Ê5‡J5ú∞Ò±¥s≥¨»AY>’ëów†‹d¨€tJ≈WôŸd,ipÎ´¿áú¶#Ô]	Ü R(ÇC£s4¬å^òª§˜EÌagDª¬Eœòà“[Æøâ‰¸îIpw™ÏxfoáµôíO‹,Ô¨ß „˜√¨<®4÷pÖ∑¿ÆõôÜìA»h¿}˘1˙Ú%ËO•»5Ç$E .Ôîhp∑Z{[a,Å#«äÊ“çZí}8f¶ÛÊÓf}(óÑ·Ïîré2“˚çÀ◊%â"j£METº&m⁄#rxıkL_™wag˙lÚ3ë„=EˇÕ*íIâáR|fÄDükB#)èœë$>PI‚c8Oy O1\å„åZ]“<¶ˆ&–œ”’IÊ«Xbü
¢ï9©jí“›4{∂ 6)s‹*˜]oZÖxãúÂ‚£Ce9ÁªéØsæ´@câá»⁄eıê”òg§Fu@ÎÒw>[Æ∫x74gˆ)[qá^c∆√Iîﬁ»Ñ•A¶# ºã){K…ﬂgU√èáõPh≤!∑±~@Kuµ∏ÔÔ⁄W]dÒEã/Î.«ù≠U”ÀßipNÌ—•Ó˘“Bkóê*»îx)}IåY?tPFx˚ÃPc-Ã‘ü†©ë›ÉÍÖÉ‡4bu◊¥W“°=0õº¥Ô9Shí5˝«Q“¡üw√,√ük±.œ'G¨»ZzıÜF"z>Óz=`_ﬂá,û€∆„∂’ﬁ¥çv€¨mìÖI•ã…0vò`MØbıù"±⁄zÀÃñWœâiø’oÄ-7º:Yº˝äk⁄_Ωv◊˚X5-¿vs0¥‹Î¯ëa»9~pÁÇÆ„…5í'ç–¬Vï”3,√"¨ûTIä(è"ÕC) ¢%™æ¡ù<‚{˛∆3Õ|™•9W≤ür[´¡Ë1≤Ñ—6>≠äO]t◊[Wú“◊NåP⁄®™%m”∞´òg¿≤ˆ9…∂T#m±Q¢]µ*é±iq(O+ë’∏A˜-Ì`“râòWí  %ö*¯MÃb]ä_Nπ4«…=Êñ£ñ{üEµå6ÖÎf∂m√BfxÖ…‡ä∑éœˆZ—Ú:ì…µí¡ï◊≥-‹ie´mV‰p%j!‰ÆsYˇvÿE√‹ÙÁ´µ‚±öîm«Bõ©5nZ"'£AµKπ¸{⁄ÕÂ¿¯oqˆ˙œàzÉ ®éä®ÊÅ‚§Ø˝√≈Z_ˆUÚ¬F€5@4‰
Oä∂oô/ÙÅä`)≥4{˜ù¡∂ó¢∂hm–}ƒg∞xWÂë
kò⁄ÀxÓ~»¬Oolœdù¥ïLá¥Ìê ∫ ”Îe≈uU∫ÑuRè—=|zçÖ`['È"®ÿ_a2ôUQî`ø…iú’liO¶y“x]xÈé:á‚‹ªâ,±VLòÀ:Y} ‹øŒVc·˛bÆõø¡e)›”≠Çó*
≈Ó˛ˆÊŒŸ‹ﬁ&üÌ˛§}®¢6m2ã¡Afò±û7HÉy7˚6÷ª«Tç`÷Ç¯¡≈9Ò¶ıG5Û|·Ê	~œí˘s¯:ö>ØûÈ—k–R¢¨€∆˘óùå>gy,(wçÜ∑ñ
P∑Ie2Ω√∆äÿ›Áº|#µ‡&4Ôp‰rﬁ˙˜¶;°FiyOÁnÙY	úhÀÅÃ©Ñ¥œV÷A9yssA%ãÀÔ~˘ÔÀﬁΩâ‹Ÿã⁄kπßDågbaç°âÑÂ:—ø¸·‰’0úôéSHÓÄr÷Ì≈Êíù¡¡‚∏Ô~Ó˘å^úÊYA‘˝ˆó£¿ßGUÍªj–:ÕüG:ga0Ø‹-–\Ö∏m†3Á#qÂı–_\π=∂ÍØ‘eÀ„5m’ﬂØ\m•Wo(Mh¢Èﬂ¶4û<c˛>¬œ f…qÛi;^x†¶∞ŒØr‹Ÿ‘¯‹JÀﬂÁM©ÙcfÒ4ï‰@t˙∞-ÏŸ®nƒ¿PhÕh≠t)àÉ„0.∑ ô!JZåÌ0∏˚ã¥πÇ◊Ÿ∞s˙Gõkøﬁ ?€|˙≥Õ"ÔØ^ŒUmKÆ_éßà≠H;kæ+à}'n$«ÖÒµ‡?Æ–Æ°£ôcÕs˘™y	[n`»9pJÚèøgrÊ%ø√U∑∑ø˚V‹˛≥zÿ9‹ˆ˝,:+Z	~’j≥,∆Ôl%~œÀ∞L◊©p˙îû"3Øsﬂ*Ø|ˆ∞UÓ%îÃi”±ΩY≤¶Ô{ÈX∏gÓg‘ËWE„Œ◊>?∏ç’ÔEı‰`’ÿ .®Ç‹ÔÂÌëµÏÛB
‘≥Q!^äÂ©çú∆@„–ÓcµYDyÃ∑•¬£yIøÖìh‘g=âjÅ/(3±˙K\Ëmõﬁ©Vü†](æù∆ê£˙D˛Iã√cHêr(‚Õl.Êäö5´\hø˘f±Ä˘'c∫Aÿ©’6òr≥*t#éO-˜Q£që=Q‡|6PIhö"êÀâœÏÍ+‚LhN_π¸kâ#
ÔB“;tÀ‡F:aœ≤|{_«˜œ;(åO;É'¸"x˛]ÖöûE$ÅÔ,¯)à£ÏÍçÔ∞*„ñ≈ÚÖ%]<B/ÎI8ùáeó¢Îıèß√„dûÏF#¯fÅ'´üÔÑÒ“ˆ÷óVg‡∂%9D3≈¬.c8’Ö_ó<∆€Vπvkk¿¸„:Q.åMNA©Îî•g⁄IÑ'¬ÃçL‰«Ω¶#ø;ˆ»‰OwKKÆ¥Ôvs¨œ$ÉWJ™}Iº÷Y ≠¶ïæÕä|GÇ˛Ô·&Ë˝€¬é„’«Y∂QJDÒ˜QwÏ 5 ®0[Û˝ÿ≤x€w∞
√ú\“+Î[VIVô±º ¿ÄtÍX=≠ÁÍsb^∏ﬂJÖXCåÖG.ÛJ	Ω
…´pSqÛÂó`Àdÿ∑!∏∑•Vt?7˚Œ¿e◊s_Û√(n2e_äº¸:V]K¸OÊ€Y^≤Í‰éÌ·î¢¨
‹‰ËπõàmëE¿P£4Pf'i}Ï™‡°P=ó[)(d9õ˘/äó∫Ω›9ö…M™¡'?8´çY˚éù’z$-ˆÉ«˙f=÷ÖûΩY|◊≥x¨Û`+#ÛEëf|∆[;Í˜‹Mù«ä‰1u˛ﬁ∞£:Å3<’y¢èAôæ
oÔ£å¬∞˛<°¬r$ùß°;ù…Ü¡[Û‹˝≤◊—Òé]‹?8∂Ài˝Écõ&ﬁÍ˜Ï÷÷3çÓVPÈú[Òı9˝‰¶@Ìï?xºo‹„-æ?éÓ∑\êﬂ˘j¸¡ÎÌx‚;1µ˝‡˚ÊÁF¯G‡ˇ66g·^∂6n·›7Ó7NMºˇ¯>Ô—~MÊ8É´õæÊ˝pexÎ‹bÌM∫≥+H¥øónÌ\ÿ≥ŸOw?˝ÈOü‹◊˙ñx'.ÏYNYœ\Ÿ7Ê ﬁÏM¶¿¶ÿ>l}º3?ˆª›
Ôã?€vF‰çXåË.ÍÎ‡MàÙl,fûr ¯˚(9E<^_äˆÏTË∞´R¿Y›ûËg.î
ÿám„÷±œ»&©;	&”	Ÿ?∏˙≈·&9|:s)”‹R•ê)ºpöç√Q?EdÛ·8I±T≠9Áyyﬂ]i”r—ìb$mê[˙6dÄOnTIˆq’ÿj)X1≤»Ve†#.AB£l1Gß∑Ì'&lüœ'ÎµäÎ* \1˛ËÜÜôß¬„…VÈ7h“ﬂê]ƒK|
4q◊‘aE≠_˛Ÿ‹:Í<&ã§ªπ≥yÿπ˙98º˙E∑Ωwƒjm˝oˇ3ÈÏâ{€G¯’{®Ω“ÄÎóÍë3œ∆˝¿ßê9ÉgVsgqé‡°ñWªVLçlpqyı˚é´…∏˚∑Gù§.ÿ©˜4∞fØ˝¨6^Û¥”>‹<‹z˙3Ú¯Ÿ,√˝Ωj°6£ï(‡
Db
w3{ƒM¢v4q≈‘(!7Ú¶¶/∆ﬂLq‰çi£«ô8¡…Ì≤¡“—~Ù√F4™©c≈|,[ïÕïÍwç5¬wˆsòKuó`ùV*pT¨\˚qœ1«^Ï	eh¡qñƒSU†€)KÁì<¬ùPQ
0ûÒ{ŸA9ﬁêú(Z∫Íı⁄ªq≈ô (H< hë€ë¥
>Ì∂ÈQ@∞–ÈüNÉXrÿß'‹(Ï8f(kZQà™å}pÙ˚ D…h'ﬂ¸ÑºÏ&”¨!Übîﬁ £ÿ·~Ÿ‹'Ã
˝“˘R†i6{ ¿n#ÃÚ’¶Öd⁄kß⁄.Äı¢ëSuëΩjù’,≥YŒi,†$z‡πrH};H£ü∞òßs^[Å◊ö69ÛÓ∏Ëc•ât√^Ja≥RFl &J∫ÖŸUN˚C°~”“·¢hµ#Zg∂jm¶ªnA0èúnœ„Î∞¸v:◊ƒ«Í∫∫Ô‡úñ’Íö5{eÑ≥x}!ìŒµÂ™QŒfŸ^?◊0ˇÓ∫ Ì	‡\ŒÍ?éà”NrÄÙ–åd.,N´^x{jªΩ”>jì≠Õ£ˆì˝√üë≠˝Ω«ù√›ÕÍÚìpo%ƒÌŸÈ»N≠Yd')2È%XÕUÊƒz]∆òWÜØÍ©ú|C¬Ü3Dê„›— TwD∆'÷^±á¥‰‰ìº˘f:tƒÀ¢˙⁄YßÍS,|~Üˇ„qzıõI¯%æ¥ëFC÷ÿWo® îû§…Ë‘Íî((V{X≥∂ìj0ÙŸá˜èSó[`î∑%íc`KΩAHãÆÀ*Y.ü¿m!¥?¬ëû·%∏7Ö·Éxãﬂ0÷1“ô gà≈r∆(¢V0<òâ>k∆•CŒ¸ñ·¯[•*E‰S Ë¶<$ºV•}E÷<|ãÛ√Å€Ë@7G0Î(‘πÀ…≈ŒPF!ˇ1ZD#YÓNØ”SnÔ®Jù"kòãN ìùûáWoX\˜Ñ˚Æ¨áÌ∆f∑€y≤bÍÓ˛ßÌôRÍQ≤Tˇ·,˝√≤C|¶Ã≠èm›§˘TôﬂwÎ√Ót"A	ã≥ˇÆcBòÑALy‹[Y6?no¡∂Gˆˆü}⁄ﬁ|¸Èov⁄òn¢Óg•íÜz’g¸æ™Ê[É$ "*‚åÑ°G™Á},ÎWÃΩŒ˚˜Ni÷f®J ¨•B≥#ü∏”jìQﬁ“Ç¶=L¡Èqb¢–/%ÁÌ´7'p4Ñ%Aò◊ø|ã¿ÀíêÀ¢é∫º‡>ÔwµΩ¢Æ1d≠™„9:\ª ¡c÷ΩfJcAzπ è…^Çë|[·éÄ°‚†!C∏î2·-0Íèö$»@”ñPj£ãcO“S8\O”`8QÑÅ‰÷€qê"F¸	(¶x_ƒå
/›Ñ0EKñ¢môlÔÉP\vkÛpª"⁄∑´‹ƒÔ•P%Oœ≈uS∞ròpVFrˆ[VÆî^ü†•	Y+<˜w g“Ÿ‡Öï0.•-îœÜ˝çqcù¯s#çØ∏h∂b–Q_A*’E5w•íôe∂5*≥°¨Ÿ\¬å•Y¥œ5ÂÑõ91‹[ç‰KxÛ€IÖ∫?Z†$MN"¢—I‚"øÀ&@’Œ^„|”ø”‰d«„ØF°Qaçåè1ˇú-ø„J\ªRZ˘Íå†”0—ò	ﬁ\”v≠
ÑÆ™'’™€Èyﬂ|&i$Açæ‚πŸ_Y≠;œS˛Gn(πΩÂ»n◊åÓJz˚¨…ÌÖî∏,≤OFÒ•¿ª)äëtipıH? ∆qpM…!éØG“ı£ÙA-ùƒ5€vHÈPË^ÍF—·“…0π àœ7˘Õ_|ÛÁ‰Î_}Û_ˇ¸˜´o˛ÚÎ7‰õI/¸óØˇæ‡üp€ø¯ÊØæ˘k¯⁄ Ìünµwv⁄{[m_?Ωiﬁo_K)q	¥ÚW«Ú>≥Ù¢ú{ØZÜB–@ñi!zùi_£Ë†oΩeíîîV™>>–ØAãë%o¯Wªæˇ°y£#«(›ﬂ¯QOyW√«Ö_† W¿nû'‡ÖÃ$†™d?qr˛QÕ^è«Ωõê=uiM¬G—)»ñ˝SwxØπ„(Ö‚Ñ–
ORt*V’Í∏E9qòÒtG –ÀŒ^ümßJºÂåb4Ë^ΩÈMSäO¡2|ÄˆªW¸'ÿ™†eúó®‰åÎ˙G0lZ…ZbDgØÓ„≤éıúZl≤‡fVÉ≤¨5œiU¥¡ºs‡©T˚ÎÄæ–ø¸ù≥RäËêYè@VÁïûQﬂÇì	=·jbEÒ’#r¬å≥H™8È‰‘&…zi««A⁄‡k—èfpçπÍ$;}ÚÄÎe;‹⁄:¸∂Qæ´•„√ãæÏç~Ω‚—”Ü|¨‚@‰ø’x84˚’XKé<CßÇ\ë–ÆEıÌWˇÍ∑§ãÒ?‰#≤9Eàßw÷∑rÕ9ß´/À◊Gi¯˝ŒöT¬ÌÈ”{˘~Œ"/ª-∫í˙≈)[v==ˇåWà}ú§‹4Îd{sq8:ùπK7ø † ƒsvºw€VÔ‹˚9Ôﬂ~ıoI∂0Jí⁄I3ÿ√ÌÉNıΩ[pPl>"Õr∞ﬂŸ;ÍB≥;˚O∫‰cÚxˇp◊qJxyû≥˙rIztìƒß Wñ.Ω^"πå¸0é÷∂íx:ƒ˙©Ø—f<:EpòÚÏ.⁄UÙQÓ†! L§Ñ©/ÂÀÏ?tW"îØjÍƒ‚J¨≤\©@h3Èëı°…V™dsÒFã|èd√YÕ;°¸){øDÜ«˙#≠”Iëç†¨«Éû€ËÒ„6ﬂ_¨ÃíM_—ñÖ√(◊Ì≈∏óº’ﬁ7'†ãOa¸…≠ˇ˝)u=	Æ~Ö˛ºi”H„åó$«≥\FŒ¶óïŸ˝¢ß˙hmG≤-ƒÒ∏2óg∆º®¨–ƒeú˝fÌ·£ Ω˙ı0$áç√˝gw»6È6∫Ìü<;Ï]˝¢À¢xØîÁ.œ«sL8Ÿ§ªµﬁ,H∞3é ®#ªN≥8f¶dôM7VﬁOY]”»ä[[rùÍØyê}N®âs¶Á◊y*àOQ&Ì«Mˇ&•—;ﬁvíZÔ¡$µåIZ/ú§ıäìt˜F'©ı}NR„}ÿJ±óx®ké‰OE$EonvﬂÎjº{®!6ë®˛Ìò˛KÈ‹‹]Ω…ππ˛Œπ&N¿Õ·T]ÎÃ16aaà(>Â@‚=¿õ@ﬂºƒJìWŸÉãeˇ$hπBèÉ$£1C≈öΩÊíˇ“éq¢∏$"¸Ôy≥È˙rüô“E5<py}=Ωi∂°ΩjyI\NQ*.H,Áq>lS ˝É•ˇ®ÄrS+èóÁ±O1.ï˚∑B¶cÂ·6g›Ûı¡ô~¥¢®;Z‹4øfâôïu-æ⁄È›J4ﬁºà<o§óªß÷∑Y¥TÒ µX‰41£ÎˆË1ˇ,°ÇzHµM°°Ó$ßß®†‡Âòw:ªzÁ¶4H⁄OE25Ù—˜)áÕò≈18ÖørWDÅÊËq
‹*≤„+õé⁄Ù´ﬁÀÕaÙ\öÉ–áõ„‘Rã5i—x´◊å∆üÕi3e99I´)Ïì>FH∆∑9—sm÷≠Æ8®Á∞*eEçP¨D6·1P¿âë&f‘8-Ï*Ù·h”E9√◊„yı_WDcç≤É$C4÷◊c÷$:è ¡X£l/<’ª_¸XN¶È®y	iHcLa ó∫lÁé÷‘J®B+ZH—álú&àÀb”¬q¡E”Ã®â‰‹°J‚¸N-®‘ZØ ÿ…or‘.âj¡k«Qü.ﬁ{ÊæCû&bh®g≤¬+ Ê9¨rÙÀnÅ%ı˝Z˘˛E˙¸C]<…åé'‡_©_%…îfŸ#¨¡%˘›?˚;vÇ«¿:ÖØ»6¸Y◊Ê&…NÇ',^ÓNPä™#É(Üv´LùB4'yì·ÜΩx©J“≈ÆoX4eaUﬁàOs’«µOöKï–éú€Fy÷h§m°¶Cq5B$´l)æb%C„ﬁpyç∫æÛodÏ˘ô”QoRq äêô ÖΩ≠:ü)±¯?Zdª”›ÍÏtˆ6F…gõá{ùΩ'dª}¥ŸŸÈVÒÑÓ√Jë<+k∂@ÃR‰π˜W"<†…8£x∑˜SÄì`òß;∆†ˇk-:˘€yMôòËïÌ¢LÎöyF?óWÃË3ï%)iÕÌGSﬂø˝Í´ø+â%≥)G∫õ¥ã∫ùNeG≠»Uhøáp ¢Wfë¸”´7iÇ9>ΩÇ2†EÄÄ≈yÒ¢Àw‹'l©®=F"s<ôíî.b∂Ü∫ÜOítW≤ËtPh&ä√}¬Ç≥ „ÌaF4fc w”≠YÌeñ~—}v'‘µ7
–É≥“\
Œh¢ï∂kVã+®¨Í§<Ä['rceK«6	DæÅ3>ﬂ±ã‚ıãæãH^§—Á‹QgÎvP´¿R‘pÇI˘d∂p÷ÇZWrÅ¿ƒe|€ñÅ¡V+´≈"æÎîEäãOgtB#í—Ìsæ£Àz=X-ÈÛı%˚“^£ºçÆgÖˇ∞ÓSúG*πcX1øXD,FS(åóJu¯‘åxÄS —¨ºäï|≈øøb≠d-&›%ﬁ_[m⁄Ã≤Èœ√…$B∆<kÛ`Ó·F?√¬nÖÆù*ÎªÈ∏ÄÚ>àdˇ	‡J&ùI&^ﬁ O7uv:G/©À"é*I¬F@’ıBÉÄ—öÖ "Éhb%∆ƒ=U;@b-+⁄W’Ó*’ïÔ2[lÂÚÉ‚πÀz¸Yç4›1ºO–Tò¡JG[bü=∫7hÒ¨âôk.ê´_†$ëF=*˘íá
í8«¶O‘9]Ë#rô“‘ÉΩ(ö•ÑEñ©äqˆ™3$)Ç∂‹˙£Ê‚£÷‚”Ê\ü˘<†‹€Wo‚ËÙ∞“\_\j-∂ñZ´ÙêÅ•r∫r˘N1BxÒ9R˝TP0®-9ﬁØ4·…P$‰‘2¨∫e®h∏d[‰(ŒÇ(∂÷îZÿ˛ëÆ[%>Çı€'¡¥úÜÔl’ÊÊLä·ïÙ<¿h41‡˚OßQˆ√b%ÀA–üF4Ñ3ùFp ¸#]´
!⁄å†ä?	‚1BH}ks´›}w\ñÒRälG∆·d˜•Êbìr’µÔf°2|ˆU≠8∏≠3Ê5ƒÀóË&¡|cÑÃ	”k/‘k`„„ >8hìÕ8Nx§LÜ•,|K˚üƒ∑ùHY8·òÍêtΩ§…$‰»√ ⁄ªkÿH|=mGã‰πì¬ælÅl ◊êé·A‘Ôcpøôs2É~¡fò§>0ú∑I¶î=¥s‚ä≠@ìÅn⁄ZÜÛ|™≥rq2òµçÌ0EWø∆¿v>œ◊i•è"¯v6E|´¢Á·◊‘ø≥Á‰˛‰8ÈüWü1‹Ö?ŒbΩ0fﬂ–∑ÜædTZ8{‰èßßSjèÜë,-wC¿√óñ©¿<˚”>uæ0Èr≠=|¥øW‹z—¸|_$~îL&p¨>I“DÇ´ø%·Sá†¨_á‘Õ’E†6;. µJô]∂öÅcı‡=îAcÿhﬂp4£L~-r/-.≠!πWÆKÓ\¬˚ÍüëOØ~qÿy‹iﬁ ’oî∂;”QHÚ…txı˛Û„4˘9û¢qò]ã∂-Œ5ﬁÂRﬁk?{|}™¬o~∆?‚*+⁄*]6Ïï7∂∂qr:Â5%(ŒÆÑ›§∞÷añÒØZÜÈÅÚíIù£ŸlÇVSﬁ#ºN√·—Üewª rû« !ÃUDïg}`¯≈Ãkˆ˚á€V	ñM5ÎªPsp⁄<–H@c~°ÁwWÁ	r’.˙≠Éﬂﬁ§˜Z√ÕIR•ŸbπB≈AbÚäËj–9∞9S0ñÎJ Å‰ln&S«ë∞m◊Üq'8ã√Å€ZÑ'{†·(tQlV…j«C¨‰Ô¥±µÒ˙öáCﬂ?JÉl–“ıéu≈zÊ
£˜©ê^√µ˚ÌpØ„Ì£∞»bµ âÆ¬ê8∆)Œæìø∫ë∫‹–XJØÃÍ Â5sı◊pˆ5haÄÏÍˇIë[¬ó8âR•6@?Ô1+Êh≤TGπ ⁄Ë]8=j]Ï2G7s˝àø»⁄4§pÍ—âå¡Ë!rÇÎaÍBù≥J10ÇWEÀQ#O¯b&∆0›(o Æ∞ÎD˝êô†ø8ZYM–8 -$bæ=ZëÙ¢´7¥Ç>ßÈ’,î¡Ô
 /B™±ÆS˜\í&Ω^0Ghó ¯	˚Yı¬39^_å´lFQ+0N˝Ë7â•ßÈ¡wº{zûÙiB<(`8v÷)·7v€È

Ä·uñß˛˙7_ˇßØˇO
dg‡⁄’È˜ﬂ~˝+ºAB€}˝ﬂ·ÎØ)∏|E¨ªøÇ;†óu® ¡»µ%Zï‚¥G	Hg±g8ﬂ¸ão˛Ç|˝øCß~C†≥øÅ?ˇ˘◊øE‰æø"–Òˇ˛ıØø˛Õ7ˇú|ÛÁﬂ¸5˘˙Ôø˛èﬂ¸9<¯-˝√±Cﬂ¸Ω˙¿8≈Ü°˛KºÚıﬂ+ê~_•?Më4¢_¡ã˛ÚÎÄ˚°ø˙˙øaõˇ¸Ò_=¯Åˇ DÑÆˇ_â/#–’ˇÚÕü„ygúI3Ì1oaíe)m¯ÿE•*£y°õu˙kï‹Tµí"4g5ç®Ωiö%iÉ∆A[»0’Îã˙jöê‚Ï∞ÍÙ_á=ê◊4‚:Œ™ôi-é¢ºËâù·˚NilÁÚÒ‡ºÍƒÔä≥k&ÚW/‰Í“3Ø£j/òª˜¡Â,.íF£Åÿﬂœv⁄dmÉln∫	|fõ!Äovü>⁄G¯o∏ÈÉì©¿πi˜8	“˛ßQ¯
ñf9±¥§ÁyÌ˜y‹íèÂ◊‰ôf!÷ÙQ‡ÇÈyXØÌ?Î÷hT>¶0J˙Ï·ˆ∑˙d]¶Å`˙Gßª/Ú>2X¨a}iû‹ôS€ÄÄf-&£≠>UØhm√Ü_ZRF∞˜z—ü≤Gˇ8ˇÆ=à…ß`Iµœ®?„È/úÜ¸ \u•u∏oñºr˝eôÛﬁnkˆXﬁÀæFqî±∞ô∫⁄6	a_ÙÉN|>3,"äíûØïOÚ^Û+˘ïˆdùßáT•m‰M*}/É´ˆrv∑˙rvÂö/‘™ˆrv∑˙rv•‚ÀÂ€ˇtd—fØ\áÕø>¢9˙"Ÿ&ñ»d˝˙'œ6ª≤πµ’Ÿ∆*ﬂÛ∏Iyl>¬hT÷º£ÂŒo”n/(ÌÆ£=Ÿ«º=Ÿ‡‰Ñì]€zò$I^ØÁo˝1°€6Y‘¡˛ç<ı÷úúõ⁄“pÊº˚ì”
oSˆ1ﬂl/ìoÎÇtÏ' bu;GÌ.ã(œX@9KˆƒR$õß_zprM*Ì•LêºúSóKìL÷√pú§Ë@]…0e7¢ó9€ »î2∆Êû#üz.ÏéÚêà˙§óûè'…úÖ˝d¯ÏYgª>7/o»(,∞s„`rYw∑ÉicuÂÜ £AøJúïoà?Ú_Â7Ù»V¶kC˝"Ó∏dº∏«dÕSNònpNŒüÇ2£Bïl?ÊKΩü¡Ë\4etçp^{HÏÛ*cOÊU∆7ÿU ñ.i'µ‰[€¥&ïæu][<n¥V–#’4≤^™ÊP—F$≈å÷
ç~œˇh{eÛÒÚùò„„O8®R`≈•æå~Api$4≠áπ¿eÿUÚÂ«’YE⁄A3Ì)Xgú¬™z9M„˙á«¡¶?7°\ŒΩúw>÷çæÑßj=ÏMÕ}À/Í∑—XnÿÃoñ t.oU√Eß·IÇ¥ Ñ&…Y+bYœµEﬁñÕpò|2◊DÅ∏¢§ûË&Ó°iMªˇ(H∑ê≥-Î÷¨´∞¶T6”Mò∂?ƒñ\uõ(3˚ŸòÕL»˜7<g´Ñéf„Û•œAgˇ|˛KOè¯Ëˇ-¨ØŒΩ∞T»É(N(Hâ¥:(µ(ô0˜-£ﬂR∫˝⁄Ü‚]-bÒÓí5hÍÛké°+ò¢Ω'î0LÕBõ·GdxıÜ·≤(i±˛ç°ç¶Ã¸j’
„¿39˜Tï;∆L.ÓÅÀ8¸H%sïÒ-√û=$´ rECfæEíÈ°kô¡”–ıç+¢QVØF áü>kì';˚è6w⁄Æ*[∂°OûZÛ+ìÂæ2+˘˙"3=ïˆÀ‘l≥Ñón∏)…ÇhYï˚(olÅ6®ºé¢AÇÈk\ºè”´7∞Ray÷ÏÂ59Qª?I√Qˇ¡≈8H≥qúì˙‰’)<€tL≥’aŒFZíˇtM‡mèÛ÷gÍﬂì48√¯~WÔNKzwJ·ﬁ™ÙÔâ£≈ƒá˝A”
’E.´A…^∆@e›&g9M„Æ˘O0mπøgM?¬N(OÙ+´ „‡üœóZ´8∞·q£iŒ”`àÿÌ}¨õ º∞ŒKW(‹I53OT¡!+á©UÃzﬁj1÷Qmÿv≥–Cô x∞b‡”«+ÔT*Ddï¸Â3˚Œx…ÁÀK‚Ånœ/Ø„ˇ/-,œQ>_¡n»ajòTÕ¶ñ{JˇƒtaÉıY“ÖT‹ ∞˙•Éó∫vü7[K?‚Œ'+¯W∫§ÙG:x∂®G	VîqòàÉ.g†Ã·M	…º≤)ëœ·äÜ©\!∆`÷â[π;ﬂlÆŒ∑ZÔxÊ§·†ÚÃ1o|˘‘)ië≥Õ^G⁄2vQ<K£0æ¡)î€êñ;˘&`•ÚJæ[iWóÊ[K+Û≠Ê;ûE›ƒ4Î&lñÃ$'“ÚÃ3â6fî≠eœnl[b'∂ñÙtñú£øé⁄\õoÆØŒ7[w˘îﬁLÍÜQ˘`÷ΩY6£Ç^≥oŒ]ô›ùañ-ÿ≠dà¶'zß S\4ÁÊ ±¿ZKùKq¿¨<DáiEpu‚≥pßyv•∞.3c`V€™*´xÉxJ¬,(Y)élÅaq‘≥&†÷ë‡4 ≤`4a®Ô°Q=ıû2Ÿ‹<¡4ä7i@3ÃåF–û¡&i˙1f¯á·Ñ(ÿSztŒ ™≥©é≈—]"¨KXa~¯ÊhÑ‘ƒf◊ºﬂ¿ô–◊ßgπÛ≥‹“&CÎO©H-í∆Óx+¨¢—ƒÓ°≈ÕÄÑá¬z°·«STØT‰l—à9-
ÜIoÌ°kcVó÷ÂÆé∆qxı§Iƒ„Y3ò<2c}Èëb6Ø8B]^Ûl¨vª¢tÆeDöL∆$lÓ5.ÙÎìq,1F~bˆfçÄ˛0ƒ…‡Af˛G52q!ÛoÈÉH˙‡Bz
,m˝>®¢¿|ÅÒ<•⁄bª"ˆEà÷ Ö—=®-ìe€M=Ö=å8=˘◊ÅØ¡öyP˚£ìÊ…Í…]≥;†ÚßõØ#ÉÛìzÅ^ª∏X–Æ˙‡‚nA÷VÓ¨¨€O∆†≤w0ƒ/
n∞Ò3Á ﬁ∑^%I<â∆VC=”ÜÆ⁄∆oÒ…M’[Iú§§ˆGÕfsΩuG3hÀª)ÎÇõ(_ıﬂqg∫ZjÕµÒkÁ}ÇÇxœíÁûûË—……âÛÜq–«Ìåm¥úm8B’òÖÅm .≈¥ııì‡§Wõ')Ô5à÷É6Õaµu±ò©WÆ∆[xpŒ<…ˇ{q	tNŸÇi≠:†ÛÕÕ_GìÙ|ûD¿|_{°•ÓoÅlÌ∏Nò}Ô%⁄o^–F|`ÙHÉ>HYjM|Nü'?‚ﬁI&Tæ0\÷û–W
Îiiı∏øÓ#«9[·˙â∞‹’sGË≥çsÊ»îW’O
£˛E5OﬁU+˝ÌÄoF$≥ z_Úˇöf3∑˚à§tMŒØ-øΩx·	I˜à2˙à¥GgQöåXpMì˙»˙§ywŒË`ô§Q±VØF¬’%CuB?ô)ÈZ«:›}“—™©uNè_-fJ≠ÛÆµ±™yô5∏:úK—qÍõ∂∏hÕÏYTBXÿw;ò©ÓÃ€Ö˙]òG¥O¬ﬁ¿zÌ
µh¶káˇ„\·√≈ö–˚Gﬂ'AñD1a 7A‹‹œÊßnñ˛%Ù›˘C†ÓA2Õ2ö›ûë˙Q˜¿‰5◊¢∞j_ˆíxiDùí|∫¯≤à∑ØﬁÙ·$#GitıÊFñ±z¯˘©ºæZB„ÕNﬁÔÃ:·ñG*„“î∆++o—ú«Qn'Øl2ãHÑE±aµëÉÌ«d7e”0V6æŸ3oñ%Î·pòAÜ±·ÛÄ°=Üa¿Öh4ûNåG1ºÚAm/ò¢µ® ƒ¢’L…ŸYÌá›ZV„«ô≠D«∫Í¨´’F‚Å+Œ ^íhÎf$}y—˜2sO%pZåôÙ◊û¿—C<3®E<VôG-ZΩN„:£â9≠¨Ï¸˚>πñ,keüï°ÙêWOQ^jU==æ1¿Âò9ˇã>Ë(ﬁd∆8
zxêMó∫¢œî„±òÁº√·ì†úÛ…’õ0haÎ1˝2q8QË¨ßú(”`d»å"CcòipögË‚¬?hÿ˛ÅÅ,Û\nyﬂa…˜ƒ˝Í˙‹ãã˘3sè7ÛI~„%K!)åíU∆u˚`Ùb…SÊP˚„R—≤ñ{¬n+K¨	5£V·=îàyŒé‰3v t—:Î¶%¿≥_ “Î	‡X—GàFæ.CßÈDkeöDtÅÛk¡GÃ¢eW!©¡¡ÈK/5Ó£˜J…åR≈15ç7Ô›≈K∑§”Ù u˘%¶/Ë.`Ù∏>!5”í@£∆ËEÑ îjî
Q≠f4Í˙º%ÀË,”å6&ø|‘Ÿú_t®ˆqkaÂGt0çÊBÎG5/≈+9◊Œ¯“Ú∂A,Sê{ﬂ[´nÔ{±g—c‡jÆ—pëöùß˝©%ŒÌµ?£ôrÌü¥èx]ó¶ÀÂ‹µ3}ézÁèh∞z˝ÇÊWd£<”Ç¶&¸ô»∞∏‘RÍr¬–6ÈüZ*ùlõ˛ˆ¸≈C6µ<ÛL˚1c,µhS Ç∫ùGö,iëa"ﬂ[˜4 ´Íà¸$D&bxÏou⁄‰<Yv9∑ßÔËØIÂÕ¢ñA1Oûø–ÏË˘Ã^oa‰—s´⁄hêg◊p¬Çò§\ƒ?rÇD'Ëœõ6äÔÒÓb>qyJG~ÿèÕ‰Bkü£¿øßÅgÜ§¿€±&ÖÚÉ>ÛzÉ4ZKÛ^ xnUo4∞xTFËÆ¸÷hyt¡qË∆ß¿˚4Õz?S6-[áù£Œ?y÷6≈Âºÿo*‡`·Œ|l√ÒägáO0SÕ∏SºB±ºËï+Ö/"ºhì6˘ì¶Ë©>§∫täÌ.≠<ƒ•U`•øOWQA Kït;/ªÇñ5CU¡ø◊m‹úu¶î¢¸∫]5¢í’G®)ò°aTŸ„√,N√À2ãçù[-\V>˙”'ªIázFt6H^=Ü#â2.ˇ¢•S∑±öwL˜ΩøÉi¸˛”p∑‹B~ä‹ûÒdı™‡»‚˝¿Y{ˆv˙ßˆÓZMøóïÕ°∂„ê?£^*Œ‚ñ•·	h≠ı°#ÒˆûÑıI‹ï%§%íÃùdRÿ'!öÍÊÏ=ÏV÷5<61db·$MÜ4QºNÍîñå◊Få—F†5c`¶:˝ÖIÚóÔ,_Ã)O£!thnn!Õ ôTMÔ¢”!ì:˘”cœ√ÖÓgåˆÙ9˝ı;…+˘˙h‘ãß∞sÍl“Ù_©ñoÒ!ıMG†Õ„|M”ôöæÁÍ2£+=»’5†ÁÇN“)Vz)'*;rµñú˜âÆV'ËZÁÿÕósoìe©ÊW≤îÀZ%¨‘ïÎJ~õQs„1i¨T‚Ãg»H]Rœ)ºLÕo+0∫»Ω*∏T'◊ó∫ı
c„ç ˘57n«rï‹‹ SlÄÒòM‚iÊ `3"√úÜ!ù-˛ò˛îW¿Ê´Ó Ö±ä£Ë∑M¨U7⁄√vW7?(¥ø)¨ÓCPˇ°°AH>"è#¸_•hˆ8Hù∫*gÈu™Ë,ÔÖ¡∆îM¯Ïx„›W®FŸ\l¶Rzü”Z!˚aŸ4X`Ê≈'M©pì@ˆ”µ-F¡ît∂π∞H_'gœ1c–Uå√å ◊≤ÒõìΩv‡„±«)≥ØñßW:≥asßêhC'>4◊õfr/ÒØV-⁄Ä$ó¿{çueÂ¡jì£`’&I}‚›N÷Îõö&…≥JP=]iØçÅ?é»NÒìüv∂ûÌlv€§—p%¶‚ÁBì„DP›©'ñNÀãÖ€df,˛mGöÚ¥”=⁄?D5ìlÌÔÏ¥è∞4ﬁm∑ÌÈ°Æf¶–≤kÖﬁcÈê[πeZJg,Áâíõ/Æö@¸'µzkÀ÷)K4*ı∏πÎ(.ÌWˇˆ!òû≤$ô†≥rpÙòüÇï”çYπ€,ÏÇﬁÃè8–„å-»Õº§~°IË"°ÜpâAí b5úhhÒHﬂ—\˝)ÿ…•ªQ2=Û@óï1ãP7˘˝-EM.⁄YŸŒ>ºz√ÌJQf‡öπÕåµoö⁄=rìSÓ9Ä™fπ7∫˙Ë3|i˛~¶00ÇUı'4Rá)>Sà˜i:ü+™ˆÄpM]iQ0öP›îëÖÆ∑¿4IC◊ªä¬‡a©]£∫8∑áf{ÿ,ªöÚºDXí•{zNú¶’(w¡èRñ»:€∑ôõn‘[≥ÍÿHÆyQpn}œ!\ÙÂÂuÆ}Ëä[÷âÉ9£2¨Ë"+Ro ÕÚW´i;Ç⁄∆≠ø›S6tV‡Í¶íÛÌ}∂À[z8~Q…_âﬂŸ∞£+«≥\xO™ oÈ ™ﬁ`%`∂ä™œ◊Ñ∫0gA¡Ëj‡π9é≤¬ÏÜP.è&6qr∏qø1û∆˛Ìv_Vò¯ˆ´ˇk≤∑øb“ﬁ„˝√›65À“í≥õ”I‚!!˝ïøg£›ı+ŸÕF«ÎPÓwø¸I¥Îíi∆r∫ƒmº?Xô-¶∑ºÿN>üØÔÉ◊)NúΩ^}jÆ\_Ω°&
~JÖõ˘ÿUZ®⁄”e7û∫∑ÿõ…?Doô6\ù◊, Ê/≠ºuxık»…Ovg≤≥ÉÒi¡J“@„Îü≥Y¯"äìa#9/Oji∂¯≈∞hcO®Á≤-+,˛òPiçz%∫”·0HœΩ∞ÜmPÛ[≥‡=&AT‡îr≈Óì˛∆÷û£L÷eÂhxÈR¥(o¯Ë≠¿ÅBcôûéã˘◊\3Û$Í˚≥ÁËqíΩÃïâæ˝◊˛jÊ™¯kQ9åßv;ü"_<êS∞E;(Ù‹0g¥*çkáòvﬁY1óÊgC:œW5ﬂπD/€˘BÒ7ËÀEÙaa„ÁB6NG*¿ˇÓóˇkÌí˛™EΩôü¢ÌÏÆ:_Pã≥íêÔpM@‚?¬ÊFL›ƒô¨4Zuá
Qpf˛N%N0f9ı¬Îÿ¡ìıß`UîeÜüJ6º§ˆñvΩ?ç’ﬁ#„kÙ£¨á&a#*XØfF	tWa`K^>@g»ßS∆0ÍÕìQØS¬h„à1z˚ÂC¯_æÃÓ/∆ëˇ˝Ó≈à3ç}áäG(s¥UÊ]≥(¡8>§8-/qpç^Á4√±¸ıª\Ö™Dô*ÔÛÍIaÓí ßxBNÍGöŒX,∞†(ó	 CΩπ∏ÉÎ÷3˜œπ"è≥¶vá#W’!≈Ñ7*p-3›ü⁄í†q2˛«≈t∏W©:SÍ_µ1è‚SõÌªıÔ~˘Ô´⁄]÷¿Ω⁄Aê@BX≠$£Ó¥|+Tsù•<ò§nò◊ÿ«&≥}W<¿Tˆ”ö±„Çh˜.Ú·≤–O˘uÉá…ú%Qﬂ˛DÃáÉpZÙÕB¨±Ù!!gQ•ßõ·,†∆≥A ´'4ó8ÇwÆ8m`“≠iäßgYò¬¬ÓÃuBx#ù"⁄cú!kÁFéF.Új{,ZÔÈ4ä—·‹¶µy"‰áar9o=vıZ!NΩÉQ8E¿#8˙Fïû˝IºÜ©˘àt£”Q ™(êÓ˛ﬁ˛aª‚€{Xñ—Ö?"OŒaãÇ4¨Ùh˜<õ\˝zH°,∂;{õO™Ωs[wÇW øGa\È·ˆÎI4¢J∆È’õùáë3å9âÆﬁx€x¡ È-<˙npÜˆÏ ;ı4,z§ΩÖÎV±Ã…ùM£Íµˆ·a˚Ÿ!ÖùmÚÈ’vIé„Ë4ò$0∂Öö	ƒC}ÿ˘ßƒ)w˙–òΩîÏ∑Ï”~“ï˘I°icØûø–ùØkÿ_\$îv®]—ÕmuOC”ÇvuÏ0±óX˚Œü—B"Ÿ√¨ÑpôÚDvÒíı6s–Ô´o`¡Ÿsy˜:'ÿ<›∞0LY£'Ü6Oã˜bˆ~/àc8=”ËÙ≠è0Ω»Ü[®@2{∞dËOØíÙO∆r°hTú3BÁTíÓ‡2Œ
ËlÑ¯—eoƒµçÉr íÚ&Î€ÉY*" üÅé<¸ÀÁõœéˆt†0ç/»a8ºz”èÄ Å«'‚
ÛÇ‘·˘·Ö±7úQpó§AÑJ.%|¯≤œ€dY¯9‹Zø=Onœ]*˜Ï†ØÀî˘)RAîq‰KSË≈Yî!ã¿≈πH6'aåÉ⁄Ωz”®èæ¶R†r¶‡?£}ä«èIk˛âéˇCÎnù;∏Ùñ°ªÁXRë≈n:Åní«I†Ù!Å’ç:ˆ˙?a={xÜ£<’KCËksRÒD‰^ä’ƒˇgíû++(xzﬂ]˘"´èE"aÃÔ%µ≥wˆ∫Ì≠£Œ˛ö‹“‰ﬁﬁ;l?ÈtèØ~—&∑˛dÙ'£g£Pl'∫‚˙∑ß4Æí´7∏ºÆﬁa⁄‰Œp‹—nœ"	N"Z[Çd⁄O1bJ]i®Kf”ËV˛•©í2j-B¸ó°ˆ%Èa»&©ái:ß˜dáp9IÎ5Ù0∞ÒÅ6…jçbgÄâ¡—Ñè ˆ7#!∫9åcEÿÄπ‹EgY ª†XGå"g	⁄CayLq•cˆŒ-qÿ„EJfıYäxXEw'ñ+UÖOX√`SÁ∫b%â§!=ƒåŸ S^A–ƒ^ôÂCV$Nhá{A"	¯cZµW”f`ó®>◊à(xáÙî©®Y5].".rb¶¢”wVàSºôÙo∑1ŸaÉ‘Ç€Ø7»Œ”Ì∆ ™'»—8´“°JAL)Rı=™ƒUΩ¡Çx'≥≠ªhÜ◊úÏ"ÏÅÔx!®3¨∫xJ¶ÿR€SÆ©ïÖ`‰“¨[}Eîanπ◊«ªX4#
´ªå„$öòAQé’·ä]˝Nß_ù|;ˆ¢ ∂fB´±°π‰jll#º§û
©^Q≈Æ©‚’≠«vXh’µ§áÁÃ¸øzÉ¡ˇDıtbΩ°î™0p.k#’™Õ5±pËÛÈπç®>ûaXµMÑ\Yå∞‘_F¨+∑^ÿ∆¿QÙﬁÒ"˜O= ∑ÃkˆSéu ÕY⁄KÀÊhYUﬂ£ ,1<¡ÂQæ‹iD‹}»ú©™øMñ)Û'ﬁÂ¯NüaSıJ8û[3›ÉñÈ◊È÷∑£ä1éÆˆêExm\^@k∞é¯p∫|∑¢¥W ÏÆÄÅ9¢Ù‹!K•)∑ö3œ’¨Dn€–ı:M3‚Â†Y©%gÕØ"îBÂî‰¿¥ñÄÁ¶Ú◊/.Ø∫∫>bçÑﬁRÍTEπY¸1Êﬁ–_∞’><Í<ÓlmRÌa<y˝‰z∑›Ì‚5VDÙÊﬁJ~º®xpmO„ }LOCjÒœzIJÌ:‘VBÀRf—ó»‹ök‘¸.1}@üèÉ›§èøq„ áÛ°m C£2‰=Ÿ÷ÈdIÎ“Ô˜x€ü®∑“Ê?—†ƒ{‡Íqz~0í@?¢Z)"oÜ Îÿœ•<ô3cˆ0DCΩ+∑∂Ú[{Hä·IòR{»“"?F•i∞p–ÅøXC ›q0á}:∏ôﬁ8åFX˘yû^£—á“BM£ŒaŸìì8–Ê¨Ω∫AÍZÎãhÔöÉ>h∑)]A∏Ïß¿Úsâ)¨wùæBR´å∂ˆó´2›ÄCU÷∏üùùrà˚$ı•Ä∏ÁﬂTæ-°Ui2a!_™í›£¸Ve>ØY+8_S:w_O\∞ÈR/rtˆã|’"FıÚÚJsuµ¶bQ€}∆áïQÔ°P⁄5EÏuóé{∑£k`÷Œõ5.¥5Êæì-[—d~≈æ±Ï{¡VûµjDÀk∂*,Êá5ŸËÁßπ– HgH#ôNÊ˘;…“¬*ªZÛƒ>¿Jı dHæà)®º
∞≥xåÿäa‹2ÕYÍKSˇêêNy}[ñ^P÷bI7û◊kÇíÎ]2∂/üP-ÈÎÅÈÔ“î]?ÜÅ"ö !‰
RñÜP$fÈ—™ ÄÔ∆ùxå=¬°˙˘˛£ùŒz∆vÈ!¥œºÉ∞∞dYkÓqÏoê€ñ^níhﬁfÊ˛shﬁ∆Cz∫–‰◊a¨”∏≥–‚ó&—œø€¨Üs$ú¬Zà˘-öËˆn4äÜ”!Y!ô˘ £”kÇvw¸2L¢å7ríÜ¨&6—ﬁÎ>kÔÏà)ÄH^ÕnŸö∆p–Llk_Ùò™»G¡1üVønÙÿ›∑?‡e≤”~4™Jûªy6±t–†≥ù¡=ç¬B˙¥}u&∫AÍl≤ñÛ)Ri¬^Î¢E?
‚‰tŒJé;+9∂yK4t6ìÍr!A÷I_>uÉ¥»ª“5˚°REæ€Eò/∆Q&àíU_$MsQ¿RúÒìÉNVFÜrä‹U‚Øí±ƒ˙Q/¿êÖå=n.=A˜jÜmS¢°'Î˙‰rVáv–kêù˚	ÑØ,lÑ£≥ÇUDÒ˝ÀÈuàm]ΩÅQk%¶ØKOÍ{Ó&◊ïVf¡A†¨—j/l}Á¢i"h†;1™∫¢÷-
m≈WˇôÚA\S„D“ˇì€Ã-Í$“‹G›â„4Jò	ÎÈÊ≥£6È'Çí´ﬂ†ÕÑ¶!]o‘…Ÿ\e^ŒkÆ(—-Ê˚u±ÈRZ•·∞•æàÓ©æó≠%!S2€“…dﬂFZîÙ1.
HCÇ—à©‘ß<dkœA†ÕΩΩ2˙∏#~HÓä≥⁄E®1ç≠„∑∫	¢˝ñﬁ–‡∆™RkÕﬁÄWoÆﬁ»ˆ‘™en™È∑
©œi;Z‰™z∂}‚ûj¿“`'»7·HMì√˜Ç3†¬y€
 "≈-§>¡˜0Ö^F'ﬁsÈı&^%5uß«–QÜZ©\–BoS@œ6˘3‡ÇR¯e AË◊`ƒÁ˚∑˛∫t˚a]<ÓB0€nß·ó·'zô9J^aúëå—*_bË√+åá|<ç„üÖAZüªl|x¡G¯oªà‚Naös„†ﬂ≈¨›zkû‹^¬ÿT‡Í6:9∂√	ÇZÁÛÀ⁄2ê°ª€—iÄFˆÑá5£\–‡€)KË.…-=áar‰=Ò+=ƒºøﬁı¸x	”ÖpôÎ¯Ø@»{à›œî“ÔŒ◊C /ÈxÁ…ªÌÙCå°ΩtÙñcB)˝ÂW≈≥vL[Ìsn9S˚j\Ωk]dëPO‚‰8à]vπKD‘—Rü«	Õ £˝ﬁakÄ„KY=tÔÌÀÙ4ˇÆçt¶w˛k∂÷◊¨ÿTâ«Òõµrq7#tÓd˙øZ∑á}g≠àoZ+pı≥0¸">gøôÎM∂ï“üwB™Wú`å˘”Ç„»!(*ç j™›Ñ4»JkO^’Õµ^Òªú‰º›˛â:∫˘’74µ+œåS¥OOx∫.‚¥¥∆Ú•¢«æ!¶Kèá≥çÅêÅ
Àﬁ1¨›®ÖÉ-»x∫^£µz«b…gú∏ÛDe¯äŒ‡zu˝µy(Y•ÆÒ‡≤-⁄ëK“ø†ãå∆Ã±ÅRô)¿p9•N%D?äI™P™ƒ3ÎÕJ/ÿê≈d¿XÂ|‰}aÓq>ze∏ ±ó_U(∞°ÿºâÛ2—#ßÑÓ%©û´ÑÓµ°aå4LR™«Å† ¶¶¥»Kü…,H*“ó§Ú='—àÜã7ËOÕÏ∏¸ÄSLÿ—á„È$¥wI∆ñ>LZåI4ı∫Ü¥Õ˜ÊqmØj?£*
48Ÿ∑RŸ ÓIBy¯Z2ÑhπúÔüàv˘„vW„ É´‚N¸]ï“óybwaû,içM@wé°µ¨3/∂€Ø“¥˚Y#wGÿı∑Áû/iq¯·®øÇΩfôTm∂ÀÕó˜>–©ïÜ√ B¶õwü˙za◊ÎÓëECƒˆmpÍ¸ˇ   ˇˇÏΩ[oYñ.¯ﬁøb[ùï"´$J§$€RZ2hâ∂Y%SjRrUµaÿ!2$E%…`Eê∂ï*˝0hüó∆Èj‡ g8Öh?0Ã£˛I˛Å9?aˆ⁄˜kDê¢ÏÃlG°“b\ˆuÌµ◊^óo±ﬂ`ê∏8o‹'ˇ‘6Àe≠FLÉD∏°‰Gµó48-ùæh¸∂]oA»“ÔéNöuzªﬁÍ4È+OéNWÎˇ¯èçˆí÷s,êRÖ2' ´îÆ—cQ%è?ÿAU≠Iñ róÖ˘òÍO}Óò&èøLè(˙+R∑µãJΩ3¨@hA<zÏ}T„ªjbO tD¢ôÚû^}8|G≈E˘nc¯OdG
†%ıÌë‘ñØKÔÌ¥§œ#£%£çàè¸-ü‘+düek«'ŒŸ`´1¶K†À√´á,pÙ) ∂˛¢ïo Â¶‘û1J≠È—p_g?IÇÉåVﬁcoàÊ6l‘ ﬁ©\¢Ù˜Ê*ü+g∂ÖqÕªk
c
G(;[îê@Í€=“|ú†˝&>xj√PQ÷§"π K%≤:XèóÎo^6ZÕˆÚw ˚Ω0‚âmávçèìkÅYìÏÍ˚p&Ñ“¥bFIåè”ëËÇ≈_Ò∞®Ôï>çe3»ÔTQ)>´D4Ûáev1=¸«LkÅãÖpŒ≥æ3^")ô	‘¥Œ}DPû`@ *,•ƒÀãÅÆ@(É5Kßv¸–yíVR6–˙ßı&ﬁQè4€ﬂ§ãkì≥fïKâ'$m¢¿ÁM—IÇF¨ÖjTf•‰÷+Ì¡*™æF;2]/å—Ïí0‚S≥s‡9ô‹|b™?¯ïNàïìL‚„1ﬁp'‰Iójﬂﬂ ∆m–ô‹€eÛ^÷ˆRA˛ÌF˝∞Ÿi,ÀèYDî°»3Pê!j¯äl¥ﬁ¥'ıˆAëBkÎ¿NK¨πk¢µè¿”•æé™[e_≠4øÑ]•˚ms’Kød•• Ú“çvã´V`q—Õõìo`“m¿Ë6»\K%‘ºE3{]t14sÀóY§—⁄ÆÄ_¿¯2mô^3à˙a¢‚¶`À=7[Ó1íÎeíwØyﬂ¶VJËÍΩ/DÔº_I˛NI^7™g–{Æt$=úÓ.MÇª$GH˚≤¬2∆ífhbyû»Sº"JÕ‰©®Ôà1D*£‡]ÿe.‡&ê~•‰ÖR≤√Á·ñø<ÆsBMB%EÃ:,∆¨ã◊Aâô<øOf.@¢∫SGøL>|Â”wH›äüäM’ó—≈Â>~¨(çƒˆ?roˇ#∂˝èt°ﬂgn)LD\Sñ·Hb>·)ÚÿC	k@◊OA“˝¨Ÿ⁄o¿xïÀÊ“ |-|å{.;≈˚ÁÍ—à]ÔùU£˝¢Ÿ¬¢2ö“ÇA˙)¥ÀØ=}™’¿n?N√ﬁ¨Ì€U€WVöŒÙ¬©8¶'"hKÒ˚‡{DTÊJ”ySûP?à;ÊÑXıiSJöe·È|«]ÊîAN 31›®p∂á†wí¡eﬁYoù´˚“n.á1Ï·#dº^òË›2+]u◊gıSÙÆZ1ªCEY¶⁄öìxÑˆ¬Ä)õùcöb»«ú“ﬁﬂóuØ1uÃ⁄@’fb.<Ò,”@T≠Æ†ç™BÍ¶Q±¶h%ŒkHë§{WR[69Û-b3ÛºßºQIπ≠KΩ©¿ä¨Ÿ-!£.Ìƒï.¿\¶ñØuà©;èÜaØn"opíòë≠0øâ∆uÖQ∂´?⁄?<:9m„Gnı8/Ô^Bò0i¶ˇM∆)’ASøS_Âzw)Q–ÒÌz¥+gJ!c{ÅiÜΩ6K·•˚öÚ”R∞ÇŒ_:S§#pæë≈ö’fËZ}Új˝µ,ŸÕ£=∂TŒ·pœîÍYë~qíwÈõkΩO”≤õ∂] –ju.&[üt'√ê.Ωç·0	/¢t\ÔpC ˚™5>Ï©)ùŒ(«©≠ê∆ÈáyÛ7>L MF¸2›çÍZµ∂¶àg`±”_>üÕ–J\·™˙WÌ(˝æŒ≠¬∑‘0ü	Æ`ˆùÊÃj?≥⁄»¬j/jˆìï∂ÿΩN»($π⁄'∞ú‡Ã7gu‚~D ¨ïüÆÔbÌsÌÑÈö<ê&Zá»ëVÙ~j˜<<·s¥ésNÃÜ\M“K≈a+Ïiˇ≠ÉÛ)øH«VºÃd≈CÃ+n∆†æc¬€™√ú±£ Ä=º˘áπŸö÷ÍÊÉ∫á$b¢8VÏ†*Øå“À™Òlév–ø√Ëm“v∞u≈áŒÿÔyÀ^L‹yç◊§∏y∆oñE)DaÖAOß+à{√N“∞Af∑dbï™˛Íî’sê2$ú˝.g%’WT0 óãg	•:¥≠ò~Û∫◊©øJÕŸ|}Ö´¨·ˇfµö~∞>ˇN&¶ß9ƒ{˙¢úò
πâóÜ1ƒ£(“vùﬂ1_ﬂÖTc¶8 â[ÊÀ3ªA©éCoÇlœ!ı˝EyE±Bü€fp∏≈o9ºmÈ∑∑qµÏèâÈq/V√G[aåtﬁ%ßS,o…©T]]ıâQx¶2%
‰C(oEºk; 8Ëú9›ëØ‘@ÕøVãπ⁄∫¬VÂZ∞D√·K{O⁄$ë~éπ®åÈÙ°’◊∑ÂFªbã(—2≥3N®ÉÖ∫{¬É_ÒâR˘S)ìˇ)˛ˇ⁄W¨Ukk®ﬁÖ›
ÜˆÅê∏fq◊8,$ù≠éÉ3¡_ÖF ⁄¥‚d@›ÓÍÕÂûÌÉ‹ßèÖ9	pup˘bq¿1WƒM∆°ﬂ‹÷ÓMEÛüÜ@‡7Œ\»°˝åÒÈhﬁ¡á≈•/@ô¬A]∫~˝0rò¥	tUY•«7ÒlÆøéoî˚Í"≠ òT@√o»PVtúƒ h[¡‰\z•
x3±®ÂKVS*Æºe•F1HuŸ8‹≥P>˝
£“Cpè hæ2bù◊ àxÔdƒ=âw|—OåùÌIo™ˆÖå¶–F–Ω,¡qd7M:gùyE¶RôYØÊQÈ·_%^∆¨¡Áú :µ‰%#4,$aãerPr1´ Z—”KLUAZ[g∫4 ÷≠∂^©Œç‚Ils]¡ h(‰zÅ´ç	sî!Vòi([$‡Ù"LãÛm¢@T‚-Bûâ’∞ Ö’∏X ´ÀÕ-‹ÖÍ&˛œv°5Ø $Ò*îX¸xyEm˝+ÖEÎﬂ≤îÌ¨Bf„!ò^Ñ¯¥äŒÆËû¿\Çç!%è“N»U›¯/ﬂ™ËA¿ã5L›9¯w Z^∫¨à∏EU˚ÇgjûØ∂g¯»däDÉJî .◊‰®réÈ£$JëJ„[∂^@nJ]Za˝ìg±7∑¿ƒ„{•÷ŸF"› è+† Ë Äçx¸≠€äÛ¥∫	%¡ò›∂§m(h˚÷Â¢°xñ¬La	¶€Í
∂•ëœ:X—û»M	ä4±Ω*2—-(›÷ËÆ Z£1Æ%ﬁmUNÛvm°R⁄∏Ìˆr	:$à@R;HÍ‹gÃΩB0 Ôf›*!YrÖ€»-ÑzTiL?pÈÀ∞èœ0©ãÈv!CB¬˛8‡!«V\¸´´4 ;ª≤_±¿¨•’%Í;”¢ﬂ~ß|ßŸí†–¨¢ﬂ R€
™j/Ø‡4Ì¢‚åXXG/3Lniùá\0 %à·øÇÄª·ÄÂ)ò*J¬c"‹Ø‡äd6ÄëQ˜P[72˚»déçic´å„√P5hîÙÈ<Y}⁄∆ƒvMΩÉñ˙Òﬂ Ì'˛Ö'üXªKx]ËYFÙ#Èµ^ó⁄	ÂàV.	∫⁄'ã#myÒQS⁄ZˇÖ‹X¡«„_Q¯õT√¬Ç/K¬SJ‡‹I=ä¢«îY:
~®>Æpæ£Òø_ﬂ˝ﬂ8ﬂ&-±ﬁﬁºΩÌzπˆwv]¡A˝h¯Ω∫»dèËM˚
π≥»õá¯ErV&Xë†úã{" ßº#ì51– §@p8]ñìÂT¢a∑?È¡aËAekπ,,º2‘èˇ¸ØËe%DØ¶T•w'ƒΩ,"Ÿ´HçK¸f∫ƒôkF]Àr›Û¥ñ”–M‹∑à¡òâÈËfEZµô_Ø–âja8∆cù_˛vë~Qó(ú¸Ã/˙~•
Ö{á∞kr™FÃ¯™·—àv–áx(“ñ›åœ˛Vﬂs2o—Yæ™™ÎôΩ@®¨ßãè	C°ç§êLóì≥"”û;ˆò¨‚·ê"ò©Óõí∆ÄS˜ØV©rPé+îá¯M9ìi ÷ví˘êlPÁ*ÌÌ>‹*£`ÿC¡®s9‹|ÍG1Sñ=XóÃ©k£\»Ñg¿¨ñû∑@G‚‰±gWÙÀﬂkîπÊæ∂mæıZ*µôVùtÚ)È„ÆŸnZ,≥-wÅv5Ω∑ã†–∑D˙¶M’>cUÑrúfÆ„z∞Ó©œËnx∂{åë©*I—Î«¿À *—ùHÖëQﬂ"‘HU‚àbUT÷‰π.9ÙÿoŸØ
`]r¿q•”Åaßzõo˜•>1&a	_πˇÍ5ªî]QfÅ◊ÈaàÕ]¢MÍü˛¿nãõˆ©∫ŒSÒ¡(+u·h¥L˙øJ∂/:ÁR{jO 5˘.5±Ãéw≤Û(ÙÏkêjÍ«˙7¡1—Êú¨8¶öLBU§m€3µ,S≤eÁ ˛yB¸I®´Kmõ≠MåâmT=M„.¥i2$∆`cTõtÛ7éÔ»≠B∏»‘âÎlM"[n—V°5Ü‡ı\PËZ%?Ê•R≠›n‘#ÊEòÀn>%±ˆÊèˇ∆Ó“ù∑@{· æLœ*Ÿb
è`ìXàÎfÛÍáÉºœzx { Ê9&’f9‘†#T¯ƒ§S§›µ˚«ˇÒ7‘ô$ÔBñmA.üa‘Á…˘9^1x-ëÒï.≤Ê9dYÌ‘UÚ+ë!í∂7l…ÛÊ∞Ÿ9Yêq#ßùgyyh§|ª^˚5zêÁ‡[<†‹M—Ø◊D¢a(Fj$Ùls<CÉH1«“É∞‰6tyms]…‡†Ccz;‰Ô$~oe±2œ›Gn^dÁæåzx)(9$$"8«W5‡ápA⁄›êNo'IøÙÕıYÄg.ëÿá”Ú€ÁgùË»ÊÿÖ˙ó‹Ø«{úa|À˜≤∏û.+ò'	>fä¡¯≥=3SòïòoCÊ8ﬂX7¶Í’ﬂl÷ün<xÈœ)6ø£eà±rÅ≥iMv™Û˙{Ã◊Ä‹Gó¯ˇN‹ O‚H›méπwYse L;‰œö0˝=…Ê°$ëiG^Q‹p“ôù7Îoj£o‚ˇ'gñØ»ˇ*X≤{Ì»«˛‚ËÚ4å§Óº3b\óˆöù#wÜôGkó5Îû+SUb£:ª?7 `º
z	Ú]ñ5º,∑◊≠é„ﬂlZwˆõx… \ ˚É)—pÛˇ@ıT¸"Z¸)‹ÍÛ(árR§#kIfe´':/≥≈ı[≤∂F´UXL*ô”≈¡2÷`ı~õ¢oTV¢·Œ„•%@ˆ◊ä¸EÙﬁ|Ôæ»pD†Ë!©{á¸Æ©YÃ £^Ì∏#Wïëë Ä8ï∏§z∫≥Î´U¡áÒ0Ñ\k˜!AœÜ<π8¸V"=·Nwí§q≤JŒU$]Å1Û∂kºEqè˘¯ı"ÃW«ÒjÇ¿&É’ìá€˜◊˜_#|Or.5˜¡÷∫L9 ˇí\Ø∂ÆtÕÃ&àƒe$@ó∞Ï∏Ú.ê©ΩØø"s1h’ËY¨Ù•Ú¥ÅûµèNè⁄r∞S7ÕC)ıˆÁI+¢˘_©Ö]«ı6⁄^où4Ì;†’Pˇ≥§•_iÜ]œÒ)‰®1æw@1‹%Ô'H.˛åáä®]+BUºì_IäSäHÂ≠6Ò`”¸Î≠˙·;PO›Jg˙_2ä^~%AN+˚A‘>I<>¨∑ZÕ÷≥L˙”Œ ˙	Œù£”ŒÍQÎŸa„UwπM9Ö\{Â]f‡;´Hév#µ6ˆ…Å≥N¥UùõODë6I∏U;9Ajÿy˙…œk•˚@ÙêÍ¨—ñ8—#∏zÇ”ë‘,(ï'£¬ [;·Ãˇk±≈9•¥Z5ÿ\˙8÷îs$∞äŸDˇ“ÒR◊eM,Ò“˝u˚à©|Ò@˝¬>s*#l›G„>[‚›9Jn>uo>ıå‘{pŸ*»É˚.âáá·˘ÿë¨÷ëü÷≈Ú…}cûI«ÿc6ΩÈ–OxÙ/Yú[W|ôå¸¨c&gWÑyG£›<:h†äÖb7≈©ÊÒ¶‹√ú÷Øøö9›ü£Ω◊ñÉë=È>’îK7˚b˙∫ñ0X∆Æ‚Î®)o≥êL•πÁúΩ¢)œù∏ÙÍÂÚ|ªuˆöŸ“ù”uΩ]XbÜr_M%@wÍÛ|:TË†Pì.7-B|†ﬁ∆∫±ìﬁ'_Ÿ§áLÍµ»’§gØ6ípNñuB–˚`πéísÒ9Êw,8aAÊ®~–h£ÊSÚñ…	Êö%î±rØõªƒEı¸LM)ÔÂœjS≤8˙ı+\AØâ”dÙÔH≈u}^Ì^GSÉu=ÙZ∆Ça4ÄM ¨úãtõYÈbg`mµƒ¥ª6KÜƒ5zø∫!W—ú{ïJ’{≠—≠ ÊbŒ∫p=`H⁄∏ØW∆zıÚKoZUcB´7Hæx¿åı~µ∂πÓ:˜◊≤±YZ/ÅK®·Oe,ã∆ïs√rnÿ@øÖ\Ó4èåæﬁC`/≠˛EÅ•E+ñÊ!ªÁ˘$√‘Ï1HZvfmM©“£y®1<9õÂ,B«3d-Ã-Á¬‰|Ÿ4√n9y: Z∆`vÚñ6Áw›wH÷x√‹Ä≥™ØáY˜]‹3ŸÊ™eàˆô¨7L€∑º•Ì‘÷´›ùÒ»Ê‰ŸÂÜ-HúA”Û˚ìÄ—uc!‚:\ùzÎ‰Ê#¯h‹|‹?m7·G˝ù¥Î/ÎÕCOœ.7úÎŸì}»‚ﬁíg¿
úÖ6≥{ùÎ	oØkÚ5â°Ò}Nü∫ø$~ÆªK‘so_˙›∏óâÛ]9¸Ær◊‹√`:f€µá‹‡3œÏÈkÖ
ó˙˘Üãó
gRœÄ —’GoÓëpz¡çã˚q¢Ö:Ì√ùR÷$ïWº≈IGò}Z0ñ¯g+{Z›zõQ>©πÀﬁ\˜ñm"ËÂ]í'ıì”ºå’&ê”tN<´’∑*˝lzÕk·ïó.]b◊‘ﬁµyÙﬁÖL’ﬂd^ıÏnX‰uÓœÙ ﬁ•ÈÂp‡0Œa€ˆ9ÃT_;}>2*U¬-Û|Ê–7‰úœ¯Â“9¿Â#‚ÉõOƒ◊R≥`¢Gı$âﬂ;t‡sv	ˇuËËÂSﬂ—gNÅ¬G˜\P§ûC_Eç¯√Aò˝qÆ\Ñ®®ó˜s’Vsqëﬂ€\7}’∑sDF4åE∆≠ü≥»¯¢ﬁ™?kºh¥NP£ı≤Ÿ>jµ»Ø˙ó≠P»ŸƒE˙˘WqÒ'-.™ì¥hqQ+{¡‚¢^ˆı&| .™‹ˇ´¿®\ø8Åq˚´ºh…ã∏·¬ÑE•∞üã§(öÃ≈Dr√ñ≈{9‚ˆ/L><h†√:˙á”˙!(ø∏xhb_Ã&nÚ¬·ˆ›…Ü€w'nq…p˚´`∏`¡P∞¸ØR°r˝\•BÁM„Æj˚ﬁ'∂oLﬁ˝0òåÛ p9Œ—‚‰n˙œíÇ$JJê,œ°Ç"ﬂúNN	!ﬂØ÷où˚ò.Ï∞@›¥†€ºn¸u;ˆ÷|€Áì ŸøíÒÜNz¬ıù‘ü6ÍßhˇË≈qΩ]?i>≈BPGNuúîÁëÄ‹^úèÉ\ó‹&º·Á˜≠,—mü Àﬁ|"y84º\rﬂŒèTœÓa“Éøˇ@"c›≥?ÜeÂ~®ì+¯3"≈RC?a"D√’˜´ØÓo¡–˘Êv|=#z4N¥©‡\~ÊSCëΩ¿ÂY$"Ëı©5¯.“ß⁄œÖ}˝$„†…Ç∞—RWhNƒè÷∆ó≥Ø ç$HùzP,™0¢€ZTa€*ãI`œèû‘≥
ƒœﬂûïAóè∆gqÔJ#Lº†0°≠^!ù+RF·©]#<VÄÊ=™{5¬cØπ‰Åá> À†ªk	[BÅÃIÜ9óÉ0ø$hÄSõ@S¯øØmßa~tb˛iY(À´êBK±où>*˛zU ]µÀnë[ƒ∂QÇy¥Õ+† tnv…¿kIJ/úm∆Äj¿2Óÿ.qÜÖæÍ˛∞Ü‡nÏÇ∂ø3Ë^Äpç'[ô∫ﬁäû.ï]aì¨wÖÈ{dâÖ)VDsLÖ÷{\…Â™·$´zΩy%by—ŒÜµ±wt‘í:N_,“¡úwLÖÖ_£gû	≥N=Ù UG(ç)&,ë´ïêW1˝ÑØÜiıaÜrB©Öà∏ÍË"êµh¶j6≤t ¸Ú®,‰ïG@ôõ[”_ÂëLÜnTæÛï~≠F†ﬂÇWyÕLøÜ›ıÆËWØÊÛ—ouÛ+˝~A˙-¶ñ◊Ã‰ª˝Y®w˚ÀÔˆ⁄ÖäÆ4∏Æ3⁄Ω¶y-Ä™•–Ω8BV ú÷¸∂≠‹B¥´úa‘ê◊"»’≤t®≠¯tÏ?»√Â=UMÀSﬂ9	‘ Ìaˇ®’9:l‹|DÌ£ﬂ;ùX+4m’í √îFc|dpx=g,1{çnZß C¡Íµ93˝DÊÇ∂˙ÌoYÊºx€ùiÀîêäM,≤‚Áüw–j≈Qu∂v€æìüµ›‹sb∂F[˝ªlsf”Ú˜áÅ›π„Ã`√:ŸªO¡ù«ªÎX⁄+«I9w?*∂©iZÀó}
ÓPÖ™€ €ª2˜≠ÏÌƒ±_jSÊîΩãe≠ÉL54®ö›ñSbêYòÌÙÄÿN€7ü“…‡ÊÅ'◊2DÑcwfà9Çãµ∏˝ZfpÒ±⁄Ñ˘› •eñYq≈·s¶æΩµ.Añ≈]üœÕ¥“#LF∆´><ë—ÈÖ1ê‹_É"‘à≠®9b+lw£Ÿ¬, “§˚=xàô&B¢	˚Œm˛'è.7ogm.≤%5['ÙÙ®çˇªﬂ@/éöT˙Ò„ˇân˝™ÏiÚÂÊåûsÏ/ﬂ^+IK*˝pxπ‘vw—∫†‘1“µÙl¥¢q–è∫sŸ™ÎìÓd≤Ù8à	"â
¢ÛËÊ~D…*ÿ3ø »¿◊`µè`yùªÅ9¥A$6â—πH‘aBuËæIÖëœ»Ç 2g∞∫†¨a√Ì¡°∞ÑLW†ÉÑè¶÷+[9gı9Å¥ä
∏pÈS0·pgçì\SGÅ£†õ“ã8f‘TbóF”∂hˇ(	'Ô¬T¶È©ñ+¬T\Z"]\"Ÿ§ñˆ’$¬¡®O°Âı€≥Ç¯c/ód/8ÁTÁñv<ùµ-`˘∏∆t2Íéê^&—˚’ºy'cTËLPDZ ËqŸÕòù‚ŸQıbRŒ›äIúÜÜ‹AnÈBπ•I‰Œ7Xª§¨And
‚ì,)£ﬁìÒI√ãüéú¡˚Êmv˝çÄ	æ∏˘xÿ<j”|•o˚„Ô–Éı/'eòπÀæú®qOGƒ˜≠À2 •x¯yB¸ìàd0XÛ	VWA‚>ï8Ç?âÉrM‹¡#kpf≥4róøÙi!RæÛsñ2Í4WYB2\√Ÿ;®q~v«ìê‰®JÉ(çD Iëh-Àè˝3äÇÕ{¿-<≠?3¡¬y3C˘B”¯Q◊0j:°¡a1ou?D!SU÷ÔÙå¥[s^™H‰gä\∆Gºãπ ò\>rAµÏxkë)…™¥" ˝¸â^åè…†7èÔ<À2‰ÃxFY~
‡¶p?w‡"·Í§qª_D2Ù%" ãπ}¯ÊÏH˘ﬁõoÆŒ['œo˛KßÅ:'XB∫˘¯“W†ÁÕFªﬁﬁn‰≤Pö9kp¶ûMÃ—˙1	qa“Ã`å9÷¬@ﬂˆè⁄íYÏ®ıÙ®˝Ç†æÅﬂ3¨}fsk¸aøqxÿhÌõŸ‘.œ∫y;ﬂI	õFZ6√twm©œßø ö+˚}ö}WG—œiòD˙’LØµ¢ÿÉ∑ãl3–`YrÖu»?∑Œs∞’™µïÍÉ≠ï≠≠ïı ¶3ø~¸˜ør¢8nﬂ¸◊t|t⁄Fëà∆kJèÒ¢»«I|ëÑiäŒÇ§»¡X»åÓ¯",qc¬Á9›Ø…‹≠Fxmfù©3í∫ŸWg»Ë&/Ôj/Ò{I;f:gÊˆÄ}NAµó{›∫TŸõ–”tf]#»Íñì !#¢ß—‹ñâ0±è/âQ8∞„‚Wêm.õ˛Í≠œFÁÜÂıâfÓÿd∏€(-¬lˆécê ôNhá¡ﬁñ∂¡î@(∫YiÉˇ&‡•˛ôπOëGùpıiF\Ú√≠v9„öuùe¨Å v·π∆ø˙9ÜÙIêÚò∑eH:<ÄË≤û˛∆9È’∞{ôƒ√(%∑ôŸÅ∞àù√ﬂ^K‹˙ 8>åªAú¯BEø|û¨>mª¢ù…Ò»…ÈûƒìqLRW_‹|äâÔM–Aú¶êh∫∑LgÃ≥Ï÷«RÏ‡#È¿î%3Ö«/#.Zí 	˝ÀW|fÅÚ‡®”¡¬#à[«Ì∆ÈÀFGŸ@!√+KÔÍ≈«»XØ∫ÅAÿã&Éå5≤a≠ë˚ŸR„3Jy·@„=Fv«OQ|~u£∞âÌ'›Ò$¡À`D≥#Å≈(2xvÒ!¥kÃÑ!VV8∆g¡ã¶œ88U≤f(ÅÄ$∏á!^K!Y;«Ωs˜.—ãRpËÌ^èzÁá4IÄ˚M"«Ägyiø*[∑Ÿ[i¸{üø¡¢˝˘{õz@d€R€.1Õ‰˙·wi%V≤ÆkøüDÅ+aƒpÔƒx-Gc@ Ó±≤áÒ™äﬂá÷·.ü=[L_ñZ9Ci”œ1Ö^Óøwƒπ;ECc¯3∞Ë∂˚ÏÊcÎÊ#S 7Z¯lv⁄ÓT*ïlE“#OπYJË¨>ç^ø∫˙7só˛◊ˇ¸ÎˇÜXø0<lHf∏,Œsˆœ}Ñ·;di√¸’¡ BP®íÈY˝D˙ÏöI⁄j;Z∫‘Ï4mˇdÓDm†k¢…pbÛTÏƒ]CF‡=®ÅäÏ&qøèW$o°±√˘"vM™ÛÒa÷i=≤cx™ËÍAê §æºlOV¢≈πŒ”Ÿ‹ç(`Ë‰„˜I‡_K≠êŸá^8	úûÔ y"\;ô⁄TYΩÑ±–| 3NO%™•HCú	ç
f…èe3±4w‹ëØnV¢{^:“Ã 4K6ıÿcQ÷¨	{ú>hÌÙ‰zqåÙ,DéP‘_Œ)úÀ··∂V¬osve¢QæÎ–rg GS∑MjªÓç'€Ìtì∫ùÊfg˙)¡ˆΩ®Í÷£-8C¢Áh’¯√Ò·QÛÑ
L'çvªﬁl9ÖØˆ¬•ñØ˘ÙÚn≥Î‡aÔtÆg<jˆ"⁄îÖ©ùéÒ—/ÇRzÀ7üﬁ˝	W=rﬂ
¢È©dkn$¬ÚômØ´éJ∂NB¬ûÕ≠û@7˘É	âŒ<Vûº)S‡tº‘Ó\ïµÎâÕt=1N∑D~˙:«ÖÊò°›~é5/Zœ,;"¬æŒÚÁòÂÌM≤å©ÛÃ∞>ó3¡Ef›Œ»QôBP—Ê«ÏgW\Œ+«\”\∏xpı,mT˙ÀLw∂¥ßR˙ÂÚ%æ”∆ÅK¯|M]·az3dÊ“
≠	‰´ú&PKOÅ&l˚Z†É4kÿŒØ€S=Mr:åìÅ∆ã‚HEi„¶8Ã–.
Ÿü-¸Y˙
>Æ‡∆ºFècôp:±§2Q§§Î$/L˜õÙIÛ¶ÖW
Û≈@‘ÓN>ßWÜö>å◊•\i®£^%·;¢«πF¯XøVêúätn)s3Õ
Gt!˜‚≥Næ_™°sëˆù"∫ÛßƒÜ–}∏nÌË-ÿÊΩ’˘†m≥B@oÁ√ ®øíûÆØ%>Ë¶0óçÊ<•ÉBÒã8£Kï∞ÆÏ8W˜±à?Õt%-6>uV∆åﬂãB»πe47]‡ËE!q
En[•Êcâ‹"lö*qv©êjÂóãHÈª$f`` ∫íäPÖUë?!R /	ec√k"â«~ïy˜¯sBÛVfêØ‘Mz^PÎŒp[Ûh∏Ã8°’q^÷k±õÈõXﬁRWfÔÏä¢{°Å…ÜôËüpQ¢øoœc
CIã9ƒ˜ [ûñ$úÛ!.NªïÖN	WÑJ1åD 0*4É4∂\gìΩô—ÎñÁ ÿ¯å£PÊ¶FØñÍÙN6˜˙,oÂ,4nª˛"Ô›^?Y®9pY‰P¨y¢BƒªZÃòs◊^4˙®Ÿπq.≤gÓX2˚=Æ	„ÕPJiÓ√æ_R–£F,¬y∆îòMéŒ∆·pÇ∑	qõÜ™ø>L—hú.ûò
Aß—+S¥…OÀGK£◊òi¨]©álq@z~Ù¬ã¢®±

!’5ÇS£W.®Ωf¶Pö	üm*Úó;|…ºä”fn`òˆZÓ{öÔ¯èÔ∏U∏◊;ºñÌn
Oæg≠8Ø»pÍ÷ØoüüˆÓ ˝öq}Jüm’¶ikQ.dπZ)π8⁄≥R!ıÉúÉ •º°›ñX´ó…–Ø ûG}lzvôc'qôﬁ…â ùÙµñˆq	´Ω(Ì¢Qü{¢Òm9±u*Æøw∏K“e(pb)çíw+h‘Ï}(gárΩÏGI9›ª∆•L≠ı£b…Üu¨M˙ã•Y8\!p√cGŒ∫É∏7Èªt˘éÔ≈i-Û\™4Ãƒu<‰+BıÀPã∆√V.∫ '~ﬁ‰ 88+4‰pÂü.ü™lﬁú‡
CO2Å™°ˇ,∆•oÓ¢´}üﬂæ≤íjŸÔ⁄« µÊñìë¿Ç¬≠ŒUvvrºB≠∞Î.öN¨Õ√Ò…&ù"Ã¶”x8˙,Â?c>±/ì	ÏQg$ﬂ3òW∞vcˇË≈ãzÎÄx'–:ì$Ù„∞1É’s€∂OZ§rä(úí3"v“\ïY7—ˇ˝ﬂ√q(∂ƒ(â‚◊%!ö$0‚∏@“hÿã∫∏DÃË¿Aè¯ªF
aÒ}7ácÚ]¯!¬≈ti∫≤ÆÇ~’ÏπbJú¢àœo~∂HRœÙQ!	ª+(…§J^µ¡^ÿöU’â›«,â†f…GI#M J‚¿–{Ü÷KÔddÑÑkG)pÀ(L$5cıÕõ’Ã©ÛìQ5äÒeÔ«ˇ˛/πË‰Ò5ûÀi^¸Çw7qÀoû|õÜ~k!¡;Ëy≥sr‘&¿ô°óX,«´¯œìpÓ‡Ö}<I‹7wØL«°·àhñâÎ˝Ï¡ä≥zPœ±{YÑ9Ø÷≤HF»Ÿ-µy':^≤„&ÛGî/[‰
¢∏}Ñ>:æèÀ`xÅ_*Ö‹·9Ωbao
„
))
ÜW9—Kƒ4"aúz\«Í+ßèE∫ﬂ◊:v[",Ø(ëmìÏ“	^ØK{_,L(ÈEQâ"5î≠—NSf‹éo‚U“@ù)ü”T”©ø|õ≠a“!Tbr+[Í˝y-·Ì[N∏ÄëÆ(˜„Fß≈Y#ú;Âı´çtUkÃuÎÃKkÍkuÊ>&ŸÆGd≈∑Œ^ƒQ
z◊9\Fd◊Ü	†ﬂøÖvı∫î≠!˚€Ã+ ‰ÑgÒÂÿA$gÖWŸ±⁄Œ )Øªò„æGr≈≥Gpú¬âÔ¨ÔZı≈∏Âà†≤vû·}˝Dy˜'‘;?Ë~ÜCÆ-&|˛√Ì#í›∫ûÑÅÔd{ÛÒÂ—·)Í«;ÅíÍ∏∞§J◊ rö‚7⁄-≤C≤yŸ ÎÑknó´jà;ééYè⁄¯0àœXX@â2àÜö	ÊÜ›%<‚øZBó!‡i±_éˆBzO‹]wY™¬†í+º"∞<xfèvPu‚†¿¥Åˇ◊ƒÑˇ8ãÒ˙‡?—‘ÌOæèk”(>É®∞Àæﬂá&à«Ó“⁄Xbwwı-ÈÔ766´[[Ñ∞˛>¨ÖœÒ.‰∞˘C˝fa–èﬂa~º´π>Ü°ØËÌÕ`„Ï!-˙˛ÊÉÕág∏h†≥NÙ~π∫>EcÃ∏aàvØœÉ~˙j˛#≠90XØ úz}˝ıt˛z›’úƒqç‹˚˛”x'€4eŸêÙñ≠üW‘⁄≤sr-˘¨Htq;KqLYv)Ì†MR¸z3,Ôª]W]–DRk∫{#pÌÓ!náÁa˙òuÑwıá[bócY≤	xa>A‘«∞VàÃà•b
ï £¡“
:è˙}h/+jEL<]]£òZ&a€ãGK∏ÈûÜíˆçØF!˙0C®∫§}Ó•øÑÜÑìà†Ä%_g~O∏∆ı∆ìÒ:ÅázÛ’S/~•zvCT_]≤˝∞zW’oµoÎïo<yX{zû ≠	ñiÜ8ÿÒ≠dHr ¡IΩ√W9‡n‰ ∂Ô˘ı€áçóx£WE/≠Œi„p÷ù› û∞[Bí9ÄudH UÃ˚¡è¡ Ææ_}ÖEd|pmı„À0pÊ@“ÛÊqï¬ÍŸlπ ”q1@€[”ûÔ“&às®£?r‹¯“Ã∞IT$K{ ì=Z_ŒˆùûM	AΩ}A,ŒÒˆm/†úìFÎ†ﬁ⁄o¯ qgÕÇ∑ùdˆàd““ËØ	L7´WEuı±è%mjtƒQ¿Ÿk:∫ÉÙDri•\ù’Âbf“àﬂØ†àY4‹îO}µ!t®øGªH+Â˛≠¢ÍÎÔ–⁄¬GıqÿCAä«üÄiÃ=,Ú\D›†ﬂø (Ùì˙ª\>¥IFË˝±ü4ZN¸Í(£5¥·6ÀF”ByÛ£˚S≠Bπ≈´Qnâ™\∞ffU⁄ãŒœqçºC´ºáı~05xºö¯s¸ù•õQªµ˜„?ˇ+Í÷Àt[Ó∆FÁ®Dö∫ájÂÃ,ia«ñ…Âüˇ™kyNJø°∏ûdÛ&uîâ◊k9≥=! ¶àF=B´ÖZ≈‚ç&˝=	¢X kJ∆DFÈ>ûCÃI^ Lnêû8êQ f€ÑÉ≤ß¨ú@ºoy’L‘à®VZ,\œÃåM–;ôÒ¢•8[´nÖ_óóqÙ1"˘»<∆?—ú·{Z“P,l*9´Ô»ﬂòIı—ËÎ€o}·Dx1≈Aó,3ËÉ@X"ZP0˘ùs:œÚôô-∑™+≥w&Ö Õ!H˝™SXì¨ê0Ú;™êDÁkµm/¨2\¶`{”˘2~:®\éSû‘†Œ¥†æSüÛßﬂDΩπÉÍ≠˙·;ú>€FÉ˛U:øÅ˙y£~@Yçws‚\\∏‘O„ÃZ1™ B°Î◊πå¬~è‰‚ö3˛Ÿı‹ø–÷™n(º@®v˝¯¯®}¢êµL¡‡Xsv≥¢c˛ÙA≥¯xuBP¯Ü‡Øu}ôÜÌpÑÖx\û@¬7+x¯¿hzûM∆Y¯ÿ+ËıÇ´¥<ú`÷uÒ5ÖÔÙ„·˛yâÚs'‹ﬁÂJ•≤<EA·ñ<çÜw◊ké,ü≥</·î∑(/	v.GÁqex÷!Èú∞TAò%@Î=FÎSñÂ	¨≤püxô⁄9ÉÇfpÁ9√H¸œ(Œ2&;‘+Ë2û¿ç⁄j/∫à∆A4úåCÂ÷l”°®Qõ√tr~•ê€ Ì¥n2∞h‹´>§UÕuÓæâjI—<™ﬂ^å»eÙV úÂö¯ú‰≥Ú*øDZ$∆Úhüâ\xp‘j›|ltP≥’9}˙¥	 ;¯(lA˘ãÁÉ`ÜßÇöxlDˇ ∫c¯>€©ËòX@ΩåFIå{÷ãB/≤ìÒÇä”€ƒÈ« ú ÀÛ9'ìr$$xBû{P¡üÍçTŸr˘#Ÿ>!≥¢jÄ—û+Øñ¶°¥[ä'î.M‹˜&¸3‹Ut†ïö•ú*‡œ¢›qámÿn‡Sh^äæ—ßAEˆŒ¿o†À°ﬁO¿'h:DmL¡∏0Ì∫º)<Vêﬂ5∞ÿ{‘BáGıÉfÎÍú‘OLI‘h6ÊU˜TŒú	Hª$˙lû¥v˝†…6#ÙÒñÓïÓÒˇÈ6Œâhõ1=÷∂§ÿ¬™ ¨˘¨U?˝:∏˘xÇ‹|ÏÃÄ¶ÊB∂…ƒçìà{ã˘2Yßi∂råYIn¯ï4∫ì,åbÍäbˆÇ±@,Y1#,kÉ=ÄÿÉ◊mÇ(j"Ω`àÃà{§s}góf√tÙXv‹…,ÿ™⁄DDZÕ≠≈9z“j~W_…RÈcæ7sû≠˝À∞˚˝~îtM¡™ä78¯è• 0ìß7W¥#!¥éÌ°	.Å`¡ßÅln$á$á%Éœn7ü∆af∫·ˇNÈôŒ›4/íáÁ¿π»x\%Ks|Ü∑Ÿw,éâï+x√Úc$ÕpåªÅÖ®≥o»Ïµ¨∞!|ƒ¡bâ¬'ä"ø¬ëâéK?v!!Ó=œ»dÂ©1oœn‰C$s¨Ibô√?2år‘ntÙ.B‚-Öv…¢ ä…m/û„àä,°&…c	≈vÉ§˜Ñ.Á]ß·õî¬7[]+•æ…k5ö ó©LAΩÔ´å?∏◊ï!>T™‹o7O¿GaπúÅ(eCÇì:
[¯	“Ø./˘£Ns«
d©xÌ∏´’-u0‡.¯sãñØŒ©4áô#R?l¥Ofè8ÅxmHÿ-eTÿù,‚(0¨9ºnk@ÿ6&Ï◊¸√rr“hÅå5€»à–410ÚmûÎo3,2ºééä‘#ËÉ"#Áî∞∫Ã!ÒE˛Á†Â ë∞$/ï(¸™®˛¸õk9F”b˛[∆!ö5mã£◊¸ó>OíÛ=§àÑÌgÉ ¯1“ÏËµ"»g∂‘ô∆T<Få∂§Ù◊r5- Ì˝˜,ß/E¬`ÈÂPëË¬MQùà~]8*íV^EßbÆ/‚$ sõgˆ≤0¬fòºπr)É7A±˛≥L0∑Ì~>ñ
0çÄÕCﬂ¢É0Ì&—»”bïõãyqhÄdh(∆_>|üG¯'…ÀÁ»J©üHKzr∏¶9XB≈ÊÅ„ï^DCaöâÅ{Û‰Z˘Â«Û|êâÁi´†r¯@.∏}%Õ|∞0’Üºxﬁ‘F´›x÷Ïú¥âµ°DÇ√0qù⁄π=˜ÚŸÆΩ)eÂ•µi.h(â¸0≤ê4m[K≥F¿◊ƒ)í¸Å-	W0Ê"—ŸÍ:˝=Çø
 “f95?\77CL∞±πÂÔç3Ä‰yÙô‘yÇé∆ ¿#G\ ÁD	]Ú:UÇí∞ä.ˆ*º<NbpèÕ˜Ú¨Ÿ\ïw9F¥ cAä€# er?%‡|S¸·£ppg“%Rú¢´ô.=Z«d—(ëàˆéÄõPA(≤Ï¿g˚Ú#äi’ﬂ˚|òbÜQX
}™à,‘é¢‰	ƒ/„(A=| √<Ö‡≈Ö  ì/T√5ÆXÅ!,DyêzπÖì9L Ø9d˛èƒÉúQÊPÊ5K˛Pâ(Pï„E4Ë˙Wÿ=pÕ,°ƒÌVUÓ.â%óÌÎ`^Àkí∆»o+ã˚Ωb“F¢°LÂpëyÆ«¿=7‘ﬁå(G∆–ŸØéèö≠ì˛ß”<i>uYB9Ö—>&Ò•Á4m≠ÛÔ…÷≈9˚ß◊ •x9®NŒ`5«møA‚Û5´®s∏2å£ÃŸQkô…W¸-£‚ˆHÜ"ÂÉ´E6∂öì∑:e«ÃÑÛ0Yõß*Yrìpe#†ôH™‘M°àµÍ∫√…®~Kwì§*D	U¯Õ`4?˛˚_Á„2≥xg}ïüÅ™ê˛’•p…Oê≠pçäÎ[z∂ËŸ Ÿò‹ö√ÌkU uÑˇ_ÓNÑ[˝.ËáìE©œ2^p:ÃVE'n•c¬›ËQx…Ã≠2'?œb0ˇ|~çª·ìg´ÑWÍoèN€9‚Ñ0Åœ∫ﬁ†ÏgÃ•ÁÀ˙˘≈6ÒìÑΩûé{8Ÿ≤Ì…ΩÕNú~œæö;ÀÑœˆÖ‚ÛÁwêOØœñOØúCé?DøŸ:hÓ◊Oßm8{vz|ÿÀ˙!.·£Ã)ô,¥–„ˆÕ«˝õèç÷…Ç
Œ¡geyÉŸ2¬Òy3nîOØœöOØLRrrw" èÛBıÈ≈£óÎ¬ójç+õôÑqºì}º⁄Je¸†€ü‡ïVZÊŒWÀôÏ‡!•œ‚∏G Âm§nœÎßùNÉDÏ›SZêUxs®ç≈üö•>©7°‘≤R/…){´BYSïB	<Vf^9·tE0£L_P3.oö˙’˚Ùëq/o»”´&`p[˘Òüˇ5ÛmËª∑≥Ÿ˙%µíˇñY	“«Åç!URµÖŸ¨„â%⁄SÏo˚kÒ$√±.≈u»K]≈«ÊØ_xl$˙µ‚&‰¯^> û,™/îKˆ{˜¡‹Ç#ò†Ä˘Ëˆ”ÎZe±î⁄9±Éê`3ËsßÛ¡8'5éﬂ@ã€Eïå∞?œÚNöñ≈ÓÊyÄä(=ñBTNÿÔd¬∏2:1©o€ùP¨.‰LÁ6ê+˝<N¬nÿÉZÔ≤ß~‹Å|ö]êgÛN#¸±†E¯ör_20ú{±1@Êèañt
WÜº‰œW„_m˛hQ*áMç‘™wûùp@X¿ﬁ ‘9 (H⁄∆"«ø™æÑ∫¡ë;^âñ‚sjB˚v/ÍÕñçJê5ì`#” P‘ÀDîaΩefÂbæXå ÁÂ◊qÃÔo•`ıe&/q\â=$´«ª∆5ΩÍ”ØSøê©gËäãôz7)sÚö“◊…ˇrìøΩ¿πW ¨2'~{˛yüQP—ﬂ1ÆÁ á¥µÉéÎ≠ƒ›4l}'ÕFÀq»S£~0‚≠∫(Ùî%;zash!QÈy:7ül‡$!Åã â‹6Öíâ<ıK ¶‰ uÄL¯êËÚOAÏ('rîÓk?S≤ôŸÙ˚ı√FÎ†›`2,m=9l>c©1≈ﬁ|‹~Ûëâ0ïö-∑d4W™_Ó{¶¶”ı?Êd¢%-µòØüÈ>Ãg∫πnCv]zµÈíñWP•Rë)ê^CŒôIqıDﬂ(øz]f—≥cèâﬂîºYp1pŸŸoéÉ )ØpeÆØú2∑â¢…FïÒlì#••≥‘Œ˘EØ«|ûz¶Ä’qºä©#âx1=y∏}}ˇ5¬˜
$Œ·´ø·3Ä|∂:.lP◊^Âúxü´È
0 ~˚ÊS:‹|Bò!oB Èÿ {]*9å=/ì—∏1lác8Óäint/Cj2:è˙ò,J!î¿Ú©èÈÓ÷hΩi7NÍÌÉÂ2s¯ŒW√)…Ô9c˘ßÌgç÷I~·ıó·0Jf,º˛Êe£’lÁóﬁ	îœå≈∑uÃ\JÒZ˘UxŒ!πÜ˙ !y”{Hvl¸[ÆçﬂRò‰;ERükäéæAn=‘∂|fs—ﬁp œ>•âˇ†êÄÎwñ"S√¬úÑ±ƒGÈ=SåuÛ∫ÏL‚·¸R<iâÊ§DÓ%m’f‰ıÀ‘ñ+‡ÜfS¸ kñ#†jE”.◊˜Ô˝œ˚øgÒø8y´,l≠;{ˆÿZ26_JæZ¸æé°Â¿≠ö∏ŒÑ≥;≠p%Èïßﬁ‹ª_l9J„§g=“˝·Œ£ò ”n˙P[éî>∏•—5s5jf[c‡r◊„èˇ„oˇﬂˇÛ/?ø˘≈ııÖi=_ô„§Óπî;7ˇÑàPsÁK¬S®/	*ò-`I–åÁÆSgN6_•P˜ òa√ÌÈÁ?vÊ{˝y?˛ÀˇıãX{Ÿhk∫»7#⁄⁄g⁄iºÒarØiﬂ|Å˛Ê„ùØ-ﬁm√QFSY_Ïh≤¿=«bÔ:yq˘;è3˛c]Ø„¶f@üñK∫›Z=<Ôì√ÛaîÏÅëÎCdÆ#≥h◊…’⁄èFg1>ê»/üW’,◊Oö'ı'ÕCbÃ›?jù4[ß®tmünùq^∫Õ€Âh Q¡Ö›Kè´*=§«g¯hé_™»)t¯^◊Gr>'XMº÷Ö&.‰¯XªB:èÌ◊!€sô2â; ŸﬂƒÅ◊!Ù‘£Ñq:Íù^(™ù—~8€!qFv|°¯NöΩ‡™ûÇ]∏5‹ö9ÙDF¥≥µ\(z
6]	ÖçÁ˜îÊ+`•Ö:ÔEbãru¿^ﬁò^H7¢€éœºXn~GùL7›˛d
!^$7°.`⁄ı<Gœ:j\1 Ø¨áVπªë}ÅkñÓæ]k√Îüß‡ÿÅ”(˙>ü§ÄPuûÑŒÄ(ò”n÷À˘s√(e∏b$¡uºÙTdÖ!≈6÷g±¿‰8E¬íÇ1œtE,7ÈÚ´î’cöã9Xf6€øÉÉ¿[ƒ]Æ˜Á>%ehJ’?ÔëÒãòú∏¯¬n)cÕÓË
v”¯ÍÅı’mFÿ∆$ÃÒ∞ÕÏºX˘XHe«ŒKƒßÏ¡YâÒ2m2—bJ`ø8J`6B†3X˝∫Ô v5é..«sDØ„ô/Ωûïóä˘…ììÚ\¡
∏qÛg üGn>ë0òàœ¬ÎqiÆ‹
®ú0úN¢(N‡L^j3"Hê›ÿùùÆ@4ÄΩvã$%Ûœ˙qw/â+˘ÕG1g;ÛpÛ[°7¿	aƒö¬œ≤”"‡ä,VgûÆóH≠ä'I⁄1_é”Èüx÷Œ€≤ÿüÙ§Ñ…0∫˘è$OàÄc¸ﬂb⁄o≥–ÉÖ	˜¯À_–2I∑¢^<BﬁÄpòÑQ:NèÂÌ›<”#"‰«h4ñºEÖ« cm»πsF«?t«¬œ˝˛„ˇƒë@pÃ7(Y.ƒÏûúÄ‚Ò8 ‹Ÿ	ﬁvÈ¡˝[tøGOàèóı€å,ë6«îÌå≤†ó≤…Ô7Ìy®.–9Crrü»™$Ã∞ÿfñªŒÁ⁄™≤1:óˆ(ÏØ`Dbêio|ËBú`Ü‡ö#‘ÂÄD˙a!At‚®ê@Ñ.Xm
˜£eE‡Î<òŸ≥pgs1ÙêåƒÚÙ‹?€ 5Y«sñ@÷O:ãﬁ©Àïú’	›äÿ3„ÙfÙÈ;`fâöI—RoI‡jéa¬TceF 9T\E¢Á~6èÿoÍPº¢Î≠÷i„uNõ/õ‡mÜ∞ïÆE¶“r/πßì~ˇèaêî Nãáv«	⁄h∞1≥·rZL— ¶x:!Q7Ëw'˝õO)8ovi¢!íf≤Uk≤ºÉk?$∆¡°ÇCzìºèÇëƒ√Öˇæ˘ÑzÀì!Pd3È≈¯N≈Ë»»ÿ˘‹û°‹≤2åﬂ£]ôœ’¢uÊ$Iìœ√–¡€Ò{}03?"ÎõΩÚCr«˜…ÉP$Øñ~[o-≠†•ß7_¬ø/Ím¯ß˛≤M5·üﬂû6[ÏﬂCÚÙËÊ?Å?:çc¯Áhü¸jë"n>Ó/Ω∂ÃG¥ˆ`“ã∆)Ê2∏Úﬁ4∂NÓ¯Zk¶ùRøÏœ|eÑ√wxD¢qIr’Í¯⁄¯‹´›œ1÷m†t†πòj∂ª˚∫jµ∆PGæt≥◊r ®5o Á·œp‰ô}J%Ä}4≤ªk“ç;^ö˛tÇ« d_ÔÕÚÌ‡w·˛ÓÌ7◊
uOWøπfŸä°¿ﬂ†jπ2
z@É,’V–Ú˙ry˙÷É˚"Ï})áÛ–4¶&Ûp7N"?7ˇÑﬁÅìÕíß^0Y›„C·á&a›¶çÀ¥Œ]úK¡Ê,W4¬ä†ap‘	*)ø©ΩEÒ¸÷„2ƒGÜ¸qÖ¿k¶øè0Äy(ª=¥≠∂”%Ö€ÓXw¢i±^§˛^§9ΩHo◊ºÆ¡úm,{Õ—<´·°ª·§eanÀ2õ6é«Aøﬁ%‰¡	Â7bÿCöûïíM~ø∑ãÓg°‰ÿÎƒB¨tÖãd ”ãf?Ú"	¬¥f◊fk∂‚¡z˚F„Yã¬~^õgiütxZ≠πö¶dHœH0ÊæÎºùÉîôrLÄ8>9¸
ù·ø.˝™aµ.p¥W√í-0£•à‹Òa8Ñ¡?Rz&?„ÛÛ4ÛáÏóËçûaqõû≥353ü¬Ê–|s≠ıŒ∫‹±4oyF"`Ãkéqhqﬁı˝•¶ƒ'¿óÃTD‘îñ=WZjˇ±?t(Ád õ„Eå39™÷k!=V<¶ ÚΩ•· ı»âb„¬ØqGpÎ_S'>Ô7Œ nqóÖoù√9>¿¢É∏;´ßò˘øà{AˇwS¬2Cºü·q≈oÏà◊öiå˛B"∆°MpáëœOÿÂ%PÌ`¶∫ÉËπÍ]ıËÌN.ÏÈ∑q”Œ'√.QW[-+]+MZïØVxôh∫„È›´∏0‹†•Åp! E˜∞ú¿õŒw˘^p•ù˙*„óô‡[Æ§£~4.-ü,ó_≠”ì˝∞ûì˛xü¶êª"ç⁄Á˘‰¥ZÀ<sËÒc—5„ˆÚq˚høqp⁄n,gV“ÇÕõÔ>j¡C˘@+YøølóH˝ö=≥°¸∂ﬁNÂÆ£,∏vêPlKd4≠H~áæn˘2LR ΩòwÏÆVírs˘]µ≤ÓhQDê	Í0G6ΩuÙ&–hΩyŸ|v⁄8m€≈ u¥√w∆« b;~ÒÜP=Gò∞O»˝°¥•ÂΩ∞D¸Ò–r‡O´µ≤Us;LGFµê—øB0äµ·08¶Îf'[ªVöÒ¿Q⁄8°≈1«‘8Jå∆$n(-Ú©xÃÇ ~º∆•cÚÉ©KTl Êˆ≠NrKØM‹Z^^!üâı∂cÆ^˙\Æö{Â±"ÿRÿ1}úí•†¨zõ—ËéAﬁÏFûµ“GqÌƒH_SÊ|G•Vàú√ïËSeJv¥9Ö«”≤6;Q˜üF˝êNê¸≠Œ—#∏¡∂àΩ¸W°h^»i“WÀ¿?µ"R¬}E!ÍDÀ`j=≈∑‚ÅZ<˛9cÒ¯gÒòI'ÇB…Ø¨¬]E∆ ûãBÿoç“…‚P?úå˙¯5LxæSÚÌ©vKk≈pg1≥∏¥µ5¢fbG#ÄÖ˝6W¿-ÄÁoˆÎßùFÁÕã˙±h%~˛…Æ˘Qxu•ñã+UÒ
⁄ÔápÛ.›ôË!>'‡XÀX^[ ];µıÍ√e,µY/0%Ò2˘/o¡ÀÀËáﬁ˘é-r¨‚gç®ÖFl≠"‘ßK˝Ì7◊≤ëSbê`£ÛÕuóªœ·*‡uÙyÀKP9F°bÿó”ÔÃ’Egó—+©“y´ô.∂^‹ñC)´ºÉå¢4|tç&Iüﬂˇ∑f¿†Èû9Xƒ’ŸU° À„\º©,ó+£xƒ’≤L°;éì‡Ûôs¸IûóÿçÙ∂«$∞ÙMî∆kﬂ\ìNÒ¿òºΩ«RlÂõkQÁÙ≠V2ÌÌIê~4K~<πá‡À1 +…∫WHkπ∆óM)àklJ%L¸qˇnV˛)Ïé5E´¨©Ç˜`!G/◊ﬂÄjÎ"Ï-Øà•tå“Àxl©kiÀGl±¡ÒW+g–ˆ8·ûá¯h◊CkH<#˙“π2˙5™ÆØ´ÚæµÜK/ÇÒeÖúªJº™≤rDò*-Åıêf“~≥Úç ΩvëmÒ`sêÄ4º¢1∫«Ò˚!¥‰¥}XRMÙœ9ªÈÇ”ÒãÕKâêÈ
%OAyÑ¸E∑¯âÜﬁ¢è¶ Ú¿Û‘Î‘‘ Òçı,|ºÉ⁄a–W+∆Á=u⁄HÙBÖêú–›ç”∏ ¿˛H8‰À†—‰b¢§{\8°<†ÇóŸ†Tñ˙1≠∏Â√ê
)`‘‰kÖÿÆî˝∂"Ò‚)U≥Œ;™‰báØ∫ó·$Í˜√PJ!≤p√áòçÄsj«ÏqÜ˙â"ø£x^°õ™‰9O-ë«[q@ƒ#0éÑ\rÛâI·E[ ö†H7≤J„>∂¸¢=ºä…RÆm≤T-©5<Ï{D¸°0ıéº›ﬁ|¬ˇ§¯nu˝≈ìäö8@mû\ÇÖÊ-‰‰·èıLﬂ)ùπE¸Â/Ëﬁ´ÂQÔ|y-cÍdˇ|X~-ì‡˜ ˛nu¬I?%V[÷ò<E·˝>Nz®T¡ÖØ†JéÚﬂeî∆C0)Çäiö€g65∫ÑTÇ¸Ï√qr%⁄«˝Êq6"G÷nr5«Ãû{Ò‡Ù¥y áLîŸÖΩS¬•xÈzƒBÒ˛!L^
‚m√´Û¡pµÌæ§I÷QOΩq¥ê D6Mco°i|4µ1¬ìq\¡'¯mŸ»J•"_‚¶ãµ!÷-`ÏJ;‰∞B˜ì0†áÛ‹Ãüêc9kPø¬P~¥ó¶⁄‡Öè:Ùt¨{gï…à(ı\äÃ°2,b-˚Ç(-Ëı‘¢ÆaÙd0É¯„ %ñ7kòK“ SpÒS8¶v/…ˆ^÷<∆Î=§Î/C@ALÉ…ª"Hz°‹d0£ﬂ¡æÊ5Ëkó}€èÍkh≈»Ì™ÇƒÆ~õi\ÖâX∂S<˘√†ﬂø2Ÿ3_©Ú¸BW4ù.Õ–a9⁄F∞ÏAçøé~X}µçØ◊äâÇe‘¸v“AÜ´!˚	∞çÈ`ÑDˆß+=˚ì√πà⁄áåê>ö;,',‹∏ƒM]w˘⁄,›iM©…¿7(&	Ò]|ˆB∫k5∞"4´ã¢˛&±Òq‹9t°∑à§=VßÃû]ﬂ9÷zpù¿™ã;·Æ
≠!D	ãûáÙ6´ròë—Jà*Ê3∫ÈŒ—gáÇÃìÈèü[7≠"oC>d>oCû©∏ã°√Úq-µ‹¯L|Û±GÏk¿ñ	0”÷„g·h•0M7ˇ—˘À˚xa‚;≠mq·f∫|‚˙9]¢±6&…C¯K·Iz˜Ò∞ç¬°ÓWÕTû5Æx¿HEÁ µı•Öíı≤hW90¬Dó•Ù¥πp∏‹ä1C&zÕ¶ü•Ó§g˚]:úrÖ#.€sÙ"{ﬁ{ª◊äéJ≈H¶™¶NΩP÷±2Ø[–Idd©©Q(ø≠jπ50f‹ˆÇ5˝R%{i—÷lf:/ÉaÅ˝õúBwØ’3È‘dr‹ÉtÀ⁄/◊S∑^Ω¢ù¬Ê†õ¶∂L”=‹x=„@sXM√AD¨ØÓ%gGN?™˜√d|íD¡¬Ãç®¨:⁄úu}ª0J"úEv€bë¥çnR≠@º`íÁ)¨DûôΩDòôí‹”ı˙ÄªS´üXj ∑I\¯Œ,Ì˝⁄=§©∆Õh8öò∏¥„´+‘Ùv¿≤ !q}⁄ΩÆn≠õ¸˛]–üÑtÒK=á˘ÊDg∂{∫
ÍÀ-5TñFn¶a>˛RÅ√2éπg7º$Ï|w)¸@Ùõ›õO=∞‰√Ò~ÇøÜ≥eO∆7ˇ1aÕÆŸâ:9tÜìMYÎEaC:£RZß∏(HÎÓ$›¡πkuCvÀ‹Ú˘m.WÍÃNÔŒöÉ≥î_Cﬂ¢ç
⁄∆7ü®˘[jÇÕ^	TçÊ˝ÍÜ™ÅÍîzÃx†‚ãÌs,7§6uæïÊYk¿µBPÆY5öGÿmêYñèbÆ4ñ>[jﬁ.gìª[&˝å}.8VL“tÿóéèõ'Õ8m,Ìâ?≠—wÚ?ÊN¯c¸ÁÕG¯ª¯◊áı÷¢≥‡_Ë`ô˝.\»A≥Ω¥áˇÉJMHbÜ≈Œ.ï…€Q˙ÁIòñó‘n<kvN†/¸ØŸzr‹nºl¥ .áw¶A€≤õÖ{⁄‹ﬁxs|‘9¡M!?HIªpıS“ÚèÔ#ºx…Çtäsp«üÛ"çÏ∆√nòo>})ñ:3ËÕ¬ª®#ÑÕ∂t/°ˇ‘|Ü`i˛ãD4^ùÕ•=¸ü¬ùæh¸∂]o·5%˛,¸ÒÔéNöı•=˙Ôu÷[ù&¥îˇU¯”'Gß´ı¸«fç‚œπÿÄu√ê£ˆÖyuH)?·£Ñ“V\G‹ç ∂~ëß	'{∞§fãÃ=¯ qÅ`ß—xÉÌBÀ¿G`3—O*Á—∞WäI$1Xx¿=ó·¬’¯ìı‘cÙPZ |ΩpÒÆTÔhËc¯ØÍ{πÉƒ®…ªVAS´ÈSslL—Z∏˙ö_⁄[]Â9ûúl¥∫Í„◊:âÄ'!g*V-˜√3ı¶ú ŸOgh<Îª}»}Õ≤3ûÿ¨ Õó6ÒynL0‘ªı[‘VÃÎã?„˝‘‰ ﬁÔE@.}Iñ∆ƒfÃóÛv‚ëpÕ’ç⁄p∂€¯≥af”◊ÚE˜üe™ÎˆZΩª§T≈!Áv‘™˘œJ±†œS«ÏyßÒã'`ÎÜ¡‹Ôc~˛†¬ eÃt“wÈóœﬁYœÔr˝=Ííñ‹Ú∞À<¯ùZ:÷’ˇ‘G]VCíJ±ø	‰˜Àfá(¶ p˚Ê#˝U¸$˙§stÿ u˘ÎÊøÃ†âzQo˝>æû,ÌÒønØè˙©≠«cáÂÁ‹–¿;+C≥|Co∑l—56∑üÕ¢]ÃVÂáa˝)iF‘VÆ°„õOI4∏˘èq]v)=†Ê 	£»$~üÓ^oò†òPÒ"»3°™ò¨yÍí,JUC∏f3ß™#ì^«ó7ü∆—ü'4	H¯!∫ ÿ∑TÛ˚´T~a∆U`£h3ZÖéºÿÖÙ#gÒáú%·q¨@£ô«Õ\Q~ª?oö9áQowIÈI†bÕ3‹‰@ÑÄï/nC¿Zî° `VùÉÑm¥3>^åôx¬LC aŸ≥ìARÆu9Ùq∑É7C3*∂Tª°7Lçbp◊P7LÎ Ë√÷@K
£ço>¡÷}—'ŒAîœ˘‹‘Nb7i\ÍP=\A∂_Cœ§Y…∫ËF!,ΩEa?¬„ JËG#’9\óxà^0 ∫åJ˘Oh‰√*z|Ä¯êOLP=6⁄›k%öı€o—=%¿ˆ+¬_LYõ”ú·M√ûrWgÓGÓn;∞˝
˚÷‚Yô¡ë¡	‹ABÖO $≈±‡eÓg;ìëí,aï’´ª∫-Ì]+æÄT,ÿ˚ü`e˙¡â}â∫º–ßî”«.‘ı}4Ï≈Ô+Ò(ñ‘ÈÂ7g˝`¯˝rN¶Ù%;@ˇBL∑Ã¸ÕÔg@I./
ûÏá'uM¡~<Ñÿì0qåùÇ‘ï–lö}P‚ﬁÚˆ2Œ:^@–°›	pòçwóH∞âU"°Jˆã,[‹^5©∆-¯ù>ÆºZ‘∆°GÃK¶/±xWÛ-À*‰Ã‡ú$=Dº¨»_òP¿°ù˛˝ÅﬂU˘Õx˚Z∞b¯!	Üæix¡À$ß¶høæ¡^70s≥U«◊32Sm‰8 €}û⁄/«Y÷Ö˘àà	˚ﬁ\¬b{ã‹]î8Nº≈Ïhù!AST∫∂C◊PIK,õßTS™ïß÷ñTh^Î∞Aß»àäa—˝√‹Ω¥)	Œ$∑ro*ÑÅ7ÜÔ‚é5<¸L.àLD<¡≤/«BjF.IÍ§¨¿ÙW≥ÓFGe‡ç<]*æÙ‰©øåz=<æ»Æ≠˘Ò‚Ù 'g‰_Æ$Úá‘óåπË«™ﬁ$!≤(¡)s÷óéØ˙òm^„Ì≠7æ$	ÊpæuÒ5kÅ{ÿM¬÷sCÃ≠S…ñ"‹Á%¿çÒÇ∏ˆ3-Ö√;9ñ|“Cñ‰ê¡Q(Ü√H\SMâk2£9\ë˙·∆!•œÔP;…‡Ô\Ç(<~)âÀ0«oéÒπÔüÃ≈Û.
Ù ∫»òbΩG6	ƒNÒ‚Y≠V≠†ô#–'ë˚,ëùsÎh	≤ÁG9ÙÿÂ_·cI.)ü-ßöæÆ∂e˛<¿–√Q@ 5.…3v¶£hòu.¿õÀ?2óüá[xÛ-⁄≈9ˆ{±Àh°|≤Ω}@¢—Ë¡?ë{4:ç´≤é.VßLØ[>∑pa÷˘oÂ°Å=h¸•4≥HIÁ{tAÜÖÔ	åQ]¸‘ åñ{AzI≤˝.ÉÀË ˛yâ~ñ˜J #˝	Œwã ‘¸ßVÆÊÉäÀ"ˇ⁄≈Ë/•Ú[o É!÷†å˛¢a±_ LîQ√¸R⁄LnhïIS¢püÖD;‘2÷h;K(=§h1%fπ<í˝’ÎΩ“´◊j`Ÿ§√À˙ám }ÇôÌ#‡∏Ò9Cj’‡…W{^,¨æÇÉÂ¬¿bhG0Y»-ÿc‚Uã"Ë+MΩåﬂÉ˙ë∂ñ˝»F‘R'ÒGÒ”7@ﬁéPª_ÿ;∞ï–„¶≥TSSEÍ“2ú¶äÒæºWRö•pßﬁDÄÒtÔ^I˝‰uÂw%â˚Z´~¢ŸzÛº” à⁄⁄Gƒ†ÇÏ$Ë∑≈'ù”„F˚˘∞¯G9Ø'Œ“ÀÍX ΩÄBô‰>ﬁÔ @ÀÈ )I≈
axVx·I@1<8oP≈#ÿ^Œ£aÿC; ;j)xQ•b&Tb/âÚ%¬êx^Çœ‰}≤0Jû£$ø∞q¶+*«{M
èK„¸–†‘Q·«A&p≈\©adƒ0ﬂúä™¯ì◊eóÈ S:Å◊ê–L∏ª'1ΩØÃ¯LLÌjÏ(îﬁﬁ¸Wº∆Wﬂ≈ìÅˇﬂ¬ˇè~·#1ñãíh†ÔzDæD«xu,nq	=~´ ÿ®h1
îGè∑\†y®%iP,Ê»¯†:|`*‡tp`œ3∞:p€ »6Á+Õ^'ët8rG€¿\s?å&ò»˛K<X=˝;ïû"öDÔE0r”vô¯‘ˆàG-CïìPò¬'\C¡$a$∆%Û∑ÅñŒ%ˆvŒaÖ©Mx¡_(ôÕ]Ò.eˆá∫é≈frB`ÅxàÕÕô7˘∑jNB@âÉ
áæO_ ˜ÿ„≤@∂:B÷µ§a${œ	^	:Z_O}ëójæJ°rZA´‘+;™d7]7å˙•ò4∆e™XZÿ´ç˚‰–.}ß\0ﬂBÍ„Y˙;E3Jûã):„Û|Ω∏´è"ä’ìqÄ.˘é	,	F\®‚~/!ÆñÈ;rmN…L≤À,ôæ3k…€˘o{Àùc∆Ñ≈ÏA„x»d{¢§ç^•G¯ËŸõÑt“8d2˘N¡LÜ∂√cŸ˚‡]lí˝±.¨>˜Z–Lë“.Ë¥⁄AO) ∏±Á 2(–ú u∆â§]I∞;à;É·áIäe˜Òe8D‹œå˝T◊‰6Xba–6∑É·˜‡(€≈ß^!ªÇ(àÎû@ÍZÊï.Ô†*Â¨ÀºJ|´∆n)’‚ªÚ.üß¥π"÷.kÓßæ8_Åﬂ\¥Ø+b©¨†≥≤â0äœÈﬂ◊!!çË—+Ó`IÃ€€ﬂo?—ﬂ>sΩsKKÜi%_â˘§˜WÈ]Ü∆∏!¶4hã√kåÿ˝ ZjµZ[›®.g|ç:+˙k©Æ“èªx˜Ü-7H(~R∂ê^±‡€„ÑIÛmÓ‚ıâIÙ+íÍñnä⁄Sr.+mcòaÒ“ZT?ΩÛ≠'°ï’…ó†ï¿$C©™kqlÂ°»$#∞dËœáÎ¶Ÿöﬁﬂ0,‘7ˇƒ\DmEÅ°*G.ïNﬁGDåìÉ£ ØÅN[;¢HG“ñ[ˆö[ùDø˘ªÁ¸âÌD!l5uéÆ"#Ìüd"wÿ;¿Ö=ÉvØhç—#·≥[ºCº√>ÕDßŒπŒÃ≈;'wÅ;ÏôÕÈæ’3ÈZ≈nÄf.4-sº≈E˙»@Ë≠æI)µ ú 7?ﬁG£3Ã≥Eì8rÉ´{	$ˇ   ˇˇ bœExúÏΩ[sGñ0¯ﬁø"ÕvõH"K4IDBntÛ"§øÓ—*¨"P$ PË™%Fƒºjˆq&b#6æáyŸkˆi#Êaˆi˚G˙Ï_ÿsÚVôYôUàrÀ˛ånã@UﬁÛ‹Ú‰πƒ‰Ûı˘Ô˝Ïı√[˛ïêﬁ–OíSÏØLÍIM«˝†_æŸÿâÉ—r≈˝ ÊÍ˛Ë
˛›ŸÿXﬂﬁ …¿ÔGØÍØá$Ü~ﬁ$∫‚Î!<Ñ˝~0&i:≠'2®?⁄ÿXëΩ&Èõa∞?õ…Ñ\˘ΩÔoh˜ùëÏíó”xË}:ªÚ«„ nøÓ√a0ÓÛ⁄À5kµn¯‘ZÈ·VÏEûEIòÜ—ã„T+7Às ·B©$ß˘CΩπAÆá¡k˙OΩ…®øKø«—+¸¶¡(©≥N»w”$Øﬂ‘ØÇÙU ´r„OÍVî!ö=%ø‘ﬂ‘7µR˘rtZ_ÿ∂YÍAÉcmØ_◊∑»‰MΩ)w¸z:í´õl∑÷l∞˝cõæπ±a √Ûﬂm∑ûn}Òb}áó|ﬁ‹òº~AÆ£qZø¬≤ìÈdƒ=?	H√Ôp|SˆÉ$•ª“è£	ú∆ıdî3!'Q:Hß{F∫©?Ó˚qﬂú◊:NÏ=f˚j ´∑˛h√ÄTÁL∑ﬂ{¶£æ@Îúg◊·ˆ±√"˚˚˚dı‚Ï≤ªJ√óhöêaêÄ· Y%ª$+:Ø∞.{Î <∆£AS]&:≥M¿Ád¥Køo¡˜Ú)∆lIËR;Dn5v»s∂ƒtÓªﬂn|ª9y˝ÌC¯/æπÚΩç5˙ø∆√ù⁄ã<ÙPÌâ≠ƒ√N“!Æoπ∑NÄ≥|íÌC~ã¬Ò0uúçeìˆûFCh¸lh`ˆ™˛‘øX!Îπ‰◊ûÉÈ¡WÌÓEÁÏîù^û¥O/ZùÛ6Çº}M„…$∑ÅØπ03∂}0\óõÄ› ÛÊé4a7∂s;bŸêØ¢)Ÿ±‰òÙ£ﬁt;Ìáq∞ Ÿ à~F&q‘ª{◊ü∆´øöëoÚ«n€ò”D£Ñl•‘'W”4ç∆Z•h|8{ﬂÔœºŸ? 3c|Iê∂˚@È«7GQœÆ◊æÃÈ√†ó˝ã`4AƒwDØûFÒ»K„i`òÎ®ßùHt∂Ú∞z˚˝÷¨ûFıò\«—†Ú…√G6_ê€–W`JH¶´)†π
jäùw¢Ë Ÿ‚ÓUﬁ“qê$ı&∞0(3f±Ó=‰¯0º±`±‡a*õ!ΩiúDq}ÖÙa2à√Ò˜uÖœ´‹îÓÂ≥!1e∂e∂s(Ûˇ˝?ˇ+9E(Ûß¬4(a@°j√t ö≠Np˚êü¯CEö%|c…gü/kÍàwàØh•Á@¬’˛,˚ÆA ¡iñ ¶ñBéí¿¡*Ã]˚√ƒ∫R¯Æ›s}<]ˇ6Ë€«3å¸˛ëü˙û´æ‹Ω⁄\]ıÇ≈÷|ÏﬂÜ7>Ò.¸´!›÷Ä“h≤Nƒz'd‰èˇ6ı·[ÕêWsB∂^≈˛ƒ¶™®µΩ‚ÈÏäLÍM@[! <Öa 
D*^€πzÍõ’Í°\˘MºÚV˚~2∏ä@÷Y≠πhÀÏ%ó$.*#Ñ12PâiÎ»Ô%Mˇ‘§µæ:ìW≤·Áÿ&1∞¢
m”…_@‡æt¯2ˆësÂ⁄•±öMù.>Äüå÷'Ä7ŸÓÈÌŒ_Œ›dÎi8.†Ω*§ÀÄo+’z/ ëHÚÀêl¯ø" iÉ8ΩàC|'ñ
Pb°yƒõ…ÔÇj'êön“¡ºVÖ˚…ﬂH|ÈÇqÅ(V»iÂSdvö]˜ßiD&WpÇ˘@wŸ˘©ƒDó§G√·ïkÑoÊ=ggó5≤⁄=È‡ü3pˇtﬁ:m„è?ü]uZÏqÎ¥€aEûú]÷[ˇÙOÌÛ’ƒI!'i≠1Ú'^Çò‡È´nABæﬁ Î5ODyîz*OO^R3ã®¥MQ…çHTæ÷—Ö2véGîQï!
!∆Ÿ/…®é"yúXQÃ—îˆæ»ê¬≠˝IFfO:ûòòÇRóy∞Ö/‰∏›%›ŒEªã[c˜ÚÇÜ≤e%≤ﬂ!lÄ5°$®InˆmSï›\Ãêä]ùC—Ø}Hœu-Ú˜˛7≤M[Ám“Ωh]t5dÃ∑yá}Çˇ†b)∞ﬁÏf?∑s2çú'ó4wI˚î|”˘Í≤}yntd;Ig‹aãùMÇQ˚√>l≥#‚ÖÑÒÄE4eò)ÖπÂ§»hÀv7’=\C”Ã44àü≈⁄1ôá+ 1◊ {â]ød’H®ƒAY∆¶πZ_‰¥K‚ÕvmA€Ω√A–˚˛0å{&kŸ÷≤cQ7∏÷á∆TFi∏l≈l˙!*VfIÍß…„F0˛&ºô”ò<~L6Ê÷Å∏îÊÍ°ÊŸd=è‡6∏ ¯i/€ºIÖ»+l⁄‹%wˇLŒÔﬁ~”È∂K—	XEü—¥j“%.±ü`∞è/Æ‹ÜI¿÷∂F»RUéêäO¶p~D¢∫∫
î˘£≈?∂ ˚Ëäø£SZˇ§¢Km>è{ÏπÛÜ¿ıGèsz2å”Äb	ÑìfG7∂AxûÔﬂΩõ@wÔÇ{¿∑≠]r“:˝¬ó¨ƒº‚¿¬∏°D4¸Ò´`X8ä.'‚Ã∞<≤`[MuÖÚàÇOùhRp˙˘—Ö√@Ü,ŸlIl·kV∆öFŸVΩ7™lÔí√≥ìg«wo/.è⁄À KÂÉ ûéÒ¯"Ï(ﬁ¡·˙Ó]:ÌÆõ˚öxì].mnΩ8Ø°∂\8Ù
wıg¡‚∫^∂UpbQv≠ Eë‘üæ¶´–≈l≤Rõˇ¡ÖQF_Øå[Ë¶¢b•o™VÇ€8 ÿæ ™ÈÉ˙QÖ∏ÎKÎÿ8‹˜ß1’f”[ÀAû}äWÖÏëéö‚úœ¯ŸÜÌ0œ>ªÂù<‹)ÈDÎã∫Y’éÜé¢Ê—_|Ñπ|Lª‰Âß≥¢Qœˇ“ºWcü™òPH´Ñ‡∆iT˙FÇ:€ûI†‘πù¿™x⁄9æ8ow…#«ùÓÖI¬]ö€…ü©≤»ïóÚÅ˜≥ZŸ&¯üqõYÃG‹¨G~ä'5Æ˜ ç˝}5ï˝]¯ªQ¨¶‰˝X9åbäôÕN+t^ª.Œ2{nÓ	˚ªDËLá˛U0‹•V‘⁄cæÊÆ`˙Ì6Ø©‘C£ˆ¨¥js;_ï=+≠˙(_Ûë´‚™∆Á’∏|¨ \ˆ°*›q#Ï€…ãK∑K7¡√z®Kˆ«orj^ˆ1îΩÃT®‡ﬁ$	F·}©|ŸÁ:/’?‚òK®ˆ2≤«é¡eƒ˛~/Oƒ«Œ!l¨‡l‹†Äe´aS	≥O-∑…61ö”c`B”ÙWH~ÿƒÓâ˛îPüˆÈ∑\›¨Tkè…-”¯Wn}{ﬁ¶∫5•Ó›?ìòÎJ{¶µÅ•Í]«B;Q\ˇÏI˜Ï∏}—V*ü]%—Óß4(Æ)îJMq/†}ñ+,ˆ)•}…¬¥èAÄó¸bà«EzÔıı√k≤{•~ñG91R(*®Ç!!«aíÊà‚mÅÄ‹¿>òêú?/77ŸÚqbπ¨˛aG#â¶ÿ∂”√Åﬂt}4>⁄óF£Qæ45º}å‚4ËK≠øÅßêπÒ≥O[ú‘çÜˆ)0é˛3‚lIiƒ;2∫™o⁄µ⁄·…∞ Ω¢L'kâÍ [”ﬁt,óHC4ΩΩ{G¸€†Gz∞	Ω8LÔ~ä≠w2’k+Ì$Òﬂ?‡mı√ÎñÕ°ë|P+”ÄZFØ·ó1ï§"jÑìP¬“®vê√˝/€`„~ñrzı∫÷v?ãüô	X»`Õl¨¯°∆‰ª»(Ÿ'7A˙'¸z¿Ñ†6÷lÙauû≈Qo@µ˝@äsÊ´¯â·pè≠úß@%¬Yv„b>Ü˚»É≈@›a[∞ì≥K-—=äÉ±B#X”ôΩ∫Lún*+÷…Ÿ…≤˚`æe’8±R◊'~ˇ¿è⁄yI”›|ëµ£›ŸCkÕ‚
Å&aö3ƒ∆Â‘`óô‘©±‡ÊŒ{*?ïÖBp£ÿ{Ïb~rj·ˆ>&œÂÁ‹≠‚A˛“§XiÃ∫eo¢8Ã9s|,ìæNës6Ä?Ú3¶è+N8±¯∏‰LÅD¡˜Y˚Pç*˚\ÑÈ0(∆–¡Vé_QÆË‘ê3˙SWd«UZ‘-ä—«áJXıd<Ω)\G∫äi‹Ø`∞ÎÉ≠í©w¿óPV.=°6⁄Ö≥/c÷(%SÁ(6¬”±òíﬂ◊Aø|J Pä&fë$ƒ´¢˝v“o2I·»©é√’_'%d˛õ ¶˜‚ü‡‘`·hº8≈/T≈Í´]Œ ƒ†v·7g æõ{®ﬁÊ‡‹≤s¿-Z·†"Â9Pg]Ωª8´UΩÀ*xÕèïüë#Ëp˝»8˘·œ0˜∫+≈€Ä#ù≈P_~“•‚ 
q5◊}≥{,ÏŒ]y™–Ÿúê®õ4.–%ªr-Èì÷∂*¥a>≥Ÿ≠¿” }(Øs¢q§+*8ÑÂVa^≠ﬂ“Õ°N/EØgLÑˇı∫xó¯~´Ø0ÎQZﬂhÏTÿ>Ç=Î˘’⁄øu©Ò6í“õøˇÔˇNf'~:h¯WâGØÕ˘IN\pﬁ„~’m≈#ﬂ>Ÿzø≤S#õ≥UÃOMãj˘a(Ä˛û√(Ü¨˜áŒí˙U(,∫¶ Èæ'b
í+’Åo∫πqπÅÆ®a_∆0ÆHõ}]Î´p«ÀF4	∆ûﬁ·'kdı[«ﬂõ.:˘èÕM]Wø:Eo©v§OöNa‹°¿µﬂf`Á∆˘[W‰⁄OÀ‚SJNü˘x§Ü]WÖ^≤¸◊™ë“?ﬂD!™~_‚ùu™J≥O1ÜT çwdÛ£ªo¢`”⁄5™y+€*x/õ´’Eˆ©´ô¿úWãä√b-Ëœ∞≈†∂á€¥,úûp%e!ı-ŒYò\&A‹Íè¬
Ç€RÑl‡è˚√‡ ,DﬁŸ‚Ê∏*⁄ô~l$Î"ˆì¡ÊÚÙ™;ùL‚pÙa)U!'/xÈ|e!Û*∑KZ„ΩˆS˜◊º¥6we<åÆ’"<Á∞ïyï.„∞ïø√…È≤ÀMÀ]∆≤…(3≤ÇÔå¨\w={6O2ÈH0ÇÉ’¡W≈;©ÍKÒ ÈrÔµ›6-eÓm€œˇ˙.=Ç`¸∑iò9ËlÊÊ[EˇÑFÿñëgñÿ—’Ä ÅuÇ!aËìëü∆!∆4Y^á74\	^!R}tB„)¿¥E»ìÑL@≤GiÑ™3óﬂìøô4î[∂[\gî#+÷Ënû˜
H6n˚0òåàÍë≥ﬂs{+À´@/©ëª'=X4É¸Âè@õIgé€ÿ<?ºˇFÅ—9Ïpc*)⁄{8ÚPÔ‚Ω·ÊÎl	d∑qlW∫ß’<Ú˛˛?˛ïHPÏ;Z"ÿ≤$†g’¡ˆRæz›àHlc0+†¢◊4·®GG’ø˚O™•á≤@‘“(aîŸU0√ƒ‰Ó
Ã@\∆wÔà∑$b÷LÃ¥*û´XÁ5
’X~,ˆZ3ºùUÌ<w77öW◊êÜı¬m¸©V•vûXuG©Í6˛T´>≤‘tr”O$£¿!˚â]wãË9xÂm¡~∂5^äM§ Ea#˜ÜS ÷Y/:®öEå	ØâóZ	JM‹ï„·ÍÀºﬁ£‡&ùÓ&3Tï#ÄüÛEÆäø	ò\eJí´Í◊é∂+,,,ª¿ n©úˆÜ’≈Ÿ∑≈”≈#C˝´ÍîsÒ∂ÀÒŒ}1∫°pLÊÓëãÓ∞–È•Ëä»<ùW
êáÔŒ)∫UáEÍ∫˚≤b…MQ€K·◊	˚Øk.«lÁä?–J—Èsqì)€,jG‚>7.r[S≈@ƒVÔ˝núhã.ªbCV‡ä˝E±ºYÈÚaÒÿ8∂èºüR™Øtπc£	EpXJ‹ØA~®l≤®∏TjÛPuée|ZF$+4¨∞Q2„&!wQ…j¿4`ù®Ê T¯Zã2˚)v∑†ﬁßÈ<ã„î ô¶’oqIã ¸R·7ªDÁÀ°XG…õÚã˜>≥#êÕ˝03”WÊò
i\Ï=7∂'QòÃ…˛Ωœâóﬂæó¢PÓÿYlHBARπ*„ÀËtÀÓ *IµV ]D‡FU¨∫¿UDÈeÑ©ÉŒ«Ë“eI%4ª#ﬁvÖSUU.{‹‘Qˇûo *∆JÕ0zÍ!Uπ%BÔ{kü´]€_ÊJ*9^‰†∆‘IÁﬁé@a¸π|-œ˜ªÎÈòi$ÅËLÉ£0f:Ñ.˚„Õê‰x∞ÌrÇ%›^Ñ™ä9∞m˙f=mæ4^?Üì?E €dÓyç"';Ó>è±õd±ÉˆòºÄÉ/¥ÑFB¡û>àÁ/ºÁ/Ë
⁄ô¶bMißµBãπ „¿c’f¬ÑÜπ≈x÷¥ùNˆ[mHâEÀ+Ú∏tòk
E°
f£AÇsêë—‡k†◊Äæ¥xßœ⁄‘üiÕ@C.Ws”	∫´<ã£ÿ∂ ó⁄#≠±ÒIÉ≥1vÂÄÙÎ¬øZÀ¢rÚ'ZS´_µO€Á≠„U\˜ˆÈ≈yÕY·˚Q˚ê:¨±_œ:Ì√6›QæFµÎÎ,b1mLŸnxñm6ˇ±ÿVcœÇ8å˙Y+¸∑∂’´πZh@ómÙSıâVsº¢∆v^≠ëFùÓYón¸JÄ?ﬁ∆in‘Ã∆´AŸºÚLÎ ÒÏq£&¿~ﬁ i$?˛HÿC¥Ï‚œ’‘˛ÿmÁÊ¬L≤e§?ı|v‹:Ì<Ì¥€t£Œ€≠„Nóˇ8<>ª∏Ñ≈ñ/rãÏ«iÿ'®ø VZyX≤‹›ixr€öl† √í˙á8oQmjBØ÷^+`cyW“Ä»ıü'°
2¯ª§Vk
‰ =˚Y6o?ìküŒ1õ∑Ú∞§>@MM„^ê®Äƒï‘=õL¢8ùéQ,k´KÍ?	‡¸I∂º≤ë‹õ2dzT‰ÕÜ!üh`*ûñ2
hùƒ.„°lëˇ^ÑûäfÎ¥vAÖÜdKHÉøcï}ÙçÓ}Ô©“++
|‘áB˝´∆ç‡ër¢^∆ π` ˘®áıËrÂy˛π¢ÌJ⁄tEÌAiI$5l¸"’"ı¨òÔ.∆Hÿ|Me¬/ÿa>ÌÎk°6õl û¨ö={°Æp&∂¥0oµ	É¡™Bª¬T™OÔΩ¸t¶hòÕSh„ØÅ{µy˝ÎOôUg/áûßó;B1Ä¡¸7“¨ëu≤Uõø‘{ê‹`@,¥~i˙Ntrn“fb#¬ﬁÍI0∫‚ÓÉCü»f◊TÛ˝;Y#áÉ‡Z˙ö}*îY‡3)†∑π2ú¢Êû3¢ô{¨Rƒ‹Àå‡Â^©‘,˜2G•r%$ÙÖ‘ƒìÇ>ØtAÃx©IVötà£`
3]BAı-A4lëX‰eÌ*ímvµ7Hmø†EêÈuÍZÄê±cÊËÙ£ê Ïx7&Ï-hÆ∫D≠X'HÔâi±ÍwaÎòcLÅπQ¸®äBX’äcˇM#LË_úõÚ≤F˝I„;Ä:√”KR˝%V∂¡Ëîütmû¡V}<≤€feC«∏—À?e˘+Çˆk˙«÷î¿Z∫}»1'Ng‹—õ-æ-u8F”≈ü1{b› Õa¢ O∫‡AB«÷R7¸~∑)\ñ=∂U“àD‹àîü≠Q0#˝ÃV5OB‚∆ï˘¨{Úu∑mtI^ –≈w,Ë¢6±∞∫∆ bà„˛-ædÇáÉŸjùF£|≠•i‘"ƒÜŒÖv‰∆Oﬁå{ƒêË¿>7ÿ¢µoa’ˆ˛xqr‹O¶iõôI‰d%Eh$h§!≈ÎÚ y‹xæÒÇ
oæ?¡á‚¢õﬂq„s|‹HﬂLÍ©≤ÍO&CÑbÿÅıIˇzµ&Uä>ﬁÁx´ﬂ”p8~P--–et,Ï≤â?%%RÚÏËiC,ë]„wnò]˛wpTΩêı'4Ÿ%/©ﬁ‰€OgH˝„Ëà//øTöJR “ÿ⁄kh.Æ=˛`çWMæÌzæ˛Èåu<_◊⁄É÷Èöåd§∞√ZgzÖ?˘≈W˙„…¿@´Èàí÷¨ˇ5∫+5æ“YÕ`4_êU$Ø¡∑åıWÖ˘Ñóå˝I2àRC£À∆0·P	#†BU|z≤N„
tÅö Î éL¥#ﬂ•QÍÈàk‰s(0S´Â¡^Ù$IZébÀ"X7˙Œ[mCÁ”ò§ %wÔ–≠ê≈ÊËQ‘´£K‹·cË?k-
á4ﬁuéÖ¬fKàCúc%Ë´ÃÅcúuç˚—´16Å$pÛï"‡’ëx|~Ï)*ó‡MàJ≤î6ÌÖ(âíêW8#uÁò:”AcZ˝æ†≠˘3Ö!ÿÒˆçÜ~ÂœgT=`@Ò5¢»ÏΩ∞a_ôÃ¿‚4û]ûwW˘_8…t¶Í8√q?xΩKòb)ˆw—J ∫&ˆ£ÔπıáS;ÄÊ(‰îˆÅ4Êπ9AN#yâÁ¥o<”Œp)ÙßÙ‘cy±À∫√…XìWsL¯<E∑Ó	Ìí6raÂ}ªFBZ+§Dú∂Vstﬁù^ç®Ñk≤Ïà2•ˇ†1≤	œéÇkÑO#á·“4˚[~‚2’èFTåÂ2Ï÷êbßW∞çﬁÊy`êwUB§qäˆâ©tk¿˘1Í±∂ »Lp6ì¥˝‘ƒí=âÄT˘cAûEÎoÕL¡aÅ#AÿËÄ¬˝.ëöY˛îÛÏÖ–∑ÚwRÇgo3Ω™®´Lb77SŸØ[ÊÂ√QàºR©åÀ™⁄táŸƒ,bÆú'UJ6Øâ∑¨W	äI ≥|™BP–lã ÀJ+Í?±‹K¯rõÙÃ%›≤‚öJê◊∞À≥¨|^ò≠FF)Mï∑XN15cïrYA°÷sñ…6+I5w®ÅAß+ÛúŸã÷5∂F-@≈èG‚˚Y1ê™µ`®EX/ãÚªN™¨…π"á™M(B'ÂΩ˝+NàuƒÙ “r¬4'¡0	Ú’ŸòåÍF’ﬂŸx5cN≥`ÍˆÿLÙ[¿öq+Ë9Ë2Û√ Ë2Ã13lùÑ0Üïª‡¨ﬂ¢ÂDr˜ü1j®‡«Ω$·zDzA
≠≤}ÇQ{LÈ+Üa3áqÃ¨Ä≥±R≥lCüé2∑R…ØHı5a≤L~e.¢õõ°dóAílùbFRMq@†«¡Y5±@.–6≥ìËïı¶ ñéSz –+?◊˙|¡ï'ötQRïÕScıˆ˘IÁ¥MÌ’3ij7{¡/Fíò≥‚5êh¢òõ˙¸ûÄZ3ñ.gçN`l∑é⁄Á‰º˝Õeõ¡ˇ;Á<dvït†ÀF¥ŒåH≥¥˜7ôóÍzŒUDZã≠Ô®ÊNÆ96}Õ™YPÔ√	ÕHF˝J,^WFvÎúôàÕQL∑˘vß07ö6Õ2Ë~uıÛè[ó]ö ö Û–ÕôM«Æ|¸Ù2{¡Ìú°#mìªw(lÖC27%…õ$Ω˚iDI->	Bj˚•
Ä∆coü/≈ÜHˇä5Ê+A>£é⁄ÿ”V¨bæY@Xﬁ`mrÙî±Ø8±ËF/—ò	˚3/∞‰7î˙ vX±∆ÉU)Åˇë√E˚›x ÌØ+\“4≥¨Î®7Mv£iJ£Dç£q¿ô·‚
ÚHG,P[ñ‘´ØËé<{Î¨La≈ÓIgÂ ˛©TX¶Ø\98õéÇÔ‡ÃT™»R]Æ¸9·◊ØÿÀââ]°≠Ÿ(¨TM¶œ\9xMÎ≠~¿Z˘ä{Î∆™g¢’.Zúê„2ò≥[‚)A–lñxî&&ﬂ¨ö∫63–Nvñz∆Wµ¬£Ÿ áC.bikΩ`Ærñ‚*ß´ä€3”]∫ù +8@J‘^`«Óáù˘⁄˝
Rs#œÊÇ'Û@¥∆⁄Yh=%#X≠“I[z}√qŸ6#Î¡8n‡–å∂êÃK∞'º.^Å˘`d^ñ@JLJ”±œèW»¸u'&éA˙S¥i¡kJ)aòPˆ‰É‰Ñ±{Ò˜Õ0LvwF'ÿN¡Xœv¶wÔêW9g•õ>jæà’2ç–£Ó>¶ ?\ÖèöeUåV/r´øÔíç/m0´qêÙ¶ÖÌpMNá‘ó¥*6◊J˙¢˛g=Ï∆?K¶®Í◊ıq≠Ñ:zÇ?∂æ¬Dÿ3¢ŒL7m§£éAD7\YÕ+åwà1"Èr®ïiƒêÃõâ{dºtÒl[Úx≠ÿV.Ñ˘Æ—ßº∂v…}c≤˛Ë•3Y¿÷ìññH6ëYnÁÇC#∆ö9\5≠h‘Ì,∂Ü9V¬IGπÈ(.Ó#]Ãteä[‹≠Ô˚–sˇÿ˝F‰Œ*?›îπDÙ’ÍÓ(4=A°√f>~±S@‡˚ıÈ,C*Kv‘Ï3∞Ôˆ<-Ú4)qƒ≥ÖÈPR|kC/Ú-e¶&s¸"¨Iìóˇı0O˘d˛íÂÇ]bEQdäc‚Jß
Êûπ®”ﬁ°º\1/àôáB∑w; ¶¡˛9mfÿ“¨¢zí¿qÑÜ> z2Écô‹n∆UŒ≠ãO@B®å?d∆…wœø≈'L„ıEb¥RèÆYlè–ÍËifò|ˆôiÒ√˘1≤◊¬òV,¶¨7≥Vü´ó#^R´#°”≈HÿÌıU5+ê3pä\$ªÌJ¡ÇÏ˘Œïƒ¡ıæ´M∑'SÏØ∞pÖnè•8ÓØå#vG–Z¯8ïÆ∆©)#˜0FÆ≤Ú¡©π(‰Ω‚S‡ÁÑ˜(hPàënEú˙a€T?VN™Ï€€p¡t°À†5¸õ0yŸæR≤””ÆÍ~mËî™πœ•°}ÂÓ-å÷U IJÛ˝äùÍä˝‚ñXgvΩ„°¥π‹BÛÏ≈Î€F`=~¢ó˝€÷Ë\üΩ–JÀ¯uÆµ-nﬁœ∂⁄y«1O9z=f°òw…Ú˚sºì…j”¡pS∑1^∆8÷=/ìß]≤îãE∫∑≈ïÄ’¡>iLˆÀŒ7rt˜ñª¬¡Éìì÷˘_≠!Ñã[≤≈œ7Ÿ˘lá¬{.miëﬁÀ„ﬂÖãæ)àM—p…ê: Er*)˙Ø¥n—¥BfØ:¢í(j
Ûäâ3õÑ]‰"ªÆŒtùAUÖÃ…:ôÈ êR9±d›VP„™ô˘
•ªE›àÛk`T«.`•r+XÒêkf∞~∏lÎ¢PÖAtÙ{EÎ^ö»⁄- YÚ7g˚‚»’å'ï_l≥äh…·ŸÈE˚Ù©…E´s||˜ñxág««≠g›Œì„vÕJST“Èê∂ùJQó\Húˆ . ΩGa*v}(>YÂn
∂t™πΩ°1<;¡\Xñ~ƒNT2∏d¥Qßá£+öƒßF©†œCÃ”É˘›;:ªÑÏVâbª\êlY…Y9â Üûuu^êw¶,ÇMfUúO~·õ©ò≤,ÎlípKóÙm•√Ëæœ≤Yëœ»üüu>$˛ŸóÌóÈÖıﬂ®Ûªw|>åt≤I}∏Ω2ñÔmí”Ìæ[ôy1∆±ÌØ˙£ªwŸ‰>‹Æπ÷Ûmü√æy‹÷õÚ393¥:c≥˚pªg_Œ˚ﬂª¢»g4ibvÑG£g
†ôzyO/rV %7.qú•	*ä6[∫øÊΩè
h‹"RvR«¿’ì!lùôÖã-¿L?ºY~ˆsW∞WzWCŒ•)Në§éÇ⁄t¿œ*\EóÖ™Er≈èÛN{ë¨	&i®@¯ï[·ËJ#¥9VæZR6'ÊoÊÕùf∞9*¬#yA€˘hóyZ˚Á\ı\)æ,‹b	É^.∞¿):%Ix3æ{∑ö)Ü0ãYΩiÍb(Ω_k-ñØM˘V»™V5,£„¿Ê ‡≈ˇ PFEj±•'˜}Ω¥9Ñ√:“T}:´ 5∏S6[¨
Uﬂ√lIΩ)6g≤ñ0=Rª‘íJ;úø,€Írhûπ÷◊ê&{†øÔﬁRwëˆ)aæ#Â°ÖÀ√AV¿W‘«“ /≠M∫¢EV…W§ZÈÕ¢EÚo(¯úúµé…”≥ÛìÀ„VÁºMNœ.øi∑…:π{{‘°ÃãE1ﬁU¬,')öÙ	HxA
»¯ÕU¢Jæ·7‡o?é&hG£mô;Z8ˇâW RÛ¸&o≥j¢‘@’m£M◊}3√ÿÌ◊Ï€†˛¸—∆Ì‡ÖôâŸƒm
Z≈.L≈¯»2Lu∏ªê)v⁄≤99m›
Nà⁄⁄?»3ÕÂ-›
ç®ê¸W¡ò¿u1U%Qπ€ÑæÿÂáoÖ·˛π /ÂQ‹ÕªR§€…ÎÆày-|Ü¨d e|µÑÀê¯t}`√I1º˚)eYü˙4såå∆§˜Ã¸⁄íΩaÅm±E‚∞R,˚Cá†ëøŒ˚´¥›i7òJÍzÜ™∂;ÔERY‰/’RâŸYìÌ®äÑi4πh=ÈñR	äµn2°Å≠¥\z¿ØU%Ÿbû ñÏ!.,´ñÈ=Äex°5 ∆´`àiz‰´ªw £ Â8≤ı–ö"¸lVs≥A⁄cÍAS+UŒ‚’f’∑ i∑®2oõ’‹nêg·›OΩÄ¸âÇö<9Û•˛ï˝(ÍñºÈ©ÍYMπ	¡ËF¿ÿhm€—/èQzå'÷≤›é}4…¸JÊØCÎ|ËpC–V>„àÊ+p»⁄Z,b*¯±±9ƒ)îßÁ:É¿ª§’]Yìé|‚Sßd7uêGX[É6Å◊FëÈRò±ÿÉ8$SS‘t&9<9; õõÏ! `ëQÑœ˚57I∏iä˚ªìxAÁ@àHsóp\∂ËÀf˘çÕBI[ıcK›(/kÁB˜D3ÀáØñ∏ÃE¶¨≤ƒòèÌÛΩu⁄ñÀû&Ôõ}Ñ/,π‚:aX}bEP∆*±Ÿß¿¿„ë√9\éÅ∑¢ÜJ≥¶Y¬6˚8OMV∑X¯7sã%ﬁW0¨IP≥˚ì:€*ˆîuV´Ó3Îl¢ä˜lAˇ’¸hùTı®Uêæµ∂wEFÂ˜étœò3|@<}±π±˘†˛ıV≠˘B1ËX∆A±kóÍîfrç'RêóáEZEƒTÖù∏;ÅcN0Ä5	‚˝ïv∂$öíïÈ◊t>6‘∑öT˝Ã`Ee ™@ÄÑìP¬NBÔTËåÛ˛@%£i-
VYå›äÄıdX∏<SDﬁw/Ù∏sÚw≥¯
/ìT ≠g_Ôﬁ∂‰p¬èMGﬁ‚◊≈õÓ«+á«wˇ_Kõ¯àò§tã#ÎÍU◊«¬%ï!-ä	j®Ôe∏%ÜDÓO’»uøq…Ñ/’“KÓﬁ¡Ÿô&´ˆc™_º„õ)»Âµ	g™∏•ågaôKÓæ¨‡≈ÙºàhRm•eY∞$Yh4øê´Ù8ªa°1ÿ‹%\áG5„’¥2ÈT%≠Åô‡Á÷4$oÈ≠È‹´Ôb\¡ﬁ¸8p9…∆—´d∂ÈXUÚP¿ñ?‘‹À‡ ìêd&	∆‰ˇ˝◊ÈmÃ/%2+#∂DÍ‚∞ı˙ï‡Ãœ~õ¢Ÿ¶˚cD,L_ìêôå'‰3ºÊ_=aO^B∫Ô-ÒxÖJ[ŒãeÄÛÓÌm4ú™VmwÔnX:ü‹å‚ÃOÖkdÃØ˚i‹íﬂ t! ›j›¯^ı* ñπ˛ıN·È›ªü	yîÁ%‘64S 2@áG∫0I1®cB.û6◊»≈WkÄöΩÈ^0wı^!É‡‡ßibààﬂÄl €nª„ÄÖ˛˝Lp∆˝	3û\g)({3Nw?%å”“ò[>0X©YodöÎ”ﬁ~ÉµÖ`m8.,.Ö5‰#¯AAí–{Èœà¬èÚégP÷Ω˙Ó’Ω≤ñK°Yó)ï8ˆÓ
N©RMU∫¯>“hJ„Öåjˆ¢—h:ˆßÃkØ0c
ÿ¸ÒA¥”À¯æ˜/À,∞¯Ó)Y∏ñ€ªñÇW”>‘_√T	Ê\ÇSÙ»G‘	É·ØcÎñt◊∫œ”[ªDöµT<M+iõÔ˘<}_‰ M™ﬂãX;®Q˘+ºëbÊ˚FF5-«‚Ë®Â∑[!_˘Âàå.˜+°üE—˛>¨˚”˝¨ïK„≤8êÂ3!.i'Q0åe‚ìZüN|xRé>käêÙ+á¿Í±˘dÏÍ"?¡r˚m√"‹-1ÊÄﬂp6,7	-dÏÉi†#<»À-°;]miT…õÈ…¬J|À¨ƒÌ©Ã∆í}å∏ÚJz:7V|ÄÇÜmdÂÄÇ’Ç©xpÊcÃÀ`ÇÖ—[ﬂ“—úõA¶vnkahµ"O_¯Xbœ-∫‹1xzò˙∞˝ƒå‘U≈oSâL_Ä"<$º\‚„R…(√Äå"§…Áj9úı–ÈF%Ò)äŸ´/Óbû∏¥CÈi[‰,_)¯YïÒ⁄ÊYÓASﬂV∂k¶∫1f»œI…Ôq0C˝º8¨Ï∞¢g5ö&>VáO=’£∑®üÁä÷Q±∑∆G[4–x≥"ü
û≤∂ é’(o‡~ºKn¡≈ß¸6\|∏†ó9Uóîœâx∂|•∏ßkdï6àπl´
{Ï£â|«!0‡·›;.ÌeTl]di£ˆ#I—]ü¯I{˚®¥∑)Ç⁄ﬁìº«>%‡Sz8NFπ¿èhLHZñ4häÀçu≤œ"P•4º8lÂÙÄ•ˆ<ŸgYáP7 jJ·ÊCÔ1?pøªKõ|Ô}eq®rop˜o•˚[h@ö}îM+Nﬁê}Ÿ5÷fn€ LM≥œG∏ˆÑ›ÙSd£\9± lGùMÒ»+"dA’ñäåI’R%bFIw,É{
V∞†{{ó0ˇ ä*lÓå˘!ı◊‘—~ŸS«vÖ£›ﬁ3µ&√–àr˝D“áÊ!ﬁûmLΩSÀ1ÿ÷N8ñ,&+Z˛≥ÎÎ∞C.≥1ÔvÔŸ—”⁄ﬁ˙`€ŸèÎîº≠§5(€L»–}ñÆ7¯O∂ì8Í›˝î‘·…ï?D?óhL b†]n·Ûo©¢@$ô^$öó~Z›(’|Q)l]æapùÖ´9€àLQRó‡:wf´…`TÊ)ÊzEÅ≤e∏(v8éßc4Z9–v£Ù@\B¸dc%	JhSn<~X¢•ΩbFY5A	~ORÇüÇ–p Ñ1≤T-4ú‹≥ÇVãY—7Q2"G∂¸,…ÖÏ;ù`íÁgqtÉw‰‡4/¬ë¯ä(‘}DI/Fπ|Ïöí»Á+∂†Ê˙r∞–ÊEàYÇ4Ö˙,30IÆsíJ∫é∂}ÖÈ≈ﬂ˙¸ME8¶¬£ã D¨Ô•XwRs…`Cè§»¢´∑HÆì_=&´Á¡àû®®Çò'Rb!*v…j∂É≈©≥¯¬âå≈GPvÙºãN‡~ØLÄ˘ì…ê_ˇ≠O˙◊Öw*¸Ï¬-îº“e©tß¬—l—+:Áe—˚Kπ" ÷ŸÖ%»ìEäH≥P˘Ä¸óyÖ[Mºx@ë*!zÙ =ÔÅwY$Y˝"Kñe
c€∂∂∆¿!Ç<˚rÎzÀñ/°6lÀß/√˚2,ôXZ¨ÅÛ÷ D<bŸ¶4ò5¢â(´-2SZ2æzÀOÈÕ!∆ÁqE“™≈Ço{ÎH¯‘gF!3Úùˆ¨ˆÂÔ [ØAÃ§áw9¶#?–PfﬁåL˘|ó∞oª®!ÛMÃrŸv;ÌÓ.¡Xœ_ê}Ú|µ{“Y]#´2`˛`°ÿc«øÀê´/æî¬nadöÿ‡¥7^ÙËˆjç4Ítœ∫)»l7+|ºç5ÚEç&åeµüáIƒ‚b¨1$Âøph0¥?ˆX$(πΩ≥±—‹%P™€ÛúF@ˇRºmnΩ}‰x9'?R—Î¿√Õ±˝ %äﬂà¡Òüñ—a∫Ë]mp∂¨œ˚·#O1>•Úúè5˜¸ëÒx˛¸≈Å˜¸Ö6,d,–”1˚Æ»ÉìHPÀ6Ë˘ƒø	∞‹E8“÷’ÀˆJ-Œ7K”.≥ﬂÓ⁄≤˙ı4aåö-ö @%&”¨˚˜¸ãB5∞Óü|k€øÁ/-≤åÿl∏'˛d–äˆ˜ÿ¶¨NX∂ƒ∂˘≠ Ûò≈lŒSÛ‰’îéqXŒYú9¬5º%öíıº
∂öuö˝ƒ˛VµÙﬁ·5Ò>¡Vk<©≤ò…Á	ù‚€N∏C@˛“',Â¨¸ŸÛáΩ)“‚~+}¨b"ñP¯KµgæéœG/jJ∆ÒÏ)Æà∂§–§∫ö‚'[»2≠ö5ıV	€SÚ}≥yP´™q
åC›‡!C≈>x¢‡Hàk€ÔhU\GuÉË√5m#jº5èAﬁ¬≠∞˝ÀZy¥L#èD¥û;˚åöñ5`Qè/í0j kL=˘ÕhûæCªdî≈vS˜([ÛFˆÿ( ˜œ,JEYK>R
ŒŸÕÅL†I¬H !0tå¨Í˘…õqèx
§Ò	~úD—Ní52Ä5e†_Ÿ ÈWîˇ Sg;tÈl@'^ÁØï!Fk8î#ÚV1r0<3jkjΩ hqŒd•U`zﬂ2 [#[ãUcµpµGf≠2¥Æ S=∂l∆;—¢Öp{r}X+´¨>P‡^‡'y™7 ^«5mÛ¢a–ÄáQÏ≠¥aqß1ú∆‹‡îçè∫ZK·fweç`+ºaÑ§5…£ËŒpÊ@‘ææÜJû
<√ Â!˚ ê1r^+9g∆-âó ≤\ácÄò7ZÉå6≤&kj;ÏL¡áY”Eä)<©1Ó>]uîko˝°—∞ŒkMÓL'˛`É|Nöñ`‰ÖÕ≥ìmÓ@ìπv9!“[êIÁ*ô—0cŸg6◊ZAGF Ÿñj√„{∫æN∫@q4é–Pèc+5∂
Kû@?§	Bnü}›í$ÜÜ\É’Ûa¥T‰•îüö“:(≈¨Î_È:Zöèí/ÛuSºx⁄¥∏…ﬁï˝ı%é¸7I7˜Çc?I[=ÊRôØ‰è£ë?É‰l
á¨4»hâ7;∏á∞ÃûèìÙl∫˚˚t5PµËãÄÂ®o\=owœé/Wk‹∞PÌ4∏∆ÃgôÜ=∂Â„\ót]ΩKùgy˛πbñuW4<Õ$Ä›G∞±ﬁÈ¯∞Íæ˙N[	8é√ ñÉÄaÈ„|æÒÎ°Ø°«¿O∫SvK4N9P∞m«‰'P#ø∆Ï≈ÔT‹‡yä∏[H í4°
cÊº$?t…Å!Ø~”>ø†‚^Î‰	ú°€˘ŸÂWm˙≠}˙mÎ‚¢}z?˜yY~vAY,7Öå¨≤ˆ…æ÷Ü†√ *mÅÕw1&åê| Ôö¸é≠y6XgÀ_Ïd-Ô∏ﬁ¥5Ã÷CPxï˛ÃËjr9rá@îßò¥ñÔa-$k˘›_]3⁄#IMk»FIUz‚≥wx∞Ùß®'8Ô\tææd˚wy˛,<€^∫ù≥”’/©≤#ÁB<Õ·ë˚Ö"˘Òìê°¨à¶b]õ†ÅÍv∑‹:<Ï—éΩä:è…„4˘Ôa:4Êw<Ê>„`JøJ. ±?|¬ç…4HŸ2?u!qyæ¸tfkx.ßÈ%5“®¿H˛˛œˇ&¨Í¬—ËÓ]?Ùi(j`˜R2R\€‡O¸ˆ¯<ÄˆÂj=˙c˜C.◊$#Ù8ﬂâ5WÉ8X©ç‚€ÑYŸﬁbØëO´:Qã2 ‰·µ¨…09ıO=Y≠Ênö˜Q0Òì$g¢Îa2ìáΩ4∆—+‡Àıl5≤N> ±å1p¥¶ ·wƒ≥1©´π0pàœCÄ•’9ÕÀÑõ/S3‘k∑±¿€)ı∞iÓ∞!;vøıí.uîóL4ÍM)û†ËÄo<99YXˇ¯oS™Ú‰2Œœœ“áFÇsDVº¬ﬂË,ƒ˝ªî›`§¨ÊÉº´O⁄úÑ‹Ü®›ªÁ9àvı)¯∑AèÙ≥pì∑Ã∂è¡¥®üxnáåÛ£R#˘£!4w⁄q∆{œ„Pœ @ÿY%'HÔ#ÛÏíOg≈#ôˇ¡mì8DøÏ7p≤•™AÙv	p!˝ªdsç»ÒÌí-∆Sƒ|πGiπﬂ`Û{à¨>øœï\?L }ﬁ} °¯eBï≥£Í‡¬ÑgœøˇïD ∂0zTº5˚‰·éµ,=˚U,˚»ZÙK+\ã)@@8¯ª.ªê…UΩπâ◊Ã OΩg†÷¯¥‘(£p\‘ì^8“}ojπ)ÃnıÕáŸçO”»ª‚hƒÿ∞>ôe◊ÆAÛ;ﬁ±\åÕû–m≠ëmÿv∞?Ã˚´(*s}F€˜:#›<œºŒX¬Õ˙AanúA˝¡ˆ˝ˇC˜P≤$˜€ù“YFÕ4‘r!÷√±Ñ∑ÿ˙ŒFΩ6—˙›«\X&∑/íyû†'≠”S¯S'TVEJZóÅˇ.‡ä∑Õó«˜®Mé[‰ŸqÎ¢ç…C‘NZﬁC√ÓëéÁ°œÛÕ∆NåLãyYâi√≤+≈8@}¬m>í1q=âÄ≠LëﬂKÔ∂ï ◊¬¯EÅ@‘{ﬁ–·wF@'ÅØM„°˜ÈÏ Gu\˚u√xç{¡ºˆrÕZ≠˛ µVz8á{ëgª8≈bÃŒ3+7´ÏÜ“,Îß\∞ XQµZ2¶ΩptCí∏∑?‰Dè£õé√√WäáüÆË®Ûà;a◊1´πés&'9C†|“>aï»¶4ûóŸ†¥X¬?`Œf˛∞úŸC˚/áò–ÏÙ∞çA∆ÙÈ‰åëróÃ{ÉfŒ	çÄKËwD◊‚q¶·Õ µ¬˘f>Ò„√>◊5ÕJò/jnØ.ZOé€≠K$OŒŒè»QÁº}àbï6›ASõ≠Àä7≥ƒô)=µNüDc<p¨z>RÌ§–`ƒÂ«ç1⁄.°öJÜW]∆ûò\ÛY8å®ÿr>âπ°W°7T<“f4…Ò
'2«C∫?“˙O«Hí√Î:U  e¢øhä!0≠É¥ñKag3uqYéo“‘ŒÇÑ&£B`Iˆ@≥öÖ≥"uI˛!0sÕ)◊–ç4:¶:B<˛rÉÇ’Î∏˛Ù|ouÅÃ~ﬂ˜Òñuço‡—õ¿è·◊N3qÿÉ#TdÔYaÒZK=h√(€ú6u42ËÖú_ïI·è¸§ ïò0™ﬁoBÙu;≈Cè|T<Ó2PÚØ'¿Ê¶i4™o4ÿÜ?º‡Ô @ÄÊ&1Ü\O£zLÆc(öÕÛ6ÙUﬂ˝(K√ôóI©‡…ÒŸ!i“cq˜¢uqy8ﬂ%;‰è-ê⁄Á]ÉÛ[˝#T©]wï’æZ≤=πqvL∆ij*8Æï€<ﬁΩÖÈ—…eS“pr÷È·µ£Ïÿ`≥`√äΩ07…&r»%HOüÃL^î0xfm†‹˘∞=‹„ÖºP⁄ÓÎÍÊöQ>wû”—)˜P§≠¶]8Ribﬂé.&ã”†K^6Èè&Õô[Ê#â∑p„øÅb.cäv_—N*∫N∏MvMV˜
d¢¸gäDôco	;ï…¯L4‘X5‘lÎã,ÆãB#ï∆0†ò¿Í6ë’md¨N?~3 u˙–ö#ÖcÆ…πcÓò÷∂oDr“bè≠
Y99£
˙·tƒCÉ∏'6¶!^«L%(st¬ bêºìµ˙2Uü)Yá]±‹)´QÖÂAãÌ≠Ã√1*§Ø´è”nG˝•ˆ¿∞™fjπ+øúŒ¬pK•¶ÏvÕhñ•„∆P‚,éﬂfŸ∞Òß%Áﬂnæ}v…fm_pm5„∂“{`ÌEOÆ'
WZè∞ç/mK”è“'7K≠ =MΩtnéÅ≥	"Ã.4¸l˜y•|6ﬂoFÍé)-≥÷∂WsÃí[sÎ[∑ÂZÅ	˜õÅ£ü≤ÖÏv}ü|±c]vu]≥-<ÿXf„pCvH%Vô§L"—2éñ$üŒ@ôﬂª¸ëÀÓi°ZÖH˙XEïŸK´¨Ç˜Y@@ÊRNyY‡=∂¥†Úà•Z÷≤ﬂø‹2{πòJ)∂â4\Ñì¿'9œ¸Â‹Èî•PªﬂR©byÉÁ=jNE∫wÔ‡¯KÔÍÚ.E¥ëèÜU·ØH	¥ìIÕ,,ùVÃñxö›òö	o¿∞˝˘:e°¨ƒTΩxp9Ç®É‹+™˜;{9´Òçπôûπ?e1qŸô-.£ ∫∫ã.Àí∫¿iˆíä†jŒ7πÎ¶
/ ÃbhDß8ªLt·pE)Xâˇ™íìLzÒ¥Y©iço}<‘‡r±≠IØõç4zæ˙^≥Ü‘ë6µ‰~∏¯Í√ÕˇÊ¶øxº’Ê}]é≤Zâ©rÑ_í¶Ítì 	[1≤ª≈Sæ±+B‹TT‘Ãh˛›=ë”ümÅ§Õ/âÑQÂÇ´4{i[&NO≠&õ(q+'Còuì‘aµ@≤≤EÆuwDÖ%v•¯∏û{éD˛àãíªw∑wÔ∏Q±ç‡ﬂèbÇJ2Jàmï»ôÓQ,•¬ï€l
ÄÉÌIŒ®⁄X∂hp2êÄ„ñ≠¨Sj–:'û„-⁄°9¢&ªßÁé[∂ÃBFCŸt`s∂Ä†Â°¶-öªÏg'õÙ‚‰Ïç$:wo©È€WÁgóœLìâèÌ‚‰ö{ñﬁöòS˚Øˇ≥É7›≥„Œ—›€™∑&ëJŸ…[ZûÈ˜&üdFu&∆,fıƒ‚gkt•—ó”‹Kˆk1˘“µ÷ˇIWKn◊çå™®	^’7qC7∑mÁ–,FD∂ÃÍ˘√q∑ê7ò⁄&–èRw3;ªX€∞+lÙÕ ”è•ˆ’≤óyVÑìFx∑+çXWπœ√Æ≈VìÃ◊Jö~Ñ∂&ò˚^iè‹-<≤6¿@”„≠ö{ wôàÆ;Ï•∫”/≠‰Ú˙Õ◊Gô˙˚‡0F1¥É≠1sTX¯≠4J*¸˘Ù˘”ùGÌç'TÇ˘}˚È6|V]Õ˜¬∏7]1µ?⁄ ˚9Ï≥|€ﬁp’Î˚… ∫æNúùﬁ»Áƒk¢≈/iÓj_Ê%Á’©ä‚tïóFÛÕŒÔãÚxÅÖ«|1§E +4ü•6¥n›LID˘Ω‰ˆÜù˙˜gÕÊÊú4P‡?TÊÖ
¥'ı8Jô˛§(2ÓÀ0 Ω◊˚≥ù–“ˆ7ﬁümoÃ9dÌØ¸>ÿ^o¨ˇùJ\á√!Ô˝÷∆ia$9ﬁùÛ=)*Ò¶¨|A>≠ôÇ8Â≈≥IÕ/Giª∑ƒèc¶•!I˘àé$ÇÌœ2d+ØwéÉû?Ep/°	XÕ∫Àí D£z4-ò≠[Ω†]QoñôÎÑcòi›4aX≥\Ç∞Õ¥IUHÌöˇaÈ∞hEØ[Í`F©HvS®õWBô∫yF#AB‹™|EŒı&Ó#8∆›hÏ@ÎåW—/Ä‡Á@—gÇÅa&‘ˇıúL“d±k≥õóJ*⁄m3='PÀaBSrí.ª7‘œµÑjﬁßœtgì¸È1dÂ·ÓvL[ƒºçnsg›EÇOeÇô¯ªw8zﬂr6‚8Í2w≈œﬂˇ«øä£Õ≥Ûªπ œŒ.œIÎÚ®sÅ'ü‹A2ès∂SÆÛÇÀfÖôÖ&S◊¡2›n0áÃ7ñ&_Öé]⁄—l“w¯•”~ís¿¨@ƒFWCñJiãIåIïŸñ<j?Ã£Û=:?;Îú^t…QÊXˆëõ—ŸÎ"˝Òç“– OœuXûéeEÜlk„D≠ÇË»®òË˙XÕ∞:≥◊∂€ö;Léã¶ÏË]>(≤f£òsÄXIu?Ñ“qtY•ÜOË ImV√î'MhT
ò@|˜ÉRÎ|Y+¨È¢Z
Û:?∑≈ÙêÊc`*ëÁ»<ú)∆J¬Æ s∑Df~"›øsT"3Õël£ö≈nò›pcG'“¶eQ≥%a#bµ˘SêÎlZëîX∑⁄CŸ°zS˙ôV˜ —Ï°”—uÀÎ˚Û>/–…¢F|uÑQ3hq©˛gŸé⁄√Ò;Ì	Ï*⁄ë…≥Ù}‘•¥ûåß7±óé»ôz»5†J&EÃIæs0¶mJXÄ\µ–Ô0[ÃL¸£ÊLÿö∏úî≥•ª∑ﬂú_RnÀ˝,jﬁ-xu~JÕ‰qÚNæïf,kè^S◊U¿äÃ+…Î¶õ	Y<ë
¿’v!xåÓA˛d@ÖíUm)ˆ…›ø≥LÌ1fd›º˚iƒ„g(f∏z6Å‹Å£‘xGΩ…ŒåÜ&Å·LÉ!êŒô‚≥»1«pª1‹r,õ…?ñyövh{<al√!s0Ñvò.jÿ∆V§2jss#G˜P€@Ω·0êÇøØ@Ìúå¸¯&£EKMvIsgç9ﬁÏíÕç5ÍäC„'2Áú]≤CÊªwË„-*Ü_°*⁄‘™¨lë≠ïº&+ÇŸÜ)p®ç∆C´’Ãﬁ_ZØCS«N„œ¿€V¸lŸ◊ÉÌ/∂^Ÿä î°ø**l$8{ﬂcˆπ‚˝ôgÛFÆDˆYLÑQ$ù0ıVÎ´Ö1~hﬂt7Ûæ+z˚4
Ü‰≈èì†3NYSœ7^‘÷àÒ¨˘„≥4◊H”1)A`„±(Dqö°ë‚fÔ√Æ„˝éluÊ˘*6¯+Çêûëè¸¿ê·≈<∑˚˙^[õ∫à¢aN,cA©ho7Ô.ù}2˜f™…Dç˛5˝¨Êo7hyfÉ+ 2Ñ(,{ç›’åÉë£dO¥∑q›¸b”wîkÅmmN^;{}›•d	ämêÌ…kÚ ˛´7·ü¯Ê «H¸ˇçfÕ⁄F≈=<∏≤âî• wl$7ô	
n*†–°m≤i+Gÿ#	§i®0–?U10ÌÇ˜pÁ0C™W∆≈e›·πêMXáâÙk_B∫Zu˙«4µÇé/ç∆¡JFﬁ≤¿®+dLôãºóSË)S07[F'≈IHl;Ã´tOØÈ‘Ó˘Ÿ}s„…£áM£˚Õ˚Í˛ë—˚#ΩÛ≠'7ü>XºÛΩu…Vªn·µE“Ä[†>osŸFS:êßpx‹∫Ï∂…£∆VMï™iåwn¥À˛–ËÈ˚‘—{N¢1ÀB«BSÓœ¥HïtíJÔπ§	MÎá¶’î:5n&W‰Hxd—Ä™Ùé35¯wÅÀqméÚ∑m·è∞T#,Qc<L∞%WI_{Ì´§˛ú∫:êj1√tÇ£ê˛9ã◊÷eq˛ÇÙ©¸©EYßq($,ÓÌè´Ü-gÕ\ºô®Õ‡O≠VÍ∂/œ;"˙‚7ùÛ≥””ˆâ‚˜ıeÎﬂ⁄∫äŸdh?|bZ'Ïôò∫å‡æt ˜0K]±f§≤–Íe!hyEë˚ÄéáVm´O
m	äøæNP0£¡©∂V,<<Ãvèˇ»Ì¨#&–vì‰¡)√{™=“wÆ˙Ü…ífoá––MáYgÚâ÷◊à-aÓÚü∏e‹:y6çoÇ\´‹<kT<∞∑ô´ÑπcbYõ˝¨X3	`© e≥9eœ*∂Ú,éÆ¸Œ8LeÚâ÷¬)UÂ–wwuÀlÎ´ÿø’ö,-·+{+'A2Íä…‹dC ≥™ÛíÅ!;˝lj √E÷Áúc¸SÂAŸÍl⁄VGmàˇ.Zõ\JaŸéÚ¨2‘•A$/Óÿk˝Ú¥Õçö≠]÷ZÎF<¥vÂÂ:Ùµº"Ï‰“o`{@ú˛
«!Øè± ÂØf¢◊aˆÜù≈ƒT)çö—4˙S'H-.ûR⁄s“Í\úw∫å4ù=Èû∑%bErÎ¬-?Õñ%{Êﬁ@Ÿè#râÒ E(Ã√ÏôßÙ&≠˛(C±O>Ò‘zòjN˘›à£°*{t“9˝ˆèt>?jÖDä›jÉ¸·π¨“Ω|÷>ˇñV¨^©§xlm]À6ÇúîtVì® ‰ı0≠å\=CPÒ2©ÑGå•r√cöôÑ”>Ÿ%Y%Œk&á∞(€Lzê:—)F‹‡ëjcjŒS#h÷=+îq1:Ç¨]%>kœ_ªüÔÖàjIÿü¢TG?∆7ìå>)Ô>'∞
å‚dOk®≈|gcæ≥1ﬂ÷XM∆ﬁãåÉœûÊ#Èc\xU<Ã÷†8Ë?á
O6"ûhât Z˝âüì’‚+ÅÈ0$≈,/:hiÚîñ¯;!9aâJD68 IBv®Ç&îÁªƒ|HN»)hà)ΩûAt¡$˜X7rÔ§¡9<1ÖÛπ¬„Ûç)å€ﬁ@góƒ`∞ÊcÖ_™¥GâÍ’∫¡%B"hÆcì∞ƒ˚‡cÓÈ15)˚“¯±p±™j≤ñ“œß0t$bxYìjû=IpÌ"Ú`ãÒ.—OE8[,n$E»S@Zx7z‚;´∞ ⁄ƒüÃË1œÀ‰¿¶∏—ß_:Ùê}ZÀ™(CÀ~=ãRv6ZÎeË´§üÑ>´‚¬ÀXPÇ¬*≤∂P’◊ aˇBÌ{w‚á ù@ŒÅVÂ6æã¬±∑˙øåWÈÂNÓΩû¬F`Z OÁ àÃ
Í8HFúgbñ“*%!*˚eﬂtN<bÍ‘Ñ_π)	Ê≠XÄ†ÿ»k&‹†˙L<∑çÉ”ÉX≈ßØÑ6@ÛŸØ„<†VD¸£ d/ºP·ôû¬æHèP”#ˆÚ*˜£WÓ◊!êòïªIÉ§~ã67…›∆xˇ	?ÜQìd:ôƒòXì0ı^ñ 0ÎèWjz5ñ
ÿ~üG'?0&%#ê"I‰&”•4≥…òt–øÅãál©2©  ñ§G¡µ?¶û∆8ÏS¸¡;:~qÈQ\q! àG4±ÀAÀ§ÿLÕÚ$A⁄Î)É&˛ö∑w?À«bxA©Õ·O3 …ﬁ)
^BRJV ”±˜9j» I≠âå52»
q’àË…J¯x∑ä"Ñ∑Pº]rJÛ˘yö÷£ÜGé‹È]4c–A≠	A.ï¯π]‘6H⁄Æ∂œr§
c”yfê5yÏ∞L.#O˘È¡ªJ≥s¥¡I°{z
ΩcWïŸëG°tbcπˆA)ì£\YQ©E∞J…áVvRi4ä∑ê=”÷í£8Z …—Ù•ŸôMã)Ω0àÖV©ˆ◊n…dh4UNÆ±^‰3™⁄h´öhÃMüÜxëÁ6ÑN@r;ÿnÖÂ/sçú”¨SVÿ 5qN3Ã…&P1!éèO–b><Pä‘ö’«WË≠ı([˛ú±›b&ÂM ß±c	˚lÒ.@Î≈(°-24}∞ù(ÀmÅ∞ÛÒ7i<”ú]4Pü^ÿZoÜk£¯AÎ÷j»®+πÛè[I§K.%{í_À¨‰≤ãi=ãüì≥ø∂OZ<3≈á]#%ö\%Ò,øNjim•*Øì“Ç∂RO[ù'«9(Só)Gc0Àë$r£ƒx∑Ú[N€ã‰ä&∏“NjôÇ-—g’Ô∆≠·¥&≥%{∏U}1z®2)‚—;ˇ œ&[ÿ‰íÄÏﬁD⁄äG˘Q Î¡Êr˜ñxè™Æƒ=`ÔÇSµÛã¸4Ì¸¢{˜ñÇ8NíöòTBΩƒÅ7p@¨îqΩ…›å+%v£5PP>´GÅ©CQvkhÒ,–ÜW¬ÓElıÌ‡Íπ÷uKu¢Ω3µ«˚ÊÚPàÓKìë3E≠û»baÒekÒ,9·,˚ñ˜†—ll÷–xDö-ôâgzPóü;Ω≥Æò⁄¢;Ä”&Û¢q&∑Kös,:o’È^ú∑i,¯ÛN‰π.˘å¥∫œ⁄á]ÚµûË£rñÍ§
±…àå¸◊uä∆ƒ·∫«TNË|«N›…í∫(|¡m\ÊON&A/ÖØ„€0∆—4a›Ùı˙ﬂ¶˛£Æa©d
«yZïüpQ?3ÚÔ˛/¶ õ¯4’3ãπ<
1¿OCõrQå´iöFjåÈh|ƒÌ˚˝ô¶ùVmˇ 1I˝D!ãˇ›»Y,\EVW!gqø“·çˆKÈG?›≈º7çì(ÆSÔ3¨ÍHÈ!›ÿ‰¥5†yÜ9K›2N1éò?Â
x	"wÔî›`ÀÔˆ≠|⁄9¶âú⁄4ü@zá¯yÎYﬁÕ!ﬁè+â≥±¨$jb*W(ãáÖﬂ≤Ωä˝I]Xíò3„4ß”∞ ÿÂÈåÙ#ÖÃâær@Ô≠Ò¿ˆ ¶ √íN≠r˜gŸÂ§iZH8@Ú±?ÛÿççfΩÁç3ªß⁄ê∏’7Q&ìmfŒÉ4ÛÒR\ÿ$lÏË¶í
vJﬂõÎ®7Mv£iJ•øq4¯#ÉÍÜ 9˚’hB)$[õºÖ]9∏@çÙÕ•±∑Œ îTÌût`KN:ãü]û¥ˇtﬁ:mØúMG¡w@0ÇäUˇ|vy‘i≠¸9öˆCør≠”n«x6E⁄4
+V|rvYo˝”?µœWûD”zÎáÇÿ^ ëÇùÖﬂﬂø∏¥¢∞€Ù%+WG,˝?¢‡—>!ä<µ™∏¬ï Ä0YiOäúUõ—◊+mUúaÕ±Ûv≈Ê¯9{Â‡k.±6πõ(Äx„g1{≤xkmç¬X≠%´øpò´ÑÑ*¢aÿ¶ŸCK(À\g\Pâ¶mÅvKSz-æ%ßQXåıùjÎ!ô˝’ìS°€˚˚€ˇ5‡-ç‘:∏9Âbñg./◊ù˘Áƒr7^´1ΩΩÿ	ÙÀ∂•$ÄGñ0;AeÇÂå€‘kN¿y}Ñ–k®JÆUö‹.œƒ˙0ß∫◊˜Ëá¡àãz≠ÆçÜ}ˆh°√µ%&GÈÏñôé=éÑ˚€D%≥Æ-¬c”àÂ3SÌñûcÛŸY ~•å˘2±•ëhzµÄãÉÜÈ<ú;2V94C√¬í"⁄PˇÅ~ÃãñÉc·!ØX-ŸÿQŸ≠AÚ=<—ﬂ‹	¢ıpvhÉõƒ∞»ï≠≠Üó˙Åœún(4Ode‚	£©†ÀîxÖÃHngR€î·‰s–ΩBkg:àΩt¯}ßƒeÀ°eäî∂ÿ
LΩ∆W‚™å{≤Åƒ˘át|:‚o≥”›°¢Îg‰ê&E#åΩıtPµ	flÅj)föÅi,™÷÷#Ñâ_@Sa6±»@N2“âP ›√PŒÔﬁ	^µ»hãXõª∑Ω¡›;‹[zD‹¬ÿ^ûÊ∂K<Ê°Ù*ÍkI(? ‹Íoˇ"Ak˝Å∫§4@c≈NG{Órê(É¥ÃâÚç",àgVèı¨fnp_bâªØ09RIçùŸmÁ>˚Ã˘jO^¬Ã∆ü¯¥uÕLÒ±4=Al‹˜&∏ÚìFÿß\^/å‘Õ -qb#≈R‚¡"≈–≤äHÚ¶@∂5˛D]⁄“‰§}¬≥Ùp∫◊”hRxrA•Ú?wkÓK>0ø0Â„CØ_Ê±-à5IIx·P≠ú)LÂx£g“FÚwÎö≥%¯|÷xA∆S3¢ØÒà)∏lx¥ ¨†Áé ñr Üm(:-Ä-Ú¶-ë£à≈‘9ﬂÕwS<*ÁAÌ[ì™–óïÄõﬂ±‰í*YiyZ„r/]n√≤xzÂ“4f∫rPú≈fE…ÚÈôìkúYLŸóìí=k£¬òÿyHË›;f”iÀn	Z4∂E˜\=HeªNÒÉÅ√8BZµ ë+Kg∆kï$ß02€à-ûYyÔú‹˝o∏\˚ùì˝r
DÛ.ÕrÊ{ûê0ßQ1°)zΩËv‰œµI˝ÃJ›(É7˝¯ô˚ 37“ÈPÈŒ¶ı~òÙ˝?VtC®_≥º ⁄ñqsîTleÅãJ;Ì°	≥§4≥ÏÍ0,äô:¡Ëe}:,†…Œ¨,ºvI2$-7K¿ØöaÖÔﬁıË≠•%ß1ÄπÍ`ç©∏V∆∫rjSA¿,Q9∏e7só¬ˆ)˚
evïü·l¸∞ı¨EéCN⁄K∞æÄÑoiÈãËZ5˙AÙÄ™∫ãC©XroÃ˙M∏≥cãA∫’ÔIº—@˚Dª3Aj°˝»C§Â‚ä.•‚é˛¬TÓﬁ‚}`z8ÃLø≠z±%vE4˝t&œ°"—ö∏»Ú¨)¡≈ô÷™9Ñ˚ƒÃqvùì¨O w´^˚îú∑/ZÁGµ’¢É≈G,]ï%©vé¥hçÕè‘"3GX›õ’ãy£Æ_¶LÇuoÙ3©qFˇBèRú7.ÕäÈäÂ¢$m1¬PÓﬁ¬ÿãÀñ0Í [QmTÕiõÛüôbQ¬õ´Ì†côc¢á⁄ííM,›FıvPøxDïqÂvôÏq°ΩîªŸŒê≈Âãwî`t_?—„	Wﬂ’j˚∫¨Éë«´ ‹¢4√œ“ ®R5/ÌÈEB’ãÀLæ§YÑœéZ«√_∑:Ámrzv˘ﬁbÆìª∑Gúé]f™wôJº/‚sD”À î0?–»˚ MΩÒ{ﬂ˜„hRøNcÃ_J(ë>À´ï7˘´ï¢üJ◊=¸Ü‰~‘ü?⁄∏º0¨≥{nÖÒõF#À0mí˙˜ÌK¡∫ìCmi-ıjV¶a1≠Èº_} ÿˆ†ƒ∏XÙmΩå–sÍ–ÜÆPüY9$xfü`E∏ôÊ˛àg& /	£“u“¢&ƒ‘Œô 4R≈Eo"TY<3Ò¡di€Ï/µØ±J)ÆD?•—ØÈÏòú«†G>&ˇfacËh2â‚t:F]YB˛¯pÎ$+{íü™˘@›|À‡TVW–¸ZOΩw&ˆ2N•ﬁj›XõÃ≈2˚øX≤qX†◊Œ)ly{˜h~∑hÃ‹Ó≈E>˚57Q=sh1®£.MÁı/ÓcêI“‹% Ωj_¥z√jIºL¢»mYp!5çú´—‡,—πq‚îv}£+<¿R#‡œ˜÷i÷∂≠&éÏ#yà ;Û∂;ä@-ySGı»ﬁR˛Í~a√GëALúó1mdá∏±òQØµ“"¶Ω÷™¯:˙ÆjÊk≠^›ÿóW∑@ä7ˆ,› .sõ¢{@ÜÏ¢n1îPBU≥fü_ ^,i¿kmÏ}Õx≠ç.nÃÀõ˘ ZaF·:O¶v∞fa¡±S˚È1˛6c;√¸(8!√¿,ÜY.#®06¿J1 ∆k`◊ñ@]k‰<¯.H2 i-dëõE“."úÿçÜ}∆∫UMomáæL≤Ÿ‹Õ¨º÷àà@¨›∏ñÀ5Æ§c¢Ï=ÉyvGM1?,eè]K√£0∏ãhFãAªå∑∞SËÜ√ òô?¡	Í(aäD ıC|DCvcm<≈§1˙_†W&¿›/‹≠ W]Ëﬁt
›n–}/‡Â∆ï°ÙØ,ÑÿBò-á⁄∏’ óÃ•àsA.è^X	n-ê{8ò¶Ã¿s1⁄zÆìØ¸HΩfágı”≥M'ê~d`Í»ÚÏ’bıû(ë!?HSB¥-
nj ÃeaÓÓm/ˆ*¨°jc:Ú”0ÅxéÓòW¸Ø‰*=vÀ]ñ7◊Ïõ÷ÒeãÍ©;ßùãNÎ∏]A0–]≥w6™¯d;Sò⁄:(U÷VJçiµ…CÏriDWö¢*
•ës_j/Ω.§	7aØ§∏t\—´Å€ú˜ÙK3¡dÙèdÇY¸A≈3ÄxÕ˙v≠åHúƒ5"#£€-Jb≤Xπ<†ùAg¨Qù‘ßàVT∏&°¥bSÿãQja'Œ2Ìx;kŒö§NŒ˝e¬ŒàôúKÙLπf6Áõ–Ã≥(IBtáŒzÄ%!ûæá%ÁÌ\[[ÛÉ-lãèÑxOc∆º“E[⁄ûlCKprOB«LEºgAíqysÓ¸œŒ¿YlÕÜ"¿„¢ò!cBó!è˙C
ºæA#BØÖ@πØÓﬁç·Ô¢@»Q„$ÍﬂΩ@ÜÊZq|˜≤√¨ú«ñƒê.4S`F^gåVwÃõi"‡;X_˝‘Gìjûp÷;∫{◊ª˚)YoızÙîÀÔ`aﬁ}*=.QXÏí[T°œµn¸ËT÷¡˙ì…ñö¶fÛ–zc"°ÒÓ†[yÅ››ˆÌ˙âËUÇêR¶üPBI/¶¢Pcº/©•àbÍú·Ãøz ≠›Lá>>˚}s„ÀL]¡z¯io0{›–'W~ÃæOPŸ”Ú¿®¶Û
£ ˆW˝q’øi4~Nan¬tü¶©⁄BÒpàzÔåí&‹ãHß∏√-,’©Ÿ*û?*x© ÕVÑ´¸D€‹ë2ˆ0SºiXÊµx@Ω©/K@ƒ/qkÃÒ _ñ∏àRß⁄:"ÚùøãÏ√ûœ‰Ê/HŒ‰<ãpπΩSõ´—r#)YóK√G$ä Êò÷tAD{?è™+ÃºÔV*ô$ñ’‡¿ÃÎ›ìN}ccN1®BÊIπ¨rØHµ‚øÈp¨:úÛª∑›Œ—e˚¯◊¨∆Q£gª59õ∫&G	 ¢˚$I¯î8Eæøé∂j˜Æ∆Å’[JãÉ…{~S‚∏ö˘Mâ#ﬂ|P%Œ√ûec5NÃ¯MãÛõGwoZréi
%=¶FØOñ±£’8·œjG´N‡lz¢e1’éöπÆíH~¬≥é˘?ß*Âû! ÅVì ﬂ–MÛ˝¿@d‘ZdB¬ﬂ `) êÆµô€Ì« “—wa`êŸ$] a}haSOœŒ.⁄Á§EœŒ‰…Â≈≈Ÿi∑ Q9≈≥2a∫Ñsôçk9]Y§∞◊∂eXŒi»¸RÒm-p⁄ ·àﬁ2ÔŒú∏_Z„Òtƒñmuyóñ-[BΩÖlÀ¶OˇÅ}˙?[fà
ﬁø∂À˚„µE–TÍìóêQ‘ó9@ÍçßñË£ı
∫ÓÒ'O;◊⁄[Pmo)í˙¨ƒwV{V˚ÚwÛﬂ˝n}’œ?X˙‰ÏËÚ∏ΩKŒû¸	u`O1” !&7Î∫=
Qí>n]v€‰Ac≥∂`ü◊”1”∂ü]}Btxù‚…qÄ◊câ∏X@@-ùΩñ/·Ÿ«tˆòÕ2ÿc	q<ñÁ]…»¯<ã2ø¶áë◊ÍÛ¸?VŒ¬fÎ*≥°=…πiâßt¬œ_xœ_®M(ûÃkRõQrZÚääEÛkJpÒÃ=òÜL<_ñ˙
6ÙÎià¡ „Ë&ƒGdµà˛0Î˜oXËÇ2>⁄Á◊ŸÔÍ˝È≠}'ûiúµ∆~k≠±LòﬁFÆ2On*+≥ﬂ˙^∑Oø=<ª<g˚›∫∏hw¯Êûûù~´˛n=iù·ˆ„vÀZrÅP†ôUÉDÅ7ëXı„”˙«–^˜§£™û,8ÔÛ§O¢:úÍ…€ïﬁ:„4L·d_‚Åj´πzáCﬁáAV3{§◊‚`È∂è‘TÏÒSÌQI◊(…  3+ê476Ãf.«¢Ok%{§·é1¥z)UU√èÀ¡UàûG¡ÿßÍìíÖ†Áêﬁ ¿¿∫ZeÒ∞§æzœõ¨ŸnÅÕ,3Ö±Â¨\2c≥LÎ ayÜ^û òµËá¡Ûî`æ√ ≈Ù X§’∏Q(9„R^∆íXI∆;gyí1fõRHxÌ÷≤úúW"ü»&≤î¢{¯#Óò#zu)!Mı|ü5vÁ,€53"ÀIxÿ*Àè∏¶≥◊¨Ú∂d∞BÌÎk®¶ØèñCŸHV≈NJò◊îV1Ûı~øO≥ΩÉÃåaz´˝´zèV]]3⁄‚5EÏ^⁄,o&F U.÷ŒZåÍÖ
‚V_Ó{Üâß@-Hô1txô±,zò=Ûjπ¨˜»æiˆjπ.3±/ìŒX¢∫Ãlª4€<:‚Ç@O€cfâI…{úöÄ'°ÄKyìäø#óNÍ ı∑äøÆ‡aD s5Æﬁé‡KÇzê<€QX…sï\EÖgH˛@Ú¨@íbßÚûQSRoØRíQmüÉqˇÏ˙ØÅØß(e%‰ªttg•Å◊lÆë≠fæ{AˇΩ¨NÈ l‘_–yb°Ë:ç·H°G’Òb‡T(a◊…2≠û∂”x‰≤∑ÍA√â@÷ﬁ%öPYåVPﬁπ4≥◊ë0)–@ºu5p“c;cïêˇp¬2Í…ü¥›BËfçäünH«r∑Ÿo'‘cπ©¸Yà Yì‚ë#∞d_¸*Ä[QN<(ÇQ,´Op≠ä +(1≠J∑ù~]
BÈ±„íñ* ™r`“ÅT9˚Æ≤rÃ1áû +Ïﬂ‚–¸‰Õ∏G<zª‰˜“.e•  É∆$ŸQpÌOá© H(√|¢ú˝jú=≥∑˛+∞8#;3j≥˜îZç∞ø&e}~ªÑ_ª*G¬⁄/ ¶∏KîvåU·À™∞T]…Øçsã£∞@{G^-[$YÃ8∂g`·µ¥e$4´‚Æ¥>\ìœ3J≈ﬁ*áMYFê&V¬V,#N¨`FªrE3∫$⁄øsE“$∑ﬂ8Ù)•3≈ŒËó£·hÂsJI™XÎŸIM+!àTVH d9ç@±Ç˙ÈKñT(+ßêÆ‹§dg(˛J`¡ú√$»CTèJ¢:D˝=øAè=6÷ó©ÀI)öë“∞øKòA!°H˘YÍ^áÒ»[π˚ó4HÍ∑{!π˚œMIn—q!åI""uíÜñ„ L∫›6yºR≥Pœ>ÑÎa_∑4Oßsc&¿=Ë‚$‘JŸπX7]èª ØæPy˚´0ÌDçllÙJ#ìÇwï˝£\[ÊzºV…ÁÆœ'Q√˚¢Ôﬂh…ÏÒw>f™(µµ±r–>%t(‹jÛKmúBªrﬂ√6ßÍPÈ≥ˇ  ˇˇÏ]€rI}Á+
Ç¡ÚÜo¯¨a 4∂òUåçΩ∂`wcÜ©±4k[ZIléÿWﬁ˜xıwËOˆK∂≤Óó¨Íj]lC¨@ñ‘’’ŸŸUy9yR‡PÌÈöøÜ)ãY°36cB”ûµL]©)«(iÂdÈÑHl¬:h5u]êπ√eøñj~¬:õàÈåæX≥Eßﬂ<∞Kº⁄LŒ¢èL/√ˆ•¥Y5‡ûö=¢~∂º˛N°FGÅ∂ÅXÎ#Cæ9KVÊh≤O;m˛z›Êµ.äî8)óæSm-“Ü`¥`oS$∞kw,âàè|Åøu‰¡ØeÙÖî˛ú*	Ábo‡RÒ¡øLı;Î"G_òä√Erf∑{˛5z˚k£~“8áv_ÊÊËìWWˆ	œ6,ê∑n¯üŒûÀæ„=R•WBVÃhTóéπ[¥ñòJjx≤Ã«ù'":p&F`ú÷/ ∫ƒﬂ∑œ º∂@∫Û∆U,/ì_ˆ´:g6Ä∂∆tC•ßT)T—RFG]≥≥≠ŒyØÔ˛ÃåéwÑÔ+◊gÚ∆™µU&7s,c˛º≠ù∏ãD›ÙD≠^ñ±x^ø|‹Òˆ◊:ˆÁ|~,?ü'ãd-8<ü°sl|ñÜÙy˜É›zXbZªîÏÓ€7BÍ	3#Mmk2 ’G/A¢ﬁY;Îep>∫tÑ”“,ÿŒ0ÁOU)·}9˝°|˚¬SG};Ô9ãG®˙âzz˝ÙóJyªr KáÿS¥ÀÎÑe<•RàëÙr»˝ïÕ˚}⁄‹dÔ{ùObe£∑†7Äœ£›.ÿ≈˝ÂW q…\xıKHﬂ•ç’ê}jY±>Ö8Ò ‡o2Ü∂¡†n≠«˚5‹°§ü54È¡KïdK2
ÔÀ≠«ﬁyíH∂M¯çbÍÔá˚Œ ¬!ˇ˝˜∏Ü
¨ƒHÏx]kü∑Ê_≥ó1`ìzå≈$ª9√°HñÍiRÈ¥ÃF™9$HS%°ll
ÀTøç2CΩäSò™œµl¡m‹µUÿóáœ™Ø9∑≈.cÜ§≈Éó5ñ·ûBÊs@WŒ>^øPàylﬁÂ1¯ñ«‰Yì_Yóo—@wR5~õDR¸=*"xp}RÇU%PG3æ„©ÚO»oåk≠UXcTãñª*˜P_+Ô£±MiM1‘«©¶Í„!ka(÷¡]56H◊é˝™	÷æºN˜Âu_fûkiq¢¬jbGrÀà}$≠µ'Ÿ;+ÍÆïkádÔ]Â‡]µÚ∑àÅÊîJ≠⁄\!Î®ù3“Ïπıh£‹(0Ó[∏Xª.ïÜ◊˙[9v™∞ôs:Äé°t‘‹
m˜œóçàq¶H¶rFò#9æH‰ŸÑP¥cz◊ƒb∆SSDSnÒ¯¢1œ(ƒc¯⁄wM>X–∞tœ€¥Iı¨Œ÷ß“£„¡Û5r⁄iCÕÏ∏Ú“3P §¸Ï®¥¸ïn∑\}Cv™á5`˙(lŒ⁄u{J)œ4≤Jvu—èﬂQ
∫o´˚yaw[C{≥ÀΩ-|crê˘J¶˚&cktœ£Ó€™Ì™`ùKÔmËÜ≥ÆîœUÍœì˙GÍ©µF◊%ü1√ı≠ºëxÏŒÈ∂Ïã˚Ò™’:“ù†Ωcæ4†ˇú^V@ß$ùãJê+Œ+ƒﬂ‹}/Ww”Rñ©]%âô:¶-@2YsE‡‡À62ÏeKæÁöÁ[o®'nÊ≤œ§OG|ÙØÛŒ‡9fâo¯yõ£ÎèÌ≥64‚ x,îwUfiVg*Œ#Ï6svÔ˝ì™‰‚%oÙ£·uO3Ç±KtH·ÙKDsu†ÿ#‡¢Ç#≈‹a€˝=∫4œ3ƒ√Ø–ëœ≈tA@NMC#Ô‘èèÈC™é·¡K˜5¥Ãé"#ë¿˘Ána£ó3±ncÁbêª¶”Ck√-€{&BX |“Œ‡ÅàÏù„ë=˙y°»^Ïå™5ºhıl˙Z4∆Î5InÆÿBÌ‰¶LΩ†Öï´·FØ—N∂C	ˆåuÿåwë˙)Q!kﬂ⁄S∞ïR¶Ùu ıÒ
ñºä^±à`”…‰`†&LPbx–°^KÚ˙…cj„\¯≥˜ëô†»ß˚7[—Ë∂–•S]g±πÁà.. cIúôå∏Ej
I€®∂îÙ/s≈Ù¶sFz¨‹ünﬁ`8n9œBRaˆ"ˆ-“ﬁì.0òÂ»Õ7÷æ‚›2◊≈îÜ´$d7ÜΩ ì¯]EîÕÛ‡•∆œm
	GèÒÇàJ(rò´ºÌK<Ö+2@n]íÅûªık“À DódZ\ì]S¸°˜S—ŸbºDÍá>^_á÷á“≈yIúËBW‘Å∆„›Aƒº	ﬂﬂp$ô∑>i>™w;˝Á2È∆≤ô'zL0Ã™⁄´j3ÎÌ∑ô?¬∫xKÕN{÷,51-µUôÂÃGDö{õØ†˘ã	Jq’Vk8≤„ƒX1∆1ﬁÑπ ^ë£_Ú˜íW˛âR·Æ≠0*‹#ÍõâÀ»ªÓ‹€â∂O◊/øë∫9x‰1íÓÜüNx6˜ˆ~>®íü ‰ë‡j¡HZƒpŒS%àj®øÒiÒÈ™É;¿ºé5∑Û7kënf˛ÒêR‘Îà/∑ÖHRï/—“∆´AÄËàë}Í®Qûö‡cªÑ(b1∑=Ù+≤LÜéì~≈?—»ˆ+RJœˇÍá+´òN˛Æ„/2ììÏõÛÊú0a\ÿÙÒÖNù~x‘–<ªÁvÛº«∞lâ~_6âWê0Ø‹µÊô≥°ü˘álzg3ë âgîÆ…8ß”8„ƒì©_ ŸÊ¥7ˇ˘’Q|ÅÌ.OË˝íOÌÊ†µIéJ|DÆbG£Ù–¸UPªÅ	ECãyO˛ÀÌ—5´vÃ“»\KMæ;˙˙ªu∞¸R†9-7KS0]å›™πD-≤’0XÃ
2W…óCÏÖi≤–iL©{ﬂ}6"VëB7O¬0¯-%ÒÓæ®√Jü†ª–CeÙï¸Qkj∑õ¨	»I]T4ël  Ä¬É≈¥–ÿÎ"™¢Søˇ&Bçw°ª'Ôöﬁæ˘Õ∞}„úÖ≈~}®Yi{`¬:hVÚÂ’[º≤º9´h€$2>î`c
π÷´˜Ì¨·4ƒY1É_°	v‹	€ÅpìL*ÎÎÂàˇ˙∂∫ıyªø]ÆU¥W∞ª∑]ﬁ1ºÅ°Q°m˚ﬂﬁÍﬁæ†^]˚¨üW»g∫ÆÆºáµèÆÀO›Ãrˇ4í‡ÊeqgC˛˙¥~±¯	í⁄¬`5P‘µL}∏©í‚A0±M∫êÓ∏SS(@i≠]+aΩÜùÑ8Zı˘:¯ŸıÊèÖVüa”+–˜◊òÇK∑±˝˙i8wπ@ƒÛw{Uÿ†´¬≤*‡kfΩÄ‚ZzÈúT@"˛É.	©aPOb<ºñU‚àM„ 8+/≤2Ò™f"}MR‚§}õ÷ ‡xûÊ7Ü:è¨oÆﬂ ”/ß!ÂeLÿ™ﬂd›‘œ.±/#$¿€kL`€Ò5©9Ó yt±”Í•c›d∂N$a|}I!jéŸ˘3VF^âVë`«Û^ÚA
›KAüíÇ◊ûÂ≠,
’Nc∏ı`“;a~á[8ãpÖQÅù|®Ìpj¢”œ.#vïrË¯PìÜ∞j;’kc1TÉg*äb'ö"Ou¬.ä”Tœà§Z¬ÌÓ:Yı*Ñ$}–¸8l‘≥t≤T¶A#m8	ØﬂÓÏê≠É
¯À§≤]≠˘ÇAS|+Çé*_2X‚Ù<Ü5Â1ÄsÄªßóãœfÎ-¨√~Ë'&∆/∆ƒéÓÍ˙,N•ü¥Ü°EC6sÿ€9«à‰ó¨7ıªáIƒ¥eÄÜú¸6g·;ÈÂ40Xßç˝DëP∏áïÍc	ËUnqÁ"´ÎÙk:u·¶Bûˆ-‰£MÊ∏•¥F∞=7ŸØ"¡w£˜¯.˚n¸/‹qS[_ﬁSõÇ∫°ÆL[¢Zî*„xçvbâ¥[3∫©¯e∫ÚÂYﬂ°Ïá3úeü€≠oñ√°ª…Ô)∆f„Åƒùa»yßbÈèÆ·:°ø†Y˙mËÓ¿HB9´p¸¥6?%¬ï¬ˇí+°ùËê–R8äÂh«p√¡Ü°;¥›ôXà%tÙ’|`‡@ÓmŒ–òÓO(¯[®Ï9pPz˘s`Äî2Ë‡π” °áßñE´√É›Ìn∞]„Ñx*U
2ÖJC¥ã5{2x”„ﬂ‚√1V-v`∞…j≤É≠ÕV√‹µ6l?@f≥ÈÖhËªf◊,¶ÔuRk3Ø˚8µ]»≥•«‰È“*>ÕªÙpL÷må¿h\O{*Un»ŸÛep/Ãâ¢á4&?Ln2∫¶∆V-ÊÛ%ÚTË`t›ÑyÅ	6®ü_Ä,>äé…çL€æ≠Ù›YÉ‘y˚Ÿ—WÚyt›Î‰DÇnYÈftœ”-	ﬂÅ22f˚œXßT)A!≠R‰˜„ËUMË“k≠Kµ◊‰MÁÙCèÅd˙µ≤†€yü∑}[Pá M-ù €vﬁ˝ºˇ›(ÿıPE.íg 'jN Ê§”;âT”≈ˆZ≥ICÅÑ‚]Rµ€Ó.ﬁÙëúÇ¢Ñ≠™T=–d‚≈‘¿h¡Q‹‰˙aÅ¥H∑{∫†˜ƒoŸÍ∫¡’E!æçFå±∆®∆-ﬂ·2É~8—V∑zì[Îè›dïƒŒw°+6«£“2›ÔÁ∆˙aKø˚‹œ]´≤Ú∆‰˚ŸttAíV›ëÏ˚—Ù√og©1;µ›≤≠dL•òjômΩ∆P˝£ﬁ∫¨ìΩ%R⁄¶3m0(+ˇo5≈µá£Â¶í,Bı¬˜Ω0VÔn›∫ƒ∞yåﬁD(Ω©‡Ù&EÍ%ƒÊ—ùO„ÁËÀé†cﬂ}ªS´ÓÔT»vÖÏÔîﬂíÌ9Y¸ÃRΩ•◊’ù⁄¡ËÀ!9¨T∑jºÛ∆~˘ÄVkïy§BzÍ°8Dì ü.Ω”`%ñµfÈÈÛû OÎ¸{ÿu-ï˛d `™µ∏ˆƒÖe©‚
újhd∑Yj\‰∑UûZ^œ|åÙ.|)8qÉ§ó∫L Õ6Ï+ÃÏb|oætóÇ5=.¡õ~•_*£sÉ|}F¢›ﬂjeçf@˚‡u[jü5NŒõYüç∂Å‰>W\.ıYå¢πk»ÅKF´∏¬fâ|qÛ§“˘–πàñQYr˛8T‚åW('Y‰ãuzî˚ï8€|ÓQ°æºKKKHwq[ﬁÁp{xmû›◊2÷BˇΩ/hF@·Ú'˝>ZÎmmÎía¡zz‡dÍÂ64>YÃ«ÍÍW§Jêà¬Ï_á
nsıû?PÍëçF=í_è¥≥‡Î¯õ   Rp}Ω∑W´DHDΩ"}-Ñ£«_≈)¶à†OÅ3‚zøõ…î@Ùw<ˇ$p˘…yMÄL˜Ö1ÔtÅıÿ €3¯ﬂ)ÉsúmﬂÑü¸6gˆöD¡≥ƒÊ[ü—á˝Í}˝  ˇˇ C”