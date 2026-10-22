import { LegalReference, LawCategory } from '../types';

// Fréquence d'évaluation déterminée par l'organisme (ISO 45001 §9.1.2 a) — la norme ne fixe aucune durée ; à consigner dans la procédure
export const PERIODE_REVUE_LEGALE_MOIS = 12;

// Catégories légales régissant la santé et sécurité au travail (SST) pour ISO 45001 (§6.1.3 & §9.1.2)
// Inclut Droit Minier (L1 Code minier, L2 RGM), Santé et Sécurité, Substances Explosives et Équipements.
// L12 (Normes Internationales / OIT 176) n'est pas incluse car sa force juridique n'est pas vérifiée au Maroc.
export const CATEGORIES_LOIS_SST: LawCategory[] = [
  'Droit Minier',
  'Santé et Sécurité',
  'Substances Explosives',
  'Équipements'
];

// Catégorie légale régissant l'environnement pour ISO 14001 (§6.1.3 & §9.1.2) — choix interne, la norme ne fixe pas de liste
export const CATEGORIES_LOIS_ENV: LawCategory[] = [
  'Environnement & Eau'
];

export const LAWS_DATA: LegalReference[] = [
  // Source vérifiée : Loi 33-13 — Dahir n° 1-15-76 du 14 ramadan 1436 (1er juillet 2015), Bulletin officiel n° 6380 du 23 juillet 2015 (adala.justice.gov.ma)
  {
    id: 'L1',
    category: 'Droit Minier',
    title: 'Loi 33-13 (Code Minier Marocain)',
    officialName: 'Dahir n° 1-15-76 du 14 ramadan 1436 (1er juillet 2015) ; BO n° 6380 du 23 juillet 2015',
    date: '2015-07-01',
    keyPoints: [
      'Responsabilité civile et pénale de l\'exploitant minier pour la sécurité des travaux',
      'Obligation de garantie de la santé et de la sécurité des travailleurs de fond et de jour',
      'Réhabilitation et sécurisation finale des sites post-exploitation',
      'Dispositions et sanctions prévues par le texte (voir le texte officiel)'
    ],
    decisionSummary: 'L\'exploitant minier est garant de la sécurité sur ses chantiers. Le respect des règles d\'ancrage, de purge et des dispositifs de sécurité homologués est requis conformément au texte officiel.',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true,
    isLawOfMonth: true
  },
  // Source vérifiée : Règlement général sur l'exploitation des mines autres que les mines de combustibles : arrêté viziriel du 17 hija 1356 (18 février 1938), modifié en 1951 et 1953 (mem.gov.ma, rubrique textes réglementaires)
  {
    id: 'L2',
    category: 'Droit Minier',
    title: 'Règlement général sur l\'exploitation des mines autres que les mines de combustibles',
    officialName: 'Arrêté viziriel du 17 hija 1356 (18 février 1938), tel que modifié en 1951 et 1953 ; applicabilité actuelle à confirmer',
    date: '1938-02-18',
    keyPoints: [
      'Aérage forcé des chantiers de fond et renouvellement de l\'air sain (voir le texte officiel)',
      'Soutènement systématique selon classification du massif rocheux',
      'Purge obligatoire des parois, toits et fronts (تساقط الأحجار / Purge)',
      'Signalétique réfléchissante de fond et circulations encadrées avec priorité aux engins lourds'
    ],
    decisionSummary: 'Le Règlement Général sur l\'exploitation des mines encadre l\'activité opérationnelle de fond. Aucun opérateur ne doit travailler sous un toit non boulonné, purgé et validé après tirs conformément aux prescriptions applicables.',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true
  },
  {
    id: 'L3_Water',
    category: 'Environnement & Eau',
    title: 'Loi 36-15 sur l\'Eau au Maroc',
    officialName: 'Dahir n° 1-16-113 du 10 août 2016 relatif à la préservation des ressources hydriques',
    date: '2016-08-10',
    keyPoints: [
      'Autorisation d\'utilisation des ressources hydriques délivrée par l\'autorité compétente',
      'Protection des nappes souterraines contre toute contamination accidentelle',
      'Pompage et canalisation des venues d\'eau de galerie vers le point de collecte du donneur d\'ordre',
      'Prévention des pollutions de surface et souterraines (voir le texte officiel)'
    ],
    decisionSummary: 'La préservation des ressources en eau et le pompage des venues d\'eau de galerie vers les points de collecte désignés par le donneur d\'ordre s\'effectuent selon les prescriptions applicables (voir le texte officiel).',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true
  },
  {
    id: 'L4_EIE',
    category: 'Environnement & Eau',
    title: 'Loi 12-03 relative aux études d\'impact sur l\'environnement (EIE)',
    officialName: 'Dahir n° 1-03-60 du 12 mai 2003 portant promulgation de la loi n° 12-03',
    date: '2003-05-12',
    keyPoints: [
      'Étude d\'Impact Environnemental requise pour les projets miniers assujettis',
      'Mise en œuvre du Plan de Gestion Environnementale (PGE)',
      'Surveillance active des poussières et du bruit généré par le forage et marinage',
      'Procédures de consultation formelle et conformité environnementale (voir le texte officiel)'
    ],
    decisionSummary: 'L\'EIE définit les engagements environnementaux des chantiers miniers. La maîtrise des poussières et la prévention des pollutions sont appliquées conformément aux prescriptions du texte.',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true
  },
  // Source vérifiée : Loi 22-16 « portant réglementation des produits explosifs à usage civil » : Dahir n° 1-18-55 du 21 chaoual 1439 (5 juillet 2018), BO n° 6696 du 2 août 2018 (adala.justice.gov.ma)
  {
    id: 'L5',
    category: 'Substances Explosives',
    title: 'Loi 22-16 portant réglementation des produits explosifs à usage civil',
    officialName: 'Dahir n° 1-18-55 du 21 chaoual 1439 (5 juillet 2018) ; BO n° 6696 du 2 août 2018',
    date: '2018-07-05',
    keyPoints: [
      'Dépôts et poudrières soumis au contrôle des autorités compétentes',
      'Habilitation obligatoire pour tout artificier et boutefeux en charge de l\'allumage des tirs',
      'Ségrégation physique absolue entre explosifs actifs et moyens d\'amorçage (détonateurs)',
      'Tenue du registre d\'entrées/sorties avec numéro de lot unitaire (voir le texte officiel)'
    ],
    decisionSummary: 'Le non-respect de la loi sur les produits explosifs ou toute divergence de registre expose le site à un arrêt d\'activité. Les tirs de mine sont planifiés minutieusement avec évacuation intégrée du fond.',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true
  },
  {
    id: 'L6',
    category: 'Santé et Sécurité',
    title: 'Code du Travail Marocain (Loi 65-99)',
    officialName: 'Dahir n° 1-03-194 du 11 septembre 2003 (Livre IV sur la Santé et Sécurité de l\'ouvrier)',
    date: '2003-09-11',
    keyPoints: [
      'Comité de Sécurité et d\'Hygiène (CSH) paritaire obligatoire dès le seuil d\'effectifs légal',
      'Droit de retrait garanti au travailleur face à une situation de danger grave et imminent',
      'Aptitude physique et visites de médecine du travail pour travaux souterrains',
      'Priorité absolue de la protection collective de fond sur la protection individuelle'
    ],
    decisionSummary: 'Le Code du Travail encadre la concertation au sein du CSH et la protection des travailleurs. Les mesures de prévention et les actions d\'amélioration sont suivies conformément au texte officiel.',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true
  },
  {
    id: 'L7_Waste',
    category: 'Environnement & Eau',
    title: 'Loi 28-00 relative à la gestion des déchets',
    officialName: 'Dahir n° 1-06-153 du 22 novembre 2006 portant promulgation de la loi n° 28-00',
    date: '2006-11-22',
    keyPoints: [
      'Stabilisation géologique et conformité permanente des zones de déblais et stériles de forage',
      'Tri à la source et enlèvement certifié des huiles hydrauliques et graisses usagées des engins fond',
      'Interdiction stricte de déversement direct de déblais miniers dans des lits de cours d\'eau ou ravines',
      'Provisionnement des mesures de réhabilitation prévues par la réglementation'
    ],
    decisionSummary: 'La gestion des déblais selon les consignes du donneur d\'ordre évite les pollutions de ruissellement.',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true
  },
  {
    id: 'L8',
    category: 'Santé et Sécurité',
    title: 'Prescriptions d\'hygiène et de sécurité des chantiers souterrains',
    officialName: 'Référence officielle à confirmer par le responsable juridique',
    date: '2015-07-01',
    referenceAConfirmer: true,
    keyPoints: [
      'Équipements de douches, vestiaires et approvisionnement continu d\'eau potable',
      'Contrôle de l\'aérage et des poussières dans l\'air des chantiers de fond (voir le texte officiel)',
      'Signalétique normalisée multilingue (Français, Arabe et illustrations) sur les dangers de fond',
      'Dispositifs d\'arrêt d\'urgence et consignes d\'isolement électrique sur chaque machine'
    ],
    decisionSummary: 'Visibilité et propreté de l\'air sont les piliers contre l\'incidence des maladies respiratoires professionnelles. Des dispositifs d\'abattage des poussières sont mis en œuvre lors des travaux souterrains (voir le texte officiel).',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true
  },
  {
    id: 'L9_VGP',
    category: 'Équipements',
    title: 'Vérifications Générales Périodiques (VGP)',
    officialName: 'Référence officielle à confirmer par le responsable juridique',
    date: '2020-01-01',
    referenceAConfirmer: true,
    keyPoints: [
      'Contrôle d\'adéquation de levage, charge et freinage des engins de fond',
      'Épreuve de pression et contrôle des réservoirs des compresseurs d\'alimentation',
      'Contrôles périodiques des installations et transformateurs électriques de fond',
      'Contrôles périodiques des treuils de puits et câbles d\'extraction (voir le texte officiel)'
    ],
    decisionSummary: 'Le carnet de maintenance VGP est tenu à jour. La réalisation des contrôles périodiques selon les prescriptions applicables assure la conformité du matériel.',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true
  },
  // Source vérifiée : Statut du personnel des entreprises minières : Dahir n° 1-60-007 du 5 rejeb 1380 (24 décembre 1960), tel que modifié (mem.gov.ma)
  {
    id: 'L10_Statut',
    category: 'Santé et Sécurité',
    title: 'Statut du personnel des entreprises minières',
    officialName: 'Dahir n° 1-60-007 du 5 rejeb 1380 (24 décembre 1960) portant statut du personnel des entreprises minières, tel que modifié et complété',
    date: '1960-12-24',
    keyPoints: [
      'Désignation et rôle des Délégués à la Sécurité des ouvriers mineurs pour le fond et le jour',
      'Visites et inspections régulières des chantiers souterrains par les délégués',
      'Droit d\'alerte et consignation immédiate sur le registre officiel de sécurité en présence de danger',
      'Surveillance médicale et suivi de santé du personnel minier (voir le texte officiel)'
    ],
    decisionSummary: 'Le Statut du personnel minier consacre le rôle des Délégués de Sécurité de fond. Leurs observations consignées dans le registre réglementaire sont tenues à la disposition des autorités compétentes.',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true
  },
  {
    id: 'L11_Secours',
    category: 'Santé et Sécurité',
    title: 'Organisation des secours et du sauvetage sous terre',
    officialName: 'Référence officielle à confirmer par le responsable juridique',
    date: '2018-05-15',
    referenceAConfirmer: true,
    keyPoints: [
      'Organisation d\'un corps de sauveteurs formés aux interventions souterraines et appareils respiratoires',
      'Mise à disposition d\'équipements d\'auto-sauvetage au niveau des zones de repli et d\'évacuation',
      'Exercices et simulations d\'urgence périodiques selon le plan d\'organisation des secours (voir le texte officiel)',
      'Lignes de communication et transmission reliant le fond aux secours de surface'
    ],
    decisionSummary: 'Le plan d\'organisation des secours pour le fond est tenu à jour. Chaque intervenant doit connaître les procédures et les issues de secours fléchées vers les zones sécurisées.',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true
  },
  {
    id: 'L12_OIT',
    category: 'Normes Internationales',
    title: 'Convention OIT 176 - Sécurité et Santé dans les Mines',
    officialName: 'Convention n° 176 de l\'Organisation Internationale du Travail (1995) ; statut de ratification au Maroc à confirmer',
    date: '1995-06-22',
    referenceAConfirmer: true,
    keyPoints: [
      'Élimination ou réduction des risques miniers à la source prioritairement (bonne pratique internationale)',
      'Droit du travailleur de se retirer d\'une situation de danger grave et imminent',
      'Fourniture des équipements de protection et formation pratique préalable des agents',
      'Surveillance de l\'exposition et déclaration des événements selon les procédures en vigueur'
    ],
    decisionSummary: 'La Convention n° 176 de l\'OIT constitue un cadre international de référence pour la santé et la sécurité dans les mines souterraines (référence de bonnes pratiques).',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true
  },
  {
    id: 'L13_Loi49',
    category: 'Environnement & Eau',
    title: 'Loi 49-17 relative à l\'Évaluation Environnementale',
    officialName: 'Dahir n° 1-20-41 du 5 Rejeb 1441 (4 mars 2020) portant promulgation de la loi n° 49-17',
    date: '2020-03-04',
    referenceAConfirmer: true,
    keyPoints: [
      'Évaluation environnementale stratégique pour les projets assujettis',
      'Suivi et maîtrise des impacts cumulés (poussières, bruit, vibrations)',
      'Dispositifs d\'information et de consultation prévus par le texte officiel',
      'Mesures de suivi et respect des engagements environnementaux (voir le texte officiel)'
    ],
    decisionSummary: 'La loi 49-17 encadre l\'évaluation environnementale des projets. Les prescriptions de mitigation applicables aux travaux souterrains sont mises en œuvre conformément au texte officiel.',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true
  },
  {
    id: 'L14_Classed',
    category: 'Équipements',
    title: 'Réglementation des Établissements Classés Dangereux',
    officialName: 'Dahir du 25 août 1914 (réglementant les installations incommodes, insalubres ou dangereuses)',
    date: '1914-08-25',
    referenceAConfirmer: true,
    keyPoints: [
      'Classement des installations mécaniques et de stockage selon la nomenclature applicable',
      'Déclaration et prescriptions techniques de sécurité applicables aux installations',
      'Contrôle périodique des bacs de rétention et prévention des déversements',
      'Mesures de protection du voisinage et ségrégation des zones à risques (voir le texte officiel)'
    ],
    decisionSummary: 'Le Dahir de 1914 régit la conformité administrative des installations classées. Les prescriptions de sécurité et d\'éloignement sont appliquées selon les textes en vigueur.',
    // NE PAS UTILISER pour le scoring (valeur de démonstration)
    isCompliant: true
  }
];
