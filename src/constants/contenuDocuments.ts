// Listes de contrôle du contenu des documents obligatoires.
// Chaque point reprend une exigence du texte officiel ISO 14001:2026 ou ISO 9001:2026 (référence entre parenthèses).
// La plateforme ne lit pas le fichier : le responsable coche les points que le document traite réellement,
// l'approbateur valide le document (§7.5.2 c), et le score de la clause compte la part des points couverts.
// Les « exemples Hydromines » sont des aides de saisie, pas des exigences de la norme.

import { DOCUMENTS_OBLIGATOIRES, DocumentTemplate } from './documentsObligatoires';

export interface ContenuItem {
  id: string;
  label: string;   // exigence, formulée d'après le texte de la norme
  ref: string;     // article de la norme
  aide?: string;   // exemple adapté au métier d'Hydromines (forage de galeries, tir, marinage)
}

const pointsProcedure81 = (aideCriteres: string): ContenuItem[] => [
  { id: 'CRITERES', label: 'Critères opératoires de l\'activité établis', ref: '§8.1', aide: aideCriteres },
  { id: 'MAITRISE', label: 'Maîtrise de l\'activité conforme à ces critères (qui fait quoi, comment, quels contrôles)', ref: '§8.1' },
];

export const CONTENU_DOCUMENTS: Record<string, ContenuItem[]> = {
  // ── §4 Contexte ─────────────────────────────────────────────
  "Analyse du Contexte de l'Organisme (enjeux internes/externes) — ISO 14001": [
    { id: 'ENJEUX_EXTERNES', label: 'Enjeux externes pertinents qui influencent les résultats attendus du système', ref: '§4.1', aide: 'Exemple : exigences environnementales du donneur d\'ordre, réglementation marocaine, voisinage des sites' },
    { id: 'ENJEUX_INTERNES', label: 'Enjeux internes pertinents qui influencent les résultats attendus du système', ref: '§4.1', aide: 'Exemple : effectifs et compétences, état du matériel, organisation des postes' },
    { id: 'CONDITIONS_ENV', label: 'Conditions environnementales affectées par Hydromines ou pouvant l\'affecter (pollution, ressources naturelles, changement climatique, biodiversité, santé des écosystèmes)', ref: '§4.1', aide: 'Exemple : poussières de foration et de tir, eau d\'exhaure, fortes chaleurs, crues' },
  ],
  "Registre des Parties Intéressées et leurs Besoins/Attentes — ISO 14001": [
    { id: 'PARTIES', label: 'Parties intéressées pertinentes pour le système de management environnemental', ref: '§4.2 a', aide: 'Exemple : donneur d\'ordre, administration, personnel, riverains' },
    { id: 'BESOINS', label: 'Besoins et attentes pertinents de chacune (leurs exigences)', ref: '§4.2 b' },
    { id: 'OBLIGATIONS', label: 'Besoins et attentes qui deviennent des obligations de conformité traitées par le système', ref: '§4.2 c' },
  ],
  "Périmètre du Système de Management Environnemental (Scope)": [
    { id: 'LIMITES', label: 'Limites et applicabilité du système déterminées', ref: '§4.3' },
    { id: 'ENJEUX', label: 'Prise en compte des enjeux internes et externes de 4.1', ref: '§4.3 a' },
    { id: 'OBLIGATIONS', label: 'Prise en compte des obligations de conformité de 4.2', ref: '§4.3 b' },
    { id: 'UNITES', label: 'Unités, fonctions et limites physiques (sites couverts)', ref: '§4.3 c', aide: 'Exemple : SMI, Oumejrane, Koudia Aicha, Ouansimi, Bou-Azzer, galeries en souterrain et parking Hydromines en surface (administration, véhicules, espace des équipes, cuve de gasoil, douches, placards, fosse des engins, magasin)' },
    { id: 'ACTIVITES', label: 'Activités, produits et services couverts', ref: '§4.3 d', aide: 'Exemple : plans de tir et de foration, forage de galeries, tir, marinage, soutènement, activités du parking Hydromines' },
    { id: 'AUTORITE', label: 'Autorité et capacité d\'Hydromines à maîtriser et à influencer le cycle de vie de ses activités, produits et services', ref: '§4.3 e' },
    { id: 'TOUT_INCLUS', label: 'Toutes les activités situées dans le périmètre sont incluses dans le système', ref: '§4.3' },
    { id: 'DISPONIBLE', label: 'Périmètre disponible pour les parties intéressées', ref: '§4.3' },
  ],
  "Cartographie des Processus Environnementaux et leurs Interactions": [
    { id: 'PROCESSUS', label: 'Processus nécessaires au système et leurs interactions', ref: '§4.4' },
    { id: 'CONNAISSANCES', label: 'Prise en compte des connaissances acquises en 4.1 et 4.2', ref: '§4.4' },
  ],

  // ── §5 Leadership ───────────────────────────────────────────
  "Preuve d'Engagement de la Direction — ISO 14001 (Leadership)": [
    { id: 'A', label: 'La direction assume la responsabilité de l\'efficacité du système', ref: '§5.1 a' },
    { id: 'B', label: 'Politique et objectifs environnementaux établis et compatibles avec l\'orientation stratégique et le contexte', ref: '§5.1 b' },
    { id: 'C', label: 'Exigences du système intégrées aux processus métier', ref: '§5.1 c' },
    { id: 'D', label: 'Ressources nécessaires au système disponibles', ref: '§5.1 d' },
    { id: 'E', label: 'Communication sur l\'importance d\'un management environnemental efficace et de la conformité aux exigences du système de management environnemental', ref: '§5.1 e' },
    { id: 'F', label: 'Le système atteint les résultats attendus', ref: '§5.1 f' },
    { id: 'G', label: 'Orientation et soutien des personnes pour contribuer à l\'efficacité du système', ref: '§5.1 g' },
    { id: 'H', label: 'Promotion de l\'amélioration continue', ref: '§5.1 h' },
    { id: 'I', label: 'Soutien des autres rôles pertinents pour qu\'ils démontrent leur leadership dans leur domaine de responsabilité', ref: '§5.1 i' },
  ],
  "Politique Environnementale": [
    { id: 'A', label: 'Adaptée à la finalité et au contexte, dont la nature, l\'ampleur et les impacts environnementaux des activités, produits et services', ref: '§5.2 a' },
    { id: 'B', label: 'Fournit un cadre pour fixer les objectifs environnementaux', ref: '§5.2 b' },
    { id: 'C', label: 'Engagement de protection de l\'environnement, dont la prévention de la pollution, et autres engagements propres au contexte', ref: '§5.2 c' },
    { id: 'D', label: 'Engagement à respecter les obligations de conformité', ref: '§5.2 d' },
    { id: 'E', label: 'Engagement d\'amélioration continue du système pour améliorer la performance environnementale', ref: '§5.2 e' },
    { id: 'COMMUNIQUEE', label: 'Communiquée au sein de l\'entreprise', ref: '§5.2' },
    { id: 'DISPONIBLE', label: 'Disponible pour les parties intéressées', ref: '§5.2' },
  ],
  "Organigramme des Rôles et Responsabilités Environnementales": [
    { id: 'ATTRIBUEES', label: 'Responsabilités et autorités des rôles pertinents attribuées et communiquées', ref: '§5.3' },
    { id: 'A', label: 'Responsable désigné pour assurer la conformité du système à la norme', ref: '§5.3 a' },
    { id: 'B', label: 'Responsable désigné pour rendre compte à la direction de la performance du système, dont la performance environnementale', ref: '§5.3 b' },
  ],

  // ── §6 Planification ───────────────────────────────────────
  "Procédure de planification : aspects, obligations, risques et opportunités": [
    { id: 'P612', label: 'Processus de détermination des aspects environnementaux', ref: '§6.1.1 et §6.1.2' },
    { id: 'P613', label: 'Processus de détermination des obligations de conformité', ref: '§6.1.1 et §6.1.3' },
    { id: 'P614', label: 'Processus de détermination des risques et opportunités', ref: '§6.1.1 et §6.1.4' },
    { id: 'P615', label: 'Processus de planification des actions', ref: '§6.1.1 et §6.1.5' },
  ],
  "Registre des aspects environnementaux": [
    { id: 'MAITRISE_INFLUENCE', label: 'Aspects que Hydromines maîtrise et ceux qu\'elle peut influencer', ref: '§6.1.2', aide: 'En galerie et au parking Hydromines : cuve de gasoil, fosse des engins, douches, magasin' },
    { id: 'IMPACTS', label: 'Impacts environnementaux associés à chaque aspect', ref: '§6.1.2', aide: 'Exemple : poussières → qualité de l\'air ; huiles usagées → pollution du sol' },
    { id: 'CYCLE_VIE', label: 'Perspective de cycle de vie prise en compte', ref: '§6.1.2' },
    { id: 'CONDITIONS', label: 'Conditions normales et anormales', ref: '§6.1.2 a' },
    { id: 'CHANGEMENTS', label: 'Changements, dont les développements planifiés ou nouveaux et les activités, produits et services nouveaux ou modifiés', ref: '§6.1.2 b' },
    { id: 'URGENCES', label: 'Situations d\'urgence potentielles, dont celles qui peuvent avoir un impact environnemental', ref: '§6.1.2 c', aide: 'Exemple : déversement d\'huile hydraulique, rupture de flexible, incendie d\'engin' },
    { id: 'SIGNIFICATIFS', label: 'Aspects significatifs identifiés', ref: '§6.1.2' },
    { id: 'COMMUNICATION', label: 'Communication des aspects significatifs aux différents niveaux et fonctions, selon le cas', ref: '§6.1.2' },
  ],
  "Critères de détermination des aspects environnementaux significatifs": [
    { id: 'CRITERES', label: 'Critères établis pour déterminer les aspects qui ont ou peuvent avoir un impact significatif', ref: '§6.1.2' },
    { id: 'APPLICATION', label: 'Mode d\'application des critères aux aspects du registre', ref: '§6.1.2' },
  ],
  "Registre des obligations de conformité environnementales": [
    { id: 'A', label: 'Obligations de conformité liées aux aspects environnementaux déterminées et accessibles', ref: '§6.1.3 a' },
    { id: 'B', label: 'Manière dont chaque obligation s\'applique à Hydromines', ref: '§6.1.3 b' },
    { id: 'C', label: 'Prise en compte des obligations dans le système', ref: '§6.1.3 c' },
  ],

  // ── §7 Support ─────────────────────────────────────────────
  "Plan de ressources du système de management environnemental": [
    { id: 'DETERMINEES', label: 'Ressources nécessaires au système déterminées', ref: '§7.1' },
    { id: 'FOURNIES', label: 'Ressources fournies pour établir, mettre en œuvre, tenir à jour et améliorer le système', ref: '§7.1' },
  ],
  "Matrice des compétences environnementales": [
    { id: 'A', label: 'Compétences nécessaires des personnes dont le travail influe sur la performance environnementale et les obligations de conformité', ref: '§7.2 a' },
    { id: 'B', label: 'Base de la compétence : formation initiale, formation ou expérience appropriée', ref: '§7.2 b' },
    { id: 'C', label: 'Besoins de formation liés aux aspects environnementaux et au système', ref: '§7.2 c' },
    { id: 'D', label: 'Le cas échéant, actions pour acquérir la compétence et évaluation de leur efficacité', ref: '§7.2 d' },
    { id: 'PREUVES', label: 'Preuves de compétence conservées', ref: '§7.2' },
  ],

  // ── §8 Réalisation ─────────────────────────────────────────
  "Critères opératoires et maîtrise des opérations à impact environnemental": [
    { id: 'ACTIONS_6', label: 'Processus permettant de mettre en œuvre les actions déterminées à l\'article 6 (6.1.5, 6.2)', ref: '§8.1' },
    { id: 'CRITERES', label: 'Critères opératoires des processus établis', ref: '§8.1' },
    { id: 'MAITRISE', label: 'Maîtrise des processus conforme aux critères', ref: '§8.1' },
    { id: 'CHANGEMENTS', label: 'Maîtrise des changements planifiés et revue des conséquences des changements non prévus, avec actions d\'atténuation si nécessaire', ref: '§8.1' },
    { id: 'EXTERNALISES', label: 'Processus, produits ou services fournis par des prestataires externes maîtrisés ou influencés, avec le type et l\'étendue de cette maîtrise', ref: '§8.1', aide: 'Exemple : collecte des déchets, transport du personnel, explosifs, gasoil, huiles' },
  ],
  "Procédure de gestion des déchets dangereux": [
    ...pointsProcedure81('Exemple : tri des huiles usagées et chiffons souillés, conditions de stockage, quantité avant enlèvement'),
    { id: 'PRESTATAIRES', label: 'Exigences environnementales communiquées aux prestataires concernés', ref: '§8.1 c', aide: 'Exemple : collecteur des huiles usagées et des déchets souillés' },
  ],
  "Procédure de gestion de l'arsenic — BOU-AZZER": [
    ...pointsProcedure81('Exemple : arrosage du front et des tas, ventilation, gestion des eaux chargées, seuils de poussières'),
  ],
  "Applicabilité des exigences de cycle de vie (§8.1 a et d)": [
    { id: 'A', label: 'Exigences environnementales maîtrisées dans la conception et le développement du service, à chaque étape du cycle de vie', ref: '§8.1 a', aide: 'Hydromines établit ses plans de tir et de foration : y intégrer poussières, vibrations, quantité d\'explosifs, ventilation après tir, eau de foration et déchets d\'emballage' },
    { id: 'B', label: 'Exigences environnementales déterminées pour l\'achat de produits et de services, selon le cas', ref: '§8.1 b' },
    { id: 'C', label: 'Exigences environnementales communiquées aux prestataires externes, dont les sous-traitants', ref: '§8.1 c' },
    { id: 'D', label: 'Besoin d\'informer sur les impacts environnementaux significatifs potentiels liés au transport ou à la livraison, à l\'utilisation, au traitement en fin de vie et à l\'élimination finale de ses produits et services : examiné, conclusion écrite', ref: '§8.1 d', aide: 'Examiner ce qui est remis au donneur d\'ordre (galeries creusées, déblais laissés sur site, résidus d\'explosifs, déblais arséniés à Bou-Azzer) et écrire pourquoi une information est ou n\'est pas nécessaire' },
  ],
  "Plan d'urgence environnemental": [
    { id: 'SITUATIONS', label: 'Situations d\'urgence potentielles déterminées en 6.1.2', ref: '§8.2' },
    { id: 'A', label: 'Actions planifiées pour prévenir ou atténuer les impacts environnementaux des urgences', ref: '§8.2 a', aide: 'Exemple : absorbants et bacs de rétention près des engins, et au parking Hydromines près de la cuve de gasoil et de la fosse des engins' },
    { id: 'B', label: 'Réponse aux situations d\'urgence réelles', ref: '§8.2 b' },
    { id: 'C', label: 'Actions proportionnées à l\'ampleur de l\'urgence et à l\'impact environnemental potentiel', ref: '§8.2 c' },
    { id: 'D', label: 'Tests périodiques des actions de réponse planifiées, quand c\'est réalisable', ref: '§8.2 d' },
    { id: 'E', label: 'Revue et révision périodiques, notamment après une urgence ou un test', ref: '§8.2 e' },
    { id: 'F', label: 'Information et formation pertinentes, selon le cas, des parties intéressées pertinentes, dont les personnes travaillant sous son contrôle (y compris sous-traitants)', ref: '§8.2 f' },
  ],

  // ── §9 Évaluation des performances ─────────────────────────
  "Processus de communication environnementale": [
    { id: 'A', label: 'Ce qui est communiqué', ref: '§7.4.1 a', aide: 'Exemple : politique, aspects significatifs, résultats des relevés, incidents, exigences aux prestataires' },
    { id: 'B', label: 'Quand communiquer', ref: '§7.4.1 b', aide: 'Exemple : résultats chaque mois, incident le jour même, rapport demandé par un texte à sa date' },
    { id: 'C', label: 'Avec qui communiquer, en interne et en externe', ref: '§7.4.1 c', aide: 'Exemple : équipes de galerie et du parking, donneur d\'ordre, autorités, collecteur des déchets' },
    { id: 'D', label: 'Comment communiquer', ref: '§7.4.1 d', aide: 'Exemple : causeries, messages officiels, affichage au parking, courrier au donneur d\'ordre' },
    { id: 'OBLIGATIONS', label: 'Obligations de conformité prises en compte (communications imposées par un texte)', ref: '§7.4.1' },
    { id: 'FIABILITE', label: 'Informations communiquées cohérentes avec celles du système et fiables', ref: '§7.4.1' },
    { id: 'REPONSE', label: 'Réponse aux communications pertinentes reçues', ref: '§7.4.1' },
    { id: 'INTERNE', label: 'Communication interne entre niveaux et fonctions, y compris les changements du système, et contribution du personnel à l\'amélioration', ref: '§7.4.2 a et b' },
  ],
  "Plan de surveillance et de mesure environnementale": [
    { id: 'EVALUATION', label: 'Évaluation de la performance environnementale et de l\'efficacité du système', ref: '§9.1.1' },
    { id: 'A', label: 'Ce qui doit être surveillé, mesuré et analysé', ref: '§9.1.1 a', aide: 'Exemple : consommation d\'eau et de gasoil, poussières, déchets produits' },
    { id: 'B', label: 'Méthodes de surveillance, de mesure, d\'analyse et d\'évaluation', ref: '§9.1.1 b' },
    { id: 'C', label: 'Critères d\'évaluation de la performance environnementale et indicateurs', ref: '§9.1.1 c' },
    { id: 'D', label: 'Moments de la surveillance et de la mesure', ref: '§9.1.1 d' },
    { id: 'E', label: 'Moments de l\'analyse et de l\'évaluation des résultats', ref: '§9.1.1 e' },
    { id: 'ETALONNAGE', label: 'Équipements de surveillance et de mesure étalonnés ou vérifiés, utilisés et entretenus, selon le cas', ref: '§9.1.1' },
    { id: 'COMMUNICATION', label: 'Communication interne et externe des informations de performance environnementale', ref: '§9.1.1' },
  ],
  "Registre de conformité réglementaire environnementale": [
    { id: 'FREQUENCE', label: 'Fréquence de l\'évaluation de la conformité', ref: '§9.1.2 a' },
    { id: 'EVALUATION', label: 'Résultat de l\'évaluation de chaque obligation', ref: '§9.1.2 b' },
    { id: 'ACTIONS', label: 'Actions menées si nécessaire', ref: '§9.1.2 b' },
    { id: 'STATUT', label: 'Connaissance à jour du statut de conformité', ref: '§9.1.2 c' },
  ],
  "Programme d'audit interne environnemental": [
    { id: 'INTERVALLES', label: 'Audits à intervalles planifiés, vérifiant la conformité aux exigences propres d\'Hydromines et à la norme, et l\'efficacité de la mise en œuvre', ref: '§9.2.1' },
    { id: 'CONTENU', label: 'Fréquence, méthodes, responsabilités, exigences de planification et compte rendu', ref: '§9.2.2' },
    { id: 'PRISE_EN_COMPTE', label: 'Prise en compte de l\'importance environnementale des processus, des changements et des résultats des audits précédents', ref: '§9.2.2' },
    { id: 'A', label: 'Objectifs, critères et périmètre de chaque audit', ref: '§9.2.2 a' },
    { id: 'B', label: 'Choix des auditeurs et réalisation des audits pour assurer l\'objectivité et l\'impartialité', ref: '§9.2.2 b' },
    { id: 'C', label: 'Compte rendu des résultats à la direction concernée', ref: '§9.2.2 c' },
  ],
  // ── ISO 9001:2026, chapitres 4 et 5 (texte officiel, pages 6 à 9) ──
  "Analyse du Contexte de l'Organisme (enjeux internes/externes) — ISO 9001": [
    { id: 'ENJEUX_EXTERNES', label: 'Enjeux externes pertinents qui ont une incidence sur les résultats attendus du système qualité', ref: '§4.1', aide: 'Exemple : exigences et délais du donneur d\'ordre, concurrence entre sous-traitants, réglementation minière marocaine' },
    { id: 'ENJEUX_INTERNES', label: 'Enjeux internes pertinents qui ont une incidence sur les résultats attendus du système qualité', ref: '§4.1', aide: 'Exemple : compétences des foreurs et boutefeux, disponibilité des engins, organisation des postes' },
    { id: 'CLIMAT', label: 'Il est déterminé si certains de ces enjeux découlent des changements climatiques', ref: '§4.1', aide: 'Exemple : fortes chaleurs au fond, crues ou pluies qui coupent l\'accès aux sites, manque d\'eau' },
    { id: 'SURVEILLANCE', label: 'Manière dont les informations sur ces enjeux sont surveillées et revues', ref: '§4.1', aide: 'Exemple : revue à chaque revue de direction et à chaque nouveau contrat' },
  ],
  "Registre des Parties Intéressées et leurs Exigences — ISO 9001": [
    { id: 'PARTIES', label: 'Parties intéressées pertinentes pour le système qualité', ref: '§4.2 a', aide: 'Exemple : donneur d\'ordre, personnel, prestataires externes, administration' },
    { id: 'EXIGENCES', label: 'Exigences pertinentes de chacune de ces parties intéressées', ref: '§4.2 b', aide: 'Exemple : mètres et section de galerie demandés par le donneur d\'ordre' },
    { id: 'TRAITEES', label: 'Exigences qui seront traitées par le système qualité', ref: '§4.2 c' },
    { id: 'SURVEILLANCE', label: 'Manière dont ces parties intéressées et leurs exigences sont surveillées et revues', ref: '§4.2' },
  ],
  "Périmètre du Système de Management de la Qualité (Scope)": [
    { id: 'ENJEUX', label: 'Prise en compte des enjeux internes et externes (4.1)', ref: '§4.3 a' },
    { id: 'EXIGENCES', label: 'Prise en compte des exigences des parties intéressées (4.2)', ref: '§4.3 b' },
    { id: 'SERVICES', label: 'Prise en compte des produits et services de l\'organisme', ref: '§4.3 c' },
    { id: 'LIMITES', label: 'Limites du système : sites, activités et organisation couverts', ref: '§4.3', aide: 'Exemple : les 5 sites et leurs chantiers ; forage, tir, déblayage, soutènement' },
    { id: 'TYPES', label: 'Types de produits et services couverts', ref: '§4.3', aide: 'Exemple : creusement de galeries souterraines pour le donneur d\'ordre' },
    { id: 'NON_APPLICABLES', label: 'Justification de toute exigence jugée non applicable', ref: '§4.3', aide: 'Renvoi au document « Applicabilité des exigences ISO 9001 »' },
  ],
  "Cartographie des Processus Qualité et Système de Management (SMQ)": [
    { id: 'A', label: 'Processus nécessaires au système qualité et leur application dans tout l\'organisme', ref: '§4.4.1 a' },
    { id: 'B', label: 'Éléments d\'entrée requis et éléments de sortie attendus de chaque processus', ref: '§4.4.1 b' },
    { id: 'C', label: 'Séquence et interaction des processus', ref: '§4.4.1 c' },
    { id: 'D', label: 'Critères et méthodes de maîtrise, avec la surveillance, les mesures et les indicateurs de performance', ref: '§4.4.1 d', aide: 'Exemple : mètres avancés par poste, taux de reprise, respect du plan de tir' },
    { id: 'E', label: 'Ressources nécessaires et leur disponibilité', ref: '§4.4.1 e' },
    { id: 'F', label: 'Responsabilités et autorités de chaque processus', ref: '§4.4.1 f' },
    { id: 'G', label: 'Traitement des risques et opportunités (6.1)', ref: '§4.4.1 g' },
    { id: 'H', label: 'Évaluation des processus et changements pour atteindre les résultats attendus', ref: '§4.4.1 h' },
    { id: 'I', label: 'Amélioration des processus et du système qualité', ref: '§4.4.1 i' },
    { id: 'DOC_SUPPORT', label: 'Informations documentées qui servent de support au fonctionnement des processus', ref: '§4.4.2 a' },
    { id: 'DOC_PREUVE', label: 'Informations documentées conservées comme preuve que les processus sont mis en œuvre comme prévu', ref: '§4.4.2 b' },
  ],
  "Preuve d'Engagement de la Direction — ISO 9001 (Leadership)": [
    { id: 'A', label: 'Politique et objectifs qualité établis et compatibles avec l\'orientation stratégique', ref: '§5.1.1 a' },
    { id: 'B', label: 'Exigences du système qualité intégrées aux processus métier', ref: '§5.1.1 b' },
    { id: 'C', label: 'Ressources nécessaires au système qualité disponibles', ref: '§5.1.1 c' },
    { id: 'D', label: 'Communication sur l\'importance d\'un système qualité efficace et de la conformité à ses exigences', ref: '§5.1.1 d' },
    { id: 'E', label: 'Le système qualité atteint ses résultats attendus', ref: '§5.1.1 e' },
    { id: 'F', label: 'Orientation et soutien des personnes pour qu\'elles contribuent à l\'efficacité du système', ref: '§5.1.1 f' },
    { id: 'G', label: 'Promotion de l\'amélioration continue', ref: '§5.1.1 g' },
    { id: 'H', label: 'Soutien des autres rôles pertinents dans leur domaine de responsabilité', ref: '§5.1.1 h', aide: 'Exemple : responsables de site, chefs de chantier' },
    { id: 'J', label: 'Promotion de l\'approche processus', ref: '§5.1.1 j' },
    { id: 'K', label: 'Promotion de l\'approche par les risques et par les opportunités', ref: '§5.1.1 k' },
    { id: 'L', label: 'Responsabilité de l\'efficacité du système qualité assumée par la direction', ref: '§5.1.1 l' },
  ],
  "Culture Qualité et Éthique": [
    { id: 'CULTURE', label: 'Promotion par la direction d\'une culture de la qualité', ref: '§5.1.1 i' },
    { id: 'ETHIQUE', label: 'Promotion par la direction d\'un comportement éthique', ref: '§5.1.1 i' },
    { id: 'VALEURS', label: 'Valeurs partagées et attitudes attendues', ref: '§5.1.1 NOTE 2' },
    { id: 'PRATIQUES', label: 'Pratiques et actions qui montrent cette culture sur le terrain', ref: '§5.1.1 NOTE 2', aide: 'Exemple : arrêter le tir quand le plan n\'est pas respecté, déclarer une erreur sans sanction' },
  ],
  "Revue des Exigences du Donneur d'Ordre": [
    { id: 'A', label: 'Exigences du client et exigences légales et réglementaires déterminées, comprises et satisfaites en permanence', ref: '§5.1.2 a' },
    { id: 'B', label: 'Risques et opportunités pouvant toucher la conformité du service et la satisfaction du client déterminés et traités', ref: '§5.1.2 b' },
    { id: 'C', label: 'Amélioration de la satisfaction du client maintenue comme priorité', ref: '§5.1.2 c' },
  ],
  "Politique Qualité": [
    { id: 'A', label: 'Appropriée à la finalité de l\'organisme', ref: '§5.2.1 a' },
    { id: 'B', label: 'Cadre pour établir les objectifs qualité', ref: '§5.2.1 b' },
    { id: 'C', label: 'Engagement de satisfaire aux exigences applicables', ref: '§5.2.1 c' },
    { id: 'D', label: 'Engagement d\'amélioration continue du système qualité', ref: '§5.2.1 d' },
    { id: 'E', label: 'Prise en compte du contexte et soutien de l\'orientation stratégique', ref: '§5.2.1 e' },
    { id: 'DOCUMENTEE', label: 'Disponible sous forme d\'information documentée', ref: '§5.2.2 a' },
    { id: 'PARTIES', label: 'Disponible pour les parties intéressées, le cas échéant', ref: '§5.2.2 c', aide: 'Exemple : affichée sur les sites, transmise au donneur d\'ordre sur demande' },
  ],
  "Organigramme des Rôles, Responsabilités et Autorités Qualité": [
    { id: 'ATTRIBUES', label: 'Responsabilités et autorités des rôles pertinents attribuées et communiquées', ref: '§5.3' },
    { id: 'A', label: 'Responsable de la conformité du système qualité à la norme', ref: '§5.3 a' },
    { id: 'B', label: 'Responsable de rendre compte des performances du système qualité à la direction', ref: '§5.3 b' },
    { id: 'C', label: 'Responsable de s\'assurer que les processus délivrent leurs résultats attendus', ref: '§5.3 c' },
    { id: 'D', label: 'Responsable de la promotion de l\'orientation client à tous les niveaux', ref: '§5.3 d' },
    { id: 'E', label: 'Responsable de rendre compte à la direction des opportunités d\'amélioration', ref: '§5.3 e' },
    { id: 'F', label: 'Responsable de la continuité du système qualité, y compris lors des changements', ref: '§5.3 f' },
  ],
  // ── ISO 9001:2026, chapitre 7 (texte officiel, pages 11 à 14) ──
  "Détermination des Ressources Nécessaires": [
    { id: 'DETERMINER', label: 'Ressources nécessaires au système qualité déterminées et fournies', ref: '§7.1.1' },
    { id: 'A', label: 'Capacités et contraintes des ressources internes existantes', ref: '§7.1.1 a', aide: 'Exemple : nombre de foreurs qualifiés par site, jumbos disponibles, postes en 3×8' },
    { id: 'B', label: 'Ce qu\'il faut se procurer auprès de prestataires externes', ref: '§7.1.1 b', aide: 'Exemple : réparation des engins, analyses, formations externes' },
  ],
  "Plan de Dotation en Personnel de Forage": [
    { id: 'EFFECTIF', label: 'Effectif nécessaire déterminé par processus et par site', ref: '§7.1.2', aide: 'Exemple : foreurs, aides-foreurs, boutefeux, conducteurs d\'engins par chantier et par poste' },
    { id: 'FOURNI', label: 'Manière dont cet effectif est fourni et maintenu (recrutement, remplacement, absences)', ref: '§7.1.2' },
  ],
  "Plan de Maintenance des Infrastructures de Forage": [
    { id: 'BATIMENTS', label: 'Bâtiments et services associés', ref: '§7.1.3 NOTE a', aide: 'Exemple : bureaux de site, magasin, ateliers' },
    { id: 'EQUIPEMENTS', label: 'Équipements, matériels et logiciels', ref: '§7.1.3 NOTE b', aide: 'Exemple : jumbos, chargeuses, perforatrices, compresseurs' },
    { id: 'TRANSPORT', label: 'Moyens de transport', ref: '§7.1.3 NOTE c', aide: 'Exemple : véhicules de liaison, transport du personnel' },
    { id: 'TIC', label: 'Technologies de l\'information et de la communication', ref: '§7.1.3 NOTE d', aide: 'Exemple : téléphones, radios, plateforme QHSE Hydromines' },
    { id: 'MAINTENIR', label: 'Manière dont l\'infrastructure est maintenue (contrôles, entretien, réparations)', ref: '§7.1.3' },
  ],
  "Politique Environnement de Travail": [
    { id: 'SOCIAUX', label: 'Facteurs sociaux (environnement non discriminatoire, calme, non conflictuel)', ref: '§7.1.4 NOTE a' },
    { id: 'PSYCHOLOGIQUES', label: 'Facteurs psychologiques (réduction du stress, prévention de l\'épuisement)', ref: '§7.1.4 NOTE b', aide: 'Exemple : postes de nuit, isolement des équipes au fond' },
    { id: 'PHYSIQUES', label: 'Facteurs physiques (température, chaleur, humidité, lumière, circulation d\'air, hygiène, bruit)', ref: '§7.1.4 NOTE c', aide: 'Exemple : chaleur et aérage au fond, éclairage des fronts, bruit des perforatrices' },
    { id: 'PERENNISER', label: 'Manière dont cet environnement est fourni et pérennisé', ref: '§7.1.4' },
  ],
  "Registre des Connaissances Organisationnelles Qualité": [
    { id: 'DETERMINEES', label: 'Connaissances nécessaires aux processus et aux résultats attendus déterminées', ref: '§7.1.6', aide: 'Exemple : lecture du plan de tir, réglage de la maille, purge, soutènement' },
    { id: 'CONSERVEES', label: 'Connaissances conservées', ref: '§7.1.6', aide: 'Exemple : fiches de bonnes pratiques, film de forage' },
    { id: 'PARTAGEES', label: 'Connaissances appliquées et partagées autant que nécessaire', ref: '§7.1.6' },
    { id: 'NOUVELLES', label: 'Manière d\'acquérir ou d\'accéder aux connaissances supplémentaires et aux mises à jour', ref: '§7.1.6' },
  ],
  "Matrice des Compétences par Fonction": [
    { id: 'A', label: 'Compétences nécessaires déterminées pour chaque fonction qui a une incidence sur la qualité', ref: '§7.2 a', aide: 'Exemple : foreur, boutefeu, chef de chantier, conducteur d\'engin' },
    { id: 'B', label: 'Critères de compétence : formation initiale ou professionnelle, ou expérience appropriée', ref: '§7.2 b' },
    { id: 'C', label: 'Actions pour acquérir les compétences manquantes et évaluation de leur efficacité', ref: '§7.2 c' },
    { id: 'PREUVES', label: 'Preuves des compétences conservées (diplômes, habilitations, attestations)', ref: '§7.2' },
  ],
  "Matrice de Communication du SMQ": [
    { id: 'A', label: 'Sur quoi communiquer', ref: '§7.4 a' },
    { id: 'B', label: 'Quand communiquer', ref: '§7.4 b' },
    { id: 'C', label: 'Avec qui communiquer (interne et externe)', ref: '§7.4 c', aide: 'Exemple : équipes au fond, donneur d\'ordre, prestataires' },
    { id: 'D', label: 'Comment communiquer', ref: '§7.4 d', aide: 'Exemple : causerie au début du poste, réunion, email, messagerie de la plateforme' },
    { id: 'E', label: 'Qui communique', ref: '§7.4 e' },
  ],
  // ── ISO 9001:2026, chapitre 8 (texte officiel, pages 15 à 22) ──
  "Plan de Maîtrise du Forage": [
    { id: 'A', label: 'Exigences du donneur d\'ordre pour la galerie déterminées (voir 8.2)', ref: '§8.1 a', aide: 'Exemple : section, pente, direction et longueur demandées' },
    { id: 'B', label: 'Critères d\'acceptation de la galerie', ref: '§8.1 b', aide: 'Exemple : section dans la tolérance, direction suivant l\'axe donné par le géomètre, front purgé' },
    { id: 'C', label: 'Critères du processus de forage et de tir', ref: '§8.1 c', aide: 'Exemple : plan de tir, maille, longueur de foration, chargement, purge, soutènement' },
    { id: 'D', label: 'Maîtrise du processus sur le terrain conformément aux critères', ref: '§8.1 d', aide: 'Exemple : qui vérifie quoi, à quel moment du poste' },
    { id: 'E', label: 'Ressources nécessaires pour obtenir une galerie conforme', ref: '§8.1 e' },
    { id: 'ERREUR_HUMAINE', label: 'Actions pour prévenir l\'erreur humaine', ref: '§8.5.1 g', aide: 'Exemple : vérification du front et de la foration par le mineur, et le chef de poste s\'il est dans la galerie, avant le chargement ; arrêt et annonce au chef de poste en cas de risque' },
  ],
  "Exigences Applicables au Service de Forage": [
    { id: 'A', label: 'Exigences du service définies', ref: '§8.2.2 a' },
    { id: 'A1', label: 'Exigences légales et réglementaires applicables', ref: '§8.2.2 a 1', aide: 'Exemple : règlement minier, transport et usage des explosifs' },
    { id: 'A2', label: 'Exigences jugées nécessaires par Hydromines', ref: '§8.2.2 a 2' },
    { id: 'B', label: 'Capacité de Hydromines à répondre aux demandes', ref: '§8.2.2 b' },
  ],
  "Revue de Commande ou de Contrat avant Engagement": [
    { id: 'A', label: 'Exigences définies par le client, y compris la livraison et l\'après-livraison', ref: '§8.2.3.1 a', aide: 'Exemple : métrage, section, délais, conditions de remise de la galerie' },
    { id: 'B', label: 'Exigences non formulées par le client mais nécessaires à l\'usage prévu', ref: '§8.2.3.1 b' },
    { id: 'C', label: 'Exigences spécifiées par Hydromines', ref: '§8.2.3.1 c' },
    { id: 'D', label: 'Exigences légales et réglementaires applicables', ref: '§8.2.3.1 d' },
    { id: 'E', label: 'Écarts entre le contrat et les exigences exprimées avant, et leur résolution', ref: '§8.2.3.1 e' },
    { id: 'CONFIRMATION', label: 'Confirmation des exigences quand le client ne les fournit pas par écrit', ref: '§8.2.3.1' },
    { id: 'RESULTATS', label: 'Résultats de la revue et nouvelles exigences conservés', ref: '§8.2.3.2 a, b' },
  ],
  "Gestion des Modifications de Commande": [
    { id: 'MAJ', label: 'Informations documentées mises à jour quand les exigences changent', ref: '§8.2.4', aide: 'Exemple : avenant, nouvelle section, nouveau délai' },
    { id: 'COMMUNIQUEES', label: 'Modifications communiquées aux personnes concernées', ref: '§8.2.4', aide: 'Exemple : responsable de site, chefs de poste, équipes' },
  ],
  "Procédure de Maîtrise des Prestataires Externes": [
    { id: 'A', label: 'Processus externalisés placés sous le contrôle du système qualité', ref: '§8.4.2 a' },
    { id: 'B', label: 'Maîtrise exercée sur le prestataire et sur ce qu\'il fournit', ref: '§8.4.2 b' },
    { id: 'C1', label: 'Impact du prestataire sur la satisfaction des exigences du client et légales', ref: '§8.4.2 c 1' },
    { id: 'C2', label: 'Efficacité de la maîtrise exercée par le prestataire lui-même', ref: '§8.4.2 c 2' },
    { id: 'D', label: 'Vérifications pour s\'assurer que ce qui est fourni est conforme', ref: '§8.4.2 d', aide: 'Exemple : réception des pièces, contrôle après réparation d\'un engin' },
  ],
  "Exigences Communiquées aux Prestataires Externes": [
    { id: 'ADEQUATION', label: 'Exigences vérifiées avant d\'être communiquées', ref: '§8.4.3' },
    { id: 'A', label: 'Processus, produits et services à fournir', ref: '§8.4.3 a' },
    { id: 'B', label: 'Approbation des produits, des méthodes et équipements, et de la libération', ref: '§8.4.3 b' },
    { id: 'C', label: 'Compétences et qualifications requises', ref: '§8.4.3 c' },
    { id: 'D', label: 'Interactions avec Hydromines et, le cas échéant, le donneur d\'ordre', ref: '§8.4.3 d' },
    { id: 'E', label: 'Maîtrise et surveillance des performances du prestataire', ref: '§8.4.3 e' },
    { id: 'F', label: 'Vérifications prévues chez le prestataire ou ailleurs', ref: '§8.4.3 f' },
  ],
  "Procédure d'Identification et de Traçabilité": [
    { id: 'A', label: 'Moyens d\'identifier les éléments de sortie', ref: '§8.5.2 a', aide: 'Exemple : nom de la galerie, chantier, niveau, repères' },
    { id: 'B', label: 'État de chaque élément par rapport aux contrôles', ref: '§8.5.2 b', aide: 'Exemple : foré, tiré, purgé, soutenu, attaché' },
    { id: 'C', label: 'Identification unique quand la traçabilité est exigée', ref: '§8.5.2 c' },
    { id: 'D', label: 'Informations documentées de traçabilité conservées', ref: '§8.5.2 d', aide: 'Exemple : rapports de poste, attachements' },
  ],
  "Procédure de Préservation des Éléments de Sortie": [
    { id: 'MESURES', label: 'Mesures pour préserver la galerie jusqu\'à sa remise', ref: '§8.5.4', aide: 'Exemple : purge, soutènement, protection du front et des installations' },
    { id: 'MOYENS', label: 'Moyens de préservation retenus (identification, manutention, protection)', ref: '§8.5.4 NOTE' },
  ],
  "Procédure de Maîtrise des Modifications de la Prestation": [
    { id: 'REVUE', label: 'Revue des modifications de la production', ref: '§8.5.6', aide: 'Exemple : changement de maille, d\'explosif, d\'engin ou de méthode' },
    { id: 'AUTORISATION', label: 'Personnes qui autorisent les modifications', ref: '§8.5.6' },
    { id: 'ACTIONS', label: 'Actions décidées à l\'issue de la revue', ref: '§8.5.6' },
  ],
  "Procédure de Maîtrise des Éléments de Sortie Non Conformes": [
    { id: 'IDENTIFIER', label: 'Identification et maîtrise des non-conformités pour empêcher leur fourniture', ref: '§8.7.1' },
    { id: 'APRES_LIVRAISON', label: 'Non-conformités détectées après la livraison ou la prestation', ref: '§8.7.1', aide: 'Exemple : reprise demandée par le donneur d\'ordre après la remise' },
    { id: 'TRAITEMENTS', label: 'Traitements possibles : correction, isolement ou suspension, information du client, dérogation', ref: '§8.7.1 a à d' },
    { id: 'VERIFICATION', label: 'Vérification de la conformité après correction', ref: '§8.7.1' },
    { id: 'PREUVES', label: 'Preuves conservées : nature, actions, dérogations, autorité qui décide', ref: '§8.7.2 a à d' },
  ],
  // ── ISO 9001:2026, chapitre 9 (texte officiel, pages 22 à 24) ──
  "Plan de Surveillance et de Mesure du SMQ": [
    { id: 'A', label: 'Ce qu\'il faut surveiller et mesurer', ref: '§9.1.1 a', aide: 'Exemple : mètres avancés, hors-profils, reprises, attachements signés, satisfaction du donneur d\'ordre' },
    { id: 'B', label: 'Méthodes de surveillance, de mesure, d\'analyse et d\'évaluation', ref: '§9.1.1 b' },
    { id: 'C', label: 'Quand surveiller et mesurer', ref: '§9.1.1 c', aide: 'Exemple : chaque poste, chaque mois à l\'attachement' },
    { id: 'D', label: 'Quand analyser et évaluer les résultats', ref: '§9.1.1 d', aide: 'Exemple : chaque mois, et à la revue de direction' },
    { id: 'EVALUER', label: 'Évaluation des performances et de l\'efficacité du système, résultats conservés', ref: '§9.1.1' },
  ],
  "Méthodes de Suivi de la Satisfaction du Client": [
    { id: 'OBTENIR', label: 'Comment obtenir les informations sur la satisfaction du donneur d\'ordre', ref: '§9.1.2', aide: 'Exemple : réunions de chantier, réserves sur les attachements, réclamations, évaluation annuelle' },
    { id: 'SURVEILLER', label: 'Comment les surveiller', ref: '§9.1.2' },
    { id: 'REVOIR', label: 'Comment les revoir', ref: '§9.1.2', aide: 'Exemple : chaque mois et à la revue de direction' },
  ],
  "Programme d'Audit Interne": [
    { id: 'CONTENU', label: 'Fréquence, méthodes, responsabilités, exigences de planification et compte rendu', ref: '§9.2.2' },
    { id: 'CONSIDERATION', label: 'Importance des processus, résultats des audits précédents et changements pris en compte', ref: '§9.2.2' },
    { id: 'A', label: 'Objectifs, critères et champ de chaque audit', ref: '§9.2.2 a' },
    { id: 'B', label: 'Choix des auditeurs pour l\'objectivité et l\'impartialité', ref: '§9.2.2 b', aide: 'Exemple : un auditeur d\'un autre site' },
    { id: 'C', label: 'Compte rendu des résultats aux responsables concernés', ref: '§9.2.2 c' },
    { id: 'D', label: 'Correction et actions correctives sans délai indu', ref: '§9.2.2 d' },
  ],
  // ── ISO 9001:2026, documents ajoutés après la simulation d'audit du 24 novembre 2026 ──
  "Applicabilité des exigences ISO 9001 (domaine d'application)": [
    { id: 'J83', label: 'Justification de la non-applicabilité de 8.3 (conception et développement)', ref: '§4.3' },
    { id: 'J715', label: 'Justification de la non-applicabilité de 7.1.5 (appareils de mesure)', ref: '§4.3' },
    { id: 'J851F', label: 'Justification de la non-applicabilité de la validation des processus (8.5.1 f) : le résultat de chaque étape (foration, chargement, marinage, soutènement) est vérifié sur place', ref: '§8.5.1 f' },
    { id: 'E855', label: 'Étendue des activités après livraison (8.5.5) selon le contrat', ref: '§8.5.5' },
    { id: 'INCIDENCE', label: 'Ces exigences n\'ont pas d\'incidence sur la conformité du service ni sur la satisfaction du client', ref: '§4.3' },
    { id: 'SITES', label: 'Confirmation site par site', ref: '§4.3' },
  ],
  "Registre des Biens Fournis par le Client": [
    { id: 'IDENTIFIER', label: 'Biens du client identifiés', ref: '§8.5.3', aide: 'Exemple : boulons, grillage, air, eau et électricité fournis par le donneur d\'ordre' },
    { id: 'VERIFIER', label: 'Biens vérifiés à la réception et pendant l\'usage', ref: '§8.5.3' },
    { id: 'PROTEGER', label: 'Biens protégés et sauvegardés', ref: '§8.5.3' },
    { id: 'NOTIFIER', label: 'Perte, dégât ou inaptitude notifiés au client, avec trace écrite', ref: '§8.5.3' },
  ],
};

const norm = (t?: string) => (t || '').trim().toLowerCase();

// Retrouve le modèle de document correspondant (même règle que le calcul des scores)
export function findTemplate(clauseId?: string, titre?: string): DocumentTemplate | undefined {
  if (!clauseId) return undefined;
  const candidats = DOCUMENTS_OBLIGATOIRES.filter(t => t.clauseId === clauseId);
  if (candidats.length === 1) return candidats[0];
  const dT = norm(titre);
  if (!dT) return undefined;
  // 1. Titre identique
  const exact = candidats.find(t => norm(t.titre) === dT);
  if (exact) return exact;
  // 2. Titres qui se contiennent : retenu seulement s'il n'y a qu'un modèle possible (ou le plus précis contenu dans le titre)
  const partiels = candidats.filter(t => {
    const tT = norm(t.titre);
    return dT.includes(tT) || tT.includes(dT);
  });
  if (new Set(partiels.map(t => t.titre)).size === 1) return partiels[0];
  const contenus = partiels.filter(t => dT.includes(norm(t.titre))).sort((a, b) => norm(b.titre).length - norm(a.titre).length);
  if (contenus.length > 0 && (contenus.length === 1 || norm(contenus[0].titre).length > norm(contenus[1].titre).length)) return contenus[0];
  return undefined;
}

// Vrai quand la clause a plusieurs modèles et que le titre saisi ne permet pas d'en choisir un seul
export function titreModeleAmbigu(clauseId?: string, titre?: string): boolean {
  if (!clauseId || !norm(titre)) return false;
  const candidats = DOCUMENTS_OBLIGATOIRES.filter(t => t.clauseId === clauseId);
  return candidats.length > 1 && !findTemplate(clauseId, titre);
}

export function getContenuRequis(clauseId?: string, titre?: string): ContenuItem[] {
  const t = findTemplate(clauseId, titre);
  return t ? (CONTENU_DOCUMENTS[t.titre] || []) : [];
}
