import React from "react";
import { EXIGENCES_HORS_METIER, LIBELLE_DECISION } from "../constants/horsMetier";

// Exigences hors métier ou non applicables, avec leur justification (sous-onglet de Certification ISO)
export function ApplicabilitePanel({ teslaMode }: { teslaMode?: boolean }) {
  const normes = Array.from(new Set(EXIGENCES_HORS_METIER.map(e => e.norme)));
  const card = teslaMode ? "bg-slate-800/40 border-slate-700/50 text-slate-100" : "bg-white border-gray-100 text-slate-800 shadow-sm";
  return (
    <div className="space-y-6 animate-fadeIn" data-testid="applicabilite-panel">
      <div className={`p-5 rounded-3xl border ${card}`}>
        <p className="text-sm font-black uppercase tracking-wider">Exigences hors métier, non applicables ou selon le contrat</p>
        <p className={`text-xs mt-1 ${teslaMode ? "text-slate-400" : "text-slate-500"}`}>
          Hydromines réalise des travaux souterrains (forage de galeries, tir, marinage, soutènement) pour le donneur d'ordre, sans produit conçu, vendu ou livré.
          Chaque justification ci-dessous doit aussi être écrite dans le document cité en preuve.
        </p>
      </div>
      {normes.map(norme => (
        <div key={norme} className={`p-5 rounded-3xl border ${card}`}>
          <p className="text-xs font-black uppercase tracking-widest text-[#B8960C] mb-3">{norme}</p>
          <div className="space-y-3">
            {EXIGENCES_HORS_METIER.filter(e => e.norme === norme).map(e => (
              <div key={norme + e.clause} data-testid="applicabilite-ligne" className={`p-4 rounded-2xl border ${teslaMode ? "border-slate-700" : "border-slate-100 bg-slate-50/60"}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-black font-mono">{e.clause}</span>
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${e.decision === 'HORS_METIER' ? 'bg-amber-100 text-amber-800' : e.decision === 'SELON_CONTRAT' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                    {LIBELLE_DECISION[e.decision]}
                  </span>
                  {e.aConfirmerParChantier && (
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">À confirmer site par site</span>
                  )}
                </div>
                <p className="text-xs font-semibold mt-2">{e.exigence}</p>
                <p className={`text-xs mt-1 ${teslaMode ? "text-slate-300" : "text-slate-600"}`}>{e.explication}</p>
                <p className={`text-[10px] mt-2 font-bold ${teslaMode ? "text-slate-400" : "text-slate-500"}`}>Preuve : {e.preuve} (Gestion Documentaire)</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
