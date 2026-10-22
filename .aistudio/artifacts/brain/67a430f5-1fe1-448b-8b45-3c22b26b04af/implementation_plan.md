# Plan d'Optimisation : Couverture Bord à Bord & Bandeaux Pleine Largeur du Sidebar

Ce plan détaille les ajustements précis pour assurer un fond marbre blanc 100% opaque sans aucune fuite de transparence sur les contours, et transformer les titres de catégories en bandeaux étirés sur toute la largeur du sidebar.

---

## Décisions Clés & Réponses Confirmées

> [!IMPORTANT]
> Les options suivantes ont été confirmées pour cette mise à jour :
> - **Couverture du fond** : Fond marbre blanc opaque étendu bord à bord sans fuite ni décalage de pixels, garantissant une surface blanche immaculée et continue.
> - **Titres de catégories** : Bandeaux pleine largeur étirés d'un bord à l'autre du sidebar (pleine extension horizontale sans marges latérales perdues), avec liserés dorés et typographie affirmée.

---

## 1. Vue d'Ensemble & Objectifs

### Problématique
1. **Fuites de pixels & transparence** : Quelques pixels ou interstices laissaient transparaître l'arrière-plan sombre de la page en haut, en bas ou sur les bords lors du défilement ou selon les ratios d'écran, altérant la blancheur continue du fond.
2. **Alignement de la première catégorie** : "PILOTAGE & STRATÉGIE" était confiné dans un badge avec marges intérieures, ne couvrant pas toute la largeur du sidebar en mode étendu.

### Résultat Visuel Attendu
- Une barre latérale à la structure **100% opaque, blanche nacrée et marbrée d'or**, sans aucun interstice ni pixel transparent sur aucun des quatre bords.
- Des **bandeaux de rubriques pleine largeur** étirés d'un bord à l'autre (full-bleed), ancrant visuellement chaque grand pôle avec élégance.

---

## 2. Expérience Utilisateur & Design Visuel

### A. Fond Marbre Blanc Opaque Bord à Bord
- **Assise Opaque Garantie** : Application d'une base `bg-white` solide sur `<aside>` pour bloquer à 100% toute transparence vers l'arrière-plan de la page sous-jacente.
- **Couverture Textile Marbre** : L'image marbre et or (`Banner excellence.jpg`) habille la totalité de l'espace sans débordement ni rognage incohérent, avec voile nacré uniforme assurant une blancheur éclatante et uniforme.
- **Suppression des Artefacts de Bordure** : Harmonisation des bordures extérieures avec liseré doré continu (`border-r border-[#D4AF37]/50`).

### B. Bandeaux de Catégories Pleine Largeur (Full-Bleed)
Chaque en-tête de catégorie s'étire désormais sur l'intégralité de la largeur ($256\text{px}$) du sidebar :
- **PILOTAGE & STRATÉGIE** : Bandeau pleine largeur avec fond ambré/or lumineux (`bg-amber-500/10 border-y border-amber-400/40 text-amber-950 font-black tracking-widest text-[10px] uppercase px-5 py-1.5 flex items-center justify-between`).
- **OPÉRATIONS TERRAIN** : Bandeau pleine largeur avec fond rubis/rouge minier (`bg-rose-500/10 border-y border-rose-400/40 text-rose-950 font-black tracking-widest text-[10px] uppercase px-5 py-1.5 flex items-center justify-between`).
- **ACADEMY & CULTURE** : Bandeau pleine largeur avec fond émeraude sécurité (`bg-emerald-500/10 border-y border-emerald-400/40 text-emerald-950 font-black tracking-widest text-[10px] uppercase px-5 py-1.5 flex items-center justify-between`).
- **INTELLIGENCE EXPERTE** : Bandeau pleine largeur avec fond saphir/indigo normatif (`bg-indigo-500/10 border-y border-indigo-400/40 text-indigo-950 font-black tracking-widest text-[10px] uppercase px-5 py-1.5 flex items-center justify-between`).

---

## 3. Schéma Visuel de la Structure

```
┌────────────────────────────────────────────────────────┐
│  SIDEBAR OPAQUE BLANC & MARBRE (w-64 / 100% opaque)    │
│  Base : bg-white + Marbre & Or + Liseré doré continu   │
├────────────────────────────────────────────────────────┤
│  LOGO HYDROMINES TRANSPARENT CENTRÉ & AGRANDI          │
├────────────────────────────────────────────────────────┤
│ ══════════════════════════════════════════════════════ │
│ █ BANDEAU PLEINE LARGEUR : PILOTAGE & STRATÉGIE      █ │
│ ══════════════════════════════════════════════════════ │
│   ├─ Direction                                         │
│   ├─ Espace HSE                                        │
│   ├─ Visites de terrain                                │
│   └─ Présentations                                     │
│ ══════════════════════════════════════════════════════ │
│ █ BANDEAU PLEINE LARGEUR : OPÉRATIONS TERRAIN        █ │
│ ══════════════════════════════════════════════════════ │
│   ├─ Registre Terrain                                  │
│   └─ Dialogues de sécurité                             │
│ ══════════════════════════════════════════════════════ │
│ █ BANDEAU PLEINE LARGEUR : ACADEMY & CULTURE         █ │
│ ══════════════════════════════════════════════════════ │
│   ├─ Culture & Formations                              │
│   ├─ Score Sécurité                                    │
│   └─ Gestion Effectifs                                 │
│ ══════════════════════════════════════════════════════ │
│ █ BANDEAU PLEINE LARGEUR : INTELLIGENCE EXPERTE      █ │
│ ══════════════════════════════════════════════════════ │
│   ├─ Référentiel Légal                                 │
│   ├─ Certification ISO                                 │
│   └─ ... (Permis PTW, Paramètres)                      │
├────────────────────────────────────────────────────────┤
│  PIED DE PAGE PROFIL BLANC NACRÉ & OR SCELLÉ           │
└────────────────────────────────────────────────────────┘
```

---

## 4. Stratégie Technique de Mise en Œuvre

1. **`src/App.tsx`** :
   - Ajouter `bg-white` sur `<aside>` pour éliminer tout risque de pixel transparent ou de reflet sombre sous-jacent.
   - Corriger la couche de fond marbrée pour qu'elle s'étende strictement de façon étanche (`inset-0`).
   - Remplacer les conteneurs de catégories par des bandeaux pleine largeur `w-full px-5 py-2 border-y` avec liserés dorés et typographie contrastée.
2. **`src/index.css`** :
   - Ajuster les règles de conteneur de navigation pour garantir qu'aucun décalage horizontal ne tronque les bandeaux.
3. **Validation & Vérification** :
   - Validation TypeScript (`lint_applet`).
   - Compilation complète (`compile_applet`).
