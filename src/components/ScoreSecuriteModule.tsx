import React, { useState, useEffect } from "react";
import { Users, Award, History, Scale, Trophy } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Site, Travailleur, Audit } from "../types";
import { db } from "../lib/db";
import { AUDIT_POINTAGE_POINTS } from "../lib/auditUtils";
import bannerExcellence from "../assets/images/Banner excellence.jpg";
import { seesAllSites, lockedSiteOf } from "../lib/permissions";

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

// Dates locales (jamais UTC)
const localDateStr = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fmtDate = (s?: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || "");
  return m ? `${m[3]}/${m[2]}/${m[1]}` : (s || "N/D");
};
const fmtPts = (n: number): string => (n > 0 ? `+${n}` : `${n}`) + (Math.abs(n) > 1 ? " Points" : " Point");
const ptsClasses = (n: number): string =>
  n > 0 ? "bg-emerald-50 text-emerald-700 border-emerald-100"
  : n < 0 ? "bg-rose-50 text-rose-700 border-rose-100"
  : "bg-gray-50 text-slate-500 border-slate-150";
export function ScoreSecuriteModule() {
  const currentUser = db.getCurrentUser();
  const cu: any = currentUser || {};
  const isUserAdmin = seesAllSites(cu);
  const canPickSite = isUserAdmin;
  const lockedSite = lockedSiteOf(cu);
  // Compte limité à un chantier mais sans chantier valide : aucune donnée (pas de chantier inventé)
  const noScope = !isUserAdmin && !lockedSite;
  const defaultSite: Site | "TOUS" = canPickSite ? "TOUS" : (lockedSite || "TOUS");
  const [filterSite, setFilterSite] = useState<Site | "TOUS">(defaultSite);
  const [activeSubTab, setActiveSubTab] = useState<"leaderboard" | "chefs" | "feed">("leaderboard");
  const [workers, setWorkers] = useState<Travailleur[]>(() => db.getTravailleurs() || []);
  const [audits, setAudits] = useState<Audit[]>(() => db.getAudits() || []);
  // Affichage progressif : évite de dessiner des centaines de lignes d'un coup
  const [lbLimit, setLbLimit] = useState(50);
  const [feedLimit, setFeedLimit] = useState(50);
  const [exportState, setExportState] = useState<"idle" | "ok" | "error">("idle");

  useEffect(() => {
    const refresh = () => {
      setWorkers(db.getTravailleurs() || []);
      setAudits(db.getAudits() || []);
    };
    const off = db.onChange(refresh);
    return () => { if (typeof off === "function") off(); };
  }, []);

  const monthKey = localDateStr().slice(0, 7);

  // Seuls les travailleurs actifs du site filtré entrent dans les classements
  const siteWorkers = noScope ? [] : workers.filter(w => w.actif !== false && (filterSite === "TOUS" || w.site === filterSite));

  const byPointsThenName = (a: Travailleur, b: Travailleur) =>
    (b.points || 0) - (a.points || 0) ||
    `${a.nom} ${a.prenom}`.localeCompare(`${b.nom} ${b.prenom}`, "fr");
  const leaderboard = [...siteWorkers].sort(byPointsThenName);
  // Rang avec ex æquo : mêmes points = même rang
  const rankOf = (idx: number, list: Travailleur[]) => {
    let r = idx;
    while (r > 0 && (list[r - 1].points || 0) === (list[idx].points || 0)) r--;
    return r + 1;
  };

  // Meilleur score du mois : somme des pointages datés du mois en cours (points > 0 uniquement)
  const monthPoints = (w: Travailleur) =>
    (w.pointsExplanations || [])
      .filter(e => (e.date || "").startsWith(monthKey))
      .reduce((sum, e) => sum + (Number(e.point) || 0), 0);
  const champion = [...siteWorkers]
    .map(w => ({ w, pts: monthPoints(w) }))
    .filter(x => x.pts > 0)
    .sort((a, b) => b.pts - a.pts || `${a.w.nom} ${a.w.prenom}`.localeCompare(`${b.w.nom} ${b.w.prenom}`, "fr"))[0];

  // Superviseurs : détection par mot-clé du poste (liste restreinte aux fonctions d'encadrement)
  const isChef = (w: Travailleur) => {
    const p = (w.poste || "").toLowerCase();
    return p.includes("chef") ||
           p.includes("superviseur") ||
           p.includes("porion") ||
           p.includes("foreman") ||
           p.includes("directeur");
  };
  const chefWorkers = siteWorkers.filter(isChef);
  const topChefs = [...chefWorkers].sort(byPointsThenName);

  // Animateur le plus actif : audits du mois en cours, du site filtré, auditeur renseigné
  const auditeurVisitsCount = audits
    .filter(au => (filterSite === "TOUS" || au.site === filterSite) && (au.date || "").startsWith(monthKey))
    .reduce((acc, au) => {
      const aud = (au.auditeur || "").trim();
      if (!aud || aud.toLowerCase() === "inconnu") return acc;
      acc[aud] = (acc[aud] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  const bestAnimator = Object.entries(auditeurVisitsCount)
    .sort((a, b) => (b[1] as number) - (a[1] as number) || a[0].localeCompare(b[0], "fr"))[0];

  // Fil des pointages (site filtré)
  const pointsFeed = siteWorkers.flatMap(w =>
    (w.pointsExplanations || []).map(exp => ({
      ...exp,
      workerName: `${w.prenom} ${w.nom}`,
      workerMatricule: w.matricule,
      workerId: w.id,
      site: w.site,
      secteur: w.secteur,
      poste: w.poste
    }))
  ).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const filteredFeed = pointsFeed;

  // Export : même contenu pour le téléchargement et la copie, limité au site filtré et aux travailleurs actifs
  const buildExportData = () => siteWorkers.map(w => ({
    matricule: w.matricule,
    nom: w.nom,
    prenom: w.prenom,
    poste: w.poste,
    site: w.site,
    secteur: w.secteur || "",
    scoreSecuriteCumule: w.points || 0,
    observations: (w.pointsExplanations || []).map(exp => ({
      date: exp.date,
      rating: exp.rating,
      pointsImpact: exp.point,
      motif: exp.explanation,
      auditeur: exp.auditeur
    }))
  }));

  const handleExportDataJson = () => {
    if (!isUserAdmin) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(buildExportData(), null, 2))}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `excellence_scores_securite_${filterSite}_${localDateStr()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCopyClipboard = async () => {
    if (!isUserAdmin) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(buildExportData(), null, 2));
      setExportState("ok");
    } catch (e) {
      setExportState("error");
    }
    setTimeout(() => setExportState("idle"), 2500);
  };

  if (noScope) {
    return (
      <div className="max-w-xl mx-auto bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center space-y-2" data-testid="score-no-scope">
        <p className="text-sm font-black text-amber-900 uppercase tracking-wider">Aucun chantier affecté</p>
        <p className="text-xs text-amber-800 font-semibold">Votre compte n'est rattaché à aucun chantier valide. Le Superadmin doit vous affecter un chantier dans Paramètres.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16 px-4">
      {/* Banner Header with Excellence Background */}
      <div 
        className="rounded-[2.5rem] p-8 text-slate-900 relative overflow-hidden shadow-md border border-[#D4AF37]/40 space-y-6 transition-all duration-300"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="bg-slate-900/60 text-amber-200 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-[#D4AF37]/50 backdrop-blur-sm">
              CONTRÔLE INTERNE HSE
            </span>
            <span className="bg-white/90 text-slate-900 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-[#D4AF37]/40 backdrop-blur-md shadow-sm">
              ALIGNEMENT PERFORMANCE & SÉCURITÉ
            </span>
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-wider text-white uppercase [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              SUIVI HISTORIQUE & SCORES SÉCURITÉ
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/90 font-bold leading-relaxed mt-2 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Le système de pointage opérationnel d'évaluation d'esprit de sécurité terrain d'
              <strong className="text-[#D4AF37]">Excellence</strong> associe intrinsèquement la <strong>productivité utile</strong> à la 
              <strong> préservation de la vie</strong>. Les pointages saisis lors des audits terrain et les ajustements manuels mettent à jour le score individuel. Les scores peuvent être exportés au format JSON.
            </p>
          </div>
          
          {/* RTL Arabic rule inclusion */}
          <div className="bg-slate-900/60 p-4 rounded-3xl border border-[#D4AF37]/40 backdrop-blur-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-3" dir="rtl">
            <div className="text-right">
              <span className="text-[10px] text-[#D4AF37] font-extrabold uppercase bg-slate-900/80 px-2 py-0.5 rounded ml-2 border border-[#D4AF37]/30">ثقافة السلامة والإنتاج - EXCELLENCE</span>
              <p className="text-xs text-amber-100/90 font-bold mt-1.5 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
                رُوح السَّلامَة في <span className="text-[#D4AF37] font-black">EXCELLENCE</span> (R-ROU7 D S-SEKURITÉ) تضمن عدم فصل الأداء والإنتاجية عن الحفاظ على الأرواح ومقاومة تساقط الأحجار في المناجم.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Official Penalty & Warning system visual layout */}
      <div className="bg-white p-6 rounded-[2rem] border border-slate-150/80 shadow-sm space-y-4">
        <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
          <Scale className="w-4 h-4 text-[#D4AF37]" />
          BARÈME DE POINTAGE TECHNIQUE (HSE & PRODUCTION)
        </h3>
        <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
          Les animateurs de sécurité de l'entreprise de travaux miniers souterrains <span className="text-[#B8960C] font-black">Excellence</span> appliquent rigoureusement le système de notation suivant pour chaque collaborateur ou chef rencontré lors des visites terrain :
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex flex-col justify-between">
            <span className="text-[10px] font-black text-emerald-800 uppercase tracking-wider">EXCELLENT</span>
            <div className="mt-2">
              <span className="text-lg font-black text-emerald-700 block font-mono">{fmtPts(AUDIT_POINTAGE_POINTS['Excellent'])}</span>
              <span className="text-[9px] text-slate-500 font-bold">Comportement exceptionnel</span>
            </div>
          </div>
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col justify-between">
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-wider">MOYEN</span>
            <div className="mt-2">
              <span className="text-lg font-black text-slate-700 block font-mono">{fmtPts(AUDIT_POINTAGE_POINTS['Moyen'])}</span>
              <span className="text-[9px] text-slate-500 font-bold">Conformité standard attendue</span>
            </div>
          </div>
          <div className="p-3.5 bg-amber-50/50 rounded-2xl border border-amber-100 flex flex-col justify-between">
            <span className="text-[10px] font-black text-amber-800 uppercase tracking-wider">AVERTISSEMENT VERBAL</span>
            <div className="mt-2">
              <span className="text-lg font-black text-amber-700 block font-mono">{fmtPts(AUDIT_POINTAGE_POINTS['Avertissement verbal'])}</span>
              <span className="text-[9px] text-slate-500 font-bold">Incursion mineure / Oubli</span>
            </div>
          </div>
          <div className="p-3.5 bg-rose-50/50 rounded-2xl border border-rose-100 flex flex-col justify-between">
            <span className="text-[10px] font-black text-rose-800 uppercase tracking-wider">AVERTISSEMENT ÉCRIT</span>
            <div className="mt-2">
              <span className="text-lg font-black text-rose-700 block font-mono">{fmtPts(AUDIT_POINTAGE_POINTS['Avertissement écrit'])}</span>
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
            <p className="text-[9px] font-black text-amber-700 uppercase tracking-widest font-mono">Meilleur score du mois</p>
            {champion ? (
              <>
                <p className="text-base font-black text-slate-800 uppercase truncate mt-0.5">
                  {champion.w.prenom} {champion.w.nom}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black px-2 py-0.5 rounded-full">
                    {fmtPts(champion.pts)} ce mois
                  </span>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase truncate">
                    {champion.w.site}{champion.w.secteur ? ` • ${champion.w.secteur}` : ""}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500 font-bold italic mt-0.5">Aucun point positif enregistré ce mois-ci</p>
            )}
          </div>
        </div>

        {/* Top Active HSE Animator */}
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="p-4 bg-amber-50 rounded-2xl text-[#B8960C]">
            <Award className="w-8 h-8" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-black text-[#B8960C] uppercase tracking-widest font-mono">Animateur HSE le plus Actif</p>
            {bestAnimator ? (
              <>
                <p className="text-base font-black text-slate-800 uppercase truncate mt-0.5">
                  {bestAnimator[0]}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-[#D4AF37]/15 text-[#B8960C] text-[10px] font-black px-2 py-0.5 rounded-full">
                    {bestAnimator[1]} audit(s) ce mois
                  </span>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase">
                    Vigilance Active
                  </span>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500 font-bold italic mt-0.5">Aucun audit ce mois-ci</p>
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
        {canPickSite && (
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
                  leaderboard.slice(0, lbLimit).map((w, idx) => {
                    const sortedHistory = [...(w.pointsExplanations || [])].sort(
                      (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
                    );
                    return (
                      <div key={w.id} className="p-5 hover:bg-slate-50/50 transition-all space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3.5 min-w-0">
                            {/* Rank Badge */}
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${
                              rankOf(idx, leaderboard) === 1
                                ? "bg-yellow-100 text-yellow-700 shadow-sm"
                                : rankOf(idx, leaderboard) === 2
                                ? "bg-slate-200 text-slate-800"
                                : rankOf(idx, leaderboard) === 3
                                ? "bg-amber-100 text-amber-900"
                                : "bg-slate-100 text-slate-500"
                            }`}>
                              #{rankOf(idx, leaderboard)}
                            </div>
                            <div className="min-w-0">
                              <p className="font-extrabold text-slate-800 text-sm truncate uppercase">
                                {w.prenom} {w.nom}
                              </p>
                              <p className="text-[10px] text-slate-450 uppercase font-black tracking-wider flex items-center gap-2">
                                <span className="bg-rose-50 text-[#E82127] border border-rose-100 px-1 py-0.2 rounded font-mono text-[8px] font-black">{w.poste}</span>
                                <span>{w.site} {w.secteur ? `(${w.secteur})` : ""}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[9px] bg-slate-100/80 px-2 py-0.5 rounded font-black text-slate-500">
                              {w.matricule}
                            </span>
                            
                            {/* Score Points */}
                            <span className={`text-[11px] font-black min-w-[55px] text-center py-1 px-3 rounded-full border ${ptsClasses(w.points || 0)}`}>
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
                                      Auteur : {h.auditeur || "non renseigné"} • {fmtDate(h.date)}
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
                    Aucun travailleur actif enregistré pour ce site.
                  </div>
                )}
              </div>
              {leaderboard.length > lbLimit && (
                <button
                  type="button"
                  onClick={() => setLbLimit(l => l + 50)}
                  className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 border-t border-slate-100 cursor-pointer"
                >
                  Afficher plus ({leaderboard.length - lbLimit} restants)
                </button>
              )}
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
                Les superviseurs du chantier (postes contenant : chef, superviseur, porion, foreman, directeur) peuvent recevoir un pointage lors des audits terrain, comme les opérateurs.
              </p>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm">
              <div className="divide-y divide-slate-100">
                {topChefs.length > 0 ? (
                  topChefs.map((w) => {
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
                                {w.poste} • {w.site} {w.secteur ? `(${w.secteur})` : ""}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[9px] bg-slate-100/80 px-2 py-0.5 rounded font-black text-slate-500">
                              {w.matricule}
                            </span>
                            
                            <span className={`text-[11px] font-black min-w-[55px] text-center py-1 px-3 rounded-full border ${ptsClasses(w.points || 0)}`}>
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
                                      Auteur : {h.auditeur || "non renseigné"} • {fmtDate(h.date)}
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
                    Aucun superviseur repéré pour ce site (postes contenant : chef, superviseur, porion, foreman, directeur).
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
                {isUserAdmin ? (<div className="flex gap-2 shrink-0">
                  <button
                    data-testid="score-copy"
                    onClick={handleCopyClipboard}
                    className="bg-slate-800 hover:bg-slate-700 text-white font-mono font-bold text-[10px] px-3.5 py-2.5 rounded-xl border border-slate-700 uppercase transition-all flex items-center gap-2"
                  >
                    {exportState === "ok" ? "Données Copiées ✔" : exportState === "error" ? "Copie impossible" : "Copier le JSON"}
                  </button>
                  <button
                    data-testid="score-download"
                    onClick={handleExportDataJson}
                    className="bg-[#E82127] hover:bg-red-600 text-white font-mono font-black text-[10px] px-3.5 py-2.5 rounded-xl uppercase transition-all flex items-center gap-2"
                  >
                    Télécharger l'Export
                  </button>
                </div>) : (<p className="text-[10px] font-bold text-slate-400 shrink-0">Export réservé aux administrateurs HSE.</p>)}
              </div>
            </div>

            {/* Historical list & detailed observations archive */}
            <div className="space-y-3">
              {filteredFeed.length > 0 ? (
                filteredFeed.slice(0, feedLimit).map((feedItem, fIdx) => (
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
                        <span>Auteur : <strong className="text-slate-600">{feedItem.auditeur || "non renseigné"}</strong></span>
                        <span>Enregistré le: {fmtDate(feedItem.date)}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white text-center p-12 rounded-3xl border border-slate-100 text-slate-400 font-bold italic">
                  Aucun pointage enregistré pour ce site. Les pointages viennent des audits terrain et des ajustements manuels.
                </div>
              )}
              {filteredFeed.length > feedLimit && (
                <button
                  type="button"
                  onClick={() => setFeedLimit(l => l + 50)}
                  className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Afficher plus ({filteredFeed.length - feedLimit} restants)
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- MODULE 5: EFFECTIF (WORKFORCE) ---
