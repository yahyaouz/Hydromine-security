# Plan d'Implémentation : Personnalisation Onglet & Navigation HYDROMINES HSE

Ce plan détaille les modifications précises à apporter conformément à vos exigences, sans altérer aucune logique métier existante.

---

## 1. Titre de la fenêtre et de l'onglet du navigateur

### Problème actuel
Le titre affiché dans la barre de titre et l'onglet du navigateur est actuellement `EXCELLENCE · Plateforme HSE`.

### Modifications prévues
- **`index.html`** :
  - Remplacer `<title>EXCELLENCE · Plateforme HSE</title>` par `<title>HYDROMINES HSE</title>`.
  - Mettre à jour les balises méta associées (`meta name="application-name" content="HYDROMINES HSE"`, balises OpenGraph `og:title` et descriptions) pour assurer une cohérence totale.
- **`metadata.json`** :
  - Synchroniser le nom de l'application avec `HYDROMINES HSE`.

---

## 2. Favicon détouré sur fond 100% transparent

### Problème actuel
Le favicon de l'onglet (`logo.png`) comporte un carré d'arrière-plan blanc opaque, visible et inélégant, notamment avec les thèmes de navigateurs sombres ou modernes.

### Modifications prévues
- **Création d'un asset Favicon transparent** :
  - Générer un logo vectoriel SVG et PNG haute définition sans arrière-plan blanc (couche alpha transparente à 100%), reprenant fidèlement les couleurs et le symbole minier/industriel d'HydroMines.
- **`index.html`** :
  - Pointer le lien favicon `<link rel="icon" ...>` vers le nouvel asset transparent afin d'assurer un rendu impeccable sur tous les navigateurs (Chrome, Edge, Safari, Firefox) en mode sombre comme en mode clair.

---

## 3. Disparition automatique de la barre latérale (Sidebar) lors du choix d'une page

### Problème actuel
Lorsqu'un utilisateur clique sur un lien de navigation dans la barre latérale, la page change mais la barre reste déployée, encombrant la vue sur grand écran et mobile.

### Modifications prévues
- **`src/App.tsx`** :
  - Adapter le gestionnaire de clic des éléments de navigation (`NavItem`).
  - Déclencher systématiquement `setSidebarOpen(false)` dès qu'une rubrique est cliquée.
  - S'applique sur **tous les écrans** (desktop, tablettes et smartphones) comme validé.
  - Conserver le bouton toggle (icône menu) dans la barre supérieure afin que l'utilisateur puisse à tout moment réouvrir la barre latérale en un clic pour changer de page.

---

## 4. Vérification et validation

- Compilation TypeScript sans erreur (`compile_applet`).
- Validation du linter (`lint_applet`).
- Vérification visuelle du titre d'onglet, du rendu transparent du favicon et du comportement de fermeture de la barre latérale.
