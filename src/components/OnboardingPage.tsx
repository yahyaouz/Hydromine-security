import React, { useState } from "react";
import { User, Briefcase, MapPin, Loader2, LogOut } from "lucide-react";
import { motion } from "motion/react";
import bannerExcellence from "../assets/images/Banner excellence.jpg";

interface OnboardingPageProps {
  fbUser: any;
  onComplete: (details: { name: string; fonction: string; site: string }) => void;
  onCancel: () => void;
}

export function OnboardingPage({ fbUser, onComplete, onCancel }: OnboardingPageProps) {
  const [name, setName] = useState(fbUser.displayName || "");
  const [fonction, setFonction] = useState("Responsable de chantier");
  const [site, setSite] = useState("SMI");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fonctions = [
    "Responsable de chantier",
    "Secrétaire de chantier",
    "Animateur de sécurité",
    "Responsable de secteur"
  ];

  const chantiers = [
    "SMI",
    "KOUDIA",
    "OUMEJRANE",
    "OUANSIMI",
    "BOU-AZZER",
    "ADMINISTRATION"
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Veuillez saisir votre nom et prénom.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      onComplete({ name: name.trim(), fonction, site });
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-805">
      <div className="absolute inset-0 bg-radial-gradient from-sky-400/5 via-transparent to-transparent pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[2.5rem] border border-slate-200/60 p-8 md:p-10 shadow-xl max-w-md w-full relative overflow-hidden"
      >
        {/* Decorative background flair */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-sky-500/10 to-transparent pointer-events-none rounded-bl-3xl" />
        
        {/* Header Segment with Logo */}
        <div 
          className="flex flex-col items-center text-center -mx-8 -mt-8 md:-mx-10 md:-mt-10 p-8 pb-8 border-b border-slate-700/50 relative overflow-hidden text-white"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.85), rgba(30, 41, 59, 0.92)), url(${bannerExcellence})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="w-20 h-20 mb-4 select-none flex items-center justify-center p-1 bg-white/90 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg">
            <img 
              src="/logo.png" 
              alt="Excellence Corporate Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <h2 className="text-[14px] font-black uppercase tracking-widest text-[#E82127]">
            HYDRO<span className="text-amber-400">MINES</span>
          </h2>
          <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-slate-200 font-bold mt-1">
            Finaliser votre inscription
          </span>
          <p className="text-xs text-slate-200 mt-3 max-w-xs font-semibold">
            Veuillez renseigner les informations de votre profil HSE pour soumettre votre demande d'habilitation.
          </p>
        </div>

        {/* Errors view */}
        {error && (
          <div className="mt-4 p-3 bg-red-50 text-red-700 text-xs font-semibold rounded-xl flex items-center gap-2 border border-red-100">
            <span className="w-1.5 h-1.5 bg-red-600 rounded-full shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Onboarding Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Email Readonly text */}
          <div className="space-y-1">
            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Adresse Email</span>
            <input 
              type="text" 
              readOnly 
              value={fbUser.email || ""} 
              className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-semibold text-slate-500 cursor-not-allowed uppercase outline-none"
            />
          </div>

          {/* Name Input */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Nom et prénom</span>
              <span className="text-[8px] text-red-505 font-black uppercase font-mono">* Requis</span>
            </div>
            <div className="relative">
              <div className="absolute left-4 top-3.5 text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input 
                type="text"
                placeholder="Ex. Yahya Ouzrirou"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#E82127]/50 focus:bg-white rounded-xl pl-11 pr-4 py-3.5 text-xs font-bold text-slate-800 transition-all outline-none"
                required
              />
            </div>
          </div>

          {/* Fonction selector */}
          <div className="space-y-1">
            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Fonction HSE</span>
            <div className="relative">
              <div className="absolute left-4 top-3.5 text-slate-400">
                <Briefcase className="w-4 h-4" />
              </div>
              <select
                value={fonction}
                onChange={(e) => setFonction(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#E82127]/50 focus:bg-white rounded-xl pl-11 pr-4 py-3.5 text-xs font-bold text-slate-800 transition-all outline-none cursor-pointer appearance-none"
              >
                {fonctions.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Site selection */}
          <div className="space-y-1">
            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Chantier Affecté</span>
            <div className="relative">
              <div className="absolute left-4 top-3.5 text-slate-400">
                <MapPin className="w-4 h-4" />
              </div>
              <select
                value={site}
                onChange={(e) => setSite(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#E82127]/50 focus:bg-white rounded-xl pl-11 pr-4 py-3.5 text-xs font-bold text-slate-800 transition-all outline-none cursor-pointer appearance-none"
              >
                {chantiers.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col gap-3 pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-slate-900 border border-transparent hover:bg-slate-800 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                "Soumettre la demande d'accès"
              )}
            </button>

            <button
              type="button"
              onClick={onCancel}
              className="w-full py-3.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-2xl text-[9px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Retour à l'accueil (Login)
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
