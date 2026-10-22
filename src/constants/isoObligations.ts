import { IsoObligation } from "../types";

export const ISO_OBLIGATIONS: IsoObligation[] = [
  {
    id: 'sensi-mensuelle',
    norme: 'ISO 45001',
    clause: '7.3',
    titre: 'Sensibilisations HSE',
    description: 'Objectif interne : minimum 4 sensibilisations par chantier par mois',
    frequence: 'MENSUELLE',
    moduleExcellence: 'Culture & Formations',
    targetTab: 'safety-culture'
  },
  {
    id: 'audit-mensuel',
    norme: 'ISO 45001',
    clause: '9.2',
    titre: 'Audit terrain interne',
    description: 'Objectif interne : minimum 2 audits terrain par chantier par mois',
    frequence: 'MENSUELLE',
    moduleExcellence: 'Audits HSE',
    targetTab: 'audits'
  },
  {
    id: 'dialogue-mensuel',
    norme: 'ISO 45001',
    clause: '7.4',
    titre: 'Dialogues de sécurité',
    description: 'Objectif interne : minimum 8 dialogues par chantier par mois',
    frequence: 'MENSUELLE',
    moduleExcellence: 'Dialogues Sécurité',
    targetTab: 'dialogues'
  },
  {
    id: 'kpis-mensuels',
    norme: 'ISO 45001',
    clause: '9.1',
    titre: 'Saisie des KPIs sécurité',
    description: 'Objectif interne : heures travaillées et indicateurs TF1/TG à saisir chaque mois',
    frequence: 'MENSUELLE',
    moduleExcellence: 'Pilotage Stratégique',
    targetTab: 'home'
  },
  {
    id: 'releve-env-mensuel',
    norme: 'ISO 14001',
    clause: '9.1',
    titre: 'Relevés environnementaux',
    description: 'Minimum 4 relevés environnementaux par chantier par mois',
    frequence: 'MENSUELLE',
    moduleExcellence: 'Environnement',
    targetTab: 'field-records'
  },
  {
    id: 'capa-suivi',
    norme: 'ISO 45001',
    clause: '10.2',
    titre: 'Clôture des plans d\'action',
    description: 'Objectif interne : les CAPA priorité HAUTE doivent être fermées sous 15 jours',
    frequence: 'MENSUELLE',
    moduleExcellence: 'Plans d\'Actions',
    targetTab: 'field-records'
  },
  {
    id: 'revue-direction',
    norme: 'ISO 45001',
    clause: '9.3',
    titre: 'Revue de direction',
    description: 'Revue de direction à intervalle planifié (objectif interne : au moins une par an)',
    frequence: 'ANNUELLE',
    moduleExcellence: 'Présentations Mensuelles',
    targetTab: 'presentations'
  },
  {
    id: 'reevaluation-risques',
    norme: 'ISO 45001',
    clause: '6.1.2',
    titre: 'Réévaluation des risques',
    description: 'Objectif interne : revue annuelle du registre des risques par chantier',
    frequence: 'ANNUELLE',
    moduleExcellence: 'Audits HSE',
    targetTab: 'audits'
  }
];
