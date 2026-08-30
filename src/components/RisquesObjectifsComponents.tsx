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

export function RegistreRisquesModule() {
  const [filterSite, setFilterSite] = useState<Site | 'TOUS'>('TOUS');
  const [filterType, setFilterType] = useState<'TOUS' | 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE'>('TOUS');
  const [risques, setRisques] = useState<RisqueRegistre[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRisque, setEditingRisque] = useState<RisqueRegistre | null>(null);

  // Form states
  const [formSite, setFormSite] = useState<Site>('SMI');
  const [formTypeRisque, setFormTypeRisque] = useState<'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE'>('SECURITE');
  const [formCategorie, setFormCategorie] = useState<string>('Soutènement / Purge');
  const [formActivite, setFormActivite] = useState<string>('');
  const [formDanger, setFormDanger] = useState<string>('');
  const [formConsequence, setFormConsequence] = useState<string>('');
  const [formProbaInit, setFormProbaInit] = useState<NiveauProbabilite>(3);
  const [formGravInit, setFormGravInit] = useState<NiveauGravite>(3);
  const [formMesuresText, setFormMesuresText] = useState<string>('');
  const [formPlanActionId, setFormPlanActionId] = useState<string>('');
  const [formProbaRes, setFormProbaRes] = useState<NiveauProbabilite>(2);
  const [formGravRes, setFormGravRes] = useState<NiveauGravite>(2);
  const [formResponsable, setFormResponsable] = useState<string>('');
  const [formDateEval, setFormDateEval] = useState<string>(new Date().toISOString().slice(0, 10));
  const [formDateRevision, setFormDateRevision] = useState<string>(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [formStatut, setFormStatut] = useState<'ACTIF' | 'MAITRISE' | 'OBSOLETE'>('ACTIF');
  const [formDocumentDir, setFormDocumentDir] = useState<string>('');

  const currentUser = db.getCurrentUser();
  const isAdmin = !!(currentUser && (currentUser.role === 'ADMIN_HSE' || (currentUser as any).actualRole === 'SUPER_ADMIN' || (currentUser as any).actualRole === 'ADMIN' || (currentUser as any).role === 'SUPER_ADMIN'));

  const loadData = useCallback(() => {
    setLoading(true);
    let data = db.getRegistreRisques(filterSite === 'TOUS' ? undefined : filterSite);
    if (filterType !== 'TOUS') {
      data = data.filter(r => (r.typeRisque || 'SECURITE') === filterType);
    }
    data.sort((a, b) => (b.criticiteResiduelle ?? (b.probabiliteResiduelle * b.graviteResiduelle)) - (a.criticiteResiduelle ?? (a.probabiliteResiduelle * a.graviteResiduelle)));
    setRisques(data);
    setLoading(false);
  }, [filterSite, filterType]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const allCapas = db.getPlanActions();

  const resetForm = () => {
    setEditingRisque(null);
    setFormSite(filterSite === 'TOUS' ? 'SMI' : filterSite);
    setFormTypeRisque(filterType !== 'TOUS' ? filterType : 'SECURITE');
    setFormCategorie('Soutènement / Purge');
    setFormActivite('');
    setFormDanger('');
    setFormConsequence('');
    setFormProbaInit(3);
    setFormGravInit(3);
    setFormMesuresText('');
    setFormPlanActionId('');
    setFormProbaRes(2);
    setFormGravRes(2);
    setFormResponsable(currentUser?.name || 'Agent HSE');
    setFormDateEval(new Date().toISOString().slice(0, 10));
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    setFormDateRevision(d.toISOString().slice(0, 10));
    setFormStatut('ACTIF');
    setFormDocumentDir('');
  };

  const handleOpenNew = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (r: RisqueRegistre) => {
    setEditingRisque(r);
    setFormSite(r.site);
    setFormTypeRisque(r.typeRisque || 'SECURITE');
    setFormCategorie(r.categorie || 'Soutènement / Purge');
    setFormActivite(r.activiteConcernee || '');
    setFormDanger(r.dangerIdentifie || '');
    setFormConsequence(r.consequencePotentielle || '');
    setFormProbaInit(r.probabiliteInitiale || 3);
    setFormGravInit(r.graviteInitiale || 3);
    setFormMesuresText(Array.isArray(r.mesuresMaitrise) ? r.mesuresMaitrise.join('\n') : (r.mesuresMaitrise || ''));
    setFormPlanActionId(r.planActionId || '');
    setFormProbaRes(r.probabiliteResiduelle || 2);
    setFormGravRes(r.graviteResiduelle || 2);
    setFormResponsable(r.responsable || '');
    setFormDateEval(r.dateEvaluation || new Date().toISOString().slice(0, 10));
    setFormDateRevision(r.dateProchaineRevision || '');
    setFormStatut(r.statut || 'ACTIF');
    setFormDocumentDir(r.documentDirLie || '');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce risque du registre ?")) return;
    await db.deleteRisqueRegistre(id);
    loadData();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const mesuresArray = formMesuresText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const payload = {
      site: formSite,
      typeRisque: formTypeRisque,
      categorie: formCategorie,
      activiteConcernee: formActivite,
      dangerIdentifie: formDanger,
      consequencePotentielle: formConsequence,
      probabiliteInitiale: Number(formProbaInit) as NiveauProbabilite,
      graviteInitiale: Number(formGravInit) as NiveauGravite,
      mesuresMaitrise: mesuresArray,
      planActionId: formPlanActionId || undefined,
      probabiliteResiduelle: Number(formProbaRes) as NiveauProbabilite,
      graviteResiduelle: Number(formGravRes) as NiveauGravite,
      responsable: formResponsable,
      dateEvaluation: formDateEval,
      dateProchaineRevision: formDateRevision,
      statut: formStatut,
      documentDirLie: formDocumentDir || undefined
    };

    if (editingRisque) {
      await db.updateRisqueRegistre(editingRisque.id, payload);
    } else {
      await db.createRisqueRegistre(payload);
    }
    setIsModalOpen(false);
    loadData();
  };

  const liveCritInit = Number(formProbaInit) * Number(formGravInit);
  const liveCritRes = Number(formProbaRes) * Number(formGravRes);

  const getCriticiteBadge = (crit: number) => {
    if (crit >= 9) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-rose-500/20 text-rose-400 border border-rose-500/40">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          CRITIQUE ({crit})
        </span>
      );
    }
    if (crit >= 5) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-400 border border-amber-500/40">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          MOYEN ({crit})
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
        <span className="w-2 h-2 rounded-full bg-emerald-500" />
        FAIBLE ({crit})
      </span>
    );
  };

  const getTypeRisqueBadge = (type?: 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE') => {
    const t = type || 'SECURITE';
    if (t === 'ENVIRONNEMENT') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
          ENVIRONNEMENT (14001)
        </span>
      );
    }
    if (t === 'QUALITE') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
          QUALITÉ (9001)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40">
        SÉCURITÉ (45001)
      </span>
    );
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6 pb-12 text-slate-100">
      {/* HEADER BANNER */}
      <div className="p-6 sm:p-8 rounded-[2.5rem] bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/40 border border-rose-500/30 shadow-2xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] font-black uppercase tracking-widest">
              ISO 45001 (6.1.2) · ISO 14001 (6.1.2) · ISO 9001 (6.1)
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-rose-500" />
            REGISTRE DES RISQUES & ASPECTS QHSE
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm max-w-2xl">
            Identification des dangers, évaluation des risques et aspects environnementaux/qualité, et suivi des mesures de maîtrise par chantier minier.
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-rose-900/30 transition-all cursor-pointer self-start md:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          Nouveau Risque Identifié
        </button>
      </div>

      {/* FILTRES ET STATISTIQUES RAPIDES */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-rose-400" />
            <span className="text-xs font-bold uppercase text-slate-400">Site :</span>
            <select
              value={filterSite}
              onChange={(e) => setFilterSite(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-rose-500"
            >
              <option value="TOUS">Tous les sites</option>
              <option value="SMI">SMI</option>
              <option value="OUMEJRANE">Oumejrane</option>
              <option value="KOUDIA">Koudia</option>
              <option value="OUANSIMI">Ouansimi</option>
              <option value="BOU-AZZER">Bou-Azzer</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase text-slate-400">Type :</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-rose-500"
            >
              <option value="TOUS">Tous types (QHSE)</option>
              <option value="SECURITE">Sécurité (ISO 45001)</option>
              <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
              <option value="QUALITE">Qualité (ISO 9001)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400">Total :</span>
            <strong className="text-white font-mono">{risques.length}</strong>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-950/40 border border-rose-800/50">
            <span className="text-rose-400">Critiques (≥ 9) :</span>
            <strong className="text-rose-300 font-mono">
              {risques.filter(r => (r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle)) >= 9).length}
            </strong>
          </div>
        </div>
      </div>

      {/* TABLEAU DES RISQUES */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 bg-slate-900/40 rounded-3xl border border-slate-800 animate-pulse">
          Chargement du registre des risques...
        </div>
      ) : risques.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/40 rounded-3xl border border-slate-800 space-y-3">
          <ShieldAlert className="w-12 h-12 text-slate-600 mx-auto" />
          <p className="text-slate-400 text-sm font-semibold">Aucun risque enregistré pour ce filtre.</p>
          <button
            onClick={handleOpenNew}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-500 transition-all cursor-pointer inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Ajouter un premier risque
          </button>
        </div>
      ) : (
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-4">Site, Type & Catégorie</th>
                  <th className="p-4">Danger & Activité</th>
                  <th className="p-4 text-center">Criticité Initiale</th>
                  <th className="p-4">Mesures de Maîtrise</th>
                  <th className="p-4 text-center">Criticité Résiduelle</th>
                  <th className="p-4">Responsable & Échéance</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {risques.map((r) => {
                  const critInit = r.criticiteInitiale ?? (r.probabiliteInitiale * r.graviteInitiale);
                  const critRes = r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle);
                  const isRetard = r.dateProchaineRevision && r.dateProchaineRevision < todayStr;
                  const capa = r.planActionId ? allCapas.find(p => p.id === r.planActionId) : null;

                  return (
                    <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4 space-y-1 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-block px-2 py-0.5 rounded bg-slate-800 text-[#D4AF37] font-black uppercase text-[10px]">
                            {r.site}
                          </span>
                          {getTypeRisqueBadge(r.typeRisque)}
                        </div>
                        <p className="font-bold text-white block">{r.categorie}</p>
                        {r.documentDirLie && (
                          <p className="text-[10px] text-slate-400 italic">DIR: {r.documentDirLie}</p>
                        )}
                      </td>

                      <td className="p-4 space-y-1 align-top max-w-xs">
                        <p className="font-bold text-rose-300 text-sm">{r.dangerIdentifie}</p>
                        <p className="text-slate-400 text-[11px]"><strong className="text-slate-300">Activité :</strong> {r.activiteConcernee}</p>
                        <p className="text-slate-500 text-[10px]"><strong className="text-slate-400">Conséquence :</strong> {r.consequencePotentielle}</p>
                      </td>

                      <td className="p-4 text-center align-top whitespace-nowrap">
                        <div className="space-y-1">
                          <span className="text-slate-400 font-mono text-[11px]">{r.probabiliteInitiale} × {r.graviteInitiale} =</span>
                          <div>{getCriticiteBadge(critInit)}</div>
                        </div>
                      </td>

                      <td className="p-4 align-top max-w-xs space-y-2">
                        {Array.isArray(r.mesuresMaitrise) && r.mesuresMaitrise.length > 0 ? (
                          <ul className="list-disc list-inside space-y-0.5 text-slate-300 text-[11px]">
                            {r.mesuresMaitrise.map((m, idx) => (
                              <li key={idx} className="truncate">{m}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-slate-500 italic">Aucune mesure spécifiée</span>
                        )}

                        {capa && (
                          <div className="p-2 rounded-xl bg-amber-950/30 border border-amber-800/40 text-[10px] space-y-0.5">
                            <span className="text-amber-400 font-bold block">CAPA Lié :</span>
                            <p className="text-slate-300 truncate">{capa.description}</p>
                          </div>
                        )}
                      </td>

                      <td className="p-4 text-center align-top whitespace-nowrap">
                        <div className="space-y-1">
                          <span className="text-slate-400 font-mono text-[11px]">{r.probabiliteResiduelle} × {r.graviteResiduelle} =</span>
                          <div>{getCriticiteBadge(critRes)}</div>
                        </div>
                      </td>

                      <td className="p-4 align-top space-y-1 whitespace-nowrap">
                        <p className="text-white font-semibold">{r.responsable}</p>
                        <p className="text-slate-400 text-[10px]">Évalué le: {r.dateEvaluation}</p>
                        <p className={`text-[10px] font-bold ${isRetard ? 'text-rose-400' : 'text-emerald-400'}`}>
                          Révision: {r.dateProchaineRevision} {isRetard && '(EN RETARD)'}
                        </p>
                      </td>

                      <td className="p-4 text-center align-top whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(r)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                            title="Éditer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => handleDelete(r.id)}
                              className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-800/50 cursor-pointer"
                              title="Supprimer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL FORMULAIRE NOUVEAU / ÉDITION RISQUE */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl text-white overflow-hidden my-auto">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-6 h-6 text-rose-500" />
                <div>
                  <h3 className="text-base font-black uppercase tracking-wider text-rose-400">
                    {editingRisque ? 'Éditer le Risque / Aspect QHSE' : 'Identifier un Nouveau Risque / Aspect (ISO 45001 / 14001 / 9001)'}
                  </h3>
                  <p className="text-xs text-slate-400">Évaluation matricielle des risques et opportunités HydroMines</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
              {/* Ligne 1: Site, Type de Risque & Catégorie */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Site *</label>
                  <select
                    value={formSite}
                    onChange={(e) => setFormSite(e.target.value as Site)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="SMI">SMI</option>
                    <option value="OUMEJRANE">Oumejrane</option>
                    <option value="KOUDIA">Koudia</option>
                    <option value="OUANSIMI">Ouansimi</option>
                    <option value="BOU-AZZER">Bou-Azzer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Type de risque *</label>
                  <select
                    value={formTypeRisque}
                    onChange={(e) => setFormTypeRisque(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="SECURITE">Sécurité (ISO 45001)</option>
                    <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
                    <option value="QUALITE">Qualité (ISO 9001)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Catégorie de risque *</label>
                  <input
                    type="text"
                    required
                    value={formCategorie}
                    onChange={(e) => setFormCategorie(e.target.value)}
                    placeholder="Ex: Soutènement / Purge, Rejets hydriques, Contrôle qualité..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              {/* Ligne 2: Activité, Danger, Conséquence */}
              <div className="space-y-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Activité ou poste concerné *</label>
                  <input
                    type="text"
                    required
                    value={formActivite}
                    onChange={(e) => setFormActivite(e.target.value)}
                    placeholder="Ex: Purge manuelle au front de taille / Forage des trous de mine..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Danger identifié *</label>
                    <input
                      type="text"
                      required
                      value={formDanger}
                      onChange={(e) => setFormDanger(e.target.value)}
                      placeholder="Ex: Chutes de pierres / Gaz toxiques CO-NO2..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Conséquence potentielle *</label>
                    <input
                      type="text"
                      required
                      value={formConsequence}
                      onChange={(e) => setFormConsequence(e.target.value)}
                      placeholder="Ex: Écrasement, traumatisme, intoxication..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION: ÉVALUATION INITIALE */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-rose-400 uppercase tracking-wider">1. Évaluation Initiale du Risque (Sans Mesures)</span>
                  <div>{getCriticiteBadge(liveCritInit)}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Probabilité Initiale (1-4) *</label>
                    <select
                      value={formProbaInit}
                      onChange={(e) => setFormProbaInit(Number(e.target.value) as NiveauProbabilite)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                    >
                      <option value={1}>1 - Rare / Improbable</option>
                      <option value={2}>2 - Possible (Occasionnel)</option>
                      <option value={3}>3 - Probable (Fréquent)</option>
                      <option value={4}>4 - Quasi certain (Permanent)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Gravité Initiale (1-4) *</label>
                    <select
                      value={formGravInit}
                      onChange={(e) => setFormGravInit(Number(e.target.value) as NiveauGravite)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                    >
                      <option value={1}>1 - Mineure (Soins bénins)</option>
                      <option value={2}>2 - Modérée (Arrêt de travail)</option>
                      <option value={3}>3 - Sérieuse (Incapacité permanente)</option>
                      <option value={4}>4 - Catastrophique (Décès/Accident majeur)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Ligne: Mesures de maîtrise & CAPA */}
              <div className="space-y-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Mesures de maîtrise appliquées (une par ligne)</label>
                  <textarea
                    rows={3}
                    value={formMesuresText}
                    onChange={(e) => setFormMesuresText(e.target.value)}
                    placeholder="Ex: Port du casque avec jugulaire&#10;Contrôle obligatoire à la barre à purger&#10;Pose de boulons d'ancrage"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Plan d'action CAPA lié (Optionnel)</label>
                    <select
                      value={formPlanActionId}
                      onChange={(e) => setFormPlanActionId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    >
                      <option value="">Aucun plan d'action lié</option>
                      {allCapas.filter(capa => capa.site === formSite).map((capa) => (
                        <option key={capa.id} value={capa.id}>
                          [{capa.site}] {capa.description.slice(0, 45)}...
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Document DIR lié (Optionnel)</label>
                    <input
                      type="text"
                      value={formDocumentDir}
                      onChange={(e) => setFormDocumentDir(e.target.value)}
                      placeholder="Ex: DIR-SMI-004 / Consignes de Sécurité Purge"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION: ÉVALUATION RÉSIDUELLE */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-400 uppercase tracking-wider">2. Évaluation Résiduelle (Après Mesures)</span>
                  <div>{getCriticiteBadge(liveCritRes)}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Probabilité Résiduelle (1-4) *</label>
                    <select
                      value={formProbaRes}
                      onChange={(e) => setFormProbaRes(Number(e.target.value) as NiveauProbabilite)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                    >
                      <option value={1}>1 - Rare / Improbable</option>
                      <option value={2}>2 - Possible (Occasionnel)</option>
                      <option value={3}>3 - Probable (Fréquent)</option>
                      <option value={4}>4 - Quasi certain (Permanent)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Gravité Résiduelle (1-4) *</label>
                    <select
                      value={formGravRes}
                      onChange={(e) => setFormGravRes(Number(e.target.value) as NiveauGravite)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                    >
                      <option value={1}>1 - Mineure (Soins bénins)</option>
                      <option value={2}>2 - Modérée (Arrêt de travail)</option>
                      <option value={3}>3 - Sérieuse (Incapacité permanente)</option>
                      <option value={4}>4 - Catastrophique (Décès/Accident majeur)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Ligne finale: Responsable & Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Responsable *</label>
                  <input
                    type="text"
                    required
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Date Évaluation *</label>
                  <input
                    type="date"
                    required
                    value={formDateEval}
                    onChange={(e) => setFormDateEval(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Date Prochaine Révision *</label>
                  <input
                    type="date"
                    required
                    value={formDateRevision}
                    onChange={(e) => setFormDateRevision(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              {/* FOOTER ACTION BUTTONS */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer hover:bg-slate-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-rose-950 cursor-pointer"
                >
                  {editingRisque ? 'Enregistrer les modifications' : 'Enregistrer dans le Registre'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// MODULE: OBJECTIFS & CIBLES (ISO 45001 / 14001 / 9001 - CLAUSE 6.2)
// ==========================================
export function ObjectifsCiblesModule() {
  const [filterSite, setFilterSite] = useState<string>('TOUS');
  const [filterType, setFilterType] = useState<'TOUS' | 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE'>('TOUS');
  const [objectifs, setObjectifs] = useState<ObjectifCible[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingObjectif, setEditingObjectif] = useState<ObjectifCible | null>(null);

  // Quick progress update modal
  const [quickTarget, setQuickTarget] = useState<ObjectifCible | null>(null);
  const [quickValeur, setQuickValeur] = useState<number>(0);
  const [quickStatut, setQuickStatut] = useState<'EN_COURS' | 'ATTEINT' | 'NON_ATTEINT' | 'ABANDONNE'>('EN_COURS');

  // Form states
  const [formSite, setFormSite] = useState<Site>('SMI');
  const [formTypeRisque, setFormTypeRisque] = useState<'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE'>('SECURITE');
  const [formIntitule, setFormIntitule] = useState('');
  const [formClauseLiee, setFormClauseLiee] = useState('6.2');
  const [formIndicateur, setFormIndicateur] = useState('');
  const [formValeurCible, setFormValeurCible] = useState<number>(100);
  const [formUniteCible, setFormUniteCible] = useState('%');
  const [formValeurActuelle, setFormValeurActuelle] = useState<number>(0);
  const [formDateDebut, setFormDateDebut] = useState('');
  const [formDateEcheance, setFormDateEcheance] = useState('');
  const [formPlanActionIds, setFormPlanActionIds] = useState<string[]>([]);
  const [formResponsable, setFormResponsable] = useState('');
  const [formStatut, setFormStatut] = useState<'EN_COURS' | 'ATTEINT' | 'NON_ATTEINT' | 'ABANDONNE'>('EN_COURS');

  const loadData = useCallback(() => {
    let data = db.getObjectifsCibles(filterSite === 'TOUS' ? undefined : (filterSite as Site));
    if (filterType !== 'TOUS') {
      data = data.filter(o => (o.typeRisque || 'SECURITE') === filterType);
    }
    setObjectifs(data);
  }, [filterSite, filterType]);

  useEffect(() => {
    loadData();
    const handleDbChange = () => loadData();
    window.addEventListener('db-change', handleDbChange);
    return () => window.removeEventListener('db-change', handleDbChange);
  }, [loadData]);

  const allCapas = db.getPlanActions();
  const currentUser = db.getCurrentUser();

  const handleOpenCreate = () => {
    setEditingObjectif(null);
    const initialSite: Site = filterSite === 'TOUS' ? (currentUser?.site !== 'TOUS' ? (currentUser?.site as Site) || 'SMI' : 'SMI') : (filterSite as Site);
    setFormSite(initialSite);
    setFormTypeRisque(filterType !== 'TOUS' ? filterType : 'SECURITE');
    setFormIntitule('');
    setFormClauseLiee('6.2');
    setFormIndicateur('');
    setFormValeurCible(100);
    setFormUniteCible('%');
    setFormValeurActuelle(0);
    setFormDateDebut(new Date().toISOString().slice(0, 10));
    const endOfYear = new Date();
    endOfYear.setMonth(11, 31);
    setFormDateEcheance(endOfYear.toISOString().slice(0, 10));
    setFormPlanActionIds([]);
    setFormResponsable(currentUser?.name || 'Responsable HSE');
    setFormStatut('EN_COURS');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (obj: ObjectifCible) => {
    setEditingObjectif(obj);
    setFormSite(obj.site === 'TOUS' ? 'SMI' : obj.site);
    setFormTypeRisque(obj.typeRisque || 'SECURITE');
    setFormIntitule(obj.intitule);
    setFormClauseLiee(obj.clauseLiee || '6.2');
    setFormIndicateur(obj.indicateur);
    setFormValeurCible(obj.valeurCible);
    setFormUniteCible(obj.uniteCible);
    setFormValeurActuelle(obj.valeurActuelle);
    setFormDateDebut(obj.dateDebut);
    setFormDateEcheance(obj.dateEcheance);
    setFormPlanActionIds(obj.planActionIds || []);
    setFormResponsable(obj.responsable);
    setFormStatut(obj.statut);
    setIsModalOpen(true);
  };

  const handleOpenQuickUpdate = (obj: ObjectifCible) => {
    setQuickTarget(obj);
    setQuickValeur(obj.valeurActuelle);
    setQuickStatut(obj.statut);
  };

  const handleQuickSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTarget) return;
    await db.updateObjectifCible(quickTarget.id, {
      valeurActuelle: Number(quickValeur),
      statut: quickStatut
    });
    setQuickTarget(null);
    loadData();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formIntitule.trim()) return;

    if (editingObjectif) {
      await db.updateObjectifCible(editingObjectif.id, {
        site: formSite,
        typeRisque: formTypeRisque,
        intitule: formIntitule.trim(),
        clauseLiee: formClauseLiee.trim(),
        indicateur: formIndicateur.trim(),
        valeurCible: Number(formValeurCible),
        uniteCible: formUniteCible.trim(),
        valeurActuelle: Number(formValeurActuelle),
        dateDebut: formDateDebut,
        dateEcheance: formDateEcheance,
        planActionIds: formPlanActionIds,
        responsable: formResponsable.trim(),
        statut: formStatut
      });
    } else {
      await db.createObjectifCible({
        site: formSite,
        typeRisque: formTypeRisque,
        intitule: formIntitule.trim(),
        clauseLiee: formClauseLiee.trim(),
        indicateur: formIndicateur.trim(),
        valeurCible: Number(formValeurCible),
        uniteCible: formUniteCible.trim(),
        valeurActuelle: Number(formValeurActuelle),
        dateDebut: formDateDebut,
        dateEcheance: formDateEcheance,
        planActionIds: formPlanActionIds,
        responsable: formResponsable.trim(),
        statut: formStatut
      });
    }
    setIsModalOpen(false);
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet objectif SSE ?")) {
      await db.deleteObjectifCible(id);
      loadData();
    }
  };

  const getStatusBadge = (statut: ObjectifCible['statut']) => {
    switch (statut) {
      case 'EN_COURS':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">EN COURS</span>;
      case 'ATTEINT':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">ATTEINT</span>;
      case 'NON_ATTEINT':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">NON ATTEINT</span>;
      case 'ABANDONNE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-700/50 text-slate-400 border border-slate-600">ABANDONNÉ</span>;
    }
  };

  const getTypeRisqueBadge = (type?: 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE') => {
    const t = type || 'SECURITE';
    if (t === 'ENVIRONNEMENT') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
          ENVIRONNEMENT (14001)
        </span>
      );
    }
    if (t === 'QUALITE') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
          QUALITÉ (9001)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40">
        SÉCURITÉ (45001)
      </span>
    );
  };

  const calculateProgress = (actuelle: number, cible: number) => {
    if (cible === 0) return 0;
    const p = Math.round((actuelle / cible) * 100);
    return Math.max(0, Math.min(100, p));
  };

  // KPIs
  const totalObj = objectifs.length;
  const enCoursObj = objectifs.filter(o => o.statut === 'EN_COURS').length;
  const atteintsObj = objectifs.filter(o => o.statut === 'ATTEINT').length;
  
  const todayStr = new Date().toISOString().slice(0, 10);
  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
  const threeMonthsAgoStr = threeMonthsAgo.toISOString().slice(0, 10);
  
  const enRetardMaj = objectifs.filter(o => {
    if (o.statut !== 'EN_COURS') return false;
    const dateRef = (o.dateDerniereMaj || o.createdAt || '').slice(0, 10);
    return !dateRef || dateRef < threeMonthsAgoStr;
  }).length;

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800 p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-sky-500/20 border border-sky-500/30 text-sky-400">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-wide">Objectifs & Cibles QHSE</h1>
              <p className="text-xs text-slate-400">ISO 45001 / ISO 14001 / ISO 9001 Clause 6.2 — Planification des actions pour atteindre les objectifs QHSE</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={filterSite}
            onChange={(e) => setFilterSite(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 font-semibold focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            <option value="TOUS">Tous les chantiers</option>
            <option value="SMI">SMI</option>
            <option value="OUMEJRANE">Oumejrane</option>
            <option value="KOUDIA">Koudia</option>
            <option value="OUANSIMI">Ouansimi</option>
            <option value="BOU-AZZER">Bou-Azzer</option>
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 font-semibold focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            <option value="TOUS">Tous types (QHSE)</option>
            <option value="SECURITE">Sécurité (ISO 45001)</option>
            <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
            <option value="QUALITE">Qualité (ISO 9001)</option>
          </select>

          <button
            onClick={handleOpenCreate}
            className="flex items-center space-x-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-xl font-bold text-sm shadow-lg shadow-sky-950 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvel Objectif QHSE</span>
          </button>
        </div>
      </div>

      {/* STATS OVERVIEW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-4">
          <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Objectifs</div>
          <div className="text-2xl font-black text-white mt-1">{totalObj}</div>
        </div>
        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-4">
          <div className="text-xs text-sky-400 font-bold uppercase tracking-wider">En Cours</div>
          <div className="text-2xl font-black text-sky-400 mt-1">{enCoursObj}</div>
        </div>
        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-4">
          <div className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Atteints</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">{atteintsObj}</div>
        </div>
        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-4">
          <div className="text-xs text-amber-400 font-bold uppercase tracking-wider">Suivi Inactif (&gt;3 mois)</div>
          <div className="text-2xl font-black text-amber-400 mt-1">{enRetardMaj}</div>
        </div>
      </div>

      {/* MAIN LIST / CARDS */}
      <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
          <h2 className="font-bold text-white text-sm uppercase tracking-wider">Liste des Objectifs & Progression</h2>
          <span className="text-xs text-slate-400">{objectifs.length} objectif(s) affiché(s)</span>
        </div>

        {objectifs.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Target className="w-12 h-12 mx-auto mb-3 text-slate-600 opacity-60" />
            <p className="text-base font-semibold text-slate-300">Aucun objectif QHSE enregistré pour ce filtre.</p>
            <p className="text-xs text-slate-500 mt-1">Cliquez sur &quot;Nouvel Objectif QHSE&quot; pour définir une cible mesurable.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {objectifs.map((obj) => {
              const progress = calculateProgress(obj.valeurActuelle, obj.valeurCible);
              const isOverdue = obj.statut === 'EN_COURS' && obj.dateEcheance < todayStr;
              const isLaggingMaj = obj.statut === 'EN_COURS' && (!obj.dateDerniereMaj || obj.dateDerniereMaj < threeMonthsAgoStr);

              return (
                <div key={obj.id} className="p-5 hover:bg-slate-800/30 transition">
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg text-xs font-black bg-slate-800 text-slate-200 border border-slate-700">
                          {obj.site}
                        </span>
                        {getTypeRisqueBadge(obj.typeRisque)}
                        <span className="text-xs font-semibold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded">
                          Clause {obj.clauseLiee || '6.2'}
                        </span>
                        {getStatusBadge(obj.statut)}
                        {isOverdue && (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                            Échéance dépassée
                          </span>
                        )}
                        {isLaggingMaj && (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            Non révisé &gt; 3 mois
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold text-white">{obj.intitule}</h3>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-slate-400">
                        <div>
                          <span className="text-slate-500">Indicateur:</span> <span className="text-slate-200 font-semibold">{obj.indicateur}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Responsable:</span> <span className="text-slate-200 font-semibold">{obj.responsable}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Échéance:</span> <span className="text-slate-200 font-semibold">{obj.dateEcheance}</span>
                        </div>
                      </div>

                      {/* CAPA liés */}
                      {obj.planActionIds && obj.planActionIds.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-xs text-slate-500 font-semibold">Plans d&apos;actions liés:</span>
                          {obj.planActionIds.map(capaId => {
                            const found = allCapas.find(c => c.id === capaId);
                            return (
                              <span key={capaId} className="px-2 py-0.5 rounded text-xs bg-slate-800 text-slate-300 border border-slate-700">
                                {found ? `[${found.site}] ${found.description.slice(0, 30)}...` : capaId}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* PROGRESS BAR & ACTIONS */}
                    <div className="w-full lg:w-72 flex flex-col justify-between gap-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-slate-400 font-semibold">Progression</span>
                          <span className="text-white font-black">{obj.valeurActuelle} / {obj.valeurCible} {obj.uniteCible} ({progress}%)</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              obj.statut === 'ATTEINT'
                                ? 'bg-emerald-500'
                                : obj.statut === 'NON_ATTEINT'
                                ? 'bg-rose-500'
                                : obj.statut === 'ABANDONNE'
                                ? 'bg-slate-600'
                                : 'bg-sky-500'
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                          <span>Début: {obj.dateDebut}</span>
                          <span>Màj: {obj.dateDerniereMaj || obj.createdAt.slice(0, 10)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                        <button
                          onClick={() => handleOpenQuickUpdate(obj)}
                          className="px-2.5 py-1 text-xs font-bold rounded-lg bg-sky-500/20 text-sky-400 hover:bg-sky-500/30 border border-sky-500/30 transition cursor-pointer"
                          title="Mise à jour rapide de la valeur et statut"
                        >
                          Progression
                        </button>
                        <button
                          onClick={() => handleOpenEdit(obj)}
                          className="p-1 text-slate-400 hover:text-white transition cursor-pointer"
                          title="Modifier"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(obj.id)}
                          className="p-1 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QUICK UPDATE PROGRESS MODAL */}
      {quickTarget && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Mise à jour progression</h3>
                <p className="text-xs text-slate-400">{quickTarget.intitule}</p>
              </div>
              <button
                onClick={() => setQuickTarget(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                  Valeur Actuelle (Cible : {quickTarget.valeurCible} {quickTarget.uniteCible})
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={quickValeur}
                  onChange={(e) => setQuickValeur(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-bold text-lg focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Statut</label>
                <select
                  value={quickStatut}
                  onChange={(e) => setQuickStatut(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-semibold focus:outline-none focus:border-sky-500"
                >
                  <option value="EN_COURS">EN COURS</option>
                  <option value="ATTEINT">ATTEINT</option>
                  <option value="NON_ATTEINT">NON ATTEINT</option>
                  <option value="ABANDONNE">ABANDONNÉ</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setQuickTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer hover:bg-slate-700 text-sm"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-lg shadow-sky-950 cursor-pointer"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FULL CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-sky-500/20 text-sky-400 rounded-xl">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">
                    {editingObjectif ? 'Modifier l\'Objectif QHSE' : 'Créer un Objectif QHSE'}
                  </h3>
                  <p className="text-xs text-slate-400">Clause ISO 45001 / ISO 14001 / ISO 9001 - 6.2 Planification des objectifs mesurables</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Chantier / Site *</label>
                  <select
                    value={formSite}
                    onChange={(e) => {
                      const newSite = e.target.value as Site;
                      setFormSite(newSite);
                      // Filtrer les CAPA sélectionnés si le site change
                      setFormPlanActionIds(prev => prev.filter(id => {
                        const capa = allCapas.find(c => c.id === id);
                        return capa && capa.site === newSite;
                      }));
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="SMI">SMI</option>
                    <option value="OUMEJRANE">Oumejrane</option>
                    <option value="KOUDIA">Koudia</option>
                    <option value="OUANSIMI">Ouansimi</option>
                    <option value="BOU-AZZER">Bou-Azzer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Type d&apos;objectif *</label>
                  <select
                    value={formTypeRisque}
                    onChange={(e) => setFormTypeRisque(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="SECURITE">Sécurité (ISO 45001)</option>
                    <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
                    <option value="QUALITE">Qualité (ISO 9001)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Clause ISO liée</label>
                  <input
                    type="text"
                    value={formClauseLiee}
                    onChange={(e) => setFormClauseLiee(e.target.value)}
                    placeholder="Ex: 6.2, 8.1, 7.2"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Intitulé de l&apos;Objectif *</label>
                <input
                  type="text"
                  required
                  value={formIntitule}
                  onChange={(e) => setFormIntitule(e.target.value)}
                  placeholder="Ex: Réduire le taux de fréquence des accidents avec arrêt à zéro"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Indicateur de mesure *</label>
                <input
                  type="text"
                  required
                  value={formIndicateur}
                  onChange={(e) => setFormIndicateur(e.target.value)}
                  placeholder="Ex: Taux de Fréquence TF, Nombre de sensibilisations, Taux de conformité VGP"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Valeur Cible *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formValeurCible}
                    onChange={(e) => setFormValeurCible(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Unité Cible *</label>
                  <input
                    type="text"
                    required
                    value={formUniteCible}
                    onChange={(e) => setFormUniteCible(e.target.value)}
                    placeholder="%, h, ppm, accidents"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Valeur Actuelle *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formValeurActuelle}
                    onChange={(e) => setFormValeurActuelle(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Date de début *</label>
                  <input
                    type="date"
                    required
                    value={formDateDebut}
                    onChange={(e) => setFormDateDebut(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Date d&apos;échéance cible *</label>
                  <input
                    type="date"
                    required
                    value={formDateEcheance}
                    onChange={(e) => setFormDateEcheance(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Responsable *</label>
                  <input
                    type="text"
                    required
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                    placeholder="Ex: Yahya O. (Directeur HSE)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Statut *</label>
                  <select
                    value={formStatut}
                    onChange={(e) => setFormStatut(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="EN_COURS">EN COURS</option>
                    <option value="ATTEINT">ATTEINT</option>
                    <option value="NON_ATTEINT">NON ATTEINT</option>
                    <option value="ABANDONNE">ABANDONNÉ</option>
                  </select>
                </div>
              </div>

              {/* SÉLECTION MULTIPLE DE PLANS D'ACTIONS CAPA (FILTRÉS STRICTEMENT PAR SITE) */}
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Plans d&apos;action CAPA associés (Filtrés sur le site {formSite})
                </label>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 max-h-36 overflow-y-auto space-y-2">
                  {allCapas.filter(c => c.site === formSite).length === 0 ? (
                    <div className="text-xs text-slate-500">Aucun plan d&apos;action CAPA disponible pour le site {formSite}.</div>
                  ) : (
                    allCapas.filter(c => c.site === formSite).map((capa) => {
                      const isChecked = formPlanActionIds.includes(capa.id);
                      return (
                        <label key={capa.id} className="flex items-center space-x-2 text-xs text-slate-300 hover:text-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormPlanActionIds([...formPlanActionIds, capa.id]);
                              } else {
                                setFormPlanActionIds(formPlanActionIds.filter(id => id !== capa.id));
                              }
                            }}
                            className="rounded bg-slate-900 border-slate-700 text-sky-500 focus:ring-0 cursor-pointer"
                          />
                          <span>[{capa.site}] {capa.description.slice(0, 55)}...</span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              {/* FOOTER ACTIONS */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer hover:bg-slate-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-sky-950 cursor-pointer"
                >
                  {editingObjectif ? 'Enregistrer les modifications' : 'Créer l\'objectif SSE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}



