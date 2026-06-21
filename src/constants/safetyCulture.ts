import { SafetyFlash, SafetyToolTemplate, EnrichedSafetyTheme } from '../types';

const BASE_THEMES: EnrichedSafetyTheme[] = [
  {
    id: 'ET1',
    category: 'Géotechnique',
    title: 'Purge et Soutènement (Bolting/Scaling)',
    introduction: 'La chute de blocs est le risque majeur n°1 en mine souterraine. La purge (écaillage) et le soutènement sont les deux piliers de la stabilité des galeries.',
    fullSensitisation: {
      risks: [
        'Éboulement de dalles instables lors de la circulation.',
        'Blessures par projection lors de l\'utilisation des pinces à purger.',
        'Effondrement de galerie par défaut de boulonnage (Split 1.7m).',
        'Chute de blocs isolés sur les engins ST2D/ST2G.'
      ],
      prevention: [
        'Purge systématique avec pinces et becs à purger type 2.',
        'Boulonnage Split 1.7m obligatoire avec grillage si nécessaire.',
        'Interdiction de circuler sous terrain frais non soutenu.',
        'Contrôle visuel permanent du toit et des parements.'
      ],
      kpis: [
        { label: 'Split 1.7m conformes', value: '100%' },
        { label: 'Zones grillagées', value: '+45%' },
        { label: 'Accidents blocs', value: '0' }
      ],
      speech: `SÉCURITÉ D'AVANT-GARDE HYDROMINES - PURGE ET SOUTÈNEMENT (BOLTING/SCALING)

1. ESPRIT DE SÉCURITÉ & DÉFINITION (R-ROU7 D S-SEKURITÉ)
La purge (ou écaillage) est l'action d'abattre manuellement ou mécaniquement les blocs de roche instables du toit ou des parements d'une galerie souterraine. Le soutènement consistant à ancrer ces structures (par exemple, à l'aide de boulons Split Set de 1.7m ou de grillage d'acier) forme le socle physique de la sécurité de nos galeries. Chez HYDROMINES, la culture "Zéro Accident" n'est pas une statistique sur un papier, c'est l'essence même de notre fierté professionnelle. Chaque mineur qui descend au fond doit avoir la certitude absolue de remonter sain et sauf auprès de sa famille. Notre leitmotiv, "R-ROU7 D S-SEKURITÉ", exige une discipline de fer et un respect total des règles de l'art du soutènement géotechnique.

2. LE DANGER & RISQUES DE GLISSEMENT (L-KHATAR)
Le danger majeur en mine souterraine est l'effondrement ou la chute spontanée de blocs rocheux lourds ("تساقط الأحجار") ou de plaques instables ("dalles") suspendues au toit. Cela peut écraser un homme en quelques fractions de seconde ou détruire les cabines de nos engins de chargement ST2D/ST2G. Le bruit sourd d'une fissure ou la déformation lente du terrain frais annonce des transferts de contraintes massifs qui, s'ils ne sont pas sécurisés, provoquent des drames mortels au fond.

3. LES CAUSES PRINCIPALES
Ces chutes dramatiques proviennent principalement :
- De la décompression naturelle de la roche suite aux tirs de mine à l'explosif qui ébranlent les massifs adjacents.
- De l'absence ou du retard d'arrosage et de purge immédiate après le tir.
- De l'altération par l'eau souterraine d'infiltration qui lubrifie les joints de faille ou les discontinuités lithologiques.
- Du non-respect de la densité ou de la longueur obligatoire des boulons d'ancrage (comme le non-respect du diamètre de forage pour les Splits de 1.7m).

4. PRÉVENTION & COMMENT PRÉVENIR (L-WI7TAYA)
Pour contrer cette fatalité, la règle d'or est stricte : AUCUNE CIRCULATION NI TRAVAIL SOUS TERRAIN FRAIS NON SOUTENU. Avant de débuter, réalisez un examen visuel complet du toit et des parements. Utilisez obligatoirement la pince à purger (bec type 2) d'une longueur adaptée pour vous tenir en retrait, toujours sous une zone déjà boulonnée ou grillagée sécurisée. Purgez impérativement de l'arrière (zone sûre) vers l'avant (zone vierge neutre). Réalisez un boulonnage de qualité supérieure et systématique.

5. EN CAS D'EXPOSITION (ILA KAN L-KHATAR) & CONCLUSION
Si un bruit d'éboulement ou de craquement rocheux retentit, ou si vous observez des cailloux fraîchement tombés au sol, EVACUEZ IMMÉDIATEMENT la zone. Barrez l'accès en installant la rubalise rouge "DANGER", alertez le chef de poste et l'équipe HSE. Ne retournez jamais sur le site sans une contre-expertise technique détaillée. Ne mettez jamais votre vie en jeu pour la productivité. La vie humaine prime sur les tonnes de minerai.`,
      speechDarija: `مدرسة السلامة هيدرومين - التطهير والتثبيت (البيرج والبولوناج)

1. روح السلامة وتعريف (R-ROU7 D S-SEKURITÉ)
التطهير (البيرج) هو عملية إسقاط الأحجار والكتل الصخرية غير المستقرة من سقف وجدران الغاليري، سواء باليد أو بالماكينات. والتثبيت (السوتونامو) باستعمال مسامير الجر (بولوناج سبليت 1.7 متر) والشبك الحديدي هو الأساس المتين لحماية الأنفاق. فـ هيدرومين، ثقافة "زيرو أكسيدون" ماشي مجرد هضرة، بل هي الفخر والالتزام ديالنا كاملين. كل عامل منجمي هابط للغاليري خاصو يرجع لدارو سالم غانم لولادو وعائلتو. شعارنا "روح السلامة" كيفرض نظام قاصح واحترام كامل لقواعد الجيوتقنية المعول عليها عالمياً.

2. الخطر والمخاطر الكبرى (L-KHATAR)
الخطر الأكبر تحت الأرض هو تساقط الأحجار والكتل الصخرية الثقيلة فجأة من السقف. هاد البلوكات يقدروا يسحقوا إنسان فـ جزء من الثانية ولا يهرسوا قاعات التحكم ديال آليات الشحن ST2D و ST2G. أي تشقق ولا تخساف فـ الصخرة كيعني كاين ضغط هائل، وإيلا ما تجرّاش السوتونامو فـ الوقت، الكارثة كتكون محققة ومميتة.

3. الأسباب الرئيسية لتساقط الأحجار
هاد الحوادث كتجي بالخصوص من:
- هزة أرضية ناتجة عن بارود وتفجير التير لي كيزعزع الصخرة المحيطة.
- تهاون أو تأخر فـ الرش بالماء والبيرج مباشرة بعد التير.
- تسرب مياه العيون الجوفية لي كترطب الفوالق وكاتزلق الطبقات الصخرية.
- عدم احترام العبار المنصوص عليه فـ كثافة البولونات أو طولها (بحال الزيادة فـ قطر التقب بالنسبة لسبليت 1.7 متر).

4. الوقاية وطريقة المحاربة (L-WI7TAYA)
باش نحميو ريوسنا، كاين قانون ذهبي واحد: ممنوع دوز ولا تخدم تحت بلاصة مافيهاش السوتونامو. قبل ما تبدا خدمتك، تشيكي بالعين سقف وجوانب الغاليري كاملين. ضروري تخدم بـ پانس البيرج الطويلة (نوع 2) باش تبقى بعيد فـ بلاصة آمنة ومبولونيا. ديما بيرجي من البلاصة الآمنة (اللور) لعند البلاصة الجديدة (القدام).

5. في حالة الخطر والخاتمة (ILA KAN L-KHATAR)
إيلا سمعتي الصخرة كتتكلم (صوت تشقق) ولا شفتي أحجار صغيرة طايحة فـ الأرض، خوي البلاصة فـ ثانية! سد الكروازمو بـ السلك الأحمر د الخطر، وعيط دغيا لـ شاف دو بوست والمسؤول HSE. ما ترجعش تما حتى يجي خبير الجيوتقنية ويصادق على سلامة المكان. الروح ديالك أغلى من أي طون د النحاس ولا الرصاص. هيدرومين تجمعنا وسلامتكم هي كنزنا.`
    },
    summary: 'La maîtrise de la stabilité des terrains est la priorité absolue. Aucun travailleur ne doit se trouver sous un terrain non soutenu.',
    technology: [
      'Foreuses robotisées avec guidage laser.',
      'Sondage par radar de sol (GPR).',
      'Logiciels de modélisation 3D (Datamine/Surpac).'
    ],
    laws: [
      'Règlement de Police des Mines (Dahir 1960).',
      'Normes NM 06.1.100 sur le soutènement.',
      'Arrêtés ministériels sur la sécurité souterraine.'
    ],
    criticalRisks: [
      { title: 'Éboulement massif', description: 'Rupture structurelle du terrain.' },
      { title: 'Chute de bloc isolé', description: 'Détachement de dalles instables.' },
      { title: 'Projection lors de la purge', description: 'Blessure par le bloc purgé.' }
    ],
    goldenRules: [
      'Ne jamais travailler sous un terrain non soutenu.',
      'Purger du terrain sain vers le terrain vierge.',
      'Utiliser une barre à mine de longueur adaptée.'
    ],
    didYouKnow: 'Le Règlement de Police des Mines (Maroc) impose un contrôle quotidien de l\'état du toit par le chef de poste avant toute reprise de travail.',
    legalBaseIds: ['L1', 'L2'],
    quiz: [
      { question: 'Quel outil utilise-t-on pour la purge chez HYDROMINES ?', options: ['Purger mécanique', 'Pinces à purger et becs type 2', 'Un marteau piqueur'], correctAnswer: 1 },
      { question: 'Où doit se placer le purgeur par rapport au bloc instable ?', options: ['Directement dessous', 'En retrait sous terrain soutenu', 'Sur le côté'], correctAnswer: 1 },
      { question: 'Quel type de boulon est standard chez nous ?', options: ['Boulon à bois', 'Split 1.7m', 'Barre de fer'], correctAnswer: 1 },
      { question: 'Quel est le risque n°1 en mine souterraine ?', options: ['Incendie', 'Chute de blocs', 'Inondation'], correctAnswer: 1 },
      { question: 'La purge manuelle se fait de quoi vers quoi ?', options: ['Bas vers haut', 'Terrain soutenu vers terrain vierge', 'Vierge vers soutenu'], correctAnswer: 1 },
      { question: 'Que signifie "bolting" ?', options: ['Forage', 'Boulonnage', 'Arrosage'], correctAnswer: 1 },
      { question: 'Peut-on circuler sous terrain frais (non soutenu) ?', options: ['Oui avec casque', 'Non, jamais', 'Seulement en LHD'], correctAnswer: 1 },
      { question: 'Un bolt de 2.4m doit être ancré sur quelle longueur ?', options: ['0.5m', 'Totalité (selon type)', '1m'], correctAnswer: 1 },
      { question: 'La purge mécanique est plus sûre car...', options: ['Elle va plus vite', 'Elle éloigne l\'opérateur du risque', 'Elle coûte moins cher'], correctAnswer: 1 },
      { question: 'Qui vérifie le toit avant l\'entrée de l\'équipe ?', options: ['L\'électricien', 'Le chef de poste', 'Le géologue seul'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET2',
    category: 'Substances Explosives',
    title: 'Manipulation et Tir de Mine',
    introduction: 'L\'utilisation des explosifs est une opération critique. Un seul manquement peut entraîner des conséquences catastrophiques.',
    fullSensitisation: {
      risks: [
        'Détonation prématurée au front lors du chargement.',
        'Projection de roches (fly-rocks) dans les galeries adjacentes.',
        'Ratés de tir (Misfires) dangereux lors de la reprise par le ST7.',
        'Intoxication grave par les fumées de tir (gaz nitreux).'
      ],
      prevention: [
        'Respect strict du schéma de tir (Bouchon brûlé ou 5 trous central).',
        'Bouclage hermétique des accès avant le tir.',
        'Attente de 30 minutes minimum pour la purge des gaz.',
        'Comptage des détonations et inspection des ratés.'
      ],
      kpis: [
        { label: 'Conformité Bouchon', value: '100%' },
        { label: 'Temps de purge respecté', value: '100%' },
        { label: 'Ratés signalés', value: '<1%' }
      ],
      speech: `SÉCURITÉ D'AVANT-GARDE HYDROMINES - MANIPULATION ET TIR DE MINE

1. ESPRIT DE SÉCURITÉ & DÉFINITION (R-ROU7 D S-SEKURITÉ)
Le tir de mine est l'opération d'abattage à l'explosif consistant à forer un schéma de trous spécifiques, à y charger des substances explosives (comme l'ANFO ou les émulsions) accompagnées de détonateurs, puis à provoquer leur détonation contrôlée. Chez HYDROMINES, la puissance phénoménale des explosifs nous impose une humilité absolue et une discipline chirurgicale. Le boutefeu professionnel est un expert d'élite : chaque geste est minuté, chaque raccordement est vérifié. La culture "Zéro Accident" exige une conformité absolue aux protocoles ministériels pour garantir que le dynamitage ne blesse jamais personne au fond ni en surface.

2. LE DANGER & RISQUES DE GLISSEMENT (L-KHATAR)
Le danger des explosifs est fulgurant : mort instantanée par onde de choc, projection de roches à grande vitesse (fly-rocks) à travers les galeries adjacentes, raté de tir ou charge non explosée ("misfire") masquée dans le front de taille qui risque d'exploser au contact du godet d'un ST7, ou encore l'empoisonnement mortel par les gaz post-tir toxiques (Monoxyde de Carbone CO et vapeurs nitreuses rousses NO2) qui envahissent l'atmosphère non ventilée.

3. LES CAUSES PRINCIPALES
Les accidents d'explosifs découlent principalement :
- De l'absence ou de l'insuffisance du bouclage physique et de la garde du périmètre de tir par des sentinelles formées.
- De l'utilisation de téléphones cellulaires ou d'appareils radio émettant des ondes électromagnétiques à proximité immédiate des détonateurs électriques.
- Du non-respect de le temps d'attente minimal de 30 minutes après le tir avant de revenir inspecter le front.
- De la manipulation imprudente des ratés de tir sans protocole de neutralisation spécialisé.

4. PRÉVENTION & COMMENT PRÉVENIR (L-WI7TAYA)
Pour assurer un tir parfait et sécurisé, suivez impérativement ces étapes :
- Établissez un schéma de tir strict adapté au type de roche.
- Éloignez tout équipement électronique ou source de flamme à plus de 10 mètres du chargement.
- Réalisez un bouclage physique de toutes les galeries d'accès avec des chaînes de signalisation et des sentinelles physiques réparties stratégiquement.
- Déclenchez toujours le tir depuis la station d'allumage centrale de surface ou d'un abri de tir certifié et blindé.

5. EN CAS D'EXPOSITION (ILA KAN L-KHATAR) & CONCLUSION
Si un raté de tir (trou non explosé) est détecté lors du marinage, ARRÊTEZ IMMÉDIATEMENT les travaux de l'engin ST7. Évacuez tout le personnel du front, matérialisez l'interdiction d'accès et informez immédiatement le boutefeu en chef ou le superviseur HSE. Ne tentez jamais d'extraire vous-même un explosif d'un trou de mine. Le droit d'alerte et de retrait est un devoir sacré chez HYDROMINES. Protégez votre vie, respectez le protocole.`,
      speechDarija: `مدرسة السلامة هيدرومين - البارود وعمليات التفجير (التير د لـ مينة)

1. روح السلامة وتعريف (R-ROU7 D S-SEKURITÉ)
التير هو عملية تكسير الصخور باستعمال المتفجرات بحال لانفو (ANFO) والديتوناتورات فـ حفر مفرغة بنظام هندسي دقيق. فـ هيدرومين، القوة الكبيرة ديال البارود كتفرض علينا الاحترام التام والدقة التامة فـ العمل. البوتفو (البومبير) هو النخبة فـ المنجم العروق ديالو كتحسب بالثواني وكولا برونشمو تدار بعناية. ثقافة "زيرو أكسيدون" كتفرض التطبيق الصارم لقرارات السلامة والصناعة لـ برو، باش التير يدوز بلا خطر على حتى شي حد لا تحت الأرض ولا فـ السورفاس.

2. الخطر والمخاطر الكبرى (L-KHATAR)
الخطر ديال البارود صعيب بزاف: الموت فـ البلاصة بسبب قوة الإنفجار، تطاير شظايا الحجر بسرعة رصاصة فـ لغاليري، ومخاطر بقاء ثقب عامر بالبارود ما تفرقعش (Misfire / الغاطي) لي يقدر يتفرقع بـ اللمسة د لـ كودي ديال ST7، بل إضافتاً لـ كاز السامين لي كيبقاو فـ الجو بحال أحادي الكربون CO وثاني أكسيد النيتروجين NO2 لي كيرجعو النفس مستحيلة فـ الغاليري.

3. الأسباب الرئيسية لحوادث البارود
هاد الكوارث كتجي بالخصوص من:
- غياب أو ضعف البوكلاج ديال لغاليري المؤدية للتير، وتهاون السنتينيل (الحراس د التير) فـ حراسة M مداخل.
- استعمال التيليفونات ولا راديوات د لـ كوند كيديرو موجات كتقدر تدمر الديتوناتورات وتفرقع البارود فجأة.
- تسرع الخدامة ورجوعهم لـ لفرون قبل مرور 30 دقيقة د التهوية الإجبارية.
- محاولة تحييد الحفر الميتة اللي بشتى الطرق بلا بروتوكول سلامة رسمي.

4. الوقاية وطريقة المحاربة (L-WI7TAYA)
باش نديرو تير مثالي وآمن، اتبع هاد الميزورات:
- وجد شما د التير مضبوط ومطابق لطبيعة الصخر الجيولوجي.
- حيد كولا تلفون ولا راديو على الأقل 10 متر من بلاصة شحن البارود.
- دير بوكلاج فيزيك لجميع الطرق المؤدية بـ سلاسل حمراء وحرّاس تير واقفين فـ نقاط آمنة.
- تفركيع البارود كيدار ديما من غرفة التحكم الفوق فـ السورفاس ولا من آبري تير مبلاندي ومصادق عليه.

5. في حالة الخطر والخاتمة (ILA KAN L-KHATAR)
إيلا بن ليكم شي ثقب عامر بالبارود ما تفرقعش فـ لفرون د الخدمة، حبس الـ ST7 فـ البلاصة! خرج كاع الخدامة من زون، سد البلاصة بـ بانو د الخطر وصدي دغيا البوتفو والشاف د الخذمة. ما تحاولش تحيد البارود بـ يديك ولا بـ لبانس. قانون هيدرومين واضح وكيحميك بحق الرفض فـ البلاصة المشكوك فيها. السلامة هي كولشي.`
    },
    summary: 'Le tir de mine est l\'âme de l\'abattage, mais il exige une discipline de fer. La vie de tous dépend du respect des procédures de tir.',
    technology: [
      'Détonateurs électroniques programmables.',
      'Explosifs en émulsion pompables plus sûrs.',
      'Logiciels de simulation de tir (Orica/BME).'
    ],
    laws: [
      'Dahir 1954 sur les explosifs au Maroc.',
      'Arrêté 123-01 sur le transport des poudres.',
      'Procédure standard TIR HYDROMINES.'
    ],
    criticalRisks: [
      { title: 'Détonation intempestive', description: 'Explosion non contrôlée.' },
      { title: 'Projection massive', description: 'Atteinte des structures ou personnels.' },
      { title: 'Raté de tir', description: 'Danger caché lors de la reprise au front.' }
    ],
    goldenRules: [
      'Une personne = Une zone de sécurité vidée.',
      'Éloigner toute flamme ou GSM près des explosifs.',
      'Ne jamais reprendre un travail on un raté sans procédure spécifique.'
    ],
    didYouKnow: 'Le boutefeu est le seul responsable légal du périmètre de tir lors du dynamitage.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Qui peut manipuler les explosifs ?', options: ['Tout mineur', 'Boutefeu habilité uniquement', 'Le mécanicien'], correctAnswer: 1 },
      { question: 'En cas de raté de tir, combien de temps d\'attente ?', options: ['5 min', '30 min minimum', '2 heures'], correctAnswer: 1 },
      { question: 'Où stocke-t-on les détonateurs ?', options: ['Avec l\'explosif', 'Dans un coffret séparé et cadenassé', 'À la laverie'], correctAnswer: 1 },
      { question: 'Signal sonore avant tir ...', options: ['Facultatif', 'Obligatoire (Sirène)', 'Seulement si bruit'], correctAnswer: 1 },
      { question: 'Les fumées de tir contiennent du...', options: ['Oxygène', 'CO et NO2 (Toxiques)', 'Vapeur d\'eau'], correctAnswer: 1 },
      { question: 'Peut-on utiliser son téléphone près des détonateurs ?', options: ['Oui', 'Pas à moins de 10m (ondes)', 'Si on capte bien'], correctAnswer: 1 },
      { question: 'Le transport des explosifs se fait...', options: ['Dans sa poche', 'Véhicule habilité ADE', 'En LHD'], correctAnswer: 1 },
      { question: 'La sécurité du tir repose sur...', options: ['La chance', 'Le bouclage et gardiennage', 'Le bruit'], correctAnswer: 1 },
      { question: 'Que fait le boutefeu après le tir ?', options: ['Part manger', 'Inspecte le front (Vérif ratés)', 'Attend le lendemain'], correctAnswer: 1 },
      { question: 'L\'ANFO est un mélange de...', options: ['Sel et sucre', 'Nitrate d\'ammonium et fuel-oil', 'Poudre noire'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET3',
    category: 'Environnement Minière',
    title: 'Aérage et Ventilation Primaire/Secondaire',
    introduction: 'La ventilation est le poumon de la mine. Elle assure l\'apport en oxygène et la dilution des polluants (gaz de tir, gaz diesel, poussières).',
    fullSensitisation: {
      risks: [
        'Asphyxie dans les culs-de-sac de développement.',
        'Accumulation de gaz toxiques (CO/NO2) après les tirs.',
        'Coup de chaleur en zone profonde d\'Oumejrane.',
        'Aspirations dangereuses près des gros ventilateurs.'
      ],
      prevention: [
        'Positionnement correct des gaines de ventilation secondaire.',
        'Contrôle permanent des débits au front.',
        'Interdiction d\'accès aux zones non ventilées.',
        'Nettoyage des grilles de protection des ventilateurs.'
      ],
      kpis: [
        { label: 'Disponibilité ventilos', value: '99%' },
        { label: 'Qualité d\'air au front', value: 'Optimum' },
        { label: 'Pannes signalées', value: '0' }
      ],
      speech: `SÉCURITÉ D'AVANT-GARDE HYDROMINES - AÉRAGE ET VENTILATION PRODUITE

1. ESPRIT DE SÉCURITÉ & DÉFINITION (R-ROU7 D S-SEKURITÉ)
La ventilation minière est l'ensemble des systèmes d'aérage primaires (grands ventilateurs de surface de type d'aspiration ou d'insufflation) et secondaires (ventilateurs locaux et gaines de ventilation souples) destinés à insuffler de l'air frais respirable dans chaque recoin souterrain et à évacuer ou diluer les polluants : poussières de silice, fumées de tir et gaz diesel d'échappement. Chez HYDROMINES, l'adage est clair : "Pas d'air, pas d'entrée". Nous considérons la qualité de l'air comme la condition absolue de la santé physique de nos mineurs face aux risques d'intoxication aigus et chroniques.

2. LE DANGER & RISQUES DE GLISSEMENT (L-KHATAR)
Le danger d'un arrêt de ventilation ou d'un court-circuit d'air est immédiat et insidieux : asphyxie par anoxie (manque d'oxygène déplacé par d'autres gaz), accumulation mortelle de Monoxyde de Carbone (CO), stress thermique extrême par coup de chaleur dans les mines profondes d'Oumejrane, et empoussièrement massif obstruant la vision et endommageant les bronches pulmonaires des foreurs et conducteurs de nos machines souterraines.

3. LES CAUSES PRINCIPALES
Le manque d'aérage découle généralement de :
- L'éloignement trop important des gaines de ventilation secondaire par rapport au front de taille, dépassant la distance maximale de sécurité de 15 mètres.
- La déchirure, le pincement ou l'affaissement des bandes de gainage (gaines souples en plastique thermo-soudé).
- La panne de courant ou la défaillance mécanique des ventilateurs auxiliaires sans système de secours instantané.
- La mauvaise orientation des flux d'air ou des barrages de ventilation restés ouverts de manière accidentelle ou négligente.

4. PRÉVENTION & COMMENT PRÉVENIR (L-WI7TAYA)
Pour assurer une atmosphère fraîche et respirable :
- Inspectez quotidiennement l'alignement et le positionnement correct des gaines de ventilation secondaire, maintenues à moins de 15m du front de développement.
- Mesurez régulièrement le débit d'air et la vitesse d'écoulement avec un anémomètre étalonné par le service HSE.
- Interdisez rigoureusement l'entrée dans toute galerie marquée par un croisement de rubalise de sécurité ou de panneaux d'arrêt sans ventilation active.
- Nettoyez régulièrement les filtres et les grilles de protection des ventilateurs de chantier.

5. EN CAS D'EXPOSITION (ILA KAN L-KHATAR) & CONCLUSION
Dès que vous ressentez une lourdeur de l'air, des maux de tête suspectés ou un essoufflement anormal, ARRETEZ immédiatement votre activité. N'attendez pas de perdre connaissance ! Évacuez calmement mais sans délai la galerie en direction du flux d'air frais principal et informez la supervision. La santé n'attend pas. Chez HYDROMINES, nous respirons l'excellence et protégeons la via à chaque instant de production.`,
      speechDarija: `مدرسة السلامة هيدرومين - التهوية والأيراح (الفونتيلّاصيون بوبليك وسيكوندير)

1. روح السلامة وتعريف (R-ROU7 D S-SEKURITÉ)
التهوية فالمينة هي كاع الأنظمة لي كتجيب الهوا النقي والصافي من السورفاس (الفونتيلات الكبار) وكتدفعو فالغاليريات الصغار عبر الْكينات (gaines) باش الخدامة يتنفسوا مزيان، وتمسح الغازات السامة دالبارود والشكمانات ديال التركسات والغبرة السيليسية المسببة للمرض. فهيدرومين، القاعدة واضحة وبلا نقاش: "ماكاينش الهوا، ماكايناش الدخلة". جودة الهوا لي كتنفسوه هي الأولوية رقم واحد فالصحة والأمان ضد التسمم والموت البطيء.

2. الخطر والمخاطر الكبرى (L-KHATAR)
الخطر ديال نقص الهوا سريع ومخفي: الاختناق ونقص الأكسجين، التراكم دالغاز CO المميت لي بلا ريحة، ضربات الشمس القاصحة بسبب السخونية فالبير الأعمق دأومجران، والزيادة دالغبرة لي كتعمي وتدمر الرية دالفورورات والشوفورات دالماكينات فالفْرُون.

3. الأسباب الرئيسية لمشاكل التهوية
الضعف د الروايح والهوا كيكون سبابو:
- بعد الْكينات (gaines) على لفرون د الخدمة بمسافة فايتة 15 متر المقررة قانوناً.
- تقطاع، عوجاج، ولا خنق الكين الطويلة بسب دوزان التركسات ولا الأهمال فالتعليق.
- قطيع الضو دالفونتيلات ولا خسارة المانطينونس بلا ما يكون سوكور فالبلاصة.
- بيسي د الأبواب والباراجات دالْفْونتيلاسيون لي كيبقاو مسدودين ولا محلولين بخلل تكنسيان.

4. الوقاية وطريقة المحاربة (L-WI7TAYA)
باش تضمن الهوا النقي تحت الأرض:
- تشيكي كولا نهار التعليق دالْكينات وبقاء المسافة أقل من 15 متر من لفرون د الخدمة.
- عبر دِيبِي د الهوا بالْآنيموميطر étalonné من طرف تكنسيان دالْHSE فالنقاط الساخنة.
- ممنوع كليا الدخول لأي غاليري مسدودة بخيط الخطر دالسيكوريتي إيلا ما كانتش الفونتيل تخدم ديريكت.
- نظف ديما الشباك والفلاتر دالماكينات دالتهوية باش تخدم الموطورات بكونفور.

5. في حالة الخطر والخاتمة (ILA KAN L-KHATAR)
إيلا حسيتي بالهوا ثقيل، لدوخة ولا وجع الراس بدا كيدور، حبس الخدمة فالبلاصة! ما تسناش حتى تطيح ودور بيك الغيبوبة! اخرج دغيا لْلْغاليري الكبيرة لي فيها الهوا غادي جاري، وعلم الشاف د بوست دغيا. الصحة هي الربح دالْمينة. فهيدرومين، كولا نفس كدوز هي الالتزام ديالنا بالسلامة والحياة.`
    },
    summary: 'Pas de ventilation = Pas d\'entrée. L\'air frais doit atteindre chaque visage de travail.',
    technology: [
      'Ventilateurs à haut rendement avec variateurs.',
      'Capteurs de gaz en temps réel connectés au fond.',
      'Systèmes de VOD (Ventilation on Demand).'
    ],
    laws: [
      'Loi 33-13 sur les mines.',
      'Arrêté n° 147-08 sur l\'aérage des mines.',
      'Directives sécurité HYDROMINES.'
    ],
    criticalRisks: [
      { title: 'Anoxie', description: 'Manque d\'oxygène dans les zones confinées.' },
      { title: 'Accumulation de gaz', description: 'Mix explosif ou toxique en cul-de-sac.' },
      { title: 'Températures extrêmes', description: 'Stress thermique en profondeur.' }
    ],
    goldenRules: [
      'Ne jamais entrer dans un front non ventilé.',
      'Maintenir les canalisations de ventilation (gaines) en bon état.',
      'Contrôler le sens et le débit d\'air périodiquement.'
    ],
    didYouKnow: 'La réglementation marocaine fixe un débit d\'air frais minimum par travailleur et par engin diesel présent au fond.',
    legalBaseIds: ['L2', 'L4'],
    quiz: [
      { question: 'Quelle est la fonction principale du ventilateur secondaire ?', options: ['Extraire l\'air', 'Pousser l\'air frais au front', 'Chauffer la mine'], correctAnswer: 1 },
      { question: 'Une gaine de ventilation percée entraîne...', options: ['Rien de grave', 'Une perte d\'efficacité massive', 'Un air plus frais'], correctAnswer: 1 },
      { question: 'Que signifie VOD ?', options: ['Ventilation On Demand', 'Video On Digital', 'Very Old Design'], correctAnswer: 0 },
      { question: 'Gaz toxique incolore inodore après tir ?', options: ['Oxygène', 'Monoxyde de carbone (CO)', 'Chlore'], correctAnswer: 1 },
      { question: 'Le débit d\'air est mesuré avec...', options: ['Un thermomètre', 'Un anémomètre', 'Une boussole'], correctAnswer: 1 },
      { question: 'En cas de panne du ventilateur principal...', options: ['On continue', 'On évacue le fond', 'On demande'], correctAnswer: 1 },
      { question: 'L\'air vicié remonte par quel circuit ?', options: ['Puits d\'entrée', 'Cheminée de retour d\'air (CRA)', 'Galerie de transport'], correctAnswer: 1 },
      { question: 'Le CO est dangereux car il se fixe sur...', options: ['Les os', 'L\'hémoglobine du sang', 'La peau'], correctAnswer: 1 },
      { question: 'Une zone avec un ruban rouge signifie...', options: ['Fête', 'Entrée interdite (danger gaz/blocs)', 'Zone VIP'], correctAnswer: 1 },
      { question: 'La ventilation dilue aussi...', options: ['Le minerai', 'La poussière de silice', 'L\'argent'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET4',
    category: 'Hygiène & Santé',
    title: 'Gaz de Mine et Détection (CO, NO2, H2S)',
    introduction: 'Invisibles et souvent inodores, les gaz de mine sont des tueurs silencieux. La détection portable est la seule protection efficace.',
    fullSensitisation: {
      risks: [
        'Intoxication fatale par le Monoxyde de Carbone (CO).',
        'Lésions pulmonaires par les gaz NO2 des engins diesel.',
        'Irritation oculaire par les poussières de silice.',
        'Anoxie par déplacement de l\'oxygène.'
      ],
      prevention: [
        'Port du détecteur de gaz multi-cellule obligatoire.',
        'Formation au "Bump Test" du détecteur avant d\'entrer.',
        'Évacuation immédiate si l\'alarme retentit.',
        'Dilution par aérage forcé lors du marinage.'
      ],
      kpis: [
        { label: 'Détecteurs calibrés', value: '100%' },
        { label: 'Bump tests faits', value: '98%' },
        { label: 'Incidents gaz', value: '0' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - GAZ ET DÉTECTION. \n\n1. ESPRIT DE SÉCURITÉ : La vigilance est notre sixième sens. Un mineur HYDROMINES ne parie jamais sa vie sur une intuition, il fait confiance à ses instruments de mesure. \n\n2. LES RISQUES : Le monoxyde de carbone (CO) et les oxydes d\'azote (NO2) sont inodores et mortels. L\'anoxie (manque d\'oxygène) vous endort pour de bon en quelques secondes. \n\n3. PRÉVENTION : Le détecteur portable est votre assurance vie. Bump-test obligatoire chaque matin. Portez-le toujours près de vos voies respiratoires (zone du cou). \n\n4. EN CAS D\'EXPOSITION : Si votre détecteur bipe, n\'attendez pas ! Cessez toute activité, évacuez vers une zone aérée et informez la supervision. Le signal de l\'appareil est un ordre d\'évacuation, pas une suggestion.',
      speechDarija: 'وقت السلامة هيدرومين - لـ كاز والديتيكسيون. \n\n1. روح السلامة: البال هو كلشي عندنا. الماينور د هيدرومين ماكيقمرش بحياتو، كايتيق فـ لماتيريل د الحساب. \n\n2. الخطر: لـ كاز CO و NO2 ماعندهمش الريحة وكيقتلو. النقص د لـ كسجين كينعسك لـ لأبد فـ ثواني. \n\n3. الوقاية: الديتيكتور بورطابل هو لـ لمان ديالك. بومب-طيست ضروري كل صباح. ديرو ديما قريب لـ النفس ديالك (جهة العنق). \n\n4. إلى كان الخطر: إلى صونا الديتيكتور، ماتعطلش! حبس الخدمة، خرج لـ الهوا الصافي وعلم الشاف. الصون د لـ باراي هو أمر باش تخوي البلاصة.'
    },
    summary: 'Le gaz ne prévient pas, le détecteur si. Si l\'alarme sonne, l\'évacuation est immédiate.',
    technology: [
      'Détecteurs multi-gaz à cellules électrochimiques.',
      'Alarmes lumineuses, sonores et vibrantes.',
      'Transmission de données vers la surface en temps réel.'
    ],
    laws: [
      'Arrêté Ministériel n° 147-08.',
      'VLEP Marocaines (NM ISO).',
      'Protocole d\'urgence HYDROMINES.'
    ],
    criticalRisks: [
      { title: 'Intoxication aiguë', description: 'Perte de connaissance fulgurante.' },
      { title: 'Explosion grisouteuse', description: 'Inflammation de gaz combustibles.' },
      { title: 'Effet chronique', description: 'Lésions pulmonaires sur le long terme.' }
    ],
    goldenRules: [
      'Vérifier l\'étalonnage de son détecteur avant chaque poste.',
      'Évacuer immédiatement si les seuils d\'alerte sont atteints.',
      'Prêter une attention particulière après les tirs ou en zone hydrothermale.'
    ],
    didYouKnow: 'Le Monoxyde de Carbone (CO) est le gaz le plus fréquent après tir, il est incolore, inodore et mortel à faible dose.',
    legalBaseIds: ['L4', 'L7'],
    quiz: [
      { question: 'Quel gaz est inodore et incolore issu des tirs ?', options: ['NO2', 'CO', 'H2S'], correctAnswer: 1 },
      { question: 'Le H2S sent quoi ?', options: ['Fleurs', 'Oeuf pourri', 'Rien'], correctAnswer: 1 },
      { question: 'Si mon détecteur sonne, je...', options: ['L\'éteins', 'Évacue immédiatement', 'Demande avis'], correctAnswer: 1 },
      { question: 'Que signifie VLEP ?', options: ['Valeur Limite d\'Exposition Professionnelle', 'Vitesse Libre', 'Volume Local'], correctAnswer: 0 },
      { question: 'Combien de temps faut-il attendre après un tir ?', options: ['5 min', 'Selon mesure de gaz conforme', '1 heure fixe'], correctAnswer: 1 },
      { question: 'Le NO2 est issu de quoi ?', options: ['Respiration', 'Moteurs Diesel et tirs', 'Eau'], correctAnswer: 1 },
      { question: 'Un détecteur portable doit être porté...', options: ['Dans la poche', 'Zone respiratoire (près du cou)', 'À la main'], correctAnswer: 1 },
      { question: 'Le test quotidien du détecteur s\'appelle...', options: ['Crash Test', 'Bump Test', 'Mood Test'], correctAnswer: 1 },
      { question: 'Le CO bloque quoi dans le sang ?', options: ['Le sucre', 'L\'oxygène', 'Le calcium'], correctAnswer: 1 },
      { question: 'L\'alarme TWA mesure l\'exposition sur...', options: ['1 min', '8 heures', '1 mois'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET5',
    category: 'Hygiène & Santé',
    title: 'Gestion des Poussières (Silice et Humidification)',
    introduction: 'La poussière minière, particulièrement la silice cristalline, provoque des maladies irréversibles comme la silicose.',
    fullSensitisation: {
      risks: [
        'Silicose : Maladie pulmonaire irréversible.',
        'Réduction de visibilité pour les opérateurs de ST2D.',
        'Accidents de circulation par manque de visibilité.',
        'Contamination des filtres à air des engins.'
      ],
      prevention: [
        'Arrosage systématique avant le chargement (Marinage).',
        'Forage humide (Wet drilling) obligatoire.',
        'Port du masque FFP3 dans les zones signalées.',
        'Maintenance des systèmes d\'arrosage sur les engins.'
      ],
      kpis: [
        { label: 'Points d\'eau actifs', value: '100%' },
        { label: 'Masques distribués', value: '120/mois' },
        { label: 'Analyses silice', value: 'Conforme' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - SILICE ET POUSSIÈRES. \n\n1. ESPRIT DE SÉCURITÉ : Vos poumons sont votre capital santé. f HYDROMINES, nous protégeons l\'avenir de nos mineurs en gardant nos galeries propres et humides. \n\n2. LES RISQUES : La silice cristalline provoque la silicose, une maladie mortelle et irréversible. La visibilité réduite par la poussière augmente aussi le risque de collision. \n\n3. PRÉVENTION : Règle absolue : Pas d\'eau, pas de travail. Arrosez systématiquement les tas avant chargement. Forage humide obligatoire. \n\n4. EN CAS D\'EXPOSITION : Si une zone est trop poussiéreuse, portez votre masque FFP3 et demandez un arrosage supplémentaire. Ne respirez jamais le nuage de poussière direct d\'une foreuse.',
      speechDarija: 'وقت السلامة هيدرومين - الغبرة والسيليس. \n\n1. روح السلامة: الرية ديالكم هي الحياة ديالكم. فـ هيدرومين، كنحمييو المستقبل د الماينور بـ غاليراات نقيين وفازكين. \n\n2. الخطر: السيليس كيدير مرض السيليكوز لي ماعندهوش الدوا. و الغبرة كتعمي الشوف وكتزاد الريسك د الكسيدة. \n\n3. الوقاية: القاعدة: ماكاينش الما، ماكايناش الخدمة. الرش د الما قبل ما تشارجي. الفوراج بـ الما ضروري. \n\n4. إلى كان الخطر: إلى البلاصة فيها الغبرة بزاف، ركب الماسك FFP3 وطلب الما زايد. ماتنفسش الغبرة د لـ فوروز ديريكت.'
    },
    summary: 'L\'eau est l\'ennemie de la poussière mais l\'alliée du mineur. Pas de forage sans eau, pas de chargement sans arrosage.',
    technology: [
      'Brumisateurs haute pression aux points de transfert.',
      'Capteurs de poussière laser fixes et portables.',
      'Systèmes d\'arrosage automatisés sur LHD.'
    ],
    laws: [
      'Loi 12-18 sur les maladies professionnelles (Maroc).',
      'Arrêté n° 147-08.',
      'Recommandations de l\'OMS sur la silice.'
    ],
    criticalRisks: [
      { title: 'Silicose', description: 'Maladie pulmonaire fibreuse irréversible.' },
      { title: 'Réduction de visibilité', description: 'Risque accru d\'accidents de circulation.' },
      { title: 'Irritations ORL', description: 'Inflammations chroniques.' }
    ],
    goldenRules: [
      'Arrosage systématique des tas de minerai lors du chargement.',
      'Utilisation systématique d\'eau lors des forations.',
      'Port de masque FFP3 conforme dans les zones empoussiérées.'
    ],
    didYouKnow: 'L\'arrosage correct peut réduire de plus de 80% l\'empoussiérage d\'une galerie.',
    legalBaseIds: ['L3', 'L4'],
    quiz: [
      { question: 'Comment appelle-t-on le forage sans eau ?', options: ['Forage efficace', 'Forage à sec (interdit)', 'Forage pneumatique'], correctAnswer: 1 },
      { question: 'Quelle est la protection respiratoire recommandée contre la poussière fine ?', options: ['Filtre à charbon', 'Masque chirurgical', 'Masque FFP3 ou équivalent'], correctAnswer: 2 },
      { question: 'L\'arrosage doit être fait...', options: ['Une fois par jour', 'En continu lors des phases critiques', 'Seulement si l\'ingénieur passe'], correctAnswer: 1 },
      { question: 'La silice cristalline peut causer...', options: ['Le rhume', 'La silicose', 'Rien'], correctAnswer: 1 },
      { question: 'Le forage "humide" sert à...', options: ['Nettoyer la roche', 'Capter la poussière à la source', 'Faire joli'], correctAnswer: 1 },
      { question: 'Où se dépose la silice ?', options: ['Dans le foie', 'Dans les alvéoles pulmonaires', 'Dans l\'estomac'], correctAnswer: 1 },
      { question: 'Un masque FFP3 est-il réutilisable éternellement ?', options: ['Oui', 'Non, saturable et jetable', 'Si on le lave'], correctAnswer: 1 },
      { question: 'La poussière réduit aussi...', options: ['La visibilité des engins', 'Le poids du minerai', 'La vitesse du son'], correctAnswer: 0 },
      { question: 'La "brumisation" est utile...', options: ['En surface', 'Aux points de chute de minerai', 'Dans les bureaux'], correctAnswer: 1 },
      { question: 'Le taux de silice dans l\'air est contrôlé par...', options: ['Le nez', 'Des prélèvements sur pompe individuelle', 'Le regard'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET6',
    category: 'Opérations',
    title: 'Circulation Engins (LHD, Camions) et Sécurité Piétonne',
    introduction: 'La cohabitation piétons/engins dans des galeries étroites est critique. Les angles morts sont les ennemis des opérateurs.',
    fullSensitisation: {
      risks: [
        'Heurt de piéton par un ST7 ou ST2G en rampe.',
        'Collision frontale dans les virages des galeries de 9m².',
        'Écrasement dans les zones de chargement étroites.',
        'Perte de contrôle d\'un camion sur piste glissante.'
      ],
      prevention: [
        'Contact radio obligatoire avant tout croisement.',
        'Priorité absolue aux engins qui montent en rampe.',
        'Utilisation des refuges piétons dès qu\'un engin approche.',
        'Vérification des freins à chaque prise de poste.'
      ],
      kpis: [
        { label: 'Tests freins faits', value: '100%' },
        { label: 'Radios fonctionnelles', value: '100%' },
        { label: 'Incidents circulation', value: '0' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - CIRCULATION ET PIÉTONS. \n\n1. ESPRIT DE SÉCURITÉ : La galerie est un espace partagé où le respect mutuel sauve des vies. Chez HYDROMINES, la courtoisie est une règle de sécurité majeure. \n\n2. LES RISQUES : Le heurt piéton par un ST7 ou un ST2D est souvent fatal. Les angles morts et le bruit des machines empêchent de vous voir ou de vous entendre. \n\n3. PRÉVENTION : Piétons : utilisez les refuges et gardez le contact radio. Conducteurs : klaxonnez avant chaque démarrage et aux intersections. Priorité absolue aux engins chargés en rampe. \n\n4. EN CAS D\'EXPOSITION : Si un engin approche de votre zone sans vous avoir vu, collez-vous au parement dans un refuge ou faites des signaux lumineux avec votre lampe frontale. Ne courez jamais devant une machine.',
      speechDarija: 'وقت السلامة هيدرومين - السيركولاصيون والراجلين. \n\n1. روح السلامة: الْغاليري هي بلاصة د كلشي، الاحترام بيناتنا كيعتق الروح. فـ هيدرومين، السلامة هي الاحترام. \n\n2. الخطر: الدّهس أو الكسيدة ديال الخدام بـ ST7 ولا ST2D خطير مميت. "لونغل مور" (angle mort) والصداع د الموتور ما كايخلّيوش الشوفور يشوفك.\n\n3. الوقاية: الراجلين: دخلو لْلْريفوجات وخدمو الراديو. الشوفورات: صونو قبل ما تدماريو وفـ الكروازمو. البريوريتي ديما لْلْماكينات لي مشارجيا. \n\n4. إلى كان الخطر: إلى شي ماشين قربات وماشافتكش، لصق فـ الحيط فـ ريفوج ولا دير الضو باللّامب د كاسك ديالك. ماتجريش أبداً قدام الماشين.'
    },
    summary: 'En galerie, l\'engin est maître mais le conducteur est responsable. Piéton, faites-vous voir avant d\'avancer.',
    technology: [
      'Systèmes de détection de proximité (CAS - Collision Avoidance System).',
      'Caméras 360° et radars de recul.',
      'Limiteurs de vitesse automatiques par zone.'
    ],
    laws: [
      'Code de la Route marocain (adapté mines).',
      'Règlement de Police des Mines.',
      'Procédure standard circulation HYDROMINES.'
    ],
    criticalRisks: [
      { title: 'Heurt piéton/engin', description: 'Écrasement souvent mortel.' },
      { title: 'Collision engin/engin', description: 'Choc frontal ou latéral.' },
      { title: 'Perte de contrôle', description: 'Défaillance de freinage en rampe.' }
    ],
    goldenRules: [
      'Établir un contact visuel et confirmation radio avant d\'approcher un engin.',
      'Interdiction de circuler dans les zones de chargement sans autorisation.',
      'Respecter les zones d\'exclusion et les refuges pietons.'
    ],
    didYouKnow: 'Un conducteur de LHD (chargeur) a une visibilité quasi nulle sur son côté droit et derrière lui lorsqu\'il charge.',
    legalBaseIds: ['L2', 'L7'],
    quiz: [
      { question: 'Quels engins de transport utilise HYDROMINES au fond ?', options: ['Vélos', 'ST2D, ST2G, ST7', 'Chars à bœufs'], correctAnswer: 1 },
      { question: 'En galerie, qui a la priorité en général ?', options: ['Le piéton', 'L\'engin qui monte', 'L\'engin qui descend'], correctAnswer: 1 },
      { question: 'Que doit faire un piéton avant de croiser un engin ?', options: ['Courir', 'Attendre le contact visuel/radio et l\'arrêt de l\'engin', 'Passer vite'], correctAnswer: 1 },
      { question: 'Un gyrophare bleu sur un engin indique...', options: ['Une ambulance', 'Un engin en service normal', 'Une panne'], correctAnswer: 1 },
      { question: 'La distance de sécurité derrière un camion est de...', options: ['5m', '30m minimum', '1m'], correctAnswer: 1 },
      { question: 'En rampe, le dépassement est...', options: ['Autorisé', 'Strictement interdit', 'Si on a une Ferrari'], correctAnswer: 1 },
      { question: 'Que signifie CAS ?', options: ['Collision Avoidance System', 'Car And Speed', 'Control Air System'], correctAnswer: 0 },
      { question: 'Le klaxon est utilisé...', options: ['Pour dire bonjour', 'Avant chaque démarrage et aux intersections', 'Jamais'], correctAnswer: 1 },
      { question: 'Un refuge piéton sert à...', options: ['Dormir', 'Se protéger lors du passage d\'un engin', 'Ranger des outils'], correctAnswer: 1 },
      { question: 'Le conducteur doit-il porter sa ceinture ?', options: ['Facultatif en mine', 'Obligatoire en tout temps', 'Si il veut'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET7',
    category: 'Sécurité Électrique',
    title: 'Consignation Énergétique (LOTO)',
    introduction: 'Le LOTO (Lock-Out Tag-Out) sauve des vies lors de la maintenance en empêchant le redémarrage accidentel des machines.',
    fullSensitisation: {
      risks: [
        'Électrocution lors de l\'entretien des jumbo ou ST2D.',
        'Démarrage accidentel d\'un ventilateur en cours de maintenance.',
        'Libération de pression hydraulique résiduelle sur un flexible.',
        'Mouvement imprévu d\'une partie mécanique mobile.'
      ],
      prevention: [
        'Procédure LOTO : Une personne = Un cadenas = Une clé.',
        'Vérification d\'Absence de Tension (VAT) systématique.',
        'Cadenassage au point source uniquement.',
        'Signalisation claire sur le point de consignation.'
      ],
      kpis: [
        { label: 'Cadenas distribués', value: '100%' },
        { label: 'Audits LOTO' , value: 'OK' },
        { label: 'Accidents énergie', value: '0' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - CONSIGNATION LOTO. \n\n1. ESPRIT DE SÉCURITÉ : La puissance des machines doit être maîtrisée. Chez HYDROMINES, on ne confie jamais sa vie au hasard ou à la parole d\'un collègue, on cadenasse. \n\n2. LES RISQUES : Démarrage intempestif pendant une intervention, libération de pression hydraulique ou choc électrique. Les conséquences sont l\'écrasement ou l\'électrocution. \n\n3. PRÉVENTION : Procédure LOTO stricte. Isoler, Cadenasser, Vérifier (VAT). Votre cadenas est personnel, un homme = un cadenas = une clé. \n\n4. EN CAS D\'EXPOSITION : Si vous oubliez votre cadenas ou perdez votre clé, n\'intervenez pas. Prévenez la supervision pour une procédure de déconsignation d\'urgence. Ne bricolez jamais sans sécurité.',
      speechDarija: 'وقت السلامة هيدرومين - لكونسينياسيون LOTO. \n\n1. روح السلامة: السيركولاصيون د لـ ماشين خاص نتحكمو فيها. فـ هيدرومين، ماتيقش فـ الهضرة د الصاحب، دير الكادينا ديالك. \n\n2. الخطر: لـ ماشين تدماري و نتا خدام، لـ بريسيون د الزيت ولا الضو. يقدر يكون السحق ولا الصدمة بـ الضو. \n\n3. الوقاية: الطريقة د LOTO باينة. قطع، سد بـ الكادينا، وشيكي (VAT). الكادينا ديالك بوحدك. \n\n4. إلى كان الخطر: إلى نسيتي الكادينا ولا تودر ك الساروت، ماتفتحش لـ ماكينة. علم الشاف باش يديرو لـ ريجنس. ماتلاعبش مع الخطر.'
    },
    summary: 'Le cadenas est votre assurance vie. Ne travaillez jamais sur une machine qui n\'est pas à l\'arrêt sécurisé.',
    technology: [
      'Dispositifs de blocage universels pour vannes et disjoncteurs.',
      'Mobiles de consignation avec QR code.',
      'Cadenas de haute sécurité avec clés non duplicables.'
    ],
    laws: [
      'Norme NM 06.1.100.',
      'Directive OSHA 29 CFR 1910.147 (référentiel intl).',
      'Standard LOTO HYDROMINES.'
    ],
    criticalRisks: [
      { title: 'Redémarrage intempestif', description: 'Pincement ou écrasement du technicien.' },
      { title: 'Décharge résiduelle', description: 'Choc électrique même après coupure.' },
      { title: 'Projection de fluide', description: 'Pression hydraulique non libérée.' }
    ],
    goldenRules: [
      'Une personne = Un cadenas = Une clé.',
      'Vérifier systématiquement l\'absence de tension (VAT) ou de pression.',
      'Ne jamais confier son cadenas à un tiers.'
    ],
    didYouKnow: 'Plus de 10% des accidents graves en industrie sont liés à une mauvaise consignation des énergies.',
    legalBaseIds: ['L3', 'L7'],
    quiz: [
      { question: 'Qui doit retirer le cadenas de consignation ?', options: ['Le chef', 'La personne qui l\'a posé', 'L\'électricien'], correctAnswer: 1 },
      { question: 'L\'étape la plus importante après la coupure est...', options: ['Le test de démarrage (Vérif énergie)', 'Prendre une photo', 'Partir manger'], correctAnswer: 0 },
      { question: 'Le LOTO s\'applique à...', options: ['L\'élec seulement', 'Toutes les énergies', 'Gros engins seulement'], correctAnswer: 1 },
      { question: 'Une consigne LOTO doit comporter...', options: ['Un cadenas et une étiquette de signalisation', 'Uniquement un scotch', 'Rien'], correctAnswer: 0 },
      { question: 'Puis-je utiliser le cadenas d\'un collègue ?', options: ['Oui', 'Non, c\'est strictement personnel', 'Si il est absent'], correctAnswer: 1 },
      { question: 'Où garde-t-on la clé du cadenas LOTO ?', options: ['Sur la machine', 'Dans sa poche', 'Au bureau'], correctAnswer: 1 },
      { question: 'VAT signifie...', options: ['Vérification Absence de Tension', 'Volume Air Total', 'Vitesse Auto'], correctAnswer: 0 },
      { question: 'Une énergie résiduelle peut être...', options: ['Un condensateur chargé', 'Une pression d\'huile', 'Les deux'], correctAnswer: 2 },
      { question: 'Si je perds ma clé, j\'utilise...', options: ['Une meuleuse en cachette', 'La procédure de bris de cadenas officielle', 'Un marteau'], correctAnswer: 1 },
      { question: 'Le LOTO est obligatoire pour...', options: ['La maintenance', 'Le nettoyage', 'Les deux'], correctAnswer: 2 }
    ]
  },
  {
    id: 'ET8',
    category: 'Sécurité Électrique',
    title: 'Risques Électriques Souterrains',
    introduction: 'L\'humidité et le confinement des mines souterraines amplifient le risque d\'électrisation et d\'incendie électrique.',
    fullSensitisation: {
      risks: [
        'Choc électrique sur les câbles souples blessés par les ST2G.',
        'Incendie de coffret par infiltration d\'humidité.',
        'Court-circuit sur les pompes d\'exhaure de Koudiat Aicha.',
        'Explosion de transformateur en galerie confinée.'
      ],
      prevention: [
        'Suspension systématique des câbles en galerie.',
        'Contrôle de l\'isolement des équipements mobiles.',
        'Utilisation de prises et coffrets étanches (IP67).',
        'Mise à la terre vérifiée de toutes les carcasses.'
      ],
      kpis: [
        { label: 'Défauts isolements', value: '<3/trim' },
        { label: 'Contrôles câbles faits', value: '100%' },
        { label: 'Pannes électriques', value: 'Minimes' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - ÉLECTRICITÉ ET HUMIDITÉ. \n\n1. ESPRIT DE SÉCURITÉ : La rigueur électrique est le socle de notre sécurité. Chez HYDROMINES, nous traitons chaque câble comme une source potentielle de danger mortel nécessitant un respect total du matériel. \n\n2. LES RISQUES : L\'humidité souterraine transforme tout défaut d\'isolation en piège d\'électrocution. Un câble au sol peut être blessé par un engin et devenir une mise à la terre mortelle. \n\n3. PRÉVENTION : Suspension systématique des câbles souples. Inspection visuelle avant branchement. Étanchéité absolue des coffrets (IP67). \n\n4. EN CAS D\'EXPOSITION : Si vous voyez un arc électrique ou un câble fumant, ne vous approchez pas ! Alertez immédiatement les électriciens et barrez la zone. L\'électricité ne pardonne pas, soyez vigilants.',
      speechDarija: 'وقت السلامة هيدرومين - الضو والرطوبة. \n\n1. روح السلامة: النظام فـ الضو هو الأساس د السلامة ديالنا. فـ هيدرومين، أي سلك خاصك تحترمو بزاف باش تولي مزيان. \n\n2. الخطر: الما مع الضو خطير بزاف. سلك فـ الأرض يقدر يتقطع بـ شي ماشين ويقتل شي واحد. \n\n3. الوقاية: علّق السلوكة ضروري. شوف مزيان قبل ما تبرانشي. سد لـ بواطات د الضو مزيان. \n\n4. إلى كان الخطر: إلى شفتي الضو كيطير ولا الريحة د الحراق، ماتقربش! عيط لـ لكتريسيان دغيا وسد البلاصة. الضو مافيهش الغلاط.'
    },
    summary: 'L\'électricité au fond demande une étanchéité parfaite. L\'humidité transformée en conducteur est notre pire ennemi.',
    technology: [
      'Relais de protection numérique (SEPAM).',
      'Caméras thermographiques pour tableaux.',
      'Câbles armés haute résistance.'
    ],
    laws: [
      'Règlement de Police des Mines.',
      'Norme NFC 15-100 (adaptée Maroc).',
      'Directives sécurité HYDROMINES.'
    ],
    criticalRisks: [
      { title: 'Électrocution', description: 'Contact direct avec un câble dénudé.' },
      { title: 'Arc électrique', description: 'Brûlures graves et projection de métal fondu.' },
      { title: 'Incendie', description: 'Surchauffe d\'un câble ou d\'un transformateur.' }
    ],
    goldenRules: [
      'Ne jamais manipuler de coffrets électriques avec les mains mouillées.',
      'Signaler toute gaine de câble endommagée immédiatement.',
      'Respecter les distances de sécurité autour des postes de transformation.'
    ],
    didYouKnow: 'Les installations électriques minières doivent respecter la norme NM 06.1.100 pour garantir l\'étanchéité et la mise à la terre.',
    legalBaseIds: ['L7'],
    quiz: [
      { question: 'Quel est l\'IP minimum conseillé au fond (humidité) ?', options: ['IP20', 'IP65', 'IP44'], correctAnswer: 1 },
      { question: 'En cas d\'incendie électrique, j\'utilise...', options: ['De l\'eau', 'Extincteur CO2/Poudre', 'Couverture'], correctAnswer: 1 },
      { question: 'La mise à la terre sert à...', options: ['Économiser', 'Protéger les personnes', 'Stabiliser'], correctAnswer: 1 },
      { question: 'Un câble "blessé" présente un risque de...', options: ['Fuite d\'eau', 'Électrisation/Court-circuit', 'Rien'], correctAnswer: 1 },
      { question: 'Le différentiel coupe le courant en cas de...', options: ['Surcharge', 'Fuite à la terre', 'Bruit'], correctAnswer: 1 },
      { question: 'Peut-on travailler sur un tableau sous tension sans habilitation ?', options: ['Oui', 'Non, jamais', 'Si on fait gaffe'], correctAnswer: 1 },
      { question: 'La couleur standard de la terre est...', options: ['Bleu', 'Vert/Jaune', 'Rouge'], correctAnswer: 1 },
      { question: 'Un arc électrique peut atteindre quel degré ?', options: ['100°C', 'plus de 3000°C', '500°C'], correctAnswer: 1 },
      { question: 'Le transformateur au fond doit être...', options: ['À l\'huile inflammable', 'Sec ou à diélectrique ininflammable', 'En bois'], correctAnswer: 1 },
      { question: 'La distance de sécurité près de la HT est de...', options: ['10cm', 'Selon tension et balisage', '1km'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET9',
    category: 'Urgences',
    title: 'Prévention Incendie et Chambres de Refuge',
    introduction: 'L\'incendie est le cauchemar du mineur. La fumée est plus mortelle que le feu, d\'où l\'importance des zones de repli.',
    fullSensitisation: {
      risks: [
        'Asphyxie par accumulation de CO après un tir non ventilé.',
        'Incendie d\'engin au garage bloquant l\'issue de secours.',
        'Panique collective lors d\'une coupure générale d\'air.',
        'Retard des secours par manque de communication.'
      ],
      prevention: [
        'Entraînement régulier au port de l\'autosauveteur.',
        'Connaissance parfaite du chemin vers la chambre de refuge.',
        'Inspection hebdomadaire des équipements incendie.',
        'Zéro stockage de produits inflammables hors zone.'
      ],
      kpis: [
        { label: 'Temps refuge', value: '<5 min' },
        { label: 'Auto-sauv. vérifiés', value: '100%' },
        { label: 'Exos secours/an', value: '2' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - INCENDIE ET ÉVACUATION. \n\n1. ESPRIT DE SÉCURITÉ : La survie en mine dépend de la préparation calme. Chez HYDROMINES, nous nous entraînons pour que les réflexes sauvent des vies quand chaque seconde compte. \n\n2. LES RISQUES : Les fumées toxiques (CO) tuent plus vite que les flammes. L\'obscurité et la panique sont vos pires ennemis lors d\'une évacuation. \n\n3. PRÉVENTION : Repérage quotidien de l\'autosauveteur et du chemin vers le refuge. Maintenance préventive des systèmes anti-incendie sur les engins. \n\n4. EN CAS D\'EXPOSITION : En présence de fumée : 1. Sortez l\'autosauveteur. 2. Enclenchez-le immédiatement. 3. Rejoignez le refuge le plus proche sans courir. La panique tue, la méthode sauve.',
      speechDarija: 'وقت السلامة هيدرومين - العافية ولـ إيفاكواسيون. \n\n1. روح السلامة: النجاة فـ لـ مينة هي نكونو واجدين. فـ هيدرومين، كنترينيو باش نكونو سالمين فـ الوقت الصعيب. \n\n2. الخطر: الدخان السام CO كيقتل كثر من العافية. الخلا و لـ بانييك هي العدو اللول. \n\n3. الوقاية: شوف كل نهار فين كاين لآطوسوفيتور وطريق د لـ ريفوج. تشيكي لآنتي-إينسوندي د لـ لماشينات. \n\n4. إلى كان الخطر: إلى كاين الدخان: 1. جبد لآطوسوفيتور. 2. ركبو دغيا. 3. مشي لـ لـ ريفوج بلا ما تجري. لـ بانييك كتقتل، النظام كيعتق.'
    },
    summary: 'Le feu dévore l\'oxygène. La chambre de refuge est votre bastion de survie en attendant les secours.',
    technology: [
      'Autosauveteurs chimiques à oxygène (Oxybox).',
      'Chambres de refuge pressurisées autonomes.',
      'Systèmes de détection linéaire par fibre optique.'
    ],
    laws: [
      'Arrêté 1512-14.',
      'Règlement de Police des Mines.',
      'Protocoles GRS (Global Rescue System).'
    ],
    criticalRisks: [
      { title: 'Asphyxie par les fumées', description: 'Propagation rapide dans les travaux.' },
      { title: 'Emprisonnement', description: 'Issues de secours bloquées par le feu.' },
      { title: 'Explosion thermique', description: 'Chauffage de pneus ou réservoirs.' }
    ],
    goldenRules: [
      'Connaître le chemin vers la chambre de refuge la plus proche.',
      'Savoir utiliser les autosauveteurs (Self-Rescuers).',
      'Signaler tout début d\'incendie ou fuite d\'huile sur engin chaud.'
    ],
    didYouKnow: 'L\'Arrêté 1512-14 impose des plans de secours actualisés et des exercices d\'évacuation réguliers au Maroc.',
    legalBaseIds: ['L5'],
    quiz: [
      { question: 'Première action en cas de fumée suspecte ?', options: ['Continuer', 'Mettre autosauveteur et évacuer', 'Chercher source'], correctAnswer: 1 },
      { question: 'Une chambre de refuge est équipée de...', options: ['Air, eau, vivres', 'Chaises seulement', 'TV'], correctAnswer: 0 },
      { question: 'L\'autosauveteur fournit...', options: ['Filtration externe', 'Oxygène/filtration limitée', 'Protection chaleur'], correctAnswer: 1 },
      { question: 'Le feu de pneu s\'éteint avec...', options: ['Un peu d\'eau', 'Énormément d\'eau/Refroidissement long', 'Rien'], correctAnswer: 1 },
      { question: 'Le système "Ansul" sur engin est...', options: ['Une radio', 'Système fixe d\'extinction incendie', 'Une clim'], correctAnswer: 1 },
      { question: 'Combien d\'autosauveteurs par personne ?', options: ['Un seul en état', 'Deux', 'Zéro'], correctAnswer: 0 },
      { question: 'En entrant dans un refuge, je dois...', options: ['Ouvrir la porte souvent', 'Fermer hermétiquement et activer l\'air', 'Dormir'], correctAnswer: 1 },
      { question: 'Le CO est plus léger ou lourd que l\'air ?', options: ['Plus léger (monte)', 'Idem', 'Plus lourd'], correctAnswer: 0 },
      { question: 'La durée d\'un autosauveteur est d\'environ...', options: ['5 min', '30 à 60 min (selon effort)', 'Tout le weekend'], correctAnswer: 1 },
      { question: 'Le point de ralliement est indiqué par...', options: ['Plaques vertes phosphorescentes', 'Rien', 'Un cri'], correctAnswer: 0 }
    ]
  },
  {
    id: 'ET10',
    category: 'Géotechnique',
    title: 'Travaux en Puits et Cheminées',
    introduction: 'Les travaux verticaux présentent des risques de chutes de hauteur et de chute d\'objets accrus.',
    fullSensitisation: {
      risks: [
        'Chute mortelle dans une cheminée de retour d\'air.',
        'Chute d\'objets lors du montage de la cheminée 9m².',
        'Rupture de câble sur le treuil de service.',
        'Anoxie en fond de puits par manque d\'aérage secondaire.'
      ],
      prevention: [
        'Port du harnais avec double ancrage certifié.',
        'Balisage physique strict en bas des cheminées.',
        'Communication radio bidirectionnelle permanente.',
        'Inspection quotidienne des signaux et câbles.'
      ],
      kpis: [
        { label: 'Audits harnais OK', value: '100%' },
        { label: 'Ancrages testés', value: 'Hebdo' },
        { label: 'Incidents vide', value: '0' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - TRAVAUX EN PUITS ET CHEMINÉES\n\n1. ESPRIT DE SÉCURITÉ : Chez HYDROMINES, la verticalité de nos travaux nous impose de ne faire aucun compromis avec le vide. Un harnais n\'est pas un accessoire, c\'est ce qui vous relie à la vie.\n\n2. LES RISQUES : Travailler dans les puits ou les cheminées de retour d\'air comporte deux risques majeurs de décès : la chute mortelle de hauteur d\'un travailleur et la chute d\'objets percutant à grande vitesse les collègues en bas de la cheminée.\n\n3. PRÉVENTION : Le port du harnais avec double ancrage certifié est obligatoire. Balisez systématiquement et de manière physique la zone d\'exclusion au pied de la cheminée en cours d\'activité. Utilisez toujours des lignes de vie de sécurité.\n\n4. EN CAS D\'EXPOSITION : Si vous constatez la chute d\'un collègue retenu par son harnais ou la rupture d\'un équipement vertical, suspendez immédiatement les travaux, n\'improvisez aucun sauvetage et déclenchez l\'alerte treuilliste et PC Secours.',
      speechDarija: 'وقت السلامة هيدرومين - الخدمة فـ لبيار والخلا. \n\n1. روح السلامة: الخلا مافيهش الغلاط. فـ هيدرومين، كنكونو مربوطين ومحميين لأن كل روح غالية علينا فـ لمناجم ديالنا. \n\n2. الخطر: تساقط الأحجار فـ لبير ولا الحجر لي كيطيح على الخدامة لتحت. الكابل د لْتْروي (treuil) يقدر يتقطع ويوقع ما لا يحمد عقباه. \n\n3. الوقاية: لْهَرْنِي (harnais) ضروري يكون مزير ومأنكري مزيان. الباليزاج لتحت ضروري يكون مقاد باش حتى واحد مايقرب لِزُون د الخطر. \n\n4. إلى كان الخطر: إلى شفتي شي كابل عيان ولا مسمعتيش الشوفور د لْتْروي، وقف كلشي! ما رابطش راسك، ما راكش خدام. ربط راسك تعيش سالم.'
    },
    summary: 'Le vide ne pardonne pas. Chaque geste en puits doit être sécurisé par un double ancrage et une communication parfaite avec le treuilliste.',
    technology: [
      'Treuils à commande numérique sécurisée.',
      'Câbles en acier galvanisé haute résistance avec contrôle magnétographique.',
      'Dispositifs antichute (Stop-chute) à rappel automatique.'
    ],
    laws: [
      'Règlement de Police des Mines (Chapitre Puits).',
      'NM ISO 10333 (Équipements antichute).',
      'Directives VGP Treuils Maroc.'
    ],
    criticalRisks: [
      { title: 'Chute de personne', description: 'Accident gravissime dans le vide.' },
      { title: 'Chute d\'objets', description: 'Effet de "balle de fusil" en bas du puits.' },
      { title: 'Défaillance treuil', description: 'Perte de contrôle de la cage ou du skip.' }
    ],
    goldenRules: [
      'Harnais de sécurité attaché à un point d\'ancrage certifié.',
      'Porter une jugulaire sur son casque lors des travaux verticaux.',
      'Zone d\'exclusion balisée en bas de la cheminée.'
    ],
    didYouKnow: 'La signalisation entre le préposé aux signaux et le machiniste du treuil est codifiée et obligatoire (cloches ou signaux lumineux).',
    legalBaseIds: ['L2'],
    quiz: [
      { question: 'Quelle est la protection maximale contre les chutes d\'objets en puits ?', options: ['Un chapeau de fer', 'Balisage et fermeture des accès inférieurs lors des travaux', 'Crier fort'], correctAnswer: 1 },
      { question: 'À partir de quelle hauteur le harnais est-il obligatoire en mine ?', options: ['10m', '2m (ou risque de chute dans le vide)', '5m'], correctAnswer: 1 },
      { question: 'Le "parachute" d\'une cage sert à...', options: ['Voler', 'Arrêter la cage en cas de rupture de câble', 'Faire joli'], correctAnswer: 1 },
      { question: 'Un câble de treuil doit être inspecté...', options: ['Une fois par an', 'Chaque jour (Visuel) et hebdo (Détaillé)', 'Jamais'], correctAnswer: 1 },
      { question: 'La communication avec le treuilliste se fait par...', options: ['Signaux sonores/lumineux codifiés', 'Sifflement', 'Gestes'], correctAnswer: 0 },
      { question: 'Où ancre-t-on son harnais ?', options: ['Sur un tuyau', 'Sur un point d\'ancrage certifié', 'Sur son collègue'], correctAnswer: 1 },
      { question: 'La "jugulaire" sert à...', options: ['Tenir chaud', 'Garder le casque sur la tête en cas de chute', 'Rien'], correctAnswer: 1 },
      { question: 'Avant d\'entrer en fond de puits, on vérifie...', options: ['La t°', 'L\'aérage (gaz)', 'Si il y a du réseau'], correctAnswer: 1 },
      { question: 'Un objet qui tombe de 100m de haut...', options: ['Devient inoffensif', 'Acquiert une énergie mortelle', 'Flotte'], correctAnswer: 1 },
      { question: 'Le préposé aux signaux est...', options: ['Le chef de mine', 'Une personne désignée et formée', 'Le chauffeur de bus'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET11',
    category: 'Maintenance',
    title: 'VGP et Maintenance des Équipements Critiques',
    introduction: 'Une machine mal entretenue est un accident qui attend son heure. Les VGP assurent l\'intégrité des fonctions de sécurité.',
    fullSensitisation: {
      risks: [
        'Rupture de flexible sur le ST7 (Huile à 200 bars).',
        'Défaillance des freins sur le ST2G en rampe.',
        'Incendie moteur par accumulation de poussières de silice.',
        'Instabilité de la machine lors d\'un levage au garage.'
      ],
      prevention: [
        'Vérification journalière des niveaux et des fuites.',
        'Remplacement préventif des flexibles selon les heures.',
        'Nettoyage haute pression obligatoire chaque semaine.',
        'Calage sécurisé par chandelles certifiées uniquement.'
      ],
      kpis: [
        { label: 'Dispo ST2D/G/7', value: '92%' },
        { label: 'Check-lists faites', value: '100%' },
        { label: 'Flexibles changés', value: '25/mois' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - VGP ET FIABILITÉ DES ENGINS\n\n1. ESPRIT DE SÉCURITÉ : Chez HYDROMINES, la fiabilité de nos machines est le premier rempart pour notre sécurité. Un équipement bien entretenu est le signe d\'un mineur professionnel qui respecte sa vie et celle des autres.\n\n2. LES RISQUES : Travailler avec des engins comme le ST7 ou le ST2D comporte des risques critiques : la rupture de flexibles hydrauliques sous haute pression (200 bars), la défaillance des freins en rampe ou l\'incendie moteur par fuite d\'huile.\n\n3. PRÉVENTION : Réalisez scrupuleusement la check-list "Prise de Poste" chaque matin. Toute fuite ou anomalie doit être signalée immédiatement au garage. Utilisez toujours des chandelles certifiées lors des interventions mécaniques de calage.\n\n4. EN CAS D\'EXPOSITION : Si un flexible hydraulique éclate ou qu\'une alarme rouge moteur s\'allume, arrêtez immédiatement l\'engin, coupez le contact, évacuez la cabine et barrez la zone. Ne tentez jamais de boucher une fuite sous pression avec vos mains.',
      speechDarija: 'وقت السلامة هيدرومين - الصيانة الوقائية والآليات الكريتيك\n\n1. روح السلامة: فـ هيدرومين، لـ مكاين لي مقادين هوما الساس د السلامة ديالنا. الصيانة د لـ ماتيريل كتخلينا نخدمو وحنا هانيين ونوليو لـ ديورنا سالميين.\n\n2. الخطر: الماكينة إلا ما مقاداش يقدر يتقطع شي فليكسيبل د الزيت بـ بريسيون طالعة بزاف (يدير جروح صعيبة والفتق)، ولا يتقطعو لـ فران فـ الطلعة ولا تشعل العافية فـ الموتور.\n\n3. الوقاية: دير تشيك-ليست د الماكينة ديالك كل صباح بلا عجز. أي فويت ولا مشكل، علم الميكانيسيان فـ لـ بلاصة. الماكينة خاص تـ كالّا بـ شانديل معتمدين قبل الخدمة.\n\n4. إلى كان الخطر: إلا تفركع شي فليكسيبل ولا شعل ضو كحل فـ الطابلو، سكت الطوموبيل ديريكت، اخرج وسد البلاصة. ماتقيسش الزيت لي مشنوقة بـ يديك بـ المرة.'
    },
    summary: 'La sécurité commence à l\'atelier. Un engin fiable est le premier outil de prévention.',
    technology: [
      'Capteurs de diagnostic embarqués (CANbus).',
      'Systèmes de graissage centralisé.',
      'Analyses d\'huile prédictives.'
    ],
    laws: [
      'Dahir sur les appareils à pression.',
      'Directives constructeur (Sandvik/Epiroc).',
      'Règlement de Police des Mines.'
    ],
    criticalRisks: [
      { title: 'Rupture mécanique', description: 'Vérins, flexibles ou articulations défaillants.' },
      { title: 'Incendie machine', description: 'Court-circuit ou fuite d\'huile sur point chaud.' },
      { title: 'Écrasement en atelier', description: 'Instabilité de la machine lors du levage.' }
    ],
    goldenRules: [
      'Ne jamais intervenir sur une machine en marche ou sous pression.',
      'Utiliser exclusivement des chandelles certifiées pour le calage.',
      'Réaliser la check-list "Prise de Poste" scrupuleusement.'
    ],
    didYouKnow: 'Au Maroc, les appareils de levage et les compresseurs doivent subir une inspection officielle par un organisme agréé tous les ans.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Que signifie VGP ?', options: ['Vitesse Grande Précision', 'Vérification Générale Périodique', 'Volume Gaz Pur'], correctAnswer: 1 },
      { question: 'Avant d\'ouvrir un circuit hydraulique, on doit...', options: ['Casser le flexible', 'Libérer la pression résiduelle', 'Arroser'], correctAnswer: 1 },
      { question: 'Le calage d\'un engin se fait avec...', options: ['Des briques', 'Des chandelles/cales certifiées', 'Rien'], correctAnswer: 1 },
      { question: 'La fuite d\'huile sur un moteur chaud risque...', options: ['Le feu', 'Rien', 'De lubrifier'], correctAnswer: 0 },
      { question: 'Un flexible hydraulique doit être changé si...', options: ['Il est sale', 'Tresse métallique apparente ou hernie', 'Jamais'], correctAnswer: 1 },
      { question: 'Une check-list prise de poste sert à...', options: ['Perdre du temps', 'Détecter les anomalies avant usage', 'Faire joli'], correctAnswer: 1 },
      { question: 'Les freins d\'un LHD sont testés...', options: ['Chaque mois', 'Au début de chaque poste', 'Quand ça glisse'], correctAnswer: 1 },
      { question: 'L\'azote dans un accumulateur est...', options: ['Inoffensif', 'Sous pression dangereuse', 'Liquide'], correctAnswer: 1 },
      { question: 'La VGP des engins de levage est...', options: ['Optionnelle', 'Obligatoire par la loi', 'Pour le fun'], correctAnswer: 1 },
      { question: 'Un pneu brûlant peut exploser après...', options: ['2 secondes', 'Plusieurs heures (effet retardé)', 'Midi'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET12',
    category: 'Opérations',
    title: 'Gestion des Eaux et Exhaure',
    introduction: 'La gestion des eaux d’exhaure et des pompages au fond évite les inondations de chantier et sécurise l’environnement minier.',
    fullSensitisation: {
      risks: [
        'Inondation brutale des chantiers d\'extraction à Koudiat Aicha.',
        'Déstabilisation des parements par les eaux de ruissellement.',
        'Pollution accidentelle par hydrocarbures dans les rigoles.',
        'Court-circuit sur les installations de pompage au fond.'
      ],
      prevention: [
        'Forages pilotes systématiques avant chaque avancée au front.',
        'Maintenance rigoureuse des pompes d\'exhaure principales.',
        'Curage hebdomadaire des rigoles et des puisards.',
        'Traitement des eaux par séparateurs avant rejet.'
      ],
      kpis: [
        { label: 'Pompes secours OK', value: '100%' },
        { label: 'Débit exhaure', value: 'Stable' },
        { label: 'Zones sèches', value: '+80%' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - GESTION DES EAUX ET EXHAURE\n\n1. ESPRIT DE SÉCURITÉ : Chez HYDROMINES, nous maîtrisons notre environnement de fond de mine. L\'eau ne doit jamais dicter nos conditions de travail, c\'est à nous de régulateur son flux pour assurer la stabilité de nos galeries.\n\n2. LES RISQUES : L\'eau souterraine à Oumejrane ou Koudia peut causer des inondations brutales de chantiers par rupture de poches de faille, la déstabilisation des parements par les eaux de ruissellement et l\'électrocution par contact avec les câbles au sol.\n\n3. PRÉVENTION : Réalisez systématiquement des forages pilotes de reconnaissance avant toute avancée au front en zone inconnue. Assurez le curage régulier des rigoles d\'évacuation et maintenez les pompes d\'exhaure libres de boues et de débris.\n\n4. EN CAS D\'EXPOSITION : Si vous constatez une venue d\'eau anormale, une hausse rapide du niveau du puisard ou un suintement important à travers un pare-balles, évacuez immédiatement la zone et donnez l\'alerte au responsable de site.',
      speechDarija: 'وقت السلامة هيدرومين - تدبير المياه وضخ المياه من القعر\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): فـ هيدرومين، حنا كنحكمو فـ لـ مينة وماشي لـ ما لي كيتحكم فينا. خاص لـ غاليريات يكونو ناشفين ومقادين باش نخدمو سالمين وبلا مشاكل.\n\n2. المخاطر (L-KHATAR): لـ ما لي كيتجمع فـ هيدرومين يقدر يدير غرق كبير فـ لـ غاليري، ولا يطيح الحجر د الجناب بسبب السخونية، ويقدر يدير سورت-سيركوي فـ الضو مع السلوكة د الأرض.\n\n3. الوقاية (L-WI7TAYA): دير لـ فوراج بيلوت (forage pilote) ديما قبل ما تزيد لـ قدام فـ لـ قن المجهول. نقي السواقي د لـ ما باش يمشي لـ ما لـ لبيار د لـ مضخات د الخوا.\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): إلا شفتي لـ ما كيزيد بـ الجهد، ولا الجناب كيسيلو بـ الما بزاف، حبس فوراً، اخرج وعلم شاف دو بوست باش يدير لـ ريجنس دغيا.'
    },
    summary: 'L\'eau ne doit jamais rester stagnante. Un circuit d\'exhaure efficace est garant de la stabilité du terrain.',
    technology: [
      'Pompes centrifuges haute pression résistantes à l\'abrasion.',
      'Sondes de niveau ultrasoniques.',
      'Unités de traitement d\'eau modulaires (WTP).'
    ],
    laws: [
      'Loi 33-13 sur les mines.',
      'Normes environnementales marocaines sur les rejets.',
      'Directives "Eau" HYDROMINE.'
    ],
    criticalRisks: [
      { title: 'Inondation brutale', description: 'Perce d\'une poche d\'eau ancienne.' },
      { title: 'Glissement de terrain', description: 'Saturation d\'une zone de faille.' },
      { title: 'Pollution des eaux', description: 'Rejet d\'eaux acides ou chargées en hydrocarbures.' }
    ],
    goldenRules: [
      'Réaliser des forages de reconnaissance (forage pilote) en zone inconnue.',
      'Assurer le curage régulier des rigoles et des puisards.',
      'Maintenir les pompes de secours en état de marche.'
    ],
    didYouKnow: 'Les mines marocaines utilisent souvent des systèmes de décantation pour rejeter des eaux propres dans le milieu naturel conforme aux normes.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Pourquoi forer un trou pilote devant une avancée suspecte ?', options: ['Tester dureté', 'Détecter poche d\'eau pressurisée', 'Fun'], correctAnswer: 1 },
      { question: 'Le pH des eaux d\'exhaure doit être...', options: ['Basique', 'Acide', 'Conforme aux normes'], correctAnswer: 2 },
      { question: 'Les canalisations d\'eau au fond doivent...', options: ['Être partout', 'Suspendues/Enterrées proprement', 'Rouges'], correctAnswer: 1 },
      { question: 'Inondation brutale est risquée après...', options: ['Un tir au front', 'Le repas', 'Rien'], correctAnswer: 0 },
      { question: 'Le puisard sert à...', options: ['Boire', 'Collecter les eaux avant pompage', 'Dormir'], correctAnswer: 1 },
      { question: 'L\'eau acide peut...', options: ['Être bue', 'Corroder le soutènement et les engins', 'Nettoyer'], correctAnswer: 1 },
      { question: 'Pour arrêter une inondation mineure, on utilise...', options: ['Éteignoir', 'Pompe de puisage', 'Un seau'], correctAnswer: 1 },
      { question: 'Le séparateur d\'hydrocarbures sert à...', options: ['Polluer', 'Retenir les huiles et graisses', 'Produire d\'essence'], correctAnswer: 1 },
      { question: 'L\'eau en mine est extraite par...', options: ['Le circuit d\'exhaure', 'Des camions', 'Respiration'], correctAnswer: 0 },
      { question: 'Une rigole bouchée provoque...', options: ['Un air pur', 'Une dégradation des pistes de circulation', 'Plus de minerai'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET13',
    category: 'Opérations',
    title: 'Manutention Manuelle et Mécanique (Levage)',
    introduction: 'Les blessures au dos sont les plus fréquentes. Le levage mécanique mal dirigé peut être fatal.',
    fullSensitisation: {
      risks: [
        'Lésions dorsales lors du déplacement des pompes ou Split 1.7m.',
        'Chute de pièces lors de la maintenance des engins ST7.',
        'Écrasement des pieds par des blocs ou du matériel au sol.',
        'Accidents de levage lors du montage des ventilateurs.'
      ],
      prevention: [
        'Utilisation du levage mécanique pour toute charge > 25kg.',
        'Inspection obligatoire des élingues et manilles.',
        'Interdiction absolue de circuler sous une charge mobile.',
        'Port des chaussures de sécurité à embout renforcé.'
      ],
      kpis: [
        { label: 'Aides levage dispo', value: '100%' },
        { label: 'Accidents manut.', value: '0' },
        { label: 'EPI levage vérifiés', value: '100%' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - MANUTENTION ET LEVAGE\n\n1. ESPRIT DE SÉCURITÉ : Votre corps est votre outil de travail, préservez-le comme votre bien le plus précieux. Chez هيدرومين, la force sans la technique n\'est que fatigue et blessure.\n\n2. LES RISQUES : Hernies discales, écrasement des pieds par chute de pièces ou rupture d\'élingue lors d\'un levage mécanique.\n\n3. PRÉVENTION : Dos droit, jambes fléchies pour les charges < 25kg. Au-delà, c\'est levage mécanique obligatoire. Port constant des EPI (chaussures, gants).\n\n4. EN CAS D\'EXPOSITION : Si une charge oscille ou si une élingue semble blessée, arrêtez tout ! N\'essayez jamais de retenir une charge qui bascule avec vos mains.',
      speechDarija: 'وقت السلامة هيدرومين - لمانوتينصيون ولـ ليفاج\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): الجسد ديالك هو الماتيرييل الغالي، تهلا فيه. فـ هيدرومين، القوة بلا طريقة هي غير التعب المرض.\n\n2. المخاطر (L-KHATAR): مرض الظهر (الهيرني)، الرجلين معصوين ولا التقطع د لـ يلينغ (élingue) فـ ليفاج.\n\n3. الوقاية (L-WI7TAYA): الظهر مسرح والرجلين مطويين للثقل لي قل من 25 كيلو. الباقي بـ الماشينات. الصباط د السلامة ديما.\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): إلى الثقل بدا كيتحرك ولا شي يلينغ مقطوعة، حبس كلشي! ماتقييسش الثقل بـ يديك إلى بدا كيطيح.'
    },
    summary: 'Votre dos a une mémoire. Chaque mauvaise posture se paie plus tard. Pour le levage, la rigueur est non négociable.',
    technology: [
      'Exosquelettes passifs pour manutention.',
      'Ponts roulants télécommandés.',
      'Transmetteurs de charge sans fil.'
    ],
    laws: [
      'Code du travail (Maroc).',
      'Normes ISO sur le levage.',
      'Règlement de Police des Mines.'
    ],
    criticalRisks: [
      { title: 'Lumbago / Hernie', description: 'Manutention manuelle lourde ou répétitive.' },
      { title: 'Chute de charge', description: 'Rupture d\'élingue ou mauvaise fixation.' },
      { title: 'Écrasement', description: 'Personnel sous la charge suspendue.' }
    ],
    goldenRules: [
      'Utiliser ses jambes et garder le dos droit pour soulever (Max 25kg).',
      'Interdiction absolue de passer sous une charge suspendue.',
      'Vérifier l\'état des élingues et manilles avant chaque levage.'
    ],
    didYouKnow: 'Le Code du travail marocain limite le poids des charges portées par les travailleurs.',
    legalBaseIds: ['L3', 'L4'],
    quiz: [
      { question: 'Comment porter un carton lourd ?', options: ['Dos rond', 'Dos droit, jambes pliées', 'Avec un bras'], correctAnswer: 1 },
      { question: 'Une élingue usée doit être...', options: ['Réparée', 'Utilisée', 'Détruite et remplacée'], correctAnswer: 2 },
      { question: 'Avant levage, je vérifie...', options: ['Poids et centre de gravité', 'Météo', 'Rien'], correctAnswer: 0 },
      { question: 'Peut-on passer sous une charge suspendue ?', options: ['Oui vite', 'Jamais', 'Si on a un casque'], correctAnswer: 1 },
      { question: 'Poids max conseillé seul ?', options: ['50kg', '25kg', '10kg'], correctAnswer: 1 },
      { question: 'L\'accessoire pour relier l\'élingue au crochet ?', options: ['Scotch', 'Manille', 'Clou'], correctAnswer: 1 },
      { question: 'Un levage en mine se fait sur...', options: ['Terrain mou', 'Terrain stable et horizontal', 'Une rampe'], correctAnswer: 1 },
      { question: 'Le code couleur des élingues indique...', options: ['La marque', 'La Capacité de Charge (CMU)', 'La date'], correctAnswer: 1 },
      { question: 'Un TMS est...', options: ['Trouble Musculo-Squelettique', 'Travail Minier Sécurisé', 'Total Mine Score'], correctAnswer: 0 },
      { question: 'Quand utiliser une aide mécanique (palan, chariot) ?', options: ['Tout le temps si possible', 'Quand on est fatigué', 'Jamais'], correctAnswer: 0 }
    ]
  },
  {
    id: 'ET14',
    category: 'Hygiène & Santé',
    title: 'Stockage et Manipulation des Produits Chimiques',
    introduction: 'Les huiles, graisses, résines et produits de traitement nécessitent un stockage sécurisé pour éviter les incendies et les contaminations.',
    fullSensitisation: {
      risks: [
        'Brûlures lors de la manipulation des résines de boulonnage.',
        'Intoxication par les vapeurs de solvants au garage.',
        'Incendie par stockage d\'huiles près des zones de tir.',
        'Pollution des sols par fuite de fûts de graissage.'
      ],
      prevention: [
        'Étiquetage obligatoire de tous les contenants.',
        'Usage systématique de bacs de rétention.',
        'Port des gants en nitrile et lunettes de protection.',
        'Vérification des FDS avant toute manipulation.'
      ],
      kpis: [
        { label: 'Rétentions conformes', value: '100%' },
        { label: 'EPI chimiques portés', value: '100%' },
        { label: 'Déversements', value: '0' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - STOCKAGE ET MANIPULATION DES PRODUITS CHIMIQUES\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez هيدرومين, l\'usage des produits chimiques et résines doit s\'accompagner d\'une rigueur absolue. Protéger sa peau, ses yeux et notre environnement est un devoir quotidien du mineur responsable.\n\n2. Les Risques (L-KHATAR) : La manipulation des résines de boulonnage, acides, huiles ou solvants présente des risques majeurs : brûlures graves de la peau, inhalation de fumées et vapeurs toxiques au garage et pollution accidentelle de la nappe phréatique.\n\n3. PRÉVENTION : Consultez systématiquement la Fiche de Données de Sécurité (FDS) avant usage. Portez impérativement vos EPI spécifiques : gants en nitrile épais et lunettes de protection. Utilisez des bacs de rétention pour tous les fûts liquides.\n\n4. EN CAS D\'EXPOSITION : En cas de contact cutané ou de projection dans l\'œil, rincez immédiatement et abondamment à l\'eau claire pendant au moins 15 minutes. Utilisez les douches de sécurité portables et alertez l\'infirmerie.',
      speechDarija: 'وقت السلامة هيدرومين - تخزين واستعمال المواد الكيميائية\n\n1. روح السلامة: فـ هيدرومين، لـ برودوي شيميك كنخدمو بيهم بـ الحذر والقياس د السلامة. حماية عينك وجلدك والبيئة كتعني أنك ماينور محترف كيحمي راسو وخوتو.\n\n2. الخطر: لـ برودوي شيميك بحال لـ ريزين د البولوناج والزيوت يقدر يدير حروق صعيبة فـ الجلد، ويقدر يدير تسمم فـ النفس بـ الريحة، ولا يوسخ لـ عيون د لـ ما.\n\n3. الوقاية: ديما شوف لـ فيش FDS قبل الخدمة بـ شي برودوي جديد. ركب لـ كوانط د لـ نيتريل والنيظارات د السلامة. كب الزيوت ديما فـ لـ باك د ريطونسيون (bacs de rétention).\n\n4. إلى كان الخطر: إلا طار شي برودوي فـ عينك ولا فـ يدك، غسل بـ لـ ما الصافي دغيا وبلا تعطل بـ قل من 15 دقيقة، وعلم لـ نيرمري د لـ مينة فوراً.'
    },
    summary: 'La chimie est utile mais dangereuse. Un produit non identifié est un risque inacceptable.',
    technology: [
      'Armoires de sécurité ventilées et ignifugées.',
      'Kits anti-pollution (buvards, absorbants).',
      'Douches de sécurité et rince-oeil portables.'
    ],
    laws: [
      'Loi 24-03 sur les produits chimiques.',
      'Norme NM ISO 11014 (FDS).',
      'Directives environnementales HYDROMINE.'
    ],
    criticalRisks: [
      { title: 'Brûlure chimique', description: 'Contact avec des produits corrosifs.' },
      { title: 'Pollution de la nappe', description: 'Fuite de fûts non protégés.' },
      { title: 'Incendie', description: 'Stockage de produits incompatibles.' }
    ],
    goldenRules: [
      'Consulter les Fiches de Données de Sécurité (FDS) avant usage.',
      'Utiliser des bacs de rétention pour tout stockage de liquides.',
      'Porter les EPI spécifiques (gants nitriles, lunettes).'
    ],
    didYouKnow: 'Le stockage de carburant au fond de la mine est soumis à des règles de protection incendie très strictes (murs coupe-feu).',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'À quoi sert la FDS ?', options: ['Publicité', 'Indique risques et secours', 'Prix'], correctAnswer: 1 },
      { question: 'Un bac de rétention doit contenir...', options: ['Le plus gros fût', '10L', 'Rien'], correctAnswer: 0 },
      { question: 'Puis-je mélanger deux produits ?', options: ['Oui', 'Jamais sans avis (réaction)', 'Huiles'], correctAnswer: 1 },
      { question: 'En cas de projection dans l\'oeil, je rince...', options: ['2 min', '15 min à l\'eau claire', 'Pas besoin'], correctAnswer: 1 },
      { question: 'Un produit sans étiquette doit être...', options: ['Utilisé quand même', 'Isolé et identifié/éliminé', 'Jeté à la rigole'], correctAnswer: 1 },
      { question: 'Les gants en latex protègent des solvants ?', options: ['Non (utiliser nitrile ou spécifique)', 'Oui', 'Parfois'], correctAnswer: 0 },
      { question: 'Le stockage des acides et bases doit être...', options: ['Ensemble', 'Séparé physiquement', 'Au soleil'], correctAnswer: 1 },
      { question: 'Un produit inflammable porte quel symbole ?', options: ['Une tête de mort', 'Une flamme', 'Un poisson mort'], correctAnswer: 1 },
      { question: 'Le bac de rétention empêche...', options: ['La pluie', 'La pollution du milieu naturel', 'Les vols'], correctAnswer: 1 },
      { question: 'Le port du masque est obligatoire si...', options: ['Vapeurs toxiques présentes', 'Il fait froid', 'Toujours'], correctAnswer: 0 }
    ]
  },evention: [
        'Utilisation du levage mécanique pour toute charge > 25kg.',
        'Inspection obligatoire des élingues et manilles.',
        'Interdiction absolue de circuler sous une charge mobile.',
        'Port des ch  {
    id: 'ET15',
    category: 'Urgences',
    title: 'Plan d\'Urgence et Sauvetage Minier',
    introduction: 'La préparation face aux situations d\'urgence et la maîtrise du plan de secours minier sont des garanties de la survie collective en cas d\'incident majeur.',
    fullSensitisation: {
      risks: [
        'Retard d\'intervention des secours par mauvaise transmission de l\'alerte.',
        'Panique collective et perte de repères dans l\'obscurité des galeries.',
        'Asphyxie ou intoxication par fumées toxiques de monoxyde de carbone (CO).',
        'Sur-accident lors d\'une tentative de sauvetage improvisée sans protection.'
      ],
      prevention: [
        'Connaître parfaitement la localisation de la chambre de refuge la plus proche.',
        'Savoir utiliser et vérifier son autosauveteur individuel en début de poste.',
        'Savoir transmettre un message d\'alerte clair (Qui, Où, Quoi, Combien de victimes).',
        'Vérifier l\'état des téléphones d\'urgence disposés le long du réseau.'
      ],
      kpis: [
        { label: 'Chambres de refuge OK', value: '100%' },
        { label: 'Autosauveteurs inspectés', value: '100% obligatoire' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - PLAN D\'URGENCE ET SAUVETAGE MINIER\n\n1. ESPRIT DE SÉCURITÉ : Chez HYDROMINES, la vie humaine est sacrée et l\'anticipation collective est notre meilleure défense. En situation d\'urgence, le sang-froid et la connaissance parfaite des procédures de sauvetage sauvent des vies.\n\n2. LES RISQUES : Lors d\'un incendie, d\'un éboulement ou d\'une panne de ventilation, la panique, l\'inhalation de gaz toxiques (CO) et le manque d\'équipements d\'assistance respiratoire sont extrêmement mortels.\n\n3. PRÉVENTION : Repérez chaque jour de travail la chambre de refuge la plus proche. Vérifiez votre autosauveteur avant de descendre et formez-vous aux exercices d\'évacuation.\n\n4. EN CAS D\'EXPOSITION : Si une alerte retentit ou si vous détectez de la fumée, enclenchez immédiatement votre autosauveteur, baissez-vous (l\'air chaud monte), rejoignez la chambre de refuge la plus proche et transmettez une alerte claire au PC Secours.',
      speechDarija: 'وقت السلامة هيدرومين - مخطط الطوارئ والإنقاذ المنجمي\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): فـ هيدرومين، النظام والبردية د الدم هو السلاح ديالنا فـ الشدة. فـ الحادثة، لـ بانييك هي العدو والتألق هو الصاحب. خاص كولشي يعرف طريق النجاة.\n\n2. المخاطر (L-KHATAR): مع المشاكل د لـ مينة بحال تساقط الأحجار ولا العافية د الضو، كاين ريسك كبيير د الموت بـ الدخان السام CO، ولا لـ حبس فـ لـ غاليريات بلا ضو وبلا طريق.\n\n3. الوقاية (L-WI7TAYA): شوف كل نهار فين كاين لـ ريفوج (refuge) لي قريب ليك. عقل على النوامر د لـ ريجنس د هيدرومين وتأكد التليفونات د لـ غاليري واش خدامين.\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): علم شاف دو بوست وقلو دغيا: شكون؟ فين؟ شنو وقع؟ وشحال د الناس؟ إلا كاين الدخان، ركب لآطوسوفيتور (autosauveteur) ديالك ومشي لـ لـ ريفوج بلا ما تجري.'
    },
    summary: 'Le sang-froid et la connaissance parfaite des issues et de l\'autosauveteur sauvent des vies.',
    technology: [
      'Autosauveteurs à génération chimique d\'oxygène.',
      'Chambres de refuge étanches pressurisées avec filtres CO.',
      'Système de communication d\'urgence sans fil (Pedar).'
    ],
    laws: [
      'Règlement de Police des Mines marocain sur le sauvetage.',
      'Standards nationaux de formation des sauveteurs BG4.'
    ],
    criticalRisks: [
      { title: 'Inhalation de CO', description: 'Monoxyde de carbone mortel dégagé par les incendies.' },
      { title: 'Perte de repères', description: 'Dispersions dans le labyrinthe des galeries enfumées.' },
      { title: 'Sauvetage improvisé', description: 'Accident du sauveteur par excès de zèle sans protection.' }
    ],
    goldenRules: [
      'Porter et vérifier l\'autosauveteur individuel à chaque poste.',
      'Connaître parfaitement l\'itinéraire vers la chambre de refuge.',
      'Passer l\'alerte de manière calme en précisant les informations clés.'
    ],
    didYouKnow: 'Les chambres de refuge autonomes d\'HYDROMINES d\'Oumejrane disposent d\'une réserve d\'oxygène et d\'eau pour tenir 36 heures.',
    legalBaseIds: ['L5'],
    quiz: [
      { question: 'Que devez-vous faire immédiatement en détectant de la fumée ?', options: ['Attendre les ordres', 'Déclencher l\'autosauveteur, se baisser et évacuer vers le refuge', 'Courir au puits principal sans protection'], correctAnswer: 1 },
      { question: 'Quel type de gaz toxique est le plus dangereux lors d\'un incendie sous terre ?', options: ['Le dioxyde de carbone', 'Le monoxyde de carbone (CO)', 'L\'oxygène'], correctAnswer: 1 },
      { question: 'Quelle est la durée moyenne d\'autonomie des chambres de refuge d\'HYDROMINES ?', options: ['12 heures', '36 heures', '6 heures'], correctAnswer: 1 }
    ]
  }, STOCKAGE ET MANIPULATION DES PRODUITS CHIMIQUES\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez هيدرومين, l\'usage des produits chimiques et résines doit s\'accompagner d\'une rigueur absolue. Protéger sa peau, ses yeux et notre environnement est un devoir quotidien du mineur responsable.\n\n2. Les Risques (L-KHATAR) : La manipulation des résines de boulonnage, acides, huiles ou solvants présente des risques majeurs : brûlures graves de la peau, inhalation de fumées et vapeurs toxiques au garage et pollution accidentelle de la nappe phréatique.\n\n3. PRÉVENTION : Consultez systématiquement la Fiche de Données de Sécurité (FDS) avant usage. Portez impérativement vos EPI spécifiques : gants en nitrile épais et lunettes de protection. Utilisez des bacs de rétention pour tous les fûts liquides.\n\n4. EN CAS D\'EXPOSITION : En cas de contact cutané ou de projection dans l\'œil, rincez immédiatement et abondamment à l\'eau claire pendant au moins 15 minutes. Utilisez les douches de sécurité portables et alertez l\'infirmerie.',
      speechDarija: 'وقت السلامة هيدرومين - تخزين واستعمال المواد الكيميائية\n\n1. روح السلامة: فـ هيدرومين، لـ برودوي شيميك كنخدمو بيهم بـ الحذر والقياس د السلامة. حماية عينك وجلدك والبيئة كتعني أنك ماينور محترف كيحمي راسو وخوتو.\n\n2. الخطر: لـ برودوي شيميك بحال لـ ريزين د البولوناج والزيوت يقدر يدير حروق صعيبة فـ الجلد، ويقدر يدير تسمم فـ النفس بـ الريحة، ولا يوسخ لـ عيون د لـ ما.\n\n3. الوقاية: ديما شوف لـ فيش FDS قبل الخدمة بـ شي برودوي جديد. ركب لـ كوانط د لـ نيتريل والنيظارات د السلامة. كب الزيوت ديما فـ لـ باك د ريطونسيون (bacs de rétention).\n\n4. إلى كان الخطر: إلا طار شي برودوي فـ عينك ولا فـ يدك، غسل بـ لـ ما الصافي دغيا وبلا تعطل بـ قل من 15 دقيقة، وعلم لـ نيرمري د لـ مينة فوراً.'
    },
    summary: 'La chimie est utile mais dangereuse. Un produit non identifié est un risque inacceptable.',
    technology: [
      'Armoires de sécurité ventilées et ignifugées.',
      'Kits anti-pollution (buvards, absorbants).',
      'Douches de sécurité et rince-oeil portables.'
    ],
    laws: [
      'Loi 24-03 sur les produits chimiques.',
      'Norme NM ISO 11014 (FDS).',
      'Directives environnementales HYDROMINE.'
    ],
    criticalRisks: [
      { title: 'Brûlure chimique', description: 'Contact avec des produits corrosifs.' },
      { title: 'Pollution de la nappe', description: 'Fuite de fûts non protégés.' },
      { title: 'Incendie', description: 'Stockage de produits incompatibles.' }
    ],
    goldenRules: [
      'Consulter les Fiches de Données de Sécurité (FDS) avant usage.',
      'Utiliser des bacs de rétention pour tout stockage de liquides.',
      'Porter les EPI spécifiques (gants nitriles, lunettes).'
    ],
    didYouKnow: 'Le stockage de carburant au fond de la mine est soumis à des règles de protection incendie très strictes (murs coupe-feu).',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'À quoi sert la FDS ?', options: ['Publicité', 'Indique risques et secours', 'Prix'], correctAnswer: 1 },
      { question: 'Un bac de rétention doit contenir...', options: ['Le plus gros fût', '10L', 'Rien'], correctAnswer: 0 },
      { question: 'Puis-je mélanger deux produits ?', options: ['Oui', 'Jamais sans avis (réaction)', 'Huiles'], correctAnswer: 1 },
      { question: 'En cas de projection dans l\'oeil, je rince...', options: ['2 min', '15 min à l\'eau claire', 'Pas besoin'], correctAnswer: 1 },
      { question: 'Un produit sans étiquette doit être...', options: ['Utilisé quand même', 'Isolé et identifié/éliminé', 'Jeté à la rigole'], correctAnswer: 1 },
      { question: 'Les gants en latex protègent des solvants ?', options: ['Non (utiliser nitrile ou spécifique)', 'Oui', 'Parfois'], correctAnswer: 0 },
      { question: 'Le stockage des acides et bases doit être...', options: ['Ensemble', 'Séparé physiquement', 'Au soleil'], correctAnswer: 1 },
      { question: 'Un produit inflammable porte quel symbole ?', options: ['Une tête de mort', 'Une flamme', 'Un poisson mort'], correctAnswer: 1 },
      { question: 'Le bac de rétention empêche...', options: ['La pluie', 'La pollution du milieu naturel', 'Les vols'], correctAnswer: 1 },
      { question: 'Le port du masque est obligatoire si...', options: ['Vapeurs toxiques présentes', 'Il fait froid', 'Toujours'], correctAnswer: 0 }
    ]
  },
  {
    id: 'ET15',
    category: 'Urgences',
    title: 'Plan d\'Urgen    id: 'ET17',
    category: 'Opérations',
    title: 'Travaux en Espaces Confinés (Confinement/Balisage)',
    introduction: 'Les travaux en milieu confiné (fosses, réservoirs, galeries mortes) enferment des atmosphères dangereuses et des risques d\'asphyxie élevés.',
    fullSensitisation: {
      risks: [
        'Asphyxie par manque d\'oxygène dans les réservoirs d\'exhaure ou galeries fermées.',
        'Intoxication mortelle par accumulation rapide de gaz CO, NO2 ou méthane.',
        'Difficulté critique d\'auto-évacuation ou de sauvetage en cas de malaise.',
        'Explosion ou inflammation catastrophique d\'atmosphères à risque inflammable.'
      ],
      prevention: [
        'Mesure continue de l\'atmosphère avec un détecteur de gaz étalonné avant l\'accès.',
        'Balisage physique rigoureux et matérialisé pour condamner les zones à risques.',
        'Ventilation mécanique continue et forcée de la zone de travail.',
        'Surveillance absolue et permanente par un veilleur dédié posté à l\'extérieur.'
      ],
      kpis: [
        { label: 'Détection gaz avant accès', value: '100% obligatoire' },
        { label: 'Veilleur extérieur actif', value: '1 par zone confinée' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - TRAVAUX EN ESPACES CONFINÉS\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez هيدرومين, les milieux confinés sont soumis à une discipline absolue. Nous refusons de tolérer le moindre doute concernant l\'atmosphère où travaillent nos mineurs.\n\n2. Les Risques (L-KHATAR) : L\'asphyxie survient sans avertissement dans les réservoirs ou les galeries non ventilées. Les gaz mortels invisibles s\'accumulent sans bruit et asphyxient instantanément un homme.\n\n3. Prévention (L-WI7TAYA) : Testez l\'air obligatoirement à l\'aide de votre détecteur portable. Installez une ventilation forcée permanente et postez obligatoirement un veilleur à l\'extérieur.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si l\'alarme du détecteur retentit, évacuez sans hésitation. N\'entrez jamais pour tenter un secours improvisé sans dispositif respiratoire de sauvetage autonome.',
      speechDarija: 'وقت السلامة هيدرومين - العمل ف الأماكن المغلقة والضيقة\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): فـ هيدرومين، الخدمة فـ شومبرات وبلايص ضيقة والغاليريات الميتة مافيهاش اللعب. حياتنا غالية وماكنخليو والو للصدفة فالهوا اللي كنتنفسوه.\n\n2. المخاطر (L-KHATAR): قلة الأوكسيجين كتخنق وتقتل فـ ثواني معدودة. الغازات السامة CO و NO2 ما كتتشمش ومكتتشافش وكتغدر الخدّام فالبلاصة بلا ما يحس.\n\n3. الوقاية (L-WI7TAYA): عبر الغاز ديما قبل ما تدخل بالديتيكتور المرخص. دير البلايك وباريير المنع، وخلي التهوية خدامة بجهد. عمرو ما يدخل شي واحد بوحدو بلا عساس واقف على برا.\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): إلا صونا ديتيكتور د الغاز، خرج ديك الساع فوراً وبلا عطلة. ما تحاولش تدخل تنقذ صاحبك فـ الداخل بلا كيت د النفس د السكور وخبر المسؤول فالبلاصة.'
    },
    summary: 'Les espaces confinés exigent des mesures strictes. Testez l\'atmosphère de manière obligatoire, ventilez en continu et ne travaillez jamais sans surveillance externe.',
    technology: [
      'Détecteurs portatifs multigaz étalonnés (O2, CO, NO2, LEL).',
      'Ventilateurs électriques de secours autonomes.',
      'Trépied de sauvetage avec harnais de sécurité.'
    ],
    laws: [
      'Règlement général de la sécurité dans les exploitations minières marocaines.',
      'Directives internes Hydromines sur le travail en espaces fermés.'
    ],
    criticalRisks: [
      { title: 'Asphyxie par manque d\'oxygène', description: 'Inhalation de CO/NO2 ou déficit d\'O2 entraînant une syncope immédiate.' },
      { title: 'Explosion d\'un gaz inflammable', description: 'Accumulation explosive déclenchée par un outillage inadapté.' },
      { title: 'Intoxication du sauveteur', description: 'Pénétration risquée sans protection respiratoire pour extraire un collègue.' }
    ],� circuit fermé permettant d\'intervenir plusieurs heures en atmosphère toxique.',
    legalBaseIds: ['L5'],
    quiz: [
      { question: 'Info vitale lors d\'une alerte ?', options: ['Lieu, Nature, Victimes, Nom', 'Menu cantine', 'Heure'], correctAnswer: 0 },
      { question: 'Un sauveteur minier s\'entraîne pour...', options: ['Sport', 'Intervenir en milieu toxique', 'Vite'], correctAnswer: 1 },
      { question: 'Le plan de secours doit être...', options: ['Caché', 'Connu et testé', 'Optionnel'], correctAnswer: 1 },
      { question: 'Le point de rassemblement est...', options: ['Un lieu sûr défini à l\'avance', 'La maison', 'Le bar'], correctAnswer: 0 },
      { question: 'En cas d\'urgence, qui dirige ?', options: ['N\'importe qui', 'Le directeur des secours (PC Crise)', 'Le plus fort'], correctAnswer: 1 },
      { question: 'Le triangle de feu comporte...', options: ['Eau, air, terre', 'Combustible, Comburant, Énergie activation', 'Bois, feu, vent'], correctAnswer: 1 },
      { question: 'L\'échelle de secours doit être...', options: ['En bois', 'En métal, fixée et libre d\'accès', 'Cassée'], correctAnswer: 1 },
      { question: 'On alerte qui en premier ?', options: ['La famille', 'Le superviseur/Poste Central Secours', 'La police'], correctAnswer: 1 },
      { question: 'Le massage cardiaque se fait sur...', options: ['Terrain mou', 'Sol dur', 'Un lit'], correctAnswer: 1 },
      { question: 'La priorité absolue est...', options: ['Le minerai', 'La vie humaine', 'Le matériel'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET16',
    category: 'Leadership',
    title: 'Leadership HSE et Vigilance Partagée',
    introduction: 'La sécurité n\'est pas qu\'une affaire de règles, c\'est une affaire d\'attitude et d\'engagement de chacun envers soi et ses collègues.',
    fullSensitisation: {
      risks: [
        'Habitude qui fait oublier les dangers du front.',
        'Silence face à une action dangereuse d\'un collègue.',
        'Pression de production au détriment de la purge.',
        'Non-respect des règles d\'or HYDROMINE.'
      ],
      prevention: [
        'Pratique de la vigilance partagée au quotidien.',
        'Feedback constructif entre mineurs et chefs.',
        'Droit de retrait face à un danger imminent.',
        'Exemplarité totale de l\'encadrement sur le terrain.'
      ],
      kpis: [
        { label: 'Feedback sécurité', value: 'Quotidien' },
        { label: 'Remontées dangers', value: 'Actives' },
        { label: 'Indice Culture', value: '4.8/5' }
      ],
      speech: 'RAPPORT DE SENSIBILISATION HYDROMINES - LEADERSHIP ET VIGILANCE PARTAGÉE. La sécurité est un engagement de chaque seconde envers vous et vos frères mineurs. LES RISQUES : Banalisation du danger par l\'habitude, silence face à une action dangereuse et priorité aveugle à la production. LA PRÉVENTION : Pratiquez la vigilance partagée : je prends soin de moi, je prends soin de mon collègue. N\'acceptez jamais un risque inacceptable. LES RÈGLES D\'OR : 1. Droit de retrait face au danger imminent. 2. Exemplarité de l\'encadrement. 3. Remontée systématique des anomalies. Chez HYDROMINES, la vie de chaque mineur est notre plus belle réussite. Sortons ensemble, rentrons ensemble, en bonne santé !',
      speechDarija: 'مدرسة السلامة هيدرومين - القيادة واليقظة المتبادلة\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): فـ هيدرومين، اليقظة ديالنا هي السلاح الأول وعقلنا ديما خدام مع خوتنا الخدّامة. السلامة ماشي خدمة ديال بييرو، بل هي وعي ديما واش خونا ومصاحبنا فـ المنجم سليم.\n\n2. المخاطر (L-KHATAR): لف الخطر والولف كيرجعك تستهتر بالريسك، والسكوت على غلط الصاحب والزميل فـ الخدمة د لفرون، ولا تسبق الطوناج والإنتاج على الصحة ديالك هي الكارثة بعينها.\n\n3. الوقاية (L-WI7TAYA): حمي راسك وحمي الكوليك ديالك وما تقبلش الريسك لي معيق ومعوف. الروح غالية وما ترجعش للور إلى كان السقف كيدق.\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): إلا شفتي شي خدام كيدير خدمة معوجة، حبسو فالبلاصة وعاونو بالهداوة ومن غير غوات. طالب بحق الرفض وحق سحب راسك إلى كان خطر كبير، ونبّه شاف دو بوست على أي خلل ديريكت.'
    },
    summary: 'La sécurité est un choix que l\'on fait chaque seconde. Soyez le leader de votre propre sécurité et celle de vos frères mineurs.',
    technology: [
      'Applications de reporting sécurité mobile.',
      'Tableaux de bord HSE temps réel.',
      'Programmes de reconnaissance gamifiés.'
    ],
    laws: [
      'Code du Travail (Devoir de diligence).',
      'Charte Sécurité HYDROMINE.',
      'Norme ISO 45001.'
    ],
    criticalRisks: [
      { title: 'Banalisation du risque', description: 'L\'habitude qui tue.' },
      { title: 'Silence organisationnel', description: 'On voit un danger mais on ne dit rien.' },
      { title: 'Priorité production', description: 'Négliger la sécurité pour aller plus vite.' }
    ],
    goldenRules: [
      'Être exemplaire : les chefs doivent appliquer ce qu\'ils demandent.',
      'Arrêter tout travail dangereux immédiatement (Droit de retrait).',
      'Donner un feedback positif aux comportements sûrs.'
    ],
    didYouKnow: 'La vigilance partagée signifie que je suis le gardien de la sécurité de mon collègue, et lui de la mienne.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Qui est responsable de la sécurité ?', options: ['HSE', 'Directeur', 'Tout le monde'], correctAnswer: 2 },
      { question: 'Modifier un comportement se fait...', options: ['En criant', 'Bienveillance/Explication', 'Amende'], correctAnswer: 1 },
      { question: 'La culture sécurité se mesure par...', options: ['Panneaux', 'Liberté de parler des dangers', 'Pluie'], correctAnswer: 1 },
      { question: 'Le droit de retrait s\'exerce si...', options: ['On est fatigué', 'Danger grave et imminent', 'On veut partir'], correctAnswer: 1 },
      { question: 'Le leader HSE doit...', options: ['Rester au bureau', 'Donner l\'exemple sur le terrain', 'Signer des papiers'], correctAnswer: 1 },
      { question: 'Un Feedback positif sert à...', options: ['Renforcer les bons comportements', 'Rien', 'Se moquer'], correctAnswer: 0 },
      { question: 'Vigilance partagée signifie...', options: ['Je regarde l\'autre travailler', 'Je prends soin de la sécurité de l\'autre', 'On partage le repas'], correctAnswer: 1 },
      { question: 'Une "Heure Sécurité" est...', options: ['Perte de temps', 'Moment de dialogue et sensibilisation', 'Sieste'], correctAnswer: 1 },
      { question: 'La' + ' ' + 'structure de base est...', options: ['Hiérarchique', 'Partagée par tous', 'Optionnelle'], correctAnswer: 1 },
      { question: 'Le but ultime de l\'HSE est...', options: ['Zéro Accident', 'Zéro Travail', 'Moins de frais'], correctAnswer: 0 }
    ]
  },
  {
    id: 'ET17',
    category: 'Opérations',
    title: 'Travaux en Espaces Confinés (Confinement/Balisage)',
    introduction: 'Les travaux en milieu confiné (fosses, réservoirs, galeries mortes) enferment des atmosphères dangereuses et des risques d\'asphyxie élevés.',
    fullSensitisation: {
      risks: [
        'Asphyxie par manque d\'oxygène dans les réservoirs d\'exhaure ou galeries fermées.',
        'Intoxication mortelle par accumulation rapide de gaz CO, NO2 ou méthane.',
        'Difficulté critique d\'auto-évacuation ou de sauvetage en cas de malaise.',
        'Explosion ou inflammation catastrophique d\'atmosphères à risque inflammable.'
      ],
      prevention: [
        'Mesure continue de l\'atmosphère avec un détecteur de gaz étalonné avant l\'accès.',
        'Balisage physique rigoureux et matérialisé pour condamner les zones à risques.',
        'Ventilation mécanique continue et forcée de la zone de travail.',
        'Surveillance absolue et permanente par un veilleur dédié posté à l\'extérieur.'
      ],
      kpis: [
        { label: 'Détection gaz avant accès', value: '100% obligatoire' },
        { label: 'Veilleur extérieur actif', value: '1 par zone confinée' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - TRAVAUX EN ESPACES CONFINÉS\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez هيدرومين, les milieux confinés sont soumis à une discipline absolue. Nous refusons de tolérer le moindre doute concernant l\'atmosphère où travaillent nos mineurs.\n\n2. Les Risques (L-KHATAR) : L\'asphyxie survient sans avertissement dans les réservoirs ou les galeries non ventilées. Les gaz mortels invisibles s\'accumulent sans bruit et asphyxient instantanément un homme.\n\n3. Préventi      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - PREMIERS SECOURS & GESTION DES BLESSURES\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez هيدرومين, la vie humaine est notre bien suprême. Apprendre à poser des pansements en galerie, immobiliser un membre ou faire un brancardage est un devoir de solidarité humaine. À OUMEJRANE, nous sommes tous des secouristes prêts à sauver un frère.\n\n2. Les Risques (L-KHATAR) : Déplacer un blessé suspecté de fracture de la colonne sans stabilisation peut provoquer une paralysie définitive. La poussière et l\'humidité de la galerie infectent instantanément les plaies béantes. Un appel de détresse confus égare les sauveteurs et retarde le traitement.\n\n3. Prévention (L-WI7TAYA) : Posez des pansements stériles hermétiques pour stopper l\'infection. Immobilisez toujours l\'axe tête-cou-tronc avant tout déplacement. Utilisez des brancards souples adaptés aux espaces complexes.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : En cas d\'accident, lancez le protocole d\'appel secours : indiquez votre identité, la localisation précise à OUMEJRANE, le nombre exact de blessés et les types de blessure. Ne déplacez pas un blessé de la colonne sauf danger immédiat, comme un risque d\'incendie ou de de تساقط الأحجار.',
      speechDarija: 'وقت السلامة هيدرومين - الإسعافات الأولية وتدبير الإصابات بالمنجم\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): فـ هيدرومين، عتق الروح وصحة لخدّام هي أغلى حاجة عندنا. تعلُّم فـ لغار كيفاش تديّر أول فاصمة، وتثبّت عضو مهرس ولا تهز خوك فـ لبرانكار هادي مسؤولية إنسانية وتضامن حقيقي بين الرجال. فـ أومجران، كلنا كاشفين نكونو مسعفين واجدين باش نعتقو خونا.\n\n2. المخاطر (L-KHATAR): تهزاز مصاب مشكوك فالسلسول ديال ضهرو بلا ما تثبتو يقدر يدير ليه شلل كلي طول حياتو. لغبرة والرضومة والنداوة د لغاليري كتأدي لتعفن ديريكت ديال الجروح المفتوحة. لبلِّيغ لمروبل ولا لمشوش كيتلف لومبيلونس والمسعفين فـ أومجران وكيتعطل الدوا على المصاب.\n\n3. الوقاية (L-WI7TAYA): دير ديما فاصمة معقمة ومسدودة مزيان من لغبرة على أي جرح فـ لقاع. تبث ديما الراس والعنق والضهر (l\'axe tête-cou-tronc) كاملين كقطعة وحدة قبل ما تحرك المصاب. استعمل لبرانكار سبيسيال الخفيف (Sked) لي كيصلاح للبلايص المضيقة فـ أومجران. دير ديما لبروتوكول الصحيح والواضح د لبلِّيغ د السكور فـ لقاع.\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): إلا وقع كيس فـ لقاع، طلق نيشان بروتوكول طلب السكور: هدر بوضوح وقول سميتك، البلاصة نيشان فـ أومجران، عدد الناس المصابين ونوع الضربة. ما تمسش وما تزحزحش أي واحد مضروب فـ السلسول د ضهرو، إلا إذا كان خطر الموت بحال تساقط الأحجار ولا الردم المباشر.'
    },�تك، البلاصة نيشان فـ أومجران، عدد الناس المصابين ونوع الضربة. ما تمسش وما تزحزحش أي واحد مضروب فـ السلسول د ضهرو، إلا إذا كان خطر الموت بحال تساقط الأحجار ولا الردم المباشر.'�كور فـ لقاع.\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): إلا وقع كيس فـ لقاع، طلق نيشان بروتوكول طلب السكور: هدر بوضوح وقول سميتك، البلاصة نيشان فـ أومجران، عدد الناس المصابين ونوع الضربة. ما تمسش وما تزحزحش أي واحد مضروب فـ السلسول د ضهرو، إلا إذا كان خطر الموت بحال تساقط الأحجار ولا الردم المباشر.'sphyxie par manque d\'oxygène', description: 'Inhalation de CO/NO2 ou déficit d\'O2 entraînant une syncope immédiate.' },
      { title: 'Explosion d\'un gaz inflammable', description: 'Accumulation explosive déclenchée par un outillage inadapté.' },
      { title: 'Intoxication du sauveteur', description: 'Pénétration risquée sans protection respiratoire pour extraire un collègue.' }
    ],
    goldenRules: [
      'Mesure obligatoire de la conformité de l\'air avant tout accès.',
      'Veilleur dédié positionné à l\'extérieur tout le long des activités.',
      'Isolation physique absolue et condamnation des accès non autorisés.'
    ],
    didYouKnow: 'La majeure partie des décès en espace confiné concerne les sauveteurs improvisés qui pénètrent précipitamment pour aider un compagnon sans équipement de protection adéquat.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Quelle est la première action obligatoire avant de pénétrer dans un espace confiné ?', options: ['Mesurer l\'atmosphère avec un détecteur multigaz', 'Entrer rapidement pour inspecter', 'Allumer une lampe torche'], correctAnswer: 0 },
      { question: 'Quel rôle est indispensable à l\'extérieur lors de travaux en espace confiné ?', options: ['Un surveillant dédié en contact permanent', 'Aucun rôle particulier', 'Un électricien'], correctAnswer: 0 },
      { question: 'En cas d\'alarme gaz du détecteur, que devez-vous faire ?', options: ['Évacuer immédiatement la zone', 'Continuer le travail plus rapidement', 'Éteindre l\'alarme'], correctAnswer: 0 }
    ]
  },
  {
    id: 'ET18',
    category: 'Hygiène & Santé',
    title: 'Fatigue, Vigilance & Sommeil du Mineur Posté',
    introduction: 'La fatigue au fond de mine est un facteur de risque majeur. La baisse de vigilance en fin de poste, les micro-sommeils et la gestion défaillante du sommeil du mineur posté menacent directement la sécurité collective.',
    fullSensitisation: {
      risks: [
        'Micro-sommeils mortels lors de la conduite de LHD ou véhicules de transport.',
        'Baisse critique de vigilance durant les 2 dernières heures de poste (60% des accidents de fatigue).',
        'Perte de réflexes face aux risques géotechniques (chasse ou تساقط الأحجار).',
        'Altération des capacités de décision et perception de l\'environnement.'
      ],
      prevention: [
        'Respect impératif du cycle de sommeil hors poste et hygiène de vie du mineur posté.',
        'Auto-évaluation régulière de l\'état de fatigue (ne jamais cacher un coup de barre).',
        'Hydratation systématique et pauses réglementées durant le dernier tiers du poste.',
        'Vigilance partagée : observer activement ses équipiers et réagir aux premiers signes de somnolence (bâillements, gestes lents).'
      ],
      kpis: [
        { label: 'Mineurs formés sommeil', value: '100% obligatoire' },
        { label: 'Accidents fatigue fin poste', value: '0 cible' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - FATIGUE ET VIGILANCE AU FOND\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez هيدرومين, préserver notre intégrité physique exige d\'être à 100% de nos capacités. Gérer sa fatigue n\'est pas une faiblesse, c\'est une responsabilité partagée pour que tout le monde rentre sain et sauf.\n\n2. Les Risques (L-KHATAR) : La fatigue accumulée au fond altère notre temps de réaction. C\'est durant le dernier tiers du poste, particulièrement les 2 dernières heures de poste, que surviennent statistiquement plus de 60% des accidents de fatigue. Un micro-sommeil au volant d\'un LHD ou lors de la purge est fatal.\n\n3. Prévention (L-WI7TAYA) : Respectez scrupuleusement vos temps de récupération et de sommeil hors poste. Ne négligez jamais un coup de fatigue, buvez de l\'eau régulièrement et pratiquez la vigilance partagée dans votre équipe.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si vous ressentez une somnolence incontrôlable ou observez un collègue qui s\'endort, signalez-le immédiatement. Stoppez l\'opération en cours, placez-vous en zone sécurisée hors d\'atteinte des machines en mouvement ou d\'un risque de تساقط الأحجار, et prévenez le superviseur pour un remplacement rapide.',
      speechDarija: 'وقت السلامة هيدرومين - العياء وقلة النوم فـ المنجم\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): فـ هيدرومين، الحفاظ على صحتنا وسلامتنا كيتطلب نكونو فـ كامل التركيز ديالنا. تدبير العياء ماشي ضعف، بل مسؤولية مشتركة باش نرجعو لوليداتنا سالمين.\n\n2. المخاطر (L-KHATAR): العياء فـ القاع كينقص من التركيز بجهد. الثلث الأخير د البوسط، وبضبط هادوك الجوج سوايع التالين، هوما فين كيوقعوا كتر من 60% د كسايد العياء. تغميضة د العين وحدة مورا الفولون د LHD ولا وقت تصفية السقف كتسالي بالموت.\n\n3. Prévention (L-WI7TAYA): حترم وقت النعاس والراحة ديالك وخود ليلة كاملة د النوم قبل البوسط. ما تحقرش العياء، شرب الما بانتظام وراقب صحابك فالفريق (vigilance partagée).\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): إلا حسيتي براسك غلب عليك النعاس وبدا كيديك الصهيد، ولا شفتي صاحبك كيسهى فـ الخدمة، حبس الخدمة ديك الساع، تباعد على الماكينات وبلايص تساقط الأحجار، وعلم الشاف دو بوست فالبلاصة باش يدير التناوب والتعويض.'
    },
    summary: 'La fatigue au fond altère gravement l\'attention. Soyez particulièrement vigilant durant les deux dernières heures de poste, gérez votre sommeil posté et pratiquez la vigilance partagée.',
    technology: [
      'Systèmes d\'éclairage personnel haute visibilité confort.',
      'Boissons énergisantes et points d\'eau réglementés au fond.',
      'Dispositifs anti-somnolence d\'aide à la conduite minière.'
    ],
    laws: [
      'Code pénal et Code du travail sur la durée du travail minier.',
      'Directives HSE HydroMines sur la limitation de la fatigue et la vigilance collective.'
    ],
    criticalRisks: [
      { title: 'Micro-sommeil au volant', description: 'Assoupissement fatal aux commandes d\'un engin lourd en mouvement.' },
      { title: 'Accidents du dernier tiers', description: 'Survenue clinique de 60% des incidents lors des 2 dernières heures de poste.' },
      { title: 'Défaut de réaction géotechnique', description: 'Incapacité d\'éviter une chute de bloc ou d\'identifier un tassement par lenteur réflexe.' }
    ],
    goldenRules: [
      'Auto-évaluation systématique du niveau de fatigue avant la prise de poste.',
      'Contrôle mutuel et vigilance partagée face aux signes cliniques de somnolence.',
      'Arrêt de sécurité obligatoire lors des coups de barre dans le dernier tiers du poste.'
    ],
    didYouKnow: 'Plus de 60% des accidents imputables à la fatigue au fond surviennent durant la fin du poste (les deux dernières heures), où le relâchement et la baisse d\'attention sont les plus critiques.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'À quel moment du poste surviennent statistiquement plus de 60% des accidents liés à la fatigue ?', options: ['Durant la première heure de poste', 'Pendant le repas', 'Durant le dernier tiers du poste (les deux dernières heures)'], correctAnswer: 2 },
      { question: 'Quel est le danger principal d\'un micro-sommeil au fond ?', options: ['Perdre du temps', 'Un accident mortel aux commandes d\'un engin ou pendant la purge', 'Rien de particulier'], correctAnswer: 1 },
      { question: 'Que devez-vous faire en cas de fatigue intense durant le travail ?', options: ['Forcer pour finir au plus vite', 'S\'arrêter en zone sécurisée et alerter son superviseur', 'Se cacher dans une galerie non ventilée pour dormir'], correctAnswer: 1 },
      { question: 'La vigilance partagée consiste à...', options: ['Surveiller les erreurs de son collègue', 'Observer ses coéquipiers pour identifier des signes de fatigue et réagir', 'Ignorer les signes de somnolence chez les autres'], correctAnswer: 1 },
      { question: 'Comment gérer correctement le rythme posté ?', options: ['Dormir uniquement 3 heures', 'Avoir une hygiène de vie saine et respecter ses cycles de sommeil', 'Prendre des excitants non autorisés'], correctAnswer: 1 }
    ],
    sites: ['OUMEJRANE', 'SMI', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
    duree: 10
  },
  {
    id: 'ET19',
    category: 'Urgences',
    title: 'Premiers Secours & Gestion des Blessures',
    introduction: 'La réactivité immédiate lors d’un accident au fond est capitale. La maîtrise de la pose de pansements en galerie, de l’immobilisation des fractures, du brancardage et du protocole d’appel de secours sauve des vies.',
    fullSensitisation: {
      risks: [
        'Aggravation tragique de traumatismes de la colonne vertébrale par un brancardage inadéquat.',
        'Infection foudroyante des plaies par infiltration des poussières et de l’humidité de la galerie.',
        'Retards d’intervention critiques en cas de protocole d’appel secours fond défaillant.',
        'Hémorragie massive non contrôlée faute de pose de pansements compressifs immédiats.'
      ],
      prevention: [
        'Application immédiate de pansements stériles étanches aux poussières sur toute plaie au fond.',
        'Immobilisation complète et systématique de l’axe tête-cou-tronc avant tout déplacement.',
        'Utilisation exclusive de brancards adaptés aux galeries confinées d’OUMEJRANE.',
        'Déclenchement instantané et conforme du protocole d’appel secours fond.'
      ],
      kpis: [
        { label: 'Mineurs SST formés', value: '100% par équipe' },
        { label: 'Temps d\'alerte', value: '< 2 min' },
        { label: 'SST actifs', value: 'Conformes' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - PREMIERS SECOURS & GESTION DES BLESSURES\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez هيدرومين, la vie humaine est notre bien suprême. Apprendre à poser des pansements en galerie, immobiliser un membre ou faire un brancardage est un devoir de solidarité humaine. À OUMEJRANE, nous sommes tous des secouristes prêts à sauver un frère.\n\n2. Les Risques (L-KHATAR) : Déplacer un blessé suspecté de fracture de la colonne sans stabilisation peut provoquer une paralysie définitive. La poussière et l\'humidité de la galerie infectent instantanément les plaies béantes. Un appel de détresse confus égare les sauveteurs et retarde le traitement.\n\n3. Prévention (L-WI7TAYA) : Posez des pansements stériles hermétiques pour stopper l\'infection. Immobilisez toujours l\'axe tête-cou-tronc avant tout déplacement. Utilisez des brancards souples adaptés aux espaces complexes.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : En cas d\'accident, lancez le protocole d\'appel secours : indiquez votre identité, la localisation précise à OUMEJRANE, le nombre exact de blessés et les types de blessure. Ne déplacez pas un blessé de la colonne sauf danger immédiat, comme un risque d\'incendie ou de تساقط الأحجار.',
      speechDarija: 'وقت السلامة هيدرومين - الإسافات الأولية وتدبير الإصابات بالمنجم\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): فـ هيدرومين، عتق الروح وصحة ال�      speechDarija: 'وقت السلامة هيدرومين - خطر الأرسنيك والوقاية في منجم الكوبالت\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): فـ هيدرومين، صحة الخدام وسلامتو فـ بوأزر هي اللي كنسعاو ليها. الأرسنيك سام ومخفي، والصرامة فـ استعمال الماء وقوانين النظافة والماسك P3 هي السلاح الوحيد باش نحميو ريواتنا وصحة ولادنا.\n\n2. المخاطر (L-KHATAR): الأرسنيك مادة مسرطنة ومصنفة فـ الدرجة 1 من منظمة (CIRC). تنفس الغبرة ديالو كيدير تسمم الأرسنيك الحاد وسرطان الرئة والجلدة والمثانة والأعضاء. التقيب بلا ماء (Foration à sec) كينشر غبرة سامة فـ الجو المضيّق وكيقتل الخدام ببطء.\n\n3. الوقاية (L-WI7TAYA): التقيب ديما وبالسيف يكون بالماء (Foration obligatoirement sous eau) وممنوع الخدمة فـ الناشف بصفة نهائية. لبس ديما المصفاة د التنفس الفئة الغليظة P3/FFP3 وتكون مزيرة على وجهك مزيان فـ السيكتور. الدوش كلي منين تطلع فـ الفيستيير واجب ومفروض قبل ما تلبس حوايجك د الزنقة باش ما تديش سموم الكوبالت والأرسنيك لعائلتك فـ الدار.\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): إلا تقطع الماء فـ الماكينة وبدا التقيب ناشف فـ بوأزر، حبس الخدمة ديك الساع، خرج لبلاصة مهوية، اغسل وجهك وبدل الفيلتر P3 د لْماسك عاجلاً وعلم "Expert HSE Senior" وشاف دو بوست باش يطلقو الماء د لفرون وما تخدمش بصفة نهائية فـ الناشف.'وهدر بوضوح: سميتك، البلاصة نيشان، عدد الناس المتضررين ونوع الإصابة. ما تمسش وما تزحزحش أي مصاب شكيتي فالسلسول ديالو إلا إذا كان خطر الموت بحال تساقط الأحجار ولا الردم.'
    },
    summary: 'Les premières minutes sont décisives au fond. Maîtrisez le protocole d\'appel secours d\'Oumejrane, l\'immobilisation absolue de la colonne et le brancardage adapté.',
    technology: [
      'Brancards d\'évacuation souples SKED pour galeries étroites.',
      'Trousses de pansements et compresses étanchéifiées de galerie.',
      'Ligne de communication d\'urgence directe fond/surface.'
    ],
    laws: [
      'Code du travail marocain (Article 281 sur le secourisme).',
      'Règlementation OIT 176 sur la sécurité dans les mines.'
    ],
    criticalRisks: [
      { title: 'Lésion médullaire', description: 'Paralysie irréversible provoquée par un brancardage sans immobilisation.' },
      { title: 'Infection de plaie au fond', description: 'Surinfection foudroyante causée par les poussières de galerie.' },
      { title: 'Égaration des secours', description: 'Retard de prise en charge dû à une imprécision du protocole d\'appel.' }
    ],
    goldenRules: [
      'Immobilisation absolue avant tout déplacement de victime suspecte de fracture.',
      'Application immédiate de pansements stériles étanches face à l\'humidité ambiante.',
      'Déclenchement instantané du protocole appel secours fond avec indications géologiques précises.'
    ],
    didYouKnow: 'Plus de la moitié des complications traumatiques au fond sont évitées par une simple immobilisation de l’axe de la colonne et l’usage de brancards souples type SKED de sauvetage dès les premières secondes.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'En cas de traumatisme grave au fond de la mine, quel geste est obligatoire avant tout brancardage ?', options: ['L\'immobilisation stricte de l\'axe tête-cou-tronc', 'Le massage cardiaque immédiat', 'Faire marcher le blessé'], correctAnswer: 0 },
      { question: 'Quel type de matériel est conçu spécifiquement pour le brancardage en galerie étroite ?', options: ['Le brancard souple type SKED', 'Une planche de bois rigide simple', 'Un transpalette standard'], correctAnswer: 0 },
      { question: 'Quelle est la priorité immédiate pour soigner une plaie ouverte au fond et limiter l\'infection ?', options: ['Poser immédiatement un pansement stérile étanche en galerie', 'Laisser la plaie à l\'air libre', 'Laver la plaie avec l\'eau d\'exhaure polluée'], correctAnswer: 0 }
    ],
    sites: ['OUMEJRANE', 'SMI', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
    duree: 10
  },
  {
    id: 'ET20',
    category: 'Opérations',
    title: 'Extraction, Tonnage & Sécurité du Chargement',
    introduction: 'La recherche de productivité ne doit jamais primer sur la préservation des vies. Une discipline stricte garantit la stabilité du front après tir et la sécurité lors du chargement mécanique par LHD ST2D/ST2G.',
    fullSensitisation: {
      risks: [
        'Éboulement mortel du front ou de la couronne lors du chargement par godet d’un front instable.',
        'Collision mortelle d’un chargeur de type LHD ST2D/ST2G manœuvrant sans visibilité avec un piéton.',
        'Pression de tonnage incitant à sauter des étapes critiques de sécurité ou de purge.',
        'Perte de liaison de communication radio fond/surface vitale pour réguler l’extraction.'
      ],
      prevention: [
        'Contrôle géotechnique continu de l’état du front et purge soignée après chaque tir.',
        'Respect de la zone d’exclusion absolue autour des chargeuses LHD ST2D ou ST2G.',
        'Arbitrage managérial ferme donnant la priorité absolue à la sécurité sur le rendement.',
        'Maintien d’une communication bidirectionnelle permanente entre le fond et la surface.'
      ],
      kpis: [
        { label: 'Tiers de purge validés', value: '100% après tir' },
        { label: 'Zone d\'exclusion LHD', value: 'Zéro déviation' },
        { label: 'Liaison radio poste', value: 'Testée conforme' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - EXTRACTION, TONNAGE & SÉCURITÉ DU CHARGEMENT\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez هيدرومين, le tonnage ne justifie jamais de prendre le moindre risque géotechnique. Le respect strict de l\'équilibre rendement vs sécurité à KOUDIA est la condition absolue pour que chaque mineur rentre sain et sauf.\n\n2. Les Risques (L-KHATAR) : Charger la roche sous un front non purgé expose à un effondrement immédiat et destructeur. Les chargeuses LHD ST2D et ST2G de plusieurs tonnes manœuvrent avec une visibilité limitée au fond, créant un risque de collision fatal pour les piétons.\n\n3. Prévention (L-WI7TAYA) : Exécutez une purge méticuleuse avant toute opération de chargement. Respectez scrupuleusement la distance de sécurité et la zone d\'exclusion autour des chargeuses LHD. Vérifiez la liaison radio avec la surface.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si le front d\'abattage à KOUDIA présente des signes d\'instabilité, des bruits suspects ou des chutes de pierres, stoppez immédiatement l\'extraction. Reculez la chargeuse LHD ST2D/ST2G en secteur sécurisé, balisez l\'accès et alertez d\'urgence l\'Expert HSE Senior.',
      speechDarija: 'وقت السلامة هيدرومين - الاستخراج، الطوناج وسلامة الشحن\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): فـ هيدرومين، وخاصة فـ كوديا، السلامة هي الأولى وفوق كل طوناج ولا إنتاج. الخدام الصحيح اللي كيرجع لدارو سالم هو الربح الحقيقي، والإنتاج بلا سلامة هي خطر كبيير.\n\n2. المخاطر (L-KHATAR): الشحن فـ لفرون بلا تصفية كيدير تساقط الأحجار والردم المميت. المانوفْر د الشارجوز (LHD ST2D/ST2G) ماكينة تقيلة وتتحرك فالضلام والضيق، وهادشي كيعني خطر الدهس والسحق لأي واحد كاين فالمنطقة.\n\n3. Prévention (L-WI7TAYA): صفي السقف الكورون والحيط مزيان د لفرون قبل ما تبدا الشحن بسارية التصفية القانونية. حترم المسافة والمنطقة الممنوعة دور الشارجوز وممنوع لراجلين يقربوا لـمنطقة عمل الشارجوز ST2D/ST2G. تأكد باللي الراديو والاتصال مابين السطح والقاع خدّام.\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): إلا بنليك تساقط الأحجار أو تشققات فـ السقف د لفرون فـ كوديا، حبس الشحن فوراً، رجع الماكينة LHD ST2D/ST2G للور، دير باريير وسد الغاليري، وعلم "Expert HSE Senior" وشاف دو بوست فريالتايم.'
    },
    summary: 'Le tonnage ne doit jamais faire oublier les risques géotechniques. Purgez le front après tir, respectez la zone d\'exclusion des chargeuses ST2D/ST2G et maintenez le lien radio.',
    technology: [
      'Chargeuses-navettes souterraines certifiées LHD ST2D & ST2G.',
      'Sondes sonar de détection de piétons intégrées aux engins.',
      'Réseaux de ponts radio Wi-Fi souterrains pour liaison surface.'
    ],
    laws: [
      'Règlement général de la sécurité dans les exploitations minières.',
      'Charte d\'exploitation et d\'arbitrage tonnage-sécurité Hydromines.'
    ],
    criticalRisks: [
      { title: 'Éboulement du front après tir', description: 'Chute massive de plaques géologiques sur le godet ou la cabine de l\'engin.' },
      { title: 'Écrasement par engin LHD', description: 'Collision mortelle provoquée par une chargeuse ST2D/ST2G reculant en aveugle.' },
      { title: 'Arbitrage production défaillant', description: 'Négligence coupable des temps de purge réglementaires pour finir un poste.' }
    ],
    goldenRules: [
      'Interdiction absolue de charger ou de circuler sous un front n’ayant pas été entièrement purgé.',
      'Zone d’exclusion physique impérative autour de la chargeuse ST2D/ST2G en mouvement.',
      'Lien radio obligatoire constant et validé entre l\'opérateur au fond de Koudia et le poste de surface.'
    ],
    didYouKnow: 'Le front d’abattage est la zone la plus mouvante de la mine. Le respect des protocoles de stabilité du front et l\'interdiction des forations à sec ont permis de diviser par dix les incidents géotechniques majeurs.',
    legalBaseIds: ['L2', 'L7'],
    quiz: [
      { question: 'Quel arbitrage doit toujours être appliqué par les superviseurs d\'Hydromines face au tonnage ?', options: ['La priorité absolue à la sécurité géotechnique sur le rendement d\'extraction', 'Augmenter le rendement même si le front n\'est pas tout à fait stable', 'Ignorer les règles de purge en fin de poste pour atteindre le quota'], correctAnswer: 0 },
      { question: 'Quelles chargeuses LHD souterraines sont recommandées et utilisées pour l\'extraction dans ces chantiers ?', options: ['Les chargeuses certifiées LHD ST2D et ST2G', 'Des dumpers de TP ordinaires de surface', 'Des chariots légers non FOPS'], correctAnswer: 0 },
      { question: 'Pourquoi la purge après tir est-elle considérée comme une action critique au front ?', options: ['Parce qu\'elle élimine les blocs suspendus instables risquant de s\'effondrer lors du chargement', 'Parce qu\'elle nettoie les pneus de la chargeuse', 'Parce qu\'elle augmente la teneur en métal du minerai'], correctAnswer: 0 },
      { question: 'Quelle est la règle absolue de communication imposée par Hydromines pour l\'extraction ?', options: ['Un lien de communication et d\'alerte radio permanent et testé entre le fond et la surface', 'Laisser la surface deviner l\'état du chantier', 'Utiliser uniquement les signaux de sifflets de secours'], correctAnswer: 0 },
      { question: 'Sur quel site minier la sécurité du tonnage et du front d\'abattage est-elle érigée en priorité absolue ici ?', options: ['Le site minier de KOUDIA', 'Le site de Bou-Azzer uniquement', 'Aucun site particulier'], correctAnswer: 0 }
    ],
    sites: ['KOUDIA', 'SMI', 'OUMEJRANE', 'OUANSIMI', 'BOU-AZZER'],
    duree: 10
  },
  {
    id: 'ET21',
    category: 'Hygiène & Santé',
    title: 'Risque Arsenic & Protection Cobalt',
    introduction: 'L’arsenic contenu dans les poussières de cobalt et d’arsenic de Bou-Azzer est un poison mortel redoutable classé cancérogène du groupe 1. La foration de Bou-Azzer doit OBLIGATOIREMENT être effectuée SOUS EAU (interdiction totale de forer à sec).',
    fullSensitisation: {
      risks: [
        'Dépôt et inhalation chronique de poussières toxiques d’arsenic (cancérogène de classe 1 CIRC).',
        'Développement direct de l’arsenicose entraînant de graves cancers pulmonaires, cutanés et vésicaux.',
        'Mise en suspension accidentelle de poussières mortelles volatiles en cabine lors de la foration à sec.',
        'Contamination indirecte de l’entourage familial par dépôt d\'arsenic sur les bleus de travail non lavés.'
      ],
      prevention: [
        'Foration impérativement et OBLIGATOIREMENT SOUS EAU (pas à sec), aucune déviation autorisée.',
        'Port obligatoire et continu du demi-masque de sécurité certifié haute protection P3 ou FFP3.',
        'Douche corporelle intégrale de décontamination à chaque remontée du fond au vestiaire.',
        'Lavage strict des mains et de la bouche avant de consommer des aliments ou de fumer.'
      ],
      kpis: [
        { label: 'Foration sous eau', value: '100% obligatoire' },
        { label: 'Masque P3 étanches', value: 'Ajustement contrôlé' },
        { label: 'Visite médicale plomb/arsenic', value: 'Semestrielle obligatoire' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - RISQUE ARSENIC & PROTECTION COBALT\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez هيدرومين, la santé à long terme de nos mineurs face aux risques chimiques invisibles est sacrée. À BOU-AZZER, l\'arsenic est un poison redoutable. Seule une discipline absolue d\'hygiène et de prévention préserve notre avenir et nos vies.\n\n2. Les Risques (L-KHATAR) : L\'arsenic de cobalt est classé comme cancérogène du groupe 1 par le CIRC. Respirer ces poudres induit l\'arsenicose chronique, des lésions de la peau et des cancers pulmonaires. Forer à sec est le geste le plus dangereux car il libère une poussière invisible mortelle omniprésente au fond.\n\n3. Prévention (L-WI7TAYA) : Réalisez la foration UNIQUEMENT SOUS EAU pour sceller la poussière d’arsenic dans les boues. Portez en permanence votre demi-masque avec filtre stérile P3 ou FFP3 bien hermétique. Ne mangez jamais au fond avec les mains souillées et passez tous obligatoirement par la douche de décontamination au vestiaire à chaque remontée.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si le système d\'arrosage tombe en panne (forant à sec) ou si votre masque P3 n\'est plus étanche à BOU-AZZER, arrêtez immédiatement la foration. Reculez dans un secteur bien aéré et ventilé, changez d’urgence votre filtre P3 et rapportez instantanément le dysfonctionnement d\'alimentation d\'eau à l\'Expert HSE Senior.',
      speechDarija: 'وقت السلامة هيدرومين - خطر الأرسنيك والوقاية في منجم الكوبالت\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): فـ هيدرومين، صحة الخدام وسلامتو فـ بوأزر هي اللي كنسعاو ليها. الأرسنيك سام ومخفي، والصرامة فـ استعمال الماء وقوانين النظافة والماسك P3 هي السلاح الوحيد باش نحميو ريواتنا وصحة ولادنا.\n\n2. المخاطر (L-KHATAR): الأرسنيك مادة مسرطنة ومصنفة فـ الدرجة 1 من منظمة (CIRC). تنفس الغبرة ديالو كيدير تسمم الأرسنيك الحاد وسرطان الرئة والجلدة والمثانة والأعضاء. التقيب بلا ماء (Foration à sec) كينشر غبرة سامة فـ الجو المضيّق وكيقتل الخدام ببطء.\n\n3. Prévention (L-WI7TAYA): التقيب ديما وبالسيف يكون بالماء (Foration obligatoirement sous eau) وممنوع الخدمة فـ الناشف بصفة نهائية. لبس ديما المصفاة د التنفس الفئة الغليظة P3/FFP3 وتكون مزيرة على وجهك مزيان فـ السيكتور. الدوش كلي منين تطلع فـ الفيستيير واجب ومفروض قبل ما تلبس حوايجك د الزنقة باش ما تديش سموم الكوبالت والأرسنيك لعائلتك فـ الدار.\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): إلا تقطع الماء فـ الماكينة وبدا التقيب ناشف فـ بوأزر، حبس الخدمة ديك الساع، خرج لبلاصة مهوية، اغسل وجهك وبدل الفيلتر P3 د لْماسك عاجلاً وعلم "Expert HSE Senior" وشاف دو بوست باش يطلقو الماء د لفرون وما تخدمش بصفة نهائية فـ الناشف.'
    },
    summary: 'L\'arsenic et le cobalt de BOU-AZZER sont des dangers toxiques de classe 1 (CIRC). La foration sous eau obligatoire, le port du masque FFP3/P3 et la douche d\'hygiène sont vos protections vitales.',
    technology: [
      'Foreuses équipées d\'arrosage pressurisé permanent.',
      'Demi-masques de protection à étanchéité accrue type P3 / FFP3.',
      'Cabines de douches de décontamination à sas étanches.'
    ],
    laws: [
      'Directives de sécurité et de santé au travail de MANAGEM - BOU-AZZER.',
      'Code marocain de médecine du travail et des maladies professionnelles.'
    ],
    criticalRisks: [
      { title: 'Foration à sec accidentelle', description: 'Inhalation foudroyante de poussières pures d\'arsenic Cancérogène 1.' },
      { title: 'Arsenicose et cancers d\'origine pro', description: 'Atteintes pulmonaires et cutanées mortelles.' },
      { title: 'Transport de poussières toxiques', description: 'Contamination de la sphère familiale par transport d\'arsenic sur soi.' }
    ],
    goldenRules: [
      'Foration UNIQUEMENT et obligatoirement sous eau : interdiction rigoureuse de forer à sec.',
      'Port continu du masque de protection respiratoire P3/FFP3 à étanchéité testée.',
      'Douche corporelle intégrale obligatoire au vestiaire avant de quitter le chantier de Bou-Azzer.'
    ],
    didYouKnow: 'L\'arsenic de Bou-Azzer est un cancérigène du groupe 1 (CIRC). Effectuer la foration sous eau permet d\'abattre plus de 98% des particules de cobalt dans les boues, évitant ainsi l\'apparition de l\'arsenicose.',
    legalBaseIds: ['L3', 'L5'],
    quiz: [
      { question: 'Dans quelle classe de danger le CIRC classe-t-il l\'arsenic présent à Bou-Azzer ?', options: ['Cancérogène d\'origine professionnelle du Groupe 1 (CIRC)', 'Matière explosive légère', 'Substance non nocive pour la santé de l\'homme'], correctAnswer: 0 },
      { question: 'Quelle est la directive d\'Hydromines concernant la foration à Bou-Azzer ?', options: ['La foration obligatoirement sous eau pour capter l\'arsenic, interdiction complète de forer à sec', 'La foration à sec pour gagner du temps', 'La foration manuelle sans masque ni eau'], correctAnswer: 0 },
      { question: 'Quel type de protection respiratoire est obligatoire face aux poussières de cobalt et d\'arsenic ?', options: ['Un demi-masque respiratoire haute protection à filtre P3 ou FFP3', 'Un simple masque chirurgical en tissu', 'Pas de masque nécessaire si la galerie est ventilée'], correctAnswer: 0 }
    ],
    sites: ['BOU-AZZER', 'OUANSIMI'],
    duree: 15
  },
  {
    id: 'ET22',
    category: 'Géotechnique',
    title: 'Boulonnage & Ancrage (Split Set / Boulons Résine)',
    introduction: 'La maîtrise du soutènement par boulonnage (Split Set de 1.7m et boulons à résine bicomposante) est essentielle face aux risques d\'effondrements de couronne foudroyants.',
    fullSensitisation: {
      risks: [
        'Éboulement catastrophique ou chute de blocs lors du forage sous une couronne non soutenue.',
        'Mauvais ancrage du boulon dû à un trou mal foré ou à un mélange défectueux de résine.',
        'Projection de débris ou chute sous l\'axe de foration lors du boulonnage.',
        'Exposition à des niveaux sonores extrêmes provoquée par la boulonneuse pneumatique.'
      ],
      prevention: [
        'Ne jamais travailler ni forer sous une zone non purgée ou sans évaluation géotechnique préalable.',
        'Positionner impérativement le corps légèrement décalé par rapport à l\'axe du trou (jamais directement dessous).',
        'Effectuer systématiquement le test d\'ancrage au marteau (son creux = boulon inefficace ou instable).',
        'Respecter strictement les temps de prise de la résine bicomposante.'
      ],
      kpis: [
        { label: 'Boulons testés au marteau', value: '100% après pose' },
        { label: 'Boulonnage sous couronne évaluée', value: '100% conforme' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - BOULONNAGE ET ANCRAGE\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez هيدرومين, le soutènement est un rempart de vie absolu. Aucun mineur ne doit forer ni charger sous une couronne non sécurisée. Notre discipline sur le boulonnage garantit la sérénité au fond.\n\n2. Les Risques (L-KHATAR) : Les chutes de blocs en couronne lors du forage sont mortelles. Se tenir directement sous le trou pendant la foration ou le boulonnage expose au pire danger de chute de pierre directe. Un boulon mal ancré donne une fausse sensation de sécurité, risquant un éboulement général.\n\n3. Prévention (L-WI7TAYA) : Utilisez des boulons Split Set de 1.7m conformes ou des boulons à résine bicomposante. Ne vous positionnez jamais directement sous le trou de boulonnage en toit, tenez-vous toujours légèrement décalé. Attendez le durcissement complet de la résine.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si le test au marteau donne un "son creux", signifiant un boulon mal ancré, ou si vous remarquez un glissement de plaque, stoppez tout. Évacuez sous zone déjà soutenue, balisez l\'accès et informez immédiatement votre superviseur avant de renforcer le maillage.',
      speechDarija: 'وقت السلامة هيدرومين - السند بالبولوناج والأنكراج\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): فـ هيدرومين، السند ديال السقف والحيط هو السلاح الأول ديالنا ضد الموت. تا خدام ما يدخل يخدم ولا يتقب تحت سقف ما مسنودش مزيان. سلامة خوتنا هي اللولة.\n\n2. المخاطر (L-KHATAR): تساقط الأحجار والردم وقت التقيب كيكون فوري ومميت. الوقوف نيشان تحت التقب د البولوناج فـ السقف كيعرضك لخطر الموت المباشر فـ حالة طاح شي بلوك. بولون مركّب غلاط كيعطي إحساس كاذب بالأمان وكيسبب فـ ردم كلي للغاليري.\n\n3. Prévention (L-WI7TAYA): استعمل بولونات Split Set د 1.7m ولا بولونات Résine bicomposante. فـ وقت البولوناج فـ السقف، وقف ديما فـ الجنب شوية ومائل (jamais sous le trou)، وماتوقفش نيشان تحت التقب. دير ديما التست د النقير بالمطرقة (test d\'ancrage au marteau)، باللي الصوت القاسح هو الأمان، والصوت الخاوي الخفيف كيعني بولون عيان.\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): إلا عطاك التست د المطرقة "صوت خاوي" أو بانليك شي بولون تزحزح ولا السقف خدا شق، حبس الخدمة ديك الساع. تراجع اللور تحت السند اللي صحيح ومأمن، دير باريير تمنع المرور وعلم الشاف دو بوست فالبلاصة باش يتعاود الرش والبولوناج.'
    },
    summary: 'Le boulonnage par Split Set de 1.7m ou résine bicomposante est le garant de la stabilité des galeries d\'Hydromines. Ne travaillez jamais sans soutènement vigoureux et testez systématiquement l\'ancrage.',
    technology: [
      'Boulons à friction Split Set de 1.75m de qualité éprouvée.',
      'Cartouches de résine bicomposante à durcissement ultra-rapide.',
      'Marteaux de test géotechnique étalonnés pour l\'ancrage.'
    ],
    laws: [
      'Manuel des règles de l\'art géotechnique marocain.',
      'Directives de soutènement et de foration réglementaire Hydromines.'
    ],
    criticalRisks: [
      { title: 'Forage sous toit non soutenu', description: 'Exposition mortelle à un effondrement direct du front ou de la couronne.' },
      { title: 'Mauvais malaxage de la résine', description: 'Glissement du boulon sous charge par absence d\'adhésion mécanique.' },
      { title: 'Défaut de positionnement du mineur', description: 'Blessure dramatique par éjection de résine ou chute directe de débris sous le trou.' }
    ],
    goldenRules: [
      'Strict respect de la distance réglementaire d\'avancement sans soutènement.',
      'Vérification systématique de l\'ancrage par test d\'impact acoustique (marteau).',
      'Positionnement de sécurité obligatoire décalé hors de l\'axe du forage.'
    ],
    didYouKnow: 'Le boulonnage par Split Set s\'impose par friction sur toute la longueur du trou, tandis que les boulons à résine lient l\'acier à la roche par réaction chimique. Un simple test acoustique (marteau) permet de valider leur pleine efficacité.',
    legalBaseIds: ['L2', 'L7'],
    quiz: [
      { question: 'Où le mineur doit-il se positionner par rapport à l\'axe du trou lors du boulonnage en toit ?', options: ['Toujours légèrement décalé par rapport à l\'axe (jamais directement dessous)', 'Directement sous le trou de forage', 'Peu importe la position'], correctAnswer: 0 },
      { question: 'Comment valide-t-on de manière obligatoire la bonne tenue d\'un boulon posé ?', options: ['En le regardant à distance', 'En effectuant systématiquement le test d\'ancrage au marteau (un son creux indique un ancrage défectueux)', 'En tirant dessus avec les mains'], correctAnswer: 1 },
      { question: 'Quelle est la longueur réglementaire couramment utilisée pour les boulons Split Set à SMI et Oumejrane ?', options: ['0.5 mètre', '1.7 mètre', '5 mètres'], correctAnswer: 1 },
      { question: 'Que signifie un "son creux" lors du test d\'ancrage au marteau ?', options: ['Un boulon parfaitement ancré et solide', 'Un boulon mal ancré, inefficace et représentant un danger', 'Absence de roche à cet endroit'], correctAnswer: 1 },
      { question: 'Est-il toléré de forer ou de travailler sous un toit non soutenu avant de boulonner ?', options: ['Oui, si le travail prend moins de 5 minutes', 'Jamais de la vie, c\'est la règle d\'or absolue', 'Uniquement s\'il n\'y a pas d\'eau'], correctAnswer: 1 }
    ],
    sites: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
    duree: 15
  },
  {
    id: 'ET23',
    category: 'Opérations',
    title: 'Air Comprimé & Flexibles Pneumatiques',
    introduction: 'L\'utilisation d\'air comprimé sous haute pression (6 bars) pour alimenter les foreuses pneumatiques est indissociable du fond, mais comporte des risques mortels de déconnexion brutale (effet fouet).',
    fullSensitisation: {
      risks: [
        'Effet fouet mortel d\'un flexible Ø32mm sous 6 bars de pression se déconnectant subitement.',
        'Desserrage ou rupture instantanée d\'un raccord Victaulic mal positionné.',
        'Pénétration d\'air comprimé ou poussières sous la peau (embolie gazeuse mortelle).',
        'Vannes d\'isolement mal fermées lors du remplacement d\'un flexible sous pression.'
      ],
      prevention: [
        'Purge réglementaire obligatoire de tout le circuit avant tout branchement ou déconnexion.',
        'Installation impérative et systématique de chaînettes ou élingues anti-fouet sur tous les raccords.',
        'Inspection visuelle méticuleuse du flexible avant chaque début de poste (usure, craquelures).',
        'Fermeture hermétique de toutes les vannes d\'isolement avant d\'opérer sur les lignes.'
      ],
      kpis: [
        { label: 'Élingues anti-fouet posées', value: '100% des raccords' },
        { label: 'Flexibles inspectés par poste', value: '100% de conformité' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - AIR COMPRIMÉ ET FLEXIBLES PNEUMATIQUES\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez هيدرومين, nous maîtrisons l\'air autant que la roche. Un flexible sous haute pression n\'est pas un simple câble, c\'est une ligne d\'énergie mortelle qui mérite un respect total et une inspection sans faille.\n\n2. Les Risques (L-KHATAR) : L\'effet fouet d\'un flexible Ø32mm sous 6 bars de pression peut briser un membre ou tuer instantanément en cas de rupture de raccord. Fermer une vanne d\'isolement à moitié ou oublier de purger avant de manipuler expose à des éjections brutales d\'air et de raccords Victaulic.\n\n3. Prévention (L-WI7TAYA) : Installez systématiquement des élingues anti-fouet sur tous les raccords. Purgez entièrement la ligne avant d\'ouvrir ou de fermer un raccord. Vérifiez l\'état des flexibles et fermez hermétiquement les vannes d\'isolement d\'air.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si un flexible se décroche ou commence à siffler à SMI, ne tentez jamais de le rattraper ou de le plier à la main alors qu\'il est sous pression. Éloignez-vous immédiatement de la zone d\'impact, rejoignez le compresseur ou la vanne principale de coupure pour couper l\'alimentation générale, puis sécurisez la zone.',
      speechDarija: 'وقت السلامة هيدرومين - البريسيون د الريح والفيليكسيبلات\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): فـ هيدرومين، الطاقة د الريح المضغوط هي باش كنخدمو، ولكن إلا ما حترمناهاش تقدر تقتلنا. هاد القوة كتطلب الصرامة فـ المراقبة ديال الفليكسيبلات قبل ومور كل بوسط.\n\n2. المخاطر (L-KHATAR): تقطيع ولا فتيق ديال فليكسيبل Ø32mm تحت ضغط 6 بار كيدير "ضربة السوط" (effet fouet) اللي كتقدر تهرس بنادم ولا تقتلو فالبلاصة. فتح تيجان من غير purge ولا vannes d\'isolement مسدودين غي بالنص كيأدي لقذف حديدي مفاجئ د راكورات Victaulic وكيدير كارثة.\n\n3. Prévention (L-WI7TAYA): دير ديما السلاسل د لمانع (élingues anti-fouet) فـ كاع التلاقيا والراكورات بلا إستثناء. بورجي (purger) الريح مزيان قبل ما تحل ولا تسد أي تلاقية. راقب ديما لـ flexibles واش طايبين ولا فيهم شق، وتأكد باللي لـ vannes d\'isolement مسدودين مزيان باللوطو (LOTO).\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): إلا تفلت شي فليكسيبل وبدا يضرب ليمين وليسار أو صونى سيفلو فـ SMI، ما تحاولش تقبطو ولا تحبسو بيدك وهو فـ البريسيون. تباعد منو فوراً، وهرب من سيكتور الضربة، وامشي للروبيني ولا لـ compresseur الرئيسي وسد الريح د الغاليري كامل عاد صلح لـ راكور.'
    },
    summary: 'L\'air comprimé sous pression de 6 bars porte un risque mortel de coup de fouet. Purgez obligatoirement les circuits avant manipulation, employez des élingues anti-fouet et contrôlez l\'isolement des lignes.',
    technology: [
      'Chaînes et élingues de sécurité en acier (fouette-garde).',
      'Raccords rapides sécurisés à verrouillage mécanique Victaulic.',
      'Vannes de purge à boisseau sphérique cadenassables.'
    ],
    laws: [
      'Consignes managériales pour l\'utilisation sans accident des équipements pneumatiques.',
      'Normes de protection des raccordements sous pression (OIT 176).'
    ],
    criticalRisks: [
      { title: 'Coups de fouet ou rupture raccord', description: 'Génération de trajectoires fustigeantes mortelles par détachement de flexible.' },
      { title: 'Défaut d\'étanchéité des vannes', description: 'Surpression résiduelle relâchée brutalement en pleine maintenance.' },
      { title: 'Embolie par contact direct d\'air', description: 'Infiltration mortelle d\'air comprimé à travers l\'épiderme par action directe.' }
    ],
    goldenRules: [
      'Purge d\'air obligatoire vérifiée au manomètre avant de débrancher.',
      'Montage systématique et verrouillé d\'élingues anti-fouet sur les canalisations d\'air.',
      'Vérification de l\'absence complète d\'usure ou de hernie sur les gaines souples.'
    ],
    didYouKnow: 'Un flexible de 32 mm sous 6 bars accumule une énergie cinétique équivalente à l\'impact direct d\'une masse métallique en pleine course. L\'élingue de sécurité est le seul écran permettant d\'inhiber ce réflexe fouetteur mortel.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Quel est l\'impact potentiel du flexible Ø32mm qui éclate sous 6 bars sans élingue de sécurité ?', options: ['Un léger coup de vent', 'Un effet fouet (coup de fouet) de vitesse mortelle qui peut briser un membre ou tuer instantanément', 'Aucun dommage'], correctAnswer: 1 },
      { question: 'Quelle intervention est strictement obligatoire avant de déconnecter un tuyau pneumatique ?', options: ['La purge complète du circuit d\'air comprimé', 'L\'arrosage à grande eau', 'Replier le flexible en deux'], correctAnswer: 0 },
      { question: 'Quel équipement permet de retenir un flexible sous pression en cas de rupture de raccord ?', options: ['Une élingue ou chaînette anti-fouet posée sur chaque jonction', 'Du ruban adhésif classique', 'Un simple serre-câble en plastique'], correctAnswer: 0 },
      { question: 'Que risque-t-on en opérant sur un flexible avec des vannes d\'isolement mal fermées ?', options: ['Une fuite de poussière légère', 'Une éjection brutale de l\'air et des raccords pouvant causer de graves blessures', 'Une diminution mineure du débit d\'air'], correctAnswer: 1 },
      { question: 'Peut-on tenter d\'arrêter à la main un flexible qui fouette sous pression ?', options: ['Oui, si on a des gants en cuir épais', 'Absolument pas, il faut d\'abord couper l\'alimentation à la vanne principale', 'Seulement en marchant dessus'], correctAnswer: 1 }
    ],
    sites: ['SMI', 'OUMEJRANE', 'OUANSIMI', 'BOU-AZZER'],
    duree: 10
  },
  {
    id: 'ET24',
    category: 'Hygiène & Santé',
    title: 'Protection Auditive & Surdité Professionnelle',
    introduction: 'Face à des pointes sonores dépassant 115dB (foreuse, LHD, tirs) au fond du mine, la surdité professionnelle est progressive, indolore mais totalement irréversible.',
    fullSensitisation: {
      risks: [
        'Atteinte irréversible de l\'appareil auditif dès 85dB d\'exposition répétée de 8h.',
        'Niveaux de bruit destructeurs frôlant 115dB lors de la foration ou du tir.',
        'Négligence fatale due à l\'absence de douleur immédiate (la surdité est sournoise).',
        'Perte progressive de socialisation et impossibilité d\'entendre ses enfants.'
      ],
      prevention: [
        'Port systématique et obligatoire des bouchons d\'oreille certifiés Earsoft au fond.',
        'Double protection auditive (bouchons + casque anti-bruit) lors de la foration.',
        'Éloignement maximal des chantiers en activité ou des compresseurs en service.',
        'Dépistage périodique régulier par audiogramme médical.'
      ],
      kpis: [
        { label: 'Bouchons de type Earsoft portés', value: '100% au fond' },
        { label: 'Double protetion foration', value: '100% de conformité' }
      ],
      speech: 'MOMENT DE SÉCURITÉ HYDROMINES - PROTECTION AUDITIVE ET SURDITÉ\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez هيدرومين, nous protégeons tous nos sens. Au fond, le bruit est un ennemi invisible mais destructeur. Préserver son ouïe est essentiel pour rester efficace et préserver sa vie personnelle et familiale.\n\n2. Les Risques (L-KHATAR) : Les niveaux sonores au fond dépassent régulièrement 110dB (115dB pour une foreuse pneumatique). Le seuil de danger irréversible est de seulement 85dB sur 8h. La surdité professionnelle s\'installe sans douleur clinique, mais elle est irréversible et détruit votre vie de famille.\n\n3. Prévention : Mettez vos bouchons d\'oreille Earsoft en entrant au fond. Portez impérativement le casque anti-bruit par-dessus lors de la foration et du tir. Respectez le repos auditif.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si vous ressentez un sifflement ou bourdonnement intense (acouphène) après un passe, ou si vous n\'entendez plus correctement les signaux faibles au fond, arrêtez-vous. Signalez-le à l\'Expert HSE Senior d\'Hydromines pour effectuer un examen audiométrique et réviser vos dispositifs protecteurs.',
      speechDarija: 'وقت السلامة هيدرومين - محاربة الصداع والسمع فـ المنجم\n\n1. روح السلامة (R-ROU7 D S-SEKURITÉ): فـ هيدرومين، ودنينا وصحتنا هما الساس د الحياة ديالنا. الصداع فـ القاع عدو مخفي وما كيرحمش السمع. الحفاظ على السمع ديالنا واجب باش نقدرو نخدمو ونسمعو وليداتنا وعائلاتنا فـ الدار.\n\n2. المخاطر (L-KHATAR): الصداع فـ القاع كيباسا 110dB (التقيب بالريح كيصنع 115dB). القانون كيحذر من الخطر ابتداء من 85dB. الصرع والصداع d\'oreilles ما كيديرش الحريق فـ اللول، ولكن منين كيمشي السمع كيمشي للأبد ومكيبقاش يرجع. وقيلة ما تسمع ولادك كيهدرو معاك فـ الدار يوما ما (La surdité est irréversible).\n\n3. Prévention (L-WI7TAYA): دير ديما لـ bouchons d\'oreille نوع Earsoft قبل ما تنزل لقاع المنجم. دير كاسك الصداع (casque anti-bruit) فوق البوشونات وقت التقيب بالبيرفوراتور والضرب. تباعد من الماكينات اللي مجهدة والكومبريسورات.\n\n4. حالة التعرض/الطوارئ (ILA KAN L-KHATAR): إلا حسيتي بوشيش ولا صفير مجهد فـ ودنك مورا البوسط، ولا تقال عليك السمع فـ القاع حتى مبقيتيش تسمع لاريال ولا راديو د السكور، علم شاف دو بوست فورا، وامشي مع Expert HSE Senior للعيادة باش دير تست د السمع (audiogramme) د عاجل قبل ما يتفاقم الخطر.'
    },
    summary: 'Le bruit au fond frôle 115dB. Protégez-vous obligatoirement avec des bouchons Earsoft et utilisez la double protection lors de la foration pneumatique face au risque de surdité irréversible.',
    technology: [
      'Bouchons d\'oreilles en mousse haute atténuation (ex: Earsoft).',
      'Casques antibruit passifs et actifs haute performance.',
      'Mesureurs de dosimétrie acoustique portatifs pour mineurs.'
    ],
    laws: [
      'Tableau des maladies professionnelles marocaines (Maladie n° 33 : Surdité).',
      'Décret relatif à la limitation des pollutions par bruit industriel.'
    ],
    criticalRisks: [
      { title: 'Dépassement du seuil critique', description: 'Atteinte organique des cellules de Corti par exposition prolongée à plus de 85dB.' },
      { title: 'Invisibilité et absence de douleur', description: 'Aggravation sournoise de l\'atteinte par absence de signaux douloureux directs.' },
      { title: 'Défaut de vigilance auditive fond', description: 'Incapacité d\'entendre les alarmes ou signaux de géologie mouvante (crépitements de la roche).' }
    ],
    goldenRules: [
      'Port obligatoire de bouchons d\'oreilles dès l\'accès au puits ou à la descenderie.',
      'Double protection auditive obligatoire lors de la conduite ou de la foration active.',
      'Contrôle audiométrique semestriel pour tous les mineurs exposés au fond.'
    ],
    didYouKnow: 'La surdité professionnelle détruit de manière définitive les cellules ciliées de l\'oreille interne. Une fois abîmées, ces cellules ne se régénèrent jamais, d\'où le caractère irréversible de cette pathologie.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Quel est le niveau sonore moyen atteint sous couronne lors de la foration pneumatique au fond ?', options: ['Environ 60dB (bruit d\'un bureau)', 'Environ 85dB', 'Plus de 115dB, hautement destructeur pour l\'audition'], correctAnswer: 2 },
      { question: 'Quelle est la règle d\'or d\'Hydromines concernant l\'équipement de protection auditive ?', options: ['Bouchons d\'oreilles Earsoft obligatoires dès l\'entrée au fond et double protection (bouchons + casque) lors de la foration', 'Pas d\'EPI obligatoire si on travaille vite', 'Uniquement des gants de protection'], correctAnswer: 0 },
      { question: 'Pourquoi le mineur sous-estime-t-il souvent le risque de surdité professionnelle ?', options: ['Parce que la perte auditive est progressive et totalement indolore au début', 'Parce que l\'ouïe s\'améliore avec l\'âge', 'Parce que le fond est silencieux'], correctAnswer: 0 },
      { question: 'Quelles sont les répercussions de la surdité professionnelle dans la via quotidienne ?', options: ['Aucun impact notable', 'Une perte de socialisation et ne plus pouvoir entendre correctement ses propres enfants parler', 'Une meilleure concentration professionnelle'], correctAnswer: 1 },
      { question: 'À partir de quel niveau d\'exposition sonore répétée sur 8h l\'audition est-elle médicalement en danger ?', options: ['À partir de 10dB', 'À partir de 50dB', 'Dès 85dB d\'exposition continue de 8h'], correctAnswer: 2 }
    ],
    sites: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
    duree: 10
  }
];

import { Site } from '../types';

const SITE_MAPPING: Record<string, Site[]> = {
  ET1: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET2: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET3: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET4: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET5: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET6: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET7: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET8: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET9: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET10: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET11: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET12: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET13: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET14: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET15: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET16: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET17: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET18: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET19: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET20: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET21: ['BOU-AZZER', 'OUANSIMI'],
  ET22: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET23: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET24: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER']
};

const DUREE_MAPPING: Record<string, number> = {
  ET1: 10,
  ET2: 10,
  ET3: 10,
  ET4: 10,
  ET5: 10,
  ET6: 10,
  ET7: 10,
  ET8: 10,
  ET9: 10,
  ET10: 10,
  ET11: 10,
  ET12: 10,
  ET13: 10,
  ET14: 10,
  ET15: 10,
  ET16: 10,
  ET17: 10,
  ET18: 10,
  ET19: 10,
  ET20: 10,
  ET21: 15,
  ET22: 15,
  ET23: 10,
  ET24: 10
};

export const ENRICHED_THEMES: EnrichedSafetyTheme[] = BASE_THEMES.map(theme => {
  return {
    ...theme,
    sites: theme.sites || SITE_MAPPING[theme.id] || [],
    duree: theme.duree || DUREE_MAPPING[theme.id] || 10
  };
});

export const SAFETY_FLASHES: SafetyFlash[] = [
  {
    id: 'F_VIGIL',
    theme: 'Vigilance Partagée',
    priority: 'Haute',
    risk: 'Cécité attentionnelle individuelle (habitude).',
    consequence: 'Incident touchant le collègue qui "n\'a pas vu le danger".',
    action: 'Je surveille mon collègue comme je me surveille moi-même. Si je vois un comportement à risque, j\'interviens avec bienveillance. Accepter la critique d\'un collègue sur sa propre sécurité est une preuve de professionnalisme.',
    controlPoint: 'Nombre d\'interventions bienveillantes signalées en fin de poste.'
  },
  {
    id: 'F1',
    theme: 'Chute de Blocs',
    priority: 'CRITIQUE',
    risk: 'Instabilité de la couronne ou des parements.',
    consequence: 'Éboulement, blessures graves, décès, destruction d\'engins.',
    action: 'Technique de purge systématique. Toujours travailler sous terrain soutenu. Identifier les sons "creux".',
    controlPoint: 'Vérification visuelle des mailles de boulonnage et absence de blocs instables (écaillage).'
  },
  {
    id: 'F2',
    theme: 'Éclatement Conduites PEHD',
    priority: 'Haute',
    risk: 'Pression hydraulique ou pneumatique élevée.',
    consequence: 'Projection de débris, coup de fouet de la conduite, inondation locale.',
    action: 'Installation d\'élingues anti-fouet aux raccords. Inspection des soudures.',
    controlPoint: 'Présence et tension des câbles de sécurité (élingues) sur chaque jonction.'
  },
  {
    id: 'F3',
    theme: 'Manutention Manuelle',
    priority: 'Moyenne',
    risk: 'Postures contraignantes en milieu confiné (bas de plafond).',
    consequence: 'Lumbago, TMS (Trouble Musculo-Squelettique), hernie discale.',
    action: 'Plier les genoux, garder le dos droit. Utiliser des palans ou bras de levage si > 25kg.',
    controlPoint: 'Utilisation effective des aides mécaniques pour les charges lourdes.'
  },
  {
    id: 'F4',
    theme: 'Circulation des Engins',
    priority: 'Haute',
    risk: 'Collision engin/piéton ou engin/engin.',
    consequence: 'Écrasement, collisions frontales en rampe.',
    action: 'Respect des zones d\'exclusion. Signalisation sonore et lumineuse obligatoire.',
    controlPoint: 'Fonctionnement des gyrophares et avertisseurs de recul sur LHD et camions.'
  },
  {
    id: 'F5',
    theme: 'Aérage et Gaz',
    priority: 'CRITIQUE',
    risk: 'Accumulation de gaz toxiques (CO, NO2) après tir.',
    consequence: 'Asphyxie, intoxication grave collective.',
    action: 'Attente du temps de purge des fumées. Contrôle detector avant réintégration.',
    controlPoint: 'Mesures de gaz conformes aux seuils (CO < 50ppm) avant accès au front.'
  },
  {
    id: 'F6',
    theme: 'Risque Électrique',
    priority: 'Haute',
    risk: 'Contact direct/indirect en milieu humide.',
    consequence: 'Électrisation, électrocution, incendie.',
    action: 'Verrouillage et consignation (LOTO). Utilisation de coffrets IP67.',
    controlPoint: 'Cadenassage effectif des sources d\'énergie avant toute intervention.'
  },
  {
    id: 'F7',
    theme: 'Utilisation des Explosifs',
    priority: 'CRITIQUE',
    risk: 'Explosion accidentelle ou projection de roches.',
    consequence: 'Décès multiple, dommages structurels majeurs.',
    action: 'Sécurisation stricte du périmètre. Comptage des détonations.',
    controlPoint: 'Évacuation totale de la zone d\'influence validée par le boutefeu.'
  }
];

export const SAFETY_TOOLS: SafetyToolTemplate[] = [
  {
    id: 'T1',
    type: 'Take 5',
    title: 'La Minute de Sécurité (Take 5)',
    description: '5 questions rapides avant de démarrer toute tâche.',
    content: [
      'Est-ce que je comprends bien la tâche à accomplir ?',
      'Ai-je les EPI et les outils appropriés pour ce travail ?',
      'Le terrain est-il purgé et soutenu convenablement ?',
      'Existe-t-il un risque pour mes collègues à proximité ?',
      'En cas d\'urgence, est-ce que je connais l\'issue de secours ?'
    ]
  },
  {
    id: 'T2',
    type: 'Toolbox Meeting',
    title: 'Modèle de Causerie (5 min)',
    description: 'Structure pour animer un briefing de début de poste.',
    content: [
      'Flash sécurité : Retour sur un incident récent ou quasi-accident.',
      'Thème du jour : Focus sur une règle d\'or (ex: circulation).',
      'Objectifs : Tâches à réaliser et risques associés.',
      'Dialogue : Questions des mineurs sur les conditions de terrain.',
      'Engagement : Rappel de la tolérance zéro pour les manquements.'
    ]
  },
  {
    id: 'T3',
    type: 'VGP Checklist',
    title: 'Check-list Critique VGP (Engins)',
    description: 'Points critiques à vérifier sur un engin de fond.',
    content: [
      'Système de freinage automatique et de service.',
      'Direction et articulations du châssis.',
      'Système anti-incendie (Ansul) fonctionnel.',
      'Éclairage avant/arrière et gyrophares.',
      'État des pneumatiques (coupures, pression).'
    ]
  }
];
