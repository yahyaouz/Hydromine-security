import React, { useState } from "react";
import { db } from "../lib/db";
import { 
  AlertCircle,
  Eye,
  ShieldAlert
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import arrierePlan from "../assets/images/arriere_plan.png";

interface LoginPageProps {
  deactivatedError: string | null;
  authError: string | null;
  setAuthError: (err: string | null) => void;
}

export function LoginPage({ deactivatedError, authError, setAuthError }: LoginPageProps) {
  const [loading, setLoading] = useState(false);
  const [errMessage, setErrMessage] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrMessage(null);
    setAuthError(null);
    try {
      await db.login();
    } catch (err: any) {
      console.error(err);
      setErrMessage(err.message || "Échec de l'authentification Google.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setErrMessage(null);
    setAuthError(null);
    const demoEmail = "visiteur@hydromines.com";
    const demoPass = "visiteur123";
    try {
      // Attempt login
      await db.loginWithEmail(demoEmail, demoPass);
    } catch (loginErr: any) {
      console.log("Demo user not found, auto-registering account...", loginErr);
      try {
        // Auto register if user does not exist in backend schema
        await db.registerWithEmail(demoEmail, demoPass, "Visiteur Démo", "SMI");
      } catch (regErr: any) {
        console.error("Auto registration failed: ", regErr);
        setErrMessage("Impossible d'initier la session Démo automatique.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      id="login-page-root" 
      className="min-h-screen bg-white flex relative font-sans text-slate-800 overflow-hidden"
    >
      {/* 
        ========================================================================
        FULL BLEED BACKGROUND IMAGE: Occupies 100% width and height of the page.
        This guarantees the image spreads completely across the background, 
        leaving absolutely no gaps or white borders.
        ========================================================================
      */}
      <div 
        className="absolute inset-0 w-full h-full bg-cover bg-center select-none pointer-events-none hidden md:block"
        style={{ backgroundImage: `url(${arrierePlan})` }}
      />

      {/* 
        ========================================================================
        PERFECT MULTI-ZONE GRADIENT OVERLAY:
        1. Left Edge Slate Tint (0% - 30%): Deep slate tint to render white HSE 
           typography with absolute contrast and high-end legibility.
        2. Neutral Central View (30% - 50%): Maintains natural image colors.
        3. Faded Feather (50% - 75%): Transition zones to fade out the image.
        4. Solid Polar Shield (80% - 100%): Solid pure white where the login panel 
           sits. This permanently kills any visible edge line or visual gap!
        ========================================================================
      */}
      <div 
        className="absolute inset-0 w-full h-full pointer-events-none hidden md:block"
        style={{
          background: "linear-gradient(to right, rgba(15, 23, 42, 0.35) 0%, rgba(15, 23, 42, 0.05) 25%, rgba(255, 255, 255, 0) 45%, rgba(255, 255, 255, 0.35) 60%, rgba(255, 255, 255, 0.95) 75%, rgba(255, 255, 255, 1) 80%, rgba(255, 255, 255, 1) 100%)"
        }}
      />

      {/* 
        ========================================================================
        FLOATING TYPOGRAPHY OVERLAYS:
        Positioned relative to the viewport stack to keep them exactly aligned 
        on the visual canvas.
        ========================================================================
      */}
      <div className="absolute inset-0 w-full h-full pointer-events-none hidden md:block">
        {/* TOP LEFT BRANDING & SLOGAN GROUP (Matches exact screenshot layout) */}
        <div className="absolute top-10 left-12 flex flex-col pointer-events-auto select-text">
          <div className="text-[22px] font-black uppercase tracking-tighter leading-none select-none text-white drop-shadow-md">
            <span className="text-[#0ea5e9] pr-0.5 font-extrabold">HYDRO</span>
            <span className="text-[#e22d30] font-extrabold">MINES</span>
          </div>
          <span className="text-[9px] uppercase tracking-[0.2em] font-mono text-white/90 font-bold mt-1 drop-shadow-sm">
            MINES — EAU — ENVIRONNEMENT
          </span>
        </div>

        {/* BOTTOM LEFT DISPLAY TYPOGRAPHY GROUP (High contrast layout matching the screenshot) */}
        <div className="absolute bottom-16 left-12 max-w-xl pointer-events-auto select-text">
          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.25em] font-mono block mb-2 drop-shadow-sm">
            HYDROMINES &nbsp;|&nbsp; HEALTH, SAFETY, ENVIRONMENT
          </span>
          <div className="space-y-0.5 select-none">
            <h1 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight drop-shadow-lg leading-none">
              L'EXCELLENCE HSE,
            </h1>
            <h2 className="text-4xl lg:text-5xl font-black text-[#0ea5e9] uppercase tracking-tight drop-shadow-lg leading-none">
              SANS COMPROMIS.
            </h2>
          </div>
          <p className="text-xs text-slate-200 mt-4 leading-relaxed font-medium drop-shadow-sm max-w-sm">
            Supervision intelligente, audits en temps réel et outils prédictifs HSE de pointe.
          </p>
        </div>
      </div>

      {/* Non-interactive layout spacer on desktop */}
      <div className="hidden md:block md:w-[80%] pointer-events-none" />

      {/* 
        ========================================================================
        RIGHT PANEL: Exactly 20% width on desktop, clean structured card
        and corporate identity elements aligned perfectly.
        ========================================================================
      */}
      <div className="w-full md:w-[20%] h-screen bg-white flex flex-col justify-between p-6 md:p-8 overflow-y-auto relative z-10 border-none shadow-none items-center text-center">
        
        {/* TOP SEGMENT: Logo & Slogan Title */}
        <div className="w-full flex flex-col items-center pt-8">
          {/* Official HydroMines Visual Badge Circular seal */}
          <div className="w-24 h-24 mb-4 select-none flex items-center justify-center relative">
            <img 
              src="/logo.png" 
              alt="HydroMines Corporate Logo" 
              className="w-full h-full object-contain"
            />
          </div>

          {/* Styled Espace Title: Light-grey spaced uppercase text */}
          <h2 className="text-[#bebdbd] text-base md:text-lg font-black uppercase tracking-[0.2em] select-none">
            ESPACE SÉCURITÉ
          </h2>

          <p className="text-[10px] text-slate-500 font-bold leading-normal mt-2.5 max-w-[220px]">
            Supervision des risques, audit de terrain, et conformité opérationnelle Hydromines.
          </p>
        </div>

        {/* MIDDLE SEGMENT: Auth buttons and compliance tags */}
        <div className="w-full space-y-5 my-6 flex flex-col items-center">
          
          {/* Notifications and Error Banners inside right card */}
          <AnimatePresence mode="wait">
            {deactivatedError && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full p-3 bg-red-50 border border-red-100 text-red-950 text-left rounded-xl flex items-start gap-2"
              >
                <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold text-[9px] uppercase tracking-wider block">Compte désactivé</strong>
                  <p className="text-[9px] font-semibold">{deactivatedError}</p>
                </div>
              </motion.div>
            )}

            {(authError || errMessage) && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full p-3 bg-amber-50 border border-amber-100 text-slate-700 text-left rounded-xl flex items-start gap-2 animate-pulse"
              >
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold text-[9px] uppercase tracking-wider block">Alerte d'accès</strong>
                  <p className="text-[9px] font-semibold">{authError || errMessage}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* INTERACTIVE ACTION BUTTON 1: CONNEXION GOOGLE AUTH */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full max-w-xs py-3 px-4 bg-white border border-black hover:bg-slate-50 text-black rounded-lg text-[10px] uppercase font-black tracking-widest flex items-center justify-center gap-3 transition-all cursor-pointer active:scale-95"
          >
            {loading ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                Vérification...
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.53-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-8.87z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.11 0-5.74-2.11-6.68-4.96H1.21v3.15C3.18 21.88 7.39 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.32 14.24c-.24-.72-.38-1.5-.38-2.3s.14-1.57.38-2.3V6.49H1.21C.44 8.04 0 9.77 0 11.6s.44 3.56 1.21 5.11l4.11-3.47z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0 7.39 0 3.18 2.12 1.21 5.49l4.11 3.47c.94-2.85 3.57-4.96 6.68-4.96z"/>
                </svg>
                Connexion Google Auth
              </>
            )}
          </button>

          {/* SÉCURITÉ CLOUD CERTIFIÉE Green Indicator Badges */}
          <div className="pt-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#f0fdf4] text-[#16a34a] text-[8px] font-extrabold uppercase rounded-full select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-ping" />
              Sécurité Cloud Certifiée
            </span>
          </div>

          {/* Privacy Protocol info lines */}
          <div className="pt-2 text-center w-full">
            <p className="text-[8.5px] text-slate-400 italic leading-snug max-w-[210px] mx-auto select-none">
              Chiffrement de bout en bout opéré via le protocole sécurisé Google OAuth 2.0.
            </p>
            <div className="flex items-center gap-1 justify-center mt-3 select-none">
              <span className="w-2 h-px bg-slate-200" />
              <span className="text-[7.5px] tracking-wider text-slate-400 font-bold uppercase font-mono">
                Norme ISO 27001 &amp; SOC 2 Compliant
              </span>
              <span className="w-2 h-px bg-slate-200" />
            </div>
          </div>
        </div>

        {/* BOTTOM SEGMENT: Active Supervisor Monitoring and corporate footer */}
        <div className="w-full flex flex-col items-center pb-4">
          
          <span className="text-[8.5px] uppercase tracking-wider font-bold text-slate-400 font-mono block mb-2.5 select-none">
            SITES SOUS SUPERVISION ACTIVE
          </span>

          {/* Horizontal list of connected monitoring sites */}
          <div className="flex flex-wrap gap-1.5 justify-center max-w-[240px] mb-6 select-none">
            {["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"].map((site) => (
              <span 
                key={site} 
                className="px-2 py-0.5 border border-slate-100 bg-slate-50 text-slate-500 font-mono text-[7.5px] font-extrabold rounded-md flex items-center gap-1"
              >
                <span className="w-1 h-1 rounded-full bg-[#10b981]" />
                {site}
              </span>
            ))}
          </div>

          {/* Legal Footer Stamp details */}
          <div className="pt-3 border-t border-slate-100/80 w-full select-none">
            <span className="text-[8px] tracking-widest text-[#94a3b8] font-bold uppercase">
              © 2026 HYDROMINES. Tous droits réservés.
            </span>
            <span className="text-[7px] text-[#b9c4d2] uppercase font-mono tracking-wide block mt-1">
              Système de Supervision HSE &amp; Gestion de Sécurité
            </span>
          </div>

        </div>

      </div>
    </div>
  );
}
