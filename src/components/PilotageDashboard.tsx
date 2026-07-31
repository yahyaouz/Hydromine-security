import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  AlertOctagon, 
  ShieldAlert, 
  FileDown, 
  Calendar, 
  Clock,
  CheckCircle,
  FileText,
  Activity,
  Filter,
  Flame,
  Wrench,
  Gauge
} from 'lucide-react';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  LineChart,
  Line
} from 'recharts';
import { db } from '../lib/db';
import { generateMonthlyHSEReport } from '../lib/pdf';
import { SafetyLeaderboard } from './SafetyLeaderboard';
import bannerExcellence from '../assets/images/Banner excellence.jpg';

interface PilotageDashboardProps {
  teslaMode?: boolean;
}

export function PilotageDashboard({ teslaMode = false }: PilotageDashboardProps) {
  const user = db.getCurrentUser();
  const isUserAdmin = !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));
  const siteFilter = isUserAdmin ? (user.site || 'TOUS') : (user.site && user.site !== 'TOUS' ? user.site : 'SMI');
  
  // Period Filtering States
  const [periodType, setPeriodType] = useState<'ALL' | 'YEAR' | 'MONTH'>('MONTH');
  const [selectedYear, setSelectedYear] = useState<string>('2026');
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7)); // e.g. "2026-06"

  const activePeriode = periodType === 'ALL'
    ? 'TOUS'
    : (periodType === 'YEAR' ? selectedYear : selectedMonth);

  const safetyTrend = db.getSafetyTrend(siteFilter as any);
  
  const stats = {
    scoreGlobal: db.getSafetyScore(siteFilter as any, activePeriode),
    incidentsTotal: db.getEvenements()
      .filter(e => siteFilter === 'TOUS' || e.site === siteFilter)
      .filter(e => activePeriode === 'TOUS' || e.date.startsWith(activePeriode))
      .length,
    anomaliesOuvertes: db.getAnomalies()
      .filter(a => (siteFilter === 'TOUS' || a.site === siteFilter) && a.statut !== 'RESOLU')
      .filter(a => activePeriode === 'TOUS' || a.date.startsWith(activePeriode))
      .length,
    tf1: db.getTF1(siteFilter as any, activePeriode),
    tf2: db.getTF2(siteFilter as any, activePeriode),
    tg: db.getTG(siteFilter as any, activePeriode),
    joursSansAccident: db.getDaysSinceLastAccident(siteFilter as any, activePeriode)
  };

  const selectedYearValue = periodType === 'YEAR' ? selectedYear : '2026';
  const incidentsData = [
    { month: 'Jan', count: db.getEvenements().filter(e => (siteFilter === 'TOUS' || e.site === siteFilter) && e.date.startsWith(`${selectedYearValue}-01`)).length },
    { month: 'Fev', count: db.getEvenements().filter(e => (siteFilter === 'TOUS' || e.site === siteFilter) && e.date.startsWith(`${selectedYearValue}-02`)).length },
    { month: 'Mar', count: db.getEvenements().filter(e => (siteFilter === 'TOUS' || e.site === siteFilter) && e.date.startsWith(`${selectedYearValue}-03`)).length },
    { month: 'Avr', count: db.getEvenements().filter(e => (siteFilter === 'TOUS' || e.site === siteFilter) && e.date.startsWith(`${selectedYearValue}-04`)).length },
    { month: 'Mai', count: db.getEvenements().filter(e => (siteFilter === 'TOUS' || e.site === siteFilter) && e.date.startsWith(`${selectedYearValue}-05`)).length },
    { month: 'Jui', count: db.getEvenements().filter(e => (siteFilter === 'TOUS' || e.site === siteFilter) && e.date.startsWith(`${selectedYearValue}-06`)).length },
    { month: 'Jul', count: db.getEvenements().filter(e => (siteFilter === 'TOUS' || e.site === siteFilter) && e.date.startsWith(`${selectedYearValue}-07`)).length },
    { month: 'Aou', count: db.getEvenements().filter(e => (siteFilter === 'TOUS' || e.site === siteFilter) && e.date.startsWith(`${selectedYearValue}-08`)).length },
    { month: 'Sep', count: db.getEvenements().filter(e => (siteFilter === 'TOUS' || e.site === siteFilter) && e.date.startsWith(`${selectedYearValue}-09`)).length },
    { month: 'Oct', count: db.getEvenements().filter(e => (siteFilter === 'TOUS' || e.site === siteFilter) && e.date.startsWith(`${selectedYearValue}-10`)).length },
    { month: 'Nov', count: db.getEvenements().filter(e => (siteFilter === 'TOUS' || e.site === siteFilter) && e.date.startsWith(`${selectedYearValue}-11`)).length },
    { month: 'Dec', count: db.getEvenements().filter(e => (siteFilter === 'TOUS' || e.site === siteFilter) && e.date.startsWith(`${selectedYearValue}-12`)).length },
  ];

  const distributionRisques = [
    { name: 'Soutènement / Purge', value: 40, color: teslaMode ? '#e82127' : '#10b981' },
    { name: 'Gaz CO/NO2', value: 20, color: teslaMode ? '#f59e0b' : '#3b82f6' },
    { name: 'Engins / VGP', value: 25, color: teslaMode ? '#ef4444' : '#ef4444' },
    { name: 'Boutefeu / Tir', value: 15, color: teslaMode ? '#71717a' : '#f59e0b' },
  ];

  return (
    <div className="space-y-8 pb-20">
      {/* Dynamic Period Filter Bar */}
      <div 
        className={`p-6 rounded-[2rem] border backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 relative overflow-hidden shadow-xl ${
          teslaMode 
            ? 'bg-zinc-950/80 border-zinc-850/45 text-white' 
            : 'bg-slate-900/80 border-slate-700/50 text-white'
        }`}
        style={{
          backgroundImage: `linear-gradient(to right, ${
            teslaMode ? "rgba(7, 7, 9, 0.85), rgba(10, 10, 12, 0.90)" : "rgba(15, 23, 42, 0.82), rgba(30, 41, 59, 0.88)"
          }), url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#e82127]/20 text-[#D4AF37] border border-[#D4AF37]/30">
            <Calendar className="w-4 h-4 font-bold" />
          </div>
          <div>
            <h4 className="text-[12px] font-black uppercase tracking-widest text-white">Filtrage des Indicateurs HSE</h4>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Performance de la Mine sur le mois ou l'année isolée</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Period type selector */}
          <div className="flex bg-slate-100/80 p-1 rounded-xl border border-slate-200/50">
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
                    : 'text-slate-500 hover:text-slate-800'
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
              className="bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-3 py-1.5 text-[10px] font-black uppercase outline-none"
            >
              <option value="2026">Année 2026</option>
              <option value="2025">Année 2025</option>
              <option value="2024">Année 2024</option>
            </select>
          )}

          {periodType === 'MONTH' && (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-3 py-1 text-[10px] font-black outline-none"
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
            trend: `${safetyTrend.trend === 'UP' ? '+' : '-'}${safetyTrend.value}%`, 
            trendColor: safetyTrend.trend === 'UP' ? 'text-emerald-500' : 'text-rose-500', 
            subtitle: 'Objectif : 100%' 
          },
          { 
            label: 'TF1 (LTI Rate)', 
            value: stats.tf1.toFixed(2), 
            icon: <AlertOctagon className={teslaMode ? "text-red-500" : "text-red-500"} />, 
            trend: 'Arrêt', 
            trendColor: 'text-red-500 font-extrabold', 
            subtitle: 'Cible : 0.00' 
          },
          { 
            label: 'TF2 (TRIR)', 
            value: stats.tf2.toFixed(2), 
            icon: <ShieldAlert className={teslaMode ? "text-amber-500" : "text-amber-500"} />, 
            trend: 'Global', 
            trendColor: teslaMode ? 'text-amber-500 font-extrabold' : 'text-amber-600 font-extrabold', 
            subtitle: 'Cible < 2.00' 
          },
          { 
            label: 'Taux de Gravité (TG)', 
            value: stats.tg.toFixed(3), 
            icon: <Activity className="text-rose-600" />, 
            trend: 'Gravité', 
            trendColor: 'text-rose-600 font-extrabold', 
            subtitle: 'Cible < 0.100' 
          },
          { 
            label: 'Anomalies Ouvertes', 
            value: stats.anomaliesOuvertes.toString(), 
            icon: <FileText className={teslaMode ? "text-zinc-300" : "text-blue-500"} />, 
            trend: 'En cours', 
            trendColor: teslaMode ? 'text-zinc-400 font-extrabold' : 'text-blue-500 font-extrabold', 
            subtitle: 'Résolution active' 
          },
          { 
            label: 'Jours Sans Accident', 
            value: stats.joursSansAccident.toString(), 
            icon: <Clock className={teslaMode ? "text-red-500 animate-pulse" : "text-emerald-600"} />, 
            trend: 'Record: 1240j', 
            trendColor: teslaMode ? 'text-red-500 font-extrabold' : 'text-emerald-600 font-extrabold', 
            subtitle: 'Depuis le dernier' 
          },
        ].map((stat, i) => (
          <div 
            key={i} 
            className={`p-5 rounded-[2rem] border flex flex-col justify-between min-h-[165px] transition-all duration-300 backdrop-blur-md ${
              teslaMode 
                ? 'bg-zinc-950/35 border-zinc-850/40 text-white hover:border-[#e82127]/50 shadow-[0_4px_25px_rgba(0,0,0,0.5)] hover:shadow-[#e82127]/5' 
                : 'bg-white/45 border-slate-200/50 shadow-sm hover:border-slate-300'
            }`}
          >
            <div>
              <div className="flex justify-between items-start mb-3">
                <div className={`p-2.5 rounded-xl transition-colors duration-500 ${teslaMode ? 'bg-zinc-900/60' : 'bg-slate-50/60'}`}>{stat.icon}</div>
                {stat.trend && <span className={`text-[10.5px] font-black uppercase tracking-widest ${stat.trendColor || (teslaMode ? 'text-zinc-400' : 'text-slate-700')}`}>{stat.trend}</span>}
              </div>
              <p className={`text-[11px] font-black uppercase tracking-widest leading-none mt-1 ${teslaMode ? 'text-zinc-400' : 'text-slate-750'}`}>{stat.label}</p>
              <p className={`text-3xl font-black mt-2 font-tech tracking-tighter leading-none transition-colors duration-555 ${teslaMode ? 'text-white' : 'text-slate-950'}`}>{stat.value}</p>
            </div>
            {stat.subtitle && (
              <p className={`text-[10px] font-extrabold uppercase tracking-wider mt-3 pt-2 border-t transition-colors duration-555 ${
                teslaMode ? 'text-zinc-400 border-zinc-850/40' : 'text-slate-750 border-slate-200'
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
          : 'bg-white/40 border border-slate-200/55 shadow-sm'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl transition-colors duration-500 ${teslaMode ? 'bg-[#e82127] text-white shadow-[0_0_12px_rgba(232,33,39,0.3)]' : 'bg-slate-950 text-white'}`}>
            <Activity className="w-4 h-4 font-black" />
          </div>
          <div>
            <h4 className={`text-[12px] font-black uppercase tracking-widest transition-colors duration-500 ${teslaMode ? 'text-white' : 'text-slate-950'}`}>Formules Officielles de Performance HSE</h4>
            <p className={`text-[10px] font-black uppercase tracking-wider mt-0.5 ${teslaMode ? 'text-zinc-400' : 'text-slate-750'}`}>Calculs réglementaires basés sur l'exposition réelle aux risques pour 1M d'heures</p>
          </div>
        </div>
        <div className={`flex flex-col md:flex-row flex-wrap gap-x-8 gap-y-2 text-[10px] font-black uppercase tracking-wider transition-colors duration-500 ${teslaMode ? 'text-zinc-300' : 'text-slate-800'}`}>
          <div><span className={`px-1.5 py-0.5 rounded mr-1 ${teslaMode ? 'text-red-400 bg-red-950/40' : 'text-red-600 bg-red-50'}`}>TF1 (LTI)</span> = (Accidents avec Arrêt × 1 000 000) / Heures Travaillées</div>
          <div><span className={`px-1.5 py-0.5 rounded mr-1 ${teslaMode ? 'text-amber-400 bg-amber-950/40' : 'text-amber-600 bg-amber-50'}`}>TF2 (TRIR)</span> = (Total des Accidents × 1 000 000) / Heures Travaillées</div>
          <div><span className={`px-1.5 py-0.5 rounded mr-1 ${teslaMode ? 'text-rose-400 bg-rose-950/40' : 'text-rose-600 bg-rose-50'}`}>TG (Gravité)</span> = (Jours de Travail Perdus × 1 000) / Heures Travaillées</div>
        </div>
      </div>

      {siteFilter === 'TOUS' && <SafetyLeaderboard teslaMode={teslaMode} />}

    </div>
  );
}
