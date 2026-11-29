import React, { useState } from "react";
import {
  BookOpen, CheckCircle, Triangle, Search, History, Lightbulb, Play, Printer
} from "lucide-react";
import { Sensibilisation, Evenement, EnrichedSafetyTheme } from "../types";
import { db } from "../lib/db";
import { ENRICHED_THEMES } from "../constants/safetyCulture";
import bannerExcellence from "../assets/images/Banner excellence.jpg";
import { seesAllSites, canWriteData } from "../lib/permissions";
import { SensibilisationForm } from "./SensibilisationComponents";
import { FicheAnimateur, imprimerFiche } from "./FicheAnimationComponents";
import { getFiche, dureeFiche } from "../constants/fichesAnimation";
import { themeToDetails } from "../lib/speechSteps";

export function SafetyCultureModule() {
  const user = db.getCurrentUser() || { name: "Animateur HSE", site: "SMI" };
  const isUserAdmin = seesAllSites(user);
  const [enrichedThemes] = useState<EnrichedSafetyTheme[]>(ENRICHED_THEMES);
  const [search, setSearch] = useState("");
  const [siteFilter, setSiteFilter] = useState<string>(isUserAdmin ? "TOUS" : (user?.site || "SMI"));
  const [ficheOuverte, setFicheOuverte] = useState<EnrichedSafetyTheme | null>(null);

  const [registeringTheme, setRegisteringTheme] = useState<EnrichedSafetyTheme | null>(null);

  const q = search.toLowerCase();
  const themes = enrichedThemes
    .filter((t) => {
      const matchesSearch = t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
      const matchesSite = siteFilter === "TOUS" || t.sites?.includes(siteFilter as any);
      return matchesSearch && matchesSite;
    })
    // Les thèmes qui ont une fiche d'animation passent en premier (le tri est stable : l'ordre d'origine est conservé)
    .sort((a, b) => Number(!!getFiche(b.id)) - Number(!!getFiche(a.id)));
  const nbFiches = themes.filter((t) => getFiche(t.id)).length;
  const ficheDuTheme = ficheOuverte ? getFiche(ficheOuverte.id) : undefined;

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24 font-sans">
      <div
        className="flex items-center gap-3.5 p-6 rounded-[2.5rem] border border-[#D4AF37]/40 shadow-md text-left relative overflow-hidden"
        style={{ backgroundImage: `url(${bannerExcellence})`, backgroundSize: "cover", backgroundPosition: "left center" }}
      >
        <div className="p-3 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md relative z-10">
          <BookOpen className="w-6 h-6 font-bold" />
        </div>
        <div className="relative z-10">
          <h2 className="text-xl font-black text-white uppercase tracking-wider [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
            La Mine de Savoir & Culture HSE
          </h2>
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-200/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
            Portail Hydromines · Causeries prêtes à lire
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm text-left space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] font-bold text-slate-600">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100"><span className="text-[#D4AF37] font-black">1 · Au jour.</span> Imprime la fiche (une feuille A4 recto-verso en français, une en Darija) et plastifie-la.</div>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100"><span className="text-[#D4AF37] font-black">2 · Au fond.</span> Lis les blocs « À LIRE » mot à mot, fais les gestes « À FAIRE ». Dix minutes.</div>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100"><span className="text-[#D4AF37] font-black">3 · De retour au jour.</span> Enregistre la séance : photo, présents, engagements.</div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <input
              type="text"
              placeholder="RECHERCHER UN THÈME..."
              className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-4 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="sm:w-72 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-4 text-xs font-bold text-slate-800 focus:outline-none disabled:opacity-75 disabled:bg-slate-100"
            value={siteFilter}
            onChange={(e) => setSiteFilter(e.target.value)}
            disabled={!isUserAdmin}
            aria-label="Site"
          >
            {!isUserAdmin ? (
              <option value={user?.site || "SMI"}>{user?.site || "SMI"}</option>
            ) : (
              <>
                <option value="TOUS">TOUS LES SITES</option>
                <option value="SMI">SMI</option>
                <option value="OUMEJRANE">OUMEJRANE</option>
                <option value="KOUDIA">KOUDIA AICHA</option>
                <option value="BOU-AZZER">BOU-AZZER</option>
                <option value="OUANSIMI">OUANSIMI</option>
              </>
            )}
          </select>
        </div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          {nbFiches} fiche(s) d'animation prête(s) sur {themes.length} thème(s)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
        {themes.map((theme) => {
          const fiche = getFiche(theme.id);
          const firstRisk = theme.fullSensitisation?.risks?.[0] || "";
          return (
            <div key={theme.id} className="p-6 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center gap-2">
                  <span className={`text-[10px] font-black px-3 py-1 rounded-full border ${fiche ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-slate-50 text-slate-400 border-slate-100"}`}>
                    {fiche ? `FICHE PRÊTE · ${dureeFiche(fiche)} MIN` : "FICHE À VENIR"}
                  </span>
                  <span className="text-[8px] font-black text-slate-300 uppercase tracking-wide text-right">{theme.category}</span>
                </div>
                <div>
                  <h4 className="text-lg font-black text-slate-900 tracking-tight leading-snug uppercase font-tech">{theme.title}</h4>
                  {firstRisk && (
                    <div className="mt-3 p-3 bg-red-50/50 border border-red-50 rounded-xl">
                      <p className="text-[9px] font-black text-[#E82127] uppercase tracking-wide">Axe critique de danger :</p>
                      <p className="text-[10px] font-bold text-slate-700 italic mt-0.5 leading-relaxed">"{firstRisk}"</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-50">
                {fiche ? (
                  <>
                    <button
                      onClick={() => setFicheOuverte(theme)}
                      className="flex-1 min-w-[7rem] py-3 bg-[#D4AF37] text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#9A7A0A] transition-all flex items-center justify-center gap-2"
                    >
                      <Play className="w-3 h-3" /> J'anime
                    </button>
                    <button
                      onClick={() => imprimerFiche(fiche, theme.title)}
                      className="flex-1 min-w-[7rem] py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-700 transition-all flex items-center justify-center gap-2"
                    >
                      <Printer className="w-3.5 h-3.5" /> Imprimer
                    </button>
                  </>
                ) : (
                  <span className="flex-1 min-w-[7rem] py-3 bg-slate-100 text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest text-center">Fiche à venir</span>
                )}
                {canWriteData(db.getCurrentUser()) && (
                  <button
                    onClick={() => setRegisteringTheme(theme)}
                    className="flex-1 min-w-[7rem] py-3 bg-slate-50 text-slate-700 border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Enregistrer
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {themes.length === 0 && (
        <div className="text-center py-20 bg-white rounded-[3rem] border border-slate-100">
          <Lightbulb className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Aucun thème ne correspond aux critères</p>
        </div>
      )}

      {ficheOuverte && ficheDuTheme && (
        <FicheAnimateur
          fiche={ficheDuTheme}
          titre={ficheOuverte.title}
          onClose={() => setFicheOuverte(null)}
          onEnregistrer={canWriteData(db.getCurrentUser()) ? () => { setRegisteringTheme(ficheOuverte); setFicheOuverte(null); } : undefined}
        />
      )}

      {/* MODAL 1 : enregistrement d'une séance = formulaire complet (photo, animateur, présents, sujets §7.3) */}
      {registeringTheme && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/60 pt-16">
          <div className="min-h-full">
            <div className="sticky top-0 p-4 flex justify-end">
              <button
                onClick={() => setRegisteringTheme(null)}
                className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black text-xl hover:bg-white/30 transition-all shadow-lg"
                aria-label="Fermer"
              >
                ✕
              </button>
            </div>
            <div key={`culture-${registeringTheme.id}`}>
            <SensibilisationForm
              editingItem={null}
              prefill={{
                theme: registeringTheme.title,
                norme: "SECURITE",
                objet: "SENSIBILISATION_SST",
                duree: registeringTheme.duree || 10,
                details: themeToDetails(registeringTheme),
              }}
              onSuccess={() => {
                setRegisteringTheme(null);
              }}
            />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export function HistoryView({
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
                {(log.changes || []).map((change, idx) => (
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

export function BirdPyramidWidget({ site }: { site: string }) {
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

