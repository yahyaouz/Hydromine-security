import React, { useState } from "react";
import { db } from "../lib/db";
import { 
  AlertCircle,
  Eye,
  ShieldAlert
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import arrierePlan from "../assets/images/arriere_plan.webp";
import excellenceLogo from "../assets/images/excellence_logo.webp";
import excellenceBouton from "../assets/images/Excellence_bouton.jpeg";
import bannerExcellence from "../assets/images/Banner excellence.jpg";

interface LoginPageProps {
  deactivatedError: string | null;
  authError: string | null;
  setAuthError: (err: string | null) => void;
}

export function LoginPage({ deactivatedError, authError, setAuthError }: LoginPageProps) {
  const [loading, setLoading] = useState(false);
  const [errMessage, setErrMessage] = useState<string | null>(null);

  const isUnauthorizedDomain = 
    (authError && authError.includes("unauthorized-domain")) || 
    (errMessage && errMessage.includes("unauthorized-domain"));

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrMessage(null);
    setAuthError(null);
    try {
      await db.login();
    } catch (err: any) {
      console.error("[Login Error]", err);
      let friendlyMsg = err.message || "Échec de l'authentification Google.";
      if (err.code === "auth/popup-closed-by-user" || err?.message?.includes("popup-closed")) {
        friendlyMsg = "La fenêtre d'authentification a été fermée avant la finalisation de la connexion.";
      } else if (err.code === "auth/unauthorized-domain" || err?.message?.includes("unauthorized-domain")) {
        friendlyMsg = "Le domaine actuel n'est pas autorisé dans votre console Firebase (unauthorized-domain).";
      } else if (err.code === "auth/network-request-failed" || err?.message?.includes("network")) {
        friendlyMsg = "Erreur de connexion réseau. Veuillez vérifier votre accès Internet et réessayer.";
      } else if (err.code === "auth/cancelled-popup-request") {
        friendlyMsg = "Une autre requête d'authentification est déjà en cours.";
      }
      setErrMessage(friendlyMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      id="login-page-root" 
      className="min-h-screen relative w-full flex items-center justify-center md:justify-end font-sans text-slate-800 overflow-hidden bg-slate-950 px-4 sm:px-6 md:pr-12 lg:pr-24"
    >
      {/* 
        ========================================================================
        FULL BLEED BACKGROUND IMAGE: Occupies 100% width and height of the page.
        This guarantees the image spreads completely across the background.
        ========================================================================
      */}
      <div 
        className="absolute inset-0 w-full h-full bg-cover bg-center select-none pointer-events-none"
        style={{ backgroundImage: `url(${arrierePlan})` }}
      />

      {/* 
        ========================================================================
        FLOATING TYPOGRAPHY OVERLAYS:
        Only rendered on md+ screens to avoid messy overlaps on small screens.
        ========================================================================
      */}
      <div className="absolute inset-0 w-full h-full pointer-events-none hidden md:block">
        {/* TOP LEFT BRANDING & SLOGAN GROUP */}
        <div 
          className="absolute top-10 left-12 flex flex-col pointer-events-auto select-text"
          style={{ textShadow: "0 2px 4px rgba(0, 0, 0, 0.9), 0 4px 12px rgba(0, 0, 0, 0.7)" }}
        >
          <div className="text-[22px] font-black uppercase tracking-tighter leading-none select-none text-white">
            <span className="text-[#D4AF37] font-extrabold font-black">EXCELLENCE</span>
          </div>
          <span className="text-[9px] uppercase tracking-[0.2em] font-mono text-white/90 font-bold mt-1">
            HEALTH, SAFETY, ENVIRONMENT
          </span>
        </div>
 
        {/* BOTTOM LEFT DISPLAY TYPOGRAPHY GROUP */}
        <div 
          className="absolute bottom-16 left-12 max-w-xl pointer-events-auto select-text"
          style={{ textShadow: "0 2px 8px rgba(0, 0, 0, 0.95), 0 4px 20px rgba(0, 0, 0, 0.8)" }}
        >
          <span className="text-[10px] font-bold text-slate-200 uppercase tracking-[0.25em] font-mono block mb-2">
            EXCELLENCE &nbsp;|&nbsp; HEALTH, SAFETY, ENVIRONMENT
          </span>
          <div className="space-y-1 select-none">
            <h1 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-none">
              L'EXCELLENCE HSE,
            </h1>
            <h2 className="text-4xl lg:text-5xl font-black text-[#D4AF37] uppercase tracking-tight leading-none">
              SANS COMPROMIS.
            </h2>
          </div>
          <p className="text-xs text-slate-100 mt-4 leading-relaxed font-semibold max-w-sm">
            Supervision intelligente, audits en temps réel et outils prédictifs HSE de pointe.
          </p>
        </div>
      </div>

      {/* 
        ========================================================================
        COMPACT FLOATING CARD: Centered vertically on the right.
        Maintains elegant rounded corners, deep shadow, glassmorphism backdrop blur
        and compact vertical layout.
        ========================================================================
      */}
      <div className="relative z-10 w-full max-w-[340px] bg-white rounded-[2rem] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] p-5 flex flex-col items-center text-center space-y-3.5 transition-all">
        
        {/* Custom keyframes style for right-to-left white light sweep effect on gold text & sun flare */}
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes glow-sweep-rtl {
            0% { background-position: 150% 0; }
            100% { background-position: -150% 0; }
          }
          .shine-gold-text {
            background: linear-gradient(to left, #D4AF37 0%, #D4AF37 35%, #ffffff 50%, #D4AF37 65%, #D4AF37 100%);
            background-size: 300% 100%;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            animation: glow-sweep-rtl 3.5s ease-in-out infinite;
          }
          @keyframes sun-flare-sweep {
            0% { transform: translateX(-120%) rotate(25deg); opacity: 0; }
            30% { opacity: 0.6; }
            60% { transform: translateX(120%) rotate(25deg); opacity: 0; }
            100% { transform: translateX(120%) rotate(25deg); opacity: 0; }
          }
          .sun-flare-effect {
            animation: sun-flare-sweep 4.5s ease-in-out infinite;
          }
        `}} />

        {/* 1. Logo Excellence (avec effet d'exposition solaire et éclat doré) */}
        <div className="w-[224px] h-[224px] select-none flex items-center justify-center relative group">
          {/* Halo d'exposition solaire / halo doré en arrière-plan */}
          <div className="absolute inset-2 rounded-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-amber-300/40 via-amber-400/15 to-transparent blur-2xl animate-pulse pointer-events-none" />
          
          {/* Éclats de rayons solaires doux (accent doré) */}
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_30%,_rgba(255,248,220,0.6)_0%,_transparent_60%)] pointer-events-none" />

          {/* Image du logo Excellence */}
          <img 
            src={excellenceLogo} 
            alt="Excellence Corporate Logo" 
            className="w-full h-full object-contain relative z-10 drop-shadow-[0_4px_12px_rgba(212,175,55,0.25)]"
          />

          {/* Balayage lumineux type reflet de soleil / diamant */}
          <div className="absolute inset-0 overflow-hidden rounded-full pointer-events-none z-20">
            <div className="w-12 h-[250%] bg-gradient-to-r from-transparent via-white/40 to-transparent absolute -top-[50%] left-0 sun-flare-effect" />
          </div>
        </div>

        {/* 2 & 3. Titre "ESPACE SÉCURITÉ" & Sous-titre */}
        <div className="flex flex-col items-center space-y-1.5 w-full">
          <h2 className="text-sm md:text-base font-black uppercase tracking-[0.2em] select-none shine-gold-text">
            ESPACE SÉCURITÉ
          </h2>

          <p className="text-[10px] text-slate-600 font-medium leading-normal max-w-[260px]">
            Supervision des risques, audit de terrain, et conformité opérationnelle Excellence.
          </p>
        </div>

        {/* Notifications and Error Banners */}
        <div className="w-full select-none">
          <AnimatePresence mode="wait">
            {deactivatedError && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full p-2.5 mb-1.5 bg-red-50/90 border border-red-100 text-red-950 text-left rounded-xl flex items-start gap-2"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold text-[8.5px] uppercase tracking-wider block">Compte désactivé</strong>
                  <p className="text-[8.5px] font-semibold leading-tight">{deactivatedError}</p>
                </div>
              </motion.div>
            )}

            {(authError || errMessage) && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full p-2.5 mb-1.5 bg-amber-50/95 border border-amber-200 text-slate-700 text-left rounded-xl flex items-start gap-2"
              >
                <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <div className="text-[8.5px] leading-tight space-y-1">
                  <strong className="font-bold uppercase tracking-wider block">Alerte d'accès</strong>
                  <p className="font-semibold">{authError || errMessage}</p>
                  
                  {isUnauthorizedDomain && (
                    <div className="mt-2 pt-2 border-t border-amber-200/60 text-slate-800 space-y-1 select-text">
                      <p className="font-bold text-slate-900 text-[9px]">🛠️ CORRECTION TECHNIQUE RECOMMANDÉE :</p>
                      <p>Veuillez autoriser le domaine actuel de votre application dans votre console Firebase :</p>
                      <code className="block bg-amber-100/90 px-1.5 py-0.5 rounded font-mono text-[8px] font-bold text-amber-950 break-all select-all border border-amber-200">
                        {window.location.hostname}
                      </code>
                      <p className="pt-0.5">
                        1. Allez sur <strong className="font-semibold text-slate-900">Console Firebase</strong> &gt; <strong className="font-semibold text-slate-900">Auth</strong> &gt; <strong className="font-semibold text-slate-900">Paramètres</strong> &gt; <strong className="font-semibold text-slate-900">Domaines autorisés</strong>.
                      </p>
                      <p>
                        2. Ajoutez le domaine ci-dessus et enregistrez.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 4. boutons de connexion & 5. Badge */}
        <div className="w-full flex flex-col items-center space-y-2">
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="group relative w-full py-2.5 px-4 rounded-xl text-[10px] uppercase font-black tracking-widest flex items-center justify-center transition-all cursor-pointer active:scale-[0.98] shadow-md overflow-hidden border border-amber-400/50 hover:border-amber-300 hover:shadow-lg"
            style={{
              backgroundImage: `url(${excellenceBouton})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            {/* Overlay translucide pour garantir la lisibilité optimale du texte */}
            <div className="absolute inset-0 bg-slate-950/25 group-hover:bg-slate-950/15 transition-all" />

            <span className="relative z-10 text-[#FFFDF5] text-shadow-sm flex items-center justify-center gap-2.5 font-black">
              {loading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-[#FFFDF5] border-t-transparent rounded-full animate-spin" />
                  Vérification...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 shrink-0 transition-all duration-700 ease-in-out group-hover:rotate-[360deg] group-hover:scale-[1.25] drop-shadow" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.53-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-8.87z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.11 0-5.74-2.11-6.68-4.96H1.21v3.15C3.18 21.88 7.39 24 12 24z"/>
                    <path fill="#FBBC05" d="M5.32 14.24c-.24-.72-.38-1.5-.38-2.3s.14-1.57.38-2.3V6.49H1.21C.44 8.04 0 9.77 0 11.6s.44 3.56 1.21 5.11l4.11-3.47z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0 7.39 0 3.18 2.12 1.21 5.49l4.11 3.47c.94-2.85 3.57-4.96 6.68-4.96z"/>
                  </svg>
                  <span>Connexion Google Auth</span>
                </>
              )}
            </span>
          </button>

          <div className="pt-0.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-600 text-[8px] font-extrabold uppercase rounded-full select-none shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              Sécurité Cloud Certifiée
            </span>
          </div>
        </div>

        {/* 6 & 7. Mentions de sécurité */}
        <div className="text-center w-full space-y-1 select-none">
          <p className="text-[8px] text-slate-500 italic leading-snug max-w-[210px] mx-auto">
            Chiffrement de bout en bout via le protocole sécurisé Google OAuth 2.0.
          </p>
          <div className="flex items-center gap-1 justify-center">
            <span className="w-1.5 h-0.5 bg-slate-200" />
            <span className="text-[7.5px] tracking-wider text-slate-500 font-bold uppercase font-mono">
              Norme ISO 27001 &amp; SOC 2 Compliant
            </span>
            <span className="w-1.5 h-0.5 bg-slate-200" />
          </div>
        </div>

        {/* Copyright / Pied de page */}
        <div className="pt-2.5 border-t border-slate-200/40 w-full select-none text-center">
          <span className="text-[7.5px] tracking-wider text-slate-400 font-bold uppercase block">
            © 2026 EXCELLENCE. TOUS DROITS RÉSERVÉS.
          </span>
          <span className="text-[6.5px] text-slate-300 uppercase font-mono tracking-wide block mt-0.5">
            Système de Supervision HSE &amp; Gestion de Sécurité
          </span>
        </div>

      </div>
    </div>
  );
}
