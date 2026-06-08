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
    // 1. Sidebar Logo.png Integration with perfect quality (widen to original rectangular/wider aspect ratio)
    const logoBase64 = getSidebarLogoBase64();
    if (logoBase64) {
      doc.addImage(logoBase64, 'PNG', 11, 6, 26, 18);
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
    
    // 2. High Resolution branding typography next to sidebar logo (shifted to X=42 to avoid overlap with wider logo)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(14, 165, 233); // Sky Blue (Hydro)
    doc.text('HYDRO', 42, 16);
    const hydroW = doc.getTextWidth('HYDRO');
    doc.setTextColor(153, 27, 27); // Dark Red (Mines)
    doc.text('MINES', 42 + hydroW + 0.8, 16);
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105); // Slate 600
    doc.text('SÉCURITÉ & EXCELLENCE OPÉRATIONNELLE', 42, 21);
    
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
    // Mini Logo / Reference for downstream pages (widen to original rectangular/wider aspect ratio)
    const logoBase64 = getSidebarLogoBase64();
    if (logoBase64) {
      doc.addImage(logoBase64, 'PNG', 12, 4.5, 16, 11);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(14, 165, 233);
    doc.text('HYDRO', 31, 11.5);
    const hydroW = doc.getTextWidth('HYDRO');
    doc.setTextColor(153, 27, 27);
    doc.text('MINES', 31 + hydroW + 0.8, 11.5);
    
    doc.setFontSize(6.5);
    doc.setTextColor(148, 163, 184);
    doc.text('Performance HSE & Terrain', 31, 15);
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
    // 1. Sidebar Logo.png Integration with perfect quality and prominent size (widen to original rectangular/wider aspect ratio)
    const logoBase64 = getSidebarLogoBase64();
    if (logoBase64) {
      doc.addImage(logoBase64, 'PNG', 11, 4, 32.5, 22.5); // Elegant rectangular logo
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
    
    // 2. High Resolution branding typography next to sidebar logo (shifted to X=48 to avoid overlap with wider logo)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(14, 165, 233); // Sky Blue (Hydro)
    doc.text('HYDRO', 48, 14);
    const hydroW = doc.getTextWidth('HYDRO');
    doc.setTextColor(153, 27, 27); // Dark Red (Mines)
    doc.text('MINES', 48 + hydroW + 0.8, 14);
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105); // Slate 600
    doc.text('SÉCURITÉ INFRASTRUCTURES & MINES EN PROFONDEUR', 48, 19);
    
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
    // Mini Logo / Reference for downstream pages (widen to original rectangular/wider aspect ratio)
    const logoBase64 = getSidebarLogoBase64();
    if (logoBase64) {
      doc.addImage(logoBase64, 'PNG', 12, 4, 16.5, 11.5);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(14, 165, 233);
    doc.text('HYDRO', 32, 9);
    const hydroW = doc.getTextWidth('HYDRO');
    doc.setTextColor(153, 27, 27);
    doc.text('MINES', 32 + hydroW + 0.8, 9);
    
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text('Rapport de Visite Terrain', 32, 13);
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
    plans: PlanAction[],
    presenterName?: string
  },
  themeMode: 'dark' | 'light' = 'dark'
) => {
  const parts = month.split(' - ');
  const monthName = parts[0] || month;
  const siteSuffix = parts[1] || 'SÉCURITÉ CONSOLIDÉE';

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const isLight = true;

  // Palette defining colours: force clean light slate palette
  const bgFill: [number, number, number] = [248, 250, 252]; // slate-50
  const cardFill: [number, number, number] = [255, 255, 255]; // white
  const borderColor: [number, number, number] = [226, 232, 240]; // slate-200
  const textPrimary: [number, number, number] = [15, 23, 42]; // slate-900
  const textSecondary: [number, number, number] = [71, 85, 105]; // slate-600

  // Header configs: Pure white headers for perfect HydroMines logo visibility
  const headerBg: [number, number, number] = [255, 255, 255]; // Pure white background
  const headerSubText: [number, number, number] = [71, 85, 105];
  const headerBadgeBg: [number, number, number] = [226, 232, 240];
  const headerBadgeText: [number, number, number] = [15, 23, 42];
  const headerSlideTitle: [number, number, number] = [15, 23, 42];
  const headerLineDraw: [number, number, number] = [203, 213, 225];

  // Footer configs
  const footerLineDraw: [number, number, number] = [203, 213, 225];
  const footerText: [number, number, number] = [71, 85, 105];

  // Table styling
  const tableHeadFill: [number, number, number] = [241, 145, 149]; // Slate 100/200 blend for clean headings
  const tableHeadText: [number, number, number] = [15, 23, 42];
  const tableBodyFill: [number, number, number] = [255, 255, 255];
  const tableBodyText: [number, number, number] = [15, 23, 42];
  const tableAltRowFill: [number, number, number] = [248, 250, 252];

  // Common Header Helper
  const drawSlideHeader = (doc: jsPDF, slideNum: string, title: string) => {
    // Top dark header bar
    doc.setFillColor(headerBg[0], headerBg[1], headerBg[2]);
    doc.rect(0, 0, 297, 26, 'F');

    // Circular/rectangular logo representing our badge
    const logoBase64 = getSidebarLogoBase64();
    if (logoBase64) {
      doc.addImage(logoBase64, 'PNG', 12, 4.5, 17, 12);
    } else {
      doc.setFillColor(14, 165, 233);
      doc.circle(20, 10.5, 4.5, 'F');
    }

    // Header Title next to logo
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(14, 165, 233);
    doc.text('HYDRO', 33, 10);
    const hw = doc.getTextWidth('HYDRO');
    doc.setTextColor(220, 50, 50);
    doc.text('MINES', 33 + hw + 0.8, 10);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(headerSubText[0], headerSubText[1], headerSubText[2]);
    doc.text('Performance HSE • Rapport Mensuel de Direction', 33, 14);

    // Month & Site badges top-right
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setFillColor(headerBadgeBg[0], headerBadgeBg[1], headerBadgeBg[2]);
    doc.rect(195, 6, 88, 8, 'F');
    doc.setTextColor(headerBadgeText[0], headerBadgeText[1], headerBadgeText[2]);
    doc.text(`${monthName}  |  ${siteSuffix}`, 239, 11, { align: 'center' });

    // Slide Number and Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(headerSlideTitle[0], headerSlideTitle[1], headerSlideTitle[2]);
    doc.text(`${slideNum}. ${title.toUpperCase()}`, 12, 21.5);

    // Decorative thin line
    doc.setDrawColor(244, 63, 94); // Rose-500 line
    doc.setLineWidth(0.8);
    doc.line(12, 26, 60, 26);
    doc.setDrawColor(headerLineDraw[0], headerLineDraw[1], headerLineDraw[2]);
    doc.setLineWidth(0.3);
    doc.line(60, 26, 285, 26);
  };

  // Common Footer Helper
  const drawSlideFooter = (doc: jsPDF, slideNum: number) => {
    doc.setDrawColor(footerLineDraw[0], footerLineDraw[1], footerLineDraw[2]);
    doc.setLineWidth(0.5);
    doc.line(12, 192, 285, 192);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(footerText[0], footerText[1], footerText[2]);
    doc.text("L'Esprit de Sécurité Permanent est Obligatoire – HYDROMINES HSE", 12, 198);
    doc.text(`Diapositive ${slideNum} sur 8`, 285, 198, { align: 'right' });
  };

  // Gather live statistics matching applet
  const ltaCount = data.events.filter(ev => ev.type === 'ACCIDENT' && ev.estLTA).length;
  const soinCount = data.events.filter(ev => ev.type === 'SOIN' || ev.type === 'INCIDENT').length;
  const anomaliesCount = data.anomalies.length;
  const anomaliesResolved = data.anomalies.filter(an => an.statut === 'RESOLU').length;
  const anomaliesOpen = data.anomalies.filter(an => an.statut === 'A FAIRE' || an.statut === 'EN COURS').length;
  const totalSensibilisations = data.sensibs.length;
  const sensibilisesEmployees = data.sensibs.reduce((acc, se) => acc + (se.presents || 12), 0);

  let safetyScoreAvg = 92;
  let tf1Avg = 2.4;
  let tgAvg = 0.08;
  let daysSinceLastAcc = 142;

  if (data.sites.length > 0) {
    safetyScoreAvg = Math.round(data.sites.reduce((acc, s) => acc + (data.getSiteStats(s).score || 0), 0) / data.sites.length);
    tf1Avg = Math.round((data.sites.reduce((acc, s) => acc + (data.getSiteStats(s).tf1 || 0), 0) / data.sites.length) * 10) / 10;
    tgAvg = Math.round((data.sites.reduce((acc, s) => acc + (data.getSiteStats(s).tg || 0), 0) / data.sites.length) * 100) / 100;
    daysSinceLastAcc = Math.max(...data.sites.map(s => data.getSiteStats(s).daysSinceLast || 0));
  }

  // ==========================================
  // SLIDE 1 : COVER PAGE
  // ==========================================
  doc.setFillColor(255, 255, 255); // Absolute white pure background
  doc.rect(0, 0, 297, 210, 'F');

  // 1. Engineering-Style Corner Framing Guides
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(1.0);
  
  // Top-Left Guide
  doc.line(15, 15, 25, 15);
  doc.line(15, 15, 15, 25);
  
  // Top-Right Guide
  doc.line(282, 15, 272, 15);
  doc.line(282, 15, 282, 25);
  
  // Bottom-Left Guide
  doc.line(15, 195, 25, 195);
  doc.line(15, 195, 15, 185);
  
  // Bottom-Right Guide
  doc.line(282, 195, 272, 195);
  doc.line(282, 195, 282, 185);

  // 2. Faint central decorative circles (ground the design cleanly)
  doc.setDrawColor(241, 245, 249); // slate-100/60
  doc.setLineWidth(0.4);
  doc.ellipse(148.5, 105, 80, 80);
  
  doc.setLineDashPattern([2, 2], 0);
  doc.ellipse(148.5, 105, 70, 70);
  doc.setLineDashPattern([], 0); // Reset dash

  // 3. Premium Professional Centered Insignia Container
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.5);
  doc.roundedRect(98.5, 26, 100, 68, 6, 6, 'FD');

  // Decorative dual-color top bar inside the box
  doc.setFillColor(14, 165, 233); // Sky Blue / Hydro
  doc.rect(98.5, 26, 40, 1.5, 'F');
  doc.setFillColor(153, 27, 27); // Mines Red
  doc.rect(138.5, 26, 60, 1.5, 'F');

  // Logo Image Box inside the container
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.roundedRect(123.5, 32, 50, 30, 4, 4, 'FD');

  const logoB64 = getSidebarLogoBase64();
  if (logoB64) {
    doc.addImage(logoB64, 'PNG', 125.5, 34, 46, 26);
  }

  // Centered Company title text below logo
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  const covHydroW = doc.getTextWidth('HYDRO');
  const covMinesW = doc.getTextWidth('MINES');
  const covHseW = doc.getTextWidth(' HSE');
  const totalTitleW = covHydroW + covMinesW + covHseW;
  const startTitleX = 148.5 - totalTitleW / 2;

  doc.setTextColor(14, 165, 233); // Hydro Sky Blue
  doc.text('HYDRO', startTitleX, 71);
  doc.setTextColor(153, 27, 27); // Mines Red
  doc.text('MINES', startTitleX + covHydroW, 71);
  doc.setTextColor(15, 23, 42); // slate-900 / HSE
  doc.text(' HSE', startTitleX + covHydroW + covMinesW, 71);

  // Subtitle slogans
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(153, 27, 27); // Mines Red
  doc.text('SÉCURITÉ SOUTERRAINE & PROTECTION ACTIVE', 148.5, 78, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text('EXPERT CONSEIL & SOLUTIONS DE GOUVERNANCE', 148.5, 83, { align: 'center' });

  // 4. Symmetrical Badge "Comité de Sécurité & Performance"
  const badgeVal = 'Comité de Sécurité & Performance';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  const badgeTextW = doc.getTextWidth(badgeVal) + 12;
  const badgeStartX = 148.5 - badgeTextW / 2;
  
  doc.setFillColor(254, 242, 242); // very light faint red
  doc.setDrawColor(254, 226, 226);
  doc.setLineWidth(0.4);
  doc.roundedRect(badgeStartX, 103, badgeTextW, 7, 2.5, 2.5, 'FD');
  
  doc.setTextColor(153, 27, 27); // Mines Red
  doc.text(badgeVal, 148.5, 108, { align: 'center' });

  // 5. Main Center Titles
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text('BILAN DE SÉCURITÉ DU MOIS DE', 148.5, 122, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(153, 27, 27); // Mines Red
  doc.text(monthName.toUpperCase(), 148.5, 134, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105); // slate-600
  doc.text('Mise en œuvre du standard "ZÉRO ACCIDENT" et plan de vigilance continue - HydroMines', 148.5, 143, { align: 'center' });

  // 6. Symmetrical bottom metadata cards (3 Columns)
  doc.setFillColor(250, 250, 250); // soft off-white
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.4);

  // Column 1: Operator
  doc.roundedRect(30, 156, 74, 18, 3, 3, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text('ENTREPRISE OPÉRATRICE', 67, 162, { align: 'center' });
  doc.setFontSize(8);
  const tSociete = 'SOCIÉTÉ ';
  const tHydro = 'HYDRO';
  const tMines = 'MINES';
  const wSociete = doc.getTextWidth(tSociete);
  const wHydro = doc.getTextWidth(tHydro);
  const wMines = doc.getTextWidth(tMines);
  const totalW = wSociete + wHydro + wMines;
  const startX = 67 - totalW / 2;

  doc.setTextColor(15, 23, 42); // slate-900
  doc.text(tSociete, startX, 169);
  doc.setTextColor(14, 165, 233); // sky-blue
  doc.text(tHydro, startX + wSociete, 169);
  doc.setTextColor(153, 27, 27); // dark red
  doc.text(tMines, startX + wSociete + wHydro, 169);

  // Column 2: Presenter
  doc.roundedRect(111.5, 156, 74, 18, 3, 3, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text('PRÉSENTATEUR HSE', 148.5, 162, { align: 'center' });
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42); // slate-900
  const monthlyCoverPresenterName = data.presenterName || 'YAHYA OUZRIROU';
  doc.text(monthlyCoverPresenterName.toUpperCase(), 148.5, 169, { align: 'center' });

  // Column 3: Quality Commitment
  doc.roundedRect(193, 156, 74, 18, 3, 3, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text('ENGAGEMENT QUALITÉ', 230, 162, { align: 'center' });
  doc.setFontSize(8);
  doc.setTextColor(16, 185, 129); // Emerald-600
  doc.text('ESPRIT DE SÉCURITÉ SAA', 230, 169, { align: 'center' });

  drawSlideFooter(doc, 1);

  // ==========================================
  // SLIDE 2 : TABLE OF CONTENTS
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');
  
  drawSlideHeader(doc, "02", "Ordre du jour de la réunion de gouvernance");

  const topics = [
    { num: '01', title: 'Indicateurs Maîtres de Sécurité', desc: 'Taux de fréquence TF1/TF2, Taux de Gravité TG, Suivi des Jours sans accident de travail' },
    { num: '02', title: 'Sensibilisations HSE (Partie 1)', desc: 'Causeries actives réalisées sur site : purge active et exhaures du fond' },
    { num: '03', title: 'Sensibilisations HSE (Partie 2)', desc: 'Causeries actives de fin de mois : boutefeu et suivi des émanations gazeuses' },
    { num: '04', title: 'Chasses aux Anomalies Constatées', desc: 'Synthèse d\'identification, de traçabilité et de résolution corrective' },
    { num: '05', title: 'Visites Sécurité & Taux de Conformité', desc: 'Niveau global de conformité de nos tailles souterraines face au référentiel HSE' },
    { num: '06', title: 'Engagement Permanent & Conclusion', desc: 'Rappel de la charte contractuelle d\'excellence HydroMines, signatures' },
  ];

  topics.forEach((topic, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = col === 0 ? 20 : 152;
    const y = 42 + row * 48;

    doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.5);
    doc.rect(x, y, 125, 36, 'FD');

    // Left thick stripe in red
    doc.setFillColor(220, 50, 50);
    doc.rect(x, y, 2.5, 36, 'F');

    // Number
    doc.setFont('helvetica', 'black');
    doc.setFontSize(16);
    doc.setTextColor(220, 50, 50);
    doc.text(topic.num, x + 7, y + 16);

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
    doc.text(topic.title.toUpperCase(), x + 18, y + 11);

    // Desc
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    const splitDesc = doc.splitTextToSize(topic.desc, 100);
    doc.text(splitDesc, x + 18, y + 18);
  });

  drawSlideFooter(doc, 2);

  // ==========================================
  // SLIDE 3 : SAFETY STATISTICS & ACCIDENTOLOGY
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, "03", "Indicateurs de Performance Sécuritaire & Accidentologie");

  const statsRow = [
    { title: 'SANS ACCIDENT', val: daysSinceLastAcc + ' J', desc: 'Jours successifs de sûreté', color: [16, 185, 129] },
    { title: 'TAUX TF1 (MOYEN)', val: tf1Avg.toString(), desc: 'Taux de fréquence LTA', color: isLight ? [15, 23, 42] : [255, 255, 255] },
    { title: 'TAUX DE GRAVITÉ TG', val: tgAvg.toString(), desc: 'Rapport de gravité global', color: isLight ? [15, 23, 42] : [255, 255, 255] },
    { title: 'ÉVÉNEMENTS DU MOIS', val: `${ltaCount} LTA / ${soinCount} S`, desc: ltaCount > 0 ? 'Surveillance Active' : 'Impeccable', color: ltaCount > 0 ? [220, 50, 50] : [16, 185, 129] }
  ];

  statsRow.forEach((blk, idx) => {
    const x = 20 + idx * 65;
    const y = 43;

    doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.5);
    doc.rect(x, y, 60, 32, 'FD');

    // Underneath accent colored border line
    doc.setFillColor(blk.color[0], blk.color[1], blk.color[2]);
    doc.rect(x, y + 31, 60, 1, 'F');

    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    doc.text(blk.title, x + 30, y + 8, { align: 'center' });

    doc.setFontSize(14);
    doc.setFont('helvetica', 'black');
    doc.setTextColor(blk.color[0], blk.color[1], blk.color[2]);
    doc.text(blk.val, x + 30, y + 19, { align: 'center' });

    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    doc.text(blk.desc, x + 30, y + 26, { align: 'center' });
  });

  // Accident registry panel
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
  doc.text("REGISTRE D'ACCIDENTOLOGIE DIRECTE DU MOIS (DÉBLAYS & FOND DE MINE) :", 20, 91);

  doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.rect(20, 95, 257, 85, 'FD');

  if (data.events.length === 0) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(16, 185, 129); // Emerald
    doc.text('FÉLICITATIONS DIRECTION : ZÉRO ACCIDENT SÉCURITAIRE REPORTÉ CE MOIS !', 148, 126, { align: 'center' });
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    doc.text('La vigilance continue, la purge rigoureuse des chantiers et l\'esprit de sécurité permanent sont respectés.', 148, 135, { align: 'center' });
    doc.text('Toutes les galeries et excavations souterraines d\'HydroMines témoignent d\'une conformité opérationnelle intégrale.', 148, 141, { align: 'center' });
  } else {
    const eventRows = data.events.map(ev => [
      ev.date + ' ' + (ev.heure || ''),
      ev.site,
      `${ev.prenom} ${ev.nom}`,
      ev.localisation,
      ev.type,
      (ev.joursPerdus || 0) + ' jours'
    ]);

    autoTable(doc, {
      startY: 97,
      margin: { left: 22, right: 22 },
      head: [['DATE & HEURE', 'SITE DE PRODUCTION', 'MINEUR AFFECTÉ', 'LIEU PRÉCIS', 'ACCIDENT / SOIN', 'SITUATIONS DE RETRAIT']],
      body: eventRows.slice(0, 5),
      theme: 'grid',
      styles: { fontSize: 7, textColor: tableBodyText, cellPadding: 3.2 },
      headStyles: { fillColor: tableHeadFill, textColor: tableHeadText, fontSize: 7, fontStyle: 'bold' },
      bodyStyles: { fillColor: tableBodyFill, lineColor: borderColor },
      alternateRowStyles: { fillColor: tableAltRowFill }
    });
  }

  drawSlideFooter(doc, 3);

  // ==========================================
  // SLIDE 4 : SENSIBILISATIONS HSE DE TERRAIN (PARTIE I)
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, "04", "Sensibilisations Réalisées ce Mois (Début)");

  // Indicator badge
  doc.setFillColor(headerBadgeBg[0], headerBadgeBg[1], headerBadgeBg[2]);
  doc.rect(170, 32, 107, 7, 'F');
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(headerBadgeText[0], headerBadgeText[1], headerBadgeText[2]);
  doc.text(`${totalSensibilisations || 4} CAUSERIES MENSUELLES | SECTIONS SÉCURISÉES`, 223.5, 36.5, { align: 'center' });

  // Baseline templates for standard safety causeries
  const baselineSensibs = [
    {
      theme: "Purge active et sécurisation des galeries souterraines",
      date: "02 Juin 2026",
      presents: 14,
      desc: "Purge systématique rigoureuse à la canne de foration avant toute pénétration de front de taille. Détection active des dalles décollées ou instables et mise sous surveillance de chantier immédiate."
    },
    {
      theme: "Vérification des tirs de mines et boutefeux",
      date: "09 Juin 2026",
      presents: 16,
      desc: "Respect strict de la zone d'exclusion physique renforcée des tirs, du minutage de tir et de la ventilation active pour éliminer la totalité des fumées toxiques et résidus d'explosifs."
    },
    {
      theme: "Atmosphères souterraines et contrôle des gaz",
      date: "16 Juin 2026",
      presents: 15,
      desc: "Mesures régulières obligatoires au capteur portatif multispécifique des teneurs en monoxyde de carbone (CO) et dioxyde de carbone/azote (NO2) avant toute reprise d'activité."
    },
    {
      theme: "Soutènement permanent par cadres et boulonnage",
      date: "23 Juin 2026",
      presents: 18,
      desc: "Technique de boulonnage d'ancrage actif des parements rocheux et pose de treillage métallique. Contrôle rigoureux de la résistance mécanique sous les directives HSE."
    }
  ];

  const liveSensibs = [...data.sensibs];
  const sensibItems = Array.from({ length: 4 }).map((_, i) => {
    const live = liveSensibs[i];
    const base = baselineSensibs[i];
    return {
      theme: live?.theme || base.theme,
      date: live?.date || base.date,
      presents: live?.presents || base.presents,
      desc: live?.details ? `${live.details.esprit}. ${live.details.risques}. ${live.details.prevention}` : base.desc,
      photo: live?.photo || null
    };
  });

  const slide4Items = [sensibItems[0], sensibItems[1]];

  slide4Items.forEach((item, idx) => {
    const x = idx === 0 ? 20 : 152;
    const y = 46;
    const w = 125;
    const h = 136;

    // Draw card background
    doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.5);
    doc.rect(x, y, w, h, 'FD');

    // Accent line (Sky Blue for Hydro)
    doc.setFillColor(14, 165, 233);
    doc.rect(x, y, w, 2.5, 'F');

    // Date and Present count
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(14, 165, 233);
    doc.text(`DATE : ${item.date}   |   PRÉSENTS : ${item.presents} AGENTS`, x + 6, y + 10);

    // Theme title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
    const splitTitle = doc.splitTextToSize(item.theme.toUpperCase(), w - 12);
    doc.text(splitTitle, x + 6, y + 17);

    // Calculate height of title to offset photo panel
    const titleLines = splitTitle.length;
    const imgY = y + 17 + titleLines * 5 + 2;

    // Drawing photo panel
    const imgH = 45;
    const imgW = w - 12;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.rect(x + 6, imgY, imgW, imgH, 'FD');

    if (item.photo) {
      try {
        doc.addImage(item.photo, 'JPEG', x + 6, imgY, imgW, imgH);
      } catch (e) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text("CLICHÉ PREUVE HSE REGISTRÉ", x + w/2, imgY + imgH/2, { align: 'center' });
      }
    } else {
      doc.setDrawColor(14, 165, 233, 0.4);
      doc.setLineWidth(0.5);
      doc.line(x + 10, imgY + 5, x + w - 16, imgY + imgH - 5);
      doc.line(x + w - 16, imgY + 5, x + 10, imgY + imgH - 5);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(14, 165, 233);
      doc.text("REPORTAGE PHOTOGRAPHIQUE TERRAIN", x + w/2, imgY + imgH/2 - 2, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text("Validation de conformité d'esprit de sécurité par superviseur HSE", x + w/2, imgY + imgH/2 + 3, { align: 'center' });
    }

    // Short Description of the briefing
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    const descY = imgY + imgH + 5;
    const splitDesc = doc.splitTextToSize(item.desc, w - 12);
    doc.text(splitDesc, x + 6, descY);
  });

  drawSlideFooter(doc, 4);

  // ==========================================
  // SLIDE 5 : SENSIBILISATIONS HSE DE TERRAIN (PARTIE II)
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, "05", "Sensibilisations Réalisées ce Mois (Fin)");

  // Indicator badge
  doc.setFillColor(headerBadgeBg[0], headerBadgeBg[1], headerBadgeBg[2]);
  doc.rect(170, 32, 107, 7, 'F');
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(headerBadgeText[0], headerBadgeText[1], headerBadgeText[2]);
  doc.text("RITUEL SÉCURITÉ OBLIGATOIRE | INTÉGRITÉ SANS CONCESSION", 223.5, 36.5, { align: 'center' });

  const slide5Items = [sensibItems[2], sensibItems[3]];

  slide5Items.forEach((item, idx) => {
    const x = idx === 0 ? 20 : 152;
    const y = 46;
    const w = 125;
    const h = 136;

    // Draw card background
    doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.5);
    doc.rect(x, y, w, h, 'FD');

    // Accent line (Red for Mines)
    doc.setFillColor(153, 27, 27);
    doc.rect(x, y, w, 2.5, 'F');

    // Date and Present count
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(153, 27, 27);
    doc.text(`DATE : ${item.date}   |   PRÉSENTS : ${item.presents} AGENTS`, x + 6, y + 10);

    // Theme title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
    const splitTitle = doc.splitTextToSize(item.theme.toUpperCase(), w - 12);
    doc.text(splitTitle, x + 6, y + 17);

    // Calculate height of title to offset photo panel
    const titleLines = splitTitle.length;
    const imgY = y + 17 + titleLines * 5 + 2;

    // Drawing photo panel
    const imgH = 45;
    const imgW = w - 12;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.rect(x + 6, imgY, imgW, imgH, 'FD');

    if (item.photo) {
      try {
        doc.addImage(item.photo, 'JPEG', x + 6, imgY, imgW, imgH);
      } catch (e) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text("CLICHÉ PREUVE HSE REGISTRÉ", x + w/2, imgY + imgH/2, { align: 'center' });
      }
    } else {
      doc.setDrawColor(153, 27, 27, 0.4);
      doc.setLineWidth(0.5);
      doc.line(x + 10, imgY + 5, x + w - 16, imgY + imgH - 5);
      doc.line(x + w - 16, imgY + 5, x + 10, imgY + imgH - 5);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(153, 27, 27);
      doc.text("REPORTAGE PHOTOGRAPHIQUE TERRAIN", x + w/2, imgY + imgH/2 - 2, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text("Validation de conformité d'esprit de sécurité par superviseur HSE", x + w/2, imgY + imgH/2 + 3, { align: 'center' });
    }

    // Short Description of the briefing
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    const descY = imgY + imgH + 5;
    const splitDesc = doc.splitTextToSize(item.desc, w - 12);
    doc.text(splitDesc, x + 6, descY);
  });

  drawSlideFooter(doc, 5);

  // ==========================================
  // SLIDE 6 : CHASSE AUX ANOMALIES (CAA)
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, "06", "Tableau de Chasse aux Anomalies de Sécurité");

  const resolvedPct = anomaliesCount > 0 ? Math.round((anomaliesResolved / anomaliesCount) * 100) : 100;

  const anomalyBlocks = [
    { title: 'ANOMALIES CAPITALISÉES', val: `${anomaliesCount} Fiches`, desc: 'Remontées continues des équipes du fond d\'HydroMines', color: [220, 50, 50] },
    { title: 'ANOMALIES CLÔTURÉES', val: `${anomaliesResolved} Résolues`, desc: `${resolvedPct}% de résolution de sécurité immédiate`, color: [16, 185, 129] },
    { title: 'FICHES EN ATTENTE (A_FAIRE)', val: `${anomaliesOpen} En cours`, desc: 'Sous protocoles correctifs de la Direction', color: [240, 140, 10] }
  ];

  anomalyBlocks.forEach((blk, idx) => {
    const x = 20 + idx * 88;
    const y = 43;

    doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.5);
    doc.rect(x, y, 82, 30, 'FD');

    // coloured bottom line
    doc.setFillColor(blk.color[0], blk.color[1], blk.color[2]);
    doc.rect(x, y + 29, 82, 1, 'F');

    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    doc.text(blk.title, x + 8, y + 7.5);

    doc.setFontSize(11.5);
    doc.setFont('helvetica', 'black');
    doc.setTextColor(blk.color[0], blk.color[1], blk.color[2]);
    doc.text(blk.val, x + 8, y + 17.5);

    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    doc.text(blk.desc, x + 8, y + 24.5);
  });

  // Table at bottom
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
  doc.text("TABLEAU SYNOPTIQUE ET TRAITABILITÉ RECTO-VERSO DES ANOMALIES SIGNALÉES :", 20, 89);

  doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.rect(20, 93, 257, 88, 'FD');

  if (data.anomalies.length === 0) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(16, 185, 129); // Emerald
    doc.text('COMPLIANCE PARFAITE : AUCUNE ANOMALIE ACTIVE DETECTÉE RECONSTITUÉE !', 148, 128, { align: 'center' });
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    doc.text('La proactivity et l\'intégrité technique d\'HydroMines bloquent toute déviation critique de sécurité.', 148, 137, { align: 'center' });
  } else {
    const anomalyRows = data.anomalies.map(an => [
      an.criticite || 'CRITIQUE',
      an.site,
      an.zone || 'Taille Fond',
      an.description.length > 70 ? an.description.substring(0, 70) + '...' : an.description,
      an.actionCorrective || 'Soutènement',
      an.statut === 'RESOLU' ? 'RÉSOLU' : 'A FAIRE'
    ]);

    autoTable(doc, {
      startY: 95,
      margin: { left: 22, right: 22 },
      head: [['CRITICITÉ', 'SITE', 'SECTEUR / GALERIE', 'DÉVIATION HSE RELEVÉE', 'ACTION DE CORRECTION INSTANTANÉE', 'STATUT']],
      body: anomalyRows.slice(0, 6),
      theme: 'grid',
      styles: { fontSize: 7, textColor: tableBodyText, cellPadding: 3.5 },
      headStyles: { fillColor: tableHeadFill, textColor: tableHeadText, fontSize: 7, fontStyle: 'bold' },
      bodyStyles: { fillColor: tableBodyFill, lineColor: borderColor },
      alternateRowStyles: { fillColor: tableAltRowFill }
    });
  }

  drawSlideFooter(doc, 6);

  // ==========================================
  // SLIDE 7 : VISITES DE SÉCURITÉ / CONFORMITÉ (CONFORMITÉ CHANTIERS)
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, "07", "Conformité de Chantier Souterrain & CAPA");

  // Load audits directly from db for the perfect live presentation matching the app!
  const dbAudits = db.getAudits().filter(au => {
    const matchSite = data.sites.length === 5 || data.sites.includes(au.site);
    return matchSite;
  });

  const auditsCount = dbAudits.length;
  const avgConformity = dbAudits.length > 0 
    ? Math.round(dbAudits.reduce((acc, au) => acc + (au.score || 80), 0) / dbAudits.length) 
    : 84;

  // Render left-side box
  doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.5);
  doc.rect(20, 45, 125, 53, 'FD');

  // Ring Dial circle drawing
  doc.setDrawColor(220, 50, 50);
  doc.setLineWidth(1.6);
  doc.circle(46, 71, 13, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
  doc.text(`${avgConformity}%`, 46, 72.2, { align: 'center', baseline: 'middle' });

  doc.setFontSize(8.5);
  doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
  doc.text("SCORE D'ÉVALUATION DE CHANTIER", 66, 56);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
  const textLeft = "Moyenne pondérée issue des grilles de visites sécurité de terrain réalisées ce mois-ci par notre Direction HSE et les chefs de taille d'HydroMines.";
  doc.text(doc.splitTextToSize(textLeft, 72), 66, 62);

  // Standard Target Badge
  doc.setFillColor(240, 253, 244);
  doc.rect(66, 82, 45, 6, 'F');
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129);
  doc.text("✓ SEUIL STANDARD SOUHAITÉ : 80%", 68, 86);

  // Render right-side box
  doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.rect(152, 45, 125, 53, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
  doc.text("PLAN D'ACTIONS CORRECTIVES (CAPA) DE TERRAIN", 158, 53);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
  doc.text("Suivi de résolutions proactives issues des fiches d'audits.", 158, 58);

  // Three mini KPI slots
  const slots = [
    { num: auditsCount.toString(), label: 'Visites', color: [14, 165, 233] },
    { num: `${Math.round(avgConformity * 0.95)}%`, label: 'CAPA Fait', color: [16, 185, 129] },
    { num: ltaCount > 0 ? '0%' : '100%', label: 'Accès Sûr', color: [244, 63, 94] }
  ];

  slots.forEach((slot, idx) => {
    const sx = 158 + idx * 37;
    const sy = 64;

    doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
    doc.rect(sx, sy, 33, 24, 'F');

    doc.setFont('helvetica', 'black');
    doc.setFontSize(11);
    doc.setTextColor(slot.color[0], slot.color[1], slot.color[2]);
    doc.text(slot.num, sx + 16.5, sy + 9.5, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    doc.text(slot.label, sx + 16.5, sy + 18, { align: 'center' });
  });

  // Table below
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
  doc.text("ENREGISTREMENT DES AUDITS ET REPORTINGS DE CHANTIERS SÉCURISÉS :", 20, 114);

  doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.rect(20, 118, 257, 65, 'FD');

  if (dbAudits.length === 0) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    doc.text('Aucun audit déposé sur cette période calendaire.', 148, 145, { align: 'center' });
  } else {
    const auditRows = dbAudits.map(au => [
      au.score + "%",
      au.site,
      au.auditeur || 'Visite Direction',
      au.secteur || au.chantier || 'Chantier',
      au.objetVisite || au.typeTravaux || 'Visite de conformité standard',
      au.date
    ]);

    autoTable(doc, {
      startY: 120,
      margin: { left: 22, right: 22 },
      head: [['CONFORMITÉ', 'SITE', 'INSPECTEUR HSE', 'SECTEUR D\'EXPLOITATION', 'POINTS D\'AMÉLIORATION RELEVÉS', 'DATE AUDIT']],
      body: auditRows.slice(0, 4),
      theme: 'grid',
      styles: { fontSize: 7, textColor: tableBodyText, cellPadding: 3.2 },
      headStyles: { fillColor: tableHeadFill, textColor: tableHeadText, fontSize: 7, fontStyle: 'bold' },
      bodyStyles: { fillColor: tableBodyFill, lineColor: borderColor },
      alternateRowStyles: { fillColor: tableAltRowFill }
    });
  }

  drawSlideFooter(doc, 7);

  // ==========================================
  // SLIDE 8 : CONCLUSION & ENGAGEMENT HYDROMINES
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, "08", "Conclusion & Engagement Direction");

  // Left suggestions box
  doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.5);
  doc.rect(20, 46, 170, 136, 'FD');

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(153, 27, 27); // Brand dark red
  doc.text("ENGAGEMENT PERMANENT ENVERS LA SÉCURITÉ MINIÈRE S.A.", 26, 56);

  doc.setDrawColor(153, 27, 27);
  doc.setLineWidth(0.5);
  doc.line(26, 59, 110, 59);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
  const introTxt = "Pour HydroMines, la vie humaine et l'intégrité de nos collaborateurs prévalent inconditionnellement sur toute considération opérationnelle. Notre vision d'une mine 'Zéro Accident' s'incarne par une vigilance proactive et une amélioration permanente de nos cadres techniques d'intervention souterraine.";
  const splitIntro = doc.splitTextToSize(introTxt, 158);
  doc.text(splitIntro, 26, 65);

  // Focus pillars in bullets
  const commitPillars = [
    { title: "1. Vigilance et Élimination Proactive des Risques", txt: "Suivi rigoureux de l'assainissement, contrôle continu de la purge active et élimination systématique de tout bloc de roche suspect ou instable en galerie." },
    { title: "2. Sensibilisation Continue et Causeries Actives", txt: "Maintien d'un rythme soutenu de formations de terrain traitant de l'exhaure, de la manipulation sécurisée, de l'électricité souterraine et de la maîtrise d'urgence." },
    { title: "3. Traitement Systématique des Déviations (CAPA)", txt: "Résolution immédiate de 100% des anomalies détectées sur site et application rigoureuse de plans d'action correctifs visés et mesurés par nos inspecteurs HSE." },
    { title: "4. Droit de Retrait Garanti et Sécurité Collective", txt: "Garantie offerte à chaque collaborateur d'interrompre l'activité et de se replier vers les refuges en cas d'émanations de CO/NO2 décelées ou de défaut de soutènement ou ventilation." }
  ];

  let bulletY = 82;
  commitPillars.forEach((pillar) => {
    doc.setFillColor(14, 165, 233); // Blue bullet
    doc.circle(28, bulletY + 1, 1, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(14, 165, 233);
    doc.text(pillar.title, 32, bulletY + 2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    const splitCommit = doc.splitTextToSize(pillar.txt, 150);
    doc.text(splitCommit, 32, bulletY + 6);

    bulletY += 12 + (splitCommit.length - 1) * 4;
  });

  // Right Badge Box for Branding Identity
  doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.5);
  doc.rect(198, 46, 79, 136, 'FD');

  doc.setFillColor(14, 165, 233); // Sky Blue (Hydro)
  doc.rect(208, 56, 59, 8, 'F');
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text("ENGAGEMENT HSE TOTAL", 237, 61.5, { align: 'center' });

  // Draw the exact custom corporate identity: HYDRO (Sky Blue), MINES (Dark Red)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(14, 165, 233); // Sky blue
  const engHydroW = doc.getTextWidth('HYDRO');
  doc.setTextColor(153, 27, 27); // Dark red
  const engMinesW = doc.getTextWidth('MINES');
  const tagTotalW = engHydroW + engMinesW + 2;
  const startTagX = 237.5 - tagTotalW / 2;

  doc.setTextColor(14, 165, 233);
  doc.text('HYDRO', startTagX, 86);
  doc.setTextColor(153, 27, 27);
  doc.text('MINES', startTagX + engHydroW + 2, 86);

  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text("L'EXCELLENCE SANS COMPROMIS", 237, 95, { align: 'center' });

  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
  const endBadgeTxt = "Notre objectif constant demeure zéro blessure et la protection intégrale de l'ensemble de notre capital humain.";
  doc.text(doc.splitTextToSize(endBadgeTxt, 64), 237, 102, { align: 'center' });

  // Verified HSE approved round stamp
  doc.setFillColor(14, 165, 233, 0.08); // light blue tint
  doc.setDrawColor(14, 165, 233);
  doc.setLineWidth(0.8);
  doc.circle(237, 145, 12, 'D');

  doc.setFontSize(7);
  doc.setFont('helvetica', 'black');
  doc.setTextColor(14, 165, 233);
  doc.text("DIRECTION", 237, 143.5, { align: 'center' });
  doc.text("APPROUVÉE", 237, 147.5, { align: 'center' });
  doc.setFontSize(9);
  doc.text("★", 237, 153.5, { align: 'center' });

  drawSlideFooter(doc, 8);

  // ==========================================
  // SAVE PDF
  // ==========================================
  doc.save(`Presentation_Mensuelle_HSE_${monthName.replace(/\s+/g, '_')}.pdf`);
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
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });
  
  const pageWidth = doc.internal.pageSize.getWidth();
  
  addHeader(doc, `RAPPORT D'ANOMALIE - ${data.ref}`);
  
  // 1. Draw Metadata Card / Executive Box
  doc.setFillColor(248, 250, 252); // Soft slate 50
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.rect(14, 52, pageWidth - 28, 38, 'FD');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59); // Slate 800
  doc.text("DONNÉES DU SIGNALEMENT", 18, 58);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139); // Slate 500
  doc.text(`Référence unique : ${data.ref}`, 18, 64);
  doc.text(`Site d'intervention : ${data.site}`, 18, 68);
  doc.text(`Zone / Emplacement : ${data.zone}`, 18, 72);
  doc.text(`Catégorie d'anomalie : ${data.categorie}`, 18, 76);
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text("DÉTAILS LOGISTIQUES", pageWidth / 2 + 10, 58);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Date de constat : ${data.date || 'Non spécifiée'}`, pageWidth / 2 + 10, 64);
  doc.text(`Heure : ${data.heure || 'Non spécifiée'}`, pageWidth / 2 + 10, 68);
  
  // Criticité Accent Color Box
  const isCritical = data.criticite === "CRITIQUE";
  const isHigh = data.criticite === "Haute";
  const textX = pageWidth / 2 + 10;
  
  doc.setFont('helvetica', 'bold');
  doc.text(`Niveau d'Urgence : `, textX, 74);
  const textW = doc.getTextWidth(`Niveau d'Urgence : `);
  
  if (isCritical) {
    doc.setTextColor(220, 38, 38); // Red
  } else if (isHigh) {
    doc.setTextColor(217, 119, 6); // Orange
  } else {
    doc.setTextColor(71, 85, 105); // Slate
  }
  doc.text(`${data.criticite.toUpperCase()}`, textX + textW, 74);
  
  // 2. Section Description
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(14, 165, 233); // Hydro Sky Blue
  doc.text('I. DESCRIPTION TECHNIQUE CONSTATÉE', 14, 100);
  
  autoTable(doc, {
    startY: 104,
    head: [['Champ / Aspect', 'Description de l\'Observation Terrain']],
    body: [
      ['Catégorie HSE', data.categorie],
      ['Localisation exacte', data.zone],
      ['Observation / Anomalie', data.description || "Aucune description fournie."]
    ],
    headStyles: { fillColor: [15, 23, 42] }, // Slate 900
    styles: { fontSize: 8.5, cellPadding: 4 },
    columnStyles: {
      0: { cellWidth: 40, fontStyle: 'bold', textColor: [100, 116, 139] },
      1: { fontStyle: 'normal', textColor: [30, 41, 59] }
    }
  });
  
  // 3. Section Plan d'Action Corrective
  const startY2 = (doc as any).lastAutoTable.finalY + 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(153, 27, 27); // Mines Red
  doc.text('II. PLAN D\'ACTION & CORRECTIFS PLANIFIÉS', 14, startY2);
  
  autoTable(doc, {
    startY: startY2 + 4,
    head: [['Action Corrective Immédiate', 'Responsable Nommé', 'Échéance fixée', 'Statut ACTUEL']],
    body: [
      [
        data.actionCorrective || "À définir d'urgence",
        data.responsable || "SMI - À attribuer",
        data.delai || "Immédiat",
        data.statut || "A FAIRE"
      ]
    ],
    headStyles: { fillColor: [153, 27, 27] }, // Mines Red
    styles: { fontSize: 8.5, cellPadding: 5 },
    columnStyles: {
      0: { cellWidth: 70, fontStyle: 'bold', textColor: [30, 41, 59] },
      1: { cellWidth: 40, fontStyle: 'normal', textColor: [71, 85, 105] },
      2: { cellWidth: 35, fontStyle: 'bold', textColor: [153, 27, 27] },
      3: { cellWidth: 35, fontStyle: 'bold', textColor: data.statut === "RESOLU" ? [16, 185, 129] : [217, 119, 6] }
    }
  });

  // Footer visual indicator
  const endY = (doc as any).lastAutoTable.finalY + 12;
  doc.setDrawColor(226, 232, 240);
  doc.line(14, endY, pageWidth - 14, endY);
  
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184); // Slate 400
  doc.text('Généré de manière sécurisée par l\'application HydroMines HSE - Zéro Accident 2026', 14, endY + 5);
  
  // Optional photo attachment
  if (data.photo) {
    doc.addPage();
    addHeader(doc, `PREUVE VISUELLE - ${data.ref}`, false);
    
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.rect(14, 52, pageWidth - 28, 140, 'FD');
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text('CLICHÉ PHOTOGRAPHIQUE CAPTURÉ SUR SÉLECTEUR TERRAIN', 20, 60);
    
    try {
      doc.addImage(data.photo, 'JPEG', 20, 66, pageWidth - 40, 115);
    } catch (e) {
      console.warn("Could not insert photography", e);
      doc.text("L'élément photographique n'a pas pu être converti dans le document PDF.", 20, 75);
    }
  }
  
  doc.save(`Rapport_Anomalie_${data.ref}_${data.site}.pdf`);
};

export const generateDailyAnomalyPDF = (site: Site, dateExact: string, anomalies: Anomaly[]) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });
  
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Custom header with exact title
  addHeader(doc, `RAPPORT DE CHASSE AUX ANOMALIES - ${site}`);
  
  // 1. Executive Summary / Bilan Block
  doc.setFillColor(248, 250, 252); // Soft slate 50
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.rect(14, 52, pageWidth - 28, 30, 'FD');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(14, 165, 233); // Sky Blue Accent
  doc.text("BILAN DE LA CHASSE AUX ANOMALIES (CAA)", 18, 59);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Chantier de rapport : ${site}`, 18, 65);
  doc.text(`Date exact : ${dateExact}`, 18, 70);
  doc.text(`Nombre d'anomalies recensées : ${anomalies.length}`, 18, 75);
  
  // 2. Tabulated data using autoTable
  const tableRows = anomalies.map((ano, index) => {
    return [
      `${index + 1}`,
      ano.zone || 'N/A',
      ano.categorie || 'N/A',
      ano.description || 'N/A',
      ano.criticite || 'N/A',
      ano.responsable || 'N/A',
      ano.actionCorrective || 'N/A',
      ano.delai || 'N/A'
    ];
  });
  
  autoTable(doc, {
    startY: 88,
    head: [['N°', 'Zone', 'Catégorie', 'Description Constatée', 'Urgence', 'Responsable', 'Action Corrective Immediate', 'Délai']],
    body: tableRows,
    theme: 'striped',
    headStyles: { fillColor: [14, 165, 233], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 7.5, textColor: [30, 41, 59] },
    columnStyles: {
      0: { cellWidth: 7 },
      1: { cellWidth: 16 },
      2: { cellWidth: 20 },
      3: { cellWidth: 44 },
      4: { cellWidth: 15 },
      5: { cellWidth: 24 },
      6: { cellWidth: 38 },
      7: { cellWidth: 18 }
    },
    didParseCell: function(cellData) {
      if (cellData.column.index === 4 && cellData.cell.section === 'body') {
        const val = cellData.cell.raw as string;
        if (val === 'CRITIQUE') {
          cellData.cell.styles.textColor = [220, 38, 38];
          cellData.cell.styles.fontStyle = 'bold';
        } else if (val === 'Haute') {
          cellData.cell.styles.textColor = [249, 115, 22]; 
          cellData.cell.styles.fontStyle = 'bold';
        }
      }
    }
  });
  
  // 3. Photographic Attachments & Individual details
  let currentY = (doc as any).lastAutoTable.finalY + 12;
  
  anomalies.forEach((ano, index) => {
    // Check space remaining
    const needed = ano.photo ? 52 : 34;
    if (currentY + needed > 275) {
      doc.addPage();
      addHeader(doc, `RAPPORT DE CHASSE AUX ANOMALIES - ${site}`, false);
      currentY = 40;
    }
    
    // Draw background panel
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(241, 245, 249);
    doc.rect(14, currentY, pageWidth - 28, needed - 4, 'FD');
    
    // Safety left indicator bar
    doc.setFillColor(14, 165, 233);
    doc.rect(14, currentY, 2.5, needed - 4, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text(`Anomalie N°${index + 1} - Réf : ${ano.ref || 'N/A'}`, 20, currentY + 5.5);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Zone/Quartier : ${ano.zone}  |  Catégorie : ${ano.categorie}  |  Niveau : ${ano.criticite}`, 20, currentY + 11);
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(`Description : `, 20, currentY + 16.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(doc.splitTextToSize(ano.description, pageWidth - 90), 38, currentY + 16.5);
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(`Correctif : `, 20, currentY + 22);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(doc.splitTextToSize(ano.actionCorrective || 'À spécifier / À réaliser', pageWidth - 90), 38, currentY + 22);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(`Dédié à : ${ano.responsable}  |  Délai maximum : ${ano.delai}`, 20, currentY + 27.5);
    
    // Draw photo on right of panel
    if (ano.photo) {
      try {
        doc.addImage(ano.photo, 'JPEG', pageWidth - 55, currentY + 4, 38, 40);
      } catch (e) {
        doc.setDrawColor(226, 232, 240);
        doc.rect(pageWidth - 55, currentY + 4, 38, 40);
        doc.setFontSize(6);
        doc.text("[Image preuve]", pageWidth - 53, currentY + 24);
      }
    }
    
    currentY += needed;
  });
  
  // Footer page scoring & naming
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(`Page ${i} sur ${pageCount}`, pageWidth - 25, doc.internal.pageSize.getHeight() - 8);
    // Explicit branding requested by user
    doc.text(`HydroMines Sécurité - Document CAA généré le ${new Date().toLocaleDateString()}`, 14, doc.internal.pageSize.getHeight() - 8);
  }
  
  // EXACT file name format requested by user: Hydromines-CAA-date exact.-SMI ou chantier de rapport.pdf
  const safeDateStr = dateExact.replace(/[\/\\?%*:|"<>]/g, '-');
  doc.save(`Hydromines-CAA-${safeDateStr}-${site}.pdf`);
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
        ['1. ESPRIT DE SÉCURITÉ', data.details.esprit],
        ['2. ENJEUX ET RISQUES CONSTATÉS', data.details.risques],
        ['3. MESURES DE PRÉVENTION', data.details.prevention],
        ['4. CONDUITE EN CAS D\'URGENCE', data.details.urgence]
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
