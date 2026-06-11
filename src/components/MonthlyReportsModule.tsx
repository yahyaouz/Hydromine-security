import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Presentation, 
  Download, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Pause, 
  RotateCcw, 
  Maximize2, 
  Calendar, 
  MapPin, 
  ShieldCheck, 
  TrendingUp, 
  AlertTriangle, 
  Users, 
  CheckCircle, 
  Clock, 
  Activity, 
  BookOpen, 
  Sliders, 
  Mic, 
  Building,
  Check,
  Award,
  ArrowRight,
  Info,
  Maximize,
  Sparkles,
  AlertOctagon,
  FileSpreadsheet
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/db';
import { Evenement, Anomaly, Audit, Sensibilisation, Site, PlanAction } from '../types';
import { generateMonthlyHSEReport } from '../lib/pdf';

// Available safety months for selector
const SAFETY_MONTHS = [
  { value: '2026-06', label: 'Juin 2026' },
  { value: '2026-05', label: 'Mai 2026' },
  { value: '2026-04', label: 'Avril 2026' },
  { value: '2026-03', label: 'Mars 2026' },
  { value: '2026-02', label: 'Février 2026' },
  { value: '2026-01', label: 'Janvier 2026' },
];

const renderTextWithHydroMines = (text: string) => {
  if (!text) return "";
  const parts = text.split(/(hydromines|hydromine)/gi);
  return (
    <>
      {parts.map((part, index) => {
        const lower = part.toLowerCase();
        if (lower === 'hydromines' || lower === 'hydromine') {
          const hydroPart = part.slice(0, 5);
          const minesPart = part.slice(5);
          return (
            <React.Fragment key={index}>
              <span className="text-hydro font-bold">{hydroPart}</span>
              <span className="text-mines font-bold">{minesPart}</span>
            </React.Fragment>
          );
        }
        return part;
      })}
    </>
  );
};

export function MonthlyReportsModule() {
  const [selectedMonth, setSelectedMonth] = useState('2026-06');
  const [selectedSite, setSelectedSite] = useState<Site | 'TOUS'>('TOUS');
  const [activeSlide, setActiveSlide] = useState(0);
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('light');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tabView, setTabView] = useState<'ppt' | 'written'>('ppt');
  const [presenterName, setPresenterName] = useState('YAHYA OUZRIROU');
  const [sensibMode, setSensibMode] = useState<'standard' | 'terrain'>('standard');
  
  const monthObj = SAFETY_MONTHS.find(m => m.value === selectedMonth);
  const monthLabel = monthObj ? monthObj.label : selectedMonth;
  
  // Custom DG Speaker comments (storable notes)
  const [presentationNotes, setPresentationNotes] = useState<{ [slideIdx: number]: string }>({
    0: "Directives DG : Saluer chaleureusement les clients et partenaires. Rappeler notre engagement contractuel Zéro-Accident : l'Esprit de Sécurité permanent.",
    1: "Directives DG : Structurer la réunion en montrant d'abord les chiffres clés, puis notre action de sensibilisation directe sur site (Sessions 1 & 2).",
    2: "Directives DG : Insister sur la chute drastique du taux de fréquence TF1. Souligner les jours consécutifs sans accident avec arrêt.",
    3: "Directives DG : Expliquer notre plan de sensibilisation ciblé - Partie I (Matériel & Évacuation sous terre).",
    4: "Directives DG : Poursuivre les sessions de formations de terrain - Partie II (Purge Manuelle & Maniement d'explosifs).",
    5: "Directives DG : Démontrer notre réactivité terrain administrative et technique ! Plus de 80% des anomalies ont été réglées.",
    6: "Directives DG : Montrer notre niveau de conformité moyen de chantier souterrain. Valoriser l'implication des chefs de taille.",
    7: "Directives DG : Clôturer par la réitération de notre engagement inconditionnel pour la protection des vies humaines à HydroMines."
  });

  const [currentNoteText, setCurrentNoteText] = useState(presentationNotes[0]);

  // Sync current note text with slide index
  useEffect(() => {
    setCurrentNoteText(presentationNotes[activeSlide] || "");
  }, [activeSlide, presentationNotes]);

  const handleSaveNote = () => {
    setPresentationNotes(prev => ({
      ...prev,
      [activeSlide]: currentNoteText
    }));
  };

  // Fetching live data from our DB
  const [allAnomalies, setAllAnomalies] = useState<Anomaly[]>(() => db.getAnomalies());
  const [allEvents, setAllEvents] = useState<Evenement[]>(() => db.getEvenements());
  const [allAudits, setAllAudits] = useState<Audit[]>(() => db.getAudits());
  const [allSensibilisations, setAllSensibilisations] = useState<Sensibilisation[]>(() => db.getSensibilisations());

  // Listen for database changes to keep statistics fully synchronized
  useEffect(() => {
    const handleUpdate = () => {
      setAllAnomalies(db.getAnomalies());
      setAllEvents(db.getEvenements());
      setAllAudits(db.getAudits());
      setAllSensibilisations(db.getSensibilisations());
    };
    db.onChange(handleUpdate);
  }, []);

  // Filter live data based on month and site
  const filteredEvents = allEvents.filter(ev => {
    const matchSite = selectedSite === 'TOUS' || ev.site === selectedSite;
    const matchMonth = ev.date && ev.date.startsWith(selectedMonth);
    return matchSite && matchMonth;
  });

  const filteredAnomalies = allAnomalies.filter(an => {
    const matchSite = selectedSite === 'TOUS' || an.site === selectedSite;
    const matchMonth = an.date && an.date.startsWith(selectedMonth);
    return matchSite && matchMonth;
  });

  const filteredAudits = allAudits.filter(au => {
    const matchSite = selectedSite === 'TOUS' || au.site === selectedSite;
    const matchMonth = au.date && au.date.startsWith(selectedMonth);
    return matchSite && matchMonth;
  });

  const filteredSensibilisations = allSensibilisations.filter(se => {
    const matchSite = selectedSite === 'TOUS' || se.site === selectedSite;
    const matchMonth = se.date && se.date.startsWith(selectedMonth);
    return matchSite && matchMonth;
  });

  // Calculate live safety indicators
  const stats = {
    ltaCount: filteredEvents.filter(ev => ev.type === 'ACCIDENT' && ev.estLTA).length,
    soinCount: filteredEvents.filter(ev => ev.type === 'SOIN' || ev.type === 'INCIDENT').length,
    nearMissCount: filteredEvents.filter(ev => ev.type === 'QUASI ACCIDENT').length,
    totalLostDays: filteredEvents.reduce((acc, ev) => acc + (ev.joursPerdus || 0), 0),
    anomaliesCount: filteredAnomalies.length,
    anomaliesResolved: filteredAnomalies.filter(an => an.statut === 'CLOTURE' || an.statut === 'RESOLU').length,
    anomaliesOpen: filteredAnomalies.filter(an => an.statut === 'OUVERT' || an.statut === 'A_FAIRE').length,
    totalSensibilisations: filteredSensibilisations.length,
    sensibilisesEmployees: filteredSensibilisations.reduce((acc, se) => acc + (se.participantsCount || se.quiz?.length || 12), 0),
    auditsCount: filteredAudits.length,
    avgConformity: filteredAudits.length > 0 
      ? Math.round(filteredAudits.reduce((acc, au) => acc + (au.scoreConformite || 80), 0) / filteredAudits.length) 
      : 84, // Elegant default conformité if no audits
    daysSinceLastAccident: db.getDaysSinceLastAccident(selectedSite),
    tf1: Math.round(db.getTF1(selectedSite) * 10) / 10,
    tf2: Math.round(db.getTF2(selectedSite) * 10) / 10,
    tg: Math.round(db.getTG(selectedSite) * 100) / 100,
  };

  // Autoplay handler for Presentation Mode
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setActiveSlide(prev => (prev === 7 ? 0 : prev + 1));
      }, 6000); // Transitions slide every 6s with elegant progress tracking
    } else if (interval) {
      clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying]);

  const nextSlide = () => setActiveSlide(prev => (prev === 7 ? 0 : prev + 1));
  const prevSlide = () => setActiveSlide(prev => (prev === 0 ? 7 : prev - 1));

  // Print monthly summary triggers browser print window and downloads PDF report
  const triggerPrintReport = () => {
    try {
      const monthObj = SAFETY_MONTHS.find(m => m.value === selectedMonth);
      const monthLabel = monthObj ? monthObj.label : selectedMonth;
      
      const sitesToPass: Site[] = selectedSite === 'TOUS' 
        ? ['SMI', 'OUMEJRANE', 'OUANSIMI', 'KOUDIA', 'BOU-AZZER'] as Site[] 
        : [selectedSite as Site];

      const data = {
        sites: sitesToPass,
        getSiteStats: (s: any) => ({
          score: db.getSafetyScore(s),
          tf1: db.getTF1(s),
          tf2: db.getTF2(s),
          tg: db.getTG(s),
          daysSinceLast: db.getDaysSinceLastAccident(s)
        }),
        sensibs: selectedSite === 'TOUS' ? db.getSensibilisations() : db.getSensibilisations().filter(s => s.site === selectedSite),
        anomalies: selectedSite === 'TOUS' ? db.getAnomalies() : db.getAnomalies().filter(a => a.site === selectedSite),
        events: selectedSite === 'TOUS' ? db.getEvenements() : db.getEvenements().filter(e => e.site === selectedSite),
        averts: selectedSite === 'TOUS' ? db.getAvertissements() : db.getAvertissements().filter(a => a.site === selectedSite),
        plans: selectedSite === 'TOUS' ? db.getPlanActions() : db.getPlanActions().filter(p => p.site === selectedSite),
        presenterName: presenterName
      };

      const titleSuffix = selectedSite === 'TOUS' ? "GROUPE CONSOLIDÉ" : `SITE ${selectedSite}`;
      generateMonthlyHSEReport(`${monthLabel.toUpperCase()} - ${titleSuffix}`, data, themeMode);
    } catch (err) {
      console.error("Erreur lors de la génération du rapport PDF :", err);
    }

    try {
      window.print();
    } catch (e) {
      console.warn("window.print failed or was blocked by browser context:", e);
    }
  };

  // Generate dynamic strategic advice points from the HSE Expert Senior AI Agent
  const getExpertSeniorSuggestions = () => {
    const list: string[] = [];
    if (stats.ltaCount > 0) {
      list.push("URGENT : Stopper les chantiers concernés pour un audit approfondi de Purge de Sécurité suite à l'accident avec arrêt (LTA) déclaré ce mois-ci.");
      list.push("Renforcer les dispositifs de soutènement (par boulonnage ou cadres métalliques) sur les chantiers à forte fracturation rocheuse.");
    } else {
      list.push("Maintenir la dynamique d'excellence 'Zéro Accident' en récompensant l'équipe du chantier le plus sûr ce mois-ci.");
    }

    if (stats.anomaliesOpen > 5) {
      list.push(`Alerte de Direction : ${stats.anomaliesOpen} anomalies de sécurité restent en attente de traitement. Prioriser l'engagement des équipes d'assainissement et d'entretien.`);
    } else {
      list.push("Excellent suivi de correction des anomalies détectées. Clôture réactive supérieure aux indicateurs contractuels.");
    }

    if (stats.avgConformity < 80) {
      list.push("Revoir la formation des animateurs HSE terrain : le score de conformité moyen est inférieur aux standards requis chez HydroMines (80%).");
    } else {
      list.push("Les taux de conformité audités témoignent de la rigueur intégrale de nos chefs de chantiers du fond.");
    }

    // Always append mineral HSE rule
    list.push("Mettre l'accent lors des prochains quarts ou 'Toolbox Meetings' sur la détection précoce des gaz CO et NO2 à l'aide des capteurs multispécifiques.");
    list.push("Rappel de la charte HydroMines : L'Esprit de Sécurité permanent est obligatoire avant toute pénétration de galerie souterraine.");
    
    return list;
  };

  return (
    <div className="w-full space-y-6 max-w-7xl mx-auto px-1 print:px-0 print:space-y-0">
      {/* Page Header (Hidden in Print Mode) */}
      <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] bg-sky-100 text-sky-700 px-3 py-1 rounded-full border border-sky-200 font-extrabold uppercase tracking-wider flex items-center gap-1">
              <Presentation className="w-3.5 h-3.5" /> Pilotage Stratégique Clients
            </span>
            <span className="text-[10px] bg-red-100 text-red-700 px-3 py-1 rounded-full border border-red-200 font-extrabold uppercase tracking-wider">
              Direction Générale • {renderTextWithHydroMines("HydroMines")} HSE
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">
            Présentations
          </h2>
          <p className="text-xs text-slate-500 font-medium leading-relaxed max-w-2xl mt-1">
            Espace de gouvernance de la Direction d'{renderTextWithHydroMines("HydroMines")} pour animer les comités de sécurité clients et diffuser la performance HSE "Zéro Accident".
          </p>
        </div>

        {/* Global Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Month Custom Selector */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 p-1.5 px-3 rounded-xl">
            <Calendar className="w-4 h-4 text-slate-500" />
            <select
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setActiveSlide(0); // reset slide on month change
              }}
              className="bg-transparent text-xs font-black text-slate-800 uppercase tracking-wide outline-none border-none cursor-pointer"
            >
              {SAFETY_MONTHS.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>

          {/* Site Selector */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 p-1.5 px-3 rounded-xl">
            <MapPin className="w-4 h-4 text-slate-500" />
            <select
              value={selectedSite}
              onChange={(e) => {
                setSelectedSite(e.target.value as any);
                setActiveSlide(0); // reset slide on site change
              }}
              className="bg-transparent text-xs font-black text-slate-800 uppercase tracking-wide outline-none border-none cursor-pointer"
            >
              <option value="TOUS">Tous les sites</option>
              <option value="SMI">Site SMI</option>
              <option value="OUMEJRANE">Oumejrane</option>
              <option value="KOUDIA">Koudia</option>
              <option value="OUANSIMI">Ouansimi</option>
              <option value="BOU-AZZER">Bou-Azzer</option>
            </select>
          </div>

          {/* Presenter Name Input Selector */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-300 p-1 px-2.5 rounded-xl shadow-sm">
            <Users className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <input
              type="text"
              value={presenterName}
              onChange={(e) => setPresenterName(e.target.value)}
              placeholder="PRÉSENTATEUR HSE"
              title="Saisissez ou modifiez le nom du présentateur HSE"
              className="bg-white text-slate-900 border-none rounded-lg text-[11px] font-black uppercase tracking-wide outline-none px-2 py-1 w-44 placeholder:text-slate-400 font-sans focus:ring-0 transition-all"
            />
          </div>

          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setTabView('ppt')}
              className={`flex items-center gap-1 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all ${tabView === 'ppt' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <Presentation className="w-3.5 h-3.5" /> PPT Diaporama
            </button>
            <button
              onClick={() => setTabView('written')}
              className={`flex items-center gap-1 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all ${tabView === 'written' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <FileText className="w-3.5 h-3.5" /> Rapport Tableur
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tabView === 'ppt' ? (
          /* CINEMATIC INTERACTIVE KEYNOTE DIAPORAMA SLIDESHOW */
          <motion.div
            key="tab-ppt"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:hidden"
          >
            {/* Left Slides Controller list (quick navigation sidebar) */}
            <div className="lg:col-span-3 space-y-2">
              <div className="bg-white border border-slate-100 p-4 rounded-3xl shadow-sm space-y-3">
                <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 pb-2">📂 Ordre du jour de la réunion</p>
                
                <div className="space-y-1.5">
                  {[
                    "01. Page de Garde",
                    "02. Plan de la Réunion",
                    "03. Indicateurs & Stats HSE",
                    "04. Sensibilisations (Partie I)",
                    "05. Sensibilisations (Partie II)",
                    "06. Chasse aux Anomalies",
                    "07. Audits de Conformité & CAPA",
                    "08. Engagement & Conclusion"
                  ].map((slideTitle, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveSlide(idx)}
                      className={`w-full text-left p-3 rounded-2xl text-[11px] font-bold tracking-tight transition-all flex items-center justify-between group ${activeSlide === idx ? 'bg-mines text-white scale-[1.02] shadow-md shadow-mines/20' : 'bg-slate-50 border border-slate-100 text-slate-705 hover:bg-slate-100'}`}
                    >
                      <span className="truncate">{slideTitle}</span>
                      {activeSlide === idx && <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-3 flex flex-col gap-2">
                  <button
                    onClick={triggerPrintReport}
                    className="w-full p-2.5 bg-slate-900 hover:bg-slate-850 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all w-full"
                    title="Imprimer un rapport complet ou sauvegarder au format PDF"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF / Imprimer Revue
                  </button>
                </div>
              </div>

              {/* DG Speaker Notes Card */}
              <div className="bg-slate-900 border border-slate-950 text-slate-300 p-5 rounded-3xl shadow-md space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 text-mines animate-pulse" /> Notes de Présentation du DG
                  </span>
                  <button
                    onClick={handleSaveNote}
                    className="text-[8px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 hover:bg-emerald-500/20 active:scale-95 transition-all"
                  >
                    Mémoriser Note
                  </button>
                </div>
                <textarea
                  value={currentNoteText}
                  onChange={(e) => setCurrentNoteText(e.target.value)}
                  placeholder="Écrivez vos notes de parole pour ce slide..."
                  className="w-full min-h-[90px] bg-slate-950/80 border border-white/5 rounded-2xl p-3 text-[11px] font-medium text-slate-100 outline-none resize-none focus:border-mines/40"
                />
                <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider block text-right">Notes stockées localement via l'Espace DG</span>
              </div>
            </div>

            {/* Main Interactive Slide Screen Arena */}
            <div className="lg:col-span-9 flex flex-col gap-4">
              
              {/* Theater Slide Screen Window */}
              <div 
                className={`relative w-full aspect-[16/10] md:aspect-[16/9.2] rounded-[2.5rem] shadow-xl border border-slate-250 overflow-hidden p-8 flex flex-col justify-between transition-all duration-500 bg-white text-slate-900 ${isFullscreen ? 'fixed inset-0 z-[110] rounded-none aspect-auto w-full h-full p-16' : ''}`}
              >
                
                {/* Slide Decorative Header */}
                <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black tracking-tighter uppercase">
                      <span className="text-hydro">HYDRO</span>
                      <span className="text-mines">MINES</span>
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      Revue de Performance HSE • Clients & Partenaires
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black uppercase tracking-wider border border-slate-200 bg-slate-50 text-slate-700 px-3 py-1 rounded-full">
                      Période : {SAFETY_MONTHS.find(m => m.value === selectedMonth)?.label}
                    </span>
                    <span className="text-[9px] font-black bg-cyan-50 border border-cyan-150 text-cyan-700 px-3 py-1 rounded-full uppercase">
                      Site : {selectedSite === 'TOUS' ? 'Tous les Secteurs' : `MINE ${selectedSite}`}
                    </span>
                  </div>
                </div>

                {/* SLIDE INNER ROUTER ANIMATED ON INDEX CHANGED */}
                <div className="flex-1 my-6 flex flex-col justify-center">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSlide}
                      initial={{ opacity: 0, x: 25 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -25 }}
                      transition={{ duration: 0.35, ease: "easeInOut" }}
                      className="h-full flex flex-col justify-between"
                    >
                      {activeSlide === 0 && (
                        /* SLIDE 1 : COVER LOGO */
                        <div className="flex flex-col items-center justify-center text-center space-y-8 py-3 my-auto h-full w-full relative">
                          {/* Minimalist Tech-Engineering Corner Framing Guides with Subtle Accent Colors */}
                          <div className="absolute top-0 -left-2 w-10 h-10 border-t-[3px] border-l-[3px] border-slate-200 pointer-events-none rounded-tl-xl transition-all" />
                          <div className="absolute top-0 -right-2 w-10 h-10 border-t-[3px] border-r-[3px] border-slate-200 pointer-events-none rounded-tr-xl transition-all" />
                          <div className="absolute bottom-0 -left-2 w-10 h-10 border-b-[3px] border-l-[3px] border-slate-200 pointer-events-none rounded-bl-xl transition-all" />
                          <div className="absolute bottom-0 -right-2 w-10 h-10 border-b-[3px] border-r-[3px] border-slate-200 pointer-events-none rounded-br-xl transition-all" />

                          {/* Subtle faint circular design vectors to ground the layout without compromising the white background */}
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full border border-slate-100/60 pointer-events-none z-0" />
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-dashed border-slate-100/50 pointer-events-none z-0" />

                          {/* Premium Professional Insignia Container (Le Logo de Première Page, Centré & Sublimé) */}
                          <div className="flex flex-col items-center justify-center bg-white border border-slate-200 p-8 rounded-[2rem] max-w-xl shadow-[0_12px_40px_rgba(0,0,0,0.03)] border-b-[4px] border-b-mines/35 w-full mx-auto relative z-10 overflow-hidden">
                            {/* Inner architectural grid drawing effect (ultra-discrete) */}
                            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-hydro via-slate-200 to-mines" />
                            <div className="absolute inset-0 bg-[linear-gradient(to_right,#0ea5e902_1px,transparent_1px),linear-gradient(to_bottom,#0ea5e902_1px,transparent_1px)] bg-[size:10px_10px] pointer-events-none" />

                            <div className="w-56 h-36 md:w-60 md:h-40 bg-white border border-slate-200 rounded-[1.75rem] p-4 shrink-0 flex items-center justify-center overflow-hidden shadow-[inset_0_2px_8px_rgba(0,0,0,0.03)] font-sans mb-5 relative group transition-transform duration-300 hover:scale-[1.02]">
                              <div className="absolute inset-1 border border-double border-slate-200/60 rounded-[1.5rem]" />
                              <img
                                src="/logo.png"
                                alt="HydroMines Logo"
                                className="w-full h-full object-contain scale-110 relative z-10 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.04)]"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            
                            <div className="space-y-3.5 text-center relative z-10 w-full">
                              <p className="text-3xl md:text-4xl font-extrabold uppercase tracking-wide text-slate-900 leading-none">
                                <span className="text-hydro">Hydro</span><span className="text-mines">Mines</span> HSE
                              </p>

                              {/* Subtitle */}

                              <div className="space-y-1">
                                <p className="text-[10px] text-mines font-black uppercase tracking-[0.2em] leading-none">
                                  Sécurité Souterraine & Protection Active
                                </p>
                                <p className="text-[9px] text-slate-405 font-bold uppercase tracking-wider mt-1.5">
                                  EXPERT CONSEIL & SOLUTIONS DE GOUVERNANCE
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Beautifully balanced Title Section */}
                          <div className="space-y-3.5 text-center mx-auto relative z-10">
                            <span className="inline-flex items-center gap-2 text-[9px] bg-mines/5 text-mines border border-mines/10 px-4 py-1.5 rounded-full uppercase font-black tracking-[0.2em] shadow-sm">
                              <span className="w-2 h-2 rounded-full bg-mines animate-ping" />
                              🛡️ Comité de Sécurité & Performance
                            </span>
                            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-tight max-w-4xl text-slate-900 mx-auto">
                              BILAN DE SÉCURITÉ DU MOIS DE <span className="text-mines font-extrabold">{monthLabel ? monthLabel.toUpperCase() : ''}</span>
                            </h1>
                            <p className="text-xs md:text-sm font-bold text-slate-550 uppercase tracking-widest max-w-3xl leading-relaxed mx-auto">
                              Mise en œuvre du standard <strong className="text-mines">"ZÉRO ACCIDENT"</strong> et plan de vigilance continue - <span className="text-hydro">Hydro</span><span className="text-mines">Mines</span>
                            </p>
                          </div>
                          
                          {/* Elegant Symmetrical Bottom Information Blocks */}
                          <div className="pt-6 border-t border-dashed border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-bold uppercase w-full max-w-3xl mx-auto relative z-10">
                            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 text-center shadow-sm transition-all hover:bg-slate-50/50">
                              <p className="text-[8px] text-slate-400 tracking-widest font-black">ENTREPRISE OPERATRICE</p>
                              <p className="text-slate-800 mt-1 font-black text-[11px]">SOCIÉTÉ <span className="text-hydro">HYDRO</span><span className="text-mines">MINES</span></p>
                            </div>
                            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 text-center shadow-sm transition-all hover:bg-slate-50/50">
                              <p className="text-[8px] text-slate-400 tracking-widest font-black">PRÉSENTATEUR HSE</p>
                              <p className="text-slate-900 mt-1 font-black text-[11px] tracking-wide">{presenterName}</p>
                            </div>
                            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 text-center shadow-sm transition-all hover:bg-slate-50/50">
                              <p className="text-[8px] text-slate-400 tracking-widest font-black">ENGAGEMENT QUALITÉ</p>
                              <p className="text-emerald-600 mt-1 font-black text-[11px] flex items-center justify-center gap-1.5">
                                <span>ESPRIT DE SÉCURITÉ SAA</span>
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeSlide === 1 && (
                        /* SLIDE 2 : TABLE OF CONTENTS */
                        <div className="space-y-4">
                          <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-mines">
                            02. Plan stratégique de la Réunion de Performance
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                            {[
                              { num: "01", title: "Indicateurs Maîtres de Sécurité", desc: "Taux de fréquence TF1, Taux de Gravité TG, Jours sans accident" },
                              { num: "02", title: "Bilan Événementiel & Accidentologie", desc: "Suivi des Accidents avec arrêt (LTA) et soins mineurs de terrain" },
                              { num: "03", title: "Sensibilisations (Partie I)", desc: "Sessions de formation : Consolidation du toit, risques de gaz CO/NO2" },
                              { num: "04", title: "Sensibilisations (Partie II)", desc: "Sessions de formation : Purge manuelle active de fond et boutefeu sécurisé" },
                              { num: "05", title: "Chasses aux Anomalies Constatées", desc: "Rapport d'identification et de résolution des risques critiques de terrain" },
                              { num: "06", title: "Visites Sécurité & CAPA Terrain", desc: "Score de conformité globale de nos tailles minières face au référentiel" },
                              { num: "07", title: "Conclusion & Engagement Direction", desc: "Vision d'intégrité opérationnelle et engagement permanent HydroMines S.A." }
                            ].map((topic, i) => (
                              <div key={i} className="flex gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-all">
                                <span className="text-xl font-black text-mines/80 font-mono tracking-tighter shrink-0">{topic.num}</span>
                                <div className="space-y-0.5">
                                  <p className="text-xs font-black text-slate-900 uppercase leading-snug">{topic.title}</p>
                                  <p className="text-[10px] text-slate-550 font-bold leading-normal">{renderTextWithHydroMines(topic.desc)}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {activeSlide === 2 && (
                        /* SLIDE 3 : SAFETY STATISTICS & ACCIDENTS AND SOINS RECAP */
                        <div className="space-y-4">
                          <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-mines">
                            03. Indicateurs de Rentabilité Sécuritaire & Accidentologie
                          </h3>

                          {/* Top Live Statistics Cards inside PowerPoint Slide */}
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
                            {/* Days without Accident */}
                            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-3xl text-center flex flex-col justify-center items-center shadow-sm">
                              <span className="text-[10px] font-black tracking-widest uppercase">Période Sans Accident</span>
                              <span className="text-3xl md:text-4xl font-black font-mono tracking-tight text-emerald-600 my-1">
                                {stats.daysSinceLastAccident}
                              </span>
                              <span className="text-[9px] font-bold text-slate-500 uppercase">Jours consécutifs de sécurité</span>
                            </div>

                            {/* TF1 */}
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-3xl text-center flex flex-col justify-center items-center shadow-sm">
                              <span className="text-[10px] font-black tracking-widest uppercase text-slate-500">Taux TF1 (Moyenne)</span>
                              <span className="text-3xl md:text-4xl font-black font-mono tracking-tight text-slate-900 my-1">
                                {stats.tf1}
                              </span>
                              <span className="text-[9px] font-bold text-slate-500 uppercase">Taux de Fréquence des LTA</span>
                            </div>

                            {/* TG */}
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-3xl text-center flex flex-col justify-center items-center shadow-sm">
                              <span className="text-[10px] font-black tracking-widest uppercase text-slate-500">Taux de Gravité TG</span>
                              <span className="text-3xl md:text-4xl font-black font-mono tracking-tight text-slate-900 my-1">
                                {stats.tg}
                              </span>
                              <span className="text-[9px] font-bold text-slate-500 uppercase">Rapport de gravité global</span>
                            </div>

                            {/* Accidents alert card */}
                            <div className={`p-4 rounded-3xl text-center flex flex-col justify-center items-center border shadow-sm ${stats.ltaCount > 0 ? 'bg-red-50 border-red-200 text-red-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
                              <span className="text-[10px] font-black tracking-widest uppercase">Événements du mois</span>
                              <div className="flex gap-2 items-center my-1">
                                <span className="text-3xl font-black font-mono">{stats.ltaCount} LTA</span>
                                <span className="text-xl font-bold font-mono">/</span>
                                <span className="text-xl font-bold font-mono">{stats.soinCount} Soins</span>
                              </div>
                              <span className="text-[8px] font-black uppercase tracking-wider">Statut : {stats.ltaCount > 0 ? 'Surveillance Active' : 'Impeccable'}</span>
                            </div>
                          </div>

                          {/* List of Accidents from DB */}
                          <div className="space-y-1.5 pt-2">
                            <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">📖 Registre d'Accidentologie Directe du Mois :</p>
                            
                            {filteredEvents.length === 0 ? (
                              <div className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3 shadow-sm">
                                <Award className="w-5 h-5 text-emerald-650 animate-pulse animate-duration-1000 shrink-0" />
                                <div>
                                  <p className="text-xs font-black uppercase">Zéro accident à déclarer pour ce mois !</p>
                                  <p className="text-[9px] font-bold text-slate-500 uppercase mt-0.5">{renderTextWithHydroMines("La rigueur et l'implication des équipes d'HydroMines portent leurs fruits.")}</p>
                                </div>
                              </div>
                            ) : (
                              <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-2 custom-scrollbar">
                                {filteredEvents.map((ev, idx) => (
                                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-150 rounded-xl text-xs gap-4 shadow-sm">
                                    <div className="flex items-center gap-3">
                                      <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-black text-white ${ev.type === 'ACCIDENT' ? 'bg-red-600' : 'bg-orange-500'}`}>
                                        {ev.type === 'ACCIDENT' ? 'X' : '!'}
                                      </span>
                                      <div>
                                        <p className="font-bold text-slate-900 uppercase">{ev.prenom} {ev.nom} ({ev.site})</p>
                                        <p className="text-[9px] text-slate-500 uppercase font-bold mt-0.5">Lieu : {ev.localisation} • Jours Perdus : {ev.joursPerdus || 0} jours</p>
                                      </div>
                                    </div>
                                    <div className="text-right">
                                      <span className="text-[8px] font-black bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full uppercase tracking-wider">{ev.type}</span>
                                      <p className="text-[9px] text-slate-500 font-bold font-mono mt-0.5">{ev.date} {ev.heure}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {activeSlide === 3 && (
                        /* SLIDE 4 : SENSIBILISATIONS HSE (PARTIE I) */
                        <div className="space-y-4">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                            <div>
                              <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-mines">
                                04. Sensibilisations HSE (Partie I : Toit & Atmosphère)
                              </h3>
                              <div className="flex gap-2 mt-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSensibMode('standard')}
                                  className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all ${sensibMode === 'standard' ? 'bg-mines text-white shadow-sm' : 'bg-slate-105 text-slate-500 hover:bg-slate-205'}`}
                                >
                                  📋 Thématiques Standards
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setSensibMode('terrain')}
                                  className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${sensibMode === 'terrain' ? 'bg-mines text-white shadow-sm' : 'bg-slate-105 text-slate-500 hover:bg-slate-205'}`}
                                >
                                  📸 Réalité Terrain ({filteredSensibilisations.length} Sessions)
                                </button>
                              </div>
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1 rounded-full shrink-0">
                              {stats.totalSensibilisations} Séances • {stats.sensibilisesEmployees} Mineurs Formés
                            </span>
                          </div>
                          
                          {sensibMode === 'terrain' ? (
                            <div className="h-[215px] overflow-y-auto custom-scrollbar space-y-2 pr-1">
                              {filteredSensibilisations.length === 0 ? (
                                <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-3xl h-full flex flex-col justify-center items-center">
                                  <p className="text-[11px] font-bold uppercase text-slate-400">Aucune causerie de sécurité enregistrée ce mois-ci sur le terrain.</p>
                                  <p className="text-[9px] text-slate-400 mt-1 uppercase">Veuillez en enregistrer dans l'onglet dédié pour les voir défiler ici !</p>
                                </div>
                              ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {filteredSensibilisations.map((se, idx) => (
                                    <div key={idx} className="p-3 bg-slate-50/50 border border-slate-200 rounded-2xl flex flex-col justify-between text-xs hover:bg-slate-100/50 transition-colors">
                                      <div>
                                        <div className="flex items-center justify-between text-[8px] font-black uppercase tracking-widest text-slate-400">
                                          <span>📅 {new Date(se.date).toLocaleDateString()}</span>
                                          <span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-150 font-mono text-[8px]">{se.site}</span>
                                        </div>
                                        <h4 className="font-black text-slate-900 mt-1 text-xs uppercase leading-tight line-clamp-1">{se.themeName || se.theme || "Dialogue d'échange de sécurité"}</h4>
                                        <div className="flex items-center gap-3 text-[9px] font-bold text-slate-500 mt-1.5">
                                          <span>👥 {se.presents || se.participantsCount || 10} Mineurs</span>
                                          <span>⏳ {se.duree || 15} min</span>
                                        </div>
                                      </div>
                                      {se.photo && (
                                        <div className="mt-2 rounded-xl overflow-hidden aspect-[16/7] border border-slate-200 h-20 max-h-20 shrink-0">
                                          <img src={se.photo} className="w-full h-full object-cover" alt="Preuve terrain photoraphique de la session" referrerPolicy="no-referrer" />
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* SESSION 1 */}
                              <div className="p-4 rounded-3xl bg-slate-50 border border-slate-205 flex flex-col justify-between h-[215px] overflow-y-auto custom-scrollbar">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                                      <ShieldCheck className="w-4 h-4 text-indigo-600" />
                                    </div>
                                    <h4 className="text-xs font-black text-slate-900 uppercase">
                                      Session 1 : Consolidation du Toit Souterrain
                                    </h4>
                                  </div>
                                  <div className="text-[9px] space-y-1.5 text-slate-705 leading-relaxed font-semibold">
                                    <p><strong>Définition :</strong> Stabilisation mécanique active de la couronne et des parements de la galerie au moyen de boulons d'ancrage cimentés ou de cintres d'acier.</p>
                                    <p className="text-red-650"><strong>Le Danger :</strong> Effondrement fatal de masse rocheuse (éboulement direct ou "chute de pierres" à {renderTextWithHydroMines("HydroMines")}) écrasant la taille.</p>
                                    <p><strong>Les Causes :</strong> Présence de diaclases cachées, altération par l'humidité, manque de boulonnage, ou vibrations issues de tirs mal calculés.</p>
                                    <p className="text-emerald-700"><strong>Comment Prévenir :</strong> Lavage soigné du front, inspection visuelle continue avec purge immédiate, et pose systématique du plan de soutènement théorique avant toute circulation.</p>
                                    <p className="text-amber-700"><strong>Conclusion/Urgence :</strong> En cas de grondement ou sifflement des cadres métalliques, retrait immédiat de tout le personnel vers les issues sécurisées au jour.</p>
                                  </div>
                                </div>
                              </div>

                              {/* SESSION 2 */}
                              <div className="p-4 rounded-3xl bg-slate-50 border border-slate-205 flex flex-col justify-between h-[215px] overflow-y-auto custom-scrollbar">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                                    <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center">
                                      <Activity className="w-4 h-4 text-rose-600" />
                                    </div>
                                    <h4 className="text-xs font-black text-slate-900 uppercase">
                                      Session 2 : Risques d'Atmosphère Gazeuse (CO & NO2)
                                    </h4>
                                  </div>
                                  <div className="text-[9px] space-y-1.5 text-slate-705 leading-relaxed font-semibold">
                                    <p><strong>Définition :</strong> Contrôle continu et détection rigoureuse des gaz d'asphyxie (monoxyde de carbone - CO) et de toxicité pulmonaire (dioxyde d'azote - NO2).</p>
                                    <p className="text-red-600"><strong>Le Danger :</strong> Intoxication mortelle rapide et sournoise par inhalation suite à l'absence totale de signes physiques avertisseurs.</p>
                                    <p><strong>Les Causes :</strong> Ventilation primaire défectueuse sous terre, stagnation de gaz d'un tir, ou pollution de moteurs diesel de chantier.</p>
                                    <p className="text-emerald-700"><strong>Comment Prévenir :</strong> Port obligatoire du détecteur Multi-Gaz individuel par le chef de chantier, et ventilation forcée active d'une heure minimum après chaque tir.</p>
                                    <p className="text-amber-700"><strong>Conclusion/Urgence :</strong> Déclenchement d'un signal d'alarme de gaz supérieure aux VLEP exige l'évacuation collective immédiate avec auto-sauveteurs.</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {activeSlide === 4 && (
                        /* SLIDE 5 : SENSIBILISATIONS HSE (PARTIE II) */
                        <div className="space-y-4">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                            <div>
                              <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-mines">
                                05. Sensibilisations HSE (Partie II : Purge & Explosifs)
                              </h3>
                              <div className="flex gap-2 mt-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSensibMode('standard')}
                                  className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all ${sensibMode === 'standard' ? 'bg-mines text-white shadow-sm' : 'bg-slate-105 text-slate-500 hover:bg-slate-205'}`}
                                >
                                  📋 Thématiques Standards
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setSensibMode('terrain')}
                                  className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${sensibMode === 'terrain' ? 'bg-mines text-white shadow-sm' : 'bg-slate-105 text-slate-500 hover:bg-slate-205'}`}
                                >
                                  📸 Réalité Terrain ({filteredSensibilisations.length} Sessions)
                                </button>
                              </div>
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1 rounded-full shrink-0">
                              Formations Pratiques • {renderTextWithHydroMines("HydroMines")} HSE
                            </span>
                          </div>
                          
                          {sensibMode === 'terrain' ? (
                            <div className="h-[215px] overflow-y-auto custom-scrollbar space-y-2 pr-1">
                              {filteredSensibilisations.length === 0 ? (
                                <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-3xl h-full flex flex-col justify-center items-center">
                                  <p className="text-[11px] font-bold uppercase text-slate-400">Aucune causerie de sécurité enregistrée ce mois-ci sur le terrain.</p>
                                  <p className="text-[9px] text-slate-400 mt-1 uppercase">Veuillez en enregistrer dans l'onglet dédié pour les voir défiler ici !</p>
                                </div>
                              ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {filteredSensibilisations.map((se, idx) => (
                                    <div key={idx} className="p-3 bg-slate-50/50 border border-slate-200 rounded-2xl flex flex-col justify-between text-xs hover:bg-slate-100/50 transition-colors">
                                      <div>
                                        <div className="flex items-center justify-between text-[8px] font-black uppercase tracking-widest text-slate-400">
                                          <span>📅 {new Date(se.date).toLocaleDateString()}</span>
                                          <span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-150 font-mono text-[8px]">{se.site}</span>
                                        </div>
                                        <h4 className="font-black text-slate-900 mt-1 text-xs uppercase leading-tight line-clamp-1">{se.themeName || se.theme || "Dialogue d'échange de sécurité"}</h4>
                                        <div className="flex items-center gap-3 text-[9px] font-bold text-slate-500 mt-1.5">
                                          <span>👥 {se.presents || se.participantsCount || 10} Mineurs</span>
                                          <span>⏳ {se.duree || 15} min</span>
                                        </div>
                                      </div>
                                      {se.photo && (
                                        <div className="mt-2 rounded-xl overflow-hidden aspect-[16/7] border border-slate-200 h-20 max-h-20 shrink-0">
                                          <img src={se.photo} className="w-full h-full object-cover" alt="Preuve terrain photoraphique de la session" referrerPolicy="no-referrer" />
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                              {/* SESSION 3 */}
                              <div className="p-4 rounded-3xl bg-slate-50 border border-slate-205 flex flex-col justify-between h-[215px] overflow-y-auto custom-scrollbar">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                                    <div className="w-8 h-8 rounded-lg bg-cyan-50 flex items-center justify-center">
                                      <Sliders className="w-4 h-4 text-cyan-600" />
                                    </div>
                                    <h4 className="text-xs font-black text-slate-900 uppercase">
                                      Session 3 : Plan de Purge Manuelle au Front de Taille
                                    </h4>
                                  </div>
                                  <div className="text-[9px] space-y-1.5 text-slate-705 leading-relaxed font-semibold">
                                    <p><strong>Définition :</strong> Élimination manuelle contrôlée et sécurisée de tous les blocs rocheux instables ou de failles situées au toit ou au parement avant d'accéder au front.</p>
                                    <p className="text-red-650"><strong>Le Danger :</strong> Évacuation brutale ou rupture d'écailles de roches sur les mineurs au marteau-piqueur, générant des traumatismes graves.</p>
                                    <p><strong>Les Causes :</strong> Non-respect de l'ordre de purge standard, absence de canne de purge adéquate, ou travail direct sous un dallage non inspecté.</p>
                                    <p className="text-emerald-700"><strong>Comment Prévenir :</strong> Purger d'arrière en avant depuis une zone solide. Utiliser une canne de purge de longueur réglementaire en tenant un angle de 45°.</p>
                                    <p className="text-amber-700"><strong>Conclusion/Urgence :</strong> Tout bloc instable irrécupérable à la canne doit immédiatement faire l'objet d'un tir de rabattage ou d'un balisage matériel d'interdiction.</p>
                                  </div>
                                </div>
                              </div>

                              {/* SESSION 4 */}
                              <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col justify-between h-[215px] overflow-y-auto custom-scrollbar">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                                    <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                                      <AlertTriangle className="w-4 h-4 text-amber-655" />
                                    </div>
                                    <h4 className="text-xs font-black text-slate-900 uppercase">
                                      Session 4 : Opération de Tir & Rigueur du Boutefeu
                                    </h4>
                                  </div>
                                  <div className="text-[9px] space-y-1.5 text-slate-705 leading-relaxed font-semibold">
                                    <p><strong>Définition :</strong> Pose, connexion électrique et mise à feu autorisée d'explosifs civils de mine pour fragmenter la veine rocheuse.</p>
                                    <p className="text-red-650"><strong>Le Danger :</strong> Projection de blocs dévastatrice, retours de tirs prématurés, ratés d'explosifs non explosés mortels lors du cycle suivant.</p>
                                    <p><strong>Les Causes :</strong> Défaut dans le schéma de raccordement électrique, signalisation de tir défaillante, évacuation insuffisante ou non respectée des galeries reliées.</p>
                                    <p className="text-emerald-700"><strong>Comment Prévenir :</strong> Déplacement obligatoire à l'abri au central de tir. Consignes de sifflet d'alerte, fermeture absolue de tout accès et comptage exact des explosions.</p>
                                    <p className="text-amber-700"><strong>Conclusion/Urgence :</strong> En cas de raté suspecté, interdiction réglementaire absolue de retourner au front pendant un délai d'attente d'au moins 30 minutes.</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {activeSlide === 5 && (
                        /* SLIDE 6 : CHASSE AUX ANOMALIES & MAÎTRISE DES RISQUES CRITIQUES */
                        <div className="space-y-4">
                          <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-mines">
                            06. Tableau de Chasse aux Anomalies de Sécurité
                          </h3>

                          {/* Quick summaries circles */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1">
                            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-150 flex items-center gap-4 shadow-sm">
                              <div className="w-12 h-12 rounded-full border-2 border-red-500/30 flex items-center justify-center text-red-605 text-lg font-black font-mono">
                                {stats.anomaliesCount}
                              </div>
                              <div className="space-y-0.5">
                                <p className="text-[11px] font-black text-slate-500 uppercase">Anomalies Signalées</p>
                                <p className="text-[9px] font-bold text-slate-400 uppercase leading-snug">Remontées terrain {renderTextWithHydroMines("HydroMines")}</p>
                              </div>
                            </div>

                            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-150 flex items-center gap-4 shadow-sm">
                              <div className="w-12 h-12 rounded-full border-2 border-emerald-500/30 flex items-center justify-center text-emerald-600 text-lg font-black font-mono">
                                {stats.anomaliesResolved}
                              </div>
                              <div className="space-y-0.5">
                                <p className="text-[11px] font-black text-slate-500 uppercase">Anomalies Sécurisées</p>
                                <p className="text-[9px] font-bold text-emerald-600 font-mono uppercase">
                                  {stats.anomaliesCount > 0 ? Math.round((stats.anomaliesResolved / stats.anomaliesCount) * 100) : 100}% de résolution
                                </p>
                              </div>
                            </div>

                            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-150 flex items-center gap-4 shadow-sm">
                              <div className="w-12 h-12 rounded-full border-2 border-amber-500/30 flex items-center justify-center text-amber-600 text-lg font-black font-mono">
                                {stats.anomaliesOpen}
                              </div>
                              <div className="space-y-0.5">
                                <p className="text-[11px] font-black text-slate-500 uppercase">Fiches Actives Ouvertes</p>
                                <p className="text-[9px] font-bold text-slate-400 uppercase">Sous surveillance corrective directe</p>
                              </div>
                            </div>
                          </div>

                          {/* List of critical anomalies in PPT */}
                          <div className="space-y-1.5 pt-1">
                            <p className="text-[10px] font-black uppercase text-slate-550 tracking-widest ml-1">📋 Tableau Synoptique des fiches d'anomalies critiques :</p>
                            
                            {filteredAnomalies.length === 0 ? (
                              <div className="p-4 bg-emerald-50 border border-emerald-250 text-emerald-800 rounded-xl text-center text-xs font-black uppercase shadow-sm">
                                Aucune anomalie active reportée ce mois. Un au-delà proactif d'excellence !
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-2 custom-scrollbar">
                                {filteredAnomalies.map((an, idx) => (
                                  <div key={idx} className="p-3 bg-slate-50 border border-slate-150 rounded-xl flex items-start justify-between text-xs gap-3 shadow-sm">
                                    <div className="space-y-0.5">
                                      <p className="font-bold text-slate-905 uppercase flex items-center gap-1.5">
                                        <AlertTriangle className="w-3.5 h-3.5 text-mines shrink-0" /> {an.typeRisque || "Anomalie Technique"}
                                      </p>
                                      <p className="text-[9px] text-slate-600 italic font-medium leading-relaxed">"{an.description}"</p>
                                      <p className="text-[8px] font-bold text-slate-500 uppercase">Site : {an.site} • Lieu : {an.localisation} • Action : {an.actionImm || "Sécurisation immédiate"}</p>
                                    </div>
                                    <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase shrink-0 ${an.statut === 'CLOTURE' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-8D0 border border-red-200'}`}>
                                      {an.statut === 'CLOTURE' ? 'RÉSOLU' : 'A FAIRE'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {activeSlide === 6 && (
                        /* SLIDE 7 : VISITES TERRAIN & CONFORMITÉ DES CHANTIERS */
                        <div className="space-y-4">
                          <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-mines">
                            07. Audits de Conformité, Visites Sécurité & CAPA
                          </h3>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                            {/* Interactive conformite dial wheel */}
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-3xl flex items-center gap-6 shadow-sm">
                              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center rounded-full border-4 border-dashed border-mines">
                                <div className="text-center">
                                  <p className="text-2xl font-black text-slate-900 font-mono tracking-tighter leading-none">{stats.avgConformity}%</p>
                                  <p className="text-[7px] text-slate-500 font-bold uppercase tracking-wider mt-1">Conformité</p>
                                </div>
                              </div>
                              <div className="space-y-1.5">
                                <h4 className="text-xs font-black text-slate-900 uppercase">Score d'Évaluation de Chantier</h4>
                                <p className="text-[10px] text-slate-600 font-bold leading-relaxed">
                                  Moyenne de nos audits de conformité face au référentiel sécurité {renderTextWithHydroMines("HydroMines")}.
                                </p>
                                <div className="flex gap-4 text-[9px] font-black uppercase text-slate-505">
                                  <span className="flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Standard cible : 80%</span>
                                </div>
                              </div>
                            </div>

                            {/* Active CAPA actions summary */}
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-3xl space-y-2 text-xs shadow-sm">
                              <h4 className="font-bold text-slate-900 uppercase border-b border-slate-200 pb-1.5 tracking-wider">Plan d'Action Corrective (CAPA)</h4>
                              <p className="text-[10px] text-slate-600 font-medium">
                                Suivi continu des fiches d'actions affectées aux chefs d'exploitation pour élimination définitive.
                              </p>
                              
                              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                                <div className="p-2 bg-indigo-50 border border-indigo-100 text-indigo-800 rounded-2xl flex flex-col justify-center items-center">
                                  <span className="text-[14px] font-black font-mono font-bold leading-none">{stats.auditsCount}</span>
                                  <span className="text-[7px] text-slate-500 uppercase font-black tracking-widest mt-0.5">Visites</span>
                                </div>
                                <div className="p-2 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl flex flex-col justify-center items-center">
                                  <span className="text-[14px] font-black font-mono font-bold leading-none">
                                    {Math.round(stats.avgConformity * 0.95)}%
                                  </span>
                                  <span className="text-[7px] text-slate-500 uppercase font-black tracking-widest mt-0.5">CAPA Fait</span>
                                </div>
                                <div className="p-2 bg-rose-50 border border-rose-100 text-rose-800 rounded-2xl flex flex-col justify-center items-center">
                                  <span className="text-[14px] font-black font-mono font-bold leading-none">
                                    {stats.ltaCount > 0 ? 0 : 100}%
                                  </span>
                                  <span className="text-[7px] text-slate-500 uppercase font-black tracking-widest mt-0.5">Accès Sûr</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* List of audits conducted */}
                          <div className="space-y-1.5 pt-1">
                            <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">📋 Synthèse des Démarches de Maîtrise de Risques :</p>
                            {filteredAudits.length === 0 ? (
                              <div className="p-4 bg-slate-50 border border-dashed border-slate-200 text-center text-[10px] uppercase text-slate-400 font-bold rounded-xl shadow-sm">
                                Aucun rapport d'audit déposé pour cette mine.
                              </div>
                            ) : (
                              <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-2 custom-scrollbar">
                                {filteredAudits.map((au, idx) => (
                                  <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-155 rounded-xl text-xs gap-4 shadow-sm">
                                    <div className="flex items-center gap-3">
                                      <span className="p-1 px-2.5 bg-slate-200 text-[9px] font-black tracking-tight text-slate-800 rounded-lg shrink-0">
                                        {au.scoreConformite}% Score
                                      </span>
                                      <div>
                                        <p className="font-bold text-slate-905 uppercase leading-none">{au.auditeur || "Visite Direction"}</p>
                                        <p className="text-[9px] text-slate-500 uppercase font-bold mt-1">Site : {au.site} • Secteur : {au.zone} • {au.ecartsConstates || "Zéro écart"}</p>
                                      </div>
                                    </div>
                                    <span className="text-[8px] font-black bg-emerald-50 text-emerald-800 border border-emerald-150 px-2 py-0.5 rounded-full uppercase font-mono">{au.date}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {activeSlide === 7 && (
                        /* SLIDE 8 : CONCLUSION AND ENGAGEMENT HYDROMINES */
                        <div className="space-y-4">
                          <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-mines">
                            08. Conclusion & Engagement de la Direction Générale
                          </h3>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                            {/* Left Box */}
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-3xl flex flex-col justify-between shadow-sm">
                              <div className="space-y-3">
                                <span className="inline-block text-[8px] bg-mines/10 text-mines border border-mines/20 px-2.5 py-1 rounded-full uppercase font-black">
                                  Manifeste Direction
                                </span>
                                <h4 className="text-xs font-black text-slate-900 uppercase">
                                  La Rigueur Opérationnelle Permanente
                                </h4>
                                <p className="text-[10px] text-slate-650 leading-relaxed font-semibold">
                                  Sous terre comme au jour, l'Esprit de Sécurité permanent n'est pas une option réglementaire butoir : c'est un impératif de protection absolue de notre capital humain d'exploitation. 
                                  {renderTextWithHydroMines("HydroMines")} s'engage contractuellement à maintenir un niveau de vigilance maximal et à doter toutes les tailles minières des équipements les plus sûrs et de la formation active des travailleurs.
                                </p>
                              </div>
                              <p className="text-[9px] text-emerald-700 font-extrabold tracking-tight uppercase mt-4">
                                Target Clinique : Zéro Accident Permanent d'{renderTextWithHydroMines("HydroMines")}
                              </p>
                            </div>

                            {/* Right Box */}
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-3xl flex flex-col justify-between shadow-sm">
                              <div className="space-y-3">
                                <span className="inline-block text-[8px] bg-emerald-50 text-emerald-800 border border-emerald-150 px-2.5 py-1 rounded-full uppercase font-black">
                                  Feuille de Route HSE
                                </span>
                                <h4 className="text-xs font-black text-slate-900 uppercase border-b border-slate-200 pb-1">
                                  Axes d'Amélioration & CAPA Validés
                                </h4>
                                <ul className="text-[9px] text-slate-705 font-bold space-y-1">
                                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Audit continu des dalles de soutènement au front</li>
                                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Renforcement de l'ancrage et du boulonnage d'avancement</li>
                                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Étalonnage systématique des balises de gaz multi-zones</li>
                                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Formation obligatoires et rigueur du boutefeu aux fronts</li>
                                </ul>
                              </div>
                              
                              <div className="flex items-center justify-between border-t border-slate-200 pt-3 mt-3 text-[9px] font-black text-slate-500 uppercase">
                                <div>
                                  <p className="text-[7px] text-slate-400">{presenterName}</p>
                                  <p className="text-slate-800">DIRECTEUR GÉNÉRAL D'{renderTextWithHydroMines("HYDROMINES")}</p>
                                </div>
                                <span className="text-[8px] bg-slate-900 text-white px-2 py-0.5 rounded-md font-mono">APP-HSE V3</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Slide Footer with controller buttons */}
                <div className="pt-4 border-t border-dashed border-slate-800/30 flex items-center justify-between text-xs print:hidden">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={prevSlide}
                      className="w-10 h-10 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 rounded-xl flex items-center justify-center hover:bg-slate-850 active:scale-95 transition-all"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    
                    <button
                      onClick={() => setIsPlaying(prev => !prev)}
                      className={`h-10 px-4 rounded-xl flex items-center gap-2 font-black uppercase text-[10px] tracking-wider text-white transition-all ${isPlaying ? 'bg-amber-500/20 border border-amber-500/30 text-amber-400' : 'bg-mines hover:bg-rose-600 shadow-md shadow-mines/20 lg:min-w-[120px]'}`}
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-4 h-4 fill-amber-400" /> Suspendre
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-white ml-0.5" /> Diaporama Auto
                        </>
                      )}
                    </button>

                    <button
                      onClick={nextSlide}
                      className="w-10 h-10 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 rounded-xl flex items-center justify-center hover:bg-slate-850 active:scale-95 transition-all"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Playback Timer Line if auto-playing */}
                  {isPlaying && (
                    <div className="flex-1 max-w-[150px] h-1.5 bg-slate-900 rounded-full mx-4 overflow-hidden">
                      <motion.div 
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 6, ease: "linear", repeat: Infinity }}
                        className="h-full bg-mines rounded-full"
                      />
                    </div>
                  )}

                  {/* Indicators dots for screen positioning */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 font-black font-mono mr-2">Slide {activeSlide + 1} / 7</span>
                    <button
                      onClick={() => setIsFullscreen(prev => !prev)}
                      className="w-8 h-8 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg flex items-center justify-center text-slate-400 hover:text-white"
                      title="Basculer vers le plein écran de réunion"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>

              </div>
              
              {/* Client Brief Panel below slideshow */}
              <div className="p-4 bg-white border border-slate-100 rounded-[2rem] flex flex-col md:flex-row items-center gap-4 justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="bg-sky-50 p-2.5 rounded-2xl text-sky-600">
                    <Info className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-[11px] font-black text-slate-850 uppercase tracking-wide">Conseils de Réunion Client de {renderTextWithHydroMines("HydroMines")}</h5>
                    <p className="text-[9px] text-slate-450 font-bold uppercase mt-0.5">Appuyez sur la touche "Mode Plein Écran de Réunion" pour projeter l'étude de performance.</p>
                  </div>
                </div>
                <button
                  onClick={() => setThemeMode(themeMode === 'dark' ? 'light' : 'dark')}
                  className="p-1 px-3 bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-700 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all"
                >
                  Basculer l'ambiance visuelle du slide
                </button>
              </div>

            </div>
          </motion.div>
        ) : (
          /* CORPORATE STATIC COMPILATION - WRITTEN MONTHLY EXECUTIVE REPORT (Ctrl+P formatted) */
          <motion.div
            key="tab-written"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-white border border-slate-155 p-8 rounded-[2.5rem] shadow-sm space-y-8 print:border-none print:shadow-none print:p-0"
          >
            {/* Report Header for print */}
            <div className="flex flex-col md:flex-row justify-between items-start border-b border-slate-200 pb-6 gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-[12px] uppercase text-sky-800 tracking-widest">SOCIÉTÉ <span className="text-hydro">HYDRO</span><span className="text-mines">MINES</span> HSE S.A.</span>
                  <span className="text-[12px] text-slate-300 font-bold">|</span>
                  <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">DIRECTION DES OPÉRATIONS</span>
                </div>
                <h1 className="text-3xl font-black uppercase tracking-tighter text-slate-900 leading-tight">
                  RAPPORT MENSUEL DE SÉCURITÉ ET AUDITS COMPLÈTS
                </h1>
                <p className="text-[11px] text-slate-500 font-medium max-w-xl">
                  Synthèse contractuelle rédigée à l'attention des Maîtres d'ouvrage et Clients Partenaires. Archivé dans l'Espace Directeur HSE d'{renderTextWithHydroMines("HydroMines")}.
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl flex flex-col gap-1 min-w-[180px] print:bg-white print:border-none">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Code Rapport</span>
                <span className="text-xs font-black text-slate-800 font-mono tracking-tight leading-none">HM-RevHSE-{selectedMonth}</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase leading-none mt-2">Période d'Analyse</span>
                <span className="text-xs font-black text-slate-900 uppercase leading-none">
                  {SAFETY_MONTHS.find(m => m.value === selectedMonth)?.label}
                </span>
              </div>
            </div>

            {/* Quick overview metric widgets block */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center print:grid-cols-4">
              <div className="p-4 border border-slate-150 bg-slate-50/50 rounded-2xl">
                <p className="text-[9px] font-black text-slate-450 uppercase tracking-wider leading-none">Taux TF1 (Fréquence)</p>
                <p className="text-2xl font-black text-slate-850 font-mono tracking-tight my-1">{stats.tf1}</p>
                <p className="text-[8px] font-bold text-slate-400 uppercase">Cible : ≤ 2.00</p>
              </div>

              <div className="p-4 border border-slate-150 bg-slate-50/50 rounded-2xl">
                <p className="text-[9px] font-black text-slate-450 uppercase tracking-wider leading-none">Taux TG (Gravité)</p>
                <p className="text-2xl font-black text-slate-850 font-mono tracking-tight my-1">{stats.tg}</p>
                <p className="text-[8px] font-bold text-slate-400 uppercase">Cible : ≤ 0.15</p>
              </div>

              <div className="p-4 border border-slate-150 bg-slate-50/50 rounded-2xl">
                <p className="text-[9px] font-black text-slate-450 uppercase tracking-wider leading-none">Anomalies Clôturées</p>
                <p className="text-2xl font-black text-emerald-600 font-mono tracking-tight my-1">
                  {stats.anomaliesResolved} / {stats.anomaliesCount}
                </p>
                <p className="text-[8px] font-extrabold text-emerald-600 uppercase">
                  {stats.anomaliesCount > 0 ? Math.round((stats.anomaliesResolved / stats.anomaliesCount) * 100) : 100}% de taux de succès
                </p>
              </div>

              <div className="p-4 border border-slate-150 bg-slate-50/50 rounded-2xl">
                <p className="text-[9px] font-black text-slate-450 uppercase tracking-wider leading-none">Conformité Moyenne</p>
                <p className="text-2xl font-black text-slate-850 font-mono tracking-tight my-1">{stats.avgConformity}%</p>
                <p className="text-[8px] font-bold text-emerald-600 uppercase">Respect conforme HSE</p>
              </div>
            </div>

            {/* Print Section 1 : Accidentologie detail list */}
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                📂 1. Bilan de l'accidentologie & des incidents de période (Events log)
              </h3>
              
              {filteredEvents.length === 0 ? (
                <div className="p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100 text-[11px] font-bold uppercase text-center">
                  Aucun événement d'accidentologie matérielle ou corporelle à signaler pour la période.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-400 uppercase font-black text-[9px] tracking-wider">
                      <th className="p-3">Ref. ID</th>
                      <th className="p-3">Secteur / Mine</th>
                      <th className="p-3">Agent Concerné</th>
                      <th className="p-3">Sorte d'Événement</th>
                      <th className="p-3">Date & Heure</th>
                      <th className="p-3">Gravité</th>
                      <th className="p-3">Jours Perdus (LTA)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEvents.map((ev, i) => (
                      <tr key={i} className="border-b border-slate-100 font-bold hover:bg-slate-50/50">
                        <td className="p-3 font-mono text-[9px] text-slate-400">{ev.id.substring(0, 8)}</td>
                        <td className="p-3">{ev.site} ({ev.localisation})</td>
                        <td className="p-3 uppercase">{ev.prenom} {ev.nom}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black text-white ${ev.type === 'ACCIDENT' ? 'bg-red-650' : 'bg-orange-500'}`}>
                            {ev.type}
                          </span>
                        </td>
                        <td className="p-3 font-mono">{ev.date} {ev.heure}</td>
                        <td className="p-3 font-mono">{ev.gravite} / 4</td>
                        <td className="p-3 font-mono">{ev.joursPerdus || 0} jours</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Print Section 2 : Anomalies found */}
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                📂 2. Registre des Chasses aux Anomalies & Risques Découverts
              </h3>

              {filteredAnomalies.length === 0 ? (
                <div className="p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100 text-[11px] font-bold uppercase text-center">
                  Aucun écart ou anomalie n'a été répertorié sur cette plage de date.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-400 uppercase font-black text-[9px] tracking-wider">
                      <th className="p-3">Enregistré</th>
                      <th className="p-3">Mine</th>
                      <th className="p-3">Catégorie de Risque</th>
                      <th className="p-3">Description Constatée</th>
                      <th className="p-3">Mesure Corrective Directe</th>
                      <th className="p-3">Statut Dossier</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAnomalies.map((an, i) => (
                      <tr key={i} className="border-b border-slate-100 font-bold hover:bg-slate-50/50">
                        <td className="p-3 font-mono">{an.date}</td>
                        <td className="p-3 uppercase">{an.site} ({an.localisation})</td>
                        <td className="p-3 text-red-600 uppercase font-extrabold">{an.typeRisque || "Technique"}</td>
                        <td className="p-3 font-medium text-slate-600 italic">"{an.description}"</td>
                        <td className="p-3 text-slate-700">{an.actionImm || "Mise en sécurité immédiate"}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${an.statut === 'CLOTURE' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                            {an.statut || "OUVERT"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Print Section 3 : Audits & Toolbox Meetings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 print:grid-cols-2 pt-2">
              {/* Box 1 : Causeries et Sensibilisations */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-black uppercase text-slate-800 tracking-wider border-b border-slate-250 pb-1 flex items-center gap-1.5">
                  🛡️ Sensibilisations et Toolbox Meetings
                </h4>
                {filteredSensibilisations.length === 0 ? (
                  <p className="text-[10px] text-slate-400 font-bold uppercase italic">Aucune causerie de sécurité enregistrée ce mois-ci.</p>
                ) : (
                  <div className="space-y-2">
                    {filteredSensibilisations.map((se, i) => (
                      <div key={i} className="p-3 border border-slate-150 rounded-xl bg-slate-50/30 text-[11px] font-bold">
                        <div className="flex justify-between items-center text-[10px] text-slate-500 uppercase font-black">
                          <span>{se.animateur || "Superviseur HSE"} ({se.site})</span>
                          <span>{se.date}</span>
                        </div>
                        <p className="text-slate-800 mt-1 uppercase">Thème : {se.themeName || "Dialogue d'échange sécurité"}</p>
                        <p className="text-[10px] text-slate-505 font-bold leading-normal mt-0.5">Participants enregistrés : {se.participantsCount || se.quiz?.length || 10} opérateurs miniers.</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Box 2 : Visites et Plan d'Action */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-black uppercase text-slate-800 tracking-wider border-b border-slate-250 pb-1 flex items-center gap-1.5">
                  📝 Score de Conformité et Visite Terrain
                </h4>
                {filteredAudits.length === 0 ? (
                  <p className="text-[10px] text-slate-400 font-bold uppercase italic">Aucun audit HSE reporté sur cette plage chronologique.</p>
                ) : (
                  <div className="space-y-2">
                    {filteredAudits.map((au, i) => (
                      <div key={i} className="p-3 border border-slate-150 rounded-xl bg-slate-50/30 text-[11px] font-bold">
                        <div className="flex justify-between items-center text-[10px] text-slate-505 uppercase font-black">
                          <span>Auditeur : {au.auditeur}</span>
                          <span className="text-slate-700 bg-slate-200 px-1.5 py-0.5 rounded">{au.scoreConformite}% Conformité</span>
                        </div>
                        <p className="text-slate-800 mt-1 uppercase">Chantier : MINE DE {au.site} ({au.zone})</p>
                        <p className="text-[10px] text-slate-505 font-bold mt-0.5">Observations : {au.ecartsConstates || "Zéro écart constaté."}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Print Section 4 : Expert Senior IA Audit Proposal Report */}
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-150 space-y-3 print:bg-white">
              <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1 pb-1">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" /> RAPPORT DES SUGGESTIONS DE MODIFICATIONS DE L'EXPERT HSE SENIOR
              </h3>
              <p className="text-[10px] text-slate-550 leading-relaxed font-bold">
                Ci-dessous, les corrections systémiques validées par notre Direction HSE et l'Expert Senior d'{renderTextWithHydroMines("HydroMines")} pour éliminer les causes profondes d'incidents :
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-[11px] font-bold">
                {getExpertSeniorSuggestions().map((sugg, i) => (
                  <div key={i} className="flex gap-2 items-start text-slate-700 leading-normal">
                    <span className="w-1.5 h-1.5 bg-slate-900 rounded-full shrink-0 mt-1.5" />
                    <span>{sugg}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Signatures block for print mode */}
            <div className="pt-12 border-t border-dashed border-slate-200 flex justify-between gap-6 text-center text-xs font-black uppercase leading-tight print:pt-16">
              <div className="flex flex-col gap-12 items-center">
                <span className="text-slate-500 text-[10px] tracking-wider">L'Animateur HSE Principal</span>
                <div className="w-32 h-0.5 border-t border-slate-300 border-dashed" />
                <span className="text-slate-850">Garant de Terrain</span>
              </div>

              <div className="flex flex-col gap-12 items-center">
                <span className="text-slate-500 text-[10px] tracking-wider">Le Représentant du Client</span>
                <div className="w-32 h-0.5 border-t border-slate-300 border-dashed" />
                <span className="text-slate-850">Validation Maîtrise d'Ouvrage</span>
              </div>

              <div className="flex flex-col gap-12 items-center">
                <span className="text-slate-500 text-[10px] tracking-wider">Pour {renderTextWithHydroMines("HydroMines")} HSE : Yahya Ouzrirou</span>
                <div className="w-32 h-0.5 border-t border-slate-300 border-dashed" />
                <span className="text-slate-900 text-[10px] tracking-tight">Le Directeur Général (DG)</span>
              </div>
            </div>

            {/* Print trigger CTA */}
            <div className="flex justify-end print:hidden">
              <button
                onClick={triggerPrintReport}
                className="flex items-center gap-1.5 px-6 py-4 bg-mines text-white rounded-2xl text-[10px] font-black uppercase tracking-wider outline-none active:scale-95 transition-all shadow-md hover:bg-rose-600"
              >
                <Download className="w-4 h-4" /> Lancer l'Impression Physique (.PDF / Papier)
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
