import {
  BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from "recharts";
import React, { useState, useEffect, useRef, cloneElement, useCallback, useMemo } from "react";
import {
  Shield, Home, BookOpen, AlertTriangle, Slash, BarChart2, BarChart3, CheckCircle, RefreshCcw, User,
  MapPin, Clock, ChevronRight, ChevronLeft, ChevronDown, PlusCircle, Edit2, UserPlus, FolderTree,
  Move, TrendingDown, TrendingUp, Triangle, Users, Settings, Plus, Sparkles, FileText, Filter,
  Search, Trash2, ChartArea, FileDown, ClipboardCheck, Activity, Newspaper, ShieldCheck, BrainCircuit,
  Award, Camera, Timer, History, Edit, Lock, Globe, Calendar, Zap, Wind, Flame, Lightbulb,
  ArrowLeft, ArrowRight, ShieldAlert, Book, HelpCircle, Scale, ExternalLink, AlertOctagon, Mic,
  MessageSquare, Square, Play, Pause, Circle, RotateCcw, Cpu, XCircle, Bell, TriangleAlert,
  Moon, Sun, Trophy, Sliders, PanelLeftOpen, PanelLeftClose, LogOut, Send, Eye, Megaphone,
  Info, Mail, Monitor, Smartphone, Wifi, WifiOff, RefreshCw, FolderOpen, Paperclip, ChevronUp,
  Upload, X, Target, Check, Layers, CheckCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  Site, AuditSection, Sensibilisation, Evenement, Avertissement, StatsHeures, Travailleur, Audit,
  PlanAction, UserProfile, Anomaly, EmergencyAlert, Take5, VehicleCheck, EnvMonitoring, LockedMonth,
  LegalReference, LawCategory, SafetyFlash, SafetyToolTemplate, EnrichedSafetyTheme, SafetyQuizQuestion,
  Witness, RisqueRegistre, ObjectifCible, NiveauProbabilite, NiveauGravite, VLEP, SiteConfig,
  ChecklistItemConfig, AuditPointage, PointageExplanation, PlannedDay, DialogueEditLog, HierarchyCategory,
  MessageOfficiel, MessageReponse, IsoNorme, IsoScoreStatus, IsoClauseScore, IsoScoreResult, HseWeeklyReport,
  IsoObligation, ObligationFrequence, ObligationStatut, ObligationEcheance, DocumentIso, DocCategorie,
  DocStatut, RevueDirection, DecisionRevueDirection, EvenementLog
} from "../types";
import { db, SecurityThreat, BannedUser } from "../lib/db";
import { sanitizeInput, detectThreat, validateImageFile, buildThreatReport } from "../lib/security";
import { auth, db as firestore, storage } from "../lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { doc, onSnapshot, collection } from "firebase/firestore";
import { PDFDownloadLink } from "./PDFDownloadLink";
import { ISO_DETAILS } from "../constants/isoData";
import { ISO_CLAUSES_MAP, getIsoScoreStatus, getIsoScoreColor, getIsoScoreLabel } from "../constants/isoMapping";
import { DOCUMENTS_OBLIGATOIRES, getDocumentsManquants, DocumentTemplate, calculerDateRevision } from "../constants/documentsObligatoires";
import { LAWS_DATA } from "../constants/laws";
import { VLEP_DATA } from "../constants/vlep";
import { SAFETY_FLASHES, SAFETY_TOOLS, ENRICHED_THEMES } from "../constants/safetyCulture";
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
} from "../lib/pdf";
import { Pagination } from "./CommonUI";
import bannerExcellence from "../assets/images/Banner excellence.jpg";
import { getCurrentLocalDateTimeString } from "../lib/dateUtils";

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

export function AuditModule({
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
  const [filterPortee, setFilterPortee] = useState<string>("TOUS");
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

  // Calcul des retards de rotation croisée trimestrielle (90 jours) par site
  const rotationDelays = useMemo(() => {
    const active = audits.filter(a => !a.deleted);
    const now = new Date().getTime();
    const delays: { site: Site; message: string; daysAgo?: number }[] = [];

    SITES.forEach(s => {
      // Recherche des audits croisés réels pour ce site (créateur extérieur ou direction centrale)
      const crossAudits = active
        .filter(a => a.site === s && a.createurSite !== undefined && (a.createurSite === 'TOUS' || a.createurSite !== s))
        .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

      if (crossAudits.length === 0) {
        delays.push({ site: s, message: "aucun audit croisé enregistré" });
      } else {
        const lastDate = new Date(crossAudits[0].date).getTime();
        if (!isNaN(lastDate)) {
          const diffDays = Math.floor((now - lastDate) / (1000 * 60 * 60 * 24));
          if (diffDays > 90) {
            delays.push({ site: s, message: `dernier audit croisé il y a ${diffDays} jours`, daysAgo: diffDays });
          }
        }
      }
    });

    return delays;
  }, [audits]);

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

  const isAuthorizedValidator = ['ADMIN_HSE', 'DIRECTEUR', 'CHEF_SITE', 'SUPERVISEUR'].includes(user?.role) || (user as any)?.role === 'SUPER_ADMIN';

  const handleValiderAudit = async (a: Audit) => {
    const currentUser = db.getCurrentUser() || user;
    const uid = (currentUser as any)?.uid || currentUser?.id || (user as any)?.uid || user?.id || "admin-valideur";
    const nom = currentUser?.name || user?.name || "Responsable HSE";
    const date = new Date().toISOString().slice(0, 10);

    try {
      await db.updateAudit(a.id, {
        valideParUid: uid,
        valideParNom: nom,
        dateValidation: date
      });
      setAudits(db.getAudits());
      setNotification({
        show: true,
        message: "Audit validé et clôturé (ISO 9001 §8.6)",
        description: `L'audit du chantier "${a.chantier || 'N/A'}" a été validé formellement par ${nom}.`,
        type: "success"
      });
    } catch (err) {
      console.error("Erreur validation audit:", err);
      setNotification({
        show: true,
        message: "Erreur lors de la validation",
        description: "Impossible d'enregistrer la validation de l'audit.",
        type: "error"
      });
    }
  };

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
      if (filterPortee === "TOUS") return true;
      const p = a.portee || "SECURITE";
      return p === filterPortee;
    })
    .filter((a) => {
      const query = searchQuery.toLowerCase();
      return (
        a.auditeur.toLowerCase().includes(query) ||
        (a.secteur || "").toLowerCase().includes(query) ||
        (a.chantier || "").toLowerCase().includes(query) ||
        (a.objetVisite || "").toLowerCase().includes(query) ||
        (a.typeTravaux || "").toLowerCase().includes(query) ||
        (a.personnesRencontrees || "").toLowerCase().includes(query) ||
        (a.poste || "").toLowerCase().includes(query)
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

        {/* Filtre par Portée d audit */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mr-1">Portée :</span>
          {[
            { id: "TOUS", label: "TOUTES PORTÉES", color: "bg-slate-900" },
            { id: "SECURITE", label: "SÉCURITÉ SST", color: "bg-emerald-600" },
            { id: "QUALITE", label: "QUALITÉ (ISO 9001)", color: "bg-purple-600" },
            { id: "ENVIRONNEMENT", label: "ENVIRONNEMENT (ISO 14001)", color: "bg-teal-600" },
            { id: "MULTIPLE", label: "MULTIDISCIPLINAIRE", color: "bg-amber-600" }
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setFilterPortee(p.id)}
              className={`px-2.5 py-1 rounded-xl text-[8px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                filterPortee === p.id
                  ? p.color + " text-white shadow-xs"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher par Animateur, Secteur, Chantier, Travaux, Équipe..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-5 py-3 text-xs bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-hydro/30 transition-all text-slate-800"
          />
        </div>
      </div>

      <div className="space-y-4">
        {/* Bandeau d'alerte Rotation Trimestrielle Croisée (ISO 19011) */}
        {rotationDelays.length > 0 && subTab === "active" && (
          <div className="p-5 bg-amber-500/10 border border-amber-500/30 rounded-[2.5rem] flex items-start gap-4 shadow-sm">
            <div className="p-2.5 bg-amber-500 text-white rounded-2xl shadow-sm shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="flex-1 space-y-1">
              <h4 className="text-xs font-black text-amber-950 uppercase tracking-wider flex items-center gap-2">
                Rotation d'audit croisé en retard (Exigence Trimestrielle ISO 19011)
              </h4>
              <p className="text-[11px] font-semibold text-amber-900 leading-relaxed">
                {rotationDelays.map((r, idx) => (
                  <span key={r.site}>
                    <strong className="font-black text-amber-950">{r.site}</strong> ({r.message})
                    {idx < rotationDelays.length - 1 ? ", " : ""}
                  </span>
                ))}
              </p>
            </div>
          </div>
        )}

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
                    <span className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ml-1 ${
                      (a.portee || "SECURITE") === "QUALITE"
                        ? "bg-purple-100 text-purple-700 border border-purple-200"
                        : (a.portee || "SECURITE") === "ENVIRONNEMENT"
                          ? "bg-teal-100 text-teal-700 border border-teal-200"
                          : (a.portee || "SECURITE") === "MULTIPLE"
                            ? "bg-amber-100 text-amber-800 border border-amber-200"
                            : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                    }`}>
                      {(a.portee || "SECURITE") === "QUALITE"
                        ? "Qualité"
                        : (a.portee || "SECURITE") === "ENVIRONNEMENT"
                          ? "Environnement"
                          : (a.portee || "SECURITE") === "MULTIPLE"
                            ? "Multi-domaines"
                            : "SST / Sécurité"}
                    </span>
                    {a.valideParNom && (
                      <span className="text-[8px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-1 rounded-full uppercase tracking-widest ml-1 inline-flex items-center gap-1">
                        <CheckCheck className="w-3 h-3 text-emerald-700" />
                        Validé par {a.valideParNom}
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

                      {/* Validation formelle & Clôture (ISO 9001:2015 Clause 8.6) */}
                      {!a.valideParUid && isAuthorizedValidator ? (
                        <div className="pt-1 font-sans">
                          <button
                            onClick={() => handleValiderAudit(a)}
                            className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-xs"
                          >
                            <CheckCheck className="w-3.5 h-3.5" /> Valider et clôturer (ISO 9001 §8.6)
                          </button>
                        </div>
                      ) : a.valideParNom ? (
                        <div className="pt-1 font-sans flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-[9px] font-black uppercase tracking-wider text-emerald-800">
                          <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Validé par {a.valideParNom} {a.dateValidation ? `le ${new Date(a.dateValidation).toLocaleDateString('fr-FR')}` : ''}</span>
                        </div>
                      ) : null}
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

export function AuditDetailModal({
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

export function AuditForm({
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
  const [objectifAudit, setObjectifAudit] = useState<string>(
    auditToEdit?.objectifAudit || "",
  );
  const [travaux, setTravaux] = useState<string>(
    auditToEdit
      ? auditToEdit.typeTravaux || ""
      : "Forage (relevage des bosses)",
  );
  const [date, setDate] = useState<string>(
    auditToEdit ? auditToEdit.date : getCurrentLocalDateTimeString(),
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
    const validSecteurs = config.secteurs || [];
    if (site === "SMI") {
      setSecteur(validSecteurs.includes("IMITER 1") ? "IMITER 1" : (validSecteurs[0] || ""));
      setChantier("1328 AC, 1203 AC");
      setPersonnes("Un mineur et son aide (Mr.Imaghri et Mr.Ouhdi)");
      setObjet("Contrôle des terrains et sensibilisations");
      setTravaux("Forage (relevage des bosses)");
    } else {
      const defaultSecteur = validSecteurs[0] || "";
      setSecteur(defaultSecteur);
      setChantier("Chantier Principal");
      setPersonnes("");
      setObjet("Visite de sécurité terrain");
      setTravaux("Forage / Abattage");
    }
  }, [site]);

  // Helper to get the relevant checklist points for the current portee
  const getChecklistForPortee = (config: SiteConfig, currentPortee: 'SECURITE' | 'QUALITE' | 'ENVIRONNEMENT' | 'MULTIPLE'): ChecklistItemConfig[] => {
    if (currentPortee === 'QUALITE') {
      return (config.checklistQualite && config.checklistQualite.length > 0)
        ? config.checklistQualite
        : (config.checklist || []);
    }
    if (currentPortee === 'ENVIRONNEMENT') {
      return (config.checklistEnvironnement && config.checklistEnvironnement.length > 0)
        ? config.checklistEnvironnement
        : (config.checklist || []);
    }
    if (currentPortee === 'MULTIPLE') {
      const combined = [
        ...(config.checklist || []),
        ...(config.checklistQualite || []),
        ...(config.checklistEnvironnement || []),
      ];
      return combined.length > 0 ? combined : (config.checklist || []);
    }
    return config.checklist || [];
  };

  // 2. Compute dynamic checklist compilation and keep chantiers in sync
  useEffect(() => {
    if (isEdit && firstMount.current) {
      firstMount.current = false;
      return;
    }
    const config = db.getSiteConfig(site);
    const activeChs = chsSeparated();
    const checklistToUse = getChecklistForPortee(config, portee);
    const compiled = compileChecklistToSections(
      checklistToUse,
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
  }, [site, secteur, chantier, portee]);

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
    const checklistToUse = getChecklistForPortee(config, portee);
    const compiled = compileChecklistToSections(
      checklistToUse,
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
        objectifAudit: objectifAudit.trim(),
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
      const currentUser = db.getCurrentUser();
      db.addAudit({
        id: auditId,
        site,
        secteur: secteur,
        chantier,
        personnesRencontrees: personnes,
        objetVisite: objet,
        objectifAudit: objectifAudit.trim(),
        typeTravaux: travaux,
        date,
        auditeur,
        score,
        sections,
        synced: false,
        poste,
        portee,
        pointages: pointagesList,
        createurUid: currentUser?.id,
        createurSite: currentUser?.site,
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
            Portée de l'audit
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800 uppercase"
            value={portee}
            onChange={(e) => setPortee(e.target.value as any)}
          >
            <option value="SECURITE">SANTÉ & SÉCURITÉ AU TRAVAIL (ISO 45001)</option>
            <option value="QUALITE">MANAGEMENT DE LA QUALITÉ (ISO 9001)</option>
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

        <div className="space-y-1 md:col-span-2">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1 flex items-center justify-between">
            <span>Objectif de l'audit (distinct de la portée — Clause 9.2.2)</span>
            <span className="text-[8px] text-emerald-600 lowercase font-bold">Exigence ISO 14001:2026 / 45001 / 9001</span>
          </label>
          <input
            type="text"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-medium text-slate-800 placeholder:text-gray-400"
            placeholder="Ex: Vérifier la conformité des contrôles opérationnels à la clause 8.1 — pas juste 'auditer le secteur X'"
            value={objectifAudit}
            onChange={(e) => setObjectifAudit(e.target.value)}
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

