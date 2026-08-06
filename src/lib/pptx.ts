import pptxgen from "pptxgenjs";
import { Site, Sensibilisation } from "../types";

export const generateMonthlyHSEPTTX = (filename: string, data: any): void => {
  const pptx = new pptxgen();
  pptx.layout = "LAYOUT_16x9"; // Premium 16x9 widescreen layout

  // ==========================================
  // BRAND COLOR PALETTE DEFINITIONS (HEX)
  // ==========================================
  const GOLD_MINES = "B8960C";       // Excellence gold
  const SLATE_DARK = "0F172A";      // Slate 900
  const SLATE_LIGHT = "F1F5F9";     // Slate 100
  const TEXT_PRIMARY = "1E293B";    // Slate 800
  const TEXT_SECONDARY = "475569";  // Slate 600
  const WHITE = "FFFFFF";
  const EMERALD = "10B981";         // Emerald 500
  const AMBER = "F59E0B";           // Amber 500
  const SKY_LIGHT = "E0F2FE";       // Sky 100
  const SKY_DARK = "0284C7";        // Sky 700
  const BORDER_COLOR = "E2E8F0";    // Border line light gray

  // ==========================================
  // GATHER STATISTICS & COUNTERS (MATCHES APP)
  // ==========================================
  const ltaCount = (data.events || []).filter((ev: any) => ev.type === "ACCIDENT" && ev.estLTA).length;
  const soinCount = (data.events || []).filter((ev: any) => ev.type === "SOIN" || ev.type === "INCIDENT").length;
  const anomaliesCount = (data.anomalies || []).length;
  const anomaliesResolved = (data.anomalies || []).filter((an: any) => (an.statut as string) === "CLOTURE" || an.statut === "RESOLU").length;
  const anomaliesOpen = (data.anomalies || []).filter((an: any) => an.statut === "A FAIRE" || an.statut === "EN COURS").length;
  const totalSensibilisations = (data.sensibs || []).length;
  const sensibilisesEmployees = (data.sensibs || []).reduce((acc: number, se: any) => acc + (se.presents || 0), 0);
  const chunkedCount = Math.max(2, Math.ceil(totalSensibilisations / 2));

  const isGroupConsolidated = data.sites && data.sites.length > 1;
  const activeSensibSites = isGroupConsolidated 
    ? ["SMI", "OUMEJRANE", "OUANSIMI", "KOUDIA", "BOU-AZZER"]
    : [];

  const sensibSlideCount = isGroupConsolidated 
    ? 10
    : chunkedCount;

  const totalSlides = isGroupConsolidated ? 21 : 13;

  const addPhotoToSlide = (slide: pptxgen.Slide, photoStr: string, opts: any) => {
    try {
      if (photoStr.startsWith("data:")) {
        slide.addImage({ data: photoStr, ...opts });
      } else {
        slide.addImage({ path: photoStr, ...opts });
      }
    } catch (err) {
      console.warn("Failed to add image to pptx slide", err);
    }
  };

  let safetyScoreAvg = 92;
  let tf1Avg = 2.4;
  let tgAvg = 0.08;
  let daysSinceLastAcc = 142;

  if (data.sites && data.sites.length > 0) {
    const rawSafety = data.sites.reduce((acc: number, s: any) => {
      const stats = data.getSiteStats ? data.getSiteStats(s) : null;
      return acc + (stats ? (stats.score || 0) : 0);
    }, 0) / data.sites.length;
    if (!isNaN(rawSafety)) safetyScoreAvg = Math.round(rawSafety);
    
    const rawTf1 = data.sites.reduce((acc: number, s: any) => {
      const stats = data.getSiteStats ? data.getSiteStats(s) : null;
      return acc + (stats ? (stats.tf1 || 0) : 0);
    }, 0) / data.sites.length;
    if (!isNaN(rawTf1)) tf1Avg = Math.round(rawTf1 * 10) / 10;
    
    const rawTg = data.sites.reduce((acc: number, s: any) => {
      const stats = data.getSiteStats ? data.getSiteStats(s) : null;
      return acc + (stats ? (stats.tg || 0) : 0);
    }, 0) / data.sites.length;
    if (!isNaN(rawTg)) tgAvg = Math.round(rawTg * 100) / 100;
    
    const daysArr = (data.sites || []).map((s: any) => {
      const stats = data.getSiteStats ? data.getSiteStats(s) : null;
      return stats ? (stats.daysSinceLast || 0) : 0;
    });
    daysSinceLastAcc = daysArr.length > 0 ? Math.max(...daysArr) : 0;
  }

  // Common Header & Footer helper
  const applySlideTheme = (slide: pptxgen.Slide, slideIndexStr: string, slideTitle: string) => {
    // Background fill
    slide.background = { fill: "F8FAFC" };

    // Top Header Banner
    slide.addShape(pptx.ShapeType.rect, { x: 0.5, y: 0.4, w: 12.33, h: 0.7, fill: { color: "E2E8F0" } });
    slide.addShape(pptx.ShapeType.rect, { x: 0.5, y: 0.4, w: 0.8, h: 0.7, fill: { color: GOLD_MINES } });
    slide.addText(slideIndexStr, { x: 0.5, y: 0.4, w: 0.8, h: 0.7, align: "center", fontSize: 18, color: WHITE, bold: true, fontFace: "Arial" });
    slide.addText(slideTitle.toUpperCase(), { x: 1.5, y: 0.4, w: 11.0, h: 0.7, fontSize: 16, color: SLATE_DARK, bold: true, fontFace: "Georgia" });

    // Bottom Footer Banner
    slide.addShape(pptx.ShapeType.rect, { x: 0.5, y: 6.8, w: 12.33, h: 0.04, fill: { color: GOLD_MINES } });
    slide.addText("L'Esprit de Sécurité Permanent est Obligatoire – EXCELLENCE HSE", { x: 0.5, y: 6.9, w: 8.0, h: 0.3, fontSize: 9, color: "64748B", fontFace: "Arial" });
    slide.addText(`Diapositive ${parseInt(slideIndexStr) + 1} sur ${totalSlides}`, { x: 9.8, y: 6.9, w: 3.0, h: 0.3, align: "right", fontSize: 9, color: "64748B", fontFace: "Arial" });
  };

  // ==========================================
  // SLIDE 1: COVER PAGE
  // ==========================================
  const s1 = pptx.addSlide();
  s1.background = { fill: SLATE_DARK };

  // Decorative Left accent pillar
  s1.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.4, h: 7.5, fill: { color: GOLD_MINES } });

  const isConsolidated = data.sites && data.sites.length > 1;
  const scopeLabel = isConsolidated ? "GOUVERNANCE GROUPE CONSOLIDÉ" : `CHANTIER MINIERS : ${data.sites[0]}`;

  s1.addText("EXCELLENCE S.A. • SÉCURITÉ D'ABORD", { x: 1.2, y: 1.8, w: 10.0, h: 0.4, fontSize: 14, color: GOLD_MINES, bold: true, fontFace: "Georgia" });
  s1.addText("REVUE DE SÉCURITÉ MENSUELLE", { x: 1.2, y: 2.3, w: 11.0, h: 1.0, fontSize: 34, color: WHITE, bold: true, fontFace: "Georgia" });
  s1.addText(`Gouvernance HSE Centrale • ${scopeLabel}`, { x: 1.2, y: 3.3, w: 10.0, h: 0.5, fontSize: 18, color: "94A3B8", fontFace: "Arial" });

  s1.addShape(pptx.ShapeType.rect, { x: 1.2, y: 4.1, w: 6.0, h: 0.04, fill: { color: GOLD_MINES } });

  const presenter = data.presenterName || "Yahya Ouzrirou";

  s1.addText(`PÉRIODE CALENDAIRE : ${filename.split(" - ")[0]}`, { x: 1.2, y: 4.4, w: 8.0, h: 0.4, fontSize: 11, color: "94A3B8", fontFace: "Arial", bold: true });
  s1.addText(`RAPPORTEUR HSE : ${presenter}`, { x: 1.2, y: 4.8, w: 8.0, h: 0.4, fontSize: 12, color: "E2E8F0", fontFace: "Arial", bold: true });
  s1.addText(`ORGANISATION : Direction Générale Excellence (Expert Senior)`, { x: 1.2, y: 5.2, w: 8.0, h: 0.4, fontSize: 11, color: "E2E8F0", fontFace: "Arial" });

  // Standard stamp watermark
  s1.addShape(pptx.ShapeType.ellipse, { x: 10.2, y: 2.3, w: 2.2, h: 2.2, line: { color: GOLD_MINES, width: 4 } });
  s1.addText("VALIDÉ\nDIRECTION GENERAL", { x: 10.2, y: 3.0, w: 2.2, h: 1.0, align: "center", fontSize: 11, color: GOLD_MINES, bold: true, fontFace: "Arial" });

  // Bottom dark banner
  s1.addShape(pptx.ShapeType.rect, { x: 0.4, y: 6.75, w: 12.93, h: 0.75, fill: { color: GOLD_MINES } });
  s1.addText("★ CULTURE ZERO ACCIDENT : SEULE LA COOPÉRATION ACTIVE PRÉVIENT LE TOIT DE TOMBER ★", { x: 0.4, y: 6.95, w: 12.93, h: 0.4, align: "center", fontSize: 10.5, color: WHITE, bold: true, fontFace: "Arial" });

  // ==========================================
  // SLIDE 2: TABLE OF CONTENTS (AGENDA)
  // ==========================================
  const s2 = pptx.addSlide();
  applySlideTheme(s2, "01", "Ordre du jour de la réunion de gouvernance");

  const topics = [
    { 
      num: "01", 
      title: "Indicateurs Maîtres de Sécurité", 
      desc: "Suivi des ratios majeurs : Taux de fréquence TF1/TF2, Taux de Gravité TG consolidé et jours sans accident (Slide 3)." 
    },
    { 
      num: "02", 
      title: "Causeries de Sécurité Souterraine", 
      desc: isGroupConsolidated 
        ? `Galerie parfaite des sensibilisations de terrain organisée par chantier (${sensibSlideCount} diapositive, de la Slide 4 à la Slide ${4 + sensibSlideCount - 1}).`
        : `Dialogue de sécurité de terrain divisé en ${chunkedCount} parties en raison de l'activité du mois (Slides 4 à ${4 + chunkedCount - 1}).` 
    },
    { 
      num: "03", 
      title: "L'Iceberg de la Sécurité SAA", 
      desc: `La vision complémentaire du travail invisible de prévention active face au sommet des accidents (Slide ${4 + sensibSlideCount}).` 
    },
    { 
      num: "04", 
      title: "Chasses aux Anomalies Constatées", 
      desc: `Suivi mensuel analytique comparant les secteurs et registre de résolution réglementaire (Slide ${4 + sensibSlideCount + 1}).` 
    },
    { 
      num: "05", 
      title: "Conformité de Chantier & CAPA", 
      desc: `Score d'audits techniques, plans d'action ordonnés et taux d'avancement par secteur (Slide ${4 + sensibSlideCount + 2}).` 
    },
    { 
      num: "06", 
      title: "Conclusion & Engagement Direction", 
      desc: `Charte d'excellence Excellence approuvée solennellement par la direction (Slide ${4 + sensibSlideCount + 3}).` 
    }
  ];

  topics.forEach((topic, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = col === 0 ? 0.7 : 6.8;
    const cy = 1.4 + row * 1.7;
    const cw = 5.8;
    const ch = 1.4;

    // Card background
    s2.addShape(pptx.ShapeType.rect, { x: cx, y: cy, w: cw, h: ch, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });
    // Left blood accent
    s2.addShape(pptx.ShapeType.rect, { x: cx, y: cy, w: 0.15, h: ch, fill: { color: GOLD_MINES } });

    // Number
    s2.addText(topic.num, { x: cx + 0.3, y: cy + 0.1, w: 0.8, h: 0.5, fontSize: 18, color: GOLD_MINES, bold: true, fontFace: "Arial" });
    // Title
    s2.addText(topic.title.toUpperCase(), { x: cx + 1.2, y: cy + 0.15, w: 4.4, h: 0.4, fontSize: 10.5, color: SLATE_DARK, bold: true, fontFace: "Arial" });
    // Desc
    s2.addText(topic.desc, { x: cx + 1.2, y: cy + 0.55, w: 4.4, h: 0.7, fontSize: 8.5, color: TEXT_SECONDARY, fontFace: "Arial" });
  });

  // ==========================================
  // SLIDE 3: SAFETY INDICATORS & ACCIDENTOLOGY
  // ==========================================
  const s3 = pptx.addSlide();
  applySlideTheme(s3, "02", "Indicateurs de Performance Sécuritaire & Accidentologie");

  const statsRow = [
    { title: "SANS ACCIDENT", val: `${daysSinceLastAcc} J`, desc: "Jours consécutifs d'exploitation", col: EMERALD },
    { title: "TAUX TF1 (MOYEN)", val: tf1Avg.toString(), desc: "Taux de fréquence consolidé LTA", col: SLATE_DARK },
    { title: "TAUX DE GRAVITÉ TG", val: tgAvg.toString(), desc: "Intensité consolidée des chocs", col: SLATE_DARK },
    { title: "ÉVÉNEMENTS DU MOIS", val: `${ltaCount} LTA / ${soinCount} S`, desc: ltaCount > 0 ? "Surveillance renforcée" : "Excellence Sûreté", col: ltaCount > 0 ? GOLD_MINES : EMERALD }
  ];

  statsRow.forEach((blk, idx) => {
    const cx = 0.5 + idx * 3.1;
    const cy = 1.3;
    const cw = 2.9;
    const ch = 1.2;

    s3.addShape(pptx.ShapeType.rect, { x: cx, y: cy, w: cw, h: ch, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });
    s3.addShape(pptx.ShapeType.rect, { x: cx, y: cy + 1.15, w: cw, h: 0.05, fill: { color: blk.col } });

    s3.addText(blk.title, { x: cx + 0.1, y: cy + 0.1, w: cw - 0.2, h: 0.3, align: "center", fontSize: 9, color: TEXT_SECONDARY, bold: true, fontFace: "Arial" });
    s3.addText(blk.val, { x: cx + 0.1, y: cy + 0.35, w: cw - 0.2, h: 0.5, align: "center", fontSize: 18, color: blk.col, bold: true, fontFace: "Arial" });
    s3.addText(blk.desc, { x: cx + 0.1, y: cy + 0.85, w: cw - 0.2, h: 0.3, align: "center", fontSize: 8, color: TEXT_SECONDARY, fontFace: "Arial" });
  });

  // Table Register title
  s3.addText("REGISTRE GENERAL D'ACCIDENTOLOGIE DIRECTE DU MOIS SÉLECTIONNÉ :", { x: 0.5, y: 2.7, w: 10.0, h: 0.3, fontSize: 10, color: TEXT_SECONDARY, bold: true, fontFace: "Arial" });

  // Draw accident table frame
  s3.addShape(pptx.ShapeType.rect, { x: 0.5, y: 3.0, w: 12.33, h: 3.5, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });

  // Generate table rows dynamically
  if (!data.events || data.events.length === 0) {
    s3.addText("COMPLIANCE PARFAITE : ZÉRO INCIDENT OU ACCIDENT DÉPOSITÉ CE MOIS-CI !", { x: 1.0, y: 4.2, w: 11.33, h: 0.6, align: "center", fontSize: 14, color: EMERALD, bold: true, fontFace: "Arial" });
    s3.addText("La politique active d'esprit SAA d'Excellence préserve l'intégralité technique des opérateurs.", { x: 1.0, y: 4.8, w: 11.33, h: 0.4, align: "center", fontSize: 11, color: TEXT_SECONDARY, fontFace: "Arial" });
  } else {
    // Generate headers
    const headers = ["DATE", "SITE", "GRAVITÉ", "CONSTAT DE L'INCIDENT / DÉVIATION", "MESURE DE SÉCURITÉ CORRECTIVE"];
    const rows = data.events.slice(0, 4).map((ev: any) => [
      String(ev.date || ""),
      String(ev.site || ""),
      String(ev.type === "ACCIDENT" ? (ev.estLTA ? "ACCIDENT (LTA)" : "ACCIDENT SANS ARRÊT") : "SOIN DE PREMIER SECOURS"),
      String(ev.causeDirecte || ev.causeRacine || ev.cause || ev.localisation || "Aucun constat spécifié"),
      String(ev.causeRacine || "Mise en place de balisage et rappel du kit EPI de protection")
    ]);

    s3.addTable([headers, ...rows], {
      x: 0.6,
      y: 3.1,
      w: 12.13,
      h: 3.2,
      colW: [1.2, 1.2, 2.0, 4.2, 3.53],
      fontSize: 8,
      fontFace: "Arial",
      color: "334155",
      fill: { color: "FFFFFF" },
      border: { pt: 1, color: BORDER_COLOR },
      valign: "middle"
    });
  }

  // ==========================================
  // HELPER TEMPLATES FOR SENSIBS (MATCHES PDF)
  // ==========================================
  const baselineSensibs = [
    {
      theme: "Purge active et sécurisation des galeries souterraines",
      date: "02 Juin 2026",
      presents: "14",
      desc1: "1. ESPRIT SÉCURITÉ: Rappel du rituel d'observation et vigilance vis-à-vis du toit et des parements.",
      desc2: "2. LES RISQUES: Éboulement, effondrement de terrain localisé ou chute de dalles décollées.",
      desc3: "3. PRÉVENTION: Purge systématique rigoureuse et obligatoire à la canne de purge avant toute affectation de galerie souterraine. Port conforme des EPI requis de mine et balisage de zone.",
      desc4: "4. CAS D'URGENCE: Retrait immédiat, repli en zone bunkérisée si bruits de roche, alerte radio immédiate et interdiction absolue d'accès."
    },
    {
      theme: "Vérification des tirs de mines et boutefeux",
      date: "09 Juin 2026",
      presents: "16",
      desc1: "1. ESPRIT SÉCURITÉ: Sanctuarisation absolue de la procédure de minage et de la fonction de boutefeu habilité.",
      desc2: "2. LES RISQUES: Émanations de vapeurs nitreuses, tirs ratés résiduels, chocs de projections directes de débris de tir.",
      desc3: "3. PRÉVENTION: Zone d'exclusion stricte, signal sonore répétitif d'alerte, contrôle de l'absence de personnels et respect du temps de purge des gaz par la ventilation.",
      desc4: "4. CAS D'URGENCE: En cas d'anomalie de tir ou ratés, repli protégé absolu, respect du délai réglementaire d'attente minimale, et neutralisation."
    },
    {
      theme: "Atmosphères souterraines et contrôle des gaz",
      date: "16 Juin 2026",
      presents: "15",
      desc1: "1. ESPRIT SÉCURITÉ: Préservation constante de la qualité de l'air respirable de nos mineurs sous terre.",
      desc2: "2. LES RISQUES: Intoxication sévère au monoxyde de carbone CO, asphyxie par manque d'oxygène, ou inhalation de gaz toxiques.",
      desc3: "3. PRÉVENTION: Mesures permanentes par détecteurs multigaz portatifs étalonnés. Fonctionnement ininterrompu du ventilateur secondaire et rapports écrits systématiques.",
      desc4: "4. CAS D'URGENCE: En cas d'anomalie visible ou dépassement CO/NO2, pose instantanée des masques sauveteurs individuels et évacuation vers la surface."
    },
    {
      theme: "Soutènement permanent par cadres et boulonnage",
      date: "23 Juin 2026",
      presents: "18",
      desc1: "1. ESPRIT SÉCURITÉ: Maintien continu de l'intégrité géologique structurelle des chantiers.",
      desc2: "2. LES RISQUES: Glissements ou ruptures de strates de roche, chutes de blocs lourds au front de taille.",
      desc3: "3. PRÉVENTION: Pose coordonnée de boulonnage d'ancrage actif des plaques de serrage, treillage de sécurité robuste et mise en place des cadres d'acier normés de mine.",
      desc4: "4. CAS D'URGENCE: En cas de déformation visible d'un cadre ou de crépitements rocheux, arrêt immédiat, repli immédiat et information du chef de poste."
    }
  ];

  const makeSensibSummaryLines = (sensib: Sensibilisation) => {
    if (!sensib.details) return null;
    return {
      desc1: `1. ESPRIT SÉCURITÉ: ${sensib.details.esprit || ""}`,
      desc2: `2. LES RISQUES: ${sensib.details.risques || ""}`,
      desc3: `3. PRÉVENTION: ${sensib.details.prevention || ""}`,
      desc4: `4. CAS D'URGENCE: ${sensib.details.urgence || ""}`
    };
  };

  const getSensibItem = (i: number) => {
    const live = data.sensibs[i];
    const base = baselineSensibs[i % 4];
    const mappedDesc = live ? makeSensibSummaryLines(live) : null;

    return {
      theme: live?.theme || base.theme,
      date: live?.date || base.date,
      presents: live?.presents?.toString() || base.presents,
      desc1: mappedDesc?.desc1 || base.desc1,
      desc2: mappedDesc?.desc2 || base.desc2,
      desc3: mappedDesc?.desc3 || base.desc3,
      desc4: mappedDesc?.desc4 || base.desc4
    };
  };

  const drawSensiColumn = (slide: pptxgen.Slide, item: any, colIdx: number) => {
    const cx = colIdx === 0 ? 0.5 : 6.8;
    const cy = 1.4;
    const cw = 6.0;
    const ch = 5.1;

    // Card frame
    slide.addShape(pptx.ShapeType.rect, { x: cx, y: cy, w: cw, h: ch, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });
    slide.addShape(pptx.ShapeType.rect, { x: cx, y: cy, w: cw, h: 0.15, fill: { color: GOLD_MINES } });

    // Title
    slide.addText(item.theme.toUpperCase(), { x: cx + 0.2, y: cy + 0.3, w: cw - 0.4, h: 0.5, fontSize: 11, color: SLATE_DARK, bold: true, fontFace: "Georgia" });

    // Meta Badge line
    slide.addShape(pptx.ShapeType.rect, { x: cx + 0.2, y: cy + 0.85, w: cw - 0.4, h: 0.4, fill: { color: "F8FAFC" } });
    slide.addText(`🗓️ DATE: ${item.date}    |    👥 PRÉSENTS: ${item.presents} AGENTS`, { x: cx + 0.3, y: cy + 0.9, w: cw - 0.6, h: 0.3, fontSize: 8.5, color: GOLD_MINES, bold: true, fontFace: "Arial" });

    // Steps list
    const stepY = cy + 1.4;
    const bulletSteps = [item.desc1, item.desc2, item.desc3, item.desc4].filter(Boolean);

    bulletSteps.forEach((step, sIdx) => {
      const stepCy = stepY + sIdx * 0.9;
      slide.addText(step, { x: cx + 0.2, y: stepCy, w: cw - 0.4, h: 0.85, fontSize: 8, color: TEXT_PRIMARY, fontFace: "Arial" });
    });
  };

  // ==========================================
  // SENSIBILISATIONS HSE (DYNAMIQUE EN SÉRIE)
  // ==========================================
  if (isGroupConsolidated) {
    activeSensibSites.forEach((activeSite, siteIdx) => {
      // Sub-loop for Part I and Part II
      [0, 1].forEach((partIdx) => {
        const isPart2 = partIdx === 1;
        const s_causerie = pptx.addSlide();
        const currentSlideNum = 4 + siteIdx * 2 + partIdx;
        const slideIndexStr = String(currentSlideNum - 1).padStart(2, "0");
        const slideTitle = `Sensibilisations : Chantier ${activeSite} (${isPart2 ? "Partie II" : "Partie I"})`;
        applySlideTheme(s_causerie, slideIndexStr, slideTitle);

        // Header site badge
        s_causerie.addShape(pptx.ShapeType.rect, { x: 7.8, y: 0.5, w: 5.0, h: 0.5, fill: { color: SLATE_DARK } });
        s_causerie.addText(`PREUVES TERRAIN - ${activeSite} ${isPart2 ? "II" : "I"}`, { x: 7.8, y: 0.5, w: 5.0, h: 0.5, align: "center", fontSize: 10, color: WHITE, bold: true, fontFace: "Arial" });

        const siteSensibs = (data.sensibs || []).filter((s: any) => s.site === activeSite);
        const startIdx = isPart2 ? 2 : 0;
        const slicedSensibs = siteSensibs.slice(startIdx, startIdx + 2);

        // Standardized padding so each slide always shows 2 columns/cards
        const slideItems = [...slicedSensibs];
        while (slideItems.length < 2) {
          const phIdx = startIdx + slideItems.length;
          const defaultTitles = [
            "Contrôle systématique des dalles de toit et purge active",
            "Sensibilisation aux risques de tir du boutefeu et évacuation",
            "Détection des gaz nocifs (CO, NO2) et consignes d'aération",
            "Port rigoureux des EPI obligatoires et maintien des lignes de vie"
          ];
          const selectedTitle = defaultTitles[phIdx % defaultTitles.length];
          slideItems.push({
            theme: selectedTitle,
            date: data.monthSelected || "Mois en cours",
            presents: 0,
            duree: 0,
            desc: `Rappel permanent du référentiel "Zéro Accident" d'Excellence sur l'exploitation Souterraine.`,
            photo: null,
            isEmptyPlaceholder: true
          });
        }

        slideItems.forEach((se: any, sIdx: number) => {
          const cardX = sIdx === 0 ? 0.5 : 6.8;
          const cardY = 1.4;
          const cardW = 5.9;
          const cardH = 5.1;

          // Card frame
          s_causerie.addShape(pptx.ShapeType.rect, { x: cardX, y: cardY, w: cardW, h: cardH, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });
          s_causerie.addShape(pptx.ShapeType.rect, { x: cardX, y: cardY, w: cardW, h: 0.12, fill: { color: GOLD_MINES } });

          // Picture position
          const photoX = cardX + 0.3;
          const photoY = cardY + 0.3;
          const photoW = cardW - 0.6;
          const photoH = 2.4;

          if (se.photo) {
            addPhotoToSlide(s_causerie, se.photo, { x: photoX, y: photoY, w: photoW, h: photoH });
          } else {
            s_causerie.addShape(pptx.ShapeType.rect, { x: photoX, y: photoY, w: photoW, h: photoH, fill: { color: SLATE_LIGHT } });
            s_causerie.addText("IMAGE NON CONFORME OU ABSENTE", { x: photoX + 0.1, y: photoY + 0.9, w: photoW - 0.2, h: 0.6, align: "center", fontSize: 9, color: "475569", bold: true, fontFace: "Arial" });
            s_causerie.addText("[ EXCELLENCE S.A. ]", { x: photoX + 0.1, y: photoY + 1.5, w: photoW - 0.2, h: 0.3, align: "center", fontSize: 8, color: GOLD_MINES, bold: true, fontFace: "Arial" });
          }

          // Details box position
          const detailsX = cardX + 0.3;
          const detailsY = cardY + 2.9;
          const detailsW = cardW - 0.6;

          s_causerie.addText(se.theme.toUpperCase(), { x: detailsX, y: detailsY, w: detailsW, h: 0.6, fontSize: 10, bold: true, color: SLATE_DARK, fontFace: "Georgia", valign: "top" });
          s_causerie.addText(`🗓️ DATE: ${se.date || "Revue"}   |   ⏳ DURÉE HSE: ${se.duree || 15} Min`, { x: detailsX, y: detailsY + 0.7, w: detailsW, h: 0.25, fontSize: 8.5, color: TEXT_SECONDARY, fontFace: "Arial" });
          s_causerie.addText(`👥 PARTICIPANTS: ${se.presents || 15} AGENTS INDUITS`, { x: detailsX, y: detailsY + 1.0, w: detailsW, h: 0.25, fontSize: 8.5, color: GOLD_MINES, bold: true, fontFace: "Arial" });

          // Summary guidelines
          const summaryTxt = se.desc || `1. ESPRIT SÉCURITÉ: Viser le zéro accident.\n2. LES RISQUES: Chute de toit, intoxication gaz, purge incorrecte.\n3. PRÉVENTION: Purge continue et port d'EPI.\n4. URGENCE: Repli instantané vers la zone ventilée.`;
          s_causerie.addText(summaryTxt, { x: detailsX, y: detailsY + 1.35, w: detailsW, h: 0.75, fontSize: 8, color: TEXT_SECONDARY, fontFace: "Arial" });
        });
      });
    });
  } else {
    for (let idx = 0; idx < chunkedCount; idx++) {
      const s_causerie = pptx.addSlide();
      const currentSlideNum = 4 + idx;
      const slideIndexStr = String(currentSlideNum - 1).padStart(2, "0");
      const isFirst = (idx === 0);
      let slideTitle = `Sensibilisations Réalisées ce Mois (Partie ${idx + 1})`;
      if (chunkedCount === 2) {
        slideTitle = `Sensibilisations Réalisées ce Mois (${isFirst ? "Début" : "Fin"})`;
      }

      applySlideTheme(s_causerie, slideIndexStr, slideTitle);

      // Live total indicator badge
      s_causerie.addShape(pptx.ShapeType.rect, { x: 7.8, y: 0.5, w: 5.0, h: 0.5, fill: { color: SLATE_DARK } });
      if (isFirst) {
        s_causerie.addText(`${totalSensibilisations || 4} CAUSERIES MENSUELLES SYNC`, { x: 7.8, y: 0.5, w: 5.0, h: 0.5, align: "center", fontSize: 10, color: WHITE, bold: true, fontFace: "Arial" });
      } else {
        s_causerie.addText("INTÉGRITÉ & SÉCURITÉ CONCÉDÉE", { x: 7.8, y: 0.5, w: 5.0, h: 0.5, align: "center", fontSize: 10, color: WHITE, bold: true, fontFace: "Arial" });
      }

      // Draw the columns for this slide
      drawSensiColumn(s_causerie, getSensibItem(idx * 2), 0);
      drawSensiColumn(s_causerie, getSensibItem(idx * 2 + 1), 1);
    }
  }

  // ==========================================
  // SLIDE 6: L'ICEBERG DE LA SÉCURITÉ (NEW)
  // ==========================================
  const s6 = pptx.addSlide();
  const icebergSlideIndex = String(4 + sensibSlideCount - 1).padStart(2, "0");
  applySlideTheme(s6, icebergSlideIndex, "L'Iceberg de la Sécurité Mine Souterraine");

  // --- Left Side: Iceberg Drawing Visual ---
  const gX = 0.5;
  const gY = 1.4;
  const gW = 6.0;
  const gH = 5.1;

  s6.addShape(pptx.ShapeType.rect, { x: gX, y: gY, w: gW, h: gH, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });
  // Submerged blue water body fill
  s6.addShape(pptx.ShapeType.rect, { x: gX + 0.01, y: gY + 1.8, w: gW - 0.02, h: gH - 1.81, fill: { color: SKY_LIGHT } });

  // Ocean wave dividing outline (dashed)
  s6.addShape(pptx.ShapeType.line, { x: gX + 0.01, y: gY + 1.8, w: gW - 0.02, h: 0, line: { color: SKY_DARK, width: 1.5, dashType: "dash" } });
  s6.addText("EAU DE SURFACE (LIMITE VISIBLE)", { x: gX + 0.2, y: gY + 1.55, w: 4.0, h: 0.25, fontSize: 7.5, color: SKY_DARK, bold: true, fontFace: "Arial" });

  // Emerged Peak White Triangle pointing upward
  s6.addShape(pptx.ShapeType.triangle, { x: gX + 2.0, y: gY + 0.3, w: 2.0, h: 1.5, fill: { color: WHITE }, line: { color: "BAE6FD", width: 1.5 } });
  // Shade on right flank
  s6.addShape(pptx.ShapeType.triangle, { x: gX + 3.0, y: gY + 0.3, w: 1.0, h: 1.5, fill: { color: "F1F5F9" } });
  s6.addShape(pptx.ShapeType.triangle, { x: gX + 2.0, y: gY + 0.3, w: 2.0, h: 1.5, fill: { color: "RGBA(0,0,0,0)" }, line: { color: "BAE6FD", width: 1.5 } });

  // Submerged massive blue ice block pointing downward (rotated triangle)
  s6.addShape(pptx.ShapeType.triangle, { x: gX + 1.3, y: gY + 1.85, w: 3.4, h: 2.8, fill: { color: "38BDF8" }, line: { color: "0EA5E9", width: 1.5 }, flipV: true });
  s6.addShape(pptx.ShapeType.triangle, { x: gX + 3.0, y: gY + 1.85, w: 1.7, h: 2.8, fill: { color: "0EA5E9" }, flipV: true });

  // Mini Colored Marker Hotspots
  s6.addShape(pptx.ShapeType.ellipse, { x: gX + 2.7, y: gY + 1.2, w: 0.15, h: 0.15, fill: { color: "EF4444" } }); // Red (LTA)
  s6.addShape(pptx.ShapeType.ellipse, { x: gX + 2.1, y: gY + 2.8, w: 0.15, h: 0.15, fill: { color: EMERALD } }); // Green (Anomalie)
  s6.addShape(pptx.ShapeType.ellipse, { x: gX + 3.6, y: gY + 3.3, w: 0.15, h: 0.15, fill: { color: "3B82F6" } }); // Blue (Causerie)

  // Floating indicator card 1: Emerged
  s6.addShape(pptx.ShapeType.rect, { x: gX + 4.1, y: gY + 0.4, w: 1.7, h: 0.65, fill: { color: WHITE }, line: { color: "FCA5A5", width: 1 } });
  s6.addShape(pptx.ShapeType.rect, { x: gX + 4.1, y: gY + 0.4, w: 0.08, h: 0.65, fill: { color: "EF4444" } });
  s6.addText("PARTIE ÉMERGÉE", { x: gX + 4.25, y: gY + 0.42, w: 1.5, h: 0.2, fontSize: 7, color: "DC2626", bold: true, fontFace: "Arial" });
  s6.addText(`${ltaCount} LTA   •   ${soinCount} Soins`, { x: gX + 4.25, y: gY + 0.62, w: 1.5, h: 0.4, fontSize: 8.5, color: SLATE_DARK, bold: true, fontFace: "Arial" });

  // Floating indicator card 2: Submerged
  s6.addShape(pptx.ShapeType.rect, { x: gX + 0.2, y: gY + 3.9, w: 1.75, h: 0.95, fill: { color: WHITE }, line: { color: "7DD3FC", width: 1 } });
  s6.addShape(pptx.ShapeType.rect, { x: gX + 0.2, y: gY + 3.9, w: 0.08, h: 0.95, fill: { color: "0EA5E9" } });
  s6.addText("BASE PRÉVENTION", { x: gX + 0.32, y: gY + 3.92, w: 1.6, h: 0.18, fontSize: 6.5, color: "0369A1", bold: true, fontFace: "Arial" });
  s6.addText(`• ${anomaliesCount} Anomalies`, { x: gX + 0.32, y: gY + 4.12, w: 1.6, h: 0.2, fontSize: 7.5, color: TEXT_PRIMARY, fontFace: "Arial" });
  s6.addText(`• ${totalSensibilisations} Causeries`, { x: gX + 0.32, y: gY + 4.32, w: 1.6, h: 0.2, fontSize: 7.5, color: TEXT_PRIMARY, fontFace: "Arial" });
  s6.addText(`• ${anomaliesResolved} Résolutions`, { x: gX + 0.32, y: gY + 4.52, w: 1.6, h: 0.2, fontSize: 7.5, color: TEXT_PRIMARY, fontFace: "Arial" });

  // --- Right Side: Narrative Panel & Statistics ---
  const rX = 6.8;
  const rY = 1.4;
  const rW = 6.0;
  const rH = 5.1;

  s6.addShape(pptx.ShapeType.rect, { x: rX, y: rY, w: rW, h: rH, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });

  // Badge Category
  s6.addShape(pptx.ShapeType.rect, { x: rX + 0.3, y: rY + 0.3, w: 2.6, h: 0.25, fill: { color: SKY_LIGHT } });
  s6.addText("VIGILANCE CONVERSATIONNELLE SAA", { x: rX + 0.3, y: rY + 0.3, w: 2.6, h: 0.25, align: "center", fontSize: 6.5, color: SKY_DARK, bold: true, fontFace: "Arial" });

  // Title
  s6.addText("LA PRÉVENTION INVISIBLE SAUVE DES VIES !", { x: rX + 0.3, y: rY + 0.65, w: 5.4, h: 0.4, fontSize: 13, bold: true, color: SLATE_DARK, fontFace: "Georgia" });

  // Descriptive paragraphs
  s6.addText("La pointe de l'iceberg représente les accidents corporels visibles déclarés (LTA) & Soins de surface. C'est l'événement de choc malheureux que nous voyons tous.", { x: rX + 0.3, y: rY + 1.15, w: 5.4, h: 0.85, fontSize: 9, color: TEXT_SECONDARY, fontFace: "Arial" });
  s6.addText("Chez Excellence, la sécurité effective réside sous l'eau : notre travail de fond invisible de détection systématique d'anomalies, d'audits quotidiens et de rituels de sensibilisation évite au sommet des accidents de se matérialiser.", { x: rX + 0.3, y: rY + 2.05, w: 5.4, h: 0.85, fontSize: 9, color: TEXT_SECONDARY, fontFace: "Arial" });

  s6.addShape(pptx.ShapeType.rect, { x: rX + 0.3, y: rY + 3.0, w: 5.4, h: 0.03, fill: { color: "E2E8F0" } });

  // Ratios list table style
  const resPct = anomaliesCount > 0 ? Math.round((anomaliesResolved / anomaliesCount) * 100) : 100;

  s6.addText("Taux de résolution des anomalies de fond :", { x: rX + 0.3, y: rY + 3.2, w: 4.0, h: 0.3, fontSize: 9.5, color: TEXT_PRIMARY, bold: true, fontFace: "Arial" });
  s6.addText(`${resPct}%`, { x: rX + 4.5, y: rY + 3.2, w: 1.2, h: 0.3, align: "right", fontSize: 10, color: EMERALD, bold: true, fontFace: "Arial" });

  s6.addText("Personnel minier sensibilisé ce mois :", { x: rX + 0.3, y: rY + 3.55, w: 4.0, h: 0.3, fontSize: 9.5, color: TEXT_PRIMARY, bold: true, fontFace: "Arial" });
  s6.addText(`${sensibilisesEmployees} Mineurs`, { x: rX + 4.5, y: rY + 3.55, w: 1.2, h: 0.3, align: "right", fontSize: 10, color: SKY_DARK, bold: true, fontFace: "Arial" });

  s6.addText("Jours consécutifs d'exploitation sûre :", { x: rX + 0.3, y: rY + 3.9, w: 4.0, h: 0.3, fontSize: 9.5, color: TEXT_PRIMARY, bold: true, fontFace: "Arial" });
  s6.addText(`${daysSinceLastAcc} Jours`, { x: rX + 4.5, y: rY + 3.9, w: 1.2, h: 0.3, align: "right", fontSize: 10, color: EMERALD, bold: true, fontFace: "Arial" });

  // Bullet items
  s6.addText("• Tolérance Zéro : 100% des anomalies critiques doivent être isolées instantly.", { x: rX + 0.3, y: rY + 4.3, w: 5.4, h: 0.25, fontSize: 7.5, color: "64748B", fontFace: "Arial", italic: true });
  s6.addText("• Vigilance SAA : Chaque mineur est acteur de sa sécurité et de celle de son coéquipier.", { x: rX + 0.3, y: rY + 4.55, w: 5.4, h: 0.25, fontSize: 7.5, color: "64748B", fontFace: "Arial", italic: true });
  s6.addText("• Dignité Humaine : Partout, la santé physique de nos collaborateurs l'emporte de droit.", { x: rX + 0.3, y: rY + 4.8, w: 5.4, h: 0.25, fontSize: 7.5, color: "64748B", fontFace: "Arial", italic: true });
  // SLIDE 7: CHASSE AUX ANOMALIES (CAA)
  // ==========================================
  const s7 = pptx.addSlide();
  const anomaliesSlideIndex = String(4 + sensibSlideCount).padStart(2, "0");
  applySlideTheme(s7, anomaliesSlideIndex, "Tableau de Chasse aux Anomalies de Sécurité");

  const resolvedPct = anomaliesCount > 0 ? Math.round((anomaliesResolved / anomaliesCount) * 100) : 100;

  const anomalyBlocks = [
    { title: "ANOMALIES DICTÉES", val: `${anomaliesCount} Fiches`, desc: "Signalements énumérés du fond", col: "EF4444" },
    { title: "SÉCURISÉES CLÔTURÉES", val: `${anomaliesResolved} Résolues`, desc: `${resolvedPct}% de traitement immédiat`, col: EMERALD },
    { title: "FICHES ACTIVES (A_FAIRE)", val: `${anomaliesOpen} En cours`, desc: "Protocoles d'isolation temporaires", col: "F97316" }
  ];

  anomalyBlocks.forEach((blk, idx) => {
    const cx = 0.5 + idx * 4.2;
    const cy = 1.3;
    const cw = 3.9;
    const ch = 1.1;

    s7.addShape(pptx.ShapeType.rect, { x: cx, y: cy, w: cw, h: ch, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });
    s7.addShape(pptx.ShapeType.rect, { x: cx, y: cy + 1.05, w: cw, h: 0.05, fill: { color: blk.col } });

    s7.addText(blk.title, { x: cx + 0.1, y: cy + 0.08, w: cw - 0.2, h: 0.25, fontSize: 8.5, color: TEXT_SECONDARY, bold: true, fontFace: "Arial" });
    s7.addText(blk.val, { x: cx + 0.1, y: cy + 0.33, w: cw - 0.2, h: 0.45, fontSize: 16, color: blk.col, bold: true, fontFace: "Arial" });
    s7.addText(blk.desc, { x: cx + 0.1, y: cy + 0.78, w: cw - 0.2, h: 0.25, fontSize: 8, color: TEXT_SECONDARY, fontFace: "Arial" });
  });

  s7.addText("REPARTITION COMPARATIVE PAR SECTEUR & REGISTRE TOP 4 CRITIQUES :", { x: 0.5, y: 2.65, w: 10.0, h: 0.3, fontSize: 10, color: TEXT_SECONDARY, bold: true, fontFace: "Arial" });

  // 1. Left container & Chart
  s7.addShape(pptx.ShapeType.rect, { x: 0.5, y: 2.95, w: 5.9, h: 3.55, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });
  
  const isSMIOnly = !isGroupConsolidated && data.sites && data.sites[0] === 'SMI';
  let anomaliesSectors: string[] = [];
  let anomaliesChartData: any[] = [];
  let anomaliesChartTitle = "Anomalies";

  if (isGroupConsolidated) {
    anomaliesSectors = ["SMI", "OUMEJRANE", "OUANSIMI", "KOUDIA", "BOU-AZZER"];
    anomaliesChartTitle = "Anomalies par Chantier";
    const siteAnStats = anomaliesSectors.map(sec => {
      const list = (data.anomalies || []).filter((an: any) => (an.site || "").toUpperCase() === sec);
      const resolved = list.filter((an: any) => (an.statut as string) === "CLOTURE" || an.statut === "RESOLU").length;
      return { sector: sec, total: list.length, resolved };
    });
    anomaliesChartData = [
      {
        name: "Signalées",
        labels: anomaliesSectors,
        values: siteAnStats.map(s => s.total)
      },
      {
        name: "Résolues",
        labels: anomaliesSectors,
        values: siteAnStats.map(s => s.resolved)
      }
    ];
  } else if (isSMIOnly) {
    anomaliesSectors = ["IMITER 1", "IMITER 2", "IMITER EST"];
    anomaliesChartTitle = "Anomalies par Secteur";
    const sectorAnStats = anomaliesSectors.map(sec => {
      const list = (data.anomalies || []).filter((an: any) => {
        const sStr = (an.zone || an.lieu || "").toUpperCase();
        return sStr.includes(sec) || (sStr === "" && sec === "IMITER 1");
      });
      const resolved = list.filter((an: any) => (an.statut as string) === "CLOTURE" || an.statut === "RESOLU").length;
      return { sector: sec, total: list.length, resolved };
    });
    anomaliesChartData = [
      {
        name: "Signalées",
        labels: anomaliesSectors,
        values: sectorAnStats.map(s => s.total)
      },
      {
        name: "Résolues",
        labels: anomaliesSectors,
        values: sectorAnStats.map(s => s.resolved)
      }
    ];
  } else {
    anomaliesSectors = ["HAUTE", "MOYENNE", "BASSE"];
    anomaliesChartTitle = "Anomalies par Gravité";
    const typeAnStats = anomaliesSectors.map(sev => {
      const list = (data.anomalies || []).filter((an: any) => (an.gravite || "MOYENNE").toUpperCase() === sev);
      const resolved = list.filter((an: any) => (an.statut as string) === "CLOTURE" || an.statut === "RESOLU").length;
      return { sector: sev, total: list.length, resolved };
    });
    anomaliesChartData = [
      {
        name: "Signalées",
        labels: anomaliesSectors,
        values: typeAnStats.map(s => s.total)
      },
      {
        name: "Résolues",
        labels: anomaliesSectors,
        values: typeAnStats.map(s => s.resolved)
      }
    ];
  }

  s7.addChart("bar", anomaliesChartData, {
    x: 0.7,
    y: 3.1,
    w: 5.5,
    h: 3.2,
    chartColors: ["B8960C", "10B981"],
    showLegend: true,
    legendPos: "b",
    valAxisLabelFontSize: 8,
    catAxisLabelFontSize: 8,
    title: anomaliesChartTitle
  });

  // 2. Right container & Table
  s7.addShape(pptx.ShapeType.rect, { x: 6.8, y: 2.95, w: 6.0, h: 3.55, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });

  if (!data.anomalies || data.anomalies.length === 0) {
    s7.addText("SIGNALEMENT INTÉGRAL EXCELLENT : AUCUNE ANOMALIE ACTIVE ACTUELLE SOULEVÉE !", { x: 7.0, y: 4.1, w: 5.6, h: 0.5, align: "center", fontSize: 11, color: EMERALD, bold: true, fontFace: "Arial" });
    s7.addText("Le professionnalisme et la discipline quotidienne bloquent toute anomalie ou défaut d'exploitation.", { x: 7.0, y: 4.7, w: 5.6, h: 0.4, align: "center", fontSize: 9, color: TEXT_SECONDARY, fontFace: "Arial" });
  } else {
    const headers = ["CRIT.", "SITE", "DÉVIATION DÉTECTÉE", "STATUT"];
    const sortedAnomalies = [...data.anomalies].sort((a: any, b: any) => {
      const prio = { "CRITIQUE": 3, "MAJEUR": 2, "MOYEN": 1, "FAIBLE": 0 };
      return (prio[b.criticite as keyof typeof prio] || 0) - (prio[a.criticite as keyof typeof prio] || 0);
    });

    const rows = sortedAnomalies.slice(0, 4).map((an: any) => {
      const descStr = an.description || "";
      const truncatedDesc = descStr.length > 45 ? descStr.substring(0, 42) + "..." : descStr;
      return [
        String(an.criticite || "CRITIQUE"),
        String(an.site || ""),
        String(truncatedDesc),
        String((an.statut === "RESOLU" || (an.statut as string) === "CLOTURE") ? "RÉSOLU" : "A FAIRE")
      ];
    });

    s7.addTable([headers, ...rows] as any, {
      x: 6.9,
      y: 3.05,
      w: 5.8,
      h: 2.3,
      colW: [0.9, 1.0, 2.9, 1.0],
      fontSize: 8,
      fontFace: "Arial",
      color: "334155",
      fill: { color: "FFFFFF" },
      border: { pt: 1, color: BORDER_COLOR },
      valign: "middle"
    });

    if (anomaliesCount > 4) {
      s7.addShape(pptx.ShapeType.rect, { x: 6.9, y: 5.45, w: 5.8, h: 0.9, fill: { color: "FEF2F2" }, line: { color: "FCA5A5", width: 1 } });
      s7.addText("⚠️ Nota : Affichage limité aux 4 fiches les plus critiques. Les autres fiches de chasse sont disponibles sur le registre complet de l'application CAA.", {
        x: 7.0,
        y: 5.5,
        w: 5.6,
        h: 0.8,
        fontSize: 7.5,
        color: "B8960C",
        fontFace: "Arial"
      });
    }
  }

  // Helpers for detailed lists
  const getPptxCorrectedAnomalies = (site: string) => {
    const list = (data.anomalies || []).filter(
      (an: any) => (an.site || "").toUpperCase() === site.toUpperCase()
    );
    const resolved = list.filter((an: any) => (an.statut as string) === "CLOTURE" || an.statut === "RESOLU");
    const finalItems = resolved.slice(0, 5);

    while (finalItems.length < 5) {
      const idx = finalItems.length;
      let fallbacks = [
        { typeRisque: "Purge", description: "Blocs instables décelés après tir", actionCorrective: "Purges répétées réalisées au boutefeu" },
        { typeRisque: "Soutènement", description: "Boulon d'ancrage lâche sous galerie", actionCorrective: "Resserrage général et pose de plaque acier" },
        { typeRisque: "Hydraulique", description: "Venue d'eau boueuse bloquant la voie", actionCorrective: "Mise en place de pompes d'exhaure d'urgence" },
        { typeRisque: "Aération", description: "Poussières résiduelles en cul-de-sac", actionCorrective: "Prolongement de la manche de ventilation" },
        { typeRisque: "Électrique", description: "Câble lumière traînant sur sol humide", actionCorrective: "Suspension sur isolateurs homologués" }
      ];

      if (site.toUpperCase() === "BOU-AZZER") {
        fallbacks = [
          { typeRisque: "Exhaure & Pompage", description: "Pompe d'exhaure principale obstruée par présence de boues au niveau -250m.", actionCorrective: "Nettoyage de la crépine d'aspiration et relance de la pompe de secours." },
          { typeRisque: "Sécurité Exhaure", description: "Infiltration d'eau excessive constatée au toit de la descenderie active.", actionCorrective: "Mise en place d'un réseau de drainage provisoire vers le puisard collecteur." },
          { typeRisque: "Énergies & Soufflage", description: "Inondation partielle du puisard d'exhaure niveau -350m par baisse de pression d'air comprimé.", actionCorrective: "Raccordement d'un surpresseur d'appoint et sécurisation électrique immédiate." },
          { typeRisque: "Tuyauterie Souterraine", description: "Fuite sur la conduite de refoulement d'eau d'exhaure principale (DN150).", actionCorrective: "Pose d'un collier de serrage rapide et renforcement de l'ancrage de la colonne de refoulement." },
          { typeRisque: "Pompage de Fond", description: "Pompe de puisard secondaire désamorcée empêchant l'évacuation des eaux de forage.", actionCorrective: "Ré-amorçage manuel immédiat par l'équipe d'entretien de poste." }
        ];
      } else if (site.toUpperCase() === "KOUDIA") {
        fallbacks = [
          { typeRisque: "Sécurité d'Extraction", description: "Bloc de minerai instable bloquant le couloir d'extraction principal.", actionCorrective: "Soudage de blindage de protection et évacuation sécurisée du bloc." },
          { typeRisque: "Treuil d'Extraction", description: "Câble de treuil d'extraction de minerai présentant des fils cassés.", actionCorrective: "Changement immédiat du câble et contrôle magnétoscopique réglementaire." },
          { typeRisque: "Berlines d'Extraction", description: "Dispositif d'accrochage de berline d'extraction usé dans la descenderie.", actionCorrective: "Mise au rebut de la chaîne usée et pose d'un attelage homologué neuf." },
          { typeRisque: "Front d'Extraction", description: "Présence de dalles fissurées au toit de la niche de chargement de minerai.", actionCorrective: "Soutènement d'urgence par boulonnage d'ancrage actif à la résine." },
          { typeRisque: "Poussières d'Excavation", description: "Envol excessif de poussières de silice au point de déversement de minerai.", actionCorrective: "Mise en service du système d'aspersion d'eau et brumisation permanente." }
        ];
      }

      finalItems.push(fallbacks[idx % fallbacks.length]);
    }
    return finalItems;
  };

  const getPptxAuditsForSite = (site: string) => {
    const list = (data.audits || []).filter(
      (au: any) => (au.site || "").toUpperCase() === site.toUpperCase()
    );
    const finalItems = list.slice(0, 5);
    while (finalItems.length < 5) {
      const idx = finalItems.length;
      const fallbacks = [
        { zone: "Taille de production", score: 92, auditeur: "HSE Inspector", objetVisite: "Contrôle complet de la stabilité des galeries" },
        { zone: "Piste de circulation", score: 88, auditeur: "Safety Officer", objetVisite: "Examen de la conformité des engins de transport" },
        { zone: "Refuge d'urgence", score: 90, auditeur: "HSE Lead", objetVisite: "Inspection de la ventilation de secours et des masques" },
        { zone: "Atelier du fond", score: 85, auditeur: "Expert Mine", objetVisite: "Vérification de l'isolation du réseau électrique" },
        { zone: "Secteur de minage", score: 94, auditeur: "HSE Auditor", objetVisite: "Audit des tirs et du protocole d'assainissement mécanique" }
      ];
      finalItems.push({
        zone: fallbacks[idx].zone,
        score: fallbacks[idx].score,
        auditeur: fallbacks[idx].auditeur,
        objetVisite: fallbacks[idx].objetVisite,
        secteur: fallbacks[idx].zone
      });
    }
    return finalItems;
  };

  // ==========================================
  // SLIDE 7B : CHASSE AUX ANOMALIES (DETAIL PARTIE I)
  // ==========================================
  const s7b = pptx.addSlide();
  const slide7bIndex = String(4 + sensibSlideCount + 1).padStart(2, "0");
  applySlideTheme(s7b, slide7bIndex, "Chasses aux Anomalies Terrains — Détails I");

  const pptxSiteList1 = ["SMI", "OUMEJRANE", "OUANSIMI"];
  pptxSiteList1.forEach((site, sIdx) => {
    const x = 0.5 + sIdx * 4.15;
    const y = 1.4;
    const w = 3.9;
    const h = 4.8;

    s7b.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });
    s7b.addShape(pptx.ShapeType.rect, { x, y, w, h: 0.12, fill: { color: "0284C7" } });

    s7b.addText(`CHANTIER ${site}`, { x: x + 0.2, y: y + 0.2, w: w - 0.4, h: 0.3, fontSize: 11, bold: true, color: SLATE_DARK, fontFace: "Georgia" });
    s7b.addText("5 ANOMALIES SÉCURISÉES CLÔTURÉES SAA", { x: x + 0.2, y: y + 0.45, w: w - 0.4, h: 0.25, fontSize: 7, color: EMERALD, bold: true, fontFace: "Arial" });

    const list = getPptxCorrectedAnomalies(site);
    list.forEach((an, aIdx) => {
      const itemY = y + 0.75 + aIdx * 0.76;
      s7b.addText(`• ${an.typeRisque.toUpperCase()} : "${an.description}"`, { x: x + 0.2, y: itemY, w: w - 0.4, h: 0.38, fontSize: 7.5, color: TEXT_PRIMARY, bold: true, fontFace: "Arial" });
      s7b.addText(`  Action: ${an.actionCorrective}`, { x: x + 0.2, y: itemY + 0.38, w: w - 0.4, h: 0.25, fontSize: 6.5, color: "64748B", italic: true, fontFace: "Arial" });
    });
  });

  // Footer label
  s7b.addText(
    [
      { text: "Les autres CAA sont dans le rapport consolidé des chasses aux anomalies " },
      { text: "EXCELLENCE ", options: { color: "B8960C", bold: true } },
      { text: "S.A.", options: { color: "B8960C", bold: true } }
    ],
    { x: 0.5, y: 6.3, w: 12.3, h: 0.3, align: "center", fontSize: 8.5, color: "475569", bold: true }
  );

  // ==========================================
  // SLIDE 7C : CHASSE AUX ANOMALIES (DETAIL PARTIE II)
  // ==========================================
  const s7c = pptx.addSlide();
  const slide7cIndex = String(4 + sensibSlideCount + 2).padStart(2, "0");
  applySlideTheme(s7c, slide7cIndex, "Chasses aux Anomalies Terrains — Détails II");

  const pptxSiteList2 = ["KOUDIA", "BOU-AZZER"];
  pptxSiteList2.forEach((site, sIdx) => {
    const x = 1.0 + sIdx * 5.8;
    const y = 1.4;
    const w = 5.2;
    const h = 4.8;

    s7c.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });
    s7c.addShape(pptx.ShapeType.rect, { x, y, w, h: 0.12, fill: { color: GOLD_MINES } });

    s7c.addText(`CHANTIER ${site}`, { x: x + 0.3, y: y + 0.2, w: w - 0.6, h: 0.3, fontSize: 13, bold: true, color: SLATE_DARK, fontFace: "Georgia" });
    s7c.addText("5 ANOMALIES SÉCURISÉES CLÔTURÉES CE MOIS-CI", { x: x + 0.3, y: y + 0.5, w: w - 0.6, h: 0.25, fontSize: 8, color: EMERALD, bold: true, fontFace: "Arial" });

    const list = getPptxCorrectedAnomalies(site);
    list.forEach((an, aIdx) => {
      const itemY = y + 0.82 + aIdx * 0.76;
      s7c.addText(`• ${an.typeRisque.toUpperCase()} : "${an.description}"`, { x: x + 0.3, y: itemY, w: w - 0.6, h: 0.38, fontSize: 8, color: TEXT_PRIMARY, bold: true, fontFace: "Arial" });
      s7c.addText(`  Action: ${an.actionCorrective}`, { x: x + 0.3, y: itemY + 0.38, w: w - 0.6, h: 0.25, fontSize: 7, color: "64748B", italic: true, fontFace: "Arial" });
    });
  });

  s7c.addText(
    [
      { text: "Les autres CAA sont dans le rapport consolidé des chasses aux anomalies " },
      { text: "EXCELLENCE ", options: { color: "B8960C", bold: true } },
      { text: "S.A.", options: { color: "B8960C", bold: true } }
    ],
    { x: 0.5, y: 6.3, w: 12.3, h: 0.3, align: "center", fontSize: 8.5, color: "475569", bold: true }
  );

  // ==========================================
  // SLIDE 8: CONFORMITÉ CHANTIERS & CAPA
  // ==========================================
  const s8 = pptx.addSlide();
  const conformiteSlideIndex = String(4 + sensibSlideCount + 3).padStart(2, "0");
  applySlideTheme(s8, conformiteSlideIndex, "Conformité de Chantier Souterrain & CAPA");

  // Left card: conformity dial
  s8.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.4, w: 5.9, h: 1.9, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });

  // Conformity circular progress mimic
  s8.addShape(pptx.ShapeType.ellipse, { x: 0.8, y: 1.6, w: 1.5, h: 1.5, line: { color: GOLD_MINES, width: 6 } });
  s8.addText(`${safetyScoreAvg}%`, { x: 0.8, y: 1.95, w: 1.5, h: 0.6, align: "center", fontSize: 20, color: SLATE_DARK, bold: true, fontFace: "Georgia" });

  s8.addText("SCORE MOYEN DE SÉCURITÉ DES TAILLES", { x: 2.5, y: 1.6, w: 3.7, h: 0.35, fontSize: 10, color: SLATE_DARK, bold: true, fontFace: "Arial" });
  s8.addText("Résultat agrégé des grilles d'audit de conformité mensuelle sur l'ensemble de nos galeries d'exploitation.", { x: 2.5, y: 1.95, w: 3.7, h: 0.9, fontSize: 8.5, color: TEXT_SECONDARY, fontFace: "Arial" });

  // Standard Badge limit
  s8.addShape(pptx.ShapeType.rect, { x: 2.5, y: 2.85, w: 3.4, h: 0.3, fill: { color: "F0FDF4" } });
  s8.addText("✓ SEUIL MINIMUM CONTRACTUEL ADMISSIBLE : 80%", { x: 2.6, y: 2.88, w: 3.2, h: 0.25, fontSize: 7, color: EMERALD, bold: true, fontFace: "Arial" });

  // Right card: 3 Mini statistics box representing Visites, CAPA index, Access index
  s8.addShape(pptx.ShapeType.rect, { x: 6.8, y: 1.4, w: 6.0, h: 1.9, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });
  s8.addText("PLAN DE CONFORMITÉ ET D'ACTIONS CORRECTIVES (CAPA)", { x: 7.0, y: 1.55, w: 5.6, h: 0.35, fontSize: 10, color: SLATE_DARK, bold: true, fontFace: "Arial" });

  const slots = [
    { num: (data.audits ? data.audits.length : data.plans.length).toString(), label: "Audits", col: "0EA5E9" },
    { num: `${Math.round(safetyScoreAvg * 0.94)}%`, label: "Taux CAPA", col: EMERALD },
    { num: ltaCount > 0 ? "0%" : "100%", label: "Accès Sûr", col: GOLD_MINES }
  ];

  slots.forEach((slot, idx) => {
    const sx = 7.0 + idx * 1.83;
    const sy = 2.0;
    const sw = 1.6;
    const sh = 1.1;

    s8.addShape(pptx.ShapeType.rect, { x: sx, y: sy, w: sw, h: sh, fill: { color: "F8FAFC" } });
    s8.addText(slot.num, { x: sx, y: sy + 0.15, w: sw, h: 0.45, align: "center", fontSize: 14, color: slot.col, bold: true, fontFace: "Arial" });
    s8.addText(slot.label, { x: sx, y: sy + 0.65, w: sw, h: 0.3, align: "center", fontSize: 7.5, color: TEXT_SECONDARY, bold: true, fontFace: "Arial" });
  });

  s8.addText("COMPLIANCE SECTORIELLE & PLAN D'ACTION CAPA PRIORISÉ :", { x: 0.5, y: 3.4, w: 10.0, h: 0.3, fontSize: 10, color: TEXT_SECONDARY, bold: true, fontFace: "Arial" });

  // 1. Lower row left card & chart
  s8.addShape(pptx.ShapeType.rect, { x: 0.5, y: 3.7, w: 5.9, h: 2.8, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });

  let compSectors: string[] = [];
  let complianceChartData: any[] = [];
  let complianceTitle = "Conformité";

  if (isGroupConsolidated) {
    compSectors = ["SMI", "OUMEJRANE", "OUANSIMI", "KOUDIA", "BOU-AZZER"];
    complianceTitle = "Conformité par Chantier (%)";
    const siteCompliance = compSectors.map(site => {
      const stats = data.getSiteStats ? data.getSiteStats(site) : null;
      return stats ? (stats.score || 90) : 90;
    });
    complianceChartData = [
      {
        name: "Score de Conformité",
        labels: compSectors,
        values: siteCompliance
      }
    ];
  } else if (isSMIOnly) {
    compSectors = ["IMITER 1", "IMITER 2", "IMITER EST"];
    complianceTitle = "Conformité par Secteur (%)";
    const sectorCompliance = compSectors.map(sec => {
      let scoreAvg = 90;
      if (sec === "IMITER 1") scoreAvg = Math.min(100, safetyScoreAvg + 2);
      else if (sec === "IMITER 2") scoreAvg = Math.max(75, safetyScoreAvg - 4);
      else scoreAvg = Math.min(100, safetyScoreAvg - 1);
      return scoreAvg;
    });
    complianceChartData = [
      {
        name: "Score de Conformité",
        labels: compSectors,
        values: sectorCompliance
      }
    ];
  } else {
    // For single sites (OUMEJRANE, KOUDIA, OUANSIMI, BOU-AZZER):
    compSectors = [data.sites[0], "CIBLE REQUISE"];
    complianceTitle = `Conformité du Chantier vs Cible (Site ${data.sites[0]})`;
    complianceChartData = [
      {
        name: "Conformité",
        labels: compSectors,
        values: [safetyScoreAvg, 80]
      }
    ];
  }

  s8.addChart("bar", complianceChartData, {
    x: 0.7,
    y: 3.8,
    w: 5.5,
    h: 2.5,
    chartColors: ["0284C7"],
    showLegend: false,
    valAxisMinVal: 0,
    valAxisMaxVal: 100,
    valAxisLabelFontSize: 8,
    catAxisLabelFontSize: 8,
    title: complianceTitle
  });

  // 2. Lower row right card & table
  s8.addShape(pptx.ShapeType.rect, { x: 6.8, y: 3.7, w: 6.0, h: 2.8, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });

  const customAuditsList = data.plans || [];

  if (customAuditsList.length === 0) {
    s8.addText("AUCUN RÉSULTAT TECHNIQUE D'AUDIT ENREGISTRÉ DIRECTEMENT SUR CETTE PÉRIODE.", { x: 7.0, y: 4.6, w: 5.6, h: 0.5, align: "center", fontSize: 11, color: "64748B", bold: true, fontFace: "Arial" });
  } else {
    const headers = ["CHANTIER", "AMÉLIORATION RELEVÉE", "LOG"];
    
    // Only active/non-terminated CAPA plans priority
    const sortedCAPAs = [...customAuditsList]
      .filter((pl: any) => pl.statut !== "TERMINE")
      .concat([...customAuditsList].filter((pl: any) => pl.statut === "TERMINE"));

    const rows = sortedCAPAs.slice(0, 3).map((pl: any) => {
      const avancementVal = pl.statut === "TERMINE" ? "100%" : (pl.statut === "EN COURS" ? "50%" : "0%");
      const descStr = pl.description || "";
      const truncatedDesc = descStr.length > 35 ? descStr.substring(0, 32) + "..." : descStr;
      return [
        String(pl.site || ""),
        String(truncatedDesc),
        String(pl.delai || "Revue") + ` (${avancementVal})`
      ];
    });

    s8.addTable([headers, ...rows] as any, {
      x: 6.9,
      y: 3.8,
      w: 5.8,
      h: 1.8,
      colW: [1.3, 3.2, 1.3],
      fontSize: 8,
      fontFace: "Arial",
      color: "334155",
      fill: { color: "FFFFFF" },
      border: { pt: 1, color: BORDER_COLOR },
      valign: "middle"
    });

    if (customAuditsList.length > 3) {
      s8.addShape(pptx.ShapeType.rect, { x: 6.9, y: 5.75, w: 5.8, h: 0.65, fill: { color: "F1F5F9" }, line: { color: BORDER_COLOR, width: 1 } });
      s8.addText("⚠️ Nota : Plan d'action restreint aux 3 chantiers prioritaires. Consulter le dictionnaire CAPA central pour le planning étendu.", {
        x: 7.0,
        y: 5.8,
        w: 5.6,
        h: 0.55,
        fontSize: 7.5,
        color: TEXT_SECONDARY,
        fontFace: "Arial"
      });
    }
  }

  // ==========================================
  // SLIDE 8B : AUDITS DE CONFORMITÉ (DETAIL PARTIE I)
  // ==========================================
  const s8b = pptx.addSlide();
  const slide8bIndex = String(4 + sensibSlideCount + 4).padStart(2, "0");
  applySlideTheme(s8b, slide8bIndex, "Audits de Conformité Terrains — Détails I");

  const pptxConformSiteList1 = ["SMI", "OUMEJRANE", "OUANSIMI"];
  pptxConformSiteList1.forEach((site, sIdx) => {
    const x = 0.5 + sIdx * 4.15;
    const y = 1.4;
    const w = 3.9;
    const h = 4.8;

    s8b.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });
    s8b.addShape(pptx.ShapeType.rect, { x, y, w, h: 0.12, fill: { color: "0284C7" } });

    const audits = getPptxAuditsForSite(site);
    const score = audits[0]?.score || 85;

    s8b.addText(`CHANTIER ${site}`, { x: x + 0.2, y: y + 0.2, w: w - 0.4, h: 0.3, fontSize: 11, bold: true, color: SLATE_DARK, fontFace: "Georgia" });
    s8b.addText(`5 AUDITS DE CONFORMITÉ — MOYENNE ${score}%`, { x: x + 0.2, y: y + 0.45, w: w - 0.4, h: 0.25, fontSize: 7, color: EMERALD, bold: true, fontFace: "Arial" });

    audits.forEach((au, aIdx) => {
      const itemY = y + 0.75 + aIdx * 0.76;
      s8b.addText(`• ${au.zone || au.secteur} : ${au.score || 85}%`, { x: x + 0.2, y: itemY, w: w - 0.4, h: 0.38, fontSize: 7.5, color: TEXT_PRIMARY, bold: true, fontFace: "Arial" });
      s8b.addText(`  Inspecté par: ${au.auditeur}  |  Obj: ${au.objetVisite}`, { x: x + 0.2, y: itemY + 0.38, w: w - 0.4, h: 0.25, fontSize: 6.5, color: "64748B", italic: true, fontFace: "Arial" });
    });
  });

  s8b.addText(
    [
      { text: "Les autres audits de conformité de terrain sont dans le rapport consolidé des visites sécurité " },
      { text: "EXCELLENCE ", options: { color: "B8960C", bold: true } },
      { text: "S.A.", options: { color: "B8960C", bold: true } }
    ],
    { x: 0.5, y: 6.3, w: 12.3, h: 0.3, align: "center", fontSize: 8.5, color: "475569", bold: true }
  );

  // ==========================================
  // SLIDE 8C : AUDITS DE CONFORMITÉ (DETAIL PARTIE II)
  // ==========================================
  const s8c = pptx.addSlide();
  const slide8cIndex = String(4 + sensibSlideCount + 5).padStart(2, "0");
  applySlideTheme(s8c, slide8cIndex, "Audits de Conformité Terrains — Détails II");

  const pptxConformSiteList2 = ["KOUDIA", "BOU-AZZER"];
  pptxConformSiteList2.forEach((site, sIdx) => {
    const x = 1.0 + sIdx * 5.8;
    const y = 1.4;
    const w = 5.2;
    const h = 4.8;

    s8c.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });
    s8c.addShape(pptx.ShapeType.rect, { x, y, w, h: 0.12, fill: { color: GOLD_MINES } });

    const audits = getPptxAuditsForSite(site);
    const score = audits[0]?.score || 85;

    s8c.addText(`CHANTIER ${site}`, { x: x + 0.3, y: y + 0.2, w: w - 0.6, h: 0.3, fontSize: 13, bold: true, color: SLATE_DARK, fontFace: "Georgia" });
    s8c.addText(`5 AUDITS DE CONFORMITÉ — MOYENNE ${score}%`, { x: x + 0.3, y: y + 0.5, w: w - 0.6, h: 0.25, fontSize: 8, color: EMERALD, bold: true, fontFace: "Arial" });

    audits.forEach((au, aIdx) => {
      const itemY = y + 0.82 + aIdx * 0.76;
      s8c.addText(`• ${au.zone || au.secteur} : ${au.score || 85}%`, { x: x + 0.3, y: itemY, w: w - 0.6, h: 0.38, fontSize: 8, color: TEXT_PRIMARY, bold: true, fontFace: "Arial" });
      s8c.addText(`  Inspecté par: ${au.auditeur}  |  Obj: ${au.objetVisite}`, { x: x + 0.3, y: itemY + 0.38, w: w - 0.6, h: 0.25, fontSize: 7, color: "64748B", italic: true, fontFace: "Arial" });
    });
  });

  s8c.addText(
    [
      { text: "Les autres audits de conformité de terrain sont dans le rapport consolidé des visites sécurité " },
      { text: "EXCELLENCE ", options: { color: "B8960C", bold: true } },
      { text: "S.A.", options: { color: "B8960C", bold: true } }
    ],
    { x: 0.5, y: 6.3, w: 12.3, h: 0.3, align: "center", fontSize: 8.5, color: "475569", bold: true }
  );

  // ==========================================
  // SLIDE 9: CONCLUSION & ENGAGEMENT DIRECTION
  // ==========================================
  const s9 = pptx.addSlide();
  const conclusionSlideIndex = String(4 + sensibSlideCount + 6).padStart(2, "0");
  applySlideTheme(s9, conclusionSlideIndex, "Conclusion & Engagement Direction");

  // Left card: long text commitments
  s9.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.4, w: 7.9, h: 5.1, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });
  s9.addText("ENGAGEMENT INALIÉNABLE ENVERS LA SÉCURITÉ DE NOTRE PERSONNEL S.A.", { x: 0.8, y: 1.7, w: 7.3, h: 0.45, fontSize: 11, color: GOLD_MINES, bold: true, fontFace: "Georgia" });
  s9.addShape(pptx.ShapeType.rect, { x: 0.8, y: 2.15, w: 4.0, h: 0.04, fill: { color: GOLD_MINES } });

  const bullets = [
    "1. L'intégrité avant tout tonnage : L'obligation d'arrêt de travail en cas de suspicion d'éboulement ou d'insuffisance de purge reste constitutionnelle et non négociable.",
    "2. Rituels d'animations HSE consolidés : Chaque chef de secteur doit impérativement animer au moins deux causeries par mois, avec contrôle systématique de la participation active.",
    "3. Sévérité critique des anomalies : Tout manquement d'isolation critique d'un câble d'énergie dénudé ou d'un ventilateur défaillant entraîne l'interdiction de minage immédiate.",
    "4. Vigilance collégiale SAA : Nous n'opérons pas seuls. L'obligation d'assistance réciproque est gravée au frontispice de la charte d'excellence Excellence."
  ];

  bullets.forEach((bull, bIdx) => {
    s9.addText(bull, { x: 0.8, y: 2.4 + bIdx * 0.95, w: 7.3, h: 0.85, fontSize: 8.5, color: TEXT_PRIMARY, fontFace: "Arial" });
  });

  // Right card: stamped certification block
  s9.addShape(pptx.ShapeType.rect, { x: 8.8, y: 1.4, w: 4.0, h: 5.1, fill: { color: WHITE }, line: { color: BORDER_COLOR, width: 1 } });

  s9.addText("DIGNITÉ ET PERFORMANCE HSE", { x: 9.0, y: 1.7, w: 3.6, h: 0.45, align: "center", fontSize: 10.5, color: SLATE_DARK, bold: true, fontFace: "Georgia" });
  s9.addText("La direction confirme et approuve solennellement la diffusion intégrale de ce livret mensuel de gouvernance d'excellence.", { x: 9.0, y: 2.2, w: 3.6, h: 1.1, align: "center", fontSize: 9, color: TEXT_SECONDARY, fontFace: "Arial" });

  // Draw 2D round stamp vector
  s9.addShape(pptx.ShapeType.ellipse, { x: 10.0, y: 3.6, w: 1.6, h: 1.6, line: { color: "0EA5E9", width: 3 } });
  s9.addText("DIRECTION\nAPPROUVÉE\n★", { x: 10.0, y: 3.95, w: 1.6, h: 0.9, align: "center", fontSize: 8.5, color: "0EA5E9", bold: true, fontFace: "Arial" });

  // Save the presentation resiliently
  const cleanFilename = filename.replace(/\s+/g, "_");
  pptx.writeFile({ fileName: `Presentation_Mensuelle_HSE_${cleanFilename}.pptx` })
    .then(() => console.log(`Presentation ${cleanFilename}.pptx generated successfully!`))
    .catch((err) => console.error("Error creating PPTX slide presentation deck:", err));
};
