import { compressImage } from "./SettingsModule";
import { BirdPyramidWidget, HistoryView } from "./SafetyCultureComponents";
import { EvenementReportModal, GRAVITE_LABELS } from "./EvenementReportModal";
import React, { useState, useEffect, useRef, cloneElement, useCallback } from "react";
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
  Upload, X, Target, Check, Layers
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
import { DemandeSuppressionModal } from "./DemandeSuppressionModal";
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
import { getTodayLocalDateString, getCurrentLocalTimeString } from "../lib/dateUtils";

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
  "Travail en hauteur sur échelles et plateformes",
  "Manutention manuelle et ergonomie en milieu exigu",
  "Risques liés aux convoyeurs et points rentrants",
  "Signalisation et communication au fond (Radio/Codes)",
  "Lutte contre la poussière : Abattage et Arrosage",
  "Premiers secours en milieu souterrain",
  "Gestion des huiles usagées et des déversements",
  "Vérification des engins avant poste (Prise en main)",
  "Consignes en cas de perte de visibilité (Fumée/Poussière)",
  "Sécurité du personnel en zone de tir",
  "Gestion des déchets et propreté des galeries",
];

export function EvenementModule() {
  const user = db.getCurrentUser();
  const isUserAdmin = !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));
  const defaultSite = isUserAdmin ? "TOUS" : (user?.site || "SMI");

  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Evenement | null>(null);
  const [viewHistory, setViewHistory] = useState<Evenement | null>(null);
  const [viewingReport, setViewingReport] = useState<Evenement | null>(null);
  const [items, setItems] = useState<Evenement[]>(db.getEvenements());
  const [deleteTarget, setDeleteTarget] = useState<Evenement | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 3500);
  };
  const [filterSite, setFilterSite] = useState<string>(defaultSite);
  const [search, setSearch] = useState("");

  // Fermeture du formulaire : protège une saisie non enregistrée
  const [formDirty, setFormDirty] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const closeForm = () => {
    setConfirmClose(false);
    setFormDirty(false);
    setShowForm(false);
    setEditingItem(null);
  };
  const requestCloseForm = () => {
    if (formDirty) setConfirmClose(true);
    else closeForm();
  };

  const refresh = () => setItems(db.getEvenements());

  const normalizeText = (t?: string | null): string =>
    (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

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
    // db.onChange renvoie une fonction de désinscription (évite l'accumulation d'écouteurs)
    const off: any = db.onChange(refresh);
    return () => {
      if (typeof off === "function") off();
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const filteredItems = items
    .filter((item) => {
      // Non-admins are strictly locked to their site and can never bypass it
      if (!isUserAdmin) {
        return item.site === (user?.site || "SMI");
      }
      return filterSite === "TOUS" || item.site === filterSite;
    })
    .filter((item) => {
      const q = normalizeText(search);
      if (!q) return true;
      return (
        normalizeText(item.localisation).includes(q) ||
        normalizeText(item.nom).includes(q) ||
        normalizeText(item.prenom).includes(q) ||
        normalizeText(item.type).includes(q) ||
        normalizeText(item.causeDirecte).includes(q) ||
        normalizeText(item.equipement).includes(q)
      );
    })
    .sort((a, b) => `${b.date || ""} ${b.heure || ""}`.localeCompare(`${a.date || ""} ${a.heure || ""}`));

  const toggleStatut = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (item && item.planAction) {
      // Vocabulaire unique avec le module Plans d'Actions : TERMINE (l'ancien « FAIT » est reconnu)
      const done = (item.planAction.statut as string) === "TERMINE" || (item.planAction.statut as string) === "FAIT";
      if (done && !isUserAdmin) {
        showToast("🔒 Action clôturée : seul un administrateur HSE peut la rouvrir.");
        return;
      }
      const updates = done
        ? { statut: "A FAIRE" as const, clotureDate: "", cloturePar: "", commentaireCloture: "" }
        : { statut: "TERMINE" as const, cloturePar: user?.name || "", clotureDate: getTodayLocalDateString() };
      // Mise à jour locale immédiate ; l'envoi au serveur continue en arrière-plan
      db.updatePlanAction(item.planAction.id, updates).catch((e) => console.warn("Envoi du plan en attente :", e));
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
        <React.Fragment key={`${filterSite}|${search}`}>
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
                    {isUserAdmin &&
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
                      const isEditable = isUserAdmin || elapsed <= 48;
                      if (!isEditable) {
                        return (
                          <button
                            onClick={() => showToast("🔒 Modification verrouillée après 48h. Seul l'administrateur HSE peut modifier ce rapport.")}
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
                    {isUserAdmin && (
                      <button
                        onClick={() => setDeleteTarget(item)}
                        className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-600 hover:text-white transition-all shadow-sm cursor-pointer"
                        title="Supprimer le rapport d'accident"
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
                  {item.causeDirecte ? `"${item.causeDirecte}"` : "Description des faits non renseignée"}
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
                          (item.planAction.statut as string) === "TERMINE" || (item.planAction.statut as string) === "FAIT"
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "bg-white border-gray-300 text-gray-500"
                        }`}
                      >
                        {(item.planAction.statut as string) === "TERMINE" || (item.planAction.statut as string) === "FAIT"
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
                  <BookOpen className="w-3.5 h-3.5" /> Consulter l'Étude
                </button>
                <span className="text-[8px] font-bold text-gray-400 font-mono tracking-wide">
                  Survenu le {item.date} • {item.heure}
                </span>
              </div>

              <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity pointer-events-none">
                <AlertTriangle className="w-24 h-24" />
              </div>
            </motion.div>
          )}
        />
        </React.Fragment>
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
              <div className="sticky top-0 z-10 p-4 flex flex-col items-end gap-3">
                <button
                  onClick={requestCloseForm}
                  aria-label="Fermer la saisie"
                  className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black"
                >
                  ✕
                </button>
                {confirmClose && (
                  <div className="w-full max-w-xl p-4 bg-white border border-amber-300 rounded-2xl shadow-xl space-y-3">
                    <p className="text-xs font-bold text-slate-800">
                      Les informations saisies ne sont pas enregistrées et seront perdues si vous quittez.
                    </p>
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setConfirmClose(false)}
                        className="px-4 py-2.5 bg-slate-900 text-white font-black rounded-xl text-[10px] uppercase"
                      >
                        Continuer la saisie
                      </button>
                      <button
                        type="button"
                        onClick={closeForm}
                        className="px-4 py-2.5 bg-red-100 text-red-700 font-black rounded-xl text-[10px] uppercase"
                      >
                        Quitter sans enregistrer
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <EvenementForm
                initialData={editingItem || undefined}
                onDirtyChange={setFormDirty}
                onSuccess={() => {
                  refresh();
                  closeForm();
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
            isEditable={isUserAdmin || getElapsedHours(viewingReport) <= 48}
            generatePDF={generateEvenementPDF}
          />
        )}
      </AnimatePresence>

      {/* MODAL DE SUPPRESSION SÉCURISÉE */}
      {deleteTarget && (
        <DemandeSuppressionModal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          collection="evenements"
          recordId={deleteTarget.id}
          libelle={`Rapport Événement : ${deleteTarget.type} (${deleteTarget.date})`}
          site={deleteTarget.site}
          currentUser={user}
          onDirectDelete={async () => {
            const ok = await db.deleteEvenement(deleteTarget.id);
            if (ok) {
              refresh();
            }
            return ok;
          }}
          onSuccess={(msg) => {
            showToast(msg);
            refresh();
          }}
        />
      )}

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-[300] bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 text-xs font-bold flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
export function EvenementForm({
  onSuccess,
  initialData,
  onDirtyChange,
}: {
  onSuccess: () => void;
  initialData?: Evenement;
  onDirtyChange?: (dirty: boolean) => void;
}) {
  const [workers] = useState<Travailleur[]>(db.getTravailleurs());
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const formUser = db.getCurrentUser();
  const formIsAdmin = !!(formUser && (formUser.role === "ADMIN_HSE" || (formUser as any).actualRole === "SUPER_ADMIN" || (formUser as any).actualRole === "ADMIN"));
  // Un utilisateur non administrateur déclare uniquement pour son propre chantier
  const lockedSite: Site | null = formIsAdmin ? null : ((formUser?.site as Site) || "SMI");

  const [manualWorkerMode, setManualWorkerMode] = useState(() => {
    if (!initialData) return false;
    const initialNom = (initialData.nom || "").trim().toLowerCase();
    const initialPrenom = (initialData.prenom || "").trim().toLowerCase();
    if (!initialNom && !initialPrenom) return true;
    return !workers.filter(w => w.site === initialData.site && w.actif !== false).some(w => {
      const wNom = (w.nom || "").trim().toLowerCase();
      const wPrenom = (w.prenom || "").trim().toLowerCase();
      return wNom === initialNom && wPrenom === initialPrenom;
    });
  });
  
  const [registreRisques, setRegistreRisques] = useState<RisqueRegistre[]>([]);

  useEffect(() => {
    setRegistreRisques(db.getRegistreRisques());
  }, []);

  const [data, setData] = useState<Partial<Evenement>>(() => {
    if (initialData) {
      return {
        ...initialData,
        nom: initialData.nom || "",
        prenom: initialData.prenom || "",
        localisation: initialData.localisation || "",
        date: initialData.date || getTodayLocalDateString(),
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
        travailleursConsultes: initialData.travailleursConsultes || "",
        risqueReevalueId: initialData.risqueReevalueId || "",
      };
    }
    return {
      type: "ACCIDENT",
      site: lockedSite || "SMI",
      gravite: 1,
      estLTA: false,
      date: getTodayLocalDateString(),
      heure: getCurrentLocalTimeString(),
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
      travailleursConsultes: "",
      risqueReevalueId: "",
    };
  });

  const [newWitness, setNewWitness] = useState<Partial<Witness>>({
    nomComplet: "",
    fonction: "",
    matricule: "",
    telephone: "",
    statut: "En attente",
  });

  const [witnessError, setWitnessError] = useState<string | null>(null);

  // Prévient la fenêtre parente qu'une saisie est en cours (protection contre la fermeture accidentelle)
  const initialSnapshot = useRef<string>(JSON.stringify(data));
  useEffect(() => {
    if (onDirtyChange) {
      onDirtyChange(
        JSON.stringify(data) !== initialSnapshot.current || (newWitness.nomComplet || "").trim() !== "",
      );
    }
  }, [data, newWitness.nomComplet]);

  const addWitness = () => {
    const nomComplet = sanitizeInput(newWitness.nomComplet || "").trim();
    if (!nomComplet) {
      setWitnessError("Le nom du témoin est obligatoire.");
      return;
    }
    setWitnessError(null);
    const witness: Witness = {
      id: crypto.randomUUID(),
      nomComplet,
      fonction: sanitizeInput(newWitness.fonction || "").trim(),
      matricule: sanitizeInput(newWitness.matricule || "").trim(),
      telephone: sanitizeInput(newWitness.telephone || "").trim(),
      statut: (newWitness.statut as any) || "En attente",
    };
    setData((prev) => ({ ...prev, temoins: [...(prev.temoins || []), witness] }));
    setNewWitness({
      nomComplet: "",
      fonction: "",
      matricule: "",
      telephone: "",
      statut: "En attente",
    });
  };

  const removeWitness = (id: string) => {
    setData((prev) => ({
      ...prev,
      temoins: (prev.temoins || []).filter((w) => w.id !== id),
    }));
  };

  // Seuls les travailleurs actifs du chantier choisi sont proposés
  const siteWorkers = workers.filter((w) => w.site === data.site && w.actif !== false);
  const selectedWorker = siteWorkers.find(
    (w) =>
      (w.nom || "").trim().toLowerCase() === (data.nom || "").trim().toLowerCase() &&
      (w.prenom || "").trim().toLowerCase() === (data.prenom || "").trim().toLowerCase(),
  );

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
      reader.onerror = () => {
        setFormError("ERREUR : la photo n'a pas pu être lue. Réessayez.");
      };
      reader.onloadend = () => {
        if (reader.error) return;
        const rawResult = reader.result as string;
        compressImage(rawResult)
          .then((compressedResult) => {
            // Mise à jour fonctionnelle : ne réécrit pas ce qui a été saisi pendant la compression
            setData((prev) => ({ ...prev, photo: compressedResult }));
          })
          .catch(() => {
            setFormError("ERREUR : la photo n'a pas pu être traitée. Réessayez.");
          });
      };
      reader.readAsDataURL(file);
    }
  };

  // Sélection par identifiant : fonctionne aussi pour les prénoms composés
  const handleWorkerSelect = (workerId: string) => {
    const w = siteWorkers.find((x) => x.id === workerId);
    if (!w) {
      setData((prev) => ({ ...prev, prenom: "", nom: "" }));
      return;
    }
    setData((prev) => ({ ...prev, prenom: w.prenom, nom: w.nom }));
  };

  const todayStr = getTodayLocalDateString();

  // Contrôle de la saisie : renvoie un message d'erreur, ou null si tout est valide
  const validate = (): string | null => {
    if (!(data.nom || "").trim()) return "ERREUR : Le nom de la personne concernée est obligatoire.";
    if (!data.date) return "ERREUR : La date de l'événement est obligatoire.";
    if (data.date > todayStr) return "ERREUR : La date de l'événement ne peut pas être dans le futur.";
    if (data.date === todayStr && data.heure && data.heure > getCurrentLocalTimeString()) {
      return "ERREUR : L'heure de l'événement ne peut pas être dans le futur.";
    }
    if (!(data.localisation || "").trim()) return "ERREUR : La localisation précise est obligatoire.";
    if (!(data.causeDirecte || "").trim()) return "ERREUR : La description des faits est obligatoire.";
    if (data.type === "ACCIDENT" && data.estLTA && !(Number(data.joursPerdus) >= 1)) {
      return "ERREUR : Un accident avec arrêt doit déclarer au moins 1 jour perdu.";
    }
    const pa = data.planAction;
    const planDesc = (pa?.description || "").trim();
    const planResp = (pa?.responsable || "").trim();
    const planDelai = pa?.delai || "";
    if (planDesc || planResp || planDelai) {
      if (!planDesc) return "ERREUR : Plan d'action incomplet : décrivez l'action à entreprendre.";
      if (!planResp) return "ERREUR : Plan d'action incomplet : le responsable est obligatoire.";
      if (!planDelai) return "ERREUR : Plan d'action incomplet : le délai est obligatoire.";
      if (planDelai < (data.date as string)) return "ERREUR : Le délai du plan d'action ne peut pas précéder la date de l'événement.";
    }
    return null;
  };

  const handleSave = async () => {
    setFormError(null);
    const err = validate();
    if (err) {
      setFormError(err);
      return;
    }

    setIsSaving(true);
    try {
      const eventId = initialData?.id || crypto.randomUUID();
      const planDesc = sanitizeInput(data.planAction?.description || "").trim();
      const gravite = data.gravite as number;

      const newItem: Evenement = {
        id: eventId,
        type: data.type as any,
        site: (lockedSite || data.site) as Site,
        nom: sanitizeInput(data.nom || "").trim(),
        prenom: sanitizeInput(data.prenom || "").trim(),
        localisation: sanitizeInput(data.localisation || "").trim(),
        date: data.date!,
        heure: data.heure!,
        causeDirecte: sanitizeInput(data.causeDirecte || "").trim(),
        causeRacine: sanitizeInput(data.causeRacine || "").trim(),
        gravite,
        estLTA: data.type === "ACCIDENT" ? !!data.estLTA : false,
        joursPerdus:
          data.type === "ACCIDENT" && data.estLTA
            ? Math.max(1, Number(data.joursPerdus) || 1)
            : 0,
        typeLesion: data.typeLesion || "",
        partieCorps: data.partieCorps || "",
        ishikawaMatiere: sanitizeInput(data.ishikawaMatiere || "").trim(),
        ishikawaMateriel: sanitizeInput(data.ishikawaMateriel || "").trim(),
        ishikawaMilieu: sanitizeInput(data.ishikawaMilieu || "").trim(),
        ishikawaMethode: sanitizeInput(data.ishikawaMethode || "").trim(),
        travailleursConsultes: sanitizeInput(data.travailleursConsultes || "").trim() || undefined,
        risqueReevalueId: data.risqueReevalueId || undefined,
        equipement: sanitizeInput(data.equipement || "").trim(),
        photo: data.photo || undefined,
        // Les dictées audio ne sont plus proposées ; une éventuelle dictée déjà enregistrée est conservée telle quelle
        descriptionAudio: initialData?.descriptionAudio,
        temoins: data.temoins || [],
        statut: (initialData?.statut as any) || "OUVERT",
        planAction: planDesc
          ? ({
              id: initialData?.planAction?.id || crypto.randomUUID(),
              originId: eventId,
              originType: "INCIDENT",
              site: (lockedSite || data.site) as Site,
              description: planDesc,
              responsable: sanitizeInput(data.planAction?.responsable || "").trim(),
              delai: data.planAction?.delai as string,
              statut: initialData?.planAction?.statut || "A FAIRE",
            } as any)
          : null,
        synced: false,
        history: initialData?.history || [],
        createdAt: initialData?.createdAt || new Date().toISOString(),
      };

      // L'enregistrement local est immédiat ; l'envoi au serveur peut être lent ou impossible (mine) :
      // on n'attend donc le serveur que 2,5 s au maximum avant de refermer le formulaire.
      const op = initialData ? db.updateEvenement(initialData.id, newItem) : db.addEvenement(newItem);
      op.catch((e) => console.warn("Envoi serveur de l'événement en attente :", e));
      await Promise.race([op, new Promise<void>((resolve) => setTimeout(resolve, 2500))]);

      // Alerte automatique gravité >= 4 → tous les sites : une seule alerte par accident (identifiant fixe),
      // mise à jour si la gravité ou le lieu changent. Aucun nom de personne n'est diffusé.
      if (gravite >= 4) {
        const alertId = `alert-evt-${eventId}`;
        const niveau = gravite >= 5 ? "CRITIQUE" : "URGENT";
        const message = `⚠️ ALERTE SÉCURITÉ INTER-SITES (${newItem.site}) : accident de niveau ${gravite}/5 (${GRAVITE_LABELS[gravite]}) signalé à ${newItem.localisation}. Type de lésion : ${newItem.typeLesion || "Non défini"}. Rappel des consignes à toutes les équipes.`;
        const existing = db.getEmergencyAlerts().find((al) => al.id === alertId);
        if (!existing || existing.message !== message || existing.niveau !== niveau) {
          db.upsertEmergencyAlert({
            id: alertId,
            site: "TOUS",
            message,
            date: newItem.date,
            emetteur: "Alerte automatique — Flash Accident",
            niveau,
          } as any).catch((e) => console.warn("Alerte inter-sites en attente d'envoi :", e));
        }
      }

      // Rapport PDF généré à la déclaration (pas à chaque modification : le bouton PDF reste disponible)
      if (!initialData) {
        Promise.resolve(generateEvenementPDF(newItem)).catch((e) => console.warn("Génération PDF impossible :", e));
      }
      onSuccess();
    } catch (e: any) {
      console.error("Error saving accident report:", e);
      setFormError(`Erreur lors de l'enregistrement de l'accident: ${e.message || e}`);
    } finally {
      setIsSaving(false);
    }
  };

  const labelNature: Record<string, string> = {
    "ACCIDENT": "ACCIDENT",
    "INCIDENT": "INCIDENT",
    "QUASI ACCIDENT": "QUASI ACCIDENT",
    "SOIN": "SOIN",
    "INCIDENT_ENV": "INCIDENT ENV."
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
            {["ACCIDENT", "INCIDENT", "QUASI ACCIDENT", "SOIN", "INCIDENT_ENV"].map((t) => (
              <button
                key={t}
                onClick={() => setData({ ...data, type: t as any })}
                className={`py-4 rounded-2xl border-2 transition-all text-[10px] font-black tracking-tight ${
                  t === "INCIDENT_ENV" ? "col-span-2" : ""
                } ${
                  data.type === t
                    ? "bg-mines border-mines text-white shadow-xl shadow-mines/20 scale-[1.02]"
                    : "bg-gray-50 border-transparent text-gray-400"
                }`}
              >
                {labelNature[t] || t}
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
              disabled={!formIsAdmin}
              onChange={(e) =>
                setData({
                  ...data,
                  site: e.target.value as Site,
                  nom: "",
                  prenom: "",
                })
              }
            >
              {(formIsAdmin ? SITES : [lockedSite as Site]).map((s) => (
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
                value={selectedWorker?.id || ""}
                onChange={(e) => handleWorkerSelect(e.target.value)}
              >
                <option value="">-- Sélectionner dans les effectifs --</option>
                {siteWorkers.map((w) => (
                  <option key={w.id} value={w.id}>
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
                max={todayStr}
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
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-wider ml-1 pt-1">
              Niveau {data.gravite} / 5 — {GRAVITE_LABELS[data.gravite as number] || ""}
            </p>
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
              min={1}
              className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-gray-700 shadow-sm"
              value={data.joursPerdus || ""}
              placeholder="Nombre de jours (1 minimum)..."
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
                Localisation précise *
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
              Description des faits *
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

                <select
                  className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-xs font-bold"
                  value={newWitness.statut || "En attente"}
                  onChange={(e) => setNewWitness({ ...newWitness, statut: e.target.value as any })}
                >
                  <option value="En attente">Déclaration en attente</option>
                  <option value="Déclaration recueillie">Déclaration recueillie</option>
                </select>

                {witnessError && (
                  <p className="text-[11px] text-red-600 font-semibold px-1">{witnessError}</p>
                )}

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

            {/* ISO 45001 §10.2 b & c : Analyse participative et revue du risque */}
            <div className="bg-white p-5 rounded-3xl border border-mines/15 space-y-4 shadow-sm">
              <p className="text-[10px] font-black text-mines uppercase tracking-[0.1em] flex items-center gap-1.5 border-b border-rose-50 pb-2">
                👥 Analyse Participative & Revue du Risque (ISO 45001 §10.2)
              </p>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-mines/70 uppercase ml-1">
                    Travailleurs ayant participé à l'analyse (10.2 b)
                  </label>
                  <textarea
                    rows={2}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-800"
                    placeholder="Noms, fonctions ou représentants non-encadrants ayant participé à l'analyse des causes..."
                    value={data.travailleursConsultes || ""}
                    onChange={(e) =>
                      setData({ ...data, travailleursConsultes: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-mines/70 uppercase ml-1">
                    Risque réévalué suite à l'événement (10.2 c)
                  </label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-800"
                    value={data.risqueReevalueId || ""}
                    onChange={(e) =>
                      setData({ ...data, risqueReevalueId: e.target.value })
                    }
                  >
                    <option value="">-- Aucun risque du registre sélectionné --</option>
                    {registreRisques.map((r) => (
                      <option key={r.id} value={r.id}>
                        [{r.site}] {r.dangerIdentifie} ({r.activiteConcernee} - {r.statut})
                      </option>
                    ))}
                  </select>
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

        {formError && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-2xl text-center">
            {formError}
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`w-full py-6 text-white font-black rounded-3xl shadow-2xl active:scale-95 transition-all mt-4 uppercase tracking-[0.25em] text-xs flex items-center justify-center gap-3 ${isSaving ? "bg-slate-400 cursor-wait shadow-none" : "bg-mines shadow-mines/30"}`}
        >
          {isSaving ? (
            <>
              <Clock className="w-5 h-5 animate-spin" /> Enregistrement en cours...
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
