import React, { useState } from 'react';
import { BrainCircuit, Sparkles, MessageSquare, ShieldCheck, Zap, TriangleAlert, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AIAssistantChat } from './AIAssistantChat';
import { AIAnalysis } from './AIAnalysis';
import mineBackground from '../assets/images/arriere_plan.png';

import { db } from '../lib/db';

export function HSEExpertHub({ teslaMode = false }: { teslaMode?: boolean }) {
  const [activeMode, setActiveMode] = useState<'CHAT' | 'STRATEGY'>('CHAT');
  const user = db.getCurrentUser();
  const complianceScore = db.getSemanticCompliance(user.site);
  const currentSite = user.site === 'TOUS' ? 'Global' : user.site;

  return (
    <div className="space-y-6 pb-20">
      {/* Header Hub */}
      <div className={`p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden border transition-all duration-500 backdrop-blur-md ${
        teslaMode 
          ? 'bg-zinc-950/35 border-zinc-900/40 shadow-black' 
          : 'bg-white/45 border-slate-200/50 text-slate-900 shadow-xl'
      }`}>
        <div 
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-500 opacity-15" 
          style={{ backgroundImage: `url(${mineBackground})` }} 
        />
        <div className="absolute top-0 right-0 p-12 opacity-15">
          <BrainCircuit className="w-48 h-48 animate-pulse" />
        </div>
        
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl border shadow-md transition-all duration-300 ${
              teslaMode ? 'bg-[#e82127]/10 border-[#e82127]/30 text-[#e82127] shadow-[0_0_15px_rgba(232,33,39,0.15)]' : 'bg-hydro/20 border-hydro/30 text-hydro animate-pulse shadow-[0_0_15px_rgba(34,211,238,0.2)]'
            }`}>
              <Sparkles className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <h2 className={`text-4xl font-black tracking-tighter uppercase italic ${teslaMode ? 'text-white' : 'text-slate-950'}`}>Sentinel Expert IA</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className={`text-xs font-extrabold uppercase tracking-widest leading-none ${teslaMode ? 'text-zinc-400' : 'text-slate-700'}`}>
                  Intelligence Artificielle Spécialisée Mines Maroc
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex gap-2 pt-4">
            <button 
              onClick={() => setActiveMode('CHAT')}
              className={`px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-3 border ${
                activeMode === 'CHAT' 
                  ? teslaMode 
                    ? 'bg-[#e82127] text-white border-none shadow-[0_0_20px_rgba(232,33,39,0.35)]' 
                    : 'bg-hydro text-slate-900 border-hydro shadow-[0_0_20px_rgba(34,211,238,0.3)]' 
                  : teslaMode
                    ? 'bg-zinc-900/40 text-zinc-400 border-zinc-800/40 hover:bg-zinc-800/45 hover:text-white'
                    : 'bg-slate-100/55 text-slate-600 border-slate-200/50 hover:bg-slate-200/45'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Assistant Interactif & Audit
            </button>
            <button 
              onClick={() => setActiveMode('STRATEGY')}
              className={`px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-3 border ${
                activeMode === 'STRATEGY' 
                  ? teslaMode 
                    ? 'bg-[#e82127] text-white border-none shadow-[0_0_20px_rgba(232,33,39,0.35)]' 
                    : 'bg-hydro text-slate-900 border-hydro shadow-[0_0_20px_rgba(34,211,238,0.3)]' 
                  : teslaMode
                    ? 'bg-zinc-900/40 text-zinc-400 border-zinc-800/40 hover:bg-zinc-800/45 hover:text-white'
                    : 'bg-slate-100/55 text-slate-600 border-slate-200/50 hover:bg-slate-200/45'
              }`}
            >
              <Zap className="w-4 h-4" />
              Analyse Stratégique Flash
            </button>
          </div>
        </div>
      </div>

      {/* Logic Display */}
      <AnimatePresence mode="wait">
        {activeMode === 'CHAT' ? (
          <motion.div
            key="chat"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <AIAssistantChat teslaMode={teslaMode} />
          </motion.div>
        ) : (
          <motion.div
            key="strategy"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className={`p-8 rounded-[3rem] border transition-all duration-305 backdrop-blur-md ${
              teslaMode ? 'bg-zinc-950/35 border-zinc-900/30 text-zinc-100' : 'bg-white/45 border-slate-200/50 text-slate-850 shadow-sm'
            }`}>
                <div className="flex items-center gap-3 mb-6">
                    <div className={`p-2 rounded-xl transition-colors duration-300 ${teslaMode ? 'bg-[#e82127]/10 text-[#e82127]' : 'bg-sky-50 text-sky-500'}`}>
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <h3 className={`text-xl font-black uppercase tracking-tight italic transition-colors duration-300 ${teslaMode ? 'text-white' : 'text-slate-950'}`}>Rapport Stratégique de l'Expert IA</h3>
                </div>
                <AIAnalysis teslaMode={teslaMode} />
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
                <div className={`p-8 border rounded-[2.5rem] relative overflow-hidden group transition-all duration-300 backdrop-blur-md ${
                  teslaMode ? 'bg-[#e82127]/10 border-[#e82127]/20 text-[#e82127]' : 'bg-amber-50/60 border-amber-200/50 text-amber-950 shadow-sm'
                }`}>
                    <div className="absolute top-0 right-0 p-4 opacity-15 group-hover:rotate-12 transition-transform">
                        <TriangleAlert className="w-12 h-12" />
                    </div>
                    <h4 className={`text-xs font-black uppercase tracking-widest mb-4 italic ${teslaMode ? 'text-[#e82127]' : 'text-amber-705'}`}>Avertissement Terrain Prédictif</h4>
                    <p className={`text-base font-extrabold leading-relaxed ${teslaMode ? 'text-zinc-100' : 'text-slate-900'}`}>
                        L'IA a détecté une recommandation majeure : Augmenter la fréquence des audits de purge au niveau 450 (Galerie Sud) du site {currentSite}.
                    </p>
                    <p className={`text-xs mt-4 font-black uppercase ${teslaMode ? 'text-[#e82127]' : 'text-amber-600'}`}>Cause : Dérive des micro-vibrations (+12%)</p>
                </div>
                <div className={`p-8 border rounded-[2.5rem] relative overflow-hidden group transition-all duration-300 backdrop-blur-md ${
                  teslaMode ? 'bg-zinc-950/35 border-zinc-900/30 text-zinc-300' : 'bg-sky-50/60 border-sky-200/50 text-sky-950 shadow-sm'
                }`}>
                    <div className="absolute top-0 right-0 p-4 opacity-15 group-hover:rotate-12 transition-transform">
                        <Users className="w-12 h-12" />
                    </div>
                    <h4 className={`text-xs font-black uppercase tracking-widest mb-4 italic ${teslaMode ? 'text-sky-400' : 'text-sky-705'}`}>Optimisation Formation REX</h4>
                    <p className={`text-base font-extrabold leading-relaxed ${teslaMode ? 'text-zinc-100' : 'text-slate-900'}`}>
                        92% du personnel a validé le module "Auto-Sauveteur". La cible de 100% est stratégique pour le maintien de l'accréditation Groupe.
                    </p>
                    <p className={`text-xs mt-4 font-black uppercase ${teslaMode ? 'text-sky-400' : 'text-sky-600'}`}>Suggéré : Session Flash Niveau 300 à 07h00</p>
                </div>
            </div>

            <div className={`p-10 rounded-[3rem] overflow-hidden relative shadow-2xl transition-all duration-300 border backdrop-blur-md ${
              teslaMode 
                ? 'bg-zinc-950/35 border-zinc-900/40 shadow-black text-white' 
                : 'bg-white/45 border-slate-200/50 text-slate-900 shadow-xl'
            }`}>
                <div className="flex justify-between items-center mb-8">
                   <h3 className={`text-2xl font-black italic tracking-tighter uppercase ${teslaMode ? 'text-white' : 'text-slate-950'}`}>Analyse de Risque Sémantique ({currentSite})</h3>
                   <span className={`px-4 py-2 border rounded-full text-xs font-black uppercase tracking-widest ${
                     teslaMode ? 'bg-[#e82127]/10 text-[#e82127] border-[#e82127]/20 font-bold' : 'bg-hydro/20 text-slate-900 border-hydro/30 font-black'
                   }`}>IA en continu</span>
                </div>
                <div className="space-y-6">
                   <div className="flex items-center justify-between">
                      <p className={`text-xs font-black uppercase tracking-widest ${teslaMode ? 'text-zinc-400' : 'text-slate-600'}`}>Cohérence des Procédures</p>
                      <span className={`text-2xl font-black font-tech transition-colors duration-300 ${teslaMode ? 'text-[#e82127]' : 'text-emerald-500'}`}>{complianceScore}%</span>
                   </div>
                   <div className="w-full bg-slate-200/40 dark:bg-zinc-900/45 h-3 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-1000 ${teslaMode ? 'bg-[#e82127]' : 'bg-emerald-500'}`} style={{ width: `${complianceScore}%` }} />
                   </div>
                   <p className={`text-sm italic font-extrabold leading-relaxed ${teslaMode ? 'text-zinc-200' : 'text-slate-800'}`}>
                      "L'Expert IA confirme que {complianceScore}% des sensibilisations respectent le standard Hydromine 'Zero Harm'. L'alignement entre les chefs d'équipe et la direction HSE est suivi en temps réel."
                   </p>
                </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
