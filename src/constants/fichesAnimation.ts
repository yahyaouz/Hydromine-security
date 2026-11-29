// Fiches d'animation « Causeries Hydromines » : l'outil que le chef ou le responsable de chantier tient en main.
// Tout ce qui est « À LIRE » est écrit mot à mot (FR + Darija). Tout ce qui est « À FAIRE » est un geste, pas lu à voix haute.
// Le contenu détaillé des 24 thèmes (safetyCulture.ts) reste la trace écrite pour l'auditeur ISO ; ces fiches sont l'outil terrain.
// Règle : aucune valeur propre à un site (délai de réentrée, distance, codes de klaxon, itinéraire) n'est écrite ici :
// la fiche demande de la lire sur la consigne du site.

export interface Bilingue { fr: string; dr: string; }

export interface FicheBloc {
  numero: string;            // ①, ②…
  titre: string;
  minutes: number;
  aLire?: Bilingue;
  aFaire?: Bilingue;
}

export interface FicheReponse { disent: Bilingue; repondre: Bilingue; }

export interface FicheAnimation {
  themeId: string;           // ex. "ET1"
  titreCourt: string;
  duree: number;             // minutes, rituel compris
  ou: Bilingue;              // où se placer
  materiel: Bilingue;        // ce que j'apporte
  blocs: FicheBloc[];        // ① à ④
  question: {                // ⑤
    minutes: number;
    fr: string; dr: string;
    reponses: FicheReponse[];
    siPersonneNeRepond: Bilingue;
  };
  engagement: Bilingue;      // ⑥ (phrase à lire)
  pieges: Bilingue[];        // pour le chef, pas lu à voix haute
}

const b = (fr: string, dr: string): Bilingue => ({ fr, dr });

// ── Le rituel Hydromines : identique à chaque causerie, donc rien à préparer ───────────────────────────────
export const RITUEL_OUVERTURE: { minutes: number; gestes: Bilingue[] } = {
  minutes: 1,
  gestes: [
    b(`Moteurs coupés.`, `الموطورات طافية.`),
    b(`Demi-cercle en zone sûre : sous terrain soutenu, jamais sous une zone non purgée, jamais dans un passage d'engin.`, `نص دايرة فـ بلاصة آمنة: تحت سقف مسنود، ماشي تحت بلاصة ما تبيرجاتش، وماشي فـ ممر د الماشينات.`),
    b(`Je compte à voix haute et je note le nombre de présents.`, `كنعد الحاضرين بصوت عالي وكنكتب العدد.`),
  ],
};
export const RITUEL_NOUVEAU: Bilingue = b(
  `Si j'ai un nouveau ou un aide-mineur aujourd'hui : je le mets à côté de moi et je lui fais répéter les 4 gestes à la fin.`,
  `إلى كان عندي واحد جديد ولا مساعد ماينور اليوم: كنحطو حدايا وكنخليه يعاود الربعة حركات فـ الأخير.`,
);
export const RITUEL_ENGAGEMENT_FAIRE: Bilingue = b(
  `Noter deux ou trois engagements, avec le nom. Puis la phrase de fin : le chef lance, l'équipe répond.`,
  `كتب جوج ولا تلاتة د الالتزامات مع السمية. من بعد جملة الختم: الشاف كيبدا والفريق كيجاوب.`,
);
export const PHRASE_FIN = {
  chef: b(`Tous responsables, tous vigilants.`, `كلنا مسؤولين، كلنا واعيين.`),
  equipe: b(`Ce soir, on repart comme on est venus.`, `العشية، كنرجعو كيف ما جينا.`),
};
export const REGLE_DEBORDEMENT = b(
  `Si le temps déborde, on coupe dans le bloc ③, jamais dans la démonstration ni dans la question.`,
  `إلى فات الوقت، كنقصو من البلوك ③، عمرنا من العرض ولا من السؤال.`,
);

export const FICHES_ANIMATION: Record<string, FicheAnimation> = {};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET1 · PURGE ET SOUTÈNEMENT
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET1 = {
  themeId: "ET1",
  titreCourt: "Purge et soutènement",
  duree: 10,
  ou: b(
    `Au chantier, équipe en demi-cercle sous terrain déjà boulonné. Jamais sous une zone non purgée.`,
    `فـ الشانطي، الفريق فـ نص دايرة تحت سقف مبولون من قبل. عمرنا تحت بلاصة ما بيرجاتش.`),
  materiel: b(
    `Mon marteau, une barre à purger et, si possible, un bout de Split Set usagé.`,
    `المطرقة ديالي، بارة د البيرج، وإلى أمكن قطعة د السبليت سيت قديمة.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Levez la tête et regardez le toit au-dessus de vous. [attendre 3 secondes] Qui peut me dire si cette plaque-là tient ou si elle est décollée ? [laisser répondre] Personne ne peut le savoir avec les yeux. Moi non plus. C'est pour ça qu'on sonde. »`,
        `« رفعو روسكم وشوفو السقف لي فوقكم. [تسنى 3 ثواني] شكون يقدر يقول ليا واش هاد الحجرة شادة ولا مفكوكة؟ [خليهم يجاوبو] حتى واحد ما يقدر يعرف بالعين. حتى أنا. على هادشي كندقو بالمطرقة. »`),
      aFaire: b(
        `Garder le marteau à la main pendant toute l'accroche, sans frapper encore.`,
        `خلي المطرقة فـ يدك طول الافتتاح، بلا ما تدق دابا.`),
    },
    {
      numero: "②", titre: "La démonstration", minutes: 2,
      aFaire: b(
        `Frapper le toit avec le manche du marteau à un endroit sain, faire écouter. Puis frapper près d'une fissure ou d'un bloc suspect, faire écouter la différence. Faire venir deux mineurs pour frapper eux-mêmes.`,
        `دق السقف بعود المطرقة فـ بلاصة صحيحة وخليهم يسمعو. من بعد دق حدا شق ولا حجرة مشكوك فيها وخليهم يسمعو الفرق. نادي جوج د الماينورات يدقو بيدهم.`),
      aLire: b(
        `« Écoutez bien. Ça, c'est le son plein : la roche est tenue. [frapper] Et ça, c'est le son creux : la roche est décollée, elle va tomber. [frapper] Venez, frappez vous-mêmes. Celui qui sait entendre la différence, il se sauve lui-même. »`,
        `« سمعو مزيان. هادا هو الصوت المعمور: الحجرة شادة. [دق] وهادا الصوت الخاوي: الحجرة مفكوكة، غادي تطيح. [دق] اجيو دقو نتوما براسكم. اللي عرف يسمع الفرق، راه نجّى راسو. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Un bloc gros comme un ballon de foot pèse environ 15 kilos. Tombé de 4 mètres sur une nuque, il tue. Pas blessé : il tue. Et il ne prévient pas : il tombe en moins d'une seconde, personne n'a le temps de s'écarter. Ce qui le décolle, c'est le tir qui a ébranlé la roche, l'eau qui s'infiltre dans les fissures, et le temps qui passe sans qu'on purge. Nos engins ST2D et ST2G ont des cabines solides, mais nous, au front, on n'a rien au-dessus de la tête à part ce qu'on a purgé et boulonné nous-mêmes. »`,
        `« حجرة قد الكورة د الفوط فيها تقريباً 15 كيلو. إلى طاحت من 4 متر على رقبة إنسان، كتقتل. ماشي كتجرح: كتقتل. وما كتسبقش تعلم: كتطيح فـ أقل من ثانية، حتى واحد ما عندو الوقت يتبعد. وشنو كيفكها؟ التير لي زعزع الصخرة، والما لي كيدخل فـ الشقوق، والوقت لي كيدوز بلا بيرج. الماشينات ST2D و ST2G عندها كابينات قاسحة، ولكن حنا فـ لفرون ما عندنا حتى حاجة فوق روسنا غير لي بيرجنا وبولونا بيدينا. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes, toujours dans cet ordre. Un : je regarde le toit et les parements, et j'arrose si ça poussière, parce qu'on ne voit pas une fissure sous la poussière. Deux : je sonde au marteau, partout où je vais passer et travailler. Trois : je purge avec la barre longue, debout sous le terrain déjà boulonné, et j'avance du terrain sûr vers le terrain neuf, jamais l'inverse, et jamais sous le bloc que je fais tomber. Quatre : je boulonne selon le plan de soutènement : le type, la longueur et la maille sont écrits dessus, ce n'est pas à moi de les choisir. »`,
        `« ربعة حركات، ديما بهاد الترتيب. واحد: كنشوف السقف والجوانب، وكنرش بالما إلى كان الغبار، حيت الشق ما كيتبانش تحت الغبرة. جوج: كندق بالمطرقة، فـ كل بلاصة غادي ندوز ونخدم فيها. تلاتة: كنبيرج بالبارة الطويلة، واقف تحت البلاصة لي مبولونيا، وكنتقدم من البلاصة الآمنة للجديدة، ماشي العكس، وعمري ما نوقف تحت الحجرة لي كنطيح. ربعة: كنبولون حسب البلان د السوتونامو: النوع والطول والماي مكتوبين فيه، ماشي أنا لي غادي نختارهم. »`),
      aFaire: b(
        `Faire répéter les 4 gestes à voix haute par toute l'équipe, en comptant sur les doigts. Puis demander à un mineur : « Montre-moi où tu te mettrais pour purger ce bloc. » Corriger sa position devant tout le monde, sans l'humilier. Si le temps manque, garder la répétition et sauter cette dernière demande.`,
        `خلي الفريق كامل يعاود الربعة حركات بصوت عالي وهوما كيعدو على صوابعهم. من بعد سول ماينور: « وريني فين غادي توقف باش تبيرج هاد الحجرة. » صحح بلاصتو قدام الجميع بلا ما تحشمو. إلى ضاق الوقت، خلي التعاود وسير فوق هاد السؤال.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Maintenant je vous demande quelque chose, et je veux une vraie réponse : qu'est-ce qui vous empêche de purger correctement sur ce chantier ? »`,
    dr: `« دابا غادي نسولكم سوال، وبغيت جواب بالحق: شنو لي كيمنعكم ديرو البيرج مزيان فـ هاد الشانطي؟ »`,
    reponses: [
      { disent: b(`« On est pressés, on n'a pas le temps »`, `« كنتسراو، ما عندناش الوقت »`),
        repondre: b(`« Le temps de purge fait partie du temps de poste. Si quelqu'un te presse, tu me l'envoies : c'est moi qui réponds, pas toi. »`, `« وقت البيرج داخل فـ وقت البوسط. إلى شي واحد زربك عليك، سيفطو ليا: أنا لي كنجاوب، ماشي نتا. »`) },
      { disent: b(`« La barre est trop courte / tordue / cassée »`, `« البارة قصيرة / عوجة / مكسرة »`),
        repondre: b(`« Montre-la-moi tout de suite. » Et la faire remplacer le jour même : une promesse non tenue ici tue la causerie suivante.`, `« وريها ليا دابا. » وتبدل نهار نفسو: وعد ما تحققش كيقتل الكوزري لي من بعد.`) },
      { disent: b(`« On ne voit rien, trop de poussière »`, `« ما كنشوفو والو، بزاف د الغبرة »`),
        repondre: b(`« Pas d'eau, pas de purge. On arrose d'abord, sinon on ne commence pas. »`, `« ما كاين الما، ما كاين بيرج. كنرشو الأول، وإلا ما كنبداوش. »`) },
      { disent: b(`« Le toit est bon ici, pas besoin »`, `« السقف مزيان هنا، ما كاين لاش »`),
        repondre: b(`« On l'a tous cru un jour. C'est exactement ce que disait l'équipe d'avant. On sonde quand même : ça prend deux minutes. »`, `« كلنا كنا كنقولو هادشي نهار من النهارات. هادا بالضبط لي كان كيقول الفريق لي قبلنا. كنسونديو بكل حال: كياخد جوج دقايق. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà vu une pierre tomber juste après avoir purgé ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شاف حجرة طاحت مباشرة من بعد البيرج؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui sur la purge. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم فـ البيرج. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne jamais animer cette causerie sous un toit non purgé : c'est le piège le plus fréquent et le plus grave.`, `عمرك ما دير هاد الكوزري تحت سقف ما بيرجاتش: هادا هو الفخ الأكثر تكراراً والأخطر.`),
    b(`Ne pas lire en tournant le dos à l'équipe ni en regardant le téléphone en continu : lire une phrase, lever les yeux.`, `ما تقراش وانتا مدور ظهرك للفريق ولا عينيك فـ التيليفون ديما: اقرا جملة، وارفع عينيك.`),
    b(`Ne pas humilier celui qui donne une mauvaise réponse : s'il se tait une fois, il se taira toujours.`, `ما تحشمش اللي عطا جواب غالط: إلى سكت مرة، غادي يسكت ديما.`),
    b(`Ne pas dépasser 12 minutes debout : au-delà, plus personne n'écoute.`, `ما تفوتش 12 دقيقة واقفين: من بعد ما بقا حتى واحد كيسمع.`),
    b(`Ne pas promettre une réparation qu'on ne fera pas.`, `ما توعدش بإصلاح ما غاديش تديرو.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET22 · BOULONNAGE ET ANCRAGE
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET22 = {
  themeId: "ET22",
  titreCourt: "Boulonnage et ancrage",
  duree: 10,
  ou: b(
    `Au chantier, équipe en demi-cercle sous terrain déjà purgé et soutenu. Jamais sous le trou à boulonner, jamais sous une zone non soutenue.`,
    `فـ الشانطي، الفريق فـ نص دايرة تحت سقف مبيرج ومسنود من قبل. عمرنا تحت التقب لي غادي نبولونو، وعمرنا تحت بلاصة ما مسنودهاش.`),
  materiel: b(
    `Un bout de Split Set usagé (le tube fendu), une plaque de boulon, et le plan de soutènement du chantier.`,
    `قطعة د السبليت سيت قديمة (الطوب لي فيه الشق)، بلاكة د بولون، وبلان د السوتونامو د الشانطي.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Voilà un bout de Split Set. [le lever, le faire passer] Qui peut me dire ce qu'il fait ? [laisser répondre] Il tient le toit au-dessus de nos têtes. Mais il ne tient que si le trou est bon, si la longueur est bonne et si la plaque touche la roche. Un boulon qui a l'air d'être là mais qui ne tient pas, c'est le plus dangereux : il donne l'impression d'être protégé. »`,
        `« هادي قطعة د السبليت سيت. [رفعها وعدّيها من يد ليد] شكون يقدر يقول ليا شنو كيدير؟ [خليهم يجاوبو] كيشد السقف لي فوق روسنا. ولكن ما كيشدو إلا إلا كان التقب مزيان، والطول مزيان، والبلاكة لاصقة فـ الحجرة. بولون باين واقف وهو ماشي شاد هو الأخطر: كيعطيك إحساس كاذب بلي نتا محمي. »`),
      aFaire: b(
        `Tenir le Split Set en l'air, le faire passer de main en main, montrer la fente.`,
        `شد السبليت سيت فـ يدك، عدّيه من يد ليد، ووري الشق لي فيه.`),
    },
    {
      numero: "②", titre: "La démonstration", minutes: 2,
      aFaire: b(
        `Éclairer avec la lampe l'axe du trou au toit. Demander à un mineur de se placer là où il se mettrait pour boulonner. S'il se met sous l'axe, ne rien dire encore : lire le texte, puis le faire se décaler d'un pas. Ensuite montrer la plaque d'un boulon posé : elle doit toucher la roche.`,
        `ضوي بالامب محور التقب فـ السقف. سول ماينور يوقف فين غادي يوقف باش يبولون. إلى وقف تحت التقب، ما تقول ليه والو دابا: قرا النص، من بعد خليه يتزحزح بخطوة. من بعد وري البلاكة د بولون مركب: خاصها تلصق فـ الحجرة.`),
      aLire: b(
        `« Le trou est là-haut. [éclairer le trou] Tout ce qui sort du trou ou qui tombe avec lui suit une ligne droite jusqu'au sol. [tracer la ligne avec la lampe] Celui qui est sur cette ligne reçoit tout. Décalé d'un pas, il ne reçoit rien. Un pas. Maintenant regardez la plaque de ce boulon : elle doit toucher la roche. Si je vois du vide entre la plaque et la roche, ce boulon ne travaille pas. »`,
        `« التقب هنا فوق. [ضوي التقب] كولشي لي كيخرج من التقب ولا كيطيح معاه كيتبع خط مستقيم حتى للأرض. [رسم الخط بالامب] اللي واقف فـ هاد الخط كياخد كولشي. واللي متزحزح بخطوة ما كياخد والو. خطوة وحدة. دابا شوفو البلاكة د هاد البولون: خاصها تلصق فـ الحجرة. إلى بان ليا فراغ بين البلاكة والحجرة، هاد البولون ما كيخدمش. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Un boulon peut avoir l'air bon et ne pas tenir : trou mal foré, résine mal mélangée ou qui n'a pas pris, plaque qui ne touche pas la roche. Ça ne se voit pas de loin. Et l'équipe qui passe dessous après nous pense que le toit est soutenu. Le boulon que tu poses aujourd'hui, c'est la vie de celui qui passera demain. »`,
        `« بولون يقدر يبان مزيان وما يشدش: التقب ما تحفرش مزيان، الريزين ما تخلطاتش مزيان ولا ما شداتش، البلاكة ما لاصقاش فـ الحجرة. هادشي ما كيبانش من بعيد. والفريق لي غادي يدوز من تحت من بعدنا كيظن بلي السقف مسنود. البولون لي كتركب اليوم هو حياة اللي غادي يدوز غدا. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je purge d'abord, sous le terrain déjà soutenu. Deux : je me place décalé, jamais sous le trou. Trois : je pose selon le plan de soutènement : le type, la longueur et la maille sont écrits dessus, ce n'est pas à moi de les choisir. Quatre : je vérifie : la plaque touche la roche, j'attends la prise complète de la résine, et on fait l'essai d'arrachement quand la procédure le demande. »`,
        `« ربعة حركات. واحد: كنبيرج الأول، تحت البلاصة لي مسنودة من قبل. جوج: كنوقف متزحزح، عمري ما نوقف تحت التقب. تلاتة: كنركب حسب البلان د السوتونامو: النوع والطول والماي مكتوبين فيه، ماشي أنا لي كنختارهم. ربعة: كنتأكد: البلاكة لاصقة فـ الحجرة، كنتسنى حتى تشد الريزين مزيان، وكنديرو التست د الجبيد (pull test) كي كتطلبو البروسيدور. »`),
      aFaire: b(
        `Faire répéter les 4 gestes à voix haute, en comptant sur les doigts. Puis demander au nouveau, ou à un mineur : « Montre-moi où tu te mets pour boulonner ce toit. » Si le temps manque, garder la répétition et sauter cette demande.`,
        `خلي الفريق يعاود الربعة حركات بصوت عالي وهوما كيعدو على صوابعهم. من بعد سول الجديد، ولا شي ماينور: « وريني فين كتوقف باش تبولون هاد السقف. » إلى ضاق الوقت، خلي التعاود وسير فوق هاد الطلب.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait faire qu'un boulon posé ici ne tienne pas ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلي بولون تركب هنا ما يشدش؟ »`,
    reponses: [
      { disent: b(`« On manque de boulons, de résine ou de plaques »`, `« كنقصو فـ البولونات، ولا الريزين، ولا البلاكات »`),
        repondre: b(`« Tu me le dis avant de commencer, pas après. Pas de matériel, pas de forage sous un toit non soutenu. »`, `« قولها ليا قبل ما نبداو، ماشي من بعد. ما كاين ماتريال، ما كاين حفر تحت سقف ما مسنودش. »`) },
      { disent: b(`« La résine n'a pas fini de prendre, on est pressés »`, `« الريزين مازال ما شداتش، كنتسراو »`),
        repondre: b(`« Le temps de prise fait partie du temps de poste. Une résine qui n'a pas pris, c'est un boulon qui ne tient pas. »`, `« وقت الشد داخل فـ وقت البوسط. ريزين ما شداتش هي بولون ما كيشدش. »`) },
      { disent: b(`« Le trou est mal foré, le Split Set ne serre pas »`, `« التقب ماشي مزيان، السبليت سيت ما كيشدش »`),
        repondre: b(`« On le dit, et on le refait. Un boulon posé dans un mauvais trou ne compte pas comme un boulon. »`, `« كنقولوها، وكنعاودو. بولون ركبتو فـ تقب خايب ما كيتحسبش بولون. »`) },
      { disent: b(`« Le plan est trop serré, ce n'est pas utile ici »`, `« البلان كيطلب بزاف د البولونات، ما كاين لاش هنا »`),
        repondre: b(`« Le plan est fait pour cette roche-là. Si tu penses qu'il ne convient pas, tu me le dis et je préviens le chef de poste. On ne change pas la maille tout seul. »`, `« البلان تدار على هاد الصخر. إلى كنتي كتظن ماشي هو، قولها ليا وأنا كنعلم الشاف دو بوست. الماي ما كيتبدلش بوحدو. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà posé un boulon en sentant qu'il ne tenait pas bien ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون ركب شي بولون وحس بلي ما شادش مزيان؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui sur le boulonnage. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم فـ البولوناج. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne jamais animer sous le trou à boulonner ni sous une zone non soutenue.`, `عمرك ما دير الكوزري تحت التقب لي غادي نبولونو ولا تحت بلاصة ما مسنودهاش.`),
    b(`Ne pas annoncer un essai d'arrachement qui ne sera pas fait : la fréquence est celle de la procédure de soutènement du site.`, `ما تعلنش على تست د الجبيد ما غاديش يتدار: التكرار هو لي كيطلبو البروسيدور د السوتونامو د السيت.`),
    b(`Ne pas donner un type, une longueur ou une maille de boulon de mémoire : c'est ce qui est écrit sur le plan de soutènement.`, `ما تعطيش نوع ولا طول ولا ماي د البولون من راسك: كولشي مكتوب فـ البلان د السوتونامو.`),
    b(`Ne pas humilier celui qui se met sous le trou : le décaler d'un pas, c'est la leçon.`, `ما تحشمش اللي وقف تحت التقب: تزحزحو بخطوة، هادي هي الدرس.`),
    b(`Ne pas promettre du matériel que le magasin n'a pas.`, `ما توعدش بماتريال ما عندوش المخزن.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET4 · GAZ DE MINE ET DÉTECTION
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET4 = {
  themeId: "ET4",
  titreCourt: "Gaz et détection",
  duree: 10,
  ou: b(
    `Au chantier, à l'air frais ou en zone ventilée, détecteurs allumés. Jamais dans une zone où un détecteur vient de sonner, ni au front juste après un tir.`,
    `فـ الشانطي، فـ الهوا النقي ولا فـ بلاصة فيها الفونتيلاسيون، الديتيكتورات خدامين. عمرنا فـ بلاصة صونا فيها ديتيكتور، ولا فـ الفرون مباشرة من بعد التير.`),
  materiel: b(
    `Mon détecteur multigaz, allumé, et la fiche ou le carnet de bump test du chantier.`,
    `الديتيكتور د الكاز ديالي، خدام، وورقة ولا كارني د البومب تيست د الشانطي.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une question. À quelle odeur on reconnaît le monoxyde de carbone, le CO ? [laisser répondre] Aucune. Il n'a ni couleur ni odeur. Alors qui peut me dire s'il y en a dans l'air, ici, maintenant ? [attendre] Personne. Moi non plus. Il n'y a que ça qui le sait. [lever le détecteur] »`,
        `« سؤال. بأي ريحة كنعرفو الكاز CO؟ [خليهم يجاوبو] حتى ريحة. ما عندو لا لون لا ريحة. إيوا شكون يقدر يقول ليا واش كاين فـ الهوا هنا، دابا؟ [تسنى] حتى واحد. حتى أنا. غير هادا لي كيعرف. [ارفع الديتيكتور] »`),
      aFaire: b(
        `Garder le détecteur levé dans la main pendant toute l'accroche.`,
        `خلي الديتيكتور مرفوع فـ يدك طول الافتتاح.`),
    },
    {
      numero: "②", titre: "La démonstration", minutes: 2,
      aFaire: b(
        `Allumer le détecteur devant tout le monde et faire sonner l'alarme avec le test du détecteur. Ne faire le bump test que si le gaz d'essai est au chantier : sinon le dire honnêtement, ne pas le simuler. Puis chaque mineur montre son détecteur : allumé, porté près du col ou de l'épaule.`,
        `شعل الديتيكتور قدام الجميع وخليه يصوني بالتست ديالو. ما دير البومب تيست إلا إلا كان الكاز د التجربة فـ الشانطي: وإلا قولها بصراحة، ما تمثلهاش. من بعد كل ماينور يوري الديتيكتور ديالو: خدام، وكيتحمل قريب من الكول ولا الكتف.`),
      aLire: b(
        `« Regardez l'écran : il montre les gaz que ce détecteur mesure. [montrer] Le matin, avant de descendre, on fait le bump test : on lui envoie un peu de gaz, et il doit sonner. S'il ne sonne pas, il ne descend pas : on le remplace. [faire sonner l'alarme] Maintenant, chacun montre le sien. Il est allumé ? Il est près du col ou de l'épaule, là où je respire ? Dans la poche ou dans le sac, il mesure la poche. »`,
        `« شوفو الإيكران: كيبين الغازات لي هاد الديتيكتور كيقيسها. [وريهم] فـ الصباح، قبل ما نهبطو، كنديرو البومب تيست: كنعطيوه شوية د الكاز وخاصو يصوني. إلى ما صوناش، ما كيهبطش: كنبدلوه. [خلي الإنذار يصوني] دابا كل واحد يوري ديالو. واش خدام؟ واش قريب من الكول ولا الكتف، فين كنتنفس؟ إلى كان فـ الجيب ولا فـ الساك، كيقيس الجيب. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Le CO ne se voit pas et ne se sent pas : il endort sans prévenir. Le NO2 des tirs et des moteurs diesel est brun-roux et pique, mais on s'habitue à son odeur, et il peut abîmer les poumons plusieurs heures après, quand on est déjà rentré chez soi. Le H2S sent l'œuf pourri, puis on ne le sent plus. Le manque d'oxygène fait perdre connaissance en quelques secondes. Le nez ne protège pas : seul le détecteur dit la vérité. »`,
        `« الكاز CO ما كيبانش وما كيتشمش: كينعس بلا ما تحس. الكاز NO2 د التير والموطورات د المازوط لونو حمر بني وكيحرق، ولكن كنتعودو على ريحتو، وكيقدر يضر الرية حتى من بعد سوايع، ملي ديجا رجعنا للدار. الكاز H2S ريحتو بحال البيض الخامج، ومن بعد ما بقيناش كنشموه. ونقص الأوكسيجين كيطيح الواحد فـ ثواني. النيف ما كيحميش: غير الديتيكتور هو لي كيقول الحق. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je fais le bump test avant de descendre. Deux : je porte le détecteur près du col ou de l'épaule, jamais dans la poche ou le sac. Trois : s'il sonne, je m'arrête, je sors vers l'air frais et je préviens le chef de poste : je n'attends pas de voir. Quatre : après un tir, je ne retourne pas au front avant le délai de la consigne et une mesure de gaz conforme. Et si j'ai respiré les fumées de tir, je passe à l'infirmerie, même si je me sens bien. »`,
        `« ربعة حركات. واحد: كندير البومب تيست قبل ما نهبط. جوج: كنحط الديتيكتور قريب من الكول ولا الكتف، عمري ما نخليه فـ الجيب ولا فـ الساك. تلاتة: إلى صونا، كنحبس، كنخرج للهوا النقي وكنعلم الشاف دو بوست: ما كنتسناش باش نشوف. ربعة: من بعد التير، ما كنرجعش للفرون حتى يدوز الوقت لي فـ الكونسين وتكون القياسة د الكاز مزيانة. وإلى تنفست دخان د التير، كنسير للفرملية، حتى لو حسيت براسي مزيان. »`),
      aFaire: b(
        `Demander : « Chacun touche son détecteur et me dit à voix haute ce qu'il fait quand il sonne. » Écouter, corriger sans humilier. Lire à voix haute, sur la consigne de tir du site, le délai de réentrée : ne pas l'inventer, et s'il n'est pas écrit, le demander au chef de poste.`,
        `قول: « كل واحد يلمس الديتيكتور ديالو ويقول ليا بصوت عالي شنو كيدير ملي كيصوني. » سمع وصحح بلا ما تحشم. قرا بصوت عالي، من الكونسين د التير د السيت، الوقت لي خاص يدوز قبل ما نرجعو: ما تخترعوش، وإلى ما كانش مكتوب، سولو للشاف دو بوست.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire descendre avec un détecteur qui ne marche pas ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نهبطو بديتيكتور ما كيخدمش؟ »`,
    reponses: [
      { disent: b(`« On n'a pas assez de détecteurs, on partage »`, `« ما عندناش ديتيكتورات كافيين، كنتقاسمو »`),
        repondre: b(`« Le port est obligatoire pour chacun. Tu me le dis avant la descente, et j'en parle tout de suite au chef de poste. »`, `« الحمل واجب على كل واحد. قولها ليا قبل ما نهبطو، وأنا كنعلم الشاف دو بوست دغيا. »`) },
      { disent: b(`« Il sonne pour rien, il sonne tout le temps »`, `« كيصوني بلا سبب، كيصوني ديما »`),
        repondre: b(`« Une alarme est un ordre de sortie : on ne la coupe pas et on ne l'ignore pas. On sort et on prévient. Si elle sonne pour rien, c'est le chef de poste qui le fait contrôler, ce n'est pas à nous de décider. »`, `« الصونيري هي أمر باش نخرجو: ما كنطفوهاش وما كنتجاهلوهاش. كنخرجو وكنعلمو. إلى كانت كتصوني بلا سبب، الشاف دو بوست هو لي كيخلي يتشيكا، ماشي حنا لي كنقرروا. »`) },
      { disent: b(`« Je n'ai pas eu le temps de faire le bump test »`, `« ما لقيتش الوقت ندير البومب تيست »`),
        repondre: b(`« Le bump test fait partie du poste. Un détecteur qu'on n'a pas testé, c'est un détecteur dont on ne sait pas s'il marche. »`, `« البومب تيست داخل فـ البوسط. ديتيكتور ما تجربش هو ديتيكتور ما كنعرفوش واش خدام. »`) },
      { disent: b(`« Je le garde dans la poche, il me gêne »`, `« كنخليه فـ الجيب، كيعطلني »`),
        repondre: b(`« Dans la poche, il mesure la poche. Il se porte près du col ou de l'épaule, là où je respire. »`, `« فـ الجيب، كيقيس الجيب. كيتحمل قريب من الكول ولا الكتف، فين كنتنفس. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà entendu un détecteur sonner au fond ? Qu'est-ce que vous avez fait ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون سمع ديتيكتور كيصوني فـ القاع؟ شنو درتو؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui sur les gaz. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على الكاز. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne pas animer dans une zone où un détecteur vient de sonner : sortir d'abord, la causerie viendra après.`, `ما ديرش الكوزري فـ بلاصة صونا فيها ديتيكتور: خرج الأول، الكوزري من بعد.`),
    b(`Ne jamais dire « ça ne sent rien, donc c'est bon » : c'est exactement l'erreur dont on parle.`, `عمرك ما تقول « ما كاين ريحة، إذن مزيان »: هادا هو الغلط لي كنهضرو عليه.`),
    b(`Ne pas prétendre faire un bump test si on n'a pas le gaz d'essai : le dire honnêtement.`, `ما تمثلش البومب تيست إلى ما عندكش الكاز د التجربة: قولها بصراحة.`),
    b(`Ne pas lire un délai de réentrée de mémoire : il est écrit sur la consigne de tir du site.`, `ما تقراش الوقت د الرجوع من راسك: مكتوب فـ الكونسين د التير د السيت.`),
    b(`Ne pas promettre des détecteurs que le magasin n'a pas.`, `ما توعدش بديتيكتورات ما عندوش المخزن.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET2 · MANIPULATION ET TIR DE MINE
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET2 = {
  themeId: "ET2",
  titreCourt: "Tir de mine",
  duree: 10,
  ou: b(
    `Loin du front, hors de tout stock et de toute charge. Aucun explosif, aucun détonateur, aucun téléphone allumé ni radio dans la zone de la causerie.`,
    `بعيد على الفرون، بعيد على أي ستوك ولا شارج. ما كاين لا متفجرات، لا ديتوناتور، لا تيليفون خدام ولا راديو فـ بلاصة الكوزري.`),
  materiel: b(
    `La consigne de tir du site (zone vidée, sentinelles, poste de tir, délai de réentrée) et une chaîne ou un ruban de balisage.`,
    `الكونسين د التير د السيت (الزون لي كتخوى، السنتينيل، بلاصة التير، وقت الرجوع) وسلسلة ولا شريط د البالاج.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Un tir dure une seconde. Mais les accidents de tir se jouent avant et après cette seconde : quelqu'un qui est encore dans la zone, ou quelqu'un qui revient trop tôt. Je vous pose la question : au dernier tir de ce chantier, qui s'est assuré que la zone était vide ? [laisser répondre] »`,
        `« التير كيدوم ثانية وحدة. ولكن الحوادث د التير كيوقعو قبل وبعد هاد الثانية: واحد باقي فـ الزون، ولا واحد كيرجع بكري. نسولكم: فـ آخر تير فـ هاد الشانطي، شكون تأكد بلي الزون خاوية؟ [خليهم يجاوبو] »`),
      aFaire: b(
        `Avoir la consigne de tir du site en main, et vérifier qu'aucun explosif, détonateur, téléphone ou radio n'est dans la zone.`,
        `خلي الكونسين د التير د السيت فـ يدك، وتأكد بلي ما كاين لا متفجرات، لا ديتوناتور، لا تيليفون، لا راديو فـ الزون.`),
    },
    {
      numero: "②", titre: "La démonstration", minutes: 2,
      aFaire: b(
        `Prendre la chaîne ou le ruban. Désigner deux accès, avec la lampe ou en les nommant. Faire venir un mineur : « Tu es la sentinelle de cet accès. » Jouer celui qui veut passer : « J'en ai pour une minute. » Laisser le mineur répondre, puis lire.`,
        `خد السلسلة ولا الشريط. عين جوج د المداخل، بالامب ولا بالسمية. نادي ماينور: « نتا هو السنتينيل د هاد المدخل. » دير روحك واحد بغا يدوز: « غير دقيقة. » خلي الماينور يجاوب، من بعد قرا.`),
      aLire: b(
        `« Voilà l'accès numéro un, et voilà l'accès numéro deux. Toi, tu es la sentinelle. Quelqu'un arrive et te dit : j'en ai pour une minute. Qu'est-ce que tu réponds ? [laisser répondre] La bonne réponse : personne ne passe, personne, tant que le boutefeu n'a pas levé l'interdiction. Même un chef. Même quelqu'un de pressé. »`,
        `« هادا هو المدخل نمرة واحد، وهادا هو المدخل نمرة جوج. نتا، نتا هو السنتينيل. واحد جا وقال ليك: غير دقيقة. شنو غادي تجاوبو؟ [خليه يجاوب] الجواب الصحيح: حتى واحد ما كيدوز، حتى واحد، حتى يرفع البوتفو الممنوع. حتى الشاف. حتى المتسرع. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Un tir libère d'un coup une énergie qu'aucun mur ne retient : la roche est projetée à grande vitesse, y compris dans les galeries voisines, et les fumées chargées de CO et de NO2 restent dans la galerie. Le plus dangereux, c'est le raté : un trou qui n'a pas explosé, qu'on ne voit pas, et qui peut partir au contact du godet. Un raté ne se traite pas : il se signale, et seul le boutefeu s'en occupe, selon la procédure. »`,
        `« التير كيحرر دفعة وحدة طاقة ما كيوقفها حتى حيط: الحجر كيتطاير بسرعة كبيرة، حتى لغاليريات لي حداه، والدخان لي فيه CO و NO2 كيبقى فـ الغاليري. الأخطر هو الراتي (raté): تقب ما تفرقعش، ما كيبانش، وممكن يتفرقع ملي يلمسو الكود د الماشين. الراتي ما كيتعالجش: كيتعلم عليه، وغير البوتفو لي كيتكلف بيه، حسب البروسيدور. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : quand l'ordre de tir est donné, je sors de la zone et je ne rentre pas. Deux : pas de téléphone, de radio ni de flamme près des explosifs, à la distance de la consigne de tir. Trois : après le tir, je ne retourne pas au front avant le délai de la consigne et une mesure de gaz conforme. Quatre : si je vois un trou non explosé, un détonateur ou un fil, je ne touche à rien, j'éloigne tout le monde et je préviens le boutefeu. »`,
        `« ربعة حركات. واحد: ملي كيتعطى الأمر د التير، كنخرج من الزون وما كنرجعش. جوج: لا تيليفون، لا راديو، لا نار حدا البارود، بالمسافة لي فـ الكونسين د التير. تلاتة: من بعد التير، ما كنرجعش للفرون حتى يدوز الوقت لي فـ الكونسين وتكون قياسة الكاز مزيانة. ربعة: إلى شفت تقب ما تفرقعش، ولا ديتوناتور، ولا فيل، ما كنلمس والو، كنبعد الناس كاع، وكنعلم البوتفو. »`),
      aFaire: b(
        `Lire à voix haute, sur la consigne de tir du site, le délai de réentrée, la distance pour les téléphones et les radios, et le poste de tir. Ne rien inventer : si une valeur n'est pas écrite, le dire et la demander au chef de poste. Faire répéter les 4 gestes.`,
        `قرا بصوت عالي، من الكونسين د التير د السيت، الوقت د الرجوع، المسافة د التيليفونات والراديوهات، وبلاصة التير. ما تخترع والو: إلى شي قيمة ما كانتش مكتوبة، قولها وسول الشاف دو بوست. خلي الفريق يعاود الربعة حركات.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pousse quelqu'un à revenir au front trop tôt après un tir ? »`,
    dr: `« بغيت جواب بالحق: شنو كيدفع واحد يرجع للفرون بكري من بعد التير؟ »`,
    reponses: [
      { disent: b(`« On est pressés, on perd du temps »`, `« كنتسراو، كنضيعو الوقت »`),
        repondre: b(`« Le délai de la consigne est un minimum, pas une proposition. Un tir mal respecté coûte bien plus qu'un poste. »`, `« الوقت لي فـ الكونسين هو الأدنى، ماشي اقتراح. تير ما تحترمش كيكلف بزاف أكثر من بوسط. »`) },
      { disent: b(`« Il n'y avait plus de fumée, ça ne sentait plus rien »`, `« ما بقاش الدخان، ما بقات ريحة »`),
        repondre: b(`« On ne se fie ni à ses yeux ni à son nez. Le détecteur dit si l'air est bon, la consigne dit combien de temps on attend. »`, `« ما كنتيقوش لا فـ عينينا ولا فـ نيفنا. الديتيكتور هو لي كيقول واش الهوا مزيان، والكونسين هي لي كتقول شحال نتسناو. »`) },
      { disent: b(`« C'était juste pour récupérer un outil ou ma lampe »`, `« غير باش نجيب شي أوتي ولا اللامب ديالي »`),
        repondre: b(`« Rien ne vaut ça. Un outil se remplace. Dis-moi ce qui manque, j'en parle au boutefeu. »`, `« ما كاين حتى حاجة كتسوا هادشي. الأوتي كيتبدل. قول ليا شنو ناقص وأنا كنهضر مع البوتفو. »`) },
      { disent: b(`« L'accès n'était pas bouclé, il n'y avait pas de sentinelle »`, `« المدخل ما كانش مسدود، ما كانش سنتينيل »`),
        repondre: b(`« Alors on ne tire pas. C'est un droit et un devoir de le dire. Dis-le-moi, je le remonte. »`, `« إيوا ما كنديروش التير. هادا حق وواجب نقولوه. قولها ليا وأنا كنوصلها. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà vu quelqu'un revenir trop tôt après un tir ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شاف شي واحد رجع بكري من بعد التير؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui sur le tir. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على التير. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Aucun explosif, détonateur, téléphone allumé ou radio dans la zone de la causerie.`, `لا متفجرات، لا ديتوناتور، لا تيليفون خدام، لا راديو فـ بلاصة الكوزري.`),
    b(`Ne jamais expliquer devant l'équipe comment charger ou traiter un raté : c'est le métier du boutefeu, pas celui d'une causerie.`, `عمرك ما تشرح قدام الفريق كيفاش كيتشارجا ولا كيتعالج الراتي: هادا هو خدمة البوتفو، ماشي الكوزري.`),
    b(`Ne pas raconter d'anecdote qui fait passer un risque pour de l'héroïsme.`, `ما تحكيش حكاية كتخلي الخطر بحال شي بطولة.`),
    b(`Si la consigne de tir n'est pas affichée ou si tu ne sais pas lire une valeur, ne l'invente pas : dis-le et demande-la.`, `إلى الكونسين د التير ما كانتش معلقة ولا ما عرفتيش تقرا شي قيمة، ما تخترعهاش: قولها وسولها.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET6 · CIRCULATION DES ENGINS ET SÉCURITÉ PIÉTONNE
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET6 = {
  themeId: "ET6",
  titreCourt: "Circulation des engins",
  duree: 10,
  ou: b(
    `Dans une niche ou une zone élargie, hors de la voie des engins. Jamais au milieu de la galerie. Engins à l'arrêt, moteur coupé.`,
    `فـ نيش ولا فـ بلاصة واسعة، بعيد على طريق الماشينات. عمرنا فـ وسط الغاليري. الماشينات واقفة، الموطور طافي.`),
  materiel: b(
    `Ma lampe frontale, la radio, le plan de circulation du chantier (sens et priorités). Si possible, un engin garé à côté pour la démonstration.`,
    `اللامب د الراس، الراديو، وبلان السيركولاسيون د الشانطي (الاتجاه والأولويات). إلى أمكن، ماشين واقفة حدانا للعرض.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une galerie étroite, un engin qui arrive, un piéton. Qui doit se mettre à l'abri ? [laisser répondre] Toujours le piéton. Même s'il a la priorité. Parce qu'un engin chargé ne s'arrête pas sur place, et que le conducteur ne vous voit peut-être pas. »`,
        `« غاليري ضيقة، ماشين جاية، وواحد ماشي على رجليه. شكون خاصو يتبعد؟ [خليهم يجاوبو] ديما اللي ماشي على رجليه. حتى لو كان عندو الأولوية. حيت الماشين ملي تكون مشحونة ما كتوقفش فـ بلاصتها، والشوفور يمكن ما كيشوفكش. »`),
    },
    {
      numero: "②", titre: "La démonstration : l'angle mort", minutes: 2,
      aFaire: b(
        `Si un engin est garé à côté (moteur coupé, frein de parc serré, clé retirée) : le conducteur monte en cabine. Les mineurs passent un par un devant, sur les côtés et derrière. À chacun, le conducteur dit « je te vois » ou « je ne te vois pas ». Sans engin : lever la lampe et dire ensemble où un conducteur ne voit pas.`,
        `إلى كانت ماشين واقفة حدانا (الموطور طافي، الفران د الباركينغ مشدود، الكلي مرفوع): الشوفور كيطلع للكابينة. الماينورات كيدوزو واحد واحد قدام، فـ الجنبات، ومن ور. الشوفور كيقول لكل واحد « كنشوفك » ولا « ما كنشوفكش ». بلا ماشين: ارفعو اللامب وقولو مع بعضكم فين الشوفور ما كيشوفش.`),
      aLire: b(
        `« Conducteur, dis-nous : tu me vois, là ? [réponse] Et là ? [réponse] Retenez bien les endroits où il ne vous voit pas : c'est là que les accidents arrivent. Et ce qu'il ne voit pas, il ne l'entend pas non plus : les moteurs couvrent tout. »`,
        `« شوفور، قول لينا: واش كتشوفني هنا؟ [جواب] وهنا؟ [جواب] حفظو مزيان البلايص اللي ما كيشوفكمش فيها: هنا كيوقعو الحوادث. وما كيشوفوش ما كيسمعوش: الموطورات كتغطي على كولشي. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Un chargeur ou un camion en galerie pèse plusieurs tonnes. Le conducteur ne voit ni derrière ni sur les côtés. Le bruit des moteurs couvre tout : on n'entend pas l'engin arriver, et lui n'entend pas qu'on l'appelle. Au croisement, en virage, en rampe ou dans une zone de chargement, il n'y a pas la place d'esquiver. »`,
        `« شارجور ولا كاميو فـ الغاليري كيوزن بزاف د الطونات. الشوفور ما كيشوفش من ور ولا من الجنب. الصداع د الموطورات كيغطي على كولشي: ما كنسمعوش الماشين جاية، وهو ما كيسمعش إلى عيطنا ليه. فـ الكروازمو، فـ الفيراج، فـ الطلعة ولا فـ بلاصة الشارجمو، ما كاينش فين تتفادى. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : dès que j'entends ou que je vois un engin, je me mets à l'abri dans la niche. Deux : lampe vers le conducteur, et j'attends son signal avant de passer : jamais devant ni derrière un engin sans contact visuel. Trois : je ne cours pas devant une machine et je ne me colle pas à la paroi. Quatre, pour les conducteurs : klaxon avant de démarrer et aux croisements, contact radio, freins vérifiés à la prise de poste. »`,
        `« ربعة حركات. واحد: ملي كنسمع ولا كنشوف ماشين، كندخل للنيش. جوج: كنوجه اللامب نيشان للشوفور وكنتسنى الإشارة ديالو قبل ما ندوز: عمري ما ندوز قدام ولا ور ماشين بلا ما يشوفني. تلاتة: ما كنجريش قدام ماشين وما كنلصقش فـ الحيط. ربعة، للشوفورات: كلاكسون قبل ما تدمارّي وفـ الكروازمو، راديو، والفران كيتشيكاو فـ بداية البوسط. »`),
      aFaire: b(
        `Faire répéter les 4 gestes à voix haute. Demander à un mineur : « Montre-moi où est la niche la plus proche d'ici. » Lire à voix haute les codes de klaxon et les priorités du plan de circulation du chantier : ne rien inventer, et s'ils ne sont pas écrits, les demander au chef de poste.`,
        `خلي الفريق يعاود الربعة حركات بصوت عالي. سول ماينور: « وريني فين هي أقرب نيش من هنا. » قرا بصوت عالي كودات الكلاكسون والأولويات د بلان السيركولاسيون د الشانطي: ما تخترع والو، وإلى ما كانوش مكتوبين، سول الشاف دو بوست.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : où, sur ce chantier, un piéton n'a nulle part où se mettre à l'abri quand un engin arrive ? »`,
    dr: `« بغيت جواب بالحق: فين، فـ هاد الشانطي، الراجل ما عندو فين يتبعد ملي كتجي ماشين؟ »`,
    reponses: [
      { disent: b(`« À tel croisement, ou dans la rampe, il n'y a pas de niche »`, `« فـ هاد الكروازمو، ولا فـ الطلعة، ما كاينش نيش »`),
        repondre: b(`« Je note l'endroit et je le remonte au chef de poste aujourd'hui. »`, `« كنكتب البلاصة وكنوصلها للشاف دو بوست اليوم. »`) },
      { disent: b(`« Les niches sont encombrées de matériel »`, `« النيشات عامرين بالماتريال »`),
        repondre: b(`« Une niche encombrée, c'est une niche qui n'existe pas. On la dégage maintenant, ensemble. »`, `« نيش عامرة هي نيش ما كايناش. كنخويوها دابا، مع بعضنا. »`) },
      { disent: b(`« Certains conducteurs passent sans klaxonner »`, `« شي شوفورات كيدوزو بلا ما يكلاكسونو »`),
        repondre: b(`« Dis-le-moi à moi, pas à lui devant tout le monde. C'est à moi d'en parler au conducteur. »`, `« قولها ليا أنا، ماشي ليه قدام الناس. أنا لي خاصني نهضر معاه. »`) },
      { disent: b(`« On voit mal, il n'y a pas assez de lumière »`, `« ما كنشوفوش مزيان، ما كاينش الضو الكافي »`),
        repondre: b(`« Je le signale aujourd'hui. En attendant, on s'arrête à chaque croisement et on attend le signal. »`, `« كنعلم بيها اليوم. وفـ هاد الوقت، كنحبسو فـ كل كروازمو وكنتسناو الإشارة. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui s'est déjà collé à la paroi en voyant arriver un engin ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون لصق فـ الحيط ملي شاف ماشين جاية؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui avec les engins. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم مع الماشينات. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Jamais de démonstration avec un engin en mouvement : engin garé, frein de parc serré, moteur coupé, clé retirée.`, `عمرك ما دير العرض بماشين كتمشي: ماشين واقفة، فران الباركينغ مشدود، الموطور طافي، الكلي مرفوع.`),
    b(`Ne pas animer au milieu de la galerie ni sur une voie de passage.`, `ما ديرش الكوزري فـ وسط الغاليري ولا فـ طريق د المرور.`),
    b(`Ne pas critiquer un conducteur devant l'équipe.`, `ما تنتقدش شوفور قدام الفريق.`),
    b(`Ne pas donner un code de klaxon ou une priorité de mémoire : ils sont écrits dans le plan de circulation du chantier.`, `ما تعطيش كود د الكلاكسون ولا أولوية من راسك: مكتوبين فـ بلان السيركولاسيون د الشانطي.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET9 · PRÉVENTION INCENDIE ET ÉVACUATION
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET9 = {
  themeId: "ET9",
  titreCourt: "Incendie et évacuation",
  duree: 10,
  ou: b(
    `Au chantier, à côté de l'itinéraire d'évacuation, en regardant vers l'air frais. L'extincteur du chantier à portée de main.`,
    `فـ الشانطي، حدا طريق الخروج، وجهنا لجهة الهوا النقي. الطفاية د الشانطي قريبة.`),
  materiel: b(
    `L'extincteur du chantier, le plan d'évacuation du secteur, et le point de rassemblement connu avant de commencer.`,
    `الطفاية د الشانطي، بلان الخروج د السيكتور، وبلاصة التجمع معروفة قبل ما نبداو.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche : tous montrent du doigt", minutes: 1,
      aLire: b(
        `« Tout le monde, sans réfléchir : montrez du doigt la direction de l'air frais, la direction de la sortie. Maintenant ! [regarder les doigts] S'il y a deux directions différentes dans cette équipe, c'est exactement ce qu'on règle aujourd'hui. »`,
        `« كولكم، بلا ما تفكرو: شيرو بصبعكم لجهة الهوا النقي، لجهة الخروج. دابا! [شوف الصوابع] إلى كاين جوج جهات مختلفين فـ هاد الفريق، هادا بالضبط لي غادي نصلحو اليوم. »`),
      aFaire: b(
        `Connaître avant la causerie l'itinéraire d'évacuation et le point de rassemblement du chantier. Si les doigts divergent, ne pas trancher de mémoire : montrer le plan d'évacuation et décider avec le chef de poste.`,
        `عرف قبل الكوزري طريق الخروج وبلاصة التجمع د الشانطي. إلى الصوابع ما تفقوش، ما تحسمش من راسك: وري بلان الخروج وقرر مع الشاف دو بوست.`),
    },
    {
      numero: "②", titre: "La démonstration : l'extincteur", minutes: 2,
      aFaire: b(
        `Prendre l'extincteur du chantier. Ne jamais le décharger pour la démonstration. Le faire passer de main en main, montrer chacun des quatre points. Demander à un mineur : « Où est l'extincteur le plus proche de ton engin ? »`,
        `خد الطفاية د الشانطي. عمرك ما تفرغها فـ العرض. عدّيها من يد ليد ووري كل نقطة من الربعة. سول ماينور: « فين هي أقرب طفاية للماشين ديالك؟ »`),
      aLire: b(
        `« Voilà l'extincteur du chantier. Quatre points : la goupille est en place, le plomb est intact, l'aiguille est dans le vert, la date de contrôle est valide. [montrer chacun] S'il en manque un, il est inutile : on le signale tout de suite. Et il ne sert qu'à un tout début de feu, quand ma sortie est derrière moi. Dès que la fumée arrive sur moi, on ne se bat pas : on sort. »`,
        `« هادي هي الطفاية د الشانطي. ربعة نقاط: الدبوس فـ بلاصتو، الختم ما تكسرش، الإبرة فـ الخضر، وتاريخ التشيك صالح. [وري كل نقطة] إلى نقصات وحدة، الطفاية ما كتنفعش: كنعلمو دغيا. وهي ما كتصلحش إلا لبداية العافية، ملي يكون الخروج ور ظهري. ملي يوصلني الدخان، ما كنتقاتلوش: كنخرجو. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« La fumée tue avant les flammes. Le monoxyde de carbone ne se voit pas, il voyage avec l'air de ventilation et peut couper la galerie par laquelle on voulait sortir. Un feu d'engin commence souvent par une fuite d'huile ou de gasoil sur un moteur chaud : quelques secondes d'alerte tardive décident de tout. Et se baisser ne protège pas du CO : il se mélange à l'air. Seule la sortie vers l'air frais protège. »`,
        `« الدخان كيقتل قبل النار. الكاز CO ما كيبانش، كيمشي مع الهوا د الفونتيلاسيون وممكن يسد الغاليري لي بغينا نخرجو منها. عافية د ماشين بزاف د المرات كتبدا من الزيت ولا المازوط لي كيقطر على موطور سخون: شي ثواني د التأخير فـ الإنذار كتحسم كولشي. وتنقص ما كيحميش من CO: كيتخلط مع الهوا. غير الخروج للهوا النقي هو لي كيحمي. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : au premier signe de fumée ou d'odeur de brûlé, j'alerte le chef de poste. Deux : j'arrête les engins ; si c'est un tout début de feu et que ma sortie est derrière moi, j'essaie l'extincteur, sinon je ne m'approche pas. Trois : j'évacue sans courir, vers l'air frais, par l'itinéraire connu, jusqu'au point de rassemblement. Quatre : je ne reviens jamais chercher du matériel. »`,
        `« ربعة حركات. واحد: أول ما نشوف الدخان ولا نشم ريحة الحريق، كنعلم الشاف دو بوست. جوج: كنوقف الماشينات؛ إلى كانت غير بداية العافية والخروج ور ظهري، كنجرب الطفاية، وإلا ما كنقربش. تلاتة: كنخرج بلا ما نجري، جهة الهوا النقي، من الطريق لي كنعرف، حتى لبلاصة التجمع. ربعة: عمري ما نرجع نجيب شي حاجة. »`),
      aFaire: b(
        `Faire répéter les 4 gestes à voix haute. Puis tout le monde montre du doigt l'itinéraire jusqu'au point de rassemblement. Se compter au point de rassemblement fait partie du geste : « Combien sommes-nous ? »`,
        `خلي الفريق يعاود الربعة حركات بصوت عالي. من بعد الجميع يشير بصبعو لطريق الخروج حتى لبلاصة التجمع. العد فـ بلاصة التجمع جزء من الحركة: « شحال حنا؟ »`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : si ça brûle ici maintenant, qu'est-ce qui pourrait nous empêcher de sortir ? »`,
    dr: `« بغيت جواب بالحق: إلى بدات العافية هنا دابا، شنو ممكن يمنعنا نخرجو؟ »`,
    reponses: [
      { disent: b(`« La fumée viendrait du côté de la sortie »`, `« الدخان يجي من جهة الخروج »`),
        repondre: b(`« Alors on a besoin de connaître une deuxième voie. Je demande au chef de poste de nous la montrer, et on la regarde ensemble. »`, `« إيوا خاصنا نعرفو طريق أخرى. كنسول الشاف دو بوست يوريها لينا، وكنشوفوها مع بعضنا. »`) },
      { disent: b(`« L'extincteur n'est pas là, ou il est vide »`, `« الطفاية ما كايناش، ولا خاوية »`),
        repondre: b(`« Je le signale tout de suite : c'est le chef de poste qui décide si l'engin travaille. »`, `« كنعلم بيها دغيا: الشاف دو بوست هو لي كيقرر واش الماشين تخدم. »`) },
      { disent: b(`« Je ne sais pas où est le point de rassemblement »`, `« ما كنعرفش فين هي بلاصة التجمع »`),
        repondre: b(`« C'est normal, et c'est pour ça qu'on pose la question. On le regarde ensemble maintenant. »`, `« عادي، وعلاش كنسولو هاد السؤال. كنشوفوها مع بعضنا دابا. »`) },
      { disent: b(`« Je prendrais d'abord mes affaires, mon sac »`, `« غادي ناخد الأول حوايجي، الساك ديالي »`),
        repondre: b(`« Rien ne vaut ta vie. On ne revient jamais chercher du matériel. »`, `« ما كاين حتى حاجة كتسوا حياتك. عمرنا نرجعو نجيبو شي حاجة. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà senti une odeur de brûlé au fond ? Qu'est-ce que vous avez fait ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شم ريحة د الحريق فـ القاع؟ شنو درتو؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui sur l'incendie. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على العافية. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne jamais décharger l'extincteur pour la démonstration.`, `عمرك ما تفرغ الطفاية فـ العرض.`),
    b(`Si une vraie odeur de brûlé ou de fumée apparaît pendant la causerie, c'est un vrai incident : arrêter, alerter, évacuer.`, `إلى ظهرات ريحة حريق ولا دخان بصح وقت الكوزري، هادا حادث حقيقي: وقف، علم، وخرج.`),
    b(`Ne pas déclencher une alarme ni simuler un incendie sans l'accord du chef de poste.`, `ما تطلقش إنذار ولا تمثل حريق بلا موافقة الشاف دو بوست.`),
    b(`Ne jamais dire « ça n'arrive pas chez nous ».`, `عمرك ما تقول « هادشي ما كيوقعش عندنا ».`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET3 · AÉRAGE ET VENTILATION
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET3 = {
  themeId: "ET3",
  titreCourt: "Aérage et ventilation",
  duree: 10,
  ou: b(
    `Au chantier, dans une zone ventilée, à portée de vue d'une gaine de ventilation. Jamais au front juste après un tir, ni dans un cul-de-sac sans air.`,
    `فـ الشانطي، فـ بلاصة فيها الفونتيلاسيون، وكنشوفو غين د الفونتيلاسيون. عمرنا فـ الفرون مباشرة من بعد التير، ولا فـ بلاصة مسدودة ما فيها هوا.`),
  materiel: b(
    `Un bout de ruban ou de papier très léger, et le plan de ventilation ou la consigne d'aérage du chantier.`,
    `شي حبل خفيف ولا ورقة خفيفة بزاف، وبلان الفونتيلاسيون ولا الكونسين د الأيراج د الشانطي.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une phrase qu'on connaît tous à Hydromines : pas d'air, pas d'entrée. [laisser répondre] Qui peut me dire : l'air qu'on respire ici, d'où vient-il, et où repart-il ? [attendre] Si on ne sait pas répondre, on ne sait pas si on est en sécurité. »`,
        `« جملة كنعرفوها كاملين فـ هيدرومين: ما كاين هوا، ما كاين دخول. [خليهم يجاوبو] شكون يقدر يقول ليا: الهوا لي كنتنفسو هنا، منين كيجي وفين كيمشي؟ [تسنى] إلى ما عرفناش نجاوبو، ما كنعرفوش واش حنا فـ الأمان. »`),
      aFaire: b(
        `Savoir avant la causerie d'où vient l'air et où il repart (plan de ventilation du chantier). Si on ne le sait pas, le demander au chef de poste avant de commencer.`,
        `عرف قبل الكوزري منين كيجي الهوا وفين كيمشي (بلان الفونتيلاسيون د الشانطي). إلى ما عرفتيش، سول الشاف دو بوست قبل ما تبدا.`),
    },
    {
      numero: "②", titre: "La démonstration : le ruban et la gaine", minutes: 2,
      aFaire: b(
        `Tenir le ruban devant la sortie de la gaine : il doit se lever et flotter dans le sens de l'air. Puis suivre la gaine du regard sur toute sa longueur : pas déchirée, pas écrasée, pas pliée, bien suspendue, raccords en place. Si la sortie de la gaine est trop près du front ou sous un terrain non purgé, montrer un autre tronçon plus en arrière, et le dire.`,
        `حط الحبل قدام خرج الغين: خاصو يطلع ويتحرك فـ جهة الهوا. من بعد تبع الغين بعينيك فـ طولها كامل: ما مقطعاش، ما مكبوسة، ما مطوية، معلقة مزيان، والراكورات فـ بلاصتهم. إلى كان خرج الغين قريب بزاف من الفرون ولا تحت سقف ما تبيرجاش، وري جزء آخر ورا شوية، وقولها.`),
      aLire: b(
        `« Regardez ce ruban. [le tenir devant la sortie de la gaine] Il se lève : de l'air sort. Mais attention : de l'air qui sort ne veut pas dire un air bon. Pour la qualité, c'est le détecteur qui parle. Maintenant, suivez la gaine du regard sur toute sa longueur : déchirée ? écrasée ? pliée ? bien accrochée ? Une gaine pliée, c'est de l'air qui n'arrive pas, et de loin personne ne le voit. Et si le ruban ne bouge pas : on n'entre pas, on prévient le chef de poste. »`,
        `« شوفو هاد الحبل. [حطو قدام خرج الغين] طلع: يعني الهوا كيخرج. ولكن نتبهو: هوا كيخرج ما يعنيش هوا مزيان. الجودة غير الديتيكتور لي كيقولها. دابا تبعو الغين بعينيكم فـ طولها كامل: مقطعة؟ مكبوسة؟ مطوية؟ معلقة مزيان؟ غين مطوية يعني هوا ما كيوصلش، ومن بعيد حتى واحد ما كيشوف. وإلى الحبل ما تحركش: ما كندخلوش، وكنعلمو الشاف دو بوست. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« L'air ne prévient pas quand il manque. Après un tir, les gaz restent au front tant que l'air ne les a pas évacués. Les gaz d'échappement des engins s'accumulent dans un cul-de-sac. Si le ventilateur s'arrête, tout cela reste sur nous, et on ne le sent pas toujours. À côté d'un gros ventilateur, ça aspire : un vêtement, un outil, une main. Et en profondeur, le manque d'air s'ajoute à la chaleur. »`,
        `« الهوا ما كيعلمش ملي كيقص. من بعد التير، الغازات كتبقى فـ الفرون حتى يخرجها الهوا. غازات د الماشينات كتجمع فـ البلاصة المسدودة. إلى وقف الفونتيلاتور، كلشي كيبقى علينا، وماديما كنحسو بيه. حدا فونتيلاتور كبير كيجبد: حوايج، أداة، يد. وفـ العمق، نقص الهوا معاه السخانة. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je n'entre jamais dans un front non ventilé. Deux : je regarde la gaine en allant au front ; si elle est déchirée, écrasée ou pliée, je le signale tout de suite et c'est le chef de poste qui la fait réparer. Trois : je ne touche jamais au ventilateur. Seuls ceux qui en ont la charge l'arrêtent ou le remettent en route ; si je le trouve arrêté, je m'arrête aussi, je sors et je préviens. Quatre : je reste loin des grilles et des entrées d'air des gros ventilateurs, et personne ne les nettoie tant qu'ils ne sont pas consignés. »`,
        `« ربعة حركات. واحد: عمري ما ندخل لفرون ما فيهش الفونتيلاسيون. جوج: كنشوف الغين ملي كنمشي للفرون؛ إلى كانت مقطعة، مكبوسة ولا مطوية، كنعلم دغيا، والشاف دو بوست هو لي كيخلي يصلحوها. تلاتة: عمري ما نلمس الفونتيلاتور. غير لي مسؤولين عليه كيوقفوه ولا كيشعلوه؛ وإلى لقيتو واقف، كنوقف أنا بحالو، كنخرج وكنعلم. ربعة: كنبقى بعيد على الشباك وعلى مدخل الهوا د الفونتيلاتورات الكبار، وحتى واحد ما كينقيهم حتى يتعزلو وتتحط عليهم الكادينا. »`),
      aFaire: b(
        `Demander : « Dites-moi à voix haute ce que vous faites si vous arrivez au front et que le ventilateur est arrêté. » Réponse attendue : je n'entre pas, je préviens. La distance maximale entre la sortie de la gaine et le front est fixée par le plan de ventilation du chantier : la lire dessus, ne pas la donner de mémoire.`,
        `قول: « قولو ليا بصوت عالي شنو كتديرو إلى وصلتو للفرون والفونتيلاتور واقف. » الجواب لي كنتسناو: ما كندخلش، كنعلم. المسافة القصوى بين خرج الغين والفرون محددة فـ بلان الفونتيلاسيون د الشانطي: قراها منو، ما تعطيهاش من راسك.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait faire qu'on travaille au front sans que l'air arrive vraiment, et sans que personne ne s'en rende compte ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نخدمو فـ الفرون وما كيوصلناش الهوا بصح، وحتى واحد ما كيحس؟ »`,
    reponses: [
      { disent: b(`« La gaine est abîmée, mais il y a encore un peu d'air »`, `« الغين مجروحة، ولكن باقي كاين شوية د الهوا »`),
        repondre: b(`« Un peu d'air, ce n'est pas assez d'air. On signale la gaine, et c'est le chef de poste qui décide si on travaille. »`, `« شوية د الهوا ماشي هوا كافي. كنعلمو على الغين، والشاف دو بوست هو لي كيقرر واش نخدمو. »`) },
      { disent: b(`« Le ventilateur s'est arrêté, on attend qu'il reparte »`, `« الفونتيلاتور وقف، كنتسناو حتى يرجع يخدم »`),
        repondre: b(`« On n'attend pas au front : on sort vers l'air frais et on prévient. On revient quand le chef de poste le dit. »`, `« ما كنتسناوش فـ الفرون: كنخرجو للهوا النقي وكنعلمو. كنرجعو ملي الشاف دو بوست يقول. »`) },
      { disent: b(`« On l'a arrêté pour brancher autre chose, ou pour économiser »`, `« وقفناه باش نبرانشيو شي حاجة أخرى، ولا باش نوفرو »`),
        repondre: b(`« On ne coupe pas la ventilation de soi-même. On le dit au chef de poste, et pendant l'arrêt personne ne reste au front. »`, `« ما كنقطعوش الفونتيلاسيون بوحدنا. كنعلمو الشاف دو بوست، وفـ وقت الوقوف حتى واحد ما كيبقى فـ الفرون. »`) },
      { disent: b(`« Je ne sens pas de manque d'air »`, `« ما كنحسش بنقص الهوا »`),
        repondre: b(`« Le manque d'oxygène ne se sent pas. Seul le détecteur dit la vérité. »`, `« نقص الأوكسيجين ما كيتحسش. غير الديتيكتور هو لي كيقول الحق. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà vu une gaine déchirée ou un ventilateur arrêté au fond ? Qu'est-ce que vous avez fait ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شاف غين مقطعة ولا فونتيلاتور واقف فـ القاع؟ شنو درتو؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui sur l'air. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على الهوا. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne pas arrêter ni débrancher un ventilateur pour la démonstration.`, `ما توقفش ولا تحل فونتيلاتور فـ العرض.`),
    b(`Ne pas lire de mémoire une distance gaine-front ou un débit : voir le plan de ventilation.`, `ما تقراش من راسك مسافة الغين والفرون ولا الدبي: شوف بلان الفونتيلاسيون.`),
    b(`Si le ruban ne bouge pas pendant la causerie : vrai problème, on sort et on prévient.`, `إلى الحبل ما تحركش وقت الكوزري: مشكل حقيقي، كنخرجو وكنعلمو.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET7 · CONSIGNATION ÉNERGÉTIQUE (LOTO)
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET7 = {
  themeId: "ET7",
  titreCourt: "Consignation (LOTO)",
  duree: 10,
  ou: b(
    `Au chantier ou à l'atelier, à côté d'un point de consignation (coffret, disjoncteur, vanne), machine à l'arrêt. Jamais devant une machine qui tourne ou en cours d'intervention.`,
    `فـ الشانطي ولا فـ الأتوليي، حدا نقطة د الكونسينياسيون (كوفري، ديزونكتور، فان)، الماشين واقفة. عمرنا قدام ماشين كتدور ولا كاين فيها تدخل.`),
  materiel: b(
    `Mon cadenas personnel avec son étiquette à mon nom, et la procédure de consignation du site si elle existe.`,
    `الكادينا الشخصية ديالي مع الإتيكيت بسميتي، والبروسيدير د الكونسينياسيون د السيت إلى كانت.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une question. Ce cadenas : combien de clés ? [laisser répondre] Une. Et elle est où ? [attendre] Dans ma poche. Pas dans celle d'un collègue. Parce qu'une machine qui redémarre pendant que quelqu'un a les mains dedans, ça ne prévient pas. [lever le cadenas] »`,
        `« سؤال. هاد الكادينا شحال فيها د المفاتيح؟ [خليهم يجاوبو] وحدة. وفين هي؟ [تسنى] فـ جيبي. ماشي فـ جيب شي صاحب. لأن ماشين كتعاود تخدم وواحد يدو فيها، ما كتعلمش. [ارفع الكادينا] »`),
      aFaire: b(
        `Garder le cadenas levé pendant l'accroche. Aucune clé ne se prête, même pour la démonstration.`,
        `خلي الكادينا مرفوعة فـ يدك طول الافتتاح. حتى مفتاح ما كيتسلفش، حتى فـ العرض.`),
    },
    {
      numero: "②", titre: "La démonstration : le point de consignation", minutes: 2,
      aFaire: b(
        `Montrer, sur le point de consignation du chantier (coffret, disjoncteur ou vanne), l'endroit où le cadenas se pose. On montre l'endroit : on ne coupe rien, on ne cadenasse rien et on ne manœuvre rien sur une machine en service. Puis chaque mineur montre son cadenas et son étiquette à son nom.`,
        `وري، فـ نقطة الكونسينياسيون د الشانطي (كوفري، ديزونكتور ولا فان)، البلاصة فين كتتحط الكادينا. كنوريو البلاصة: ما كنقطعوا والو، ما كنكادناسيو والو، وما كنحركوا والو فـ ماشين خدامة. من بعد كل ماينور يوري الكادينا ديالو والإتيكيت بسميتو.`),
      aLire: b(
        `« Voilà le point où se pose le cadenas : à la source, jamais à côté. [montrer] La suite se fait toujours dans le même ordre. Un : j'isole, je coupe l'énergie à la source. Deux : je cadenasse, avec MON cadenas et mon étiquette. Trois : je vérifie qu'il n'y a plus d'énergie : plus de tension, plus de pression, et la machine ne redémarre pas. La vérification de l'absence de tension, c'est un électricien habilité qui la fait, pas moi si je ne suis pas habilité. Et je libère la pression qui reste dans un flexible avant de mettre la main. Maintenant, chacun montre son cadenas. Il porte votre nom ? »`,
        `« هادي هي النقطة فين كتتحط الكادينا: فـ المصدر، عمرها حدا. [وري] والخطوات كتمشي ديما بنفس الترتيب. واحد: كنعزل، كنقطع الطاقة فـ المصدر. جوج: كنكادناسي، بالكادينا ديالي أنا والإتيكيت ديالي. تلاتة: كنتأكد بلي ما بقات حتى طاقة: لا ضو، لا بريسيون، والماشين ما كتعاودش تخدم. والتأكد من غياب الضو (VAT) كيديرو الكهربائي لي مؤهل (habilité)، ماشي أنا إلى ما كنتش مؤهل. وكنفرغ البريسيون لي بقات فـ الفلكسيب قبل ما نحط يدي. دابا كل واحد يوري الكادينا ديالو. واش عليها السمية ديالو؟ »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Le danger est dans les petites interventions rapides : un flexible, un graissage, un nettoyage, un câble. Une machine arrêtée n'est pas une machine consignée : quelqu'un peut la relancer sans savoir que vous êtes dedans. Un flexible hydraulique coupé peut encore contenir de la pression. Un équipement coupé peut garder une charge électrique. Dans tous les cas, la conséquence est la même : écrasement ou électrocution. »`,
        `« الخطر كاين فـ الخدمات الصغيرة والسريعة: فلكسيب، تشحيم، تنقية، كابل. ماشين واقفة ماشي ماشين متكادناسية: شي واحد يقدر يشعلها بلا ما يعرف بلي نتا فيها. فلكسيب د الزيت مقطوع يقدر يبقى فيه البريسيون. وجهاز مقطوع يقدر يبقى فيه الضو. فـ كل الحالات النتيجة هي نفسها: السحق ولا الصدمة د الضو. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : un homme, un cadenas, une clé : je ne travaille que sous MON cadenas. Deux : je ne prête jamais mon cadenas ni ma clé, à personne. Trois : avant de mettre la main, je vérifie que l'énergie est bien partie : tension, pression, la machine ne redémarre pas. Quatre : si j'ai oublié mon cadenas ou perdu ma clé, je n'interviens pas : je préviens la supervision, qui fait la déconsignation d'urgence. Je ne bricole jamais. »`,
        `« ربعة حركات. واحد: راجل، كادينا، مفتاح: ما كنخدمش إلا تحت الكادينا ديالي. جوج: عمري ما نسلف الكادينا ولا المفتاح، لحتى واحد. تلاتة: قبل ما نحط يدي، كنتأكد بلي الطاقة مشات: الضو، البريسيون، والماشين ما كتعاودش تخدم. ربعة: إلى نسيت الكادينا ولا ضيعت المفتاح، ما كنتدخلش: كنعلم السوبرفيزيون، وهي لي كتدير الديكونسينياسيون د الطوارئ. عمري ما نبريكولي. »`),
      aFaire: b(
        `Demander : « Dites-moi à voix haute, dans l'ordre, les trois étapes. » Réponse attendue : isoler, cadenasser, vérifier. Corriger sans humilier. Lire sur la procédure du site qui fait quoi et qui appeler : ne pas l'inventer.`,
        `قول: « قولو ليا بصوت عالي، بالترتيب، التلات مراحل. » الجواب لي كنتسناو: نعزل، نكادناسي، نتأكد. صحح بلا ما تحشم. قرا من بروسيدير السيت شكون كيدير شنو وشكون نعيطو ليه: ما تخترعوش.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : dans quel cas pourrait-on travailler sur une machine sans mettre son cadenas ? »`,
    dr: `« بغيت جواب بالحق: فـ أي حالة ممكن نخدمو على ماشين بلا ما نحطو الكادينا ديالنا؟ »`,
    reponses: [
      { disent: b(`« C'est juste deux minutes »`, `« غير جوج دقايق »`),
        repondre: b(`« Deux minutes suffisent pour être écrasé. Le cadenas prend deux minutes ; l'accident, lui, ne prévient pas. »`, `« جوج دقايق كافيين باش الواحد يتسحق. الكادينا كتاخد جوج دقايق؛ الحادثة ما كتعلمش. »`) },
      { disent: b(`« Mon collègue m'a dit qu'il avait coupé »`, `« صاحبي قال ليا بلي قطع »`),
        repondre: b(`« On ne confie pas sa vie à la parole d'un collègue, même de confiance. Je vois mon cadenas sur le point, et je vérifie moi-même. »`, `« ما كنعطيوش حياتنا لهضرة صاحب، حتى لو كنثقو فيه. كنشوف الكادينا ديالي فـ النقطة، وكنتأكد أنا. »`) },
      { disent: b(`« Je n'ai pas de cadenas, ou j'ai perdu la clé »`, `« ما عنديش كادينا، ولا ضيعت المفتاح »`),
        repondre: b(`« Alors tu n'interviens pas. Tu me le dis, et je préviens la supervision tout de suite. »`, `« إيوا ما كتتدخلش. قولها ليا، وأنا كنعلم السوبرفيزيون دغيا. »`) },
      { disent: b(`« L'autre poste a déjà mis le sien »`, `« البوسط الآخر ديجا حط ديالو »`),
        repondre: b(`« Son cadenas le protège, lui. Pas moi. Chacun met le sien. »`, `« الكادينا ديالو كتحميه هو. ماشي أنا. كل واحد كيحط ديالو. »`) },
      { disent: b(`« C'est urgent, il faut relancer la production »`, `« مستعجل، خاصنا نرجعو نخدمو الإنتاج »`),
        repondre: b(`« Il n'y a pas d'urgence qui vaut un homme écrasé. On prévient la supervision. »`, `« ما كاينة حتى ستعجال كيسوا واحد مسحوق. كنعلمو السوبرفيزيون. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà vu quelqu'un travailler sur une machine sans cadenas ? Qu'est-ce que vous avez fait ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شاف واحد كيخدم على ماشين بلا كادينا؟ شنو درتو؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui sur la consignation. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على الكونسينياسيون. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne jamais cadenasser, couper ou manœuvrer une vraie machine en service pour la démonstration.`, `عمرك ما تكادناسي ولا تقطع ولا تحرك ماشين خدامة بصح فـ العرض.`),
    b(`Ne jamais prêter son cadenas ni sa clé, même « pour montrer ».`, `عمرك ما تسلف الكادينا ولا المفتاح، حتى « باش توري ».`),
    b(`Ne pas lire la procédure de consignation de mémoire : elle est écrite par le site. S'il n'y en a pas, le dire au chef de poste.`, `ما تقراش بروسيدير الكونسينياسيون من راسك: السيت هو لي كاتبها. إلى ما كانتش، قولها للشاف دو بوست.`),
    b(`Ne pas faire la vérification d'absence de tension soi-même sans habilitation : c'est un électricien habilité qui la fait.`, `ما ديرش التأكد من غياب الضو بوحدك بلا تأهيل: الكهربائي المؤهل هو لي كيديرو.`),
    b(`Ne pas promettre des cadenas que le magasin n'a pas.`, `ما توعدش بكادينات ما عندوش المخزن.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET8 · RISQUES ÉLECTRIQUES SOUTERRAINS
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET8 = {
  themeId: "ET8",
  titreCourt: "Électricité et humidité",
  duree: 10,
  ou: b(
    `Au chantier, près d'un câble d'alimentation suspendu et d'un coffret fermé, sol sec. Jamais dans une flaque, ni à côté d'un câble abîmé ou d'un coffret ouvert.`,
    `فـ الشانطي، قريب من كابل د التغذية معلق وكوفري مسدود، الأرض ناشفة. عمرنا فـ الما، ولا حدا كابل مجروح ولا كوفري مفتوح.`),
  materiel: b(
    `Rien à toucher : une lampe pour bien voir le câble sur sa longueur, et de quoi noter.`,
    `ما كاين حتى حاجة نلمسو: لامب باش نشوفو الكابل فـ طولو كامل، وحاجة نكتبو بيها.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Imaginez : un câble par terre, un engin qui passe dessus, une flaque d'eau juste à côté. [laisser imaginer] Qui, dans cette équipe, marche dans cette flaque sans y penser ? [attendre] Sous terre, l'eau et l'électricité sont partout. La différence entre un câble qui travaille et un câble qui tue, ça peut être une enveloppe abîmée qu'on ne voit pas. »`,
        `« تصورو: كابل فـ الأرض، ماشين كتدوز فوقو، وما قريب منو. [خليهم يتصورو] شكون فـ هاد الفريق كيدوز فـ هاد الما بلا ما يفكر؟ [تسنى] تحت الأرض، الما والضو كاينين فـ كل بلاصة. الفرق بين كابل كيخدم وكابل كيقتل ممكن يكون القشرة د الكابل مجروحة وما كتبانش. »`),
      aFaire: b(
        `Ne rien mimer avec un vrai câble ni avec de l'eau : on décrit, on ne joue pas.`,
        `ما تمثلش بكابل حقيقي ولا بالما: كنوصفو، ما كنلعبوش.`),
    },
    {
      numero: "②", titre: "La démonstration : on regarde, on ne touche pas", minutes: 2,
      aFaire: b(
        `Marcher le long d'UN câble d'alimentation du chantier, sans le toucher, la lampe à la main, et montrer à voix haute quatre points : il est suspendu, pas posé au sol ; son enveloppe n'est ni coupée ni écrasée ; le coffret est fermé et étanche ; la machine a son fil de terre vert et jaune en place, si on le voit. Ne toucher ni câble, ni coffret, ni prise. Si un défaut apparaît : le noter et prévenir les électriciens, sans toucher.`,
        `ميش حدا كابل واحد د التغذية د الشانطي، بلا ما تلمسو، اللامب فـ يدك، ووري بصوت عالي ربع نقط: معلق، ماشي فـ الأرض؛ القشرة ديالو ما مقطعاش وما مكبوسة؛ الكوفري مسدود ومحكم؛ والماشين عندها فيل د لاتير الأخضر والأصفر فـ بلاصتو، إلى بان. ما تلمس لا كابل، لا كوفري، لا بريز. إلى ظهر عيب: كتبو وعلم الكهربائيين، بلا ما تلمس.`),
      aLire: b(
        `« Je ne touche rien, je regarde. [lever la lampe] Un : le câble est suspendu, il ne traîne pas par terre, rien ne roule dessus. Deux : l'enveloppe est entière : pas coupée, pas écrasée, pas fendue, aucun fil qui apparaît. Trois : le coffret est fermé et étanche, il n'y a pas d'eau dedans ni dessous. Quatre : la machine a son fil de terre, le vert et jaune. Si un seul point manque : on n'utilise pas, on signale, et ce sont les électriciens qui décident. »`,
        `« أنا ما كنلمس والو، كنشوف. [رفع اللامب] واحد: الكابل معلق، ما كيجرش فـ الأرض، وما كاين حتى حاجة كتدوز فوقو. جوج: القشرة كاملة: ما مقطعاش، ما مكبوسة، ما مشقوقة، وما بان حتى فيل. تلاتة: الكوفري مسدود ومحكم، ما فيهش الما ولا تحتو. ربعة: الماشين عندها فيل د لاتير، الأخضر والأصفر. إلى نقصات حتى وحدة: ما كنستعملوش، كنعلمو، والكهربائيين هوما لي كيقررو. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« L'humidité transforme un petit défaut d'isolation en piège mortel. Un câble écrasé par un engin peut mettre sous tension une pièce métallique ou une flaque. Un coffret mal fermé laisse entrer l'eau : court-circuit, chauffe, incendie. Et un arc électrique brûle gravement et projette du métal fondu, même sans qu'on touche. »`,
        `« الرطوبة كتحول عيب صغير فـ العزل لـ فخ كيقتل. كابل كبسوه الماشين يقدر يدخل الضو لقطعة د الحديد ولا للما لي فـ الأرض. كوفري ما مسدودش مزيان كيخلي الما يدخل: كورسيركي، سخانة، حريق. والقوس د الضو كيحرق بزاف وكيرمي الحديد الذايب، حتى بلا ما تلمس. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je regarde le câble avant de brancher ; s'il est abîmé, je ne branche pas et je signale. Deux : je ne touche jamais un coffret avec les mains mouillées ni les pieds dans l'eau. Trois : je ne répare rien moi-même : seul un électricien habilité ouvre un coffret ou touche à un câble. Quatre : si je vois un arc ou un câble qui fume, je ne m'approche pas, je préviens les électriciens et je barre la zone. Et si quelqu'un est pris par le courant, je ne le touche pas tant que le courant n'est pas coupé : j'appelle et je fais couper. »`,
        `« ربعة حركات. واحد: كنشوف الكابل قبل ما نبرانشي؛ إلى كان مجروح، ما كنبرانشيش وكنعلم. جوج: عمري ما نلمس كوفري بيدين مبلولين ولا ورجلين فـ الما. تلاتة: ما كنصلح والو بيدي: غير الكهربائي المؤهل هو لي كيحل كوفري ولا كيلمس كابل. ربعة: إلى شفت قوس د الضو ولا كابل كيدخن، ما كنقربش، كنعلم الكهربائيين وكنسد البلاصة. وإلى واحد دازت عليه الضو، ما كنلمسوش حتى يتقطع الضو: كنعيط، وكنخلي يقطعو الضو. »`),
      aFaire: b(
        `Demander : « Montrez-moi, sans toucher, comment vous reconnaissez un câble qui ne doit pas être utilisé. » Corriger sans humilier. Lire sur la consigne du site qui prévenir et comment couper le courant en urgence : ne pas l'inventer.`,
        `قول: « وريوني، بلا ما تلمسو، كيفاش كتعرفو كابل ما خاصوش يتستعمل. » صحح بلا ما تحشم. قرا من الكونسين د السيت شكون نعلمو وكيفاش نقطعو الضو فـ الطوارئ: ما تخترعوش.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire continuer à utiliser un câble ou un coffret abîmé ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نبقاو نستعملو كابل ولا كوفري مجروح؟ »`,
    reponses: [
      { disent: b(`« La machine doit tourner, il y a la production »`, `« الماشين خاصها تخدم، كاين الإنتاج »`),
        repondre: b(`« Avec un câble abîmé, la machine ne travaille pas tant que l'électricien ne l'a pas vu. C'est le chef de poste qui décide. »`, `« بكابل مجروح، الماشين ما كتخدمش حتى يشوفو الكهربائي. الشاف دو بوست هو لي كيقرر. »`) },
      { disent: b(`« Il est comme ça depuis longtemps et rien n'est arrivé »`, `« هو هكاك من بكري وما وقع والو »`),
        repondre: b(`« Rien ne s'est passé hier, ça ne veut pas dire qu'il n'y a pas de danger aujourd'hui, surtout avec l'humidité. »`, `« ما وقع والو البارح، ما يعنيش بلي ما كاينش الخطر اليوم، خصوصا مع الرطوبة. »`) },
      { disent: b(`« Je l'ai entouré de ruban »`, `« لفيتو بالسكوتش »`),
        repondre: b(`« Un ruban sur un câble blessé ne le répare pas. Seul l'électricien habilité répare. »`, `« السكوتش على كابل مجروح ما كيصلحوش. غير الكهربائي المؤهل هو لي كيصلح. »`) },
      { disent: b(`« Ce n'est pas mon travail, c'est celui de l'électricien »`, `« هادي ماشي خدمتي، هادي خدمة الكهربائي »`),
        repondre: b(`« Réparer, oui, c'est lui. Mais signaler, c'est le travail de tous. »`, `« الإصلاح، إيه، هو. ولكن التبليغ هو خدمة الجميع. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà vu un câble écrasé ou un coffret ouvert au fond ? Qu'est-ce que vous avez fait ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شاف كابل مكبوس ولا كوفري مفتوح فـ القاع؟ شنو درتو؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui sur l'électricité. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على الضو. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne rien toucher pendant la démonstration : ni câble, ni coffret, ni prise, ni machine. On regarde avec la lampe.`, `ما تلمس والو فـ العرض: لا كابل، لا كوفري، لا بريز، لا ماشين. كنشوفو باللامب.`),
    b(`Ne jamais ouvrir un coffret, même « juste pour montrer ».`, `عمرك ما تحل كوفري، حتى « غير باش توري ».`),
    b(`Ne pas donner de tension, d'indice de protection ou de distance de sécurité de mémoire : ils sont dans la consigne électrique du site.`, `ما تعطيش الفولطاج ولا مؤشر الحماية ولا مسافة الأمان من راسك: كاينين فـ الكونسين د الضو د السيت.`),
    b(`Si un vrai défaut apparaît pendant la causerie (câble abîmé, coffret ouvert, flaque sous un coffret) : c'est un vrai signalement, on balise, on prévient les électriciens, et la causerie reprend après.`, `إلى ظهر عيب بصح وقت الكوزري (كابل مجروح، كوفري مفتوح، ما تحت كوفري): هادا تبليغ حقيقي، كنبالي، كنعلمو الكهربائيين، والكوزري من بعد.`),
    b(`Ne jamais dire « ce n'est pas dangereux » : un câble qui paraît banal peut tuer, surtout dans l'humidité.`, `عمرك ما تقول « ما فيها خطر »: كابل باين عادي يقدر يقتل، خصوصا فـ الرطوبة.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET10 · TRAVAUX EN PUITS ET CHEMINÉES
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET10 = {
  themeId: "ET10",
  titreCourt: "Puits et cheminées",
  duree: 10,
  ou: b(
    `À l'entrée du puits ou de la cheminée, hors de la zone d'exclusion balisée, sur un sol stable. Jamais à l'aplomb d'un travail en hauteur.`,
    `حدا مدخل البير ولا الشمني، برا من الزون الممنوعة المسدودة، فـ أرض ثابتة. عمرنا تحت خدمة كاينة فـ العلو.`),
  materiel: b(
    `Un harnais complet du chantier avec son système de double ancrage, et la consigne d'accès au puits ou à la cheminée.`,
    `هارني كامل د الشانطي مع الدوبل أنكراج ديالو، والكونسين د الدخول للبير ولا الشمني.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une petite clé, de la taille de ma main, tombe du haut de la cheminée. En bas, un collègue avec son casque. Qui veut être en bas ? [laisser répondre] Personne. Le casque ne suffit pas. La seule vraie protection : que personne ne soit en bas pendant qu'on travaille en haut. »`,
        `« واحد مفتاح صغير، فـ قد يدي، طاح من فوق الشمني. فـ التحت، صاحبنا لابس الكاسك. شكون بغا يكون تحت؟ [خليهم يجاوبو] حتى واحد. الكاسك ما كيكفيش. الحماية الحقيقية الوحيدة: ما يكون حتى واحد تحت ملي كنخدمو فوق. »`),
      aFaire: b(
        `Rester hors de la zone d'exclusion pendant toute la causerie.`,
        `بقا برا من الزون الممنوعة طول الكوزري.`),
    },
    {
      numero: "②", titre: "La démonstration : le harnais, au sol", minutes: 2,
      aFaire: b(
        `Prendre le harnais du chantier, au sol, et le passer de main en main. Montrer cinq points : sangles et coutures sans coupure ni effilochage ; boucles et mousquetons qui se ferment et se verrouillent ; étiquette lisible et date de contrôle valide ; double ancrage : un des deux est toujours accroché, jamais les deux décrochés en même temps ; jugulaire attachée sur le casque. Puis demander : « Où est le point d'ancrage certifié de ce chantier ? » Si personne ne le montre, le montrer ensemble, depuis le sol.`,
        `خد الهارني د الشانطي، فـ الأرض، وعدّيه من يد ليد. وري خمس نقط: السيور والخياطة بلا قطع ولا خيوط خارجة؛ الإبزيمات والموسكتونات كيتسدو وكيتقفلو؛ الإتيكيت كتقرا وتاريخ التشيك صالح؛ الدوبل أنكراج: ديما واحد محطوط، عمرهم جوج محلولين مع بعضهم؛ والسير د الكاسك مسدود. من بعد سول: « فين هي نقطة الأنكراج المعتمدة د هاد الشانطي؟ » إلى حتى واحد ما وراها، وريوها مع بعضكم، من الأرض.`),
      aLire: b(
        `« Voilà un harnais. Je regarde : les sangles, les coutures, pas de coupure, pas de fil qui s'effiloche. [montrer] Les boucles et les mousquetons : ils se ferment, ils se verrouillent. [fermer devant tout le monde] L'étiquette est lisible, la date de contrôle est valide. Et le double ancrage : quand je me déplace, j'ai toujours un mousqueton accroché avant de décrocher l'autre. Jamais les deux décrochés. La jugulaire est attachée sur le casque. Un seul point qui manque : on ne monte pas. »`,
        `« هادا هو الهارني. كنشوف: السيور، الخياطة، ما كاين حتى قطع، ما كاين حتى خيط خارج. [وري] الإبزيمات والموسكتونات: كيتسدو، وكيتقفلو. [سدها قدامهم] الإتيكيت كتقرا والتاريخ د التشيك صالح. والدوبل أنكراج: ملي كنتحرك، ديما كيكون موسكتون محطوط قبل ما نحل الثاني. عمرهم جوج محلولين. والسير د الكاسك مسدود. إلى نقصات نقطة وحدة: ما كنطلعوش. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Deux risques tuent : la chute de la personne, et la chute d'objets sur ceux d'en bas. Un câble de treuil de service peut rompre. Au fond d'un puits sans air secondaire, on peut manquer d'oxygène sans le sentir. Et un homme retenu par son harnais, suspendu et immobile, n'est pas sauvé pour autant : suspendu trop longtemps, il peut perdre connaissance. Chaque minute compte. »`,
        `« جوج د المخاطر كيقتلو: طيحة الواحد، وطيحة الحوايج على لي تحت. كابل د التروي د الخدمة يقدر يتقطع. وفـ قاع البير بلا هوا ثاني، يقدر الواحد يقص ليه الأوكسيجين وما يحسش. والراجل المعلق فـ الهارني، ما كيتحركش، ماشي بالضرورة نجّى: إلى بقا معلق بزاف، يقدر يغمى عليه. كل دقيقة كتحسب. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : harnais vérifié, double ancrage sur un point certifié, jugulaire attachée, avant de monter. Deux : personne en bas : la zone d'exclusion est balisée physiquement au pied de la cheminée tant qu'on travaille en haut, et chaque outil est attaché ou rangé. Trois : la radio reste ouverte dans les deux sens avec le treuilliste ; si la radio ne répond plus, on arrête. Quatre : si un collègue tombe et reste retenu par son harnais, ou si un équipement vertical rompt, j'arrête les travaux, je n'improvise aucun sauvetage, et je déclenche l'alerte vers le treuilliste et le chef de poste. »`,
        `« ربعة حركات. واحد: الهارني متشيكي، الدوبل أنكراج على نقطة معتمدة، السير د الكاسك مسدود، قبل ما نطلع. جوج: حتى واحد تحت: الزون الممنوعة مسدودة بحاجز حقيقي فـ رجل الشمني ما دام كنخدمو فوق، وكل أداة مربوطة ولا مرتبة. تلاتة: الراديو كيبقى مفتوح فـ الجهتين مع التريليست (treuilliste)؛ إلى الراديو ما بقاش كيجاوب، كنوقفو. ربعة: إلى واحد طاح وبقا معلق فـ الهارني، ولا تقطع شي جهاز فـ العمودي: كنوقف الخدمة، ما كنخترعش شي إنقاذ، وكنعلم التريليست والشاف دو بوست. »`),
      aFaire: b(
        `Demander à un mineur de dire à voix haute ce qu'il fait si la radio ne répond plus. Réponse attendue : j'arrête. Montrer le balisage du pied de la cheminée s'il est visible depuis ici. Lire sur la consigne du site comment alerter le treuilliste : ne pas l'inventer.`,
        `سول ماينور يقول بصوت عالي شنو كيدير إلى الراديو ما بقاش كيجاوب. الجواب لي كنتسناو: كنوقف. وري الحاجز د رجل الشمني إلى كان باين من هنا. قرا من الكونسين د السيت كيفاش نعلمو التريليست: ما تخترعوش.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire travailler en hauteur sans être vraiment protégés ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نخدمو فـ العلو بلا ما نكونو محميين بصح؟ »`,
    reponses: [
      { disent: b(`« Le point d'ancrage est loin, c'est long de se raccrocher »`, `« نقطة الأنكراج بعيدة، كيطول باش نعاودو نعلقو »`),
        repondre: b(`« Pas d'ancrage, pas de montée. Tu me dis où il manque, et je le demande au chef de poste. »`, `« ما كاين أنكراج، ما كاين طلوع. قول ليا فين ناقص، وأنا كنطلبو من الشاف دو بوست. »`) },
      { disent: b(`« J'en ai pour une minute »`, `« غير دقيقة وحدة »`),
        repondre: b(`« La chute n'attend pas la fin de la minute. »`, `« الطيحة ما كتتسناش حتى توفي الدقيقة. »`) },
      { disent: b(`« Mon harnais est abîmé, ou pas à ma taille »`, `« الهارني ديالي مجروح، ولا ماشي فـ مقاسي »`),
        repondre: b(`« Un harnais abîmé ou mal ajusté ne protège pas : on ne s'en sert pas. On le signale et on en prend un autre. »`, `« هارني مجروح ولا ماشي مضبوط ما كيحميش: ما كنستعملوهش. كنعلمو وكناخدو واحد آخر. »`) },
      { disent: b(`« Il n'y a personne en bas, donc pas besoin de balisage »`, `« ما كاين حتى واحد تحت، إذن ما خاصش الحاجز »`),
        repondre: b(`« Le balisage est là pour celui qui arrive sans qu'on l'attende. Et ce qui tombe tombe quand même. »`, `« الحاجز كاين على قبل لي يجي بلا ما نتسناوه. وشي حاجة طاحت كتطيح بصح. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà vu quelqu'un travailler en hauteur sans être accroché ? Qu'est-ce que vous avez fait ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شاف واحد كيخدم فـ العلو بلا ما يكون معلق؟ شنو درتو؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui sur le travail en hauteur. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على الخدمة فـ العلو. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Aucune démonstration en hauteur : on ne fait monter personne « pour montrer », rien ne tombe pour illustrer.`, `ما كاين حتى عرض فـ العلو: ما كنطلعو حتى واحد « باش يوري »، وما كيطيح والو باش نوضحو.`),
    b(`Ne pas improviser le plan de sauvetage : il est dans la consigne du site.`, `ما تخترعش بلان الإنقاذ: هو فـ الكونسين د السيت.`),
    b(`Ne pas donner une hauteur, une charge ou une distance de mémoire.`, `ما تعطيش علو ولا حمولة ولا مسافة من راسك.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET17 · TRAVAUX EN ESPACES CONFINÉS
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET17 = {
  themeId: "ET17",
  titreCourt: "Espaces confinés",
  duree: 10,
  ou: b(
    `À l'air frais, à quelques pas de l'entrée de l'espace confiné (réservoir, fosse, galerie sans sortie). Jamais juste devant l'ouverture, ni dans le courant d'air qui en sort.`,
    `فـ الهوا النقي، بشي خطوات من مدخل البلاصة المسدودة (خزان، حفرة، غاليري بلا خرج). عمرنا قدام الفتحة مباشرة، ولا فـ الهوا لي كيخرج منها.`),
  materiel: b(
    `Mon détecteur multigaz, allumé et testé, et un moyen de communication pour le veilleur (radio).`,
    `الديتيكتور د الكاز ديالي، خدام ومتجرب، ووسيلة تواصل للمراقب (راديو).`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une histoire qui se répète partout dans le monde. Un homme entre dans un réservoir ou une galerie fermée, il tombe. Son collègue court et entre pour l'aider. Combien de personnes sont en danger maintenant ? [laisser répondre] Deux. Et très souvent, celui qui meurt aussi, c'est celui qui est entré pour sauver. »`,
        `« حكاية كتعاود فـ العالم كامل. واحد دخل لـ خزان ولا لـ غاليري مسدودة، طاح. صاحبو جرى ودخل باش يعاونو. شحال من واحد فـ الخطر دابا؟ [خليهم يجاوبو] جوج. وبزاف د المرات، اللي كيموت معاه هو لي دخل باش ينجّي. »`),
      aFaire: b(
        `Ne désigner personne comme « victime » et ne rien mimer : on raconte, on ne joue pas.`,
        `ما تعين حتى واحد كـ « ضحية » وما تمثلش: كنحكيو، ما كنلعبوش.`),
    },
    {
      numero: "②", titre: "La démonstration : le veilleur", minutes: 2,
      aFaire: b(
        `Désigner un veilleur parmi l'équipe, devant tout le monde, et lui faire dire sa mission avec ses mots : je reste dehors et je n'entre jamais ; je garde le contact avec celui qui est dedans ; si quelque chose ne va pas, je donne l'alerte. Allumer le détecteur devant tout le monde et faire sonner l'alarme avec le test. Ne faire entrer personne dans un espace pour la démonstration.`,
        `عين مراقب من الفريق، قدام الجميع، وخليه يقول المهمة ديالو بكلامو: كنبقى برا وعمري ما ندخل؛ كنبقى فـ اتصال مع لي فـ الداخل؛ إلى شي حاجة ما مزيانش، كنعطي الإنذار. شعل الديتيكتور قدام الجميع وخليه يصوني بالتست. ما تدخل حتى واحد لـ شي بلاصة باش توري.`),
      aLire: b(
        `« Avant qu'un seul homme entre dans un espace confiné, quatre choses doivent être prêtes. Un : on mesure l'air avec un détecteur étalonné, avant d'entrer. [montrer le détecteur allumé] Deux : la ventilation forcée tourne, avant et pendant le travail. Trois : un veilleur reste dehors du début à la fin. [le désigner] Toi, dis-nous ta mission. [écouter] Quatre : l'accès est balisé, personne d'autre n'entre. S'il en manque une seule : personne n'entre. »`,
        `« قبل ما واحد يدخل لـ بلاصة مسدودة، خاص تكون 4 حوايج واجدين. واحد: كنقيسو الهوا بديتيكتور مضبوط، قبل ما ندخلو. [وري الديتيكتور خدام] جوج: الفونتيلاسيون القوية خدامة، قبل وفـ وقت الخدمة. تلاتة: مراقب كيبقى برا من الأول حتى للآخر. [عين واحد] نتا، قول لينا شنو هي المهمة ديالك. [سمع] ربعة: الدخول مبالي وممنوع على الآخرين. إلى نقصات حتى وحدة: حتى واحد ما كيدخل. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Dans un espace fermé, l'air peut manquer d'oxygène sans que rien ne le montre, et on perd connaissance en quelques secondes. Le CO et le NO2 ne se voient pas, et le CO ne se sent pas. Un espace peut aussi contenir un gaz inflammable : une étincelle suffit. Et si un homme fait un malaise à l'intérieur, sortir seul est presque impossible, et le sauver sans équipement est un deuxième accident. »`,
        `« فـ بلاصة مسدودة، الهوا يقدر يقص فيه الأوكسيجين بلا ما يبان شي حاجة، والواحد يغمى عليه فـ ثواني. CO وNO2 ما كيبانوش، وCO ما كيتشمش. وكاين بلايص فيها كاز كيشعل: شرارة وحدة كتكفي. وإلى واحد دارت ليه حاجة فـ الداخل، يخرج بوحدو صعيب بزاف، وإنقاذو بلا تجهيز هو حادثة تانية. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je n'entre pas avant la mesure de l'air avec un détecteur étalonné, et je le garde allumé pendant tout le travail. Deux : la ventilation forcée tourne en continu ; si elle s'arrête, je sors. Trois : il y a toujours un veilleur dehors, qui ne quitte pas son poste et qui n'entre jamais. Quatre : si l'alarme du détecteur sonne, je sors tout de suite, sans hésiter. Et si un collègue fait un malaise à l'intérieur, je n'entre pas : je donne l'alerte et j'attends les secours équipés. »`,
        `« ربعة حركات. واحد: ما كندخلش قبل ما نقيس الهوا بديتيكتور مضبوط، وكنخليه خدام طول الخدمة. جوج: الفونتيلاسيون القوية خدامة بلا وقوف؛ إلى وقفات، كنخرج. تلاتة: كاين ديما مراقب برا، ما كيخلي البلاصة ديالو أبدا وما كيدخل أبدا. ربعة: إلى صونا الإنذار د الديتيكتور، كنخرج دغيا، بلا تردد. وإلى واحد دارت ليه حاجة فـ الداخل، ما كندخلش: كنعطي الإنذار وكنتسنى المنقذين لي عندهم التجهيز. »`),
      aFaire: b(
        `Demander à chacun de dire à voix haute ce qu'il fait si l'alarme sonne, et ce qu'il fait si un collègue fait un malaise à l'intérieur. Réponses attendues : je sors ; je n'entre pas, j'alerte. Lire sur la consigne du site comment alerter et qui prévenir : ne pas l'inventer.`,
        `سول كل واحد يقول بصوت عالي شنو كيدير إلى صونا الإنذار، وشنو كيدير إلى واحد دارت ليه حاجة فـ الداخل. الأجوبة لي كنتسناو: كنخرج؛ ما كندخلش، كنعطي الإنذار. قرا من الكونسين د السيت كيفاش نعطيو الإنذار وشكون نعلمو: ما تخترعوش.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire entrer quand même, sans mesure ou sans veilleur ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا ندخلو بصح، بلا قياس ولا بلا مراقب؟ »`,
    reponses: [
      { disent: b(`« C'est juste un coup d'œil, deux minutes »`, `« غير شوفة، جوج دقايق »`),
        repondre: b(`« L'air ne prévient pas. Dans un air sans oxygène, on perd connaissance en quelques secondes, pas en deux minutes. »`, `« الهوا ما كيعلمش. فـ هوا بلا أوكسيجين، الواحد كيغمى عليه فـ ثواني، ماشي فـ جوج دقايق. »`) },
      { disent: b(`« On n'est pas assez nombreux pour un veilleur »`, `« ما كافيينش باش يكون عندنا مراقب »`),
        repondre: b(`« Pas de veilleur, pas d'entrée. Tu me le dis, et je le dis au chef de poste. »`, `« ما كاين مراقب، ما كاين دخول. قولها ليا، وأنا كنقولها للشاف دو بوست. »`) },
      { disent: b(`« On y est entré hier sans problème »`, `« دخلنا البارح وما وقع والو »`),
        repondre: b(`« L'air change. Ce qui était bon hier peut ne plus l'être aujourd'hui. On mesure à chaque fois. »`, `« الهوا كيتبدل. لي كان مزيان البارح يقدر ما يبقاش مزيان اليوم. كنقيسو كل مرة. »`) },
      { disent: b(`« Mon collègue est dedans, je dois l'aider »`, `« صاحبي فـ الداخل، خاصني نعاونو »`),
        repondre: b(`« Tu donnes l'alerte, tout de suite, et tu n'entres pas. Celui qui entre sans équipement devient la deuxième victime. »`, `« كتعطي الإنذار دغيا، وما كتدخلش. لي كيدخل بلا تجهيز كيولي الضحية التانية. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà entendu parler de quelqu'un entré quelque part sans mesurer l'air ? Qu'est-ce qui s'est passé ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون سمع على واحد دخل لشي بلاصة بلا ما يقيس الهوا؟ شنو وقع؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui sur les espaces confinés. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على البلايص المسدودة. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Personne n'entre dans un espace confiné pendant la causerie, pas même « pour montrer ».`, `حتى واحد ما كيدخل لـ بلاصة مسدودة وقت الكوزري، حتى « باش يوري ».`),
    b(`Ne jamais dire « ça ne sent rien, donc c'est bon » : c'est exactement l'erreur dont on parle.`, `عمرك ما تقول « ما كاين ريحة، إذن مزيان »: هادا هو الغلط لي كنهضرو عليه.`),
    b(`Ne pas lire de seuil d'alarme ni de valeur d'oxygène de mémoire : voir la consigne du site et le détecteur.`, `ما تقراش حد الإنذار ولا قيمة الأوكسيجين من راسك: شوف الكونسين د السيت والديتيكتور.`),
    b(`S'il existe sur le site une autorisation écrite pour entrer, la montrer et dire qu'on n'entre pas sans elle ; s'il n'y en a pas, le signaler au chef de poste.`, `إلى كان فـ السيت إذن مكتوب للدخول، وريه وقول بلي ما كندخلوش بلاه؛ إلى ما كاينش، علم الشاف دو بوست.`),
    b(`Ne pas promettre un matériel de sauvetage que le chantier n'a pas.`, `ما توعدش بمعدات إنقاذ ما عندهاش الشانطي.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET15 · PLAN D'URGENCE, ALERTE ET ÉVACUATION
// (complète ET9 : ici on s'entraîne à l'alerte et à l'organisation, ET9 traite le feu et la sortie)
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET15 = {
  themeId: "ET15",
  titreCourt: "Plan d'urgence et alerte",
  duree: 10,
  ou: b(
    `Au chantier, près du point de communication (radio ou téléphone de fond) et à côté de l'itinéraire d'évacuation affiché ou connu.`,
    `فـ الشانطي، حدا بلاصة التواصل (الراديو ولا التيليفون د الفوند) وحدا طريق الخروج لي معلقة ولا معروفة.`),
  materiel: b(
    `La radio ou le téléphone de fond du chantier, la consigne d'urgence du site (qui appeler, quel canal, itinéraire, point de rassemblement) et la liste des secouristes du poste si elle existe.`,
    `الراديو ولا التيليفون د الفوند د الشانطي، كونسين الطوارئ د السيت (شكون نعيطو، أي كانال، طريق الخروج، بلاصة التجمع) ولائحة المسعفين د البوسط إلى كانت.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une question simple. Si quelqu'un est blessé au fond, maintenant, qui appelle, et qu'est-ce qu'il dit ? [laisser répondre] Personne n'a de phrase prête. Dans une vraie urgence, la voix tremble et la tête se vide. C'est pour ça qu'on prépare la phrase ici, au calme. »`,
        `« سؤال بسيط. إلى واحد تضرر فـ القاع، دابا، شكون كيعيط، وشنو كيقول؟ [خليهم يجاوبو] حتى واحد ما عندو جملة واجدة. فـ الطوارئ الحقيقية، الصوت كيرعد والراس كيخوى. علاش كنوجدو الجملة هنا، فـ الهدوء. »`),
      aFaire: b(
        `Ne pas émettre sur la radio pendant l'accroche. On parle, on n'appelle pas.`,
        `ما تهضرش فـ الراديو وقت الافتتاح. كنهضرو، ما كنعيطوش.`),
    },
    {
      numero: "②", titre: "La démonstration : le message en 4 phrases", minutes: 2,
      aFaire: b(
        `Faire dire à voix haute, sans émettre sur la radio, le message d'alerte en quatre phrases. Lire d'abord l'exemple, puis demander à deux mineurs de le refaire avec leurs mots, chacun sur un cas différent. Ne rien émettre sur la radio ni appeler un vrai numéro pendant l'exercice. Si on veut le faire pour de vrai sur la radio, le dire d'abord au chef de poste et commencer et finir par : « Ceci est un exercice. »`,
        `خلي الفريق يقول بصوت عالي، بلا ما يهضر فـ الراديو، رسالة الإنذار فـ ربع جمل. قرا المثال الأول، من بعد خلي جوج ماينورات يعاودوها بكلامهم، كل واحد فـ حالة مختلفة. ما تهضر فـ الراديو ولا تعيط لنمرو حقيقي وقت التمرين. إلى بغيتو دير ليه بصح فـ الراديو، قول للشاف دو بوست الأول وبدا وسالي بـ: « هادا تمرين. »`),
      aLire: b(
        `« Le message d'alerte tient en quatre phrases, dans cet ordre. Qui : « Ici [mon nom], du chantier [nom du chantier]. » Où : « Je suis à [l'endroit]. » Quoi : « [ce qui se passe : un blessé, un feu, de la fumée]. » Combien : « Il y a [nombre] blessé(s). » Puis je répète une fois, je reste à l'écoute et j'attends la réponse. Je parle lentement. À vous : [désigner un mineur] tu viens de voir un collègue tomber de son engin, passe l'alerte. »`,
        `« رسالة الإنذار فيها ربع جمل، بهاد الترتيب. شكون: « هنا [السمية ديالي]، من الشانطي [سمية الشانطي]. » فين: « أنا فـ [البلاصة]. » شنو: « [شنو واقع: واحد مضرور، عافية، دخان]. » شحال: « كاين [العدد] د المضرورين. » من بعد كنعاود مرة وحدة، كنبقى كنسمع وكنتسنى الجواب. وكنهضر بشوية. دابا نتوما: [شير على ماينور] شفتي واحد صاحبك طاح من الماشين، عطي الإنذار. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Une alerte confuse ou tardive fait perdre des minutes qu'on n'a pas. Dans la fumée et le noir, on perd ses repères. Le CO d'un incendie tue sans qu'on s'en rende compte. Et le danger classique : un collègue se précipite pour secourir, sans protection, et devient la deuxième victime. »`,
        `« إنذار ما باينش ولا متأخر كيضيع دقايق ما عندناش. فـ الدخان والظلام، كنضيعو الإشارات. وCO د العافية كيقتل بلا ما نحسو. والخطر المعروف: واحد صاحبنا كيجري باش يعاون، بلا حماية، وكيولي هو الضحية التانية. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : chaque jour, avant de descendre, je sais où sont mon itinéraire d'évacuation et mon point de rassemblement. Deux : en début de poste, je vérifie que la radio ou le téléphone de fond marche. Trois : si ça arrive, j'alerte calmement : qui, où, quoi, combien. Quatre : je ne rentre jamais dans une zone enfumée ou gazée pour secourir : j'alerte et j'attends les secours équipés. Si je dois évacuer, je marche sans courir vers l'entrée d'air. »`,
        `« ربعة حركات. واحد: كل نهار، قبل ما نهبط، كنعرف فين هي طريق الخروج وبلاصة التجمع. جوج: فـ بداية البوسط، كنشيكي بلي الراديو ولا التيليفون د الفوند خدام. تلاتة: إلى وقع شي حاجة، كنعطي الإنذار بهدوء: شكون، فين، شنو، شحال. ربعة: عمري ما ندخل لبلاصة فيها الدخان ولا الكاز باش نعاون: كنعطي الإنذار وكنتسنى المنقذين لي عندهم التجهيز. وإلى خاصني نخرج، كنمشي بلا ما نجري لجهة مدخل الهوا. »`),
      aFaire: b(
        `Demander : « Qui, dans notre poste, est formé aux premiers secours ? » Si la liste est affichée, la montrer ; sinon dire qu'on la demandera au chef de poste. Lire sur la consigne du site le canal ou le numéro d'alerte, l'itinéraire et le point de rassemblement : ne pas les inventer.`,
        `سول: « شكون فـ البوسط ديالنا متكون فـ الإسعافات الأولية؟ » إلى كانت اللائحة معلقة، وريها؛ وإلا قول بلي غادي نطلبوها من الشاف دو بوست. قرا من الكونسين د السيت الكانال ولا النمرو د الإنذار، طريق الخروج وبلاصة التجمع: ما تخترعهمش.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : si quelqu'un se blesse là-bas, qu'est-ce qui pourrait retarder l'alerte ? »`,
    dr: `« بغيت جواب بالحق: إلى واحد تضرر هنا، شنو ممكن يعطل الإنذار؟ »`,
    reponses: [
      { disent: b(`« La radio ne passe pas, il n'y a pas de réseau »`, `« الراديو ما كيمشيش، ما كاين حتى ريزو »`),
        repondre: b(`« On le dit maintenant au chef de poste : il doit nous dire quel est le moyen d'alerte de remplacement dans ce secteur, et on le note. »`, `« كنقولوها دابا للشاف دو بوست: خاصو يقول لينا شنو هي الوسيلة البديلة د الإنذار فـ هاد السيكتور، وكنكتبوها. »`) },
      { disent: b(`« Je ne sais pas qui appeler »`, `« ما كنعرفش شكون نعيط »`),
        repondre: b(`« C'est normal, et c'est pour ça qu'on pose la question. Le canal ou le numéro est sur la consigne du site : on le lit ensemble maintenant. »`, `« عادي، وعلاش كنسولو هاد السؤال. الكانال ولا النمرو كاين فـ الكونسين د السيت: كنقراوه مع بعضنا دابا. »`) },
      { disent: b(`« J'essaie d'abord de m'en sortir seul »`, `« كنجرب نتهنى بوحدي الأول »`),
        repondre: b(`« On alerte d'abord, et ensuite on aide sans se mettre en danger. »`, `« كنعطيو الإنذار الأول، ومن بعد كنعاونو بلا ما نحطو راسنا فـ الخطر. »`) },
      { disent: b(`« J'ai peur de déranger pour rien »`, `« كنخاف نشوش بلا سبب »`),
        repondre: b(`« Une alerte pour rien n'est jamais une faute. Une alerte qui arrive trop tard, ça peut coûter une vie. »`, `« إنذار بلا سبب عمرو ما كيكون غلط. وإنذار كيوصل متأخر يقدر يكلف روح. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà dû donner l'alerte pour de vrai, ou l'a vue donner ? Qu'est-ce qui s'est passé ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون عطى الإنذار بصح، ولا شافو كيتعطى؟ شنو وقع؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui pour être prêt à donner l'alerte. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم باش يكون واجد يعطي الإنذار. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne pas émettre un faux message sur la radio ni appeler un vrai numéro pendant l'exercice sans l'accord du chef de poste ; sinon dire « exercice » au début et à la fin.`, `ما تبعتش رسالة مزورة فـ الراديو ولا تعيط لنمرو حقيقي وقت التمرين بلا موافقة الشاف دو بوست؛ وإلا قول « تمرين » فـ البداية وفـ الآخر.`),
    b(`Ne pas lire de mémoire un canal, un numéro ou un itinéraire : ils sont dans la consigne du site.`, `ما تقراش كانال ولا نمرو ولا طريق من راسك: كاينين فـ الكونسين د السيت.`),
    b(`Ne pas confondre avec la causerie incendie : ici on s'entraîne à l'alerte et à l'organisation.`, `ما تخلطش مع كوزري العافية: هنا كنتدربو على الإنذار والتنظيم.`),
    b(`Ne jamais promettre des secours que le site n'a pas ; dire ce que dit la consigne.`, `عمرك ما توعد بإنقاذ ما عندوش السيت؛ قول شنو كيقول الكونسين.`),
    b(`Si un mineur se trompe dans l'exercice, ne pas le moquer : recommencer calmement.`, `إلى غلط ماينور فـ التمرين، ما تضحكش عليه: عاود بهدوء.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET5 · POUSSIÈRES ET SILICE
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET5 = {
  themeId: "ET5",
  titreCourt: "Poussières et silice",
  duree: 10,
  ou: b(
    `Au chantier, à l'air frais ou près d'un point d'arrosage, hors du nuage de poussière. Jamais dans la poussière d'une foreuse ou d'un tir.`,
    `فـ الشانطي، فـ الهوا النقي ولا حدا بلاصة د السقي، برا من سحابة الغبار. عمرنا فـ غبار فوريز ولا تير.`),
  materiel: b(
    `Un masque FFP3 neuf du chantier, et un point d'arrosage visible.`,
    `ماسك FFP3 جديد د الشانطي، وبلاصة د السقي باينة.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une question. Combien de temps faut-il pour que la silice abîme les poumons ? [laisser répondre] Des années, sans douleur, sans toux au début. Et quand on le découvre, c'est trop tard : la silicose ne guérit pas. [lever le masque] »`,
        `« سؤال. شحال خاص من الوقت باش السيليس تخرب الرية؟ [خليهم يجاوبو] سنين، بلا وجع، بلا كحة فـ البداية. وملي كنكتاشفوه، كون فات الفوت: السيليكوز ما كيتداواش. [ارفع الماسك] »`),
    },
    {
      numero: "②", titre: "La démonstration : le masque et l'eau", minutes: 2,
      aFaire: b(
        `Mettre le masque devant tout le monde et faire l'essai d'étanchéité : mains en coupe devant le masque, souffler doucement, sentir si de l'air fuit sur les bords ou par le nez. Montrer le point d'arrosage du chantier et vérifier devant tous qu'il fonctionne. Ne pas lever de poussière pour la démonstration.`,
        `لبس الماسك قدام الجميع وجرب الإحكام: يديك بحال الكاس قدام الماسك، نفخ بشوية، حس واش الهوا كيخرج من الجوانب ولا من النيف. وري بلاصة السقي د الشانطي وتأكد قدام الجميع بلي خدامة. ما ترفعش الغبار فـ العرض.`),
      aLire: b(
        `« Ce masque protège seulement s'il touche le visage tout autour. [le mettre] Les deux élastiques serrés, la pince du nez bien pincée. Mains en coupe devant le masque, je souffle doucement : si de l'air sort sur les bords ou par le nez, il ne protège pas. [faire l'essai] Avec la barbe ou la moustache sous le joint, il ne ferme pas : visage rasé. Et ça, [montrer le point d'arrosage] c'est notre vraie protection : pas d'eau, pas de travail. »`,
        `« هاد الماسك كيحمي غير إلى كيلمس الوجه من كل جهة. [لبسو] جوج د المطاط مشدودين، وحديدة النيف مضغوطة مزيان. يديا بحال الكاس قدام الماسك، كننفخ بشوية: إلى الهوا خرج من الجوانب ولا من النيف، ما كيحميش. [دير التجربة] مع اللحية ولا الشارب تحت الجوانت، ما كيتسدش: الوجه محلوق. وهادي، [وري بلاصة السقي] هي الحماية الحقيقية ديالنا: ما كاين ما، ما كاين خدمة. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« La poussière la plus dangereuse est la plus fine : on ne la voit pas. Elle ne fait pas mal, elle ne fait pas tousser tout de suite. Elle s'accumule année après année dans le poumon, et la silicose est irréversible. Et la poussière, c'est aussi la visibilité : un conducteur qui ne voit pas, c'est un piéton en danger. »`,
        `« الغبار لي كيضر بزاف هو الرقيق بزاف: ما كيبانش. ما كيوجعش، وما كيكححش مباشرة. كيتجمع عام من بعد عام فـ الرية، والسيليكوز ما كيتداواش. والغبار هو حتى الرؤية: سواق ما كيشوفش، هو ماشي واقف فـ الخطر. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je fore à l'eau, toujours ; si l'eau est coupée, j'arrête de forer. Deux : j'arrose le tas avant de charger. Trois : je porte mon masque FFP3 dans les zones signalées, bien ajusté, visage rasé. Quatre : si c'est trop poussiéreux, je demande un arrosage supplémentaire, et je ne respire jamais le nuage direct de la foreuse. »`,
        `« ربعة حركات. واحد: كنفوري بالما، ديما؛ إلى تقطع الما، كنوقف الفوريز. جوج: كنسقي الكومة قبل ما نشارجي. تلاتة: كنلبس الماسك FFP3 فـ البلايص لي معلمة، مضبوط، والوجه محلوق. ربعة: إلى كان الغبار بزاف، كنطلب سقي زيادة، وعمري ما نتنفس السحابة مباشرة من الفوريز. »`),
      aFaire: b(
        `Demander à chacun de dire à voix haute ce qu'il fait si l'eau de la foreuse est coupée. Réponse attendue : j'arrête, je préviens. Lire sur la consigne du site les zones où le masque est obligatoire : ne pas les deviner.`,
        `سول كل واحد يقول بصوت عالي شنو كيدير إلى الما د الفوريز تقطع. الجواب لي كنتسناو: كنوقف، كنعلم. قرا من الكونسين د السيت البلايص لي الماسك فيها واجب: ما تخمنهمش.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire forer ou charger sans eau, ou sans masque ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نفوريو ولا نشارجيو بلا ما، ولا بلا ماسك؟ »`,
    reponses: [
      { disent: b(`« L'eau est coupée, on finit juste ce trou »`, `« الما تقطع، غير نسالي هاد الحفرة »`),
        repondre: b(`« Pas d'eau, pas de forage. On arrête et on prévient le chef de poste. »`, `« ما كاين ما، ما كاين فوريز. كنوقفو وكنعلمو الشاف دو بوست. »`) },
      { disent: b(`« Le masque gêne, on étouffe avec »`, `« الماسك كيعطل، كنخنقو بيه »`),
        repondre: b(`« Je comprends que ça gêne. Mais la silicose ne se voit que quand c'est trop tard. Si le masque ne va pas, on le change, on ne l'enlève pas. »`, `« فاهم بلي كيعطل. ولكن السيليكوز ما كيبانش حتى يفوت الفوت. إلى الماسك ما مناسبش، كنبدلوه، ما كنحيدوهش. »`) },
      { disent: b(`« Mon masque est abîmé ou je n'en ai pas »`, `« الماسك ديالي مجروح ولا ما عنديش »`),
        repondre: b(`« Un masque abîmé ne protège plus. Tu me le dis avant de descendre, et je le demande. »`, `« ماسك مجروح ما بقاش كيحمي. قولها ليا قبل ما نهبطو، وأنا كنطلبو. »`) },
      { disent: b(`« Avec la barbe, ça passe quand même »`, `« بـ اللحية، كيدوز على كل حال »`),
        repondre: b(`« Avec la barbe sous le joint, l'air passe sur les côtés : le masque ne ferme pas. »`, `« بـ اللحية تحت الجوانت، الهوا كيدوز من الجوانب: الماسك ما كيتسدش. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà travaillé dans un nuage de poussière si épais qu'on ne voyait plus ? Qu'est-ce que vous avez fait ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون خدم فـ سحابة د الغبار تقيلة حتى ما بقاش كيشوف؟ شنو درتو؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui sur la poussière. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على الغبار. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne pas lever de poussière pour la démonstration.`, `ما ترفعش الغبار فـ العرض.`),
    b(`Ne pas lire de mémoire les zones où le masque est obligatoire : elles sont sur la consigne du site.`, `ما تقراش من راسك البلايص لي الماسك فيها واجب: هي فـ الكونسين د السيت.`),
    b(`Ne pas promettre des masques que le magasin n'a pas. Pour un mineur qui a la barbe, chercher une solution avec le chef de poste.`, `ما توعدش بماسكات ما عندوش المخزن. إلى كان ماينور عندو اللحية، قلب على حل مع الشاف دو بوست.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET11 · VGP ET MAINTENANCE DES ÉQUIPEMENTS CRITIQUES
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET11 = {
  themeId: "ET11",
  titreCourt: "Engins : contrôle et maintenance",
  duree: 10,
  ou: b(
    `Autour d'un engin à l'arrêt, moteur coupé, frein serré, godet ou outil posé au sol. Jamais sous un bras ou un godet levé.`,
    `حدا ماشين واقفة، الموطور طافي، الفرما مشدود، الجودي ولا الأداة محطوطة فـ الأرض. عمرنا تحت دراع ولا جودي مرفوع.`),
  materiel: b(
    `La check-list « Prise de poste » du chantier et une lampe.`,
    `الشيك ليست « Prise de poste » د الشانطي ولامب.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une machine de plusieurs tonnes. Qui la contrôle chaque matin avant de la conduire ? [laisser répondre] Le conducteur. Pas le mécanicien, pas le chef. Parce que le flexible qui va casser aujourd'hui, c'est lui qui peut le voir en premier. »`,
        `« ماشين د بزاف د الطوناجات. شكون كيشيكيها كل صباح قبل ما يسوقها؟ [خليهم يجاوبو] السواق. ماشي الميكانيسيان، ماشي الشاف. لأن الفلكسيب لي غادي يتقطع اليوم، هو لي يقدر يشوفو الأول. »`),
    },
    {
      numero: "②", titre: "La démonstration : le tour de l'engin", minutes: 2,
      aFaire: b(
        `Faire le tour d'un engin à l'arrêt avec la check-list et la lampe, sans le démarrer ni le bouger : fuites sous la machine et sur le moteur ; flexibles (usure, craquelures, suintement) ; moteur propre, sans huile ni poussière accumulée ; date de la dernière vérification périodique valide dans le carnet de l'engin. Ne toucher à rien de chaud, ne rien démonter.`,
        `دور حول ماشين واقفة بالشيك ليست واللامب، بلا ما تشعلها ولا تحركها: التسريبات تحت الماشين وفوق الموطور؛ الفلكسيبات (البلى، الشقوق، التعرق)؛ الموطور نقي، بلا زيت ولا غبار مجموع؛ تاريخ آخر تشيك دوري صالح فـ الكارني د الماشين. ما تلمس والو سخون، وما تحل والو.`),
      aLire: b(
        `« Je fais le tour, la lampe à la main. Sous la machine : pas de goutte d'huile ni de gasoil. Les flexibles : pas d'usure, pas de craquelure, pas de suintement. [les montrer] Le moteur : propre, sans huile ni poussière accumulée, parce que c'est là que le feu démarre. La date de la dernière vérification : valide. Et la check-list se remplit en regardant la machine, pas à la place. »`,
        `« كندور حدا الماشين، اللامب فـ يدي. تحت الماشين: ما كاين حتى نقطة د الزيت ولا المازوط. الفلكسيبات: ما كاين بلى، ما كاين شقوق، ما كاين تعرق. [وريهم] الموطور: نقي، بلا زيت ولا غبار مجموع، لأن من هنا كتبدا العافية. تاريخ آخر تشيك: صالح. والشيك ليست كتعمر وحنا كنشوفو الماشين، ماشي بلاصتها. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Un flexible hydraulique sous haute pression qui casse envoie un jet d'huile qui peut percer la peau : ne cherchez jamais une fuite avec la main. Un frein qui lâche en rampe, personne ne le rattrape. Un moteur avec de l'huile et de la poussière accumulées peut prendre feu. Et une machine levée mal calée peut retomber sur celui qui est dessous. »`,
        `« فلكسيب د الزيت تحت بريسيون كبيرة إلى تقطع كيطلق جيت د الزيت يقدر يخرق الجلد: عمرك ما تقلب على تسريب بيدك. فرما كيخون فـ الرامب، حتى واحد ما كيلحقو. موطور فيه الزيت والغبار مجمعين يقدر يشعل. وماشين مرفوعة ما مسنودة مزيان تقدر تطيح على لي تحتها. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je fais la check-list à chaque prise de poste et je la signe en l'ayant vraiment faite. Deux : fuite ou flexible abîmé, je ne démarre pas et je signale. Trois : je ne cherche jamais une fuite avec la main, et je n'interviens jamais sur une machine en marche ou sous pression. Quatre : machine levée, je ne me mets dessous qu'avec des chandelles certifiées, jamais avec un cric seul ni un bloc de roche. »`,
        `« ربعة حركات. واحد: كندير الشيك ليست فـ كل بداية بوسط وكنوقعها ملي نكون ديرتها بصح. جوج: تسريب ولا فلكسيب مجروح، ما كنشعلش وكنعلم. تلاتة: عمري ما نقلب على تسريب بيدي، وعمري ما نتدخل فـ ماشين خدامة ولا فيها البريسيون. ربعة: ماشين مرفوعة، ما كنقفش تحتها إلا بالشاندييات المعتمدة، عمري بكريك وحدو ولا بحجر. »`),
      aFaire: b(
        `Demander : « Dites-moi à voix haute ce que vous faites si vous voyez une goutte d'huile sous la machine avant de partir. » Réponse attendue : je ne démarre pas, je signale. Lire sur le plan de maintenance du site la périodicité de remplacement des flexibles : ne pas la donner de mémoire.`,
        `قول: « قولو ليا بصوت عالي شنو كتديرو إلى شفتو نقطة د الزيت تحت الماشين قبل ما تمشيو. » الجواب لي كنتسناو: ما كنشعلش، كنعلم. قرا من بلان الصيانة د السيت مدة تبديل الفلكسيبات: ما تعطيهاش من راسك.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire démarrer une machine dont on n'est pas sûr ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نشعلو ماشين ما متأكدينش منها؟ »`,
    reponses: [
      { disent: b(`« La check-list, c'est du papier, on la remplit après »`, `« الشيك ليست غير ورقة، كنعمروها من بعد »`),
        repondre: b(`« La check-list se fait en regardant la machine. Remplie sans regarder, elle ne protège personne. »`, `« الشيك ليست كتدار وحنا كنشوفو الماشين. إلى تعمرات بلا ما نشوفو، ما كتحمي حتى واحد. »`) },
      { disent: b(`« Il y a une petite fuite, ça tient encore »`, `« كاين تسريب صغير، باقي كيتحمل »`),
        repondre: b(`« Une petite fuite de flexible peut devenir un jet en quelques secondes. On signale, et c'est le chef de poste qui décide. »`, `« تسريب صغير د فلكسيب يقدر يولي جيت فـ ثواني. كنعلمو، والشاف دو بوست هو لي كيقرر. »`) },
      { disent: b(`« La production attend »`, `« الإنتاج كيتسنى »`),
        repondre: b(`« Un frein qui lâche en rampe arrête la production pour de bon. »`, `« فرما كيخون فـ الرامب كيوقف الإنتاج بصح. »`) },
      { disent: b(`« La machine a toujours fait ce bruit »`, `« الماشين ديما كتدير هاد الصوت »`),
        repondre: b(`« Un bruit qu'on ne comprend pas, on le signale : c'est le mécanicien qui dit si c'est normal. »`, `« صوت ما فهمناهش، كنعلمو عليه: الميكانيسيان هو لي كيقول واش عادي. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà vu un flexible casser ou une machine prendre feu ? Qu'est-ce qui s'est passé ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شاف فلكسيب تقطع ولا ماشين شعلات؟ شنو وقع؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui sur sa machine. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على الماشين ديالو. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne pas démarrer ni bouger l'engin pour la démonstration, et ne rien toucher de chaud.`, `ما تشعلش ولا تحرك الماشين فـ العرض، وما تلمس والو سخون.`),
    b(`Ne pas lire de mémoire la périodicité de remplacement des flexibles : elle est dans le plan de maintenance.`, `ما تقراش من راسك مدة تبديل الفلكسيبات: هي فـ بلان الصيانة.`),
    b(`Ne jamais signer la check-list à la place du conducteur.`, `عمرك ما توقع الشيك ليست بلاصة السواق.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET12 · SURVEILLANCE DU POMPAGE ET DE L'EXHAURE (surveillance seulement : SMI et Ouansimi)
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET12 = {
  themeId: "ET12",
  titreCourt: "Surveillance du pompage",
  duree: 10,
  ou: b(
    `Au poste de surveillance ou au départ de la ronde, à l'écart du bord des puisards, sol sec et éclairage en place.`,
    `فـ بوست المراقبة ولا فـ بداية الدورة، بعيد من حافة البوصارات، الأرض ناشفة والضو كاين.`),
  materiel: b(
    `La radio, la fiche de ronde du chantier et une lampe.`,
    `الراديو، ورقة الدورة د الشانطي ولامب.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une pompe s'arrête. Combien de temps avant que l'eau monte, et avant que quelqu'un le remarque ? [laisser répondre] Ça dépend de qui regarde, et de quand. C'est pour ça que votre ronde protège tout le chantier. »`,
        `« واحد البومبة وقفات. شحال من وقت قبل ما الما تطلع، وقبل ما شي واحد يلاحظ؟ [خليهم يجاوبو] كيتعلق بمن كيشوف، وفـ أي وقت. علاش الدورة ديالكم كتحمي الشانطي كامل. »`),
    },
    {
      numero: "②", titre: "La démonstration : la ronde et la radio", minutes: 2,
      aFaire: b(
        `Montrer la fiche de ronde : les colonnes (niveau, marche des pompes, anomalies), sans écrire de valeur. Faire le contrôle radio avec le chef de poste devant tout le monde : « Contrôle radio, vous me recevez ? » Ne pas s'approcher du bord d'un puisard pour la démonstration.`,
        `وري ورقة الدورة: الكولونات (المستوى، خدمة البومبات، الأنوماليات)، بلا ما تكتب حتى قيمة. دير كونترول الراديو مع الشاف دو بوست قدام الجميع: « كونترول راديو، كتسمعني؟ » ما تقربش من حافة البوصار فـ العرض.`),
      aLire: b(
        `« Ma ronde, c'est trois choses : je regarde, je note, j'alerte. Je regarde le niveau et si les pompes tournent. [montrer la fiche] Je note ce que je vois à chaque ronde, même quand tout va bien. Et j'alerte dès que quelque chose change. Je n'installe rien, je ne répare rien, je ne touche à aucune armoire, aucun câble, aucune pompe. Et la radio reste ouverte pendant toute la ronde. [faire le contrôle radio] »`,
        `« الدورة ديالي هي تلات حوايج: كنشوف، كنكتب، كنعلم. كنشوف المستوى وواش البومبات خدامين. [وري الورقة] كنكتب لي شفت فـ كل دورة، حتى ملي كلشي يكون مزيان. وكنعلم ملي شي حاجة كتتبدل. ما كنركب والو، ما كنصلح والو، ما كنلمس لا كوفري، لا كابل، لا بومبة. والراديو كيبقى مفتوح طول الدورة. [دير كونترول الراديو] »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Une pompe arrêtée fait monter l'eau vite. Près des pompes et des armoires, l'eau et l'électricité tuent. Le bord d'un puisard est glissant. Et seul pendant la ronde, un malaise peut passer inaperçu. »`,
        `« بومبة واقفة كتخلي الما يطلع بسرعة. حدا البومبات والكوفريات، الما والضو كيقتلو. حافة البوصار كتزلق. ومعزول فـ الدورة، شي وعكة تقدر تدوز بلا ما يحس بيها حد. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je fais toutes les rondes prévues et je note. Deux : je ne touche jamais une armoire, un câble ou une pompe : je signale au service du donneur d'ordre. Trois : je reste loin du bord des puisards, garde-corps et éclairage en place. Quatre : radio ouverte pendant toute la ronde. Si l'eau monte anormalement, si une pompe s'arrête ou si une venue d'eau apparaît, je m'éloigne et j'alerte le chef de poste tout de suite. Je n'essaie jamais de redémarrer ou de réparer. »`,
        `« ربعة حركات. واحد: كندير كاع الدورات لي مبرمجة وكنكتب. جوج: عمري ما نلمس كوفري، كابل ولا بومبة: كنعلم مصلحة صاحب الطلب. تلاتة: كنبقى بعيد من حافة البوصارات، الكاردوفو والضو فـ بلاصتهم. ربعة: الراديو مفتوح طول الدورة. إلى طلعات الما بشكل غير عادي، ولا وقفات شي بومبة، ولا بانت فينيو د الما، كنبعد وكنعلم الشاف دو بوست دغيا. وعمري ما نحاول نعاود نشعل ولا نصلح. »`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire sauter une ronde, ou toucher une pompe ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نفوتو دورة، ولا نلمسو شي بومبة؟ »`,
    reponses: [
      { disent: b(`« Je connais la pompe, c'est juste un redémarrage »`, `« كنعرف البومبة، غير نعاود نشعلها »`),
        repondre: b(`« Tu surveilles et tu signales, tu n'interviens pas. Redémarrer, ce n'est pas notre travail. »`, `« كتراقب وكتعلم، ما كتتدخلش. إعادة التشغيل ماشي خدمتنا. »`) },
      { disent: b(`« La ronde est longue, hier c'était pareil »`, `« الدورة طويلة، البارح كان نفس الشي »`),
        repondre: b(`« Une ronde non faite, c'est une montée d'eau qu'on ne verra pas. On regarde à chaque fois. »`, `« دورة ما تداراتش هي طلعة د الما ما غادي نشوفوهاش. كنشوفو فـ كل مرة. »`) },
      { disent: b(`« Je n'ai pas de radio, ou elle ne passe pas »`, `« ما عنديش راديو، ولا ما كتمشيش »`),
        repondre: b(`« Pas de radio, pas de ronde en solitaire. Tu me le dis, on règle ça avant de partir. »`, `« ما كاين راديو، ما كاين دورة بوحدك. قولها ليا، وكنحلوها قبل ما تمشي. »`) },
      { disent: b(`« Le bord est glissant, mais je dois voir le niveau »`, `« الحافة كتزلق، ولكن خاصني نشوف المستوى »`),
        repondre: b(`« On regarde de loin, avec la lampe. Si le garde-corps manque, on le signale et on ne s'approche pas. »`, `« كنشوفو من بعيد، باللامب. إلى الكاردوفو ما كايناش، كنعلمو وما كنقربوش. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà vu l'eau monter plus vite que d'habitude ? Qu'est-ce que vous avez fait ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شاف الما كيطلع بسرعة أكثر من العادة؟ شنو درتو؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui pour sa ronde. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم فـ الدورة ديالو. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne jamais proposer ni laisser faire une réparation ou un redémarrage : le rôle est de surveiller, noter, alerter.`, `عمرك ما تقترح ولا تخلي شي إصلاح ولا إعادة تشغيل: الدور هو المراقبة، الكتابة والتبليغ.`),
    b(`Ne pas donner de niveau d'alerte de mémoire : il est sur la consigne du site.`, `ما تعطيش مستوى الإنذار من راسك: هو فـ الكونسين د السيت.`),
    b(`Ne pas s'approcher du bord d'un puisard, ni d'une armoire ou d'un câble mouillé, pour la démonstration.`, `ما تقربش من حافة بوصار، ولا كوفري ولا كابل مبلول، فـ العرض.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET13 · MANUTENTION ET LEVAGE
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET13 = {
  themeId: "ET13",
  titreCourt: "Manutention et levage",
  duree: 10,
  ou: b(
    `Au chantier ou à l'atelier, sur un sol dégagé et stable, à portée d'une élingue ou d'une manille. Jamais sous une charge suspendue.`,
    `فـ الشانطي ولا الأتوليي، أرض خاوية وثابتة، قريب من إلنغ ولا ماني. عمرنا تحت حمولة معلقة.`),
  materiel: b(
    `Une charge légère et sûre (un seau de sable, pas une pièce lourde), et une élingue et une manille du chantier.`,
    `حمولة خفيفة وآمنة (سطل د الرمل، ماشي قطعة تقيلة)، وإلنغ وماني د الشانطي.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Qui, ici, a déjà mal au dos ? [laisser lever les mains] Voilà. Le dos ne se change pas comme une pièce de machine. On n'en a qu'un. »`,
        `« شكون هنا كيوجعو الضهر؟ [خليهم يرفعو يديهم] هاكا. الضهر ما كيتبدلش بحال قطعة د الماشين. ما عندنا غير واحد. »`),
    },
    {
      numero: "②", titre: "La démonstration : le dos et l'élingue", minutes: 2,
      aFaire: b(
        `Soulever la charge légère devant tout le monde : jambes fléchies, dos droit, charge près du corps. Puis montrer l'élingue et la manille : marquage lisible, pas de fil cassé ni de coupure, axe de la manille complet. Ne jamais lever une charge lourde ni passer sous une charge pour la démonstration.`,
        `ارفع الحمولة الخفيفة قدام الجميع: الرجلين مثنيين، الضهر مستقيم، الحمولة قريبة من الجسم. من بعد وري الإلنغ والماني: العلامة كتقرا، ما كاين حتى فيل مقطوع ولا قطع، المحور د الماني كامل. عمرك ترفع حمولة تقيلة ولا تدوز تحت حمولة فـ العرض.`),
      aLire: b(
        `« Je plie les jambes, je garde le dos droit, la charge contre mon corps, et c'est mes jambes qui lèvent, pas mon dos. [faire le geste] Maintenant l'élingue : le marquage se lit, pas de fil cassé, pas de coupure. [montrer] La manille : l'axe est complet. [montrer] Un seul point qui manque : elle ne sert pas. Et personne ne passe sous une charge suspendue, jamais. »`,
        `« كنثني الرجلين، كنخلي الضهر مستقيم، الحمولة على جسمي، والرجلين هوما لي كيرفعو، ماشي الضهر. [دير الحركة] دابا الإلنغ: العلامة كتقرا، ما كاين حتى فيل مقطوع، ما كاين قطع. [وري] الماني: المحور كامل. [وري] إلى نقصات نقطة وحدة: ما كتصلحش. وحتى واحد ما كيدوز تحت حمولة معلقة، أبدا. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Le dos : une hernie discale ne se répare pas facilement, et un mauvais geste suffit. Les pieds : un bloc ou une pièce qui tombe les écrase. Et le levage : une élingue peut casser sans prévenir, et une charge qui oscille peut frapper celui qui est à côté. »`,
        `« الضهر: الهرنيا ما كتتصلحش بسهولة، وحركة وحدة خايبة كتكفي. الرجلين: بلوك ولا قطعة كتطيح كتسحقهم. والرفع: الإلنغ تقدر تتقطع بلا ما تعلم، وحمولة كتتحرك تقدر تضرب لي حداها. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : dos droit, jambes fléchies, charge contre le corps. Deux : au-delà de 25 kg, aide mécanique ou à plusieurs. Trois : j'inspecte l'élingue et la manille avant chaque levage, et je ne passe jamais sous une charge suspendue. Quatre : si une charge oscille ou si une élingue semble abîmée, j'arrête tout et je m'écarte ; je n'essaie jamais de retenir une charge qui tombe avec mes mains. Et je porte mes chaussures de sécurité. »`,
        `« ربعة حركات. واحد: الضهر مستقيم، الرجلين مثنيين، الحمولة على الجسم. جوج: من فوق 25 كيلو، مساعدة ميكانيكية ولا بزاف د الناس. تلاتة: كنفتش الإلنغ والماني قبل كل رفع، وعمري ما ندوز تحت حمولة معلقة. ربعة: إلى تحركات الحمولة ولا الإلنغ باينة مجروحة، كنوقف كلشي وكنبعد؛ وعمري ما نحاول نوقف حمولة طايحة بيدي. وكنلبس الصباط د السلامة. »`),
      aFaire: b(
        `Demander : « Qu'est-ce que vous faites si vous ne connaissez pas le poids d'une charge ? » Réponse attendue : je demande et je m'aide. Lire sur le marquage de l'élingue sa charge maximale : ne pas la deviner.`,
        `سول: « شنو كتديرو إلى ما عرفتوش الوزن د الحمولة؟ » الجواب لي كنتسناو: كنسول وكنعاون براسي. قرا من العلامة د الإلنغ الحمولة القصوى: ما تخمنهاش.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire lever seul une charge trop lourde, ou passer sous une charge ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نرفعو بوحدنا حمولة تقيلة بزاف، ولا ندوزو تحت حمولة؟ »`,
    reponses: [
      { disent: b(`« Il n'y a personne pour m'aider »`, `« ما كاين حتى واحد يعاوني »`),
        repondre: b(`« Tu attends ou tu demandes. Un dos abîmé, c'est pour des années. »`, `« كتسنى ولا كتطلب. ضهر خرب هو لسنين. »`) },
      { disent: b(`« C'est juste un passage sous la charge, deux secondes »`, `« غير دوزة تحت الحمولة، جوج ثواني »`),
        repondre: b(`« Une élingue ne prévient pas quand elle casse. Personne sous une charge, jamais. »`, `« الإلنغ ما كتعلمش ملي كتتقطع. حتى واحد تحت حمولة، أبدا. »`) },
      { disent: b(`« Je connais la charge, ce n'est pas lourd »`, `« كنعرف الحمولة، ما تقيلاش »`),
        repondre: b(`« On ne devine pas. Au-delà de 25 kg, on s'aide. Si on ne connaît pas le poids, on demande. »`, `« ما كنخمنوش. من فوق 25 كيلو، كنعاونو بعضنا. إلى ما عرفناش الوزن، كنسولو. »`) },
      { disent: b(`« L'élingue est un peu usée mais elle a toujours servi »`, `« الإلنغ شوية مهلوكة ولكن ديما خدمات »`),
        repondre: b(`« Une élingue abîmée ne sert plus. On la sort et on la signale. »`, `« إلنغ مجروحة ما بقاتش كتخدم. كنخرجوها وكنعلمو. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà vu une charge tomber ou une élingue casser ? Qu'est-ce qui s'est passé ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شاف حمولة طاحت ولا إلنغ تقطعات؟ شنو وقع؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui pour son dos ou ses levages. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على الضهر ديالو ولا الرفع. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne jamais lever une charge lourde ni passer sous une charge pour la démonstration.`, `عمرك ترفع حمولة تقيلة ولا تدوز تحت حمولة فـ العرض.`),
    b(`Ne pas deviner la charge maximale d'une élingue : elle est sur son marquage.`, `ما تخمنش الحمولة القصوى د الإلنغ: هي فـ العلامة ديالها.`),
    b(`Ne pas se moquer d'un mineur qui dit avoir mal au dos.`, `ما تضحكش على ماينور كيقول كيوجعو الضهر.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET14 · PRODUITS CHIMIQUES
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET14 = {
  themeId: "ET14",
  titreCourt: "Produits chimiques",
  duree: 10,
  ou: b(
    `À l'atelier, au magasin ou près du lieu de stockage, bac de rétention visible, sol sec. Jamais près d'une flamme ni d'une zone de tir.`,
    `فـ الأتوليي، فـ المخزن ولا حدا بلاصة التخزين، بياك د الرتونسيون باين، الأرض ناشفة. عمرنا حدا النار ولا بلاصة د التير.`),
  materiel: b(
    `Un contenant réel avec son étiquette, la Fiche de Données de Sécurité (FDS) du produit, des gants nitrile et des lunettes.`,
    `عبوة حقيقية بالإتيكيت ديالها، الفيش د المعطيات د السلامة (FDS) د المنتوج، كوات نيتريل ونظارات.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Un fût sans étiquette. Qui sait ce qu'il y a dedans ? [laisser répondre] Personne. Et on le manipule quand même ? [attendre] C'est pour ça qu'on commence toujours par l'étiquette. »`,
        `« فوت بلا إتيكيت. شكون كيعرف شنو فيه؟ [خليهم يجاوبو] حتى واحد. وكنتعاملو معاه على كل حال؟ [تسنى] علاش كنبداو ديما بالإتيكيت. »`),
    },
    {
      numero: "②", titre: "La démonstration : étiquette, FDS, gants", minutes: 2,
      aFaire: b(
        `Prendre le contenant fermé. Montrer : l'étiquette (nom du produit, pictogrammes) ; la FDS, et trouver devant tout le monde la partie « premiers secours » et la partie « protection individuelle » ; mettre les gants nitrile et les lunettes ; le bac de rétention sous le liquide. Ne rien ouvrir, ne rien mélanger.`,
        `خد العبوة مسدودة. وري: الإتيكيت (سمية المنتوج، البيكتوغرامات)؛ الفيش FDS، ولقا قدام الجميع جزء « الإسعافات الأولية » وجزء « الحماية الفردية »؛ لبس الكوات د النيتريل والنظارات؛ بياك د الرتونسيون تحت السائل. ما تحل والو، وما تخلط والو.`),
      aLire: b(
        `« Premier regard : l'étiquette. Le nom du produit, les pictogrammes. [montrer] Deuxième : la FDS. Je n'ai pas besoin de tout lire : je cherche deux parties. « Premiers secours » : ce que je fais si j'en reçois sur la peau ou dans l'œil. [trouver] « Protection individuelle » : ce que je porte. [trouver] Troisième : je mets mes gants nitrile et mes lunettes avant d'ouvrir, pas après. Quatrième : le liquide est sur un bac de rétention. [montrer] »`,
        `« النظرة الأولى: الإتيكيت. سمية المنتوج، البيكتوغرامات. [وري] التانية: الفيش FDS. ما خاصنيش نقرا كلشي: كنقلب على جوج د الأجزاء. « الإسعافات الأولية »: شنو كنديرو إلى جاني على الجلد ولا فـ العين. [لقاها] « الحماية الفردية »: شنو كنلبس. [لقاها] التالتة: كنلبس الكوات د النيتريل والنظارات قبل ما نحل، ماشي من بعد. الرابعة: السائل فوق بياك د الرتونسيون. [وري] »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Les résines de boulonnage brûlent la peau. Les solvants au garage donnent des vapeurs toxiques. Une huile stockée près d'une zone de tir peut prendre feu. Et un fût qui fuit pollue le sol et l'eau de la galerie. »`,
        `« ريزينات البولونج كيحرقو الجلد. السولفان فـ الكراج كيعطيو أبخرة سامة. زيت مخزن حدا بلاصة د التير يقدر يشعل. وفوت كيسرب كيلوث الأرض والما د الغاليري. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je lis l'étiquette et la FDS avant d'utiliser un produit. Deux : je porte mes gants nitrile et mes lunettes. Trois : tout liquide sur un bac de rétention, tout contenant étiqueté, et pas d'huile près d'une zone de tir. Quatre : contact sur la peau ou projection dans l'œil, je rince tout de suite à l'eau claire, abondamment, au moins quinze minutes, et je préviens l'infirmerie. »`,
        `« ربعة حركات. واحد: كنقرا الإتيكيت والفيش FDS قبل ما نستعمل شي منتوج. جوج: كنلبس الكوات د النيتريل والنظارات. تلاتة: كل سائل فوق بياك د الرتونسيون، كل عبوة فيها الإتيكيت، وما كاين زيت حدا بلاصة التير. ربعة: إلى جاني على الجلد ولا طاح فـ العين، كنغسل دغيا بالما النقي، بزاف، على الأقل خمستاشر دقيقة، وكنعلم الفرملية. »`),
      aFaire: b(
        `Montrer le point de rinçage du chantier (douche ou lave-œil, s'il y en a) et dire où est l'infirmerie. S'il n'y a pas de point de rinçage : le dire honnêtement et le signaler au chef de poste.`,
        `وري بلاصة الغسيل د الشانطي (دوش ولا غسّالة د العين، إلى كانت) وقول فين هي الفرملية. إلى ما كاينش بلاصة الغسيل: قولها بصراحة وعلم الشاف دو بوست.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire manipuler un produit sans le connaître ou sans protection ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نتعاملو مع شي منتوج بلا ما نعرفوه ولا بلا حماية؟ »`,
    reponses: [
      { disent: b(`« Le contenant n'a plus d'étiquette, ou j'ai transvasé »`, `« العبوة ما بقاتش فيها الإتيكيت، ولا بدلت العبوة »`),
        repondre: b(`« Un contenant sans étiquette, on ne l'utilise pas : on le signale. »`, `« عبوة بلا إتيكيت، ما كنستعملوهاش: كنعلمو. »`) },
      { disent: b(`« Je n'ai pas le temps de lire la FDS »`, `« ما عنديش الوقت نقرا الفيش »`),
        repondre: b(`« Tu lis les deux parties qui comptent : premiers secours et protection. Deux minutes. »`, `« كتقرا جوج د الأجزاء لي مهمين: الإسعافات والحماية. جوج دقايق. »`) },
      { disent: b(`« Les gants me gênent »`, `« الكوات كيعطلوني »`),
        repondre: b(`« Une résine sur la peau, ça brûle. Les gants se mettent avant, pas après. »`, `« ريزين على الجلد كتحرق. الكوات كيتلبسو قبل، ماشي من بعد. »`) },
      { disent: b(`« Il n'y a pas de bac, ou il est plein »`, `« ما كاينش البياك، ولا عامر »`),
        repondre: b(`« Pas de bac, pas de stockage de liquide. On le dit au chef de poste. »`, `« ما كاين بياك، ما كاين تخزين د السائل. كنعلمو الشاف دو بوست. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà eu un produit sur la peau ou dans les yeux ? Qu'est-ce que vous avez fait ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون جاه منتوج على الجلد ولا فـ العينين؟ شنو درتو؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui avec les produits. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم مع المنتوجات. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne rien ouvrir ni mélanger pendant la démonstration.`, `ما تحل ولا تخلط والو فـ العرض.`),
    b(`Ne jamais dire qu'un produit est « sans danger » sans avoir lu sa FDS.`, `عمرك ما تقول بلي منتوج « ما فيه خطر » بلا ما تقرا الفيش ديالو.`),
    b(`Ne pas promettre des douches ou des lave-yeux que le chantier n'a pas.`, `ما توعدش بدوشات ولا غسالات د العين ما عندهاش الشانطي.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET16 · LEADERSHIP HSE ET VIGILANCE PARTAGÉE
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET16 = {
  themeId: "ET16",
  titreCourt: "Vigilance partagée",
  duree: 10,
  ou: b(
    `Au chantier, en demi-cercle en zone sûre, le chef avec son équipe. Ici le chef parle d'abord de lui-même, pas des autres.`,
    `فـ الشانطي، نص دايرة فـ بلاصة آمنة، الشاف مع الفريق ديالو. هنا الشاف كيهضر الأول على راسو، ماشي على الآخرين.`),
  materiel: b(
    `Rien à apporter. Préparer un exemple vrai, où le chef lui-même s'est trompé ou a été arrêté par quelqu'un.`,
    `ما كاين والو نجيبو. وجد مثال حقيقي، الشاف راسو غلط فيه ولا شي واحد وقفو.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une question. Qui a déjà vu un collègue faire un geste dangereux et n'a rien dit ? [lever la main le premier, puis laisser lever les mains] Moi aussi. Pourquoi on se tait ? [attendre] »`,
        `« سؤال. شكون شاف صاحبو كيدير حركة خطيرة وما قال والو؟ [ارفع يدك الأول، من بعد خليهم يرفعو] أنا حتى أنا. علاش كنسكتو؟ [تسنى] »`),
      aFaire: b(
        `Lever la main en premier pour de vrai : si le chef ne le fait pas, personne ne le fera. Avoir un exemple vrai en tête.`,
        `ارفع يدك الأول بصح: إلى الشاف ما دارهاش، حتى واحد ما غادي يديرها. كون عندك مثال حقيقي فـ بالك.`),
    },
    {
      numero: "②", titre: "La démonstration : arrêter un collègue en 3 phrases", minutes: 2,
      aFaire: b(
        `Choisir un geste mimé sans risque réel (par exemple « se placer sous un toit non purgé », en restant en zone sûre). Deux volontaires : l'un fait le geste pour de faux, l'autre l'arrête avec les trois phrases. Puis on inverse, et c'est le chef qui est arrêté par un mineur.`,
        `اختار حركة كتمثل بلا خطر حقيقي (مثلا « كيوقف تحت سقف ما تبيرجاش »، وحنا فـ بلاصة آمنة). جوج متطوعين: واحد كيدير الحركة بالتمثيل، والآخر كيوقفو بالتلات جمل. من بعد كنعكسو، والشاف هو لي كيوقفو ماينور.`),
      aLire: b(
        `« Voilà comment on arrête un collègue sans l'humilier, en trois phrases. Un : je dis son nom et « Stop ». Deux : je dis ce que je vois, pas ce que je pense de lui : « Je te vois sous un toit non purgé. » Trois : je propose l'autre geste : « On purge d'abord, je t'aide. » Et lui répond : « Merci. » C'est tout. À vous, deux volontaires. [laisser faire] Et maintenant, j'inverse : c'est moi, le chef, qu'on arrête. »`,
        `« هادي هي الطريقة باش نوقفو صاحبنا بلا ما نحشموه، فـ تلات جمل. واحد: كنقول السمية ديالو و « ستوب ». جوج: كنقول شنو كنشوف، ماشي شنو كنظن فيه: « كنشوفك تحت سقف ما تبيرجاش. » تلاتة: كنقترح الحركة الأخرى: « نبيرجيو الأول، وأنا كنعاونك. » وهو كيجاوب: « شكرا. » هادشي كامل. نتوما، جوج متطوعين. [خليهم يديرو] ودابا كنعكس: أنا الشاف لي غادي توقفوني. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« La routine endort : à force de voir le même danger, on ne le voit plus. Le silence laisse passer l'accident. La pression de production pousse à sauter la purge et le contrôle du toit. Et un chef qui demande ce qu'il ne fait pas lui-même perd tout le monde. »`,
        `« الروتين كينعس: ملي كنشوفو نفس الخطر بزاف، ما بقيناش كنشوفوه. السكات كيخلي الحادثة تدوز. ضغط الإنتاج كيدفع باش نفوتو البيرج وشيكان السقف. والشاف لي كيطلب لي ما كيديرش هو راسو كيضيع الجميع. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je prends soin de moi et de mon collègue : si je vois un geste dangereux, j'arrête la tâche avec bienveillance. Deux : face à un danger imminent, je m'arrête et je préviens le chef de poste. Trois : moi, le chef, je fais ce que je demande, devant tout le monde. Quatre : je dis merci à celui qui travaille en sécurité, et à celui qui m'arrête. »`,
        `« ربعة حركات. واحد: كنهتم بنفسي وبصاحبي: إلى شفت حركة خطيرة، كنوقف الخدمة بلطف. جوج: قدام خطر وشيك، كنوقف وكنعلم الشاف دو بوست. تلاتة: أنا الشاف، كنديرو لي كنطلب، قدام الجميع. ربعة: كنقول شكرا لي كيخدم بالسلامة، ولي كيوقفني. »`),
      aFaire: b(
        `Écouter les réponses, sans juger. Remercier chaque mineur qui prend la parole.`,
        `سمع الأجوبة بلا ما تحكم. شكر كل ماينور كيهضر.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous empêcher de dire « stop » à un collègue, ou à moi ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يمنعنا نقولو « ستوب » لشي صاحب، ولا ليا أنا؟ »`,
    reponses: [
      { disent: b(`« Il est plus ancien que moi, je ne veux pas le vexer »`, `« هو أقدم مني، ما بغيتش نحشمو »`),
        repondre: b(`« Un « stop » dit calmement vaut mieux qu'un silence. Et le plus ancien peut se tromper, comme moi. »`, `« « ستوب » مقولة بهدوء خير من السكات. والأقدم يقدر يغلط، بحالي. »`) },
      { disent: b(`« La production presse, on nous demande d'avancer »`, `« الإنتاج مستعجل، كيطلبو منا نتقدمو »`),
        repondre: b(`« Aucune cadence ne vaut un blessé. Si la production te pousse, tu me le dis, et c'est à moi de trancher. »`, `« ما كاينة حتى سرعة كتسوا مضرور. إلى الإنتاج كيدفعك، قولها ليا، وأنا لي نقرر. »`) },
      { disent: b(`« Il va me dire de m'occuper de mes affaires »`, `« غادي يقول ليا شوف خدمتك »`),
        repondre: b(`« Sa sécurité, c'est aussi la tienne. Dis-le calmement ; si ça ne passe pas, viens me voir. »`, `« السلامة ديالو هي ديالك حتى هي. قولها بهدوء؛ إلى ما دازتش، جي عندي. »`) },
      { disent: b(`« Le chef lui-même ne le fait pas »`, `« الشاف راسو ما كيديرهاش »`),
        repondre: b(`« Tu as raison de le dire. Je commence aujourd'hui, devant vous. »`, `« عندك الحق باش قلتيها. كنبدا اليوم، قدامكم. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà été arrêté par un collègue, et qu'est-ce que vous avez ressenti ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون وقفو صاحبو، وشنو حسيتي؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une fois où il va dire « stop » ou « merci » aujourd'hui. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا فين غادي يقول « ستوب » ولا « شكرا » اليوم. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne pas chercher un coupable ni citer le nom d'un absent.`, `ما تقلبش على مذنب ولا تذكر سمية واحد غايب.`),
    b(`Ne jamais punir ni moquer celui qui dit « stop » : sinon plus personne ne le dira.`, `عمرك ما تعاقب ولا تضحك على لي كيقول « ستوب »: وإلا حتى واحد ما غادي يقولها.`),
    b(`Le geste mimé ne doit comporter aucun risque réel : zone sûre, rien de levé, rien en marche.`, `الحركة لي كنمثلو ما خاصش فيها حتى خطر حقيقي: بلاصة آمنة، حتى حاجة مرفوعة، حتى حاجة خدامة.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET18 · FATIGUE, VIGILANCE ET SOMMEIL
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET18 = {
  themeId: "ET18",
  titreCourt: "Fatigue et vigilance",
  duree: 10,
  ou: b(
    `Au chantier, en début de poste ou au retour d'une pause, en zone sûre, assis si possible.`,
    `فـ الشانطي، فـ بداية البوسط ولا ملي نرجعو من الراحة، فـ بلاصة آمنة، قاعدين إلى أمكن.`),
  materiel: b(
    `De l'eau à boire pour tout le monde, si possible, et le planning du poste.`,
    `الما للشرب للجميع، إلى أمكن، وبلان البوسط.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une question honnête. Qui a dormi moins que d'habitude cette nuit ? [laisser lever les mains] Voilà. Je ne juge personne. Je veux le savoir, parce qu'un micro-sommeil de quelques secondes au volant d'un LHD, ça suffit. »`,
        `« سؤال بصراحة. شكون نعس أقل من العادة البارح؟ [خليهم يرفعو يديهم] هاكا. ما كنحكم على حتى واحد. بغيت نعرف، لأن نعسة د شي ثواني فـ سياقة LHD، كتكفي. »`),
    },
    {
      numero: "②", titre: "La démonstration : pouce, main, pouce", minutes: 2,
      aFaire: b(
        `Faire montrer l'état de chacun à trois, avec la main : pouce en haut, je suis bien ; main à plat, fatigué mais ça va ; pouce en bas, pas en état de travailler en sécurité. Compter et noter les mains à plat et les pouces en bas. Pas de sanction : on cherche une solution avec le chef de poste.`,
        `خلي كل واحد يوري حالتو بيدو، فـ تلاتة: الإبهام لفوق، أنا مزيان؛ اليد مفتوحة، تعبان ولكن مزيان؛ الإبهام لتحت، ما كنش فـ حالة نخدم بالسلامة. عد وكتب اليدين المفتوحين والإبهامات لتحت. ما كاين عقوبة: كنقلبو على حل مع الشاف دو بوست.`),
      aLire: b(
        `« Trois signes. Pouce en haut : je suis bien. Main à plat : je suis fatigué mais ça va. Pouce en bas : je ne suis pas en état de travailler en sécurité. À trois : un, deux, trois. [laisser montrer] Merci. Dire « pouce en bas » n'est pas une faiblesse : c'est ce qui évite l'accident. Et surveillez-vous entre vous : bâillements, gestes lents, regard fixe, ce sont les premiers signes de somnolence. »`,
        `« تلات إشارات. الإبهام لفوق: أنا مزيان. اليد مفتوحة: تعبان ولكن مزيان. الإبهام لتحت: ما كنش فـ حالة نخدم بالسلامة. فـ تلاتة: واحد، جوج، تلاتة. [خليهم يوريو] شكرا. قول « الإبهام لتحت » ماشي ضعف: هو لي كيمنع الحادثة. وراقبو بعضياتكم: التثاؤب، الحركات البطيئة، النظرة الثابتة، هادو هوما أول علامات النعاس. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« La fatigue ralentit les réflexes. C'est en fin de poste, surtout dans le dernier tiers, que la vigilance est la plus basse. Un micro-sommeil au volant d'un LHD ou pendant la purge, c'est fatal. Et devant un bloc qui tombe, des réflexes lents ne sauvent pas. »`,
        `« التعب كيبطء ردود الفعل. فـ آخر البوسط، خصوصا فـ التلت الأخير، هنا كتكون اليقظة هي الأقل. نعسة فـ سياقة LHD ولا وقت البيرج، كتقتل. وقدام بلوك طايح، ردود الفعل البطيئة ما كتنقدش. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : avant la prise de poste, je me demande honnêtement si je suis en état. Deux : je bois de l'eau régulièrement, surtout dans le dernier tiers du poste. Trois : si j'ai un coup de barre, ou si je vois un collègue s'endormir, j'arrête, je me mets en zone sûre, loin des machines et de la chute de blocs, et je préviens le chef de poste. Quatre : je surveille mes équipiers, et je ne cache jamais un coup de barre. »`,
        `« ربعة حركات. واحد: قبل بداية البوسط، كنسول راسي بصراحة واش أنا فـ حالة. جوج: كنشرب الما بانتظام، خصوصا فـ التلت الأخير د البوسط. تلاتة: إلى جاني النعاس، ولا شفت صاحبي كيغفل، كنوقف، كنمشي لبلاصة آمنة، بعيد من الماشينات ومن طيحة البلوكات، وكنعلم الشاف دو بوست. ربعة: كنراقب الفريق ديالي، وعمري ما نخبي النعاس. »`),
      aFaire: b(
        `Ne laisser personne qui a montré « pouce en bas » conduire un engin ou faire une purge aujourd'hui, sans en parler avec le chef de poste.`,
        `ما تخلي حتى واحد وري « الإبهام لتحت » يسوق ماشين ولا يدير البيرج اليوم، بلا ما تهضر مع الشاف دو بوست.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire continuer à travailler en étant trop fatigués ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نبقاو نخدمو وحنا تعبانين بزاف؟ »`,
    reponses: [
      { disent: b(`« Je n'ose pas dire que je suis fatigué »`, `« ما كنتجرأش نقول بلي أنا تعبان »`),
        repondre: b(`« Le dire, c'est professionnel. Le cacher, c'est le danger. »`, `« قولها هي المهنية. إخفاؤها هو الخطر. »`) },
      { disent: b(`« J'ai besoin des heures, j'ai fait un double poste »`, `« محتاج الساعات، درت بوسطين »`),
        repondre: b(`« Les heures, on en parle avec le chef de poste avant de descendre, pas au fond quand on est épuisé. »`, `« الساعات، كنهضرو فيهم مع الشاف دو بوست قبل ما نهبطو، ماشي فـ القاع ملي نكونو مرهقين. »`) },
      { disent: b(`« Un café et ça passe »`, `« قهوة وكتدوز »`),
        repondre: b(`« Le café aide un moment, il ne remplace pas le sommeil. Si ça ne passe pas, on arrête. »`, `« القهوة كتعاون شوية، ما كتعوضش النعاس. إلى ما دازتش، كنوقفو. »`) },
      { disent: b(`« Il n'y a personne pour me remplacer »`, `« ما كاين حتى واحد يعوضني »`),
        repondre: b(`« Je préviens quand même le chef de poste : en attendant, on te donne une tâche moins dangereuse. »`, `« كنعلم الشاف دو بوست على كل حال: وفـ هاد الوقت كنعطيوك خدمة أقل خطورة. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà failli s'endormir au travail ? Qu'est-ce que vous avez fait ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون قرب يغفل فـ الخدمة؟ شنو درتو؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui pour rester vigilant. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم باش يبقى يقظان. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne pas se moquer de la fatigue ni la sanctionner : sinon plus personne ne la dira.`, `ما تضحكش على التعب ولا تعاقب عليه: وإلا حتى واحد ما غادي يقولو.`),
    b(`Ne pas donner de conseil médical : pour un vrai problème de sommeil, orienter vers le médecin du travail.`, `ما تعطيش نصيحة طبية: إلى كان مشكل حقيقي د النعاس، وجه للطبيب د الشغل.`),
    b(`Ne pas promettre un remplacement que le chantier ne peut pas assurer.`, `ما توعدش بتعويض ما يقدرش الشانطي يضمنو.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET19 · PREMIERS SECOURS ET GESTION DES BLESSURES
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET19 = {
  themeId: "ET19",
  titreCourt: "Premiers secours",
  duree: 10,
  ou: b(
    `Au chantier, près de la trousse de secours et du brancard s'il y en a un, sur un sol dégagé.`,
    `فـ الشانطي، حدا الطروس د الإسعاف والبرانكار إلى كان، فـ أرض خاوية.`),
  materiel: b(
    `La trousse de secours du chantier et un pansement stérile.`,
    `طروس الإسعاف د الشانطي وبانسمان معقم.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Un collègue se coupe profondément à la jambe. Il saigne beaucoup. Quelle est la première chose que vous faites ? [laisser répondre] On appuie fort. Les secondes comptent. »`,
        `« واحد صاحبنا تجرح جرح عميق فـ رجلو. كيسيل الدم بزاف. شنو هي أول حاجة كتديرو؟ [خليهم يجاوبو] كنضغطو بقوة. الثواني كتحسب. »`),
    },
    {
      numero: "②", titre: "La démonstration : appuyer et alerter", minutes: 2,
      aFaire: b(
        `Faire la démonstration de la compression sur la jambe d'un volontaire, sans rien serrer et sans simuler de sang. Ouvrir la trousse devant tout le monde et vérifier : pansements présents, rien d'abîmé ni de périmé. Ne simuler aucune immobilisation sur une personne.`,
        `دير العرض د الضغط على رجل متطوع، بلا ما تشد والو وبلا ما تمثل الدم. حل الطروس قدام الجميع وتأكد: كاين البانسمانات، ما كاين حتى حاجة مجروحة ولا منتهية الصلاحية. ما تمثلش حتى تثبيت على شي واحد.`),
      aLire: b(
        `« Une plaie qui saigne : j'appuie fort avec un pansement, avec la paume, et je ne relâche pas. [montrer sur la jambe du volontaire] Si le pansement se remplit, j'en ajoute un par-dessus, je n'enlève pas le premier. Une plaie qui ne saigne pas : un pansement stérile pour la couvrir, parce que la poussière et l'humidité de la galerie infectent vite. Et voilà la trousse du chantier. [l'ouvrir] Est-ce qu'il y a des pansements ? Rien d'abîmé ? »`,
        `« جرح كيسيل: كنضغط بقوة بالبانسمان، بالكف، وما كنرخيش. [وري على رجل المتطوع] إلى تعمر البانسمان، كنزيد وحد فوقو، وما كنحيدش الأول. جرح ما كيسيلش: بانسمان معقم باش نغطيوه، لأن الغبار والرطوبة د الغاليري كيعديو الجرح بسرعة. وهادي هي الطروس د الشانطي. [حلها] واش كاينين البانسمانات؟ واش ما كاين حتى حاجة مجروحة؟ »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Déplacer un blessé dont la colonne est touchée, sans stabilisation, peut le paralyser pour toujours. La poussière et l'humidité de la galerie infectent vite une plaie ouverte. Une alerte confuse égare les secours et retarde le traitement. Et une hémorragie qu'on ne comprime pas tout de suite peut tuer. »`,
        `« تحريك مضرور العمود الفقري ديالو متضرر، بلا تثبيت، يقدر يشلو للأبد. الغبار والرطوبة د الغاليري كيعديو الجرح المفتوح بسرعة. إنذار ما واضحش كيضيع المنقذين وكيأخر العلاج. ونزيف ما ضغطناش عليه دغيا يقدر يقتل. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je regarde d'abord si la zone est sûre : je ne deviens pas la deuxième victime. Deux : plaie qui saigne, j'appuie fort sans relâcher, puis pansement stérile. Trois : je ne déplace pas un blessé de la colonne, sauf danger immédiat comme un incendie ou une chute de blocs. Quatre : j'alerte avec mon nom, le lieu précis, c'est-à-dire le niveau, la galerie, un repère, le nombre de blessés et le type de blessure. »`,
        `« ربعة حركات. واحد: كنشوف الأول واش البلاصة آمنة: ما كنولي حتى أنا الضحية التانية. جوج: جرح كيسيل، كنضغط بقوة بلا ما نرخي، من بعد بانسمان معقم. تلاتة: ما كنحركش مضرور العمود الفقري، إلا فـ حالة خطر مباشر بحال عافية ولا طيحة بلوكات. ربعة: كنعطي الإنذار بالسمية ديالي، البلاصة بالضبط، يعني النيفو، الغاليري، وعلامة، عدد المضرورين ونوع الجرح. »`),
      aFaire: b(
        `Faire répéter l'alerte avec ses quatre informations. Montrer la liste des secouristes du poste si elle est affichée. Lire sur la consigne du site le protocole d'appel secours du fond : ne pas l'inventer.`,
        `خلي الفريق يعاود الإنذار بالأربع معلومات ديالو. وري لائحة المسعفين د البوسط إلى كانت معلقة. قرا من الكونسين د السيت بروتوكول الاتصال بالإسعاف فـ القاع: ما تخترعوش.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous empêcher d'aider vite et bien un blessé ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يمنعنا نعاونو مضرور بسرعة وبشكل مزيان؟ »`,
    reponses: [
      { disent: b(`« Je ne sais pas où est la trousse »`, `« ما كنعرفش فين هي الطروس »`),
        repondre: b(`« C'est normal, et c'est pour ça qu'on pose la question. On la regarde ensemble maintenant. »`, `« عادي، وعلاش كنسولو هاد السؤال. كنشوفوها مع بعضنا دابا. »`) },
      { disent: b(`« Je ne suis pas secouriste, j'ai peur de mal faire »`, `« ما كنتش مسعف، كنخاف نغلط »`),
        repondre: b(`« Appuyer sur une plaie qui saigne et alerter, tout le monde peut le faire. Le reste attend les secouristes. »`, `« الضغط على جرح كيسيل والإنذار، كلشي يقدر يديرو. الباقي كيتسنى المسعفين. »`) },
      { disent: b(`« On le sort vite, c'est plus rapide »`, `« كنخرجوه بسرعة، هادا أسرع »`),
        repondre: b(`« Si c'est la colonne, déplacer peut le paralyser. On ne déplace que s'il y a un danger immédiat. »`, `« إلى كان العمود الفقري، تحريكو يقدر يشلو. ما كنحركوهش إلا إلى كان خطر مباشر. »`) },
      { disent: b(`« On ne sait pas dire où on est »`, `« ما كنعرفوش نقولو فين حنا »`),
        repondre: b(`« C'est pour ça que l'alerte donne le niveau, la galerie et un repère. On les regarde ensemble sur le plan du chantier. »`, `« علاش الإنذار فيه النيفو، الغاليري وعلامة. كنشوفوهم مع بعضنا على بلان الشانطي. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà aidé un blessé au fond, ou en a vu un ? Qu'est-ce qui s'est passé ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون عاون مضرور فـ القاع، ولا شاف واحد؟ شنو وقع؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui pour être prêt à aider. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم باش يكون واجد يعاون. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne pas simuler de sang, ne rien serrer, ne simuler aucune immobilisation sur une personne.`, `ما تمثلش الدم، ما تشد والو، وما تمثلش التثبيت على شي واحد.`),
    b(`Ne donner aucun médicament et ne rien conseiller de médical : on applique seulement les gestes de la fiche.`, `ما تعطي حتى دوا وما تنصح حتى حاجة طبية: كنطبقو غير الحركات د الفيش.`),
    b(`Ne pas lire le protocole d'appel de mémoire, ni annoncer des secouristes qui n'existent pas dans le poste.`, `ما تقراش بروتوكول الاتصال من راسك، وما تعلنش على مسعفين ما كايناش فـ البوسط.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET20 · AVANCEMENT, MARINAGE ET CHARGEMENT
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET20 = {
  themeId: "ET20",
  titreCourt: "Avancement et chargement",
  duree: 10,
  ou: b(
    `À l'arrière du front, sous un terrain soutenu et purgé, hors de la zone d'action de la chargeuse. Jamais dans son passage ni sous un front non purgé.`,
    `ورا الفرون، تحت سقف مسنود ومبيرجي، برا من منطقة خدمة الشارجوز. عمرنا فـ ممرها ولا تحت فرون ما تبيرجاش.`),
  materiel: b(
    `La radio du chantier, et la consigne de chargement du chantier si elle existe.`,
    `الراديو د الشانطي، وكونسين الشارجمو د الشانطي إلى كان.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Le front est tiré, la roche est au sol, la production attend. Qui décide qu'on charge ? [laisser répondre] Personne ne charge sous un front qui n'est pas purgé. Même si tout le monde presse. »`,
        `« الفرون تقدم، الحجر فـ الأرض، الإنتاج كيتسنى. شكون كيقرر بلي كنشارجيو؟ [خليهم يجاوبو] حتى واحد ما كيشارجي تحت فرون ما تبيرجاش. حتى لو الجميع مستعجل. »`),
    },
    {
      numero: "②", titre: "La démonstration : les trois questions", minutes: 2,
      aFaire: b(
        `Poser à voix haute les trois questions avant de charger, et y répondre devant tout le monde en regardant : le front est-il purgé, et qui le dit ? ; la radio est-elle testée ? ; la zone autour de la chargeuse est-elle libre de tout piéton ? Faire le test radio en direct avec le poste de surface. Ne pas faire démarrer ni bouger la chargeuse pour la démonstration.`,
        `سول بصوت عالي التلات أسئلة قبل الشارجمو، وجاوب عليهم قدام الجميع وكتشوف: واش الفرون مبيرجي، وشكون كيقول؟ ؛ واش الراديو متجرب؟ ؛ واش المنطقة حدا الشارجوز خاوية من أي واحد ماشي؟ دير تيست الراديو مباشر مع بوست السطح. ما تشعلش ولا تحرك الشارجوز فـ العرض.`),
      aLire: b(
        `« Avant la première pelle, trois questions, à voix haute. Un : le front est purgé, et qui le dit ? [attendre] Deux : la radio est testée avec le poste de surface ? [faire l'essai devant tous] Trois : la zone autour de la chargeuse est libre de tout piéton ? [regarder] Si une seule réponse est non, on ne charge pas. »`,
        `« قبل أول غرفة، تلات أسئلة، بصوت عالي. واحد: الفرون مبيرجي، وشكون كيقول؟ [تسنى] جوج: الراديو متجرب مع بوست السطح؟ [دير التجربة قدام الجميع] تلاتة: المنطقة حدا الشارجوز خاوية من أي واحد ماشي؟ [شوف] إلى وحدة منهم جوابها لا، ما كنشارجيوش. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Charger sous un front non purgé, c'est risquer l'éboulement du front ou de la couronne sur la machine et sur nous. Une chargeuse de plusieurs tonnes voit mal au fond : un piéton dans son passage est en danger de mort. La pression de la cadence pousse à sauter la purge. Et sans radio, on ne régule plus rien. »`,
        `« الشارجمو تحت فرون ما تبيرجاش هو خطر الإبولمو د الفرون ولا د الجبهة على الماشين وعلينا. شارجوز د بزاف د الطوناجات ما كتشوفش مزيان فـ القاع: واحد ماشي فـ ممرها هو فـ خطر الموت. ضغط السرعة كيدفع باش نفوتو البيرج. وبلا راديو، ما بقينا كنضبطو والو. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je ne charge pas et je ne circule pas sous un front qui n'est pas entièrement purgé. Deux : personne dans la zone d'exclusion autour de la chargeuse en mouvement. Trois : la radio est testée avant ; si elle ne répond plus, on arrête. Quatre : si le front montre des signes d'instabilité, des bruits suspects ou des chutes de pierres, j'arrête le marinage, je recule la chargeuse en secteur sécurisé, je balise l'accès et j'alerte. »`,
        `« ربعة حركات. واحد: ما كنشارجيش وما كنتحركش تحت فرون ما تبيرجاش كامل. جوج: حتى واحد فـ المنطقة الممنوعة حدا الشارجوز وهي كتحرك. تلاتة: الراديو كيتجرب قبل؛ إلى ما بقاش كيجاوب، كنوقفو. ربعة: إلى بان فـ الفرون عدم الاستقرار، أصوات مشبوهة ولا طيحة الحجر، كنوقف المارينا، كنرجع الشارجوز لقطاع آمن، كنبالي المدخل وكنعلم. »`),
      aFaire: b(
        `Demander : « Qui valide la purge avant que la chargeuse entre, et comment je le sais ? » Lire sur la consigne du site la distance de la zone d'exclusion : ne pas la donner de mémoire.`,
        `سول: « شكون كيصادق على البيرج قبل ما يدخل الشارجوز، وكيفاش كنعرف؟ » قرا من الكونسين د السيت المسافة د المنطقة الممنوعة: ما تعطيهاش من راسك.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire charger quand même sous un front pas purgé ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نشارجيو على كل حال تحت فرون ما تبيرجاش؟ »`,
    reponses: [
      { disent: b(`« Il reste une petite zone, ça va tenir »`, `« بقات بلاصة صغيرة، غادي تتحمل »`),
        repondre: b(`« Le front ne dit pas quand il tombe. On purge d'abord. »`, `« الفرون ما كيقولش إمتى غادي يطيح. كنبيرجيو الأول. »`) },
      { disent: b(`« Il faut tenir la cadence de l'avancement »`, `« خاصنا نحافظو على السرعة د التقدم »`),
        repondre: b(`« La cadence ne vaut pas un homme sous la roche. Si on te le demande, tu me le dis : c'est à moi de trancher. »`, `« السرعة ما كتسوا راجل تحت الحجر. إلى طلبو منك هادشي، قولها ليا: أنا لي نقرر. »`) },
      { disent: b(`« Ça fait des heures qu'on charge ici, rien ne s'est passé »`, `« ساعات وحنا كنشارجيو هنا، ما وقع والو »`),
        repondre: b(`« Après chaque tir, le front change. Chaque fois, on regarde à nouveau. »`, `« من بعد كل تير، الفرون كيتبدل. فـ كل مرة، كنشوفو من جديد. »`) },
      { disent: b(`« La radio ne marche pas mais je vois le conducteur »`, `« الراديو ما خدامش ولكن كنشوف السواق »`),
        repondre: b(`« Radio coupée, on arrête. Se voir ne suffit pas dans la poussière et le noir. »`, `« الراديو مقطوع، كنوقفو. الشوفة ما كتكفيش فـ الغبار والظلام. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà entendu un front « parler » ou vu tomber des pierres pendant le chargement ? Qu'est-ce que vous avez fait ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون سمع الفرون كيهضر ولا شاف الحجر كيطيح وقت الشارجمو؟ شنو درتو؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui pour le chargement. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم فـ الشارجمو. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne pas animer sous un front non purgé ni dans le passage de la chargeuse.`, `ما ديرش الكوزري تحت فرون ما تبيرجاش ولا فـ ممر الشارجوز.`),
    b(`Ne pas faire démarrer ni bouger la chargeuse pour la démonstration.`, `ما تشعلش ولا تحرك الشارجوز فـ العرض.`),
    b(`Ne pas lire de mémoire la distance d'exclusion : elle est sur la consigne du site. Ne jamais parler de cadence ou de tonnage comme d'une excuse.`, `ما تقراش المسافة د المنع من راسك: هي فـ الكونسين د السيت. عمرك تهضر على السرعة ولا الطوناج بحال شي عذر.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET21 · RISQUE ARSENIC ET PROTECTION COBALT (Bou-Azzer)
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET21 = {
  themeId: "ET21",
  titreCourt: "Arsenic et cobalt (Bou-Azzer)",
  duree: 10,
  ou: b(
    `Au vestiaire ou à l'entrée du chantier, à l'air frais, avant ou après le poste. Jamais dans une zone empoussiérée ni sur un tas de minerai.`,
    `فـ الفيستيير ولا فـ مدخل الشانطي، فـ الهوا النقي، قبل ولا من بعد البوسط. عمرنا فـ بلاصة فيها الغبار ولا فوق كومة د المعدن.`),
  materiel: b(
    `Un masque FFP3 ou un demi-masque P3 avec ses filtres, et un point d'eau pour se laver les mains.`,
    `ماسك FFP3 ولا ديمي ماسك P3 مع الفيلطرات ديالو، وبلاصة د الما باش نغسلو اليدين.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une question. Dans le minerai de Bou-Azzer, il y a quelque chose qu'on ne voit pas, qu'on ne sent pas, et qui peut rendre malade des années plus tard. Qu'est-ce que c'est ? [laisser répondre] L'arsenic. Il est classé cancérogène par le CIRC, dans le groupe 1, celui des cancérogènes certains. Et il ne prévient pas. »`,
        `« سؤال. فـ معدن بوعزار، كاين حاجة ما كتبانش، ما كتتشمش، وتقدر تمرض بعد سنين. شنو هي؟ [خليهم يجاوبو] الزرنيخ. مصنف مسرطن من طرف CIRC، فـ المجموعة 1، مجموعة المسرطنات المؤكدة. وما كيعلمش. »`),
    },
    {
      numero: "②", titre: "La démonstration : le masque et le retour", minutes: 2,
      aFaire: b(
        `Mettre le masque devant tout le monde et faire l'essai d'étanchéité : mains en coupe, souffler doucement, aucun air ne doit sortir sur les bords. Puis montrer, du vestiaire jusqu'à la douche, le chemin du retour : vêtements de travail, douche, mains et bouche lavées. Ne pas apporter de minerai ni lever de poussière.`,
        `لبس الماسك قدام الجميع ودير تجربة الإحكام: اليدين بحال الكاس، نفخ بشوية، ما خاصو يخرج حتى هوا من الجوانب. من بعد وري، من الفيستيير حتى للدوش، طريق الرجوع: حوايج الخدمة، الدوش، غسل اليدين والفم. ما تجيبش معدن ولا ترفع الغبار.`),
      aLire: b(
        `« Le masque d'abord. [le mettre] Élastiques serrés, pince du nez pincée, mains en coupe, je souffle doucement : aucun air ne sort. [faire l'essai] Ensuite, au retour : j'enlève mes vêtements de travail, je prends la douche de décontamination, je me lave les mains et la bouche avant de manger ou de fumer. Et mes vêtements de travail ne rentrent pas à la maison sans être lavés : l'arsenic peut se déposer dessus, et c'est ma famille qui le respire. »`,
        `« الماسك الأول. [لبسو] المطاط مشدود، حديدة النيف مضغوطة، اليدين بحال الكاس، كننفخ بشوية: ما كيخرج حتى هوا. [دير التجربة] من بعد، فـ الرجوع: كنحيد حوايج الخدمة، كناخد دوش ديال إزالة التلوث، كنغسل اليدين والفم قبل ما ناكل ولا نكمي. وحوايج الخدمة ما كيدخلوش للدار بلا ما يتغسلو: الزرنيخ يقدر يتحط عليهم، والعائلة هي لي كتتنفسو. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Respirer la poussière du minerai arsenical, année après année, abîme la peau et peut donner des cancers du poumon, de la peau et de la vessie. Forer à sec est le geste le plus dangereux : il met en l'air une poussière qu'on ne voit pas. Et l'arsenic qu'on rapporte sur ses vêtements, c'est la famille qui le paie. »`,
        `« تنفس غبار المعدن الزرنيخي، عام من بعد عام، كيخرب الجلد وممكن يعطي سرطان الرية، الجلد والمثانة. الفوريز الناشف هو أخطر حركة: كيطلع غبار ما كيبانش. والزرنيخ لي كنجيبو فـ حوايجنا، العائلة هي لي كتخلصو. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je fore seulement sous eau ; si l'eau tombe en panne, j'arrête. Deux : je porte mon masque en continu, bien ajusté ; s'il n'est plus étanche, je recule en zone aérée, je change le filtre et je préviens le responsable HSE. Trois : je ne mange, ne bois et ne fume jamais au fond avec les mains souillées. Quatre : à chaque remontée, douche de décontamination, et mes vêtements de travail restent au vestiaire ou sont lavés. »`,
        `« ربعة حركات. واحد: كنفوري غير بالما؛ إلى طاحت الما، كنوقف. جوج: كنلبس الماسك بلا انقطاع، مضبوط؛ إلى ما بقاش كيتسد، كنرجع لبلاصة فيها الهوا، كنبدل الفيلتر وكنعلم مسؤول HSE. تلاتة: عمري ما ناكل، نشرب ولا نكمي فـ القاع بيدين موسخين. ربعة: فـ كل طلعة، دوش د إزالة التلوث، وحوايج الخدمة كيبقاو فـ الفيستيير ولا كيتغسلو. »`),
      aFaire: b(
        `Demander à chacun de dire à voix haute ce qu'il fait si l'eau de la foreuse tombe en panne. Réponse attendue : j'arrête, je préviens. Rappeler que le suivi médical suit le calendrier fixé par le médecin du travail : ne pas inventer de dates.`,
        `سول كل واحد يقول بصوت عالي شنو كيدير إلى الما د الفوريز طاحت. الجواب لي كنتسناو: كنوقف، كنعلم. ذكر بلي المتابعة الطبية كتمشي بالكالاندريي لي حدد الطبيب د الشغل: ما تخترعش التواريخ.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire forer à sec ou retirer le masque ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نفوريو ناشف ولا نحيدو الماسك؟ »`,
    reponses: [
      { disent: b(`« L'eau est coupée, on finit le trou »`, `« الما تقطع، نسالي الحفرة »`),
        repondre: b(`« Forer à sec est le geste le plus dangereux : on arrête et on prévient. »`, `« الفوريز الناشف هو أخطر حركة: كنوقفو وكنعلمو. »`) },
      { disent: b(`« On est habitués, personne n'est malade »`, `« تعودنا، حتى واحد ما مريض »`),
        repondre: b(`« C'est une maladie qui arrive des années après. Ne pas être malade aujourd'hui ne protège pas pour demain. »`, `« هادا مرض كيجي من بعد سنين. ما نكونوش مرضى اليوم ما كيحميش لغدا. »`) },
      { disent: b(`« La douche prend du temps »`, `« الدوش كياخد الوقت »`),
        repondre: b(`« C'est la douche qui évite que l'arsenic rentre à la maison. »`, `« الدوش هو لي كيمنع الزرنيخ يدخل للدار. »`) },
      { disent: b(`« Je mange vite, je me lave les mains après »`, `« كناكل بسرعة، كنغسل يدي من بعد »`),
        repondre: b(`« Les mains avant. Toujours avant de manger ou de fumer. »`, `« اليدين قبل. ديما قبل ما ناكل ولا نكمي. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà vu forer à sec, ou quelqu'un manger sans se laver les mains ? Qu'est-ce que vous avez fait ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شاف واحد كيفوري ناشف، ولا كياكل بلا ما يغسل يديه؟ شنو درتو؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui contre l'arsenic. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم ضد الزرنيخ. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne pas apporter de minerai ni lever de poussière pour la démonstration.`, `ما تجيبش المعدن ولا ترفع الغبار فـ العرض.`),
    b(`Ne pas donner une limite d'exposition de mémoire, ni dire que c'est sans danger « à petite dose ».`, `ما تعطيش حد التعرض من راسك، وما تقولش بلي ما فيه خطر « بجرعة صغيرة ».`),
    b(`Ne pas affoler : on explique le risque et le geste, on ne dit pas « vous allez tous tomber malades ».`, `ما تخلعش الناس: كنشرحو الخطر والحركة، ما كنقولوش « غادي تمرضو كاملين ».`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET23 · AIR COMPRIMÉ ET FLEXIBLES PNEUMATIQUES
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET23 = {
  themeId: "ET23",
  titreCourt: "Air comprimé et flexibles",
  duree: 10,
  ou: b(
    `Près du compresseur ou d'une ligne d'air à l'arrêt, vannes fermées. Jamais près d'un flexible sous pression.`,
    `حدا الكومبريسور ولا خط د الهوا واقف، الفانات مسدودين. عمرنا حدا فلكسيب تحت البريسيون.`),
  materiel: b(
    `Un flexible d'air avec son raccord et une élingue anti-fouet du chantier, à l'arrêt et hors pression.`,
    `فلكسيب د الهوا مع الراكور ديالو وإلنغ ضد الضرب د الشانطي، واقف وبلا بريسيون.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Un flexible d'air sous pression se décroche. Qui sait où il va ? [laisser répondre] Personne. Il fouette dans tous les sens, il peut casser un bras ou tuer. [montrer le flexible, hors pression] »`,
        `« فلكسيب د الهوا تحت البريسيون تفك. شكون كيعرف فين غادي يمشي؟ [خليهم يجاوبو] حتى واحد. كيضرب فـ كل الجهات، يقدر يكسر الدراع ولا يقتل. [وري الفلكسيب، بلا بريسيون] »`),
    },
    {
      numero: "②", titre: "La démonstration : le flexible, hors pression", minutes: 2,
      aFaire: b(
        `Avec un flexible à l'arrêt et vidé : inspecter devant tout le monde (usure, craquelures, hernie) ; montrer le raccord bien en place ; monter l'élingue anti-fouet de chaque côté du raccord et la verrouiller ; montrer la vanne d'isolement fermée à fond ; montrer le manomètre à zéro. Ne jamais mettre sous pression pour la démonstration.`,
        `بفلكسيب واقف وخاوي: فتشو قدام الجميع (البلى، الشقوق، الهرنيا)؛ وري الراكور فـ بلاصتو؛ ركب الإلنغ ضد الضرب فـ كل جهة د الراكور وقفلها؛ وري الفان د العزل مسدود مزيان؛ وري المانومتر على الصفر. عمرك تحط البريسيون فـ العرض.`),
      aLire: b(
        `« Je regarde le flexible : pas d'usure, pas de craquelure, pas de hernie. [montrer] Le raccord est bien en place. L'élingue anti-fouet, de chaque côté du raccord, verrouillée : si le raccord lâche, elle retient le flexible. [la monter] La vanne d'isolement fermée à fond. [montrer] Et je lis le manomètre : zéro. Fermée ne veut pas dire vide : avant de débrancher, je purge et je lis zéro. »`,
        `« كنشوف الفلكسيب: ما كاين بلى، ما كاين شقوق، ما كاين هرنيا. [وري] الراكور فـ بلاصتو. الإلنغ ضد الضرب، فـ كل جهة د الراكور، مقفلة: إلى الراكور تفك، كتوقف الفلكسيب. [ركبها] الفان د العزل مسدود مزيان. [وري] وكنقرا المانومتر: صفر. مسدود ما يعنيش خاوي: قبل ما نفك، كنفرغ وكنقرا صفر. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« L'effet fouet d'un flexible sous pression peut briser un membre ou tuer. Un raccord mal positionné peut lâcher d'un coup. Une vanne d'isolement à moitié fermée, une ligne pas purgée, et le raccord s'éjecte. Et l'air comprimé sur la peau, ou la poussière qu'il projette, peut entrer dans le corps et tuer : on ne s'en sert jamais pour se nettoyer. »`,
        `« ضربة الفلكسيب تحت البريسيون تقدر تكسر عضو ولا تقتل. راكور ما مركبش مزيان يقدر يفك دفعة وحدة. فان د العزل مسدود نص نص، خط ما فرغناهش، والراكور كيطير. والهوا المضغوط على الجلد، ولا الغبار لي كيرميه، يقدر يدخل للجسم ويقتل: عمرنا نستعملوه باش نتنقاو. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : je regarde le flexible à chaque début de poste. Deux : une élingue anti-fouet montée et verrouillée sur chaque raccord. Trois : avant de brancher ou de débrancher, vanne d'isolement fermée à fond, ligne purgée, manomètre à zéro. Quatre : si un flexible se décroche ou siffle, je ne cherche jamais à le rattraper ni à le plier à la main : je m'éloigne de la zone d'impact et je coupe l'alimentation au compresseur ou à la vanne principale, en passant loin du flexible. Et jamais d'air comprimé sur la peau ou les vêtements. »`,
        `« ربعة حركات. واحد: كنشوف الفلكسيب فـ كل بداية بوسط. جوج: إلنغ ضد الضرب مركبة ومقفلة فـ كل راكور. تلاتة: قبل ما نركب ولا نفك، الفان د العزل مسدود مزيان، الخط مفرغ، المانومتر على الصفر. ربعة: إلى فك فلكسيب ولا بدا كيصفر، عمري ما نحاول نلحقو ولا نثنيه بيدي: كنبعد من منطقة الضرب وكنقطع التغذية فـ الكومبريسور ولا فـ الفان الرئيسي، وكندوز بعيد من الفلكسيب. وعمري الهوا المضغوط على الجلد ولا الحوايج. »`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire débrancher un flexible encore sous pression ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نفكو فلكسيب باقي تحت البريسيون؟ »`,
    reponses: [
      { disent: b(`« La vanne est fermée, donc il n'y a plus de pression »`, `« الفان مسدود، يعني ما بقاتش البريسيون »`),
        repondre: b(`« Fermée ne veut pas dire vide. On purge et on lit le manomètre à zéro. »`, `« مسدود ما يعنيش خاوي. كنفرغو وكنقراو المانومتر على الصفر. »`) },
      { disent: b(`« On n'a pas d'élingue anti-fouet »`, `« ما عندناش إلنغ ضد الضرب »`),
        repondre: b(`« Sans anti-fouet, on ne met pas la ligne en service. On le dit au chef de poste. »`, `« بلا ضد الضرب، ما كنخدمو الخط. كنعلمو الشاف دو بوست. »`) },
      { disent: b(`« Le flexible est usé, mais il tiendra »`, `« الفلكسيب مهلوك ولكن غادي يتحمل »`),
        repondre: b(`« Un flexible avec des craquelures ou une hernie casse sous pression, quand on s'y attend le moins. On le remplace. »`, `« فلكسيب فيه الشقوق ولا الهرنيا كيتقطع تحت البريسيون، ملي ما كنتسناوش. كنبدلوه. »`) },
      { disent: b(`« Je m'en sers pour souffler la poussière de mes vêtements »`, `« كنستعملو باش نحيد الغبار من حوايجي »`),
        repondre: b(`« Jamais. L'air sous la peau peut tuer. »`, `« أبدا. الهوا تحت الجلد يقدر يقتل. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà vu un flexible se décrocher ou siffler ? Qu'est-ce que vous avez fait ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شاف فلكسيب كيفك ولا كيصفر؟ شنو درتو؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui sur l'air comprimé. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على الهوا المضغوط. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne jamais mettre sous pression pour la démonstration, ni se placer dans l'axe d'un flexible.`, `عمرك تحط البريسيون فـ العرض، ولا توقف فـ محور فلكسيب.`),
    b(`Ne pas donner de pression ni de diamètre de mémoire : ils sont sur le matériel et la consigne.`, `ما تعطيش البريسيون ولا القطر من راسك: كاينين فـ المعدات والكونسين.`),
    b(`Ne pas jouer avec l'air comprimé, même « pour montrer ».`, `ما تلعبش بالهوا المضغوط، حتى « باش توري ».`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET24 · PROTECTION AUDITIVE
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET24 = {
  themeId: "ET24",
  titreCourt: "Protection auditive",
  duree: 10,
  ou: b(
    `À l'air frais ou dans une zone calme du chantier, loin des compresseurs et des foreuses en marche, pour que tout le monde s'entende.`,
    `فـ الهوا النقي ولا فـ بلاصة هادية د الشانطي، بعيد من الكومبريسورات والفوريزات الخدامين، باش الجميع يسمع.`),
  materiel: b(
    `Des bouchons d'oreille neufs et un casque anti-bruit du chantier.`,
    `بوشونات د الودنين جداد وكاسك ضد الضجيج د الشانطي.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une question. Qui a déjà eu un sifflement dans les oreilles après le poste ? [laisser lever les mains] Voilà. Le bruit ne fait pas mal, et c'est pour ça qu'il est dangereux : quand on s'en rend compte, c'est déjà abîmé, et ça ne revient pas. »`,
        `« سؤال. شكون ولا عندو صفير فـ ودنيه من بعد البوسط؟ [خليهم يرفعو يديهم] هاكا. الضجيج ما كيوجعش، وعلاش هو خطير: ملي كنتبهو ليه، كون خرب، وما كيرجعش. »`),
    },
    {
      numero: "②", titre: "La démonstration : bien poser le bouchon", minutes: 2,
      aFaire: b(
        `Prendre un bouchon neuf. Le rouler entre les doigts, tirer l'oreille vers le haut et l'arrière avec l'autre main, l'enfoncer, le tenir quelques secondes jusqu'à ce qu'il gonfle. Puis chacun met le sien, et le chef passe regarder. Montrer le casque anti-bruit qui se met par-dessus pour la foration. Ne pas faire de bruit fort pour la démonstration.`,
        `خد بوشون جديد. دوّرو بين صوابعك، جبد الودن لفوق ولور بيدك الأخرى، دخلو، وخليه شي ثواني حتى ينفخ. من بعد كل واحد يحط ديالو، والشاف كيدور يشوف. وري الكاسك ضد الضجيج لي كيتحط فوق باش نفوريو. ما تدير حتى ضجيج قوي فـ العرض.`),
      aLire: b(
        `« Le bouchon : je le roule entre les doigts, bien fin. [rouler] Je tire l'oreille vers le haut et vers l'arrière avec l'autre main, j'enfonce, et je le tiens quelques secondes jusqu'à ce qu'il gonfle. [faire] Test : les bruits autour de moi doivent baisser nettement. S'ils sont comme avant, il est mal posé. Et pour la foration, on met le casque anti-bruit par-dessus les bouchons : double protection. [montrer] Maintenant, chacun met les siens, et je regarde. »`,
        `« البوشون: كندوّرو بين صوابعي، رقيق مزيان. [دوّرو] كنجبد الودن لفوق ولور بيدي الأخرى، كندخلو، وكنخليه شي ثواني حتى ينفخ. [دير] التيست: الأصوات لي حدايا خاصها تنقص بزاف. إلى بقاو بحال قبل، البوشون ما مركبش مزيان. ومن أجل الفوريز، كنحطو الكاسك ضد الضجيج فوق البوشونات: حماية مزدوجة. [وري] دابا كل واحد يحط ديالو، وأنا كنشوف. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Au fond, le bruit est très fort à la foration, au chargement et au tir. La surdité s'installe sans douleur, elle est irréversible, et elle pèse sur la vie de famille : ne plus bien entendre ses enfants. Et au fond, ne plus entendre un signal faible est aussi un danger de sécurité. »`,
        `« فـ القاع، الضجيج قوي بزاف فـ الفوريز، الشارجمو والتير. الصمم كيتركب بلا وجع، ما كيتعاودش، وكيثقل على الحياة العائلية: ما بقاش كتسمع مزيان ولادك. وفـ القاع، ما بقيتش كتسمع إشارة ضعيفة هو حتى خطر على السلامة. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : les bouchons dès l'entrée au puits ou à la descenderie. Deux : double protection, bouchons et casque, pour la foration et la conduite en activité. Trois : l'audiogramme, selon le calendrier fixé par le médecin du travail. Quatre : si j'ai un sifflement ou un bourdonnement après un poste, ou si je n'entends plus les signaux faibles au fond, je m'arrête et je préviens le responsable HSE pour un examen auditif et pour revoir mes protections. »`,
        `« ربعة حركات. واحد: البوشونات من الدخول للبير ولا للنزول. جوج: حماية مزدوجة، البوشونات والكاسك، فـ الفوريز والسياقة وهي خدامة. تلاتة: الأوديوغرام، بالكالاندريي لي حدد الطبيب د الشغل. ربعة: إلى كان عندي صفير ولا طنين من بعد البوسط، ولا ما بقيتش كنسمع الإشارات الضعيفة فـ القاع، كنوقف وكنعلم مسؤول HSE باش نديرو فحص السمع ونراجعو الحماية ديالي. »`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire enlever les bouchons au fond ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نحيدو البوشونات فـ القاع؟ »`,
    reponses: [
      { disent: b(`« Je n'entends plus mes collègues, ni les signaux »`, `« ما بقيتش كنسمع الصحاب، ولا الإشارات »`),
        repondre: b(`« On s'approche et on se parle de face. Et si on n'entend plus les signaux d'alerte, on arrête et on le dit au chef de poste. »`, `« كنقربو وكنهضرو وجها لوجه. وإلى ما بقيناش كنسمعو إشارات الإنذار، كنوقفو وكنعلمو الشاف دو بوست. »`) },
      { disent: b(`« Ça me fait mal à l'oreille »`, `« كيوجعني فـ الودن »`),
        repondre: b(`« Alors ils sont mal posés ou pas à ta taille : on en prend d'autres. On ne travaille pas sans. »`, `« إيوا ما مركبينش مزيان ولا ماشي فـ مقاسك: كناخدو آخرين. ما كنخدموش بلا بوشونات. »`) },
      { disent: b(`« Je suis déjà habitué au bruit »`, `« تعودت على الضجيج »`),
        repondre: b(`« On s'habitue au bruit, mais l'oreille continue de s'abîmer. »`, `« كنتعودو على الضجيج، ولكن الودن كتبقى كتخرب. »`) },
      { disent: b(`« Je les ai oubliés ou perdus »`, `« نسيتهم ولا ضيعتهم »`),
        repondre: b(`« Tu en demandes avant de descendre. On ne descend pas sans. »`, `« كتطلب قبل ما تهبط. ما كنهبطوش بلاهم. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui connaît un ancien mineur qui n'entend plus bien ? Qu'est-ce qu'il vous a dit ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون كيعرف ماينور قديم ما بقاش كيسمع مزيان؟ شنو قال ليكم؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui pour ses oreilles. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على ودنيه. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne pas faire de bruit fort pour la démonstration, ni partager des bouchons déjà portés : toujours des bouchons neufs.`, `ما تدير حتى ضجيج قوي فـ العرض، وما تتقاسمش بوشونات تلبسو : ديما بوشونات جداد.`),
    b(`Ne pas donner de niveaux de bruit en dB de mémoire : les mesures viennent du donneur d'ordre ou du médecin du travail.`, `ما تعطيش مستويات الضجيج بالديسيبل من راسك: القياسات كتجي من صاحب الطلب ولا الطبيب د الشغل.`),
    b(`Ne pas se moquer d'un mineur qui entend mal : le diriger vers le médecin du travail.`, `ما تضحكش على ماينور ما كيسمعش مزيان: وجهو للطبيب د الشغل.`),
  ],
};

// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET25 · CHALEUR, HYDRATATION ET JEÛNE (RAMADAN)
// Sources : NIOSH (fiches « Heat Stress » : boire avant d'avoir soif, signes d'épuisement et de coup de chaleur, binôme)
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET25 = {
  themeId: "ET25",
  titreCourt: "Chaleur, eau et jeûne",
  duree: 10,
  ou: b(
    `À l'ombre ou dans une zone ventilée et fraîche, assis si possible, avec de l'eau potable à portée. Jamais dans la zone la plus chaude du chantier.`,
    `فـ الظل ولا فـ بلاصة فيها الفونتيلاسيون وباردة، قاعدين إلى أمكن، والما الصالح للشرب قريب. عمرنا فـ أسخن بلاصة د الشانطي.`),
  materiel: b(
    `De l'eau potable et des gobelets, et la liste des points d'eau et des zones fraîches du chantier.`,
    `الما الصالح للشرب والكيسان، ولائحة نقط الما والبلايص الباردة د الشانطي.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une question. Qui a déjà senti, en plein travail, la tête qui tourne, des crampes, ou une grosse fatigue d'un coup à cause de la chaleur ? [laisser lever les mains] La chaleur ne prévient pas. Elle fait baisser la vigilance, et c'est là qu'on fait l'erreur sans s'en rendre compte. »`,
        `« سؤال. شكون حس، وهو كيخدم، بالراس كيدور، التقلصات، ولا تعب كبير فجأة بسباب السخانة؟ [خليهم يرفعو يديهم] السخانة ما كتعلمش. كتنقص اليقظة، ومن هنا كنغلطو بلا ما نحسو. »`),
    },
    {
      numero: "②", titre: "La démonstration : le binôme et le gobelet", minutes: 2,
      aFaire: b(
        `Passer les gobelets d'eau. Équipe par deux : chacun pose à son voisin trois questions. 1) Comment tu te sens ? 2) Quand as-tu bu pour la dernière fois ? 3) Quel jour on est ? Pendant le Ramadan, ceux qui jeûnent font les trois questions aussi : la deuxième porte sur avant l'aube.`,
        `وزع الكيسان د الما. الفريق جوج جوج: كل واحد يسول جارو تلات أسئلة. 1) كيفاش كتحس؟ 2) إمتى شربتي آخر مرة؟ 3) أش نهار حنا؟ فـ رمضان، لي صايمين كيديرو التلات أسئلة حتى هوما: السؤال التاني على قبل الفجر.`),
      aLire: b(
        `« Trois choses à retenir. Un : on boit avant d'avoir soif, par petites quantités, régulièrement. Quand on a soif, on a déjà du retard. [passer les gobelets] Deux : les premiers signes : mal de tête, nausée, vertige, faiblesse, grosse sueur, crampes. Si on les a : on arrête, on va dans un endroit frais, on boit lentement, on prévient. Trois : les signes graves : confusion, parole qui s'embrouille, malaise, perte de connaissance. C'est une urgence : on alerte tout de suite, on refroidit la personne, on ne la laisse jamais seule. Maintenant, par deux, les trois questions. »`,
        `« تلات حوايج خاصنا نتفكرو. واحد: كنشربو قبل ما نعطشو، شوية شوية، بانتظام. ملي كنعطشو، كون تأخرنا. [وزع الكيسان] جوج: العلامات الأولى: وجع الراس، الغثيان، الدوخة، الضعف، العرق بزاف، التقلصات. إلى كانو: كنوقفو، كنمشيو لبلاصة باردة، كنشربو بشوية، وكنعلمو. تلاتة: العلامات الخطيرة: الارتباك، الهضرة المخلطة، الإغماء، فقدان الوعي. هادي حالة مستعجلة: كنعطيو الإنذار دغيا، كنبردو الشخص، وما كنخليوهش بوحدو أبدا. دابا، جوج جوج، التلات أسئلة. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« L'épuisement par la chaleur peut devenir un coup de chaleur en peu de temps, et le coup de chaleur peut tuer si on tarde. La chaleur baisse l'attention : au volant d'un LHD ou pendant la purge, une erreur suffit. Un effort intense dans la chaleur, sans eau pendant des heures, ajoute la déshydratation. C'est vrai pour tout le monde, et plus encore pendant le Ramadan en fin de journée. »`,
        `« الإرهاق د السخانة يقدر يولي ضربة شمس فـ وقت قصير، وضربة الشمس تقدر تقتل إلى تأخرنا. السخانة كتنقص الانتباه: فـ سياقة LHD ولا وقت البيرج، غلطة وحدة كتكفي. مجهود كبير فـ السخانة، بلا ما لساعات، كيزيد الجفاف. هادشي صحيح للجميع، وأكثر فـ رمضان فـ آخر النهار. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : j'apporte mon eau et je bois par petites quantités avant d'avoir soif ; si je jeûne, je bois et je mange bien entre le coucher du soleil et l'aube, et je dors. Deux : je connais les premiers signes et je ne les cache pas : j'arrête, je me mets au frais, je préviens. Trois : je regarde mon binôme : confusion ou malaise, c'est une urgence, on alerte, on refroidit, on ne laisse pas seul. Quatre : pendant le Ramadan, le jeûne est un choix personnel respecté : personne n'est jugé. Le chef place les tâches les plus dures au meilleur moment, avec des pauses à l'abri. Si des signes apparaissent, on arrête et on se met à l'abri ; rompre ou non le jeûne, c'est à la personne et à son médecin : personne ne l'impose, personne ne l'empêche. »`,
        `« ربعة حركات. واحد: كنجيب الما ديالي وكنشرب شوية شوية قبل ما نعطش؛ إلى كنت صايم، كنشرب وكناكل مزيان من الغروب حتى للفجر، وكننعس. جوج: كنعرف العلامات الأولى وما كنخبيهاش: كنوقف، كنمشي لبلاصة باردة، كنعلم. تلاتة: كنشوف صاحبي: الارتباك ولا الإغماء، هادي حالة مستعجلة، كنعطيو الإنذار، كنبردو، وما كنخليوهش بوحدو. ربعة: فـ رمضان، الصيام اختيار شخصي محترم: حتى واحد ما كيتحكم عليه. الشاف كيحط الخدمات الأصعب فـ أحسن وقت، مع استراحات فـ الظل. إلى بانت علامات، كنوقفو وكنمشيو للظل؛ الفطر ولا لا، قرار الشخص وطبيبو: حتى واحد ما كيفرضو، وحتى واحد ما كيمنعو. »`),
      aFaire: b(
        `Montrer sur la liste les points d'eau et les zones fraîches du chantier. Lire sur la consigne du site comment alerter en cas d'urgence : ne pas l'inventer, et ne donner aucune température limite de mémoire.`,
        `وري على اللائحة نقط الما والبلايص الباردة د الشانطي. قرا من الكونسين د السيت كيفاش نعطيو الإنذار فـ الطوارئ: ما تخترعوش، وما تعطيش حتى درجة حرارة قصوى من راسك.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait nous faire continuer à travailler alors qu'on souffre de la chaleur ? »`,
    dr: `« بغيت جواب بالحق: شنو ممكن يخلينا نبقاو نخدمو وحنا كنعانيو من السخانة؟ »`,
    reponses: [
      { disent: b(`« Je n'ose pas m'arrêter, on va dire que je suis faible »`, `« ما كنتجرأش نوقف، غادي يقولو بلي أنا ضعيف »`),
        repondre: b(`« S'arrêter à temps, c'est ce qui évite l'urgence. Je préfère un mineur qui s'arrête à un mineur qui s'effondre. »`, `« الوقوف فـ الوقت هو لي كيمنع الحالة المستعجلة. كنفضل ماينور كيوقف على ماينور كيطيح. »`) },
      { disent: b(`« Je jeûne, donc je tiens sans boire »`, `« أنا صايم، يعني كنتحمل بلا ما نشرب »`),
        repondre: b(`« Ton jeûne est respecté. Mais si des signes apparaissent, le travail s'arrête et on se met à l'abri. Le reste, c'est ta décision et celle de ton médecin, pas la mienne. »`, `« الصيام ديالك محترم. ولكن إلى بانو العلامات، الخدمة كتوقف وكنمشيو للظل. الباقي هو قرارك وقرار طبيبك، ماشي قراري. »`) },
      { disent: b(`« L'eau est loin, ou il n'y en a pas »`, `« الما بعيد، ولا ما كاينش »`),
        repondre: b(`« On le dit au chef de poste avant de partir. On ne reste pas longtemps dans la chaleur sans eau. »`, `« كنقولوها للشاف دو بوست قبل ما نمشيو. ما كنبقاوش بزاف فـ السخانة بلا ما. »`) },
      { disent: b(`« Il fait chaud tous les jours, on est habitués »`, `« السخانة كل نهار، تعودنا »`),
        repondre: b(`« On s'habitue petit à petit, mais après une longue absence ou un changement de poste, le corps doit se réhabituer. Les signes restent les mêmes. »`, `« كنتعودو شوية شوية، ولكن من بعد غياب طويل ولا تبديل البوسط، الجسم خاصو يتعود من جديد. العلامات كتبقى هي هي. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà vu un collègue pris de malaise à cause de la chaleur ? Qu'est-ce qui s'est passé ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شاف صاحبو دارت ليه وعكة بسباب السخانة؟ شنو وقع؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il va faire aujourd'hui pour sa santé dans la chaleur. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم على صحتو فـ السخانة. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne jamais demander de rompre ou de faire le jeûne, ni remarque ni plaisanterie sur le sujet.`, `عمرك ما تطلب من شي واحد يفطر ولا يصوم، وما تعلق ولا تمزح على هاد الموضوع.`),
    b(`Signes graves pendant la causerie (confusion, malaise) : urgence, on alerte et on refroidit ; la causerie s'arrête.`, `إلى بانو على شي واحد علامات خطيرة وقت الكوزري (ارتباك، إغماء): هادي حالة مستعجلة، كنعطيو الإنذار وكنبردو. الكوزري كتوقف.`),
    b(`Pas de température limite ni de conseil médical de mémoire, pas de comprimés de sel.`, `ما تعطيش درجة حرارة قصوى ولا نصيحة طبية من راسك، وما توزعش حبوب الملح.`),
  ],
};


// ════════════════════════════════════════════════════════════════════════════════════════════════
// ET26 · ACCUEIL SÉCURITÉ DU NOUVEAU ET DU SOUS-TRAITANT
// ════════════════════════════════════════════════════════════════════════════════════════════════
FICHES_ANIMATION.ET26 = {
  themeId: "ET26",
  titreCourt: "Accueillir le nouveau",
  duree: 10,
  ou: b(
    `Au point de rassemblement ou à la sortie du chantier, de préférence avec le nouvel arrivant ou le sous-traitant présent dans le groupe.`,
    `فـ نقطة التجمع ولا عند مخرج الشانطي، ويفضل مع الجديد ولا المقاول حاضر فـ المجموعة.`),
  materiel: b(
    `Le plan du chantier (zones interdites, issues, point de rassemblement) et le registre d'accueil du site.`,
    `بلان الشانطي (البلايص الممنوعة، المخارج، نقطة التجمع) وريجيستر الاستقبال د السيت.`),
  blocs: [
    {
      numero: "①", titre: "L'accroche", minutes: 1,
      aLire: b(
        `« Une question. Qui se souvient de son premier jour sur un chantier ? [laisser lever les mains] Qui savait alors où était la sortie, ce qui était interdit, ce que voulait dire l'alarme ? Le nouveau ne sait pas. Et il n'ose pas toujours demander. »`,
        `« سؤال. شكون كيتفكر النهار الأول ديالو فـ شانطي؟ [خليهم يرفعو يديهم] شكون كان كيعرف فين المخرج، أش ممنوع، أش كتعني الإنذار؟ الجديد ما كيعرفش. وماشي كل مرة كيتجرا يسول. »`),
    },
    {
      numero: "②", titre: "La démonstration : le tour du chantier", minutes: 2,
      aFaire: b(
        `Étaler le plan. Demander à un volontaire, ou au nouveau s'il est là, de montrer : 1) la sortie la plus proche, 2) le point de rassemblement, 3) une zone interdite. S'il hésite, c'est la preuve : on lui montre sans le juger.`,
        `نشر البلان. سول متطوع، ولا الجديد إلى كان حاضر، يوري: 1) أقرب مخرج، 2) نقطة التجمع، 3) بلاصة ممنوعة. إلى تردد، هادي هي الحجة: كنوريوه بلا ما نحكمو عليه.`),
      aLire: b(
        `« Voilà le test du premier jour. Trois choses que tout nouveau doit savoir montrer : la sortie, le point de rassemblement, une zone interdite. Si quelqu'un ne sait pas les montrer, ce n'est pas sa faute : c'est que l'accueil n'est pas terminé. »`,
        `« هادا هو التيست د النهار الأول. تلات حوايج خاص كل جديد يعرف يوريهم: المخرج، نقطة التجمع، بلاصة ممنوعة. إلى شي واحد ما عرفش يوريهم، ماشي غلطتو: يعني الاستقبال ما كملش. »`),
    },
    {
      numero: "③", titre: "Le risque chez nous", minutes: 1,
      aLire: b(
        `« Le nouveau ne connaît pas nos dangers. Laissé seul à un poste à risque, il peut se blesser ou blesser un collègue. C'est pareil pour le sous-traitant qui arrive sans avoir reçu nos règles. Et un nouveau qui n'ose pas dire "je ne sais pas" avance avec un doute dangereux. »`,
        `« الجديد ما كيعرفش الأخطار ديالنا. إلى تخلى بوحدو فـ بوسط فيه الخطر، يقدر يتصاب ولا يصيب كوليگ. وهاد الشي نفسو للمقاول لي كيجي بلا ما يتلقى قواعدنا. والجديد لي ما كيتجراش يقول "ما عرفتش" كيكمل بشك خطير. »`),
    },
    {
      numero: "④", titre: "Ce qu'on fait : les 4 gestes", minutes: 2,
      aLire: b(
        `« Quatre gestes. Un : pas d'accueil sécurité, pas de démarrage : le nouveau et le sous-traitant sont accueillis avant leur premier poste. Deux : chaque nouveau a un parrain, qui reste avec lui pendant la période d'intégration définie par le site. Trois : on vérifie : le nouveau reformule les règles clés et montre la sortie. Quatre : on a tous le droit de dire "je ne sais pas" : le nouveau demande, et nous, on répond sans se moquer. »`,
        `« ربعة حركات. واحد: بلا استقبال السلامة، ما كاينش بداية: الجديد والمقاول كيتستقبلو قبل أول بوسط. جوج: كل جديد عندو بارين، كيبقى معاه فـ مدة الاندماج لي كيحددها السيت. تلاتة: كنتحققو: الجديد كيعاود القواعد الأساسية وكيوري المخرج. ربعة: كلنا عندنا الحق نقولو "ما عرفتش": الجديد كيسول، واحنا كنجاوبو بلا ما نضحكو عليه. »`),
      aFaire: b(
        `Nommer, devant tous, le parrain de chaque nouveau présent. Lire sur la consigne du site la durée de la période d'intégration et le contenu de l'accueil : ne pas les inventer.`,
        `سمي، قدام الجميع، البارين د كل جديد حاضر. قرا من الكونسين د السيت مدة الاندماج وشنو كاين فـ الاستقبال: ما تخترعوش.`),
    },
  ],
  question: {
    minutes: 2,
    fr: `« Je veux une vraie réponse : qu'est-ce qui pourrait faire qu'un nouveau se retrouve seul à un poste à risque chez nous ? »`,
    dr: `« بغيت جواب بالحق: أش ممكن يخلي جديد يلقى راسو بوحدو فـ بوسط فيه الخطر عندنا؟ »`,
    reponses: [
      { disent: b(`« On manque de monde, il faut qu'il aide tout de suite »`, `« ناقصين فـ الناس، خاصو يعاون دغيا »`),
        repondre: b(`« Un nouveau qui aide sans accueil est un accident qui attend. On le met avec son parrain, ou on prévient le chef. »`, `« جديد كيعاون بلا استقبال هو حادثة كتسنى. كنحطوه مع البارين، ولا كنعلمو الشاف. »`) },
      { disent: b(`« Il ne dit rien, on croit qu'il sait »`, `« ما كيقول والو، كنظنو كيعرف »`),
        repondre: b(`« On ne devine pas : on lui fait montrer la sortie et une zone interdite. S'il hésite, on reprend. »`, `« ما كنخمنوش: كنخليوه يوري المخرج وبلاصة ممنوعة. إلى تردد، كنعاودو. »`) },
      { disent: b(`« Le sous-traitant a ses propres règles »`, `« المقاول عندو قواعدو ديالو »`),
        repondre: b(`« Chez nous, nos règles s'appliquent aussi. Il reçoit l'accueil avant son premier travail, avec une personne de contact. »`, `« عندنا، قواعدنا كتطبق حتى هي. كيتلقى الاستقبال قبل أول خدمة، مع واحد كيتصل بيه. »`) },
      { disent: b(`« Moi aussi j'ai appris sur le tas »`, `« أنا حتى تعلمت بالممارسة »`),
        repondre: b(`« Et tu as eu de la chance. Avec un parrain, on apprend sans prendre le même risque. »`, `« وكانت عندك الشانس. مع البارين، كنتعلمو بلا ما ناخدو نفس الخطر. »`) },
    ],
    siPersonneNeRepond: b(
      `« Alors je pose autrement : qui a déjà vu un nouveau en difficulté faute d'explication ? Qu'est-ce qui s'est passé ? » [attendre, laisser raconter] Si toujours rien : « Moi, ce qui me gêne ici, c'est… » et donner un exemple vrai de son chantier.`,
      `« إلى ما جاوب حتى واحد، غادي نسول بطريقة أخرى: شكون شاف جديد فـ صعوبة بسباب قلة الشرح؟ شنو وقع؟ » [تسنى، خليهم يحكيو] إلى بقا الصمت: « غادي نبدا أنا. أنا لي كيضرني هنا هو… » وعطي مثال حقيقي من الشانطي.`),
  },
  engagement: b(
    `« Avant de reprendre, chacun me dit une chose qu'il fera aujourd'hui pour qu'un nouveau ou un sous-traitant se sente en sécurité. Une action, pas un discours. »`,
    `« قبل ما نبداو الخدمة، كل واحد يقول ليا حاجة غادي يديرها اليوم باش الجديد ولا المقاول يحس بالأمان. حركة، ماشي هضرة. »`),
  pieges: [
    b(`Ne pas se moquer d'un nouveau qui hésite : si on le juge, il ne posera plus de question.`, `ما تضحكش على جديد تردد: إلى حكمنا عليه، ما غاديش يسول مرة أخرى.`),
    b(`Ne pas inventer la durée d'intégration ni le contenu de l'accueil : les lire sur la consigne du site.`, `ما تخترعش مدة الاندماج ولا شنو كاين فـ الاستقبال: قراهم من الكونسين د السيت.`),
    b(`Si un nouveau ou un sous-traitant est seul à un poste à risque pendant la causerie : on l'accompagne d'abord en lieu sûr, la causerie attend.`, `إلى كان جديد ولا مقاول بوحدو فـ بوسط فيه الخطر وقت الكوزري: كنودوه لبلاصة آمنة أولا، والكوزري كتسنى.`),
  ],
};


export const getFiche = (themeId?: string): FicheAnimation | undefined =>
  themeId ? FICHES_ANIMATION[themeId] : undefined;

export const dureeFiche = (f: FicheAnimation): number =>
  RITUEL_OUVERTURE.minutes + f.blocs.reduce((t, x) => t + x.minutes, 0) + f.question.minutes + 1;
