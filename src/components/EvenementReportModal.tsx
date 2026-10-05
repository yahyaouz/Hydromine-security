import React, { useState, useEffect, useRef } from "react";
import { 
  AlertTriangle, 
  MapPin, 
  User, 
  Mic, 
  Users, 
  Clock, 
  ShieldAlert, 
  FileText, 
  Settings, 
  Calendar, 
  Volume2, 
  Play, 
  Pause, 
  ClipboardCheck, 
  Download,
  Info,
  Archive,
  History,
  Phone,
  Briefcase,
  Layers,
  HeartPulse
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Evenement, Witness, EvenementLog } from "../types";
import { PDFDownloadLink } from "./PDFDownloadLink";

interface EvenementReportModalProps {
  item: Evenement;
  onClose: () => void;
  onEdit: () => void;
  isEditable: boolean;
  generatePDF: (item: Evenement) => any;
}

// Custom compact Audio Player for perfect reliability and speed
function CustomAudioPlayer({ src, label }: { src: string; label: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Reset player states when source changes
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, [src]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(err => {
        console.error("Audio play error:", err);
      });
    }
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    setCurrentTime(audioRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (!audioRef.current) return;
    setDuration(audioRef.current.duration || 0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return;
    const time = parseFloat(e.target.value);
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const formatAudioTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const downloadAudio = () => {
    const link = document.createElement("a");
    link.href = src;
    link.download = `${label.replace(/\s+/g, "_")}_audio_declaration.wav`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col gap-2 shadow-sm">
      <audio 
        ref={audioRef} 
        src={src} 
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
      />
      
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1">
          <Volume2 className="w-3.5 h-3.5 text-mines" /> {label}
        </span>
        <div className="flex gap-2">
          <button 
            onClick={downloadAudio}
            className="p-1 px-2.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-700 rounded-lg text-[8px] font-black uppercase tracking-wider flex items-center gap-1 transition-all"
            title="Télécharger l'enregistrement vocale"
          >
            <Download className="w-2.5 h-2.5" /> Charger .WAV
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={togglePlay}
          className={`w-9 h-9 flex items-center justify-center rounded-xl text-white transition-all shadow-sm ${isPlaying ? "bg-slate-950 scale-95" : "bg-mines hover:bg-red-600"}`}
        >
          {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
        </button>

        <div className="flex-1 flex flex-col gap-1">
          <input 
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1 bg-slate-200 accent-mines rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-[8px] font-bold text-slate-400 font-mono">
            <span>{formatAudioTime(currentTime)}</span>
            <span>{formatAudioTime(duration || 0)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function IshikawaVisual({ 
  matiere, 
  materiel, 
  milieu, 
  methode, 
  effet 
}: { 
  matiere?: string; 
  materiel?: string; 
  milieu?: string; 
  methode?: string; 
  effet: string 
}) {
  const has4M = (matiere && matiere.trim()) || (materiel && materiel.trim()) || (milieu && milieu.trim()) || (methode && methode.trim());
  if (!has4M) {
    return (
      <div className="bg-slate-50 border border-slate-200/60 p-6 rounded-[2rem] text-center text-slate-400 text-[10px] font-black uppercase tracking-wider">
        🌳 Ishikawa 4M : Aucun arbre des causes saisi pour cet événement.
      </div>
    );
  }

  return (
    <div className="bg-slate-900 text-white p-6 rounded-[2.5rem] border border-slate-950 shadow-inner space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black uppercase tracking-widest bg-rose-500/10 text-rose-400 px-3 py-1 rounded-full border border-rose-500/20">
            Diagramme d'Ishikawa 4M
          </span>
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Arbre des Causes</span>
        </div>
      </div>

      <div className="relative p-2 md:p-6 bg-slate-950/40 rounded-3xl border border-slate-800/60">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12 relative">
          
          {/* Central spine line - hidden on mobile */}
          <div className="hidden md:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] h-1 bg-rose-500/50 rounded-full">
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-rose-500 rotate-45 transform origin-center -mr-1 rounded-sm" />
          </div>

          {/* Quadrant 1: Matière (Top Left) */}
          <div className="relative space-y-2 border-l-2 border-t-2 border-dashed border-rose-500/30 pl-4 pt-3 rounded-tl-2xl">
            <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
              🌳 MATIÈRE (Produits, roches, gaz...)
            </span>
            <p className="text-xs text-slate-300 font-medium whitespace-pre-line leading-relaxed">
              {matiere || "Aucun facteur lié à la matière identifié."}
            </p>
          </div>

          {/* Quadrant 2: Matériel (Top Right) */}
          <div className="relative space-y-2 border-r-2 border-t-2 border-dashed border-amber-500/30 pr-4 pt-3 rounded-tr-2xl text-left md:text-right">
            <span className="text-[9px] font-black text-amber-400 uppercase tracking-widest flex items-center justify-start md:justify-end gap-1.5">
              🚜 MATÉRIEL (Outils, machines...)
            </span>
            <p className="text-xs text-slate-300 font-medium whitespace-pre-line leading-relaxed">
              {materiel || "Aucun facteur matériel ou technique identifié."}
            </p>
          </div>

          {/* Quadrant 3: Milieu (Bottom Left) */}
          <div className="relative space-y-2 border-l-2 border-b-2 border-dashed border-emerald-500/30 pl-4 pb-3 rounded-bl-2xl">
            <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
              🌌 MILIEU (Climat, ventilation...)
            </span>
            <p className="text-xs text-slate-300 font-medium whitespace-pre-line leading-relaxed">
              {milieu || "Aucun facteur environnemental identifié."}
            </p>
          </div>

          {/* Quadrant 4: Méthode (Bottom Right) */}
          <div className="relative space-y-2 border-r-2 border-b-2 border-dashed border-sky-500/30 pr-4 pb-3 rounded-br-2xl text-left md:text-right">
            <span className="text-[9px] font-black text-sky-400 uppercase tracking-widest flex items-center justify-start md:justify-end gap-1.5">
              🛡️ MÉTHODE (Procédures, purge...)
            </span>
            <p className="text-xs text-slate-300 font-medium whitespace-pre-line leading-relaxed">
              {methode || "Aucun facteur procédural ou méthodologique identifié."}
            </p>
          </div>

        </div>

        {/* Effet final */}
        <div className="mt-8 flex justify-center">
          <div className="bg-rose-500/10 border-2 border-rose-500 text-rose-300 px-5 py-3 rounded-2xl text-[10px] font-black uppercase text-center tracking-widest shadow-lg shadow-rose-950/25">
             EFFET : {effet}
          </div>
        </div>
      </div>
    </div>
  );
}

export function EvenementReportModal({ 
  item, 
  onClose, 
  onEdit, 
  isEditable,
  generatePDF
}: EvenementReportModalProps) {
  const [activeTab, setActiveTab] = useState<"rapport" | "sensibilisation" | "history">("rapport");

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative bg-white w-full max-w-4xl rounded-[2.5rem] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] border border-slate-100 flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 bg-slate-50 flex flex-col gap-4">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest bg-red-100 text-red-600 px-3 py-1 rounded-full border border-red-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" /> Enquête & Étude d'Accident
                </span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Site : {item.site}
                </span>
                {item.estLTA && (
                  <span className="text-[10px] font-black bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full border border-orange-200 uppercase">
                    LTA ({item.joursPerdus} Jours Perdus)
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-tight pt-1">
                Rapport d'Analyse : {item.prenom} {item.nom}
              </h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-500" /> Lieu : {item.localisation} • Enregistré le {item.date} à {item.heure}
              </p>
            </div>

            <button
              onClick={onClose}
              className="w-12 h-12 bg-white border border-slate-200 hover:border-slate-300 text-slate-800 rounded-2xl flex items-center justify-center font-black shadow-sm hover:shadow-md transition-all active:scale-95"
            >
              ✕
            </button>
          </div>

          {/* Sub Navigation */}
          <div className="flex border-b border-slate-200/50">
            <button
              onClick={() => setActiveTab("rapport")}
              className={`pb-3 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-all ${activeTab === "rapport" ? "border-mines text-mines" : "border-transparent text-slate-400"}`}
            >
              📋 Rapport & Analyse
            </button>
            <button
              onClick={() => setActiveTab("sensibilisation")}
              className={`pb-3 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-all ${activeTab === "sensibilisation" ? "border-mines text-mines" : "border-transparent text-slate-400"}`}
            >
              🛡️ Sensibilisation (EXCELLENCE)
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`pb-3 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-all ${activeTab === "history" ? "border-mines text-mines" : "border-transparent text-slate-400"}`}
            >
              ⏳ Historique ({item.history?.length || 0})
            </button>
          </div>
        </div>

        {/* Modal Scroll Content */}
        <div className="p-8 overflow-y-auto flex-1 space-y-6">
          <AnimatePresence mode="wait">
            {activeTab === "rapport" && (
              <motion.div
                key="rapport"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Information blocks row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Gravité card */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3 shadow-sm">
                    <div className={`p-3 rounded-xl ${item.gravite >= 3 ? "bg-red-500 text-white animate-pulse" : "bg-orange-500 text-white"}`}>
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Impact & Gravité</p>
                      <p className="text-xs font-black text-slate-900 uppercase">
                        Niveau {item.gravite} / 4 
                        <span className="text-[10px] text-slate-400 font-bold ml-1">
                          ({item.gravite === 1 ? "Bénin" : item.gravite === 2 ? "Modéré" : item.gravite === 3 ? "Grave" : "Critique"})
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Equipement card */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3 shadow-sm">
                    <div className="p-3 bg-slate-900 text-white rounded-xl">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Matériel / Équipement</p>
                      <p className="text-xs font-black text-slate-900 uppercase truncate max-w-[170px]">
                        {item.equipement || "Aucun équipement lié"}
                      </p>
                    </div>
                  </div>

                  {/* Statut card */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3 shadow-sm">
                    <div className={`p-3 rounded-xl text-white ${item.statut === "CLOTURE" ? "bg-emerald-500" : "bg-red-500"}`}>
                      <ClipboardCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Statut du Dossier</p>
                      <p className="text-xs font-black text-slate-900 uppercase">
                        {item.statut === "CLOTURE" ? "RÉSOLU & CLÔTURÉ" : "OUVERT / EN ENQUÊTE"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Physical Lesion Summary */}
                {(item.typeLesion || item.partieCorps) && (
                  <div className="bg-rose-50/50 border border-rose-100 p-5 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm animate-fade-in">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-red-600 text-white rounded-2xl shadow-md">
                        <HeartPulse className="w-5 h-5 animate-pulse" />
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-red-500 uppercase tracking-widest leading-none mb-1">
                          Conséquences Physiologiques
                        </p>
                        <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">
                          Diagnostic corporel & Localisation
                        </h4>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {item.typeLesion && (
                        <span className="text-[10px] font-black bg-white text-slate-850 border border-slate-200 px-3.5 py-1.5 rounded-full uppercase">
                           Blessure : {item.typeLesion}
                        </span>
                      )}
                      {item.partieCorps && (
                        <span className="text-[10px] font-black bg-white text-red-600 border border-red-100 px-3.5 py-1.5 rounded-full uppercase">
                          📍 Corps : {item.partieCorps}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Grid for Causes, Photo and Voice Dictation */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Left Column (Analyze Description) */}
                  <div className="md:col-span-7 space-y-6">
                    {/* Cause Directe block */}
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                        <span className="w-1.5 h-1.5 bg-red-500 rounded-full" /> Cause Directe de l'événement
                      </h4>
                      <div className="p-5 bg-white border border-slate-200 rounded-3xl shadow-sm text-xs font-bold text-slate-700 italic leading-relaxed">
                        "{item.causeDirecte || "Non spécifié"}"
                      </div>
                    </div>

                    {/* Cause Racine block */}
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                        <span className="w-1.5 h-1.5 bg-mines rounded-full" /> Cause Racine (Analyse Fondamentale)
                      </h4>
                      <div className="p-5 bg-white border border-slate-200 rounded-3xl shadow-sm text-xs font-medium text-slate-850 leading-relaxed">
                        {item.causeRacine || "En cours d'investigation par l'enquêteur HSE."}
                      </div>
                    </div>

                    {/* Voice facts record */}
                    {item.descriptionAudio ? (
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                          <Mic className="w-3.5 h-3.5 text-mines animate-pulse" /> Dictée Vocale des Faits (HSE)
                        </h4>
                        <CustomAudioPlayer 
                          src={item.descriptionAudio} 
                          label="Enregistrement audio des faits constatés" 
                        />
                      </div>
                    ) : (
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center gap-3">
                        <Info className="w-4 h-4 text-slate-400" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase">
                          Aucun enregistrement vocal attaché par l'animateur HSE.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Right Column (Photo Attachment) */}
                  <div className="md:col-span-5 space-y-4">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                      📸 Cliché de la situation
                    </h4>
                    {item.photo ? (
                      <div className="border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm relative group bg-black/5 flex items-center justify-center">
                        <img 
                          src={item.photo} 
                          alt="Preuve d'accident" 
                          referrerPolicy="no-referrer"
                          className="max-h-64 object-contain"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                          <p className="text-[9px] font-black uppercase text-white tracking-widest">Excellence Photo HSE</p>
                        </div>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-slate-200 p-12 rounded-[2rem] flex flex-col items-center justify-center text-center gap-2 bg-slate-50">
                        <AlertTriangle className="w-8 h-8 text-slate-300" />
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Aucune photo jointe</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Ishikawa 4M Cause Tree visual */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                    🌳 Arbre des Causes Ishikawa 4M (Facteurs d'accident)
                  </h4>
                  <IshikawaVisual 
                    matiere={item.ishikawaMatiere}
                    materiel={item.ishikawaMateriel}
                    milieu={item.ishikawaMilieu}
                    methode={item.ishikawaMethode}
                    effet={`Accident d'exposition de l'agent ${item.prenom} ${item.nom}`}
                  />
                </div>

                {/* Witness testimonies (Témoins) */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                    <Users className="w-4 h-4 text-mines" /> Déclarations des Témoins d'Accident / Enquêtes ({item.temoins?.length || 0})
                  </h4>

                  {item.temoins && item.temoins.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(item.temoins || []).map((temoin) => (
                        <div 
                          key={temoin.id} 
                          className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm space-y-4 relative overflow-hidden group/wit"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="text-[11px] font-black text-slate-850 uppercase flex items-center gap-1.5">
                                <User className="w-3.5 h-3.5 text-slate-400" /> {temoin.nomComplet}
                              </p>
                              <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mt-1">
                                {temoin.fonction} {temoin.matricule ? `• Matricule ${temoin.matricule}` : ""}
                              </p>
                            </div>
                            <span className="text-[8px] font-black bg-blue-50 text-blue-600 px-2 py-1 rounded-full border border-blue-100 uppercase tracking-wider">
                              {temoin.statut}
                            </span>
                          </div>

                          {temoin.telephone && (
                            <p className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                              <Phone className="w-3 h-3" /> {temoin.telephone}
                            </p>
                          )}

                          {temoin.audioDescription ? (
                            <div className="space-y-1 pt-1">
                              <CustomAudioPlayer 
                                src={temoin.audioDescription} 
                                label={`Témoignage oral - ${temoin.nomComplet}`} 
                              />
                            </div>
                          ) : (
                            <span className="text-[8px] font-bold text-slate-350 uppercase block pt-1 italic">
                              ⚠️ Déclaration audio non disponible ou manquante.
                            </span>
                          )}

                          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover/wit:opacity-10 transition-opacity">
                            <Users className="w-14 h-14" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="border border-slate-200/60 p-6 rounded-[2rem] text-center bg-slate-50 text-slate-400 text-[10px] font-medium">
                      Aucun témoin n'a été répertorié ou n'a fourni de déclaration pour cet événement.
                    </div>
                  )}
                </div>

                {/* Plan d'action Correctif (CAPA) */}
                {item.planAction && (
                  <div className="p-6 bg-slate-900 text-white rounded-[2rem] border border-slate-950 shadow-md space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-emerald-500/20 rounded-lg">
                          <ClipboardCheck className="w-4 h-4 text-emerald-400" />
                        </div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                          Plan d'Action Corrective Directe (CAPA)
                        </h4>
                      </div>
                      <span className={`text-[8px] font-black px-2.5 py-1 rounded-full border ${(item.planAction.statut as string) === "FAIT" || (item.planAction.statut as string) === "TERMINE" ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"}`}>
                        {(item.planAction.statut as string) === "FAIT" || (item.planAction.statut as string) === "TERMINE" ? "MESURE FAITE" : "ACTION RECOGNISÉE EN ATTENTE"}
                      </span>
                    </div>

                    <p className="text-xs font-bold leading-relaxed text-slate-200">
                      "{item.planAction.description}"
                    </p>

                    <div className="flex flex-wrap gap-4 pt-2 text-[9px] font-bold uppercase text-slate-400 tracking-wider border-t border-white/10">
                      <span className="flex items-center gap-1">
                        👤 Responsable : <strong className="text-white">{item.planAction.responsable}</strong>
                      </span>
                      <span className="flex items-center gap-1">
                        📅 Délai de réalisation : <strong className="text-white">{item.planAction.delai}</strong>
                      </span>
                    </div>
                  </div>
                )}

                {/* ISO 45001 §10.2 b & c : Analyse participative et revue du risque */}
                {(item.travailleursConsultes || item.risqueReevalueId) && (
                  <div className="p-5 bg-slate-50 border border-slate-200 rounded-3xl space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
                        <Users className="w-4 h-4" />
                      </div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-700">
                        Participation des Travailleurs & Revue du Risque (ISO 45001 §10.2 b & c)
                      </h4>
                    </div>

                    <div className="space-y-2 text-xs">
                      {item.travailleursConsultes && (
                        <div className="p-3 bg-white border border-slate-100 rounded-xl">
                          <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">
                            Travailleurs ayant participé à l'analyse (10.2 b)
                          </p>
                          <p className="font-semibold text-slate-800 mt-0.5">{item.travailleursConsultes}</p>
                        </div>
                      )}
                      {item.risqueReevalueId && (
                        <div className="p-3 bg-white border border-slate-100 rounded-xl">
                          <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">
                            Risque réévalué suite à l'événement (10.2 c)
                          </p>
                          <p className="font-semibold text-slate-800 mt-0.5">Identifiant du risque : {item.risqueReevalueId}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* Custom bilingual 4-step safety culture guidelines following HSE rule guidelines */}
            {activeTab === "sensibilisation" && (
              <motion.div
                key="sensibilisation"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="p-5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-3xl shadow-sm text-sm font-black flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-widest flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5" /> PLAN DE SENSIBILISATION CIBLÉ "ZÉRO ACCIDENT"
                  </span>
                  <span className="text-[10px] font-mono tracking-tighter">EXCELLENCE</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Arabic Abjad RTL Card with Morocco Mining dialect */}
                  <div className="bg-red-50/40 p-6 rounded-[2rem] border border-red-100 shadow-sm space-y-6" dir="rtl">
                    <h3 className="text-sm font-black text-red-700 pb-2 border-b border-red-200 uppercase tracking-wide">
                      التزام السلامة والصحة EXCELLENCE (بـالـدارجـة الـمـغـربـيـة) 🇲🇦
                    </h3>
                    
                    <div className="space-y-4">
                      {/* Step 1 */}
                      <div className="space-y-1">
                        <p className="text-[11px] font-black text-red-600">
                          1️⃣ روح السيكوريتي (R-ROU7 D S-SEKURITÉ)
                        </p>
                        <p className="text-[11px] text-slate-700 leading-relaxed font-bold">
                          روح السيكوريتي هي أساس العمل ديالنا في EXCELLENCE. السلامة هي الأولوية في كل تحركاتنا وتدابيرنا لمنع الحوادث وضمان سلامة الجميع.
                        </p>
                      </div>

                      {/* Step 2 */}
                      <div className="space-y-1">
                        <p className="text-[11px] font-black text-red-600">
                          2️⃣ المخاطر (L-KHATAR)
                        </p>
                        <p className="text-[11px] text-slate-700 leading-relaxed font-bold">
                          خطر <strong className="text-red-700">تساقط الأحجار</strong> في الجبهات، تراكم الغازات السامة (CO / NO2)، سوء التهوية، والتماس الكهربائي.
                        </p>
                      </div>

                      {/* Step 3 */}
                      <div className="space-y-1">
                        <p className="text-[11px] font-black text-red-600">
                          3️⃣ الوقاية للحماية (L-WI7TAYA)
                        </p>
                        <p className="text-[11px] text-slate-700 leading-relaxed font-bold">
                          ضرورة البورجاص (Purge) ديما قبل البدء، تثبيت السوتانمو (Soutènement) بطريقة صحيحة ومتينة، واختبار الغازات باستمرار.
                        </p>
                      </div>

                      {/* Step 4 */}
                      <div className="space-y-1">
                        <p className="text-[11px] font-black text-red-600">
                          4️⃣ في حالة الخطر المستعجل (ILA KAN L-KHATAR)
                        </p>
                        <p className="text-[11px] text-slate-700 leading-relaxed font-bold">
                          إحباط وهجر مكان العمل فوراً والتوجه فوراً للمناطق الآمنة، مع إبلاغ شاف كاريي (HSE / Boutefeu) المباشر بسرعة متناهية.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Standard French safety reminder card */}
                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 shadow-sm space-y-6">
                    <h3 className="text-xs font-black text-slate-800 pb-2 border-b border-slate-200 uppercase tracking-wide">
                      Safety Sensitization Steps (French HSE Reference)
                    </h3>

                    <div className="space-y-4">
                      {/* Step 1 */}
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                          1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ)
                        </p>
                        <p className="text-[10px] text-slate-600 leading-relaxed">
                          La culture "Zéro Accident" d'Excellence impose une rigueur opérationnelle intégrale. Aucun compromis n'est toléré sur la sécurité d'un agent.
                        </p>
                      </div>

                      {/* Step 2 */}
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                          2. Les Risques (L-KHATAR)
                        </p>
                        <p className="text-[10px] text-slate-600 leading-relaxed font-medium">
                          Risques d'éboulement par <strong className="text-red-600 font-bold">Chutes de Pierres (تساقط الأحجار)</strong>, fuites de gaz nocifs, surtensions électriques et outillages défectueux.
                        </p>
                      </div>

                      {/* Step 3 */}
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                          3. Prévention (L-WI7TAYA)
                        </p>
                        <p className="text-[10px] text-slate-600 leading-relaxed">
                          Purge régulière des roches instables, pose stricte de soutènement mécanique fiable et contrôle des atmosphères minières aux détecteurs calibrés.
                        </p>
                      </div>

                      {/* Step 4 */}
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                          4. Cas d'exposition/Urgence (ILA KAN L-KHATAR)
                        </p>
                        <p className="text-[10px] text-slate-600 leading-relaxed">
                          Évacuation immédiate de la taille minière vers les points de refuge, coupure des réseaux et déclenchement du plan de sauvetage d'urgence Excellence.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional HSE notes to reinforce the zero accident culture */}
                <div className="p-5 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3">
                  <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-amber-800 uppercase tracking-wider">Note Importante de l'Expert HSE Senior (EXCELLENCE)</p>
                    <p className="text-[10px] text-amber-700 leading-relaxed font-bold">
                      Ce rapport d'étude constitutif doit être partagé avec les équipes opérationnelles pour éviter toute récurrence de l'incident lors des réunions "Safety Toolbox Meetings" hebdomadaires, dans le but d'ancrer notre culture : R-ROU7 D S-SEKURITÉ.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* History Logs panel */}
            {activeTab === "history" && (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {!item.history || item.history.length === 0 ? (
                  <div className="p-12 text-center bg-slate-50 border border-slate-150 rounded-[2rem] space-y-3">
                    <History className="w-8 h-8 text-slate-350 mx-auto" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                      Aucune modification n'a été apportée à ce rapport depuis sa création.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {item.history.map((log) => (
                      <div 
                        key={log.id} 
                        className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-mines animate-pulse" />
                            <p className="text-xs font-black text-slate-800 uppercase leading-none">
                              {log.userName}
                            </p>
                            <span className="text-[8px] font-bold text-slate-400 capitalize bg-slate-100 px-2 py-0.5 rounded-full">
                              Animateur HSE
                            </span>
                          </div>
                          <span className="text-[9px] font-black text-slate-400 font-mono">
                            {new Date(log.timestamp).toLocaleString("fr-FR")}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {(log.changes || []).map((change, idx) => (
                            <div 
                              key={idx} 
                              className="p-3 bg-slate-50/50 rounded-xl flex flex-col gap-1.5 border border-slate-100"
                            >
                              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{change.field}</span>
                              <div className="flex items-center justify-between text-[10px] font-bold leading-normal">
                                <span className="text-red-500 line-through opacity-70 break-all max-w-[120px] truncate">{String(change.oldValue || "Vide")}</span>
                                <span className="text-slate-300">→</span>
                                <span className="text-emerald-600 break-all max-w-[120px] truncate">{String(change.newValue || "Vide")}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Modal Footer Controls */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between">
          <PDFDownloadLink
            generateFn={() => generatePDF(item)}
            filename={`Event_${item.type}_${(item.id || 'err').slice(0,5)}.pdf`}
            className="flex items-center gap-1.5 px-6 py-4 bg-slate-900 hover:bg-slate-850 text-white rounded-2xl text-[10px] font-black uppercase tracking-wider outline-none active:scale-95 transition-all shadow-md"
            title="Générer un rapport PDF imprimable"
          >
            <Download className="w-4 h-4" /> Imprimer Rapport (.PDF)
          </PDFDownloadLink>

          <div className="flex items-center gap-3">
            {isEditable && (
              <button
                onClick={onEdit}
                className="flex items-center gap-1.5 px-6 py-4 bg-mines hover:bg-red-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-wider outline-none active:scale-95 transition-all shadow-md"
                title="Modifier les données de ce rapport"
              >
                <Settings className="w-4 h-4" /> Modifier l'Étude
              </button>
            )}

            <button
              onClick={onClose}
              className="px-6 py-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-wider outline-none active:scale-95 transition-all shadow-sm"
            >
              Fermer l'Étude
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// Reusable audio resampler and WAV encoder helpers
function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

function floatTo16BitPCM(output: DataView, offset: number, input: Float32Array) {
  for (let i = 0; i < input.length; i++, offset += 2) {
    let s = Math.max(-1, Math.min(1, input[i]));
    output.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
}

function bufferToWav(buffer: AudioBuffer): Blob {
  const numOfChan = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const bitDepth = 16;
  
  let result;
  if (numOfChan === 1) {
    result = buffer.getChannelData(0);
  } else {
    // Merge channels to mono
    const c0 = buffer.getChannelData(0);
    const c1 = buffer.getChannelData(1);
    result = new Float32Array(c0.length);
    for (let i = 0; i < c0.length; i++) {
      result[i] = (c0[i] + c1[i]) / 2;
    }
  }

  const arrayBuffer = new ArrayBuffer(44 + result.length * 2);
  const view = new DataView(arrayBuffer);
  
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + result.length * 2, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // Raw PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 1 * (bitDepth / 8), true);
  view.setUint16(32, 1 * (bitDepth / 8), true);
  view.setUint16(34, bitDepth, true);
  writeString(view, 36, "data");
  view.setUint32(40, result.length * 2, true);
  
  floatTo16BitPCM(view, 44, result);
  
  return new Blob([view], { type: "audio/wav" });
}

// Function to compress raw recorded audio blobs to mono 16kHz WAV format
export async function compressAudioToWavBase64(audioBlob: Blob): Promise<string> {
  let audioCtx: AudioContext | null = null;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) {
      throw new Error("Web Audio Context isn't supported on this browser.");
    }
    audioCtx = new AudioContextClass();
    const arrayBuffer = await audioBlob.arrayBuffer();
    
    let originalBuffer: AudioBuffer | null = null;
    try {
      originalBuffer = await audioCtx.decodeAudioData(arrayBuffer);
    } catch (e) {
      console.warn("Could not decode audio data natively. Falling back to default WebM encoder.", e);
    } finally {
      if (audioCtx && audioCtx.state !== 'closed') {
        try { audioCtx.close(); } catch(e) {}
      }
    }

    if (!originalBuffer) {
      // Return normal FileReader flow as absolute fallback
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => resolve(reader.result as string);
      });
    }

    // Downsample to 16000Hz mono using OfflineAudioContext for massive size saving (compressing 5x+)
    const targetSampleRate = 16000;
    const duration = originalBuffer.duration;
    const offlineCtx = new OfflineAudioContext(
      1, // Mono
      Math.round(targetSampleRate * duration),
      targetSampleRate
    );

    const source = offlineCtx.createBufferSource();
    source.buffer = originalBuffer;
    source.connect(offlineCtx.destination);
    source.start();

    const resampledBuffer = await offlineCtx.startRendering();
    
    // Encode downsampled mono buffer into universal 16-bit PCM WAV Blob
    const wavBlob = bufferToWav(resampledBuffer);
    
    return new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(wavBlob);
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
    });
  } catch (err) {
    console.error("Downsampling/compression failed. Storing original Base64 fallback.", err);
    return new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
    });
  }
}
