import { LegalReference } from '../types';

export const LAWS_DATA: LegalReference[] = [
  {
    id: 'L1',
    category: 'Droit Minier',
    title: 'Loi 33-13 (Code Minier Marocain)',
    officialName: 'Dahir n° 1-15-76 du 1er juillet 2015',
    date: '2015-07-01',
    keyPoints: [
      'Responsabilité civile et pénale absolue de l\'exploitant minier',
      'Obligation de garantie de la santé et de la sécurité des travailleurs de fond et de jour',
      'Réhabilitation obligatoire et sécurisation finale des sites post-exploitation',
      'Sanctions pénales immédiates en cas d\'absence de dispositifs de sécurité homologués'
    ],
    decisionSummary: 'L\'exploitant minier est légalement le premier et unique garant de la sécurité. Toute négligence sur les dispositifs d\'ancrage ou de purge engage une responsabilité de l\'état-major de la mine. Audit de conformité annuel exigé par le Ministère et la DRE.',
    isCompliant: true,
    isLawOfMonth: true
  },
  {
    id: 'L2',
    category: 'Droit Minier',
    title: 'Règlement Général des Mines (RGM - Décret 2-60-254)',
    officialName: 'Dahir du 24 décembre 1960 (Règlement Général des Mines Soumises à l\'Inspection du Ministère)',
    date: '1960-12-24',
    keyPoints: [
      'Aérage forcé obligatoire : débit d\'air renouvelé sain de minimum 50L/s par homme de fond',
      'Soutènement systématique et certifié selon classification RMR/Q-System du massif rocheux',
      'Purge obligatoire des parois, toits et fronts ("أعمال تساقط الأحجار والتهيئة" / Purge)',
      'Signalétique réfléchissante de fond et circulations encadrées avec priorité aux engins lourds'
    ],
    decisionSummary: 'Le Règlement Général de Mines (RGM) est le socle de l\'activité opérationnelle de fond. Aucun opérateur ne doit travailler sous un toit non boulonné, purgé et validé après tirs par l\'adjoint technique.',
    isCompliant: true
  },
  {
    id: 'L3_Water',
    category: 'Environnement & Eau',
    title: 'Loi 36-15 sur l\'Eau au Maroc',
    officialName: 'Dahir n° 1-16-113 du 10 août 2016 relatif à la préservation des ressources hydriques',
    date: '2016-08-10',
    keyPoints: [
      'Autorisation d\'exhaure minière délivrée par l\'Agence de Bassin Hydraulique (ABH) compétente',
      'Protection stricte des nappes souterraines contre le drainage acide ou infiltrations métalliques',
      'Suivi et décantation des rejets d\'eaux d\'infiltration et eaux industrielles de mine avant exfiltration',
      'Implantation de piézomètres réguliers pour le contrôle des niveaux et de la qualité hydrogéologique'
    ],
    decisionSummary: 'La gestion piézométrique et de l\'exhaure est un pilier de la charte de durabilité HydroMines. Une surveillance quotidienne du pH, des sulfates et métaux est requise pour préserver la nappe phréatique.',
    isCompliant: true
  },
  {
    id: 'L4_EIE',
    category: 'Environnement & Eau',
    title: 'Loi 12-03 relative aux études d\'impact sur l\'environnement (EIE)',
    officialName: 'Dahir n° 1-03-60 du 12 mai 2003 portant promulgation de la loi n° 12-03',
    date: '2003-05-12',
    keyPoints: [
      'Étude d\'Impact Environnemental approfondie requise avant tout octroi ou renouvellement de licence d\'exploitation',
      'Validation obligatoire du Plan de Gestion Environnementale et Sociale (PGES) par le comité national',
      'Surveillance active des poussières sur le carreau de mine et bruit généré par le broyage/traitement',
      'Procédure d\'enquête publique formelle avec consultations et audiences locales avant travaux'
    ],
    decisionSummary: 'L\'EIE définit les seuils d\'acceptabilité environnementale d\'un carreau de mine ou fonderie. Elle fixe les quotas de dispersion maximale de particules fines et trace le plan de mitigation d\'incident.',
    isCompliant: true
  },
  {
    id: 'L5',
    category: 'Substances Explosives',
    title: 'Loi 22-16 relative aux substances explosives à usage civil',
    officialName: 'Dahir n° 1-18-18 du 22 février 2018 (Réglementant l\'importation, le stockage et les tirs)',
    date: '2018-02-22',
    keyPoints: [
      'Dépôts et poudrières ultra-sécurisés sous contrôle de la Gendarmerie Royale et Gendarmerie des Mines',
      'Habilitation d\'État obligatoire pour tout artificier et boutefeux en charge de l\'allumage des tirs',
      'Ségrégation physique absolue et inviolable entre explosifs actifs et moyens d\'amorçage (détonateurs)',
      'Tenue infalsifiable du registre papier et numérique d\'entrées/sorties avec numéro de lot unitaire'
    ],
    decisionSummary: 'Le non-respect du décret d\'explosifs ou toute divergence de registre expose le site à un arrêt immédiat d\'activité. Les tirs de mine sont planifiés minutieusement avec évacuation intégrée du fond.',
    isCompliant: true
  },
  {
    id: 'L6',
    category: 'Santé et Sécurité',
    title: 'Code du Travail Marocain (Loi 65-99)',
    officialName: 'Dahir n° 1-03-194 du 11 septembre 2003 (Livre IV sur la Santé et Sécurité de l\'ouvrier)',
    date: '2003-09-11',
    keyPoints: [
      'Comité de Sécurité et d\'Hygiène (CSH) paritaire légalement obligatoire dès 50 salariés',
      'Droit de retrait garanti au mineur face à une situation de danger aigu, grave et imminent',
      'Fiche d\'aptitude physique rigoureuse et visite de médecine du travail spéciale pour travaux insalubres',
      'Priorité absolue de la protection collective de fond (canalisations d\'air, arrosage) sur la protection de l\'EPI'
    ],
    decisionSummary: 'L\'inspection du travail apprécie semestriellement les PV du CSH. Toute action de sécurité identifiée doit être budgétisée et déployée sous 3 mois avec reporting formel des indicateurs.',
    isCompliant: true
  },
  {
    id: 'L7_Waste',
    category: 'Environnement & Eau',
    title: 'Loi 28-00 relative à la gestion des déchets',
    officialName: 'Dahir n° 1-06-153 du 22 novembre 2006 portant promulgation de la loi n° 28-00',
    date: '2006-11-22',
    keyPoints: [
      'Stabilisation géologique et conformité structurelle permanente des digues à résidus (Tailings)',
      'Tri à la source et enlèvement certifié des huiles hydrauliques, réactifs de flottation et graisses usagées',
      'Interdiction stricte de déversement direct de stériles miniers dans des lits de cours d\'eau ou ravines',
      'Provisionnement d\'un fonds fiduciaire ou de caution bancaire dédié à la réhabilitation écologique finale'
    ],
    decisionSummary: 'La gestion durable des haldes de stériles et bassins de décantation de flottation des mines évite les ruptures catastrophiques ou l\'infiltration acide de pH basique.',
    isCompliant: true
  },
  {
    id: 'L8',
    category: 'Santé et Sécurité',
    title: 'Prescriptions d\'Hygiène et Sécurité (Décret 2-14-480)',
    officialName: 'Décret n° 2-14-480 fixant les règles de sécurité dans les chantiers de mines souterraines',
    date: '2015-07-01',
    keyPoints: [
      'Équipements de douches chaudes, vestiaires hygiéniques séparés et approvisionnement continu d\'eau filtrée',
      'Contrôle Dräger ou capteurs fixes de poussière de silice alvéolaire dans l\'air des chantiers de fond',
      'Signalétique normalisée multilingue (Français, Arabe et illustrations) sur les dangers d\'asphyxie et chutes',
      'Dispositifs d\'arrêt d\'urgence ("coupe-circuit") et consignes d\'isolement électrique au pied de chaque machine'
    ],
    decisionSummary: 'Visibilité et propreté de l\'air sont les piliers contre l\'incidence de la silicose et les pannes thermiques de matériel. Des asperseurs d\'eau à haute pression doivent rabattre les poussières lors de l\'abattage.',
    isCompliant: true
  },
  {
    id: 'L9_VGP',
    category: 'Équipements',
    title: 'Vérifications Générales Périodiques (VGP)',
    officialName: 'Arrêtés Ministériels fixant la maintenance réglementaire minimale de la machinerie lourde minière',
    date: '2020-01-01',
    keyPoints: [
      'Test d\'adéquation de levage, charge et freinage de toute scoop/chargeuse de fond (ST2D/ST2G)',
      'Épreuve de pression hydraulique et contrôle d\'épaisseur des réservoirs des compresseurs d\'alimentation',
      'Thermographie infrarouge et tests de disjoncteurs pour la prévention d\'incendies de transformateurs de fond',
      'Contrôle magnétoscopique décennal de la structure métallique des treuils de puits et câbles d\'extraction'
    ],
    decisionSummary: 'Le carnet de maintenance VGP est examiné lors de chaque incident d\'engin. La réalisation des tests par des organismes agréés indépendants (ex: LPEE ou bureaux de contrôle) dédouane l\'exploitant.',
    isCompliant: true
  }
];
