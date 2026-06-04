import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Sensibilisation, Evenement, Site, Avertissement, Audit, Anomaly, StatsHeures, PlanAction, LegalReference } from '../types';

const addHeader = (doc: jsPDF, title: string, isFirstPage: boolean = true) => {
  // Professional Brand Header (White Background as requested)
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, 210, 45, 'F');
  
  if (isFirstPage) {
    // HydroMine Branding - Only on first page
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(28);
    doc.setTextColor(14, 165, 233); // Sky Blue (Hydro)
    doc.text('HYDRO', 14, 25);
    doc.setTextColor(153, 27, 27); // Dark Red (Mines)
    doc.text('MINE', 55, 25);
    
    // Arabic Branding (Rule 4)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(30, 41, 59);
    doc.text('هيدرومين', 170, 25, { align: 'right' });
    
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139); // Slate 500
    doc.text('Mines - eau - environnement', 14, 34);
    
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    const slogan = "L'intégrité de nos collaborateurs et la préservation de l'environnement constituent le socle de notre performance opérationnelle.";
    doc.text(doc.splitTextToSize(slogan, 100), 105, 22);
  } else {
    // Mini Logo / Reference for other pages
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(14, 165, 233);
    doc.text('HYDRO', 14, 20);
    doc.setTextColor(153, 27, 27);
    doc.text('MINE', 29, 20);
    
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text('Mines - eau - environnement', 14, 25);
  }
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(30, 41, 59);
  doc.text(title.toUpperCase(), 14, 55);
  
  // Decorative line
  doc.setDrawColor(14, 165, 233);
  doc.setLineWidth(1.5);
  doc.line(14, 60, 60, 60);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(60, 60, 196, 60);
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
  const doc = new jsPDF();
  addHeader(doc, `Visite effectué par l’animateur de sécurité`, true);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  
  const metadata = [
    ['Animateur :', data.auditeur],
    ['Secteur :', data.secteur || 'SMI - Fond de Mine'],
    ['Chantiers :', data.chantier || 'Tout Site'],
    ['Personnes rencontrées :', data.personnesRencontrees || 'Équipe de poste'],
    ['Objet de visite :', data.objetVisite || 'Audit de Conformité et Sensibilisation'],
    ['Type de travaux :', data.typeTravaux || 'Opérations minières']
  ];
  
  autoTable(doc, {
    startY: 65,
    body: metadata,
    theme: 'plain',
    styles: { fontSize: 8.5, cellPadding: 1.5, textColor: [30, 41, 59] },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 45 },
      1: { fontStyle: 'normal' }
    }
  });

  let currentY = (doc as any).lastAutoTable.finalY + 8;
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Etat des chantiers :', 14, currentY);
  
  currentY += 4;
  
  const tableRows: any[] = [];
  data.sections.forEach(section => {
    tableRows.push([
      { content: section.title, colSpan: 4, styles: { fillColor: [248, 250, 252], fontStyle: 'bold', textColor: [15, 23, 42], fontSize: 8.5 } }
    ]);
    
    section.items.forEach(item => {
      const ouiValue = item.conforme ? (item.commentaire || 'OUI') : '';
      const nonValue = !item.conforme ? (item.commentaire || 'NON') : '';
      tableRows.push([
        data.chantier || 'Chantier',
        item.label,
        ouiValue,
        nonValue
      ]);
    });
  });
  
  autoTable(doc, {
    startY: currentY,
    head: [['Chantier', 'Contrôle', 'OUI', 'NON']],
    body: tableRows,
    headStyles: { fillColor: [14, 165, 233], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 55 },
      2: { cellWidth: 55 },
      3: { cellWidth: 55 }
    },
    didDrawPage: (data) => {
      // Avoid table overlapping if multi-page
    }
  });
  
  doc.save(`Audit_${data.site}_${data.secteur || 'Fond'}_${data.chantier || 'Site'}.pdf`);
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
  doc.text(`GRAVITÉ : ${data.gravite}/5`, 160, 55);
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
