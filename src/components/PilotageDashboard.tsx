import React, { useState } from 'react';
import {
  TrendingUp,
  AlertOctagon,
  ShieldAlert,
  Calendar,
  Clock,
  FileText,
  Activity
} from 'lucide-react';
import { db } from '../lib/db';
import {
  localMonth,
  heuresSaisies,
  heuresIncompletes,
  joursSansAccident,
  recordSansAccident,
  tendanceScore,
  formatTendance
} from '../lib/hseStats';
import { SafetyLeaderboard } from './SafetyLeaderboard';
import bannerExcellence from '../assets/images/Banner excellence.jpg';
import { seesAllSites, lockedSiteOf } from "../lib/permissions";

interface PilotageDashboardProps {
  teslaMode?: boolean;
}

export function PilotageDashboard({ teslaMode = false }: PilotageDashboardProps) {
  const user = db.getCurrentUser();
  const isUserAdmin = seesAllSites(user);
  // Multi-chantiers (Superadmin/Direction) : vue consolidée ; sinon chantier imposé par le profil
  const siteFilter = isUserAdmin ? 'TOUS' : (lockedSiteOf(user) || 'TOUS');

  // Period Filtering States
  const currentYear = new Date().getFullYear();
  const [periodType, setPeriodType] = useState<'ALL' | 'YEAR' | 'MONTH'>('MONTH');
  const [selectedYear, setSelectedYear] = useState<string>(String(currentYear));
  const [selectedMonth, setSelectedMonth] = useState<string>(localMonth()); // ex. "2026-11"

  // Session absente (déconnexion en cours) : rien à afficher, pas de plantage
  if (!user) return null;

  const activePeriode = periodType === 'ALL'
    ? 'TOUS'
    : (periodType === 'YEAR' ? selectedYear : selectedMonth);

  // Années proposées : les 3 dernières années + toute année présente dans les données
  const anneesDonnees = new Set<string>();
  [...db.getEvenements().map(e => e.date), ...db.getAnomalies().map(a => a.date), ...db.getStatsHeures().map(h => h.periode)]
    .forEach(d => { if (d && /^\d{4}/.test(d)) anneesDonnees.add(d.slice(0, 4)); });
  [currentYear, currentYear - 1, currentYear - 2].forEach(y => anneesDonnees.add(String(y)));
  anneesDonnees.add(selectedYear);
  const anneesProposees = Array.from(anneesDonnees).sort((x, y) => y.localeCompare(x));

  const tendance = tendanceScore(siteFilter as any, activePeriode);
  const heures = heuresSaisies(siteFilter as any, activePeriode);
  const hasHeures = heures > 0;
  const heuresPartielles = heuresIncompletes(siteFilter as any, activePeriode);
  const jours = joursSansAccident(siteFilter as any);
  const record = recordSansAccident(siteFilter as any);

  const stats = {
    scoreGlobal: db.getSafetyScore(siteFilter as any, activePeriode),
    // Arriéré : toutes les anomalies encore ouvertes, quelle que soit leur date de création
    anomaliesOuvertes: db.getAnomalies()
      .filter(a => (siteFilter === 'TOUS' || a.site === siteFilter) && a.statut !== 'RESOLU')
      .length,
    tf1: db.getTF1(siteFilter as any, activePeriode),
    tf2: db.getTF2(siteFilter as any, activePeriode),
    tg: db.getTG(siteFilter as any, activePeriode),
  };

  // Sans heures saisies, les taux n'ont pas de sens : on n'affiche pas les heures par défaut du moteur
  const fmtTaux = (v: number, d: number) => (hasHeures ? v.toFixed(d) : '—');
  const noteHeures = heuresPartielles ? ' · ⚠ heures incomplètes' : (hasHeures ? '' : ' · heures non saisies');

  return (
    <div className="space-y-8 pb-20">
      {/* Dynamic Period Filter Bar */}
      <div 
        className="p-6 rounded-[2rem] border border-[#D4AF37]/40 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 relative overflow-hidden shadow-md text-slate-900"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="flex items-center gap-3.5 relative z-10">
          <div className="p-2.5 rounded-xl bg-white/80 text-[#B8960C] border border-[#D4AF37]/40 shadow-sm backdrop-blur-sm">
            <Calendar className="w-5 h-5 font-bold" />
          </div>
          <div>
            <h4 className="text-[13px] font-black uppercase tracking-widest text-slate-900">Filtrage des Indicateurs HSE</h4>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700">Performance des chantiers sur le mois ou l'année isolée</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10">
          {/* Period type selector */}
          <div className="flex bg-white/80 backdrop-blur-md p-1 rounded-xl border border-[#D4AF37]/30 shadow-sm">
            {[
              { id: 'ALL', label: 'Tout-Temps' },
              { id: 'YEAR', label: 'Par Année' },
              { id: 'MONTH', label: 'Par Mois' }
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriodType(p.id as any)}
                className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all ${
                  periodType === p.id 
                    ? 'bg-slate-900 text-white shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Contextual Selector details */}
          {periodType === 'YEAR' && (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-white/90 backdrop-blur-md border border-[#D4AF37]/40 text-slate-900 rounded-xl px-3 py-1.5 text-[10px] font-black uppercase outline-none shadow-sm"
            >
              {anneesProposees.map(y => (
                <option key={y} value={y}>Année {y}</option>
              ))}
            </select>
          )}

          {periodType === 'MONTH' && (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-white/90 backdrop-blur-md border border-[#D4AF37]/40 text-slate-900 rounded-xl px-3 py-1 text-[10px] font-black outline-none shadow-sm"
            />
          )}

          {/* Active Period Badge */}
          <span className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${
            teslaMode ? 'bg-[#e82127]/10 text-[#e82127]' : 'bg-slate-900/10 text-slate-800'
          }`}>
            Actif: {activePeriode === 'TOUS' ? 'Ensemble de l\'Historique' : activePeriode}
          </span>
        </div>
      </div>

      {/* Header Infotainment - Clé Statistique */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { 
            label: 'Score Sécurité Global', 
            value: stats.scoreGlobal + '%', 
            icon: <TrendingUp className={teslaMode ? "text-red-500" : "text-emerald-500"} />, 
            trend: formatTendance(tendance), 
            trendColor: tendance.trend === 'UP' ? 'text-emerald-500' : tendance.trend === 'DOWN' ? 'text-rose-500' : 'text-slate-500', 
            subtitle: 'Objectif : 100%' 
          },
          { 
            label: 'TF1 (LTI Rate)', 
            value: fmtTaux(stats.tf1, 2), 
            icon: <AlertOctagon className="text-red-500" />, 
            trend: 'Arrêt', 
            trendColor: 'text-red-500 font-extrabold', 
            subtitle: 'Cible : 0.00' + noteHeures 
          },
          { 
            label: 'TF2 (TRIR)', 
            value: fmtTaux(stats.tf2, 2), 
            icon: <ShieldAlert className="text-amber-500" />, 
            trend: 'Global', 
            trendColor: teslaMode ? 'text-amber-500 font-extrabold' : 'text-amber-600 font-extrabold', 
            subtitle: 'Cible : 0.00' + noteHeures 
          },
          { 
            label: 'Taux de Gravité (TG)', 
            value: fmtTaux(stats.tg, 3), 
            icon: <Activity className="text-rose-600" />, 
            trend: 'Gravité', 
            trendColor: 'text-rose-600 font-extrabold', 
            subtitle: 'Cible : 0.000' + noteHeures 
          },
          { 
            label: 'Anomalies Ouvertes', 
            value: stats.anomaliesOuvertes.toString(), 
            icon: <FileText className={teslaMode ? "text-zinc-300" : "text-blue-500"} />, 
            trend: 'En cours', 
            trendColor: teslaMode ? 'text-zinc-400 font-extrabold' : 'text-blue-500 font-extrabold', 
            subtitle: 'Arriéré total · toutes dates' 
          },
          { 
            label: 'Jours Sans Accident', 
            value: jours === null ? '—' : jours.toString(), 
            icon: <Clock className={teslaMode ? "text-red-500 animate-pulse" : "text-emerald-600"} />, 
            trend: record === null ? 'Record : —' : `Record : ${record}j`, 
            trendColor: teslaMode ? 'text-red-500 font-extrabold' : 'text-emerald-600 font-extrabold', 
            subtitle: jours === null ? 'Aucun accident enregistré' : 'Depuis le dernier' 
          },
        ].map((stat, i) => (
          <div 
            key={i} 
            className={`p-5 rounded-[2rem] border flex flex-col justify-between min-h-[165px] transition-all duration-300 backdrop-blur-md ${
              teslaMode 
                ? 'bg-zinc-950/35 border-zinc-800/40 text-white hover:border-[#e82127]/50 shadow-[0_4px_25px_rgba(0,0,0,0.5)] hover:shadow-[#e82127]/5' 
                : 'bg-white/45 border-slate-200/50 shadow-sm hover:border-slate-300'
            }`}
          >
            <div>
              <div className="flex justify-between items-start mb-3">
                <div className={`p-2.5 rounded-xl transition-colors duration-500 ${teslaMode ? 'bg-zinc-900/60' : 'bg-slate-50/60'}`}>{stat.icon}</div>
                {stat.trend && <span className={`text-[10.5px] font-black uppercase tracking-widest ${stat.trendColor || (teslaMode ? 'text-zinc-400' : 'text-slate-700')}`}>{stat.trend}</span>}
              </div>
              <p className={`text-[11px] font-black uppercase tracking-widest leading-none mt-1 ${teslaMode ? 'text-zinc-400' : 'text-slate-800'}`}>{stat.label}</p>
              <p className={`text-3xl font-black mt-2 font-tech tracking-tighter leading-none transition-colors duration-555 ${teslaMode ? 'text-white' : 'text-slate-950'}`}>{stat.value}</p>
            </div>
            {stat.subtitle && (
              <p className={`text-[10px] font-extrabold uppercase tracking-wider mt-3 pt-2 border-t transition-colors duration-555 ${
                teslaMode ? 'text-zinc-400 border-zinc-800/40' : 'text-slate-800 border-slate-200'
              }`}>
                {stat.subtitle}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Formules et Légende HSE */}
      <div className={`border p-5 rounded-[2rem] flex flex-col xl:flex-row xl:items-center justify-between gap-4 transition-all duration-500 backdrop-blur-md ${
        teslaMode 
          ? 'bg-[#0a0a0f]/40 border-zinc-800/40 w-full shadow-[inset_0_0_15px_rgba(0,0,0,0.6)] text-zinc-300' 
          : 'bg-white/40 border-slate-200/55 shadow-sm'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl transition-colors duration-500 ${teslaMode ? 'bg-[#e82127] text-white shadow-[0_0_12px_rgba(232,33,39,0.3)]' : 'bg-slate-950 text-white'}`}>
            <Activity className="w-4 h-4 font-black" />
          </div>
          <div>
            <h4 className={`text-[12px] font-black uppercase tracking-widest transition-colors duration-500 ${teslaMode ? 'text-white' : 'text-slate-950'}`}>Formules Officielles de Performance HSE</h4>
            <p className={`text-[10px] font-black uppercase tracking-wider mt-0.5 ${teslaMode ? 'text-zinc-400' : 'text-slate-800'}`}>Calculs réglementaires basés sur l'exposition réelle aux risques pour 1M d'heures</p>
          </div>
        </div>
        <div className={`flex flex-col md:flex-row flex-wrap gap-x-8 gap-y-2 text-[10px] font-black uppercase tracking-wider transition-colors duration-500 ${teslaMode ? 'text-zinc-300' : 'text-slate-800'}`}>
          <div><span className={`px-1.5 py-0.5 rounded mr-1 ${teslaMode ? 'text-red-400 bg-red-950/40' : 'text-red-600 bg-red-50'}`}>TF1 (LTI)</span> = (Accidents avec Arrêt × 1 000 000) / Heures Travaillées</div>
          <div><span className={`px-1.5 py-0.5 rounded mr-1 ${teslaMode ? 'text-amber-400 bg-amber-950/40' : 'text-amber-600 bg-amber-50'}`}>TF2 (TRIR)</span> = (Total des Accidents × 1 000 000) / Heures Travaillées</div>
          <div><span className={`px-1.5 py-0.5 rounded mr-1 ${teslaMode ? 'text-rose-400 bg-rose-950/40' : 'text-rose-600 bg-rose-50'}`}>TG (Gravité)</span> = (Jours de Travail Perdus × 1 000) / Heures Travaillées</div>
        </div>
      </div>

      {siteFilter === 'TOUS' && <SafetyLeaderboard teslaMode={teslaMode} periode={activePeriode} />}

    </div>
  );
}
