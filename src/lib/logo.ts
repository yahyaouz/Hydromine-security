import logoAsset from "../assets/images/excellence_logo.webp";

// Logo Hydromines embarqué dans l'application (aucune dépendance au réseau).
// Converti en PNG (data URL) car jsPDF et pptxgenjs ne lisent pas le WebP.
let cachedLogo: string | null = null;
let loading: Promise<string> | null = null;

export const LOGO_RATIO = 835 / 600; // largeur / hauteur du fichier d'origine

export const getLogoDataUrl = (): string => cachedLogo || "";

export const ensureLogoLoaded = (): Promise<string> => {
  if (cachedLogo) return Promise.resolve(cachedLogo);
  if (typeof document === "undefined") return Promise.resolve("");
  if (loading) return loading;
  loading = new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || 835;
        canvas.height = img.naturalHeight || 600;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          cachedLogo = canvas.toDataURL("image/png");
        }
      } catch (e) {
        console.warn("Conversion du logo impossible", e);
      }
      resolve(cachedLogo || "");
    };
    img.onerror = () => {
      loading = null;
      resolve("");
    };
    img.src = logoAsset;
  });
  return loading;
};

if (typeof document !== "undefined") void ensureLogoLoaded();
