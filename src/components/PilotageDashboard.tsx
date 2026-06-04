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

interface PilotageDashboardProps {
  teslaMode?: boolean;
}

export function PilotageDashboard({ teslaMode = false }: PilotageDashboardProps) {
  const user = db.getCurrentUser();
  const siteFilter = user.site;
  
  const safetyTrend = db.getSafetyTrend(siteFilter as any);
  
  const stats = {
    scoreGlobal: db.getSafetyScore(siteFilter as any),
    incidentsTotal: db.getEvenements().filter(e => siteFilter === 'TOUS' || e.site === siteFilter).length,
    anomaliesOuvertes: db.getAnomalies().filter(a => (siteFilter === 'TOUS' || a.site === siteFilter) && a.statut !== 'RESOLU').length,
    tf1: db.getTF1(siteFilter as any),
    tf2: db.getTF2(siteFilter as any),
    tg: db.getTG(siteFilter as any),
    joursSansAccident: db.getDaysSinceLastAccident(siteFilter as any)
  };

  const incidentsData = [
    { month: 'Jan', count: db.getEvenements().filter(e => e.date.includes('-01-')).length },
    { month: 'Fev', count: db.getEvenements().filter(e => e.date.includes('-02-')).length },
    { month: 'Mar', count: db.getEvenements().filter(e => e.date.includes('-03-')).length },
    { month: 'Avr', count: db.getEvenements().filter(e => e.date.includes('-04-')).length },
    { month: 'Mai', count: db.getEvenements().filter(e => e.date.includes('-05-')).length },
  ];

  const distributionRisques = [
    { name: 'Soutènement / Purge', value: 40, color: teslaMode ? '#e82127' : '#10b981' },
    { name: 'Gaz CO/NO2', value: 20, color: teslaMode ? '#f59e0b' : '#3b82f6' },
    { name: 'Engins / VGP', value: 25, color: teslaMode ? '#ef4444' : '#ef4444' },
    { name: 'Boutefeu / Tir', value: 15, color: teslaMode ? '#71717a' : '#f59e0b' },
  ];

  return (
    <div className="space-y-8 pb-20">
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
            className={`p-5 rounded-[2rem] border flex flex-col justify-between min-h-[160px] transition-all duration-300 backdrop-blur-md ${
              teslaMode 
                ? 'bg-zinc-950/35 border-zinc-850/40 text-white hover:border-[#e82127]/50 shadow-[0_4px_25px_rgba(0,0,0,0.5)] hover:shadow-[#e82127]/5' 
                : 'bg-white/45 border-slate-200/50 shadow-sm hover:border-slate-300'
            }`}
          >
            <div>
              <div className="flex justify-between items-start mb-3">
                <div className={`p-2.5 rounded-xl transition-colors duration-500 ${teslaMode ? 'bg-zinc-900/60' : 'bg-slate-50/60'}`}>{stat.icon}</div>
                {stat.trend && <span className={`text-[8.5px] font-black uppercase tracking-widest ${stat.trendColor || 'text-slate-400'}`}>{stat.trend}</span>}
              </div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mt-1">{stat.label}</p>
              <p className={`text-2xl font-black mt-2 font-tech tracking-tighter leading-none transition-colors duration-550 ${teslaMode ? 'text-white' : 'text-slate-900'}`}>{stat.value}</p>
            </div>
            {stat.subtitle && (
              <p className={`text-[8px] font-bold uppercase tracking-wider mt-3 pt-2 border-t transition-colors duration-550 ${
                teslaMode ? 'text-zinc-500 border-zinc-850/40' : 'text-slate-400 border-slate-100/60'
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
            <h4 className={`text-[10px] font-black uppercase tracking-widest transition-colors duration-500 ${teslaMode ? 'text-white' : 'text-slate-800'}`}>Formules Officielles de Performance HSE</h4>
            <p className="text-[8px] text-slate-400 font-black uppercase tracking-wider mt-0.5">Calculs réglementaires basés sur l'exposition réelle aux risques pour 1M d'heures</p>
          </div>
        </div>
        <div className={`flex flex-col md:flex-row flex-wrap gap-x-8 gap-y-2 text-[8px] font-black uppercase tracking-wider transition-colors duration-500 ${teslaMode ? 'text-zinc-400' : 'text-slate-500'}`}>
          <div><span className={`px-1.5 py-0.5 rounded mr-1 ${teslaMode ? 'text-red-400 bg-red-950/40' : 'text-red-500 bg-red-50'}`}>TF1 (LTI)</span> = (Accidents avec Arrêt × 1 000 000) / Heures Travaillées</div>
          <div><span className={`px-1.5 py-0.5 rounded mr-1 ${teslaMode ? 'text-amber-400 bg-amber-950/40' : 'text-amber-500 bg-amber-50'}`}>TF2 (TRIR)</span> = (Total des Accidents × 1 000 000) / Heures Travaillées</div>
          <div><span className={`px-1.5 py-0.5 rounded mr-1 ${teslaMode ? 'text-rose-400 bg-rose-950/40' : 'text-rose-500 bg-rose-50'}`}>TG (Gravité)</span> = (Jours de Travail Perdus × 1 000) / Heures Travaillées</div>
        </div>
      </div>

      {siteFilter === 'TOUS' && <SafetyLeaderboard teslaMode={teslaMode} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Graphique d'évolution */}
        <div className={`lg:col-span-2 p-8 rounded-[3rem] border transition-all duration-500 backdrop-blur-md ${
          teslaMode 
            ? 'bg-zinc-950/35 border-zinc-850/40 text-zinc-100 shadow-2xl' 
            : 'bg-white/45 border-slate-200/50 shadow-sm'
        }`}>
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className={`text-xl font-black tracking-tighter uppercase italic transition-colors duration-500 ${teslaMode ? 'text-white font-mono' : 'text-slate-900'}`}>Évolution des Incidents</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Suivi mensuel consolidé</p>
            </div>
            <button 
              onClick={() => generateMonthlyHSEReport('Bilan HSE - ' + siteFilter, {
                sites: siteFilter === 'TOUS' ? ['SMI', 'OUMEJRANE', 'OUANSIMI', 'KOUDIA', 'BOU-AZZER'] as any[] : [siteFilter as any],
                getSiteStats: (s: any) => ({
                  score: db.getSafetyScore(s),
                  tf1: db.getTF1(s),
                  tf2: db.getTF2(s),
                  tg: db.getTG(s),
                  daysSinceLast: db.getDaysSinceLastAccident(s),
                  joursPerdus: db.getStatsHeures().filter(h => s === 'TOUS' || h.site === s).reduce((acc, h) => acc + h.joursPerdus, 0)
                }),
                sensibs: db.getSensibilisations().filter(s => siteFilter === 'TOUS' || s.site === siteFilter),
                anomalies: db.getAnomalies().filter(a => siteFilter === 'TOUS' || a.site === siteFilter),
                events: db.getEvenements().filter(e => siteFilter === 'TOUS' || e.site === siteFilter),
                averts: db.getAvertissements().filter(a => siteFilter === 'TOUS' || a.site === siteFilter),
                plans: db.getPlanActions().filter(p => siteFilter === 'TOUS' || p.site === siteFilter)
              })} 
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 hover:scale-[1.03] active:scale-95 cursor-pointer ${
                teslaMode 
                  ? 'bg-[#e82127] text-white shadow-[0_0_15px_rgba(232,33,39,0.3)]' 
                  : 'bg-slate-900 text-white shadow-lg shadow-slate-200'
              }`}
            >
              <FileDown className="w-3.5 h-3.5" /> Export PDF
            </button>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incidentsData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={teslaMode ? 'rgba(82, 82, 91, 0.15)' : '#f1f5f9'} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: teslaMode ? '#52525b' : '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: teslaMode ? '#52525b' : '#94a3b8' }} />
                <RechartsTooltip 
                  cursor={{ fill: teslaMode ? 'rgba(232, 33, 39, 0.05)' : '#f8fafc' }}
                  contentStyle={
                    teslaMode 
                      ? { borderRadius: '1rem', border: '1px solid rgba(161, 161, 170, 0.2)', backgroundColor: 'rgba(9, 9, 11, 0.65)', backdropFilter: 'blur(10px)', color: '#fff', fontSize: '10px', fontWeight: 'bold' }
                      : { borderRadius: '1rem', border: '1px solid rgba(226, 232, 240, 0.6)', backgroundColor: 'rgba(255, 255, 255, 0.65)', backdropFilter: 'blur(10px)', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }
                  }
                />
                <Bar dataKey="count" fill={teslaMode ? '#e82127' : '#ef4444'} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution par Nature */}
        <div className={`p-8 rounded-[3rem] border transition-all duration-500 backdrop-blur-md ${
          teslaMode 
            ? 'bg-zinc-950/35 border-zinc-850/40 text-zinc-300 shadow-2xl' 
            : 'bg-white/45 border-slate-200/50 shadow-sm'
        }`}>
           <h3 className={`text-xl font-black tracking-tighter uppercase italic mb-8 transition-colors duration-500 ${teslaMode ? 'text-white font-mono' : 'text-slate-900'}`}>Nature des Risques</h3>
           <div className="h-[250px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionRisques}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {distributionRisques.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total</p>
                <p className={`text-2xl font-black mt-1 font-tech transition-colors duration-550 ${teslaMode ? 'text-white' : 'text-slate-900'}`}>100%</p>
              </div>
           </div>
           <div className="space-y-2 mt-4">
              {distributionRisques.map((risk, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: risk.color }} />
                    <span className={`text-[10px] font-black uppercase tracking-widest transition-colors duration-500 ${teslaMode ? 'text-zinc-400' : 'text-slate-600'}`}>{risk.name}</span>
                  </div>
                  <span className={`text-[10px] font-black transition-colors duration-500 ${teslaMode ? 'text-white' : 'text-slate-900'}`}>{risk.value}%</span>
                </div>
              ))}
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Module de Déclaration d'Incident (Surface) */}
        <div className={`p-8 rounded-[3rem] border transition-all duration-500 backdrop-blur-md ${
          teslaMode 
            ? 'bg-gradient-to-b from-[#140b0b]/40 to-[#09090b]/40 border-[#e82127]/20 shadow-[0_4px_30px_rgba(232,33,39,0.06)] text-white' 
            : 'bg-slate-900/60 text-white shadow-2xl border-white/5'
        }`}>
           <div className="flex items-center gap-4 mb-8">
              <div className={`p-3 rounded-2xl ${teslaMode ? 'bg-[#e82127]/10 text-[#e82127]' : 'bg-hydro/20 text-hydro'}`}>
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black tracking-tighter uppercase italic">Déclaration d'Incident (Surface)</h3>
           </div>
           <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Site</label>
                  <select className={`w-full border rounded-xl px-4 py-3 text-xs font-bold outline-none transition-all duration-300 ${
                    teslaMode 
                      ? 'bg-zinc-900/60 border-zinc-800 focus:border-[#e82127]' 
                      : 'bg-white/5 border-white/10 text-white focus:border-hydro'
                  }`}>
                    <option value="SMI">SMI</option>
                    <option value="OUMEJRANE">OUMEJRANE</option>
                    <option value="OUANSIMI">OUANSIMI</option>
                    <option value="KOUDIA">KOUDIA</option>
                    <option value="BOU-AZZER">BOU-AZZER</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Température / Météo</label>
                  <input 
                    type="text" 
                    placeholder="24°C - Clair" 
                    className={`w-full border rounded-xl px-4 py-3 text-xs font-bold outline-none transition-all duration-300 ${
                      teslaMode 
                        ? 'bg-zinc-900/60 border-zinc-800 text-white focus:border-[#e82127]' 
                        : 'bg-white/5 border-white/10 text-white focus:border-hydro'
                    }`} 
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Description des faits</label>
                <textarea 
                  rows={3} 
                  placeholder="Détaillez l'incident constaté..." 
                  className={`w-full border rounded-xl px-4 py-3 text-xs font-bold outline-none transition-all duration-300 resize-none ${
                    teslaMode 
                      ? 'bg-zinc-900/60 border-zinc-800 text-white focus:border-[#e82127]' 
                      : 'bg-white/5 border-white/10 text-white focus:border-hydro'
                  }`}
                ></textarea>
              </div>
              <button className={`w-full py-4 rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-xl hover:scale-[1.02] active:scale-95 transition-all duration-300 ${
                teslaMode 
                  ? 'bg-[#e82127] text-white shadow-[#e82127]/20 hover:brightness-110' 
                  : 'bg-hydro text-slate-900 shadow-hydro/20'
              }`}>
                Transmettre au Directeur HSE
              </button>
           </form>
        </div>

        {/* Planning VGP */}
        <div className={`p-8 rounded-[3rem] border flex flex-col transition-all duration-550 backdrop-blur-md ${
          teslaMode 
            ? 'bg-zinc-950/35 border-zinc-855/40 text-zinc-100 shadow-2xl' 
            : 'bg-white/45 border-slate-200/50 shadow-sm'
        }`}>
           <div className="flex justify-between items-center mb-8">
              <h3 className={`text-xl font-black tracking-tighter uppercase italic transition-colors duration-500 ${teslaMode ? 'text-white font-mono' : 'text-slate-900'}`}>Planning VGP Immédiat</h3>
              <div className="flex items-center gap-1">
                 <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                 <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">98% Conforme</span>
              </div>
           </div>
           <div className="space-y-4 flex-1 overflow-y-auto">
              {[
                { eq: 'Chargeuse LHD-02', date: 'Demain', site: 'SMI', type: 'VGP Trimestrielle' },
                { eq: 'Treuil T-05', date: '21 Mai', site: 'SMI', type: 'Examen de câbles' },
                { eq: 'Splitter S-12', date: '22 Mai', site: 'OUMEJRANE', type: 'Vérification circuits hydrauliques' },
                { eq: 'Jumbo Sandvik J-01', date: '23 Mai', site: 'KOUDIA', type: 'Vérification annuelle CO' },
                { eq: 'Foreuse F-04', date: '25 Mai', site: 'OUANSIMI', type: 'Contrôle syst. extinction' },
              ].map((vgp, i) => (
                <div 
                  key={i} 
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 group ${
                    teslaMode 
                      ? 'bg-zinc-900/40 border-zinc-850 hover:bg-[#0c0c0f] hover:border-[#e82127]/40' 
                      : 'bg-slate-50 border-slate-100 hover:bg-white hover:shadow-lg hover:border-hydro/30'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg transition-colors duration-300 ${
                      teslaMode 
                        ? 'bg-zinc-900 text-red-500 group-hover:bg-[#e82127] group-hover:text-white' 
                        : 'bg-white shadow-sm text-slate-705 group-hover:bg-hydro group-hover:text-slate-900'
                    }`}>
                      <Activity className="w-4 h-4" />
                    </div>
                    <div>
                      <p className={`text-[10px] font-black uppercase tracking-tight transition-colors duration-500 ${teslaMode ? 'text-zinc-200' : 'text-slate-900'}`}>{vgp.eq}</p>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none mt-1">{vgp.type} • {vgp.site}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-black px-3 py-1 rounded-full transition-colors duration-500 ${
                    teslaMode 
                      ? 'text-[#e82127] bg-[#e82127]/10' 
                      : 'text-mines bg-mines/5'
                  }`}>{vgp.date}</span>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
}
