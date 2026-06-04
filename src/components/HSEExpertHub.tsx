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
      <div className={`p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden border transition-all duration-500 ${
        teslaMode 
          ? 'bg-gradient-to-b from-[#09090b] to-[#040406] border-zinc-850 shadow-black shadow-2xl' 
          : 'bg-slate-900 border-transparent'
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
              <h2 className="text-3xl font-black tracking-tighter uppercase italic">Sentinel Expert IA</h2>
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                  Intelligence Artificielle Spécialisée Mines Maroc
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex gap-2 pt-4">
            <button 
              onClick={() => setActiveMode('CHAT')}
              className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 border ${
                activeMode === 'CHAT' 
                  ? teslaMode 
                    ? 'bg-[#e82127] text-white border-none shadow-[0_0_20px_rgba(232,33,39,0.35)]' 
                    : 'bg-hydro text-slate-900 border-hydro shadow-[0_0_20px_rgba(34,211,238,0.3)]' 
                  : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Assistant Interactif & Audit
            </button>
            <button 
              onClick={() => setActiveMode('STRATEGY')}
              className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 border ${
                activeMode === 'STRATEGY' 
                  ? teslaMode 
                    ? 'bg-[#e82127] text-white border-none shadow-[0_0_20px_rgba(232,33,39,0.35)]' 
                    : 'bg-hydro text-slate-900 border-hydro shadow-[0_0_20px_rgba(34,211,238,0.3)]' 
                  : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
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
            <div className={`p-8 rounded-[3rem] border shadow-sm transition-all duration-305 ${
              teslaMode ? 'bg-zinc-900/60 border-zinc-850 text-zinc-350' : 'bg-white border-slate-100 text-slate-800'
            }`}>
                <div className="flex items-center gap-3 mb-6">
                    <div className={`p-2 rounded-xl transition-colors duration-300 ${teslaMode ? 'bg-[#e82127]/10 text-[#e82127]' : 'bg-sky-50 text-sky-500'}`}>
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <h3 className={`text-lg font-black uppercase tracking-tight italic transition-colors duration-300 ${teslaMode ? 'text-white' : 'text-slate-900'}`}>Rapport Stratégique de l'Expert IA</h3>
                </div>
                <AIAnalysis />
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
                <div className={`p-8 border rounded-[2.5rem] relative overflow-hidden group transition-all duration-300 ${
                  teslaMode ? 'bg-[#1c0d0d] border-[#e82127]/20 text-[#e82127]' : 'bg-amber-50 border-amber-100 text-amber-900 shadow-sm'
                }`}>
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform">
                        <TriangleAlert className="w-12 h-12" />
                    </div>
                    <h4 className={`text-[10px] font-black uppercase tracking-widest mb-4 italic ${teslaMode ? 'text-[#e82127]' : 'text-amber-700'}`}>Avertissement Terrain Prédictif</h4>
                    <p className={`text-sm font-bold leading-relaxed ${teslaMode ? 'text-zinc-200' : 'text-amber-950'}`}>
                        L'IA a détecté une recommandation majeure : Augmenter la fréquence des audits de purge au niveau 450 (Galerie Sud) du site {currentSite}.
                    </p>
                    <p className={`text-[10px] mt-4 font-black uppercase ${teslaMode ? 'text-[#e82127]' : 'text-amber-600'}`}>Cause : Dérive des micro-vibrations (+12%)</p>
                </div>
                <div className={`p-8 border rounded-[2.5rem] relative overflow-hidden group transition-all duration-300 ${
                  teslaMode ? 'bg-zinc-900/60 border-zinc-850 text-zinc-350' : 'bg-sky-50 border-sky-100 text-sky-950 shadow-sm'
                }`}>
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform">
                        <Users className="w-12 h-12" />
                    </div>
                    <h4 className={`text-[10px] font-black uppercase tracking-widest mb-4 italic ${teslaMode ? 'text-[#e82127]' : 'text-sky-700'}`}>Optimisation Formation REX</h4>
                    <p className={`text-sm font-bold leading-relaxed ${teslaMode ? 'text-zinc-200' : 'text-sky-900'}`}>
                        92% du personnel a validé le module "Auto-Sauveteur". La cible de 100% est stratégique pour le maintien de l'accréditation Groupe.
                    </p>
                    <p className={`text-[10px] mt-4 font-black uppercase ${teslaMode ? 'text-[#e82127]' : 'text-sky-600'}`}>Suggéré : Session Flash Niveau 300 à 07h00</p>
                </div>
            </div>

            <div className={`p-10 rounded-[3rem] overflow-hidden relative shadow-2xl transition-all duration-300 border ${
              teslaMode 
                ? 'bg-gradient-to-b from-[#09090b] to-[#040406] border-zinc-850 shadow-black' 
                : 'bg-slate-900 border-transparent text-white'
            }`}>
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-xl font-black italic tracking-tighter uppercase text-white">Analyse de Risque Sémantique ({currentSite})</h3>
                   <span className={`px-4 py-2 border rounded-full text-[9px] font-black uppercase tracking-widest ${
                     teslaMode ? 'bg-[#e82127]/10 text-[#e82127] border-[#e82127]/20 font-bold' : 'bg-hydro/10 text-hydro border-hydro/20 font-black'
                   }`}>IA en continu</span>
                </div>
                <div className="space-y-6">
                   <div className="flex items-center justify-between">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cohérence des Procédures</p>
                      <span className={`text-xl font-black font-tech transition-colors duration-300 ${teslaMode ? 'text-[#e82127]' : 'text-emerald-400'}`}>{complianceScore}%</span>
                   </div>
                   <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-1000 ${teslaMode ? 'bg-[#e82127]' : 'bg-emerald-400'}`} style={{ width: `${complianceScore}%` }} />
                   </div>
                   <p className="text-xs text-slate-300 italic font-medium leading-relaxed">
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
