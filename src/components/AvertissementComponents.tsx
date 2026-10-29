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

export function AvertissementModule({ onViewWorkforce }: { onViewWorkforce: (name: string) => void }) {
  const [view, setView] = useState<"form" | "history">("form");
  const [items, setItems] = useState<Avertissement[]>(db.getAvertissements());
  const [search, setSearch] = useState("");
  const [filterSite, setFilterSite] = useState<Site | "TOUS">("TOUS");

  const refresh = () => setItems(db.getAvertissements());
  const filtered = (
    filterSite === "TOUS" ? items : items.filter((i) => i.site === filterSite)
  ).filter((i) => (i.nom || "").toLowerCase().includes(search.toLowerCase()));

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
                    (x) => (x.nom || "").toLowerCase() === (item.nom || "").toLowerCase()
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
                            (item.sanction || "").toLowerCase().includes("mise à pied")
                              ? "bg-rose-600 text-white shadow-sm"
                              : (item.sanction || "").toLowerCase().includes("écrit")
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

export function AvertissementForm({ onSuccess }: { onSuccess: () => void }) {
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

  const [formError, setFormError] = useState<string | null>(null);

  const siteWorkers = workers.filter((w) => w.site === data.site);
  const history = db
    .getAvertissements()
    .filter(
      (a) => (a.nom || "").toLowerCase() === (data.nom || "").toLowerCase() && Boolean(data.nom),
    );

  const handleSave = () => {
    setFormError(null);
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

    if (!data.nom || !data.manquement || !data.site || !data.date) {
      setFormError("Veuillez remplir tous les champs obligatoires (Salarié, Site, Manquement, Date).");
      return;
    }

    if (new Date(data.date) > new Date()) {
      setFormError("La date de l'avertissement ne peut pas être située dans le futur.");
      return;
    }

    if (sanctionType === "mise à pied" && (!mapDays || mapDays < 1)) {
      setFormError("Veuillez indiquer un nombre de jours de mise à pied valide (au moins 1 jour).");
      return;
    }

    if (!finalSanction) {
      setFormError("Veuillez sélectionner et spécifier une sanction valide.");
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
                * Note administrative : Conformément à la législation du secteur minier et d'Excellence HSE, la suspension ne peut excéder 8 jours.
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

        {formError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-2xl text-center">
            {formError}
          </div>
        )}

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

