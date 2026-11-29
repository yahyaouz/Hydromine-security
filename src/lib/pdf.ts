import { getLogoDataUrl, ensureLogoLoaded } from "./logo";
import jsPDFDefault, { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Sensibilisation, Evenement, Site, Avertissement, Audit, Anomaly, StatsHeures,
  PlanAction, LegalReference, IsoScoreResult, IsoClauseScore, IsoScoreStatus, ConstatAudit
} from '../types';
import { ISO_CLAUSES_MAP, getIsoScoreStatus, getIsoScoreLabel } from '../constants/isoMapping';
import { getDocumentExigenceLabel } from '../constants/documentsObligatoires';
import { THEME_PRESETS_QUALITE } from '../components/SensibilisationComponents';
import { CONDITION_REQUISE_PAR_TYPE } from '../constants/permisConditions';
import { db } from './db';
import { STATUT_LABELS, MODE_LABELS, FENETRE_RECIDIVE_MOIS } from '../constants/avertissement';
import { UNITES_DECHET, DESTINATIONS_DECHET } from '../constants/dechets';
import { splitChantiers, computeAuditStats, getCellStatus } from './auditUtils';

const getSafejsPDFConstructor = (): any => {
  if (typeof jsPDFDefault === 'function') return jsPDFDefault;
  if (typeof jsPDF === 'function') return jsPDF;
  if (jsPDFDefault && typeof (jsPDFDefault as any).jsPDF === 'function') {
    return (jsPDFDefault as any).jsPDF;
  }
  return jsPDFDefault || jsPDF;
};

const ResolvedjsPDF = getSafejsPDFConstructor();

const savePDFResiliently = (doc: any, filename: string) => {
  try {
    // Highly compatible single-trigger Blob URL download
    const blob = doc.output('blob');
    const blobUrl = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    
    // Defer cleanup slight delay to guarantee trigger execution
    setTimeout(() => {
      if (link.parentNode) {
        document.body.removeChild(link);
      }
      URL.revokeObjectURL(blobUrl);
    }, 150);
  } catch (error) {
    console.warn("Primary Blob URL download failed, executing doc.save fallback", error);
    try {
      doc.save(filename);
    } catch (fallbackErr) {
      console.error("Critical error: fallback doc.save also failed", fallbackErr);
    }
  }
};

const isValidImageForPDF = (photo: any): boolean => {
  if (!photo || typeof photo !== 'string') return false;
  const lower = photo.toLowerCase();
  if (lower.startsWith('data:image/jpeg') || lower.startsWith('data:image/jpg') || lower.startsWith('data:image/png')) {
    return photo.length > 50;
  }
  if (lower.startsWith('data:image/webp')) {
    console.warn("WEBP format is not supported directly in jsPDF without dynamic conversion; bypassing to avoid crash.");
    return false;
  }
  if (lower.startsWith('http://') || lower.startsWith('https://')) {
    console.warn("Remote URLs are not supported synchronously in jsPDF; omitting to prevent crash");
    return false;
  }
  return false;
};

export const sanitizePhotoForPDF = (photo: string | null | undefined): Promise<string> => {
  return new Promise((resolve) => {
    if (!photo || typeof photo !== 'string' || photo.length < 50) {
      resolve('');
      return;
    }
    
    // Safety timeout of 1.2 seconds to guarantee the promise resolves under any network/engine lag
    const timeout = setTimeout(() => {
      resolve('');
    }, 1200);

    // If it is already a safe, small JPEG or PNG, we can use it directly
    if ((photo.startsWith('data:image/jpeg') || photo.startsWith('data:image/jpg')) && photo.length < 150000) {
      clearTimeout(timeout);
      resolve(photo);
      return;
    }
    if (photo.startsWith('data:image/png') && photo.length < 100000) {
      clearTimeout(timeout);
      resolve(photo);
      return;
    }
    
    if (typeof document === 'undefined') {
      clearTimeout(timeout);
      resolve('');
      return;
    }
    
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = photo;
    img.onload = () => {
      clearTimeout(timeout);
      try {
        let width = img.width;
        let height = img.height;
        
        // Compact but high-resolution boundary for PDF reports
        const maxWidth = 500;
        const maxHeight = 375;
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          // Standard low-quality JPEGs are tiny (~20-40KB) and highly compatible with jsPDF!
          const compressed = canvas.toDataURL("image/jpeg", 0.50);
          resolve(compressed);
          return;
        }
      } catch (err) {
        console.warn("Failed to sanitize/compress photo for PDF", err);
      }
      resolve(photo);
    };
    img.onerror = () => {
      clearTimeout(timeout);
      resolve('');
    };
  });
};

// Le logo Hydromines est embarqué (lib/logo.ts) : chargé avant toute génération.
const getSidebarLogoBase64 = (): string => getLogoDataUrl();

export const hasArabicCharacters = (text?: string | null): boolean => {
  if (!text || typeof text !== 'string') return false;
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);
};

export const renderArabicTextToCanvasImage = (
  text: string,
  maxWidthMm: number = 170,
  fontSizePt: number = 8.5,
  colorHex: string = '#1e293b'
): { dataUrl: string; widthMm: number; heightMm: number } => {
  if (typeof document === 'undefined') {
    return { dataUrl: '', widthMm: maxWidthMm, heightMm: 10 };
  }
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: '', widthMm: maxWidthMm, heightMm: 10 };
  }

  // 3x scale for crisp PDF rendering
  const scale = 3;
  const maxWidthPx = Math.round(maxWidthMm * 3.7795 * scale);
  const fontPx = Math.round(fontSizePt * 1.333 * scale);
  const lineHeightPx = Math.round(fontPx * 1.6);

  ctx.font = `${fontPx}px "Noto Sans Arabic", "Amiri", "Cairo", "Segoe UI", Arial, sans-serif`;

  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(' ');
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidthPx - (16 * scale) && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
  }

  const canvasHeightPx = Math.max(lines.length * lineHeightPx + (10 * scale), 24 * scale);
  canvas.width = maxWidthPx;
  canvas.height = canvasHeightPx;

  ctx.font = `${fontPx}px "Noto Sans Arabic", "Amiri", "Cairo", "Segoe UI", Arial, sans-serif`;
  ctx.fillStyle = colorHex;
  ctx.textAlign = 'right';
  ctx.direction = 'rtl';

  let y = lineHeightPx;
  for (const line of lines) {
    if (line) {
      ctx.fillText(line, maxWidthPx - (8 * scale), y);
    }
    y += lineHeightPx;
  }

  const dataUrl = canvas.toDataURL('image/png');
  const heightMm = canvasHeightPx / (3.7795 * scale);

  return { dataUrl, widthMm: maxWidthMm, heightMm };
};

const addHeader = (doc: jsPDF, title: string, isFirstPage: boolean = true) => {
  // Professional Brand Header (White Background as requested by user - No Arabic text)
  const headerHeight = isFirstPage ? 55 : 30;
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, 210, headerHeight, 'F');
  
  if (isFirstPage) {
    // 1. Sidebar Logo.png Integration with perfect quality (widen to original rectangular/wider aspect ratio)
    const logoBase64 = getSidebarLogoBase64();
    if (logoBase64 && logoBase64.startsWith('data:image/')) {
      try {
        doc.addImage(logoBase64, 'PNG', 11, 6, 26, 18);
      } catch (err) {
        console.warn("Failed to render header logo, falling back", err);
        // Fallback elegant vector identifier
        doc.setDrawColor(14, 165, 233);
        doc.setFillColor(14, 165, 233);
        doc.circle(23, 15, 6, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(255, 255, 255);
        doc.text('H', 23, 15, { align: 'center', baseline: 'middle' });
      }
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
    const commitment = "La sécurité est le respect de soi et des autres, et la responsabilité de tous. L'engagement d'Excellence envers le \"Zéro Accident\" guide chacune de nos actions de prévention au quotidien.";
    doc.text(doc.splitTextToSize(commitment, 182), 14, 34);
    
    // Line underneath the slogans
    doc.setDrawColor(226, 232, 240); // Slate 200
    doc.setLineWidth(0.5);
    doc.line(14, 41, 196, 41);
  } else {
    // Mini Logo / Reference for downstream pages (widen to original rectangular/wider aspect ratio)
    const logoBase64 = getSidebarLogoBase64();
    if (logoBase64 && logoBase64.startsWith('data:image/')) {
      try {
        doc.addImage(logoBase64, 'PNG', 12, 4.5, 16, 11);
      } catch (err) {
        console.warn("Failed to render mini header logo", err);
      }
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
  doc.text((title || "").toUpperCase(), 14, titleY);
  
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
    if (logoBase64 && logoBase64.startsWith('data:image/')) {
      try {
        doc.addImage(logoBase64, 'PNG', 11, 4, 32.5, 22.5); // Elegant rectangular logo
      } catch (err) {
        console.warn("Failed to render audit header logo, falling back", err);
        // Fallback elegant vector identifier
        doc.setDrawColor(14, 165, 233);
        doc.setFillColor(14, 165, 233);
        doc.circle(25.25, 15, 8, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(255, 255, 255);
        doc.text('H', 25.25, 15, { align: 'center', baseline: 'middle' });
      }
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
    const commitment = "La sécurité est le respect de soi et des autres, et la responsabilité de tous. L'engagement d'Excellence envers le \"Zéro Accident\" guide chacune de nos actions de prévention au quotidien.";
    doc.text(doc.splitTextToSize(commitment, pageWidth - 28), 14, 32);
    
    // Line underneath the slogans
    doc.setDrawColor(226, 232, 240); // Slate 200
    doc.setLineWidth(0.5);
    doc.line(14, 37, pageWidth - 14, 37);
  } else {
    // Mini Logo / Reference for downstream pages (widen to original rectangular/wider aspect ratio)
    const logoBase64 = getSidebarLogoBase64();
    if (logoBase64 && logoBase64.startsWith('data:image/')) {
      try {
        doc.addImage(logoBase64, 'PNG', 12, 4, 16.5, 11.5);
      } catch (err) {
        console.warn("Failed to render downstream audit logo", err);
      }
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
  doc.text((title || "").toUpperCase(), 14, titleY);
  
  // Optional subtitle
  if (isFirstPage) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text("Document de contrôle officiel d'inspection HSE - Excellence Group", 14, 46);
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
    
    doc.text('EXCELLENCE', pageWidth / 2, pageHeight / 2, {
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
    doc.text('Excellence | Rapport de Visite Terrain', 14, pageHeight - 7);
    
    // Center
    doc.text(rapportNo, pageWidth / 2, pageHeight - 7, { align: 'center' });
    
    // Right
    doc.text(`Page ${i}/${pageCount}`, pageWidth - 14, pageHeight - 7, { align: 'right' });
  }
};

export const generateMonthlyHSEReport = async (
  month: string,
  data: {
    sites: Site[],
    getSiteStats: (site: Site | 'TOUS') => any,
    sensibs: Sensibilisation[],
    anomalies: Anomaly[],
    events: Evenement[],
    averts: Avertissement[],
    plans: PlanAction[],
    audits?: Audit[],
    presenterName?: string
  },
  themeMode: 'dark' | 'light' = 'dark',
  returnDocOnly?: boolean
): Promise<any> => {
  await ensureLogoLoaded();
  const parts = month.split(' - ');
  const monthName = parts[0] || month;
  const siteSuffix = parts[1] || 'SÉCURITÉ CONSOLIDÉE';

  const doc = new ResolvedjsPDF({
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

  // Header configs: Pure white headers for perfect Excellence logo visibility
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
    if (logoBase64 && logoBase64.startsWith('data:image/')) {
      try {
        doc.addImage(logoBase64, 'PNG', 12, 4.5, 17, 12);
      } catch (err) {
        console.warn("Failed to render slide header logo, falling back", err);
        doc.setFillColor(14, 165, 233);
        doc.circle(20, 10.5, 4.5, 'F');
      }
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
    doc.text(`${slideNum}. ${(title || "").toUpperCase()}`, 12, 21.5);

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
    doc.text(`Diapositive ${slideNum} sur ${totalSlides}`, 285, 198, { align: 'right' });
  };

  const isConsolidated = data.sites.length > 1;
  const chunkedCount = isConsolidated ? 10 : 2;
  const totalSlides = isConsolidated ? 21 : 13;

  // Pre-sanitize up to 24 sensibs' photos in parallel asynchronously as required by jsPDF limits
  const sanitizedSensibs = await Promise.all(
    data.sensibs.slice(0, 24).map(async (s) => {
      let safePhoto = "";
      if (s.photo) {
        safePhoto = await sanitizePhotoForPDF(s.photo);
      }
      return {
        ...s,
        photo: safePhoto || null
      };
    })
  );

  // Gather live statistics matching applet
  const totalSensibilisations = data.sensibs.length;

  const ltaCount = data.events.filter(ev => ev.type === 'ACCIDENT' && ev.estLTA).length;
  const soinCount = data.events.filter(ev => ev.type === 'SOIN' || ev.type === 'INCIDENT').length;
  const anomaliesCount = data.anomalies.length;
  const anomaliesResolved = data.anomalies.filter(an => (an.statut as string) === 'CLOTURE' || an.statut === 'RESOLU').length;
  const anomaliesOpen = data.anomalies.filter(an => an.statut === 'A FAIRE' || an.statut === 'EN COURS').length;
  const sensibilisesEmployees = data.sensibs.reduce((acc, se) => acc + (se.presents || 0), 0);

  let tf1Avg: number | null = null;
  let tgAvg: number | null = null;
  let daysSinceLastAcc: number | null = null;

  if (data.sites && data.sites.length > 0) {
    const sites = data.sites;

    const rawTf1Avg = sites.reduce((acc, s) => acc + (data.getSiteStats(s).tf1 || 0), 0) / sites.length;
    if (!isNaN(rawTf1Avg)) tf1Avg = Math.round(rawTf1Avg * 10) / 10;

    const rawTgAvg = sites.reduce((acc, s) => acc + (data.getSiteStats(s).tg || 0), 0) / sites.length;
    if (!isNaN(rawTgAvg)) tgAvg = Math.round(rawTgAvg * 100) / 100;

    const daysMap = sites.map(s => data.getSiteStats(s).daysSinceLast || 0);
    if (daysMap.length > 0) daysSinceLastAcc = Math.max(...daysMap);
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
    try {
      doc.addImage(logoB64, 'PNG', 125.5, 34, 46, 26);
    } catch (err) {
      console.warn("Failed to render cover page logo, falling back", err);
    }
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
  doc.text('Mise en œuvre du standard "ZÉRO ACCIDENT" et plan de vigilance continue - Excellence', 148.5, 143, { align: 'center' });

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
  // ==========================================
  // SLIDE 2 : TABLE OF CONTENTS
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');
  
  drawSlideHeader(doc, "02", "Ordre du jour de la réunion de gouvernance");

  const topics: any[] = [];
  if (isConsolidated) {
    topics.push({ num: '03', title: 'Stats d\'Accidentologie', desc: 'Ratios consolidés majeurs : Taux de fréquence TF1/TF2, Taux de Gravité TG, jours sans accident.' });
    topics.push({ num: '04', title: 'SMI : Causeries HSE - Partie I', desc: 'Rapports des rituels sécurité et mineurs sensibilisés ce mois pour le Site SMI (Première partie).' });
    topics.push({ num: '05', title: 'SMI : Causeries HSE - Partie II', desc: 'Rapports des rituels sécurité et mineurs sensibilisés ce mois pour le Site SMI (Deuxième partie).' });
    topics.push({ num: '06', title: 'OUMEJRANE : Causeries HSE - Partie I', desc: 'Rapports des rituels sécurité et mineurs sensibilisés ce mois pour le Site OUMEJRANE (Première partie).' });
    topics.push({ num: '07', title: 'OUMEJRANE : Causeries HSE - Partie II', desc: 'Rapports des rituels sécurité et mineurs sensibilisés ce mois pour le Site OUMEJRANE (Deuxième partie).' });
    topics.push({ num: '08', title: 'OUANSIMI : Causeries HSE - Partie I', desc: 'Rapports des rituels sécurité et mineurs sensibilisés ce mois pour le Site OUANSIMI (Première partie).' });
    topics.push({ num: '09', title: 'OUANSIMI : Causeries HSE - Partie II', desc: 'Rapports des rituels sécurité et mineurs sensibilisés ce mois pour le Site OUANSIMI (Deuxième partie).' });
    topics.push({ num: '10', title: 'KOUDIA : Causeries HSE - Partie I', desc: 'Rapports des rituels sécurité et mineurs sensibilisés ce mois pour le Site KOUDIA (Première partie).' });
    topics.push({ num: '11', title: 'KOUDIA : Causeries HSE - Partie II', desc: 'Rapports des rituels sécurité et mineurs sensibilisés ce mois pour le Site KOUDIA (Deuxième partie).' });
    topics.push({ num: '12', title: 'BOU-AZZER : Causeries HSE - Partie I', desc: 'Rapports des rituels sécurité et mineurs sensibilisés ce mois pour le Site BOU-AZZER (Première partie).' });
    topics.push({ num: '13', title: 'BOU-AZZER : Causeries HSE - Partie II', desc: 'Rapports des rituels sécurité et mineurs sensibilisés ce mois pour le Site BOU-AZZER (Deuxième partie).' });
    topics.push({ num: '14', title: 'L\'Iceberg de la Sécurité', desc: 'La vision d\'ensemble d\'Excellence (base immergée de prévention vs pointe visible des accidents).' });
    topics.push({ num: '15', title: 'Chasses aux Anomalies', desc: 'Traitement, résolutions et synthèse synoptique des fiches de Chasse aux Anomalies de terrain.' });
    topics.push({ num: '16', title: 'Détails Anomalies (Partie I)', desc: 'Actions correctives menées et anomalies clôturées des sites SMI, OUMEJRANE et OUANSIMI.' });
    topics.push({ num: '17', title: 'Détails Anomalies (Partie II)', desc: 'Actions correctives menées et anomalies clôturées des sites KOUDIA et BOU-AZZER.' });
    topics.push({ num: '18', title: 'Visites Sécurité & CAPA', desc: 'Scores d\'audits techniques, plans d\'action ordonnés et avancement des actions correctives.' });
    topics.push({ num: '19', title: 'Détails Conformité (Partie I)', desc: 'Rapports d\'audits et d\'écarts des inspecteurs HSE de SMI, OUMEJRANE et OUANSIMI.' });
    topics.push({ num: '20', title: 'Détails Conformité (Partie II)', desc: 'Rapports d\'audits et d\'écarts des inspecteurs HSE des sites KOUDIA et BOU-AZZER.' });
    topics.push({ num: '21', title: 'Engagement de la Direction', desc: 'Clôture de la revue de gouvernance HSE, covenants de direction d\'Excellence et charte.' });
  } else {
    topics.push({ num: '03', title: 'Stats d\'Accidentologie', desc: 'Suivi mensuel de l\'accidentologie : Taux de fréquence TF1, Taux de Gravité TG, Jours sans accident.' });
    topics.push({ num: '04', title: 'Sensibilisations (Partie I)', desc: 'Thématiques : Consolidation active du toit et risques de gaz de tir toxiques souterrains CO/NO2.' });
    topics.push({ num: '05', title: 'Sensibilisations (Partie II)', desc: 'Thématiques : Opérations de purge manuelle de fond de mine et règles d\'or du tir boutefeu.' });
    topics.push({ num: '06', title: 'L\'Iceberg de la Sécurité', desc: 'La vision d\'ensemble d\'Excellence (base immergée de prévention vs pointe visible des accidents).' });
    topics.push({ num: '07', title: 'Chasses aux Anomalies', desc: 'Traitement, résolutions et synthèse synoptique des fiches de Chasse aux Anomalies de terrain.' });
    topics.push({ num: '08', title: 'Détails Anomalies (Partie I)', desc: 'Actions correctives menées et anomalies clôturées des sites SMI, OUMEJRANE et OUANSIMI.' });
    topics.push({ num: '09', title: 'Détails Anomalies (Partie II)', desc: 'Actions correctives menées et anomalies clôturées des sites KOUDIA et BOU-AZZER.' });
    topics.push({ num: '10', title: 'Visites Sécurité & CAPA', desc: 'Scores d\'audits techniques, plans d\'action ordonnés et avancement des actions correctives.' });
    topics.push({ num: '11', title: 'Détails Conformité (Partie I)', desc: 'Rapports d\'audits et d\'écarts des inspecteurs HSE de SMI, OUMEJRANE et OUANSIMI.' });
    topics.push({ num: '12', title: 'Détails Conformité (Partie II)', desc: 'Rapports d\'audits et d\'écarts des inspecteurs HSE des sites KOUDIA et BOU-AZZER.' });
    topics.push({ num: '13', title: 'Engagement de la Direction', desc: 'Clôture de la revue de gouvernance HSE, covenants de direction d\'Excellence et charte.' });
  }

  const cardH = isConsolidated ? 12 : 21;
  const rowSpacing = isConsolidated ? 14.5 : 24;
  const startY = isConsolidated ? 34 : 40;

  topics.forEach((topic, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = col === 0 ? 20 : 152;
    const y = startY + row * rowSpacing;

    doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.3);
    doc.rect(x, y, 125, cardH, 'FD');

    // Left thick stripe in red/blue based on slide type
    const isTopicEven = idx % 2 === 0;
    doc.setFillColor(isTopicEven ? 14 : 220, isTopicEven ? 165 : 50, isTopicEven ? 233 : 50);
    doc.rect(x, y, 2, cardH, 'F');

    // Number
    doc.setFont('helvetica', 'black');
    doc.setFontSize(isConsolidated ? 8.5 : 12);
    doc.setTextColor(isTopicEven ? 14 : 220, isTopicEven ? 165 : 50, isTopicEven ? 233 : 50);
    doc.text(topic.num, x + 4.5, y + (isConsolidated ? 8.5 : 13));

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isConsolidated ? 7 : 8.5);
    doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
    doc.text(topic.title.toUpperCase(), x + 11.5, y + (isConsolidated ? 4.8 : 7));

    // Desc
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(isConsolidated ? 5.5 : 7);
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    const splitDesc = doc.splitTextToSize(topic.desc, 108);
    doc.text(splitDesc, x + 11.5, y + (isConsolidated ? 9.8 : 14));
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
    { title: 'SANS ACCIDENT', val: daysSinceLastAcc === null ? 'n/d' : daysSinceLastAcc + ' J', desc: 'Jours successifs de sûreté', color: [16, 185, 129] },
    { title: 'TAUX TF1 (MOYEN)', val: tf1Avg === null ? 'n/d' : tf1Avg.toString(), desc: 'Taux de fréquence LTA', color: isLight ? [15, 23, 42] : [255, 255, 255] },
    { title: 'TAUX DE GRAVITÉ TG', val: tgAvg === null ? 'n/d' : tgAvg.toString(), desc: 'Rapport de gravité global', color: isLight ? [15, 23, 42] : [255, 255, 255] },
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
    doc.text('La vigilance continue, la purge rigoureuse des sites et l\'esprit de sécurité permanent sont respectés.', 148, 135, { align: 'center' });
    doc.text('Toutes les galeries et excavations souterraines d\'Excellence témoignent d\'une conformité opérationnelle intégrale.', 148, 141, { align: 'center' });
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

  // Helper to generate a concise summary for the monthly slides presentation
  const makeSensibilisationSummary = (sensib: Sensibilisation): string => {
    if (!sensib.details) return "";
    
    const esprit = (sensib.details.esprit || "").trim();
    const risques = (sensib.details.risques || "").trim();
    const prevention = (sensib.details.prevention || "").trim();
    const urgence = (sensib.details.urgence || "").trim();

    const sections: string[] = [];

    if (esprit) {
      const cleanEsprit = esprit.replace(/[\*\-•⚠️🔍🚨]/g, "").replace(/\s+/g, " ").trim();
      if (cleanEsprit.length > 5) {
        sections.push(`1. ESPRIT SÉCURITÉ : ${cleanEsprit}`);
      }
    }

    if (risques) {
      const cleanRisques = risques.replace(/[\*\-•⚠️🔍🚨]/g, "").replace(/\s+/g, " ").trim();
      if (cleanRisques.length > 5) {
        sections.push(`2. LES RISQUES : ${cleanRisques}`);
      }
    }

    if (prevention) {
      const cleanPrev = prevention.replace(/[\*\-•⚠️🔍🚨]/g, "").replace(/\s+/g, " ").trim();
      if (cleanPrev.length > 5) {
        sections.push(`3. PRÉVENTION : ${cleanPrev}`);
      }
    }

    if (urgence) {
      const cleanUrgence = urgence.replace(/[\*\-•⚠️🔍🚨]/g, "").replace(/\s+/g, " ").trim();
      if (cleanUrgence.length > 5) {
        sections.push(`4. CAS D'URGENCE : ${cleanUrgence}`);
      }
    }

    if (sections.length > 0) {
      let fullText = sections.join("\n");
      if (fullText.length > 620) {
        return fullText.substring(0, 615) + "...";
      }
      return fullText;
    }

    const fallback = `${esprit} ${risques} ${prevention} ${urgence}`.replace(/\s+/g, ' ').trim();
    return fallback.substring(0, 550) + "...";
  };

  const EMPTY_SENSIB_ITEM = {
    theme: "Aucune causerie enregistrée",
    date: "",
    presents: undefined as number | undefined,
    duree: undefined as number | undefined,
    desc: "Aucune causerie de sécurité n'est enregistrée pour cette période.",
    photo: null,
    isEmptyPlaceholder: true
  };

  // Seules les causeries réellement enregistrées sont présentées (les mieux documentées d'abord : avec photo)
  const orderedSensibs = [...sanitizedSensibs].sort((x, y) => (y.photo ? 1 : 0) - (x.photo ? 1 : 0));

  const fmtSensibDate = (d?: string): string => {
    const m = d ? /^(\d{4})-(\d{2})-(\d{2})/.exec(d) : null;
    return m ? `${m[3]}/${m[2]}/${m[1]}` : (d || monthName);
  };

  const toSensibItem = (live: any) => ({
    theme: live.theme || "Échange sécurité",
    date: fmtSensibDate(live.date),
    presents: live.presents,
    duree: live.duree,
    desc: makeSensibilisationSummary(live),
    photo: live.photo || null
  });

  const getSensibItem = (i: number) => {
    const live = orderedSensibs[i];
    return live ? toSensibItem(live) : EMPTY_SENSIB_ITEM;
  };

  // ==========================================
  // SENSIBILISATIONS HSE (DYNAMIQUE EN SÉRIE)
  // ==========================================
  for (let idx = 0; idx < chunkedCount; idx++) {
    doc.addPage();
    doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
    doc.rect(0, 0, 297, 210, 'F');

    let slideItems: any[] = [];
    let slideTitle = "";
    const currentSlideNum = 4 + idx;
    const defaultSites = ["SMI", "OUMEJRANE", "OUANSIMI", "KOUDIA", "BOU-AZZER"];

    if (isConsolidated) {
      const siteIndex = Math.floor(idx / 2);
      const isPart2 = idx % 2 === 1;
      const currentSite = defaultSites[siteIndex];
      slideTitle = `Causeries Sécurité : Site ${currentSite} (${isPart2 ? "Partie II" : "Partie I"})`;

      const siteSensibs = sanitizedSensibs.filter(s => s.site === currentSite);
      // Slice: Part I shows index 0,1. Part II shows index 2,3.
      const startIdx = isPart2 ? 2 : 0;
      const realItems = siteSensibs.slice(startIdx, startIdx + 2).map((live) => toSensibItem(live));

      slideItems = [...realItems];
      while (slideItems.length < 2) slideItems.push(EMPTY_SENSIB_ITEM);
    } else {
      slideTitle = `Sensibilisations Réalisées ce Mois (Partie ${idx + 1})`;
      if (chunkedCount === 2) {
        slideTitle = `Sensibilisations Réalisées ce Mois (${idx === 0 ? "Début" : "Fin"})`;
      }
      slideItems = [getSensibItem(idx * 2), getSensibItem(idx * 2 + 1)];
    }

    drawSlideHeader(doc, String(currentSlideNum).padStart(2, "0"), slideTitle);

    // Indicator badge
    doc.setFillColor(headerBadgeBg[0], headerBadgeBg[1], headerBadgeBg[2]);
    doc.rect(170, 32, 107, 7, 'F');
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(headerBadgeText[0], headerBadgeText[1], headerBadgeText[2]);
    
    if (isConsolidated) {
      const siteIndex = Math.floor(idx / 2);
      const siteSensibs = sanitizedSensibs.filter(s => s.site === defaultSites[siteIndex]);
      doc.text(`${siteSensibs.length} CAUSERIES • SITE DE PRODUCTION ${defaultSites[siteIndex]}`, 223.5, 36.5, { align: 'center' });
    } else {
      if (idx === 0) {
        doc.text(`${totalSensibilisations} CAUSERIE${totalSensibilisations > 1 ? 'S' : ''} MENSUELLE${totalSensibilisations > 1 ? 'S' : ''}`, 223.5, 36.5, { align: 'center' });
      } else {
        doc.text("RITUEL SÉCURITÉ OBLIGATOIRE | INTÉGRITÉ SANS CONCESSION", 223.5, 36.5, { align: 'center' });
      }
    }

    slideItems.forEach((item, sIdx) => {
      const x = sIdx === 0 ? 20 : 152;
      const y = 46;
      const w = 125;
      const h = 136;

      // Draw card background
      doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
      doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
      doc.setLineWidth(0.5);
      doc.rect(x, y, w, h, 'FD');

      // Accent line
      const isRed = sIdx === 1;
      const accentColor = isRed ? [153, 27, 27] : [14, 165, 233];
      doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.rect(x, y, w, 2.5, 'F');

      // Date and Present count
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
      if (!item.isEmptyPlaceholder) {
        const dureeTxt = item.duree ? `${item.duree} MIN` : 'n/d';
        const presentsTxt = item.presents !== undefined && item.presents !== null ? `${item.presents} AGENTS` : 'n/d';
        doc.text(`DATE : ${item.date}   |   DURÉE : ${dureeTxt}   |   PRÉSENTS : ${presentsTxt}`, x + 6, y + 10);
      }

      // Theme title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
      const splitTitle = doc.splitTextToSize((item.theme || "").toUpperCase(), w - 12);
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
          doc.addImage(item.photo, 'JPEG', x + 6, imgY, imgW, imgH, undefined, 'FAST');
        } catch (e) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8);
          doc.setTextColor(148, 163, 184);
          doc.text("CLICHÉ PREUVE HSE REGISTRÉ", x + w/2, imgY + imgH/2, { align: 'center' });
        }
      } else {
        // Draw a clean pure white background inside the photo boundary, matching the diaporama style
        doc.setFillColor(255, 255, 255);
        doc.rect(x + 6, imgY, imgW, imgH, 'F');

        doc.setDrawColor(226, 232, 240); // slate-200
        doc.setLineWidth(0.3);
        doc.rect(x + 6, imgY, imgW, imgH, 'D');

        const centerX = x + 6 + imgW / 2;
        const centerY = imgY + imgH / 2;

        const pLogoBase64 = getSidebarLogoBase64();
        if (pLogoBase64 && pLogoBase64.startsWith('data:image/')) {
          try {
            // Draw Excellence logo on clean white background
            doc.addImage(pLogoBase64, 'PNG', centerX - 12, centerY - 16, 24, 16);
          } catch (err) {
            console.warn("Failed to render logo on PDF placeholder, using fallback circle logo", err);
            doc.setFillColor(14, 165, 233);
            doc.circle(centerX, centerY - 8, 4.5, 'F');
          }
        } else {
          doc.setFillColor(14, 165, 233);
          doc.circle(centerX, centerY - 8, 4.5, 'F');
        }

        // HYDRO MINES TEXT
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(14, 165, 233); // HYDRO blue
        doc.text('HYDRO', centerX - 1, centerY + 5, { align: 'right' });
        doc.setTextColor(153, 27, 27); // MINES red
        doc.text('MINES', centerX + 1, centerY + 5, { align: 'left' });

        if (item.isEmptyPlaceholder) {
          doc.setFont('helvetica', 'black');
          doc.setFontSize(6.5);
          doc.setTextColor(217, 119, 6); // Amber
          doc.text("AUCUNE CAUSERIE ENREGISTRÉE", centerX, centerY + 11.5, { align: 'center' });
          
        } else if (item.isCorpCard) {
          doc.setFont('helvetica', 'black');
          doc.setFontSize(6.5);
          doc.setTextColor(16, 185, 129); // Emerald
          doc.text("RITUEL HYDROMINES HSE", centerX, centerY + 11.5, { align: 'center' });

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(5.5);
          doc.setTextColor(71, 85, 105);
          doc.text("CHARTE DE SÉCURITÉ COMMUNE COMMUNICATIVE", centerX, centerY + 16, { align: 'center' });
        } else {
          doc.setFont('helvetica', 'black');
          doc.setFontSize(6.5);
          doc.setTextColor(217, 119, 6); // Amber
          doc.text("SANS PHOTO  •  PRÉVENTION D'ÉQUIPE HSE", centerX, centerY + 11.5, { align: 'center' });

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(5.5);
          doc.setTextColor(148, 163, 184);
          doc.text("RITUEL SÉCURITÉ OBLIGATOIRE ACTIF", centerX, centerY + 16, { align: 'center' });
        }
      }

      // Short Description of the briefing
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
      const descY = imgY + imgH + 5;
      const splitDesc = doc.splitTextToSize(item.desc, w - 12);
      doc.text(splitDesc, x + 6, descY);
    });

    drawSlideFooter(doc, currentSlideNum);
  }

  // ==========================================
  // SLIDE 6 : L'ICEBERG DE LA SÉCURITÉ (NEW)
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, String(4 + chunkedCount).padStart(2, "0"), "L'Iceberg de la Sécurité Mine Souterraine");

  // Left frame container (Iceberg display)
  doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.5);
  doc.rect(20, 44, 125, 138, 'FD');

  // Submerged water mask (bottom portion of the container)
  doc.setFillColor(224, 242, 254); // bg-sky-100 tint
  doc.rect(20.3, 95, 124.4, 86.6, 'F');

  // Water level dashed dividing line
  doc.setDrawColor(56, 189, 248); // sky-400
  doc.setLineWidth(0.8);
  for (let lx = 20.5; lx < 144.5; lx += 4) {
    doc.line(lx, 95, lx + 2, 95);
  }

  // Label for water level
  doc.setFont('helvetica', 'black');
  doc.setFontSize(6.5);
  doc.setTextColor(2, 132, 199); // sky-700
  doc.text("NIVEAU DE L'EAU (VISIBLE DE SURFACE)", 24, 93);

  // Emerged ice peak
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(186, 230, 253); // sky-200 boundary
  doc.setLineWidth(1);
  doc.triangle(82, 52, 58, 94.8, 106, 94.8, 'FD');

  // 3D shadow effect on emerged right side
  doc.setFillColor(241, 245, 249);
  doc.triangle(82, 52, 82, 94.8, 106, 94.8, 'F');

  // Outline of the emerged peak to stay crisp
  doc.setDrawColor(186, 230, 253);
  doc.setLineWidth(0.8);
  doc.triangle(82, 52, 58, 94.8, 106, 94.8, 'D');

  // Submerged massive ice body
  doc.setFillColor(56, 189, 248); // sky-400
  doc.setDrawColor(14, 165, 233); // sky-500 boundary
  doc.setLineWidth(1);
  doc.triangle(58, 95.2, 42, 140, 82, 95.2, 'FD');
  doc.triangle(82, 95.2, 122, 140, 106, 95.2, 'FD');
  doc.triangle(42, 140, 122, 140, 82, 95.2, 'FD');
  doc.triangle(42, 140, 122, 140, 82, 172, 'FD');

  // 3D shadow effect on submerged right side
  doc.setFillColor(14, 165, 233); // sky-500 darker shading
  doc.triangle(82, 95.2, 122, 140, 82, 140, 'F');
  doc.triangle(82, 140, 122, 140, 82, 172, 'F');

  // Hotspot / Incident / Action markers
  // Red point (accidents/LTA) at emerged section
  doc.setFillColor(239, 68, 68); // red-500
  doc.circle(87, 72, 2.3, 'F');

  // Green point (anomalies resolution) at submerged section
  doc.setFillColor(16, 185, 129); // emerald-500
  doc.circle(64, 118, 2.3, 'F');

  // Blue point (sensibilisations) at submerged section
  doc.setFillColor(59, 130, 246); // blue-500
  doc.circle(102, 134, 2.3, 'F');

  // FLOATING CARD 1: Emerged portion information
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(254, 226, 226); // red-100 border
  doc.setLineWidth(0.4);
  doc.rect(82, 48, 55, 17, 'FD');
  doc.setFillColor(239, 68, 68);
  doc.rect(82, 48, 1.5, 17, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(220, 38, 38);
  doc.text("POINTE ÉMERGÉE (VISIBLE)", 86, 53);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  doc.text(`${ltaCount} LTA   •   ${soinCount} Soins`, 86, 60);

  // FLOATING CARD 2: Submerged portion information
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(186, 230, 253); // sky-200 border
  doc.setLineWidth(0.4);
  doc.rect(24, 132, 58, 22, 'FD');
  doc.setFillColor(14, 165, 233);
  doc.rect(24, 132, 1.5, 22, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(3, 105, 161);
  doc.text("BASE IMMERGÉE (PRÉVENTION)", 28, 137);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(51, 65, 85);
  doc.text(`• ${anomaliesCount} Anomalies détectées`, 28, 142);
  doc.text(`• ${totalSensibilisations} Sensibilisations HSE`, 28, 146);
  doc.text(`• ${anomaliesResolved} Actions clôturées`, 28, 150);

  // Right Panel container (Legend & Explanatory text)
  doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.5);
  doc.rect(152, 44, 125, 138, 'FD');

  doc.setFillColor(224, 242, 254);
  doc.rect(158, 51, 56, 5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6);
  doc.setTextColor(3, 105, 161);
  doc.text("CULTURE HSE VIGILANCE PROACTIVE", 160, 54.5);

  doc.setFontSize(10.5);
  doc.setFont('helvetica', 'black');
  doc.setTextColor(15, 23, 42);
  doc.text("LA PRÉVENTION INVISIBLE PRÉSERVE LES VIES", 158, 62);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  const narrativeLine1 = "La pointe de l'iceberg représente les événements visibles (Accidents & Soins). Mais à Excellence, l'essentiel de notre sécurité repose sous l'eau.";
  const narrativeLine2 = "La base de l'iceberg est constituée de notre travail permanent de détection d'anomalies de fond, de causeries de sécurité active et de contrôles de conformité. C'est ce travail de prévention invisible qui empêche que la pointe visible ne se développe.";
  
  const splitNarrative1 = doc.splitTextToSize(narrativeLine1, 112);
  const splitNarrative2 = doc.splitTextToSize(narrativeLine2, 112);
  doc.text(splitNarrative1, 158, 69);
  doc.text(splitNarrative2, 158, 86);

  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(158, 114, 269, 114);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text("Taux de résolution des anomalies :", 158, 122);
  
  const resPct = anomaliesCount > 0 ? Math.round((anomaliesResolved / anomaliesCount) * 100) : 100;
  doc.setFont('helvetica', 'black');
  doc.setTextColor(16, 185, 129); // emerald-600
  doc.text(`${resPct}%`, 271, 122, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text("Opérateurs sensibilisés ce mois :", 158, 132);

  doc.setFont('helvetica', 'black');
  doc.setTextColor(14, 165, 233);
  doc.text(`${sensibilisesEmployees} Mineurs`, 271, 132, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text("Jours de sûreté de poste (LTA libre) :", 158, 142);

  doc.setFont('helvetica', 'black');
  doc.setTextColor(16, 185, 129);
  doc.text(daysSinceLastAcc === null ? 'n/d' : `${daysSinceLastAcc} Jours`, 271, 142, { align: 'right' });

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text("• Tolérance Zéro : 100% des anomalies critiques doivent être isolées instantly.", 158, 154);
  doc.text("• Vigilance SAA : Chaque mineur est acteur de sa propre sécurité et de celle de l'équipe.", 158, 161);
  doc.text("• Esprit Collectif : Partout, la vie de nos collaborateurs prévaut.", 158, 168);

  drawSlideFooter(doc, 4 + chunkedCount);

  // Helper functions for PDF detailed anomalies & audits
  const getPdfCorrectedAnomalies = (siteName: string): any[] => {
    return data.anomalies
      .filter((an: any) => an.site === siteName && (an.statut === 'CLOTURE' || an.statut === 'RESOLU' || an.statut === 'RÉSOLU'))
      .slice(0, 5);
  };

  const getPdfAuditsForSite = (siteName: string): any[] => {
    return dbAudits.filter((au: any) => au.site === siteName).slice(0, 5);
  };

  const averageAuditScore = (audits: any[]): string => {
    const scores = audits.map((au: any) => au.score).filter((v: any) => typeof v === 'number' && Number.isFinite(v));
    return scores.length === 0 ? 'n/d' : `${Math.round(scores.reduce((x: number, y: number) => x + y, 0) / scores.length)}%`;
  };

  const plural = (n: number, one: string, many: string) => (n > 1 ? many : one);

  // ==========================================
  // SLIDE 7 : CHASSE AUX ANOMALIES (CAA)
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, String(4 + chunkedCount + 1).padStart(2, "0"), "Tableau de Chasse aux Anomalies de Sécurité");

  const resolvedPct = anomaliesCount > 0 ? Math.round((anomaliesResolved / anomaliesCount) * 100) : 100;

  const anomalyBlocks = [
    { title: 'ANOMALIES CAPITALISÉES', val: `${anomaliesCount} Fiches`, desc: 'Remontées continues des équipes du fond d\'Excellence', color: [220, 50, 50] },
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
    doc.text('La proactivity et l\'intégrité technique d\'Excellence bloquent toute déviation critique de sécurité.', 148, 137, { align: 'center' });
  } else {
    const anomalyRows = data.anomalies.map(an => [
      an.criticite || 'CRITIQUE',
      an.site,
      an.zone || 'Taille Fond',
      an.description.length > 70 ? an.description.substring(0, 70) + '...' : an.description,
      an.actionCorrective || 'Soutènement',
      (an.statut === 'RESOLU' || (an.statut as string) === 'CLOTURE') ? 'RÉSOLU' : (an.statut === 'EN COURS' ? 'EN COURS' : 'A FAIRE')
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

  drawSlideFooter(doc, 4 + chunkedCount + 1);

  // ==========================================
  // SLIDE 7B : CHASSE AUX ANOMALIES (DETAIL PARTIE I)
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, String(4 + chunkedCount + 2).padStart(2, "0"), "Chasses aux Anomalies Terrains — Détails I");

  const siteListPart1 = ["SMI", "OUMEJRANE", "OUANSIMI"];
  siteListPart1.forEach((site, sIdx) => {
    const x = 20 + sIdx * 88;
    const y = 43;
    const w = 82;
    const h = 136;

    doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.5);
    doc.rect(x, y, w, h, 'FD');

    // Colored accent top line
    doc.setFillColor(14, 165, 233); // blue
    doc.rect(x, y, w, 2.5, 'F');

    // Site Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
    doc.text(`SITE ${site}`, x + 6, y + 10);

    // Subtitle
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(16, 185, 129); // emerald green
    doc.text(`${getPdfCorrectedAnomalies(site).length} ${plural(getPdfCorrectedAnomalies(site).length, "ANOMALIE CLÔTURÉE", "ANOMALIES CLÔTURÉES")}`, x + 6, y + 15);

    // List out 5 items
    const list = getPdfCorrectedAnomalies(site);
    if (list.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
      doc.text("Aucune anomalie clôturée enregistrée.", x + 8, y + 30);
    }
    list.forEach((an: any, aIdx) => {
      const itemY = y + 23 + aIdx * 21;
      
      // small circle
      doc.setFillColor(16, 185, 129);
      doc.circle(x + 8, itemY + 1.5, 1.2, 'F');

      // Risk type
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
      doc.text((an.typeRisque || "").toUpperCase(), x + 13, itemY + 3);

      // Description
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(6.5);
      doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
      const splitDesc = doc.splitTextToSize(`"${an.description || ""}"`, w - 18);
      doc.text(splitDesc, x + 13, itemY + 6.8);

      // Action Corrective
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(5.5);
      doc.setTextColor(100, 116, 139);
      const splitAct = doc.splitTextToSize(`Action: ${an.actionCorrective || "n/d"}`, w - 18);
      doc.text(splitAct, x + 13, itemY + 14.5);
    });
  });

  // Center consolidated message
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  const text1_7b = "Les autres CAA sont dans le rapport consolidé des chasses aux anomalies ";
  const text2_7b = "HYDRO ";
  const text3_7b = "MINES";
  const w1_7b = doc.getTextWidth(text1_7b);
  const w2_7b = doc.getTextWidth(text2_7b);
  const w3_7b = doc.getTextWidth(text3_7b);
  const startX_7b = (297 - (w1_7b + w2_7b + w3_7b)) / 2;

  doc.setTextColor(71, 85, 105);
  doc.text(text1_7b, startX_7b, 188);
  doc.setTextColor(14, 165, 233);
  doc.text(text2_7b, startX_7b + w1_7b, 188);
  doc.setTextColor(153, 27, 27);
  doc.text(text3_7b, startX_7b + w1_7b + w2_7b, 188);

  drawSlideFooter(doc, 4 + chunkedCount + 2);

  // ==========================================
  // SLIDE 7C : CHASSE AUX ANOMALIES (DETAIL PARTIE II)
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, String(4 + chunkedCount + 3).padStart(2, "0"), "Chasses aux Anomalies Terrains — Détails II");

  const siteListPart2 = ["KOUDIA", "BOU-AZZER"];
  siteListPart2.forEach((site, sIdx) => {
    const x = 32 + sIdx * 125;
    const y = 43;
    const w = 110;
    const h = 136;

    doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.5);
    doc.rect(x, y, w, h, 'FD');

    // Colored accent top line
    doc.setFillColor(153, 27, 27); // red
    doc.rect(x, y, w, 2.5, 'F');

    // Site Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
    doc.text(`SITE ${site}`, x + 8, y + 10);

    // Subtitle
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(16, 185, 129); // emerald green
    doc.text(`${getPdfCorrectedAnomalies(site).length} ${plural(getPdfCorrectedAnomalies(site).length, "ANOMALIE CLÔTURÉE", "ANOMALIES CLÔTURÉES")} ce mois-ci`, x + 8, y + 15);

    // List out 5 items
    const list = getPdfCorrectedAnomalies(site);
    if (list.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
      doc.text("Aucune anomalie clôturée enregistrée.", x + 8, y + 30);
    }
    list.forEach((an: any, aIdx) => {
      const itemY = y + 23 + aIdx * 21;
      
      // small circle
      doc.setFillColor(16, 185, 129);
      doc.circle(x + 10, itemY + 1.5, 1.2, 'F');

      // Risk type
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
      doc.text((an.typeRisque || "").toUpperCase(), x + 16, itemY + 3);

      // Description
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7);
      doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
      const splitDesc = doc.splitTextToSize(`"${an.description || ""}"`, w - 24);
      doc.text(splitDesc, x + 16, itemY + 6.8);

      // Action Corrective
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6);
      doc.setTextColor(100, 116, 139);
      const splitAct = doc.splitTextToSize(`Action: ${an.actionCorrective || "n/d"}`, w - 24);
      doc.text(splitAct, x + 16, itemY + 14.5);
    });
  });

  // Center consolidated message
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  const text1_7c = "Les autres CAA sont dans le rapport consolidé des chasses aux anomalies ";
  const text2_7c = "HYDRO ";
  const text3_7c = "MINES";
  const w1_7c = doc.getTextWidth(text1_7c);
  const w2_7c = doc.getTextWidth(text2_7c);
  const w3_7c = doc.getTextWidth(text3_7c);
  const startX_7c = (297 - (w1_7c + w2_7c + w3_7c)) / 2;

  doc.setTextColor(71, 85, 105);
  doc.text(text1_7c, startX_7c, 188);
  doc.setTextColor(14, 165, 233);
  doc.text(text2_7c, startX_7c + w1_7c, 188);
  doc.setTextColor(153, 27, 27);
  doc.text(text3_7c, startX_7c + w1_7c + w2_7c, 188);

  drawSlideFooter(doc, 4 + chunkedCount + 3);

  // ==========================================
  // SLIDE 8 : VISITES DE SÉCURITÉ / CONFORMITÉ (CONFORMITÉ CHANTIERS)
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, String(4 + chunkedCount + 4).padStart(2, "0"), "Conformité de Chantier Souterrain & CAPA");

  // Load audits directly from db for the perfect live presentation matching the app!
  const dbAudits = data.audits || db.getAudits().filter(au => {
    const matchSite = data.sites.length === 5 || data.sites.includes(au.site);
    return matchSite;
  });

  const auditsCount = dbAudits.length;
  const auditScores = dbAudits.map((au: any) => au.score).filter((v: any) => typeof v === 'number' && Number.isFinite(v));
  const avgConformityTxt = auditScores.length > 0
    ? `${Math.round(auditScores.reduce((x: number, y: number) => x + y, 0) / auditScores.length)}%`
    : 'n/d';
  const capaActions = db.getPlanActions().filter((pa: any) => data.sites.includes(pa.site));
  const capaDoneTxt = capaActions.length > 0
    ? `${Math.round((capaActions.filter((pa: any) => pa.statut === 'TERMINE').length / capaActions.length) * 100)}%`
    : 'n/d';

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
  doc.text(avgConformityTxt, 46, 72.2, { align: 'center', baseline: 'middle' });

  doc.setFontSize(8.5);
  doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
  doc.text("SCORE D'ÉVALUATION DE CHANTIER", 66, 56);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
  const textLeft = "Moyenne pondérée issue des grilles de visites sécurité de terrain réalisées ce mois-ci par notre Direction HSE et les chefs de taille d'Excellence.";
  doc.text(doc.splitTextToSize(textLeft, 72), 66, 62);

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
    { num: capaDoneTxt, label: 'CAPA Fait', color: [16, 185, 129] },
    { num: capaActions.length.toString(), label: 'Actions CAPA', color: [244, 63, 94] }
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

  drawSlideFooter(doc, 4 + chunkedCount + 4);

  // ==========================================
  // SLIDE 8B : AUDITS DE CONFORMITÉ (DETAIL PARTIE I)
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, String(4 + chunkedCount + 5).padStart(2, "0"), "Audits de Conformité Terrains — Détails I");

  const conformSiteListPart1 = ["SMI", "OUMEJRANE", "OUANSIMI"];
  conformSiteListPart1.forEach((site, sIdx) => {
    const x = 20 + sIdx * 88;
    const y = 43;
    const w = 82;
    const h = 136;

    doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.5);
    doc.rect(x, y, w, h, 'FD');

    // Colored accent top line
    doc.setFillColor(14, 165, 233); // blue
    doc.rect(x, y, w, 2.5, 'F');

    // Site Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
    doc.text(`SITE ${site}`, x + 6, y + 10);

    // Subtitle
    const siteAudits = getPdfAuditsForSite(site);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(16, 185, 129); // emerald green
    doc.text(`${siteAudits.length} ${plural(siteAudits.length, 'AUDIT', 'AUDITS')} DE CONFORMITÉ - MOYENNE ${averageAuditScore(siteAudits)}`, x + 6, y + 15);

    // List out 5 items
    if (siteAudits.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
      doc.text("Aucun audit enregistré.", x + 8, y + 30);
    }
    siteAudits.forEach((au: any, aIdx) => {
      const itemY = y + 23 + aIdx * 21;
      
      // small circle
      doc.setFillColor(16, 185, 129);
      doc.circle(x + 8, itemY + 1.5, 1.2, 'F');

      // Auditor and Sector
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
      doc.text(`${au.secteur || au.zone || 'n/d'} • ${typeof au.score === 'number' ? au.score + '%' : 'n/d'}`, x + 13, itemY + 3);

      // Auditeur Name
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(5.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Inspecté par : ${au.auditeur || 'n/d'}`, x + 13, itemY + 7);

      // Point critique
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(6.5);
      doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
      const splitObj = doc.splitTextToSize(`"${au.objetVisite || au.ecartsConstates || ""}"`, w - 18);
      doc.text(splitObj, x + 13, itemY + 11.5);
    });
  });

  // Center consolidated message
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  const text1_8b = "Les autres audits de conformité de terrain sont dans le rapport consolidé des visites sécurité ";
  const text2_8b = "HYDRO ";
  const text3_8b = "MINES";
  const w1_8b = doc.getTextWidth(text1_8b);
  const w2_8b = doc.getTextWidth(text2_8b);
  const w3_8b = doc.getTextWidth(text3_8b);
  const startX_8b = (297 - (w1_8b + w2_8b + w3_8b)) / 2;

  doc.setTextColor(71, 85, 105);
  doc.text(text1_8b, startX_8b, 188);
  doc.setTextColor(14, 165, 233);
  doc.text(text2_8b, startX_8b + w1_8b, 188);
  doc.setTextColor(153, 27, 27);
  doc.text(text3_8b, startX_8b + w1_8b + w2_8b, 188);

  drawSlideFooter(doc, 4 + chunkedCount + 5);

  // ==========================================
  // SLIDE 8C : AUDITS DE CONFORMITÉ (DETAIL PARTIE II)
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, String(4 + chunkedCount + 6).padStart(2, "0"), "Audits de Conformité Terrains — Détails II");

  const conformSiteListPart2 = ["KOUDIA", "BOU-AZZER"];
  conformSiteListPart2.forEach((site, sIdx) => {
    const x = 32 + sIdx * 125;
    const y = 43;
    const w = 110;
    const h = 136;

    doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.5);
    doc.rect(x, y, w, h, 'FD');

    // Colored accent top line
    doc.setFillColor(153, 27, 27); // red
    doc.rect(x, y, w, 2.5, 'F');

    // Site Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
    doc.text(`SITE ${site}`, x + 8, y + 10);

    // Subtitle
    const siteAudits = getPdfAuditsForSite(site);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(16, 185, 129); // emerald green
    doc.text(`${siteAudits.length} ${plural(siteAudits.length, 'AUDIT', 'AUDITS')} DE CONFORMITÉ - MOYENNE ${averageAuditScore(siteAudits)}`, x + 8, y + 15);

    // List out 5 items
    if (siteAudits.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
      doc.text("Aucun audit enregistré.", x + 8, y + 30);
    }
    siteAudits.forEach((au: any, aIdx) => {
      const itemY = y + 23 + aIdx * 21;
      
      // small circle
      doc.setFillColor(16, 185, 129);
      doc.circle(x + 10, itemY + 1.5, 1.2, 'F');

      // Auditor and Sector
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
      doc.text(`${au.secteur || au.zone || 'n/d'} • ${typeof au.score === 'number' ? au.score + '%' : 'n/d'}`, x + 16, itemY + 3);

      // Auditeur Name
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6);
      doc.setTextColor(100, 116, 139);
      doc.text(`Inspecté par : ${au.auditeur || 'n/d'}`, x + 16, itemY + 7);

      // Point critique
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7);
      doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
      const splitObj = doc.splitTextToSize(`"${au.objetVisite || au.ecartsConstates || ""}"`, w - 24);
      doc.text(splitObj, x + 16, itemY + 11.5);
    });
  });

  // Center consolidated message
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  const text1_8c = "Les autres audits de conformité de terrain sont dans le rapport consolidé des visites sécurité ";
  const text2_8c = "HYDRO ";
  const text3_8c = "MINES";
  const w1_8c = doc.getTextWidth(text1_8c);
  const w2_8c = doc.getTextWidth(text2_8c);
  const w3_8c = doc.getTextWidth(text3_8c);
  const startX_8c = (297 - (w1_8c + w2_8c + w3_8c)) / 2;

  doc.setTextColor(71, 85, 105);
  doc.text(text1_8c, startX_8c, 188);
  doc.setTextColor(14, 165, 233);
  doc.text(text2_8c, startX_8c + w1_8c, 188);
  doc.setTextColor(153, 27, 27);
  doc.text(text3_8c, startX_8c + w1_8c + w2_8c, 188);

  drawSlideFooter(doc, 4 + chunkedCount + 6);

  // ==========================================
  // SLIDE 9 : CONCLUSION & ENGAGEMENT EXCELLENCE
  // ==========================================
  doc.addPage();
  doc.setFillColor(bgFill[0], bgFill[1], bgFill[2]);
  doc.rect(0, 0, 297, 210, 'F');

  drawSlideHeader(doc, String(4 + chunkedCount + 7).padStart(2, "0"), "Conclusion & Engagement Direction");

  // Left suggestions box
  doc.setFillColor(cardFill[0], cardFill[1], cardFill[2]);
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.5);
  doc.rect(20, 46, 170, 136, 'FD');

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(153, 27, 27); // Brand dark red
  doc.text("ENGAGEMENT PERMANENT ENVERS LA SÉCURITÉ MINIÈRE", 26, 56);

  doc.setDrawColor(153, 27, 27);
  doc.setLineWidth(0.5);
  doc.line(26, 59, 110, 59);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(textPrimary[0], textPrimary[1], textPrimary[2]);
  const introTxt = "Pour Excellence, la vie humaine et l'intégrité de nos collaborateurs prévalent inconditionnellement sur toute considération opérationnelle. Notre vision d'une mine 'Zéro Accident' s'incarne par une vigilance proactive et une amélioration permanente de nos cadres techniques d'intervention souterraine.";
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

  drawSlideFooter(doc, 4 + chunkedCount + 7);

  // ==========================================
  // SAVE PDF
  // ==========================================
  if (returnDocOnly) {
    return doc;
  }
  savePDFResiliently(doc, `Presentation_Mensuelle_HSE_${monthName.replace(/\s+/g, '_')}.pdf`);
  return doc;
};

export const generateAuditPDF = (data: Audit, returnDocOnly?: boolean): any => {
  const listChantiers = splitChantiers(data.chantier, true);
  
  const isLandscape = listChantiers.length >= 4;
  const doc = new ResolvedjsPDF({
    orientation: isLandscape ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4'
  });
  
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // 1. Calculate ratios for Executive Summary (N/A et non évalué exclus du score)
  const auditStats = computeAuditStats(data.sections, listChantiers);
  const totalPointsControlled = auditStats.evalues;
  const conformeCount = auditStats.conforme;
  const nonConformeCount = auditStats.ecarts;
  const naCount = auditStats.na;
  const globalComplianceRate = totalPointsControlled > 0 ? auditStats.score : 0;
  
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
  doc.text(`Secteur : ${data.secteur || '—'}`, 18, 66);
  doc.text(`Chantiers : ${data.chantier || '—'}`, 18, 70);
  doc.text(`Travaux : ${data.typeTravaux || '—'}`, 18, 74);
  let porteeLabel = 'Sécurité & Santé (SST)'; // portée par défaut des anciens rapports
  if (data.portee === 'QUALITE') porteeLabel = 'Qualité (ISO 9001)';
  else if (data.portee === 'ENVIRONNEMENT') porteeLabel = 'Environnement (ISO 14001)';
  else if (data.portee === 'MULTIPLE') porteeLabel = 'Intégré / Multi-domaines';
  doc.text(`Portée : ${porteeLabel}`, 18, 78);
  const midColW = pageWidth / 2 - 26; // largeur d'une colonne du cadre d'informations
  const uneLigne = (txt: string) => { const l = doc.splitTextToSize(txt, midColW - 3); return l.length > 1 ? `${l[0]}…` : l[0]; };
  const typeVisiteLabel = data.typeVisite === 'AUDIT_INTERNE' ? 'Audit interne (§9.2)' : data.typeVisite === 'INSPECTION' ? 'Inspection terrain (§9.1.1)' : 'Non précisé (ancien rapport)';
  doc.text(`Type : ${typeVisiteLabel}`, 18, 82);
  doc.text(uneLigne(`Responsable de la zone : ${data.responsableZone || '—'}`), 18, 86);
  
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
  doc.text(`Poste de Travail : ${data.poste || '—'}`, midX, 66);
  doc.text(`Objet : ${data.objetVisite || '—'}`, midX, 70);
  doc.text(`Personnes : ${data.personnesRencontrees || '—'}`, midX, 74);
  doc.text(uneLigne(`Critères et périmètre : ${data.objectifAudit || '—'}`), midX, 78);
  const resTravLabel = data.resultatsTravailleursDate
    ? `${new Date(data.resultatsTravailleursDate + 'T00:00:00').toLocaleDateString('fr-FR')}${data.resultatsTravailleursMoyen ? ` · ${data.resultatsTravailleursMoyen}` : ''}`
    : 'Pas encore présentés';
  doc.text(uneLigne(`Résultats aux travailleurs : ${resTravLabel}`), midX, 82);
  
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
  doc.text(`- Points évalués : ${totalPointsControlled}${naCount > 0 ? ` (${naCount} N/A exclus)` : ''}`, card1X + 4, cardY + 17);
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
  doc.text((riskText || "").toUpperCase(), card2X + 9, cardY + 15.5);
  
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
  doc.text((complianceText || "").toUpperCase(), card2X + 9, cardY + 28);
  
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(complianceDesc, card2X + 4, cardY + 31.5);
  
  // 4. Modernised Checkpoints Table
  const tableStartY = 144;
  
  const headCols = ['Point de Contrôle / Sécurité', ...listChantiers.map(ch => (ch || "").toUpperCase())];
  const tableRows: any[] = [];
  
  data.sections.forEach(section => {
    tableRows.push([
      { 
        content: (section.title || "").toUpperCase(), 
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
      const displayLabel = item.label;
      const rowData = [displayLabel];
      listChantiers.forEach(ch => {
        const cell = getCellStatus(item, ch);
        if (cell.statut === 'CONFORME') {
          const isObservation = cell.commentaire && cell.commentaire.toLowerCase().includes('surveiller');
          rowData.push(isObservation ? 'À surveiller' : 'Conforme');
        } else if (cell.statut === 'ECART') {
          rowData.push(cell.commentaire ? `Écart\n(${cell.commentaire})` : 'Écart');
        } else if (cell.statut === 'NA') {
          rowData.push('N/A');
        } else {
          rowData.push('Non évalué');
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
        
        if (text === 'Conforme') {
          cellData.cell.styles.fillColor = [240, 253, 250]; // Light emerald/teal
          cellData.cell.styles.textColor = [15, 118, 110]; // Dark emerald/teal 700
        } else if (text === 'À surveiller') {
          cellData.cell.styles.fillColor = [254, 243, 199]; // Light amber
          cellData.cell.styles.textColor = [146, 64, 14]; // Dark amber 800
        } else if (text === 'N/A' || text === 'Non évalué') {
          cellData.cell.styles.fillColor = [241, 245, 249]; // Slate 100
          cellData.cell.styles.textColor = [100, 116, 139]; // Slate 500
        } else if (text.startsWith('Écart')) {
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
    doc.text("II. POINTAGES DE SÉCURITÉ - CHALLENGE HOMME SÉCURITÉ (EXCELLENCE)", 14, nextY);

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
      const decSecteur = worker?.secteur || "—";

      return [
        pt.nomComplet || "—",
        pt.matricule || "—",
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
  const dateStr = (data.date || '').slice(0, 10).replace(/-/g, '');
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
  const cleanSecteur = (data.secteur || 'secteur').trim().replace(/[^a-zA-Z0-9]/g, '_');
  const cleanChantier = listChantiers.map(s => s.replace(/[^a-zA-Z0-9]/g, '')).filter(Boolean).join('_');
  const dateNameStr = (data.date || '').slice(0, 10);
  const pdfName = `VT_${data.site}_${cleanSecteur}_${cleanChantier}_${dateNameStr}.pdf`;
  
  if (returnDocOnly) {
    return doc;
  }
  savePDFResiliently(doc, pdfName);
  return doc;
};

export const generateAnomalyPDF = async (dataInput: Anomaly, returnDocOnly?: boolean): Promise<any> => {
  await ensureLogoLoaded();
  try {
    let safePhoto = "";
    if (dataInput.photo) {
      safePhoto = await sanitizePhotoForPDF(dataInput.photo);
    }
    const data = { ...dataInput, photo: safePhoto };
    
    const doc = new ResolvedjsPDF({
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
    doc.text(`${(data.criticite || "NORMAL").toUpperCase()}`, textX + textW, 74);
    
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
    doc.text('Généré de manière sécurisée par l\'application Excellence HSE - Zéro Accident 2026', 14, endY + 5);
    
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
        doc.addImage(data.photo, 'JPEG', 20, 66, pageWidth - 40, 115, undefined, 'FAST');
      } catch (e) {
        console.warn("Could not insert photography", e);
        doc.text("L'élément photographique n'a pas pu être converti dans le document PDF.", 20, 75);
      }
    }
    
    if (returnDocOnly) {
      return doc;
    }
    savePDFResiliently(doc, `Rapport_Anomalie_${data.ref}_${data.site}.pdf`);
    return doc;
  } catch (pdfError: any) {
    console.error("Critical error while generating anomaly PDF, retrying without photo...", pdfError);
    if (dataInput.photo) {
      const fallbackData = { ...dataInput, photo: "" };
      return await generateAnomalyPDF(fallbackData, returnDocOnly);
    }
    throw pdfError;
  }
};

export const generateDailyAnomalyPDF = async (site: Site, dateExact: string, anomaliesInput: Anomaly[], returnDocOnly?: boolean): Promise<any> => {
  await ensureLogoLoaded();
  try {
    const anomalies = await Promise.all(anomaliesInput.map(async (ano) => {
      let safePhoto = "";
      if (ano.photo) {
        safePhoto = await sanitizePhotoForPDF(ano.photo);
      }
      return { ...ano, photo: safePhoto };
    }));

    const doc = new ResolvedjsPDF({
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
          doc.addImage(ano.photo, 'JPEG', pageWidth - 55, currentY + 4, 38, 40, undefined, 'FAST');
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
      doc.text(`Excellence Sécurité - Document CAA généré le ${new Date().toLocaleDateString()}`, 14, doc.internal.pageSize.getHeight() - 8);
    }
    
    // EXACT file name format requested by user: Excellence-CAA-date exact.-SMI ou chantier de rapport.pdf
    const safeDateStr = dateExact.replace(/[\/\\?%*:|"<>]/g, '-');
    if (returnDocOnly) {
      return doc;
    }
    savePDFResiliently(doc, `Excellence-CAA-${safeDateStr}-${site}.pdf`);
    return doc;
  } catch (pdfError: any) {
    console.error("Critical error while generating daily CAA PDF, retrying without photos...", pdfError);
    const fallbackAnomalies = anomaliesInput.map(ano => ({ ...ano, photo: "" }));
    const docWithNoPhotos = new ResolvedjsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    // Build fallback report synchronously without photos
    addHeader(docWithNoPhotos, `RAPPORT DE CHASSE AUX ANOMALIES - ${site}`);
    docWithNoPhotos.setFillColor(248, 250, 252);
    docWithNoPhotos.setDrawColor(226, 232, 240);
    docWithNoPhotos.rect(14, 52, docWithNoPhotos.internal.pageSize.getWidth() - 28, 30, 'FD');
    docWithNoPhotos.setFont('helvetica', 'bold');
    docWithNoPhotos.setFontSize(10);
    docWithNoPhotos.setTextColor(14, 165, 233);
    docWithNoPhotos.text("BILAN DE LA CHASSE AUX ANOMALIES (FALLBACK)", 18, 59);
    docWithNoPhotos.setFont('helvetica', 'normal');
    docWithNoPhotos.setFontSize(8.5);
    docWithNoPhotos.setTextColor(71, 85, 105);
    docWithNoPhotos.text(`Chantier de rapport : ${site}`, 18, 65);
    docWithNoPhotos.text(`Date exact : ${dateExact}`, 18, 70);
    docWithNoPhotos.text(`Nombre d'anomalies recensées : ${fallbackAnomalies.length}`, 18, 75);
    
    const tableRows = fallbackAnomalies.map((ano, index) => {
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
    
    autoTable(docWithNoPhotos, {
      startY: 88,
      head: [['N°', 'Zone', 'Catégorie', 'Description Constatée', 'Urgence', 'Responsable', 'Action Corrective Immediate', 'Délai']],
      body: tableRows,
      theme: 'striped',
      headStyles: { fillColor: [14, 165, 233], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 7.5, textColor: [30, 41, 59] }
    });
    
    const safeDateStr = dateExact.replace(/[\/\\?%*:|"<>]/g, '-');
    if (returnDocOnly) {
      return docWithNoPhotos;
    }
    savePDFResiliently(docWithNoPhotos, `Excellence-CAA-${safeDateStr}-${site}.pdf`);
    return docWithNoPhotos;
  }
};

export const generateSensibilisationPDF = async (dataInput: Sensibilisation, returnDocOnly?: boolean): Promise<any> => {
  await ensureLogoLoaded();
  try {
    let safePhoto = "";
    if (dataInput.photo) {
      safePhoto = await sanitizePhotoForPDF(dataInput.photo);
    }
    const data = { ...dataInput, photo: safePhoto };
    const doc = new ResolvedjsPDF();
    const siteStr = typeof data.site === 'string' ? data.site : String(data.site || 'Site non spécifié');
    const themeStr = typeof data.theme === 'string' ? data.theme : String(data.theme || 'Thématique indisponible');
    
    const normeLabel = data.norme === 'QUALITE' ? 'CAUSERIE QUALITÉ'
      : data.norme === 'ENVIRONNEMENT' ? 'CAUSERIE ENVIRONNEMENT'
      : data.norme === 'MULTIPLE' ? 'CAUSERIE HSE MULTI-NORMES'
      : 'DIALOGUE DE SÉCURITÉ';
    addHeader(doc, `${normeLabel} - ${siteStr}`);
    
    // 1. Elegant Table of Metadata
    autoTable(doc, {
      startY: 58,
      head: [['MÉTRIQUES & DONNÉES DU DIALOGUE', 'VALEURS DE TERRAIN']],
      body: [
        ['Date de la séance', (data.date || 'Non renseignée').replace('T', ' ')], 
        ['Norme concernée', data.norme || 'SECURITE'],
        ['Thématique abordée', themeStr], 
        ...(data.animateur ? [['Animateur', data.animateur]] : []),
        ...(data.secteur ? [['Secteur / zone', data.secteur]] : []),
        ['Nombre de participants (Agents)', `${data.presents ?? 0} personnes`], 
        ['Durée du briefing de sécurité', `${data.duree ?? 0} minutes`],
        ['Statut opérationnel', data.statut || 'FAIT']
      ],
      headStyles: { 
        fillColor: [15, 23, 42], 
        fontSize: 9, 
        fontStyle: 'bold', 
        textColor: [255, 255, 255] 
      },
      bodyStyles: { 
        fontSize: 8.5, 
        textColor: [30, 41, 59] 
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 65, fillColor: [248, 250, 252] },
        1: { cellWidth: 117 }
      },
      theme: 'grid',
      styles: { cellPadding: 2.5, lineColor: [226, 232, 240] }
    });

    // 2. Headings for the 4 Steps
    const finalY = (doc as any).lastAutoTable?.finalY;
    const nextY = (typeof finalY === 'number' && !isNaN(finalY) ? finalY : 85) + 3;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(14, 165, 233); // Hydro sky blue
    const standardLabel = data.norme === 'QUALITE' ? 'STANDARD DE SENSIBILISATION QUALITÉ (4 ÉTAPES)'
      : data.norme === 'ENVIRONNEMENT' ? 'STANDARD DE SENSIBILISATION ENVIRONNEMENT (4 ÉTAPES)'
      : 'STANDARD DE SENSIBILISATION (4 ÉTAPES HSE)';
    doc.text(standardLabel, 14, nextY + 7);
    
    doc.setDrawColor(14, 165, 233);
    doc.setLineWidth(1);
    doc.line(14, nextY + 9, 85, nextY + 9);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(85, nextY + 9, 196, nextY + 9);

    let cardStartY = nextY + 14;

    // 3. Contenu : uniquement ce qui a été saisi (aucun texte narratif ni valeur par défaut inventés)
    const getDynamicDetails = () => {
      let esprit = "";
      let risques = "";
      let prevention = "";
      let urgence = "";

      if (data.details) {
        if (typeof data.details === 'string') {
          esprit = data.details;
        } else if (typeof data.details === 'object' && data.details !== null) {
          if (data.details.esprit) esprit = String(data.details.esprit);
          if (data.details.risques) risques = String(data.details.risques);
          if (data.details.prevention) prevention = String(data.details.prevention);
          if (data.details.urgence) urgence = String(data.details.urgence);
        }
      }

      // Anciennes séances qualité sans contenu : on reprend le contenu prédéfini du thème (jamais de texte inventé)
      if (data.norme === 'QUALITE') {
        const qPreset = THEME_PRESETS_QUALITE[themeStr] || null;
        if (!risques && qPreset) risques = `📋 ANALYSE DU PROBLÈME / NON-CONFORMITÉ :\n- ${qPreset.risques.join('\n- ')}`;
        if (!prevention && qPreset) prevention = `🎯 ACTIONS CORRECTIVES & BONNES PRATIQUES :\n- ${qPreset.prevention.join('\n- ')}`;
        if (!urgence && qPreset) urgence = `📈 SUIVI & VÉRIFICATION D'EFFICACITÉ :\n${qPreset.urgence}`;
      }

      return { esprit, risques, prevention, urgence };
    };

    const details = getDynamicDetails();

    // 4. Custom Bento Card Rendering Helper for the 4 Steps
    const drawCard = (
      title: string,
      textInput: string,
      borderColor: number[],
      bgColor: number[]
    ) => {
      // Les pictogrammes (emoji) ne sont pas rendus par la police du PDF : on les retire du texte imprimé
      const text = (textInput || '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').replace(/^[ \t]+/gm, '').trim();
      if (!text) return; // rien de saisi pour cette étape : on n'imprime pas de carte vide
      const isArabic = hasArabicCharacters(text);
      const maxWidth = 170; // width (182) - safety padding
      
      let textHeight = 10;
      let textLines: string[] = [];
      let arabicImg: { dataUrl: string; widthMm: number; heightMm: number } | null = null;

      if (isArabic) {
        arabicImg = renderArabicTextToCanvasImage(text, maxWidth, 8.5, '#1e293b');
        textHeight = arabicImg.heightMm;
      } else {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        textLines = doc.splitTextToSize(text, maxWidth);
        textHeight = textLines.length * 4.2;
      }

      const padding = 5;
      const headerHeight = 7.5;
      const cardHeight = headerHeight + textHeight + padding;

      // Safe page split boundary check (~272 to stay clear of footers)
      if (cardStartY + cardHeight > 272) {
        doc.addPage();
        addHeader(doc, `${normeLabel} - ${siteStr}`, false);
        cardStartY = 33; // Margin after mini-header on consecutive page
      }

      // Draw background container
      doc.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
      doc.roundedRect(14, cardStartY, 182, cardHeight, 2, 2, 'F');

      // Draw thick left color bar
      doc.setFillColor(borderColor[0], borderColor[1], borderColor[2]);
      doc.rect(14, cardStartY, 3.5, cardHeight, 'F');

      // Card header title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(borderColor[0], borderColor[1], borderColor[2]);
      doc.text(title.toUpperCase(), 21, cardStartY + 5.5);

      // Subtle light horizontal border inside card
      doc.setDrawColor(Math.min(bgColor[0] + 12, 245), Math.min(bgColor[1] + 12, 245), Math.min(bgColor[2] + 12, 245));
      doc.setLineWidth(0.3);
      doc.line(21, cardStartY + 7.5, 190, cardStartY + 7.5);

      // Print wrapped texts line by line or render Arabic RTL Canvas Image
      if (isArabic && arabicImg && arabicImg.dataUrl) {
        try {
          doc.addImage(arabicImg.dataUrl, 'PNG', 21, cardStartY + 9, maxWidth, textHeight, undefined, 'FAST');
        } catch (e) {
          console.warn("Failed to insert Arabic text canvas in PDF, falling back to text", e);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(30, 41, 59);
          doc.text(text, 21, cardStartY + 12);
        }
      } else {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(30, 41, 59);
        let textY = cardStartY + 11.5;
        textLines.forEach((line) => {
          doc.text(line, 21, textY);
          textY += 4.2;
        });
      }

      cardStartY += cardHeight + 4.5; // Update next starting point
    };

    // Render Steps
    const cardTitle1 = data.norme === 'QUALITE' ? "1. Sensibilisation & Objectifs Qualité"
      : data.norme === 'ENVIRONNEMENT' ? "1. Sensibilisation Environnementale"
      : "1. Esprit de sécurité";

    const cardTitle2 = data.norme === 'QUALITE' ? "2. Analyse du Problème / Non-Conformité"
      : data.norme === 'ENVIRONNEMENT' ? "2. Analyse des Impacts Environnementaux"
      : "2. Analyse des Risques du Sujet";

    const cardTitle3 = data.norme === 'QUALITE' ? "3. Actions Correctives & Bonnes Pratiques"
      : data.norme === 'ENVIRONNEMENT' ? "3. Mesures de Prévention & Gestion des Déchets"
      : "3. Actions de Prévention & Consignes";

    const cardTitle4 = data.norme === 'QUALITE' ? "4. Suivi & Vérification d'Efficacité"
      : data.norme === 'ENVIRONNEMENT' ? "4. Conduite d'Urgence Environnementale"
      : "4. Conduite à Tenir en Cas d'Urgence";

    drawCard(cardTitle1, details.esprit, [71, 85, 105], [248, 250, 252]);
    drawCard(cardTitle2, details.risques, [185, 28, 28], [254, 242, 242]);
    drawCard(cardTitle3, details.prevention, [4, 120, 87], [236, 253, 245]);
    drawCard(cardTitle4, details.urgence, [180, 83, 9], [255, 251, 235]);
    drawCard("5. Avis et remarques des travailleurs (consultation)", data.commentairesSalaries || '', [67, 56, 202], [238, 242, 255]);
    drawCard("6. Actions retenues suite aux remarques", data.actionsRetenues || '', [15, 118, 110], [240, 253, 250]);

    // 5. Signatures and bottom line section
    if (cardStartY + 35 > 275) {
      doc.addPage();
      addHeader(doc, `${normeLabel} - ${siteStr}`, false);
      cardStartY = 33;
    }

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(14, cardStartY + 2, 196, cardStartY + 2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    const footerDocLabel = data.norme === 'QUALITE' ? 'Excellence Qualité - Document de Sensibilisation SMQ'
      : data.norme === 'ENVIRONNEMENT' ? 'Excellence Environnement - Document de Sensibilisation SME'
      : 'Excellence Sécurité - Document de Dialogue HSE Terrain';
    doc.text(`${footerDocLabel} généré le ${new Date().toLocaleDateString('fr-FR')}`, 14, cardStartY + 7);

    // Signature boxes
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text("L'Animateur du Dialogue", 20, cardStartY + 14);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text("(Signature de poste)", 20, cardStartY + 18);
    
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.line(20, cardStartY + 30, 80, cardStartY + 30);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    const signatoryLabel = data.norme === 'QUALITE' ? 'Responsable Qualité / SMQ'
      : data.norme === 'ENVIRONNEMENT' ? 'Responsable Environnement / SME'
      : 'Directeur ou Chef HSE';
    doc.text(signatoryLabel, 130, cardStartY + 14);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text("(Visa pour validation)", 130, cardStartY + 18);
    
    doc.line(130, cardStartY + 30, 190, cardStartY + 30);

    // 6. Visual Evidence attachment
    if (isValidImageForPDF(data.photo)) {
      try {
        doc.addPage();
        addHeader(doc, `${normeLabel} - ${siteStr}`, false);
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(30, 41, 59);
        doc.text('PREUVE VISUELLE DE SENSIBILISATION SUR LE TERRAIN', 14, 38);
        
        doc.setDrawColor(14, 165, 233);
        doc.setLineWidth(1);
        doc.line(14, 40, 85, 40);
        
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.5);
        doc.line(85, 40, 196, 40);
        
        let format = 'JPEG';
        if (data.photo.startsWith('data:image/png') || data.photo.includes('image/png')) {
          format = 'PNG';
        } else if (data.photo.startsWith('data:image/webp')) {
          format = 'WEBP';
        }
        
        // Image box styling
        doc.setDrawColor(203, 213, 225);
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(13, 44, 184, 126, 2, 2, 'FD');
        
        doc.addImage(data.photo, format, 15, 46, 180, 122, undefined, 'FAST');
        
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(`Preuve photographique attestant de la tenue effective du dialogue. Site : ${siteStr}`, 14, 178);
      } catch (imgError) {
        console.warn("Failed to add image to PDF", imgError);
      }
    }
    
    const safeTheme = themeStr.replace(/[\/\\?%*:|"<>]/g, '_');
    if (returnDocOnly) {
      return doc;
    }
    const filePrefix = data.norme === 'QUALITE' ? 'CQ'
      : data.norme === 'ENVIRONNEMENT' ? 'CE'
      : data.norme === 'MULTIPLE' ? 'CHSE'
      : 'TBT';
    savePDFResiliently(doc, `${filePrefix}_${safeTheme}_${siteStr}.pdf`);
    return doc;
  } catch (pdfError: any) {
    console.error("Critical error while generating sensibilisation PDF", pdfError);
  }
};

export const generateEvenementPDF = async (dataInput: Evenement, returnDocOnly?: boolean): Promise<any> => {
  await ensureLogoLoaded();
  try {
    let safePhoto = "";
    if (dataInput.photo) {
      safePhoto = await sanitizePhotoForPDF(dataInput.photo);
    }
    const data = { ...dataInput, photo: safePhoto };
    const doc = new ResolvedjsPDF();
    const analyseFaite = !!(data.causeRacine || '').trim();
    addHeader(doc, `${analyseFaite ? "RAPPORT D'ÉTUDE" : 'PRÉ-RAPPORT DE DÉCLARATION'} - ${data.type}`);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(153, 27, 27); // Accent Red
    doc.text(`GRAVITÉ : ${data.gravite}/5`, 196, 47, { align: 'right' });
    autoTable(doc, {
      startY: 70,
      head: [['Champ', 'Détails']],
      body: [
        ['Site', data.site], ['Nature', data.type], ['Date/Heure', `${data.date} ${data.heure}`],
        ['Agent', data.aucunePersonne ? 'Aucune personne concernée' : `${data.prenom} ${data.nom}`], ['Lieu', data.localisation],
        ['Accident avec Arrêt ?', data.estLTA ? `OUI (${data.joursPerdus || 0} Jours Perdus)` : 'NON'],
        ['Type de Lésion', data.typeLesion || 'Non spécifié'],
        ['Partie du Corps Touchée', data.partieCorps || 'Non spécifié'],
        ['Ishikawa - Matière', data.ishikawaMatiere || 'N/A'],
        ['Ishikawa - Matériel', data.ishikawaMateriel || 'N/A'],
        ['Ishikawa - Milieu', data.ishikawaMilieu || 'N/A'],
        ['Ishikawa - Méthode', data.ishikawaMethode || 'N/A'],
        ['Faits', data.causeDirecte],
        ['Mesures immédiates', data.mesuresImmediates || 'N/A'],
        ['RCA', data.causeRacine || 'N/A'],
        ['Donneur d\'ordre informé le', data.donneurOrdreInformeLe || 'N/A'],
        ['Étude du donneur d\'ordre', data.etudeDonneurOrdre
          ? ({ NON_DEMANDEE: 'Non demandée', EN_ATTENTE: 'En attente', RECUE: `Reçue le ${data.etudeDonneurOrdre.dateReception || ''}${data.etudeDonneurOrdre.reference ? ' (réf. ' + data.etudeDonneurOrdre.reference + ')' : ''}` } as any)[data.etudeDonneurOrdre.statut] || 'N/A'
          : 'N/A'],
        ...[data.planAction, ...(data.planActionsSupplementaires || [])]
          .filter(Boolean)
          .map((a: any, i: number) => [`Action ${i + 1}`, `${a.description} — ${a.responsable} — avant le ${a.delai} — ${a.statut === 'TERMINE' || a.statut === 'FAIT' ? 'Terminée' : a.statut === 'EN COURS' ? 'En cours' : 'À faire'}`]),
      ],
      headStyles: { fillColor: [17, 24, 39] }
    });
    if (isValidImageForPDF(data.photo)) {
      try {
        doc.addPage();
        doc.addImage(data.photo, 'JPEG', 14, 30, 180, 135, undefined, 'FAST');
      } catch (e) {
        console.warn("Failed to add evenement photo to PDF", e);
      }
    }
    if (returnDocOnly) {
      return doc;
    }
    savePDFResiliently(doc, `${analyseFaite ? 'Etude' : 'PreRapport'}_${data.type}_${(data.id || 'err').slice(0,5)}.pdf`);
    return doc;
  } catch (pdfError: any) {
    console.error("Critical error while generating event PDF, retrying without photo...", pdfError);
    if (dataInput.photo) {
      const fallbackData = { ...dataInput, photo: "" };
      return await generateEvenementPDF(fallbackData, returnDocOnly);
    }
    throw pdfError;
  }
};

// Notification de rappel à l'ordre / avertissement : fiche A4 individuelle avec cadres de signature.
// Aucune base légale n'est inscrite tant qu'elle n'a pas été validée par la direction.
export const generateAvertissementPDF = async (av: Avertissement, antecedents: Avertissement[], returnDocOnly?: boolean): Promise<any> => {
  await ensureLogoLoaded();
  const doc = new ResolvedjsPDF();
  const title = "NOTIFICATION DE RAPPEL À L'ORDRE";
  const fr = (d?: string | null): string => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || '');
    return m ? `${m[3]}/${m[2]}/${m[1]}` : (d || '');
  };
  const frDateTime = (iso?: string): string => {
    if (!iso) return '';
    const d = new Date(iso);
    return isNaN(d.getTime()) ? iso : d.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
  };
  const statut = av.statut || 'EMIS';
  const reference = av.ref || av.id;

  addHeader(doc, title);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(statut === 'ANNULE' ? 153 : 30, statut === 'ANNULE' ? 27 : 41, statut === 'ANNULE' ? 27 : 59);
  doc.text(`Réf. ${reference}  —  ${STATUT_LABELS[statut].toUpperCase()}`, 196, 47, { align: 'right' });

  let y = 56;
  const section = (head: string, rows: string[][]) => {
    autoTable(doc, {
      startY: y,
      head: [[{ content: head, colSpan: 2 }]],
      body: rows,
      theme: 'grid',
      headStyles: { fillColor: [17, 24, 39], textColor: [255, 255, 255], fontSize: 8, cellPadding: 1.6 },
      styles: { fontSize: 8, cellPadding: 1.5, textColor: [30, 41, 59] },
      columnStyles: { 0: { cellWidth: 46, fontStyle: 'bold', fillColor: [248, 250, 252] } },
      margin: { top: 34, bottom: 20, left: 14, right: 14 },
      didDrawPage: (d: any) => { if (d.pageNumber > 1) addHeader(doc, title, false); },
    });
    y = (doc as any).lastAutoTable.finalY + 4;
  };

  section('IDENTIFICATION DU SALARIÉ', [
    ['Nom et prénom', av.nom || ''],
    ['Matricule', av.matricule || 'Non renseigné'],
    ['Poste', av.poste || 'Non renseigné'],
    ['Site', av.site],
  ]);

  section('FAITS REPROCHÉS', [
    ['Date des faits', fr(av.date)],
    ['Lieu / secteur', av.lieu || 'Non précisé'],
    ['Nature du manquement', av.manquement],
    ['Description des faits', av.description || 'Non détaillée'],
  ]);

  const sanctionRows: string[][] = [['Mesure prononcée', av.sanction]];
  if (av.niveau === 'MISE_A_PIED') {
    sanctionRows.push(['Durée et début', `${av.joursMiseAPied || ''} jour(s), à compter du ${fr(av.dateDebutMiseAPied)}`]);
  }
  section('MESURE PRONONCÉE', sanctionRows);

  section(`ANTÉCÉDENTS (${FENETRE_RECIDIVE_MOIS} DERNIERS MOIS)`,
    antecedents.length === 0
      ? [['Rappels précédents', 'Aucun : premier rappel sur la période']]
      : antecedents.map((a, i) => [`${i + 1}. ${fr(a.date)}`, `${a.manquement} — ${a.sanction}${a.ref ? ` (${a.ref})` : ''}`])
  );

  if (av.planAction && av.planAction.description) {
    section('MESURE DE REMÉDIATION', [
      ['Action', av.planAction.description],
      ['Responsable', av.planAction.responsable || ''],
      ['Délai', fr(av.planAction.delai)],
    ]);
  }

  const emission: string[][] = [
    ['Émis par', `${av.emisPar || 'Non renseigné'}${av.emisParRole ? ` (${av.emisParRole})` : ''}`],
    ['Émis le', av.createdAt ? frDateTime(av.createdAt) : fr(av.date)],
    ['Notification', av.notification ? `${MODE_LABELS[av.notification.mode]} le ${fr(av.notification.date)}` : 'Non encore notifiée'],
  ];
  if (av.signature) {
    emission.push([
      'Signature',
      av.signature.resultat === 'SIGNE'
        ? `Signé par le salarié le ${fr(av.signature.date)}`
        : `Refus de signer constaté le ${fr(av.signature.date)} — témoin : ${av.signature.temoin || ''}`,
    ]);
    if (av.signature.observations) emission.push(['Observations du salarié', av.signature.observations]);
  }
  if (statut === 'ANNULE' && av.annulation) {
    emission.push(['Annulation', `Annulé le ${fr(av.annulation.date)} par ${av.annulation.par} — motif : ${av.annulation.motif}`]);
  }
  section('ÉMISSION ET NOTIFICATION', emission);

  // Accusé de réception et signatures
  if (y > 226) {
    doc.addPage();
    addHeader(doc, title, false);
    y = 36;
  }
  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text('ACCUSÉ DE RÉCEPTION ET SIGNATURES', 14, y);
  y += 3;
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.3);
  doc.rect(14, y, 88, 30);
  doc.rect(108, y, 88, 30);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text("L'émetteur / Chef de site", 17, y + 5);
  doc.text('Nom : ....................................', 17, y + 11);
  doc.text('Date : ........ / ........ / ............', 17, y + 16);
  doc.text('Signature :', 17, y + 22);
  doc.text('Le salarié (« Lu et pris connaissance »)', 111, y + 5);
  doc.text('Nom : ....................................', 111, y + 11);
  doc.text('Date : ........ / ........ / ............', 111, y + 16);
  doc.text('Signature :', 111, y + 22);
  y += 36;
  doc.text('[   ] Le salarié refuse de signer.  Témoin (nom et signature) : ........................................................', 14, y);
  y += 6;
  doc.text('Observations du salarié :', 14, y);
  for (let i = 1; i <= 2; i++) {
    doc.line(14, y + i * 6, 196, y + i * 6);
  }

  const pageCount = (doc as any).getNumberOfPages();
  const generated = new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(`${reference} — document généré le ${generated} — page ${i}/${pageCount}`, 105, 290, { align: 'center' });
  }

  if (returnDocOnly) return doc;
  savePDFResiliently(doc, `Rappel_ordre_${String(reference).replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`);
  return doc;
};

export const generateSafetyHighlightsPDF = (
  site: Site | 'TOUS',
  periode: string,
  stats: StatsHeures[],
  events: Evenement[],
  averts: Avertissement[],
  sensib: Sensibilisation[],
  returnDocOnly?: boolean
): any => {
  const doc = new ResolvedjsPDF();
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

  if (returnDocOnly) {
    return doc;
  }
  savePDFResiliently(doc, `Safety_Highlights_${site}_${periode}.pdf`);
  return doc;
};

export const generateLegalAuditPDF = (laws: LegalReference[], complianceStates: Record<string, boolean>, score: number, returnDocOnly?: boolean, site?: string): any => {
  const doc = new ResolvedjsPDF();
  addHeader(doc, `RAPPORT D'AUDIT DE CONFORMITÉ RÉGLEMENTAIRE - HYDRO&MINES${site ? ' - ' + site : ''}`);
  
  // Compliance summary table
  const total = laws.length;
  const compliantCount = laws.filter(l => complianceStates[l.id]).length;
  const nonCompliantCount = total - compliantCount;
  const roundedScore = Math.round(score);
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);
  
  autoTable(doc, {
    startY: 65,
    head: [['INDICATEUR DE CONFORMITÉ', 'VALEUR']],
    body: [
      ['Date de l\'évaluation', new Date().toLocaleDateString('fr-FR')],
      ['Textes retenus (hors non applicables)', `${total} textes`],
      ['Textes validés conformes', `${compliantCount} (${pct(compliantCount)}%)`],
      ['Non conformes ou non évalués', `${nonCompliantCount} (${pct(nonCompliantCount)}%)`],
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
      `${list.length > 0 ? Math.round((comp / list.length) * 100) : 0}% de conformité`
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
    const status = complianceStates[l.id] ? 'CONFORME (OK)' : 'NON CONFORME OU NON ÉVALUÉ';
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

  if (returnDocOnly) {
    return doc;
  }
  { const n = new Date(); const ld = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; savePDFResiliently(doc, `Audit_Conformite_Legale_Excellence_${site ? site + '_' : ''}${ld}.pdf`); }
  return doc;
};

export interface GenerateIsoAuditPdfOptions {
  site: Site | 'TOUS';
  selectedMois: string;
  scoresGroupe: {
    iso45001: IsoScoreResult;
    iso14001: IsoScoreResult;
    iso9001: IsoScoreResult;
  };
  scoresHistory?: {
    moisAnnee: string;
    iso45001: number;
    iso14001: number;
    iso9001: number;
    statutGlobal: IsoScoreStatus;
  }[];
  /** Constats de la salle d'audit (annexe T). Passés seulement depuis la salle : sans eux, pas d'annexe T. */
  constats?: ConstatAudit[];
}

const LIB_TYPE_CONSTAT: Record<string, string> = { NC_MAJEURE: 'NC majeure', NC_MINEURE: 'NC mineure', OBSERVATION: 'Observation', PISTE: "Piste d'amélioration" };
const LIB_CONTEXTE_AUDIT: Record<string, string> = {
  AUDIT_BLANC: 'Audit blanc', ETAPE_1: 'Certification initiale — étape 1', ETAPE_2: 'Certification initiale — étape 2',
  SURVEILLANCE: 'Audit de surveillance', RENOUVELLEMENT: 'Audit de renouvellement',
};
const LIB_NORME: Record<string, string> = { ISO_45001: 'ISO 45001:2018', ISO_14001: 'ISO 14001:2026', ISO_9001: 'ISO 9001:2026' };
const RANG_CONSTAT: Record<string, number> = { NC_MAJEURE: 0, NC_MINEURE: 1, OBSERVATION: 2, PISTE: 3 };
const numeroClauseDe = (clauseId: string) => ISO_CLAUSES_MAP.find(c => c.id === clauseId)?.clause.match(/^\d+(?:\.\d+)*/)?.[0] || clauseId;
/** Suite donnée à un constat : état de l'action corrective liée, lue dans les plans d'actions. */
const suiteConstat = (c: ConstatAudit, constats: ConstatAudit[]): string => {
  if (constats.some(x => x.remplaceId === c.id)) return 'Remplacé par un constat plus récent';
  if (c.type !== 'NC_MAJEURE' && c.type !== 'NC_MINEURE') return "Pas d'action requise";
  if (!c.planActionId) return 'Action corrective à créer';
  const pa: any = db.getPlanActions().find((a: any) => a.id === c.planActionId);
  if (!pa) return 'Action corrective créée (fiche absente de cet appareil)';
  const st = pa.statut === 'TERMINE' ? 'terminée' : pa.statut === 'EN COURS' ? 'en cours' : 'à faire';
  return `Action ${st} · ${pa.responsable || '—'} · délai ${pa.delai || '—'}`;
};

export const generateIsoAuditPdf = async (options: GenerateIsoAuditPdfOptions) => {
  await ensureLogoLoaded();
  const { site, selectedMois, scoresGroupe, scoresHistory } = options;
  const doc = new ResolvedjsPDF('portrait', 'mm', 'a4');

  const iso45001 = scoresGroupe.iso45001;
  const iso14001 = scoresGroupe.iso14001;
  const iso9001 = scoresGroupe.iso9001;

  const consolidatedScore = Math.round(iso45001.pourcentage * 0.5 + iso14001.pourcentage * 0.3 + iso9001.pourcentage * 0.2);
  const isAuditReady = consolidatedScore >= 90;
  const dateStr = new Date().toLocaleDateString('fr-FR');
  const siteLabel = site === 'TOUS' ? 'Groupe Consolidé' : `Site Minier ${site}`;
  const isAllSites = site === 'TOUS';

  // -------------------------------------------------------------
  // PAGE 1 — PAGE DE GARDE (Cover Page)
  // -------------------------------------------------------------
  // Header banner & gold line
  doc.setFillColor(26, 26, 46); // #1A1A2E
  doc.rect(0, 0, 210, 52, 'F');

  // Gold accent bar
  doc.setFillColor(212, 175, 55); // #D4AF37
  doc.rect(0, 48, 210, 4, 'F');

  // Logo Base64 or elegant fallback
  const logoBase64 = getSidebarLogoBase64();
  if (logoBase64 && logoBase64.startsWith('data:image/')) {
    try {
      doc.addImage(logoBase64, 'PNG', 14, 10, 30, 20);
    } catch (e) {
      console.warn("Could not render logo image in cover page", e);
    }
  }

  // Brand title in header banner
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(212, 175, 55);
  doc.text('HYDROMINES HSE', 48, 24);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('SYSTÈME DE MANAGEMENT INTÉGRÉ (SMI) · DOSSIER D\'AUDIT ISO', 48, 32);

  // Main Cover Title
  doc.setFontSize(23);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("DOSSIER D'AUDIT DE CERTIFICATION ISO", 14, 76);

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text(`HydroMines HSE · ${siteLabel}`, 14, 86);

  // Decorative Golden Line
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(1.2);
  doc.line(14, 93, 196, 93);

  // Metadata Card Box
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(14, 102, 182, 116, 4, 4, 'FD');
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.roundedRect(14, 102, 182, 116, 4, 4, 'D');

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("INFORMATIONS DU DOSSIER D'AUDIT", 22, 116);

  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.4);
  doc.line(22, 120, 186, 120);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);

  doc.text("Période couverte :", 22, 130);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text(`${selectedMois}`, 85, 130);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text("Date de génération :", 22, 140);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text(`${dateStr}`, 85, 140);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text("Périmètre de l'évaluation :", 22, 150);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text(`${siteLabel}`, 85, 150);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text("Référentiels normatifs :", 22, 160);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ISO 45001:2018 | ISO 14001:2026 | ISO 9001:2026", 85, 160);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text("Score de conformité global SMI :", 22, 175);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(212, 175, 55);
  doc.text(`${consolidatedScore} / 100`, 85, 176);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text("Statut de préparation audit :", 22, 192);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  if (isAuditReady) {
    doc.setTextColor(16, 185, 129);
    doc.text("PREUVES COMPLÈTES ✓", 85, 192);
  } else {
    doc.setTextColor(245, 158, 11);
    doc.text("EN COURS DE CONSOLIDATION", 85, 192);
  }

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text("Objectif d'Entreprise :", 22, 206);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("Culture Zéro Accident · HydroMines SMI", 85, 206);

  // Bottom Notice
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text("Ce document constitue le dossier officiel de preuves d'auditabilité consolidé selon les exigences normatives ISO.", 14, 258);
  doc.text("Il consolide l'ensemble des enregistrements terrain, audits, revues et registres conformément aux exigences ISO 45001/14001/9001.", 14, 264);

  // -------------------------------------------------------------
  // PAGE 2 — SOMMAIRE DU DOSSIER & INDEX DES PREUVES D'AUDIT
  // -------------------------------------------------------------
  doc.addPage();

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("SOMMAIRE DU DOSSIER & INDEX DES PREUVES D'AUDIT", 14, 20);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Organisation documentaire pour la mission de certification SMI (ISO 45001 / ISO 14001 / ISO 9001)`, 14, 25);

  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.8);
  doc.line(14, 28, 196, 28);

  autoTable(doc, {
    startY: 32,
    head: [['SECTION / ANNEXE', 'INTITULÉ DE LA PREUVE D\'AUDITABILITÉ', 'CLAUSE NORMATIVE', 'NATURE DE L\'ENREGISTREMENT']],
    body: [
      ['Partie I', 'Sommaire Exécutif & Synthèse de Conformité Tripartite', 'ISO 45001 / 14001 / 9001', 'Tableau de bord de Direction'],
      ['Partie II-A', 'Évaluation par Clause — Santé & Sécurité au Travail', 'ISO 45001:2018 (§4 à §10)', 'Exigences, Preuves & CAPA'],
      ['Partie II-B', 'Évaluation par Clause — Management Environnemental', 'ISO 14001:2026 (§4 à §10)', 'Exigences, Preuves & CAPA'],
      ['Partie II-C', 'Évaluation par Clause — Management de la Qualité', 'ISO 9001:2026 (§4 à §10)', 'Exigences, Preuves & CAPA'],
      ['Annexe A', 'Registre des Sensibilisations & Causeries Minières (TBT)', 'ISO 45001 Clause 7.3', 'Émargements & Thèmes (Arabe/Fr)'],
      ['Annexe B', 'Registre des Audits Internes & Inspections Terrain', 'ISO 45001 Clause 9.2', 'Fiches d\'audit & Écarts sites'],
      ['Annexe C', 'Registre des Anomalies, Non-Conformités & Traitement CAPA', 'ISO 45001 Clause 10.2', 'Plans d\'actions correctifs/préventifs'],
      ['Annexe D', 'Maîtrise des Informations Documentées & Procédures GED', 'ISO 45001/14001/9001 §7.5', 'Répertoire officiel des versions'],
      ['Annexe E', 'Historique & Évolution Mensuelle des Taux de Conformité', 'ISO 45001 Clause 9.1', 'Traçabilité temporelle consolidée'],
      ['Annexe F', 'Revue de Direction & Décisions Stratégiques Validées', 'ISO 45001/14001/9001 §9.3', 'Procès-verbal de Direction Générale'],
      ['Annexe G', 'Registre d\'Évaluation des Risques Miniers (DUER)', 'ISO 45001 Clause 6.1', 'Matrice dangers, criticité & barrières'],
      ['Annexe H', 'Consultation du Personnel & Dialogues de Sécurité', 'ISO 45001 Clause 5.4', 'Participation & Avis des mineurs'],
      ['Annexe I', 'Accidentologie, Heures Travaillées, TF1 & TG (Zéro Accident)', 'ISO 45001 Clause 9.1', 'Indicateurs d\'exposition normalisés'],
      ['Annexe J', 'Surveillance & Mesures Environnementales (Eau, Gasoil, Poussières)', 'ISO 14001 Clauses 9.1 & 8.1', 'Relevés d\'impact & Rejets miniers'],
      ['Annexe K', 'Permis de Travail Miniers & Activités Critiques (Tir, Confiné, Feu)', 'ISO 45001 Clause 8.1', 'Permis de travail délivrés (PTW)'],
      ['Annexe L', 'Métrologie & Étalonnage des Équipements Critiques (4-Gaz, Anémomètres)', 'ISO 45001 §9.1.1', 'Chaîne métrologique & Échéances'],
      ['Annexe M', 'Évaluation & Suivi HSE des Sous-Traitants & Fournisseurs', 'ISO 45001 §8.1.4 / ISO 9001 §8.4', 'Fiches d\'homologation & Suivi'],
      ['Annexe N', 'Satisfaction des Donneurs d\'Ordre & Conformité Marchande', 'ISO 9001 Clause 9.1.2', 'Retours du client & suite donnée'],
      ['Annexe O', 'Préparation aux Urgences, PUI & Sauvetage Minier (Simulations fond)', 'ISO 45001 / ISO 14001 §8.2', 'Exercices d\'évacuation & PUI'],
      ['Annexe P', 'Enlèvements de Déchets Dangereux & Bordereaux', 'ISO 14001:2026 §8.1', 'Registre des enlèvements & preuves'],
      ['Annexe Q', 'Attachements Mensuels du Client & Réserves', 'ISO 9001:2026 §8.6 / §9.1.1', 'Attachements signés & réserves'],
      ['Annexe R', 'Biens Fournis par le Client (Inventaire & Vérification)', 'ISO 9001:2026 §8.5.3', 'Inventaire, état & notifications'],
      ['Annexe S', 'Contrats & Avenants du Donneur d\'Ordre (Revue avant engagement)', 'ISO 9001:2026 §8.2.3 / §8.2.4', 'Revues de contrats & avenants'],
      ...(options.constats ? [['Annexe T', 'Constats d\'Audit (Salle d\'audit) & Suite Donnée', 'ISO 45001 / 14001 / 9001 §9.2 · §10.2', 'Constats notés pendant les audits']] : []),
      ['Clôture', 'Engagement de la Direction Générale & Visas d\'Auditabilité', 'Gouvernance SMI', 'Procès-verbal tripartite et signatures']
    ],
    theme: 'grid',
    headStyles: { fillColor: [26, 26, 46], textColor: [212, 175, 55], fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2 },
    columnStyles: {
      0: { cellWidth: 26, fontStyle: 'bold', textColor: [26, 26, 46] },
      1: { cellWidth: 78 },
      2: { cellWidth: 44 },
      3: { cellWidth: 42 }
    }
  });

  // -------------------------------------------------------------
  // PAGE 3 — SOMMAIRE EXÉCUTIF
  // -------------------------------------------------------------
  doc.addPage();

  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("SOMMAIRE EXÉCUTIF — SYNTHÈSE DE CONFORMITÉ", 14, 20);

  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.8);
  doc.line(14, 24, 196, 24);

  // Summary Table
  autoTable(doc, {
    startY: 30,
    head: [['RÉFÉRENTIEL ISO', 'DOMAINE D\'EXIGENCE', 'SCORE OBTENU', 'STATUT AUDIT']],
    body: [
      ['ISO 45001:2018', 'Santé & Sécurité au Travail (SST)', `${iso45001.pourcentage}% (${iso45001.scoreTotal}/${iso45001.pointsMax} pts)`, getIsoScoreLabel(getIsoScoreStatus(iso45001.pourcentage))],
      ['ISO 14001:2026', 'Management Environnemental (ENV)', `${iso14001.pourcentage}% (${iso14001.scoreTotal}/${iso14001.pointsMax} pts)`, getIsoScoreLabel(getIsoScoreStatus(iso14001.pourcentage))],
      ['ISO 9001:2026', 'Management de la Qualité (SMQ)', `${iso9001.pourcentage}% (${iso9001.scoreTotal}/${iso9001.pointsMax} pts)`, getIsoScoreLabel(getIsoScoreStatus(iso9001.pourcentage))],
      ['SCORE GLOBAL CONSOLIDÉ', 'Système de Management Intégré (SMI)', `${consolidatedScore}%`, isAuditReady ? 'PREUVES COMPLÈTES ✓' : 'EN COURS DE CONSOLIDATION']
    ],
    theme: 'grid',
    headStyles: { fillColor: [26, 26, 46], textColor: [212, 175, 55], fontStyle: 'bold' },
    styles: { fontSize: 8.5, cellPadding: 3.5 }
  });

  let currentY = (doc as any).lastAutoTable.finalY + 10;

  // Clause collection
  const allClauses: IsoClauseScore[] = [
    ...iso45001.byClause,
    ...iso14001.byClause,
    ...iso9001.byClause
  ];

  const pointsForts = allClauses.filter(c => c.pourcentage >= 85).sort((a, b) => b.pourcentage - a.pourcentage);
  const axesAmelioration = allClauses.filter(c => c.pourcentage < 70).sort((a, b) => a.pourcentage - b.pourcentage);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129);
  doc.text("POINTS FORTS (SCORE ≥ 85%)", 14, currentY);
  currentY += 5;

  if (pointsForts.length === 0) {
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text("Aucune clause ≥ 85% enregistrée sur ce mois.", 14, currentY);
    currentY += 8;
  } else {
    const pfRows = pointsForts.slice(0, 4).map(c => [
      `Clause ${c.clause}`,
      c.titre,
      `${c.pourcentage}%`,
      c.preuves[0] || 'Conformité exemplaire et enregistrements au niveau attendu'
    ]);
    autoTable(doc, {
      startY: currentY,
      head: [['CLAUSE', 'TITRE', 'SCORE', 'PREUVE PRINCIPALE']],
      body: pfRows,
      theme: 'striped',
      headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255] },
      styles: { fontSize: 8, cellPadding: 2.5 }
    });
    currentY = (doc as any).lastAutoTable.finalY + 8;
  }

  // Axes d'amélioration
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(239, 68, 68);
  doc.text("AXES D'AMÉLIORATION (< 70%)", 14, currentY);
  currentY += 5;

  if (axesAmelioration.length === 0) {
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text("Toutes les clauses sont conformes (≥ 70%).", 14, currentY);
    currentY += 8;
  } else {
    const axRows = axesAmelioration.map(c => [
      `Clause ${c.clause}`,
      c.titre,
      `${c.pourcentage}%`,
      c.detail || 'Effectuer la saisie terrain manquante pour valider l\'exigence'
    ]);
    autoTable(doc, {
      startY: currentY,
      head: [['CLAUSE', 'TITRE', 'SCORE', 'RECOMMANDATION COURTE']],
      body: axRows,
      theme: 'striped',
      headStyles: { fillColor: [239, 68, 68], textColor: [255, 255, 255] },
      styles: { fontSize: 8, cellPadding: 2.5 }
    });
    currentY = (doc as any).lastAutoTable.finalY + 8;
  }

  // Footnote page 2
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text("Ce dossier est généré automatiquement par HydroMines HSE à partir des données réelles enregistrées sur le terrain.", 14, 274);

  // -------------------------------------------------------------
  // HELPER FOR RENDERING NORME SECTIONS (COLLISION-FREE DYNAMIC CARDS)
  // -------------------------------------------------------------
  const renderNormeSection = (normeTitle: string, normeScoreResult: IsoScoreResult, color: [number, number, number]) => {
    doc.addPage();

    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(color[0], color[1], color[2]);
    doc.text(normeTitle, 14, 20);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    const statusLabel = getIsoScoreLabel(getIsoScoreStatus(normeScoreResult.pourcentage));
    doc.text(`Score global : ${normeScoreResult.pourcentage}% (${normeScoreResult.scoreTotal}/${normeScoreResult.pointsMax} pts) — Statut : ${statusLabel}`, 14, 26);

    doc.setDrawColor(color[0], color[1], color[2]);
    doc.setLineWidth(0.8);
    doc.line(14, 29, 196, 29);

    let y = 35;

    for (const clause of normeScoreResult.byClause) {
      const clauseStatutLabel = clause.pourcentage >= 85 ? 'EXCELLENT' : (clause.pourcentage >= 70 ? 'BON' : 'À AMÉLIORER');
      const clauseStatutColor = clause.pourcentage >= 85 ? [16, 185, 129] : (clause.pourcentage >= 70 ? [245, 158, 11] : [239, 68, 68]);

      // Measure Exigence description
      const matchedClauseDef = ISO_CLAUSES_MAP.find(c => c.id === clause.clauseId) ||
                               ISO_CLAUSES_MAP.find(c => c.norme === normeScoreResult.norme && c.clause === clause.clause) ||
                               ISO_CLAUSES_MAP.find(c => c.clause === clause.clause);
      const desc = matchedClauseDef ? matchedClauseDef.description : clause.detail;
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      const descLines = doc.splitTextToSize(`Exigence : ${desc}`, 172);
      const descHeight = descLines.length * 3.4;

      // Measure Preuves
      const preuveText = clause.preuves && clause.preuves.length > 0
        ? clause.preuves.slice(0, 3).map(p => `• ${p}`).join("  ")
        : "• Enregistrements de conformité de la plateforme";
      doc.setFontSize(7.5);
      const preuveLines = doc.splitTextToSize(preuveText, 144);
      const preuveHeight = Math.max(1, preuveLines.length) * 3.4;

      // Measure Recommendation if < 70%
      let recLines: string[] = [];
      let recHeight = 0;
      if (clause.pourcentage < 70) {
        const clauseRecommendations: Record<string, string> = {
          '5.4': 'Organiser et formaliser les dialogues de sécurité terrain pour garantir la consultation et la participation active des travailleurs.',
          '6.1.2': 'Actualiser le registre d\'évaluation des risques et aspects environnementaux/qualité avec cotation de criticité.',
          '6.1.3': 'Mettre à jour le registre des obligations de conformité légale et vérifier le respect des arrêtés miniers et environnementaux.',
          '6.2': 'Définir et suivre des indicateurs chiffrés pour chaque objectif SSE et qualité mensuel/annuel.',
          '7.2': 'Intensifier les formations et compétences HSE — objectif minimum 4 par site par mois dans le module Culture & Formations.',
          '7.3': 'Sensibiliser les équipes au droit de retrait sans représailles (clause 7.3.f) et assurer le traitement rigoureux des arrêts de travail pour danger grave.',
          '7.4': 'Planifier et enregistrer les dialogues sécurité et formaliser la communication externe avec les autorités et parties prenantes.',
          '7.5': 'Compléter le registre documentaire ISO — vérifier les documents obligatoires manquants ou en révision dans la Gestion Documentaire.',
          '8.1': 'Associer un plan d\'action correctif à chaque anomalie signalée. Vérifier les CAPA en retard dans le module Plans d\'Actions.',
          '8.1.2': 'Renseigner, pour chaque CAPA rattachée à un risque critique, le niveau de la hiérarchie des mesures (éliminer, substituer, protection collective, administratif, EPI) et justifier tout recours à l\'administratif ou à l\'EPI seul.',
          '8.2': 'Tester et formaliser les exercices d\'évacuation et plans d\'urgence fond/surface (incendie, secours, pollution accidentelle).',
          '8.5': 'Assurer la traçabilité des vérifications des équipements critiques, métrologie et étalonnage des détecteurs de gaz.',
          '8.7': 'Enregistrer, analyser et clôturer les non-conformités opérationnelles dans le module Field Records.',
          '9.1': 'Saisir les heures travaillées, indicateurs TF1/TG et relevés de surveillance terrain (qualité d\'air, eaux d\'exhaure).',
          '9.1.2': 'Mettre à jour les visites médicales d\'aptitude du personnel et les vérifications de conformité aux normes réglementaires.',
          '9.2': 'Planifier les audits internes et terrain — objectif minimum 2 audits par site par mois dans le module Audits HSE.',
          '9.3': 'Effectuer la revue de direction périodique formelle et l\'enregistrer dans le registre des revues.',
          '10.2': 'Chaque incident (y compris quasi-accident), anomalie ou non-conformité doit faire l\'objet d\'une analyse de cause racine, d\'un plan d\'action et d\'une vérification d\'efficacité.',
          '10.3': 'Clôturer les actions d\'amélioration continue et documenter les gains de sécurité et d\'efficacité opérationnelle.',
        };
        const recommendation = (clause.clauseId && clauseRecommendations[clause.clauseId]) || clauseRecommendations[clause.clause] || 'Compléter la saisie des enregistrements terrain requis pour cette clause.';
        doc.setFontSize(7.2);
        recLines = doc.splitTextToSize(`Recommandation : ${recommendation}`, 172);
        recHeight = recLines.length * 3.2;
      }

      const totalCardHeight = Math.max(32, Math.round(9 + descHeight + 2 + preuveHeight + (recHeight > 0 ? 3 + recHeight : 0) + 4));

      // Check if card fits on current page
      if (y + totalCardHeight > 275) {
        doc.addPage();
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(color[0], color[1], color[2]);
        doc.text(`${normeTitle} (SUITE)`, 14, 20);
        doc.setDrawColor(color[0], color[1], color[2]);
        doc.setLineWidth(0.6);
        doc.line(14, 23, 196, 23);
        y = 28;
      }

      // Box background and border
      doc.setFillColor(248, 249, 250);
      doc.roundedRect(14, y, 182, totalCardHeight, 3, 3, 'FD');
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.4);
      doc.roundedRect(14, y, 182, totalCardHeight, 3, 3, 'D');

      // Clause Number & Title (constrained so it never collides with badge)
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(26, 26, 46);
      const titleRaw = `Clause ${clause.clause} : ${clause.titre}`;
      const titleTrunc = titleRaw.length > 55 ? titleRaw.substring(0, 52) + '...' : titleRaw;
      doc.text(titleTrunc, 18, y + 6.5);

      // Score badge right-aligned at 192
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(clauseStatutColor[0], clauseStatutColor[1], clauseStatutColor[2]);
      const badgeText = `${clause.scoreObtenu}/${clause.pointsMax} pts (${clause.pourcentage}%) · ${clauseStatutLabel}`;
      doc.text(badgeText, 192, y + 6.5, { align: 'right' });

      // Exigence
      let innerY = y + 11.5;
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(descLines, 18, innerY);
      innerY += descHeight + 2;

      // Preuves
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(26, 26, 46);
      doc.text("Preuves :", 18, innerY);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(preuveLines, 34, innerY);
      innerY += preuveHeight + 2;

      // Recommendation if present
      if (recLines.length > 0) {
        doc.setFont('helvetica', 'bolditalic');
        doc.setFontSize(7.2);
        doc.setTextColor(239, 68, 68);
        doc.text(recLines, 18, innerY);
      }

      y += totalCardHeight + 3.5;
    }
  };

  // Render Section 45001 (Clauses ISO 45001:2018)
  renderNormeSection("SECTION ISO 45001:2018 — SANTÉ ET SÉCURITÉ AU TRAVAIL", iso45001, [212, 175, 55]);

  // Render Section 14001 (Clauses ISO 14001:2026)
  renderNormeSection("SECTION ISO 14001:2026 — MANAGEMENT ENVIRONNEMENTAL", iso14001, [16, 185, 129]);

  // Render Section 9001 (Clauses ISO 9001:2026)
  renderNormeSection("SECTION ISO 9001:2026 — MANAGEMENT DE LA QUALITÉ", iso9001, [59, 130, 246]);

  // -------------------------------------------------------------
  // ANNEXES — Database Data Extraction
  // -------------------------------------------------------------
  const sensibilisations = db.getSensibilisationsRealisees()
    .filter(s => (isAllSites || s.site === site) && s.date?.startsWith(selectedMois))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const audits = db.getAudits()
    .filter(a => (isAllSites || a.site === site || a.chantier === site) && a.date?.startsWith(selectedMois))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  // Include anomalies declared this month OR open/pending from previous periods
  const allAnos = db.getAnomalies().filter(a => isAllSites || a.site === site);
  const anomalies = allAnos
    .filter(a => (a.date && a.date.startsWith(selectedMois)) || (a.statut !== 'RESOLU' && a.date && a.date <= selectedMois + '-31'))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const docsIso = db.getDocumentsIso(isAllSites ? undefined : site);
  const docsStats = db.getDocumentsIsoStats(isAllSites ? undefined : site);

  const revues = db.getRevuesDirection(isAllSites ? undefined : site);
  const risques = db.getRegistreRisques(isAllSites ? undefined : site);

  const dialogues = db.getDialogues()
    .filter(d => (isAllSites || d.site === site) && d.date?.startsWith(selectedMois))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const statsHeuresList = db.getStatsHeures()
    .filter(s => (isAllSites || s.site === site) && s.periode === selectedMois);

  const evenementsMois = db.getEvenements()
    .filter(e => (isAllSites || e.site === site) && e.date?.startsWith(selectedMois));

  const envAllForSite = db.getEnvMonitoring()
    .filter(m => (isAllSites || m.site === site))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const envDuMois = envAllForSite.filter(m => m.date?.startsWith(selectedMois));
  const envMonitoringList = envDuMois.length > 0 ? envDuMois : envAllForSite.slice(0, 15);

  const allPermisForSite = db.getPermisTravail(isAllSites ? undefined : site)
    .filter(p => isAllSites || p.site === site)
    .sort((a, b) => (b.dateEmission || '').localeCompare(a.dateEmission || ''));
  const permisDuMois = allPermisForSite.filter(p => p.dateEmission && p.dateEmission.startsWith(selectedMois));
  const permisTravailList = permisDuMois.length > 0 ? permisDuMois : allPermisForSite.slice(0, 15);

  const equipementsList = db.getEquipementsEtalonnage(isAllSites ? undefined : site)
    .filter(e => isAllSites || e.site === site || e.site === 'TOUS')
    .sort((a, b) => (a.dateProchainEtalonnage || '').localeCompare(b.dateProchainEtalonnage || ''));

  const fournisseursList = db.getFournisseurs(isAllSites ? undefined : site)
    .filter(f => isAllSites || f.site === site || f.site === 'TOUS')
    .sort((a, b) => (b.scoreGlobal || 0) - (a.scoreGlobal || 0));

  const satisfactionsList = db.getSatisfactionClients(isAllSites ? undefined : site)
    .filter(s => isAllSites || s.site === site || s.site === 'TOUS')
    .sort((a, b) => (b.dateRetour || b.periode || '').localeCompare(a.dateRetour || a.periode || ''));

  const dechetsList = db.getEnlevementsDechets()
    .filter(x => isAllSites || x.site === site)
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const attachementsList = db.getAttachementsMensuels()
    .filter(x => isAllSites || x.site === site)
    .sort((a, b) => (b.periode || '').localeCompare(a.periode || ''));
  const biensList = db.getBiensClient()
    .filter(x => isAllSites || x.site === site)
    .sort((a, b) => (b.dateVerification || '').localeCompare(a.dateVerification || ''));
  const contratsList = db.getContratsClient()
    .filter(x => isAllSites || x.site === site)
    .sort((a, b) => (b.dateRevue || '').localeCompare(a.dateRevue || ''));

  const allAlertsForSite = db.getEmergencyAlerts()
    .filter(a => isAllSites || a.site === site || a.site === 'TOUS')
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const alertsDuMois = allAlertsForSite.filter(a => a.date && a.date.startsWith(selectedMois));
  const emergencyAlertsList = alertsDuMois.length > 0 ? alertsDuMois : allAlertsForSite.slice(0, 15);

  // -------------------------------------------------------------
  // ANNEXE A — REGISTRE DES SENSIBILISATIONS (CLAUSE 7.3)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE A — REGISTRE DES SENSIBILISATIONS (CLAUSE 7.3)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Preuves de sensibilisation enregistrées pour le mois ${selectedMois} (${siteLabel}) — ${sensibilisations.length} session(s)`, 14, 25);
  doc.line(14, 28, 196, 28);

  const sensiRows = sensibilisations.map(s => {
    let statutLabel = 'RÉALISÉ';
    if (s.statut === 'A FAIRE') statutLabel = 'À FAIRE';
    else if (s.statut === 'EN COURS') statutLabel = 'EN COURS';
    return [
      s.date || '',
      s.theme || '',
      s.site || '',
      String(s.presents || 0),
      statutLabel
    ];
  });

  autoTable(doc, {
    startY: 32,
    head: [['DATE', 'THÈME DE SENSIBILISATION', 'SITE', 'PRÉSENTS', 'STATUT']],
    body: sensiRows.length > 0 ? sensiRows : [['-', 'Aucune sensibilisation enregistrée ce mois', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [212, 175, 55], textColor: [26, 26, 46], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 2.5 },
    columnStyles: {
      1: { cellWidth: 80 }
    }
  });

  // -------------------------------------------------------------
  // ANNEXE B — REGISTRE DES AUDITS TERRAIN (CLAUSE 9.2)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE B — REGISTRE DES AUDITS TERRAIN (CLAUSE 9.2)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Audits terrain et visites d'inspection réalisés en ${selectedMois} (${siteLabel}) — ${audits.length} audit(s)`, 14, 25);
  doc.line(14, 28, 196, 28);

  const auditRows = audits.map((a: any) => {
    const scoreVal = a.score != null ? a.score : 100;
    const statutCalc = scoreVal >= 85 ? 'CONFORME' : (scoreVal >= 70 ? 'ACCEPTABLE' : 'ÉCART (<70%)');
    return [
      a.date || '',
      a.site || a.chantier || '',
      a.secteur || a.type || 'Inspection Terrain',
      a.auditeur || 'Auditeur SMI',
      `${scoreVal}%`,
      statutCalc
    ];
  });

  autoTable(doc, {
    startY: 32,
    head: [['DATE', 'SITE', 'SECTEUR / ZONE', 'AUDITEUR', 'SCORE', 'RÉSULTAT']],
    body: auditRows.length > 0 ? auditRows : [['-', 'Aucun audit terrain enregistré ce mois', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255] },
    styles: { fontSize: 8, cellPadding: 2.5 }
  });

  // -------------------------------------------------------------
  // ANNEXE C — REGISTRE DES ANOMALIES & CAPA (CLAUSE 10.2)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE C — REGISTRE DES ANOMALIES & CAPA (CLAUSE 10.2)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Non-conformités, anomalies et plans d'action associés (${siteLabel}) — ${anomalies.length} signalement(s)`, 14, 25);
  doc.line(14, 28, 196, 28);

  const anomalyRows = anomalies.map(an => {
    const desc = an.description || '';
    const descTrunc = desc.length > 55 ? desc.substring(0, 52) + '...' : desc;
    const capaText = an.actionCorrective
      ? (an.actionCorrective.length > 55 ? an.actionCorrective.substring(0, 52) + '...' : an.actionCorrective)
      : (an.planActionId ? 'Plan CAPA formalisé' : 'Action en définition');
    
    let statutLabel = 'EN COURS';
    if (an.statut === 'RESOLU') statutLabel = 'RÉSOLU / CLOS';
    else if (an.statut === 'A FAIRE') statutLabel = 'À TRAITER';

    return [
      an.date || '',
      an.site || '',
      an.criticite || 'Moyenne',
      descTrunc,
      capaText,
      statutLabel
    ];
  });

  autoTable(doc, {
    startY: 32,
    head: [['DATE', 'SITE', 'CRITICITÉ', 'DESCRIPTION DE L\'ÉCART', 'ACTION CORRECTIVE (CAPA)', 'STATUT']],
    body: anomalyRows.length > 0 ? anomalyRows : [['-', 'Aucune anomalie active pour cette période', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [239, 68, 68], textColor: [255, 255, 255] },
    styles: { fontSize: 7.5, cellPadding: 2.2 },
    columnStyles: {
      3: { cellWidth: 50 },
      4: { cellWidth: 50 }
    }
  });

  // -------------------------------------------------------------
  // ANNEXE D — REGISTRE DOCUMENTAIRE ISO (GED) (CLAUSE 7.5)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE D — REGISTRE DOCUMENTAIRE ISO (GED) (CLAUSE 7.5)", 14, 20);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(
    `${siteLabel} · ${docsIso.length} document(s) enregistré(s) · Taux de complétude : ${docsStats.tauxCompletude}% · En vigueur : ${docsStats.enVigueur} · Manquants : ${docsStats.manquants}`,
    14, 26
  );
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.6);
  doc.line(14, 29, 196, 29);

  if (docsIso.length === 0) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text("Aucun document ISO enregistré. Utiliser le module Gestion Documentaire pour ajouter les documents requis.", 14, 40);
  } else {
    const docRows = docsIso.map(d => [
      d.titre || '',
      d.normeLabel?.replace('ISO ', '') || '',
      d.clauseId?.startsWith('45001') ? getDocumentExigenceLabel(d) : (d.obligatoire ? 'Obligatoire' : 'Recommandé'),
      d.site || 'TOUS',
      d.responsable || 'Responsable SMI',
      d.statut || '',
      d.dateProchRevision || '-'
    ]);

    autoTable(doc, {
      startY: 34,
      head: [['TITRE DU DOCUMENT', 'NORME / CLAUSE', 'EXIGENCE', 'SITE', 'RESPONSABLE', 'STATUT', 'PROCH. RÉVISION']],
      body: docRows,
      theme: 'striped',
      headStyles: {
        fillColor: [212, 175, 55],
        textColor: [26, 26, 46],
        fontStyle: 'bold',
        fontSize: 7.5
      },
      styles: { fontSize: 7, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 50 },
        1: { cellWidth: 30 },
        2: { cellWidth: 26 },
        3: { cellWidth: 16 },
        4: { cellWidth: 22 },
        5: { cellWidth: 20 },
        6: { cellWidth: 18 }
      },
      didDrawCell: (data: any) => {
        if (data.column.index === 5 && data.section === 'body') {
          const statut = data.cell.raw as string;
          if (statut === 'EN_VIGUEUR') {
            doc.setTextColor(16, 185, 129);
          } else if (statut === 'MANQUANT' || statut === 'OBSOLETE') {
            doc.setTextColor(239, 68, 68);
          } else if (statut === 'EN_REVISION') {
            doc.setTextColor(245, 158, 11);
          }
          doc.setFontSize(7);
          doc.setFont('helvetica', 'bold');
          doc.text(statut, data.cell.x + 2, data.cell.y + 4);
        }
      }
    });
  }

  // -------------------------------------------------------------
  // ANNEXE E — INDICATEURS CLÉS & TENDANCES HISTORIQUES (CLAUSE 9.1)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE E — INDICATEURS CLÉS & TENDANCES (CLAUSE 9.1)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text("Historique comparatif et calcul réel de l'évolution mois par mois", 14, 25);
  doc.line(14, 28, 196, 28);

  const historyData = (scoresHistory && scoresHistory.length > 0 ? scoresHistory : [
    { moisAnnee: selectedMois, iso45001: iso45001.pourcentage, iso14001: iso14001.pourcentage, iso9001: iso9001.pourcentage, statutGlobal: 'GOOD' }
  ]);

  const historyRows = historyData.map((h, idx) => {
    const scoreMoyen = Math.round(h.iso45001 * 0.5 + h.iso14001 * 0.3 + h.iso9001 * 0.2);
    let trendLabel = '→ Stable';
    if (idx > 0) {
      const prev = historyData[idx - 1];
      const prevMoyen = Math.round(prev.iso45001 * 0.5 + prev.iso14001 * 0.3 + prev.iso9001 * 0.2);
      const diff = scoreMoyen - prevMoyen;
      if (diff > 0) trendLabel = `↗ +${diff}% (Hausse)`;
      else if (diff < 0) trendLabel = `↘ ${diff}% (Baisse)`;
      else trendLabel = '→ Stable';
    }
    return [
      h.moisAnnee,
      `${h.iso45001}%`,
      `${h.iso14001}%`,
      `${h.iso9001}%`,
      `${scoreMoyen}%`,
      trendLabel
    ];
  });

  autoTable(doc, {
    startY: 32,
    head: [['MOIS', 'ISO 45001 (SST)', 'ISO 14001 (ENV)', 'ISO 9001 (QUALITÉ)', 'GLOBAL SMI', 'ÉVOLUTION RÉELLE']],
    body: historyRows,
    theme: 'grid',
    headStyles: { fillColor: [26, 26, 46], textColor: [212, 175, 55], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 3 }
  });

  // -------------------------------------------------------------
  // ANNEXE F — REVUE DE DIRECTION (CLAUSE 9.3)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE F — REVUE DE DIRECTION & DÉCISIONS (CLAUSE 9.3)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text("Enregistrements formels de l'évaluation du SMI par la Direction et Décisions associées", 14, 25);
  doc.line(14, 28, 196, 28);

  const derniereRevue = revues && revues.length > 0 ? revues[0] : null;

  if (!derniereRevue) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text("Aucune revue de direction formalisée pour cette période.", 14, 40);
    doc.setFont('helvetica', 'normal');
    doc.text("Exigence ISO 9.3 : La Direction Générale doit réaliser au moins une revue de direction formelle annuelle par site.", 14, 48);
  } else {
    // Summary Card
    doc.setFillColor(248, 249, 250);
    doc.roundedRect(14, 32, 182, 34, 3, 3, 'FD');
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(14, 32, 182, 34, 3, 3, 'D');

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(26, 26, 46);
    doc.text(`Dernière Revue de Direction : Période ${derniereRevue.periode} (Tenue le ${derniereRevue.dateRevue})`, 18, 39);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`Responsable : ${derniereRevue.responsable} · Statut : ${derniereRevue.statut}`, 18, 46);
    const partText = (derniereRevue.participants || []).join(', ') || 'Direction Générale, Expert HSE, Chefs de Sites';
    doc.text(doc.splitTextToSize(`Participants : ${partText}`, 174), 18, 52);

    // Decisions Table
    const decisions = derniereRevue.decisions || [];
    const decRows = decisions.map(d => [
      d.texte || '',
      d.responsable || 'Responsable SMI',
      d.delai || '-',
      d.statut || 'EN_COURS'
    ]);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(26, 26, 46);
    doc.text("DÉCISIONS ET ACTIONS VALIDÉES PAR LA DIRECTION :", 14, 73);

    autoTable(doc, {
      startY: 76,
      head: [['DÉCISION / ACTION RETENUE', 'PILOTE DÉSIGNÉ', 'ÉCHÉANCE', 'STATUT D\'AVANCEMENT']],
      body: decRows.length > 0 ? decRows : [['-', 'Aucune décision spécifique enregistrée', '-', '-']],
      theme: 'striped',
      headStyles: { fillColor: [26, 26, 46], textColor: [212, 175, 55], fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 2.5 },
      columnStyles: {
        0: { cellWidth: 90 }
      }
    });
  }

  // -------------------------------------------------------------
  // ANNEXE G — REGISTRE DES RISQUES MINIERS (CLAUSE 6.1)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE G — REGISTRE D'ÉVALUATION DES RISQUES MINIERS (CLAUSE 6.1)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Identification des dangers et mesures de maîtrise opérationnelle — ${risques.length} risque(s) enregistré(s)`, 14, 25);
  doc.line(14, 28, 196, 28);

  const risqueRows = risques.map(r => {
    const danger = r.dangerIdentifie || r.activiteConcernee || 'n/d';
    const mesures = (r.mesuresMaitrise || []).join('; ') || 'n/d';
    const dangerTrunc = danger.length > 45 ? danger.substring(0, 42) + '...' : danger;
    const mesuresTrunc = mesures.length > 60 ? mesures.substring(0, 57) + '...' : mesures;
    return [
      r.typeRisque || 'n/d',
      r.activiteConcernee || '-',
      dangerTrunc,
      r.criticiteInitiale ? String(r.criticiteInitiale) : 'n/d',
      mesuresTrunc,
      r.criticiteResiduelle ? String(r.criticiteResiduelle) : 'n/d',
      r.statut || 'n/d'
    ];
  });

  autoTable(doc, {
    startY: 32,
    head: [['TYPE', 'POSTE / ACTIVITÉ', 'DANGER IDENTIFIÉ', 'CRIT. INIT.', 'MESURES DE MAÎTRISE', 'CRIT. RÉS.', 'STATUT']],
    body: risqueRows.length > 0 ? risqueRows : [['-', 'Aucun risque enregistré dans le registre', '-', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [212, 175, 55], textColor: [26, 26, 46], fontStyle: 'bold' },
    styles: { fontSize: 7, cellPadding: 2 },
    columnStyles: {
      2: { cellWidth: 40 },
      4: { cellWidth: 50 }
    }
  });

  // -------------------------------------------------------------
  // ANNEXE H — CONSULTATION & DIALOGUES SÉCURITÉ (CLAUSE 5.4)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE H — CONSULTATION & DIALOGUES SÉCURITÉ (CLAUSE 5.4)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Preuves de participation et dialogues de sécurité avec les mineurs (${siteLabel}) — ${dialogues.length} dialogue(s)`, 14, 25);
  doc.line(14, 28, 196, 28);

  const dialogueRows = dialogues.map(d => [
    d.date || '',
    d.site || '',
    d.animateur || 'n/d',
    d.theme || 'n/d',
    d.participantsCount !== undefined && d.participantsCount !== null ? String(d.participantsCount) : 'n/d',
    d.actionsRetenues ? (d.actionsRetenues.length > 55 ? d.actionsRetenues.substring(0, 52) + '...' : d.actionsRetenues) : 'n/d'
  ]);

  autoTable(doc, {
    startY: 32,
    head: [['DATE', 'SITE', 'ANIMATEUR', 'THÈME MINIER ABORDÉ', 'MINEURS', 'ACTIONS RETENUES / AVIS']],
    body: dialogueRows.length > 0 ? dialogueRows : [['-', 'Aucun dialogue enregistré ce mois', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255] },
    styles: { fontSize: 7.5, cellPadding: 2.2 },
    columnStyles: {
      3: { cellWidth: 55 },
      5: { cellWidth: 55 }
    }
  });

  // -------------------------------------------------------------
  // ANNEXE I — ACCIDENTOLOGIE & HEURES TRAVAILLÉES (CLAUSE 9.1)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE I — ACCIDENTOLOGIE & HEURES TRAVAILLÉES (CLAUSE 9.1)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Indicateurs d'exposition et suivi de l'objectif Zéro Accident (${siteLabel})`, 14, 25);
  doc.line(14, 28, 196, 28);

  const totalHeures = statsHeuresList.reduce((acc, curr) => acc + (curr.heures || 0), 0);
  const totalJoursPerdus = statsHeuresList.reduce((acc, curr) => acc + (curr.joursPerdus || 0), 0);
  const ltaEvents = evenementsMois.filter(e => e.type === 'ACCIDENT' && e.estLTA);
  const soinsEvents = evenementsMois.filter(e => e.type === 'SOIN' || (e.type === 'ACCIDENT' && !e.estLTA));
  const tf1 = totalHeures > 0 ? ((ltaEvents.length * 1_000_000) / totalHeures).toFixed(2) : '0.00';
  const tg = totalHeures > 0 ? ((totalJoursPerdus * 1_000) / totalHeures).toFixed(2) : '0.00';

  autoTable(doc, {
    startY: 32,
    head: [['INDICATEUR OPÉRATIONNEL', 'VALEUR CE MOIS', 'OBJECTIF NORMATIF HYDROMINES', 'STATUT AUDIT']],
    body: [
      ['Heures travaillées déclarées', `${totalHeures.toLocaleString()} h`, '100% déclaré', 'CONFORME'],
      ['Jours d\'arrêt / perdus déclarés', `${totalJoursPerdus} j`, '0 jour', totalJoursPerdus === 0 ? 'CONFORME ✓' : 'À SUIVRE'],
      ['Accidents avec arrêt de travail (LTA)', String(ltaEvents.length), '0 (Zéro Accident)', ltaEvents.length === 0 ? 'CONFORME ✓' : 'ÉCART MAJEUR'],
      ['Soins bénins et premiers secours', String(soinsEvents.length), 'Maîtrise terrain', 'ENREGISTRÉ'],
      ['Taux de Fréquence (TF1)', `${tf1}`, '< 1.00', Number(tf1) <= 1 ? 'CONFORME ✓' : 'À SURVEILLER'],
      ['Taux de Gravité (TG)', `${tg}`, '< 0.05', Number(tg) <= 0.05 ? 'CONFORME ✓' : 'À SURVEILLER'],
      ['Presqu\'accidents & Situations dangereuses', String(anomalies.filter(a => { const c = (a.criticite || '').toUpperCase(); return c === 'FAIBLE' || c === 'MOYENNE'; }).length), 'Détection proactive', 'ACTIF']
    ],
    theme: 'grid',
    headStyles: { fillColor: [26, 26, 46], textColor: [212, 175, 55], fontStyle: 'bold' },
    styles: { fontSize: 8.5, cellPadding: 3.5 }
  });

  // -------------------------------------------------------------
  // ANNEXE J — SURVEILLANCE & MESURES ENVIRONNEMENTALES (ISO 14001)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE J — SURVEILLANCE & MESURES ENVIRONNEMENTALES (ISO 14001 §9.1 & §8.1)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Suivi des consommations de ressources, rejets de poussières de galerie et gestion des déchets (${siteLabel})`, 14, 25);
  doc.line(14, 28, 196, 28);

  const envRows = envMonitoringList.map(m => {
    const evalResult = db.getEnvMonitoringEvaluation(m);
    const statusText = !evalResult.evaluable ? 'NON ÉVALUÉ' : (evalResult.conforme ? 'CONFORME ✓' : 'ÉCART / CAPA');
    return [
      m.periode || m.date || '-',
      m.site || '',
      m.consommationEau != null ? `${m.consommationEau.toLocaleString()} m³` : '-',
      m.consommationGasoil != null ? `${m.consommationGasoil.toLocaleString()} L` : '-',
      [
        m.arrosage ? `Arrosage ${m.arrosage === 'OUI' ? 'oui' : m.arrosage === 'PARTIEL' ? 'partiel' : 'non'}` : '',
        m.poussiereConstatee ? `poussière ${m.poussiereConstatee === 'AUCUNE' ? 'aucune' : m.poussiereConstatee === 'PONCTUELLE' ? 'ponctuelle' : 'permanente'}` : '',
        m.poussieres != null ? `mesure donneur d'ordre ${m.poussieres} mg/m³` : '',
      ].filter(Boolean).join(', ') || '-',
      m.dechetsProduits != null ? `${m.dechetsProduits.toLocaleString()} kg` : '-',
      statusText
    ];
  });

  autoTable(doc, {
    startY: 32,
    head: [['MOIS', 'SITE', 'EAU (m³)', 'GASOIL (L)', 'POUSSIÈRES (arrosage / constat)', 'DÉCHETS (kg)', 'CONFORMITÉ']],
    body: envRows.length > 0 ? envRows : [['-', 'Aucun relevé environnemental enregistré ce mois', '-', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 2.5 }
  });

  // Totals card
  const totalEau = envMonitoringList.reduce((acc, c) => acc + (c.consommationEau || 0), 0);
  const totalGasoil = envMonitoringList.reduce((acc, c) => acc + (c.consommationGasoil || 0), 0);
  const totalDechets = envMonitoringList.reduce((acc, c) => acc + (c.dechetsProduits || 0), 0);
  const mesuresPoussieres = envMonitoringList.filter(c => c.poussieres != null);
  const nbArrosageOui = envMonitoringList.filter(c => c.arrosage === 'OUI').length;
  const bilanPoussieres = mesuresPoussieres.length > 0
    ? `mesures du donneur d'ordre : moyenne ${(mesuresPoussieres.reduce((acc, c) => acc + (c.poussieres || 0), 0) / mesuresPoussieres.length).toFixed(1)} mg/m³ (${mesuresPoussieres.length} relevé(s))`
    : `pas de mesure (maîtrise par arrosage : ${nbArrosageOui}/${envMonitoringList.length} mois avec arrosage systématique)`;

  const lastTableY = (doc as any).lastAutoTable?.finalY || 100;
  if (lastTableY < 230) {
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, lastTableY + 8, 182, 24, 3, 3, 'FD');
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(14, lastTableY + 8, 182, 24, 3, 3, 'D');

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(26, 26, 46);
    doc.text(`BILAN CUMULÉ DU SUIVI ENVIRONNEMENTAL (${siteLabel}) :`, 18, lastTableY + 16);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`• Eau consommée : ${totalEau.toLocaleString()} m³    • Gasoil : ${totalGasoil.toLocaleString()} L    • Déchets produits : ${totalDechets.toLocaleString()} kg`, 18, lastTableY + 22);
    doc.text(`• Poussières : ${bilanPoussieres}`, 18, lastTableY + 28);
  }

  // -------------------------------------------------------------
  // ANNEXE K — PERMIS DE TRAVAIL MINIERS & ACTIVITÉS CRITIQUES (ISO 45001 §8.1)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE K — PERMIS DE TRAVAIL MINIERS & ACTIVITÉS CRITIQUES (ISO 45001 §8.1)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Autorisations délivrées pour travaux à haut risque (Tir boutefeu, espaces confinés, consignations, hauteur) — ${permisTravailList.length} permis`, 14, 25);
  doc.line(14, 28, 196, 28);

  const typePermisLabels: Record<string, string> = {
    'TIR_MINAGE': 'Tir d\'abattage (Boutefeu)',
    'ESPACE_CONFINE': 'Espace confiné (Puit/Cheminée)',
    'TRAVAIL_CHAUD': 'Travail à chaud (Soudure fond)',
    'CONSIGNATION_ELECTRIQUE': 'Consignation électrique MT/BT',
    'TRAVAIL_HAUTEUR': 'Travail en hauteur / Purge',
    'EXCAVATION': 'Excavation & Creusement'
  };

  const permisRows = permisTravailList.map(p => {
    const typeLabel = typePermisLabels[p.typePermis] || p.typePermis || 'Permis Minier';
    const SHORT_LABELS: Record<string, string> = {
      atmosphereTestee: 'Atmosphère',
      isolationEnergieVerifiee: 'Consignation',
      surveillanceIncendie: 'Incendie',
      protectionChute: 'Harnais',
      perimetreBalise: 'Périmètre',
    };

    const condsOui: string[] = [];
    const condsSO: string[] = [];
    const condsRefuse: string[] = [];

    const condsObj = (p.conditionsVerifiees || {}) as Record<string, any>;
    for (const [cle, label] of Object.entries(SHORT_LABELS)) {
      const val = condsObj[cle];
      if (val === true || val === 'OUI') {
        condsOui.push(label);
      } else if (val === 'SANS_OBJET') {
        condsSO.push(label);
      } else if (val === 'NON') {
        condsRefuse.push(label);
      } else if (val === false) {
        const reqKey = CONDITION_REQUISE_PAR_TYPE[p.typePermis];
        if (cle === reqKey) {
          condsRefuse.push(label);
        } else {
          condsSO.push(label);
        }
      }
    }

    const parts: string[] = [];
    if (condsOui.length > 0) {
      parts.push(condsOui.join(', '));
    }
    if (condsSO.length > 0) {
      parts.push(`Sans objet : ${condsSO.join(', ')}`);
    }
    if (condsRefuse.length > 0) {
      parts.push(`Refusé : ${condsRefuse.join(', ')}`);
    }

    const condStr = parts.length > 0 ? parts.join(' · ') : 'Conditions non renseignées';

    return [
      p.id.toUpperCase(),
      typeLabel,
      `${p.site} · ${p.chantier || '-'}`,
      `${p.demandeur || '-'} / Visa : ${p.autorisePar || '-'}`,
      condStr,
      p.statut || 'CLOTURE'
    ];
  });

  autoTable(doc, {
    startY: 32,
    head: [['N° PERMIS', 'NATURE DE L\'OPÉRATION', 'SITE & CHANTIER', 'DEMANDEUR & VISA HSE', 'CONTRÔLE ATMOSPHÈRE & BARRIÈRES', 'STATUT']],
    body: permisRows.length > 0 ? permisRows : [['-', 'Aucun permis de travail critique enregistré ce mois', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [212, 175, 55], textColor: [26, 26, 46], fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2.2 },
    columnStyles: {
      0: { cellWidth: 20 },
      1: { cellWidth: 38 },
      2: { cellWidth: 36 },
      3: { cellWidth: 38 },
      4: { cellWidth: 34 },
      5: { cellWidth: 16 }
    }
  });

  // -------------------------------------------------------------
  // ANNEXE L — MÉTROLOGIE & ÉTALONNAGE DES INSTRUMENTS CRITIQUES
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE L — MÉTROLOGIE & ÉTALONNAGE DES INSTRUMENTS CRITIQUES (ISO 45001 §9.1.1)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Chaîne d'étalonnage et contrôle métrologique des détecteurs de gaz, anémomètres et sonomètres — ${equipementsList.length} équipement(s)`, 14, 25);
  doc.line(14, 28, 196, 28);

  const typeEqLabels: Record<string, string> = {
    'DETECTEUR_4GAZ': 'Détecteur 4-Gaz Portatif (CO/NO2/O2/H2S)',
    'ANEMOMETRE': 'Anémomètre d\'Aérage Minier',
    'POUSSIEROMETRE': 'Poussièromètre (mesure de poussières)',
    'SONOMÈTRE': 'Sonomètre d\'ambiance atelier/fond',
    'AUTRE': 'Instrument Critique Minier'
  };

  const equipRows = equipementsList.map(e => [
    e.nom,
    typeEqLabels[e.type] || e.type,
    e.site,
    e.dateDernierEtalonnage || '-',
    e.dateProchainEtalonnage || '-',
    e.conforme ? 'CONFORME (À JOUR) ✓' : 'ÉCHU / NON CONFORME'
  ]);

  autoTable(doc, {
    startY: 32,
    head: [['ÉQUIPEMENT CRITIQUE D\'INSPECTION', 'CATÉGORIE MÉTROLOGIQUE', 'SITE', 'DERNIER ÉTALONNAGE', 'PROCHAINE ÉCHÉANCE', 'STATUT MÉTROLOGIQUE']],
    body: equipRows.length > 0 ? equipRows : [['-', 'Aucun instrument d\'étalonnage enregistré', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [26, 26, 46], textColor: [212, 175, 55], fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2.2 },
    columnStyles: {
      0: { cellWidth: 55 },
      1: { cellWidth: 42 }
    }
  });

  // -------------------------------------------------------------
  // ANNEXE M — ÉVALUATION & SUIVI HSE DES SOUS-TRAITANTS MINIERS (§8.1.4)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE M — ÉVALUATION & SUIVI HSE DES SOUS-TRAITANTS MINIERS (ISO 45001 §8.1.4 · ISO 9001 §8.4)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Homologation, qualification sécuritaire et contrôle des entreprises extérieures intervenantes — ${fournisseursList.length} entreprise(s)`, 14, 25);
  doc.line(14, 28, 196, 28);

  const prestationLabels: Record<string, string> = {
    'SOUS_TRAITANCE_TRAVAUX': 'Travaux miniers / Forage',
    'FOURNITURE_MATERIEL': 'Fourniture explosifs / Matériel',
    'SERVICE_EXTERNE': 'Service externe / Prestation',
    'TRANSPORT': 'Transport lourd (déblais/matériaux)',
    'AUTRE': 'Prestation minière'
  };

  const fournisseurRows = fournisseursList.map(f => {
    const crit = f.criteresEvaluation;
    const critStr = crit ? `Qual:${crit.qualitePrestation}/5 · Sécu:${crit.conformiteSecurite}/5` : '-';
    let statutLabel = 'APPROUVÉ ✓';
    if (f.statut === 'APPROUVE_SOUS_CONDITION') statutLabel = 'SOUS RÉSERVE';
    else if (f.statut === 'REJETE') statutLabel = 'REJETÉ';
    else if (f.statut === 'A_REEVALUER') statutLabel = 'À RÉÉVALUER';

    return [
      f.raisonSociale || 'Prestataire Minier',
      prestationLabels[f.typePrestation] || f.typePrestation,
      f.typeRisque || 'SST',
      `${f.scoreGlobal || 0}%`,
      critStr,
      f.dateEvaluation || '-',
      statutLabel
    ];
  });

  autoTable(doc, {
    startY: 32,
    head: [['ENTREPRISE / PRESTATAIRE', 'TYPE DE PRESTATION', 'RISQUE', 'SCORE HSE', 'CRITÈRES CLÉS', 'DERNIÈRE ÉVAL.', 'HOMOLOGATION']],
    body: fournisseurRows.length > 0 ? fournisseurRows : [['-', 'Aucun sous-traitant enregistré', '-', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2.2 },
    columnStyles: {
      0: { cellWidth: 42 },
      1: { cellWidth: 40 }
    }
  });

  // -------------------------------------------------------------
  // ANNEXE N — SATISFACTION DES DONNEURS D'ORDRE (ISO 9001 §9.1.2)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE N — RETOURS DES DONNEURS D'ORDRE (ISO 9001 §9.1.2)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Retours du client / donneur d'ordre et suite donnée (${siteLabel})`, 14, 25);
  doc.line(14, 28, 196, 28);

  const CTX: Record<string, string> = { COMITE_SECURITE: 'Comité sécurité Hydromines', COMITE_CLIENT: 'Comité du client', VISITE: 'Visite de chantier', APPEL: 'Appel ou message', AUTRE: 'Autre' };
  const APP: Record<string, string> = { POSITIF: 'Positif', NEUTRE: 'Neutre', A_AMELIORER: 'À améliorer' };
  const anomaliesAnnexeN = db.getAnomalies();
  const suiteDonnee = (s: typeof satisfactionsList[number]): string => {
    if (s.appreciation !== 'A_AMELIORER') return '-';
    const ano = anomaliesAnnexeN.find(x => x.id === s.anomalyId);
    return ano ? `${ano.ref} — ${ano.statut}${ano.delai ? ` (délai ${ano.delai})` : ''}` : 'Aucune action liée';
  };
  const satRows = satisfactionsList.map(s => s.typeSaisie === 'RETOUR'
    ? [
        s.client, s.site, s.dateRetour || s.periode,
        `${CTX[s.contexte || 'AUTRE'] || ''}${s.donnePar ? ` — ${s.donnePar}${s.fonctionDonnePar ? ` (${s.fonctionDonnePar})` : ''}` : ''}${s.recuPar ? `\nReçu par : ${s.recuPar}` : ''}${s.pvReference ? `\nRéf. : ${s.pvReference}` : ''}${s.scanUrl ? '\nScan joint' : ''}`,
        APP[s.appreciation || 'NEUTRE'] || '', s.contenu || '', suiteDonnee(s)
      ]
    : s.typeSaisie === 'AUCUN_RETOUR'
      ? [s.client, s.site, s.periode, '-', 'Aucun retour ce mois', '', '-']
      : [s.client, s.site, s.periode, 'Ancien relevé', s.tauxSatisfaction != null ? `${s.tauxSatisfaction} %` : '-', s.commentaires || '', '-']);

  autoTable(doc, {
    startY: 32,
    head: [['CLIENT', 'SITE', 'DATE', 'CONTEXTE ET INTERLOCUTEUR', 'APPRÉCIATION', 'REMARQUES DU CLIENT', 'SUITE DONNÉE']],
    body: satRows.length > 0 ? satRows : [['-', 'Aucun retour du client enregistré', '-', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [212, 175, 55], textColor: [26, 26, 46], fontStyle: 'bold' },
    styles: { fontSize: 7, cellPadding: 2 },
    columnStyles: {
      0: { cellWidth: 24 },
      1: { cellWidth: 14 },
      2: { cellWidth: 19 },
      3: { cellWidth: 35 },
      4: { cellWidth: 24 },
      6: { cellWidth: 30 }
    }
  });

  // -------------------------------------------------------------
  // ANNEXE O — PRÉPARATION AUX URGENCES, PUI & SAUVETAGE MINIER (§8.2)
  // -------------------------------------------------------------
  doc.addPage();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ANNEXE O — PRÉPARATION AUX URGENCES, PUI & SAUVETAGE MINIER (CLAUSE 8.2)", 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Registre des exercices d'évacuation, simulations d'urgences fond/surface et alertes PUI (${siteLabel}) — ${emergencyAlertsList.length} événement(s)`, 14, 25);
  doc.line(14, 28, 196, 28);

  const alertRows = emergencyAlertsList.map(a => [
    a.date ? a.date.slice(0, 16).replace('T', ' ') : '-',
    a.site,
    a.message || 'Exercice de simulation et alerte PUI',
    a.emetteur || 'Expert HSE',
    a.niveau || 'INFO',
    a.typeUrgence || 'SST'
  ]);

  autoTable(doc, {
    startY: 32,
    head: [['DATE / HEURE', 'SITE', 'NATURE DE L\'ALERTE / EXERCICE PUI', 'ÉMETTEUR', 'NIVEAU', 'TYPE D\'URGENCE']],
    body: alertRows.length > 0 ? alertRows : [['-', 'Aucun exercice ou alerte d\'urgence enregistré', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [220, 38, 38], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2.2 },
    columnStyles: {
      0: { cellWidth: 28 },
      2: { cellWidth: 68 }
    }
  });

  // -------------------------------------------------------------
  // ANNEXES P à S — registres de saisie terrain (déchets, attachements, biens du client, contrats)
  // -------------------------------------------------------------
  const enteteAnnexe = (titre: string, sousTitre: string) => {
    doc.addPage();
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(26, 26, 46);
    doc.text(titre, 14, 20);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(sousTitre, 14, 25);
    doc.line(14, 28, 196, 28);
  };

  // ANNEXE P — ENLÈVEMENTS DE DÉCHETS (ISO 14001:2026 §8.1)
  enteteAnnexe("ANNEXE P — ENLÈVEMENTS DE DÉCHETS ET BORDEREAUX (ISO 14001:2026 §8.1)",
    `Registre des enlèvements avec collecteur, destination et bordereau (${siteLabel}) — ${dechetsList.length} enlèvement(s)`);
  autoTable(doc, {
    startY: 32,
    head: [['DATE', 'SITE', 'TYPE DE DÉCHET', 'QUANTITÉ', 'COLLECTEUR (AUTORISATION)', 'DESTINATION', 'BORDEREAU']],
    body: dechetsList.length > 0 ? dechetsList.map(x => [
      x.date || '-',
      x.site,
      `${x.typeDechet}${x.dangereux ? ' (dangereux)' : ''}${x.origine ? `\nOrigine : ${x.origine}` : ''}`,
      x.quantite !== undefined ? `${x.quantite} ${UNITES_DECHET[x.unite || 'KG']}` : `${x.quantiteKg ?? 0} kg`,
      `${x.collecteur}${x.autorisationCollecteur ? `\nAutorisation : ${x.autorisationCollecteur}` : ''}`,
      x.destination ? DESTINATIONS_DECHET[x.destination] : '-',
      `${x.numeroBordereau}${x.scanUrl ? '\nScan joint' : '\nSans scan'}`
    ]) : [['-', 'Aucun enlèvement de déchets enregistré', '-', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [22, 163, 74], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7, cellPadding: 2 },
    columnStyles: { 0: { cellWidth: 19 }, 1: { cellWidth: 14 }, 3: { cellWidth: 20 } }
  });

  // ANNEXE Q — ATTACHEMENTS MENSUELS (ISO 9001:2026 §8.6 et §9.1.1)
  enteteAnnexe("ANNEXE Q — ATTACHEMENTS MENSUELS DU CLIENT (ISO 9001:2026 §8.6 / §9.1.1)",
    `Attachements envoyés et signés par le client, avec réserves et suite donnée (${siteLabel}) — ${attachementsList.length} attachement(s)`);
  const anomaliesAnnexeQ = db.getAnomalies();
  autoTable(doc, {
    startY: 32,
    head: [['PÉRIODE', 'SITE', 'CLIENT', 'STATUT', 'ENVOI / SIGNATURE', 'SIGNATAIRE', 'RÉSERVES ET SUITE DONNÉE']],
    body: attachementsList.length > 0 ? attachementsList.map(x => {
      const signe = !x.statut || x.statut === 'SIGNE';
      const ano = x.reservesAnomalyId ? anomaliesAnnexeQ.find(a => a.id === x.reservesAnomalyId) : undefined;
      const reserves = (x.reserves || '').trim();
      return [
        x.periode, x.site, x.client,
        signe ? `Signé${x.scanUrl ? ' (scan joint)' : ''}` : 'En attente de signature',
        `${x.dateEnvoi ? `Envoi : ${x.dateEnvoi}` : ''}${x.dateSignature ? `${x.dateEnvoi ? '\n' : ''}Signé : ${x.dateSignature}` : ''}` || '-',
        x.signataire ? `${x.signataire}${x.fonctionSignataire ? ` (${x.fonctionSignataire})` : ''}` : '-',
        reserves ? `${reserves}${ano ? `\nSuite : ${ano.ref} — ${ano.statut}` : '\nAucune action liée'}` : 'Sans réserve'
      ];
    }) : [['-', 'Aucun attachement mensuel enregistré', '-', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7, cellPadding: 2 },
    columnStyles: { 0: { cellWidth: 17 }, 1: { cellWidth: 14 }, 3: { cellWidth: 24 }, 4: { cellWidth: 26 } }
  });

  // ANNEXE R — BIENS FOURNIS PAR LE CLIENT (ISO 9001:2026 §8.5.3)
  enteteAnnexe("ANNEXE R — BIENS FOURNIS PAR LE CLIENT (ISO 9001:2026 §8.5.3)",
    `Inventaire, vérification et notification au client en cas de perte ou de dégât (${siteLabel}) — ${biensList.length} bien(s)`);
  const ETAT_BIEN: Record<string, string> = { BON: 'Bon état', ENDOMMAGE: 'Endommagé', PERDU: 'Perdu', IMPROPRE: "Impropre à l'usage" };
  const anomaliesAnnexeR = db.getAnomalies();
  autoTable(doc, {
    startY: 32,
    head: [['CLIENT', 'SITE', 'BIEN (IDENTIFIANT)', 'QTÉ', 'ÉTAT', 'DERNIÈRE VÉRIFICATION', 'NOTIFICATION AU CLIENT / SUITE']],
    body: biensList.length > 0 ? biensList.map(x => {
      const ano = x.anomalyId ? anomaliesAnnexeR.find(a => a.id === x.anomalyId) : undefined;
      const notif = x.etat !== 'BON'
        ? `${x.dateNotificationClient ? `Notifié le ${x.dateNotificationClient}` : 'Notification non enregistrée'}${x.notificationResume ? `\n${x.notificationResume}` : ''}${ano ? `\nSuite : ${ano.ref} — ${ano.statut}` : ''}`
        : '-';
      return [
        x.client, x.site,
        `${x.designation}${x.identifiant ? ` (${x.identifiant})` : ''}${x.emplacement ? `\n${x.emplacement}` : ''}`,
        `${x.quantite} ${x.unite || 'unités'}`,
        `${ETAT_BIEN[x.etat] || x.etat}${x.restitueLe ? `\nRestitué le ${x.restitueLe}` : ''}`,
        `${x.dateVerification || '-'}${x.verifiePar ? `\npar ${x.verifiePar}` : ''}`,
        notif
      ];
    }) : [['-', 'Aucun bien du client enregistré', '-', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [124, 58, 237], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7, cellPadding: 2 },
    columnStyles: { 1: { cellWidth: 14 }, 3: { cellWidth: 18 }, 4: { cellWidth: 24 }, 5: { cellWidth: 26 } }
  });

  // ANNEXE S — CONTRATS ET AVENANTS (ISO 9001:2026 §8.2.3 et §8.2.4)
  enteteAnnexe("ANNEXE S — CONTRATS ET AVENANTS (ISO 9001:2026 §8.2.3 / §8.2.4)",
    `Revue des exigences avant l'engagement et mise à jour des documents (${siteLabel}) — ${contratsList.length} contrat(s) ou avenant(s)`);
  autoTable(doc, {
    startY: 32,
    head: [['TYPE / RÉFÉRENCE', 'SITE', 'CLIENT — OBJET', 'REVUE (DATE, PAR)', 'POINTS REVUS §8.2.3.1', 'ÉCARTS RÉSOLUS', 'AVENANT : DOCUMENTS ET COMMUNICATION (§8.2.4)']],
    body: contratsList.length > 0 ? contratsList.map(x => [
      `${x.type === 'AVENANT' ? 'Avenant' : 'Contrat'}\n${x.reference}`,
      x.site,
      `${x.client}\n${x.objet}`,
      `${x.dateRevue || '-'}\n${x.revuePar || ''}\nEngagement : ${x.dateEngagement || '-'}`,
      (x.pointsRevus || []).map(pt => pt.toLowerCase()).join(', ') || '-',
      x.ecartsResolus || '-',
      x.type === 'AVENANT'
        ? `${x.documentsMisAJour || '-'}\nCommuniqué le ${x.dateCommunication || '-'}${x.communiqueA ? ` à ${x.communiqueA}` : ''}`
        : '-'
    ]) : [['-', 'Aucun contrat ni avenant enregistré', '-', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [217, 119, 6], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7, cellPadding: 2 },
    columnStyles: { 1: { cellWidth: 14 }, 4: { cellWidth: 20 } }
  });

  // ANNEXE T — CONSTATS D'AUDIT (seulement depuis la salle d'audit)
  if (options.constats) {
    const listeConstats = options.constats.slice().sort((a, b) =>
      (RANG_CONSTAT[a.type] ?? 9) - (RANG_CONSTAT[b.type] ?? 9) || (b.date || '').localeCompare(a.date || ''));
    enteteAnnexe("ANNEXE T — CONSTATS D'AUDIT ET SUITE DONNÉE (§9.2 / §10.2)",
      `Constats notés dans la salle d'audit, du plus grave au moins grave — ${listeConstats.length} constat(s)`);
    autoTable(doc, {
      startY: 32,
      head: [['DATE ET CONTEXTE', 'TYPE', 'NORME ET CLAUSE', 'SITE', 'CONSTAT', 'SUITE DONNÉE']],
      body: listeConstats.length > 0 ? listeConstats.map(c => [
        `${c.date}\n${LIB_CONTEXTE_AUDIT[c.contexte] || c.contexte}`,
        LIB_TYPE_CONSTAT[c.type] || c.type,
        `${LIB_NORME[c.norme] || c.norme}\n§${numeroClauseDe(c.clauseId)}`,
        c.site === 'TOUS' ? 'Tous les sites' : c.site,
        `${c.description}${c.remplaceId ? '\n(remplace un constat erroné)' : ''}`,
        suiteConstat(c, listeConstats)
      ]) : [['-', '-', '-', '-', 'Aucun constat enregistré', '-']],
      theme: 'striped',
      headStyles: { fillColor: [153, 27, 27], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 7, cellPadding: 2 },
      columnStyles: { 0: { cellWidth: 24 }, 1: { cellWidth: 18 }, 2: { cellWidth: 24 }, 3: { cellWidth: 16 }, 5: { cellWidth: 36 } },
      didParseCell: (d: any) => {
        if (d.section === 'body' && listeConstats[d.row.index] && listeConstats.some(x => x.remplaceId === listeConstats[d.row.index].id)) {
          d.cell.styles.textColor = [148, 163, 184]; d.cell.styles.fontStyle = 'italic';
        }
      }
    });
  }

  // -------------------------------------------------------------
  // PAGE FINALE — DÉCLARATION OFFICIELLE ET SIGNATURES
  // -------------------------------------------------------------
  doc.addPage();

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ENGAGEMENT DE DIRECTION & ATTESTATION D'AUDITABILITÉ", 14, 20);

  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.8);
  doc.line(14, 24, 196, 24);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const declarationText = [
    "La Direction Générale et l'ensemble de l'encadrement technique d'HydroMines attestent que le présent dossier regroupe",
    "l'intégralité des enregistrements, preuves d'auditabilité et données opérationnelles requises par les normes :",
    "• ISO 45001:2018 (Systèmes de management de la santé et de la sécurité au travail)",
    "• ISO 14001:2026 (Systèmes de management environnemental)",
    "• ISO 9001:2026 (Systèmes de management de la qualité)",
    "",
    "HydroMines réaffirme sa politique d'Excellence Opérationnelle et son engagement absolu envers la culture 'Zéro Accident'.",
    "Chaque travailleur, salarié ou sous-traitant minier, dispose du droit de retrait sans représailles en cas de danger grave et imminent.",
    "Ce dossier constitue la preuve formelle mise à disposition de l'organisme certificateur pour la tenue de la mission d'audit."
  ];
  let decY = 32;
  declarationText.forEach(line => {
    doc.text(line, 14, decY);
    decY += 4.5;
  });

  // 3 Signature Boxes
  const sigBoxY = 85;
  const sigBoxW = 56;
  const sigBoxH = 65;

  // Box 1: Responsable SMI / Expert HSE
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(14, sigBoxY, sigBoxW, sigBoxH, 3, 3, 'FD');
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.5);
  doc.roundedRect(14, sigBoxY, sigBoxW, sigBoxH, 3, 3, 'D');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("RESPONSABLE SMI / EXPERT HSE", 17, sigBoxY + 7);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text("Validation de conformité", 17, sigBoxY + 12);
  doc.text(`Date : ${dateStr}`, 17, sigBoxY + 18);
  doc.text("Signature & Cachet :", 17, sigBoxY + 25);

  // Box 2: Directeur des Exploitations Minières
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(77, sigBoxY, sigBoxW, sigBoxH, 3, 3, 'FD');
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.5);
  doc.roundedRect(77, sigBoxY, sigBoxW, sigBoxH, 3, 3, 'D');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("DIRECTION EXPLOITATIONS", 80, sigBoxY + 7);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text("Approbation Direction Générale", 80, sigBoxY + 12);
  doc.text(`Date : ${dateStr}`, 80, sigBoxY + 18);
  doc.text("Signature & Cachet :", 80, sigBoxY + 25);

  // Box 3: Auditeur Chef de Mission
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(140, sigBoxY, sigBoxW, sigBoxH, 3, 3, 'FD');
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.5);
  doc.roundedRect(140, sigBoxY, sigBoxW, sigBoxH, 3, 3, 'D');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 46);
  doc.text("ORGANISME CERTIFICATEUR", 143, sigBoxY + 7);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text("Auditeur Chef de Mission", 143, sigBoxY + 12);
  doc.text("Visa & Recommandation :", 143, sigBoxY + 18);

  // -------------------------------------------------------------
  // FOOTER & PAGE NUMBERS ON EVERY PAGE
  // -------------------------------------------------------------
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    // Header bar on pages 2+
    if (i > 1) {
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text("HYDROMINES HSE · DOSSIER D'AUDIT CERTIFICATION ISO", 14, 10);
      doc.setFont('helvetica', 'normal');
      doc.text(`${siteLabel} · ${selectedMois}`, 196, 10, { align: 'right' });
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(14, 12, 196, 12);
    }

    // Footer on all pages
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`HydroMines HSE · Dossier d'Audit ISO · ${dateStr}`, 14, 287);
    doc.text(`Page ${i}/${pageCount}`, 196, 287, { align: 'right' });
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(14, 283, 196, 283);
  }

  // Save filename strictly matching rule: HydroMines_Dossier_Audit_ISO_[SITE]_[MOIS].pdf
  const cleanSiteName = site.replace(/[^a-zA-Z0-9_-]/g, '_');
  const cleanMoisName = selectedMois.replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `HydroMines_Dossier_Audit_ISO_${cleanSiteName}_${cleanMoisName}.pdf`;

  savePDFResiliently(doc, fileName);
};

// =============================================================
// RAPPORT D'AUDIT (audit blanc ou audit de l'organisme) — depuis la salle d'audit
// Pas de pourcentage, pas de nom de travailleur : des comptes de clauses et des constats.
// =============================================================
export interface RapportAuditOptions {
  titre: string;                 // ex. « Audit blanc — novembre 2026 »
  contexte: string;              // ex. « Audit blanc » (libellé déjà lisible)
  periode: string;               // ex. « du 24/11/2026 au 26/11/2026 »
  moisPreuves: string;           // mois des preuves lues, AAAA-MM
  auditeurs?: string;
  sites: string[];
  normes: string[];              // libellés, ex. « ISO 45001:2018 »
  synthese: { norme: string; complete: number; partielle: number; sans: number; total: number }[];
  constats: ConstatAudit[];
  clausesARevoir: { norme: string; clause: string; titre: string; note?: string }[];
  signataire: { nom: string; fonction: string };
}

export const generateRapportAuditPdf = async (o: RapportAuditOptions): Promise<string> => {
  await ensureLogoLoaded();
  const doc: any = new ResolvedjsPDF('portrait', 'mm', 'a4');
  const aujourdHui = new Date().toLocaleDateString('fr-FR');
  const NUIT: [number, number, number] = [26, 26, 46];
  const OR: [number, number, number] = [212, 175, 55];
  const GRIS: [number, number, number] = [100, 116, 139];

  // Page de garde
  doc.setFillColor(...NUIT); doc.rect(0, 0, 210, 52, 'F');
  doc.setFillColor(...OR); doc.rect(0, 48, 210, 4, 'F');
  const logo = getSidebarLogoBase64();
  if (logo && logo.startsWith('data:image/')) { try { doc.addImage(logo, 'PNG', 14, 10, 30, 20); } catch { /* logo facultatif */ } }
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(...OR); doc.text('HYDROMINES HSE', 48, 24);
  doc.setFontSize(9); doc.setTextColor(255, 255, 255); doc.text("SYSTÈME DE MANAGEMENT INTÉGRÉ · RAPPORT D'AUDIT", 48, 32);

  doc.setFontSize(22); doc.setTextColor(...NUIT);
  doc.text(doc.splitTextToSize(o.titre, 182), 14, 76);
  doc.setFontSize(12); doc.setTextColor(...GRIS); doc.text(o.contexte, 14, 88);
  doc.setDrawColor(...OR); doc.setLineWidth(1.2); doc.line(14, 94, 196, 94);

  const infos: [string, string][] = [
    ['Période de l’audit', o.periode],
    ['Preuves lues', `mois ${o.moisPreuves}`],
    ['Sites', o.sites.join(', ') || '—'],
    ['Normes', o.normes.join(' · ') || '—'],
    ['Auditeur(s)', o.auditeurs?.trim() || '—'],
    ['Rapport émis le', aujourdHui],
  ];
  autoTable(doc, {
    startY: 102, body: infos, theme: 'plain',
    styles: { fontSize: 10, cellPadding: 2.5, textColor: NUIT },
    columnStyles: { 0: { cellWidth: 48, textColor: GRIS }, 1: { fontStyle: 'bold' } },
  });
  doc.setFontSize(8.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...GRIS);
  doc.text(doc.splitTextToSize("Ce rapport reprend l'état des preuves enregistrées dans la plateforme et les constats notés pendant l'audit. "
    + "L'état d'une clause est le plus faible des sites audités. La décision de certification appartient à l'organisme certificateur.", 182), 14, 250);

  // 1. Synthèse
  doc.addPage();
  const titreSection = (t: string, y = 22) => {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(...NUIT); doc.text(t, 14, y);
    doc.setDrawColor(...OR); doc.setLineWidth(0.6); doc.line(14, y + 3, 196, y + 3);
    return y + 9;
  };
  const yApres = () => ((doc as any).lastAutoTable?.finalY ?? 30) + 12;
  const suiteSi = (y: number) => { if (y > 250) { doc.addPage(); return 22; } return y; };

  let y = titreSection('1. Synthèse par norme');
  autoTable(doc, {
    startY: y,
    head: [['NORME', 'PREUVES COMPLÈTES', 'PREUVES PARTIELLES', 'SANS PREUVE', 'CLAUSES']],
    body: o.synthese.map(s => [s.norme, String(s.complete), String(s.partielle), String(s.sans), String(s.total)]),
    theme: 'grid', headStyles: { fillColor: NUIT, textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 9, cellPadding: 2.5, halign: 'center' }, columnStyles: { 0: { halign: 'left', fontStyle: 'bold' } },
  });

  const actifs = o.constats.filter(c => !o.constats.some(x => x.remplaceId === c.id))
    .sort((a, b) => (RANG_CONSTAT[a.type] ?? 9) - (RANG_CONSTAT[b.type] ?? 9) || (a.date || '').localeCompare(b.date || ''));
  const compte = (t: string) => actifs.filter(c => c.type === t).length;
  y = suiteSi(yApres());
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(...NUIT);
  doc.text(`Constats retenus : ${compte('NC_MAJEURE')} NC majeure(s), ${compte('NC_MINEURE')} NC mineure(s), `
    + `${compte('OBSERVATION')} observation(s), ${compte('PISTE')} piste(s) d'amélioration.`, 14, y);

  // 2. Constats, du plus grave au moins grave
  y = titreSection('2. Constats', suiteSi(y + 14));
  autoTable(doc, {
    startY: y,
    head: [['TYPE', 'NORME ET CLAUSE', 'SITE', 'CONSTAT', 'DATE']],
    body: actifs.length > 0 ? actifs.map(c => [
      LIB_TYPE_CONSTAT[c.type] || c.type, `${LIB_NORME[c.norme] || c.norme}\n§${numeroClauseDe(c.clauseId)}`,
      c.site === 'TOUS' ? 'Tous les sites' : c.site, c.description, c.date,
    ]) : [['—', '—', '—', 'Aucun constat noté pendant cet audit', '—']],
    theme: 'striped', headStyles: { fillColor: [153, 27, 27], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 2 },
    columnStyles: { 0: { cellWidth: 24, fontStyle: 'bold' }, 1: { cellWidth: 28 }, 2: { cellWidth: 20 }, 4: { cellWidth: 20 } },
  });

  // 3. Actions correctives (NC seulement)
  const nc = actifs.filter(c => c.type === 'NC_MAJEURE' || c.type === 'NC_MINEURE');
  y = titreSection('3. Actions correctives', suiteSi(yApres()));
  autoTable(doc, {
    startY: y,
    head: [['NON-CONFORMITÉ', 'NORME ET CLAUSE', 'SUITE DONNÉE']],
    body: nc.length > 0 ? nc.map(c => [`${LIB_TYPE_CONSTAT[c.type]} — ${c.site === 'TOUS' ? 'tous les sites' : c.site}`,
      `${LIB_NORME[c.norme] || c.norme} §${numeroClauseDe(c.clauseId)}`, suiteConstat(c, o.constats)])
      : [['Aucune non-conformité', '—', '—']],
    theme: 'striped', headStyles: { fillColor: NUIT, textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 2 }, columnStyles: { 0: { cellWidth: 52 }, 1: { cellWidth: 44 } },
  });

  // 4. Clauses à revoir (plan de visite)
  y = titreSection('4. Clauses à revoir', suiteSi(yApres()));
  autoTable(doc, {
    startY: y,
    head: [['NORME', 'CLAUSE', 'NOTE DE L’AUDITEUR']],
    body: o.clausesARevoir.length > 0 ? o.clausesARevoir.map(c => [c.norme, `§${c.clause} ${c.titre}`, c.note || '—'])
      : [['—', 'Aucune clause marquée « à revoir »', '—']],
    theme: 'striped', headStyles: { fillColor: [180, 83, 9], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 2 }, columnStyles: { 0: { cellWidth: 30 }, 1: { cellWidth: 80 } },
  });

  // 5. Signature (nom et fonction tapés à chaque rapport)
  y = yApres();
  if (y > 230) { doc.addPage(); y = 22; }
  y = titreSection('5. Validation', y);
  doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.4); doc.roundedRect(14, y, 182, 42, 3, 3, 'D');
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...GRIS);
  doc.text('Établi par', 20, y + 9); doc.text('Date', 120, y + 9); doc.text('Signature', 120, y + 24);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...NUIT);
  doc.text(doc.splitTextToSize(o.signataire.nom, 90), 20, y + 17);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
  doc.text(doc.splitTextToSize(o.signataire.fonction, 90), 20, y + 25);
  doc.text(aujourdHui, 120, y + 17);

  // En-tête et pied sur chaque page, avec la date du rapport
  const n = doc.internal.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    if (i > 1) {
      doc.setFontSize(7.5); doc.setFont('helvetica', 'bold'); doc.setTextColor(...GRIS);
      doc.text("HYDROMINES HSE · RAPPORT D'AUDIT", 14, 10);
      doc.setFont('helvetica', 'normal'); doc.text(o.contexte, 196, 10, { align: 'right' });
      doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.3); doc.line(14, 12, 196, 12);
    }
    doc.setFontSize(7.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...GRIS);
    doc.text(`Rapport d'audit · émis le ${aujourdHui}`, 14, 287);
    doc.text(`Page ${i}/${n}`, 196, 287, { align: 'right' });
    doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.3); doc.line(14, 283, 196, 283);
  }

  const d = new Date();
  const jour = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nom = `HydroMines_Rapport_Audit_${o.contexte.replace(/[^a-zA-Z0-9_-]+/g, '_')}_${jour}.pdf`;
  savePDFResiliently(doc, nom);
  return nom;
};
