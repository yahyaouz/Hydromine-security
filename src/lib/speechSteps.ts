// Lecture des discours de sensibilisation structurés en 4 étapes numérotées (AGENTS.md) :
// « 1. Esprit de sécurité » · « 2. Les risques » · « 3. Prévention » · « 4. Cas d'exposition / urgence ».
import type { EnrichedSafetyTheme } from "../types";

/** Étape n (1 à 4) d'un discours, repérée par son numéro et non par sa position. */
export const getSpeechStep = (text: string | undefined, n: number): string => {
  if (!text) return "";
  const found = text.split("\n\n").find((b) => new RegExp(`^\\s*${n}\\.`).test(b));
  return (found || "").trim();
};

/** Retire le numéro et le titre d'une étape (« 4. EN CAS D'EXPOSITION (…) : »). */
const stripHeader = (x: string) => x.replace(/^\s*\d\.\s*[^:\n]*(:|\n)\s*/, "").trim();

/** Texte des 4 étapes pour pré-remplir le formulaire de séance. */
export const themeToDetails = (t: EnrichedSafetyTheme) => {
  const speech = t.fullSensitisation?.speech;
  const bullets = (arr?: string[]) => (arr || []).map((x) => `• ${x}`).join("\n");
  return {
    esprit: stripHeader(getSpeechStep(speech, 1)) || t.introduction || "",
    risques: `⚠️ RISQUES IDENTIFIÉS :\n${bullets(t.fullSensitisation?.risks)}`,
    prevention: `🔍 ACTIONS DE PRÉVENTION & CONSIGNES :\n${bullets(t.fullSensitisation?.prevention)}`,
    urgence: `🚨 CONDUITE À TENIR EN CAS D'URGENCE :\n${stripHeader(getSpeechStep(speech, 4))}`,
  };
};
