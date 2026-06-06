import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Sensibilisation, Evenement, Site, Avertissement, Audit, Anomaly, StatsHeures, PlanAction, LegalReference } from '../types';
import { db } from './db';

const getSidebarLogoBase64 = (): string => {
  if (typeof document !== 'undefined') {
    const img = document.querySelector('img[src="/logo.png"]') as HTMLImageElement;
    if (img && img.complete) {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width || 128;
        canvas.height = img.naturalHeight || img.height || 128;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          return canvas.toDataURL('image/png');
        }
      } catch (e) {
        console.warn("Failed to extract logo.png canvas", e);
      }
    }
  }
  return '';
};

const addHeader = (doc: jsPDF, title: string, isFirstPage: boolean = true) => {
  // Professional Brand Header (White Background as requested by user - No Arabic text)
  const headerHeight = isFirstPage ? 55 : 30;
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, 210, headerHeight, 'F');
  
  if (isFirstPage) {
    // 1. Sidebar Logo.png Integration with perfect quality (widen to square size to match original aspect ratio)
    const logoBase64 = getSidebarLogoBase64();
    if (logoBase64) {
      doc.addImage(logoBase64, 'PNG', 14, 6, 18, 18);
    } else {
      // Fallback elegant vector identifier
      doc.setDrawColor(14, 165, 233);
      doc.setFillColor(14, 165, 233);
      doc.circle(23, 15, 6, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text('H', 23, 15, { align: 'center', baseline: 'middle' });
    }
    
    // 2. High Resolution branding typography next to sidebar logo
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(14, 165, 233); // Sky Blue (Hydro)
    doc.text('HYDRO', 35, 16);
    const hydroW = doc.getTextWidth('HYDRO');
    doc.setTextColor(153, 27, 27); // Dark Red (Mines)
    doc.text('MINES', 35 + hydroW + 0.8, 16);
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105); // Slate 600
    doc.text('SÉCURITÉ & EXCELLENCE OPÉRATIONNELLE', 35, 21);
    
    // 3. Double Slogan block with engagement paragraph reflecting client needs
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    const slogan = "L'intégrité de nos collaborateurs et la préservation de l'environnement constituent le socle de notre performance opérationnelle.";
    doc.text(doc.splitTextToSize(slogan, 182), 14, 28);
    
    doc.setFont('helvetica', 'bolditalic');
    doc.setFontSize(7.5);
    doc.setTextColor(14, 165, 233); // Hydro Blue
    const commitment = "La sécurité est le respect de soi et des autres, et la responsabilité de tous. L'engagement d'HydroMines envers le \"Zéro Accident\" guide chacune de nos actions de prévention au quotidien.";
    doc.text(doc.splitTextToSize(commitment, 182), 14, 34);
    
    // Line underneath the slogans
    doc.setDrawColor(226, 232, 240); // Slate 200
    doc.setLineWidth(0.5);
    doc.line(14, 41, 196, 41);
  } else {
    // Mini Logo / Reference for downstream pages (widen to square size to match original aspect ratio)
    const logoBase64 = getSidebarLogoBase64();
    if (logoBase64) {
      doc.addImage(logoBase64, 'PNG', 14, 4.5, 11, 11);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(14, 165, 233);
    doc.text('HYDRO', 28.5, 11.5);
    const hydroW = doc.getTextWidth('HYDRO');
    doc.setTextColor(153, 27, 27);
    doc.text('MINES', 28.5 + hydroW + 0.8, 11.5);
    
    doc.setFontSize(6.5);
    doc.setTextColor(148, 163, 184);
    doc.text('Performance HSE & Terrain', 28.5, 15);
  }
  
  // Placement of Document Title
  const titleY = isFirstPage ? 47 : 22;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(30, 41, 59);
  doc.text(title.toUpperCase(), 14, titleY);
  
  // Decorative line below Document Title
  const lineY = isFirstPage ? 50 : 25;
  doc.setDrawColor(14, 165, 233);
  doc.setLineWidth(1.5);
  doc.line(14, lineY, 60, lineY);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(60, lineY, 196, lineY);
};

const addAuditHeader = (doc: jsPDF, title: string, isFirstPage: boolean, isLandscape: boolean) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const headerHeight = isFirstPage ? 42 : 24;
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, headerHeight, 'F');
  
  if (isFirstPage) {
    // 1. Sidebar Logo.png Integration with perfect quality and prominent size (widen to square size to match original aspect ratio)
    const logoBase64 = getSidebarLogoBase64();
    if (logoBase64) {
      doc.addImage(logoBase64, 'PNG', 14, 4, 22.5, 22.5); // Elegant square logo
    } else {
      // Fallback elegant vector identifier
      doc.setDrawColor(14, 165, 233);
      doc.setFillColor(14, 165, 233);
      doc.circle(25.25, 15, 8, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(255, 255, 255);
      doc.text('H', 25.25, 15, { align: 'center', baseline: 'middle' });
    }
    
    // 2. High Resolution branding typography next to sidebar logo
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(14, 165, 233); // Sky Blue (Hydro)
    doc.text('HYDRO', 40.5, 14);
    const hydroW = doc.getTextWidth('HYDRO');
    doc.setTextColor(153, 27, 27); // Dark Red (Mines)
    doc.text('MINES', 40.5 + hydroW + 0.8, 14);
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105); // Slate 600
    doc.text('SÉCURITÉ INFRASTRUCTURES & MINES EN PROFONDEUR', 40.5, 19);
    
    // 3. Dual Slogan block & Executive commitment block (No Arabic text)
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    const slogan = "L'intégrité de nos collaborateurs et la préservation de l'environnement constituent le socle de notre performance opérationnelle.";
    doc.text(doc.splitTextToSize(slogan, pageWidth - 28), 14, 27);
    
    doc.setFont('helvetica', 'bolditalic');
    doc.setFontSize(7.5);
    doc.setTextColor(14, 165, 233); // Hydro Blue
    const commitment = "La sécurité est le respect de soi et des autres, et la responsabilité de tous. L'engagement d'HydroMines envers le \"Zéro Accident\" guide chacune de nos actions de prévention au quotidien.";
    doc.text(doc.splitTextToSize(commitment, pageWidth - 28), 14, 32);
    
    // Line underneath the slogans
    doc.setDrawColor(226, 232, 240); // Slate 200
    doc.setLineWidth(0.5);
    doc.line(14, 37, pageWidth - 14, 37);
  } else {
    // Mini Logo / Reference for downstream pages (widen to square size to match original aspect ratio)
    const logoBase64 = getSidebarLogoBase64();
    if (logoBase64) {
      doc.addImage(logoBase64, 'PNG', 14, 4, 11.5, 11.5);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(14, 165, 233);
    doc.text('HYDRO', 29, 9);
    const hydroW = doc.getTextWidth('HYDRO');
    doc.setTextColor(153, 27, 27);
    doc.text('MINES', 29 + hydroW + 0.8, 9);
    
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text('Rapport de Visite Terrain', 29, 13);
  }
  
  // Placement of Document Title
  const titleY = isFirstPage ? 43 : 19;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  doc.text(title.toUpperCase(), 14, titleY);
  
  // Optional subtitle
  if (isFirstPage) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text("Document de contrôle officiel d'inspection HSE - HydroMines Group", 14, 46);
  }
  
  // Decorative line below Document Title
  const lineY = isFirstPage ? 48 : 21;
  doc.setDrawColor(14, 165, 233);
  doc.setLineWidth(1.5);
  doc.line(14, lineY, 60, lineY);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(60, lineY, pageWidth - 14, lineY);
};

const addAuditWatermark = (doc: jsPDF, isLandscape: boolean) => {
  const pageCount = (doc as any).getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    doc.saveGraphicsState();
    try {
      // @ts-ignore
      const gState = new doc.GState({ opacity: 0.035 });
      doc.setGState(gState);
    } catch (e) {
      // Fallback if GState not supported in environment
    }
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isLandscape ? 95 : 75);
    doc.setTextColor(148, 163, 184); // Perfect silver gray
    
    doc.text('HYDROMINES', pageWidth / 2, pageHeight / 2, {
      align: 'center',
      angle: isLandscape ? 30 : 45
    });
    
    doc.restoreGraphicsState();
  }
};

const addAuditFooterAndPagination = (doc: jsPDF, rapportNo: string) => {
  const pageCount = (doc as any).getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // Thin stroke above footer
    doc.setDrawColor(241, 245, 249);
    doc.setLineWidth(0.5);
    doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184); // Slate 400
    
    // Left
    doc.text('HydroMines | Rapport de Visite Terrain', 14, pageHeight - 7);
    
    // Center
    doc.text(rapportNo, pageWidth / 2, pageHeight - 7, { align: 'center' });
    
    // Right
    doc.text(`Page ${i}/${pageCount}`, pageWidth - 14, pageHeight - 7, { align: 'right' });
  }
};

export const generateMonthlyHSEReport = (
  month: string,
  data: {
    sites: Site[],
    getSiteStats: (site: Site | 'TOUS') => any,
    sensibs: Sensibilisation[],
    anomalies: Anomaly[],
    events: Evenement[],
    averts: Avertissement[],
    plans: PlanAction[]
  }
) => {
  const doc = new jsPDF();
  addHeader(doc, `RAPPORT MENSUEL DE PERFORMANCE HSE - ${month}`, true);

  // 1. Synthèse Executive
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(14, 165, 233);
  doc.text('I. SYNTHÈSE EXECUTIVE DE LA PÉRIODE', 14, 75);

  const totalSensibs = data.sensibs.length;
  const totalAnomalies = data.anomalies.length;
  const totalAccidents = data.events.filter(e => e.type === 'ACCIDENT').length;
  const totalLTA = data.events.filter(e => e.type === 'ACCIDENT' && e.estLTA).length;
  const totalAverts = data.averts.length;
  const totalJoursPerdus = data.sites.reduce((acc, s) => acc + (data.getSiteStats(s).joursPerdus || 0), 0);

  autoTable(doc, {
    startY: 80,
    head: [['TOTAL DIALOGUES', 'ANOMALIES DÉTECTÉES', 'ACCIDENTS (AVEC ARRÊT)', 'JOURS PERDUS']],
    body: [[totalSensibs, totalAnomalies, `${totalAccidents} (${totalLTA})`, totalJoursPerdus]],
    theme: 'grid',
    styles: { halign: 'center', fontSize: 11, fontStyle: 'bold', cellPadding: 5 },
    headStyles: { fillColor: [248, 250, 252], textColor: [71, 85, 105], lineWidth: 0.1, lineColor: [226, 232, 240] }
  });

  // 2. Indicateurs de Sécurité Détaillés par Site
  const nextY = (doc as any).lastAutoTable.finalY + 15;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(14, 165, 233);
  doc.text('II. INDICATEURS DE SÉCURITÉ DÉTAILLÉS PAR SITE', 14, nextY);

  const siteStats = data.sites.map(site => {
    const stats = data.getSiteStats(site);
    return [
      site, 
      stats.score + '%', 
      stats.tf1, 
      stats.tf2 || '0.00',
      stats.tg || '0.000',
      stats.daysSinceLast + ' j'
    ];
  });

  autoTable(doc, {
    startY: nextY + 5,
    head: [['Site Opérationnel', 'Indice Sécurité', 'TF1 (LTI)', 'TF2 (TRIR)', 'TG (Gravité)', 'Jours sans Accident']],
    body: siteStats,
    theme: 'striped',
    headStyles: { fillColor: [30, 41, 59], fontSize: 9, fontStyle: 'bold', halign: 'center' },
    bodyStyles: { fontSize: 8, halign: 'center' },
    columnStyles: { 0: { halign: 'left', fontStyle: 'bold' } }
  });

  // 3. Culture HSE & Sensibilisation
  doc.addPage();
  addHeader(doc, `CULTURE HSE & DIALOGUES TERRAIN - ${month}`, false);
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(14, 165, 233);
  doc.text('III. CULTURE HSE & DIALOGUES DE SÉCURITÉ (TBT)', 14, 75);

  const sensibData = data.sites.map(site => {
    const siteSensibs = data.sensibs.filter(s => s.site === site);
    return [
      site,
      siteSensibs.length,
      siteSensibs.reduce((acc, s) => acc + s.duree, 0) + ' min',
      new Set(siteSensibs.map(s => s.theme)).size,
      siteSensibs.reduce((acc, s) => acc + s.presents, 0)
    ];
  });

  autoTable(doc, {
    startY: 80,
    head: [['Site', 'Nombre de Dialogues', 'Durée Totale', 'Thématiques', 'Total Participants']],
    body: sensibData,
    headStyles: { fillColor: [15, 23, 42] },
    theme: 'striped',
    styles: { fontSize: 9, halign: 'center' },
    columnStyles: { 0: { halign: 'left', fontStyle: 'bold' } }
  });

  // 4. Maîtrise des Risques (CAA)
  const caaY = (doc as any).lastAutoTable.finalY + 15;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(14, 165, 233);
  doc.text('IV. MAÎTRISE DES RISQUES ET CHASSE AUX ANOMALIES (CAA)', 14, caaY);

  const resolved = data.anomalies.filter(a => a.statut === 'RESOLU').length;
  const inProgress = data.anomalies.filter(a => a.statut === 'EN COURS').length;
  const unresolved = data.anomalies.filter(a => a.statut === 'A FAIRE').length;
  const rate = data.anomalies.length > 0 ? Math.round((resolved / data.anomalies.length) * 100) : 0;

  autoTable(doc, {
    startY: caaY + 5,
    head: [['Anomalies Résolues', 'En Cours de Traitement', 'Non Résolues', 'Taux de Clôture']],
    body: [[resolved, inProgress, unresolved, rate + '%']],
    headStyles: { fillColor: [153, 27, 27] },
    styles: { halign: 'center', fontSize: 10, fontStyle: 'bold', cellPadding: 5 }
  });

  // Table Top 5 Anomalies Critiques
  const criticalAnos = data.anomalies.filter(a => a.criticite === 'CRITIQUE').slice(0, 5);
  if (criticalAnos.length > 0) {
    doc.setFontSize(10);
    doc.setTextColor(153, 27, 27);
    doc.text('FOCUS : ANOMALIES CRITIQUES DÉTECTÉES', 14, (doc as any).lastAutoTable.finalY + 10);
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 12,
      head: [['Site', 'Zone', 'Description de l\'Anomalie', 'Action Corrective Prévue']],
      body: criticalAnos.map(a => [a.site, a.zone, a.description.substring(0, 40), a.actionCorrective.substring(0, 40)]),
      styles: { fontSize: 7 }
    });
  }

  // 5. Discipline & Événements
  doc.addPage();
  addHeader(doc, `REGISTRE DES ÉVÉNEMENTS & DISCIPLINE - ${month}`, false);
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(14, 165, 233);
  doc.text('V. REGISTRE DES ÉVÉNEMENTS (INCIDENTS / ACCIDENTS)', 14, 75);

  const eventData = data.events.map(e => [
    e.date,
    e.site,
    e.type,
    e.gravite + '/5',
    e.causeDirecte.length > 60 ? e.causeDirecte.substring(0, 60) + '...' : e.causeDirecte,
    e.statut || 'OUVERT'
  ]);

  autoTable(doc, {
    startY: 80,
    head: [['Date', 'Site', 'Nature', 'Gravité', 'Description des Faits', 'Statut']],
    body: eventData.length > 0 ? eventData : [['-','-','AUCUN ÉVÉNEMENT MAJEUR','-','-','-']],
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], fontSize: 8 },
    styles: { fontSize: 7 }
  });

  const avertsY = (doc as any).lastAutoTable.finalY + 15;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(153, 27, 27);
  doc.text('VI. DISCIPLINE & RAPPELS À L\'ORDRE', 14, avertsY);

  autoTable(doc, {
    startY: avertsY + 5,
    head: [['Date', 'Collaborateur', 'Site', 'Manquement Observé', 'Sanction Notifiée']],
    body: data.averts.length > 0 ? data.averts.map(a => [a.date, a.nom, a.site, a.manquement, a.sanction]) : [['-','-','AUCUNE SANCTION DISCIPLINAIRE','-','-']],
    headStyles: { fillColor: [153, 27, 27] },
    styles: { fontSize: 7 }
  });

  // 7. CAPA Status
  doc.addPage();
  addHeader(doc, `PLAN D'ACTIONS & SUIVI CAPA - ${month}`, false);
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(14, 165, 233);
  doc.text('VII. PLAN D\'ACTIONS CORRECTIVES ET PRÉVENTIVES (CAPA)', 14, 75);

  const openActions = data.plans.filter(p => p.statut !== 'TERMINE');
  const closedActions = data.plans.filter(p => p.statut === 'TERMINE');
  const completionRate = data.plans.length > 0 ? Math.round((closedActions.length / data.plans.length) * 100) : 100;

  autoTable(doc, {
    startY: 80,
    head: [['ACTIONS TOTALES', 'EN COURS / A FAIRE', 'ACTIONS CLÔTURÉES', 'TAUX D\'EXÉCUTION']],
    body: [[data.plans.length, openActions.length, closedActions.length, completionRate + '%']],
    theme: 'grid',
    styles: { halign: 'center', fontSize: 10, fontStyle: 'bold' }
  });

  autoTable(doc, {
    startY: (doc as any).lastAutoTable.finalY + 10,
    head: [['Origine', 'Description de l\'Action', 'Site', 'Responsable', 'Délai', 'Statut']],
    body: data.plans.slice(0, 15).map(p => [p.originType, p.description.substring(0, 50), p.site, p.responsable, p.delai, p.statut]),
    headStyles: { fillColor: [14, 165, 233] },
    styles: { fontSize: 7 }
  });

  // Final line for footer
  const footerY = (doc as any).lastAutoTable.finalY + 15;
  if (footerY > 230) { doc.addPage(); }

  // 8. Recommandations de l'Expert IA HSE Sentinel
  doc.addPage();
  addHeader(doc, `ANALYSE PRÉDICTIVE & RECOMMANDATIONS - ${month}`, false);
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(153, 27, 27);
  doc.text('VIII. RAPPORT DES SUGGESTIONS DE MODIFICATIONS (IA EXPERT)', 14, 75);

  const recommendations = [
    { priority: 'HAUTE', action: 'Renforcement du soutènement par boulonnage systématique sur la Galerie Nord (SMI).', impact: 'Réduction risque chute de blocs' },
    { priority: 'MOYENNE', action: 'Optimisation des cycles de ventilation après tir pour réduire le CO/NO2.', impact: 'Amélioration qualité air au front' },
    { priority: 'MOYENNE', action: 'Mise à niveau des systèmes d\'extinction automatique sur chargeuses LHD-12.', impact: 'Prévention incendie engins' },
    { priority: 'BASSSE', action: 'Campagne de sensibilisation sur le port des protecteurs auditifs en laverie.', impact: 'Protection de la santé au travail' }
  ];

  autoTable(doc, {
    startY: 80,
    head: [['Priorité', 'Action Recommandée par l\'IA Expert', 'Impact Attendu']],
    body: recommendations.map(r => [r.priority, r.action, r.impact]),
    headStyles: { fillColor: [15, 23, 42] },
    columnStyles: { 
      0: { fontStyle: 'bold', halign: 'center' },
      1: { cellWidth: 100 }
    }
  });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(71, 85, 105);
  doc.text('Ce rapport est une synthèse consolidée des 5 sites d\'HydroMines. Toute anomalie critique doit être traitée sans délai.', 14, (doc as any).lastAutoTable.finalY + 15);

  // Conclusion Direction
  let endY = (doc as any).lastAutoTable.finalY + 30;
  if (endY > 250) { doc.addPage(); endY = 60; }
  
  doc.setDrawColor(14, 165, 233);
  doc.setLineWidth(0.5);
  doc.line(14, endY, 196, endY);
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  
  doc.setTextColor(14, 165, 233); // Blue
  doc.text('DIRECTION HSE GROUPE', 14, endY + 12);
  const hydroWidth = doc.getTextWidth('DIRECTION HSE GROUPE');
  doc.setTextColor(153, 27, 27); // Dark Red
  doc.text(' - HYDROMINES', 14 + hydroWidth + 0.5, endY + 12);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const conclusionText = "L'esprit de sécurité (R-ROU7 D S-SEKURITÉ) constitue notre socle immuable. Ce rapport atteste de notre progression vers l'excellence opérationnelle et le ZÉRO ACCIDENT. HYDROMINES Group.";
  doc.text(doc.splitTextToSize(conclusionText, 180), 14, endY + 22);
  
  // Footer page count
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`Page ${i} sur ${pageCount} | Rapport Généré par Plateforme HSE HydroMines | Document Confidentiel`, 105, 290, { align: 'center' });
  }

  doc.save(`Rapport_Mensuel_HSE_HydroMines_${month}.pdf`);
};

export const generateAuditPDF = (data: Audit) => {
  const listChantiers = data.chantier
    ? data.chantier.split(',').map(s => s.trim()).filter(Boolean)
    : ['Chantier principal'];
  
  const isLandscape = listChantiers.length >= 4;
  const doc = new jsPDF({
    orientation: isLandscape ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4'
  });
  
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // 1. Calculate ratios for Executive Summary
  let totalPointsControlled = 0;
  let conformeCount = 0;
  let nonConformeCount = 0;
  
  data.sections.forEach(sec => {
    sec.items.forEach(item => {
      listChantiers.forEach(ch => {
        totalPointsControlled++;
        const chStatus = item.chantiersStatuses?.[ch] || { conforme: item.conforme };
        if (chStatus.conforme) {
          conformeCount++;
        } else {
          nonConformeCount++;
        }
      });
    });
  });
  
  const globalComplianceRate = totalPointsControlled > 0
    ? Math.round((conformeCount / totalPointsControlled) * 100)
    : 100;
  
  // 2. Draw Fiche d'Inspection Background Card (y = 52 to y = 92)
  doc.setFillColor(248, 250, 252); // soft slate 50
  doc.setDrawColor(226, 232, 240); // slate 200
  doc.rect(14, 52, pageWidth - 28, 40, 'FD');
  
  // Metadata text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  
  // Left Column (x = 18)
  doc.text('INFORMATIONS HSE DE TERRAIN', 18, 57);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Animateur : ${data.auditeur}`, 18, 62);
  doc.text(`Secteur : ${data.secteur || 'SMI - Fond de Mine'}`, 18, 66);
  doc.text(`Chantiers : ${data.chantier || 'Tout site'}`, 18, 70);
  doc.text(`Travaux : ${data.typeTravaux || 'Opérations de production/soutènement'}`, 18, 74);
  
  // Right Column (x = pageWidth / 2 + 10)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  let midX = pageWidth / 2 + 10;
  doc.text('DÉTAILS OPÉRATIONNELS', midX, 57);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  const dateObj = data.date ? new Date(data.date) : null;
  const formattedDate = dateObj && !isNaN(dateObj.getTime())
    ? `${dateObj.toLocaleDateString('fr-FR')} à ${dateObj.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
    : (data.date || 'Non renseignée');
  doc.text(`Date de Visite : ${formattedDate}`, midX, 62);
  doc.text(`Poste de Travail : ${data.poste || 'Premier Poste'}`, midX, 66);
  doc.text(`Objet : ${data.objetVisite || 'Visite de terrain d\'inspection'}`, midX, 70);
  doc.text(`Personnes : ${data.personnesRencontrees || 'Équipe de poste'}`, midX, 74);
  
  // 3. Draw Summary cards on page 1 (under y=96)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(14, 165, 233);
  doc.text('I. RAPPORT EXÉCUTIF & SÉCURITÉ GLOBALE', 14, 98);
  
  const cardW = (pageWidth - 28 - 10) / 2;
  const card1X = 14;
  const card2X = 14 + cardW + 10;
  const cardY = 104;
  const cardH = 34;
  
  // Draw card backgrounds
  doc.setFillColor(252, 253, 254);
  doc.setDrawColor(241, 245, 249);
  doc.rect(card1X, cardY, cardW, cardH, 'FD');
  doc.rect(card2X, cardY, cardW, cardH, 'FD');
  
  // Fill Card 1 with text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text('RATIOS DE CONFORMITÉ TERRAIN', card1X + 4, cardY + 5);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`- Chantiers inspectés : ${listChantiers.length}`, card1X + 4, cardY + 12);
  doc.text(`- Points contrôlés : ${totalPointsControlled}`, card1X + 4, cardY + 17);
  doc.text(`- Points conformes (OUI) : ${conformeCount}`, card1X + 4, cardY + 22);
  doc.text(`- Points non-conformes (NON) : ${nonConformeCount}`, card1X + 4, cardY + 27);
  doc.text(`- Taux de conformité global : ${globalComplianceRate}%`, card1X + 4, cardY + 31);
  
  // Compute risk indicators
  let riskText = 'Risque Faible';
  let riskDesc = 'Situation maîtrisée & sécurisée';
  let riskColor = [22, 163, 74]; // Emerald 600
  
  if (globalComplianceRate < 70) {
    riskText = 'Risque Élevé';
    riskDesc = 'Actions correctives obligatoires immédiates';
    riskColor = [220, 38, 38]; // Red 600
  } else if (globalComplianceRate < 90) {
    riskText = 'Risque Moyen';
    riskDesc = 'Vigilance terrain et corrections planifiées';
    riskColor = [217, 119, 6]; // Amber 600
  }
  
  let complianceText = '100% Conforme';
  let complianceDesc = 'Aucun écart relevé sur cette visite';
  let complianceColor = [22, 163, 74];
  
  if (globalComplianceRate < 100) {
    if (nonConformeCount > 3) {
      complianceText = 'Non-conformités critiques';
      complianceDesc = 'Écarts pénalisants nécessitant un plan CAPA';
      complianceColor = [220, 38, 38];
    } else {
      complianceText = 'Quelques écarts relevés';
      complianceDesc = 'Points avec déviations mineures à corriger';
      complianceColor = [217, 119, 6];
    }
  }
  
  // Fill Card 2 with text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text('ÉVALUATION SYNTHÉTIQUE DES RISQUES', card2X + 4, cardY + 5);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Indicateur de Risque Global :', card2X + 4, cardY + 11);
  
  // High-precision vector state circles replacing broken emojis
  doc.setFillColor(riskColor[0], riskColor[1], riskColor[2]);
  doc.circle(card2X + 6, cardY + 14.5, 1.4, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(riskColor[0], riskColor[1], riskColor[2]);
  doc.text(riskText.toUpperCase(), card2X + 9, cardY + 15.5);
  
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(riskDesc, card2X + 4, cardY + 19.5);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Statut de Conformité :', card2X + 4, cardY + 24);
  
  // High-precision vector state circles replacing broken emojis
  doc.setFillColor(complianceColor[0], complianceColor[1], complianceColor[2]);
  doc.circle(card2X + 6, cardY + 27, 1.4, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(complianceColor[0], complianceColor[1], complianceColor[2]);
  doc.text(complianceText.toUpperCase(), card2X + 9, cardY + 28);
  
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(complianceDesc, card2X + 4, cardY + 31.5);
  
  // 4. Modernised Checkpoints Table
  const tableStartY = 144;
  
  const headCols = ['Point de Contrôle / Sécurité', ...listChantiers.map(ch => ch.toUpperCase())];
  const tableRows: any[] = [];
  
  data.sections.forEach(section => {
    tableRows.push([
      { 
        content: section.title.toUpperCase(), 
        colSpan: headCols.length, 
        styles: { 
          fillColor: [30, 41, 59], // Slate 800
          textColor: [255, 255, 255], 
          fontStyle: 'bold',
          fontSize: 8.5,
          halign: 'left',
          cellPadding: 3
        } 
      }
    ]);
    
    section.items.forEach(item => {
      let displayLabel = item.label;
      if (displayLabel.includes('Accès principal') || displayLabel.includes('Imiter 1 (puit I)')) {
        displayLabel = data.secteur ? `Accès principal et cage : ${data.secteur}` : 'Accès principal et cage';
      }
      const rowData = [displayLabel];
      listChantiers.forEach(ch => {
        const chStatus = item.chantiersStatuses?.[ch] || { conforme: item.conforme, commentaire: item.commentaire };
        if (chStatus.conforme) {
          const isObservation = chStatus.commentaire && chStatus.commentaire.toLowerCase().includes('surveiller');
          if (isObservation) {
            rowData.push('À surveiller');
          } else {
            rowData.push('Conforme');
          }
        } else {
          const comment = chStatus.commentaire || 'Écart';
          rowData.push(`🚨 Écart\n(${comment})`);
        }
      });
      tableRows.push(rowData);
    });
  });
  
  const colStyles: { [key: number]: { cellWidth: number; halign?: string } } = {
    0: { cellWidth: isLandscape ? 120 : 75, halign: 'left' }
  };
  const remainingWidth = isLandscape ? (297 - 28 - 120) : (210 - 28 - 75);
  const chColWidth = listChantiers.length > 0 ? (remainingWidth / listChantiers.length) : remainingWidth;
  listChantiers.forEach((_, idx) => {
    colStyles[idx + 1] = { cellWidth: chColWidth, halign: 'center' };
  });
  
  autoTable(doc, {
    startY: tableStartY,
    head: [headCols],
    body: tableRows,
    headStyles: { fillColor: [14, 165, 233], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 3.5, textColor: [30, 41, 59], valign: 'middle', overflow: 'linebreak' },
    columnStyles: colStyles as any,
    margin: { top: 32, bottom: 20, left: 14, right: 14 },
    didParseCell: (cellData) => {
      // 1. Center the table column headers (chantiers) on the head row
      if (cellData.section === 'head' && cellData.column.index > 0) {
        cellData.cell.styles.halign = 'center';
      }

      // Color-coding badge styles inside columns nicely
      const isStatusCell = cellData.column.index > 0;
      if (isStatusCell && cellData.section === 'body' && typeof cellData.cell.raw === 'string') {
        const text = cellData.cell.raw;
        cellData.cell.styles.halign = 'center';
        cellData.cell.styles.fontStyle = 'bold';
        cellData.cell.styles.fontSize = 7;
        
        if (text.includes('Conforme')) {
          cellData.cell.styles.fillColor = [240, 253, 250]; // Light emerald/teal
          cellData.cell.styles.textColor = [15, 118, 110]; // Dark emerald/teal 700
        } else if (text.includes('surveiller')) {
          cellData.cell.styles.fillColor = [254, 243, 199]; // Light amber
          cellData.cell.styles.textColor = [146, 64, 14]; // Dark amber 800
        } else if (text.includes('Écart')) {
          // Vivid Red Emergency Marking (Marquage d'urgence des non-conformités)
          cellData.cell.styles.fillColor = [254, 226, 226]; // Vivid red background
          cellData.cell.styles.textColor = [153, 27, 27]; // Dark red 800
        }
      }
    }
  });

  // Append Safety Spirit Scores (Challenge points evaluation)
  if (data.pointages && data.pointages.length > 0) {
    const lastY = (doc as any).lastAutoTable?.finalY || tableStartY + 50;
    let nextY = lastY + 12;

    if (nextY > pageHeight - 40) {
      doc.addPage();
      nextY = 40;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(14, 165, 233);
    doc.text("II. POINTAGES DE SÉCURITÉ - CHALLENGE HOMME SÉCURITÉ (هيدرومين)", 14, nextY);

    const pointageHeaders = ['Collaborateur rencontré', 'Matricule', 'Secteur', 'Évaluation de l\'esprit de sécurité'];
    const pointageRows = data.pointages.map(pt => {
      const isWarn = pt.rating.toLowerCase().includes('avertissement') ||
                     pt.rating.toLowerCase().includes('verbal') ||
                     pt.rating.toLowerCase().includes('écrit');
      const pointStr = pt.point > 0 ? `+${pt.point}` : `${pt.point}`;
      const ratingWithPoints = `${pt.rating} (${pointStr} pt)`;

      // If it's a warning, we strictly do NOT print the text explanation in the PDF
      const displayEvaluation = isWarn
        ? ratingWithPoints
        : (pt.explanation ? `${ratingWithPoints}\n"${pt.explanation}"` : ratingWithPoints);

      const worker = db.getTravailleurs().find(w => w.id === pt.travailleurId);
      const decSecteur = worker?.secteur || "Souterrain";

      return [
        pt.nomComplet || "Collaborateur",
        pt.matricule || "N/A",
        decSecteur,
        displayEvaluation
      ];
    });

    autoTable(doc, {
      startY: nextY + 4,
      head: [pointageHeaders],
      body: pointageRows,
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 3, textColor: [30, 41, 59], valign: 'middle', overflow: 'linebreak' },
      columnStyles: {
        0: { cellWidth: 45, fontStyle: 'bold' },
        1: { cellWidth: 25, halign: 'center' },
        2: { cellWidth: 30, halign: 'center' },
        3: { cellWidth: isLandscape ? 130 : 75 }
      },
      margin: { top: 32, bottom: 20, left: 14, right: 14 },
    });
  }
  
  // 5. Post-Generation Pass: Draw Headers, Watermarks and Footers across ALL pages
  const pageCount = (doc as any).getNumberOfPages();
  const dateStr = data.date ? data.date.replace(/-/g, '') : new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const shortId = data.id ? data.id.substring(0, 5).toUpperCase() : 'TEMP';
  const rapportNo = `VT-${data.site}-${dateStr}-${shortId}`;
  
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    
    // Draw Header on each page (Full on page 1, Mini on subsequent pages)
    addAuditHeader(doc, 'RAPPORT DE VISITE TERRAIN', i === 1, isLandscape);
  }
  
  // Draw unobtrusive Watermark to background of every page
  addAuditWatermark(doc, isLandscape);
  
  // Draw page count and custom industrial footers
  addAuditFooterAndPagination(doc, rapportNo);
  
  // 6. Intelligent file name generation
  const cleanSecteur = (data.secteur || 'Fond').trim().replace(/[^a-zA-Z0-9]/g, '_');
  const cleanChantier = listChantiers.map(s => s.replace(/[^a-zA-Z0-9]/g, '')).filter(Boolean).join('_');
  const dateNameStr = data.date ? data.date : new Date().toISOString().slice(0, 10);
  const pdfName = `VT_${data.site}_${cleanSecteur}_${cleanChantier}_${dateNameStr}.pdf`;
  
  doc.save(pdfName);
};

export const generateAnomalyPDF = (data: Anomaly) => {
  const doc = new jsPDF();
  addHeader(doc, `RAPPORT D'ANOMALIE - ${data.ref}`);
  autoTable(doc, {
    startY: 70,
    head: [['Champ', 'Valeur']],
    body: [
      ['Référence', data.ref], ['Zone', data.zone], ['Catégorie', data.categorie],
      ['Criticité', data.criticite], ['Description', data.description],
      ['Action Corrective', data.actionCorrective], ['Responsable', data.responsable],
      ['Délai', data.delai], ['Statut', data.statut],
    ],
    headStyles: { fillColor: [185, 28, 28] }
  });
  if (data.photo) {
    doc.addPage();
    doc.text('Preuve visuelle de l\'anomalie', 14, 20);
    doc.addImage(data.photo, 'JPEG', 14, 30, 180, 135);
  }
  doc.save(`Anomalie_${data.ref}.pdf`);
};

export const generateSensibilisationPDF = (data: Sensibilisation) => {
  const doc = new jsPDF();
  addHeader(doc, `DIALOGUE DE SÉCURITÉ - ${data.site}`);
  
  autoTable(doc, {
    startY: 70,
    head: [['Détails du Dialogue', 'Valeur']],
    body: [
      ['Date', data.date], 
      ['Thématique', data.theme], 
      ['Participants', data.presents], 
      ['Durée', `${data.duree} min`],
      ['Statut', data.statut]
    ],
    headStyles: { fillColor: [15, 23, 42] }
  });

  if (data.details) {
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 10,
      head: [['ÉTAPE DU STANDARD HYDROMINE', 'CONTENU / DÉTAILS']],
      body: [
        ['1. ESPRIT DE SÉCURITÉ (روح السلامة)', data.details.esprit],
        ['2. LES RISQUES (الخطر)', data.details.risques],
        ['3. PRÉVENTION (الوقاية)', data.details.prevention],
        ['4. URGENCE (إلا كان الخطر)', data.details.urgence]
      ],
      headStyles: { fillColor: [14, 165, 233] },
      styles: { fontSize: 9 }
    });
  }

  if (data.photo) {
    doc.addPage();
    doc.text('PREUVE VISUELLE DU DIALOGUE TERRAIN', 14, 20);
    doc.addImage(data.photo, 'JPEG', 14, 30, 180, 120);
  }
  doc.save(`TBT_${data.theme}_${data.site}.pdf`);
};

export const generateEvenementPDF = (data: Evenement) => {
  const doc = new jsPDF();
  addHeader(doc, `NOTIFICATION D'ÉVÉNEMENT - ${data.type}`);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(153, 27, 27); // Accent Red
  doc.text(`GRAVITÉ : ${data.gravite}/5`, 196, 47, { align: 'right' });
  autoTable(doc, {
    startY: 70,
    head: [['Champ', 'Détails']],
    body: [
      ['Site', data.site], ['Nature', data.type], ['Date/Heure', `${data.date} ${data.heure}`],
      ['Agent', `${data.prenom} ${data.nom}`], ['Lieu', data.localisation],
      ['Accident avec Arrêt ?', data.estLTA ? 'OUI' : 'NON'],
      ['Faits', data.causeDirecte], ['RCA', data.causeRacine]
    ],
    headStyles: { fillColor: [17, 24, 39] }
  });
  if (data.photo) {
    doc.addPage();
    doc.addImage(data.photo, 'JPEG', 14, 30, 180, 135);
  }
  doc.save(`Event_${data.type}_${(data.id || 'err').slice(0,5)}.pdf`);
};

export const generateSafetyHighlightsPDF = (
  site: Site | 'TOUS',
  periode: string,
  stats: StatsHeures[],
  events: Evenement[],
  averts: Avertissement[],
  sensib: Sensibilisation[]
) => {
  const doc = new jsPDF();
  addHeader(doc, `SAFETY HIGHLIGHTS - ${site} - ${periode}`);
  
  autoTable(doc, {
    startY: 70,
    head: [['Indicateur', 'Valeur']],
    body: [
      ['Heures travaillées', stats.reduce((a,b) => a + b.heures, 0)],
      ['Accidents graves', events.filter(e => e.type === 'ACCIDENT').length],
      ['Presque-accidents', events.filter(e => e.type === 'QUASI ACCIDENT').length],
      ['Avertissements', averts.length],
      ['Dialogues de sécurité', sensib.length]
    ],
    headStyles: { fillColor: [16, 91, 216] }
  });

  doc.save(`Safety_Highlights_${site}_${periode}.pdf`);
};

export const generateLegalAuditPDF = (laws: LegalReference[], complianceStates: Record<string, boolean>, score: number) => {
  const doc = new jsPDF();
  addHeader(doc, `RAPPORT D'AUDIT DE CONFORMITÉ RÉGLEMENTAIRE - HYDRO&MINES`);
  
  // Compliance summary table
  const total = laws.length;
  const compliantCount = laws.filter(l => complianceStates[l.id]).length;
  const nonCompliantCount = total - compliantCount;
  const roundedScore = Math.round(score);
  
  autoTable(doc, {
    startY: 65,
    head: [['INDICATEUR DE CONFORMITÉ', 'VALEUR']],
    body: [
      ['Date de l\'évaluation', new Date().toLocaleDateString('fr-FR')],
      ['Total des textes lois applicables', `${total} textes règlementés`],
      ['Textes validés conformes', `${compliantCount} (${Math.round((compliantCount / total) * 100)}%)`],
      ['Écarts d\'application identifiés', `${nonCompliantCount} (${Math.round((nonCompliantCount / total) * 100)}%)`],
      ['Score de conformité global légal (MTS)', `${roundedScore}% des objectifs`]
    ],
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59] },
    styles: { fontSize: 10 }
  });

  // Category breakdown
  const categoryData = Array.from(new Set(laws.map(l => l.category))).map(cat => {
    const list = laws.filter(l => l.category === cat);
    const comp = list.filter(l => complianceStates[l.id]).length;
    return [
      cat, 
      `${list.length} textes`, 
      `${comp} / ${list.length}`, 
      `${Math.round((comp / list.length) * 100)}% de conformité`
    ];
  });

  autoTable(doc, {
    startY: (doc as any).lastAutoTable.finalY + 10,
    head: [['SECTION RÉGLEMENTAIRE', 'NOMBRE DE TEXTES', 'STATUT DE VALIDATION', 'TAUX DE CONFORMITÉ']],
    body: categoryData,
    theme: 'striped',
    headStyles: { fillColor: [14, 165, 233] },
    styles: { fontSize: 9 }
  });

  doc.addPage();
  addHeader(doc, `LISTING DES ÉCARTS OU STATUTS MAJEURS DE L\'AUDIT`, false);

  const tableBody = laws.map(l => {
    const status = complianceStates[l.id] ? 'CONFORME (OK)' : 'ÉCART / ACTION RECOMMANDÉE';
    return [
      l.title,
      l.category,
      status,
      l.decisionSummary
    ];
  });

  autoTable(doc, {
    startY: 55,
    head: [['TEXTE LÉGAL ET CODE APPLICABLE', 'CATÉGORIE', 'STATUT TERRAIN', 'SYNTHÈSE DU STANDARDS DE CONFORMITÉ']],
    body: tableBody,
    theme: 'grid',
    headStyles: { fillColor: [153, 27, 27] },
    styles: { fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 50 },
      1: { cellWidth: 35 },
      2: { cellWidth: 32 },
      3: { cellWidth: 73 }
    }
  });

  doc.save(`Audit_Conformite_Legale_Hydromines_${new Date().toISOString().slice(0,10)}.pdf`);
};
