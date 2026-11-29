import type { AvertissementStatut, AvertissementNotificationMode } from "../types";

// Fenêtre de calcul de la récidive (en mois), décidée par la direction HSE
export const FENETRE_RECIDIVE_MOIS = 12;

export const MANQUEMENTS: string[] = [
  "EPI non portés",
  "Comportement dangereux",
  "Zone interdite",
  "Utilisation mobile au volant",
  "Manquement au plan de tir",
  "Consommation interdite",
  "Risque non annoncé au chef de poste",
  "Vérification avant tir ou chargement non faite",
  "Téléphone ou appareil photo en souterrain",
  "Conduite d'engin sans autorisation",
];

// Valeur de la liste déroulante qui ouvre la saisie libre du manquement
export const MANQUEMENT_AUTRE = "__AUTRE__";

export const STATUT_LABELS: Record<AvertissementStatut, string> = {
  EMIS: "Émis",
  NOTIFIE: "Notifié",
  SIGNE: "Signé",
  REFUS_SIGNATURE: "Refus de signer",
  ANNULE: "Annulé",
};

export const MODE_LABELS: Record<AvertissementNotificationMode, string> = {
  MAIN_PROPRE: "Remise en main propre",
  AFFICHAGE: "Affichage",
  RECOMMANDE: "Courrier recommandé",
};

export const LOG_LABELS: Record<string, string> = {
  EMISSION: "Émission",
  NOTIFICATION: "Notification au salarié",
  SIGNATURE: "Signature du salarié",
  REFUS_SIGNATURE: "Refus de signer",
  ANNULATION: "Annulation",
  TELECHARGEMENT_PDF: "Téléchargement du PDF",
  PLAN_REMEDIATION: "Plan de remédiation",
};
