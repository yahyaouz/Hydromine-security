import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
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
  Shield, 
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
  FileSpreadsheet,
  Camera
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/db';
import { Evenement, Anomaly, Audit, Sensibilisation, Site, PlanAction } from '../types';
import { generateMonthlyHSEReport } from '../lib/pdf';
import { generateMonthlyHSEPTTX } from '../lib/pptx';
import bannerExcellence from '../assets/images/Banner excellence.jpg';
import excellenceLogo from '../assets/images/excellence_logo.webp';

// Available safety months for selector
const SAFETY_MONTHS = [
  { value: '2026-06', label: 'Juin 2026' },
  { value: '2026-05', label: 'Mai 2026' },
  { value: '2026-04', label: 'Avril 2026' },
  { value: '2026-03', label: 'Mars 2026' },
  { value: '2026-02', label: 'Février 2026' },
  { value: '2026-01', label: 'Janvier 2026' },
];

const renderTextWithExcellence = (text: string) => {
  if (!text || typeof text !== 'string') return text || "";
  const parts = text.split(/(excellence|hydromine|hydromines)/gi);
  return (
    <>
      {parts.map((part, index) => {
        const lower = part.toLowerCase();
        if (lower === 'excellence' || lower === 'hydromine' || lower === 'hydromines') {
          return (
            <span key={index} className="text-[#B8960C] font-black">
              EXCELLENCE
            </span>
          );
        }
        return part;
      })}
    </>
  );
};

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  isActive: boolean;
  decimals?: number;
}

export function AnimatedCounter({ value, duration = 1200, isActive, decimals = 0 }: AnimatedCounterProps) {
  const safeValue = isNaN(value) || value === null || value === undefined ? 0 : value;
  const [displayValue, setDisplayValue] = useState(safeValue);

  useEffect(() => {
    let isMounted = true;
    if (!isActive) {
      setDisplayValue(0);
      return;
    }

    let start = 0;
    const end = safeValue;
    if (start === end) {
      setDisplayValue(end);
      return;
    }

    const startTime = performance.now();
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      if (!isMounted) return;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Smooth cubic ease-out easing
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      
      const currentVal = start + (end - start) * easeProgress;
      if (isMounted) setDisplayValue(currentVal);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        if (isMounted) setDisplayValue(end);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      isMounted = false;
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [safeValue, duration, isActive]);

  const numVal = isNaN(displayValue) ? 0 : displayValue;
  const formatted = decimals > 0 
    ? numVal.toFixed(decimals) 
    : Math.round(numVal).toString();

  return <>{formatted}</>;
}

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

  // States for Editing Dialogues/Causeries de sécurité
  const [editingSession, setEditingSession] = useState<any>(null);
  const [showJournal, setShowJournal] = useState(false);
  const [causerieEditLogs, setCauserieEditLogs] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('causerie_edit_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [standardSessions, setStandardSessions] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('custom_standard_sessions');
      return saved ? JSON.parse(saved) : {
        s1: {
          key: 's1',
          theme: "Session 1 : Consolidation du Toit Souterrain",
          definition: "Stabilisation mécanique active de la couronne et des parements de la galerie au moyen de boulons d'ancrage cimentés ou de cintres d'acier.",
          danger: "Effondrement fatal de masse rocheuse (éboulement direct ou \"chute de pierres\" à Excellence) écrasant la taille.",
          causes: "Présence de diaclases cachées, altération par l'humidité, manque de boulonnage, ou vibrations issues de tirs mal calculés.",
          prevention: "Lavage soigné du front, inspection visuelle continue avec purge immédiate, et pose systématique du plan de soutènement théorique avant toute circulation.",
          urgence: "En cas de grondement ou sifflement des cadres métalliques, retrait immédiat de tout le personnel vers les issues sécurisées au jour."
        },
        s2: {
          key: 's2',
          theme: "Session 2 : Risques d'Atmosphère Gazeuse (CO & NO2)",
          definition: "Contrôle continu et détection rigoureuse des gaz d'asphyxie (monoxyde de carbone - CO) et de toxicité pulmonaire (dioxyde d'azote - NO2).",
          danger: "Intoxication mortelle rapide et sournoise par inhalation suite à l'absence totale de signes physiques avertisseurs.",
          causes: "Ventilation primaire défectueuse sous terre, stagnation de gaz d'un tir, ou pollution de moteurs diesel de chantier.",
          prevention: "Port obligatoire du détecteur Multi-Gaz individuel par le chef de chantier, et ventilation forcée active d'une heure minimum après chaque tir.",
          urgence: "Déclenchement d'un signal d'alarme de gaz supérieure aux VLEP exige l'évacuation collective immédiate avec auto-sauveteeurs."
        },
        s3: {
          key: 's3',
          theme: "Session 3 : Plan de Purge Manuelle au Front de Taille",
          definition: "Élimination manuelle contrôlée et sécurisée de tous les blocs rocheux instables ou de failles situées au toit ou au parement avant d'accéder au front.",
          danger: "Évacuation brutale ou rupture d'écailles de roches sur les mineurs au marteau-piqueur, générant des traumatismes graves.",
          causes: "Non-respect de l'ordre de purge standard, absence de canne de purge adéquate, ou travail direct sous un dallage non inspecté.",
          prevention: "Purger d'arrière en avant depuis une zone solide. Utiliser une canne de purge de longueur réglementaire en tenant un angle de 45°.",
          urgence: "Tout bloc instable irrécupérable à la canne doit immédiatement faire l'objet d'un tir de rabattage ou d'un balisage matériel d'interdiction."
        },
        s4: {
          key: 's4',
          theme: "Session 4 : Opération de Tir & Rigueur du Boutefeu",
          definition: "Pose, connexion électrique et mise à feu autorisée d'explosifs civils de mine pour fragmenter la veine rocheuse.",
          danger: "Projection de blocs dévastatrice, retours de tirs prématurés, ratés d'explosifs non explosés mortels lors du cycle suivant.",
          causes: "Défaut dans le schéma de raccordement électrique, signalisation de tir défaillante, évacuation insuffisante ou non respectée des galeries reliées.",
          prevention: "Déplacement obligatoire à l'abri au central de tir. Consignes de sifflet d'alerte, fermeture absolue de tout accès et comptage exact des explosions.",
          urgence: "En cas de raté suspecté, interdiction réglementaire absolue de retourner au front pendant un délai d'attente d'au moins 30 minutes."
        }
      };
    } catch {
      return {};
    }
  });

  const [editTheme, setEditTheme] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editPresents, setEditPresents] = useState(15);
  const [editDuree, setEditDuree] = useState(15);
  const [editPhoto, setEditPhoto] = useState('');
  const [editDefinition, setEditDefinition] = useState('');
  const [editDanger, setEditDanger] = useState('');
  const [editCauses, setEditCauses] = useState('');
  const [editPrevention, setEditPrevention] = useState('');
  const [editUrgence, setEditUrgence] = useState('');
  const [editEsprit, setEditEsprit] = useState('');
  const [editRisques, setEditRisques] = useState('');
  const [editProtocolPrevention, setEditProtocolPrevention] = useState('');
  const [editProtocolUrgence, setEditProtocolUrgence] = useState('');
  const [validationError, setValidationError] = useState('');

  const addJournalEntry = (itemId: string, theme: string, site: Site | 'TOUS', changes: string, presents: number) => {
    const newEntry = {
      id: `log-${Date.now()}`,
      itemId,
      date: new Date().toISOString(),
      theme,
      site,
      changes,
      presents
    };
    const updated = [newEntry, ...causerieEditLogs];
    setCauserieEditLogs(updated);
    localStorage.setItem('causerie_edit_logs', JSON.stringify(updated));
  };
  
  const monthObj = SAFETY_MONTHS.find(m => m.value === selectedMonth);
  const monthLabel = monthObj ? monthObj.label : selectedMonth;

  // Custom white-background vector replacement for missing photos
  const renderGeneratedMissingPhotoComp = (site: string) => {
    return (
      <div className="w-full h-full min-h-[60px] bg-white border border-slate-200 rounded-xl p-2 flex flex-col items-center justify-center text-center relative overflow-hidden shrink-0 shadow-sm">
        {/* Tiny decorative grid lines */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
          <div className="w-full h-full bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:4px_4px]" />
        </div>
        <Shield className="w-4 h-4 text-[#B8960C] mb-0.5 shrink-0" />
        <span className="font-extrabold text-[8px] text-slate-800 uppercase leading-none tracking-tight block">
          <span className="text-[#B8960C]">EXCELLENCE</span>
        </span>
        <span className="text-[5px] font-black text-amber-600 uppercase tracking-tight mt-0.5 leading-none block">
          NON DISPONIBLE
        </span>
        <div className="mt-1 py-0.5 px-1 bg-amber-50 border border-amber-100 rounded text-[5px] font-black text-amber-700 uppercase tracking-tighter leading-none scale-95 select-none font-mono">
          SANS PHOTO
        </div>
      </div>
    );
  };

  const renderGeneratedMissingPhotoFull = (site: string) => {
    return (
      <div className="w-full h-[215px] bg-white border border-dashed border-slate-200 rounded-3xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden shadow-sm">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
          <div className="w-full h-full bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:12px_12px]" />
        </div>
        
        <div className="w-16 h-16 rounded-full bg-slate-50/50 border border-slate-200 flex items-center justify-center shadow-inner relative mb-2">
          <Shield className="w-8 h-8 text-[#B8960C]" />
          <span className="absolute text-[8px] font-black font-sans uppercase text-[#B8960C] bottom-2 tracking-tighter">HSE</span>
        </div>
        
        <h4 className="font-extrabold text-xs tracking-tight text-slate-850 uppercase leading-none">
          GOUVERNANCE <span className="text-[#B8960C]">EXCELLENCE</span>
        </h4>
        <span className="text-[10px] font-black text-slate-400 mt-1 block uppercase">IMAGE NON FOURNIE OU CAUSERIE NON EXÉCUTÉE</span>

        <div className="my-3 py-1 px-3 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl inline-flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
          <span className="text-[8.5px] font-black uppercase tracking-widest leading-none">CLICHÉ DE RITUEL MANQUANT</span>
        </div>

        <p className="text-[9.5px] text-slate-500 font-bold uppercase max-w-sm leading-relaxed">
          Chantier {site} • La causerie mensuelle de postes n'a pas été enregistrée par épreuve photographique. La direction HSE confirme le maintien strict du référentiel "Zéro Accident" sur le front de taille.
        </p>
        <p className="text-[9px] text-[#B8960C] font-bold uppercase mt-1">
          SUIVI OPERATIONNEL ASSURÉ pour le Chantier {site} • Excellence S.A.
        </p>
      </div>
    );
  };

  const getCorrectedAnomaliesForSite = (siteName: string) => {
    const validSite = siteName || "SMI";
    // Find actual closed/resolved anomalies first from filtered list
    const actuals = filteredAnomalies.filter(an => an && an.site === validSite && (an.statut === 'CLOTURE' || an.statut === 'RESOLU'));
    
    let fallbackPool = [
      { typeRisque: "Soutènement des Toits", description: "Dalle de toit décollée repérée après tir de volée.", actionImm: "Purge active immédiate et pose de 3 boulons d'ancrage." },
      { typeRisque: "Risque Gaz de Tir", description: "Taux de CO mesuré à 45 ppm après dynamitage.", actionImm: "Ventilation secondaire forcée pendant 20 minutes avant réentrée." },
      { typeRisque: "Purge du Front", description: "Présence de blocs instables suspendus au front de taille.", actionImm: "Purge manuelle au moyen d'une canne de purge de sécurité." },
      { typeRisque: "Éclairage de Galerie", description: "Projecteur basse tension hors service dans la descenderie.", actionImm: "Remplacement instantané de l'ampoule étanche par le chef de poste." },
      { typeRisque: "Protection Électrique", description: "Coffret d'alimentation de pompe de fond présentant un jeu de câble.", actionImm: "Consignation électrique immédiate et réfection de la boîte à bornes." }
    ];

    if (validSite === "BOU-AZZER") {
      fallbackPool = [
        { typeRisque: "Exhaure & Pompage", description: "Pompe d'exhaure principale obstruée par présence de boues au niveau -250m.", actionImm: "Nettoyage de la crépine d'aspiration et relance de la pompe de secours." },
        { typeRisque: "Sécurité Exhaure", description: "Infiltration d'eau excessive constatée au toit de la descenderie active.", actionImm: "Mise en place d'un réseau de drainage provisoire vers le puisard collecteur." },
        { typeRisque: "Énergies & Soufflage", description: "Inondation partielle du puisard d'exhaure niveau -350m par baisse de pression d'air comprimé.", actionImm: "Raccordement d'un surpresseur d'appoint et sécurisation électrique immédiate." },
        { typeRisque: "Tuyauterie Souterraine", description: "Fuite sur la conduite de refoulement d'eau d'exhaure principale (DN150).", actionImm: "Pose d'un collier de serrage rapide et renforcement de l'ancrage de la colonne de refoulement." },
        { typeRisque: "Pompage de Fond", description: "Pompe de puisard secondaire désamorcée empêchant l'évacuation des eaux de forage.", actionImm: "Ré-amorçage manuel immédiat par l'équipe d'entretien de poste." }
      ];
    } else if (validSite === "KOUDIA") {
      fallbackPool = [
        { typeRisque: "Sécurité d'Extraction", description: "Bloc de minerai instable bloquant le couloir d'extraction principal.", actionImm: "Soudage de blindage de protection et évacuation sécurisée du bloc." },
        { typeRisque: "Treuil d'Extraction", description: "Câble de treuil d'extraction de minerai présentant des fils cassés.", actionImm: "Changement immédiat du câble et contrôle magnétoscopique réglementaire." },
        { typeRisque: "Berlines d'Extraction", description: "Dispositif d'accrochage de berline d'extraction usé dans la descenderie.", actionImm: "Mise au rebut de la chaîne usée et pose d'un attelage homologué neuf." },
        { typeRisque: "Front d'Extraction", description: "Présence de dalles fissurées au toit de la niche de chargement de minerai.", actionImm: "Soutènement d'urgence par boulonnage d'ancrage actif à la résine." },
        { typeRisque: "Poussières d'Excavation", description: "Envol excessif de poussières de silice au point de déversement de minerai.", actionImm: "Mise en service du système d'aspersion d'eau et brumisation permanente." }
      ];
    }
    
    const results = [...actuals];
    while (results.length < 5) {
      const fallbackItem = fallbackPool[results.length % fallbackPool.length];
      results.push({
        id: `f-${validSite}-${results.length}`,
        site: validSite,
        typeRisque: fallbackItem.typeRisque,
        description: fallbackItem.description,
        actionImm: fallbackItem.actionImm,
        localisation: "Zone Fond",
        statut: 'CLOTURE'
      } as any);
    }
    return results.slice(0, 5);
  };

  const getAuditsForSite = (siteName: string) => {
    const validSite = siteName || "SMI";
    const actuals = (db.getAudits() || []).filter(au => au && au.site === validSite);
    
    const fallbackPool = [
      { score: 95, auditeur: "Directeur HSE", secteur: "Taille principal", objetVisite: "Contrôle réglementaire des outillages de purge manuelle." },
      { score: 88, auditeur: "Chef d'exploitation", secteur: "Galerie avancement", objetVisite: "Contrôle de stabilité de la boulonnerie systématique." },
      { score: 92, auditeur: "Expert HSE", secteur: "Exhaure -350m", objetVisite: "Vérification des lignes de vie et balisages de sécurité." },
      { score: 85, auditeur: "Directeur de Mine", secteur: "Atelier mécanique", objetVisite: "Audit de consignation électrique des machines mobiles." },
      { score: 90, auditeur: "Superviseur Sécurité", secteur: "Front de découpage", objetVisite: "Contrôle des masques auto-sauveteurs individuels." }
    ];
    
    const results = [...actuals];
    while (results.length < 5) {
      const fallbackItem = fallbackPool[results.length % fallbackPool.length];
      results.push({
        id: `a-${validSite}-${results.length}`,
        site: validSite as any,
        score: fallbackItem.score,
        auditeur: fallbackItem.auditeur,
        secteur: fallbackItem.secteur,
        objetVisite: fallbackItem.objetVisite,
        date: selectedMonth
      } as any);
    }
    return results.slice(0, 5);
  };

  // Dynamic analysis suggestion details for the page-by-page audit report
  const getPageByPageConsolidatedAnalysis = (slideId: string) => {
    switch (slideId) {
      case 'cover':
        return {
          title: "Analyse d'Audit : Cohérence Stratégique Globale",
          auditFrench: "La gouvernance HSE d'Excellence exige une standardisation stricte des protocoles de sécurité à travers l'ensemble des 5 mines. L'exercice de consolidation de ce mois montre qu'une culture 'Zéro Accident' partagée permet de réduire l'accidentologie globale. Une attention particulière doit être portée sur l'uniformisation des causeries de début de poste.",
          auditDarijaArabic: "تحليل الحوكمة الشاملة يفرض توحيد بروتوكولات السلامة عبر المواقع الخمسة. الهدف هو صفر حادثة (EXCELLENCE).",
          criticalPoints: [
            "Harmonisation des registres de présence.",
            "Standardisation des fiches de causeries.",
            "Validation systématique par les Directeurs de Mine."
          ],
          actionRequired: "Mettre en place un audit biannuel de conformité documentaire croisé entre les chantiers."
        };
      case 'plan':
        return {
          title: "Analyse d'Audit : Ordre du Jour & Gouvernance",
          auditFrench: "L'ordre du jour du comité de gouvernance HSE intègre désormais la couverture systématique des 5 conduits miniers. La revue dynamique montre que pour maintenir l'engagement client, l'ordre des présentations doit lier directement la prévention active de fond aux indicateurs de fréquence majeurs.",
          auditDarijaArabic: "تنظيم جدول الأعمال يشمل تغطية متكاملة لجميع جبهات العمل تحت الأرض لضمان المتابعة الدقيقة.",
          criticalPoints: [
            "Priorisation des chantiers à forte co-activité.",
            "Structuration des revues d'incidents mineurs.",
            "Calibrage des alarmes de détection gazeuse."
          ],
          actionRequired: "Valider formellement chaque étape réglementaire auprès du chef de division HSE d'Excellence."
        };
      case 'stats': {
        const totalLTA = stats.ltaCount;
        return {
          title: "Analyse d'Audit : Indicateurs & Accidentologie Consolidée",
          auditFrench: `Avec un taux global TF1 de ${stats.tf1} et ${totalLTA} Accident(s) avec Arrêt déclarés ce mois, le groupe doit engager des mesures d'ingénierie préventives renforcées. Malgré une période sans accident encourageante sur certains chantiers, la cohabitation d'engins mobiles sous terre et le travail direct sous le toit non inspecté restent les points névralgiques.`,
          auditDarijaArabic: `معدل التردد سجل ${stats.tf1} مع ${totalLTA} حادثة عمل مع غياب. يجب تعزيز تدابير السلامة في جبهات الحفر والتعجيل بإنهاء الأشغال المعلقة للوقاية من تساقط الأحجار.`,
          criticalPoints: [
            "Surveillance du TF1 cumulé et calcul du taux de gravité global.",
            "Analyse systématique de l'arbre des causes pour tout soin ou incident.",
            "Respect absolu de la directive d'évacuation en cas de détection de gaz CO/NO2."
          ],
          actionRequired: "Déclencher un arrêt technique préventif immédiat de 2 heures pour tout chantier dépassant un seuil TF1 critique."
        };
      }
      case 'sensib_site_SMI': {
        const sensibsCount = allSensibilisations.filter(se => se.site === 'SMI' && se.date && se.date.startsWith(selectedMonth)).length;
        return {
          title: "Analyse d'Audit : Causeries et Sensibilisations - Chantier SMI",
          auditFrench: `Le chantier SMI affiche ${sensibsCount} causeries enregistrées pour ce mois. Pour cette taille souterraine d'Imiter, caractérisée par une fracturation rocheuse importante, l'accent absolu doit demeurer la purge minutieuse du toit et l'installation systématique du soutènement par boulons d'ancrage.`,
          auditDarijaArabic: `موقع إيميتر (SMI) سجل ${sensibsCount} حصص توعوية. يجب التركيز الصارم على عملية تساقط الأحجار والتدقيق في جودة البراغي الإسمنتية لتفادي الانهيارات.`,
          criticalPoints: [
            "Contrôle rigoureux de la longueur des cannes de purge (min. 3 mètres).",
            "Sondage systématique du toit avant d'entamer le chargement mécanique.",
            "Sensibilisation obligatoire sur le port du casque à double jugulaire."
          ],
          actionRequired: "Réaliser une inspection inopinée hebdomadaire de la qualité du boulonnage actif."
        };
      }
      case 'sensib_site_OUMEJRANE': {
        const sensibsCount = allSensibilisations.filter(se => se.site === 'OUMEJRANE' && se.date && se.date.startsWith(selectedMonth)).length;
        return {
          title: "Analyse d'Audit : Causeries et Sensibilisations - Chantier Oumejrane",
          auditFrench: `Oumejrane cumule ${sensibsCount} causeries de sécurité. Sur ce chantier où la génération de poussières de mine est intense, la maintenance opérationnelle des aspergeurs d'eau et de la ventilation secondaire est essentielle pour prévenir l'exposition des mineurs aux gaz résiduels de tir.`,
          auditDarijaArabic: `منجم أومجران سجل ${sensibsCount} حصة توعوية. ركزوا على صيانة أجهزة التهوية ورشاشات المياه للحد من الغبار السام والغازات بعد التفجير.`,
          criticalPoints: [
            "Nettoyage obligatoire des buses d'arrosage de front.",
            "Contrôle de la puissance d'aspiration du ventilateur secondaire.",
            "Formation continue des opérateurs sur les risques pulmonaires des NOx."
          ],
          actionRequired: "Faire respecter un délai d'une heure de purge d'atmosphère post-boutefeu avant toute entrée."
        };
      }
      case 'sensib_site_OUANSIMI': {
        const sensibsCount = allSensibilisations.filter(se => se.site === 'OUANSIMI' && se.date && se.date.startsWith(selectedMonth)).length;
        return {
          title: "Analyse d'Audit : Causeries et Sensibilisations - Chantier Ouansimi",
          auditFrench: `Le secteur Ouansimi présente ${sensibsCount} causeries. Avec des galeries et descanderies à forte déclivité, les risques liés au roulage, au freinage des engins de transport de stérile et à l'ancrage horizontal doivent faire l'objet de formations pratiques quotidiennes.`,
          auditDarijaArabic: `موقع وانسيمي سجل ${sensibsCount} حصة توعوية. المراقبة الصارمة لفرامل آليات الشحن والنقل تحت الأرض وتأمين المنحدرات أمر إجباري.`,
          criticalPoints: [
            "Vérification quotidienne de l'état fonctionnel des freins de service.",
            "Balisage des zones de recul et d'accès aux trémies.",
            "Interdiction des déplacements de piétons lors du transit des chargeuses LHD."
          ],
          actionRequired: "Installer des panneaux réflecteurs de signalisation active le long de toutes les rampes majeures."
        };
      }
      case 'sensib_site_KOUDIA': {
        const sensibsCount = allSensibilisations.filter(se => se.site === 'KOUDIA' && se.date && se.date.startsWith(selectedMonth)).length;
        return {
          title: "Analyse d'Audit : Causeries et Sensibilisations - Chantier Koudia",
          auditFrench: `Le chantier Koudia compte ${sensibsCount} fiches de causeries. L'évaluation technique met en évidence la nécessité d'une formation poussée sur la manipulation des détonateurs d'explosifs et l'ajustement géométrique des plans de tir pour limiter les effets vibratoires sur le parement récepteur.`,
          auditDarijaArabic: `موقع الكودية سجل ${sensibsCount} حصة توعوية. يجب توعية البارودية (بومبادي) بالتعامل الآمن مع الصواعق المتفجرة ومعايرة شبكات الربط الكهربائي.`,
          criticalPoints: [
            "Respect de la distance réglementaire de sécurité de tir (min. 150m à l'abri).",
            "Vérification minutieuse des ratés d'explosifs lors de la reprise du poste.",
            "Stocker les cordons de raccordement dans des armoires étanches agréées."
          ],
          actionRequired: "Mettre en œuvre un test d'habilitation pratique trimestriel pour l'ensemble des boutefeux habilités."
        };
      }
      case 'sensib_site_BOU-AZZER': {
        const sensibsCount = allSensibilisations.filter(se => se.site === 'BOU-AZZER' && se.date && se.date.startsWith(selectedMonth)).length;
        return {
          title: "Analyse d'Audit : Causeries et Sensibilisations - Chantier Bou-Azzer",
          auditFrench: `Bou-Azzer a enregistré ${sensibsCount} séances. Le gisement exceptionnel de cobalt présente des risques inhérents d'émanations de gaz et de poussières arséniées. L'application inconditionnelle de la protection respiratoire individuelle et la vérification des détecteurs de monoxyde de carbone sont cruciales.`,
          auditDarijaArabic: `منجم بوأزير سجل ${sensibsCount} حصة سلامة. الحذر التام من تسرب الغازات السامة وغبار الزرنيخ مع التطبيق الصارم لارتداء الأقنعة الواقية.`,
          criticalPoints: [
            "Calibrage hebdomadaire de la flotte d'analyseurs multi-gaz.",
            "Humidification intensive des tas de minerai abattu avant chargement.",
            "Contrôle strict des raccordements d'eau sous pression aux fronts de taille."
          ],
          actionRequired: "Exiger un relevé de concentrations gazeuses certifié avant chaque relève de poste."
        };
      }
      case 'iceberg':
        return {
          title: "Analyse d'Audit : Maîtrise de l'Iceberg Consolidé",
          auditFrench: "La perfection de notre pyramide de sécurité consolidée repose sur l'importance quantitative et qualitative de sa base immergée. Les chantiers les plus performants maintiennent un ratio minimal de 5 causeries de terrain et 10 anomalies signalées pour prévenir tout événement corporel majeur (LTA).",
          auditDarijaArabic: "قاعدة جبل الجليد تمثل التدابير الوقائية. حصر وتصحيح العيوب وإشراك العمال يمنع ظهور حوادث خطيرة.",
          criticalPoints: [
            "Suivi de la contribution relative de chaque mine à l'effort de prévention.",
            "Ciblage des chantiers présentant un déficit de causeries.",
            "Systématisation des audits croisés de terrain par les ingénieurs HSE."
          ],
          actionRequired: "Valoriser trimestriellement l'équipe minière qui contribue le plus activement à la base immergée."
        };
      case 'anomalies':
        return {
          title: "Analyse d'Audit : Chasse aux Anomalies & Traitement CAPA",
          auditFrench: "Le traitement réactif des anomalies critiques de terrain constitue le rempart ultime contre l'accident. Ce mois-ci, de nombreux chantiers affichent une excellente réactivité, mais le temps de clôture des fiches d'anomalies de type 'Purge & Toit instable' doit être réduit à moins de 2 heures.",
          auditDarijaArabic: "التعامل الفوري مع ملاحظات العيوب يزيد الأمن. يجب إغلاق العيوب في جبهة الحفر وخاصة تساقط الأحجار خلال ساعتين فقط.",
          criticalPoints: [
            "Classification immédiate du niveau de gravité de chaque anomalie (Critique/Majeur/Mineur).",
            "Balisage matériel et interdiction d'accès immédiats pour toute zone suspecte.",
            "Contrôle des câbles de raccordement d'engins mobiles."
          ],
          actionRequired: "Auditer de manière inopinée le délai réel de traitement des anomalies à caractère critique."
        };
      case 'conformite':
        return {
          title: "Analyse d'Audit : Audits de Conformité des Chantiers",
          auditFrench: "Le score de conformité global obtenu témoigne de la régularité et de la discipline opérationnelle d'Excellence. Cependant, des écarts subsistent sur certains fronts au niveau de la rigueur du dudgeonnage des fronts de taille et du stockage de proximité des explosifs.",
          auditDarijaArabic: "معدل ملاءمة الورش يعكس التزام الأطقم. يجب الحفاظ على هذا المستوى العالي وتجاوز النواقص في تخزين المتفجرات.",
          criticalPoints: [
            "Contrôle systématique de l'implantation des cintres de soutènement par les maîtres-mineurs.",
            "Suivi de la disponibilité des trousses de premiers secours sous terre.",
            "Rapprochement physique systématique entre inventaire papier et stocks dynamiques d'explosifs."
          ],
          actionRequired: "Mettre en œuvre des audits mensuels thématiques d'échantillonnage de conformité."
        };
      case 'engagement':
        return {
          title: "Analyse d'Audit : Conclusion & Charte d'Engagement",
          auditFrench: "Cette revue de gouvernance HSE réitère l'engagement inébranlable de la Direction Générale d'Excellence pour la culture 'Zéro Accident'. La protection des vies de nos experts du fond ne tolère aucun écart opérationnel ou technique.",
          auditDarijaArabic: "نلتزم بشكل قاطع بحفظ أرواح جميع عمالنا بالأعماق. الحذر والجرأة الوقائية هما شعارنا.",
          criticalPoints: [
            "Affichage obligatoire de la charte de sécurité actualisée aux recettes du jour.",
            "Remise officielle des distinctions de sécurité HSE de l'année.",
            "Engagement budgétaire garanti pour les équipements de protection de nouvelle génération."
          ],
          actionRequired: "Signer et diffuser séance tenante le bilan mensuel consolidé à l'attention du Conseil d'Administration."
        };
      default:
        return {
          title: "Analyse d'Audit HSE Senior",
          auditFrench: "Le pilotage rigoureux de chaque slide garantit la clarté de la démonstration face aux clients stratégiques d'Excellence.",
          auditDarijaArabic: "المتابعة والمراقبة المستمرة هما الضامن الفعلي للأمن.",
          criticalPoints: [
            "Respecter le protocole.",
            "Valider la conformité."
          ],
          actionRequired: "Récurrence de la surveillance."
        };
    }
  };

  // Custom DG Speaker comments (storable notes)
  const [presentationNotes, setPresentationNotes] = useState<{ [slideIdx: number]: string }>({
    0: "Directives DG : Saluer chaleureusement les clients et partenaires. Rappeler notre engagement contractuel Zéro-Accident : l'Esprit de Sécurité permanent.",
    1: "Directives DG : Structurer la réunion en montrant d'abord les chiffres clés, puis notre action de sensibilisation directe sur site (Sessions 1 & 2).",
    2: "Directives DG : Insister sur la chute drastique du taux de fréquence TF1. Souligner les jours consécutifs sans accident avec arrêt.",
    3: "Directives DG : Expliquer notre plan de sensibilisation ciblé - Partie I (Matériel & Évacuation sous terre).",
    4: "Directives DG : Poursuivre les sessions de formations de terrain - Partie II (Purge Manuelle & Maniement d'explosifs).",
    5: "Directives DG : Présenter l'Iceberg de la Sécurité pour faire comprendre aux clients la valeur de notre travail de prévention invisible sur le terrain.",
    6: "Directives DG : Démontrer notre réactivité terrain administrative et technique ! Plus de 80% des anomalies ont été réglées.",
    7: "Directives DG : Montrer notre niveau de conformité moyen de chantier souterrain. Valoriser l'implication des chefs de taille.",
    8: "Directives DG : Clôturer par la réitération de notre engagement inconditionnel pour la protection des vies humaines à Excellence."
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

  const handleStartEditStandard = (key: string) => {
    const ses = standardSessions ? standardSessions[key] : null;
    if (!ses) return;
    setEditingSession({
      isStandard: true,
      key,
      theme: ses.theme || '',
    });
    setEditTheme(ses.theme || '');
    setEditDefinition(ses.definition || '');
    setEditDanger(ses.danger || '');
    setEditCauses(ses.causes || '');
    setEditPrevention(ses.prevention || '');
    setEditUrgence(ses.urgence || '');
    
    // Clear other states
    setEditDate('');
    setEditPhoto('');
    setValidationError('');
  };

  const handleStartEditTerrain = (se: any) => {
    if (!se) return;
    setEditingSession(se);
    setEditTheme(se.themeName || se.theme || '');
    setEditDate(se.date || (selectedMonth ? selectedMonth + '-15' : ''));
    setEditPresents(se.presents || se.participantsCount || 10);
    setEditDuree(se.duree || 15);
    setEditPhoto(se.photo || '');
    
    // Set 4 steps as per instructions (Darija/Arabe right-to-left):
    setEditEsprit(se.details?.esprit || "الروح د السلامة (R-ROU7 D S-SEKURITÉ) : الالتزام التام بارتداء معدات الوقاية الشخصية والتحقق المستمر من خلو الجاليري من أي تصدعات قبل مباشرة مهام الحفر.");
    setEditRisques(se.details?.risques || "الخطر (L-KHATAR) : تساقط الأحجار المفاجئ وانهيار الصخور المعلقة فوق الرؤوس، مما قد يؤدي لإصابات جسيمة في مقتل.");
    setEditProtocolPrevention(se.details?.prevention || "الوقاية (L-WI7TAYA) : تصفية وتطهير السقف باستخدام قصبة التطهير بطول مناسب وتحت زاوية مائلة، وتركيب براغي التثبيت فوراً.");
    setEditProtocolUrgence(se.details?.urgence || "حالة طارئة (ILA KAN L-KHATAR) : في حالة سماع أصوات التشقق أو اهتزاز الدعامات الحديدية، يتوجب إخلاء المكان فوراً باتجاه الآبار الأكثر أماناً.");
    setValidationError('');
  };

  const handleSaveEdit = async () => {
    // Validation is absolutely mandatory!
    if (!editTheme.trim()) {
      setValidationError("Le titre de la causerie de sécurité est obligatoire.");
      return;
    }
    
    if (editingSession?.isStandard) {
      if (!editDefinition.trim() || !editDanger.trim() || !editCauses.trim() || !editPrevention.trim() || !editUrgence.trim()) {
        setValidationError("Tous les détails thématiques de la session (Définition, Danger, Causes, Prévention et Urgence) doivent être correctement renseignés.");
        return;
      }
      
      const updatedStandard = {
        ...standardSessions,
        [editingSession.key]: {
          key: editingSession.key,
          theme: editTheme,
          definition: editDefinition,
          danger: editDanger,
          causes: editCauses,
          prevention: editPrevention,
          urgence: editUrgence
        }
      };
      setStandardSessions(updatedStandard);
      localStorage.setItem('custom_standard_sessions', JSON.stringify(updatedStandard));
      
      addJournalEntry(
        `standard-${editingSession.key}`,
        editTheme,
        'TOUS',
        "Modification complète de la thématique standard consolidée",
        0
      );
      
      setEditingSession(null);
      setValidationError('');
    } else {
      // It's a terrain / site session (either placeholder or real)
      if (!editDate) {
        setValidationError("La date de la causerie est obligatoire.");
        return;
      }
      if (Number(editPresents) <= 0) {
        setValidationError("Le nombre d'employés présents doit être supérieur à zéro.");
        return;
      }
      if (Number(editDuree) <= 0) {
        setValidationError("La durée de la séance doit être positive.");
        return;
      }
      if (!editEsprit.trim() || !editRisques.trim() || !editProtocolPrevention.trim() || !editProtocolUrgence.trim()) {
        setValidationError("Tous les champs de la structure en 4 étapes de sensibilisation sont obligatoires.");
        return;
      }
      
      const isPlaceholder = editingSession?.isPlaceholder;
      
      if (isPlaceholder) {
        // Create new real item in database
        const newSensib: Sensibilisation = {
          id: `sensib-${Date.now()}`,
          site: editingSession.site,
          date: editDate,
          theme: editTheme,
          duree: Number(editDuree),
          presents: Number(editPresents),
          photo: editPhoto,
          synced: false,
          statut: 'FAIT',
          details: {
            esprit: editEsprit,
            risques: editRisques,
            prevention: editProtocolPrevention,
            urgence: editProtocolUrgence
          }
        };
        await db.addSensibilisation(newSensib);
        
        addJournalEntry(
          newSensib.id,
          editTheme,
          newSensib.site,
          "Remplacement d'un rapport absent par une causerie terrain réelle personnalisée (Texte + Validation)",
          newSensib.presents
        );
      } else {
        // Edit existing real item
        const updates: Partial<Sensibilisation> = {
          theme: editTheme,
          date: editDate,
          duree: Number(editDuree),
          presents: Number(editPresents),
          photo: editPhoto,
          details: {
            esprit: editEsprit,
            risques: editRisques,
            prevention: editProtocolPrevention,
            urgence: editProtocolUrgence
          }
        };
        await db.updateSensibilisation(editingSession.id, updates);
        
        let changeDesc: string[] = [];
        if (editingSession.theme !== editTheme) changeDesc.push("Titre");
        if (editingSession.photo !== editPhoto) changeDesc.push("Image");
        if (editingSession.presents !== Number(editPresents)) changeDesc.push("Présents");
        if (editingSession.duree !== Number(editDuree)) changeDesc.push("Durée");
        if (editingSession.details?.esprit !== editEsprit || 
            editingSession.details?.risques !== editRisques || 
            editingSession.details?.prevention !== editProtocolPrevention || 
            editingSession.details?.urgence !== editProtocolUrgence) {
          changeDesc.push("Détails Darija/Protocole");
        }
        
        addJournalEntry(
          editingSession.id,
          editTheme,
          editingSession.site,
          `Ajustements : ${changeDesc.join(', ') || "Informations générales"}`,
          Number(editPresents)
        );
      }
      
      setEditingSession(null);
      setValidationError('');
    }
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
  const filteredEvents = useMemo(() => (allEvents || []).filter(ev => {
    if (!ev) return false;
    const matchSite = selectedSite === 'TOUS' || ev.site === selectedSite;
    const matchMonth = ev.date && ev.date.startsWith(selectedMonth);
    return matchSite && matchMonth;
  }), [allEvents, selectedSite, selectedMonth]);

  const filteredAnomalies = useMemo(() => (allAnomalies || []).filter(an => {
    if (!an) return false;
    const matchSite = selectedSite === 'TOUS' || an.site === selectedSite;
    const matchMonth = an.date && an.date.startsWith(selectedMonth);
    return matchSite && matchMonth;
  }), [allAnomalies, selectedSite, selectedMonth]);

  const filteredAudits = useMemo(() => (allAudits || []).filter(au => {
    if (!au) return false;
    const matchSite = selectedSite === 'TOUS' || au.site === selectedSite;
    const matchMonth = au.date && au.date.startsWith(selectedMonth);
    return matchSite && matchMonth;
  }), [allAudits, selectedSite, selectedMonth]);

  const filteredSensibilisations = useMemo(() => (allSensibilisations || []).filter(se => {
    if (!se) return false;
    const matchSite = selectedSite === 'TOUS' || se.site === selectedSite;
    const matchMonth = se.date && se.date.startsWith(selectedMonth);
    return matchSite && matchMonth;
  }), [allSensibilisations, selectedSite, selectedMonth]);

  // Calculate live safety indicators
  const stats = useMemo(() => ({
    ltaCount: filteredEvents.filter(ev => ev.type === 'ACCIDENT' && ev.estLTA).length,
    soinCount: filteredEvents.filter(ev => ev.type === 'SOIN' || ev.type === 'INCIDENT').length,
    nearMissCount: filteredEvents.filter(ev => ev.type === 'QUASI ACCIDENT').length,
    totalLostDays: filteredEvents.reduce((acc, ev) => acc + (ev.joursPerdus || 0), 0),
    anomaliesCount: filteredAnomalies.length,
    anomaliesResolved: filteredAnomalies.filter(an => an.statut === 'CLOTURE' || an.statut === 'RESOLU').length,
    anomaliesOpen: filteredAnomalies.filter(an => an.statut === 'OUVERT' || an.statut === 'A_FAIRE').length,
    totalSensibilisations: filteredSensibilisations.length,
    sensibilisesEmployees: filteredSensibilisations.reduce((acc, se) => acc + (se.presents || se.participantsCount || se.quiz?.length || 0), 0),
    auditsCount: filteredAudits.length,
    avgConformity: filteredAudits.length > 0 
      ? Math.round(filteredAudits.reduce((acc, au) => acc + (au.scoreConformite || 80), 0) / filteredAudits.length) 
      : 84, // Elegant default conformité if no audits
    daysSinceLastAccident: db.getDaysSinceLastAccident(selectedSite, selectedMonth),
    tf1: Math.round(db.getTF1(selectedSite, selectedMonth) * 10) / 10,
    tf2: Math.round(db.getTF2(selectedSite, selectedMonth) * 10) / 10,
    tg: Math.round(db.getTG(selectedSite, selectedMonth) * 100) / 100,
  }), [filteredEvents, filteredAnomalies, filteredAudits, filteredSensibilisations, selectedSite, selectedMonth]);

  // Filter only those registered sessions of the month that have photos to showcase as illustration of the month!
  const realPhotos = useMemo(() => filteredSensibilisations.map(s => s.photo).filter(Boolean) as string[], [filteredSensibilisations]);

  const isGroupConsolidated = selectedSite === 'TOUS';
  const activeSensibSites = useMemo(() => Array.from(new Set(filteredSensibilisations.map(s => s.site).filter(Boolean))) as string[], [filteredSensibilisations]);

  const slideList = useMemo<{ id: string; title: string }[]>(() => {
    const list: { id: string; title: string }[] = [
      { id: 'cover', title: "01. Page de Garde" },
      { id: 'plan', title: "02. Plan de la Réunion" },
      { id: 'stats', title: "03. Indicateurs & Stats HSE" },
    ];

    if (isGroupConsolidated) {
      const defaultSites = ["SMI", "OUMEJRANE", "OUANSIMI", "KOUDIA", "BOU-AZZER"];
      let slideNum = 4;
      defaultSites.forEach((site) => {
        list.push({ 
          id: `sensib_site_${site}_p1`, 
          title: `${slideNum < 10 ? '0' + slideNum : slideNum}. Causeries Partie I : ${site}` 
        });
        slideNum++;
        list.push({ 
          id: `sensib_site_${site}_p2`, 
          title: `${slideNum < 10 ? '0' + slideNum : slideNum}. Causeries Partie II : ${site}` 
        });
        slideNum++;
      });
    } else {
      list.push({ id: 'sensib_p1', title: "04. Sensibilisations (Partie I)" });
      list.push({ id: 'sensib_p2', title: "05. Sensibilisations (Partie II)" });
    }

    const baseNum = list.length + 1;
    const formatNum = (num: number) => num < 10 ? `0${num}` : `${num}`;

    list.push({ id: 'iceberg', title: `${formatNum(baseNum)}. L'Iceberg de la Sécurité` });
    list.push({ id: 'anomalies', title: `${formatNum(baseNum + 1)}. Chasse aux Anomalies` });
    list.push({ id: 'anomalies_details_1', title: `${formatNum(baseNum + 2)}. Détails Anomalies (Partie I)` });
    list.push({ id: 'anomalies_details_2', title: `${formatNum(baseNum + 3)}. Détails Anomalies (Partie II)` });
    list.push({ id: 'conformite', title: `${formatNum(baseNum + 4)}. HSE Conformité & CAPA` });
    list.push({ id: 'conformite_details_1', title: `${formatNum(baseNum + 5)}. Détails Conformité (Partie I)` });
    list.push({ id: 'conformite_details_2', title: `${formatNum(baseNum + 6)}. Détails Conformité (Partie II)` });
    list.push({ id: 'engagement', title: `${formatNum(baseNum + 7)}. Engagement & Conclusion` });

    return list;
  }, [isGroupConsolidated]);

  const currentSlideIdx = Math.min(activeSlide, slideList.length - 1);
  const currentSlide = slideList[currentSlideIdx] || { id: 'cover' };

  // Autoplay handler for Presentation Mode
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setActiveSlide(prev => (prev >= slideList.length - 1 ? 0 : prev + 1));
      }, 6000); // Transitions slide every 6s with elegant progress tracking
    } else if (interval) {
      clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, slideList.length]);

  const nextSlide = () => setActiveSlide(prev => (prev >= slideList.length - 1 ? 0 : prev + 1));
  const prevSlide = () => setActiveSlide(prev => (prev <= 0 ? slideList.length - 1 : prev - 1));

  // Print monthly summary triggers browser print window and downloads PDF report
  const triggerPrintReport = useCallback(async () => {
    try {
      const monthObj = SAFETY_MONTHS.find(m => m.value === selectedMonth);
      const monthLabel = monthObj ? monthObj.label : selectedMonth;
      
      const sitesToPass: Site[] = selectedSite === 'TOUS' 
        ? ['SMI', 'OUMEJRANE', 'OUANSIMI', 'KOUDIA', 'BOU-AZZER'] as Site[] 
        : [selectedSite as Site];

      const data = {
        sites: sitesToPass,
        getSiteStats: (s: Site) => ({
          score: db.getSafetyScore(s, selectedMonth),
          tf1: db.getTF1(s, selectedMonth),
          tf2: db.getTF2(s, selectedMonth),
          tg: db.getTG(s, selectedMonth),
          daysSinceLast: db.getDaysSinceLastAccident(s, selectedMonth)
        }),
        sensibs: filteredSensibilisations,
        anomalies: filteredAnomalies,
        events: filteredEvents,
        averts: selectedSite === 'TOUS' 
          ? db.getAvertissements().filter(a => a.date && a.date.startsWith(selectedMonth)) 
          : db.getAvertissements().filter(a => a.site === selectedSite && a.date && a.date.startsWith(selectedMonth)),
        plans: selectedSite === 'TOUS' 
          ? db.getPlanActions() 
          : db.getPlanActions().filter(p => p.site === selectedSite),
        audits: filteredAudits,
        presenterName: presenterName
      };

      const titleSuffix = selectedSite === 'TOUS' ? "GROUPE CONSOLIDÉ" : `SITE ${selectedSite}`;
      await generateMonthlyHSEReport(`${monthLabel.toUpperCase()} - ${titleSuffix}`, data, themeMode);
    } catch (err) {
      console.error("Erreur lors de la génération du rapport PDF :", err);
    }

    try {
      window.print();
    } catch (e) {
      console.warn("window.print failed or was blocked by browser context:", e);
    }
  }, [selectedMonth, selectedSite, filteredSensibilisations, filteredAnomalies, filteredEvents, filteredAudits, presenterName, themeMode]);

  // Export PPTX triggers slides PowerPoint download
  const triggerExportPPTX = useCallback(() => {
    try {
      const monthObj = SAFETY_MONTHS.find(m => m.value === selectedMonth);
      const monthLabel = monthObj ? monthObj.label : selectedMonth;
      
      const sitesToPass: Site[] = selectedSite === 'TOUS' 
        ? ['SMI', 'OUMEJRANE', 'OUANSIMI', 'KOUDIA', 'BOU-AZZER'] as Site[] 
        : [selectedSite as Site];

      const filteredAverts = db.getAvertissements().filter(a => 
        (selectedSite === 'TOUS' || a.site === selectedSite) &&
        a.date && a.date.startsWith(selectedMonth)
      );

      const rawPlans = db.getPlanActions();
      const filteredPlans = rawPlans.filter(p => {
        if (selectedSite !== 'TOUS' && p.site !== selectedSite) return false;
        
        if (p.originType === 'ANOMALIE') {
          const origin = db.getAnomalies().find(a => a.id === p.originId);
          return origin && origin.date && origin.date.startsWith(selectedMonth);
        } else if (p.originType === 'INCIDENT') {
          const origin = db.getEvenements().find(e => e.id === p.originId);
          return origin && origin.date && origin.date.startsWith(selectedMonth);
        } else if (p.originType === 'AVERTISSEMENT') {
          const origin = db.getAvertissements().find(a => a.id === p.originId);
          return origin && origin.date && origin.date.startsWith(selectedMonth);
        } else {
          return (p.createdAt && p.createdAt.startsWith(selectedMonth)) || 
                 (p.delai && p.delai.startsWith(selectedMonth));
        }
      });

      const data = {
        sites: sitesToPass,
        getSiteStats: (s: Site) => ({
          score: db.getSafetyScore(s, selectedMonth),
          tf1: db.getTF1(s, selectedMonth),
          tf2: db.getTF2(s, selectedMonth),
          tg: db.getTG(s, selectedMonth),
          daysSinceLast: db.getDaysSinceLastAccident(s, selectedMonth)
        }),
        sensibs: filteredSensibilisations,
        anomalies: filteredAnomalies,
        events: filteredEvents,
        audits: filteredAudits,
        averts: filteredAverts,
        plans: filteredPlans,
        presenterName: presenterName
      };

      const titleSuffix = selectedSite === 'TOUS' ? "GROUPE CONSOLIDÉ" : `SITE ${selectedSite}`;
      generateMonthlyHSEPTTX(`${monthLabel.toUpperCase()} - ${titleSuffix}`, data);
    } catch (err) {
      console.error("Erreur lors de la génération du PPTX :", err);
    }
  }, [selectedMonth, selectedSite, filteredSensibilisations, filteredAnomalies, filteredEvents, filteredAudits, presenterName]);

  // Generate dynamic strategic advice points from the HSE Expert Senior AI Agent
  const expertSeniorSuggestions = useMemo(() => {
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
      list.push("Revoir la formation des animateurs HSE terrain : le score de conformité moyen est inférieur aux standards requis chez Excellence (80%).");
    } else {
      list.push("Les taux de conformité audités témoignent de la rigueur intégrale de nos chefs de chantiers du fond.");
    }

    // Always append mineral HSE rule
    list.push("Mettre l'accent lors des prochains quarts ou 'Toolbox Meetings' sur la détection précoce des gaz CO et NO2 à l'aide des capteurs multispécifiques.");
    list.push("Rappel de la charte Excellence : L'Esprit de Sécurité permanent est obligatoire avant toute pénétration de galerie souterraine.");
    
    return list;
  }, [stats]);

  return (
    <div className="w-full space-y-6 max-w-7xl mx-auto px-1 print:px-0 print:space-y-0">
      {/* Page Header (Hidden in Print Mode) */}
      <div 
        className="rounded-[2rem] border border-[#D4AF37]/40 p-6 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 print:hidden relative overflow-hidden text-slate-900 transition-all duration-300"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-[10px] bg-white/90 text-slate-900 px-3 py-1 rounded-full border border-[#D4AF37]/40 font-extrabold uppercase tracking-wider flex items-center gap-1 shadow-sm backdrop-blur-md">
              <Presentation className="w-3.5 h-3.5 text-[#B8960C]" /> Pilotage Stratégique Clients
            </span>
            <span className="text-[10px] bg-slate-900/60 text-amber-200 px-3 py-1 rounded-full border border-[#D4AF37]/50 font-extrabold uppercase tracking-wider backdrop-blur-sm">
              Direction Générale • {renderTextWithExcellence("Excellence")} HSE
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-wider uppercase leading-none [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
            Présentations & Rapports Mensuels
          </h2>
          <p className="text-xs text-slate-900 font-black leading-relaxed max-w-2xl mt-1.5 bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#D4AF37]/30 shadow-sm">
            Espace de gouvernance de la Direction d'{renderTextWithExcellence("Excellence")} pour animer les comités de sécurité clients et diffuser la performance HSE "Zéro Accident".
          </p>
        </div>

        {/* Global Selectors */}
        <div className="flex flex-wrap items-center gap-2 relative z-10">
          {/* Month Custom Selector */}
          <div className="flex items-center gap-1.5 bg-white/90 border border-[#D4AF37]/40 p-1.5 px-3 rounded-xl backdrop-blur-md shadow-sm">
            <Calendar className="w-4 h-4 text-[#B8960C]" />
            <select
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setActiveSlide(0); // reset slide on month change
              }}
              className="bg-transparent text-xs font-black text-slate-900 uppercase tracking-wide outline-none border-none cursor-pointer"
            >
              {SAFETY_MONTHS.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>

          {/* Site Selector */}
          <div className="flex items-center gap-1.5 bg-white/90 border border-[#D4AF37]/40 p-1.5 px-3 rounded-xl backdrop-blur-md shadow-sm">
            <MapPin className="w-4 h-4 text-[#B8960C]" />
            <select
              value={selectedSite}
              onChange={(e) => {
                setSelectedSite(e.target.value as any);
                setActiveSlide(0); // reset slide on site change
              }}
              className="bg-transparent text-xs font-black text-slate-900 uppercase tracking-wide outline-none border-none cursor-pointer"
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

      {/* Elegant Sub-Tab Selection for Individual vs Consolidated Report */}
      <div className="flex flex-col md:flex-row bg-white border border-slate-100 p-2.5 rounded-[1.8rem] mb-6 items-center justify-between gap-4 shadow-sm print:hidden">
        <div className="flex gap-1.5 bg-slate-50 p-1 rounded-2xl border border-slate-100 shrink-0 w-full md:w-auto">
          <button
            type="button"
            id="tab-btn-individual"
            onClick={() => {
              if (selectedSite === 'TOUS') {
                setSelectedSite('SMI');
              }
              setActiveSlide(0);
            }}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${selectedSite !== 'TOUS' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <MapPin className="w-3.5 h-3.5" /> RAPPORT PAR CHANTIER
          </button>
          <button
            type="button"
            id="tab-btn-consolidated"
            onClick={() => {
              setSelectedSite('TOUS');
              setActiveSlide(0);
            }}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${selectedSite === 'TOUS' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Sparkles className="w-3.5 h-3.5" /> RAPPORT CONSOLIDÉ (TOUS CHANTIERS)
          </button>
        </div>

        {/* Group validation or brief */}
        <div className="hidden md:flex flex-col text-right pr-2">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Statut de Gouvernance</span>
          <span className="text-[10px] font-extrabold text-[#B8960C] uppercase mt-0.5">
            {selectedSite === 'TOUS' 
              ? "Revue Intégrale de Performance - Groupe EXCELLENCE S.A." 
              : `Focus Opérationnel sur le Chantier : Site ${selectedSite}`}
          </span>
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
                  {slideList.map((slide, idx) => (
                    <button
                      key={slide.id}
                      onClick={() => setActiveSlide(idx)}
                      className={`w-full text-left p-3 rounded-2xl text-[11px] font-bold tracking-tight transition-all flex items-center justify-between group ${currentSlideIdx === idx ? 'bg-[#B8960C] text-white scale-[1.02] shadow-md shadow-[#D4AF37]/20' : 'bg-slate-50 border border-slate-100 text-slate-700 hover:bg-slate-100'}`}
                    >
                      <span className="truncate">{slide.title}</span>
                      {currentSlideIdx === idx && <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-3 flex flex-col gap-2">
                  <button
                    onClick={triggerPrintReport}
                    className="w-full p-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all"
                    title="Imprimer un rapport complet ou sauvegarder au format PDF"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF / Imprimer Revue
                  </button>
                  <button
                    onClick={triggerExportPPTX}
                    className="w-full p-2.5 bg-[#B8960C] hover:bg-[#99790a] text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all"
                    title="Télécharger la présentation complète au format PowerPoint (.pptx)"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" /> PPTX / Télécharger Diapos
                  </button>
                </div>
              </div>

              {/* DG Speaker Notes Card */}
              <div className="bg-slate-900 border border-slate-950 text-slate-300 p-5 rounded-3xl shadow-md space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 text-[#D4AF37] animate-pulse" /> Notes de Présentation du DG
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
                  className="w-full min-h-[90px] bg-slate-950/80 border border-white/5 rounded-2xl p-3 text-[11px] font-medium text-slate-100 outline-none resize-none focus:border-[#D4AF37]/40"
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
                    <span className="text-sm font-black tracking-wider uppercase text-[#B8960C]">
                      EXCELLENCE
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      Revue de Performance HSE • Clients & Partenaires
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black uppercase tracking-wider border border-slate-200 bg-slate-50 text-slate-700 px-3 py-1 rounded-full">
                      Période : {SAFETY_MONTHS.find(m => m.value === selectedMonth)?.label}
                    </span>
                    <span className="text-[9px] font-black bg-cyan-50 border border-cyan-200 text-cyan-700 px-3 py-1 rounded-full uppercase">
                      Site : {selectedSite === 'TOUS' ? 'Tous les Secteurs' : `MINE ${selectedSite}`}
                    </span>
                  </div>
                </div>

                {/* SLIDE INNER ROUTER ANIMATED ON INDEX CHANGED */}
                <div className="flex-1 my-6 flex flex-col justify-center">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentSlide.id}
                      initial={{ opacity: 0, x: 25 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -25 }}
                      transition={{ duration: 0.35, ease: "easeInOut" }}
                      className="h-full flex flex-col justify-between"
                    >
                      {currentSlide.id === 'cover' && (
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
                          <div className="flex flex-col items-center justify-center bg-white border border-[#D4AF37]/30 p-8 rounded-[2rem] max-w-xl shadow-[0_12px_40px_rgba(0,0,0,0.06)] border-b-[4px] border-b-[#D4AF37] w-full mx-auto relative z-10 overflow-hidden">
                            {/* Inner architectural grid drawing effect (ultra-discrete) */}
                            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500" />
                            <div className="absolute inset-0 bg-[linear-gradient(to_right,#0ea5e902_1px,transparent_1px),linear-gradient(to_bottom,#0ea5e902_1px,transparent_1px)] bg-[size:10px_10px] pointer-events-none" />

                            <div className="w-64 h-40 md:w-72 md:h-44 bg-white border border-[#D4AF37]/40 rounded-[1.75rem] p-3 shrink-0 flex items-center justify-center overflow-hidden shadow-md font-sans mb-5 relative group transition-transform duration-300 hover:scale-[1.02]">
                              <div className="absolute inset-1 border border-double border-[#D4AF37]/30 rounded-[1.5rem]" />
                              <img
                                src={excellenceLogo}
                                alt="Excellence Logo"
                                className="w-full h-full object-contain scale-110 relative z-10 filter drop-shadow-[0_4px_10px_rgba(212,175,55,0.25)]"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            
                            <div className="space-y-3.5 text-center relative z-10 w-full">
                              <p className="text-3xl md:text-4xl font-black uppercase tracking-wider text-slate-900 leading-none">
                                <span className="text-[#B8960C]">EXCELLENCE</span> HSE
                              </p>

                              {/* Subtitle */}

                              <div className="space-y-1">
                                <p className="text-[10px] text-[#B8960C] font-black uppercase tracking-[0.2em] leading-none">
                                  Sécurité Souterraine & Protection Active
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Beautifully balanced Title Section */}
                          <div className="space-y-3.5 text-center mx-auto relative z-10">
                            <span className="inline-flex items-center gap-2 text-[9px] bg-amber-500/10 text-[#B8960C] border border-[#D4AF37]/30 px-4 py-1.5 rounded-full uppercase font-black tracking-[0.2em] shadow-sm">
                              <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-ping" />
                              🛡️ Comité de Sécurité & Performance
                            </span>
                            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-tight max-w-4xl text-slate-900 mx-auto">
                              BILAN DE SÉCURITÉ DU MOIS DE <span className="text-[#B8960C] font-extrabold">{monthLabel ? monthLabel.toUpperCase() : ''}</span>
                            </h1>
                            <p className="text-xs md:text-sm font-bold text-slate-500 uppercase tracking-widest max-w-3xl leading-relaxed mx-auto">
                              Mise en œuvre du standard <strong className="text-[#B8960C]">"ZÉRO ACCIDENT"</strong> et plan de vigilance continue - <span className="text-[#B8960C] font-black">EXCELLENCE</span>
                            </p>
                          </div>
                          
                          {/* Elegant Symmetrical Bottom Information Blocks */}
                          <div className="pt-6 border-t border-dashed border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-bold uppercase w-full max-w-3xl mx-auto relative z-10">
                            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 text-center shadow-sm transition-all hover:bg-slate-50/50">
                              <p className="text-[8px] text-slate-400 tracking-widest font-black">ENTREPRISE OPERATRICE</p>
                              <p className="text-slate-800 mt-1 font-black text-[11px]">SOCIÉTÉ <span className="text-[#B8960C]">EXCELLENCE</span></p>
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

                      {currentSlide.id === 'plan' && (
                        /* SLIDE 2 : TABLE OF CONTENTS */
                        <div className="space-y-4">
                          <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                            02. Plan stratégique de la Réunion de Performance
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                            {slideList.slice(2).map((slide, i) => {
                              const numStr = (i + 1) < 10 ? `0${i + 1}` : `${i + 1}`;
                              
                              // Work out the short description dynamically based on the slide id
                              let desc = "";
                              if (slide.id === 'stats') {
                                desc = isGroupConsolidated 
                                  ? "Ratios consolidés majeurs : Taux de fréquence TF1/TF2, Taux de Gravité TG et jours sans accident."
                                  : "Suivi mensuel de l'accidentologie : Taux de fréquence TF1, Taux de Gravité TG, Jours sans accident.";
                              } else if (slide.id && slide.id.startsWith('sensib_site_')) {
                                const siteName = slide.id.replace('sensib_site_', '').split('_')[0];
                                desc = `Rapports des rituels sécurité et mineurs sensibilisés ce mois pour le Chantier ${siteName}.`;
                              } else if (slide.id === 'sensib_p1') {
                                desc = "Thématiques : Consolidation active du toit et risques associés aux gaz toxiques (CO, NO2).";
                              } else if (slide.id === 'sensib_p2') {
                                desc = "Thématiques : Opérations de purge manuelle de fond et règles d'or de tir du boutefeu.";
                              } else if (slide.id === 'iceberg') {
                                desc = "La vision d'ensemble d'Excellence (base immergée de prévention vs pointe visible des accidents).";
                              } else if (slide.id === 'anomalies') {
                                desc = "Traitement, résolutions et synthèse synoptique des fiches de Chasse aux Anomalies (CAA) de terrain.";
                              } else if (slide.id === 'conformite') {
                                desc = "Scores d'audits techniques, plans d'action ordonnés et avancement des actions correctives (CAPA).";
                              } else if (slide.id === 'engagement') {
                                desc = "Clôture de la revue de gouvernance HSE, covenants de la direction et charte du Zéro Accident.";
                              }

                              return (
                                <div key={i} className={`flex gap-3 p-2 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-all ${isGroupConsolidated ? 'py-1 py-2' : 'py-2.5 px-3.5'}`}>
                                  <span className="text-xs font-black text-[#B8960C]/80 font-mono tracking-tighter shrink-0">{numStr}</span>
                                  <div className="space-y-0.5">
                                    <p className={`font-black text-slate-900 uppercase leading-none ${isGroupConsolidated ? 'text-[10px]' : 'text-xs'}`}>{slide.title.replace(/^\d+\.\s+/, '')}</p>
                                    <p className="text-[9px] text-slate-500 font-bold leading-tight line-clamp-1">{renderTextWithExcellence(desc)}</p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {currentSlide.id === 'stats' && (
                        /* SLIDE 3 : SAFETY STATISTICS & ACCIDENTS AND SOINS RECAP */
                        <div className="space-y-4">
                          <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                            03. Indicateurs de Rentabilité Sécuritaire & Accidentologie
                          </h3>

                          {/* Top Live Statistics Cards inside PowerPoint Slide */}
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
                            {/* Days without Accident */}
                            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-3xl text-center flex flex-col justify-center items-center shadow-sm">
                              <span className="text-[10px] font-black tracking-widest uppercase">Période Sans Accident</span>
                              <span className="text-3xl md:text-4xl font-black font-mono tracking-tight text-emerald-600 my-1">
                                <AnimatedCounter value={Number(stats.daysSinceLastAccident) || 0} isActive={currentSlide.id === 'stats'} decimals={0} />
                              </span>
                              <span className="text-[9px] font-bold text-slate-500 uppercase">Jours consécutifs de sécurité</span>
                            </div>

                            {/* TF1 */}
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-3xl text-center flex flex-col justify-center items-center shadow-sm">
                              <span className="text-[10px] font-black tracking-widest uppercase text-slate-500">Taux TF1 (Moyenne)</span>
                              <span className="text-3xl md:text-4xl font-black font-mono tracking-tight text-slate-900 my-1">
                                <AnimatedCounter value={Number(stats.tf1) || 0} isActive={currentSlide.id === 'stats'} decimals={2} />
                              </span>
                              <span className="text-[9px] font-bold text-slate-500 uppercase">Taux de Fréquence des LTA</span>
                            </div>

                            {/* TG */}
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-3xl text-center flex flex-col justify-center items-center shadow-sm">
                              <span className="text-[10px] font-black tracking-widest uppercase text-slate-500">Taux de Gravité TG</span>
                              <span className="text-3xl md:text-4xl font-black font-mono tracking-tight text-slate-900 my-1">
                                <AnimatedCounter value={Number(stats.tg) || 0} isActive={currentSlide.id === 'stats'} decimals={2} />
                              </span>
                              <span className="text-[9px] font-bold text-slate-500 uppercase">Rapport de gravité global</span>
                            </div>

                            {/* Accidents alert card */}
                            <div className={`p-4 rounded-3xl text-center flex flex-col justify-center items-center border shadow-sm ${stats.ltaCount > 0 ? 'bg-red-50 border-red-200 text-red-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
                              <span className="text-[10px] font-black tracking-widest uppercase">Événements du mois</span>
                              <div className="flex gap-2 items-center my-1 text-3xl font-black font-mono">
                                <span className="flex items-center gap-1">
                                  <AnimatedCounter value={Number(stats.ltaCount) || 0} isActive={currentSlide.id === 'stats'} decimals={0} />
                                  <span className="text-sm font-bold text-slate-500">LTA</span>
                                </span>
                                <span className="font-bold text-slate-300">/</span>
                                <span className="flex items-center gap-1">
                                  <AnimatedCounter value={Number(stats.soinCount) || 0} isActive={currentSlide.id === 'stats'} decimals={0} />
                                  <span className="text-sm font-bold text-slate-500">Soins</span>
                                </span>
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
                                  <p className="text-[9px] font-bold text-slate-500 uppercase mt-0.5">{renderTextWithExcellence("La rigueur et l'implication des équipes d'Excellence portent leurs fruits.")}</p>
                                </div>
                              </div>
                            ) : (
                              <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-2 custom-scrollbar">
                                {filteredEvents.map((ev, idx) => (
                                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs gap-4 shadow-sm">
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

                      {currentSlide.id === 'sensib_p1' && (
                        /* SLIDE 4 : SENSIBILISATIONS HSE (PARTIE I) */
                        <div className="space-y-4">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                            <div>
                              <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                                04. Sensibilisations HSE (Partie I : Toit & Atmosphère)
                              </h3>
                              <div className="flex gap-2 mt-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSensibMode('standard')}
                                  className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all ${sensibMode === 'standard' ? 'bg-[#B8960C] text-white shadow-sm' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                                >
                                  📋 Thématiques Standards
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setSensibMode('terrain')}
                                  className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${sensibMode === 'terrain' ? 'bg-[#B8960C] text-white shadow-sm' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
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
                                renderGeneratedMissingPhotoFull(selectedSite)
                              ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {filteredSensibilisations.map((se, idx) => (
                                    <div key={idx} className="p-3 bg-slate-50/50 border border-slate-200 rounded-2xl flex flex-col justify-between text-xs hover:bg-slate-100/50 transition-colors">
                                      <div>
                                        <div className="flex items-center justify-between text-[8px] font-black uppercase tracking-widest text-slate-400">
                                          <span>📅 {new Date(se.date).toLocaleDateString()}</span>
                                          <span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200 font-mono text-[8px]">{se.site}</span>
                                        </div>
                                        <h4 className="font-black text-slate-900 mt-1 text-xs uppercase leading-tight line-clamp-1">{se.themeName || se.theme || "Dialogue d'échange de sécurité"}</h4>
                                        <div className="text-[9px] font-bold text-slate-500 mt-1.5">
                                          <span>👥 {se.presents || se.participantsCount || 10} Mineurs • ⏳ {se.duree || 15} min</span>
                                        </div>
                                      </div>
                                      <div className="mt-2 rounded-xl overflow-hidden aspect-[16/7] border border-slate-200 h-20 max-h-20 shrink-0 bg-white">
                                        {se.photo ? (
                                          <img src={se.photo} className="w-full h-full object-cover" alt="Preuve terrain photographique de la session" referrerPolicy="no-referrer" />
                                        ) : (
                                          renderGeneratedMissingPhotoComp(selectedSite)
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* SESSION 1 */}
                              <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col justify-between h-[215px] overflow-y-auto custom-scrollbar">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                                      <ShieldCheck className="w-4 h-4 text-indigo-600" />
                                    </div>
                                    <h4 className="text-xs font-black text-slate-900 uppercase">
                                      {standardSessions.s1?.theme || "Session 1 : Consolidation du Toit Souterrain"}
                                    </h4>
                                  </div>
                                  <div className="my-2 rounded-2xl overflow-hidden border border-slate-200 w-full h-16 max-h-16 shrink-0 bg-white">
                                    {realPhotos[0] ? (
                                      <img src={realPhotos[0]} className="w-full h-full object-cover animate-fade-in" alt="Illustration terrain Section 1" referrerPolicy="no-referrer" />
                                    ) : (
                                      renderGeneratedMissingPhotoComp(selectedSite)
                                    )}
                                  </div>
                                  <div className="text-[9px] space-y-1.5 text-slate-700 leading-relaxed font-semibold">
                                    <p><strong>Définition :</strong> {standardSessions.s1?.definition}</p>
                                    <p className="text-red-650"><strong>Le Danger :</strong> {standardSessions.s1?.danger}</p>
                                    <p><strong>Les Causes :</strong> {standardSessions.s1?.causes}</p>
                                    <p className="text-emerald-700"><strong>Comment Prévenir :</strong> {standardSessions.s1?.prevention}</p>
                                    <p className="text-amber-700"><strong>Conclusion/Urgence :</strong> {standardSessions.s1?.urgence}</p>
                                  </div>
                                </div>
                              </div>

                              {/* PAGE 2 */}
                              <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col justify-between h-[215px] overflow-y-auto custom-scrollbar">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                                    <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center">
                                      <Activity className="w-4 h-4 text-rose-600" />
                                    </div>
                                    <h4 className="text-xs font-black text-slate-900 uppercase">
                                      {standardSessions.s2?.theme || "Session 2 : Risques d'Atmosphère Gazeuse (CO & NO2)"}
                                    </h4>
                                  </div>
                                  <div className="my-2 rounded-2xl overflow-hidden border border-slate-200 w-full h-16 max-h-16 shrink-0 bg-white">
                                    {realPhotos[1] ? (
                                      <img src={realPhotos[1]} className="w-full h-full object-cover animate-fade-in" alt="Illustration terrain Section 2" referrerPolicy="no-referrer" />
                                    ) : (
                                      renderGeneratedMissingPhotoComp(selectedSite)
                                    )}
                                  </div>
                                  <div className="text-[9px] space-y-1.5 text-slate-700 leading-relaxed font-semibold">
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

                      {currentSlide.id === 'sensib_p2' && (
                        /* SLIDE 5 : SENSIBILISATIONS HSE (PARTIE II) */
                        <div className="space-y-4">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                            <div>
                              <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                                05. Sensibilisations HSE (Partie II : Purge & Explosifs)
                              </h3>
                              <div className="flex gap-2 mt-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSensibMode('standard')}
                                  className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all ${sensibMode === 'standard' ? 'bg-[#B8960C] text-white shadow-sm' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                                >
                                  📋 Thématiques Standards
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setSensibMode('terrain')}
                                  className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${sensibMode === 'terrain' ? 'bg-[#B8960C] text-white shadow-sm' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                                >
                                  📸 Réalité Terrain ({filteredSensibilisations.length} Sessions)
                                </button>
                              </div>
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1 rounded-full shrink-0">
                              Formations Pratiques • {renderTextWithExcellence("Excellence")} HSE
                            </span>
                          </div>

                          {sensibMode === 'terrain' ? (
                            <div className="h-[215px] overflow-y-auto custom-scrollbar space-y-2 pr-1">
                              {filteredSensibilisations.length === 0 ? (
                                renderGeneratedMissingPhotoFull(selectedSite)
                              ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {filteredSensibilisations.map((se, idx) => (
                                    <div key={idx} className="p-3 bg-slate-50/50 border border-slate-200 rounded-2xl flex flex-col justify-between text-xs hover:bg-slate-100/50 transition-colors">
                                      <div>
                                        <div className="flex items-center justify-between text-[8px] font-black uppercase tracking-widest text-slate-400">
                                          <span>📅 {new Date(se.date).toLocaleDateString()}</span>
                                          <span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200 font-mono text-[8px]">{se.site}</span>
                                        </div>
                                        <h4 className="font-black text-slate-900 mt-1 text-xs uppercase leading-tight line-clamp-1">{se.themeName || se.theme || "Dialogue d'échange de sécurité"}</h4>
                                        <div className="flex items-center gap-3 text-[9px] font-bold text-slate-500 mt-1.5">
                                          <span>👥 {se.presents || se.participantsCount || 10} Mineurs</span>
                                          <span>⏳ {se.duree || 15} min</span>
                                        </div>
                                      </div>
                                      <div className="mt-2 rounded-xl overflow-hidden aspect-[16/7] border border-slate-200 h-20 max-h-20 shrink-0 bg-white">
                                        {se.photo ? (
                                          <img src={se.photo} className="w-full h-full object-cover" alt="Preuve terrain photographique de la session" referrerPolicy="no-referrer" />
                                        ) : (
                                          renderGeneratedMissingPhotoComp(selectedSite)
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                              {/* SESSION 3 */}
                              <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col justify-between h-[215px] overflow-y-auto custom-scrollbar">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                                    <div className="w-8 h-8 rounded-lg bg-cyan-50 flex items-center justify-center">
                                      <Sliders className="w-4 h-4 text-cyan-600" />
                                    </div>
                                    <h4 className="text-xs font-black text-slate-900 uppercase">
                                      Session 3 : Plan de Purge Manuelle au Front de Taille
                                    </h4>
                                  </div>
                                  <div className="my-2 rounded-2xl overflow-hidden border border-slate-200 w-full h-16 max-h-16 shrink-0 bg-white">
                                    {realPhotos[2] ? (
                                      <img src={realPhotos[2]} className="w-full h-full object-cover animate-fade-in" alt="Illustration terrain Section 3" referrerPolicy="no-referrer" />
                                    ) : (
                                      renderGeneratedMissingPhotoComp(selectedSite)
                                    )}
                                  </div>
                                  <div className="text-[9px] space-y-1.5 text-slate-750 leading-relaxed font-semibold">
                                    <p><strong>Définition :</strong> Élimination manuelle contrôlée et sécurisée de tous les blocs rocheux instables ou de failles situées au toit ou au parement avant d'accéder au front.</p>
                                    <p className="text-red-600"><strong>Le Danger :</strong> Évacuation brutale ou rupture d'écailles de roches sur les mineurs au marteau-piqueur, générant des traumatismes graves.</p>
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
                                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                                    </div>
                                    <h4 className="text-xs font-black text-slate-900 uppercase">
                                      Session 4 : Opération de Tir & Rigueur du Boutefeu
                                    </h4>
                                  </div>
                                  <div className="my-2 rounded-2xl overflow-hidden border border-slate-200 w-full h-16 max-h-16 shrink-0 bg-white">
                                    {realPhotos[3] ? (
                                      <img src={realPhotos[3]} className="w-full h-full object-cover animate-fade-in" alt="Illustration terrain Section 4" referrerPolicy="no-referrer" />
                                    ) : (
                                      renderGeneratedMissingPhotoComp(selectedSite)
                                    )}
                                  </div>
                                  <div className="text-[9px] space-y-1.5 text-slate-700 leading-relaxed font-semibold">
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

                      {currentSlide.id === 'sensib_empty' && (
                        /* SLIDE 4 : DYNAMIC EMPTY SENSIBILISATIONS */
                        <div className="space-y-4">
                          <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                            04. Sensibilisations & Causeries de Sécurité
                          </h3>
                          <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-3xl h-[260px] flex flex-col justify-center items-center">
                            <Award className="w-8 h-8 text-slate-300 mb-2" />
                            <p className="text-sm font-extrabold uppercase text-slate-400">Aucune causerie de sécurité de terrain enregistrée ce mois-ci dans le groupe.</p>
                            <p className="text-[10px] text-slate-400 mt-1 uppercase">Ajoutez des sessions de causeries ou synchronisez le rapport pour les afficher ici.</p>
                          </div>
                        </div>
                      )}

                       {Boolean(currentSlide.id && currentSlide.id.startsWith('sensib_site_')) && (() => {
                        const parts = currentSlide.id.replace('sensib_site_', '').split('_');
                        const activeSite = parts[0];
                        const partSfx = parts[1]; // 'p1' or 'p2'
                        const isPart2 = partSfx === 'p2';

                        const siteSensibs = filteredSensibilisations.filter(s => s.site === activeSite);
                        
                        // We slice based on whether we are on Page 1 or Page 2
                        const startIdx = isPart2 ? 2 : 0;
                        const sliceSensibs = siteSensibs.slice(startIdx, startIdx + 2);

                        // Pad up to 2 items with fully custom placeholders to maintain double slide requirement
                        const finalItems = [...sliceSensibs];
                        const defaultTitles = [
                          "Contrôle systématique des dalles de toit et purge active",
                          "Sensibilisation aux risques de tir du boutefeu et évacuation",
                          "Détection des gaz nocifs (CO, NO2) et consignes d'aération",
                          "Port rigoureux des EPI obligatoires et maintien des lignes de vie"
                        ];
                        while (finalItems.length < 2) {
                          finalItems.push({
                            id: `placeholder-${activeSite}-${startIdx + finalItems.length}`,
                            site: activeSite,
                            themeName: defaultTitles[(startIdx + finalItems.length) % defaultTitles.length],
                            theme: defaultTitles[(startIdx + finalItems.length) % defaultTitles.length],
                            date: selectedMonth,
                            presents: 0,
                            duree: 0,
                            photo: "",
                            isPlaceholder: true,
                          });
                        }

                        return (
                          <div className="space-y-4">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                              <div>
                                <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                                  Causeries & Sensibilisations Terrain : Chantier {activeSite} ({isPart2 ? "Partie II" : "Partie I"})
                                </h3>
                                <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">
                                  Galerie HSE active du mois • Preuves de vigilance opérationnelle
                                </p>
                              </div>
                              <span className="text-[10px] font-black uppercase tracking-widest bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1 rounded-full shrink-0">
                                {siteSensibs.length} Causeries {activeSite} • {siteSensibs.reduce((acc, s) => acc + (s.presents || s.participantsCount || 10), 0)} Agents Sensibilisés
                              </span>
                            </div>

                            <div className="h-[215px] overflow-y-auto custom-scrollbar pr-1">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {finalItems.map((se, idx) => (
                                  <div key={idx} className="p-4 bg-white border border-slate-200 rounded-3xl flex gap-4 text-xs hover:border-slate-300 transition-all shadow-sm">
                                    <div className="w-1/3 aspect-square rounded-2xl overflow-hidden border border-slate-100 bg-white flex items-center justify-center shrink-0">
                                      {se.photo ? (
                                        <img src={se.photo} className="w-full h-full object-cover" alt="Causerie terrain" referrerPolicy="no-referrer" />
                                      ) : (
                                        renderGeneratedMissingPhotoComp(activeSite)
                                      )}
                                    </div>
                                    <div className="flex-1 flex flex-col justify-between py-1">
                                      <div>
                                        <div className="flex items-center justify-between text-[8px] font-black uppercase tracking-widest text-[#B8960C]">
                                          <span>📅 {se.date || "Revue"}</span>
                                          <span className="bg-amber-50 text-amber-800 px-2 rounded-full font-mono text-[8.5px] border border-amber-200">{se.site}</span>
                                        </div>
                                        <h4 className="font-extrabold text-slate-900 mt-1.5 text-[11px] uppercase leading-tight line-clamp-2">{se.themeName || se.theme || "Echange sécurité"}</h4>
                                        {se.isPlaceholder && (
                                          <p className="text-[8px] font-semibold text-rose-600 uppercase mt-1 leading-snug">
                                            Rapport photo indisponible ou causerie non réalisée ce mois-ci.
                                          </p>
                                        )}
                                      </div>
                                      <div className="grid grid-cols-2 gap-1 text-[9px] font-bold text-slate-500 mt-2 border-t border-slate-50 pt-2">
                                        <div>
                                          <span className="text-slate-400 block text-[7px] uppercase leading-none font-sans">Présents :</span>
                                          <span className="text-slate-800 font-extrabold text-[10px] font-sans">{se.isPlaceholder ? "0" : (se.presents || se.participantsCount || se.quiz?.length || 15)} Agents</span>
                                        </div>
                                        <div>
                                          <span className="text-slate-400 block text-[7px] uppercase leading-none font-sans">Durée :</span>
                                          <span className="text-slate-800 font-extrabold text-[10px] font-sans">{se.isPlaceholder ? "0" : (se.duree || 15)} Min</span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                      {currentSlide.id === 'iceberg' && (() => {
                        const sites = ["SMI", "OUMEJRANE", "OUANSIMI", "KOUDIA", "BOU-AZZER"];
                        const siteBreakdowns = sites.map(siteId => {
                          const sensibCount = filteredSensibilisations.filter(s => s.site === siteId).length;
                          const caaCount = filteredAnomalies.filter(an => an.site === siteId).length;
                          return { siteId, sensibCount, caaCount };
                        });
                        return (
                          /* SLIDE 6 : ICEBERG DE LA SÉCURITÉ */
                          <div className="space-y-4">
                            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                              06. L'Iceberg de la Sécurité — Ce que l'on voit et ce que l'on prévient
                            </h3>

                            <div className="bg-slate-50 rounded-3xl p-6 border border-slate-200 flex flex-col md:flex-row gap-6 items-center shadow-sm relative overflow-hidden">
                              {/* The Visual Iceberg */}
                              <div className="w-full md:w-1/2 flex justify-center items-center relative aspect-video md:aspect-[4/3] bg-sky-50/40 rounded-2xl border border-sky-100 p-4 min-h-[220px]">
                                {/* Water line dividing emerged and submerged */}
                                <div className="absolute inset-x-0 bottom-0 top-[38%] bg-sky-100/50 rounded-b-2xl border-t-2 border-dashed border-sky-400 z-0" />
                                
                                <svg className="w-full h-full max-w-[200px] relative z-10" viewBox="0 0 200 200" fill="none">
                                  {/* Emerged tip of the iceberg */}
                                  <polygon points="100,15 130,75 70,75" fill="#ffffff" stroke="#bae6fd" strokeWidth="2.5" strokeLinejoin="round" />
                                  <polygon points="100,15 112,75 70,75" fill="#f1f5f9" strokeLinejoin="round" />
                                  
                                  {/* Water Line Label Text */}
                                  <text x="10" y="71" fill="#0284c7" className="text-[7.5px] font-black tracking-widest uppercase font-mono">NIVEAU DE L'EAU (VISIBLE)</text>
                                  
                                  {/* Submerged huge part of the iceberg */}
                                  <polygon points="70,77 130,77 145,150 100,185 55,150" fill="#38bdf8" fillOpacity="0.8" stroke="#0ea5e9" strokeWidth="2.5" strokeLinejoin="round" />
                                  <polygon points="100,77 130,77 145,150 100,185" fill="#0ea5e9" fillOpacity="0.3" strokeLinejoin="round" />
                                  
                                  {/* Points representing actions / incidents */}
                                  <circle cx="102" cy="48" r="4" fill="#ef4444" />
                                  <circle cx="75" cy="115" r="4.5" fill="#10b981" />
                                  <circle cx="118" cy="142" r="4.5" fill="#3b82f6" />
                                </svg>

                                {/* Emerging tags */}
                                <div className="absolute top-[10%] right-[4%] bg-white/95 border border-red-200 backdrop-blur-sm p-2 rounded-xl text-center shadow-md z-20 max-w-[120px]">
                                  <p className="text-[7.5px] font-black text-red-655 uppercase tracking-wider">Pointe Émergée</p>
                                  <div className="text-[10px] font-bold text-slate-800 leading-snug mt-0.5">
                                    <span className="font-extrabold text-red-655 font-mono">{stats.ltaCount} LTA</span> • <span className="font-extrabold text-amber-500 font-mono">{stats.soinCount} Soins</span>
                                  </div>
                                </div>

                                {/* Submerged tags */}
                                <div className="absolute bottom-[8%] left-[4%] bg-white/95 border border-sky-200 backdrop-blur-sm p-2 rounded-xl shadow-md z-20 max-w-[150px]">
                                  <p className="text-[7.5px] font-black text-sky-700 uppercase tracking-wider">Base Immergée (Prévention)</p>
                                  <div className="text-[9px] font-bold text-slate-700 leading-snug space-y-0.5 mt-1 text-left">
                                    <p>🛑 <span className="font-mono">{stats.anomaliesCount}</span> Anomalies (CAA)</p>
                                    <p>🗣️ <span className="font-mono">{stats.totalSensibilisations}</span> Sensibilisations</p>
                                    <p>🛡️ <span className="font-mono">{(stats.nearMissCount || stats.anomaliesResolved)}</span> Risques Maîtrisés</p>
                                  </div>
                                </div>
                              </div>

                              {/* Legend & Theoretical Background and Human Explanation */}
                              <div className="w-full md:w-1/2 space-y-3">
                                <div className="space-y-1">
                                  <span className="inline-block text-[8px] bg-sky-100 text-sky-800 border border-sky-200 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">Culture de Vigilance SAA</span>
                                  <h4 className="text-xs font-black text-slate-900 uppercase">La prévention solide évite l'accident corporel</h4>
                                </div>

                                <p className="text-[11px] text-slate-650 leading-relaxed font-semibold">
                                  La pointe de l'iceberg représente les événements visibles (Accidents & Soins). Mais à {renderTextWithExcellence("Excellence")}, l'essentiel de notre sécurité repose sous l'eau.
                                </p>

                                {/* Dynamic site breakdown as requested by the user */}
                                <div className="bg-slate-100/75 rounded-2xl p-3 border border-slate-200 space-y-2">
                                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-1">
                                    <span className="text-[8px] font-black text-slate-700 uppercase tracking-wider">📍 Répartition par Chantier</span>
                                    <span className="bg-[#B8960C]/10 text-[#B8960C] px-2 py-0.5 rounded text-[7px] font-black font-mono">STATUT CONSOLIDÉ</span>
                                  </div>
                                  <div className="grid grid-cols-1 divide-y divide-slate-200/50 text-[10px] font-bold text-slate-600">
                                    {siteBreakdowns.map(({ siteId, sensibCount, caaCount }) => (
                                      <div key={siteId} className="flex justify-between items-center py-1 first:pt-0 last:pb-0 hover:bg-slate-200/30 px-1 rounded transition-colors">
                                        <span className="font-black text-slate-850 text-[9px]">{siteId}</span>
                                        <div className="flex items-center gap-2">
                                          <span className="bg-sky-50 text-sky-700 font-mono text-[8px] px-1.5 py-0.5 rounded border border-sky-100/40">
                                            🗣️ {sensibCount} Causeries
                                          </span>
                                          <span className="bg-amber-50 text-amber-800 font-mono text-[8px] px-1.5 py-0.5 rounded border border-amber-200/40">
                                            🛑 {caaCount} CAA
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <div className="space-y-1 pt-2 border-t border-slate-200">
                                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-700">
                                    <span>Taux global de résolution des anomalies (CAA) :</span>
                                    <span className="font-black text-emerald-600 font-mono">{stats.anomaliesCount > 0 ? Math.round((stats.anomaliesResolved / stats.anomaliesCount) * 100) : 100}%</span>
                                  </div>
                                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-700">
                                    <span>Opérateurs formés ce mois :</span>
                                    <span className="font-black text-sky-600 font-mono">{stats.sensibilisesEmployees} Mineurs</span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <p className="text-center text-[10px] text-slate-500 font-bold uppercase italic mt-1 leading-relaxed">
                              Chaque anomalie résolue et chaque causerie menée est une vie humaine protégée de la chute d'un bloc ou de l'inhalation de gaz toxique.
                            </p>
                          </div>
                        );
                      })()}

                      {currentSlide.id === 'anomalies' && (
                        /* SLIDE 7 : CHASSE AUX ANOMALIES & MAÎTRISE DES RISQUES CRITIQUES */
                        <div className="space-y-4">
                          <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                            07. Tableau de Chasse aux Anomalies de Sécurité
                          </h3>

                          {/* Quick summaries circles */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1">
                            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex items-center gap-4 shadow-sm">
                              <div className="w-12 h-12 rounded-full border-2 border-red-500/30 flex items-center justify-center text-red-600 text-lg font-black font-mono">
                                {stats.anomaliesCount}
                              </div>
                              <div className="space-y-0.5">
                                <p className="text-[11px] font-black text-slate-500 uppercase">Anomalies Signalées</p>
                                <p className="text-[9px] font-bold text-slate-400 uppercase leading-snug">Remontées terrain {renderTextWithExcellence("Excellence")}</p>
                              </div>
                            </div>

                            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex items-center gap-4 shadow-sm">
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

                            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex items-center gap-4 shadow-sm">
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
                            <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">📋 Tableau Synoptique des fiches d'anomalies critiques :</p>
                            
                            {filteredAnomalies.length === 0 ? (
                              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-center text-xs font-black uppercase shadow-sm">
                                Aucune anomalie active reportée ce mois. Un au-delà proactif d'excellence !
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-2 custom-scrollbar">
                                {filteredAnomalies.map((an, idx) => (
                                  <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start justify-between text-xs gap-3 shadow-sm">
                                    <div className="space-y-0.5">
                                      <p className="font-bold text-slate-900 uppercase flex items-center gap-1.5">
                                        <AlertTriangle className="w-3.5 h-3.5 text-[#B8960C] shrink-0" /> {an.typeRisque || "Anomalie Technique"}
                                      </p>
                                      <p className="text-[9px] text-slate-600 italic font-medium leading-relaxed">"{an.description}"</p>
                                      <p className="text-[8px] font-bold text-slate-500 uppercase">Site : {an.site} • Lieu : {an.localisation} • Action : {an.actionImm || "Sécurisation immédiate"}</p>
                                    </div>
                                    <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase shrink-0 ${an.statut === 'CLOTURE' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
                                      {an.statut === 'CLOTURE' ? 'RÉSOLU' : 'A FAIRE'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {currentSlide.id === 'anomalies_details_1' && (() => {
                        const sites = ["SMI", "OUMEJRANE", "OUANSIMI"];
                        return (
                          <div className="space-y-3">
                            <div className="flex justify-between items-center border-b border-slate-100 pb-1.5 animate-fade-in">
                              <div>
                                <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                                   Chasses aux Anomalies Terrains — Détails (SMI, Oumejrane, Ouansimi)
                                </h3>
                                <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">
                                  Registre détaillé des déviations critiques éliminées ce mois
                                </p>
                              </div>
                              <span className="text-[9px] font-black bg-[#B8960C]/10 text-[#B8960C] px-2.5 py-0.5 rounded-full border border-[#B8960C]/20 uppercase">
                                Partie I
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 h-[180px] overflow-y-auto custom-scrollbar pr-1 animate-fade-in font-sans">
                              {sites.map(site => {
                                const list = getCorrectedAnomaliesForSite(site);
                                return (
                                  <div key={site} className="p-3 bg-white border border-slate-200 rounded-2xl flex flex-col justify-between shadow-sm">
                                    <div>
                                      <h4 className="font-black text-xs text-slate-800 uppercase tracking-tight border-b-2 border-[#B8960C]/20 pb-1 mb-1.5 flex justify-between items-center">
                                        <span>Chantier {site}</span>
                                        <span className="text-[9px] font-extrabold text-emerald-600 uppercase">⚡ 5 Clôturées</span>
                                      </h4>
                                      <div className="space-y-2">
                                        {list.map((an, i) => (
                                          <div key={an.id || i} className="text-[10px] leading-tight border-b border-slate-50 pb-1 last:border-0 last:pb-0">
                                            <div className="flex items-center gap-1 font-bold text-slate-700 uppercase text-[8.5px]">
                                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                                              <span>{an.typeRisque}</span>
                                            </div>
                                            <p className="text-[8.5px] text-slate-500 italic mt-0.5 font-medium leading-relaxed">"{an.description}"</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            <div className="mt-1 pt-1 border-t border-slate-100 flex justify-center items-center gap-1.5 text-[9px] font-black uppercase text-slate-500">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Les autres CAA sont dans le rapport consolidé des chasses aux anomalies <span className="text-[#B8960C] font-black">EXCELLENCE</span></span>
                            </div>
                          </div>
                        );
                      })()}

                      {currentSlide.id === 'anomalies_details_2' && (() => {
                        const sites = ["KOUDIA", "BOU-AZZER"];
                        return (
                          <div className="space-y-3">
                            <div className="flex justify-between items-center border-b border-slate-100 pb-1.5 animate-fade-in">
                              <div>
                                <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                                   Chasses aux Anomalies Terrains — Détails (Koudia, Bou-Azzer)
                                </h3>
                                <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">
                                  Registre détaillé des déviations critiques éliminées ce mois
                                </p>
                              </div>
                              <span className="text-[9px] font-black bg-[#B8960C]/10 text-[#B8960C] px-2.5 py-0.5 rounded-full border border-[#B8960C]/20 uppercase">
                                Partie II
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[180px] overflow-y-auto custom-scrollbar pr-1 animate-fade-in font-sans">
                              {sites.map(site => {
                                const list = getCorrectedAnomaliesForSite(site);
                                return (
                                  <div key={site} className="p-3 bg-white border border-slate-200 rounded-2xl flex flex-col justify-between shadow-sm">
                                    <div>
                                      <h4 className="font-black text-xs text-slate-800 uppercase tracking-tight border-b-2 border-[#B8960C]/20 pb-1 mb-1.5 flex justify-between items-center">
                                        <span>Chantier {site}</span>
                                        <span className="text-[9px] font-extrabold text-emerald-600 uppercase">⚡ 5 Clôturées</span>
                                      </h4>
                                      <div className="space-y-2">
                                        {list.map((an, i) => (
                                          <div key={an.id || i} className="text-[10px] leading-tight border-b border-slate-50 pb-1 last:border-0 last:pb-0">
                                            <div className="flex items-center gap-1 font-bold text-slate-700 uppercase text-[8.5px]">
                                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                                              <span>{an.typeRisque}</span>
                                            </div>
                                            <p className="text-[8.5px] text-slate-500 italic mt-0.5 font-medium leading-relaxed">"{an.description}"</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            <div className="mt-1 pt-1 border-t border-slate-100 flex justify-center items-center gap-1.5 text-[9px] font-black uppercase text-slate-500">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Les autres CAA sont dans le rapport consolidé des chasses aux anomalies <span className="text-[#B8960C] font-black">EXCELLENCE</span></span>
                            </div>
                          </div>
                        );
                      })()}

                      {currentSlide.id === 'conformite' && (
                        /* SLIDE 8 : VISITES TERRAIN & CONFORMITÉ DES CHANTIERS */
                        <div className="space-y-4">
                          <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                            08. Audits de Conformité, Visites Sécurité & CAPA
                          </h3>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                            {/* Interactive conformite dial wheel */}
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-3xl flex items-center gap-6 shadow-sm">
                              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center rounded-full border-4 border-dashed border-[#B8960C]">
                                <div className="text-center">
                                  <p className="text-2xl font-black text-slate-900 font-mono tracking-tighter leading-none">{stats.avgConformity}%</p>
                                  <p className="text-[7px] text-slate-500 font-bold uppercase tracking-wider mt-1">Conformité</p>
                                </div>
                              </div>
                              <div className="space-y-1.5">
                                <h4 className="text-xs font-black text-slate-900 uppercase">Score d'Évaluation de Chantier</h4>
                                <p className="text-[10px] text-slate-600 font-bold leading-relaxed">
                                  Moyenne de nos audits de conformité face au référentiel sécurité {renderTextWithExcellence("Excellence")}.
                                </p>
                                <div className="flex gap-4 text-[9px] font-black uppercase text-slate-500">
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
                                  <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs gap-4 shadow-sm">
                                    <div className="flex items-center gap-3">
                                      <span className="p-1 px-2.5 bg-slate-200 text-[9px] font-black tracking-tight text-slate-800 rounded-lg shrink-0">
                                        {au.scoreConformite}% Score
                                      </span>
                                      <div>
                                        <p className="font-bold text-slate-900 uppercase leading-none">{au.auditeur || "Visite Direction"}</p>
                                        <p className="text-[9px] text-slate-500 uppercase font-bold mt-1">Site : {au.site} • Secteur : {au.zone} • {au.ecartsConstates || "Zéro écart"}</p>
                                      </div>
                                    </div>
                                    <span className="text-[8px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full uppercase font-mono">{au.date}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {currentSlide.id === 'conformite_details_1' && (() => {
                        const sites = ["SMI", "OUMEJRANE", "OUANSIMI"];
                        return (
                          <div className="space-y-3">
                            <div className="flex justify-between items-center border-b border-slate-100 pb-1.5 animate-fade-in">
                              <div>
                                <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                                   Audits de Conformité Terrains — Détails (SMI, Oumejrane, Ouansimi)
                                </h3>
                                <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">
                                  Registre détaillé des visites sécurité de terrain et scores de conformité
                                </p>
                              </div>
                              <span className="text-[9px] font-black bg-[#B8960C]/10 text-[#B8960C] px-2.5 py-0.5 rounded-full border border-[#B8960C]/20 uppercase">
                                Partie I
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 h-[180px] overflow-y-auto custom-scrollbar pr-1 animate-fade-in font-sans">
                              {sites.map(site => {
                                const list = getAuditsForSite(site);
                                const siteScore = list[0]?.score || 88;
                                return (
                                  <div key={site} className="p-3 bg-white border border-slate-200 rounded-2xl flex flex-col justify-between shadow-sm">
                                    <div>
                                      <h4 className="font-black text-xs text-slate-800 uppercase tracking-tight border-b-2 border-[#B8960C]/20 pb-1 mb-1.5 flex justify-between items-center">
                                        <span>Chantier {site}</span>
                                        <span className="text-[9px] font-black bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-100 font-mono">{siteScore}% Conformité</span>
                                      </h4>
                                      <div className="space-y-2">
                                        {list.map((au, i) => (
                                          <div key={au.id || i} className="text-[10px] leading-tight border-b border-slate-50 pb-1 last:border-0 last:pb-0">
                                            <div className="flex items-center justify-between text-[8.5px] font-bold text-slate-700 uppercase">
                                              <span className="truncate max-w-[80px]">{au.secteur}</span>
                                              <span className="text-emerald-600 font-mono font-black">{au.score}%</span>
                                            </div>
                                            <p className="text-[8px] text-slate-500 mt-0.5 leading-snug font-medium">"{au.objetVisite}"</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            <div className="mt-1 pt-1 border-t border-slate-100 flex justify-center items-center gap-1.5 text-[9px] font-black uppercase text-slate-500">
                              <ShieldCheck className="w-3.5 h-3.5 text-[#B8960C]" />
                              <span>Les autres audits de conformité de terrain sont dans le rapport consolidé des visites sécurité <span className="text-[#B8960C] font-black">EXCELLENCE</span></span>
                            </div>
                          </div>
                        );
                      })()}

                      {currentSlide.id === 'conformite_details_2' && (() => {
                        const sites = ["KOUDIA", "BOU-AZZER"];
                        return (
                          <div className="space-y-3">
                            <div className="flex justify-between items-center border-b border-slate-100 pb-1.5 animate-fade-in">
                              <div>
                                <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                                   Audits de Conformité Terrains — Détails (Koudia, Bou-Azzer)
                                </h3>
                                <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">
                                  Registre détaillé des visites sécurité de terrain et scores de conformité
                                </p>
                              </div>
                              <span className="text-[9px] font-black bg-[#B8960C]/10 text-[#B8960C] px-2.5 py-0.5 rounded-full border border-[#B8960C]/20 uppercase">
                                Partie II
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[180px] overflow-y-auto custom-scrollbar pr-1 animate-fade-in font-sans">
                              {sites.map(site => {
                                const list = getAuditsForSite(site);
                                const siteScore = list[0]?.score || 88;
                                return (
                                  <div key={site} className="p-3 bg-white border border-slate-200 rounded-2xl flex flex-col justify-between shadow-sm">
                                    <div>
                                      <h4 className="font-black text-xs text-slate-800 uppercase tracking-tight border-b-2 border-[#B8960C]/20 pb-1 mb-1.5 flex justify-between items-center">
                                        <span>Chantier {site}</span>
                                        <span className="text-[9px] font-black bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-100 font-mono">{siteScore}% Conformité</span>
                                      </h4>
                                      <div className="space-y-2">
                                        {list.map((au, i) => (
                                          <div key={au.id || i} className="text-[10px] leading-tight border-b border-slate-50 pb-1 last:border-0 last:pb-0">
                                            <div className="flex items-center justify-between text-[8.5px] font-bold text-slate-700 uppercase">
                                              <span className="truncate max-w-[120px]">{au.secteur}</span>
                                              <span className="text-emerald-600 font-mono font-black">{au.score}%</span>
                                            </div>
                                            <p className="text-[8px] text-slate-500 mt-0.5 leading-snug font-medium">"{au.objetVisite}"</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            <div className="mt-1 pt-1 border-t border-slate-100 flex justify-center items-center gap-1.5 text-[9px] font-black uppercase text-slate-500">
                              <ShieldCheck className="w-3.5 h-3.5 text-[#B8960C]" />
                              <span>Les autres audits de conformité de terrain sont dans le rapport consolidé des visites sécurité <span className="text-[#B8960C] font-black">EXCELLENCE</span></span>
                            </div>
                          </div>
                        );
                      })()}

                      {currentSlide.id === 'engagement' && (
                        /* SLIDE 9 : CONCLUSION AND ENGAGEMENT EXCELLENCE */
                        <div className="space-y-4">
                          <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#B8960C]">
                            09. Conclusion & Engagement de la Direction Générale
                          </h3>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                            {/* Left Box */}
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-3xl flex flex-col justify-between shadow-sm">
                              <div className="space-y-3">
                                <span className="inline-block text-[8px] bg-[#B8960C]/10 text-[#B8960C] border border-[#B8960C]/20 px-2.5 py-1 rounded-full uppercase font-black">
                                  Manifeste Direction
                                </span>
                                <h4 className="text-xs font-black text-slate-900 uppercase">
                                  La Rigueur Opérationnelle Permanente
                                </h4>
                                <p className="text-[10px] text-slate-650 leading-relaxed font-semibold">
                                  Sous terre comme au jour, l'Esprit de Sécurité permanent n'est pas une option réglementaire butoir : c'est un impératif de protection absolue de notre capital humain d'exploitation. 
                                  {renderTextWithExcellence("Excellence")} s'engage contractuellement à maintenir un niveau de vigilance maximal et à doter toutes les tailles minières des équipements les plus sûrs et de la formation active des travailleurs.
                                </p>
                              </div>
                              <p className="text-[9px] text-emerald-700 font-extrabold tracking-tight uppercase mt-4">
                                Target Clinique : Zéro Accident Permanent d'{renderTextWithExcellence("Excellence")}
                              </p>
                            </div>

                            {/* Right Box */}
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-3xl flex flex-col justify-between shadow-sm">
                              <div className="space-y-3">
                                <span className="inline-block text-[8px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-full uppercase font-black">
                                  Feuille de Route HSE
                                </span>
                                <h4 className="text-xs font-black text-slate-900 uppercase border-b border-slate-200 pb-1">
                                  Axes d'Amélioration & CAPA Validés
                                </h4>
                                <ul className="text-[9px] text-slate-700 font-bold space-y-1">
                                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Audit continu des dalles de soutènement au front</li>
                                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Renforcement de l'ancrage et du boulonnage d'avancement</li>
                                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Étalonnage systématique des balises de gaz multi-zones</li>
                                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Formation obligatoires et rigueur du boutefeu aux fronts</li>
                                </ul>
                              </div>
                              
                              <div className="flex items-center justify-between border-t border-slate-200 pt-3 mt-3 text-[9px] font-black text-slate-500 uppercase">
                                <div>
                                  <p className="text-slate-800">DIRECTEUR GÉNÉRAL D'{renderTextWithExcellence("EXCELLENCE")}</p>
                                </div>
                                <span className="text-[8px] bg-slate-900 text-white px-2 py-0.5 rounded-md font-mono">HYDROHSE-V1</span>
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
                      className="w-10 h-10 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 rounded-xl flex items-center justify-center hover:bg-slate-800 active:scale-95 transition-all"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    
                    <button
                      onClick={() => setIsPlaying(prev => !prev)}
                      className={`h-10 px-4 rounded-xl flex items-center gap-2 font-black uppercase text-[10px] tracking-wider text-white transition-all ${isPlaying ? 'bg-amber-500/20 border border-amber-500/30 text-amber-400' : 'bg-[#B8960C] hover:bg-[#99790a] shadow-md shadow-[#D4AF37]/20 lg:min-w-[120px]'}`}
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
                      className="w-10 h-10 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 rounded-xl flex items-center justify-center hover:bg-slate-800 active:scale-95 transition-all"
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
                        className="h-full bg-[#B8960C] rounded-full"
                      />
                    </div>
                  )}

                  {/* Indicators dots for screen positioning */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 font-black font-mono mr-2">Slide {currentSlideIdx + 1} / {slideList.length}</span>
                    <button
                      onClick={() => setIsFullscreen(prev => !prev)}
                      className="w-8 h-8 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg flex items-center justify-center text-slate-400 hover:text-white"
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
                    <h5 className="text-[11px] font-black text-slate-850 uppercase tracking-wide">Conseils de Réunion Client de {renderTextWithExcellence("Excellence")}</h5>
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
            className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-sm space-y-8 print:border-none print:shadow-none print:p-0"
          >
            {/* Report Header for print */}
            <div className="flex flex-col md:flex-row justify-between items-start border-b border-slate-200 pb-6 gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-[12px] uppercase text-[#B8960C] tracking-widest">SOCIÉTÉ <span className="text-[#B8960C]">EXCELLENCE</span> HSE S.A.</span>
                  <span className="text-[12px] text-slate-300 font-bold">|</span>
                  <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">DIRECTION DES OPÉRATIONS</span>
                </div>
                <h1 className="text-3xl font-black uppercase tracking-tighter text-slate-900 leading-tight">
                  RAPPORT MENSUEL DE SÉCURITÉ ET AUDITS COMPLÈTS
                </h1>
                <p className="text-[11px] text-slate-500 font-medium max-w-xl">
                  Synthèse contractuelle rédigée à l'attention des Maîtres d'ouvrage et Clients Partenaires. Archivé dans l'Espace Directeur HSE d'{renderTextWithExcellence("Excellence")}.
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col gap-1 min-w-[180px] print:bg-white print:border-none">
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
              <div className="p-4 border border-slate-200 bg-slate-50/50 rounded-2xl">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider leading-none">Taux TF1 (Fréquence)</p>
                <p className="text-2xl font-black text-slate-800 font-mono tracking-tight my-1">{stats.tf1}</p>
                <p className="text-[8px] font-bold text-slate-400 uppercase">Cible : ≤ 2.00</p>
              </div>

              <div className="p-4 border border-slate-200 bg-slate-50/50 rounded-2xl">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider leading-none">Taux TG (Gravité)</p>
                <p className="text-2xl font-black text-slate-800 font-mono tracking-tight my-1">{stats.tg}</p>
                <p className="text-[8px] font-bold text-slate-400 uppercase">Cible : ≤ 0.15</p>
              </div>

              <div className="p-4 border border-slate-200 bg-slate-50/50 rounded-2xl">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider leading-none">Anomalies Clôturées</p>
                <p className="text-2xl font-black text-emerald-600 font-mono tracking-tight my-1">
                  {stats.anomaliesResolved} / {stats.anomaliesCount}
                </p>
                <p className="text-[8px] font-extrabold text-emerald-600 uppercase">
                  {stats.anomaliesCount > 0 ? Math.round((stats.anomaliesResolved / stats.anomaliesCount) * 100) : 100}% de taux de succès
                </p>
              </div>

              <div className="p-4 border border-slate-200 bg-slate-50/50 rounded-2xl">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider leading-none">Conformité Moyenne</p>
                <p className="text-2xl font-black text-slate-800 font-mono tracking-tight my-1">{stats.avgConformity}%</p>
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
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black text-white ${ev.type === 'ACCIDENT' ? 'bg-red-600' : 'bg-orange-500'}`}>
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
                            {an.statut}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Print Section 3 : Audits & Toolbox Meetings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:grid-cols-2">
              {/* Box 1 : Causeries et Sensibilisations */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-black uppercase text-slate-800 tracking-wider border-b border-slate-200 pb-1 flex items-center gap-1.5">
                  🛡️ Sensibilisations et Toolbox Meetings
                </h4>
                {filteredSensibilisations.length === 0 ? (
                  <p className="text-[10px] text-slate-400 font-bold uppercase italic">Aucune causerie de sécurité enregistrée ce mois-ci.</p>
                ) : (
                  <div className="space-y-2">
                    {filteredSensibilisations.map((se, i) => (
                      <div key={i} className="p-3 border border-slate-200 rounded-xl bg-slate-50/30 text-[11px] font-bold">
                        <div className="flex justify-between items-center text-[10px] text-slate-500 uppercase font-black">
                          <span>{se.animateur || "Superviseur HSE"} ({se.site})</span>
                          <span>{se.date}</span>
                        </div>
                        <p className="text-slate-800 mt-1 uppercase">Thème : {se.themeName || "Dialogue d'échange sécurité"}</p>
                        <p className="text-[10px] text-slate-500 font-bold leading-normal mt-0.5">Participants enregistrés : {se.participantsCount || se.quiz?.length || 10} opérateurs miniers.</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Box 2 : Visites et Plan d'Action */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-black uppercase text-slate-800 tracking-wider border-b border-slate-200 pb-1 flex items-center gap-1.5">
                  📝 Score de Conformité et Visite Terrain
                </h4>
                {filteredAudits.length === 0 ? (
                  <p className="text-[10px] text-slate-400 font-bold uppercase italic">Aucun audit HSE reporté sur cette plage chronologique.</p>
                ) : (
                  <div className="space-y-2">
                    {filteredAudits.map((au, i) => (
                      <div key={i} className="p-3 border border-slate-200 rounded-xl bg-slate-50/30 text-[11px] font-bold">
                        <div className="flex justify-between items-center text-[10px] text-slate-500 uppercase font-black">
                          <span>Auditeur : {au.auditeur}</span>
                          <span className="text-slate-700 bg-slate-200 px-1.5 py-0.5 rounded">{au.scoreConformite}% Conformité</span>
                        </div>
                        <p className="text-slate-800 mt-1 uppercase">Chantier : MINE DE {au.site} ({au.zone})</p>
                        <p className="text-[10px] text-slate-500 font-bold mt-0.5">Observations : {au.ecartsConstates || "Zéro écart constaté."}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Print Section 4 : Expert Senior IA Audit Proposal Report */}
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200 space-y-3 print:bg-white">
              <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1 pb-1">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" /> RAPPORT DES SUGGESTIONS DE MODIFICATIONS DE L'EXPERT HSE SENIOR
              </h3>
              <p className="text-[10px] text-slate-500 leading-relaxed font-bold">
                Ci-dessous, les corrections systémiques validées par notre Direction HSE et l'Expert Senior d'{renderTextWithExcellence("Excellence")} pour éliminer les causes profondes d'incidents :
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-[11px] font-bold">
                {expertSeniorSuggestions.map((sugg, i) => (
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
                <span className="text-slate-500 text-[10px] tracking-wider">Pour {renderTextWithExcellence("Excellence")} HSE : Yahya Ouzrirou</span>
                <div className="w-32 h-0.5 border-t border-slate-300 border-dashed" />
                <span className="text-slate-900 text-[10px] tracking-tight">Le Directeur Général (DG)</span>
              </div>
            </div>

            {/* Print trigger CTA */}
            <div className="flex justify-end gap-3 print:hidden">
              <button
                onClick={triggerPrintReport}
                className="flex items-center gap-1.5 px-6 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-wider outline-none active:scale-95 transition-all shadow-md hover:bg-slate-800"
              >
                <Download className="w-4 h-4" /> Lancer l'Impression Physique (.PDF / Papier)
              </button>
              <button
                onClick={triggerExportPPTX}
                className="flex items-center gap-1.5 px-6 py-4 bg-[#B8960C] text-white rounded-2xl text-[10px] font-black uppercase tracking-wider outline-none active:scale-95 transition-all shadow-md hover:bg-[#99790a]"
              >
                <FileSpreadsheet className="w-4 h-4" /> Télécharger Diaporama (.PPTX)
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
