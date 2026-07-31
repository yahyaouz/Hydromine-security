import React from "react";
import { Clock, LogOut, ShieldAlert, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import bannerExcellence from "../assets/images/Banner excellence.jpg";

interface PendingApprovalPageProps {
  accountDetails: any;
  onCancel: () => void;
}

export function PendingApprovalPage({ accountDetails, onCancel }: PendingApprovalPageProps) {
  const isRejected = accountDetails?.rejected === true;
  const accountName = accountDetails?.name || "Collaborateur Excellence";
  const accountFonction = accountDetails?.fonction || "Poste indéterminé";
  const accountSite = accountDetails?.site || "Chantier d'affectation";
  const accountEmail = accountDetails?.email || "";

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-800">
      <div className={`absolute inset-0 bg-radial-gradient ${isRejected ? 'from-red-500/5' : 'from-amber-500/5'} via-transparent to-transparent pointer-events-none`} />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`bg-white rounded-[2.5rem] border ${isRejected ? 'border-red-200' : 'border-amber-200'} p-8 md:p-10 shadow-2xl max-w-md w-full relative text-center`}
      >
        {/* Top visual Amber/Red Warning strip */}
        <div className={`absolute top-0 inset-x-0 h-2.5 bg-gradient-to-r ${isRejected ? 'from-red-500 via-red-600 to-rose-700' : 'from-amber-400 via-amber-500 to-[#E82127]'}`} />

        {/* Corporate Seal Badge Logo Header Banner */}
        <div 
          className="flex flex-col items-center text-center -mx-8 -mt-8 md:-mx-10 md:-mt-10 p-8 pb-6 border-b border-slate-700/50 relative overflow-hidden text-white rounded-t-[2.5rem] mb-6"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.85), rgba(30, 41, 59, 0.92)), url(${bannerExcellence})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className={`w-20 h-20 mx-auto mb-3 select-none flex items-center justify-center p-2 ${isRejected ? 'bg-red-950/60' : 'bg-amber-950/60'} rounded-3xl border ${isRejected ? 'border-red-500/30' : 'border-amber-500/30'} relative backdrop-blur-sm`}>
            <img 
              src="/logo.png" 
              alt="Excellence Corporate Logo" 
              className="w-full h-full object-contain"
            />
            <div className={`absolute -bottom-1 -right-1 p-1 ${isRejected ? 'bg-red-600' : 'bg-[#E82127]'} rounded-lg shadow text-white`}>
              <Clock className="w-3.5 h-3.5 animate-pulse" />
            </div>
          </div>

          <h2 className="text-[15px] font-black uppercase tracking-widest text-[#E82127] mb-1">
            HYDROMINES HSE
          </h2>
        </div>
        
        {isRejected ? (
          <span className="inline-block px-3 py-1 bg-red-50 text-red-800 rounded-full text-[9px] font-mono font-black uppercase tracking-wider mb-5 border border-red-100">
            DEMANDE D'ACCÈS REFUSÉE
          </span>
        ) : (
          <span className="inline-block px-3 py-1 bg-amber-50 text-amber-800 rounded-full text-[9px] font-mono font-black uppercase tracking-wider mb-5 border border-amber-100">
            Demande d'activation en suspens
          </span>
        )}

        {/* High-Contrast Main Notification Message */}
        <div className="bg-slate-50 border border-slate-150 p-5 rounded-2xl text-left space-y-3 mb-6">
          {isRejected ? (
            <>
              <div className="flex items-start gap-2.5 text-slate-700">
                <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-bold leading-normal text-red-700">
                    Votre demande d'inscription a été refusée.
                  </p>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                    Pour des raisons de de haute sécurité minière ou d'habilitation, l'administrateur a rejeté votre demande de création de compte.
                  </p>
                </div>
              </div>
              <div dir="rtl" className="text-right border-t border-slate-100 pt-3 mt-3">
                <p className="text-xs font-bold text-red-650 font-sans leading-relaxed">
                  تم رفض طلبكم للولوج إلى منصة EXCELLENCE من طرف إدارة السلامة لعدم تمثيل معايير رخصة الدخول والمسؤولية الأمنية بالحفر والمناجم.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-2.5 text-slate-700">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <p className="text-xs font-bold leading-normal">
                  Votre demande d'inscription à la plateforme Excellence HSE a bien été enregistrée.
                </p>
              </div>
              <div className="flex items-start gap-2.5 text-slate-700 border-t border-slate-100 pt-3">
                <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <p className="text-xs font-medium text-slate-650 leading-relaxed">
                  Pour des raisons de haute sécurité minière, vous devez attendre que l'administrateur de l'application approuve votre inscription avant de pouvoir naviguer.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Summary of their registered profile block */}
        {!isRejected && (
          <div className="border border-slate-100 rounded-2xl p-4 text-left text-[11px] space-y-2 mb-8 bg-slate-50/40">
            <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-2 font-mono border-b border-slate-100 pb-1">
              Informations Enregistrées :
            </h4>
            <div className="flex justify-between items-center py-0.5">
              <span className="text-slate-400 font-semibold uppercase">Nom & Prénom</span>
              <span className="font-bold text-slate-800 text-right">{accountName}</span>
            </div>
            <div className="flex justify-between items-center py-0.5">
              <span className="text-slate-400 font-semibold uppercase">Adresse Email</span>
              <span className="font-mono font-semibold text-slate-600 text-right">{accountEmail}</span>
            </div>
            <div className="flex justify-between items-center py-0.5">
              <span className="text-slate-400 font-semibold uppercase">Fonction HSE</span>
              <span className="font-bold text-slate-800 text-right bg-blue-50 text-blue-800 px-2.5 py-0.5 rounded-lg border border-blue-100">{accountFonction}</span>
            </div>
            <div className="flex justify-between items-center py-0.5">
              <span className="text-slate-400 font-semibold uppercase">Site Minier</span>
              <span className="font-black text-slate-800 text-right font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg">{accountSite}</span>
            </div>
          </div>
        )}

        {/* Principal Action Button: RETOUR VERS L'ACCEUIL */}
        <button
          type="button"
          onClick={onCancel}
          className="w-full py-4 bg-slate-900 border border-transparent hover:bg-slate-800 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 cursor-pointer font-mono"
        >
          <LogOut className="w-3.5 h-3.5" />
          {isRejected ? "RETOUR AU LOGIN" : "RETOUR VERS L'ACCUEIL (LOGIN)"}
        </button>
      </motion.div>
    </div>
  );
}
