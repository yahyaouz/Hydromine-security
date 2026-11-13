import React, { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { db } from "../lib/db";
import { EmergencyAlert } from "../types";

// Bannière des alertes d'urgence (ex. Flash Accident) : visible pour les alertes
// du site de l'utilisateur ou de tous les sites. Chaque utilisateur peut masquer une alerte
// (mémorisé localement, par utilisateur et par alerte).
const NIVEAU_CLASSES: Record<EmergencyAlert["niveau"], string> = {
  CRITIQUE: "bg-red-600 border-red-500 text-white",
  URGENT: "bg-orange-500 border-orange-400 text-white",
  INFO: "bg-slate-700 border-slate-600 text-white",
};

const dismissKey = (userId: string) => `excellence_dismissed_alerts_${userId}`;

const readDismissed = (userId: string): string[] => {
  try {
    const raw = localStorage.getItem(dismissKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const EmergencyAlertBanner: React.FC<{ userId: string; site: string }> = ({ userId, site }) => {
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [dismissed, setDismissed] = useState<string[]>(() => readDismissed(userId));

  useEffect(() => {
    setDismissed(readDismissed(userId));
  }, [userId]);

  useEffect(() => {
    const load = () => setAlerts(db.getEmergencyAlerts());
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, []);

  const visible = alerts
    .filter((a) => !dismissed.includes(a.id))
    .filter((a) => site === "TOUS" || a.site === "TOUS" || a.site === site)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  if (visible.length === 0) return null;

  const dismiss = (id: string) => {
    const next = [...dismissed, id];
    setDismissed(next);
    try {
      localStorage.setItem(dismissKey(userId), JSON.stringify(next));
    } catch {
      /* stockage indisponible : le masquage vaut pour la session */
    }
  };

  return (
    <div data-testid="emergency-banner" className="flex flex-col">
      {visible.map((a) => (
        <div
          key={a.id}
          data-testid={`emergency-alert-${a.id}`}
          className={`flex items-start gap-3 px-6 py-3 border-b ${NIVEAU_CLASSES[a.niveau] || NIVEAU_CLASSES.INFO}`}
        >
          <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-black uppercase tracking-widest opacity-90">
              {a.niveau} • {a.site === "TOUS" ? "Tous les sites" : `Site ${a.site}`}
              {a.date ? ` • ${new Date(a.date).toLocaleString("fr-FR")}` : ""}
              {a.emetteur ? ` • ${a.emetteur}` : ""}
            </p>
            <p className="text-sm font-bold break-words">{a.message}</p>
          </div>
          <button
            type="button"
            data-testid={`emergency-dismiss-${a.id}`}
            onClick={() => dismiss(a.id)}
            title="Masquer cette alerte"
            className="p-1 rounded-lg hover:bg-white/20 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
