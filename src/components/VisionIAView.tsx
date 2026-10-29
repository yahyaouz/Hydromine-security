import React from 'react';
import { 
  BrainCircuit, 
  Eye, 
  TrendingUp, 
  Scan, 
  BarChart, 
  Globe, 
  ShieldCheck,
  Shapes,
  FileText,
  FileDown,
  CheckCircle,
  BarChart3,
  Activity,
  Zap,
  Radio,
  Monitor,
  TrendingDown,
  ShieldAlert
} from 'lucide-react';
import { motion } from 'motion/react';
import { db } from '../lib/db';
import { generateMonthlyHSEReport } from '../lib/pdf';
import mineBackground from '../assets/images/arriere_plan.webp';

interface VisionIAViewProps {
  teslaMode?: boolean;
}

export function VisionIAView({ teslaMode = false }: VisionIAViewProps) {
  const [activeModule, setActiveModule] = React.useState<number | null>(null);
  const [toastMsg, setToastMsg] = React.useState<string | null>(null);

  const validatedModules = [
    { 
      id: 1, 
      title: "Audit Global Consolidé", 
      icon: <Globe />, 
      color: "bg-blue-600", 
      desc: "Performance HSE temps réel du groupe (SMI, Oumejrane, Ouansimi, Koudia, Bou-Azzer).", 
      val: db.getSafetyScore('TOUS') + "%",
      details: [
        { site: 'SMI', score: db.getSafetyScore('SMI') + '%', status: db.getSafetyScore('SMI') > 90 ? 'Excellent' : 'Stable' },
        { site: 'OUMEJRANE', score: db.getSafetyScore('OUMEJRANE') + '%', status: db.getSafetyScore('OUMEJRANE') > 90 ? 'Excellent' : 'Stable' },
        { site: 'OUANSIMI', score: db.getSafetyScore('OUANSIMI') + '%', status: db.getSafetyScore('OUANSIMI') > 90 ? 'Excellent' : 'Stable' },
        { site: 'KOUDIA', score: db.getSafetyScore('KOUDIA') + '%', status: db.getSafetyScore('KOUDIA') > 90 ? 'Excellent' : 'Stable' },
        { site: 'BOU-AZZER', score: db.getSafetyScore('BOU-AZZER') + '%', status: db.getSafetyScore('BOU-AZZER') > 90 ? 'Excellent' : 'Stable' }
      ]
    },
    { 
      id: 12, 
      title: "Rapports Gen-AI par Site", 
      icon: <FileText />, 
      color: "bg-purple-600", 
      desc: "Analyses détaillées générées par l'IA pour chaque exploitation (5 sites).", 
      val: "Prêts" 
    },
    { 
      id: 5, 
      title: "Benchmark Inter-sites", 
      icon: <BarChart3 />, 
      color: "bg-emerald-600", 
      desc: "Comparatif sécurité et partage des meilleures pratiques (REX inter-sites).", 
      val: "SMI dominant",
      details: [
        { label: 'Meilleur taux de purge', site: 'SMI' },
        { label: 'Meilleure exhaure', site: 'OUMEJRANE' },
        { label: 'Zéro incidents (365j)', site: 'OUANSIMI' },
        { label: 'Innovation Soutènement', site: 'KOUDIA' },
        { label: 'Excellence LOTO', site: 'BOU-AZZER' }
      ]
    },
    { id: 3, title: "Contrôle Vision EPI", icon: <Scan />, color: "bg-red-600", desc: "Détection automatique du port d'EPI par caméras aux accès des 5 sites.", val: "100% conform" },
    { id: 7, title: "Évacuation Intelligente", icon: <Zap />, color: "bg-yellow-600", desc: "Optimisation des flux d'urgence basée sur la topologie réelle du fond.", val: "Simulé" },
    { id: 4, title: "Sévérité des Fissures", icon: <BrainCircuit />, color: "bg-pink-600", desc: "IA prédictive sur la stabilité des parois par analyse d'image haute rés.", val: "Stable" },
    { id: 14, title: "Topologie 3D Stabilité", icon: <Shapes />, color: "bg-cyan-600", desc: "Modélisation des déformations de galeries en temps réel.", val: "Actif" },
    { id: 15, title: "Vision Spectrale Gaz", icon: <Eye />, color: "bg-orange-600", desc: "Visualisation thermique et spectrale des fuites de gaz CO/NO2.", val: "03 Alertes" }
  ];

  const handleDownloadSiteReport = async (site: string) => {
    // Generate a real report targeting this site
    const month = 'MAI 2024';
    const data = {
      sites: [site as any],
      getSiteStats: (s: any) => ({
        score: db.getSafetyScore(s),
        tf1: db.getTF1(s),
        tf2: 0,
        daysSinceLast: db.getDaysSinceLastAccident(s)
      }),
      sensibs: db.getSensibilisations().filter(s => s.site === site && s.date && s.date.startsWith('2024-05')),
      anomalies: db.getAnomalies().filter(a => a.site === site && a.date && a.date.startsWith('2024-05')),
      events: db.getEvenements().filter(e => e.site === site && e.date && e.date.startsWith('2024-05')),
      averts: db.getAvertissements().filter(a => a.site === site && a.date && a.date.startsWith('2024-05')),
      plans: db.getPlanActions().filter(p => p.site === site),
      audits: db.getAudits().filter(au => au.site === site && au.date && au.date.startsWith('2024-05'))
    };
    await generateMonthlyHSEReport(month + " - " + site, data);
  };

  const handleGenerateGlobalReport = async () => {
    const month = 'MAI 2024';
    const data = {
      sites: ['SMI', 'OUMEJRANE', 'OUANSIMI', 'KOUDIA', 'BOU-AZZER'] as any[],
      getSiteStats: (s: any) => ({
        score: db.getSafetyScore(s),
        tf1: db.getTF1(s),
        tf2: 0,
        daysSinceLast: db.getDaysSinceLastAccident(s)
      }),
      sensibs: db.getSensibilisations().filter(s => s.date && s.date.startsWith('2024-05')),
      anomalies: db.getAnomalies().filter(a => a.date && a.date.startsWith('2024-05')),
      events: db.getEvenements().filter(e => e.date && e.date.startsWith('2024-05')),
      averts: db.getAvertissements().filter(a => a.date && a.date.startsWith('2024-05')),
      plans: db.getPlanActions(),
      audits: db.getAudits().filter(au => au.date && au.date.startsWith('2024-05'))
    };
    await generateMonthlyHSEReport(month + " - GROUPE CONSOLIDÉ", data);
  };

  const handleConsulter = (modId: number) => {
    if (activeModule === modId) setActiveModule(null);
    else setActiveModule(modId);
  };

  return (
    <div className={`space-y-12 pb-24 transition-colors duration-500 relative ${teslaMode ? 'text-zinc-100' : 'text-slate-900'}`}>
      {toastMsg && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl border border-hydro/40 bg-slate-900/95 text-white text-xs font-bold backdrop-blur-md">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg(null)} className="ml-2 text-xs opacity-75 hover:opacity-100">✕</button>
        </div>
      )}
      {/* Hero Vision IA */}
      <div className={`relative h-[480px] rounded-[4rem] overflow-hidden border shadow-2xl group transition-all duration-500 ${
        teslaMode 
          ? 'bg-gradient-to-b from-zinc-950 to-black border-zinc-800 shadow-[0_4px_30px_rgba(232,33,39,0.15)] cyber-scan' 
          : 'bg-slate-950 border-slate-800 shadow-xl'
      }`}>
        {teslaMode && <div className="absolute inset-x-0 h-0.5 cyber-scanner-bar z-20" />}
        <div 
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-500 opacity-25" 
          style={{ backgroundImage: `url(${mineBackground})` }} 
        />
        <div className={`absolute inset-0 bg-gradient-to-br transition-all duration-500 ${
          teslaMode ? 'from-[#e82127]/25 via-zinc-950/95 to-[#e82127]/10' : 'from-hydro/20 via-slate-950/90 to-blue-900/20'
        }`} />
        
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 z-10">
          <div className={`p-6 rounded-full mb-8 border backdrop-blur-xl transition-all duration-500 ${
            teslaMode 
              ? 'bg-[#e82127]/10 border-[#e82127]/30 text-[#e82127] shadow-[0_0_20px_rgba(232,33,39,0.25)]' 
              : 'bg-hydro/10 border-hydro/30 text-hydro animate-pulse'
          }`}>
            <Scan className="w-20 h-20" />
          </div>
          <h2 className="text-6xl font-black text-white tracking-tighter uppercase italic leading-none mb-6">
            IA <span className={teslaMode ? 'text-[#e82127]' : 'text-hydro'}>Sentinel</span>
          </h2>
          <p className="text-[14px] font-black text-slate-300 uppercase tracking-[0.5em] mb-10 max-w-2xl bg-black/40 px-6 py-2 rounded-full border border-white/5 backdrop-blur-md">
            Surveillance & Analyse Prédictive Globale (5 SITES EXCELLENCE)
          </p>
          
          <div className="flex flex-wrap justify-center gap-6">
             <div className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-xl hover:bg-white/10 transition-all cursor-pointer">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[11px] font-black text-white uppercase tracking-widest">IA : 5 Sites Monitorés</span>
             </div>
             <div className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-xl hover:bg-white/10 transition-all cursor-pointer">
                <Radio className={`w-5 h-5 ${teslaMode ? 'text-[#e82127]' : 'text-hydro'}`} />
                <span className="text-[11px] font-black text-white uppercase tracking-widest">Radio-Briefing IA Actif</span>
             </div>
          </div>
        </div>
        
        {/* HUD Decoration */}
        <div className={`absolute top-10 left-10 w-32 h-32 border-l-2 border-t-2 rounded-tl-3xl transition-colors duration-555 ${teslaMode ? 'border-[#e82127]/30' : 'border-hydro/30'}`} />
        <div className={`absolute bottom-10 right-10 w-32 h-32 border-r-2 border-b-2 rounded-br-3xl transition-colors duration-555 ${teslaMode ? 'border-[#e82127]/30' : 'border-hydro/30'}`} />
      </div>

      {/* Validated Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {validatedModules.map((mod) => (
          <motion.div 
            key={mod.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: mod.id * 0.05 }}
            className={`p-8 rounded-[3rem] transition-all duration-500 relative overflow-hidden flex flex-col border ${
              teslaMode 
                ? activeModule === mod.id
                  ? 'bg-[#1c0d0d] border-[#e82127] shadow-[0_0_25px_rgba(232,33,39,0.3)] scale-[1.02] col-span-1 md:col-span-2 lg:col-span-1 text-white'
                  : 'bg-[#09090b]/90 border-zinc-900 shadow-2xl text-zinc-300 hover:border-[#e82127]/40 hover:shadow-[#e82127]/5'
                : activeModule === mod.id 
                  ? 'bg-slate-50 border-hydro ring-2 ring-hydro/20 scale-[1.02] col-span-1 md:col-span-2 lg:col-span-1 text-slate-900 shadow-lg' 
                  : 'bg-white border-slate-100 hover:border-hydro/30 hover:shadow-xl text-slate-800'
            }`}
          >
            <div className="flex justify-between items-start mb-6">
              <div className={`p-4 text-white rounded-2xl shadow-lg transition-all duration-300 ${
                teslaMode 
                  ? mod.id === activeModule ? 'bg-[#e82127]' : 'bg-zinc-800'
                  : mod.color
              } group-hover:scale-110`}>
                {React.cloneElement(mod.icon as React.ReactElement, { className: "w-6 h-6" })}
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status IA</p>
                <p className={`text-lg font-black font-tech transition-colors duration-500 ${teslaMode ? 'text-[#e82127]' : 'text-slate-900'}`}>{mod.val}</p>
              </div>
            </div>
            <h3 className={`text-xl font-black tracking-tighter uppercase italic mb-2 transition-colors duration-500 ${
              teslaMode ? 'text-zinc-100' : 'text-slate-900'
            }`}>{mod.title}</h3>
            <p className={`text-xs font-medium leading-relaxed mb-4 transition-colors duration-500 ${
              teslaMode ? 'text-zinc-400' : 'text-slate-500'
            }`}>{mod.desc}</p>
            
            {activeModule === mod.id && mod.details && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="my-6 p-4 bg-white rounded-2xl border border-slate-200 space-y-3"
              >
                {mod.id === 1 && mod.details.map((d: any, idx) => (
                  <div key={idx} className="flex justify-between items-center text-[10px] font-bold">
                    <span className="text-slate-500 uppercase">{d.site}</span>
                    <span className="text-hydro font-tech text-sm">{d.score}</span>
                    <span className={`px-2 py-0.5 rounded-full ${d.status === 'Excellent' ? 'bg-emerald-50 text-emerald-600' : d.status === 'Stable' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>
                      {d.status}
                    </span>
                  </div>
                ))}
                {mod.id === 5 && mod.details.map((d: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center text-[10px] font-bold">
                    <span className="text-slate-500 uppercase">{d.label}</span>
                    <span className="text-hydro italic uppercase">{d.site}</span>
                  </div>
                ))}
              </motion.div>
            )}

            {!mod.details && activeModule === mod.id && mod.id !== 12 && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="my-6 p-4 bg-white rounded-2xl border border-slate-100 space-y-2 shadow-inner"
              >
                <div className="flex items-center gap-3 text-hydro">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase">Statut : Opérationnel</span>
                </div>
                <p className="text-[10px] text-slate-500 font-medium leading-relaxed">Analyse IA Sentinel active sur l'ensemble des 5 sites. Données de vision artificielle synchronisées en temps réel.</p>
              </motion.div>
            )}

            {activeModule === mod.id && mod.id === 12 && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="my-6 space-y-2"
              >
                <p className="text-[10px] font-black text-slate-400 uppercase mb-3">Accès rapide par site :</p>
                <div className="grid grid-cols-2 gap-2">
                  {['SMI', 'OUMEJRANE', 'OUANSIMI', 'KOUDIA', 'BOU-AZZER'].map(site => (
                    <button 
                      key={site} 
                      onClick={() => handleDownloadSiteReport(site)}
                      className="p-3 bg-white border border-slate-100 rounded-xl text-[9px] font-black uppercase text-slate-600 hover:bg-hydro hover:text-white transition-all text-left"
                    >
                      Audit {site}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between">
              <button 
                onClick={() => handleConsulter(mod.id)}
                className={`text-[10px] font-black uppercase tracking-widest transition-all inline-flex items-center gap-2 ${activeModule === mod.id ? 'text-mines' : 'text-hydro hover:translate-x-2'}`}
              >
                {activeModule === mod.id ? 'Fermer' : 'Consulter'} <TrendingUp className={`w-3 h-3 ${activeModule === mod.id ? 'rotate-180' : ''}`} />
              </button>
            </div>
            
            <div className={`absolute -bottom-10 -right-10 w-24 h-24 ${mod.color} opacity-[0.03] rounded-full blur-2xl group-hover:scale-150 transition-transform`} />
          </motion.div>
        ))}
      </div>

      {/* Underground Infrastructure Section (No Phone Context) */}
      <div className={`p-12 rounded-[4rem] transition-all duration-500 border ${
        teslaMode 
          ? 'bg-gradient-to-b from-zinc-950 to-black border-zinc-900 shadow-2xl text-zinc-100' 
          : 'bg-hydro/5 border-hydro/20'
      }`}>
        <div className="flex items-center gap-6 mb-12">
           <div className={`p-4 rounded-2xl shadow-lg transition-colors duration-500 ${
             teslaMode ? 'bg-[#e82127] text-white shadow-[#e82127]/20' : 'bg-hydro text-slate-900'
           }`}>
             <Monitor className="w-8 h-8" />
           </div>
           <div>
             <h3 className={`text-3xl font-black tracking-tighter uppercase italic transition-colors duration-500 ${
               teslaMode ? 'text-white' : 'text-slate-900'
             }`}>Infrastructure <span className={teslaMode ? 'text-[#e82127]' : 'text-hydro'}>Fond de Mine</span></h3>
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Solutions connectées sans smartphone (Zone de production)</p>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           <div className={`p-8 rounded-[2.5rem] border shadow-sm transition-all duration-500 ${
             teslaMode ? 'bg-zinc-900/60 border-zinc-850 text-zinc-300 hover:border-[#e82127]/25' : 'bg-white border-slate-100 shadow-sm'
           }`}>
             <Radio className={`w-8 h-8 mb-4 transition-colors duration-500 ${teslaMode ? 'text-[#e82127]' : 'text-hydro'}`} />
             <h4 className="text-lg font-black uppercase italic mb-2">Audit Vocal Radio</h4>
             <p className="text-xs leading-relaxed font-medium">L'IA génère des briefings sécurité diffusés sur les fréquences radio des équipes au front (Briefing P1/P2/P3).</p>
           </div>
           
           <div className={`p-8 rounded-[2.5rem] border shadow-sm transition-all duration-500 ${
             teslaMode ? 'bg-zinc-900/60 border-zinc-850 text-zinc-300 hover:border-[#e82127]/25' : 'bg-white border-slate-100 shadow-sm'
           }`}>
             <Monitor className={`w-8 h-8 mb-4 transition-colors duration-500 ${teslaMode ? 'text-[#e82127]' : 'text-hydro'}`} />
             <h4 className="text-lg font-black uppercase italic mb-2">Bornes Tactiles IP67</h4>
             <p className="text-xs leading-relaxed font-medium">Points d'accès fixes aux refuges et intersections pour la déclaration d'anomalies (5 sites couverts).</p>
           </div>

           <div className={`p-8 rounded-[2.5rem] border shadow-sm transition-all duration-500 ${
             teslaMode ? 'bg-zinc-900/60 border-zinc-850 text-zinc-300 hover:border-[#e82127]/25' : 'bg-white border-slate-100 shadow-sm'
           }`}>
             <Zap className={`w-8 h-8 mb-4 transition-colors duration-500 ${teslaMode ? 'text-[#e82127]' : 'text-hydro'}`} />
             <h4 className="text-lg font-black uppercase italic mb-2">RFID Sentinel</h4>
             <p className="text-xs leading-relaxed font-medium">Couvertures des zones par tags NFC/RFID sur les casques pour suivi de sécurité automatisé.</p>
           </div>
        </div>
      </div>

       {/* IA Alert Hub - Terminal de Supervision Central */}
       <div className={`p-12 rounded-[4rem] relative overflow-hidden group transition-all duration-500 border ${
         teslaMode 
           ? 'bg-gradient-to-b from-[#09090b] to-[#040406] border-zinc-850 shadow-2xl shadow-black' 
           : 'bg-slate-900 shadow-2xl border-transparent'
       }`}>
         <div className="absolute top-0 right-0 p-8">
            <div className="flex items-center gap-2 px-4 py-2 bg-mines text-white rounded-full text-[9px] font-black animate-pulse">
               <ShieldAlert className="w-3 h-3" /> SUPERVISION CRITIQUE
            </div>
         </div>
         
         <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
               <h3 className="text-4xl font-black text-white tracking-tighter uppercase italic leading-none mb-6">
                 IA Alert <span className={teslaMode ? 'text-[#e82127]' : 'text-hydro'}>Hub</span>
               </h3>
               <p className="text-sm text-slate-400 font-medium leading-relaxed mb-8">
                 Concentrateur d'alertes temps-réel pour superviseurs HSE de surface. Analyse multi-flux des capteurs de fond (Gaz, Stabilité, RFID).
               </p>
               
               <div className="space-y-4">
                  {[
                    { site: 'SMI', type: 'CO/NO2', val: '12 ppm', status: 'Seuil Atteint', color: teslaMode ? 'text-[#e82127]' : 'text-amber-500' },
                    { site: 'OUMEJRANE', type: 'Stabilité', val: '+2mm', status: 'Convergence', color: 'text-red-500' },
                    { site: 'KOUDIA', type: 'Position', val: 'Cage #2', status: 'Surcharge', color: teslaMode ? 'text-amber-400' : 'text-amber-500' }
                  ].map((alert, i) => (
                    <div key={i} className={`flex items-center justify-between p-4 border rounded-2xl transition-all duration-300 ${
                      teslaMode 
                        ? 'bg-zinc-950/80 border-zinc-900/60 hover:border-[#e82127]/25 shadow-[inset_0_0_15px_rgba(232,33,39,0.02)]' 
                        : 'bg-white/5 border-white/10'
                    }`}>
                       <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-lg ${teslaMode ? 'bg-zinc-900 text-[#e82127]' : 'bg-slate-800 text-hydro'} ${alert.color}`}>
                             <Zap className="w-4 h-4" />
                          </div>
                          <div>
                             <p className="text-[10px] font-black text-white uppercase">{alert.site} • {alert.type}</p>
                             <p className="text-[8px] font-bold text-slate-500 uppercase">Dernière lecture : il y a 2 min</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className={`text-sm font-black font-tech ${alert.color}`}>{alert.val}</p>
                          <p className="text-[7px] font-black text-slate-500 uppercase">{alert.status}</p>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
            
            <div className={`rounded-[3rem] border p-8 flex flex-col items-center justify-center text-center transition-all duration-500 ${
              teslaMode ? 'bg-[#0f0707]/60 border-[#e82127]/20 shadow-[inset_0_0_20px_rgba(232,33,39,0.05)]' : 'bg-black/40 border-white/10'
            }`}>
               <div className="relative w-48 h-48 mb-8">
                  <div className={`absolute inset-0 rounded-full animate-ping ${teslaMode ? 'bg-[#e82127]/15' : 'bg-hydro/20'}`} />
                  <div className={`absolute inset-4 rounded-full animate-pulse ${teslaMode ? 'bg-[#e82127]/25' : 'bg-hydro/40'}`} />
                  <div className="absolute inset-0 flex items-center justify-center">
                     <BrainCircuit className={`w-20 h-20 transition-all duration-500 ${teslaMode ? 'text-[#e82127]' : 'text-hydro'}`} />
                  </div>
               </div>
               <h4 className="text-xl font-black text-white uppercase italic mb-2">Analyse Prédictive Gneiss</h4>
               <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest px-8">Probabilité d'instabilité locale (Zone 4) : 12%</p>
               <div className="mt-8 grid grid-cols-2 gap-4 w-full">
                  <button className={`px-6 py-3 border rounded-2xl text-[9px] font-black uppercase hover:bg-white/10 transition-all ${
                    teslaMode ? 'bg-zinc-900/60 border-zinc-800 text-zinc-300' : 'bg-white/5 border-white/10 text-white'
                  }`}>
                    Calcul Déformation
                  </button>
                  <button className={`px-6 py-3 rounded-2xl text-[9px] font-black uppercase hover:scale-105 transition-all shadow-xl ${
                    teslaMode ? 'bg-[#e82127] text-white shadow-[#e82127]/25' : 'bg-hydro text-slate-900'
                  }`}>
                    Alerte Radio
                  </button>
               </div>
            </div>
         </div>
       </div>

      {/* Section Rapports par Site */}
      <div className={`p-12 rounded-[4rem] shadow-2xl relative overflow-hidden border transition-all duration-550 ${
        teslaMode 
          ? 'bg-gradient-to-b from-[#09090b] to-black border-zinc-850 shadow-black' 
          : 'bg-slate-950 border-transparent'
      }`}>
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(51,196,255,0.1),transparent)]" />
         <div className="relative z-10">
           <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
              <div>
                <h3 className="text-4xl font-black text-white tracking-tighter uppercase italic">Rapports Gen-AI <span className={teslaMode ? 'text-[#e82127]' : 'text-hydro'}>Multi-Site</span></h3>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mt-2">Génération automatisée des rapports de sécurité par site (5 sites actifs)</p>
              </div>
              <div className="flex gap-4">
                 <button 
                  onClick={() => {
                    setToastMsg("Consultation de l'Archive 2024 (5 Sites) : Données consolidées prêtes.");
                    setTimeout(() => setToastMsg(null), 3500);
                  }}
                  className="px-6 py-3 bg-white/5 border border-white/10 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                >
                   Historique 2024
                 </button>
                 <button 
                  onClick={handleGenerateGlobalReport}
                  className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all ${
                    teslaMode 
                      ? 'bg-[#e82127] text-white shadow-[#e82127]/25 border-none' 
                      : 'bg-hydro text-slate-900 shadow-hydro/20'
                  }`}
                >
                   Générer Rapport Global
                 </button>
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { name: 'SMI', desc: '(Mine Argent/Plomb)' },
                { name: 'OUMEJRANE', desc: '(Mine Cuivre)' },
                { name: 'OUANSIMI', desc: '(Mine Cuivre/Or)' },
                { name: 'KOUDIA', desc: '(Mine Multi-métaux)' },
                { name: 'BOU-AZZER', desc: '(Mine Cobalt)' }
              ].map((site, i) => (
                <div key={i} className={`flex items-center justify-between p-8 border rounded-[2.5rem] group hover:scale-[1.01] transition-all duration-300 ${
                  teslaMode 
                    ? 'bg-zinc-900/40 border-zinc-900/60 hover:bg-[#1a0808]/40 hover:border-[#e82127]/25' 
                    : 'bg-white/5 border border-white/10 hover:bg-white/10'
                }`}>
                  <div className="flex items-center gap-6">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border shadow-lg group-hover:scale-110 transition-transform ${
                      teslaMode ? 'bg-[#0f0707] border-zinc-800 text-[#e82127]' : 'bg-slate-900 border-white/10 text-hydro'
                    }`}>
                      <Globe className="w-8 h-8" />
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-white italic tracking-tighter uppercase">{site.name} <span className="text-[10px] lowercase text-slate-400 font-normal">{site.desc}</span></h4>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1 text-[9px] font-black text-emerald-500 uppercase">
                          <CheckCircle className="w-3 h-3" /> IA Check OK
                        </span>
                        <span className="w-1 h-1 rounded-full bg-slate-700" />
                        <span className="text-[9px] font-black text-slate-500 uppercase">Mis à jour 2h avant</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDownloadSiteReport(site.name)}
                    className="p-4 bg-white/5 rounded-2xl text-hydro group-hover:bg-hydro group-hover:text-slate-900 transition-all transform group-hover:rotate-12"
                  >
                    <FileDown className="w-6 h-6" />
                  </button>
                </div>
              ))}
           </div>
         </div>
      </div>
    </div>
  );
}
