import React, { useState } from 'react';
import { Sparkles, Loader2, BrainCircuit, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/db';

export function AIAnalysis({ teslaMode = false }: { teslaMode?: boolean }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateAnalysis = async () => {
    setAnalyzing(true);
    setError(null);
    try {
      const data = {
        evenements: db.getEvenements(),
        sensibilisations: db.getSensibilisations(),
        anomalies: db.getAnomalies(),
        stats: db.getStatsHeures(),
        avertissements: db.getAvertissements()
      };

      const response = await fetch('/api/analyze-safety', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data })
      });

      const result = await response.json();
      if (result.analysis) {
        setAnalysis(result.analysis);
      } else if (result.error) {
        setError(result.error);
      }
    } catch (e: any) {
      console.error(e);
      setError("Une erreur technique est survenue.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className={`relative overflow-hidden group transition-all duration-300 rounded-[2.5rem] ${teslaMode ? 'text-white' : 'text-slate-900 bg-transparent'}`}>
      <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
        <BrainCircuit className={`w-32 h-32 ${teslaMode ? 'text-[#e82127]' : 'text-slate-300'}`} />
      </div>

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-dashed border-slate-500/20">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${teslaMode ? 'bg-hydro/10' : 'bg-hydro/20'}`}>
              <Sparkles className="w-6 h-6 text-hydro animate-pulse" />
            </div>
            <h2 className={`text-3xl font-black tracking-tighter uppercase italic ${teslaMode ? 'text-white' : 'text-slate-950'}`}>Gemini Safety Intelligence</h2>
          </div>
          <p className={`text-base font-bold max-w-xl ${teslaMode ? 'text-zinc-400' : 'text-slate-700'}`}>
            Analyse stratégique de la performance sécurité par Intelligence Artificielle. 
            Évaluation des risques, tendances et recommandations d'experts.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={generateAnalysis}
            disabled={analyzing}
            className="flex items-center gap-3 px-8 py-4 bg-hydro text-slate-900 font-black rounded-2xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(34,211,238,0.4)]"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                ANALYSE EN COURS...
              </>
            ) : (
              <>
                <BrainCircuit className="w-5 h-5" />
                GÉNÉRER ANALYSE STRATÉGIQUE
              </>
            )}
          </button>
          {error && (
            <p className="text-[10px] text-red-400 font-bold uppercase text-center animate-pulse">{error}</p>
          )}
        </div>
      </div>

      <AnimatePresence>
        {analysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-8 pt-8 border-t space-y-6 ${teslaMode ? 'border-zinc-800' : 'border-slate-200'}`}
          >
            <div className="prose prose-invert max-w-none">
              <div className="grid md:grid-cols-3 gap-6">
                <div className={`p-6 rounded-2xl border backdrop-blur-md transition-all duration-300 ${
                  teslaMode ? 'bg-zinc-950/40 border-zinc-800/60' : 'bg-slate-100/65 border-slate-200/55 shadow-sm'
                }`}>
                  <div className="flex items-center gap-2 mb-4 text-hydro font-black uppercase text-sm tracking-widest">
                    <TrendingUp className="w-4 h-4 text-hydro animate-pulse" /> Résumé Stratégique
                  </div>
                  <p className={`text-base leading-relaxed font-extrabold ${teslaMode ? 'text-zinc-200' : 'text-slate-900'}`}>
                    {analysis.split('2.')[0].replace('1.', '').trim()}
                  </p>
                </div>

                <div className={`p-6 rounded-2xl border backdrop-blur-md transition-all duration-300 ${
                  teslaMode ? 'bg-zinc-950/40 border-zinc-800/60' : 'bg-amber-50/60 border-amber-200/40 shadow-sm'
                }`}>
                  <div className="flex items-center gap-2 mb-4 text-amber-500 font-black uppercase text-sm tracking-widest">
                    <AlertTriangle className="w-4 h-4 animate-bounce" /> Risques Majeurs
                  </div>
                  <p className={`text-base leading-relaxed font-extrabold ${teslaMode ? 'text-zinc-200' : 'text-amber-955'}`}>
                    {analysis.split('3.')[0].split('2.')[1]?.trim()}
                  </p>
                </div>

                <div className={`p-6 rounded-2xl border backdrop-blur-md transition-all duration-300 ${
                  teslaMode ? 'bg-zinc-950/40 border-zinc-800/60' : 'bg-emerald-50/60 border-emerald-200/40 shadow-sm'
                }`}>
                  <div className="flex items-center gap-2 mb-4 text-emerald-500 font-black uppercase text-sm tracking-widest">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Recommandations
                  </div>
                  <p className={`text-base leading-relaxed font-extrabold ${teslaMode ? 'text-zinc-200' : 'text-emerald-955'}`}>
                    {analysis.split('3.')[1]?.trim()}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end">
              <p className={`text-xs font-black italic ${teslaMode ? 'text-zinc-550' : 'text-slate-500'}`}>
                * Analyse générée en temps réel par Gemini - Modèle Flash Preview
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
