// Valeurs non utilisées à l'affichage : aucune valeur de référence validée. À renseigner par chantier si le donneur d'ordre en fournit.
import { VLEP } from '../types';

export const VLEP_DATA: VLEP[] = [
  {
    id: 'V1',
    gaz: 'Monoxyde de carbone',
    formule: 'CO',
    vlep_ppm: 50,
    vlep_mgm3: 55,
    effetsSante: 'Maux de tête, vertiges, nausées. À forte dose : perte de connaissance et décès par asphyxie chimique (blocage de l\'hémoglobine).',
    referenceReglementaire: 'Valeur de référence à confirmer avec le donneur d\'ordre et le médecin du travail'
  },
  {
    id: 'V2',
    gaz: 'Dioxyde d\'azote',
    formule: 'NO2',
    vlep_ppm: 3,
    vlep_mgm3: 6,
    effetsSante: 'Irritation intense des voies respiratoires. Risque d\'oedème pulmonaire aigu retardé (plusieurs heures après l\'exposition).',
    referenceReglementaire: 'Valeur de référence à confirmer avec le donneur d\'ordre et le médecin du travail'
  },
  {
    id: 'V3',
    gaz: 'Dioxyde de soufre',
    formule: 'SO2',
    vlep_ppm: 2,
    vlep_mgm3: 5,
    effetsSante: 'Toux, étouffement, irritation oculaire. Très corrosif pour les muqueuses. Peut déclencher des crises d\'asthme sévères.',
    referenceReglementaire: 'Valeur de référence à confirmer avec le donneur d\'ordre et le médecin du travail'
  },
  {
    id: 'V4',
    gaz: 'Sulfure d\'hydrogène',
    formule: 'H2S',
    vlep_ppm: 10,
    vlep_mgm3: 14,
    effetsSante: 'Odeur d\'oeuf pourri. Fatigue l\'odorat (danger : on ne le sent plus). Gaz hautement toxique provoquant un arrêt respiratoire.',
    referenceReglementaire: 'Valeur de référence à confirmer avec le donneur d\'ordre et le médecin du travail'
  }
];
