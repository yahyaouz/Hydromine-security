import React from 'react';
import { 
  FileText, 
  AlertTriangle, 
  ClipboardCheck, 
  Activity, 
  Search, 
  Slash, 
  Zap, 
  Filter
} from 'lucide-react';
import { motion } from 'motion/react';
import bannerExcellence from '../assets/images/Banner excellence.jpg';

interface FieldRecordsHubProps {
  currentTab: string;
  renderModule: (tab: string) => React.ReactNode;
  onTabChange: (tab: string) => void;
}

export function FieldRecordsHub({ renderModule, currentTab, onTabChange }: FieldRecordsHubProps) {
  const tabs = [
    { id: 'anomaly', label: 'Anomalies', icon: Search, color: 'text-amber-500', bg: 'bg-amber-50' },
    { id: 'event', label: 'Flash Accidents', icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50' },
    { id: 'capa', label: 'Plans d\'Actions', icon: ClipboardCheck, color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { id: 'vgp', label: 'VGP (Matériel)', icon: Activity, color: 'text-sky-500', bg: 'bg-sky-50' },
    { id: 'warnings', label: 'Rappels à l\'Ordre', icon: Slash, color: 'text-rose-500', bg: 'bg-rose-50' },
  ];

  const activeTabInfo = tabs.find(t => t.id === currentTab) || tabs[0];

  return (
    <div className="flex flex-col gap-6 pb-20">
      {/* Tab Bar Container */}
      <div 
        className="rounded-[2.5rem] p-3 shadow-xl border border-amber-500/40 flex items-center gap-2 overflow-x-auto scrollbar-hide relative overflow-hidden text-white"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="flex items-center gap-3 px-6 border-r border-white/20 mr-2 shrink-0 bg-slate-900/60 backdrop-blur-md py-2 rounded-2xl">
          <div className="p-2 bg-[#D4AF37]/30 border border-[#D4AF37]/50 rounded-xl shadow-sm">
            <FileText className="w-5 h-5 text-[#D4AF37]" />
          </div>
          <h2 className="text-sm font-black text-white uppercase tracking-tighter italic [text-shadow:_0_2px_8px_rgba(0,0,0,0.8)]">Registre Terrain</h2>
        </div>
        
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex items-center gap-3 px-6 py-4 rounded-3xl transition-all shrink-0 ${
              currentTab === tab.id 
                ? 'bg-slate-900 text-white shadow-xl scale-105' 
                : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
            }`}
          >
            <tab.icon className={`w-4 h-4 ${currentTab === tab.id ? 'text-white' : tab.color}`} />
            <span className="text-[10px] font-black uppercase tracking-widest">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content Area */}
      <motion.div 
        key={currentTab}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-white rounded-[3rem] p-8 shadow-sm border border-slate-100 min-h-[600px]"
      >
        {renderModule(currentTab)}
      </motion.div>
    </div>
  );
}
