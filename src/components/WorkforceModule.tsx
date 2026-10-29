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

export function WorkforceModule({ initialSearch = "", onClearSearch }: { initialSearch?: string; onClearSearch?: () => void }) {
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

  // Toast notification state
  const [toastMsg, setToastMsg] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);
  const showToast = (text: string, type: "success" | "error" | "info" = "info") => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 4000);
  };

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
        (w) => `${w.prenom || ""} ${w.nom || ""}`.toLowerCase().trim() === initialSearch.toLowerCase().trim()
      );
      if (foundWorker) {
        setFilterSite(foundWorker.site);
      }
    }
  }, [initialSearch, workers]);

  const filteredWorkers = workers
    .filter((w) => w.site === filterSite)
    .filter((w) =>
      ((w.prenom || "") + " " + (w.nom || "")).toLowerCase().includes((search || "").toLowerCase()),
    );

  const handleAdd = async () => {
    if (!newWorker.nom || !newWorker.prenom || !newWorker.poste) {
      showToast("Veuillez remplir les informations obligatoires.", "error");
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
    showToast("Personnel enregistré avec succès dans l'effectif site !", "success");
  };

  const handleUpdate = async () => {
    if (!editingWorker) return;
    if (!editingWorker.nom || !editingWorker.prenom || !editingWorker.poste) {
      showToast("Erreur: Les champs Nom, Prénom et Poste sont obligatoires.", "error");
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
    showToast("Dossier RH mis à jour avec succès !", "success");
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      showToast("Veuillez saisir un nom pour la fonction / catégorie.", "error");
      return;
    }
    
    if (editingCategory) {
      await db.updateHierarchyCategory(editingCategory.id, { name: newCategoryName.trim() });
      showToast("Nom de la fonction mis à jour !", "success");
    } else {
      const newCat: HierarchyCategory = {
        id: "cat_" + crypto.randomUUID(),
        name: newCategoryName.trim(),
        parentId: addingCategoryParentId || null,
        site: filterSite,
      };
      await db.addHierarchyCategory(newCat);
      showToast("Nouvelle fonction ajoutée !", "success");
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
    showToast("Personnel réaffecté avec succès !", "success");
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
    showToast("Fonction supprimée. Les branches dépendantes et membres ont été rattachés.", "success");
  };

  const executeDeleteWorker = async (w: Travailleur) => {
    const ok = await db.removeTravailleur(w.id);
    if (ok) {
      refresh();
      if (selectedWorkerDossier?.id === w.id) {
        setSelectedWorkerDossier(null);
      }
    }
    setConfirmDeleteWorker(null);
    return ok;
  };

  const handleAdjustPoints = async () => {
    if (!selectedWorkerDossier) return;
    if (!pointsExplanation.trim()) {
      showToast("Erreur: Veuillez spécifier un motif ou explication pour l'ajustement du score.", "error");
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
    showToast(`Score de Sécurité mis à jour ! Nouveau solde: ${newPoints} points.`, "success");
  };

  // Cross reference warnings registered for this worker name
  const getDisciplinaryWarningsForWorker = (worker: Travailleur) => {
    const queryName = `${worker.prenom || ""} ${worker.nom || ""}`.toLowerCase().trim();
    const queryNomOnly = (worker.nom || "").toLowerCase().trim();
    return db.getAvertissements().filter(av => {
      const avName = (av.nom || "").toLowerCase().trim();
      return (queryName && avName.includes(queryName)) || 
             (queryNomOnly && avName.includes(queryNomOnly)) || 
             (avName && queryName.includes(avName));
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
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24 relative">
      {/* Toast notification */}
      {toastMsg && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl border text-sm font-bold backdrop-blur-md transition-all ${
          toastMsg.type === "error"
            ? "bg-rose-900/95 border-rose-500 text-rose-100"
            : toastMsg.type === "success"
            ? "bg-emerald-900/95 border-emerald-500 text-emerald-100"
            : "bg-slate-900/95 border-amber-500/50 text-white"
        }`}>
          <span>{toastMsg.text}</span>
          <button onClick={() => setToastMsg(null)} className="ml-2 text-xs opacity-75 hover:opacity-100 cursor-pointer">✕</button>
        </div>
      )}

      {/* Upper header */}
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
              Gestion des Effectifs & RH
            </h2>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-200/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Suivi RH, Score de Sécurité Individuel & Dossier 360° HSE
            </p>
          </div>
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
          className="flex items-center gap-2 px-5 py-3 bg-white/90 hover:bg-white text-slate-900 border border-[#D4AF37]/40 rounded-xl font-black text-[10px] uppercase tracking-wider shadow-sm transition-all cursor-pointer active:scale-95 shrink-0 backdrop-blur-md relative z-10"
        >
          <UserPlus className="w-4 h-4 text-[#B8960C]" />
          <span>Nouveau Collaborateur</span>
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
