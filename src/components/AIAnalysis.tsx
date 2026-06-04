import React, { useState } from 'react';
import { Sparkles, Loader2, BrainCircuit, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/db';

export function AIAnalysis() {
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
    <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl overflow-hidden relative group">
      <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
        <BrainCircuit className="w-32 h-32" />
      </div>

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-hydro/20 rounded-xl">
              <Sparkles className="w-6 h-6 text-hydro animate-pulse" />
            </div>
            <h2 className="text-2xl font-black tracking-tighter uppercase italic">Gemini Safety Intelligence</h2>
          </div>
          <p className="text-slate-400 text-sm max-w-xl">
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
            className="mt-8 pt-8 border-t border-slate-800 space-y-6"
          >
            <div className="prose prose-invert max-w-none">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
                  <div className="flex items-center gap-2 mb-4 text-hydro font-bold uppercase text-xs tracking-widest">
                    <TrendingUp className="w-4 h-4" /> Résumé Stratégique
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed font-medium">
                    {analysis.split('2.')[0].replace('1.', '').trim()}
                  </p>
                </div>

                <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
                  <div className="flex items-center gap-2 mb-4 text-amber-400 font-bold uppercase text-xs tracking-widest">
                    <AlertTriangle className="w-4 h-4" /> Risques Majeurs
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed font-medium">
                    {analysis.split('3.')[0].split('2.')[1]?.trim()}
                  </p>
                </div>

                <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
                  <div className="flex items-center gap-2 mb-4 text-emerald-400 font-bold uppercase text-xs tracking-widest">
                    <CheckCircle2 className="w-4 h-4" /> Recommandations
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed font-medium">
                    {analysis.split('3.')[1]?.trim()}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end">
              <p className="text-[10px] text-slate-500 font-black italic">
                * Analyse générée en temps réel par Gemini - Modèle Flash Preview
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
