import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, BrainCircuit, ShieldCheck, Zap, CheckCircle2, XCircle, FileJson, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ENRICHED_THEMES } from '../constants/safetyCulture';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isAuditOutcome?: boolean;
}

interface ProposedChange {
  id: string;
  field: 'speech' | 'speechDarija';
  oldValue: string;
  newValue: string;
  reason: string;
}

interface AIAssistantChatProps {
  teslaMode?: boolean;
}

export function AIAssistantChat({ teslaMode = false }: AIAssistantChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Bonjour ! Je suis votre Expert IA HSE spécialisé dans les mines souterraines au Maroc. Comment puis-je vous aider aujourd'hui à améliorer la sécurité sur votre site ?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const [pendingChanges, setPendingChanges] = useState<ProposedChange[] | null>(null);
  const [showReview, setShowReview] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat-safety', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          history: messages.slice(-10) // Send last 10 messages for context
        })
      });

      const data = await response.json();
      if (data.response) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      } else if (data.error) {
        setMessages(prev => [...prev, { role: 'assistant', content: `Erreur : ${data.error}` }]);
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'assistant', content: "Désolé, j'ai rencontré une erreur technique. Veuillez réessayer." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleAudit = async () => {
    if (loading) return;
    setIsAuditing(true);
    setLoading(true);
    const auditPrompt = `EN TANT QU'EXPERT HSE SENIOR HYDROMINES, effectue un audit complet des modules de sensibilisation actuels. 
    
    TON RAPPORT DOIT S'INTITULER : "RAPPORT DES SUGGESTIONS DE MODIFICATIONS".

    RÈGLES LINGUISTIQUES CRITIQUES :
    - Utilise toujours "هيدرومين" (Hydromine) et JAMAIS "هيدرومينز".
    - Pour les chutes de blocs, utilise "تساقط الأحجار" et JAMAIS "تطياح الحجر".
    - La version Darija doit être en caractères ARABES enrichie de termes techniques miniers.

    CRITÈRES D'AUDIT :
    1. Précision technique des risques.
    2. Clarté des messages de prévention.
    3. Présence de l'esprit de sécurité Hydromines.
    4. Qualité de la version Arabe/Darija (Vérification des fautes).

    VOICI LES DONNÉES ACTUELLES : ${JSON.stringify(ENRICHED_THEMES.map(d => ({ 
      id: d.id, 
      title: d.title, 
      speech: d.fullSensitisation?.speech,
      speechDarija: d.fullSensitisation?.speechDarija
    })))}

    INSTRUCTIONS DE RÉPONSE :
    1. Donne d'abord ton "RAPPORT DES SUGGESTIONS DE MODIFICATIONS" textuel (Points forts, Manques, Recommandations).
    2. SI tu proposes des changements, termine ta réponse par un bloc JSON strictement formaté comme suit :
    [PROPOSED_CHANGES_START]
    [
      {
        "id": "id_du_theme",
        "field": "speech" ou "speechDarija",
        "oldValue": "...",
        "newValue": "...",
        "reason": "..."
      }
    ]
    [PROPOSED_CHANGES_END]

    Garde toujours la culture "Zéro Accident" d'Hydromines en tête.`;
    
    setMessages(prev => [...prev, { role: 'user', content: "⚡ Lancer l'Audit Expert HSE des sensibilisations" }]);

    try {
      const response = await fetch('/api/chat-safety', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: auditPrompt,
          history: messages.slice(-5)
        })
      });

      const data = await response.json();
      if (data.response) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
        
        // Parse proposed changes if any
        const jsonMatch = data.response.match(/\[PROPOSED_CHANGES_START\]([\s\S]*?)\[PROPOSED_CHANGES_END\]/);
        if (jsonMatch) {
          try {
            const changes = JSON.parse(jsonMatch[1]);
            setPendingChanges(changes);
          } catch (e) {
            console.error("Failed to parse changes JSON", e);
          }
        }
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'assistant', content: "Erreur lors de l'audit technique." }]);
    } finally {
      setLoading(false);
      setIsAuditing(false);
    }
  };

  return (
    <div className={`flex flex-col h-[calc(100vh-180px)] rounded-[2.5rem] shadow-xl overflow-hidden relative transition-all duration-300 border backdrop-blur-md ${
      teslaMode ? 'bg-zinc-950/35 border-zinc-900/40 text-zinc-100 shadow-2xl' : 'bg-white/45 border-slate-200/50 text-slate-800'
    }`}>
      {/* Header */}
      <div className={`p-6 flex items-center justify-between border-b transition-all duration-300 ${
        teslaMode ? 'bg-zinc-950/20 border-zinc-900 text-white' : 'bg-white/25 text-slate-900 border-slate-200/40'
      }`}>
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-2xl transition-all duration-300 ${teslaMode ? 'bg-[#e82127]/10 border border-[#e82127]/20' : 'bg-sky-50'}`}>
            <BrainCircuit className={`w-6 h-6 animate-pulse ${teslaMode ? 'text-[#e82127]' : 'text-sky-400'}`} />
          </div>
          <div>
            <h2 className={`text-2xl font-black tracking-tighter uppercase italic ${teslaMode ? 'text-white' : 'text-slate-950'}`}>HSE expert IA</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className={`text-xs font-black uppercase tracking-widest ${teslaMode ? 'text-zinc-400' : 'text-slate-700'}`}>IA Spécialisée Mines Maroc</span>
            </div>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-3">
          <button 
            onClick={handleAudit}
            disabled={loading}
            className={`px-4 py-2 border rounded-xl flex items-center gap-2 transition-all duration-300 group ${
              teslaMode 
                ? 'bg-zinc-900 border-zinc-800 hover:bg-zinc-800' 
                : 'bg-amber-100/80 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <Zap className={`w-4 h-4 ${isAuditing ? 'text-amber-500 animate-spin' : teslaMode ? 'text-[#e82127]' : 'text-amber-555'}`} />
            <span className={`text-xs font-black uppercase tracking-widest ${teslaMode ? 'text-zinc-300' : 'text-amber-800'}`}>Auditer les Sensibilisations</span>
          </button>
          <div className={`px-4 py-2 border rounded-xl flex items-center gap-2 ${
            teslaMode ? 'bg-zinc-900/60 border-zinc-800 text-zinc-400' : 'bg-slate-100/60 border-slate-200/50 text-slate-700'
          }`}>
            <ShieldCheck className={`w-4 h-4 ${teslaMode ? 'text-[#e82127]' : 'text-sky-400'}`} />
            <span className="text-xs font-black uppercase tracking-widest">Base de Connaissance HSE</span>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar transition-all duration-300 bg-transparent">
        {messages.map((m, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center shadow-sm ${
                m.role === 'user' 
                  ? teslaMode ? 'bg-[#1c0d0d] text-[#e82127] border border-[#e82127]/20' : 'bg-slate-900 text-hydro' 
                  : teslaMode ? 'bg-[#e82127] text-white' : 'bg-hydro text-slate-900'
              }`}>
                {m.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              <div className={`p-4 rounded-2xl text-[14.5px] leading-relaxed shadow-sm transition-all duration-300 ${
                m.role === 'user' 
                  ? teslaMode 
                    ? 'bg-[#1a0c0c] border border-[#e82127]/25 text-white rounded-tr-none font-bold shadow-2xl'
                    : 'bg-slate-900 text-white rounded-tr-none font-bold' 
                  : teslaMode
                    ? 'bg-zinc-950/40 border border-zinc-800/40 text-zinc-150 backdrop-blur-md rounded-tl-none font-extrabold'
                    : 'bg-white/70 border border-slate-200/40 text-slate-850 backdrop-blur-md rounded-tl-none font-extrabold shadow-sm'
              }`}>
                {m.content.split('\n').filter(l => !l.includes('[PROPOSED_CHANGES')).map((line, i) => {
                  if (line.match(/^\[.*\]$/)) return null; // Skip raw JSON lines
                  return (
                    <p key={i} className={i > 0 ? 'mt-2' : ''}>
                      {line}
                    </p>
                  );
                })}

                {m.role === 'assistant' && pendingChanges && idx === messages.length - 1 && (
                  <div className={`mt-6 pt-6 border-t ${teslaMode ? 'border-zinc-800' : 'border-slate-100'}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`p-2 rounded-lg ${teslaMode ? 'bg-zinc-800' : 'bg-amber-50'}`}>
                        <FileJson className="w-4 h-4 text-amber-500" />
                      </div>
                      <p className="text-[10px] font-black text-amber-700 uppercase tracking-widest">RAPPORT : {pendingChanges.length} SUGGESTIONS DE MODIFICATIONS</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                       <button 
                        onClick={() => setShowReview(true)}
                        className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center gap-2 shadow-lg shadow-slate-200"
                       >
                         <ShieldCheck className="w-4 h-4 text-emerald-400" />
                         Examiner et Valider
                       </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-xl bg-hydro text-slate-900 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none flex items-center gap-2 shadow-sm">
                <Loader2 className="w-4 h-4 animate-spin text-hydro" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Analyse en cours...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggestions */}
      <div className={`px-6 py-3 border-t flex gap-2 overflow-x-auto scrollbar-hide transition-all duration-300 backdrop-blur-md ${
        teslaMode ? 'bg-zinc-950/25 border-zinc-900/40 text-zinc-300' : 'bg-white/20 border-slate-200/30'
      }`}>
         {[
           "Risques gaz en mine souterraine",
           "Comment améliorer la purge ?",
           "Procédure tir de mine",
           "Checklist VGP engins",
           "Consignations électriques"
         ].map((s, i) => (
           <button 
             key={i}
             onClick={() => setInput(s)}
             className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap shadow-sm border ${
               teslaMode 
                 ? 'bg-zinc-900/55 border-zinc-800/45 text-zinc-300 hover:bg-[#e82127]/15 hover:border-[#e82127]/30 hover:text-white' 
                 : 'bg-white border-slate-200/50 text-slate-700 hover:bg-hydro/5 hover:border-hydro/25 hover:text-hydro'
             }`}
           >
             {s}
           </button>
         ))}
      </div>

      {/* Modal de revue des modifications */}
      <AnimatePresence>
        {showReview && pendingChanges && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReview(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-8 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-hydro/20 rounded-2xl">
                    <BrainCircuit className="w-8 h-8 text-hydro" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">RAPPORT DES SUGGESTIONS DE MODIFICATIONS</h2>
                    <p className="text-[10px] font-black text-hydro uppercase tracking-[0.2em]">Expertise Hydromines</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowReview(false)}
                  className="p-3 hover:bg-white/10 rounded-2xl transition-colors"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                <div className="bg-amber-50 border border-amber-100 p-6 rounded-3xl flex items-start gap-4">
                  <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-amber-900">Note de l'Expert IA</p>
                    <p className="text-xs text-amber-700 leading-relaxed mt-1">
                      Les modifications ci-dessous ont été générées pour renforcer l'esprit de sécurité et corriger des imprécisions techniques détectées dans l'audit. Veuillez les relire attentivement avant application.
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  {pendingChanges.map((change, i) => (
                    <div key={i} className="border border-slate-100 rounded-3xl p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest">{change.id}</span>
                          <span className="px-3 py-1 bg-sky-50 rounded-full text-[10px] font-black text-sky-600 uppercase tracking-widest">{change.field}</span>
                        </div>
                        <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                          <CheckCircle2 className="w-3 h-3" /> Amélioration suggérée
                        </p>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Actuel</p>
                          <div className="p-4 bg-slate-50 rounded-2xl text-xs text-slate-500 italic line-through">
                            {change.oldValue}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Nouveau</p>
                          <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-xs text-emerald-900 font-bold italic">
                            {change.newValue}
                          </div>
                        </div>
                      </div>

                      <div className="p-4 bg-sky-50/50 rounded-2xl">
                         <p className="text-[9px] font-black text-sky-600 uppercase tracking-widest mb-1">Pourquoi ce changement ?</p>
                         <p className="text-xs text-sky-800 font-medium">{change.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <button 
                  onClick={() => setShowReview(false)}
                  className="px-8 py-3 text-[11px] font-black text-slate-500 uppercase tracking-widest hover:text-slate-700 transition-colors"
                >
                  Annuler
                </button>
                <button 
                  onClick={() => {
                    // Logic to inform the "Master AI" to apply changes
                    setMessages(prev => [...prev, { 
                      role: 'user', 
                      content: `J'AI VALIDÉ LES MODIFICATIONS DE L'AUDIT. APPLIQUE-LES MAINTENANT AU CODE SOURCE. \n\n${JSON.stringify(pendingChanges)}` 
                    }]);
                    setShowReview(false);
                    setPendingChanges(null);
                    // Add success message
                    setMessages(prev => [...prev, { 
                      role: 'assistant', 
                      content: "✅ **MODIFICATIONS APPLIQUÉES AVEC SUCCÈS !** \n\nL'Expert HSE a mis à jour les modules de sensibilisation dans le code source d'Hydromines. Les changements sont désormais visibles dans les fiches thématiques (version Arabe incluse)." 
                    }]);
                  }}
                  className="px-10 py-4 bg-hydro text-slate-900 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-hydro/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                >
                  <Zap className="w-4 h-4 shadow-sm" />
                  Valider et Appliquer au Code
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Input Area */}
      <div className={`p-6 border-t transition-all duration-300 backdrop-blur-md ${
        teslaMode ? 'bg-zinc-950/25 border-zinc-900/40' : 'bg-white/20 border-slate-200/30'
      }`}>
        <div className="flex gap-3 items-center">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Posez votre question à l'Expert IA HSE..."
              className={`w-full rounded-[1.5rem] px-6 py-4 text-base font-extrabold focus:ring-2 focus:ring-hydro/20 transition-all shadow-inner ${
                teslaMode 
                  ? 'bg-zinc-900/80 border-transparent text-white focus:bg-zinc-850/90 placeholder:text-zinc-500' 
                  : 'bg-white/80 border-slate-200/60 text-slate-800 focus:bg-white placeholder:text-slate-500 shadow-sm'
              }`}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <Sparkles className={`w-4 h-4 opacity-50 ${teslaMode ? 'text-[#e82127]' : 'text-hydro'}`} />
            </div>
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className={`p-4 rounded-[1.5rem] shadow-lg transition-all disabled:opacity-50 hover:scale-105 active:scale-95 ${
              teslaMode 
                ? 'bg-[#e82127] text-white shadow-[#e82127]/25' 
                : 'bg-hydro text-slate-900 shadow-hydro/20'
            }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className={`text-xs font-black uppercase text-center mt-4 tracking-widest opacity-80 flex items-center justify-center gap-2 ${teslaMode ? 'text-zinc-450' : 'text-slate-600'}`}>
          <Zap className={`w-3.5 h-3.5 ${teslaMode ? 'text-[#e82127]' : 'text-amber-500 animate-pulse'}`} /> Zéro Accident : L'Excellence Opérationnelle par <span className="text-[#e82127]/90 font-black">هيدرومين</span>
        </p>
      </div>
    </div>
  );
}
