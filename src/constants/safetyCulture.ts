import { EnrichedSafetyTheme, Site } from '../types';

// Contenu des sensibilisations « La Mine de Savoir & Culture HSE ».
// Structure de chaque discours (FR et Darija) : exactement 4 étapes numérotées (AGENTS.md) :
// 1. Esprit de sécurité · 2. Les risques · 3. Prévention · 4. Cas d'exposition / urgence.
// Les valeurs chiffrées propres à un site (délai de réentrée, distances, codes) renvoient à la consigne du site.
const BASE_THEMES: EnrichedSafetyTheme[] = [
  {
    "id": "ET1",
    "category": "Géotechnique",
    "title": "Purge et Soutènement (Bolting/Scaling)",
    "introduction": "La chute de blocs est le risque majeur n°1 en mine souterraine. La purge (écaillage) et le soutènement sont les deux piliers de la stabilité des galeries.",
    "fullSensitisation": {
      "risks": [
        "Éboulement de dalles instables lors de la circulation.",
        "Blessures par projection lors de l'utilisation des pinces à purger.",
        "Effondrement de galerie par boulonnage absent ou non conforme au plan de soutènement.",
        "Chute de blocs isolés sur les engins ST2D/ST2G."
      ],
      "prevention": [
        "Purge systématique à la barre à purger de longueur adaptée, toujours depuis le terrain soutenu.",
        "Boulonnage selon le plan de soutènement du chantier (Split Set ou résine, grillage si prescrit).",
        "Interdiction de circuler sous terrain frais non soutenu.",
        "Contrôle visuel et sondage au marteau du toit et des parements avant et pendant le travail."
      ],
      "kpis": [
        {
          "label": "Split 1.7m conformes",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Zones grillagées",
          "value": "À mesurer sur site"
        },
        {
          "label": "Accidents blocs",
          "value": "Objectif : 0"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - PURGE ET SOUTÈNEMENT (BOLTING/SCALING)\n\n1. ESPRIT DE SÉCURITÉ (R-ROU7 D S-SEKURITÉ)\nLa purge (ou écaillage) est l'action d'abattre manuellement ou mécaniquement les blocs de roche instables du toit ou des parements d'une galerie souterraine. Le soutènement consistant à ancrer ces structures (boulons Split Set, boulons à résine ou grillage, selon le plan de soutènement) forme le socle physique de la sécurité de nos galeries. Chez Hydromines, la culture \"Zéro Accident\" n'est pas une statistique sur un papier, c'est l'essence même de notre fierté professionnelle. Chaque mineur qui descend au fond doit avoir la certitude absolue de remonter sain et sauf auprès de sa famille. Notre leitmotiv, \"R-ROU7 D S-SEKURITÉ\", exige une discipline de fer et un respect total des règles de l'art du soutènement géotechnique.\n\n2. LES RISQUES (L-KHATAR)\nLe danger majeur en mine souterraine est l'effondrement ou la chute spontanée de blocs rocheux lourds ou de plaques instables (\"dalles\") suspendues au toit. Cela peut écraser un homme en quelques fractions de seconde ou détruire les cabines de nos engins de chargement ST2D/ST2G. Le bruit sourd d'une fissure ou la déformation lente du terrain frais annonce des transferts de contraintes massifs qui, s'ils ne sont pas sécurisés, provoquent des drames mortels au fond.\nCauses fréquentes :\nCes chutes dramatiques proviennent principalement :\n- De la décompression naturelle de la roche suite aux tirs de mine à l'explosif qui ébranlent les massifs adjacents.\n- De l'absence ou du retard d'arrosage et de purge immédiate après le tir.\n- De l'altération par l'eau souterraine d'infiltration qui lubrifie les joints de faille ou les discontinuités lithologiques.\n- Du non-respect de la densité ou de la longueur obligatoire des boulons d'ancrage (par exemple un diamètre de foration hors tolérance pour un Split Set).\n\n3. PRÉVENTION (L-WI7TAYA)\nPour contrer cette fatalité, la règle d'or est stricte : AUCUNE CIRCULATION NI TRAVAIL SOUS TERRAIN FRAIS NON SOUTENU. Avant de débuter, réalisez un examen visuel complet du toit et des parements. Sondez le toit au marteau : un son creux signale un bloc décollé. Utilisez obligatoirement une barre à purger d'une longueur adaptée pour vous tenir en retrait, toujours sous une zone déjà boulonnée ou grillagée sécurisée. Purgez impérativement de l'arrière (zone sûre) vers l'avant (zone vierge neutre). Réalisez un boulonnage de qualité supérieure et systématique.\n\n4. EN CAS D'EXPOSITION (ILA KAN L-KHATAR)\nSi un bruit d'éboulement ou de craquement rocheux retentit, ou si vous observez des cailloux fraîchement tombés au sol, EVACUEZ IMMÉDIATEMENT la zone. Barrez l'accès en installant la rubalise rouge \"DANGER\", alertez le chef de poste et l'équipe HSE. Ne retournez jamais sur le site sans une contre-expertise technique détaillée. Ne mettez jamais votre vie en jeu pour la productivité. La vie humaine prime sur la cadence d'avancement.",
      "speechDarija": "مدرسة السلامة هيدرومين - التطهير والتثبيت (البيرج والبولوناج)\n\n1. روح السلامة وتعريف\nالتطهير (البيرج) هو عملية إسقاط الأحجار والكتل الصخرية غير المستقرة من سقف وجدران الغاليري، سواء باليد أو بالماكينات. والتثبيت (السوتونامو) بالبولونات (سبليت ولا ريزين) والشبك الحديدي حسب البلان ديال السوتونامو هو الأساس المتين لحماية الأنفاق. فـ هيدرومين، ثقافة \"زيرو أكسيدون\" ماشي مجرد هضرة، بل هي الفخر والالتزام ديالنا كاملين. كل عامل منجمي هابط للغاليري خاصو يرجع لدارو سالم غانم لولادو وعائلتو. شعارنا \"روح السلامة\" كيفرض نظام قاصح واحترام كامل لقواعد الجيوتقنية.\n\n2. الخطر والمخاطر الكبرى\nالخطر الأكبر تحت الأرض هو تساقط الأحجار والكتل الصخرية الثقيلة فجأة من السقف. هاد البلوكات يقدروا يسحقوا إنسان فـ جزء من الثانية ولا يهرسوا قاعات التحكم ديال آليات الشحن ST2D و ST2G. أي تشقق ولا تخساف فـ الصخرة كيعني كاين ضغط هائل، وإيلا ما تجرّاش السوتونامو فـ الوقت، الكارثة كتكون محققة ومميتة.\nالأسباب الرئيسية:\nهاد الحوادث كتجي بالخصوص من:\n- هزة أرضية ناتجة عن بارود وتفجير التير لي كيزعزع الصخرة المحيطة.\n- تهاون أو تأخر فـ الرش بالماء والبيرج مباشرة بعد التير.\n- تسرب مياه العيون الجوفية لي كترطب الفوالق وكاتزلق الطبقات الصخرية.\n- عدم احترام العبار المنصوص عليه فـ كثافة البولونات أو طولها (بحال قطر التقب لي خارج القياس ديال السبليت).\n\n3. الوقاية وطريقة المحاربة\nباش نحميو ريوسنا، كاين قانون ذهبي واحد: ممنوع دوز ولا تخدم تحت بلاصة مافيهاش السوتونامو. قبل ما تبدا خدمتك، تشيكي بالعين سقف وجوانب الغاليري كاملين. دق السقف بالمطرقة: إلى كان الصوت خاوي، راه الحجرة مفكوكة. ضروري تخدم بالبارة ديال البيرج الطويلة باش تبقى بعيد فـ بلاصة آمنة ومبولونيا. ديما بيرجي من البلاصة الآمنة (اللور) لعند البلاصة الجديدة (القدام).\n\n4. في حالة الخطر والخاتمة\nإيلا سمعتي الصخرة كتتكلم (صوت تشقق) ولا شفتي أحجار صغيرة طايحة فـ الأرض، خوي البلاصة فـ ثانية! سد الكروازمو بـ السلك الأحمر د الخطر، وعيط دغيا لـ شاف دو بوست والمسؤول HSE. ما ترجعش تما حتى يجي خبير الجيوتقنية ويصادق على سلامة المكان. الروح ديالك أغلى من أي طون د النحاس ولا الرصاص. هيدرومين تجمعنا وسلامتكم هي كنزنا."
    },
    "summary": "La maîtrise de la stabilité des terrains est la priorité absolue. Aucun travailleur ne doit se trouver sous un terrain non soutenu.",
    "technology": [
      "Foreuses robotisées avec guidage laser.",
      "Sondage par radar de sol (GPR).",
      "Logiciels de modélisation 3D (Datamine/Surpac)."
    ],
    "laws": [
      "Loi 33-13 relative aux mines",
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)",
      "Prescriptions d'hygiène et de sécurité des chantiers souterrains (référence à confirmer)"
    ],
    "criticalRisks": [
      {
        "title": "Éboulement massif",
        "description": "Rupture structurelle du terrain."
      },
      {
        "title": "Chute de bloc isolé",
        "description": "Détachement de dalles instables."
      },
      {
        "title": "Projection lors de la purge",
        "description": "Blessure par le bloc purgé."
      }
    ],
    "goldenRules": [
      "Ne jamais travailler sous un terrain non soutenu.",
      "Purger du terrain sain vers le terrain vierge.",
      "Utiliser une barre à mine de longueur adaptée."
    ],
    "didYouKnow": "Avant toute reprise de travail, le toit et les parements sont contrôlés et purgés selon la procédure du chantier.",
    "motsCles": [
      "Purge du toit",
      "Barre à purger",
      "Sondage au marteau",
      "Purgeur qualifié",
      "Zéro accident"
    ],
    "conclusion": "Chez Hydromines, la purge du toit n'est pas une option : un toit vérifié et purgé dans les règles garantit la vie de l'équipe.",
    "legalBaseIds": [
      "L1",
      "L2",
      "L8"
    ],
    "quiz": [
      {
        "question": "Quel outil utilise-t-on pour la purge manuelle ?",
        "options": [
          "Une barre à purger de longueur adaptée",
          "Les mains nues",
          "Un marteau-piqueur"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Où doit se placer le purgeur par rapport au bloc instable ?",
        "options": [
          "Directement dessous",
          "En retrait sous terrain soutenu",
          "Sur le côté"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Quel document fixe le type, la longueur et la maille des boulons ?",
        "options": [
          "Le plan de soutènement du chantier",
          "L'habitude du poste",
          "Le conducteur d'engin"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Quel est le risque n°1 en mine souterraine ?",
        "options": [
          "Incendie",
          "Chute de blocs",
          "Inondation"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La purge manuelle se fait de quoi vers quoi ?",
        "options": [
          "Bas vers haut",
          "Terrain soutenu vers terrain vierge",
          "Vierge vers soutenu"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Que signifie \"bolting\" ?",
        "options": [
          "Forage",
          "Boulonnage",
          "Arrosage"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Peut-on circuler sous terrain frais (non soutenu) ?",
        "options": [
          "Oui avec casque",
          "Non, jamais",
          "Seulement en LHD"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Comment repère-t-on un bloc décollé au toit ?",
        "options": [
          "En sondant au marteau : un son creux signale un bloc décollé",
          "En regardant de loin seulement",
          "Ce n'est plus nécessaire après le tir"
        ],
        "correctAnswer": 0
      },
      {
        "question": "La purge mécanique est plus sûre car...",
        "options": [
          "Elle va plus vite",
          "Elle éloigne l'opérateur du risque",
          "Elle coûte moins cher"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Qui vérifie le toit avant l'entrée de l'équipe ?",
        "options": [
          "L'électricien",
          "Le chef de poste",
          "Le géologue seul"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET2",
    "category": "Substances Explosives",
    "title": "Manipulation et Tir de Mine",
    "introduction": "L'utilisation des explosifs est une opération critique. Un seul manquement peut entraîner des conséquences catastrophiques.",
    "fullSensitisation": {
      "risks": [
        "Détonation prématurée au front lors du chargement.",
        "Projection de roches (fly-rocks) dans les galeries adjacentes.",
        "Ratés de tir (Misfires) dangereux lors de la reprise par le ST7.",
        "Intoxication grave par les fumées de tir (gaz nitreux)."
      ],
      "prevention": [
        "Respect strict du schéma de tir (Bouchon brûlé ou 5 trous central).",
        "Bouclage hermétique des accès avant le tir.",
        "Aucun retour au front avant la fin du délai fixé par la consigne de tir et une mesure de gaz conforme.",
        "Comptage des détonations et inspection des ratés."
      ],
      "kpis": [
        {
          "label": "Conformité Bouchon",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Temps de purge respecté",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Ratés signalés",
          "value": "À mesurer sur site"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - MANIPULATION ET TIR DE MINE\n\n1. ESPRIT DE SÉCURITÉ (R-ROU7 D S-SEKURITÉ)\nLe tir de mine est l'opération d'abattage à l'explosif consistant à forer un schéma de trous spécifiques, à y charger des substances explosives (comme l'ANFO ou les émulsions) accompagnées de détonateurs, puis à provoquer leur détonation contrôlée. Chez Hydromines, la puissance phénoménale des explosifs nous impose une humilité absolue et une discipline chirurgicale. Le boutefeu professionnel est un expert d'élite : chaque geste est minuté, chaque raccordement est vérifié. La culture \"Zéro Accident\" exige une conformité absolue à la loi 22-16 et à la procédure de tir du site pour garantir que le dynamitage ne blesse jamais personne au fond ni en surface.\n\n2. LES RISQUES (L-KHATAR)\nLe danger des explosifs est fulgurant : mort instantanée par onde de choc, projection de roches à grande vitesse (fly-rocks) à travers les galeries adjacentes, raté de tir ou charge non explosée (\"misfire\") masquée dans le front de taille qui risque d'exploser au contact du godet d'un ST7, ou encore l'empoisonnement mortel par les gaz post-tir toxiques (Monoxyde de Carbone CO et vapeurs nitreuses rousses NO2) qui envahissent l'atmosphère non ventilée.\nCauses fréquentes :\nLes accidents d'explosifs découlent principalement :\n- De l'absence ou de l'insuffisance du bouclage physique et de la garde du périmètre de tir par des sentinelles formées.\n- De l'utilisation de téléphones cellulaires ou d'appareils radio émettant des ondes électromagnétiques à proximité immédiate des détonateurs électriques.\n- Du retour au front avant la fin du délai de la consigne de tir et sans mesure de gaz conforme.\n- De la manipulation imprudente des ratés de tir sans protocole de neutralisation spécialisé.\n\n3. PRÉVENTION (L-WI7TAYA)\nPour assurer un tir parfait et sécurisé, suivez impérativement ces étapes :\n- Établissez un schéma de tir strict adapté au type de roche.\n- Tenez téléphones, radios et toute flamme à la distance fixée par la consigne de tir.\n- Réalisez un bouclage physique de toutes les galeries d'accès avec des chaînes de signalisation et des sentinelles physiques réparties stratégiquement.\n- Déclenchez le tir uniquement depuis le poste de tir prévu par la consigne, une fois le périmètre vidé et gardé.\n\n4. EN CAS D'EXPOSITION (ILA KAN L-KHATAR)\nSi un raté de tir (trou non explosé) est détecté lors du marinage, ARRÊTEZ IMMÉDIATEMENT les travaux de l'engin ST7. Évacuez tout le personnel du front, matérialisez l'interdiction d'accès et informez immédiatement le boutefeu en chef ou le superviseur HSE. Ne tentez jamais d'extraire vous-même un explosif d'un trou de mine. Le droit d'alerte et de retrait est un devoir sacré chez Hydromines. Protégez votre vie, respectez le protocole.",
      "speechDarija": "مدرسة السلامة هيدرومين - البارود وعمليات التفجير (التير د لـ مينة)\n\n1. روح السلامة وتعريف\nالتير هو عملية تكسير الصخور باستعمال المتفجرات بحال لانفو (ANFO) والديتوناتورات فـ حفر مفرغة بنظام هندسي دقيق. فـ هيدرومين، القوة الكبيرة ديال البارود كتفرض علينا الاحترام التام والدقة التامة فـ العمل. البوتفو (البومبير) هو النخبة فـ المنجم العروق ديالو كتحسب بالثواني وكولا برونشمو تدار بعناية. ثقافة \"زيرو أكسيدون\" كتفرض التطبيق الصارم للقانون 22-16 وللبروسيدور د التير، باش التير يدوز بلا خطر على حتى شي حد لا تحت الأرض ولا فـ السورفاس.\n\n2. الخطر والمخاطر الكبرى\nالخطر ديال البارود صعيب بزاف: الموت فـ البلاصة بسبب قوة الإنفجار، تطاير شظايا الحجر بسرعة رصاصة فـ لغاليري، ومخاطر بقاء ثقب عامر بالبارود ما تفرقعش (Misfire / الغاطي) لي يقدر يتفرقع بـ اللمسة د لـ كودي ديال ST7، بل إضافتاً لـ كاز السامين لي كيبقاو فـ الجو بحال أحادي الكربون CO وثاني أكسيد النيتروجين NO2 لي كيرجعو النفس مستحيلة فـ الغاليري.\nالأسباب الرئيسية:\nهاد الكوارث كتجي بالخصوص من:\n- غياب أو ضعف البوكلاج ديال لغاليري المؤدية للتير، وتهاون السنتينيل (الحراس د التير) فـ حراسة المداخل.\n- استعمال التيليفونات ولا راديوات د لـ كوند كيديرو موجات كتقدر تدمر الديتوناتورات وتفرقع البارود فجأة.\n- تسرع الخدامة ورجوعهم لـ لفرون قبل ما يسالي الوقت لي محدد فـ الكونسين د التير وقبل ما يتعبر الكاز.\n- محاولة تحييد الحفر الميتة اللي بشتى الطرق بلا بروتوكول سلامة رسمي.\n\n3. الوقاية وطريقة المحاربة\nباش نديرو تير مثالي وآمن، اتبع هاد الميزورات:\n- وجد شما د التير مضبوط ومطابق لطبيعة الصخر الجيولوجي.\n- بعد التلفون والراديو والعافية على البارود بالمسافة لي محددة فـ الكونسين د التير.\n- دير بوكلاج فيزيك لجميع الطرق المؤدية بـ سلاسل حمراء وحرّاس تير واقفين فـ نقاط آمنة.\n- التير كيتطلق غير من البلاصة لي محددة فـ الكونسين، من بعد ما تخوا الزون وتحرس.\n\n4. في حالة الخطر والخاتمة\nإيلا بن ليكم شي ثقب عامر بالبارود ما تفرقعش فـ لفرون د الخدمة، حبس الـ ST7 فـ البلاصة! خرج كاع الخدامة من زون، سد البلاصة بـ بانو د الخطر وصدي دغيا البوتفو والشاف د الخذمة. ما تحاولش تحيد البارود بـ يديك ولا بـ لبانس. قانون هيدرومين واضح وكيحميك بحق الرفض فـ البلاصة المشكوك فيها. السلامة هي كولشي."
    },
    "summary": "Le tir de mine est l'âme de l'abattage, mais il exige une discipline de fer. La vie de tous dépend du respect des procédures de tir.",
    "technology": [
      "Détonateurs électroniques programmables.",
      "Explosifs en émulsion pompables plus sûrs.",
      "Logiciels de simulation de tir (Orica/BME)."
    ],
    "laws": [
      "Loi 33-13 relative aux mines",
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)",
      "Loi 22-16 portant réglementation des produits explosifs à usage civil"
    ],
    "criticalRisks": [
      {
        "title": "Détonation intempestive",
        "description": "Explosion non contrôlée."
      },
      {
        "title": "Projection massive",
        "description": "Atteinte des structures ou personnels."
      },
      {
        "title": "Raté de tir",
        "description": "Danger caché lors de la reprise au front."
      }
    ],
    "goldenRules": [
      "Une personne = une zone de tir vidée et gardée.",
      "Aucune flamme près des explosifs ; téléphones et radios à la distance fixée par la consigne de tir.",
      "Ne jamais reprendre le travail sur un raté : seul le boutefeu le traite, selon la procédure."
    ],
    "didYouKnow": "Le périmètre de tir est défini, balisé et gardé selon la procédure de tir en vigueur sur le chantier.",
    "motsCles": [
      "Tir de mine",
      "Boutefeu",
      "Périmètre de tir",
      "Explosifs",
      "Purger les gaz"
    ],
    "conclusion": "En matière d'explosifs, le doute n'a pas sa place : périmètre verrouillé et gaz purgés préservent des drames.",
    "legalBaseIds": [
      "L1",
      "L2",
      "L5"
    ],
    "quiz": [
      {
        "question": "Qui peut manipuler les explosifs ?",
        "options": [
          "Tout mineur",
          "Boutefeu habilité uniquement",
          "Le mécanicien"
        ],
        "correctAnswer": 1
      },
      {
        "question": "En cas de raté de tir, quelle règle s'applique pour le délai d'attente ?",
        "options": [
          "Aucune attente, on revient vérifier tout de suite",
          "Le délai fixé par la procédure de tir en vigueur, avant toute approche",
          "Le délai que chacun estime suffisant"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Où stocke-t-on les détonateurs ?",
        "options": [
          "Avec l'explosif",
          "Dans un coffret séparé et cadenassé",
          "Dans le vestiaire du personnel"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Avant le tir, l'alerte est donnée...",
        "options": [
          "Selon le signal prévu par la consigne de tir (sirène, coups, annonce radio)",
          "Seulement si on y pense",
          "Jamais"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Les fumées de tir contiennent du...",
        "options": [
          "Oxygène",
          "CO et NO2 (Toxiques)",
          "Vapeur d'eau"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Peut-on utiliser son téléphone près des détonateurs ?",
        "options": [
          "Oui, sans limite",
          "Non : respecter la distance fixée par la consigne de tir",
          "Oui, si on capte bien"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le transport des explosifs se fait...",
        "options": [
          "Dans sa poche",
          "Dans le véhicule ou le conteneur autorisé pour les explosifs",
          "Dans le godet d'une chargeuse"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La sécurité du tir repose sur...",
        "options": [
          "La chance",
          "Le bouclage et gardiennage",
          "Le bruit"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Que fait le boutefeu après le tir ?",
        "options": [
          "Part manger",
          "Inspecte le front (Vérif ratés)",
          "Attend le lendemain"
        ],
        "correctAnswer": 1
      },
      {
        "question": "L'ANFO est un mélange de...",
        "options": [
          "Sel et sucre",
          "Nitrate d'ammonium et fuel-oil",
          "Poudre noire"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET3",
    "category": "Environnement Minière",
    "title": "Aérage et Ventilation Primaire/Secondaire",
    "introduction": "La ventilation est le poumon de la mine. Elle assure l'apport en oxygène et la dilution des polluants (gaz de tir, gaz diesel, poussières).",
    "fullSensitisation": {
      "risks": [
        "Asphyxie dans les culs-de-sac de développement.",
        "Accumulation de gaz toxiques (CO/NO2) après les tirs.",
        "Coup de chaleur en zone profonde.",
        "Aspirations dangereuses près des gros ventilateurs."
      ],
      "prevention": [
        "Positionnement correct des gaines de ventilation secondaire.",
        "Contrôle permanent des débits au front.",
        "Interdiction d'accès aux zones non ventilées.",
        "Nettoyage des grilles de protection des ventilateurs."
      ],
      "kpis": [
        {
          "label": "Disponibilité ventilos",
          "value": "À mesurer sur site"
        },
        {
          "label": "Qualité d'air au front",
          "value": "À mesurer sur site"
        },
        {
          "label": "Pannes signalées",
          "value": "Objectif : 0"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - AÉRAGE ET VENTILATION\n\n1. ESPRIT DE SÉCURITÉ (R-ROU7 D S-SEKURITÉ)\nLa ventilation minière est l'ensemble des systèmes d'aérage primaires (grands ventilateurs de surface de type d'aspiration ou d'insufflation) et secondaires (ventilateurs locaux et gaines de ventilation souples) destinés à insuffler de l'air frais respirable dans chaque recoin souterrain et à évacuer ou diluer les polluants : poussières de silice, fumées de tir et gaz diesel d'échappement. Chez Hydromines, l'adage est clair : \"Pas d'air, pas d'entrée\". Nous considérons la qualité de l'air comme la condition absolue de la santé physique de nos mineurs face aux risques d'intoxication aigus et chroniques.\n\n2. LES RISQUES (L-KHATAR)\nLe danger d'un arrêt de ventilation ou d'un court-circuit d'air est immédiat et insidieux : asphyxie par anoxie (manque d'oxygène déplacé par d'autres gaz), accumulation mortelle de Monoxyde de Carbone (CO), stress thermique extrême par coup de chaleur dans les galeries profondes, et empoussièrement massif obstruant la vision et endommageant les bronches pulmonaires des foreurs et conducteurs de nos machines souterraines.\nCauses fréquentes :\nLe manque d'aérage découle généralement de :\n- L'éloignement trop important des gaines de ventilation secondaire par rapport au front de taille, au-delà de la distance fixée par la consigne d'aérage du site.\n- La déchirure, le pincement ou l'affaissement des bandes de gainage (gaines souples en plastique thermo-soudé).\n- La panne de courant ou la défaillance mécanique des ventilateurs auxiliaires sans système de secours instantané.\n- La mauvaise orientation des flux d'air ou des barrages de ventilation restés ouverts de manière accidentelle ou négligente.\n\n3. PRÉVENTION (L-WI7TAYA)\nPour assurer une atmosphère fraîche et respirable :\n- Inspectez quotidiennement l'alignement et le positionnement correct des gaines de ventilation secondaire, maintenues à la distance du front fixée par la consigne d'aérage.\n- Mesurez régulièrement le débit d'air et la vitesse d'écoulement avec un anémomètre étalonné par le service HSE.\n- Interdisez rigoureusement l'entrée dans toute galerie marquée par un croisement de rubalise de sécurité ou de panneaux d'arrêt sans ventilation active.\n- Nettoyez régulièrement les filtres et les grilles de protection des ventilateurs de chantier.\n\n4. EN CAS D'EXPOSITION (ILA KAN L-KHATAR)\nDès que vous ressentez une lourdeur de l'air, des maux de tête suspectés ou un essoufflement anormal, ARRETEZ immédiatement votre activité. N'attendez pas de perdre connaissance ! Évacuez calmement mais sans délai la galerie en direction du flux d'air frais principal et informez la supervision. La santé n'attend pas. Chez Hydromines, nous respirons l'excellence et protégeons la vie à chaque instant de production.",
      "speechDarija": "مدرسة السلامة هيدرومين - التهوية والأيراح (الفونتيلّاصيون بوبليك وسيكوندير)\n\n1. روح السلامة وتعريف\nالتهوية فالمينة هي كاع الأنظمة لي كتجيب الهوا النقي والصافي من السورفاس (الفونتيلات الكبار) وكتدفعو فالغاليريات الصغار عبر الْكينات (gaines) باش الخدامة يتنفسوا مزيان، وتمسح الغازات السامة دالبارود والشكمانات ديال التركسات والغبرة السيليسية المسببة للمرض. فهيدرومين، القاعدة واضحة وبلا نقاش: \"ماكاينش الهوا، ماكايناش الدخلة\". جودة الهوا لي كتنفسوه هي الأولوية رقم واحد فالصحة والأمان ضد التسمم والموت البطيء.\n\n2. الخطر والمخاطر الكبرى\nالخطر ديال نقص الهوا سريع ومخفي: الاختناق ونقص الأكسجين، التراكم دالغاز CO المميت لي بلا ريحة، ضربات الشمس القاصحة بسبب السخونية فالبلايص العميقة، والزيادة دالغبرة لي كتعمي وتدمر الرية دالفورورات والشوفورات دالماكينات فالفْرُون.\nالأسباب الرئيسية:\nالضعف د الروايح والهوا كيكون سبابو:\n- بعد الْكينات (gaines) على لفرون د الخدمة بمسافة كتفوت لي محددة فـ الكونسين د التهوية.\n- تقطاع، عوجاج، ولا خنق الكين الطويلة بسب دوزان التركسات ولا الأهمال فالتعليق.\n- قطيع الضو دالفونتيلات ولا خسارة المانطينونس بلا ما يكون سوكور فالبلاصة.\n- الأبواب والباراجات د الفونتيلاسيون لي كيبقاو محلولين بالغلط.\n\n3. الوقاية وطريقة المحاربة\nباش تضمن الهوا النقي تحت الأرض:\n- تشيكي كولا نهار التعليق دالْكينات وبقاء المسافة لي محددة فـ الكونسين د التهوية.\n- عبر دِيبِي د الهوا بالْآنيموميطر étalonné من طرف تكنسيان دالْHSE فالنقاط الساخنة.\n- ممنوع كليا الدخول لأي غاليري مسدودة بخيط الخطر دالسيكوريتي إيلا ما كانتش الفونتيل تخدم ديريكت.\n- نظف ديما الشباك والفلاتر دالماكينات دالتهوية باش تخدم الموطورات بكونفور.\n\n4. في حالة الخطر والخاتمة\nإيلا حسيتي بالهوا ثقيل، لدوخة ولا وجع الراس بدا كيدور، حبس الخدمة فالبلاصة! ما تسناش حتى تطيح ودور بيك الغيبوبة! اخرج دغيا لْلْغاليري الكبيرة لي فيها الهوا غادي جاري، وعلم الشاف د بوست دغيا. الصحة هي الربح دالْمينة. فهيدرومين، كولا نفس كدوز هي الالتزام ديالنا بالسلامة والحياة."
    },
    "summary": "Pas de ventilation = Pas d'entrée. L'air frais doit atteindre chaque visage de travail.",
    "technology": [
      "Ventilateurs à haut rendement avec variateurs.",
      "Capteurs de gaz en temps réel connectés au fond.",
      "Systèmes de VOD (Ventilation on Demand)."
    ],
    "laws": [
      "Loi 33-13 relative aux mines",
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)"
    ],
    "criticalRisks": [
      {
        "title": "Anoxie",
        "description": "Manque d'oxygène dans les zones confinées."
      },
      {
        "title": "Accumulation de gaz",
        "description": "Mix explosif ou toxique en cul-de-sac."
      },
      {
        "title": "Températures extrêmes",
        "description": "Stress thermique en profondeur."
      }
    ],
    "goldenRules": [
      "Ne jamais entrer dans un front non ventilé.",
      "Maintenir les canalisations de ventilation (gaines) en bon état.",
      "Contrôler le sens et le débit d'air périodiquement."
    ],
    "didYouKnow": "Le débit d'air frais au front est suivi et comparé aux exigences applicables au chantier.",
    "motsCles": [
      "Aérage",
      "Ventilation",
      "Canard d'aérage",
      "Monoxyde de carbone",
      "Air frais"
    ],
    "conclusion": "Un aérage conforme est le souffle vital de la mine : respirez en sécurité grâce à un débit d'air maîtrisé.",
    "legalBaseIds": [
      "L1",
      "L2"
    ],
    "quiz": [
      {
        "question": "Quelle est la fonction principale du ventilateur secondaire ?",
        "options": [
          "Extraire l'air",
          "Pousser l'air frais au front",
          "Chauffer la mine"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Une gaine de ventilation percée entraîne...",
        "options": [
          "Rien de grave",
          "Une perte d'efficacité massive",
          "Un air plus frais"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Que signifie VOD ?",
        "options": [
          "Ventilation On Demand",
          "Video On Digital",
          "Very Old Design"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Gaz toxique incolore inodore après tir ?",
        "options": [
          "Oxygène",
          "Monoxyde de carbone (CO)",
          "Chlore"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le débit d'air est mesuré avec...",
        "options": [
          "Un thermomètre",
          "Un anémomètre",
          "Une boussole"
        ],
        "correctAnswer": 1
      },
      {
        "question": "En cas de panne du ventilateur principal...",
        "options": [
          "On continue le travail",
          "On arrête les engins diesel et on applique la consigne : repli vers l'entrée d'air ou évacuation",
          "On attend sans prévenir"
        ],
        "correctAnswer": 1
      },
      {
        "question": "L'air vicié remonte par quel circuit ?",
        "options": [
          "Puits d'entrée",
          "Cheminée de retour d'air (CRA)",
          "Galerie de transport"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le CO est dangereux car il se fixe sur...",
        "options": [
          "Les os",
          "L'hémoglobine du sang",
          "La peau"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Une zone avec un ruban rouge signifie...",
        "options": [
          "Fête",
          "Entrée interdite (danger gaz/blocs)",
          "Zone VIP"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La ventilation dilue aussi...",
        "options": [
          "La roche abattue",
          "La poussière de silice",
          "L'argent"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET4",
    "category": "Hygiène & Santé",
    "title": "Gaz de Mine et Détection (CO, NO2, H2S)",
    "introduction": "Invisibles et souvent inodores, les gaz de mine sont des tueurs silencieux. La détection portable est la seule protection efficace.",
    "fullSensitisation": {
      "risks": [
        "Intoxication par le monoxyde de carbone (CO), incolore et inodore.",
        "Lésions pulmonaires par le NO2 (fumées de tir, moteurs diesel), parfois plusieurs heures après l'exposition.",
        "Intoxication au H2S : odeur d'œuf pourri qui disparaît vite, l'odorat se fatigue.",
        "Anoxie : manque d'oxygène, perte de connaissance en quelques secondes."
      ],
      "prevention": [
        "Port du détecteur multigaz obligatoire, près des voies respiratoires.",
        "Bump test du détecteur chaque jour avant la descente ; étalonnage selon le fabricant.",
        "Évacuation immédiate dès que l'alarme retentit.",
        "Aucun retour au front après un tir sans mesure de gaz conforme."
      ],
      "kpis": [
        {
          "label": "Détecteurs calibrés",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Bump tests faits",
          "value": "À mesurer sur site"
        },
        {
          "label": "Incidents gaz",
          "value": "Objectif : 0"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - GAZ ET DÉTECTION\n\n1. ESPRIT DE SÉCURITÉ (R-ROU7 D S-SEKURITÉ) : Au fond, on ne fait pas confiance à son nez, on fait confiance à son détecteur. Un mineur Hydromines ne parie jamais sa vie sur une impression.\n\n2. LES RISQUES (L-KHATAR) : Le monoxyde de carbone (CO) est incolore et inodore : il endort sans prévenir. Le dioxyde d'azote (NO2) des tirs et des moteurs diesel est brun-roux et irritant, mais il peut abîmer les poumons plusieurs heures après. Le H2S sent l'œuf pourri, puis on ne le sent plus. Le manque d'oxygène fait perdre connaissance en quelques secondes.\n\n3. PRÉVENTION (L-WI7TAYA) : Bump test du détecteur chaque matin avant la descente. Portez-le près des voies respiratoires (col ou épaule). Ne retournez jamais au front après un tir sans mesure de gaz conforme.\n\n4. EN CAS D'EXPOSITION (ILA KAN L-KHATAR) : Si le détecteur sonne, n'attendez pas : arrêtez le travail, sortez vers l'air frais et prévenez le chef de poste. Une alarme est un ordre d'évacuation. Après une exposition aux fumées de tir, signalez-vous à l'infirmerie même si vous vous sentez bien.",
      "speechDarija": "وقت السلامة هيدرومين - الكاز والديتيكتور\n\n1. روح السلامة: فـ القاع ما كنتيقوش فـ النيف، كنتيقو فـ الديتيكتور. الماينور ديال هيدرومين ما كيقمرش بحياتو.\n\n2. الخطر: الكاز CO ما عندو لا لون لا ريحة، كينعسك بلا ما تحس. الكاز NO2 ديال التير والموطورات ديال المازوط لونو حمر بني وريحتو قاسحة، ولكن يقدر يضر الرية حتى من بعد سوايع. الكاز H2S ريحتو بحال البيض الخامج، ومن بعد ما بقيتيش كتشمو. ونقص الأوكسيجين كيطيحك فـ ثواني.\n\n3. الوقاية: دير البومب تيست للديتيكتور كل صباح قبل ما تهبط. خليه قريب من النفس ديالك (فـ الكول ولا الكتف). ما ترجعش للفرون من بعد التير حتى يتعبر الكاز ويكون مزيان.\n\n4. إلى كان الخطر: إلى صونا الديتيكتور، ما تعطلش: حبس الخدمة، خرج للهوا النقي، وعلم الشاف دو بوست. الصونيري هي أمر باش تخرج. وإلى تنفستي الدخان د التير، سير للفرملية ولو كنتي حاس براسك مزيان."
    },
    "summary": "Le gaz ne prévient pas, le détecteur si. Si l'alarme sonne, l'évacuation est immédiate.",
    "technology": [
      "Détecteurs multi-gaz à cellules électrochimiques.",
      "Alarmes lumineuses, sonores et vibrantes.",
      "Transmission de données vers la surface en temps réel."
    ],
    "laws": [
      "Loi 33-13 relative aux mines",
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)",
      "Loi 65-99 formant Code du travail"
    ],
    "criticalRisks": [
      {
        "title": "Intoxication aiguë",
        "description": "Perte de connaissance rapide (CO, H2S, manque d'oxygène)."
      },
      {
        "title": "Atmosphère inflammable",
        "description": "Gaz combustible signalé par la cellule LIE du détecteur."
      },
      {
        "title": "Effet retardé du NO2",
        "description": "Œdème pulmonaire possible plusieurs heures après."
      }
    ],
    "goldenRules": [
      "Bump test du détecteur avant chaque poste ; étalonnage selon le fabricant.",
      "Évacuer immédiatement dès que l'alarme du détecteur sonne.",
      "Ne jamais se fier à l'odorat : seul le détecteur fait foi, surtout après les tirs."
    ],
    "didYouKnow": "Le CO est incolore et inodore. Le NO2 est brun-roux et sent fort, mais on peut s'habituer à son odeur et il agit parfois plusieurs heures après : seul le détecteur fait foi.",
    "motsCles": [
      "Gaz de mine",
      "Détecteur 4 gaz",
      "Monoxyde de carbone",
      "Bump Test",
      "Seuil d'alerte"
    ],
    "conclusion": "Le gaz ne prévient pas mais votre détecteur si : au moindre bip d'alarme, l'évacuation immédiate est une règle absolue.",
    "legalBaseIds": [
      "L1",
      "L2",
      "L6"
    ],
    "quiz": [
      {
        "question": "Quel gaz est inodore et incolore issu des tirs ?",
        "options": [
          "NO2",
          "CO",
          "H2S"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le H2S sent quoi ?",
        "options": [
          "Fleurs",
          "Oeuf pourri",
          "Rien"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Si mon détecteur sonne, je...",
        "options": [
          "L'éteins",
          "Évacue immédiatement",
          "Demande avis"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Que signifie VLEP ?",
        "options": [
          "Valeur Limite d'Exposition Professionnelle",
          "Vitesse Libre",
          "Volume Local"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Combien de temps faut-il attendre après un tir ?",
        "options": [
          "5 min",
          "Selon mesure de gaz conforme",
          "1 heure fixe"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le NO2 est issu de quoi ?",
        "options": [
          "Respiration",
          "Moteurs Diesel et tirs",
          "Eau"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un détecteur portable doit être porté...",
        "options": [
          "Dans la poche",
          "Zone respiratoire (près du cou)",
          "À la main"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le test quotidien du détecteur s'appelle...",
        "options": [
          "Crash Test",
          "Bump Test",
          "Mood Test"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le CO bloque quoi dans le sang ?",
        "options": [
          "Le sucre",
          "L'oxygène",
          "Le calcium"
        ],
        "correctAnswer": 1
      },
      {
        "question": "L'alarme TWA mesure l'exposition sur...",
        "options": [
          "1 min",
          "8 heures",
          "1 mois"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET5",
    "category": "Hygiène & Santé",
    "title": "Gestion des Poussières (Silice et Humidification)",
    "introduction": "La poussière minière, particulièrement la silice cristalline, provoque des maladies irréversibles comme la silicose.",
    "fullSensitisation": {
      "risks": [
        "Silicose : Maladie pulmonaire irréversible.",
        "Réduction de visibilité pour les opérateurs de ST2D.",
        "Accidents de circulation par manque de visibilité.",
        "Contamination des filtres à air des engins."
      ],
      "prevention": [
        "Arrosage systématique avant le chargement (Marinage).",
        "Forage humide (Wet drilling) obligatoire.",
        "Port du masque FFP3 dans les zones signalées.",
        "Maintenance des systèmes d'arrosage sur les engins."
      ],
      "kpis": [
        {
          "label": "Points d'eau actifs",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Masques distribués",
          "value": "À mesurer sur site"
        },
        {
          "label": "Analyses silice",
          "value": "À mesurer sur site"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - SILICE ET POUSSIÈRES. \n\n1. ESPRIT DE SÉCURITÉ : Vos poumons sont votre capital santé. Chez Hydromines, nous protégeons l'avenir de nos mineurs en gardant nos galeries propres et humides. \n\n2. LES RISQUES : La silice cristalline provoque la silicose, une maladie mortelle et irréversible. La visibilité réduite par la poussière augmente aussi le risque de collision. \n\n3. PRÉVENTION : Règle absolue : Pas d'eau, pas de travail. Arrosez systématiquement les tas avant chargement. Forage humide obligatoire. Un masque ne protège que s'il est bien ajusté : visage rasé, élastiques serrés. \n\n4. EN CAS D'EXPOSITION : Si une zone est trop poussiéreuse, portez votre masque FFP3 et demandez un arrosage supplémentaire. Ne respirez jamais le nuage de poussière direct d'une foreuse.",
      "speechDarija": "وقت السلامة هيدرومين - الغبرة والسيليس. \n\n1. روح السلامة: الرية ديالكم هي الحياة ديالكم. فـ هيدرومين، كنحمييو المستقبل د الماينور بـ غاليراات نقيين وفازكين. \n\n2. الخطر: السيليس كيدير مرض السيليكوز لي ماعندهوش الدوا. و الغبرة كتعمي الشوف وكتزاد الريسك د الكسيدة. \n\n3. الوقاية: القاعدة: ماكاينش الما، ماكايناش الخدمة. الرش د الما قبل ما تشارجي. الفوراج بـ الما ضروري. \n\n4. إلى كان الخطر: إلى البلاصة فيها الغبرة بزاف، ركب الماسك FFP3 وطلب الما زايد. ماتنفسش الغبرة د لـ فوروز ديريكت."
    },
    "summary": "L'eau est l'ennemie de la poussière mais l'alliée du mineur. Pas de forage sans eau, pas de chargement sans arrosage.",
    "technology": [
      "Brumisateurs haute pression aux points de transfert.",
      "Capteurs de poussière laser fixes et portables.",
      "Systèmes d'arrosage automatisés sur LHD."
    ],
    "laws": [
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)",
      "Loi 65-99 formant Code du travail"
    ],
    "criticalRisks": [
      {
        "title": "Silicose",
        "description": "Maladie pulmonaire fibreuse irréversible."
      },
      {
        "title": "Réduction de visibilité",
        "description": "Risque accru d'accidents de circulation."
      },
      {
        "title": "Irritations ORL",
        "description": "Inflammations chroniques."
      }
    ],
    "goldenRules": [
      "Arrosage systématique des tas de roche abattue lors du chargement.",
      "Utilisation systématique d'eau lors des forations.",
      "Port de masque FFP3 conforme dans les zones empoussiérées."
    ],
    "didYouKnow": "Repère international : 0,1 mg/m³ de silice cristalline alvéolaire sur 8 h (directive UE 2017/2398). Seule une mesure sur pompe individuelle dit si on la respecte.",
    "motsCles": [
      "Poussières de silice",
      "Silicose",
      "Forage humide",
      "Masque FFP3",
      "Arrosage du marinage"
    ],
    "conclusion": "Pas d'eau, pas de travail : l'humidification systématique de la roche préserve durablement vos poumons.",
    "legalBaseIds": [
      "L2",
      "L6"
    ],
    "quiz": [
      {
        "question": "Comment appelle-t-on le forage sans eau ?",
        "options": [
          "Forage efficace",
          "Forage à sec (interdit)",
          "Forage pneumatique"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Quelle est la protection respiratoire recommandée contre la poussière fine ?",
        "options": [
          "Filtre à charbon",
          "Masque chirurgical",
          "Masque FFP3 ou équivalent"
        ],
        "correctAnswer": 2
      },
      {
        "question": "L'arrosage doit être fait...",
        "options": [
          "Une fois par jour",
          "En continu lors des phases critiques",
          "Seulement si l'ingénieur passe"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La silice cristalline peut causer...",
        "options": [
          "Le rhume",
          "La silicose",
          "Rien"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le forage \"humide\" sert à...",
        "options": [
          "Nettoyer la roche",
          "Capter la poussière à la source",
          "Faire joli"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Où se dépose la silice ?",
        "options": [
          "Dans le foie",
          "Dans les alvéoles pulmonaires",
          "Dans l'estomac"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un masque FFP3 est-il réutilisable éternellement ?",
        "options": [
          "Oui",
          "Non, saturable et jetable",
          "Si on le lave"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La poussière réduit aussi...",
        "options": [
          "La visibilité des engins",
          "Le poids des déblais",
          "La vitesse du son"
        ],
        "correctAnswer": 0
      },
      {
        "question": "La \"brumisation\" est utile...",
        "options": [
          "En surface",
          "Aux points de chute des déblais",
          "Dans les bureaux"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le taux de silice dans l'air est contrôlé par...",
        "options": [
          "Le nez",
          "Des prélèvements sur pompe individuelle",
          "Le regard"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET6",
    "category": "Opérations",
    "title": "Circulation Engins (LHD, Camions) et Sécurité Piétonne",
    "introduction": "La cohabitation piétons/engins dans des galeries étroites est critique. Les angles morts sont les ennemis des opérateurs.",
    "fullSensitisation": {
      "risks": [
        "Heurt de piéton par un ST7 ou ST2G en rampe.",
        "Collision frontale dans les virages des galeries de 9m².",
        "Écrasement dans les zones de chargement étroites.",
        "Perte de contrôle d'un camion sur piste glissante."
      ],
      "prevention": [
        "Contact radio obligatoire avant tout croisement.",
        "En rampe, appliquer la règle de priorité entre engins du plan de circulation du site.",
        "Piéton : se mettre dans la niche dès qu'un engin approche, lampe vers le conducteur ; l'engin s'arrête et attend le signal.",
        "Vérification des freins à chaque prise de poste."
      ],
      "kpis": [
        {
          "label": "Tests freins faits",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Radios fonctionnelles",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Incidents circulation",
          "value": "Objectif : 0"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - CIRCULATION ET PIÉTONS. \n\n1. ESPRIT DE SÉCURITÉ : La galerie est un espace partagé où le respect mutuel sauve des vies. Chez Hydromines, la courtoisie est une règle de sécurité majeure. \n\n2. LES RISQUES : Le heurt piéton par un ST7 ou un ST2D est souvent fatal. Les angles morts et le bruit des machines empêchent de vous voir ou de vous entendre. \n\n3. PRÉVENTION : Piétons : utilisez les refuges et gardez le contact radio. Conducteurs : klaxonnez avant chaque démarrage et aux intersections. En rampe, respectez la règle de priorité du plan de circulation. \n\n4. EN CAS D'EXPOSITION : Si un engin approche sans vous avoir vu, rejoignez la niche la plus proche. Sans niche, arrêtez-vous bien visible et faites des signaux avec votre lampe vers le conducteur. Ne vous collez jamais à la paroi et ne courez jamais devant une machine.",
      "speechDarija": "وقت السلامة هيدرومين - السيركولاصيون والراجلين. \n\n1. روح السلامة: الْغاليري هي بلاصة د كلشي، الاحترام بيناتنا كيعتق الروح. فـ هيدرومين، السلامة هي الاحترام. \n\n2. الخطر: الدّهس أو الكسيدة ديال الخدام بـ ST7 ولا ST2D خطير مميت. \"لونغل مور\" (angle mort) والصداع د الموتور ما كايخلّيوش الشوفور يشوفك.\n\n3. الوقاية: الراجلين: دخلو لْلْريفوجات وخدمو الراديو. الشوفورات: صونو قبل ما تدماريو وفـ الكروازمو. فـ الطلعة، طبق قاعدة الأولوية لي فـ البلان د السيركولاسيون. \n\n4. إلى كان الخطر: إلى شي ماشين قربات وماشافتكش، دخل للنيش (الريفوج) لي قريبة. إلى ما كايناش، وقف فـ بلاصة باينة وضوي باللامب د الكاسك على الشوفور. عمرك ما تلصق فـ الحيط، وما تجريش أبداً قدام الماشين."
    },
    "summary": "En galerie, l'engin est maître mais le conducteur est responsable. Piéton, faites-vous voir avant d'avancer.",
    "technology": [
      "Systèmes de détection de proximité (CAS - Collision Avoidance System).",
      "Caméras 360° et radars de recul.",
      "Limiteurs de vitesse automatiques par zone."
    ],
    "laws": [
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)",
      "Loi 65-99 formant Code du travail"
    ],
    "criticalRisks": [
      {
        "title": "Heurt piéton/engin",
        "description": "Écrasement souvent mortel."
      },
      {
        "title": "Collision engin/engin",
        "description": "Choc frontal ou latéral."
      },
      {
        "title": "Perte de contrôle",
        "description": "Défaillance de freinage en rampe."
      }
    ],
    "goldenRules": [
      "Établir un contact visuel et confirmation radio avant d'approcher un engin.",
      "Interdiction de circuler dans les zones de chargement sans autorisation.",
      "Respecter les zones d'exclusion et les refuges pietons."
    ],
    "didYouKnow": "Le conducteur d'un chargeur (LHD) a une visibilité limitée sur les côtés et à l'arrière.",
    "motsCles": [
      "Roulage",
      "Engins lourds",
      "Priorité piéton",
      "Angles morts",
      "Refuges piétons",
      "Contact radio"
    ],
    "conclusion": "En galerie, la vigilance sur le roulage ne pardonne aucune distraction : faites-vous voir avant de vous engager.",
    "legalBaseIds": [
      "L2",
      "L6"
    ],
    "quiz": [
      {
        "question": "Quels engins de chargement Hydromines utilise-t-il au fond ?",
        "options": [
          "Des camions de chantier de surface",
          "Des chargeuses souterraines ST2D, ST2G, ST7",
          "Des tracteurs agricoles"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un engin arrive dans la galerie où tu marches. Que fais-tu ?",
        "options": [
          "Je continue au milieu de la galerie",
          "Je me mets dans la niche, lampe vers le conducteur, et j'attends son signal",
          "Je me colle contre la paroi"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Que doit faire un piéton avant de croiser un engin ?",
        "options": [
          "Courir",
          "Attendre le contact visuel/radio et l'arrêt de l'engin",
          "Passer vite"
        ],
        "correctAnswer": 1
      },
      {
        "question": "À quoi sert le contact visuel avec le conducteur ?",
        "options": [
          "À rien",
          "À être sûr qu'il t'a vu avant de bouger",
          "À le saluer"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Quelle distance garder derrière un engin en mouvement ?",
        "options": [
          "Le plus près possible",
          "La distance fixée par le plan de circulation du site",
          "Aucune règle"
        ],
        "correctAnswer": 1
      },
      {
        "question": "En rampe, le dépassement est...",
        "options": [
          "Autorisé",
          "Strictement interdit",
          "Autorisé si on est pressé"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Que signifie CAS ?",
        "options": [
          "Collision Avoidance System",
          "Car And Speed",
          "Control Air System"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Le klaxon est utilisé...",
        "options": [
          "Pour dire bonjour",
          "Avant chaque démarrage et aux intersections",
          "Jamais"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un refuge piéton sert à...",
        "options": [
          "Dormir",
          "Se protéger lors du passage d'un engin",
          "Ranger des outils"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le conducteur doit-il porter sa ceinture ?",
        "options": [
          "Facultatif en mine",
          "Obligatoire en tout temps",
          "Si il veut"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET7",
    "category": "Sécurité Électrique",
    "title": "Consignation Énergétique (LOTO)",
    "introduction": "Le LOTO (Lock-Out Tag-Out) sauve des vies lors de la maintenance en empêchant le redémarrage accidentel des machines.",
    "fullSensitisation": {
      "risks": [
        "Électrocution lors de l'entretien des jumbo ou ST2D.",
        "Démarrage accidentel d'un ventilateur en cours de maintenance.",
        "Libération de pression hydraulique résiduelle sur un flexible.",
        "Mouvement imprévu d'une partie mécanique mobile."
      ],
      "prevention": [
        "Procédure LOTO : Une personne = Un cadenas = Une clé.",
        "Vérification d'absence de tension (VAT) systématique, par une personne habilitée.",
        "Cadenassage au point source uniquement.",
        "Signalisation claire sur le point de consignation."
      ],
      "kpis": [
        {
          "label": "Cadenas distribués",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Audits LOTO",
          "value": "À mesurer sur site"
        },
        {
          "label": "Accidents énergie",
          "value": "Objectif : 0"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - CONSIGNATION LOTO. \n\n1. ESPRIT DE SÉCURITÉ : La puissance des machines doit être maîtrisée. Chez Hydromines, on ne confie jamais sa vie au hasard ou à la parole d'un collègue, on cadenasse. \n\n2. LES RISQUES : Démarrage intempestif pendant une intervention, libération de pression hydraulique ou choc électrique. Les conséquences sont l'écrasement ou l'électrocution. \n\n3. PRÉVENTION : Procédure LOTO stricte. Isoler, Cadenasser, Vérifier (VAT). Votre cadenas est personnel, un homme = un cadenas = une clé. \n\n4. EN CAS D'EXPOSITION : Si vous oubliez votre cadenas ou perdez votre clé, n'intervenez pas. Prévenez la supervision pour une procédure de déconsignation d'urgence. Ne bricolez jamais sans sécurité.",
      "speechDarija": "وقت السلامة هيدرومين - لكونسينياسيون LOTO. \n\n1. روح السلامة: القوة د الماشين خاص نتحكمو فيها. فـ هيدرومين، ماتيقش فـ الهضرة د الصاحب، دير الكادينا ديالك. \n\n2. الخطر: لـ ماشين تدماري و نتا خدام، لـ بريسيون د الزيت ولا الضو. يقدر يكون السحق ولا الصدمة بـ الضو. \n\n3. الوقاية: الطريقة د LOTO باينة. قطع، سد بـ الكادينا، وشيكي (VAT). الكادينا ديالك بوحدك. \n\n4. إلى كان الخطر: إلى نسيتي الكادينا ولا ضيعتي الساروت، ماتفتحش لـ ماكينة. علم الشاف باش يديرو لـ ريجنس. ماتلاعبش مع الخطر."
    },
    "summary": "Le cadenas est votre assurance vie. Ne travaillez jamais sur une machine qui n'est pas à l'arrêt sécurisé.",
    "technology": [
      "Dispositifs de blocage universels pour vannes et disjoncteurs.",
      "Mobiles de consignation avec QR code.",
      "Cadenas de haute sécurité avec clés non duplicables."
    ],
    "laws": [
      "Loi 65-99 formant Code du travail",
      "Décret n° 2-12-236 du 25 novembre 2013 (appareils et machines, vérifications périodiques)"
    ],
    "criticalRisks": [
      {
        "title": "Redémarrage intempestif",
        "description": "Pincement ou écrasement du technicien."
      },
      {
        "title": "Décharge résiduelle",
        "description": "Choc électrique même après coupure."
      },
      {
        "title": "Projection de fluide",
        "description": "Pression hydraulique non libérée."
      }
    ],
    "goldenRules": [
      "Une personne = Un cadenas = Une clé.",
      "Vérifier systématiquement l'absence de tension (VAT) ou de pression.",
      "Ne jamais confier son cadenas à un tiers."
    ],
    "didYouKnow": "Une consignation incomplète est une cause connue d'accidents graves : on consigne, on cadenasse, on vérifie l'absence d'énergie.",
    "motsCles": [
      "Consignation LOTO",
      "Cadenas de sécurité",
      "Séparation des énergies",
      "VAT",
      "Mise à zéro"
    ],
    "conclusion": "Un cadenas LOTO posé à votre nom est le seul garant absolu qu'aucune énergie résiduelle ne vous surprendra.",
    "legalBaseIds": [
      "L6",
      "L9_VGP"
    ],
    "quiz": [
      {
        "question": "Qui doit retirer le cadenas de consignation ?",
        "options": [
          "Le chef",
          "La personne qui l'a posé",
          "L'électricien"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Après la coupure et le cadenassage, l'étape suivante est...",
        "options": [
          "Vérifier l'absence d'énergie (essai de démarrage à vide, VAT par une personne habilitée)",
          "Prendre une photo",
          "Partir manger"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Le LOTO s'applique à...",
        "options": [
          "L'élec seulement",
          "Toutes les énergies",
          "Gros engins seulement"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Une consigne LOTO doit comporter...",
        "options": [
          "Un cadenas et une étiquette de signalisation",
          "Uniquement un scotch",
          "Rien"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Puis-je utiliser le cadenas d'un collègue ?",
        "options": [
          "Oui",
          "Non, c'est strictement personnel",
          "Si il est absent"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Où garde-t-on la clé du cadenas LOTO ?",
        "options": [
          "Sur la machine",
          "Dans sa poche",
          "Au bureau"
        ],
        "correctAnswer": 1
      },
      {
        "question": "VAT signifie...",
        "options": [
          "Vérification Absence de Tension",
          "Volume Air Total",
          "Vitesse Auto"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Une énergie résiduelle peut être...",
        "options": [
          "Un condensateur chargé",
          "Une pression d'huile",
          "Les deux"
        ],
        "correctAnswer": 2
      },
      {
        "question": "Si je perds ma clé, j'utilise...",
        "options": [
          "Une meuleuse en cachette",
          "La procédure de bris de cadenas officielle",
          "Un marteau"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le LOTO est obligatoire pour...",
        "options": [
          "La maintenance",
          "Le nettoyage",
          "Les deux"
        ],
        "correctAnswer": 2
      }
    ]
  },
  {
    "id": "ET8",
    "category": "Sécurité Électrique",
    "title": "Risques Électriques Souterrains",
    "introduction": "L'humidité et le confinement des mines souterraines amplifient le risque d'électrisation et d'incendie électrique.",
    "fullSensitisation": {
      "risks": [
        "Choc électrique sur les câbles souples blessés par les ST2G.",
        "Incendie de coffret par infiltration d'humidité.",
        "Court-circuit sur les pompes d'exhaure et leurs câbles.",
        "Explosion de transformateur en galerie confinée."
      ],
      "prevention": [
        "Suspension systématique des câbles en galerie.",
        "Contrôle de l'isolement des équipements mobiles.",
        "Prises et coffrets étanches, à l'indice de protection (IP) prescrit pour le fond.",
        "Mise à la terre vérifiée de toutes les carcasses."
      ],
      "kpis": [
        {
          "label": "Défauts isolements",
          "value": "À mesurer sur site"
        },
        {
          "label": "Contrôles câbles faits",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Pannes électriques",
          "value": "À mesurer sur site"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - ÉLECTRICITÉ ET HUMIDITÉ. \n\n1. ESPRIT DE SÉCURITÉ : La rigueur électrique est le socle de notre sécurité. Chez Hydromines, nous traitons chaque câble comme une source potentielle de danger mortel nécessitant un respect total du matériel. \n\n2. LES RISQUES : L'humidité souterraine transforme tout défaut d'isolation en piège d'électrocution. Un câble au sol écrasé par un engin peut mettre sous tension une pièce métallique ou une flaque. \n\n3. PRÉVENTION : Suspension systématique des câbles souples. Inspection visuelle avant branchement. Étanchéité absolue des coffrets. \n\n4. EN CAS D'EXPOSITION : Si vous voyez un arc électrique ou un câble fumant, ne vous approchez pas ! Alertez immédiatement les électriciens et barrez la zone. L'électricité ne pardonne pas, soyez vigilants.",
      "speechDarija": "وقت السلامة هيدرومين - الضو والرطوبة. \n\n1. روح السلامة: النظام فـ الضو هو الأساس د السلامة ديالنا. فـ هيدرومين، أي سلك خاصك تحترمو بزاف باش تولي مزيان. \n\n2. الخطر: الما مع الضو خطير بزاف. سلك فـ الأرض يقدر يتقطع بـ شي ماشين ويقتل شي واحد. \n\n3. الوقاية: علّق السلوكة ضروري. شوف مزيان قبل ما تبرانشي. سد لـ بواطات د الضو مزيان. \n\n4. إلى كان الخطر: إلى شفتي الضو كيطير ولا الريحة د الحراق، ماتقربش! عيط لـ لكتريسيان دغيا وسد البلاصة. الضو مافيهش الغلاط."
    },
    "summary": "L'électricité au fond demande une étanchéité parfaite. L'humidité transformée en conducteur est notre pire ennemi.",
    "technology": [
      "Relais de protection numériques.",
      "Caméras thermographiques pour tableaux.",
      "Câbles armés haute résistance."
    ],
    "laws": [
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)",
      "Loi 65-99 formant Code du travail"
    ],
    "criticalRisks": [
      {
        "title": "Électrocution",
        "description": "Contact direct avec un câble dénudé."
      },
      {
        "title": "Arc électrique",
        "description": "Brûlures graves et projection de métal fondu."
      },
      {
        "title": "Incendie",
        "description": "Surchauffe d'un câble ou d'un transformateur."
      }
    ],
    "goldenRules": [
      "Ne jamais manipuler de coffrets électriques avec les mains mouillées.",
      "Signaler toute gaine de câble endommagée immédiatement.",
      "Respecter les distances de sécurité autour des postes de transformation."
    ],
    "didYouKnow": "Les installations électriques souterraines doivent rester étanches et correctement mises à la terre.",
    "motsCles": [
      "Risque électrique",
      "Mise à la terre",
      "Coffrets étanches",
      "Basse tension",
      "Habilitation électrique"
    ],
    "conclusion": "L'électricité au fond exige un respect absolu : matériel étanche et contrôle de l'isolement protègent des chocs électriques.",
    "legalBaseIds": [
      "L2",
      "L6"
    ],
    "quiz": [
      {
        "question": "Quel matériel électrique utilise-t-on au fond, en milieu humide ?",
        "options": [
          "Du matériel de bureau",
          "Du matériel étanche, à l'indice IP prescrit pour le fond",
          "Du matériel réparé au scotch"
        ],
        "correctAnswer": 1
      },
      {
        "question": "En cas d'incendie électrique, j'utilise...",
        "options": [
          "De l'eau",
          "Extincteur CO2/Poudre",
          "Couverture"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La mise à la terre sert à...",
        "options": [
          "Économiser",
          "Protéger les personnes",
          "Stabiliser"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un câble \"blessé\" présente un risque de...",
        "options": [
          "Fuite d'eau",
          "Électrisation/Court-circuit",
          "Rien"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le différentiel coupe le courant en cas de...",
        "options": [
          "Surcharge",
          "Fuite à la terre",
          "Bruit"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Peut-on travailler sur un tableau sous tension sans habilitation ?",
        "options": [
          "Oui",
          "Non, jamais",
          "Si on fait gaffe"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La couleur standard de la terre est...",
        "options": [
          "Bleu",
          "Vert/Jaune",
          "Rouge"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un arc électrique peut atteindre quel degré ?",
        "options": [
          "100°C",
          "plus de 3000°C",
          "500°C"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le transformateur au fond doit être...",
        "options": [
          "À l'huile inflammable",
          "Sec ou à diélectrique ininflammable",
          "En bois"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La distance de sécurité près de la HT est de...",
        "options": [
          "10cm",
          "Selon tension et balisage",
          "1km"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET9",
    "category": "Urgences",
    "title": "Prévention Incendie et Évacuation",
    "introduction": "L'incendie est l'un des pires dangers au fond : la fumée et le monoxyde de carbone tuent plus vite que les flammes. La protection, c'est détecter tôt et évacuer tôt vers l'air frais.",
    "fullSensitisation": {
      "risks": [
        "Asphyxie par les fumées et le monoxyde de carbone (CO) d'un feu d'engin, de pneu ou de câble.",
        "Fumée qui envahit la galerie et coupe l'itinéraire d'évacuation.",
        "Départ de feu sur engin : fuite d'huile ou de gasoil sur un moteur ou un turbo chaud.",
        "Alerte tardive : ni le fond ni la surface ne sont prévenus à temps."
      ],
      "prevention": [
        "Connaître avant la descente l'itinéraire d'évacuation et le point de rassemblement du secteur.",
        "Vérifier à la prise de poste l'extincteur et le système d'extinction de l'engin.",
        "Nettoyer les moteurs : aucune accumulation d'huile ni de poussière sur les parties chaudes.",
        "Aucun stockage d'huile, de bois ou de déchets combustibles hors des zones prévues."
      ],
      "kpis": [
        {
          "label": "Engins avec extincteur vérifié",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Exercices d'évacuation par site",
          "value": "Selon programme"
        },
        {
          "label": "Départs de feu",
          "value": "Objectif : 0"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - INCENDIE ET ÉVACUATION\n\n1. ESPRIT DE SÉCURITÉ (R-ROU7 D S-SEKURITÉ) : Au fond, un incendie ne laisse pas de temps. Chez Hydromines, chacun connaît son chemin de sortie avant de descendre, et personne n'hésite à donner l'alerte.\n\n2. LES RISQUES (L-KHATAR) : La fumée et le monoxyde de carbone (CO) tuent plus vite que les flammes. Ils voyagent avec l'air de ventilation et peuvent couper la galerie d'évacuation. Un feu d'engin part souvent d'une fuite d'huile ou de gasoil sur un moteur chaud.\n\n3. PRÉVENTION (L-WI7TAYA) : Repérez chaque jour l'itinéraire d'évacuation et le point de rassemblement. À la prise de poste, vérifiez l'extincteur et le système d'extinction de l'engin. Nettoyez les moteurs et signalez toute fuite.\n\n4. EN CAS D'EXPOSITION (ILA KAN L-KHATAR) : Au premier signe de fumée : alertez le chef de poste, arrêtez les engins, évacuez sans courir vers l'entrée d'air frais par l'itinéraire connu. Ne revenez jamais chercher du matériel. Se baisser ne protège pas du CO : seule la sortie vers l'air frais protège.",
      "speechDarija": "وقت السلامة هيدرومين - العافية والخروج\n\n1. روح السلامة: فـ القاع، العافية ما كتعطيش الوقت. فـ هيدرومين، كل واحد كيعرف الطريق ديال الخروج قبل ما يهبط، وحتى واحد ما كيتردد يعطي الإنذار.\n\n2. الخطر: الدخان والكاز CO كيقتلو قبل من العافية. كيمشيو مع الهوا د الفونتيلاسيون ويقدرو يسدو الغاليري لي غادي تخرج منها. العافية د الماشين بزاف ديال المرات كتبدا من الزيت ولا المازوط لي كيقطر على موطور سخون.\n\n3. الوقاية: عقل كل نهار على طريق الخروج وبلاصة التجمع. فـ بداية البوسط، شوف الطفاية والسيستيم ديال الطفي فـ الماشين. نقي الموطورات وعلم بأي زيت كيقطر.\n\n4. إلى كان الخطر: أول ما تشوف ولا تشم الدخان: علم الشاف دو بوست، وقف الماشينات، وخرج بلا ما تجري جهة الهوا النقي من الطريق لي كتعرف. ما ترجعش تجيب حتى حاجة. الحنية ما كتحميكش من CO: غير الخروج للهوا النقي هو لي كيحميك."
    },
    "summary": "Au premier signe de fumée : on alerte, on arrête les engins, on évacue vers l'entrée d'air par l'itinéraire du plan. Chaque minute compte.",
    "technology": [
      "Systèmes d'extinction automatique sur engins (type Ansul).",
      "Extincteurs à poudre aux points fixes et sur les engins.",
      "Détection du CO par les détecteurs portatifs."
    ],
    "laws": [
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)",
      "Organisation des secours et du sauvetage sous terre (référence à confirmer)"
    ],
    "criticalRisks": [
      {
        "title": "Asphyxie par les fumées",
        "description": "Le CO et la fumée se propagent avec l'air de ventilation."
      },
      {
        "title": "Itinéraire coupé",
        "description": "La fumée bloque la galerie d'évacuation."
      },
      {
        "title": "Feu d'engin",
        "description": "Huile ou gasoil sur un moteur chaud."
      }
    ],
    "goldenRules": [
      "Connaître l'itinéraire d'évacuation et le point de rassemblement avant la descente.",
      "Au premier signe de fumée : alerter, arrêter les engins, évacuer vers l'entrée d'air.",
      "Signaler toute fuite d'huile ou de gasoil sur un engin chaud."
    ],
    "didYouKnow": "Le CO a presque la même densité que l'air : il se mélange à l'air et suit la ventilation. Se baisser ne protège pas du CO ; seule l'évacuation vers l'air frais protège.",
    "motsCles": [
      "Prévention incendie",
      "Évacuation",
      "Entrée d'air",
      "Point de rassemblement",
      "Extincteur"
    ],
    "conclusion": "Face au feu au fond, ce qui sauve, c'est l'alerte immédiate et l'évacuation vers l'air frais par l'itinéraire connu de tous.",
    "legalBaseIds": [
      "L2",
      "L11_Secours"
    ],
    "quiz": [
      {
        "question": "Première action quand tu vois ou sens de la fumée ?",
        "options": [
          "Continuer le travail",
          "Alerter le chef de poste et évacuer vers l'entrée d'air",
          "Chercher seul la source"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Vers où évacue-t-on en cas de fumée ?",
        "options": [
          "Vers le front de taille",
          "Vers l'entrée d'air frais, par l'itinéraire du plan d'évacuation",
          "Vers n'importe quelle galerie"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Peut-on se protéger du CO en se baissant ?",
        "options": [
          "Oui, il monte toujours",
          "Non : il se mélange à l'air, il faut évacuer",
          "Oui, il reste au sol"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un pneu qui a fortement chauffé peut...",
        "options": [
          "Être manipulé tout de suite",
          "Exploser plusieurs heures après : on s'éloigne et on balise",
          "Refroidir en deux minutes"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le système \"Ansul\" sur un engin est...",
        "options": [
          "Une radio",
          "Un système fixe d'extinction incendie",
          "Une climatisation"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Avant la descente, chaque mineur doit connaître...",
        "options": [
          "Le menu de la cantine",
          "L'itinéraire d'évacuation et le point de rassemblement",
          "Le numéro de série de l'engin"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Ton engin prend feu et tu ne l'éteins pas en quelques secondes. Que fais-tu ?",
        "options": [
          "Tu insistes avec l'extincteur",
          "Tu coupes le moteur si possible, tu t'éloignes et tu alertes",
          "Tu le déplaces vers le puits"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Quel extincteur sur un feu de moteur diesel ?",
        "options": [
          "Un seau d'eau",
          "Un extincteur à poudre ou le système fixe de l'engin",
          "Du sable mouillé"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Au fond, le danger principal d'un incendie est...",
        "options": [
          "La chaleur seule",
          "Les fumées et le CO transportés par la ventilation",
          "Le bruit"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le point de rassemblement est indiqué par...",
        "options": [
          "La signalisation du plan d'évacuation",
          "Rien",
          "Un cri"
        ],
        "correctAnswer": 0
      }
    ]
  },
  {
    "id": "ET10",
    "category": "Géotechnique",
    "title": "Travaux en Puits et Cheminées",
    "introduction": "Les travaux verticaux présentent des risques de chutes de hauteur et de chute d'objets accrus.",
    "fullSensitisation": {
      "risks": [
        "Chute mortelle dans une cheminée de retour d'air.",
        "Chute d'objets lors du montage de la cheminée 9m².",
        "Rupture de câble sur le treuil de service.",
        "Anoxie en fond de puits par manque d'aérage secondaire."
      ],
      "prevention": [
        "Port du harnais avec double ancrage certifié.",
        "Balisage physique strict en bas des cheminées.",
        "Communication radio bidirectionnelle permanente.",
        "Inspection quotidienne des signaux et câbles."
      ],
      "kpis": [
        {
          "label": "Audits harnais OK",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Ancrages testés",
          "value": "À mesurer sur site"
        },
        {
          "label": "Incidents vide",
          "value": "Objectif : 0"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - TRAVAUX EN PUITS ET CHEMINÉES\n\n1. ESPRIT DE SÉCURITÉ : Chez Hydromines, la verticalité de nos travaux nous impose de ne faire aucun compromis avec le vide. Un harnais n'est pas un accessoire, c'est ce qui vous relie à la vie.\n\n2. LES RISQUES : Travailler dans les puits ou les cheminées de retour d'air comporte deux risques majeurs de décès : la chute mortelle de hauteur d'un travailleur et la chute d'objets percutant à grande vitesse les collègues en bas de la cheminée.\n\n3. PRÉVENTION : Le port du harnais avec double ancrage certifié est obligatoire. Balisez systématiquement et de manière physique la zone d'exclusion au pied de la cheminée en cours d'activité. Utilisez toujours des lignes de vie de sécurité.\n\n4. EN CAS D'EXPOSITION : Si vous constatez la chute d'un collègue retenu par son harnais ou la rupture d'un équipement vertical, suspendez immédiatement les travaux, n'improvisez aucun sauvetage et déclenchez l'alerte treuilliste et PC Secours.",
      "speechDarija": "وقت السلامة هيدرومين - الخدمة فـ لبيار والخلا. \n\n1. روح السلامة: الخلا مافيهش الغلاط. فـ هيدرومين، كنكونو مربوطين ومحميين لأن كل روح غالية علينا فـ لمناجم ديالنا. \n\n2. الخطر: تساقط الأحجار فـ لبير ولا الحجر لي كيطيح على الخدامة لتحت. الكابل د لْتْروي (treuil) يقدر يتقطع ويوقع ما لا يحمد عقباه. \n\n3. الوقاية: لْهَرْنِي (harnais) ضروري يكون مزير ومأنكري مزيان. الباليزاج لتحت ضروري يكون مقاد باش حتى واحد مايقرب لِزُون د الخطر. \n\n4. إلى كان الخطر: إلى شفتي شي كابل عيان ولا مسمعتيش الشوفور د لْتْروي، وقف كلشي! ما رابطش راسك، ما راكش خدام. ربط راسك تعيش سالم."
    },
    "summary": "Le vide ne pardonne pas. Chaque geste en puits doit être sécurisé par un double ancrage et une communication parfaite avec le treuilliste.",
    "technology": [
      "Treuils à commande numérique sécurisée.",
      "Câbles en acier galvanisé haute résistance avec contrôle magnétographique.",
      "Dispositifs antichute (Stop-chute) à rappel automatique."
    ],
    "laws": [
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)",
      "Prescriptions d'hygiène et de sécurité des chantiers souterrains (référence à confirmer)"
    ],
    "criticalRisks": [
      {
        "title": "Chute de personne",
        "description": "Accident gravissime dans le vide."
      },
      {
        "title": "Chute d'objets",
        "description": "Effet de \"balle de fusil\" en bas du puits."
      },
      {
        "title": "Défaillance treuil",
        "description": "Perte de contrôle de la cage ou du skip."
      }
    ],
    "goldenRules": [
      "Harnais de sécurité attaché à un point d'ancrage certifié.",
      "Porter une jugulaire sur son casque lors des travaux verticaux.",
      "Zone d'exclusion balisée en bas de la cheminée."
    ],
    "didYouKnow": "Les signaux entre le préposé et le machiniste du treuil sont codifiés et connus de tous avant le travail.",
    "motsCles": [
      "Puits de mine",
      "Cheminées",
      "Ligne de vie verticale",
      "Harnais antichute",
      "Signalisation treuilliste"
    ],
    "conclusion": "En puits et cheminées, le risque vertical impose un harnais double longe verrouillé à chaque étape de la progression.",
    "legalBaseIds": [
      "L2",
      "L8"
    ],
    "quiz": [
      {
        "question": "Quelle est la protection maximale contre les chutes d'objets en puits ?",
        "options": [
          "Un chapeau de fer",
          "Balisage et fermeture des accès inférieurs lors des travaux",
          "Crier fort"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Quand le harnais est-il obligatoire en puits ou en cheminée ?",
        "options": [
          "À partir de 10 m seulement",
          "Dès qu'il y a un risque de chute dans le vide",
          "Jamais si on fait attention"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le \"parachute\" d'une cage sert à...",
        "options": [
          "Voler",
          "Arrêter la cage en cas de rupture de câble",
          "Faire joli"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un câble de treuil doit être inspecté...",
        "options": [
          "Une fois par an",
          "Chaque jour (Visuel) et hebdo (Détaillé)",
          "Jamais"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La communication avec le treuilliste se fait par...",
        "options": [
          "Signaux sonores/lumineux codifiés",
          "Sifflement",
          "Gestes"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Où ancre-t-on son harnais ?",
        "options": [
          "Sur un tuyau",
          "Sur un point d'ancrage certifié",
          "Sur son collègue"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La \"jugulaire\" sert à...",
        "options": [
          "Tenir chaud",
          "Garder le casque sur la tête en cas de chute",
          "Rien"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Avant d'entrer en fond de puits, on vérifie...",
        "options": [
          "La t°",
          "L'aérage (gaz)",
          "Si il y a du réseau"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un objet qui tombe de 100m de haut...",
        "options": [
          "Devient inoffensif",
          "Acquiert une énergie mortelle",
          "Flotte"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le préposé aux signaux est...",
        "options": [
          "Le chef de mine",
          "Une personne désignée et formée",
          "Le chauffeur de bus"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET11",
    "category": "Maintenance",
    "title": "VGP et Maintenance des Équipements Critiques",
    "introduction": "Une machine mal entretenue est un accident qui attend son heure. Les VGP assurent l'intégrité des fonctions de sécurité.",
    "fullSensitisation": {
      "risks": [
        "Rupture de flexible sur le ST7 (Huile sous haute pression).",
        "Défaillance des freins sur le ST2G en rampe.",
        "Incendie moteur par accumulation de poussières de silice.",
        "Instabilité de la machine lors d'un levage au garage."
      ],
      "prevention": [
        "Vérification journalière des niveaux et des fuites.",
        "Remplacement préventif des flexibles selon les heures.",
        "Nettoyage des moteurs selon le plan de maintenance : aucune accumulation d'huile ni de poussière.",
        "Calage sécurisé par chandelles certifiées uniquement."
      ],
      "kpis": [
        {
          "label": "Dispo ST2D/G/7",
          "value": "À mesurer sur site"
        },
        {
          "label": "Check-lists faites",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Flexibles changés",
          "value": "À mesurer sur site"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - VGP ET FIABILITÉ DES ENGINS\n\n1. ESPRIT DE SÉCURITÉ : Chez Hydromines, la fiabilité de nos machines est le premier rempart pour notre sécurité. Un équipement bien entretenu est le signe d'un mineur professionnel qui respecte sa vie et celle des autres.\n\n2. LES RISQUES : Travailler avec des engins comme le ST7 ou le ST2D comporte des risques critiques : la rupture de flexibles hydrauliques sous haute pression, la défaillance des freins en rampe ou l'incendie moteur par fuite d'huile.\n\n3. PRÉVENTION : Réalisez scrupuleusement la check-list \"Prise de Poste\" chaque matin. Toute fuite ou anomalie doit être signalée immédiatement au garage. Utilisez toujours des chandelles certifiées lors des interventions mécaniques de calage.\n\n4. EN CAS D'EXPOSITION : Si un flexible hydraulique éclate ou qu'une alarme rouge moteur s'allume, arrêtez immédiatement l'engin, coupez le contact, évacuez la cabine et barrez la zone. Ne tentez jamais de boucher une fuite sous pression avec vos mains.",
      "speechDarija": "وقت السلامة هيدرومين - الصيانة الوقائية والآليات الكريتيك\n\n1. روح السلامة: فـ هيدرومين، لـ مكاين لي مقادين هوما الساس د السلامة ديالنا. الصيانة د لـ ماتيريل كتخلينا نخدمو وحنا هانيين ونوليو لـ ديورنا سالميين.\n\n2. الخطر: الماكينة إلا ما مقاداش يقدر يتقطع شي فليكسيبل د الزيت بـ بريسيون طالعة بزاف (يدير جروح صعيبة والفتق)، ولا يتقطعو لـ فران فـ الطلعة ولا تشعل العافية فـ الموتور.\n\n3. الوقاية: دير تشيك-ليست د الماكينة ديالك كل صباح بلا عجز. أي فويت ولا مشكل، علم الميكانيسيان فـ لـ بلاصة. الماكينة خاص تـ كالّا بـ شانديل معتمدين قبل الخدمة.\n\n4. إلى كان الخطر: إلا تفركع شي فليكسيبل ولا شعل ضو كحل فـ الطابلو، سكت الطوموبيل ديريكت، اخرج وسد البلاصة. ماتقيسش الزيت لي مشنوقة بـ يديك بـ المرة."
    },
    "summary": "La sécurité commence à l'atelier. Un engin fiable est le premier outil de prévention.",
    "technology": [
      "Capteurs de diagnostic embarqués (CANbus).",
      "Systèmes de graissage centralisé.",
      "Analyses d'huile prédictives."
    ],
    "laws": [
      "Loi 65-99 formant Code du travail",
      "Décret n° 2-12-236 du 25 novembre 2013 (appareils et machines, vérifications périodiques)"
    ],
    "criticalRisks": [
      {
        "title": "Rupture mécanique",
        "description": "Vérins, flexibles ou articulations défaillants."
      },
      {
        "title": "Incendie machine",
        "description": "Court-circuit ou fuite d'huile sur point chaud."
      },
      {
        "title": "Écrasement en atelier",
        "description": "Instabilité de la machine lors du levage."
      }
    ],
    "goldenRules": [
      "Ne jamais intervenir sur une machine en marche ou sous pression.",
      "Utiliser exclusivement des chandelles certifiées pour le calage.",
      "Réaliser la check-list \"Prise de Poste\" scrupuleusement."
    ],
    "didYouKnow": "Au Maroc, le décret n° 2-12-236 du 25 novembre 2013 encadre l'utilisation des appareils et machines et leurs vérifications périodiques.",
    "motsCles": [
      "VGP",
      "Visite périodique",
      "Maintenance critique",
      "Freinage engin",
      "Check-list de prise"
    ],
    "conclusion": "Une VGP rigoureuse et une check-list de prise en main éliminent les défaillances mécaniques avant le démarrage.",
    "legalBaseIds": [
      "L6",
      "L9_VGP"
    ],
    "quiz": [
      {
        "question": "Que signifie VGP ?",
        "options": [
          "Vitesse Grande Précision",
          "Vérification Générale Périodique",
          "Volume Gaz Pur"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Avant d'ouvrir un circuit hydraulique, on doit...",
        "options": [
          "Casser le flexible",
          "Libérer la pression résiduelle",
          "Arroser"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le calage d'un engin se fait avec...",
        "options": [
          "Des briques",
          "Des chandelles/cales certifiées",
          "Rien"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La fuite d'huile sur un moteur chaud risque...",
        "options": [
          "Le feu",
          "Rien",
          "De lubrifier"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Un flexible hydraulique doit être changé si...",
        "options": [
          "Il est sale",
          "Tresse métallique apparente ou hernie",
          "Jamais"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Une check-list prise de poste sert à...",
        "options": [
          "Perdre du temps",
          "Détecter les anomalies avant usage",
          "Faire joli"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Les freins d'un LHD sont testés...",
        "options": [
          "Chaque mois",
          "Au début de chaque poste",
          "Quand ça glisse"
        ],
        "correctAnswer": 1
      },
      {
        "question": "L'azote dans un accumulateur est...",
        "options": [
          "Inoffensif",
          "Sous pression dangereuse",
          "Liquide"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La VGP des engins de levage est...",
        "options": [
          "Optionnelle",
          "Obligatoire par la loi",
          "Pour le fun"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un pneu brûlant peut exploser après...",
        "options": [
          "2 secondes",
          "Plusieurs heures (effet retardé)",
          "Midi"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET12",
    "category": "Opérations",
    "title": "Surveillance du Pompage et de l'Exhaure",
    "introduction": "Sur SMI et Ouansimi, des travailleurs Hydromines sont désignés pour surveiller le pompage et l'évacuation de l'eau. Ils n'installent rien : ils contrôlent, ils notent, ils alertent.",
    "fullSensitisation": {
      "risks": [
        "Montée rapide de l'eau dans un puisard si une pompe s'arrête ou se bouche.",
        "Électrisation près des pompes, des câbles et des armoires en zone mouillée.",
        "Glissade, chute ou noyade près d'un puisard mal protégé.",
        "Travail isolé : malaise ou accident sans témoin pendant une ronde."
      ],
      "prevention": [
        "Faire les rondes prévues et noter les niveaux, la marche des pompes et les anomalies.",
        "Ne jamais toucher une armoire, un câble ou une pompe : signaler au service du donneur d'ordre.",
        "Rester à distance du bord des puisards ; garde-corps et éclairage en place.",
        "Garder le contact radio avec le chef de poste pendant toute la ronde."
      ],
      "kpis": [
        {
          "label": "Rondes de surveillance réalisées",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Anomalies signalées et suivies",
          "value": "À suivre"
        },
        {
          "label": "Alerte en cas de montée d'eau",
          "value": "Immédiate"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - SURVEILLANCE DU POMPAGE ET DE L'EXHAURE\n\n1. ESPRIT DE SÉCURITÉ (R-ROU7 D S-SEKURITÉ) : Sur SMI et Ouansimi, nos surveillants de pompage protègent tout le chantier. Leur règle : surveiller, noter, alerter. Ils n'installent rien et ne réparent rien.\n\n2. LES RISQUES (L-KHATAR) : Une pompe arrêtée fait monter l'eau vite. Près des pompes et des armoires, l'eau et l'électricité tuent. Le bord d'un puisard est glissant. Seul pendant la ronde, un malaise peut passer inaperçu.\n\n3. PRÉVENTION (L-WI7TAYA) : Faites toutes les rondes prévues et notez les niveaux, la marche des pompes et les anomalies. Ne touchez jamais une armoire, un câble ou une pompe. Restez loin du bord des puisards. Gardez le contact radio pendant toute la ronde.\n\n4. EN CAS D'EXPOSITION (ILA KAN L-KHATAR) : Si l'eau monte anormalement, si une pompe s'arrête ou si une venue d'eau apparaît, éloignez-vous de la zone et alertez immédiatement le chef de poste. N'essayez jamais de redémarrer ou de réparer vous-même.",
      "speechDarija": "وقت السلامة هيدرومين - مراقبة الضخ وخروج الما\n\n1. روح السلامة: فـ SMI وأوانسيمي، الخدامة ديالنا لي كيراقبو الضخ كيحميو الشانطي كامل. القاعدة ديالهم: راقب، كتب، علم. ما كيركبو والو وما كيصلحو والو.\n\n2. الخطر: إلى وقفات شي بومبا، الما كيطلع بالزربة. حدا البومبات والأرموارات، الما مع الضو كيقتل. الحاشية ديال البويزار كتزلق. وإلى كنتي بوحدك فـ الدورة، يقدر يطرا ليك شي حاجة وحتى واحد ما يعيق.\n\n3. الوقاية: دير كاع الدورات لي مطلوبة وكتب مستوى الما، واش البومبات خدامين، وأي مشكل. عمرك ما تقيس أرموار ولا كابل ولا بومبا. بعد على الحاشية د البويزار. خلي الراديو خدام مع الشاف دو بوست طول الدورة.\n\n4. إلى كان الخطر: إلى الما طلع بزاف، ولا وقفات شي بومبا، ولا بان الما خارج من شي بلاصة، بعد من الزون وعلم الشاف دو بوست دغيا. عمرك ما تحاول تشعل البومبا ولا تصلحها بيديك."
    },
    "summary": "Le surveillant de pompage est les yeux du fond : il contrôle les niveaux et les pompes, il signale tout défaut, il n'intervient jamais lui-même sur une installation électrique ou mécanique.",
    "technology": [
      "Repères de niveau dans les puisards.",
      "Indicateurs de marche des pompes.",
      "Radio ou téléphone de fond pour l'alerte."
    ],
    "laws": [
      "Loi 33-13 relative aux mines",
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)",
      "Loi 36-15 relative à l'eau"
    ],
    "criticalRisks": [
      {
        "title": "Montée d'eau",
        "description": "Pompe arrêtée ou bouchée, niveau du puisard qui monte."
      },
      {
        "title": "Électrisation",
        "description": "Contact avec une installation électrique en zone mouillée."
      },
      {
        "title": "Chute au puisard",
        "description": "Bord glissant, protection absente ou abîmée."
      }
    ],
    "goldenRules": [
      "Je surveille et je signale : je n'interviens jamais sur une pompe ou une armoire.",
      "Toute montée anormale de l'eau est signalée immédiatement au chef de poste.",
      "Je garde le contact radio pendant toute la ronde."
    ],
    "didYouKnow": "Sur SMI et Ouansimi, le rôle d'Hydromines est la surveillance du pompage et de l'évacuation de l'eau : l'installation et la réparation des pompes relèvent du donneur d'ordre.",
    "motsCles": [
      "Exhaure",
      "Surveillance du pompage",
      "Puisard",
      "Ronde",
      "Alerte"
    ],
    "conclusion": "Un surveillant attentif qui signale tôt évite l'ennoyage des chantiers : surveiller, noter, alerter.",
    "legalBaseIds": [
      "L1",
      "L2",
      "L3_Water"
    ],
    "quiz": [
      {
        "question": "Quel est le rôle d'Hydromines dans l'exhaure sur SMI et Ouansimi ?",
        "options": [
          "Installer les pompes",
          "Surveiller le pompage et l'évacuation de l'eau, et signaler",
          "Réparer les armoires électriques"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Une pompe est arrêtée et le niveau monte. Que fais-tu ?",
        "options": [
          "J'ouvre l'armoire pour la redémarrer",
          "J'alerte immédiatement le chef de poste",
          "J'attends la fin du poste"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Peux-tu toucher un câble ou une armoire de pompe ?",
        "options": [
          "Oui, avec des gants",
          "Non, jamais : je signale au service concerné",
          "Oui, s'il n'y a pas d'eau"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Pendant la ronde, tu gardes...",
        "options": [
          "Le contact radio avec le chef de poste",
          "Ton téléphone éteint",
          "Ta radio au vestiaire"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Le puisard sert à...",
        "options": [
          "Boire",
          "Collecter l'eau avant pompage",
          "Stocker du matériel"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Près d'un puisard, le danger principal est...",
        "options": [
          "La chute ou la glissade",
          "Le froid seulement",
          "Aucun"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Que notes-tu pendant la ronde ?",
        "options": [
          "Rien",
          "Les niveaux, la marche des pompes et les anomalies",
          "Seulement l'heure de fin"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Une venue d'eau anormale au front doit être...",
        "options": [
          "Ignorée",
          "Signalée immédiatement au chef de poste",
          "Bouchée seul avec des sacs"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Une rigole bouchée provoque...",
        "options": [
          "Un air plus pur",
          "Des débordements et une dégradation des pistes",
          "Rien"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le séparateur d'hydrocarbures sert à...",
        "options": [
          "Retenir les huiles et graisses",
          "Produire de l'essence",
          "Pomper l'eau"
        ],
        "correctAnswer": 0
      }
    ]
  },
  {
    "id": "ET13",
    "category": "Opérations",
    "title": "Manutention Manuelle et Mécanique (Levage)",
    "introduction": "Les blessures au dos sont les plus fréquentes. Le levage mécanique mal dirigé peut être fatal.",
    "fullSensitisation": {
      "risks": [
        "Lésions dorsales lors du déplacement des pompes ou Split 1.7m.",
        "Chute de pièces lors de la maintenance des engins ST7.",
        "Écrasement des pieds par des blocs ou du matériel au sol.",
        "Accidents de levage lors du montage des ventilateurs."
      ],
      "prevention": [
        "Évaluer toute charge de plus de 15 kg ; au-delà de 25 kg, aide mécanique ou port à plusieurs (NF X35-109).",
        "Inspection obligatoire des élingues et manilles.",
        "Interdiction absolue de circuler sous une charge mobile.",
        "Port des chaussures de sécurité à embout renforcé."
      ],
      "kpis": [
        {
          "label": "Aides levage dispo",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Accidents manut.",
          "value": "Objectif : 0"
        },
        {
          "label": "EPI levage vérifiés",
          "value": "Objectif : 100 %"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - MANUTENTION ET LEVAGE\n\n1. ESPRIT DE SÉCURITÉ : Votre corps est votre outil de travail, préservez-le comme votre bien le plus précieux. Chez Hydromines, la force sans la technique n'est que fatigue et blessure.\n\n2. LES RISQUES : Hernies discales, écrasement des pieds par chute de pièces ou rupture d'élingue lors d'un levage mécanique.\n\n3. PRÉVENTION : Dos droit, jambes fléchies, charge contre le corps. Au-delà de 25 kg, aide mécanique ou port à plusieurs. Port constant des EPI (chaussures, gants).\n\n4. EN CAS D'EXPOSITION : Si une charge oscille ou si une élingue semble blessée, arrêtez tout ! N'essayez jamais de retenir une charge qui chute avec vos mains.",
      "speechDarija": "وقت السلامة هيدرومين - لمانوتينصيون ولـ ليفاج\n\n1. روح السلامة: الجسد ديالك هو الماتيرييل الغالي، تهلا فيه. فـ هيدرومين، القوة بلا طريقة هي غير التعب المرض.\n\n2. المخاطر: مرض الظهر (الهيرني)، الرجلين معصوين ولا التقطع د لـ يلينغ (élingue) فـ ليفاج.\n\n3. الوقاية: الظهر مسڭد والرجلين مطويين والثقل قريب من الجسد. إلى فات 25 كيلو، بالماشينة ولا بجوج. الصباط د السلامة ديما.\n\n4. حالة التعرض/الطوارئ: إلى الثقل بدا كيتحرك ولا شي يلينغ مقطوعة، حبس كلشي! ماتقييسش الثقل بـ يديك إلى بدا كيطيح."
    },
    "summary": "Votre dos a une mémoire. Chaque mauvaise posture se paie plus tard. Pour le levage, la rigueur est non négociable.",
    "technology": [
      "Exosquelettes passifs pour manutention.",
      "Ponts roulants télécommandés.",
      "Transmetteurs de charge sans fil."
    ],
    "laws": [
      "Loi 65-99 formant Code du travail"
    ],
    "criticalRisks": [
      {
        "title": "Lumbago / Hernie",
        "description": "Manutention manuelle lourde ou répétitive."
      },
      {
        "title": "Chute de charge",
        "description": "Rupture d'élingue ou mauvaise fixation."
      },
      {
        "title": "Écrasement",
        "description": "Personnel sous la charge suspendue."
      }
    ],
    "goldenRules": [
      "Jambes fléchies, dos droit, charge près du corps ; au-delà de 25 kg, aide mécanique.",
      "Interdiction absolue de passer sous une charge suspendue.",
      "Vérifier l'état des élingues et manilles avant chaque levage."
    ],
    "didYouKnow": "Une charge trop lourde ou mal tenue se manipule à plusieurs ou avec une aide de levage.",
    "motsCles": [
      "Manutention manuelle",
      "Ergonomie",
      "Postures de levage",
      "Levage mécanique",
      "Élingage"
    ],
    "conclusion": "Préservez votre corps : privilégiez les aides mécaniques et adoptez les bonnes postures pour chaque soulèvement.",
    "legalBaseIds": [
      "L6"
    ],
    "quiz": [
      {
        "question": "Comment porter un carton lourd ?",
        "options": [
          "Dos rond",
          "Dos droit, jambes pliées",
          "Avec un bras"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Une élingue usée doit être...",
        "options": [
          "Réparée",
          "Utilisée",
          "Détruite et remplacée"
        ],
        "correctAnswer": 2
      },
      {
        "question": "Avant levage, je vérifie...",
        "options": [
          "Poids et centre de gravité",
          "Météo",
          "Rien"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Peut-on passer sous une charge suspendue ?",
        "options": [
          "Oui vite",
          "Jamais",
          "Si on a un casque"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Selon la norme NF X35-109, quelle charge est jugée acceptable sans évaluation particulière ?",
        "options": [
          "50 kg",
          "15 kg",
          "5 kg"
        ],
        "correctAnswer": 1
      },
      {
        "question": "L'accessoire pour relier l'élingue au crochet ?",
        "options": [
          "Scotch",
          "Manille",
          "Clou"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un levage en mine se fait sur...",
        "options": [
          "Terrain mou",
          "Terrain stable et horizontal",
          "Une rampe"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Sur une élingue textile, la couleur indique...",
        "options": [
          "La marque",
          "La charge maximale d'utilisation (CMU)",
          "La date d'achat"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un TMS est...",
        "options": [
          "Trouble Musculo-Squelettique",
          "Travail Minier Sécurisé",
          "Total Mine Score"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Quand utiliser une aide mécanique (palan, chariot) ?",
        "options": [
          "Tout le temps si possible",
          "Quand on est fatigué",
          "Jamais"
        ],
        "correctAnswer": 0
      }
    ]
  },
  {
    "id": "ET14",
    "category": "Hygiène & Santé",
    "title": "Stockage et Manipulation des Produits Chimiques",
    "introduction": "Les huiles, graisses, résines et produits de traitement nécessitent un stockage sécurisé pour éviter les incendies et les contaminations.",
    "fullSensitisation": {
      "risks": [
        "Brûlures lors de la manipulation des résines de boulonnage.",
        "Intoxication par les vapeurs de solvants au garage.",
        "Incendie par stockage d'huiles près des zones de tir.",
        "Pollution des sols par fuite de fûts de graissage."
      ],
      "prevention": [
        "Étiquetage obligatoire de tous les contenants.",
        "Usage systématique de bacs de rétention.",
        "Port des gants en nitrile et lunettes de protection.",
        "Vérification des FDS avant toute manipulation."
      ],
      "kpis": [
        {
          "label": "Rétentions conformes",
          "value": "Objectif : 100 %"
        },
        {
          "label": "EPI chimiques portés",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Déversements",
          "value": "Objectif : 0"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - STOCKAGE ET MANIPULATION DES PRODUITS CHIMIQUES\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez HYDROMINES, l'usage des produits chimiques et résines doit s'accompagner d'une rigueur absolue. Protéger sa peau, ses yeux et notre environnement est un devoir quotidien du mineur responsable.\n\n2. Les Risques (L-KHATAR) : La manipulation des résines de boulonnage, acides, huiles ou solvants présente des risques majeurs : brûlures graves de la peau, inhalation de fumées et vapeurs toxiques au garage et pollution accidentelle du sol et des eaux de galerie.\n\n3. PRÉVENTION : Consultez systématiquement la Fiche de Données de Sécurité (FDS) avant usage. Portez impérativement vos EPI spécifiques : gants en nitrile épais et lunettes de protection. Utilisez des bacs de rétention pour tous les fûts liquides.\n\n4. EN CAS D'EXPOSITION : En cas de contact cutané ou de projection dans l'œil, rincez immédiatement et abondamment à l'eau claire pendant au moins 15 minutes. Utilisez les douches de sécurité portables et alertez l'infirmerie.",
      "speechDarija": "وقت السلامة هيدرومين - تخزين واستعمال المواد الكيميائية\n\n1. روح السلامة: فـ هيدرومين، لـ برودوي شيميك كنخدمو بيهم بـ الحذر والقياس د السلامة. حماية عينك وجلدك والبيئة كتعني أنك ماينور محترف كيحمي راسو وخوتو.\n\n2. الخطر: لـ برودوي شيميك بحال لـ ريزين د البولوناج والزيوت يقدر يدير حروق صعيبة فـ الجلد، ويقدر يدير تسمم فـ النفس بـ الريحة، ولا يوسخ لـ عيون د لـ ما.\n\n3. الوقاية: ديما شوف لـ فيش FDS قبل الخدمة بـ شي برودوي جديد. ركب لـ كوانط د لـ نيتريل والنيظارات د السلامة. كب الزيوت ديما فـ لـ باك د ريطونسيون (bacs de rétention).\n\n4. إلى كان الخطر: إلا طار شي برودوي فـ عينك ولا فـ يدك، غسل بـ لـ ما الصافي دغيا وبلا تعطل بـ قل من 15 دقيقة، وعلم لـ نيرمري د لـ مينة فوراً."
    },
    "summary": "La chimie est utile mais dangereuse. Un produit non identifié est un risque inacceptable.",
    "technology": [
      "Armoires de sécurité ventilées et ignifugées.",
      "Kits anti-pollution (buvards, absorbants).",
      "Douches de sécurité et rince-oeil portables."
    ],
    "laws": [
      "Loi 65-99 formant Code du travail",
      "Loi 28-00 relative à la gestion des déchets",
      "Réglementation des établissements classés"
    ],
    "criticalRisks": [
      {
        "title": "Brûlure chimique",
        "description": "Contact avec des produits corrosifs."
      },
      {
        "title": "Pollution du sol et des eaux",
        "description": "Fuite de fûts non protégés."
      },
      {
        "title": "Incendie",
        "description": "Stockage de produits incompatibles."
      }
    ],
    "goldenRules": [
      "Consulter les Fiches de Données de Sécurité (FDS) avant usage.",
      "Utiliser des bacs de rétention pour tout stockage de liquides.",
      "Porter les EPI spécifiques (gants nitriles, lunettes)."
    ],
    "didYouKnow": "Le stockage de produits inflammables exige une rétention et une protection incendie adaptées.",
    "motsCles": [
      "Stockage produits chimiques",
      "Bacs de rétention",
      "FDS",
      "EPI chimiques",
      "Rince-œil"
    ],
    "conclusion": "Un stockage chimique ordonné et isolé dans des rétentions étanches élimine le risque de déversement ou de réaction.",
    "legalBaseIds": [
      "L6",
      "L7_Waste",
      "L14_Classed"
    ],
    "quiz": [
      {
        "question": "À quoi sert la FDS ?",
        "options": [
          "Publicité",
          "Indique risques et secours",
          "Prix"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un bac de rétention doit pouvoir contenir...",
        "options": [
          "Au moins le volume du plus gros fût stocké, selon la règle du site",
          "10 litres",
          "Rien de particulier"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Puis-je mélanger deux produits ?",
        "options": [
          "Oui",
          "Jamais sans avis (réaction)",
          "Huiles"
        ],
        "correctAnswer": 1
      },
      {
        "question": "En cas de projection dans l'oeil, je rince...",
        "options": [
          "2 min",
          "15 min à l'eau claire",
          "Pas besoin"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un produit sans étiquette doit être...",
        "options": [
          "Utilisé quand même",
          "Isolé et identifié/éliminé",
          "Jeté à la rigole"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Les gants en latex protègent des solvants ?",
        "options": [
          "Non (utiliser nitrile ou spécifique)",
          "Oui",
          "Parfois"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Le stockage des acides et bases doit être...",
        "options": [
          "Ensemble",
          "Séparé physiquement",
          "Au soleil"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un produit inflammable porte quel symbole ?",
        "options": [
          "Une tête de mort",
          "Une flamme",
          "Un poisson mort"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le bac de rétention empêche...",
        "options": [
          "La pluie",
          "La pollution du milieu naturel",
          "Les vols"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le port du masque est obligatoire si...",
        "options": [
          "Vapeurs toxiques présentes",
          "Il fait froid",
          "Toujours"
        ],
        "correctAnswer": 0
      }
    ]
  },
  {
    "id": "ET15",
    "category": "Urgences",
    "title": "Plan d'Urgence, Alerte et Évacuation",
    "introduction": "Une urgence au fond se gère avant qu'elle arrive : chacun connaît l'alerte, l'itinéraire d'évacuation et le point de rassemblement.",
    "fullSensitisation": {
      "risks": [
        "Retard d'intervention par une alerte confuse ou tardive.",
        "Panique et perte de repères dans l'obscurité ou la fumée.",
        "Intoxication par les fumées et le monoxyde de carbone (CO) d'un incendie.",
        "Sur-accident : un collègue qui se précipite sans protection pour secourir."
      ],
      "prevention": [
        "Connaître l'itinéraire d'évacuation et le point de rassemblement de son secteur.",
        "Savoir passer un message d'alerte : Qui ? Où ? Quoi ? Combien de victimes ?",
        "Savoir qui, dans son poste, est formé au secourisme et au sauvetage.",
        "Vérifier en début de poste que la radio ou le téléphone de fond fonctionne."
      ],
      "kpis": [
        {
          "label": "Exercices d'évacuation réalisés",
          "value": "Selon programme"
        },
        {
          "label": "Secouristes formés par poste",
          "value": "À suivre"
        },
        {
          "label": "Formations sauvetage à recycler",
          "value": "À planifier"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - PLAN D'URGENCE ET ALERTE\n\n1. ESPRIT DE SÉCURITÉ (R-ROU7 D S-SEKURITÉ) : Chez Hydromines, la vie humaine passe avant tout. Une urgence se prépare avant d'arriver : chacun connaît l'alerte, le chemin de sortie et le point de rassemblement.\n\n2. LES RISQUES (L-KHATAR) : Lors d'un incendie, d'une chute de blocs ou d'un arrêt de ventilation, la panique, les fumées et le monoxyde de carbone (CO) tuent. Un collègue qui se précipite sans protection devient souvent la deuxième victime.\n\n3. PRÉVENTION (L-WI7TAYA) : Repérez chaque jour l'itinéraire d'évacuation et le point de rassemblement. Vérifiez la radio ou le téléphone de fond en début de poste. Sachez qui, dans votre poste, est formé au secourisme.\n\n4. EN CAS D'EXPOSITION (ILA KAN L-KHATAR) : Passez l'alerte au chef de poste : Qui ? Où ? Quoi ? Combien de victimes ? En cas de fumée, évacuez sans courir vers l'entrée d'air. N'entrez jamais dans une zone enfumée ou gazée pour secourir : alertez et attendez les secours équipés.",
      "speechDarija": "وقت السلامة هيدرومين - مخطط الطوارئ والإنذار\n\n1. روح السلامة: فـ هيدرومين، الروح ديال الإنسان قبل كلشي. الطوارئ كنوجدو ليها قبل ما توقع: كل واحد خاصو يعرف كيفاش يعطي الإنذار، فين طريق الخروج، وفين بلاصة التجمع.\n\n2. الخطر: فـ العافية، ولا تساقط الأحجار، ولا وقفة الفونتيلاسيون، الخلعة والدخان والكاز CO كيقتلو. والصاحب لي كيدخل يعتق بلا حماية كيولي هو الضحية الثانية.\n\n3. الوقاية: عقل كل نهار على طريق الخروج وبلاصة التجمع. شوف الراديو ولا التيليفون د القاع واش خدام فـ بداية البوسط. عرف شكون فـ البوسط ديالك متكون فـ الإسعافات.\n\n4. إلى كان الخطر: علم الشاف دو بوست وقول ليه: شكون؟ فين؟ شنو وقع؟ وشحال د الناس؟ إلى كان الدخان، خرج بلا ما تجري جهة الهوا النقي. عمرك ما تدخل لبلاصة فيها الدخان ولا الكاز باش تعتق: علم وتسنى السكور لي مجهز."
    },
    "summary": "Sang-froid, alerte claire et évacuation par l'itinéraire connu : c'est ce qui sauve l'équipe.",
    "technology": [
      "Radios et téléphones de fond pour l'alerte.",
      "Signalisation des itinéraires d'évacuation.",
      "Trousses de secours et brancards aux points prévus."
    ],
    "laws": [
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)",
      "Organisation des secours et du sauvetage sous terre (référence à confirmer)"
    ],
    "criticalRisks": [
      {
        "title": "Alerte tardive",
        "description": "Les secours partent trop tard ou au mauvais endroit."
      },
      {
        "title": "Fumées et CO",
        "description": "Gaz mortels transportés par la ventilation."
      },
      {
        "title": "Sauvetage improvisé",
        "description": "Le sauveteur devient une deuxième victime."
      }
    ],
    "goldenRules": [
      "Connaître l'itinéraire d'évacuation et le point de rassemblement avant de descendre.",
      "Passer l'alerte calmement : Qui, Où, Quoi, Combien.",
      "Ne jamais entrer dans une zone enfumée ou gazée pour secourir sans équipement adapté."
    ],
    "didYouKnow": "Lors d'un accident au fond, le collègue qui se précipite sans protection devient souvent la deuxième victime : on alerte d'abord, on n'entre pas sans protection.",
    "motsCles": [
      "Plan d'urgence",
      "Alerte",
      "Évacuation",
      "Point de rassemblement",
      "Secourisme"
    ],
    "conclusion": "En situation de crise, le sang-froid, l'alerte structurée et l'évacuation par l'itinéraire connu sauvent l'équipe.",
    "legalBaseIds": [
      "L2",
      "L11_Secours"
    ],
    "quiz": [
      {
        "question": "Que fais-tu en premier si tu détectes de la fumée ?",
        "options": [
          "J'attends les ordres sans bouger",
          "J'alerte et j'évacue vers l'entrée d'air par l'itinéraire connu",
          "Je cours vers la fumée pour voir"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Quel gaz est le plus dangereux lors d'un incendie sous terre ?",
        "options": [
          "Le dioxyde de carbone",
          "Le monoxyde de carbone (CO)",
          "L'oxygène"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un bon message d'alerte contient...",
        "options": [
          "Qui, Où, Quoi, Combien de victimes",
          "Seulement ton nom",
          "Rien de précis"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Un collègue est inconscient dans une zone gazée. Que fais-tu ?",
        "options": [
          "J'entre le chercher tout de suite",
          "Je n'entre pas : j'alerte et je fais venir les secours équipés",
          "J'attends la fin du poste"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Avant de descendre, que dois-tu connaître ?",
        "options": [
          "L'itinéraire d'évacuation et le point de rassemblement",
          "La couleur des engins",
          "Le menu"
        ],
        "correctAnswer": 0
      }
    ]
  },
  {
    "id": "ET16",
    "category": "Leadership",
    "title": "Leadership HSE et Vigilance Partagée",
    "introduction": "La sécurité n'est pas qu'une affaire de règles, c'est une affaire d'attitude et d'engagement de chacun envers soi et ses collègues.",
    "fullSensitisation": {
      "risks": [
        "Habitude qui fait oublier les dangers du front.",
        "Silence face à une action dangereuse d'un collègue.",
        "Pression de production au détriment de la purge.",
        "Non-respect des règles d'or HYDROMINES."
      ],
      "prevention": [
        "Pratique de la vigilance partagée au quotidien.",
        "Feedback constructif entre mineurs et chefs.",
        "Droit de retrait face à un danger imminent.",
        "Exemplarité totale de l'encadrement sur le terrain."
      ],
      "kpis": [
        {
          "label": "Feedback sécurité",
          "value": "À mesurer sur site"
        },
        {
          "label": "Remontées dangers",
          "value": "À mesurer sur site"
        },
        {
          "label": "Indice Culture",
          "value": "À mesurer sur site"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - LEADERSHIP HSE ET VIGILANCE PARTAGÉE\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez Hydromines, la sécurité est un engagement de chaque seconde envers vous-même et vos frères mineurs. La sécurité n'est pas une simple contrainte administrative, c'est un état d'esprit au quotidien où la vie humaine prime sur toute autre considération.\n\n2. Les Risques (L-KHATAR) : Banalisation du danger par la routine, silence coupable face à une action dangereuse d'un collègue, et pression de production mal gérée menant à négliger les temps de purge et de contrôle du toit.\n\n3. Prévention (L-WI7TAYA) : Pratiquez la vigilance partagée : je prends soin de moi et je prends soin de mon collègue. Appliquez le droit de retrait face à un danger imminent, soyez exemplaires sur le terrain et signalez chaque anomalie sans hésitation.\n\n4. Cas d'exposition/Urgence (ILA KAN L-KHATAR) : Si vous observez un collègue exposé à un danger ou en train de commettre un geste à risque, intervenez immédiatement avec bienveillance pour stopper la tâche, sécuriser la zone et en informer le responsable HSE. Chez Hydromines, la vie de chaque mineur est notre plus belle réussite. Sortons ensemble, rentrons ensemble, en bonne santé !",
      "speechDarija": "مدرسة السلامة هيدرومين - القيادة واليقظة المتبادلة\n\n1. روح السلامة: فـ هيدرومين، اليقظة ديالنا هي السلاح الأول وعقلنا ديما خدام مع خوتنا الخدّامة. السلامة ماشي خدمة ديال بييرو، بل هي وعي ديما واش خونا ومصاحبنا فـ المنجم سليم.\n\n2. المخاطر: لف الخطر والولف كيرجعك تستهتر بالريسك، والسكوت على غلط الصاحب والزميل فـ الخدمة د لفرون، ولا تسبق الطوناج والإنتاج على الصحة ديالك هي الكارثة بعينها.\n\n3. الوقاية: حمي راسك وحمي الكوليك ديالك وما تقبلش الريسك لي معيق ومعوف. الروح غالية وما ترجعش للور إلى كان السقف كيدق.\n\n4. حالة التعرض/الطوارئ: إلا شفتي شي خدام كيدير خدمة معوجة، حبسو فالبلاصة وعاونو بالهداوة ومن غير غوات. طالب بحق الرفض وحق سحب راسك إلى كان خطر كبير، ونبّه شاف دو بوست على أي خلل ديريكت."
    },
    "summary": "La sécurité est un choix que l'on fait chaque seconde. Soyez le leader de votre propre sécurité et celle de vos frères mineurs.",
    "technology": [
      "Applications de reporting sécurité mobile.",
      "Tableaux de bord HSE temps réel.",
      "Programmes de reconnaissance gamifiés."
    ],
    "laws": [
      "Loi 65-99 formant Code du travail"
    ],
    "criticalRisks": [
      {
        "title": "Banalisation du risque",
        "description": "L'habitude qui tue."
      },
      {
        "title": "Silence organisationnel",
        "description": "On voit un danger mais on ne dit rien."
      },
      {
        "title": "Priorité production",
        "description": "Négliger la sécurité pour aller plus vite."
      }
    ],
    "goldenRules": [
      "Être exemplaire : les chefs doivent appliquer ce qu'ils demandent.",
      "Arrêter tout travail dangereux immédiatement (Droit de retrait).",
      "Donner un feedback positif aux comportements sûrs."
    ],
    "didYouKnow": "La vigilance partagée signifie que je suis le gardien de la sécurité de mon collègue, et lui de la mienne.",
    "motsCles": [
      "Vigilance partagée",
      "Leadership HSE",
      "Droit de retrait",
      "Exemplarité",
      "Feedback constructif"
    ],
    "conclusion": "Chez Hydromines, la sécurité n'est pas négociable : je prends soin de ma vie et je suis le gardien de celle de mon frère mineur.",
    "legalBaseIds": [
      "L6"
    ],
    "quiz": [
      {
        "question": "Qui est responsable de la sécurité ?",
        "options": [
          "HSE",
          "Directeur",
          "Tout le monde"
        ],
        "correctAnswer": 2
      },
      {
        "question": "Modifier un comportement se fait...",
        "options": [
          "En criant",
          "Bienveillance/Explication",
          "Amende"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La culture sécurité se mesure par...",
        "options": [
          "Panneaux",
          "Liberté de parler des dangers",
          "Pluie"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le droit de retrait s'exerce si...",
        "options": [
          "On est fatigué",
          "Danger grave et imminent",
          "On veut partir"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le leader HSE doit...",
        "options": [
          "Rester au bureau",
          "Donner l'exemple sur le terrain",
          "Signer des papiers"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un Feedback positif sert à...",
        "options": [
          "Renforcer les bons comportements",
          "Rien",
          "Se moquer"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Vigilance partagée signifie...",
        "options": [
          "Je regarde l'autre travailler",
          "Je prends soin de la sécurité de l'autre",
          "On partage le repas"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Une \"Heure Sécurité\" est...",
        "options": [
          "Perte de temps",
          "Moment de dialogue et sensibilisation",
          "Sieste"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La structure de base est...",
        "options": [
          "Hiérarchique",
          "Partagée par tous",
          "Optionnelle"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Le but ultime de l'HSE est...",
        "options": [
          "Zéro Accident",
          "Zéro Travail",
          "Moins de frais"
        ],
        "correctAnswer": 0
      }
    ]
  },
  {
    "id": "ET17",
    "category": "Opérations",
    "title": "Travaux en Espaces Confinés (Confinement/Balisage)",
    "introduction": "Les travaux en milieu confiné (fosses, réservoirs, galeries mortes) enferment des atmosphères dangereuses et des risques d'asphyxie élevés.",
    "fullSensitisation": {
      "risks": [
        "Asphyxie par manque d'oxygène dans les réservoirs d'exhaure ou galeries fermées.",
        "Intoxication mortelle par accumulation rapide de gaz CO, NO2 ou méthane.",
        "Difficulté critique d'auto-évacuation ou de sauvetage en cas de malaise.",
        "Explosion ou inflammation catastrophique d'atmosphères à risque inflammable."
      ],
      "prevention": [
        "Mesure continue de l'atmosphère avec un détecteur de gaz étalonné avant l'accès.",
        "Balisage physique rigoureux et matérialisé pour condamner les zones à risques.",
        "Ventilation mécanique continue et forcée de la zone de travail.",
        "Surveillance absolue et permanente par un veilleur dédié posté à l'extérieur."
      ],
      "kpis": [
        {
          "label": "Détection gaz avant accès",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Veilleur extérieur actif",
          "value": "À mesurer sur site"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - TRAVAUX EN ESPACES CONFINÉS\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez Hydromines, les milieux confinés sont soumis à une discipline absolue. Nous refusons de tolérer le moindre doute concernant l'atmosphère où travaillent nos mineurs.\n\n2. Les Risques (L-KHATAR) : L'asphyxie survient sans avertissement dans les réservoirs ou les galeries non ventilées. Les gaz mortels invisibles s'accumulent sans bruit et asphyxient instantanément un homme.\n\n3. Prévention (L-WI7TAYA) : Testez l'air obligatoirement à l'aide de votre détecteur portable. Installez une ventilation forcée permanente et postez obligatoirement un veilleur à l'extérieur.\n\n4. Cas d'exposition/Urgence (ILA KAN L-KHATAR) : Si l'alarme du détecteur retentit, évacuez sans hésitation. N'entrez jamais pour tenter un secours improvisé sans dispositif respiratoire de sauvetage autonome.",
      "speechDarija": "وقت السلامة هيدرومين - العمل ف الأماكن المغلقة والضيقة\n\n1. روح السلامة: فـ هيدرومين، الخدمة فـ شومبرات وبلايص ضيقة والغاليريات الميتة مافيهاش اللعب. حياتنا غالية وماكنخليو والو للصدفة فالهوا اللي كنتنفسوه.\n\n2. المخاطر: قلة الأوكسيجين كتخنق وتقتل فـ ثواني معدودة. الغازات السامة CO و NO2 ما كتتشمش ومكتتشافش وكتغدر الخدّام فالبلاصة بلا ما يحس.\n\n3. الوقاية: عبر الغاز ديما قبل ما تدخل بالديتيكتور المرخص. دير البلايك وباريير المنع، وخلي التهوية خدامة بجهد. عمرو ما يدخل شي واحد بوحدو بلا عساس واقف على برا.\n\n4. حالة التعرض/الطوارئ: إلا صونا ديتيكتور د الغاز، خرج ديك الساع فوراً وبلا عطلة. ما تحاولش تدخل تنقذ صاحبك فـ الداخل بلا كيت د النفس د السكور وخبر المسؤول فالبلاصة."
    },
    "summary": "Les espaces confinés exigent des mesures strictes. Testez l'atmosphère de manière obligatoire, ventilez en continu et ne travaillez jamais sans surveillance externe.",
    "technology": [
      "Détecteurs portatifs multigaz étalonnés (O2, CO, NO2, LEL).",
      "Ventilateurs électriques de secours autonomes.",
      "Trépied de sauvetage avec harnais de sécurité."
    ],
    "laws": [
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)",
      "Loi 65-99 formant Code du travail"
    ],
    "criticalRisks": [
      {
        "title": "Asphyxie par manque d'oxygène",
        "description": "Inhalation de CO/NO2 ou déficit d'O2 entraînant une syncope immédiate."
      },
      {
        "title": "Explosion d'un gaz inflammable",
        "description": "Accumulation explosive déclenchée par un outillage inadapté."
      },
      {
        "title": "Intoxication du sauveteur",
        "description": "Pénétration risquée sans protection respiratoire pour extraire un collègue."
      }
    ],
    "goldenRules": [
      "Mesure obligatoire de la conformité de l'air avant tout accès.",
      "Veilleur dédié positionné à l'extérieur tout le long des activités.",
      "Isolation physique absolue et condamnation des accès non autorisés."
    ],
    "didYouKnow": "Une part importante des décès en espace confiné concerne des sauveteurs improvisés qui entrent sans équipement adapté.",
    "motsCles": [
      "Espace confiné",
      "Détecteur 4 gaz",
      "Permis de pénétrer",
      "Surveillant d'accès",
      "Ventilation forcée"
    ],
    "conclusion": "Espace confiné : pas de pénétration sans contrôle préalable de l'atmosphère et présence d'un surveillant qualifié à l'extérieur.",
    "legalBaseIds": [
      "L2",
      "L6"
    ],
    "quiz": [
      {
        "question": "Quelle est la première action obligatoire avant de pénétrer dans un espace confiné ?",
        "options": [
          "Mesurer l'atmosphère avec un détecteur multigaz",
          "Entrer rapidement pour inspecter",
          "Allumer une lampe torche"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Quel rôle est indispensable à l'extérieur lors de travaux en espace confiné ?",
        "options": [
          "Un surveillant dédié en contact permanent",
          "Aucun rôle particulier",
          "Un électricien"
        ],
        "correctAnswer": 0
      },
      {
        "question": "En cas d'alarme gaz du détecteur, que devez-vous faire ?",
        "options": [
          "Évacuer immédiatement la zone",
          "Continuer le travail plus rapidement",
          "Éteindre l'alarme"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Où mesure-t-on l'atmosphère d'un espace confiné ?",
        "options": [
          "Seulement à l'entrée",
          "À plusieurs hauteurs, avant d'entrer puis pendant tout le travail",
          "Jamais si la ventilation tourne"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un collègue s'effondre dans l'espace confiné. Que fais-tu ?",
        "options": [
          "J'entre le chercher tout de suite",
          "Je n'entre pas : j'alerte et je déclenche le plan de secours",
          "Je pars sans rien dire"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET18",
    "category": "Hygiène & Santé",
    "title": "Fatigue, Vigilance & Sommeil du Mineur Posté",
    "introduction": "La fatigue au fond de mine est un facteur de risque majeur. La baisse de vigilance en fin de poste, les micro-sommeils et la gestion défaillante du sommeil du mineur posté menacent directement la sécurité collective.",
    "fullSensitisation": {
      "risks": [
        "Micro-sommeils mortels lors de la conduite de LHD ou véhicules de transport.",
        "Baisse critique de vigilance en fin de poste et après un repos insuffisant.",
        "Perte de réflexes face aux risques géotechniques (chute de blocs).",
        "Altération des capacités de décision et perception de l'environnement."
      ],
      "prevention": [
        "Respect impératif du cycle de sommeil hors poste et hygiène de vie du mineur posté.",
        "Auto-évaluation régulière de l'état de fatigue (ne jamais cacher un coup de barre).",
        "Hydratation systématique et pauses réglementées durant le dernier tiers du poste.",
        "Vigilance partagée : observer activement ses équipiers et réagir aux premiers signes de somnolence (bâillements, gestes lents)."
      ],
      "kpis": [
        {
          "label": "Mineurs formés sommeil",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Accidents fatigue fin poste",
          "value": "Objectif : 0"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - FATIGUE ET VIGILANCE AU FOND\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez Hydromines, préserver notre intégrité physique exige d'être à 100% de nos capacités. Gérer sa fatigue n'est pas une faiblesse, c'est une responsabilité partagée pour que tout le monde rentre sain et sauf.\n\n2. Les Risques (L-KHATAR) : La fatigue accumulée au fond altère notre temps de réaction. C'est en fin de poste et en situation de fatigue que la baisse de vigilance et le risque d'accident deviennent les plus élevés. Un micro-sommeil au volant d'un LHD ou lors de la purge est fatal.\n\n3. Prévention (L-WI7TAYA) : Respectez scrupuleusement vos temps de récupération et de sommeil hors poste. Ne négligez jamais un coup de fatigue, buvez de l'eau régulièrement et pratiquez la vigilance partagée dans votre équipe.\n\n4. Cas d'exposition/Urgence (ILA KAN L-KHATAR) : Si vous ressentez une somnolence incontrôlable ou observez un collègue qui s'endort, signalez-le immédiatement. Stoppez l'opération en cours, placez-vous en zone sécurisée hors d'atteinte des machines en mouvement ou d'un risque de chute de blocs, et prévenez le superviseur pour un remplacement rapide.",
      "speechDarija": "وقت السلامة هيدرومين - العياء وقلة النوم فـ المنجم\n\n1. روح السلامة: فـ هيدرومين، الحفاظ على صحتنا وسلامتنا كيتطلب نكونو فـ كامل التركيز ديالنا. تدبير العياء ماشي ضعف، بل مسؤولية مشتركة باش نرجعو لوليداتنا سالمين.\n\n2. المخاطر: العياء فـ القاع كينقص من التركيز بجهد. فـ اللخر د البوسط، ملي كيتراكم العياء، كينقص التركيز بجهد وكيولي خطر الحوادث كبير بزاف. تغميضة د العين وحدة مورا الفولون د LHD ولا وقت تصفية السقف كتسالي بالموت.\n\n3. الوقاية: حترم وقت النعاس والراحة ديالك وخود ليلة كاملة د النوم قبل البوسط. ما تحقرش العياء، شرب الما بانتظام وراقب صحابك فالفريق (vigilance partagée).\n\n4. حالة التعرض/الطوارئ: إلا حسيتي براسك غلب عليك النعاس وبدا كيديك الصهيد، ولا شفتي صاحبك كيسهى فـ الخدمة، حبس الخدمة ديك الساع، تباعد على الماكينات وبلايص تساقط الأحجار، وعلم الشاف دو بوست فالبلاصة باش يدير التناوب والتعويض."
    },
    "summary": "La fatigue au fond altère gravement l'attention. Soyez particulièrement vigilant durant les deux dernières heures de poste, gérez votre sommeil posté et pratiquez la vigilance partagée.",
    "technology": [
      "Systèmes d'éclairage personnel haute visibilité confort.",
      "Points d'eau potable accessibles au fond.",
      "Dispositifs anti-somnolence d'aide à la conduite minière."
    ],
    "laws": [
      "Loi 65-99 formant Code du travail"
    ],
    "criticalRisks": [
      {
        "title": "Micro-sommeil au volant",
        "description": "Assoupissement fatal aux commandes d'un engin lourd en mouvement."
      },
      {
        "title": "Accidents de fin de poste",
        "description": "Baisse marquée de vigilance et relâchement de l'attention en fin de quart."
      },
      {
        "title": "Défaut de réaction géotechnique",
        "description": "Incapacité d'éviter une chute de bloc ou d'identifier un tassement par lenteur réflexe."
      }
    ],
    "goldenRules": [
      "Auto-évaluation systématique du niveau de fatigue avant la prise de poste.",
      "Contrôle mutuel et vigilance partagée face aux signes cliniques de somnolence.",
      "Arrêt de sécurité obligatoire lors des coups de barre dans le dernier tiers du poste."
    ],
    "didYouKnow": "La vigilance baisse en fin de poste et après un sommeil insuffisant : on se surveille et on s'alerte entre collègues.",
    "motsCles": [
      "Gestion de la fatigue",
      "Vigilance postée",
      "Sommeil du mineur",
      "Microsommeil",
      "Hygiène de vie"
    ],
    "conclusion": "Au fond, un esprit fatigué met en péril toute l'équipe : sachez détecter vos baisses de vigilance et alerter le chef de poste.",
    "legalBaseIds": [
      "L6"
    ],
    "quiz": [
      {
        "question": "À quel moment du poste la vigilance diminue-t-elle le plus sous l'effet de la fatigue ?",
        "options": [
          "Durant la première heure de poste",
          "Pendant le repas",
          "Durant la fin de poste"
        ],
        "correctAnswer": 2
      },
      {
        "question": "Quel est le danger principal d'un micro-sommeil au fond ?",
        "options": [
          "Perdre du temps",
          "Un accident mortel aux commandes d'un engin ou pendant la purge",
          "Rien de particulier"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Que devez-vous faire en cas de fatigue intense durant le travail ?",
        "options": [
          "Forcer pour finir au plus vite",
          "S'arrêter en zone sécurisée et alerter son superviseur",
          "Se cacher dans une galerie non ventilée pour dormir"
        ],
        "correctAnswer": 1
      },
      {
        "question": "La vigilance partagée consiste à...",
        "options": [
          "Surveiller les erreurs de son collègue",
          "Observer ses coéquipiers pour identifier des signes de fatigue et réagir",
          "Ignorer les signes de somnolence chez les autres"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Comment gérer correctement le rythme posté ?",
        "options": [
          "Dormir uniquement 3 heures",
          "Avoir une hygiène de vie saine et respecter ses cycles de sommeil",
          "Prendre des excitants non autorisés"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET19",
    "category": "Urgences",
    "title": "Premiers Secours & Gestion des Blessures",
    "introduction": "La réactivité immédiate lors d’un accident au fond est capitale. La maîtrise de la pose de pansements en galerie, de l’immobilisation des fractures, du brancardage et du protocole d’appel de secours sauve des vies.",
    "fullSensitisation": {
      "risks": [
        "Aggravation tragique de traumatismes de la colonne vertébrale par un brancardage inadéquat.",
        "Infection foudroyante des plaies par infiltration des poussières et de l’humidité de la galerie.",
        "Retards d’intervention critiques en cas de protocole d’appel secours fond défaillant.",
        "Hémorragie massive non contrôlée faute de pose de pansements compressifs immédiats."
      ],
      "prevention": [
        "Application immédiate de pansements stériles étanches aux poussières sur toute plaie au fond.",
        "Immobilisation complète et systématique de l’axe tête-cou-tronc avant tout déplacement.",
        "Utilisation de brancards adaptés aux galeries étroites.",
        "Déclenchement instantané et conforme du protocole d’appel secours fond."
      ],
      "kpis": [
        {
          "label": "Secouristes formés par équipe",
          "value": "Objectif : 1 au minimum"
        },
        {
          "label": "Alerte après accident",
          "value": "Immédiate"
        },
        {
          "label": "Recyclage des secouristes",
          "value": "À planifier"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - PREMIERS SECOURS & GESTION DES BLESSURES\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez Hydromines, la vie humaine est notre bien suprême. Apprendre à poser des pansements en galerie, immobiliser un membre ou faire un brancardage est un devoir de solidarité humaine. Sur nos chantiers, chacun doit pouvoir porter les premiers secours à un frère.\n\n2. Les Risques (L-KHATAR) : Déplacer un blessé suspecté de fracture de la colonne sans stabilisation peut provoquer une paralysie définitive. La poussière et l'humidité de la galerie infectent instantanément les plaies béantes. Un appel de détresse confus égare les sauveteurs et retarde le traitement.\n\n3. Prévention (L-WI7TAYA) : Sur une plaie qui saigne, appuyez fort avec un pansement sans relâcher. Couvrez les plaies avec des pansements stériles. Immobilisez toujours l'axe tête-cou-tronc avant tout déplacement. Utilisez des brancards souples adaptés aux espaces complexes.\n\n4. Cas d'exposition/Urgence (ILA KAN L-KHATAR) : En cas d'accident, lancez le protocole d'appel secours : indiquez votre identité, la localisation précise (niveau, galerie, repère), le nombre exact de blessés et les types de blessure. Ne déplacez pas un blessé de la colonne sauf danger immédiat, comme un risque d'incendie ou de chute de blocs.",
      "speechDarija": "وقت السلامة هيدرومين - الإسعافات الأولية وتدبير الإصابات بالمنجم\n\n1. روح السلامة: فـ هيدرومين، عتق الروح وصحة لخدّام هي أغلى حاجة عندنا. تعلُّم فـ لغار كيفاش تديّر أول فاصمة، وتثبّت عضو مهرس ولا تهز خوك فـ لبرانكار هادي مسؤولية إنسانية وتضامن حقيقي بين الرجال. فـ الشانطيات ديالنا، كل واحد خاصو يكون واجد يعاون خوه.\n\n2. المخاطر: تهزاز مصاب مشكوك فالسلسول ديال ضهرو بلا ما تثبتو يقدر يدير ليه شلل كلي طول حياتو. لغبرة والرضومة والنداوة د لغاليري كتأدي لتعفن ديريكت ديال الجروح المفتوحة. لبلِّيغ لمروبل ولا لمشوش كيتلف لومبيلونس والمسعفين وكيتعطل الدوا على المصاب.\n\n3. الوقاية: دير ديما فاصمة معقمة ومسدودة مزيان من لغبرة على أي جرح فـ لقاع. تبث ديما الراس والعنق والضهر (l'axe tête-cou-tronc) كاملين كقطعة وحدة قبل ما تحرك المصاب. استعمل لبرانكار سبيسيال الخفيف (Sked) لي كيصلاح للبلايص المضيقة. دير ديما لبروتوكول الصحيح والواضح د لبلِّيغ د السكور فـ لقاع.\n\n4. حالة التعرض/الطوارئ: إلا وقع كيس فـ لقاع، طلق نيشان بروتوكول طلب السكور: هدر بوضوح وقول سميتك، البلاصة نيشان (النيفو، الغاليري، الريبير)، عدد الناس المصابين ونوع الضربة. ما تمسش وما تزحزحش أي واحد مضروب فـ السلسول د ضهرو، إلا إذا كان خطر الموت بحال تساقط الأحجار ولا الردم المباشر."
    },
    "summary": "Les premières minutes sont décisives au fond. Maîtrisez le protocole d'appel secours du chantier, l'immobilisation absolue de la colonne et le brancardage adapté.",
    "technology": [
      "Brancards d'évacuation souples SKED pour galeries étroites.",
      "Trousses de pansements et compresses étanchéifiées de galerie.",
      "Ligne de communication d'urgence directe fond/surface."
    ],
    "laws": [
      "Loi 65-99 formant Code du travail",
      "Organisation des secours et du sauvetage sous terre (référence à confirmer)"
    ],
    "criticalRisks": [
      {
        "title": "Lésion médullaire",
        "description": "Paralysie irréversible provoquée par un brancardage sans immobilisation."
      },
      {
        "title": "Infection de plaie au fond",
        "description": "Surinfection foudroyante causée par les poussières de galerie."
      },
      {
        "title": "Secours égarés",
        "description": "Retard de prise en charge dû à une alerte imprécise."
      }
    ],
    "goldenRules": [
      "Immobilisation absolue avant tout déplacement de victime suspecte de fracture.",
      "Application immédiate de pansements stériles étanches face à l'humidité ambiante.",
      "Alerte immédiate avec la localisation précise (niveau, galerie, repère), le nombre de blessés et le type de blessure."
    ],
    "didYouKnow": "Immobiliser la colonne dès les premières minutes limite l'aggravation des lésions.",
    "motsCles": [
      "Premiers secours",
      "Secouriste SST",
      "Brancard SKED",
      "Alerte radio",
      "Trousse de secours"
    ],
    "conclusion": "En cas d'accident, gardez votre calme : alerte claire, gestes de secours maîtrisés et brancardage sécurisé sauvent des vies.",
    "legalBaseIds": [
      "L6",
      "L11_Secours"
    ],
    "quiz": [
      {
        "question": "En cas de traumatisme grave au fond de la mine, quel geste est obligatoire avant tout brancardage ?",
        "options": [
          "L'immobilisation stricte de l'axe tête-cou-tronc",
          "Le massage cardiaque immédiat",
          "Faire marcher le blessé"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Quel type de matériel est conçu spécifiquement pour le brancardage en galerie étroite ?",
        "options": [
          "Le brancard souple type SKED",
          "Une planche de bois rigide simple",
          "Un transpalette standard"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Quelle est la priorité immédiate pour soigner une plaie ouverte au fond et limiter l'infection ?",
        "options": [
          "Poser immédiatement un pansement stérile étanche en galerie",
          "Laisser la plaie à l'air libre",
          "Laver la plaie avec l'eau d'exhaure polluée"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Une plaie saigne abondamment. Premier geste ?",
        "options": [
          "Appuyer fortement sur la plaie avec un pansement ou un tissu propre",
          "Laver longuement à l'eau",
          "Attendre que ça s'arrête"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Quand peut-on déplacer un blessé suspect de fracture de la colonne ?",
        "options": [
          "Toujours, tout de suite",
          "Seulement en cas de danger immédiat (feu, chute de blocs)",
          "Jamais, même en cas de feu"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET20",
    "category": "Opérations",
    "title": "Avancement, Marinage & Sécurité du Chargement",
    "introduction": "La recherche de productivité ne doit jamais primer sur la préservation des vies. Une discipline stricte garantit la stabilité du front après tir et la sécurité lors du chargement mécanique par LHD ST2D/ST2G.",
    "fullSensitisation": {
      "risks": [
        "Éboulement mortel du front ou de la couronne lors du chargement par godet d’un front instable.",
        "Collision mortelle d’un chargeur de type LHD ST2D/ST2G manœuvrant sans visibilité avec un piéton.",
        "Pression de cadence d'avancement incitant à sauter des étapes critiques de sécurité ou de purge.",
        "Perte de liaison de communication radio fond/surface vitale pour réguler le marinage."
      ],
      "prevention": [
        "Contrôle géotechnique continu de l’état du front et purge soignée après chaque tir.",
        "Respect de la zone d’exclusion absolue autour des chargeuses LHD ST2D ou ST2G.",
        "Arbitrage managérial ferme donnant la priorité absolue à la sécurité sur le rendement.",
        "Maintien d’une communication bidirectionnelle permanente entre le fond et la surface."
      ],
      "kpis": [
        {
          "label": "Purges validées après tir",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Zone d'exclusion de la chargeuse",
          "value": "Objectif : zéro intrusion"
        },
        {
          "label": "Liaison radio du poste",
          "value": "Testée à chaque poste"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - AVANCEMENT, MARINAGE & SÉCURITÉ DU CHARGEMENT\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez Hydromines, la cadence d'avancement ne justifie jamais de prendre le moindre risque géotechnique. Le respect strict de l'équilibre entre rendement et sécurité est la condition absolue pour que chaque mineur rentre sain et sauf.\n\n2. Les Risques (L-KHATAR) : Charger la roche sous un front non purgé expose à un effondrement immédiat et destructeur. Les chargeuses LHD ST2D et ST2G de plusieurs tonnes manœuvrent avec une visibilité limitée au fond, créant un risque de collision fatal pour les piétons.\n\n3. Prévention (L-WI7TAYA) : Exécutez une purge méticuleuse avant toute opération de chargement. Respectez scrupuleusement la distance de sécurité et la zone d'exclusion autour des chargeuses LHD. Vérifiez la liaison radio avec la surface.\n\n4. Cas d'exposition/Urgence (ILA KAN L-KHATAR) : Si le front d'abattage présente des signes d'instabilité, des bruits suspects ou des chutes de pierres, stoppez immédiatement le marinage et l'avancement. Reculez la chargeuse LHD ST2D/ST2G en secteur sécurisé, balisez l'accès et alertez d'urgence le responsable HSE.",
      "speechDarija": "وقت السلامة هيدرومين - تقدم الأشغال، الماريناج وسلامة الشحن\n\n1. روح السلامة: فـ هيدرومين، السلامة هي الأولى وفوق كل سرعة فـ التقدم أو الشحن. الخدام الصحيح اللي كيرجع لدارو سالم هو الربح الحقيقي، والإنتاج بلا سلامة هي خطر كبيير.\n\n2. المخاطر: الشحن فـ لفرون بلا تصفية كيدير تساقط الأحجار والردم المميت. المانوفْر د الشارجوز (LHD ST2D/ST2G) ماكينة تقيلة وتتحرك فالضلام والضيق، وهادشي كيعني خطر الدهس والسحق لأي واحد كاين فالمنطقة.\n\n3. الوقاية: صفي السقف الكورون والحيط مزيان د لفرون قبل ما تبدا الشحن بسارية التصفية القانونية. حترم المسافة والمنطقة الممنوعة دور الشارجوز وممنوع لراجلين يقربوا لـمنطقة عمل الشارجوز ST2D/ST2G. تأكد باللي الراديو والاتصال مابين السطح والقاع خدّام.\n\n4. حالة التعرض/الطوارئ: إلا بنليك تساقط الأحجار أو تشققات فـ السقف د لفرون، حبس الشحن فوراً، رجع الماكينة LHD ST2D/ST2G للور، دير باريير وسد الغاليري، وعلم المسؤول HSE وشاف دو بوست فريالتايم."
    },
    "summary": "La cadence d'avancement ne doit jamais faire oublier les risques géotechniques. Purgez le front après tir, respectez la zone d'exclusion des chargeuses ST2D/ST2G et maintenez le lien radio.",
    "technology": [
      "Chargeuses-navettes souterraines certifiées LHD ST2D & ST2G.",
      "Sondes sonar de détection de piétons intégrées aux engins.",
      "Réseaux de ponts radio Wi-Fi souterrains pour liaison surface."
    ],
    "laws": [
      "Loi 33-13 relative aux mines",
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)"
    ],
    "criticalRisks": [
      {
        "title": "Éboulement du front après tir",
        "description": "Chute massive de plaques géologiques sur le godet ou la cabine de l'engin."
      },
      {
        "title": "Écrasement par engin LHD",
        "description": "Collision mortelle provoquée par une chargeuse ST2D/ST2G reculant en aveugle."
      },
      {
        "title": "Arbitrage production défaillant",
        "description": "Négligence coupable des temps de purge réglementaires pour finir un poste."
      }
    ],
    "goldenRules": [
      "Interdiction absolue de charger ou de circuler sous un front n’ayant pas été entièrement purgé.",
      "Zone d’exclusion physique impérative autour de la chargeuse ST2D/ST2G en mouvement.",
      "Lien radio constant et testé entre l'opérateur au fond et le poste de surface."
    ],
    "didYouKnow": "Après chaque tir, le front et la couronne sont purgés et sondés avant toute opération de chargement.",
    "motsCles": [
      "Chargement LHD",
      "Maintien du front",
      "Sûreté du marinage",
      "Stabilité des dalles",
      "Avancement sécurisé"
    ],
    "conclusion": "Au front de taille, le respect méthodique des procédures de purge et de chargement garantit un avancement et un marinage sûrs.",
    "legalBaseIds": [
      "L1",
      "L2"
    ],
    "quiz": [
      {
        "question": "Quel arbitrage doit toujours être appliqué par les superviseurs d'Hydromines face à la cadence d'avancement ?",
        "options": [
          "La priorité absolue à la sécurité géotechnique sur le rythme d'avancement",
          "Augmenter le rendement même si le front n'est pas tout à fait stable",
          "Ignorer les règles de purge en fin de poste pour atteindre le quota"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Quelles chargeuses LHD souterraines sont recommandées et utilisées pour le marinage dans ces chantiers ?",
        "options": [
          "Les chargeuses certifiées LHD ST2D et ST2G",
          "Des dumpers de TP ordinaires de surface",
          "Des chariots légers non FOPS"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Pourquoi la purge après tir est-elle considérée comme une action critique au front ?",
        "options": [
          "Parce qu'elle élimine les blocs suspendus instables risquant de s'effondrer lors du chargement",
          "Parce qu'elle nettoie les pneus de la chargeuse",
          "Parce qu'elle augmente la vitesse de marinage des déblais"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Quelle est la règle absolue de communication imposée par Hydromines pour les opérations au fond ?",
        "options": [
          "Un lien de communication et d'alerte radio permanent et testé entre le fond et la surface",
          "Laisser la surface deviner l'état du chantier",
          "Utiliser uniquement les signaux de sifflets de secours"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Pendant le chargement, où se tient le piéton ?",
        "options": [
          "Hors de la zone d'exclusion de la chargeuse, en contact visuel ou radio",
          "Juste derrière la chargeuse",
          "Au front, à côté du godet"
        ],
        "correctAnswer": 0
      }
    ]
  },
  {
    "id": "ET21",
    "category": "Hygiène & Santé",
    "title": "Risque Arsenic & Protection Cobalt",
    "introduction": "Le minerai de Bou-Azzer contient de l'arsenic (arséniures de cobalt). L'arsenic et ses composés inorganiques sont classés cancérogènes du Groupe 1 par le CIRC ; le cobalt métal et ses sels solubles sont classés Groupe 2A (probablement cancérogènes). La foration se fait OBLIGATOIREMENT sous eau (interdiction totale de forer à sec).",
    "fullSensitisation": {
      "risks": [
        "Inhalation chronique de poussières de minerai arsenical (arsenic : cancérogène du Groupe 1 CIRC).",
        "Cancers liés à l'arsenic (poumon, peau, vessie) et lésions de la peau après des années d'exposition.",
        "Mise en suspension accidentelle de poussières mortelles volatiles en cabine lors de la foration à sec.",
        "Contamination indirecte de l’entourage familial par dépôt d'arsenic sur les bleus de travail non lavés."
      ],
      "prevention": [
        "Foration impérativement et OBLIGATOIREMENT SOUS EAU (pas à sec), aucune déviation autorisée.",
        "Port obligatoire et continu du demi-masque de sécurité certifié haute protection P3 ou FFP3.",
        "Douche corporelle intégrale de décontamination à chaque remontée du fond au vestiaire.",
        "Lavage strict des mains et de la bouche avant de consommer des aliments ou de fumer."
      ],
      "kpis": [
        {
          "label": "Foration sous eau",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Masques P3/FFP3 ajustés",
          "value": "Contrôle à chaque poste"
        },
        {
          "label": "Surveillance médicale arsenic",
          "value": "Selon le médecin du travail"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - RISQUE ARSENIC & PROTECTION COBALT\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez Hydromines, la santé à long terme de nos mineurs face aux risques chimiques invisibles est sacrée. À BOU-AZZER, l'arsenic est un poison redoutable. Seule une discipline absolue d'hygiène et de prévention préserve notre avenir et nos vies.\n\n2. Les Risques (L-KHATAR) : L'arsenic du minerai est classé cancérogène du Groupe 1 par le CIRC, le cobalt en Groupe 2A. Respirer ces poussières, année après année, provoque des lésions de la peau et des cancers du poumon, de la peau et de la vessie. Forer à sec est le geste le plus dangereux car il libère une poussière invisible mortelle omniprésente au fond.\n\n3. Prévention (L-WI7TAYA) : Réalisez la foration UNIQUEMENT SOUS EAU pour sceller la poussière d’arsenic dans les boues. Portez en permanence votre demi-masque à filtre P3 ou votre masque FFP3, bien ajusté. Ne mangez jamais au fond avec les mains souillées et passez tous obligatoirement par la douche de décontamination au vestiaire à chaque remontée.\n\n4. Cas d'exposition/Urgence (ILA KAN L-KHATAR) : Si le système d'arrosage tombe en panne (forant à sec) ou si votre masque P3 n'est plus étanche à BOU-AZZER, arrêtez immédiatement la foration. Reculez dans un secteur bien aéré et ventilé, changez d’urgence votre filtre P3 et rapportez instantanément le dysfonctionnement d'alimentation d'eau au responsable HSE.",
      "speechDarija": "وقت السلامة هيدرومين - خطر الأرسنيك والوقاية في منجم الكوبالت\n\n1. روح السلامة: فـ هيدرومين، صحة الخدام وسلامتو فـ بوأزر هي اللي كنسعاو ليها. الأرسنيك سام ومخفي، والصرامة فـ استعمال الماء وقوانين النظافة والماسك P3 هي السلاح الوحيد باش نحميو ريواتنا وصحة ولادنا.\n\n2. المخاطر: الأرسنيك لي فـ المعدن مصنف مسرطن من الدرجة 1 عند منظمة CIRC، والكوبالت من الدرجة 2A. تنفس هاد الغبرة عام ورا عام كيضر الجلدة وكيجيب سرطان الرية والجلدة والمثانة. التقيب بلا ماء (Foration à sec) كينشر غبرة سامة فـ الجو المضيّق وكيقتل الخدام ببطء.\n\n3. الوقاية: التقيب ديما وبلا نقاش يكون بالماء (Foration obligatoirement sous eau) وممنوع الخدمة فـ الناشف بصفة نهائية. لبس ديما المصفاة د التنفس الفئة الغليظة P3/FFP3 وتكون مزيرة على وجهك مزيان فـ السيكتور. الدوش كلي منين تطلع فـ الفيستيير واجب ومفروض قبل ما تلبس حوايجك د الزنقة باش ما تديش سموم الكوبالت والأرسنيك لعائلتك فـ الدار.\n\n4. حالة التعرض/الطوارئ: إلا تقطع الماء فـ الماكينة وبدا التقيب ناشف فـ بوأزر، حبس الخدمة ديك الساع، خرج لبلاصة مهوية، اغسل وجهك وبدل الفيلتر P3 د لْماسك عاجلاً وعلم المسؤول HSE وشاف دو بوست باش يطلقو الماء د لفرون وما تخدمش بصفة نهائية فـ الناشف."
    },
    "summary": "L'arsenic (Groupe 1 CIRC) et le cobalt (Groupe 2A) de Bou-Azzer sont des dangers toxiques majeurs. Foration sous eau, masque FFP3/P3 et douche d'hygiène sont vos protections vitales.",
    "technology": [
      "Foreuses équipées d'arrosage pressurisé permanent.",
      "Demi-masques de protection à étanchéité accrue type P3 / FFP3.",
      "Cabines de douches de décontamination à sas étanches."
    ],
    "laws": [
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)",
      "Loi 65-99 formant Code du travail"
    ],
    "criticalRisks": [
      {
        "title": "Foration à sec accidentelle",
        "description": "Mise en suspension massive de poussières de minerai arsenical."
      },
      {
        "title": "Cancers professionnels",
        "description": "Atteintes du poumon, de la peau et de la vessie après exposition prolongée."
      },
      {
        "title": "Contamination familiale",
        "description": "Poussières ramenées à la maison sur la peau et les vêtements de travail."
      }
    ],
    "goldenRules": [
      "Foration UNIQUEMENT et obligatoirement sous eau : interdiction rigoureuse de forer à sec.",
      "Port continu du masque de protection respiratoire P3/FFP3 à étanchéité testée.",
      "Douche corporelle intégrale obligatoire au vestiaire avant de quitter le chantier."
    ],
    "didYouKnow": "Le CIRC classe l'arsenic et ses composés inorganiques en Groupe 1 (cancérogène pour l'homme) et, depuis 2022, le cobalt métal et ses sels solubles en Groupe 2A. La foration sous eau et la protection respiratoire limitent l'exposition.",
    "motsCles": [
      "Risque arsenic",
      "Foration sous eau",
      "Masque FFP3",
      "Hygiène vestiaire",
      "Poussières de minerai"
    ],
    "conclusion": "Contre l'arsenic et le cobalt, la foration sous eau et le port rigoureux du masque FFP3 préservent durablement vos poumons.",
    "legalBaseIds": [
      "L2",
      "L6"
    ],
    "quiz": [
      {
        "question": "Dans quel groupe le CIRC classe-t-il l'arsenic et ses composés inorganiques ?",
        "options": [
          "Groupe 1 : cancérogène pour l'homme",
          "Matière explosive",
          "Substance sans danger"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Quelle est la directive d'Hydromines concernant la foration ?",
        "options": [
          "La foration obligatoirement sous eau pour capter l'arsenic, interdiction complète de forer à sec",
          "La foration à sec pour gagner du temps",
          "La foration manuelle sans masque ni eau"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Quel type de protection respiratoire est obligatoire face aux poussières de cobalt et d'arsenic ?",
        "options": [
          "Un demi-masque respiratoire haute protection à filtre P3 ou FFP3",
          "Un simple masque chirurgical en tissu",
          "Pas de masque nécessaire si la galerie est ventilée"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Comment le CIRC classe-t-il le cobalt métal et ses sels solubles (évaluation 2022) ?",
        "options": [
          "Groupe 2A : probablement cancérogène",
          "Groupe 1",
          "Sans danger"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Pourquoi se doucher et laisser sa tenue de travail au vestiaire ?",
        "options": [
          "Pour ne pas ramener la poussière d'arsenic à la maison",
          "Pour gagner du temps",
          "Ce n'est pas utile"
        ],
        "correctAnswer": 0
      }
    ]
  },
  {
    "id": "ET22",
    "category": "Géotechnique",
    "title": "Boulonnage & Ancrage (Split Set / Boulons Résine)",
    "introduction": "La maîtrise du soutènement par boulonnage (Split Set et boulons à résine bicomposante) est essentielle face aux risques d'effondrement de la couronne.",
    "fullSensitisation": {
      "risks": [
        "Éboulement catastrophique ou chute de blocs lors du forage sous une couronne non soutenue.",
        "Mauvais ancrage du boulon dû à un trou mal foré ou à un mélange défectueux de résine.",
        "Projection de débris ou chute sous l'axe de foration lors du boulonnage.",
        "Exposition à des niveaux sonores extrêmes provoquée par la boulonneuse pneumatique."
      ],
      "prevention": [
        "Ne jamais travailler ni forer sous une zone non purgée ou sans évaluation géotechnique préalable.",
        "Positionner impérativement le corps légèrement décalé par rapport à l'axe du trou (jamais directement dessous).",
        "Sonder le toit au marteau (un son creux signale un bloc décollé) et contrôler la tenue des boulons par essai d'arrachement selon la procédure.",
        "Respecter strictement les temps de prise de la résine bicomposante."
      ],
      "kpis": [
        {
          "label": "Essais d'arrachement réalisés",
          "value": "Selon procédure"
        },
        {
          "label": "Boulonnage sous couronne évaluée",
          "value": "Objectif : 100 %"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - BOULONNAGE ET ANCRAGE\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez Hydromines, le soutènement est un rempart de vie absolu. Aucun mineur ne doit forer ni charger sous une couronne non sécurisée. Notre discipline sur le boulonnage garantit la sérénité au fond.\n\n2. Les Risques (L-KHATAR) : Les chutes de blocs en couronne lors du forage sont mortelles. Se tenir directement sous le trou pendant la foration ou le boulonnage expose au pire danger de chute de pierre directe. Un boulon mal ancré donne une fausse sensation de sécurité, risquant un éboulement général.\n\n3. Prévention (L-WI7TAYA) : Posez les boulons (Split Set ou résine) selon le plan de soutènement. Ne vous positionnez jamais directement sous le trou de boulonnage en toit, tenez-vous toujours légèrement décalé. Attendez le durcissement complet de la résine.\n\n4. Cas d'exposition/Urgence (ILA KAN L-KHATAR) : Si le sondage au marteau donne un son creux, si un essai d'arrachement échoue ou si vous remarquez un glissement de plaque, stoppez tout. Évacuez sous zone déjà soutenue, balisez l'accès et informez immédiatement votre superviseur avant de renforcer le maillage.",
      "speechDarija": "وقت السلامة هيدرومين - السند بالبولوناج والأنكراج\n\n1. روح السلامة: فـ هيدرومين، السند ديال السقف والحيط هو السلاح الأول ديالنا ضد الموت. تا خدام ما يدخل يخدم ولا يتقب تحت سقف ما مسنودش مزيان. سلامة خوتنا هي اللولة.\n\n2. المخاطر: تساقط الأحجار والردم وقت التقيب كيكون فوري ومميت. الوقوف نيشان تحت التقب د البولوناج فـ السقف كيعرضك لخطر الموت المباشر فـ حالة طاح شي بلوك. بولون مركّب غلاط كيعطي إحساس كاذب بالأمان وكيسبب فـ ردم كلي للغاليري.\n\n3. الوقاية: ركب البولونات (سبليت ولا ريزين) حسب البلان د السوتونامو. فـ وقت البولوناج فـ السقف، وقف ديما فـ الجنب شوية ومائل (jamais sous le trou)، وماتوقفش نيشان تحت التقب. دق السقف بالمطرقة: الصوت الخاوي كيعني حجرة مفكوكة. والبولون كيتجرب بالتست ديال الجبيد (pull test) كيف كتقول البروسيدور.\n\n4. حالة التعرض/الطوارئ: إلا عطاك الدق بالمطرقة صوت خاوي، ولا فشل التست د الجبيد، ولا بانليك شي بولون تزحزح ولا السقف خدا شق، حبس الخدمة ديك الساع. تراجع اللور تحت السند اللي صحيح ومأمن، دير باريير تمنع المرور وعلم الشاف دو بوست فالبلاصة باش يتعاود الرش والبولوناج."
    },
    "summary": "Le boulonnage selon le plan de soutènement est le garant de la stabilité des galeries. Ne travaillez jamais sans soutènement et contrôlez la tenue des boulons par essai d'arrachement.",
    "technology": [
      "Boulons à friction Split Set, longueur selon le plan de soutènement.",
      "Cartouches de résine bicomposante.",
      "Vérin d'essai d'arrachement (pull tester) et barres de sondage."
    ],
    "laws": [
      "Loi 33-13 relative aux mines",
      "Règlement général sur l'exploitation des mines autres que les mines de combustibles (1938)",
      "Prescriptions d'hygiène et de sécurité des chantiers souterrains (référence à confirmer)"
    ],
    "criticalRisks": [
      {
        "title": "Forage sous toit non soutenu",
        "description": "Exposition mortelle à un effondrement direct du front ou de la couronne."
      },
      {
        "title": "Mauvais malaxage de la résine",
        "description": "Glissement du boulon sous charge par absence d'adhésion mécanique."
      },
      {
        "title": "Défaut de positionnement du mineur",
        "description": "Blessure dramatique par éjection de résine ou chute directe de débris sous le trou."
      }
    ],
    "goldenRules": [
      "Strict respect de la distance réglementaire d'avancement sans soutènement.",
      "Contrôle de la tenue des boulons par essai d'arrachement (pull test) selon la procédure de soutènement.",
      "Positionnement de sécurité obligatoire décalé hors de l'axe du forage."
    ],
    "didYouKnow": "Le sondage au marteau détecte les blocs décollés ; la tenue d'un Split Set se vérifie par un essai d'arrachement (pull test) à la fréquence fixée par la procédure de soutènement.",
    "motsCles": [
      "Boulonnage Split Set",
      "Boulons résine",
      "Essai d'arrachement",
      "Sondage au marteau",
      "Maille de boulonnage"
    ],
    "conclusion": "Un boulon correctement posé et contrôlé au marteau est la garantie d'un toit ancré qui protège chaque passage.",
    "legalBaseIds": [
      "L1",
      "L2",
      "L8"
    ],
    "quiz": [
      {
        "question": "Où le mineur doit-il se positionner par rapport à l'axe du trou lors du boulonnage en toit ?",
        "options": [
          "Toujours légèrement décalé par rapport à l'axe (jamais directement dessous)",
          "Directement sous le trou de forage",
          "Peu importe la position"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Comment vérifie-t-on la tenue d'un boulon Split Set posé ?",
        "options": [
          "En le regardant à distance",
          "Par un essai d'arrachement (pull test) selon la procédure",
          "En tirant dessus à la main"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Qui fixe la longueur et la maille des boulons ?",
        "options": [
          "Le plan de soutènement validé du chantier",
          "Le mineur, selon son habitude",
          "Personne"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Lors du sondage du toit au marteau, un son creux signifie...",
        "options": [
          "Un rocher sain",
          "Un bloc décollé à purger ou à soutenir",
          "Rien de particulier"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Est-il toléré de forer ou de travailler sous un toit non soutenu avant de boulonner ?",
        "options": [
          "Oui, si le travail prend moins de 5 minutes",
          "Jamais de la vie, c'est la règle d'or absolue",
          "Uniquement s'il n'y a pas d'eau"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET23",
    "category": "Opérations",
    "title": "Air Comprimé & Flexibles Pneumatiques",
    "introduction": "L'utilisation d'air comprimé sous haute pression pour alimenter les foreuses pneumatiques est indissociable du fond, mais comporte des risques mortels de déconnexion brutale (effet fouet).",
    "fullSensitisation": {
      "risks": [
        "Effet fouet mortel d'un flexible Ø32mm sous pression se déconnectant subitement.",
        "Desserrage ou rupture instantanée d'un raccord Victaulic mal positionné.",
        "Pénétration d'air comprimé ou poussières sous la peau (embolie gazeuse mortelle).",
        "Vannes d'isolement mal fermées lors du remplacement d'un flexible sous pression."
      ],
      "prevention": [
        "Purge réglementaire obligatoire de tout le circuit avant tout branchement ou déconnexion.",
        "Installation impérative et systématique de chaînettes ou élingues anti-fouet sur tous les raccords.",
        "Inspection visuelle méticuleuse du flexible avant chaque début de poste (usure, craquelures).",
        "Fermeture hermétique de toutes les vannes d'isolement avant d'opérer sur les lignes."
      ],
      "kpis": [
        {
          "label": "Élingues anti-fouet posées",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Flexibles inspectés par poste",
          "value": "Objectif : 100 %"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - AIR COMPRIMÉ ET FLEXIBLES PNEUMATIQUES\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez Hydromines, nous maîtrisons l'air autant que la roche. Un flexible sous haute pression n'est pas un simple câble, c'est une ligne d'énergie mortelle qui mérite un respect total et une inspection sans faille.\n\n2. Les Risques (L-KHATAR) : L'effet fouet d'un flexible Ø32mm sous pression peut briser un membre ou tuer instantanément en cas de rupture de raccord. Fermer une vanne d'isolement à moitié ou oublier de purger avant de manipuler expose à des éjections brutales d'air et de raccords Victaulic.\n\n3. Prévention (L-WI7TAYA) : Installez systématiquement des élingues anti-fouet sur tous les raccords. Purgez entièrement la ligne avant d'ouvrir ou de fermer un raccord. Vérifiez l'état des flexibles et fermez hermétiquement les vannes d'isolement d'air.\n\n4. Cas d'exposition/Urgence (ILA KAN L-KHATAR) : Si un flexible se décroche ou commence à siffler, ne tentez jamais de le rattraper ou de le plier à la main alors qu'il est sous pression. Éloignez-vous immédiatement de la zone d'impact, rejoignez le compresseur ou la vanne principale de coupure pour couper l'alimentation générale, puis sécurisez la zone.",
      "speechDarija": "وقت السلامة هيدرومين - البريسيون د الريح والفيليكسيبلات\n\n1. روح السلامة: فـ هيدرومين، الطاقة د الريح المضغوط هي باش كنخدمو، ولكن إلا ما حترمناهاش تقدر تقتلنا. هاد القوة كتطلب الصرامة فـ المراقبة ديال الفليكسيبلات قبل ومور كل بوسط.\n\n2. المخاطر: تقطيع ولا فتيق ديال فليكسيبل Ø32mm تحت ضغط عالي كيدير \"ضربة السوط\" (effet fouet) اللي كتقدر تهرس بنادم ولا تقتلو فالبلاصة. فتح تيجان من غير purge ولا vannes d'isolement مسدودين غي بالنص كيأدي لقذف حديدي مفاجئ د راكورات Victaulic وكيدير كارثة.\n\n3. الوقاية: دير ديما السلاسل د لمانع (élingues anti-fouet) فـ كاع التلاقيا والراكورات بلا إستثناء. بورجي (purger) الريح مزيان قبل ما تحل ولا تسد أي تلاقية. راقب ديما لـ flexibles واش طايبين ولا فيهم شق، وتأكد باللي لـ vannes d'isolement مسدودين مزيان باللوطو (LOTO).\n\n4. حالة التعرض/الطوارئ: إلا تفلت شي فليكسيبل وبدا يضرب ليمين وليسار أو بدا كيصفر، ما تحاولش تقبطو ولا تحبسو بيدك وهو فـ البريسيون. تباعد منو فوراً، وهرب من سيكتور الضربة، وامشي للروبيني ولا لـ compresseur الرئيسي وسد الريح د الغاليري كامل عاد صلح لـ راكور."
    },
    "summary": "L'air comprimé sous pression porte un risque mortel de coup de fouet. Purgez obligatoirement les circuits avant manipulation, employez des élingues anti-fouet et contrôlez l'isolement des lignes.",
    "technology": [
      "Chaînes et élingues de sécurité en acier (fouette-garde).",
      "Raccords rapides sécurisés à verrouillage mécanique Victaulic.",
      "Vannes de purge à boisseau sphérique cadenassables."
    ],
    "laws": [
      "Loi 65-99 formant Code du travail",
      "Décret n° 2-12-236 du 25 novembre 2013 (appareils et machines, vérifications périodiques)"
    ],
    "criticalRisks": [
      {
        "title": "Coups de fouet ou rupture raccord",
        "description": "Génération de trajectoires fustigeantes mortelles par détachement de flexible."
      },
      {
        "title": "Défaut d'étanchéité des vannes",
        "description": "Surpression résiduelle relâchée brutalement en pleine maintenance."
      },
      {
        "title": "Embolie par contact direct d'air",
        "description": "Infiltration mortelle d'air comprimé à travers l'épiderme par action directe."
      }
    ],
    "goldenRules": [
      "Purge d'air obligatoire vérifiée au manomètre avant de débrancher.",
      "Montage systématique et verrouillé d'élingues anti-fouet sur les canalisations d'air.",
      "Vérification de l'absence complète d'usure ou de hernie sur les gaines souples."
    ],
    "didYouKnow": "Un flexible d'air comprimé qui se déconnecte fouette violemment : l'élingue de sécurité limite ce mouvement.",
    "motsCles": [
      "Air comprimé",
      "Flexible pneumatique",
      "Élingue anti-fouet",
      "Purge de pression",
      "Vanne d'isolement"
    ],
    "conclusion": "L'air comprimé sous pression exige des raccords sécurisés par élingue anti-fouet et une purge systématique avant intervention.",
    "legalBaseIds": [
      "L6",
      "L9_VGP"
    ],
    "quiz": [
      {
        "question": "Quel est l'impact potentiel d'un flexible Ø32mm qui éclate sous pression sans élingue de sécurité ?",
        "options": [
          "Un léger coup de vent",
          "Un effet fouet (coup de fouet) de vitesse mortelle qui peut briser un membre ou tuer instantanément",
          "Aucun dommage"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Quelle intervention est strictement obligatoire avant de déconnecter un tuyau pneumatique ?",
        "options": [
          "La purge complète du circuit d'air comprimé",
          "L'arrosage à grande eau",
          "Replier le flexible en deux"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Quel équipement permet de retenir un flexible sous pression en cas de rupture de raccord ?",
        "options": [
          "Une élingue ou chaînette anti-fouet posée sur chaque jonction",
          "Du ruban adhésif classique",
          "Un simple serre-câble en plastique"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Que risque-t-on en opérant sur un flexible avec des vannes d'isolement mal fermées ?",
        "options": [
          "Une fuite de poussière légère",
          "Une éjection brutale de l'air et des raccords pouvant causer de graves blessures",
          "Une diminution mineure du débit d'air"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Peut-on tenter d'arrêter à la main un flexible qui fouette sous pression ?",
        "options": [
          "Oui, si on a des gants en cuir épais",
          "Absolument pas, il faut d'abord couper l'alimentation à la vanne principale",
          "Seulement en marchant dessus"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET24",
    "category": "Hygiène & Santé",
    "title": "Protection Auditive & Surdité Professionnelle",
    "introduction": "Face à des niveaux sonores très élevés (foreuse, LHD, tirs) au fond de la mine, la surdité professionnelle est progressive, indolore mais totalement irréversible.",
    "fullSensitisation": {
      "risks": [
        "Risque d'atteinte auditive au-delà de la valeur d'action supérieure de 85 dB(A) sur 8 h (directive européenne 2003/10/CE, référence internationale ; référence marocaine à confirmer).",
        "Niveaux de bruit destructeurs lors de la foration ou du tir.",
        "Négligence fatale due à l'absence de douleur immédiate (la surdité est sournoise).",
        "Perte progressive de socialisation et impossibilité d'entendre ses enfants."
      ],
      "prevention": [
        "Port systématique des bouchons d'oreille au fond.",
        "Double protection auditive (bouchons + casque anti-bruit) lors de la foration.",
        "Éloignement maximal des chantiers en activité ou des compresseurs en service.",
        "Dépistage périodique régulier par audiogramme médical."
      ],
      "kpis": [
        {
          "label": "Port des bouchons au fond",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Double protection à la foration",
          "value": "Objectif : 100 %"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - PROTECTION AUDITIVE ET SURDITÉ\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez Hydromines, nous protégeons tous nos sens. Au fond, le bruit est un ennemi invisible mais destructeur. Préserver son ouïe est essentiel pour rester efficace et préserver sa vie personnelle et familiale.\n\n2. Les Risques (L-KHATAR) : Les niveaux sonores au fond sont très élevés à la foration, au chargement et au tir ; les mesures sont à obtenir auprès du donneur d'ordre ou du médecin du travail. Repères internationaux (directive européenne 2003/10/CE) : dès 80 dB(A) sur 8 h, les protections sont mises à disposition ; dès 85 dB(A), leur port est obligatoire ; 87 dB(A), protections comprises, ne doit jamais être dépassé. La surdité professionnelle s'installe sans douleur clinique, mais elle est irréversible et détruit votre vie de famille.\n\n3. Prévention : Mettez vos bouchons d'oreille en entrant au fond. Portez impérativement le casque anti-bruit par-dessus lors de la foration et du tir. Respectez le repos auditif.\n\n4. Cas d'exposition/Urgence (ILA KAN L-KHATAR) : Si vous ressentez un sifflement ou bourdonnement intense (acouphène) après un passe, ou si vous n'entendez plus correctement les signaux faibles au fond, arrêtez-vous. Signalez-le au responsable HSE pour effectuer un examen audiométrique et réviser vos dispositifs protecteurs.",
      "speechDarija": "وقت السلامة هيدرومين - محاربة الصداع والسمع فـ المنجم\n\n1. روح السلامة: فـ هيدرومين، ودنينا وصحتنا هما الساس د الحياة ديالنا. الصداع فـ القاع عدو مخفي وما كيرحمش السمع. الحفاظ على السمع ديالنا واجب باش نقدرو نخدمو ونسمعو وليداتنا وعائلاتنا فـ الدار.\n\n2. المخاطر: مستويات الصداع فـ القاع عالية بزاف وقت التقيب، الشحن والتير، والعبارات خاصها تتطلب من عند الطبيب د الخدمة ولا الدونور دوردر. الوقاية واجبة فوق قيمة العمل 85 dB(A) على 8 سوايع د الخدمة (المعيار الدولي 2003/10/CE). الصرع والصداع d'oreilles ما كيديرش الحريق فـ اللول، ولكن منين كيمشي السمع كيمشي للأبد ومكيبقاش يرجع. وقيلة ما تسمع ولادك كيهدرو معاك فـ الدار يوما ما (La surdité est irréversible).\n\n3. الوقاية: دير ديما البوشونات د الودنين قبل ما تنزل لقاع المنجم. دير كاسك الصداع (casque anti-bruit) فوق البوشونات وقت التقيب بالبيرفوراتور والضرب. تباعد من الماكينات اللي مجهدة والكومبريسورات.\n\n4. حالة التعرض/الطوارئ: إلا حسيتي بوشيش ولا صفير مجهد فـ ودنك مورا البوسط، ولا تقال عليك السمع فـ القاع حتى مبقيتيش تسمع لاريال ولا راديو د السكور، علم شاف دو بوست فورا، وامشي مع المسؤول HSE للعيادة باش دير تست د السمع (audiogramme) د عاجل قبل ما يتفاقم الخطر."
    },
    "summary": "Le bruit au fond est très élevé. Protégez-vous obligatoirement avec des bouchons et utilisez la double protection lors de la foration pneumatique face au risque de surdité irréversible.",
    "technology": [
      "Bouchons d'oreille en mousse haute atténuation.",
      "Casques antibruit passifs et actifs haute performance.",
      "Mesureurs de dosimétrie acoustique portatifs pour mineurs."
    ],
    "laws": [
      "Loi 65-99 formant Code du travail"
    ],
    "criticalRisks": [
      {
        "title": "Dépassement du seuil critique",
        "description": "Exposition prolongée au-delà de la valeur d'action supérieure de 85 dB(A) sur 8 h."
      },
      {
        "title": "Invisibilité et absence de douleur",
        "description": "Aggravation sournoise de l'atteinte par absence de signaux douloureux directs."
      },
      {
        "title": "Défaut de vigilance auditive fond",
        "description": "Incapacité d'entendre les alarmes ou signaux de géologie mouvante (crépitements de la roche)."
      }
    ],
    "goldenRules": [
      "Port obligatoire de bouchons d'oreilles dès l'accès au puits ou à la descenderie.",
      "Double protection auditive obligatoire lors de la conduite ou de la foration active.",
      "Contrôle audiométrique selon la périodicité fixée par le médecin du travail."
    ],
    "didYouKnow": "La surdité professionnelle détruit de manière définitive les cellules ciliées de l'oreille interne. Une fois abîmées, ces cellules ne se régénèrent jamais, d'où le caractère irréversible de cette pathologie.",
    "motsCles": [
      "Protection auditive",
      "Bouchons d'oreille",
      "Casque anti-bruit",
      "Prévention surdité",
      "Niveau sonore dB"
    ],
    "conclusion": "Votre capital auditif est irremplaçable : portez systématiquement vos bouchons et casques anti-bruit au fond.",
    "legalBaseIds": [
      "L6"
    ],
    "quiz": [
      {
        "question": "Au-delà de quel niveau d'exposition sur 8 h la protection auditive est-elle nécessaire ?",
        "options": [
          "60 dB(A), bruit d'un bureau",
          "85 dB(A), valeur d'action supérieure (directive 2003/10/CE)",
          "115 dB(A)"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Quelle est la règle d'or concernant la protection auditive ?",
        "options": [
          "Bouchons dès l'entrée au fond, et double protection (bouchons + casque) à la foration",
          "Pas d'EPI si on travaille vite",
          "Uniquement des gants"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Pourquoi le mineur sous-estime-t-il souvent le risque de surdité professionnelle ?",
        "options": [
          "Parce que la perte auditive est progressive et totalement indolore au début",
          "Parce que l'ouïe s'améliore avec l'âge",
          "Parce que le fond est silencieux"
        ],
        "correctAnswer": 0
      },
      {
        "question": "Quelles sont les répercussions de la surdité professionnelle dans la vie quotidienne ?",
        "options": [
          "Aucun impact notable",
          "Une perte de socialisation et ne plus pouvoir entendre correctement ses propres enfants parler",
          "Une meilleure concentration professionnelle"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Comment bien poser un bouchon en mousse ?",
        "options": [
          "Le rouler finement, tirer l'oreille vers le haut, l'enfoncer et le tenir le temps qu'il gonfle",
          "L'enfoncer à moitié",
          "Le poser sans le rouler"
        ],
        "correctAnswer": 0
      }
    ]
  },
  {
    "id": "ET25",
    "category": "Hygiène & Santé",
    "title": "Chaleur, Hydratation & Jeûne (Ramadan)",
    "introduction": "Au fond comme en surface, la chaleur, l'effort et le manque d'eau font baisser la vigilance et peuvent mener au coup de chaleur. Pendant le Ramadan, l'effort en plein jeûne demande une organisation du travail attentive et respectueuse du choix de chacun.",
    "fullSensitisation": {
      "risks": [
        "Épuisement par la chaleur (maux de tête, nausées, vertiges, faiblesse, forte transpiration) pouvant évoluer rapidement vers le coup de chaleur.",
        "Coup de chaleur : confusion, malaise, perte de connaissance ; urgence vitale si le traitement est retardé.",
        "Baisse de la vigilance et du jugement sous la chaleur : erreurs de conduite, de purge ou de manipulation.",
        "Déshydratation aggravée pendant le jeûne lorsque l'effort physique intense a lieu aux heures chaudes ou en fin de journée."
      ],
      "prevention": [
        "Boire de l'eau en petites quantités et régulièrement, avant d'avoir soif, en dehors des périodes de jeûne.",
        "Connaître les premiers signes et ne jamais les cacher : arrêt du travail, zone fraîche, eau, information du chef de poste.",
        "Surveillance mutuelle en binôme : toute confusion ou tout malaise est une urgence, la personne n'est jamais laissée seule.",
        "Organisation du travail adaptée pendant le Ramadan : tâches les plus dures et les plus chaudes planifiées aux moments les plus favorables, pauses à l'abri, aucun jugement sur le choix de jeûner ou non."
      ],
      "kpis": [
        {
          "label": "Points d'eau potable accessibles dans chaque zone de travail",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Binômes de surveillance mutuelle en zone chaude",
          "value": "Objectif : 100 %"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - CHALEUR, HYDRATATION ET JEÛNE\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez Hydromines, on prend soin de son corps comme de sa machine. La chaleur ne prévient pas : elle fait baisser la vigilance, et c'est là que l'erreur arrive. Le jeûne est un choix personnel, respecté ; personne n'est jugé, ni pour jeûner, ni pour ne pas jeûner.\n\n2. Les Risques (L-KHATAR) : L'épuisement par la chaleur (mal de tête, nausée, vertige, faiblesse, forte transpiration, crampes) peut devenir un coup de chaleur en peu de temps : confusion, malaise, perte de connaissance. C'est une urgence. Un effort intense dans la chaleur, sans eau pendant des heures, augmente le risque de déshydratation.\n\n3. Prévention (L-WI7TAYA) : Buvez par petites quantités, régulièrement, avant d'avoir soif. Connaissez les premiers signes et ne les cachez pas. Travaillez en binôme et regardez-vous. Pendant le Ramadan, le chef organise, autant que possible, les tâches les plus dures et les plus chaudes aux moments les plus favorables, et prévoit des pauses à l'abri. Entre le coucher du soleil et l'aube, buvez et mangez suffisamment et dormez.\n\n4. Cas d'exposition/Urgence (ILA KAN L-KHATAR) : Au premier signe, arrêtez le travail, allez dans un endroit frais, buvez lentement et prévenez le chef de poste. En cas de confusion, de parole embrouillée ou de perte de connaissance : alerte immédiate, refroidissez la personne et ne la laissez jamais seule. La décision de rompre le jeûne appartient à la personne et à son médecin : personne ne l'impose, personne ne l'empêche.",
      "speechDarija": "وقت السلامة هيدرومين - السخانة، الما والصيام\n\n1. روح السلامة: فـ هيدرومين، كنهتمو بجسمنا بحال الماشين. السخانة ما كتعلمش: كتنقص اليقظة، ومن هنا كيجي الغلط. الصيام اختيار شخصي، ومحترم؛ حتى واحد ما كيتحكم عليه، لا باش صام، لا باش ما صامش.\n\n2. المخاطر: الإرهاق د السخانة (وجع الراس، الغثيان، الدوخة، الضعف، العرق بزاف، التقلصات) يقدر يولي ضربة شمس فـ وقت قصير: الارتباك، الإغماء، فقدان الوعي. هادي حالة مستعجلة. المجهود الكبير فـ السخانة، بلا ما لساعات، كيزيد خطر الجفاف.\n\n3. الوقاية: اشرب شوية شوية، بانتظام، قبل ما تعطش. عرف العلامات الأولى وما تخبيهاش. خدمو جوج جوج وشوفو بعضياتكم. فـ رمضان، الشاف كينظم، قدر الإمكان، الخدمات الأصعب والأسخن فـ الأوقات الأنسب، وكيعطي استراحات فـ الظل. من الغروب حتى للفجر، اشرب وكل مزيان ونعس.\n\n4. حالة الطوارئ: عند أول علامة، وقف الخدمة، مشي لبلاصة باردة، اشرب بشوية وعلم الشاف دو بوست. فـ حالة الارتباك، الهضرة المخلطة ولا الإغماء: إنذار دغيا، بردو الشخص وما تخليهش بوحدو أبدا. قرار الفطر هو للشخص ولطبيبو: حتى واحد ما كيفرضو، وحتى واحد ما كيمنعو."
    },
    "summary": "La chaleur fait baisser la vigilance et peut mener au coup de chaleur. Buvez avant d'avoir soif, connaissez les signes, surveillez-vous en binôme, et organisez le travail avec respect pendant le Ramadan.",
    "technology": [
      "Points d'eau potable accessibles dans les zones de travail.",
      "Zones de repos à l'abri et ventilées.",
      "Mesure de la température et de l'humidité selon les moyens du site."
    ],
    "laws": [
      "Loi 65-99 formant Code du travail"
    ],
    "criticalRisks": [
      {
        "title": "Coup de chaleur",
        "description": "Confusion, malaise ou perte de connaissance : urgence vitale si le traitement est retardé."
      },
      {
        "title": "Vigilance réduite",
        "description": "La chaleur altère l'attention et le jugement, ce qui multiplie les erreurs aux postes à risque."
      },
      {
        "title": "Signes cachés par peur du regard",
        "description": "Un mineur qui n'ose pas s'arrêter aggrave sa situation et celle de l'équipe."
      }
    ],
    "goldenRules": [
      "Boire de l'eau en petites quantités et régulièrement, avant d'avoir soif.",
      "Au premier signe (vertige, nausée, mal de tête, crampes), arrêter, se mettre au frais et prévenir.",
      "Travailler en binôme : confusion ou malaise = urgence, la personne n'est jamais laissée seule."
    ],
    "didYouKnow": "Le coup de chaleur peut faire monter la température du corps très rapidement, en une dizaine de minutes, et il est mortel si le traitement tarde. L'épuisement par la chaleur peut aussi survenir dans des conditions modérées lorsque l'effort est important (NIOSH).",
    "motsCles": [
      "Chaleur",
      "Hydratation",
      "Coup de chaleur",
      "Ramadan",
      "Binôme"
    ],
    "conclusion": "On protège la vigilance et la santé de chacun : eau, repos, binôme, et respect du choix de chacun pendant le Ramadan.",
    "legalBaseIds": [
      "L6"
    ],
    "quiz": [
      {
        "question": "Quand faut-il boire lorsqu'on travaille dans la chaleur (hors période de jeûne) ?",
        "options": [
          "Seulement quand on a très soif",
          "Par petites quantités et régulièrement, avant d'avoir soif",
          "Une grande quantité en fin de poste"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un collègue est confus, parle de façon embrouillée et vacille. Que faites-vous ?",
        "options": [
          "Je le laisse se reposer seul",
          "Je donne l'alerte, je le refroidis et je ne le laisse pas seul",
          "Je lui demande de finir sa tâche d'abord"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Pendant le Ramadan, quelle attitude est la bonne ?",
        "options": [
          "Obliger tout le monde à rompre le jeûne",
          "Respecter le choix de chacun, organiser le travail avec soin, et arrêter le travail si des signes apparaissent",
          "Ignorer les signes pour ne pas gêner"
        ],
        "correctAnswer": 1
      }
    ]
  },
  {
    "id": "ET26",
    "category": "Leadership",
    "title": "Accueil sécurité du nouveau et du sous-traitant",
    "introduction": "Un nouvel arrivant, employé ou sous-traitant, ne connaît ni les dangers de notre chantier, ni nos règles, ni nos alarmes. Les premiers jours sont les plus exposés : un accueil sécurité clair, avec un parrain, protège le nouveau et toute l'équipe.",
    "fullSensitisation": {
      "risks": [
        "Méconnaissance des dangers propres au chantier, des zones interdites et des consignes d'évacuation par le nouvel arrivant.",
        "Nouvel arrivant laissé seul, sans parrain, aux postes à risque pendant les premiers jours.",
        "Sous-traitant non informé des règles du site, du plan d'urgence et des interdictions (zones, énergies, circulation).",
        "Réticence du nouveau à poser des questions ou à signaler un doute par peur du jugement."
      ],
      "prevention": [
        "Accueil sécurité avant tout démarrage : dangers du chantier, zones interdites, circulation, alarmes, issues, point de rassemblement, EPI exigés.",
        "Désignation d'un parrain expérimenté pour chaque nouvel arrivant, avec une présence continue pendant la période d'intégration définie par le site.",
        "Même accueil et mêmes règles pour les sous-traitants, avant leur première intervention, avec une personne de contact identifiée.",
        "Vérification de la compréhension : le nouveau reformule les règles clés et sait montrer la sortie et donner l'alerte."
      ],
      "kpis": [
        {
          "label": "Nouveaux arrivants et sous-traitants accueillis avant démarrage",
          "value": "Objectif : 100 %"
        },
        {
          "label": "Nouveaux arrivants avec un parrain désigné",
          "value": "Objectif : 100 %"
        }
      ],
      "speech": "MOMENT DE SÉCURITÉ HYDROMINES - ACCUEIL SÉCURITÉ DU NOUVEAU ET DU SOUS-TRAITANT\n\n1. Esprit de sécurité (R-ROU7 D S-SEKURITÉ) : Chez Hydromines, on accueille le nouveau comme on voudrait être accueilli : on lui montre les dangers avant de lui donner un poste. Un nouveau qui ne sait pas est un danger pour lui et pour nous.\n\n2. Les Risques (L-KHATAR) : Le nouveau ne connaît pas les zones interdites, les alarmes, les issues, ni les règles de circulation. Laissé seul aux postes à risque, il peut se faire blesser ou blesser un collègue. Le sous-traitant qui ne connaît pas nos règles court le même risque. Et beaucoup n'osent pas poser de question.\n\n3. Prévention (L-WI7TAYA) : Avant le démarrage, chaque nouveau et chaque sous-traitant reçoit l'accueil sécurité : dangers du chantier, zones interdites, circulation, alarmes, issues, point de rassemblement, EPI. Un parrain est désigné et reste avec lui pendant la période d'intégration définie par le site. À la fin, le nouveau reformule les règles clés et montre la sortie.\n\n4. Cas d'exposition/Urgence (ILA KAN L-KHATAR) : Si un nouveau ou un sous-traitant est trouvé sans accueil ou seul à un poste à risque, on arrête, on l'accompagne en lieu sûr, on prévient le chef de poste et on fait l'accueil avant de continuer. Tout nouveau a le droit de dire « je ne sais pas » et de demander.",
      "speechDarija": "وقت السلامة هيدرومين - استقبال السلامة د الجديد والمقاول\n\n1. روح السلامة: فـ هيدرومين، كنستقبلو الجديد بحال ما بغينا يستقبلونا: كنوريوه الأخطار قبل ما نعطيوه بوسط. الجديد لي ما كيعرفش خطر عليه وعلينا.\n\n2. المخاطر: الجديد ما كيعرفش البلايص الممنوعة، الإنذارات، المخارج، ولا قواعد السير. إلى تخلى بوحدو فـ بوسطات فيها الخطر، يقدر يتصاب ولا يصيب واحد من الكوليگ. والمقاول لي ما كيعرفش قواعدنا فيه نفس الخطر. وبزاف ما كيتجراوش يسولو.\n\n3. الوقاية: قبل ما يبدا، كل جديد وكل مقاول كيتلقى استقبال السلامة: أخطار الشانطي، البلايص الممنوعة، السير، الإنذارات، المخارج، نقطة التجمع، الـEPI. كيتعين ليه واحد كيمشي معاه (البارين) وكيبقى معاه فـ مدة الاندماج لي كيحددها السيت. فـ الأخير، الجديد كيعاود القواعد الأساسية وكيوري المخرج.\n\n4. حالة الطوارئ: إلى لقينا جديد ولا مقاول بلا استقبال ولا بوحدو فـ بوسط فيه الخطر: كنوقفو، كنودوه لبلاصة آمنة، كنعلمو الشاف دو بوست، وكنديرو الاستقبال قبل ما نكملو. كل جديد عندو الحق يقول « ما عرفتش » ويسول."
    },
    "summary": "Un nouveau ou un sous-traitant ne connaît pas nos dangers. Accueil sécurité avant le démarrage, parrain désigné, règles reformulées : on protège le nouveau et l'équipe.",
    "technology": [
      "Livret ou support d'accueil sécurité du site.",
      "Plan du chantier avec zones interdites, issues et point de rassemblement.",
      "Registre d'accueil signé (nouveaux arrivants et sous-traitants)."
    ],
    "laws": [
      "Loi 65-99 formant Code du travail"
    ],
    "criticalRisks": [
      {
        "title": "Nouveau laissé seul",
        "description": "Un nouvel arrivant seul à un poste à risque, sans connaître les dangers ni les alarmes, est exposé dès les premiers jours."
      },
      {
        "title": "Sous-traitant non informé",
        "description": "Un sous-traitant qui ignore nos règles, nos zones interdites et notre plan d'urgence met en danger toute l'équipe."
      },
      {
        "title": "Peur de poser la question",
        "description": "Un nouveau qui n'ose pas dire « je ne sais pas » avance avec un doute dangereux."
      }
    ],
    "goldenRules": [
      "Pas d'accueil sécurité, pas de démarrage : le nouveau et le sous-traitant sont accueillis avant leur premier poste.",
      "Chaque nouveau a un parrain désigné et n'est jamais laissé seul aux postes à risque pendant l'intégration définie par le site.",
      "On vérifie la compréhension : le nouveau reformule les règles clés et montre la sortie."
    ],
    "didYouKnow": "Les premiers jours à un nouveau poste sont une période où l'on connaît le moins les dangers du lieu : c'est pourquoi l'accueil et l'accompagnement par un collègue expérimenté sont une mesure de prévention de base.",
    "motsCles": [
      "Accueil",
      "Nouveau",
      "Sous-traitant",
      "Parrain",
      "Intégration"
    ],
    "conclusion": "Un bon accueil sécurité, c'est un collègue qui rentre sain et sauf dès le premier jour.",
    "legalBaseIds": [
      "L6"
    ],
    "quiz": [
      {
        "question": "Quand le nouvel arrivant doit-il recevoir l'accueil sécurité ?",
        "options": [
          "Après quelques semaines de travail",
          "Avant son démarrage au poste",
          "Seulement s'il en fait la demande"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Un nouveau est trouvé seul à un poste à risque, sans accueil. Que faites-vous ?",
        "options": [
          "Je le laisse apprendre sur le tas",
          "J'arrête, je l'accompagne en lieu sûr, je préviens le chef de poste et on fait l'accueil",
          "Je lui donne quelques conseils et je repars"
        ],
        "correctAnswer": 1
      },
      {
        "question": "Les sous-traitants sont-ils concernés par l'accueil sécurité ?",
        "options": [
          "Non, ils ont leurs propres règles",
          "Oui, avant leur première intervention, avec une personne de contact identifiée",
          "Seulement pour les travaux de plus d'une semaine"
        ],
        "correctAnswer": 1
      }
    ]
  }
];

const SITE_MAPPING: Record<string, Site[]> = {
  "ET1": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET2": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET3": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET4": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET5": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET6": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET7": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET8": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET9": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET10": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET11": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET12": [
    "SMI",
    "OUANSIMI"
  ],
  "ET13": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET14": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET15": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET16": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET17": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET18": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET19": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET20": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET21": [
    "BOU-AZZER",
    "OUANSIMI"
  ],
  "ET22": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET23": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET24": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET25": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ],
  "ET26": [
    "SMI",
    "OUMEJRANE",
    "KOUDIA",
    "OUANSIMI",
    "BOU-AZZER"
  ]
};

const DUREE_MAPPING: Record<string, number> = {
  "ET1": 10,
  "ET2": 10,
  "ET3": 10,
  "ET4": 10,
  "ET5": 10,
  "ET6": 10,
  "ET7": 10,
  "ET8": 10,
  "ET9": 10,
  "ET10": 10,
  "ET11": 10,
  "ET12": 10,
  "ET13": 10,
  "ET14": 10,
  "ET15": 10,
  "ET16": 10,
  "ET17": 10,
  "ET18": 10,
  "ET19": 10,
  "ET20": 10,
  "ET21": 15,
  "ET22": 15,
  "ET23": 10,
  "ET24": 10,
  "ET25": 10,
  "ET26": 10
};

export const ENRICHED_THEMES: EnrichedSafetyTheme[] = BASE_THEMES.map(theme => {
  return {
    ...theme,
    sites: theme.sites || SITE_MAPPING[theme.id] || [],
    duree: theme.duree || DUREE_MAPPING[theme.id] || 10
  };
});
