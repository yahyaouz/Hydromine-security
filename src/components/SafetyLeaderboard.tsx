import React from 'react';
import { Trophy, Medal, Target, ShieldCheck, TrendingUp, TrendingDown, Users, Activity } from 'lucide-react';
import { motion } from 'motion/react';
import { db } from '../lib/db';

export function SafetyLeaderboard({ teslaMode = false }: { teslaMode?: boolean }) {
  const sites = ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'];
  
  const leaderboardData = sites.map(site => {
    const trendData = db.getSafetyTrend(site as any);
    return {
      name: site,
      score: db.getSafetyScore(site as any),
      daysSafe: db.getDaysSinceLastAccident(site as any),
      tf1: db.getTF1(site as any),
      tf2: db.getTF2(site as any),
      tg: db.getTG(site as any),
      trend: trendData.trend,
      trendValue: trendData.value
    };
  }).sort((a, b) => b.score - a.score);

  return (
    <div className={`rounded-[3rem] p-10 overflow-hidden relative group transition-all duration-500 border backdrop-blur-md ${
      teslaMode 
        ? 'bg-zinc-950/35 border-zinc-900/40 text-zinc-100 shadow-2xl shadow-black/80' 
        : 'bg-white/45 border-slate-200/50 shadow-xl'
    }`}>
      <div className="flex items-center justify-between mb-10 relative z-10">
        <div className="flex items-center gap-4">
          <div className={`p-4 rounded-[1.5rem] transition-colors duration-500 ${
            teslaMode ? 'bg-red-500/10 text-red-500' : 'bg-mines/10 text-mines'
          }`}>
            <Trophy className="w-8 h-8 font-black" />
          </div>
          <div>
            <h3 className={`text-2xl font-black tracking-tighter uppercase italic transition-colors duration-500 ${
              teslaMode ? 'text-white' : 'text-slate-900'
            }`}>Challenge "Zéro Accident"</h3>
            <p className={`text-[10px] font-black uppercase tracking-widest mt-1 ${teslaMode ? 'text-zinc-400' : 'text-slate-705'}`}>Classement Performance Sécurité Group</p>
          </div>
        </div>
        <div className={`px-6 py-3 rounded-2xl border transition-all duration-550 ${
          teslaMode 
            ? 'bg-zinc-950/40 border-zinc-800/40 text-zinc-100 shadow-[inset_0_0_10px_rgba(0,0,0,0.8)] backdrop-blur-md' 
            : 'bg-emerald-50/60 border-emerald-100/60'
        }`}>
          <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest leading-none">Record de Groupe</p>
          <p className={`text-xl font-black font-tech mt-1 ${teslaMode ? 'text-red-500' : 'text-slate-900'}`}>
            1,240 <span className="text-[10px] font-sans">Jours</span>
          </p>
        </div>
      </div>

      <div className="space-y-4 relative z-10">
        {leaderboardData.map((site, index) => (
          <motion.div 
            key={site.name}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`flex items-center justify-between p-6 rounded-[2.5rem] border transition-all duration-500 ${
              index === 0 
                ? teslaMode
                  ? 'bg-[#1c0d0d]/60 border-[#e82127]/80 text-white shadow-[0_0_25px_rgba(232,33,39,0.15)] scale-[1.02] backdrop-blur-md'
                  : 'bg-slate-900/60 border-slate-700 shadow-2xl scale-[1.02] text-white backdrop-blur-md' 
                : teslaMode
                  ? 'bg-zinc-900/15 border-zinc-850/40 text-zinc-300 hover:bg-[#0c0c0f]/30 hover:border-zinc-705/80'
                  : 'bg-slate-100/35 border-slate-100 hover:bg-white/50 hover:shadow-xl hover:border-hydro/30'
            }`}
          >
            <div className="flex items-center gap-6">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg transition-transform duration-500 ${
                index === 0 
                  ? teslaMode 
                    ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)] scale-110'
                    : 'bg-hydro text-slate-900 shadow-[0_0_20px_rgba(34,211,238,0.3)]' 
                  : index === 1 
                    ? teslaMode ? 'bg-zinc-800 text-zinc-300' : 'bg-slate-200 text-slate-600'
                    : index === 2 
                      ? teslaMode ? 'bg-zinc-850/60 text-amber-500' : 'bg-amber-100 text-amber-700'
                      : teslaMode ? 'bg-zinc-900 text-zinc-500' : 'bg-slate-100 text-slate-400'
              }`}>
                {index === 0 ? <Medal className="w-6 h-6" /> : index + 1}
              </div>
              <div>
                <h4 className={`text-xl font-black tracking-tighter uppercase transition-colors duration-500 ${
                  index === 0 ? 'text-white' : teslaMode ? 'text-zinc-100' : 'text-slate-900'
                }`}>{site.name}</h4>
                <div className="flex items-center gap-3 mt-1">
                   <span className={`text-[9px] font-black uppercase ${index === 0 ? 'text-zinc-300' : teslaMode ? 'text-zinc-400' : 'text-slate-705'}`}>TF1: {site.tf1} • TF2: {site.tf2} • TG: {site.tg}</span>
                   <span className="w-1 h-1 rounded-full bg-slate-300" />
                   <span className={`text-[9px] font-black uppercase flex items-center gap-1 ${
                     site.trend === 'UP' ? 'text-emerald-500' : 
                     site.trend === 'DOWN' ? 'text-rose-500' : index === 0 ? 'text-zinc-400' : 'text-slate-500'
                   }`}>
                     {site.trend === 'UP' && <TrendingUp className="w-3 h-3" />}
                     {site.trend === 'DOWN' && <TrendingDown className="w-3 h-3" />}
                     {site.trend === 'STABLE' && <Activity className="w-3 h-3" />}
                     {site.trend !== 'STABLE' ? `${site.trendValue >= 0 ? '+' : ''}${site.trendValue.toFixed(1)}%` : 'STABLE'}
                   </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-10">
               <div className="text-right">
                  <p className={`text-[9px] font-black uppercase tracking-widest mb-1 ${index === 0 ? 'text-zinc-300' : teslaMode ? 'text-zinc-400' : 'text-slate-705'}`}>Index Sécurité</p>
                  <p className={`text-2xl font-black font-tech transition-colors duration-500 ${
                    index === 0 
                      ? teslaMode ? 'text-red-500' : 'text-hydro' 
                      : teslaMode ? 'text-white' : 'text-slate-900'
                  }`}>{site.score}%</p>
               </div>
               <div className={`w-24 px-4 py-3 rounded-2xl text-center hidden md:block transition-all duration-500 ${
                 index === 0 
                   ? 'bg-white/10' 
                   : teslaMode 
                     ? 'bg-zinc-950/70 border border-zinc-800' 
                     : 'bg-white border border-slate-100'
               }`}>
                  <p className={`text-[8px] font-black uppercase tracking-widest ${index === 0 ? 'text-zinc-300' : teslaMode ? 'text-zinc-400' : 'text-slate-705'}`}>Sans Accident</p>
                  <p className={`text-lg font-black font-tech transition-colors duration-500 ${
                    index === 0 
                      ? 'text-white' 
                      : teslaMode ? 'text-red-500 animate-pulse' : 'text-emerald-600'
                  }`}>J-{site.daysSafe}</p>
               </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className={`absolute top-0 right-0 w-64 h-64 blur-[80px] rounded-full -translate-y-1/2 translate-x-1/2 transition-colors duration-500 ${
        teslaMode ? 'bg-red-505/5' : 'bg-slate-900/5'
      }`} />
      <div className={`absolute bottom-0 left-0 w-48 h-48 blur-[80px] rounded-full translate-y-1/2 -translate-x-1/2 transition-colors duration-500 ${
        teslaMode ? 'bg-amber-500/5' : 'bg-hydro/5'
      }`} />
    </div>
  );
}
