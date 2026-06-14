import React from "react";
import { Clock, LogOut, ShieldAlert, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";

interface PendingApprovalPageProps {
  accountDetails: any;
  onCancel: () => void;
}

export function PendingApprovalPage({ accountDetails, onCancel }: PendingApprovalPageProps) {
  const accountName = accountDetails?.name || "Collaborateur HydroMines";
  const accountFonction = accountDetails?.fonction || "Poste indéterminé";
  const accountSite = accountDetails?.site || "Chantier d'affectation";
  const accountEmail = accountDetails?.email || "";

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-800">
      <div className="absolute inset-0 bg-radial-gradient from-amber-500/5 via-transparent to-transparent pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[2.5rem] border border-amber-200 p-8 md:p-10 shadow-2xl max-w-md w-full relative text-center"
      >
        {/* Top visual Amber Warning strip */}
        <div className="absolute top-0 inset-x-0 h-2.5 bg-gradient-to-r from-amber-400 via-amber-500 to-[#E82127]" />

        {/* Corporate Seal Badge Logo */}
        <div className="w-24 h-24 mx-auto mb-6 select-none flex items-center justify-center p-2 bg-amber-50/50 rounded-3xl border border-amber-100 relative">
          <img 
            src="/logo.png" 
            alt="HydroMines Corporate Logo" 
            className="w-full h-full object-contain"
          />
          <div className="absolute -bottom-1 -right-1 p-1 bg-[#E82127] rounded-lg shadow text-white">
            <Clock className="w-3.5 h-3.5 animate-pulse" />
          </div>
        </div>

        {/* Header Alert Notification */}
        <h2 className="text-[15px] font-black uppercase tracking-widest text-[#E82127] mb-1">
          HÉDROMINES HSE
        </h2>
        <span className="inline-block px-3 py-1 bg-amber-50 text-amber-800 rounded-full text-[9px] font-mono font-black uppercase tracking-wider mb-5 border border-amber-100">
          Demande d'activation en suspens
        </span>

        {/* High-Contrast Main Notification Message */}
        <div className="bg-slate-50 border border-slate-150 p-5 rounded-2xl text-left space-y-3 mb-6">
          <div className="flex items-start gap-2.5 text-slate-700">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <p className="text-xs font-bold leading-normal">
              Votre demande d'inscription à la plateforme HydroMines HSE a bien été enregistrée.
            </p>
          </div>
          <div className="flex items-start gap-2.5 text-slate-700 border-t border-slate-100 pt-3">
            <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs font-medium text-slate-650 leading-relaxed">
              Pour des raisons de haute sécurité minière, vous devez attendre que l'administrateur de l'application approuve votre inscription avant de pouvoir naviguer.
            </p>
          </div>
        </div>

        {/* Summary of their registered profile block */}
        <div className="border border-slate-100 rounded-2xl p-4 text-left text-[11px] space-y-2 mb-8 bg-slate-50/40">
          <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-2 font-mono border-b border-slate-100 pb-1">
            Informations Enregistrées :
          </h4>
          <div className="flex justify-between items-center py-0.5">
            <span className="text-slate-400 font-semibold uppercase">Nom & Prénom</span>
            <span className="font-bold text-slate-805 text-right">{accountName}</span>
          </div>
          <div className="flex justify-between items-center py-0.5">
            <span className="text-slate-400 font-semibold uppercase">Adresse Email</span>
            <span className="font-mono font-semibold text-slate-650 text-right">{accountEmail}</span>
          </div>
          <div className="flex justify-between items-center py-0.5">
            <span className="text-slate-400 font-semibold uppercase">Fonction HSE</span>
            <span className="font-bold text-slate-805 text-right bg-blue-50 text-blue-800 px-2.5 py-0.5 rounded-lg border border-blue-105">{accountFonction}</span>
          </div>
          <div className="flex justify-between items-center py-0.5">
            <span className="text-slate-400 font-semibold uppercase">Site Minier</span>
            <span className="font-black text-slate-850 text-right font-mono bg-slate-105 text-slate-700 px-2 py-0.5 rounded-lg">{accountSite}</span>
          </div>
        </div>

        {/* Principal Action Button: RETOUR VERS L'ACCEUIL */}
        <button
          type="button"
          onClick={onCancel}
          className="w-full py-4 bg-slate-900 border border-transparent hover:bg-slate-800 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 cursor-pointer font-mono"
        >
          <LogOut className="w-3.5 h-3.5" />
          RETOUR VERS L'ACCUEIL (LOGIN)
        </button>
      </motion.div>
    </div>
  );
}
