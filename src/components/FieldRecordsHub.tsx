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
        className="rounded-[2.5rem] p-3 shadow-md border border-[#D4AF37]/40 flex items-center gap-3 overflow-x-auto scrollbar-hide relative overflow-hidden text-slate-900"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="flex items-center gap-3.5 px-4 py-2 border-r border-[#D4AF37]/40 mr-1 shrink-0 relative z-10">
          <div className="p-2.5 rounded-xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md">
            <FileText className="w-5 h-5 font-bold" />
          </div>
          <div>
            <h2 className="text-xs sm:text-sm font-black text-white uppercase tracking-widest [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">Registre Terrain</h2>
          </div>
        </div>
        
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl transition-all shrink-0 ${
              currentTab === tab.id 
                ? 'bg-slate-900 text-white shadow-md scale-102 border border-slate-800' 
                : 'bg-white/80 text-slate-700 hover:bg-white hover:text-slate-900 border border-[#D4AF37]/30 backdrop-blur-md shadow-sm'
            }`}
          >
            <tab.icon className={`w-4 h-4 ${currentTab === tab.id ? 'text-[#D4AF37]' : tab.color}`} />
            <span className="text-[11px] font-black uppercase tracking-wider">{tab.label}</span>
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
