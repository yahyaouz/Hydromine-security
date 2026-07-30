import {
  Site,
  HsePreuve,
  HseSignal,
  HseTendance,
  HsePointPositif,
  HseWeeklyReport,
  SignalNiveau,
  SignalCategorie
} from '../types';

const NIVEAU_PRIORITY: Record<SignalNiveau, number> = {
  CRITIQUE: 4,
  ALERTE: 3,
  ATTENTION: 2,
  INFORMATION: 1,
};

function formatDateFr(dateStr?: string): string {
  if (!dateStr) return 'Date inconnue';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

function daysBetween(d1Str: string, d2Str: string): number {
  const d1 = new Date(d1Str).getTime();
  const d2 = new Date(d2Str).getTime();
  if (isNaN(d1) || isNaN(d2)) return 0;
  return Math.abs(d2 - d1) / (1000 * 3600 * 24);
}

export function generateHseWeeklyReport(data: {
  audits?: any[];
  anomalies?: any[];
  evenements?: any[];
  sensibilisations?: any[];
  plan_actions?: any[];
  dialogues?: any[];
  isoScores?: { iso45001: any; iso14001: any; iso9001: any } | null;
  sites: Site[];
  periodeJours?: number;
}): HseWeeklyReport {
  const now = new Date();
  const periodeJours = data.periodeJours ?? 30;
  const nowTime = now.getTime();

  const periodeFin = now.toISOString();
  const periodeDebutDate = new Date(nowTime - periodeJours * 24 * 3600 * 1000);
  const periodeDebut = periodeDebutDate.toISOString();

  const audits = data.audits || [];
  const anomalies = data.anomalies || [];
  const evenements = data.evenements || [];
  const sensibilisations = data.sensibilisations || [];
  const plan_actions = data.plan_actions || [];
  const dialogues = data.dialogues || [];
  const sites = data.sites && data.sites.length > 0
    ? data.sites
    : ['DRAA SFAR', 'BOU-AZZER', 'BLEIDA', 'GANNTOUR', 'YOUSSOUFIA'];

  const nbSaisiesAnalysees =
    audits.length +
    anomalies.length +
    evenements.length +
    sensibilisations.length +
    plan_actions.length +
    dialogues.length;

  const rawSignaux: HseSignal[] = [];

  // Helper filter by days limit
  const isRecent = (dateStr?: string, maxDays: number = 30) => {
    if (!dateStr) return false;
    const t = new Date(dateStr).getTime();
    if (isNaN(t)) return false;
    return (nowTime - t) <= maxDays * 24 * 3600 * 1000 && t <= nowTime;
  };

  // Helper text match
  const matchGeotechKeywords = (text?: string): boolean => {
    if (!text) return false;
    const keywords = ["fractur", "discontinu", "instab", "fissur", "éboul", "chute", "toit", "purge"];
    const lower = text.toLowerCase();
    return keywords.some(kw => lower.includes(kw));
  };

  // ==========================================
  // RÈGLE 1 — Convergence observations terrain (GEOTECHNIQUE)
  // ==========================================
  sites.forEach(chantier => {
    const matchingAudits = audits.filter(a => {
      const siteMatch = a.site === chantier || a.chantier === chantier;
      if (!siteMatch) return false;

      const dateStr = a.date || a.createdAt || a.dateAudit;
      if (!isRecent(dateStr, 30)) return false;

      const obsText = `${a.observations || ''} ${a.description || ''} ${a.commentaire || ''} ${a.notes || ''} ${a.constat || ''}`;
      return matchGeotechKeywords(obsText);
    });

    if (matchingAudits.length >= 2) {
      const level: SignalNiveau = matchingAudits.length >= 3 ? 'CRITIQUE' : 'ALERTE';
      const preuves: HsePreuve[] = matchingAudits.map(a => {
        const obsText = a.observations || a.description || a.commentaire || a.notes || 'Observation géotechnique détectée';
        const dateStr = a.date || a.createdAt || a.dateAudit || periodeFin;
        return {
          source: `Visite / Audit terrain (${chantier})`,
          observation: obsText.substring(0, 160) + (obsText.length > 160 ? '...' : ''),
          date: formatDateFr(dateStr),
          collection: 'audits',
          docId: a.id,
          targetTab: 'visites'
        };
      });

      rawSignaux.push({
        id: `sig-geotech-${chantier}-${Date.now()}`,
        chantier: chantier as Site | 'TOUS',
        niveau: level,
        categorie: 'GEOTECHNIQUE',
        titre: `Signaux géotechniques répétés — ${chantier}`,
        description: `${matchingAudits.length} observations mentionnant des risques géotechniques sur ${chantier} au cours des 30 derniers jours.`,
        preuves,
        recommendation: "Renforcer la surveillance géotechnique et la purge systématique du toit et des parements avant chaque reprise.",
        generatedAt: new Date().toISOString()
      });
    }
  });

  // ==========================================
  // RÈGLE 2 — Anomalie récurrente non résolue (CONFORMITE)
  // ==========================================
  sites.forEach(chantier => {
    const siteAnomalies = anomalies.filter(an => {
      const sMatch = an.site === chantier || an.chantier === chantier;
      if (!sMatch) return false;
      const dateStr = an.date || an.createdAt || an.dateDetection;
      if (!isRecent(dateStr, 30)) return false;
      const status = (an.statut || an.status || '').toUpperCase();
      return status !== 'RESOLU' && status !== 'CLOTURE' && status !== 'TERMINE';
    });

    // Group by type
    const byType: Record<string, any[]> = {};
    siteAnomalies.forEach(an => {
      const t = an.type || an.categorie || 'General';
      if (!byType[t]) byType[t] = [];
      byType[t].push(an);
    });

    Object.entries(byType).forEach(([typeAnomalie, list]) => {
      if (list.length >= 3) {
        const preuves: HsePreuve[] = list.map(an => ({
          source: `Signalement anomalie (${typeAnomalie})`,
          observation: (an.description || an.titre || 'Anomalie non résolue').substring(0, 160),
          date: formatDateFr(an.date || an.createdAt || an.dateDetection),
          collection: 'anomalies',
          docId: an.id,
          targetTab: 'anomalies'
        }));

        rawSignaux.push({
          id: `sig-anomalie-${chantier}-${typeAnomalie}-${Date.now()}`,
          chantier: chantier as Site | 'TOUS',
          niveau: 'ATTENTION',
          categorie: 'CONFORMITE',
          titre: `Anomalie récurrente non clôturée — ${typeAnomalie} sur ${chantier}`,
          description: `${list.length} anomalies de type "${typeAnomalie}" restent non résolues sur ${chantier} sur les 30 derniers jours.`,
          preuves,
          recommendation: "Ouvrir un plan d'action correctif sur la cause racine de cette anomalie et affecter un responsable précis.",
          generatedAt: new Date().toISOString()
        });
      }
    });
  });

  // ==========================================
  // RÈGLE 3 — Retard sensibilisations (PERFORMANCE)
  // ==========================================
  const currentDayOfMonth = now.getDate();
  sites.forEach(chantier => {
    const siteSensib = sensibilisations.filter(s => {
      const sMatch = s.site === chantier || s.chantier === chantier;
      if (!sMatch) return false;
      const status = (s.statut || s.status || '').toUpperCase();
      return status === 'FAIT' || status === 'REALISE' || status === 'TERMINE';
    });

    const realisationsCount = siteSensib.length;
    const objectifMois = 4;
    let inDelay = false;

    if (currentDayOfMonth >= 20 && realisationsCount < 2) {
      inDelay = true;
    } else if (currentDayOfMonth < 20 && currentDayOfMonth >= 10 && realisationsCount < 1) {
      inDelay = true;
    }

    if (inDelay) {
      const preuves: HsePreuve[] = [
        {
          source: `Objectif mensuel ${chantier}`,
          observation: `Réalisées: ${realisationsCount} / Objectif: ${objectifMois} sensibilisations ce mois (Au ${currentDayOfMonth} du mois)`,
          date: formatDateFr(now.toISOString()),
          collection: 'sensibilisations',
          targetTab: 'sensibilisations'
        },
        {
          source: `Historique récent ${chantier}`,
          observation: siteSensib.length > 0
            ? `Dernière sensibilisation enregistrée le ${formatDateFr(siteSensib[0].date || siteSensib[0].createdAt)}`
            : `Aucune sensibilisation enregistrée sur ${chantier} ce mois-ci.`,
          date: formatDateFr(now.toISOString()),
          collection: 'sensibilisations',
          targetTab: 'sensibilisations'
        }
      ];

      rawSignaux.push({
        id: `sig-sensib-${chantier}-${Date.now()}`,
        chantier: chantier as Site | 'TOUS',
        niveau: 'INFORMATION',
        categorie: 'PERFORMANCE',
        titre: `Retard dans les sensibilisations HSE — ${chantier}`,
        description: `Seulement ${realisationsCount} sensibilisations réalisées sur un objectif de ${objectifMois}/mois pour le chantier ${chantier}.`,
        preuves,
        recommendation: "Planifier immédiatement les causeries sécurité manquantes avec les chefs d'équipe avant la fin du mois.",
        generatedAt: new Date().toISOString()
      });
    }
  });

  // ==========================================
  // RÈGLE 4 — Concentration d'événements (COMPORTEMENTAL)
  // ==========================================
  sites.forEach(chantier => {
    const recentEvts = evenements.filter(e => {
      const sMatch = e.site === chantier || e.chantier === chantier;
      if (!sMatch) return false;
      const dateStr = e.date || e.createdAt || e.dateEvenement;
      return isRecent(dateStr, 15);
    });

    if (recentEvts.length >= 2) {
      const hasAccident = recentEvts.some(e => {
        const type = (e.type || e.nature || '').toUpperCase();
        return type.includes('ACCIDENT') && !type.includes('QUASI');
      });

      const level: SignalNiveau = hasAccident ? 'CRITIQUE' : 'ALERTE';
      const preuves: HsePreuve[] = recentEvts.map(e => ({
        source: `Événement ${e.type || 'HSE'} (${chantier})`,
        observation: (e.description || e.titre || 'Événement enregistré').substring(0, 160),
        date: formatDateFr(e.date || e.createdAt || e.dateEvenement),
        collection: 'evenements',
        docId: e.id,
        targetTab: 'incidents'
      }));

      rawSignaux.push({
        id: `sig-evt-${chantier}-${Date.now()}`,
        chantier: chantier as Site | 'TOUS',
        niveau: level,
        categorie: 'COMPORTEMENTAL',
        titre: `Concentration d'événements HSE — ${chantier}`,
        description: `${recentEvts.length} événements HSE enregistrés sur le chantier ${chantier} au cours des 15 derniers jours.`,
        preuves,
        recommendation: "Analyser les facteurs organisationnels et comportementaux communs et organiser un arrêt de sécurité (Safety Stop).",
        generatedAt: new Date().toISOString()
      });
    }
  });

  // ==========================================
  // RÈGLE 5 — CAPA en retard (CONFORMITE)
  // ==========================================
  sites.forEach(chantier => {
    const overdueCapas = plan_actions.filter(pa => {
      const sMatch = pa.site === chantier || pa.chantier === chantier;
      if (!sMatch) return false;
      const priority = (pa.priorite || pa.priority || '').toUpperCase();
      if (priority !== 'HAUTE' && priority !== 'CRITIQUE' && priority !== 'HIGH') return false;
      const status = (pa.statut || pa.status || '').toUpperCase();
      if (status === 'TERMINE' || status === 'CLOS' || status === 'RESOLU') return false;

      const dateOpen = pa.dateOuverture || pa.createdAt || pa.date;
      if (!dateOpen) return false;
      return daysBetween(dateOpen, now.toISOString()) > 15;
    });

    if (overdueCapas.length >= 2) {
      const preuves: HsePreuve[] = overdueCapas.map(pa => ({
        source: `Action CAPA ${pa.priorite || 'Haute'}`,
        observation: (pa.action || pa.titre || pa.description || 'Action corrective en retard').substring(0, 160),
        date: formatDateFr(pa.dateOuverture || pa.createdAt),
        collection: 'plan_actions',
        docId: pa.id,
        targetTab: 'actions'
      }));

      rawSignaux.push({
        id: `sig-capa-${chantier}-${Date.now()}`,
        chantier: chantier as Site | 'TOUS',
        niveau: 'ATTENTION',
        categorie: 'CONFORMITE',
        titre: `Plans d'action prioritaires en retard — ${chantier}`,
        description: `${overdueCapas.length} actions correctives à priorité haute sont ouvertes depuis plus de 15 jours sur ${chantier}.`,
        preuves,
        recommendation: "Relancer les responsables d'actions désignés et fixer des jalons de clôture fermes lors de la réunion HSE hebdomadaire.",
        generatedAt: new Date().toISOString()
      });
    }
  });

  // ==========================================
  // RÈGLE 6 — Absence de signalement quasi-accidents (COMPORTEMENTAL)
  // ==========================================
  sites.forEach(chantier => {
    const allSiteDocsCount =
      audits.filter(a => a.site === chantier || a.chantier === chantier).length +
      anomalies.filter(an => an.site === chantier || an.chantier === chantier).length +
      evenements.filter(e => e.site === chantier || e.chantier === chantier).length;

    if (allSiteDocsCount >= 5) {
      const nearMisses = evenements.filter(e => {
        const sMatch = e.site === chantier || e.chantier === chantier;
        if (!sMatch) return false;
        const type = (e.type || e.nature || '').toUpperCase();
        return type.includes('QUASI') || type.includes('NEAR_MISS');
      });

      const recentNearMisses = nearMisses.filter(e => isRecent(e.date || e.createdAt, 30));

      if (recentNearMisses.length === 0) {
        const preuves: HsePreuve[] = [
          {
            source: `Données terrain (${chantier})`,
            observation: `${allSiteDocsCount} saisies enregistrées au total sur ce chantier, mais 0 quasi-accident déclaré en 30 jours.`,
            date: formatDateFr(now.toISOString()),
            collection: 'evenements',
            targetTab: 'incidents'
          },
          {
            source: `Indicateur de culture HSE`,
            observation: `Absence totale de remontée de sous-incidents (Ratio d'Heinrich non alimenté).`,
            date: formatDateFr(now.toISOString()),
            collection: 'evenements',
            targetTab: 'incidents'
          }
        ];

        rawSignaux.push({
          id: `sig-nearmiss-${chantier}-${Date.now()}`,
          chantier: chantier as Site | 'TOUS',
          niveau: 'INFORMATION',
          categorie: 'COMPORTEMENTAL',
          titre: `Aucun quasi-accident signalé — ${chantier}`,
          description: `Aucun quasi-accident n'a été remonté sur ${chantier} ces 30 derniers jours malgré une activité terrain soutenue.`,
          preuves,
          recommendation: "Rappeler aux équipes que signaler un quasi-accident est un acte de responsabilité visant la prévention et non une recherche de faute.",
          generatedAt: new Date().toISOString()
        });
      }
    }
  });

  // ==========================================
  // RÈGLE 7 — Régression score ISO (CONFORMITE)
  // ==========================================
  if (data.isoScores) {
    const norms: ('iso45001' | 'iso14001' | 'iso9001')[] = ['iso45001', 'iso14001', 'iso9001'];
    norms.forEach(normKey => {
      const normRes = (data.isoScores as any)[normKey];
      if (normRes && normRes.history && normRes.history.length >= 2) {
        const hist = normRes.history;
        const curr = hist[hist.length - 1]?.pourcentage ?? 0;
        const prev = hist[hist.length - 2]?.pourcentage ?? 0;

        if (prev - curr >= 10) {
          const normLabel = normKey === 'iso45001' ? 'ISO 45001' : normKey === 'iso14001' ? 'ISO 14001' : 'ISO 9001';
          const preuves: HsePreuve[] = [
            {
              source: `Score Mois Précédent (${normLabel})`,
              observation: `Score de conformité: ${prev}%`,
              date: formatDateFr(hist[hist.length - 2]?.date || now.toISOString()),
              collection: 'iso_scores',
              targetTab: 'iso'
            },
            {
              source: `Score Mois En Cours (${normLabel})`,
              observation: `Score de conformité: ${curr}% (Chute de ${prev - curr} points)`,
              date: formatDateFr(hist[hist.length - 1]?.date || now.toISOString()),
              collection: 'iso_scores',
              targetTab: 'iso'
            }
          ];

          rawSignaux.push({
            id: `sig-isoreg-${normKey}-${Date.now()}`,
            chantier: 'TOUS',
            niveau: 'ATTENTION',
            categorie: 'CONFORMITE',
            titre: `Régression conformité ${normLabel} — Groupe`,
            description: `Le score de conformité ${normLabel} a chuté de ${prev - curr} points par rapport au mois dernier (${curr}% vs ${prev}%).`,
            preuves,
            recommendation: "Identifier et corriger en priorité les exigences réglementaires et clauses ISO en régression avant le prochain audit.",
            generatedAt: new Date().toISOString()
          });
        }
      }
    });
  }

  // ==========================================
  // RÈGLE 8 — Surveillance environnementale BOU-AZZER (ENVIRONNEMENTAL)
  // ==========================================
  const bouAzzerSite = sites.find(s => s.toUpperCase().includes('BOU-AZZER') || s.toUpperCase().includes('BOUAZZER')) || 'BOU-AZZER';
  const bouAzzerAudits = audits.filter(a => (a.site || a.chantier || '').toUpperCase().includes('BOU-AZZER'));

  if (bouAzzerAudits.length > 0) {
    const sortedBouAzzer = [...bouAzzerAudits].sort((a, b) => {
      const tA = new Date(a.date || a.createdAt || 0).getTime();
      const tB = new Date(b.date || b.createdAt || 0).getTime();
      return tB - tA;
    });

    const lastAuditDateStr = sortedBouAzzer[0].date || sortedBouAzzer[0].createdAt;
    if (lastAuditDateStr && daysBetween(lastAuditDateStr, now.toISOString()) > 7) {
      const preuves: HsePreuve[] = [
        {
          source: "Dernier relevé environnemental enregistré",
          observation: `Dernière inspection / mesure effectuée le ${formatDateFr(lastAuditDateStr)}`,
          date: formatDateFr(lastAuditDateStr),
          collection: 'audits',
          docId: sortedBouAzzer[0].id,
          targetTab: 'visites'
        },
        {
          source: "Exigence ISO 14001 (BOU-AZZER)",
          observation: "Fréquence obligatoire des relevés arsenic et métaux lourds: 7 jours max.",
          date: formatDateFr(now.toISOString()),
          collection: 'audits',
          targetTab: 'visites'
        }
      ];

      rawSignaux.push({
        id: `sig-bouazzer-env-${Date.now()}`,
        chantier: bouAzzerSite as Site | 'TOUS',
        niveau: 'ALERTE',
        categorie: 'ENVIRONNEMENTAL',
        titre: `Surveillance environnementale arsenic interrompue — BOU-AZZER`,
        description: `Aucun relevé de surveillance environnementale n'a été trouvé pour le site BOU-AZZER depuis plus de 7 jours.`,
        preuves,
        recommendation: "Reprendre immédiatement les relevés d'analyse des eaux et poussières — exigence critique ISO 14001.",
        generatedAt: new Date().toISOString()
      });
    }
  }

  // ABSOLUTE RULE FILTERING: Filter out any signal with fewer than 2 proofs!
  const validSignaux = rawSignaux.filter(s => s.preuves && s.preuves.length >= 2);

  // Sort signals by priority DESC
  validSignaux.sort((a, b) => NIVEAU_PRIORITY[b.niveau] - NIVEAU_PRIORITY[a.niveau]);

  // ==========================================
  // POINTS POSITIFS
  // ==========================================
  const pointsPositifs: HsePointPositif[] = [];

  // 1. CAPA closed on time
  const closedCapas = plan_actions.filter(pa => {
    const status = (pa.statut || pa.status || '').toUpperCase();
    return status === 'TERMINE' || status === 'CLOS' || status === 'RESOLU';
  });
  if (plan_actions.length > 0) {
    const rateClosed = Math.round((closedCapas.length / plan_actions.length) * 100);
    if (rateClosed >= 85) {
      pointsPositifs.push({
        chantier: 'TOUS',
        titre: "Excellent taux de clôture des plans d'action",
        detail: `${rateClosed}% des actions correctives engagées ont été finalisées avec succès.`,
        valeur: `${rateClosed}%`
      });
    }
  }

  // 2. Sensibilisations target reached
  sites.forEach(chantier => {
    const countSensib = sensibilisations.filter(s => (s.site === chantier || s.chantier === chantier) && (s.statut === 'FAIT' || s.statut === 'REALISE')).length;
    if (countSensib >= 4) {
      pointsPositifs.push({
        chantier: chantier as Site | 'TOUS',
        titre: `Objectif sensibilisations atteint — ${chantier}`,
        detail: `${countSensib} causeries sécurité animées ce mois sur le chantier.`,
        valeur: `${countSensib}/4`
      });
    }
  });

  // 3. Zero accidents on site
  sites.forEach(chantier => {
    const siteEvts = evenements.filter(e => e.site === chantier || e.chantier === chantier);
    const accidents = siteEvts.filter(e => {
      const t = (e.type || e.nature || '').toUpperCase();
      return t.includes('ACCIDENT') && !t.includes('QUASI');
    });
    if (siteEvts.length > 0 && accidents.length === 0) {
      pointsPositifs.push({
        chantier: chantier as Site | 'TOUS',
        titre: `Aucun accident ce mois — ${chantier}`,
        detail: `Performance sécurité exemplaire maintenue sans arrêt de travail.`,
        valeur: `0 accident`
      });
    }
  });

  // 4. ISO score >= 85
  if (data.isoScores) {
    if (data.isoScores.iso45001?.pourcentage >= 85) {
      pointsPositifs.push({
        chantier: 'TOUS',
        titre: "Conformité ISO 45001 excellente",
        detail: `Le système de management SST atteint ${data.isoScores.iso45001.pourcentage}% de conformité.`,
        valeur: `${data.isoScores.iso45001.pourcentage}%`
      });
    }
  }

  // ==========================================
  // TENDANCES
  // ==========================================
  const tendances: HseTendance[] = [];

  // Anomalies trend
  const currAnomalies = anomalies.filter(a => isRecent(a.date || a.createdAt, 30)).length;
  const prevAnomalies = anomalies.filter(a => {
    const d = a.date || a.createdAt;
    if (!d) return false;
    const t = new Date(d).getTime();
    return (nowTime - t) > 30 * 24 * 3600 * 1000 && (nowTime - t) <= 60 * 24 * 3600 * 1000;
  }).length;
  const deltaAnomalies = currAnomalies - prevAnomalies;
  tendances.push({
    indicateur: "Anomalies signalées",
    valeurActuelle: currAnomalies,
    valeurPrecedente: prevAnomalies,
    unite: "signalements",
    tendance: deltaAnomalies > 1 ? 'HAUSSE' : deltaAnomalies < -1 ? 'BAISSE' : 'STABLE',
    commentaire: deltaAnomalies > 1 ? "Vigilance : hausse des écarts signalés sur le terrain." : "Diminution des anomalies identifiées."
  });

  // Sensibilisations trend
  const currSensib = sensibilisations.filter(s => isRecent(s.date || s.createdAt, 30)).length;
  const prevSensib = sensibilisations.filter(s => {
    const d = s.date || s.createdAt;
    if (!d) return false;
    const t = new Date(d).getTime();
    return (nowTime - t) > 30 * 24 * 3600 * 1000 && (nowTime - t) <= 60 * 24 * 3600 * 1000;
  }).length;
  const deltaSensib = currSensib - prevSensib;
  tendances.push({
    indicateur: "Sensibilisations réalisées",
    valeurActuelle: currSensib,
    valeurPrecedente: prevSensib,
    unite: "causeries",
    tendance: deltaSensib > 1 ? 'HAUSSE' : deltaSensib < -1 ? 'BAISSE' : 'STABLE',
    commentaire: deltaSensib >= 0 ? "Rythme de sensibilisation soutenu sur l'ensemble des chantiers." : "Léger ralentissement des formations terrain."
  });

  // Near miss trend
  const currNearMiss = evenements.filter(e => {
    const t = (e.type || '').toUpperCase();
    return (t.includes('QUASI') || t.includes('NEAR')) && isRecent(e.date || e.createdAt, 30);
  }).length;
  const prevNearMiss = evenements.filter(e => {
    const t = (e.type || '').toUpperCase();
    const d = e.date || e.createdAt;
    if (!d) return false;
    const time = new Date(d).getTime();
    return (t.includes('QUASI') || t.includes('NEAR')) && (nowTime - time) > 30 * 24 * 3600 * 1000 && (nowTime - time) <= 60 * 24 * 3600 * 1000;
  }).length;
  const deltaNearMiss = currNearMiss - prevNearMiss;
  tendances.push({
    indicateur: "Quasi-accidents signalés",
    valeurActuelle: currNearMiss,
    valeurPrecedente: prevNearMiss,
    unite: "remontées",
    tendance: deltaNearMiss > 0 ? 'HAUSSE' : deltaNearMiss < 0 ? 'BAISSE' : 'STABLE',
    commentaire: currNearMiss > 0 ? "Remontée d'information proactive des équipes terrain." : "Culture du signalement à dynamiser."
  });

  const iso45Score = data.isoScores?.iso45001?.pourcentage ?? 0;
  const iso14Score = data.isoScores?.iso14001?.pourcentage ?? 0;
  const iso9Score = data.isoScores?.iso9001?.pourcentage ?? 0;

  return {
    dateGeneration: now.toISOString(),
    periodeDebut,
    periodeFin,
    nbSaisiesAnalysees,
    signaux: validSignaux,
    pointsPositifs,
    tendances,
    scoreIsoSemaine: data.isoScores ? {
      iso45001: iso45Score,
      iso14001: iso14Score,
      iso9001: iso9Score,
    } : null,
    dataInsuffisante: nbSaisiesAnalysees < 5
  };
}
